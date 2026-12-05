/* ninja-voice-game – dashboard.js
   לוח מצב המשחק (בודק בלבד, כפתור 📋 Dashboard במסך הראשי).
   לכל שלב: סטטוס (במסע / בפיתוח / מבוטל), הכוכבים של הילדים, דירוג שביעות רצון 1–5, הערה, וכפתור ביטול.
   נשמר ב-ninjaVoice_dash ומסתנכרן בין המכשירים של זיו (ls-sync). שלב מבוטל נעלם מהמשחק – ראה isOff ב-config.js.
   "Copy for Claude" מעתיק סיכום; זיו מדביק אותו בשרשור, וקלוד שומר אותו ב-STAGE-STATUS.md ומעדכן את OFF_WORDS. */

let dashTab = 'all';
const dEsc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

function dashLoad() { const d = load('dash', null); return d && d.s ? d : { v: 1, s: {} }; }
function dashSet(w, patch) {
  const d = dashLoad(), e = Object.assign({}, d.s[w], patch);
  if (!e.r) delete e.r; if (!e.n) delete e.n;
  if (typeof e.off === 'boolean' && e.off === OFF_WORDS.includes(w)) delete e.off;   // שווה למה שבקוד – אין צורך לשמור
  if (Object.keys(e).length) d.s[w] = e; else delete d.s[w];
  d.at = new Date().toISOString(); store('dash', d);
}
function dashStatus(w) { return isOff(w) ? 'off' : DEV_WORDS.includes(w) ? 'dev' : 'journey'; }
const DASH_STATUS = { journey: 'Journey', dev: '🚧 In progress', off: 'Off' };

function dashRows() {                                                         // כל השלבים, לפי סדר המסע
  return WORDS.map(w => ({ w, i: lessonIdx(w) })).filter(o => o.i >= 0);
}
function dashKids() { return players.filter(p => p.id !== 'tester' && String(p.name || '').trim().toLowerCase() !== 'tester'); }

function openDash() { hideAllOverlays(); $('dash').classList.add('show'); $('dashMsg').textContent = ''; renderDash(); }

function renderDash() {
  const rows = dashRows(), s = dashLoad().s, kids = dashKids();
  const cnt = { journey: 0, dev: 0, off: 0 }; let rated = 0;
  rows.forEach(o => { cnt[dashStatus(o.w)]++; if ((s[o.w] || {}).r) rated++; });
  $('dashSum').innerHTML =
    '<span class="chip journey">Journey ' + cnt.journey + '</span>' +
    '<span class="chip dev">🚧 In progress ' + cnt.dev + '</span>' +
    '<span class="chip off">Off ' + cnt.off + '</span>' +
    '<span class="chip">Rated ' + rated + ' / ' + rows.length + '</span>';
  const tabs = [['all', 'All'], ['journey', 'Journey'], ['dev', 'In progress'], ['off', 'Off'], ['unrated', 'Not rated']];
  $('dashTabs').innerHTML = '';
  tabs.forEach(([k, label]) => {
    const b = document.createElement('button');
    b.className = 'dtab' + (dashTab === k ? ' on' : ''); b.textContent = label;
    b.onclick = () => { dashTab = k; renderDash(); };
    $('dashTabs').appendChild(b);
  });

  const list = $('dashList'); list.innerHTML = '';
  const shown = rows.filter(o => dashTab === 'all' ? true : dashTab === 'unrated' ? !(s[o.w] || {}).r : dashStatus(o.w) === dashTab);
  if (!shown.length) { list.innerHTML = '<p class="dashEmpty">No stages here.</p>'; return; }
  shown.forEach(({ w, i }) => {
    const e = s[w] || {}, st = dashStatus(w), stg = STAGES[i];
    const row = document.createElement('div'); row.className = 'drow ' + st;
    const kidStars = kids.map(p => { const n = (load('p' + p.id + '_stars', {})[i]) || 0;
      return '<span class="kid">' + dEsc(p.name) + ' ' + '★'.repeat(n) + '<i>' + '☆'.repeat(3 - n) + '</i></span>'; }).join('');
    row.innerHTML =
      '<div class="dmain">' +
        '<span class="dno">' + WORDS.indexOf(w) + '</span>' +
        '<span class="dico">' + (WORD_ICON[w] || '•') + '</span>' +
        '<div class="dname"><b>' + dEsc(stg.name) + '</b> <span class="pill ' + st + '">' + DASH_STATUS[st] + '</span>' +
          '<div class="dhint">' + dEsc(stg.hint || '') + '</div>' +
          (kids.length ? '<div class="dkids">' + kidStars + '</div>' : '') + '</div>' +
        '<div class="dctl"><div class="rate" role="group" aria-label="How happy are you with this stage"></div>' +
          '<button class="tgl">' + (st === 'off' ? 'Turn on' : 'Turn off') + '</button></div>' +
      '</div>' +
      '<input class="dnote" type="text" id="dnote_' + w.replace(/\W/g, '_') + '" placeholder="Note for Claude…" maxlength="300">';
    const rate = row.querySelector('.rate');
    for (let k = 1; k <= 5; k++) {
      const b = document.createElement('button');
      b.className = 'rs' + (k <= (e.r || 0) ? ' on' : ''); b.textContent = '★'; b.setAttribute('aria-label', k + ' of 5');
      b.onclick = () => { dashSet(w, { r: e.r === k ? 0 : k }); renderDash(); };   // לחיצה על אותו כוכב – מוחקת את הדירוג
      rate.appendChild(b);
    }
    const tgl = row.querySelector('.tgl');
    if (w === 'jump') { tgl.disabled = true; tgl.title = 'JUMP is station 0 – it cannot be turned off'; }   // המסע מתחיל ב-JUMP
    else tgl.onclick = () => { dashSet(w, { off: st !== 'off' }); renderDash(); };
    const note = row.querySelector('.dnote'); note.value = e.n || '';
    note.onchange = () => dashSet(w, { n: note.value.trim() });
    list.appendChild(row);
  });
}

function dashReport() {                                                       // הטקסט שזיו מדביק לקלוד
  const d = dashLoad(), rows = dashRows(), lines = [], off = [];
  rows.forEach(({ w, i }) => {
    const e = d.s[w] || {}, st = dashStatus(w);
    if (st === 'off') off.push(w);
    if (!e.r && !e.n && typeof e.off !== 'boolean') return;
    lines.push('- ' + STAGES[i].name + ' [' + w + '] (' + st + ')' + (e.r ? ' ' + '★'.repeat(e.r) + '☆'.repeat(5 - e.r) : '') + (e.n ? ' – ' + e.n : ''));
  });
  const now = new Date(), pad = n => String(n).padStart(2, '0');
  return 'Ninja Voice – stage dashboard (' + now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ')\n' +
    'OFF: ' + (off.length ? off.join(', ') : 'none') + '\n' +
    'RATED / NOTES:\n' + (lines.length ? lines.join('\n') : '- none') + '\n' +
    'DATA: ' + JSON.stringify(d.s);
}

async function dashCopy() {
  const txt = dashReport();
  try { await navigator.clipboard.writeText(txt); }
  catch (e) {                                                                 // גיבוי: בחירה והעתקה ישנה
    const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) {} ta.remove();
  }
  $('dashMsg').textContent = 'Copied ✓ – paste it in the Claude thread';
}

$('dashBtn').onclick = openDash;
$('dashCopy').onclick = dashCopy;
$('dashBack').onclick = closeOrder;                                              // חזרה למסך הראשי (כמו ב-Order)
