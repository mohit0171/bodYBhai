// bodYBhai Notification & Reminder Engine
// Handles Notification Center, Reminder Settings, Smart Schedule Evaluation,
// Web Notifications API, and Service Worker / Push API integration.
(() => {
  'use strict';

  const VALID_CATEGORIES = new Set(['workout', 'nutrition', 'water', 'goals', 'system']);
  const CATEGORY_META = {
    workout: { icon: 'dumbbell', label: 'Workout', tab: 'plan' },
    nutrition: { icon: 'utensils', label: 'Nutrition', tab: 'athlete' },
    water: { icon: 'droplets', label: 'Hydration', tab: 'dashboard' },
    goals: { icon: 'target', label: 'Goals', tab: 'levelup' },
    system: { icon: 'bell', label: 'System', tab: 'athlete' }
  };

  const DEFAULT_NOTIFICATION_SETTINGS = {
    enabled: true,
    introDismissed: false,
    workout: {
      enabled: true,
      time: '07:30',
      skipRestDays: true
    },
    water: {
      enabled: false,
      intervalMin: 60,
      wakeStart: '07:00',
      wakeEnd: '22:00'
    },
    nutrition: {
      breakfast: { enabled: false, time: '08:00' },
      lunch: { enabled: false, time: '13:00' },
      dinner: { enabled: false, time: '20:00' },
      postWorkout: { enabled: true }
    },
    goals: {
      dailyActivity: true,
      consistency: true,
      weeklyProgress: true,
      personalGoal: true
    }
  };

  const VALID_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
  const VALID_INTERVALS = [30, 45, 60, 90, 120];
  let panelOpen = false;
  let clearConfirmArmed = false;
  let clearConfirmTimer = null;
  let foregroundTimer = null;

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_NOTIFICATION_SETTINGS));
  }

  function validTime(val, fallback) {
    return typeof val === 'string' && VALID_TIME_RE.test(val) ? val : fallback;
  }

  function sanitizeText(val, maxLen = 160, fallback = '') {
    if (typeof val !== 'string') return fallback;
    return val.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen) || fallback;
  }

  function normalizeNotificationState(raw) {
    const def = cloneDefaults();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { settings: def, history: [], deliveredTags: {}, push: { subscribed: false, endpointPreview: '' } };
    }

    const rs = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    const rw = rs.workout && typeof rs.workout === 'object' ? rs.workout : {};
    const rwa = rs.water && typeof rs.water === 'object' ? rs.water : {};
    const rn = rs.nutrition && typeof rs.nutrition === 'object' ? rs.nutrition : {};
    const rg = rs.goals && typeof rs.goals === 'object' ? rs.goals : {};

    const settings = {
      enabled: rs.enabled !== false,
      introDismissed: rs.introDismissed === true,
      workout: {
        enabled: rw.enabled !== false,
        time: validTime(rw.time, def.workout.time),
        skipRestDays: rw.skipRestDays !== false
      },
      water: {
        enabled: rwa.enabled === true,
        intervalMin: VALID_INTERVALS.includes(Number(rwa.intervalMin)) ? Number(rwa.intervalMin) : def.water.intervalMin,
        wakeStart: validTime(rwa.wakeStart, def.water.wakeStart),
        wakeEnd: validTime(rwa.wakeEnd, def.water.wakeEnd)
      },
      nutrition: {
        breakfast: { enabled: rn.breakfast?.enabled === true, time: validTime(rn.breakfast?.time, def.nutrition.breakfast.time) },
        lunch: { enabled: rn.lunch?.enabled === true, time: validTime(rn.lunch?.time, def.nutrition.lunch.time) },
        dinner: { enabled: rn.dinner?.enabled === true, time: validTime(rn.dinner?.time, def.nutrition.dinner.time) },
        postWorkout: { enabled: rn.postWorkout?.enabled !== false }
      },
      goals: {
        dailyActivity: rg.dailyActivity !== false,
        consistency: rg.consistency !== false,
        weeklyProgress: rg.weeklyProgress !== false,
        personalGoal: rg.personalGoal !== false
      }
    };

    const history = Array.isArray(raw.history)
      ? raw.history
          .filter(item => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.title === 'string')
          .slice(0, 100)
          .map(item => ({
            id: sanitizeText(item.id, 100),
            title: sanitizeText(item.title, 120, 'Notification'),
            description: sanitizeText(item.description, 240),
            category: VALID_CATEGORIES.has(item.category) ? item.category : 'system',
            timestamp: Number.isFinite(Number(item.timestamp)) ? Number(item.timestamp) : Date.now(),
            read: item.read === true,
            relatedId: typeof item.relatedId === 'string' ? sanitizeText(item.relatedId, 100) : null,
            tag: typeof item.tag === 'string' ? sanitizeText(item.tag, 120) : '',
            targetTab: typeof item.targetTab === 'string' ? sanitizeText(item.targetTab, 30) : 'dashboard'
          }))
      : [];

    const deliveredTags = {};
    if (raw.deliveredTags && typeof raw.deliveredTags === 'object' && !Array.isArray(raw.deliveredTags)) {
      const cutoff = Date.now() - 14 * 86400000;
      Object.entries(raw.deliveredTags).slice(0, 200).forEach(([k, ts]) => {
        if (typeof k === 'string' && Number(ts) > cutoff) {
          deliveredTags[k.slice(0, 120)] = Number(ts);
        }
      });
    }

    const push = raw.push && typeof raw.push === 'object'
      ? {
          subscribed: raw.push.subscribed === true,
          endpointPreview: sanitizeText(raw.push.endpointPreview, 80)
        }
      : { subscribed: false, endpointPreview: '' };

    return { settings, history, deliveredTags, push };
  }

  function ensureStore() {
    // app.js declares db with `let`, so it is never a property of window.
    if (typeof db === 'undefined' || !db) return null;
    if (!db.notifications) {
      db.notifications = normalizeNotificationState(null);
    }
    return db.notifications;
  }

  function getPermissionStatus() {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission; // 'default' | 'granted' | 'denied'
  }

  function isIOSBrowserNeedingInstall() {
    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
    return isIOS && !isStandalone;
  }

  function formatRelativeTime(ts) {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDays = Math.floor(diffHr / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(ts).toLocaleDateString();
  }

  function timeToMinutes(hhmm) {
    const [h, m] = String(hhmm || '00:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  }

  function nowMinutes() {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }

  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayWeekdayShort() {
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  }

  async function sendNativeNotification({ title, body, tag, targetTab = 'dashboard', category = 'workout' }) {
    if (getPermissionStatus() !== 'granted') return false;
    const store = ensureStore();
    if (!store?.settings?.enabled) return false;

    const options = {
      body,
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      tag: tag || undefined,
      renotify: false,
      data: { tab: targetTab, category, url: './main.html' },
      actions: category === 'workout'
        ? [{ action: 'open_workout', title: 'Open Workout' }, { action: 'dismiss', title: 'Dismiss' }]
        : [{ action: 'open_app', title: 'Open bodYBhai' }]
    };

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(title, options);
          return true;
        }
      }
      const n = new Notification(title, { body, icon: options.icon, tag: options.tag });
      n.onclick = () => {
        window.focus();
        if (typeof switchTab === 'function' && targetTab) switchTab(targetTab);
        n.close();
      };
      return true;
    } catch (_) {
      return false;
    }
  }

  function pulseBell() {
    ['desktop-notif-btn', 'mobile-notif-btn'].forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.classList.remove('notif-bell-pulse');
      void btn.offsetWidth;
      btn.classList.add('notif-bell-pulse');
    });
  }

  async function pushNotification({ title, description, category = 'system', tag = '', relatedId = null, targetTab = null, showNative = true, showInAppToast = true }) {
    const store = ensureStore();
    if (!store || !store.settings.enabled) return null;

    if (tag && store.deliveredTags[tag]) {
      return null;
    }

    const meta = CATEGORY_META[category] || CATEGORY_META.system;
    const item = {
      id: 'notif_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      title: sanitizeText(title, 120, 'bodYBhai'),
      description: sanitizeText(description, 240),
      category: VALID_CATEGORIES.has(category) ? category : 'system',
      timestamp: Date.now(),
      read: false,
      relatedId: relatedId ? sanitizeText(relatedId, 100) : null,
      tag: tag ? sanitizeText(tag, 120) : '',
      targetTab: targetTab || meta.tab
    };

    store.history.unshift(item);
    if (store.history.length > 100) store.history.length = 100;
    if (tag) store.deliveredTags[tag] = Date.now();
    if (typeof saveDB === 'function') saveDB();

    renderNotificationBadges();
    pulseBell();
    if (panelOpen) renderNotificationCenter();
    if (showInAppToast && typeof showToast === 'function') {
      showToast(`${item.title} — ${item.description}`, 'info');
    }
    if (showNative) {
      await sendNativeNotification({
        title: item.title,
        body: item.description,
        tag: item.tag || item.id,
        targetTab: item.targetTab,
        category: item.category
      });
    }
    return item;
  }

  function renderNotificationBadges() {
    const store = ensureStore();
    const unread = store ? store.history.filter(n => !n.read).length : 0;
    const label = unread > 99 ? '99+' : String(unread);
    ['desktop-notif-badge', 'mobile-notif-badge'].forEach(id => {
      const badge = document.getElementById(id);
      if (!badge) return;
      badge.textContent = label;
      badge.classList.toggle('hidden', unread === 0);
    });
  }

  function permissionBadgeInfo() {
    const perm = getPermissionStatus();
    if (isIOSBrowserNeedingInstall()) {
      return {
        status: 'ios-install',
        label: 'Install PWA Required',
        tone: 'amber',
        detail: 'On iOS 16.4+, tap Share → Add to Home Screen, then open the installed app to enable notifications.'
      };
    }
    if (perm === 'granted') {
      return { status: 'granted', label: 'Enabled', tone: 'volt', detail: 'Browser notifications are active on this device.' };
    }
    if (perm === 'denied') {
      return {
        status: 'denied',
        label: 'Blocked',
        tone: 'rose',
        detail: 'Notifications are blocked in your browser site settings. Click the lock/tune icon in the address bar and allow Notifications, then reload.'
      };
    }
    if (perm === 'unsupported') {
      return {
        status: 'unsupported',
        label: 'Unsupported',
        tone: 'muted',
        detail: 'This browser does not support Web Notifications. In-app Notification Center alerts still work.'
      };
    }
    return {
      status: 'default',
      label: 'Not Enabled',
      tone: 'muted',
      detail: 'Enable native alerts for workout schedules, hydration, and meal reminders.'
    };
  }

  function renderNotificationCenter() {
    const store = ensureStore();
    const listEl = document.getElementById('notification-center-list');
    const introEl = document.getElementById('notification-permission-intro');
    const countEl = document.getElementById('notification-unread-label');
    const clearBtn = document.getElementById('notif-clear-all-btn');
    if (!store || !listEl) return;

    const unread = store.history.filter(n => !n.read).length;
    if (countEl) {
      countEl.textContent = unread ? `${unread} unread` : 'All caught up';
    }
    if (clearBtn) {
      clearBtn.textContent = clearConfirmArmed ? 'Confirm Clear' : 'Clear all';
      clearBtn.classList.toggle('is-confirming', clearConfirmArmed);
    }

    // Permission Intro Card (never auto-prompts; user-initiated only)
    if (introEl) {
      const permInfo = permissionBadgeInfo();
      if (permInfo.status === 'granted' || store.settings.introDismissed) {
        introEl.classList.add('hidden');
        introEl.innerHTML = '';
      } else {
        introEl.classList.remove('hidden');
        const showEnableBtn = permInfo.status === 'default';
        introEl.innerHTML = `
          <div class="notif-intro-card">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="notif-cat-icon notif-cat-workout"><i data-lucide="bell-ring" class="w-3.5 h-3.5"></i></span>
                <p class="text-xs font-extrabold">Stay on track with smart reminders</p>
              </div>
              <button type="button" data-click="[[&quot;dismissNotificationIntro&quot;]]" aria-label="Dismiss notification intro" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-0.5"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
            </div>
            <p class="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed mt-1">${esc(permInfo.detail)}</p>
            ${showEnableBtn ? `
              <div class="mt-2.5 flex items-center gap-2">
                <button type="button" data-click="[[&quot;requestNotificationPermission&quot;]]" class="btn-primary px-3.5 py-1.5 text-[11px] font-extrabold">Enable Notifications</button>
              </div>
            ` : ''}
          </div>
        `;
      }
    }

    if (store.history.length === 0) {
      listEl.innerHTML = `
        <div class="notif-empty-state">
          <div class="notif-empty-icon"><i data-lucide="bell-off" class="w-5 h-5"></i></div>
          <p class="text-xs font-extrabold mt-2">No notifications yet</p>
          <p class="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">Workout reminders, PR milestones, and hydration nudges will appear here.</p>
        </div>
      `;
      if (window.lucide) lucide.createIcons();
      return;
    }

    listEl.innerHTML = store.history.map(item => {
      const meta = CATEGORY_META[item.category] || CATEGORY_META.system;
      return `
        <div class="notif-item ${item.read ? 'is-read' : 'is-unread'}" data-notif-id="${esc(item.id)}">
          <button type="button" data-click="[[&quot;openNotificationItem&quot;,${inlineJsArg(item.id)}]]" class="notif-item-main">
            <span class="notif-cat-icon notif-cat-${esc(item.category)}" aria-hidden="true">
              <i data-lucide="${esc(meta.icon)}" class="w-3.5 h-3.5"></i>
            </span>
            <span class="notif-item-body">
              <span class="notif-item-top">
                <span class="notif-item-title">${esc(item.title)}</span>
                ${!item.read ? '<span class="notif-unread-dot" aria-label="Unread"></span>' : ''}
              </span>
              <span class="notif-item-desc">${esc(item.description)}</span>
              <span class="notif-item-meta">${esc(meta.label)} • ${esc(formatRelativeTime(item.timestamp))}</span>
            </span>
          </button>
          <button type="button" data-click="[[&quot;deleteNotificationItem&quot;,${inlineJsArg(item.id)}]]" aria-label="Delete notification" title="Delete" class="notif-item-delete">
            <i data-lucide="x" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();
  }

  function toggleNotificationCenter(force) {
    const backdrop = document.getElementById('notification-center-backdrop');
    const panel = document.getElementById('notification-center-panel');
    if (!backdrop || !panel) return;

    panelOpen = typeof force === 'boolean' ? force : !panelOpen;
    clearConfirmArmed = false;
    backdrop.classList.toggle('hidden', !panelOpen);
    panel.classList.toggle('hidden', !panelOpen);

    ['desktop-notif-btn', 'mobile-notif-btn'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.setAttribute('aria-expanded', panelOpen ? 'true' : 'false');
    });

    if (panelOpen) {
      renderNotificationCenter();
    }
  }

  function closeNotificationCenterOnBackdrop(event, el) {
    if (event.target === el) toggleNotificationCenter(false);
  }

  function openNotificationItem(id) {
    const store = ensureStore();
    if (!store) return;
    const item = store.history.find(n => n.id === id);
    if (!item) return;
    item.read = true;
    if (typeof saveDB === 'function') saveDB();
    renderNotificationBadges();
    renderNotificationCenter();
    if (item.targetTab && typeof switchTab === 'function') {
      toggleNotificationCenter(false);
      switchTab(item.targetTab);
    }
  }

  function deleteNotificationItem(id) {
    const store = ensureStore();
    if (!store) return;
    store.history = store.history.filter(n => n.id !== id);
    if (typeof saveDB === 'function') saveDB();
    renderNotificationBadges();
    renderNotificationCenter();
  }

  function markAllNotificationsRead() {
    const store = ensureStore();
    if (!store) return;
    store.history.forEach(n => { n.read = true; });
    if (typeof saveDB === 'function') saveDB();
    renderNotificationBadges();
    renderNotificationCenter();
  }

  function clearAllNotifications() {
    const store = ensureStore();
    if (!store || store.history.length === 0) return;
    if (!clearConfirmArmed) {
      clearConfirmArmed = true;
      renderNotificationCenter();
      clearTimeout(clearConfirmTimer);
      clearConfirmTimer = setTimeout(() => {
        clearConfirmArmed = false;
        if (panelOpen) renderNotificationCenter();
      }, 3500);
      return;
    }
    clearConfirmArmed = false;
    clearTimeout(clearConfirmTimer);
    store.history = [];
    if (typeof saveDB === 'function') saveDB();
    renderNotificationBadges();
    renderNotificationCenter();
    if (typeof showToast === 'function') showToast('All notifications cleared.', 'info');
  }

  function dismissNotificationIntro() {
    const store = ensureStore();
    if (!store) return;
    store.settings.introDismissed = true;
    if (typeof saveDB === 'function') saveDB();
    renderNotificationCenter();
  }

  async function requestNotificationPermission() {
    if (isIOSBrowserNeedingInstall()) {
      if (typeof showToast === 'function') showToast('Add bodYBhai to your Home Screen first on iOS 16.4+ to enable notifications.', 'info');
      renderNotificationCenter();
      renderReminderSettings();
      return;
    }
    if (getPermissionStatus() === 'unsupported') {
      if (typeof showToast === 'function') showToast('Browser notifications are not supported on this device.', 'error');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      renderNotificationCenter();
      renderReminderSettings();
      if (result === 'granted') {
        await pushNotification({
          title: 'Notifications Enabled',
          description: 'bodYBhai will keep your workout, hydration, and meal reminders on track.',
          category: 'system',
          tag: 'system-permission-granted',
          targetTab: 'athlete',
          showNative: true,
          showInAppToast: true
        });
      } else if (result === 'denied') {
        if (typeof showToast === 'function') showToast('Permission denied. You can enable notifications later in browser site settings.', 'error');
      }
    } catch (_) {
      if (typeof showToast === 'function') showToast('Could not request notification permission.', 'error');
    }
  }

  async function sendTestNotification() {
    const store = ensureStore();
    if (!store) return;
    if (!store.settings.enabled) {
      if (typeof showToast === 'function') showToast('Enable notifications in General Settings first.', 'error');
      return;
    }

    const perm = getPermissionStatus();
    if (perm === 'denied') {
      if (typeof showToast === 'function') showToast('Browser notifications are blocked in site settings. Showing in-app alert only.', 'error');
    } else if (perm === 'default') {
      if (typeof showToast === 'function') showToast('Click "Enable Notifications" to also receive OS/browser alerts.', 'info');
    }

    await pushNotification({
      title: 'BodyBhai — Time to Train!',
      description: 'Test alert: your scheduled workout and smart reminders are ready.',
      category: 'workout',
      tag: '',
      targetTab: 'log',
      showNative: perm === 'granted',
      showInAppToast: true
    });
  }

  function resetReminderPreferences() {
    const store = ensureStore();
    if (!store) return;
    store.settings = cloneDefaults();
    if (db.settings) db.settings.reminders = true;
    if (typeof saveDB === 'function') saveDB();
    renderReminderSettings();
    renderNotificationCenter();
    if (typeof showToast === 'function') showToast('Reminder preferences reset to defaults.', 'info');
  }

  // Web Push subscription helper (ready for backend VAPID public key)
  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
    return outputArray;
  }

  async function syncPushSubscriptionStatus() {
    const store = ensureStore();
    if (!store || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      store.push.subscribed = !!sub;
      store.push.endpointPreview = sub ? sanitizeText(new URL(sub.endpoint).hostname, 60) : '';
      if (typeof saveDB === 'function') saveDB();
    } catch (_) {}
  }

  async function subscribeToWebPush(vapidPublicKey) {
    if (!vapidPublicKey || typeof vapidPublicKey !== 'string') {
      if (typeof showToast === 'function') showToast('Web Push requires a backend server with a VAPID public key.', 'info');
      return null;
    }
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      if (typeof showToast === 'function') showToast('Push API is not supported in this browser.', 'error');
      return null;
    }
    if (getPermissionStatus() !== 'granted') {
      await requestNotificationPermission();
      if (getPermissionStatus() !== 'granted') return null;
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
      });
      await syncPushSubscriptionStatus();
      renderReminderSettings();
      return sub;
    } catch (err) {
      if (typeof showToast === 'function') showToast(`Push subscription failed: ${err.message || 'unknown error'}`, 'error');
      return null;
    }
  }

  async function unsubscribeFromWebPush() {
    const store = ensureStore();
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false;
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) await sub.unsubscribe();
      if (store) {
        store.push.subscribed = false;
        store.push.endpointPreview = '';
        if (typeof saveDB === 'function') saveDB();
      }
      renderReminderSettings();
      return true;
    } catch (_) {
      return false;
    }
  }

  function to12hParts(hhmm) {
    const [hRaw, mRaw] = validTime(hhmm, '07:30').split(':').map(Number);
    const ampm = hRaw >= 12 ? 'PM' : 'AM';
    const hour12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
    const minute = Math.floor(mRaw / 5) * 5;
    return { hour12, minute: mRaw, roundedMinute: minute, ampm };
  }

  function from12hParts(hour12, minute, ampm) {
    let h = Number(hour12);
    if (!Number.isFinite(h) || h < 1 || h > 12) h = 7;
    let m = Number(minute);
    if (!Number.isFinite(m) || m < 0 || m > 59) m = 0;
    const isPM = ampm === 'PM';
    let h24 = h % 12;
    if (isPM) h24 += 12;
    return `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function getTimeByPath(s, path) {
    if (path === 'workout.time') return s.workout.time;
    if (path === 'water.wakeStart') return s.water.wakeStart;
    if (path === 'water.wakeEnd') return s.water.wakeEnd;
    if (path === 'nutrition.breakfast.time') return s.nutrition.breakfast.time;
    if (path === 'nutrition.lunch.time') return s.nutrition.lunch.time;
    if (path === 'nutrition.dinner.time') return s.nutrition.dinner.time;
    return '07:30';
  }

  function renderTime12hPicker(path, hhmm, labelPrefix) {
    const { hour12, minute, ampm } = to12hParts(hhmm);
    const hours = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const mins = [];
    for (let m = 0; m < 60; m += 5) mins.push(m);
    if (!mins.includes(minute)) mins.push(minute);
    mins.sort((a, b) => a - b);

    return `
      <div class="notif-time-12h" role="group" aria-label="${esc(labelPrefix)}">
        <select data-change="[[&quot;updateReminderTime12hPart&quot;,${inlineJsArg(path)},&quot;hour&quot;,{&quot;$&quot;:&quot;value&quot;}]]" aria-label="${esc(labelPrefix)} hour" class="notif-time-input notif-time-hour">
          ${hours.map(h => `<option value="${h}" ${h === hour12 ? 'selected' : ''}>${String(h).padStart(2, '0')}</option>`).join('')}
        </select>
        <span class="notif-time-sep" aria-hidden="true">:</span>
        <select data-change="[[&quot;updateReminderTime12hPart&quot;,${inlineJsArg(path)},&quot;minute&quot;,{&quot;$&quot;:&quot;value&quot;}]]" aria-label="${esc(labelPrefix)} minute" class="notif-time-input notif-time-min">
          ${mins.map(m => `<option value="${m}" ${m === minute ? 'selected' : ''}>${String(m).padStart(2, '0')}</option>`).join('')}
        </select>
        <select data-change="[[&quot;updateReminderTime12hPart&quot;,${inlineJsArg(path)},&quot;ampm&quot;,{&quot;$&quot;:&quot;value&quot;}]]" aria-label="${esc(labelPrefix)} AM or PM" class="notif-time-input notif-time-ampm">
          <option value="AM" ${ampm === 'AM' ? 'selected' : ''}>AM</option>
          <option value="PM" ${ampm === 'PM' ? 'selected' : ''}>PM</option>
        </select>
      </div>
    `;
  }

  function updateReminderTime12hPart(path, part, value) {
    const store = ensureStore();
    if (!store) return;
    const current = getTimeByPath(store.settings, path);
    const parts = to12hParts(current);
    if (part === 'hour') parts.hour12 = Number(value);
    if (part === 'minute') parts.minute = Number(value);
    if (part === 'ampm') parts.ampm = value === 'PM' ? 'PM' : 'AM';
    const next24 = from12hParts(parts.hour12, parts.minute, parts.ampm);
    updateReminderSetting(path, next24);
  }

  function updateReminderSetting(path, value) {
    const store = ensureStore();
    if (!store) return;
    const s = store.settings;

    switch (path) {
      case 'enabled':
        s.enabled = !!value;
        if (db.settings) db.settings.reminders = s.enabled && s.workout.enabled;
        break;
      case 'workout.enabled':
        s.workout.enabled = !!value;
        if (db.settings) db.settings.reminders = s.enabled && s.workout.enabled;
        break;
      case 'workout.time': {
        s.workout.time = validTime(value, s.workout.time);
        if (db.profile) db.profile.scheduleTime = s.workout.time;
        const today = todayKey();
        if (timeToMinutes(s.workout.time) > nowMinutes()) {
          delete store.deliveredTags[`workout-due-${today}`];
          delete store.deliveredTags[`workout-missed-${today}`];
        }
        break;
      }
      case 'workout.skipRestDays':
        s.workout.skipRestDays = !!value;
        break;
      case 'water.enabled':
        s.water.enabled = !!value;
        break;
      case 'water.intervalMin':
        s.water.intervalMin = VALID_INTERVALS.includes(Number(value)) ? Number(value) : s.water.intervalMin;
        break;
      case 'water.wakeStart':
        s.water.wakeStart = validTime(value, s.water.wakeStart);
        break;
      case 'water.wakeEnd':
        s.water.wakeEnd = validTime(value, s.water.wakeEnd);
        break;
      case 'nutrition.breakfast.enabled':
        s.nutrition.breakfast.enabled = !!value;
        break;
      case 'nutrition.breakfast.time':
        s.nutrition.breakfast.time = validTime(value, s.nutrition.breakfast.time);
        break;
      case 'nutrition.lunch.enabled':
        s.nutrition.lunch.enabled = !!value;
        break;
      case 'nutrition.lunch.time':
        s.nutrition.lunch.time = validTime(value, s.nutrition.lunch.time);
        break;
      case 'nutrition.dinner.enabled':
        s.nutrition.dinner.enabled = !!value;
        break;
      case 'nutrition.dinner.time':
        s.nutrition.dinner.time = validTime(value, s.nutrition.dinner.time);
        break;
      case 'nutrition.postWorkout.enabled':
        s.nutrition.postWorkout.enabled = !!value;
        break;
      case 'goals.dailyActivity':
        s.goals.dailyActivity = !!value;
        break;
      case 'goals.consistency':
        s.goals.consistency = !!value;
        break;
      case 'goals.weeklyProgress':
        s.goals.weeklyProgress = !!value;
        break;
      case 'goals.personalGoal':
        s.goals.personalGoal = !!value;
        break;
      default:
        return;
    }

    if (typeof saveDB === 'function') saveDB();
    renderReminderSettings();
    evaluateDueReminders();
  }

  function renderReminderSettings() {
    const container = document.getElementById('athlete-notifications-card');
    const store = ensureStore();
    if (!container || !store) return;

    const s = store.settings;
    const perm = permissionBadgeInfo();
    const today = todayWeekdayShort();
    const activePlan = db.activePlan;
    const todayPlanDay = activePlan?.days?.[today];
    const scheduleLabel = activePlan
      ? (todayPlanDay && !todayPlanDay.isRest ? `Today (${today}): ${todayPlanDay.title}` : `Today (${today}): Rest Day`)
      : 'No active plan saved yet (using selected training days).';

    const toggleRow = (label, sub, path, checked) => `
      <label class="notif-setting-row">
        <span class="min-w-0">
          <span class="block text-xs font-bold">${esc(label)}</span>
          ${sub ? `<span class="block text-[11px] text-gray-400">${esc(sub)}</span>` : ''}
        </span>
        <input type="checkbox" ${checked ? 'checked' : ''} data-change="[[&quot;updateReminderSetting&quot;,${inlineJsArg(path)},{&quot;$&quot;:&quot;checked&quot;}]]" class="w-4 h-4 accent-volt-500 rounded shrink-0" />
      </label>
    `;

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="text-lg font-bold flex items-center gap-2"><i data-lucide="bell" class="w-4 h-4 text-volt-500 dark:text-volt-400"></i>Reminder Settings</h2>
          <p class="text-xs text-gray-400 mt-0.5">Smart workout, hydration, nutrition, and goal alerts.</p>
        </div>
        <span class="notif-perm-pill notif-perm-${esc(perm.tone)}">${esc(perm.label)}</span>
      </div>

      <div class="notif-setting-group">
        <p class="notif-setting-heading">General Settings</p>
        ${toggleRow('Enable All Notifications', 'Master switch for in-app and browser alerts', 'enabled', s.enabled)}
        <p class="text-[11px] text-gray-400">${esc(perm.detail)}</p>
        <div class="flex flex-wrap items-center gap-2 pt-1">
          ${perm.status === 'default' ? `<button type="button" data-click="[[&quot;requestNotificationPermission&quot;]]" class="btn-primary px-3.5 py-2 text-xs font-extrabold">Enable Notifications</button>` : ''}
          <button type="button" data-click="[[&quot;sendTestNotification&quot;]]" class="px-3.5 py-2 rounded-full text-xs font-bold border border-gray-300 dark:border-charcoal-600 bg-gray-100 dark:bg-charcoal-800 hover:opacity-90 transition">Test Notification</button>
          <button type="button" data-click="[[&quot;resetReminderPreferences&quot;]]" class="px-3.5 py-2 rounded-full text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition">Reset Preferences</button>
        </div>
        <p class="text-[11px] text-gray-400 pt-1">
          Background Web Push: ${store.push.subscribed ? `Subscribed (${esc(store.push.endpointPreview || 'Active')})` : 'Local-only mode (no backend push server configured yet; Service Worker push listener is ready).'}
        </p>
      </div>

      <div class="notif-setting-group">
        <p class="notif-setting-heading">Workout Reminders</p>
        <p class="text-[11px] text-volt-600 dark:text-volt-400 font-semibold">${esc(scheduleLabel)}</p>
        ${toggleRow('Workout Schedule Reminder', 'Reminds you at your preferred training time', 'workout.enabled', s.workout.enabled)}
        <div class="notif-setting-row">
          <span class="text-xs font-bold">Preferred Reminder Time</span>
          ${renderTime12hPicker('workout.time', s.workout.time, 'Preferred workout reminder time')}
        </div>
        ${toggleRow('Skip Reminders on Rest Days', 'Turn off to receive a recovery-day reminder instead', 'workout.skipRestDays', s.workout.skipRestDays)}
      </div>

      <div class="notif-setting-group">
        <p class="notif-setting-heading">Water Reminders</p>
        ${toggleRow('Hydration Reminders', 'Periodic reminders during your waking hours', 'water.enabled', s.water.enabled)}
        <div class="notif-setting-row">
          <span class="text-xs font-bold">Interval</span>
          <select data-change="[[&quot;updateReminderSetting&quot;,&quot;water.intervalMin&quot;,{&quot;$&quot;:&quot;value&quot;}]]" aria-label="Water reminder interval" class="notif-time-input">
            ${VALID_INTERVALS.map(m => `<option value="${m}" ${s.water.intervalMin === m ? 'selected' : ''}>Every ${m} min</option>`).join('')}
          </select>
        </div>
        <div class="space-y-2">
          <div class="notif-setting-row">
            <span class="text-[11px] font-semibold text-gray-400">Wake Start</span>
            ${renderTime12hPicker('water.wakeStart', s.water.wakeStart, 'Wake start time')}
          </div>
          <div class="notif-setting-row">
            <span class="text-[11px] font-semibold text-gray-400">Wake End</span>
            ${renderTime12hPicker('water.wakeEnd', s.water.wakeEnd, 'Wake end time')}
          </div>
        </div>
      </div>

      <div class="notif-setting-group">
        <p class="notif-setting-heading">Nutrition Reminders</p>
        <div class="notif-setting-row">
          <label class="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" ${s.nutrition.breakfast.enabled ? 'checked' : ''} data-change="[[&quot;updateReminderSetting&quot;,&quot;nutrition.breakfast.enabled&quot;,{&quot;$&quot;:&quot;checked&quot;}]]" class="w-4 h-4 accent-volt-500 rounded" />
            Breakfast
          </label>
          ${renderTime12hPicker('nutrition.breakfast.time', s.nutrition.breakfast.time, 'Breakfast reminder time')}
        </div>
        <div class="notif-setting-row">
          <label class="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" ${s.nutrition.lunch.enabled ? 'checked' : ''} data-change="[[&quot;updateReminderSetting&quot;,&quot;nutrition.lunch.enabled&quot;,{&quot;$&quot;:&quot;checked&quot;}]]" class="w-4 h-4 accent-volt-500 rounded" />
            Lunch
          </label>
          ${renderTime12hPicker('nutrition.lunch.time', s.nutrition.lunch.time, 'Lunch reminder time')}
        </div>
        <div class="notif-setting-row">
          <label class="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" ${s.nutrition.dinner.enabled ? 'checked' : ''} data-change="[[&quot;updateReminderSetting&quot;,&quot;nutrition.dinner.enabled&quot;,{&quot;$&quot;:&quot;checked&quot;}]]" class="w-4 h-4 accent-volt-500 rounded" />
            Dinner
          </label>
          ${renderTime12hPicker('nutrition.dinner.time', s.nutrition.dinner.time, 'Dinner reminder time')}
        </div>
        ${toggleRow('Post-Workout Meal Reminder', 'Reminds you to refuel after completing a session', 'nutrition.postWorkout.enabled', s.nutrition.postWorkout.enabled)}
      </div>

      <div class="notif-setting-group">
        <p class="notif-setting-heading">Fitness Goal Reminders</p>
        ${toggleRow('Daily Activity Reminder', 'Gentle nudge if no activity is logged today', 'goals.dailyActivity', s.goals.dailyActivity)}
        ${toggleRow('Workout Consistency Reminder', 'Keeps your weekly training streak alive', 'goals.consistency', s.goals.consistency)}
        ${toggleRow('Weekly Progress Reminder', 'Weekly check-in for measurements and PRs', 'goals.weeklyProgress', s.goals.weeklyProgress)}
        ${toggleRow('Personal Goal Reminder', 'Tracks progress toward your fitness goal', 'goals.personalGoal', s.goals.personalGoal)}
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  }

  function isTodayWorkoutCompleted() {
    const today = todayKey();
    return Array.isArray(db.workouts) && db.workouts.some(w => w.date === today && w.status === 'completed');
  }

  function evaluateDueReminders() {
    const store = ensureStore();
    if (!store || !store.settings.enabled) return;

    const s = store.settings;
    const today = todayKey();
    const weekday = todayWeekdayShort();
    const nowMin = nowMinutes();
    const completedToday = isTodayWorkoutCompleted();

    // 1. Smart Workout Reminders
    if (s.workout.enabled) {
      const plan = db.activePlan;
      const dayPlan = plan?.days?.[weekday];
      const isTrainingDay = plan
        ? (dayPlan && !dayPlan.isRest)
        : (Array.isArray(db.planBuilder?.selectedDays) && db.planBuilder.selectedDays.includes(weekday));

      if (!isTrainingDay) {
        if (!s.workout.skipRestDays) {
          pushNotification({
            title: 'BodyBhai — Recovery Day',
            description: 'Recovery day! Give your muscles time to rebuild.',
            category: 'workout',
            tag: `rest-day-${today}`,
            targetTab: 'plan'
          });
        }
      } else if (!completedToday) {
        const schedMin = timeToMinutes(s.workout.time);
        const dayTitle = dayPlan?.title ? `${dayPlan.title} ` : '';
        if (nowMin >= schedMin + 180) {
          pushNotification({
            title: 'BodyBhai — Missed Workout?',
            description: "Your workout hasn't been completed today. Get back on track.",
            category: 'workout',
            tag: `workout-missed-${today}`,
            targetTab: 'log'
          });
        } else if (nowMin >= schedMin) {
          pushNotification({
            title: 'BodyBhai — Time to Train!',
            description: dayTitle
              ? `Your ${dayTitle}workout is scheduled. Let's get moving.`
              : 'Time to train! Your scheduled workout is waiting.',
            category: 'workout',
            tag: `workout-due-${today}`,
            targetTab: 'log'
          });
        }
      }
    }

    // 2. Water Reminders (only within waking hours)
    if (s.water.enabled) {
      const startMin = timeToMinutes(s.water.wakeStart);
      const endMin = timeToMinutes(s.water.wakeEnd);
      const withinHours = startMin <= endMin
        ? (nowMin >= startMin && nowMin <= endMin)
        : (nowMin >= startMin || nowMin <= endMin);
      if (withinHours) {
        const slot = Math.floor(nowMin / s.water.intervalMin);
        pushNotification({
          title: 'BodyBhai — Hydration Check',
          description: 'Drink a glass of water to stay hydrated and support recovery.',
          category: 'water',
          tag: `water-${today}-${slot}`,
          targetTab: 'dashboard'
        });
      }
    }

    // 3. Nutrition Meal Reminders
    const meals = [
      ['breakfast', 'Breakfast Reminder', 'Fuel your morning with protein and balanced carbs.'],
      ['lunch', 'Lunch Reminder', 'Time for a balanced midday meal to hit your macro targets.'],
      ['dinner', 'Dinner Reminder', 'Evening meal check-in — wrap up your daily protein goal.']
    ];
    meals.forEach(([key, title, desc]) => {
      const cfg = s.nutrition[key];
      if (!cfg?.enabled) return;
      const mealMin = timeToMinutes(cfg.time);
      if (nowMin >= mealMin && nowMin < mealMin + 120) {
        pushNotification({
          title: `BodyBhai — ${title}`,
          description: desc,
          category: 'nutrition',
          tag: `nutrition-${key}-${today}`,
          targetTab: 'athlete'
        });
      }
    });

    // 4. Fitness Goal Reminders
    if (s.goals.weeklyProgress && new Date().getDay() === 0 && nowMin >= 600) {
      pushNotification({
        title: 'BodyBhai — Weekly Progress Check',
        description: 'Log your body measurements and review your weekly PRs.',
        category: 'goals',
        tag: `goal-weekly-${today}`,
        targetTab: 'progress'
      });
    }
    if (s.goals.dailyActivity && !completedToday && nowMin >= 1080) {
      pushNotification({
        title: 'BodyBhai — Daily Activity Goal',
        description: 'Stay active today — even a short mobility or cardio session counts.',
        category: 'goals',
        tag: `goal-daily-${today}`,
        targetTab: 'dashboard'
      });
    }
  }

  function onWorkoutCompleted(record) {
    const store = ensureStore();
    if (!store || !store.settings.enabled) return;
    const label = record?.title ? `${record.title} complete!` : 'Session complete!';
    pushNotification({
      title: `BodyBhai — ${label}`,
      description: 'Session complete! Another step towards your fitness goal.',
      category: 'workout',
      tag: `workout-complete-${record?.id || todayKey()}`,
      relatedId: record?.id || null,
      targetTab: 'log'
    });

    if (store.settings.nutrition.postWorkout.enabled) {
      pushNotification({
        title: 'BodyBhai — Post-Workout Fuel',
        description: 'Great session! Remember your post-workout protein and hydration.',
        category: 'nutrition',
        tag: `post-workout-meal-${record?.id || todayKey()}`,
        relatedId: record?.id || null,
        targetTab: 'athlete'
      });
    }
  }

  function onPlanUpdated() {
    renderReminderSettings();
    evaluateDueReminders();
  }

  function updateMobileNotifBellVisibility(tabId) {
    const btn = document.getElementById('mobile-notif-btn');
    if (!btn) return;
    btn.classList.toggle('hidden', tabId !== 'dashboard');
  }

  function initNotificationSystem() {
    ensureStore();
    renderNotificationBadges();
    renderReminderSettings();
    updateMobileNotifBellVisibility(typeof activeTab === 'string' ? activeTab : 'dashboard');
    syncPushSubscriptionStatus();
    evaluateDueReminders();

    // Re-evaluate only while app is open/visible; closed-app delivery uses Service Worker + Web Push.
    if (!foregroundTimer) {
      foregroundTimer = setInterval(() => {
        if (!document.hidden) evaluateDueReminders();
      }, 60000);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) evaluateDueReminders();
    });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', event => {
        const msg = event.data;
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'NOTIFICATION_NAVIGATE' && typeof msg.tab === 'string' && typeof switchTab === 'function') {
          switchTab(msg.tab);
        }
        if (msg.type === 'PUSH_SUBSCRIPTION_CHANGED') {
          syncPushSubscriptionStatus().then(renderReminderSettings);
        }
      });
    }
  }

  // Expose public API for app.js and actions.js
  window.normalizeNotificationState = normalizeNotificationState;
  window.initNotificationSystem = initNotificationSystem;
  window.renderReminderSettings = renderReminderSettings;
  window.toggleNotificationCenter = toggleNotificationCenter;
  window.closeNotificationCenterOnBackdrop = closeNotificationCenterOnBackdrop;
  window.openNotificationItem = openNotificationItem;
  window.deleteNotificationItem = deleteNotificationItem;
  window.markAllNotificationsRead = markAllNotificationsRead;
  window.clearAllNotifications = clearAllNotifications;
  window.dismissNotificationIntro = dismissNotificationIntro;
  window.requestNotificationPermission = requestNotificationPermission;
  window.sendTestNotification = sendTestNotification;
  window.resetReminderPreferences = resetReminderPreferences;
  window.updateReminderSetting = updateReminderSetting;
  window.updateReminderTime12hPart = updateReminderTime12hPart;
  window.updateMobileNotifBellVisibility = updateMobileNotifBellVisibility;
  window.subscribeToWebPush = subscribeToWebPush;
  window.unsubscribeFromWebPush = unsubscribeFromWebPush;
  window.onWorkoutCompletedNotification = onWorkoutCompleted;
  window.onPlanUpdatedNotification = onPlanUpdated;
})();
