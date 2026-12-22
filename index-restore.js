'use strict';
(() => {
  const picker = document.getElementById('index-restore-file');
  const status = document.getElementById('index-restore-status');
  if (!picker || !status) return;

  const MAX_BACKUP_BYTES = 80 * 1024 * 1024;
  const MAX_PHOTOS = 500;
  const MAX_PHOTO_DATA_URL_LENGTH = 8 * 1024 * 1024;
  const ALLOWED_KEYS = new Set(['weGogym_db', 'weGogym_athlete', 'weGogym_last_backup']);
  const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
  const IMAGE_URL_RE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
  const ID_RE = /^[A-Za-z0-9_-]{1,120}$/;

  const isPlainObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const validDate = v => {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    const d = new Date(`${v}T00:00:00.000Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  };
  const cleanLabel = v => String(v || '').replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 80);

  function hasUnsafeKeys(value, depth = 0) {
    if (!value || typeof value !== 'object') return false;
    if (depth > 32) return true;
    if (Array.isArray(value)) return value.some(item => hasUnsafeKeys(item, depth + 1));
    for (const key of Object.keys(value)) {
      if (UNSAFE_KEYS.has(key) || hasUnsafeKeys(value[key], depth + 1)) return true;
    }
    return false;
  }

  function validatePhotos(list) {
    if (!Array.isArray(list)) throw new Error('Progress photo data is invalid.');
    if (list.length > MAX_PHOTOS) throw new Error(`Backup contains too many photos (limit ${MAX_PHOTOS}).`);
    return list.map(photo => {
      if (!isPlainObject(photo) || typeof photo.id !== 'string' || !ID_RE.test(photo.id) || !validDate(photo.date)) {
        throw new Error('Progress photo metadata is invalid.');
      }
      if (photo.note !== undefined && (typeof photo.note !== 'string' || photo.note.length > 1000)) {
        throw new Error('Progress photo note is invalid.');
      }
      if (photo.workoutId !== undefined && (typeof photo.workoutId !== 'string' || photo.workoutId.length > 120)) {
        throw new Error('Progress photo workout link is invalid.');
      }
      if (photo.dataUrl !== undefined &&
          (typeof photo.dataUrl !== 'string' || photo.dataUrl.length > MAX_PHOTO_DATA_URL_LENGTH || !IMAGE_URL_RE.test(photo.dataUrl))) {
        throw new Error('Progress photo image data is invalid.');
      }
      const clean = {
        id: photo.id,
        date: photo.date,
        note: typeof photo.note === 'string' ? photo.note : '',
        workoutId: typeof photo.workoutId === 'string' ? photo.workoutId : ''
      };
      if (typeof photo.dataUrl === 'string') clean.dataUrl = photo.dataUrl;
      return clean;
    });
  }

  picker.addEventListener('change', async () => {
    const file = picker.files && picker.files[0];
    picker.value = '';
    if (!file) return;
    try {
      if (!file.size || file.size > MAX_BACKUP_BYTES) throw new Error('Choose a non-empty backup smaller than 80 MB.');
      const doc = JSON.parse(await file.text());
      if (!isPlainObject(doc) || hasUnsafeKeys(doc)) throw new Error('Backup contains unsafe or invalid data.');
      if (doc.format !== 'wegogym-data-backup') {
        throw new Error('This is not a supported bodYBhai backup.');
      }
      const version = doc.formatVersion;
      const minimumReader = doc.minReaderVersion;
      if (!Number.isInteger(version) || version < 1 || version > 1 ||
          !Number.isInteger(minimumReader) || minimumReader < 1 || minimumReader > 1) {
        throw new Error('This is not a supported bodYBhai backup.');
      }
      if (!isPlainObject(doc.data) || !Array.isArray(doc.data.localStorage)) {
        throw new Error('This is not a supported bodYBhai backup.');
      }

      const entries = doc.data.localStorage;
      const seenKeys = new Set();
      if (entries.length > ALLOWED_KEYS.size) throw new Error('Backup contains unsupported data.');
      for (const e of entries) {
        if (!isPlainObject(e) || !ALLOWED_KEYS.has(e.key) || typeof e.value !== 'string' || seenKeys.has(e.key)) {
          throw new Error('Backup contains unsupported or duplicate data entries.');
        }
        seenKeys.add(e.key);
      }

      const dbEntry = entries.find(e => e.key === 'weGogym_db');
      if (!dbEntry) throw new Error('Backup does not contain athlete data.');
      const db = JSON.parse(dbEntry.value);
      if (!isPlainObject(db) || hasUnsafeKeys(db) || !isPlainObject(db.profile)) {
        throw new Error('Athlete profile data is missing or invalid.');
      }
      if (doc.data.progressPhotos !== undefined) {
        db.photos = validatePhotos(doc.data.progressPhotos); // app startup migrates these into the encrypted IndexedDB photo vault
      }

      const metaEntry = entries.find(e => e.key === 'weGogym_athlete');
      let meta = null;
      if (metaEntry) {
        const parsedMeta = JSON.parse(metaEntry.value);
        if (isPlainObject(parsedMeta) && !hasUnsafeKeys(parsedMeta)) meta = parsedMeta;
      }
      if (!meta || typeof meta.id !== 'string' || !/^BB-[A-Z0-9]{4,20}$/.test(meta.id)) {
        const now = new Date().toISOString();
        meta = {
          id: 'BB-' + crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(7, '0'),
          createdAt: now,
          updatedAt: now
        };
      }

      const backupInfoEntry = entries.find(e => e.key === 'weGogym_last_backup');
      let cleanBackupInfo = null;
      if (backupInfoEntry) {
        const parsedInfo = JSON.parse(backupInfoEntry.value);
        if (!isPlainObject(parsedInfo) || hasUnsafeKeys(parsedInfo)) throw new Error('Backup metadata is invalid.');
        cleanBackupInfo = JSON.stringify(parsedInfo);
      }

      const displayName = cleanLabel(db.profile.name) || 'this athlete';
      if (!confirm(`Restore ${displayName} (${meta.id})? This replaces bodYBhai data currently stored in this browser.`)) return;

      // Capture previous values so partial write failures roll back cleanly.
      const prev = {
        weGogym_db: localStorage.getItem('weGogym_db'),
        weGogym_athlete: localStorage.getItem('weGogym_athlete'),
        weGogym_last_backup: localStorage.getItem('weGogym_last_backup')
      };
      try {
        localStorage.setItem('weGogym_db', JSON.stringify(db));
        localStorage.setItem('weGogym_athlete', JSON.stringify(meta));
        if (cleanBackupInfo !== null) localStorage.setItem('weGogym_last_backup', cleanBackupInfo);
        else localStorage.removeItem('weGogym_last_backup');
      } catch (writeErr) {
        Object.entries(prev).forEach(([k, v]) => {
          try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) {}
        });
        throw new Error('Could not restore backup (browser storage may be full). Your previous data was kept.');
      }

      status.textContent = 'Backup restored. Opening your athlete profile…';
      location.replace('main.html');
    } catch (err) {
      status.textContent = err.message || 'Could not restore this backup.';
    }
  });
})();
