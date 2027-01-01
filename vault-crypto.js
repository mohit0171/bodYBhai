/* bodYBhai Local Vault Encryption (PBKDF2-SHA256 + AES-256-GCM)
 * Zero backend, zero cloud. Keys are derived from the user's passphrase in memory
 * and are NEVER stored in plaintext in localStorage or IndexedDB.
 */
(() => {
  'use strict';

  const VAULT_META_KEY = 'bodybhai_vault_meta_v1';
  const VAULT_DB_NAME = 'bodybhai-vault-db';
  const VAULT_DB_VERSION = 1;
  const VAULT_STORE = 'envelopes';
  const ENCRYPTED_BACKUP_FORMAT = 'bodybhai-encrypted-backup';
  const KDF_ITERATIONS = 310000;
  const VERIFIER_PLAINTEXT = 'bodybhai-vault-verifier-v1';

  let sessionKey = null; // Non-extractable CryptoKey kept strictly in memory
  let vaultDbPromise = null;
  let lastVaultError = '';

  function hasWebCrypto() {
    return !!(window.crypto && window.crypto.subtle && window.indexedDB);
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

  function bytesToB64(bytes) {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < arr.length; i += chunk) {
      bin += String.fromCharCode.apply(null, arr.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function b64ToBytes(b64) {
    if (typeof b64 !== 'string' || !b64.length) {
      throw new Error('Invalid base64 data in encrypted vault.');
    }
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function deriveAesKey(passphrase, saltBytes, iterations = KDF_ITERATIONS) {
    if (typeof passphrase !== 'string' || passphrase.length < 8) {
      throw new Error('Passphrase must be at least 8 characters long.');
    }
    if (!Number.isInteger(iterations) || iterations < 100000) {
      throw new Error('Invalid key derivation parameters.');
    }
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey(
      'raw',
      enc.encode(passphrase),
      'PBKDF2',
      false,
      ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: saltBytes,
        iterations,
        hash: 'SHA-256'
      },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false, // non-extractable
      ['encrypt', 'decrypt']
    );
  }

  async function encryptJsonWithKey(key, value) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plaintext = new TextEncoder().encode(JSON.stringify(value));
    const ctBuffer = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
    return {
      iv: bytesToB64(iv),
      ct: bytesToB64(new Uint8Array(ctBuffer))
    };
  }

  async function decryptJsonWithKey(key, envelope) {
    if (!envelope || typeof envelope.iv !== 'string' || typeof envelope.ct !== 'string') {
      throw new Error('Encrypted payload is missing required fields or corrupted.');
    }
    const iv = b64ToBytes(envelope.iv);
    const ct = b64ToBytes(envelope.ct);
    if (iv.length !== 12) throw new Error('Invalid AES-GCM IV length.');
    let ptBuffer;
    try {
      ptBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    } catch (_) {
      throw new Error('Decryption failed: wrong passphrase or corrupted/tampered data.');
    }
    const decoded = new TextDecoder().decode(ptBuffer);
    return JSON.parse(decoded);
  }

  function openVaultDb() {
    if (!hasWebCrypto()) {
      return Promise.reject(new Error('WebCrypto and IndexedDB are required (HTTPS or localhost).'));
    }
    if (!vaultDbPromise) {
      vaultDbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(VAULT_DB_NAME, VAULT_DB_VERSION);
        req.onupgradeneeded = () => {
          const d = req.result;
          if (!d.objectStoreNames.contains(VAULT_STORE)) {
            d.createObjectStore(VAULT_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          vaultDbPromise = null;
          reject(req.error || new Error('Could not open encrypted vault database.'));
        };
      });
    }
    return vaultDbPromise;
  }

  function vaultTx(mode, work) {
    return openVaultDb().then(d => new Promise((resolve, reject) => {
      const tx = d.transaction(VAULT_STORE, mode);
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error('Vault transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('Vault transaction aborted.'));
      const req = work(tx.objectStore(VAULT_STORE));
      if (req && typeof req.onsuccess !== 'undefined') {
        req.onsuccess = () => { result = req.result; };
      }
    }));
  }

  function readMeta() {
    try {
      const raw = localStorage.getItem(VAULT_META_KEY);
      if (!raw) return null;
      const meta = JSON.parse(raw);
      if (!meta || meta.version !== 1 || !meta.saltB64 || !meta.checkIv || !meta.checkCt) return null;
      return meta;
    } catch (_) {
      return null;
    }
  }

  function writeMeta(meta) {
    localStorage.setItem(VAULT_META_KEY, JSON.stringify(meta));
  }

  function isEnabled() {
    return readMeta() !== null;
  }

  function isUnlocked() {
    return sessionKey !== null;
  }

  function lockNow() {
    sessionKey = null;
    lastVaultError = '';
    // Clear decrypted photo dataUrls from in-memory state and DOM immediately.
    if (window.db && Array.isArray(window.db.photos)) {
      window.db.photos = window.db.photos.map(({ dataUrl, ...meta }) => meta);
    }
    if (typeof window.renderProgressPhotos === 'function') {
      try { window.renderProgressPhotos(); } catch (_) {}
    }
    if (window.DeviceStorage?.renderStorageManager) {
      try { window.DeviceStorage.renderStorageManager(); } catch (_) {}
    }
    if (isEnabled()) {
      showUnlockOverlay();
    }
    renderVaultSecurityCard();
    notify('Vault locked. Keys and photo previews cleared from memory.', 'info');
  }

  function buildSensitivePayload() {
    const nutRaw = localStorage.getItem('bodybhai_nutrition_v1') || localStorage.getItem('weGogym_nutrition') || null;
    let nutrition = null;
    if (nutRaw) {
      try { nutrition = JSON.parse(nutRaw); } catch (_) { nutrition = null; }
    }
    return {
      capturedAt: new Date().toISOString(),
      db: typeof window.db === 'object' && window.db ? {
        ...window.db,
        photos: Array.isArray(window.db.photos) ? window.db.photos.map(({ dataUrl, ...meta }) => meta) : []
      } : null,
      nutrition
    };
  }

  async function saveEncryptedSnapshot(explicitDb) {
    if (!isEnabled() || !sessionKey) return { skipped: true };
    const payload = explicitDb ? {
      capturedAt: new Date().toISOString(),
      db: {
        ...explicitDb,
        photos: Array.isArray(explicitDb.photos) ? explicitDb.photos.map(({ dataUrl, ...meta }) => meta) : []
      },
      nutrition: (() => {
        try {
          const r = localStorage.getItem('bodybhai_nutrition_v1') || localStorage.getItem('weGogym_nutrition');
          return r ? JSON.parse(r) : null;
        } catch (_) { return null; }
      })()
    } : buildSensitivePayload();

    const envelope = await encryptJsonWithKey(sessionKey, payload);
    await vaultTx('readwrite', store => store.put({
      id: 'app-data',
      updatedAt: new Date().toISOString(),
      ...envelope
    }));
    // Verify readability immediately after write.
    const check = await vaultTx('readonly', store => store.get('app-data'));
    if (!check || !check.ct) throw new Error('Encrypted vault write verification failed.');
    return { ok: true };
  }

  async function enableEncryption(passphrase, confirmPassphrase) {
    if (!hasWebCrypto()) {
      throw new Error('WebCrypto AES-256-GCM requires HTTPS or localhost.');
    }
    if (passphrase !== confirmPassphrase) {
      throw new Error('Passphrases do not match.');
    }
    if (typeof passphrase !== 'string' || passphrase.length < 8) {
      throw new Error('Passphrase must be at least 8 characters long.');
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await deriveAesKey(passphrase, salt, KDF_ITERATIONS);
    const verifier = await encryptJsonWithKey(key, VERIFIER_PLAINTEXT);

    const payload = buildSensitivePayload();
    const envelope = await encryptJsonWithKey(key, payload);
    // Verify round-trip decrypt before saving metadata.
    const roundTrip = await decryptJsonWithKey(key, envelope);
    if (!roundTrip || !roundTrip.capturedAt) {
      throw new Error('Encryption self-check failed. No data was changed.');
    }

    await vaultTx('readwrite', store => store.put({
      id: 'app-data',
      updatedAt: new Date().toISOString(),
      ...envelope
    }));

    writeMeta({
      version: 1,
      kdf: 'PBKDF2-SHA256',
      iterations: KDF_ITERATIONS,
      saltB64: bytesToB64(salt),
      checkIv: verifier.iv,
      checkCt: verifier.ct,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    sessionKey = key;
    lastVaultError = '';
    hideUnlockOverlay();
    renderVaultSecurityCard();
    notify('AES-256-GCM Vault enabled! Your local records are now encrypted with your passphrase.', 'success');
    return { ok: true };
  }

  async function unlockWithPassphrase(passphrase) {
    const meta = readMeta();
    if (!meta) return { ok: true, unencrypted: true };
    const salt = b64ToBytes(meta.saltB64);
    const key = await deriveAesKey(passphrase, salt, meta.iterations || KDF_ITERATIONS);
    const verified = await decryptJsonWithKey(key, { iv: meta.checkIv, ct: meta.checkCt });
    if (verified !== VERIFIER_PLAINTEXT) {
      throw new Error('Wrong passphrase or corrupted vault verifier.');
    }

    const record = await vaultTx('readonly', store => store.get('app-data'));
    if (record) {
      const decrypted = await decryptJsonWithKey(key, record);
      if (decrypted && decrypted.db && typeof window.normalizeDatabaseData === 'function') {
        const normalized = window.normalizeDatabaseData(decrypted.db);
        if (normalized && normalized.db) {
          window.db = normalized.db;
        }
      }
      if (decrypted && decrypted.nutrition) {
        try { localStorage.setItem('bodybhai_nutrition_v1', JSON.stringify(decrypted.nutrition)); } catch (_) {}
      }
    }

    sessionKey = key;
    lastVaultError = '';
    hideUnlockOverlay();
    if (typeof window.hydratePhotos === 'function') {
      try { await window.hydratePhotos(); } catch (_) {}
    }
    if (typeof window.applyThemeAndUnits === 'function') window.applyThemeAndUnits();
    if (typeof window.renderDashboard === 'function') window.renderDashboard();
    if (typeof window.renderProgressPhotos === 'function') window.renderProgressPhotos();
    if (typeof window.renderProfileTab === 'function') window.renderProfileTab();
    renderVaultSecurityCard();
    notify('Vault unlocked successfully.', 'success');
    return { ok: true };
  }

  async function changePassphrase(currentPassphrase, newPassphrase, confirmNew) {
    if (!isEnabled()) throw new Error('Vault encryption is not enabled.');
    if (newPassphrase !== confirmNew) throw new Error('New passphrases do not match.');
    if (typeof newPassphrase !== 'string' || newPassphrase.length < 8) {
      throw new Error('New passphrase must be at least 8 characters long.');
    }

    const meta = readMeta();
    const oldSalt = b64ToBytes(meta.saltB64);
    const oldKey = await deriveAesKey(currentPassphrase, oldSalt, meta.iterations || KDF_ITERATIONS);
    const verified = await decryptJsonWithKey(oldKey, { iv: meta.checkIv, ct: meta.checkCt });
    if (verified !== VERIFIER_PLAINTEXT) throw new Error('Current passphrase is incorrect.');

    const record = await vaultTx('readonly', store => store.get('app-data'));
    const payload = record ? await decryptJsonWithKey(oldKey, record) : buildSensitivePayload();

    const newSalt = crypto.getRandomValues(new Uint8Array(16));
    const newKey = await deriveAesKey(newPassphrase, newSalt, KDF_ITERATIONS);
    const newVerifier = await encryptJsonWithKey(newKey, VERIFIER_PLAINTEXT);
    const newEnvelope = await encryptJsonWithKey(newKey, payload);
    await decryptJsonWithKey(newKey, newEnvelope); // verify before swap

    await vaultTx('readwrite', store => store.put({
      id: 'app-data',
      updatedAt: new Date().toISOString(),
      ...newEnvelope
    }));

    writeMeta({
      ...meta,
      iterations: KDF_ITERATIONS,
      saltB64: bytesToB64(newSalt),
      checkIv: newVerifier.iv,
      checkCt: newVerifier.ct,
      updatedAt: new Date().toISOString()
    });

    sessionKey = newKey;
    renderVaultSecurityCard();
    notify('Passphrase updated and vault re-encrypted successfully.', 'success');
  }

  async function disableEncryption(currentPassphrase) {
    if (!isEnabled()) return;
    const meta = readMeta();
    const salt = b64ToBytes(meta.saltB64);
    const key = await deriveAesKey(currentPassphrase, salt, meta.iterations || KDF_ITERATIONS);
    const verified = await decryptJsonWithKey(key, { iv: meta.checkIv, ct: meta.checkCt });
    if (verified !== VERIFIER_PLAINTEXT) throw new Error('Current passphrase is incorrect.');

    if (!window.confirm('Disable passphrase encryption? Your local data will remain stored on this device unencrypted.')) return;

    await vaultTx('readwrite', store => store.delete('app-data'));
    localStorage.removeItem(VAULT_META_KEY);
    sessionKey = null;
    hideUnlockOverlay();
    renderVaultSecurityCard();
    notify('Vault encryption disabled. Your data remains safely stored on this device.', 'info');
  }

  async function exportEncryptedBackup(passphrase, confirmPassphrase) {
    if (!hasWebCrypto()) throw new Error('WebCrypto is required for encrypted backups.');
    if (passphrase !== confirmPassphrase) throw new Error('Backup passphrases do not match.');
    if (typeof passphrase !== 'string' || passphrase.length < 8) {
      throw new Error('Backup passphrase must be at least 8 characters long.');
    }
    if (typeof window.createDataBackupDocument !== 'function') {
      throw new Error('Backup generator is not ready yet.');
    }

    const plainBackup = await window.createDataBackupDocument({ includePhotos: true });
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await deriveAesKey(passphrase, salt, KDF_ITERATIONS);
    const envelope = await encryptJsonWithKey(key, plainBackup);
    // Verify decrypt before downloading.
    await decryptJsonWithKey(key, envelope);

    const fileObj = {
      format: ENCRYPTED_BACKUP_FORMAT,
      version: 1,
      kdf: 'PBKDF2-SHA256',
      iterations: KDF_ITERATIONS,
      saltB64: bytesToB64(salt),
      createdAt: new Date().toISOString(),
      iv: envelope.iv,
      ct: envelope.ct
    };

    const blob = new Blob([JSON.stringify(fileObj)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bodybhai-encrypted-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Encrypted JSON backup exported successfully.', 'success');
  }

  async function decryptEncryptedBackupObject(fileObj, passphrase) {
    if (!fileObj || fileObj.format !== ENCRYPTED_BACKUP_FORMAT || fileObj.version !== 1) {
      throw new Error('Unsupported or invalid encrypted backup format.');
    }
    const salt = b64ToBytes(fileObj.saltB64);
    const key = await deriveAesKey(passphrase, salt, fileObj.iterations || KDF_ITERATIONS);
    return decryptJsonWithKey(key, { iv: fileObj.iv, ct: fileObj.ct });
  }

  function ensureUnlockOverlay() {
    let overlay = document.getElementById('vault-unlock-overlay');
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'vault-unlock-overlay';
    overlay.className = 'vault-unlock-overlay hidden';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'vault-unlock-title');
    overlay.innerHTML = `
      <div class="vault-unlock-card">
        <h2 id="vault-unlock-title" class="text-lg font-extrabold">Unlock bodYBhai Vault</h2>
        <p class="text-xs text-gray-500 dark:text-gray-400">Your local data is encrypted with AES-256-GCM. Enter your passphrase to decrypt it into memory for this session.</p>
        <input id="vault-unlock-input" type="password" autocomplete="current-password" placeholder="Enter your vault passphrase" class="w-full px-3.5 py-2.5 rounded-xl border text-sm" />
        <p id="vault-unlock-error" class="hidden text-xs font-bold text-rose-500" role="alert"></p>
        <button id="vault-unlock-submit" type="button" class="btn-primary w-full py-2.5 text-xs font-extrabold">Unlock Vault</button>
      </div>
    `;
    document.body.appendChild(overlay);
    const submitBtn = overlay.querySelector('#vault-unlock-submit');
    const input = overlay.querySelector('#vault-unlock-input');
    const errEl = overlay.querySelector('#vault-unlock-error');
    const runUnlock = async () => {
      errEl.classList.add('hidden');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Decrypting…';
      try {
        await unlockWithPassphrase(input.value);
        input.value = '';
      } catch (err) {
        errEl.textContent = err.message || 'Could not unlock vault.';
        errEl.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Unlock Vault';
      }
    };
    submitBtn.addEventListener('click', runUnlock);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') runUnlock(); });
    return overlay;
  }

  function showUnlockOverlay() {
    const overlay = ensureUnlockOverlay();
    overlay.classList.remove('hidden');
    setTimeout(() => overlay.querySelector('#vault-unlock-input')?.focus(), 50);
  }

  function hideUnlockOverlay() {
    const overlay = document.getElementById('vault-unlock-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function renderVaultSecurityCard() {
    const card = document.getElementById('athlete-vault-security-card');
    if (!card) return;
    const enabled = isEnabled();
    const unlocked = isUnlocked();
    const meta = readMeta();
    const statusText = !enabled
      ? 'Not enabled (Compatibility Mode)'
      : (unlocked ? 'Unlocked (Key in memory only)' : 'Locked');
    const badgeClass = !enabled ? 'is-warn' : (unlocked ? 'is-ok' : 'is-high');

    card.innerHTML = `
      <div class="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 id="vault-security-heading" class="text-lg font-extrabold">Local Vault Encryption (AES-256-GCM)</h2>
          <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Protect profile, workouts, plans, nutrition, and measurements using a passphrase-derived key (PBKDF2-SHA256, 310,000 iterations). No key is ever stored in plaintext.</p>
        </div>
        <span class="sm-status-pill ${badgeClass}">${safeEsc(statusText)}</span>
      </div>

      ${lastVaultError ? `<p class="text-xs font-bold text-rose-500" role="alert">${safeEsc(lastVaultError)}</p>` : ''}

      ${!enabled ? `
        <div class="sm-meter-card space-y-2">
          <p class="text-xs font-bold">Enable Passphrase Encryption</p>
          <p class="text-[11px] text-gray-500 dark:text-gray-400">Warning: There is no cloud server or password reset. If you forget your passphrase and have no backup, encrypted vault data cannot be recovered.</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input id="vault-new-pass" type="password" autocomplete="new-password" placeholder="New passphrase (min 8 chars)" class="w-full px-3 py-2 rounded-xl border text-xs" />
            <input id="vault-confirm-pass" type="password" autocomplete="new-password" placeholder="Confirm passphrase" class="w-full px-3 py-2 rounded-xl border text-xs" />
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn-primary px-4 py-2 text-xs font-extrabold" data-click="[[&quot;vaultEnable&quot;]]">Enable AES-256-GCM Vault</button>
            <button type="button" class="sm-btn-ghost" data-click="[[&quot;vaultExportEncryptedBackup&quot;]]">Export Encrypted Backup</button>
          </div>
        </div>
      ` : `
        <div class="sm-meter-card space-y-2">
          <p class="text-[11px] text-gray-400">KDF: ${safeEsc(meta?.kdf || 'PBKDF2-SHA256')} (${safeEsc(meta?.iterations || KDF_ITERATIONS)} iterations) · Updated: ${safeEsc((meta?.updatedAt || '').slice(0, 19).replace('T', ' '))}</p>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn-primary px-4 py-2 text-xs font-extrabold" data-click="[[&quot;vaultLockNow&quot;]]">Lock Vault Now</button>
            <button type="button" class="sm-btn-ghost" data-click="[[&quot;vaultExportEncryptedBackup&quot;]]">Export Encrypted Backup</button>
            <button type="button" class="sm-btn-ghost" data-click="[[&quot;vaultPickEncryptedBackup&quot;]]">Import Encrypted Backup</button>
            <button type="button" class="sm-mini-danger" data-click="[[&quot;vaultDisable&quot;]]">Disable Encryption</button>
          </div>
          <input id="vault-encrypted-import-input" type="file" accept=".json,application/json" class="hidden" data-change="[[&quot;vaultHandleEncryptedBackupFile&quot;,{&quot;$&quot;:&quot;event&quot;}]]" />
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-gray-200 dark:border-charcoal-700">
            <input id="vault-cur-pass" type="password" autocomplete="current-password" placeholder="Current passphrase" class="w-full px-3 py-2 rounded-xl border text-xs" />
            <input id="vault-chg-pass" type="password" autocomplete="new-password" placeholder="New passphrase (min 8 chars)" class="w-full px-3 py-2 rounded-xl border text-xs" />
            <button type="button" class="sm-btn-ghost" data-click="[[&quot;vaultChangePassphrase&quot;]]">Change Passphrase</button>
          </div>
        </div>
      `}
    `;
  }

  window.vaultEnable = async () => {
    const p1 = document.getElementById('vault-new-pass')?.value || '';
    const p2 = document.getElementById('vault-confirm-pass')?.value || '';
    try {
      await enableEncryption(p1, p2);
    } catch (err) {
      lastVaultError = err.message || 'Could not enable vault.';
      renderVaultSecurityCard();
      notify(lastVaultError, 'error');
    }
  };

  window.vaultLockNow = () => lockNow();
  window.vaultPromptUnlock = () => showUnlockOverlay();

  window.vaultChangePassphrase = async () => {
    const cur = document.getElementById('vault-cur-pass')?.value || '';
    const next = document.getElementById('vault-chg-pass')?.value || '';
    try {
      await changePassphrase(cur, next, next);
    } catch (err) {
      lastVaultError = err.message || 'Could not change passphrase.';
      renderVaultSecurityCard();
      notify(lastVaultError, 'error');
    }
  };

  window.vaultDisable = async () => {
    const cur = document.getElementById('vault-cur-pass')?.value || window.prompt('Enter your current vault passphrase to disable encryption:') || '';
    if (!cur) return;
    try {
      await disableEncryption(cur);
    } catch (err) {
      lastVaultError = err.message || 'Could not disable encryption.';
      renderVaultSecurityCard();
      notify(lastVaultError, 'error');
    }
  };

  window.vaultExportEncryptedBackup = async () => {
    const pass = window.prompt('Choose a passphrase for this encrypted backup (min 8 characters):');
    if (!pass) return;
    const confirmPass = window.prompt('Confirm your backup passphrase:');
    if (confirmPass === null) return;
    try {
      await exportEncryptedBackup(pass, confirmPass);
    } catch (err) {
      notify(err.message || 'Encrypted backup export failed.', 'error');
    }
  };

  window.vaultPickEncryptedBackup = () => {
    document.getElementById('vault-encrypted-import-input')?.click();
  };

  window.vaultHandleEncryptedBackupFile = async event => {
    const file = event?.target?.files?.[0];
    if (event?.target) event.target.value = '';
    if (!file) return;
    const pass = window.prompt('Enter the passphrase used to encrypt this backup:');
    if (!pass) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const decrypted = await decryptEncryptedBackupObject(parsed, pass);
      if (typeof window.validateBackupDocument === 'function' && typeof window.applyValidatedBackup === 'function') {
        const validated = window.validateBackupDocument(decrypted);
        if (!window.confirm('Encrypted backup verified! Replace your current local data with this backup?')) return;
        await window.applyValidatedBackup(validated);
        if (typeof window.applyThemeAndUnits === 'function') window.applyThemeAndUnits();
        if (typeof window.switchTab === 'function') window.switchTab('dashboard');
        notify('Encrypted backup restored successfully.', 'success');
      } else {
        notify('Backup decrypted successfully, but restore handler is not ready.', 'error');
      }
    } catch (err) {
      notify(`Encrypted backup restore failed: ${err.message || 'Wrong passphrase or corrupted file.'}`, 'error');
    }
  };

  window.VaultCrypto = {
    VAULT_META_KEY,
    ENCRYPTED_BACKUP_FORMAT,
    KDF_ITERATIONS,
    hasWebCrypto,
    isEnabled,
    isUnlocked,
    deriveAesKey,
    encryptJsonWithKey,
    decryptJsonWithKey,
    enableEncryption,
    unlockWithPassphrase,
    changePassphrase,
    disableEncryption,
    lockNow,
    saveEncryptedSnapshot,
    exportEncryptedBackup,
    decryptEncryptedBackupObject,
    showUnlockOverlay,
    renderVaultSecurityCard
  };
})();
