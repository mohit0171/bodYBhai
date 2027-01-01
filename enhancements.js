/* =========================================================================
 * bodYBhai — Additive Features Module (enhancements.js)
 * Strictly additive, CSP-safe (no inline handlers), zero changes to app.js
 * schemas. Reads `weGogym_db` read-only unless user clicks Undo.
 *
 * Included features:
 *   1. Daily Check-In Card (Water 3.00L & Sleep 7–8h) — Dashboard
 *   2. Weekly Consistency Comparison (+X% vs last week) — Dashboard KPIs
 *   3. Muscle Recovery Status (Ready / Recovering / Fatigued) — Dashboard
 *   4. Progressive Overload Hints — Workout Log (#tab-log)
 *   5. Set Type Tags (W / D / F / Working) — Workout Log (#tab-log)
 *   6. Undo Delete Toast (5s restore snapshot) — Global
 *   7. Shareable PR Milestone Card (PNG download) — Achievements (#tab-levelup)
 * ========================================================================= */
(function () {
  'use strict';

  const DB_KEY = 'weGogym_db';
  const CHECKIN_KEY = 'bodybhai_daily_checkin_v1';
  const SET_TAGS_KEY = 'bodybhai_set_tags_v1';
  const WATER_TARGET = 3.0;

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function readDB() {
    const db = safeParse(DB_KEY, null);
    return db && typeof db === 'object' ? db : { workouts: [], profile: {} };
  }

  function makeEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function daysAgo(dateStr) {
    if (!dateStr) return 999;
    const t = Date.parse(dateStr);
    if (!Number.isFinite(t)) return 999;
    return (Date.now() - t) / (1000 * 60 * 60 * 24);
  }

  function hoursAgo(isoOrDate) {
    if (!isoOrDate) return 9999;
    const t = Date.parse(isoOrDate);
    if (!Number.isFinite(t)) return 9999;
    return (Date.now() - t) / (1000 * 60 * 60);
  }

  // ---------- 1. Daily Check-In (Water & Sleep) ----------
  function mountDailyCheckIn() {
    const dash = document.getElementById('tab-dashboard');
    if (!dash || document.getElementById('bb-daily-checkin-card')) return;

    const t = todayKey();
    const saved = safeParse(CHECKIN_KEY, null);
    const state = saved && saved.date === t
      ? { date: t, water: Math.max(0, Math.min(6, Number(saved.water) || 0)), sleep: Math.max(0, Math.min(14, Number(saved.sleep) || 7.5)) }
      : { date: t, water: 0, sleep: 7.5 };

    const card = makeEl('div', 'surface-card bb-enh-checkin');
    card.id = 'bb-daily-checkin-card';

    const header = makeEl('div', 'bb-enh-row');
    header.append(makeEl('h3', 'bb-enh-title', 'Daily Check-In'), makeEl('span', 'bb-enh-badge', t));

    const grid = makeEl('div', 'bb-enh-grid');

    const waterBox = makeEl('div', 'elevated-box bb-enh-box');
    const wTop = makeEl('div', 'bb-enh-row');
    const wVal = makeEl('span', 'bb-enh-val', '0.00 / 3.00 L');
    wTop.append(makeEl('span', 'bb-enh-label', 'Hydration'), wVal);
    const wTrack = makeEl('div', 'bb-enh-track');
    const wFill = makeEl('div', 'bb-enh-fill');
    wTrack.appendChild(wFill);
    const wBtns = makeEl('div', 'bb-enh-btn-row');
    const wMinus = makeEl('button', 'bb-enh-pill-btn', '-0.25L'); wMinus.type = 'button';
    const wPlus = makeEl('button', 'bb-enh-pill-btn bb-enh-primary', '+0.25L'); wPlus.type = 'button';
    wBtns.append(wMinus, wPlus);
    waterBox.append(wTop, wTrack, wBtns);

    const sleepBox = makeEl('div', 'elevated-box bb-enh-box');
    const sTop = makeEl('div', 'bb-enh-row');
    const sVal = makeEl('span', 'bb-enh-val', '7.5 hrs');
    sTop.append(makeEl('span', 'bb-enh-label', 'Sleep'), sVal);
    const sBtns = makeEl('div', 'bb-enh-btn-row');
    const sMinus = makeEl('button', 'bb-enh-pill-btn', '-0.5h'); sMinus.type = 'button';
    const sPlus = makeEl('button', 'bb-enh-pill-btn bb-enh-primary', '+0.5h'); sPlus.type = 'button';
    sBtns.append(sMinus, sPlus);
    sleepBox.append(sTop, makeEl('div', 'bb-enh-sub', 'Target: 7–8 hours for recovery'), sBtns);

    grid.append(waterBox, sleepBox);
    card.append(header, grid);
    dash.appendChild(card);

    function sync() {
      wVal.textContent = `${state.water.toFixed(2)} / ${WATER_TARGET.toFixed(2)} L`;
      wFill.style.width = `${Math.min(100, (state.water / WATER_TARGET) * 100)}%`;
      sVal.textContent = `${state.sleep.toFixed(1)} hrs`;
    }

    wMinus.addEventListener('click', () => { state.water = Math.max(0, Math.round((state.water - 0.25) * 100) / 100); safeSave(CHECKIN_KEY, state); sync(); });
    wPlus.addEventListener('click', () => { state.water = Math.min(6, Math.round((state.water + 0.25) * 100) / 100); safeSave(CHECKIN_KEY, state); sync(); });
    sMinus.addEventListener('click', () => { state.sleep = Math.max(0, Math.round((state.sleep - 0.5) * 10) / 10); safeSave(CHECKIN_KEY, state); sync(); });
    sPlus.addEventListener('click', () => { state.sleep = Math.min(14, Math.round((state.sleep + 0.5) * 10) / 10); safeSave(CHECKIN_KEY, state); sync(); });
    sync();
  }

  // ---------- 2. Weekly Consistency Comparison Badges ----------
  function renderWeeklyComparison() {
    const db = readDB();
    const done = (Array.isArray(db.workouts) ? db.workouts : []).filter(w => w && w.status === 'completed');

    let curVol = 0, prevVol = 0, curCnt = 0, prevCnt = 0;
    done.forEach(w => {
      const d = daysAgo(w.date);
      const vol = Number(w.totalVolumeKg) || 0;
      if (d >= 0 && d < 7) { curVol += vol; curCnt += 1; }
      else if (d >= 7 && d < 14) { prevVol += vol; prevCnt += 1; }
    });

    function formatDelta(cur, prev) {
      if (prev <= 0 && cur <= 0) return { text: 'No prior week data', tone: 'neutral' };
      if (prev <= 0) return { text: 'New activity this week', tone: 'up' };
      const pct = Math.round(((cur - prev) / prev) * 100);
      if (pct > 0) return { text: `+${pct}% vs last week`, tone: 'up' };
      if (pct < 0) return { text: `${pct}% vs last week`, tone: 'down' };
      return { text: '0% vs last week', tone: 'neutral' };
    }

    const targets = [
      { sel: '.box-dashboard-stat-volume', id: 'bb-delta-vol', info: formatDelta(curVol, prevVol) },
      { sel: '.box-dashboard-stat-workouts', id: 'bb-delta-cnt', info: formatDelta(curCnt, prevCnt) }
    ];

    targets.forEach(t => {
      const host = document.querySelector(t.sel);
      if (!host) return;
      let badge = document.getElementById(t.id);
      if (!badge) {
        badge = makeEl('div', 'bb-delta-pill');
        badge.id = t.id;
        host.appendChild(badge);
      }
      badge.className = `bb-delta-pill is-${t.info.tone}`;
      badge.textContent = t.info.text;
    });
  }

  // ---------- 3. Muscle Recovery Status Card ----------
  const MUSCLE_GROUPS = [
    { key: 'Chest', kw: ['chest', 'bench', 'pec', 'fly', 'push-up', 'pushup', 'dip'] },
    { key: 'Back', kw: ['back', 'row', 'pull-up', 'pullup', 'lat', 'deadlift', 'pulldown'] },
    { key: 'Shoulders', kw: ['shoulder', 'delt', 'overhead', 'ohp', 'lateral', 'press'] },
    { key: 'Arms', kw: ['bicep', 'tricep', 'curl', 'extension', 'arm', 'skull'] },
    { key: 'Legs', kw: ['leg', 'squat', 'lunge', 'quad', 'hamstring', 'calf', 'glute', 'rdl'] },
    { key: 'Core', kw: ['core', 'ab', 'plank', 'crunch', 'twist'] }
  ];

  function mountMuscleRecovery() {
    const dash = document.getElementById('tab-dashboard');
    if (!dash) return;
    let card = document.getElementById('bb-recovery-card');
    if (!card) {
      card = makeEl('div', 'surface-card bb-enh-checkin');
      card.id = 'bb-recovery-card';
      dash.appendChild(card);
    }

    const db = readDB();
    const done = (Array.isArray(db.workouts) ? db.workouts : []).filter(w => w && w.status === 'completed');
    const lastHitHrs = {};
    MUSCLE_GROUPS.forEach(g => { lastHitHrs[g.key] = 9999; });

    done.forEach(w => {
      const hrs = hoursAgo(w.completedAt || w.date);
      const exList = Array.isArray(w.exercises) ? w.exercises : [];
      const blob = [w.title || '', ...exList.map(e => `${e.name || ''} ${e.muscle || ''} ${e.muscleGroup || ''}`)].join(' ').toLowerCase();
      MUSCLE_GROUPS.forEach(g => {
        if (g.kw.some(k => blob.includes(k)) && hrs < lastHitHrs[g.key]) {
          lastHitHrs[g.key] = hrs;
        }
      });
    });

    card.textContent = '';
    const head = makeEl('div', 'bb-enh-row');
    head.append(makeEl('h3', 'bb-enh-title', 'Muscle Recovery Status'), makeEl('span', 'bb-enh-badge', '72h window'));
    const grid = makeEl('div', 'bb-recovery-grid');

    MUSCLE_GROUPS.forEach(g => {
      const h = lastHitHrs[g.key];
      let status = 'Ready';
      let cls = 'is-ready';
      let detail = h < 900 ? `${Math.round(h / 24)}d ago` : 'Fresh';
      if (h < 24) { status = 'Fatigued'; cls = 'is-fatigued'; detail = `${Math.max(1, Math.round(h))}h ago`; }
      else if (h < 72) { status = 'Recovering'; cls = 'is-recovering'; detail = `${Math.round(h)}h ago`; }

      const pill = makeEl('div', `elevated-box bb-recovery-pill ${cls}`);
      pill.append(makeEl('strong', 'bb-enh-label', g.key), makeEl('span', `bb-rec-tag ${cls}`, status), makeEl('span', 'bb-enh-sub', detail));
      grid.appendChild(pill);
    });

    card.append(head, grid);
  }

  // ---------- 4. Progressive Overload Hints + 5. Set Type Tags (W/D/F) ----------
  function mountWorkoutLogEnhancements() {
    const logTab = document.getElementById('tab-log');
    if (!logTab) return;

    const db = readDB();
    const done = (Array.isArray(db.workouts) ? db.workouts : [])
      .filter(w => w && w.status === 'completed')
      .sort((a, b) => Date.parse(b.completedAt || b.date || 0) - Date.parse(a.completedAt || a.date || 0));

    // Progressive Overload Hints card
    let ovCard = document.getElementById('bb-overload-card');
    if (!ovCard) {
      ovCard = makeEl('div', 'surface-card bb-enh-checkin');
      ovCard.id = 'bb-overload-card';
      logTab.appendChild(ovCard);
    }

    const latestByEx = {};
    done.forEach(w => {
      (Array.isArray(w.exercises) ? w.exercises : []).forEach(ex => {
        if (!ex || !ex.name || latestByEx[ex.name]) return;
        const sets = Array.isArray(ex.sets) ? ex.sets : [];
        let best = null;
        sets.forEach(st => {
          const wt = Number(st.weightKg) || 0;
          const rp = Number(st.reps) || 0;
          if (wt > 0 && rp > 0 && (!best || wt > best.wt || (wt === best.wt && rp > best.rp))) {
            best = { wt, rp };
          }
        });
        if (best) latestByEx[ex.name] = best;
      });
    });

    ovCard.textContent = '';
    const ovHead = makeEl('div', 'bb-enh-row');
    ovHead.append(makeEl('h3', 'bb-enh-title', 'Progressive Overload Hints'), makeEl('span', 'bb-enh-badge', 'Next session'));
    ovCard.appendChild(ovHead);

    const exNames = Object.keys(latestByEx).slice(0, 6);
    if (!exNames.length) {
      ovCard.appendChild(makeEl('p', 'bb-enh-sub', 'Complete a workout with weight and reps to see automatic overload targets here.'));
    } else {
      const list = makeEl('div', 'bb-ov-list');
      exNames.forEach(name => {
        const { wt, rp } = latestByEx[name];
        const nextWt = +(wt + 2.5).toFixed(1);
        const row = makeEl('div', 'elevated-box bb-ov-row');
        row.append(
          makeEl('span', 'bb-enh-label', name),
          makeEl('span', 'bb-enh-sub', `Last: ${wt} kg × ${rp} → Try ${nextWt} kg × ${Math.max(4, rp - 2)} or ${wt} kg × ${rp + 1}`)
        );
        list.appendChild(row);
      });
      ovCard.appendChild(list);
    }

    // Set Type Tags (Working / W / D / F) card
    let tagCard = document.getElementById('bb-set-tags-card');
    if (!tagCard) {
      tagCard = makeEl('div', 'surface-card bb-enh-checkin');
      tagCard.id = 'bb-set-tags-card';
      logTab.appendChild(tagCard);
    }

    const tags = safeParse(SET_TAGS_KEY, {});
    const tagCycle = ['Working', 'W', 'D', 'F'];
    const tagLabels = { Working: 'Working Set', W: 'Warm-up (W)', D: 'Drop Set (D)', F: 'Failure (F)' };

    tagCard.textContent = '';
    const tHead = makeEl('div', 'bb-enh-row');
    tHead.append(makeEl('h3', 'bb-enh-title', 'Set Type Tags'), makeEl('span', 'bb-enh-badge', 'W · D · F'));
    tagCard.append(tHead, makeEl('p', 'bb-enh-sub', 'Tap any exercise badge to cycle set tags (stored separately so existing volume & PR math stays untouched).'));

    const tagGrid = makeEl('div', 'bb-tag-grid');
    const tagEx = exNames.length ? exNames : ['Bench Press', 'Barbell Row', 'Squat', 'Overhead Press'];
    tagEx.forEach(name => {
      const cur = tags[name] || 'Working';
      const btn = makeEl('button', `elevated-box bb-tag-btn is-${cur.toLowerCase()}`);
      btn.type = 'button';
      btn.append(makeEl('span', 'bb-enh-label', name), makeEl('span', 'bb-tag-pill', tagLabels[cur]));
      btn.addEventListener('click', () => {
        const next = tagCycle[(tagCycle.indexOf(tags[name] || 'Working') + 1) % tagCycle.length];
        tags[name] = next;
        safeSave(SET_TAGS_KEY, tags);
        mountWorkoutLogEnhancements();
      });
      tagGrid.appendChild(btn);
    });
    tagCard.appendChild(tagGrid);
  }

  // ---------- 6. Scoped Undo Notification & Hold-to-Confirm Reset Controls ----------
  let undoTimer = null;

  function dismissUndoToast() {
    clearTimeout(undoTimer);
    undoTimer = null;
    const existing = document.getElementById('bb-undo-toast');
    if (existing) existing.remove();
  }

  function showDestructiveUndoToast(options) {
    const opts = typeof options === 'string' ? { message: options } : (options || {});
    const message = String(opts.message || 'Data deleted');
    const durationMs = Math.max(5000, Math.min(8000, Number(opts.durationMs) || 6500));
    const onUndo = typeof opts.onUndo === 'function' ? opts.onUndo : null;
    const onExpire = typeof opts.onExpire === 'function' ? opts.onExpire : null;

    dismissUndoToast();

    const el = makeEl('div', 'bb-undo-toast');
    el.id = 'bb-undo-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.style.setProperty('--bb-undo-duration', `${durationMs}ms`);

    const msg = makeEl('span', 'bb-undo-msg', message);
    const actions = makeEl('div', 'bb-undo-actions');

    const undoBtn = makeEl('button', 'bb-undo-btn', 'Undo');
    undoBtn.type = 'button';
    undoBtn.addEventListener('click', async () => {
      if (!onUndo) return;
      clearTimeout(undoTimer);
      undoTimer = null;
      undoBtn.disabled = true;
      undoBtn.textContent = 'Restoring…';
      try {
        await onUndo();
        dismissUndoToast();
      } catch (err) {
        console.error('Undo restore failed:', err);
        undoBtn.disabled = false;
        undoBtn.textContent = 'Undo';
        msg.textContent = 'Could not restore data. Please try again.';
        undoTimer = setTimeout(() => {
          dismissUndoToast();
        }, 4000);
      }
    });

    const closeBtn = makeEl('button', 'bb-undo-dismiss', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.addEventListener('click', () => {
      dismissUndoToast();
      if (onExpire) onExpire();
    });

    const progress = makeEl('div', 'bb-undo-progress');
    progress.setAttribute('aria-hidden', 'true');

    actions.append(undoBtn, closeBtn);
    el.append(msg, actions, progress);
    document.body.appendChild(el);

    undoTimer = setTimeout(() => {
      dismissUndoToast();
      if (onExpire) onExpire();
    }, durationMs);
  }

  window.showDestructiveUndoToast = showDestructiveUndoToast;
  window.dismissUndoToast = dismissUndoToast;

  function initHoldToConfirmButtons() {
    const HOLD_DURATION_MS = 1500;
    const hintEl = document.getElementById('reset-hold-hint');
    const defaultHint = 'Hold any button for 1.5 seconds to start a reset. Releasing early cancels safely.';
    const buttons = document.querySelectorAll('[data-hold-reset]');
    if (!buttons.length) return;

    buttons.forEach(btn => {
      if (btn.dataset.holdBound === '1') return;
      btn.dataset.holdBound = '1';
      btn.style.setProperty('--bb-hold-duration', `${HOLD_DURATION_MS}ms`);

      let timer = null;
      let holding = false;
      let completed = false;
      let hintResetTimer = null;

      function setHint(text) {
        if (!hintEl) return;
        clearTimeout(hintResetTimer);
        hintEl.textContent = text;
        hintResetTimer = setTimeout(() => {
          if (hintEl) hintEl.textContent = defaultHint;
        }, 2800);
      }

      function cancelHold(showEarlyMessage) {
        if (!holding && !timer) return;
        clearTimeout(timer);
        timer = null;
        const wasHolding = holding;
        holding = false;
        btn.classList.remove('is-holding');
        btn.setAttribute('aria-pressed', 'false');
        if (showEarlyMessage && wasHolding && !completed) {
          setHint('Hold cancelled — keep holding for 1.5 seconds to continue.');
        }
      }

      function startHold(e) {
        if (e.type === 'pointerdown' && e.button !== 0 && e.pointerType === 'mouse') return;
        if (holding) return;
        completed = false;
        holding = true;
        btn.classList.add('is-holding');
        btn.setAttribute('aria-pressed', 'true');
        const scope = btn.getAttribute('data-hold-reset');
        clearTimeout(timer);
        timer = setTimeout(() => {
          completed = true;
          holding = false;
          timer = null;
          btn.classList.remove('is-holding');
          btn.setAttribute('aria-pressed', 'false');
          if (typeof window.confirmDestructiveAction === 'function') {
            window.confirmDestructiveAction(scope);
          }
        }, HOLD_DURATION_MS);
      }

      btn.addEventListener('pointerdown', startHold);
      btn.addEventListener('pointerup', () => cancelHold(true));
      btn.addEventListener('pointerleave', () => cancelHold(false));
      btn.addEventListener('pointercancel', () => cancelHold(false));
      btn.addEventListener('blur', () => cancelHold(false));

      btn.addEventListener('keydown', e => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          startHold(e);
        }
      });
      btn.addEventListener('keyup', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          cancelHold(true);
        }
      });
      btn.addEventListener('click', e => {
        // Prevent plain single click from bypassing hold-to-confirm
        if (!completed) {
          e.preventDefault();
          setHint('Press and hold for 1.5 seconds to continue.');
        }
        completed = false;
      });
    });
  }

  // ---------- 7. Shareable PR Milestone Card (PNG Download) ----------
  function downloadPrCard(pr, athleteName) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 608;
    const ctx = canvas.getContext('2d');

    // Dark emerald-lime atmospheric gradient card
    const bg = ctx.createLinearGradient(0, 0, 1080, 608);
    bg.addColorStop(0, '#09100e');
    bg.addColorStop(0.55, '#10201a');
    bg.addColorStop(1, '#1c2b16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 608);

    // Glow orbs
    const g1 = ctx.createRadialGradient(900, 110, 20, 900, 110, 320);
    g1.addColorStop(0, 'rgba(200,245,66,0.30)');
    g1.addColorStop(1, 'rgba(200,245,66,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, 1080, 608);

    const g2 = ctx.createRadialGradient(140, 500, 20, 140, 500, 280);
    g2.addColorStop(0, 'rgba(56,189,248,0.22)');
    g2.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, 1080, 608);

    // Glass panel frame
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(64, 64, 952, 480, 34);
    else ctx.rect(64, 64, 952, 480);
    ctx.fill();
    ctx.stroke();

    // Text
    ctx.fillStyle = '#c8f542';
    ctx.font = '800 22px Inter, system-ui, sans-serif';
    ctx.fillText('PERSONAL RECORD  •  BODYBHAI', 112, 138);

    ctx.fillStyle = '#f4f8f2';
    ctx.font = '900 62px Inter, system-ui, sans-serif';
    ctx.fillText(String(pr.name || 'Exercise').slice(0, 26), 112, 240);

    ctx.fillStyle = '#c8f542';
    ctx.font = '900 112px Inter, system-ui, sans-serif';
    ctx.fillText(`${pr.weightKg} kg`, 112, 378);

    ctx.fillStyle = '#cbd5cf';
    ctx.font = '600 26px Inter, system-ui, sans-serif';
    const meta = `${athleteName || 'Athlete'}  •  ${pr.date || todayKey()}`;
    ctx.fillText(meta, 112, 468);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `bodybhai-pr-${String(pr.name || 'record').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.click();
  }

  function mountPrShareCard() {
    const tab = document.getElementById('tab-levelup');
    if (!tab) return;
    let card = document.getElementById('bb-pr-share-card');
    if (!card) {
      card = makeEl('div', 'surface-card bb-enh-checkin');
      card.id = 'bb-pr-share-card';
      tab.appendChild(card);
    }

    const db = readDB();
    const prs = [];
    (Array.isArray(db.workouts) ? db.workouts : []).forEach(w => {
      if (Array.isArray(w.prs)) {
        w.prs.forEach(p => {
          if (p && p.name && Number(p.weightKg) > 0) {
            prs.push({ name: p.name, weightKg: Number(p.weightKg), date: w.date || todayKey() });
          }
        });
      }
    });

    card.textContent = '';
    const head = makeEl('div', 'bb-enh-row');
    head.append(makeEl('h3', 'bb-enh-title', 'Shareable PR Milestone Card'), makeEl('span', 'bb-enh-badge', 'PNG export'));
    card.appendChild(head);

    if (!prs.length) {
      card.appendChild(makeEl('p', 'bb-enh-sub', 'Hit a Personal Record in your Workout Log to generate a downloadable Liquid Glass PR card.'));
      return;
    }

    const bestByEx = {};
    prs.forEach(p => {
      if (!bestByEx[p.name] || p.weightKg >= bestByEx[p.name].weightKg) bestByEx[p.name] = p;
    });
    const list = Object.values(bestByEx).slice(0, 8);

    const row = makeEl('div', 'bb-enh-row');
    const sel = makeEl('select', 'bb-enh-select');
    sel.setAttribute('aria-label', 'Select PR');
    list.forEach((p, idx) => {
      const opt = makeEl('option', '', `${p.name} — ${p.weightKg} kg (${p.date})`);
      opt.value = String(idx);
      sel.appendChild(opt);
    });
    const btn = makeEl('button', 'bb-enh-pill-btn bb-enh-primary', 'Download PR Card');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      const chosen = list[Number(sel.value) || 0];
      const name = (db.profile && (db.profile.name || db.profile.displayName)) || 'Athlete';
      if (chosen) downloadPrCard(chosen, name);
    });
    row.append(sel, btn);
    card.appendChild(row);
  }


  // ---------- 8. Exact Monthly Report 3D Icons, Consistency Ring & Summary Strip ----------
  const REPORT_KPI_ICONS = [
    { cls: 'is-emerald', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>' },
    { cls: 'is-sky', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>' },
    { cls: 'is-amber', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg>' },
    { cls: 'is-coral', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M9 2h6"/></svg>' },
    { cls: 'is-violet', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' }
  ];

  const REPORT_SEC_ICONS = [
    null, // Section 01 keeps the crisp emerald "01" pill
    { cls: 'is-sky', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 8.7 8.7 21.3a1 1 0 0 1-1.4 0L2.7 16.7a1 1 0 0 1 0-1.4L15.3 2.7a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4Z"/><path d="m7.5 10.5 2 2"/><path d="m10.5 7.5 2 2"/><path d="m13.5 4.5 2 2"/></svg>' },
    { cls: 'is-amber', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>' },
    { cls: 'is-violet', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3"/></svg>' }
  ];

  function getReportMonthLabels() {
    const picker = document.getElementById('report-month-picker');
    const val = picker && picker.value ? picker.value : todayKey().slice(0, 7);
    const parts = val.split('-');
    const y = Number(parts[0]) || 2027;
    const m = (Number(parts[1]) || 1) - 1;
    const cur = new Date(y, m, 1);
    const nxt = new Date(y, m + 1, 1);
    const fmt = d => d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
    return { cur: fmt(cur), next: fmt(nxt) };
  }

  function decorateMonthlyReport() {
    const report = document.getElementById('printable-report-area');
    if (!report) return;

    // 1. Add glossy 3D circular icons to the 5 KPI cards
    const kpiCards = report.querySelectorAll('.report-kpi-grid > *');
    kpiCards.forEach((card, idx) => {
      const def = REPORT_KPI_ICONS[idx];
      if (!def) return;
      if (!card.querySelector('.bb-rep-icon-3d')) {
        const icon = makeEl('span', `bb-rep-icon-3d ${def.cls}`);
        icon.setAttribute('aria-hidden', 'true');
        icon.innerHTML = def.svg;
        card.prepend(icon);
      }
      // Mini circular progress ring on card #3 (Consistency)
      if (idx === 2 && !card.querySelector('.bb-rep-ring')) {
        const m = (card.textContent || '').match(/(\d+)\s*%/);
        const pct = m ? Math.max(0, Math.min(100, Number(m[1]))) : 0;
        const r = 10;
        const circ = 2 * Math.PI * r;
        const off = circ * (1 - pct / 100);
        const ring = makeEl('span', 'bb-rep-ring');
        ring.setAttribute('aria-hidden', 'true');
        ring.innerHTML = `<svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="${r}" fill="none" stroke="rgba(245,158,11,0.25)" stroke-width="3"/><circle cx="13" cy="13" r="${r}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${off}" transform="rotate(-90 13 13)"/></svg>`;
        card.appendChild(ring);
      }
    });

    // 2. Replace section 02-04 numeric dots with glossy 3D rounded-square icon badges
    const sections = report.querySelectorAll('.report-section');
    sections.forEach((sec, idx) => {
      const def = REPORT_SEC_ICONS[idx];
      if (!def) return;
      const titleEl = sec.querySelector('.report-section-title');
      if (!titleEl || titleEl.querySelector('.bb-rep-sec-icon')) return;
      const firstBadge = titleEl.querySelector('span:first-child');
      if (firstBadge) firstBadge.style.display = 'none';
      const icon = makeEl('span', `bb-rep-sec-icon ${def.cls}`);
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = def.svg;
      titleEl.prepend(icon);
    });

    // 3. Add Monthly Summary strip at the bottom of the report
    let strip = document.getElementById('bb-rep-summary-strip');
    const labels = getReportMonthLabels();
    if (!strip) {
      strip = makeEl('div', 'bb-rep-summary-strip');
      strip.id = 'bb-rep-summary-strip';
      report.appendChild(strip);
    }
    strip.textContent = '';
    strip.appendChild(makeEl('span', 'bb-rep-summary-label', 'MONTHLY SUMMARY'));
    const pills = makeEl('div', 'bb-rep-pills');
    pills.appendChild(makeEl('span', 'bb-rep-pill', `Reporting Period: ${labels.cur}`));
    pills.appendChild(makeEl('span', 'bb-rep-pill', `Next Check-In: ${labels.next}`));
    const statusPill = makeEl('span', 'bb-rep-pill is-active');
    statusPill.append(makeEl('span', 'bb-rep-status-dot'), document.createTextNode('Status: Active'));
    pills.appendChild(statusPill);
    strip.appendChild(pills);
  }

  window.decorateMonthlyReport = decorateMonthlyReport;

  function refreshAll() {
    mountDailyCheckIn();
    renderWeeklyComparison();
    mountMuscleRecovery();
    mountWorkoutLogEnhancements();
    mountPrShareCard();
    decorateMonthlyReport();
  }

  function init() {
    initHoldToConfirmButtons();
    refreshAll();
    window.addEventListener('beforeprint', decorateMonthlyReport);
    window.addEventListener('afterprint', () => setTimeout(decorateMonthlyReport, 40));
    document.addEventListener('change', e => {
      if (e.target && e.target.id === 'report-month-picker') setTimeout(decorateMonthlyReport, 160);
    });
    // Refresh live cards when switching tabs
    document.addEventListener('click', e => {
      if (e.target.closest('#desktop-nav button, #mobile-more-grid button')) {
        setTimeout(refreshAll, 120);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
