'use strict';
const KEY = 'weGogym_db', META = 'weGogym_athlete', root = document.getElementById('root');
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const EXP = [
  ['Beginner', 'Less than 1 year of consistent workout experience.'],
  ['Intermediate', 'More than 1 year and up to 3 years of workout experience.'],
  ['Advanced', 'More than 3 years of consistent workout experience.']
];
const GOALS = [['Strength','Lift heavier and perform better'],['Muscle Growth','Build muscle and improve physique'],['Fat Loss','Lose fat while keeping muscle'],['Endurance','Improve stamina and cardio'],['Calisthenics','Master bodyweight movements']];
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = { Strength:'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12', 'Muscle Growth':'M3 17l6-6 4 4 8-8M15 7h6v6', 'Fat Loss':'M12 3c1 5 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 0 3 3 3 3-5z', Endurance:'M3 12h4l3-7 4 14 3-7h4', Calisthenics:'M4 4h16M8 4v4M16 4v4M12 9v6M8 8l4 3 4-3M9 21l3-6 3 6' };
const SEX = [['male','Male'],['female','Female'],['unspecified','Prefer not to say']];
const HEAD = ["Let’s get to know you","Know your starting point","Your training experience","Set your training days","What’s your main goal?","Your athlete profile is ready"];
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return undefined; } };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const img = v => /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(v || '') ? v : '';
let db = read(KEY), stored = read(META), meta = stored && typeof stored === 'object' ? stored : {}, step = 0, returnToReview = false, error = '', shownStep = -1;
const f = { name:'', age:'', sex:'', avatar:'', weight:'', height:'', target:'', unit:'kg', level:'', days:[], goal:'' };
const done = db?.profile && (meta.id || db.profile.name !== 'Athlete' || db.workouts?.length || db.measurements?.length);
if (done) {
  const p = db.profile;
  Object.assign(f, { name:p.name, age:p.age, sex:p.sex, avatar:img(p.avatar), weight:p.currentWeightKg, height:p.heightCm, target: meta.noTarget ? '' : p.targetWeightKg, level:p.level, goal:p.goal, days:db.planBuilder?.selectedDays || [] });
}
const kg = v => Math.round((f.unit === 'lb' ? v * 0.45359237 : +v) * 10) / 10;
const picks = (key, list, cls = '') => `<div class="opts ${cls}">${list.map(([v, d]) => {
  const on = key === 'days' ? f.days.includes(v) : f[key] === v;
  const inner = key === 'sex' ? d : key === 'days' ? v : `${ICON[v] ? svg(ICON[v]) : ''}<span><b>${v}</b><small>${d}</small></span>`;
  return `<button class="pick" data-key="${key}" data-val="${v}" aria-pressed="${on}">${inner}</button>`; }).join('')}</div>`;
const field = (key, label, type = 'number', extra = 'inputmode="decimal"') => `<label>${label}<input id="${key}" type="${type}" value="${esc(f[key])}" ${extra}></label>`;
const brandLockup = (cls = '') => `<div class="brand-lockup ${cls}"><img class="brand-logo" src="icons/icon-512.png" alt="" /><span class="brand-name">bodYBhai</span></div>`;
const bar = (...b) => `<div class="bar">${b.map(([act, text, alt]) => `<button class="btn ${alt ? 'alt' : ''}" data-act="${act}">${text}</button>`).join('')}</div>`;

function welcome() {
  const rows = [['Strength','Train smarter','Plans, exercise library, body map and workout logging'],['Muscle Growth','Track your progress','Measurements, charts, records and calendar'],['Fat Loss','Level up','XP, badges, streaks and challenges'],['Endurance','Stay consistent','See your improvements and mark milestones']];
  return `${brandLockup('brand-header')}<h1>Your fitness journey starts here</h1><p class="mute">Plan, train, track and level up at your own pace, from your first workout to serious strength.</p>
  <div class="list">${rows.map(([i, t, d]) => `<div>${svg(ICON[i])}<span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div><small>Takes about a minute. Your profile stays in this browser.</small>${bar(['next','Create my athlete profile'])}`;
}
function form() {
  const photo = `<div class="photo">${f.avatar ? `<img class="av" alt="Your photo" src="${f.avatar}">` : `<span class="av">${svg('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0')}</span>`}<div><b>Profile photo</b><small>Optional</small><label class="btn alt sm file">${f.avatar ? 'Change' : 'Upload'}<input id="file" type="file" accept="image/jpeg,image/png,image/webp"></label> ${f.avatar ? '<button class="btn alt sm" data-act="noavatar">Remove</button>' : ''}</div></div>`;
  const body = step === 1 ? photo + field('name','Full name','text','maxlength="80" autocomplete="name"') + field('age','Age','number','inputmode="numeric"') + '<span class="label">Sex</span>' + picks('sex', SEX, 'seg')
    : step === 2 ? `<label>Weight unit<select id="unit"><option>kg</option><option ${f.unit === 'lb' ? 'selected' : ''}>lb</option></select></label><div class="two">${field('weight',`Weight (${f.unit})`)}${field('height','Height (cm)')}</div>` + field('target',`Target weight (${f.unit}), optional`)
    : step === 3 ? picks('level', EXP)
    : step === 4 ? picks('days', DAYS.map(d => [d, d]), 'days') + `<p class="mute" style="margin-top:16px">${f.days.length} ${f.days.length === 1 ? 'day' : 'days'} a week</p>`
    : step === 5 ? picks('goal', GOALS) : review();
  const sub = ['','This appears on your athlete card.','Your baseline for tracking progress.','Pick the closest match.','Choose the days you plan to train.','Choose one primary goal.','Check the details before you start.'][step];
  return `<div class="head">${brandLockup()}<small>Step ${step} of 6</small></div><div class="track" aria-hidden="true"><i style="width:${step / 6 * 100}%"></i></div><h1>${HEAD[step-1]}</h1><p class="mute">${sub}</p>${body}<p class="err" role="alert">${esc(error)}</p>${bar(['back','Back',true], step === 6 ? ['save','Get started'] : ['next','Continue'])}`;
}
function review() {
  const rows = [[1,'About you',`${f.name}, ${f.age}, ${SEX.find(s => s[0] === f.sex)?.[1]}`],[2,'Body',`${f.weight} ${f.unit}, ${f.height} cm${f.target ? `, target ${f.target} ${f.unit}` : ''}`],[3,'Experience',f.level],[4,'Training days',f.days.join(', ')],[5,'Goal',f.goal]];
  return (f.avatar ? `<img class="av" alt="Your photo" src="${f.avatar}">` : '') + `<div class="list">${rows.map(([n, t, v]) => `<div class="row"><span><small>${t}</small><b>${esc(v)}</b></span><button class="btn alt sm" data-edit="${n}">Edit</button></div>`).join('')}</div>`;
}
function openCrop(bmp) {
  const d = document.createElement('dialog');
  d.innerHTML = `<b>Position your photo</b><small>Drag to move. Use the slider to zoom.</small><p></p><canvas id="crop" width="320" height="320" tabindex="0" aria-label="Crop area. Arrow keys move the photo."></canvas><input type="range" min="1" max="4" step="0.01" value="1" aria-label="Zoom"><div class="two"><button class="btn alt">Cancel</button><button class="btn">Use photo</button></div>`;
  document.body.append(d); d.showModal();
  const c = d.querySelector('canvas'), x = c.getContext('2d'), [cancel, use] = d.querySelectorAll('button');
  let zoom = 1, ox = 0, oy = 0, last = null;
  const paint = mask => { const k = Math.max(320 / bmp.width, 320 / bmp.height) * zoom, w = bmp.width * k, h = bmp.height * k;
    const mx = (w - 320) / 2, my = (h - 320) / 2; ox = Math.min(mx, Math.max(-mx, ox)); oy = Math.min(my, Math.max(-my, oy));
    x.fillStyle = '#000'; x.fillRect(0, 0, 320, 320); x.drawImage(bmp, ox - mx, oy - my, w, h);
    if (mask) { x.fillStyle = '#000a'; x.beginPath(); x.rect(0, 0, 320, 320); x.moveTo(318, 160); x.arc(160, 160, 158, 0, Math.PI * 2); x.fill('evenodd'); } };
  const move = (dx, dy) => { ox += dx; oy += dy; paint(true); };
  c.onpointerdown = e => { last = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (!last) return; const r = 320 / c.clientWidth; move((e.clientX - last[0]) * r, (e.clientY - last[1]) * r); last = [e.clientX, e.clientY]; };
  c.onpointerup = c.onpointercancel = () => { last = null; };
  c.onkeydown = e => { const m = { ArrowLeft:[-8,0], ArrowRight:[8,0], ArrowUp:[0,-8], ArrowDown:[0,8] }[e.key]; if (m) { e.preventDefault(); move(...m); } };
  d.querySelector('input').oninput = e => { const n = +e.target.value; ox *= n / zoom; oy *= n / zoom; zoom = n; paint(true); };
  cancel.onclick = () => d.close();
  use.onclick = () => { paint(false); f.avatar = c.toDataURL('image/jpeg', 0.85); d.close(); render(); };
  d.onclose = () => d.remove();
  paint(true);
}
function problem(n) {
  const between = (v, a, b) => v !== '' && +v >= a && +v <= b;
  if (n === 1) return f.name.trim().length < 2 ? 'Enter your name (at least 2 characters).' : !between(f.age, 13, 100) || !Number.isInteger(+f.age) ? 'Enter a whole-number age from 13 to 100.' : !f.sex ? 'Choose an option for sex.' : '';
  if (n === 2) return !between(f.weight && kg(f.weight), 25, 300) ? 'Enter a current weight between 25 and 300 kg.' : !between(f.height, 100, 250) ? 'Enter height from 100 to 250 cm.' : f.target !== '' && !between(kg(f.target), 25, 300) ? 'Enter a target weight between 25 and 300 kg, or leave it empty.' : '';
  return n === 3 && !f.level ? 'Choose your experience level.' : n === 4 && !f.days.length ? 'Pick at least one training day.' : n === 5 && !f.goal ? 'Choose one goal.' : '';
}
function save() {
  for (let n = 1; n <= 5; n++) if ((error = problem(n))) { step = n; return render(); }
  const next = db || {};
  const weight = kg(f.weight);
  next.profile = { ...next.profile, name:f.name.trim().replace(/\s+/g, ' '), age:+f.age, sex:f.sex, avatar:f.avatar, currentWeightKg:weight, heightCm:+f.height, targetWeightKg: f.target === '' ? weight : kg(f.target), level:f.level, goal:f.goal };
  const planGoal = { 'General Fitness':'Muscle Growth', 'Athletic Performance':'Strength' }[f.goal] || f.goal;
  next.planBuilder = { ...next.planBuilder, goal:planGoal, level:f.level, selectedDays:DAYS.filter(d => f.days.includes(d)), daysPerWeek:f.days.length };
  if (f.unit === 'lb') next.settings = { ...next.settings, units:'imperial' };
  const now = new Date().toISOString();
  meta = { id: meta.id || 'BB-' + crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(7, '0'), createdAt: meta.createdAt || now, updatedAt: now, noTarget: f.target === '', autoTarget: f.target === '' ? weight : null };
  try { localStorage.setItem(KEY, JSON.stringify(next)); localStorage.setItem(META, JSON.stringify(meta)); }
  catch (_) { error = 'Could not save. Free up browser storage and try again.'; return render(); }
  db = next; showCard();
}
function showCard() {
  history.replaceState(null, '', '?card');
  if (!meta.id) { meta.id = 'BB-' + crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(7, '0'); localStorage.setItem(META, JSON.stringify(meta)); }
  root.innerHTML = `${brandLockup()}<h1>Welcome, ${esc(db.profile.name)}</h1><canvas class="card" width="1080" height="1500" role="img" aria-label="Athlete card for ${esc(db.profile.name)}, ID ${esc(meta.id)}"></canvas><p style="display:flex;gap:10px"><button class="btn alt" data-act="edit">Edit profile</button><button class="btn alt" data-act="download">Download card</button></p>${bar(['go','Continue to bodYBhai'])}`;
  draw(root.querySelector('canvas'));
}
function draw(c) {
  const x = c.getContext('2d'), p = db.profile;
  const text = (t, px, py, size, color='#fff', weight=700, max=936) => { x.fillStyle = color; x.font = `${weight} ${size}px system-ui, sans-serif`; x.fillText(t, px, py, max); };
  x.fillStyle = '#141911'; x.fillRect(0, 0, 1080, 1500); x.fillStyle = '#84cc16'; x.fillRect(0, 0, 1080, 18);
  const brand = new Image(); brand.onload = () => x.drawImage(brand, 72, 62, 104, 104); brand.src = 'icons/icon-512.png'; text('bodYBhai', 196, 132, 48, '#fff', 900); text('Athlete Identity Card', 72, 205, 32, '#a1ad98', 500);
  x.strokeStyle = '#2b3327'; x.lineWidth = 2; [760, 900, 1040, 1180, 1320].forEach(y => { x.beginPath(); x.moveTo(72, y); x.lineTo(1008, y); x.stroke(); });
  const circle = () => { x.beginPath(); x.arc(222, 390, 150, 0, 7); };
  circle(); x.fillStyle = '#84cc16'; x.fill(); x.lineWidth = 8; x.strokeStyle = '#84cc16'; x.stroke(); text(String(p.name).slice(0, 2).toUpperCase(), 140, 425, 100, '#10240a', 900);
  if (img(p.avatar)) { const i = new Image(); i.onload = () => { x.save(); circle(); x.clip(); const s = Math.min(i.width, i.height); x.drawImage(i, (i.width-s)/2, (i.height-s)/2, s, s, 72, 240, 300, 300); x.restore(); }; i.src = p.avatar; }
  text(p.name, 72, 650, 80, '#fff', 900); text(meta.id, 72, 710, 36, '#84cc16');
  const xp = (db.progression?.xpTransactions || []).reduce((s, t) => s + (Number(t.amount ?? t.xp) || 0), 0);
  let level = 1; const need = l => l <= 1 ? 0 : l <= 6 ? (l-1)*100 : l <= 11 ? 500+(l-6)*200 : l <= 21 ? 1500+(l-11)*250 : l <= 36 ? Math.round(4000+(l-21)*4000/15) : 8000+(l-36)*300;
  while (xp >= need(level + 1)) level++;
  const rank = level <= 5 ? 'Rookie' : level <= 10 ? 'Grinder' : level <= 20 ? 'Athlete' : level <= 35 ? 'Elite' : 'Legend';
  const rows = [['Age', p.age], ['Gender', p.sex === 'unspecified' ? 'Not shared' : p.sex === 'male' ? 'Male' : 'Female'], ['Height', `${p.heightCm} cm`], ['Weight', `${p.currentWeightKg} kg`], ['Goal', p.goal], ['Experience', p.level], ['Rank', `${rank}, level ${level}`], ['XP', xp]];
  rows.forEach(([k, v], i) => { const px = 72 + (i % 2) * 490, py = 810 + Math.floor(i / 2) * 140; text(k, px, py, 30, '#a1ad98', 500); text(v, px, py + 52, 44, '#fff', 800, 450); });
  text('Training days', 72, 1385, 30, '#a1ad98', 500); text((db.planBuilder?.selectedDays || []).join('  '), 72, 1440, 44, '#84cc16', 800);
}
function render() {
  document.body.classList.toggle('welcome-page', step === 0);
  const id = document.activeElement?.dataset?.val;
  root.innerHTML = step ? form() : welcome();
  root.classList.remove('enter');
  if (step !== shownStep) { void root.offsetWidth; root.classList.add('enter'); shownStep = step; }
  if (id) root.querySelector(`[data-val="${id}"]`)?.focus();
}
root.addEventListener('input', e => { if (e.target.id in f && e.target.id !== 'unit') f[e.target.id] = e.target.value; });
root.addEventListener('change', async e => {
  if (e.target.id === 'unit') { const to = e.target.value; const conv = v => v === '' ? '' : Math.round((to === 'lb' ? v / 0.45359237 : v * 0.45359237) * 10) / 10; f.weight = conv(f.weight); f.target = conv(f.target); f.unit = to; return render(); }
  const file = e.target.id === 'file' && e.target.files[0]; if (!file) return;
  try {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 8e6) throw 0;
    error = ''; openCrop(await createImageBitmap(file)); e.target.value = ''; return;
  } catch (_) { error = 'Choose a JPEG, PNG or WebP image under 8 MB.'; }
  render();
});
root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const { key, val, act, edit } = b.dataset;
  if (key) { if (key === 'days') f.days = f.days.includes(val) ? f.days.filter(d => d !== val) : [...f.days, val]; else f[key] = val; error = ''; return render(); }
  if (edit) { step = +edit; returnToReview = true; }
  else if (act === 'next') { if (step && (error = problem(step))) return render(); step = returnToReview ? 6 : step + 1; returnToReview = false; }
  else if (act === 'back') { step--; returnToReview = false; }
  else if (act === 'save') return save();
  else if (act === 'edit') { step = 6; }
  else if (act === 'noavatar') f.avatar = '';
  else if (act === 'go') return location.replace('main.html');
  else if (act === 'download') return root.querySelector('canvas').toBlob(blob => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${meta.id}-athlete-card.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  else if (act === 'raw') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([localStorage.getItem(KEY)])); a.download = 'bodybhai-recovery.txt'; return a.click(); }
  else if (act === 'recreate') { try { localStorage.setItem(KEY + '_corrupt_copy', localStorage.getItem(KEY)); } catch (_) { error = 'No room to keep a copy. Download your data first.'; return; } localStorage.removeItem(KEY); db = null; }
  error = ''; render(); window.scrollTo(0, 0);
});
if (db === undefined) root.innerHTML = `<h1>Your saved data can’t be read</h1><p>Nothing has been deleted. Download a copy first. Creating a new profile also keeps a copy in this browser.</p>${bar(['raw','Download my data',true], ['recreate','Create new profile'])}`;
else if (done && !new URLSearchParams(location.search).has('card')) location.replace('main.html');
else if (done) showCard();
else render();
