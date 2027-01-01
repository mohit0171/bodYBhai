/* bodYBhai Device-Based Storage Manager (IndexedDB + Storage API)
 * All user data remains strictly on the user's device. No backend or cloud uploads.
 */
(() => {
  'use strict';

  const DB_NAME = 'bodybhai-device-db';
  const DB_VERSION = 1;
  const STORES = [
    'userProfile',
    'workoutHistory',
    'workoutPlans',
    'nutritionRecords',
    'bodyProgress',
    'progressPhotos',
    'exerciseData',
    'appBackups'
  ];

  const MIGRATION_KEY = 'bodybhai_idb_migration_v1';
  const WARN_LEVEL_KEY = 'bodybhai_storage_warn_level';
  const BACKUP_REMINDER_SESSION_KEY = 'bodybhai_backup_reminder_shown';
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

  let dbPromise = null;
  let lastFailedSnapshot = null;
  let lastSaveError = null;
  let activeObjectUrls = new Set();
  let selectedPhotoIds = new Set();
  let lastBackupReminderShown = false;

  function safeNowIso() {
    return new Date().toISOString();
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
    return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }

  function safeEsc(value) {
    if (typeof window.esc === 'function') return window.esc(value);
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function notify(message, type = 'info') {
    if (typeof window.showToast === 'function') window.showToast(message, type);
  }

  function revokeActiveUrls() {
    activeObjectUrls.forEach(url => {
      try { URL.revokeObjectURL(url); } catch (_) {}
    });
    activeObjectUrls.clear();
  }

  window.addEventListener('pagehide', revokeActiveUrls);

  function dataUrlToBlob(dataUrl) {
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return null;
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return null;
    const header = dataUrl.slice(5, commaIdx);
    const base64 = dataUrl.slice(commaIdx + 1);
    const mimeMatch = /^([a-zA-Z0-9.+/-]+)/.exec(header);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    try {
      const binary = atob(base64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
      return new Blob([bytes], { type: mime });
    } catch (_) {
      return null;
    }
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      if (!(blob instanceof Blob)) {
        reject(new Error('Invalid photo blob.'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('Could not read photo data.'));
      reader.readAsDataURL(blob);
    });
  }

  function openDb() {
    if (!window.indexedDB) {
      return Promise.reject(new Error('IndexedDB is not supported in this browser.'));
    }
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const d = req.result;
          for (const storeName of STORES) {
            if (!d.objectStoreNames.contains(storeName)) {
              const store = d.createObjectStore(storeName, { keyPath: 'id' });
              if (storeName === 'workoutHistory' || storeName === 'bodyProgress' || storeName === 'progressPhotos') {
                store.createIndex('date', 'date', { unique: false });
              }
              store.createIndex('updatedAt', 'updatedAt', { unique: false });
            }
          }
        };
        req.onsuccess = () => {
          const d = req.result;
          d.onversionchange = () => {
            try { d.close(); } catch (_) {}
            dbPromise = null;
          };
          resolve(d);
        };
        req.onerror = () => {
          dbPromise = null;
          reject(req.error || new Error('Could not open local device database.'));
        };
        req.onblocked = () => {
          reject(new Error('Local database upgrade is blocked by another open tab.'));
        };
      });
    }
    return dbPromise;
  }

  function txRun(storeNames, mode, work) {
    const names = Array.isArray(storeNames) ? storeNames : [storeNames];
    return openDb().then(d => new Promise((resolve, reject) => {
      let tx;
      try {
        tx = d.transaction(names, mode);
      } catch (err) {
        reject(err);
        return;
      }
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction was aborted.'));
      try {
        const out = work(tx);
        if (out && typeof out.onsuccess !== 'undefined') {
          out.onsuccess = () => { result = out.result; };
        } else if (out !== undefined) {
          result = out;
        }
      } catch (err) {
        try { tx.abort(); } catch (_) {}
        reject(err);
      }
    }));
  }

  function getAll(storeName) {
    return txRun(storeName, 'readonly', tx => tx.objectStore(storeName).getAll()).then(r => r || []);
  }

  function getOne(storeName, id) {
    return txRun(storeName, 'readonly', tx => tx.objectStore(storeName).get(id));
  }

  function putMany(storeName, records) {
    if (!records.length) return Promise.resolve();
    return txRun(storeName, 'readwrite', tx => {
      const store = tx.objectStore(storeName);
      for (const rec of records) store.put(rec);
    });
  }

  function estimateRecordBytes(value) {
    if (value === null || value === undefined) return 0;
    if (value instanceof Blob) return value.size;
    try {
      return new Blob([JSON.stringify(value)]).size;
    } catch (_) {
      return 0;
    }
  }

  function buildRecordsFromAppDb(appDb, photosList) {
    const now = safeNowIso();
    const safeDb = appDb && typeof appDb === 'object' ? appDb : {};

    const profileRecords = [{
      id: 'primary-profile',
      updatedAt: now,
      profile: safeDb.profile || {},
      settings: safeDb.settings || {},
      progression: safeDb.progression || {},
      notifications: safeDb.notifications || {},
      favorites: Array.isArray(safeDb.favorites) ? safeDb.favorites : [],
      schemaVersion: safeDb.schemaVersion || 1
    }];

    const workouts = Array.isArray(safeDb.workouts) ? safeDb.workouts : [];
    const workoutRecords = workouts.map((w, idx) => ({
      id: String(w.id || `workout-${w.date || 'unknown'}-${idx}`),
      date: w.date || '',
      updatedAt: w.updatedAt || now,
      payload: w
    }));

    const planRecords = [];
    if (safeDb.activePlan) {
      planRecords.push({
        id: 'active-plan',
        updatedAt: safeDb.activePlan.updatedAt || now,
        payload: safeDb.activePlan
      });
    }
    if (safeDb.planBuilder) {
      planRecords.push({
        id: 'plan-builder',
        updatedAt: now,
        payload: safeDb.planBuilder
      });
    }

    const nutritionRecords = [];
    try {
      const nutRaw = localStorage.getItem('bodybhai_nutrition_v1') || localStorage.getItem('weGogym_nutrition');
      if (nutRaw) {
        nutritionRecords.push({
          id: 'nutrition-primary',
          updatedAt: now,
          payload: JSON.parse(nutRaw)
        });
      }
    } catch (_) {}

    const measurements = Array.isArray(safeDb.measurements) ? safeDb.measurements : [];
    const bodyProgressRecords = measurements.map((m, idx) => ({
      id: String(m.id || `measurement-${m.date || 'unknown'}-${idx}`),
      date: m.date || '',
      updatedAt: m.updatedAt || now,
      payload: m
    }));

    const customExercises = Array.isArray(safeDb.customExercises) ? safeDb.customExercises : [];
    const exerciseRecords = customExercises.map((ex, idx) => ({
      id: String(ex.id || `custom-ex-${idx}`),
      updatedAt: ex.updatedAt || now,
      payload: ex
    }));

    const photoRecords = [];
    const srcPhotos = Array.isArray(photosList) ? photosList : (Array.isArray(safeDb.photos) ? safeDb.photos : []);
    for (let i = 0; i < srcPhotos.length; i++) {
      const p = srcPhotos[i];
      if (!p || !p.id) continue;
      const estimatedSize = p.blob instanceof Blob
        ? p.blob.size
        : (typeof p.dataUrl === 'string' ? Math.round(p.dataUrl.length * 0.75) : (Number(p.size) || 0));
      photoRecords.push({
        id: String(p.id),
        date: p.date || '',
        note: typeof p.note === 'string' ? p.note : '',
        workoutId: p.workoutId ?? null,
        size: estimatedSize,
        encryptedVault: true,
        updatedAt: p.updatedAt || now
      });
    }

    return {
      userProfile: profileRecords,
      workoutHistory: workoutRecords,
      workoutPlans: planRecords,
      nutritionRecords,
      bodyProgress: bodyProgressRecords,
      exerciseData: exerciseRecords,
      progressPhotos: photoRecords
    };
  }

  function formatErrorMessage(err) {
    if (!err) return 'Unknown local storage error.';
    if (err.name === 'QuotaExceededError' || /quota/i.test(err.message || '')) {
      return 'Device storage is full (QuotaExceededError). Free space by removing old progress photos or backups, then retry.';
    }
    return err.message || String(err);
  }

  async function migrateFromLocalStorage(appDb, hydratedPhotos) {
    try {
      // Purge any legacy unencrypted Blob copies from progressPhotos so only encrypted PhotoVault holds image bytes.
      const existingPhotos = await getAll('progressPhotos');
      const hadPlaintextBlobs = existingPhotos.some(p => p && p.blob instanceof Blob);
      if (hadPlaintextBlobs) {
        const cleaned = existingPhotos.map(({ blob, ...meta }) => ({
          ...meta,
          size: blob instanceof Blob ? blob.size : (Number(meta.size) || 0),
          encryptedVault: true,
          updatedAt: safeNowIso()
        }));
        await putMany('progressPhotos', cleaned);
      }

      const existingFlag = localStorage.getItem(MIGRATION_KEY);
      if (existingFlag) {
        const parsed = JSON.parse(existingFlag);
        if (parsed && parsed.verified === true) {
          return { skipped: true, purgedPlaintextBlobs: hadPlaintextBlobs, status: parsed };
        }
      }

      const records = buildRecordsFromAppDb(appDb, hydratedPhotos);
      const storesToMigrate = ['userProfile', 'workoutHistory', 'workoutPlans', 'nutritionRecords', 'bodyProgress', 'exerciseData', 'progressPhotos'];

      for (const storeName of storesToMigrate) {
        const existing = await getAll(storeName);
        const existingMap = new Map(existing.map(r => [r.id, r]));
        const toWrite = [];
        for (const rec of records[storeName]) {
          const prev = existingMap.get(rec.id);
          if (!prev) {
            toWrite.push(rec);
          } else {
            const prevTime = Date.parse(prev.updatedAt || '') || 0;
            const nextTime = Date.parse(rec.updatedAt || '') || 0;
            if (nextTime > prevTime) toWrite.push(rec);
          }
        }
        if (toWrite.length) await putMany(storeName, toWrite);
      }

      // Verify migrated data can be read back before marking migration complete.
      const verifyCounts = {};
      for (const storeName of storesToMigrate) {
        const readBack = await getAll(storeName);
        verifyCounts[storeName] = readBack.length;
      }

      const status = {
        verified: true,
        migratedAt: safeNowIso(),
        counts: verifyCounts
      };
      // Original localStorage records are intentionally preserved for backward compatibility.
      localStorage.setItem(MIGRATION_KEY, JSON.stringify(status));
      return { skipped: false, status };
    } catch (err) {
      lastSaveError = formatErrorMessage(err);
      notify(`Local storage migration issue: ${lastSaveError}`, 'error');
      return { skipped: false, error: lastSaveError };
    }
  }

  async function syncSnapshot(appDb, photosList) {
    try {
      const records = buildRecordsFromAppDb(appDb, photosList);
      await txRun(
        ['userProfile', 'workoutHistory', 'workoutPlans', 'nutritionRecords', 'bodyProgress', 'exerciseData'],
        'readwrite',
        tx => {
          for (const storeName of ['userProfile', 'workoutHistory', 'workoutPlans', 'nutritionRecords', 'bodyProgress', 'exerciseData']) {
            const store = tx.objectStore(storeName);
            for (const rec of records[storeName]) store.put(rec);
          }
        }
      );
      lastFailedSnapshot = null;
      lastSaveError = null;
      checkStorageWarnings().catch(() => {});
      return { ok: true };
    } catch (err) {
      lastFailedSnapshot = { appDb, photosList };
      lastSaveError = formatErrorMessage(err);
      notify(`Save failed: ${lastSaveError}`, 'error');
      renderStorageManager();
      return { ok: false, error: lastSaveError };
    }
  }

  async function retryLastSave() {
    if (!lastFailedSnapshot) {
      notify('No pending failed save to retry.', 'info');
      return { ok: true };
    }
    const result = await syncSnapshot(lastFailedSnapshot.appDb, lastFailedSnapshot.photosList);
    if (result.ok) {
      notify('Data saved successfully to device storage.', 'success');
      renderStorageManager();
    }
    return result;
  }

  async function savePhotoMeta(photoMeta, byteEstimate) {
    const rec = {
      id: String(photoMeta.id),
      date: photoMeta.date || '',
      note: typeof photoMeta.note === 'string' ? photoMeta.note : '',
      workoutId: photoMeta.workoutId ?? null,
      size: Math.round((Number(byteEstimate) || 0) * 0.75),
      encryptedVault: true,
      updatedAt: safeNowIso()
    };
    await txRun('progressPhotos', 'readwrite', tx => {
      tx.objectStore('progressPhotos').put(rec);
    });
    checkStorageWarnings().catch(() => {});
    return rec;
  }

  async function loadEncryptedPhotos() {
    if (typeof window.arePhotosLocked === 'function' && window.arePhotosLocked()) {
      return [];
    }
    if (typeof window.PhotoVault?.loadAll === 'function') {
      try {
        const vaultPhotos = await window.PhotoVault.loadAll();
        return Array.isArray(vaultPhotos) ? vaultPhotos : [];
      } catch (_) {}
    }
    return Array.isArray(window.db?.photos) ? window.db.photos.filter(p => p && p.dataUrl) : [];
  }

  async function savePhotosToDeviceFolder() {
    if (typeof window.arePhotosLocked === 'function' && window.arePhotosLocked()) {
      notify('Unlock your Vault first before saving photos to a device folder.', 'info');
      if (window.VaultCrypto?.showUnlockOverlay) window.VaultCrypto.showUnlockOverlay();
      return;
    }
    const photos = await loadEncryptedPhotos();
    if (!photos.length) {
      notify('No progress photos to save to your device folder.', 'info');
      return;
    }
    if (typeof window.showDirectoryPicker !== 'function') {
      // Honest browser fallback: Safari/iOS and Firefox don't support direct folder writes.
      notify('This browser does not allow direct folder writing. Use "Export Encrypted Backup" or "Export Photos Backup" to save files on your device.', 'info');
      return;
    }
    try {
      const dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
      let saved = 0;
      for (const p of photos) {
        const blob = p.blob instanceof Blob ? p.blob : dataUrlToBlob(p.dataUrl);
        if (!blob) continue;
        const ext = blob.type === 'image/png' ? 'png' : (blob.type === 'image/webp' ? 'webp' : 'jpg');
        const safeDate = String(p.date || 'photo').replace(/[^0-9-]/g, '') || 'photo';
        const safeId = String(p.id || saved).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
        const fileHandle = await dirHandle.getFileHandle(`bodybhai-${safeDate}-${safeId}.${ext}`, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
        saved++;
      }
      notify(`Saved ${saved} photo(s) directly to your chosen device folder (survives clearing browser data).`, 'success');
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      notify(`Could not save photos to device folder: ${formatErrorMessage(err)}`, 'error');
    }
  }

  async function removePhotoBlob(id) {
    await txRun('progressPhotos', 'readwrite', tx => {
      tx.objectStore('progressPhotos').delete(String(id));
    });
    selectedPhotoIds.delete(String(id));
    checkStorageWarnings().catch(() => {});
  }

  async function getStorageStats() {
    const stats = {
      estimateSupported: !!(navigator.storage && typeof navigator.storage.estimate === 'function'),
      persistSupported: !!(navigator.storage && typeof navigator.storage.persist === 'function'),
      persisted: null,
      usage: null,
      quota: null,
      remaining: null,
      percent: null,
      breakdown: {
        photos: 0,
        photosCount: 0,
        workouts: 0,
        workoutsCount: 0,
        nutrition: 0,
        profileAndSettings: 0,
        plans: 0,
        bodyProgress: 0,
        exercises: 0,
        backups: 0,
        backupsCount: 0,
        localStorageBytes: 0
      }
    };

    if (stats.estimateSupported) {
      try {
        const est = await navigator.storage.estimate();
        stats.usage = Number(est.usage) || 0;
        stats.quota = Number(est.quota) || 0;
        stats.remaining = Math.max(0, stats.quota - stats.usage);
        stats.percent = stats.quota > 0 ? Math.min(100, (stats.usage / stats.quota) * 100) : 0;
      } catch (_) {
        stats.estimateSupported = false;
      }
    }

    if (navigator.storage && typeof navigator.storage.persisted === 'function') {
      try { stats.persisted = await navigator.storage.persisted(); } catch (_) {}
    }

    try {
      const vaultPhotos = await loadEncryptedPhotos();
      if (vaultPhotos.length) {
        stats.breakdown.photosCount = vaultPhotos.length;
        stats.breakdown.photos = vaultPhotos.reduce((sum, p) => {
          if (p.blob instanceof Blob) return sum + p.blob.size;
          if (typeof p.dataUrl === 'string') return sum + Math.round(p.dataUrl.length * 0.75);
          return sum + (Number(p.size) || 0);
        }, 0);
      } else {
        const photos = await getAll('progressPhotos');
        stats.breakdown.photosCount = photos.length;
        stats.breakdown.photos = photos.reduce((sum, p) => sum + (Number(p.size) || 0), 0);
      }

      const workouts = await getAll('workoutHistory');
      stats.breakdown.workoutsCount = workouts.length;
      stats.breakdown.workouts = workouts.reduce((sum, w) => sum + estimateRecordBytes(w), 0);

      const nutrition = await getAll('nutritionRecords');
      stats.breakdown.nutrition = nutrition.reduce((sum, n) => sum + estimateRecordBytes(n), 0);

      const profiles = await getAll('userProfile');
      stats.breakdown.profileAndSettings = profiles.reduce((sum, p) => sum + estimateRecordBytes(p), 0);

      const plans = await getAll('workoutPlans');
      stats.breakdown.plans = plans.reduce((sum, p) => sum + estimateRecordBytes(p), 0);

      const progress = await getAll('bodyProgress');
      stats.breakdown.bodyProgress = progress.reduce((sum, p) => sum + estimateRecordBytes(p), 0);

      const exercises = await getAll('exerciseData');
      stats.breakdown.exercises = exercises.reduce((sum, e) => sum + estimateRecordBytes(e), 0);

      const backups = await getAll('appBackups');
      stats.breakdown.backupsCount = backups.length;
      stats.breakdown.backups = backups.reduce((sum, b) => sum + estimateRecordBytes(b), 0);
    } catch (_) {}

    try {
      let lsBytes = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const v = localStorage.getItem(k) || '';
        lsBytes += (k.length + v.length) * 2;
      }
      stats.breakdown.localStorageBytes = lsBytes;
    } catch (_) {}

    return stats;
  }

  async function requestPersistentStorage() {
    if (!(navigator.storage && typeof navigator.storage.persist === 'function')) {
      notify('Persistent storage API is not available in this browser.', 'info');
      renderStorageManager();
      return false;
    }
    try {
      const granted = await navigator.storage.persist();
      notify(
        granted
          ? 'Persistent storage enabled. The browser is less likely to evict your data.'
          : 'Browser did not grant persistent storage. Export regular JSON backups to stay safe.',
        granted ? 'success' : 'info'
      );
      renderStorageManager();
      return granted;
    } catch (err) {
      notify(`Could not request persistent storage: ${formatErrorMessage(err)}`, 'error');
      return false;
    }
  }

  async function checkStorageWarnings() {
    const stats = await getStorageStats();
    if (!stats.estimateSupported || stats.percent === null) return 0;
    const p = stats.percent;
    const prev = Number(localStorage.getItem(WARN_LEVEL_KEY) || 0);
    let level = 0;
    if (p >= 95) level = 95;
    else if (p >= 85) level = 85;
    else if (p >= 70) level = 70;

    if (level === 0) {
      if (prev !== 0) localStorage.setItem(WARN_LEVEL_KEY, '0');
      return 0;
    }
    if (level < prev) {
      localStorage.setItem(WARN_LEVEL_KEY, String(level));
      return level;
    }
    if (level > prev) {
      localStorage.setItem(WARN_LEVEL_KEY, String(level));
      const labels = {
        70: `Storage getting full (${p.toFixed(1)}% used). Review Storage Manager in Athlete settings.`,
        85: `Storage almost full (${p.toFixed(1)}% used). Remove old photos or backups in Storage Manager.`,
        95: `Critical storage warning (${p.toFixed(1)}% used)! Export a backup and free space now.`
      };
      notify(labels[level], level >= 85 ? 'error' : 'info');
    }
    return level;
  }

  function checkBackupReminder() {
    if (lastBackupReminderShown) return;
    try {
      if (sessionStorage.getItem(BACKUP_REMINDER_SESSION_KEY) === '1') return;
    } catch (_) {}
    let lastTs = 0;
    try {
      const raw = localStorage.getItem('weGogym_last_backup');
      if (raw) {
        const parsed = JSON.parse(raw);
        const dt = typeof parsed === 'string' ? Date.parse(parsed) : Date.parse(parsed?.createdAt || parsed?.date || '');
        if (!Number.isNaN(dt)) lastTs = dt;
      }
    } catch (_) {}

    const hasData = typeof window.db === 'object' && window.db &&
      ((window.db.workouts?.length || 0) > 0 || (window.db.measurements?.length || 0) > 0);
    if (!hasData) return;

    if (!lastTs || (Date.now() - lastTs) >= SEVEN_DAYS_MS) {
      lastBackupReminderShown = true;
      try { sessionStorage.setItem(BACKUP_REMINDER_SESSION_KEY, '1'); } catch (_) {}
      notify('Backup reminder: Export a JSON backup in Athlete → Storage Manager to keep your data safe.', 'info');
    }
  }

  async function saveLocalBackupSnapshot() {
    try {
      if (typeof window.createDataBackupDocument !== 'function') {
        throw new Error('Backup generator is not ready yet.');
      }
      const backupDoc = await window.createDataBackupDocument();
      const lightDoc = {
        ...backupDoc,
        data: {
          localStorage: backupDoc.data.localStorage,
          photoCount: (backupDoc.data.progressPhotos || []).length
        }
      };
      const record = {
        id: `backup-${Date.now()}`,
        createdAt: safeNowIso(),
        updatedAt: safeNowIso(),
        size: estimateRecordBytes(lightDoc),
        photoCount: lightDoc.data.photoCount,
        payload: lightDoc
      };
      await txRun('appBackups', 'readwrite', tx => tx.objectStore('appBackups').put(record));
      notify('Local backup snapshot saved inside IndexedDB.', 'success');
      renderStorageManager();
    } catch (err) {
      notify(`Could not save backup snapshot: ${formatErrorMessage(err)}`, 'error');
    }
  }

  async function exportPhotosBackupOnly() {
    try {
      const photos = typeof window.PhotoVault?.loadAllStrict === 'function'
        ? await window.PhotoVault.loadAllStrict()
        : await loadEncryptedPhotos();
      if (!photos.length) {
        notify('No progress photos to export.', 'info');
        return;
      }
      const exported = [];
      for (const p of photos) {
        const dataUrl = p.dataUrl || (p.blob instanceof Blob ? await blobToDataUrl(p.blob) : '');
        if (!dataUrl) continue;
        exported.push({
          id: p.id,
          date: p.date,
          note: p.note || '',
          workoutId: p.workoutId ?? null,
          dataUrl
        });
      }
      const doc = {
        format: 'bodybhai-photos-backup',
        version: 1,
        createdAt: safeNowIso(),
        count: exported.length,
        photos: exported
      };
      const blob = new Blob([JSON.stringify(doc)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bodybhai-photos-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify(`Exported ${exported.length} progress photo(s) to a separate backup file.`, 'success');
    } catch (err) {
      notify(`Photo backup export failed: ${formatErrorMessage(err)}`, 'error');
    }
  }

  async function deleteLocalBackupSnapshot(id) {
    if (!window.confirm('Permanently delete this saved backup snapshot? Your live workout and profile data will not be affected.')) return;
    try {
      await txRun('appBackups', 'readwrite', tx => tx.objectStore('appBackups').delete(String(id)));
      notify('Backup snapshot removed.', 'success');
      renderStorageManager();
    } catch (err) {
      notify(`Could not delete backup: ${formatErrorMessage(err)}`, 'error');
    }
  }

  function toggleStoragePhotoSelect(id, checked) {
    const key = String(id);
    if (checked) selectedPhotoIds.add(key);
    else selectedPhotoIds.delete(key);
    const countEl = document.getElementById('sm-selected-count');
    if (countEl) countEl.textContent = String(selectedPhotoIds.size);
    const delBtn = document.getElementById('sm-delete-selected-btn');
    if (delBtn) delBtn.disabled = selectedPhotoIds.size === 0;
  }

  async function deletePhotosByIds(ids) {
    if (!ids.length) return;
    const msg = ids.length === 1
      ? 'Permanently delete this progress photo from your device? This cannot be undone.'
      : `Permanently delete ${ids.length} selected progress photos from your device? This cannot be undone.`;
    if (!window.confirm(msg)) return;
    try {
      for (const id of ids) {
        await removePhotoBlob(id);
        if (typeof window.PhotoVault?.remove === 'function') {
          try { await window.PhotoVault.remove(id); } catch (_) {}
        }
        if (Array.isArray(window.db?.photos)) {
          window.db.photos = window.db.photos.filter(p => String(p.id) !== String(id));
        }
      }
      if (typeof window.saveDB === 'function') window.saveDB();
      if (typeof window.renderProgressPhotos === 'function') window.renderProgressPhotos();
      notify(`Deleted ${ids.length} progress photo(s).`, 'success');
      renderStorageManager();
    } catch (err) {
      notify(`Could not delete photo(s): ${formatErrorMessage(err)}`, 'error');
    }
  }

  function openStorageManager() {
    if (typeof window.switchTab === 'function') window.switchTab('athlete');
    if (typeof window.toggleSettingsPanel === 'function') window.toggleSettingsPanel(true);
    setTimeout(() => {
      const el = document.getElementById('athlete-storage-manager-card');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      renderStorageManager();
    }, 80);
  }

  async function renderStorageManager() {
    const container = document.getElementById('athlete-storage-manager-card');
    if (!container) return;

    revokeActiveUrls();

    let stats, photos, backups;
    try {
      [stats, photos, backups] = await Promise.all([
        getStorageStats(),
        loadEncryptedPhotos(),
        getAll('appBackups')
      ]);
    } catch (err) {
      container.innerHTML = `
        <div class="space-y-2">
          <h2 class="text-lg font-extrabold">Device Storage Manager</h2>
          <p class="text-xs text-rose-500">Could not open IndexedDB: ${safeEsc(formatErrorMessage(err))}</p>
        </div>
      `;
      return;
    }

    const pct = stats.percent !== null ? stats.percent : 0;
    const barClass = pct >= 95 ? 'is-critical' : pct >= 85 ? 'is-high' : pct >= 70 ? 'is-warn' : 'is-ok';
    const statusLabel = pct >= 95 ? 'Critical (95%+)' : pct >= 85 ? 'Almost full (85%+)' : pct >= 70 ? 'Getting full (70%+)' : 'Healthy';

    const photoIdsSet = new Set(photos.map(p => String(p.id)));
    for (const id of [...selectedPhotoIds]) {
      if (!photoIdsSet.has(id)) selectedPhotoIds.delete(id);
    }

    const photoLocked = typeof window.arePhotosLocked === 'function' && window.arePhotosLocked();
    const photoItemsHtml = photoLocked
      ? `<div class="col-span-full text-xs text-gray-400 space-y-2 py-2">
          <p class="font-bold">Progress photos are locked by your Vault passphrase.</p>
          <button type="button" class="sm-btn-ghost" data-click="[[&quot;vaultPromptUnlock&quot;]]">Unlock Vault</button>
        </div>`
      : photos.length
      ? photos
          .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
          .map(p => {
            const tempBlob = p.blob instanceof Blob ? p.blob : dataUrlToBlob(p.dataUrl);
            const url = tempBlob ? URL.createObjectURL(tempBlob) : '';
            if (url) activeObjectUrls.add(url);
            const displaySize = tempBlob ? tempBlob.size : (typeof p.dataUrl === 'string' ? Math.round(p.dataUrl.length * 0.75) : (Number(p.size) || 0));
            const checked = selectedPhotoIds.has(String(p.id));
            return `
              <div class="sm-photo-tile">
                <label class="sm-photo-check">
                  <input type="checkbox" ${checked ? 'checked' : ''} data-change="[[&quot;smTogglePhotoSelect&quot;,${safeEsc(JSON.stringify(String(p.id)))},{&quot;$&quot;:&quot;checked&quot;}]]" aria-label="Select photo from ${safeEsc(p.date || 'unknown date')}" />
                </label>
                ${url ? `<img src="${url}" alt="Progress photo ${safeEsc(p.date || '')}" class="sm-photo-thumb" loading="lazy" />` : `<div class="sm-photo-thumb sm-photo-empty">No preview</div>`}
                <div class="sm-photo-meta">
                  <span class="font-bold">${safeEsc(p.date || 'No date')}</span>
                  <span>${safeEsc(formatBytes(displaySize))} · AES-GCM</span>
                </div>
                <button type="button" class="sm-photo-del" data-click="[[&quot;smDeletePhoto&quot;,${safeEsc(JSON.stringify(String(p.id)))}]]" aria-label="Delete photo">Delete</button>
              </div>
            `;
          }).join('')
      : '<p class="text-xs text-gray-400">No encrypted progress photos stored yet.</p>';

    const backupItemsHtml = backups.length
      ? backups
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
          .map(b => `
            <div class="sm-backup-row">
              <div class="min-w-0">
                <p class="text-xs font-bold truncate">${safeEsc((b.createdAt || '').slice(0, 19).replace('T', ' '))}</p>
                <p class="text-[11px] text-gray-400">${safeEsc(formatBytes(b.size))} · ${safeEsc(b.photoCount || 0)} photo(s) referenced</p>
              </div>
              <button type="button" class="sm-mini-danger" data-click="[[&quot;smDeleteBackup&quot;,${safeEsc(JSON.stringify(String(b.id)))}]]">Remove</button>
            </div>
          `).join('')
      : '<p class="text-xs text-gray-400">No local snapshots saved yet. Use "Save Snapshot" or download a JSON backup above.</p>';

    container.innerHTML = `
      <div class="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 id="storage-manager-heading" class="text-lg font-extrabold">Device Storage Manager</h2>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">All data stays privately on this device in IndexedDB (no cloud database). Browser storage is not guaranteed to have a fixed quota and is not automatically encrypted.</p>
        </div>
        <button type="button" class="sm-btn-ghost" data-click="[[&quot;smRefreshStorage&quot;]]">Refresh</button>
      </div>

      ${lastSaveError ? `
        <div class="sm-error-banner" role="alert">
          <span>Last save error: ${safeEsc(lastSaveError)}</span>
          <button type="button" class="sm-mini-danger" data-click="[[&quot;smRetrySave&quot;]]">Retry Save</button>
        </div>
      ` : ''}

      <div class="sm-meter-card">
        <div class="flex items-center justify-between gap-2 text-xs font-bold">
          <span>${stats.estimateSupported ? `${safeEsc(formatBytes(stats.usage))} used of ~${safeEsc(formatBytes(stats.quota))}` : 'Storage estimate unavailable in this browser'}</span>
          <span class="sm-status-pill ${barClass}">${stats.estimateSupported ? `${safeEsc(pct.toFixed(1))}% · ${safeEsc(statusLabel)}` : 'Unavailable'}</span>
        </div>
        <div class="sm-bar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}">
          <div class="sm-bar-fill ${barClass}" style="width:${Math.max(2, Math.min(100, pct))}%"></div>
        </div>
        <div class="flex items-center justify-between gap-2 flex-wrap text-[11px] text-gray-400">
          <span>${stats.estimateSupported ? `Estimated remaining: ${safeEsc(formatBytes(stats.remaining))}` : 'Estimates require navigator.storage.estimate()'}</span>
          <span>Persistence: ${stats.persisted === true ? 'Enabled' : stats.persisted === false ? 'Not granted' : 'Unavailable'}</span>
        </div>
        <div class="flex flex-wrap gap-2 pt-1">
          <button type="button" class="sm-btn-ghost" data-click="[[&quot;smRequestPersist&quot;]]">Request Persistent Storage</button>
          <button type="button" class="sm-btn-ghost" data-click="[[&quot;smSaveSnapshot&quot;]]">Save Snapshot</button>
          <button type="button" class="sm-btn-ghost" data-click="[[&quot;smExportPhotosBackup&quot;]]">Export Photos Backup</button>
          <button type="button" class="sm-btn-ghost" data-click="[[&quot;smSavePhotosToDeviceFolder&quot;]]">Save Photos to Device Folder</button>
        </div>
      </div>

      <div class="sm-breakdown-grid">
        <div class="sm-stat-tile"><span>Progress Photos</span><strong>${safeEsc(formatBytes(stats.breakdown.photos))}</strong><small>${stats.breakdown.photosCount} file(s)</small></div>
        <div class="sm-stat-tile"><span>Workout History</span><strong>${safeEsc(formatBytes(stats.breakdown.workouts))}</strong><small>${stats.breakdown.workoutsCount} session(s)</small></div>
        <div class="sm-stat-tile"><span>Nutrition Data</span><strong>${safeEsc(formatBytes(stats.breakdown.nutrition))}</strong><small>Stored locally</small></div>
        <div class="sm-stat-tile"><span>Profile &amp; Settings</span><strong>${safeEsc(formatBytes(stats.breakdown.profileAndSettings + stats.breakdown.plans))}</strong><small>Plans &amp; prefs</small></div>
        <div class="sm-stat-tile"><span>Body &amp; Exercises</span><strong>${safeEsc(formatBytes(stats.breakdown.bodyProgress + stats.breakdown.exercises))}</strong><small>Measurements &amp; custom</small></div>
        <div class="sm-stat-tile"><span>Local Backups</span><strong>${safeEsc(formatBytes(stats.breakdown.backups))}</strong><small>${stats.breakdown.backupsCount} snapshot(s)</small></div>
      </div>

      <div class="space-y-2.5 pt-2 border-t border-gray-200 dark:border-charcoal-700">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <h3 class="text-sm font-extrabold">Progress Photos (${photos.length})</h3>
          <button id="sm-delete-selected-btn" type="button" class="sm-mini-danger" ${selectedPhotoIds.size === 0 ? 'disabled' : ''} data-click="[[&quot;smDeleteSelectedPhotos&quot;]]">
            Delete Selected (<span id="sm-selected-count">${selectedPhotoIds.size}</span>)
          </button>
        </div>
        <div class="sm-photo-grid">${photoItemsHtml}</div>
      </div>

      <div class="space-y-2 pt-2 border-t border-gray-200 dark:border-charcoal-700">
        <h3 class="text-sm font-extrabold">Saved Local Snapshots (${backups.length})</h3>
        <p class="text-[11px] text-gray-400">Removing old snapshots frees space without deleting your live workouts, profile, or photos.</p>
        <div class="space-y-2">${backupItemsHtml}</div>
      </div>
    `;
  }

  // Global handlers registered in actions.js ALLOWED
  window.smRefreshStorage = () => renderStorageManager();
  window.smRequestPersist = () => requestPersistentStorage();
  window.smRetrySave = () => retryLastSave();
  window.smSaveSnapshot = () => saveLocalBackupSnapshot();
  window.smExportPhotosBackup = () => exportPhotosBackupOnly();
  window.smSavePhotosToDeviceFolder = () => savePhotosToDeviceFolder();
  window.smDeleteBackup = id => deleteLocalBackupSnapshot(id);
  window.smTogglePhotoSelect = (id, checked) => toggleStoragePhotoSelect(id, checked);
  window.smDeletePhoto = id => deletePhotosByIds([id]);
  window.smDeleteSelectedPhotos = () => deletePhotosByIds([...selectedPhotoIds]);
  window.openStorageManager = openStorageManager;

  window.DeviceStorage = {
    DB_NAME,
    STORES,
    openDb,
    migrateFromLocalStorage,
    syncSnapshot,
    retryLastSave,
    savePhotoMeta,
    removePhotoBlob,
    getStorageStats,
    requestPersistentStorage,
    checkStorageWarnings,
    checkBackupReminder,
    renderStorageManager,
    formatBytes
  };
})();
