/* ninja-voice-game – sk-pony.js   (שלב בפיתוח – 5 בדצמבר 2026)
   החבר המורה, שלב ראשון: PICK UP (מסמך "שלבי החבר המורה").
   פוני רעב שוכב עצוב ליד עץ תפוחים גדול. החבר מנער את העץ ("Shake, shake!"), תפוח נופל, החבר מרים ("I pick up the apple!") ומגיש לפוני.
   אחר כך בכל תור: החבר מנער, תפוח מתגלגל אל הנינג'ה, הילד אומר PICK UP – הנינג'ה מרים ומגיש. הפוני לועס ושמח יותר בכל תפוח.
   שתיקה או מילה אחרת – החבר מדגים שוב לאט ("Pick... up!"). שלושה תורות; בשלישי החבר רק שואל "What do we say?" (בלי צ'יפ).
   בסוף הפוני שבע, קם, הנינג'ות עולות על הגב והוא דוהר הלאה.   נבנה על sketchkit.js. */

const PN = { scale: 1.3, tree: 25, fx: 33, px: 64, nAp: 18, fAp: 30, rounds: 3, quiet: 5,
  praise: ['Yes!', 'Great!'] };                                                 // מעט מילים: הילד צריך לשמוע בעיקר את PICK UP
const PN_LOOKS = {                                                                   // אפשרויות עיצוב לפוני
  caramel: { coat: '#d39b5f', dark: '#b97c43', light: '#f1cf9f', mane: '#7a3f22', mane2: '#9a5430', hoof: '#4a3226', eye: '#2a1a12', eyes: 'puppy' },
  cream:   { coat: '#f6ead8', dark: '#dcc6a8', light: '#fffaf0', mane: '#e879a6', mane2: '#f5a3c4', hoof: '#8b6b5a', eye: '#3b2a4a', eyes: 'puppy' },
  grey:    { coat: '#b8bcc6', dark: '#8f95a3', light: '#e2e5ec', mane: '#4b5163', mane2: '#6b7285', hoof: '#3a3f4b', eye: '#1f2430', eyes: 'sleepy', dapple: 1 },
  chestnut:{ coat: '#b5653a', dark: '#93502c', light: '#f3d2b5', mane: '#f1e0c0', mane2: '#fff3dc', hoof: '#4a2f22', eye: '#2a1a12', eyes: 'puppy', blaze: 1 } };
let PN_C = PN_LOOKS.caramel;

/* ---------- ציור ---------- */
function pnApple(x, y, r) {
  r = r || 1.6;
  ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(x - r * 0.32, y, r * 0.78, 0, Math.PI * 2); ctx.arc(x + r * 0.32, y, r * 0.78, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(127,29,29,.3)'; ctx.beginPath(); ctx.arc(x + r * 0.35, y + r * 0.25, r * 0.62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(x - r * 0.5, y - r * 0.3, r * 0.22, r * 0.32, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.moveTo(x, y - r * 0.55); ctx.lineTo(x + r * 0.12, y - r * 1.05); ctx.stroke();
  ctx.fillStyle = '#22a14a'; ctx.beginPath(); ctx.ellipse(x + r * 0.45, y - r * 0.95, r * 0.42, r * 0.2, -0.45, 0, Math.PI * 2); ctx.fill();
}
function pnTree(x, g, shake) {                                                     // עץ תפוחים גבוה; shake = הזזה של הצמרת
  const s = shake || 0;
  ctx.fillStyle = '#6b3f1f'; ctx.beginPath();
  ctx.moveTo(x - 2.6, g); ctx.quadraticCurveTo(x - 1.4, g - 10, x - 1.5 + s * 0.3, g - 24); ctx.lineTo(x + 1.5 + s * 0.3, g - 24); ctx.quadraticCurveTo(x + 1.4, g - 10, x + 2.6, g); ctx.fill();
  ctx.strokeStyle = '#6b3f1f'; ctx.lineCap = 'round'; ctx.lineWidth = 1.3;
  [[-1, -18, -7, -27], [1, -20, 7, -29], [0, -23, -1 + s * 0.5, -33]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(x + a, g + b); ctx.lineTo(x + c + s, g + d); ctx.stroke(); });
  ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.beginPath(); ctx.ellipse(x, g + 0.3, 13, 1.4, 0, 0, Math.PI * 2); ctx.fill();
  const blobs = [[0, -36, 11], [-9, -31, 8], [9, -31, 8.5], [-5, -42, 7.5], [6, -42, 7], [0, -27, 8], [-12, -26, 5.5], [12, -26, 5.5]];
  ctx.fillStyle = '#2a7a37'; blobs.forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx + s, g + dy, r, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = '#38924a'; blobs.forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx + s - r * 0.18, g + dy - r * 0.2, r * 0.78, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(x - 4 + s, g - 41, 6, 0, Math.PI * 2); ctx.fill();
  [[-8, -30], [-3, -38], [4, -34], [9, -27], [-11, -24], [6, -44], [-6, -45], [1, -29], [11, -35], [-2, -24]].forEach(([dx, dy], i) => pnApple(x + dx + s * (1.2 + (i % 3) * 0.2), g + dy, 1.35));
}
/* רגליים לפי הציור של זיו: כתף וירך גדולות שעולות על הגוף, ומתחתן רגל דקה ופרסה קטנה. נקודות: [x, y, עובי] ביחידות של הפוני (y = 0 הקרקע) */
const PN_LEGS = {
  front: { stand: [[4.2, -7.4, 2.4], [4.2, -6.2, 2.5], [4.3, -4.8, 2.0], [4.43, -3.4, 1.6], [4.35, -1.4, 1.3], [4.6, -0.6, 1.25]],   // עמידה: כמו בגרסה הקודמת – רגל שיוצאת מתחת לגוף
           lie:   [[5.0, -4.5, 0.9], [5.0, -3.6, 2.5], [5.3, -2.2, 2.3], [7.3, -0.85, 1.45], [5.7, -0.55, 1.35], [4.5, -0.5, 1.3]] },
  hind:  { stand: [[-4.4, -7.4, 3.0], [-4.4, -6.2, 3.2], [-3.4, -4.1, 2.1], [-4.6, -2.2, 1.35], [-4.6, -1.1, 1.35], [-4.4, -0.6, 1.2]],
           lie:   [[-4.0, -4.6, 1.0], [-4.0, -3.4, 4.2], [-4.4, -1.9, 4.0], [-5.4, -0.8, 1.6], [-2.8, -0.55, 1.35], [-0.9, -0.5, 1.3]] } };
function pnRot(p, c, a) { const dx = p[0] - c[0], dy = p[1] - c[1], co = Math.cos(a), si = Math.sin(a); return [c[0] + dx * co - dy * si, c[1] + dx * si + dy * co, p[2]]; }
function pnLeg(pts, far) {
  pts = pts.map(q => [q[0], q[1], q[2] * (q[2] > 2 ? 0.72 : 0.78)]);                  // רגליים רזות יותר
  pts[0] = [pts[0][0], pts[0][1] + 0.4, pts[1][2] * 0.9];                           // חלק עליון מעוגל, בלי בליטה קטנה                                                         // רגל: קפסולות מתחדדות; קו מתאר אחד מסביב לכולן
  const cap = (a, b, ra, rb) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, nx = -dy / d, ny = dx / d;
    ctx.beginPath(); ctx.arc(a[0], a[1], ra, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(b[0], b[1], rb, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(a[0] + nx * ra, a[1] + ny * ra); ctx.lineTo(b[0] + nx * rb, b[1] + ny * rb); ctx.lineTo(b[0] - nx * rb, b[1] - ny * rb); ctx.lineTo(a[0] - nx * ra, a[1] - ny * ra); ctx.fill(); };
  const n = pts.length, f = pts[n - 1], g = pts[n - 2], ha = Math.atan2(f[0] - g[0], f[1] - g[1]);
  const hoof = (e) => { ctx.save(); ctx.translate(f[0], f[1]); ctx.rotate(-ha); ctx.beginPath(); ctx.moveTo(-0.6 - e, -0.05 - e); ctx.lineTo(0.6 + e, -0.05 - e); ctx.lineTo(0.72 + e, 0.6 + e); ctx.lineTo(-0.7 - e, 0.6 + e); ctx.closePath(); ctx.fill(); ctx.restore(); };
  if (!far) { ctx.save(); ctx.translate(-0.25, 0.3); ctx.fillStyle = 'rgba(90,50,20,.28)'; for (let i = 0; i < n - 1; i++) cap(pts[i], pts[i + 1], pts[i][2] / 2, pts[i + 1][2] / 2); ctx.restore(); }   // צל רך מתחת לרגל – בלי קו מתאר
  ctx.fillStyle = far ? PN_C.dark : PN_C.coat; for (let i = 0; i < n - 1; i++) cap(pts[i], pts[i + 1], pts[i][2] / 2, pts[i + 1][2] / 2);
  ctx.fillStyle = PN_C.hoof; hoof(0);
}
/* הפוני. st: { face: 1 ימינה / -1 שמאלה, up: 0 שוכב → 1 עומד, head: 0 עצוב → 1 שמח, chew: 0..1 לעיסה, tail, run: שלב דהירה או null, t } */
function pnPony(x, g, st) {
  const up = st.up, hd = st.head, t = st.t, run = st.run;
  const RUN = run !== null && run !== undefined, EX = RUN ? Math.cos(run * Math.PI * 2) : 0;   // דהירה: E=1 מתוח (באוויר), E=-1 מכונס (רגליים מתחת לגוף)
  const bob = RUN ? Math.max(0, EX) * 1.2 - Math.max(0, -EX) * 1.1 + 0.2 : 0, pitch = RUN ? Math.sin(run * Math.PI * 2) * 0.07 : 0;
  const by = -(3.2 + 4.4 * up) - bob, rx = 7.4, ry = 3.5;                         // מרכז הגוף
  const SC = PN.scale; ctx.save(); ctx.translate(x, g); ctx.scale(st.face * SC, SC);
  if (pitch) { ctx.translate(0, -6); ctx.rotate(pitch); ctx.translate(0, 6); }      // הגוף מתנדנד קדימה-אחורה בדהירה
  ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(0, 0.3, 9, 1.2, 0, 0, Math.PI * 2); ctx.fill();
  // זנב (מאחור, בצד x שלילי)
  const tw = Math.sin(t * (hd > 0.5 ? 9 : 2)) * (0.15 + 0.35 * hd), tx = -rx + 0.6, ty = by - 1.6;
  ctx.fillStyle = PN_C.mane; ctx.beginPath(); ctx.moveTo(tx, ty - 0.8);
  const tEnd = [tx - 3.2 - 1.4 * hd + tw * 3, ty + 5.5 - 2.5 * hd + (run != null ? -2 : 0)];
  ctx.quadraticCurveTo(tx - 3.5, ty - 1.4 + 0, tEnd[0], tEnd[1]); ctx.quadraticCurveTo(tx - 1.6, ty + 2.2, tx + 0.4, ty + 0.9); ctx.fill();
  ctx.fillStyle = PN_C.mane2; ctx.beginPath(); ctx.moveTo(tx - 0.4, ty - 0.3); ctx.quadraticCurveTo(tx - 2.4, ty + 0.2, tEnd[0] + 0.8, tEnd[1] - 0.8); ctx.quadraticCurveTo(tx - 1.2, ty + 1.2, tx, ty + 0.5); ctx.fill();
  // רגליים: רחוקות (כהות) ואז קרובות
  const legs = (far) => {
    const k = up, ox = far ? 0.9 : 0, dy0 = -bob;
    ['hind', 'front'].forEach((w, wi) => {
      let pts = PN_LEGS[w].stand.map((q, i) => { const l = PN_LEGS[w].lie[i]; return [l[0] + (q[0] - l[0]) * k + ox * (wi ? -1 : 1) * 0.9, l[1] + (q[1] - l[1]) * k + (i < 3 ? dy0 : dy0 * (1 - i / 5)), l[2] + (q[2] - l[2]) * k]; });
      if (run !== null && run !== undefined) {                                     // דהירה: כל הרגל מתנדנדת סביב הכתף/הירך, והחלק התחתון מתקפל לאחור באוויר
        const ph = run * Math.PI * 2 - (far ? 0.45 : 0) - (wi ? 0.35 : 0), e = Math.cos(ph), sn = Math.sin(ph);   // כל רגל קצת אחרי השנייה – ארבע פעימות
        const c = pts[1]; pts = pts.map((q, i) => i > 1 ? pnRot(q, c, wi ? -0.6 * e : 0.62 * e) : q);   // קדמיות נמתחות קדימה, אחוריות אחורה
        const kn = pts[3], fold = wi ? 1.25 * Math.max(0, sn) : 0.9 * Math.max(0, -sn);           // באמצע התנופה באוויר הרגל מתקפלת; בקצוות היא ישרה ונוגעת בקרקע
        pts = pts.map((q, i) => i > 3 ? pnRot(q, kn, fold) : q);
      }
      pnLeg(pts, far);
    });
  };
  if (!st.noLegs) { legs(true); if (up >= 0.5) legs(false); }                        // עומד: הרגליים יוצאות מתחת לגוף (הגוף מכסה את החלק העליון)
  // גוף
  ctx.fillStyle = PN_C.coat; ctx.beginPath(); ctx.ellipse(0, by, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  if (PN_C.dapple) { ctx.fillStyle = 'rgba(255,255,255,.35)'; [[-4, -0.5, 1], [-1.5, 0.6, 0.8], [-5.2, 1.2, 0.7], [-2.6, -1.4, 0.6], [0.6, 1.4, 0.6]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(dx, by + dy, r, 0, Math.PI * 2); ctx.fill(); }); }   // כתמים
  // צוואר וראש
  const nb = [rx - 2.4, by - 1.2];                                                   // בסיס הצוואר
  const gz = st.graze || 0, h0 = [rx + 2.1 + 0.3 * hd, by - 3.0 - 4.6 * hd];             // עצוב = ראש נמוך ומושפל
  const head = [h0[0] + (rx + 3.4 - h0[0]) * gz, h0[1] + (-5.1 - h0[1]) * gz];            // graze: הראש יורד לאכול מהקרקע
  const tilt = (0.6 - 0.3 * hd) * (1 - gz) + 0.85 * gz + (st.chew ? Math.sin(t * 14) * 0.04 : 0);           // זווית הלסת (פה כלפי מטה)
  const Wt = [rx - 4.4, by - ry * 0.86], ht = [head[0] - 1.2, head[1] - 1.8], th = [head[0] + 1.2, head[1] + 0.8], ch = [rx - 0.3, by + 0.6];   // שכמה, עורף, גרון, חזה
  const cq = [Wt[0] + (ht[0] - Wt[0]) * 0.25 - 0.4, ht[1] + (Wt[1] - ht[1]) * 0.6];                       // נקודת הבקרה של קו העורף
  const Q = k => [(1 - k) * (1 - k) * Wt[0] + 2 * k * (1 - k) * cq[0] + k * k * ht[0], (1 - k) * (1 - k) * Wt[1] + 2 * k * (1 - k) * cq[1] + k * k * ht[1]];
  ctx.fillStyle = PN_C.coat; ctx.beginPath(); ctx.moveTo(Wt[0] - 0.8, Wt[1] + 1.4); ctx.lineTo(Wt[0], Wt[1]);
  ctx.quadraticCurveTo(cq[0], cq[1], ht[0], ht[1]); ctx.lineTo(th[0], th[1]); ctx.quadraticCurveTo(ch[0] + 0.8, th[1] + (ch[1] - th[1]) * 0.5, ch[0], ch[1]); ctx.closePath(); ctx.fill();
  // רעמה לאורך העורף – מתחילה בשכמה (נגמרת על הגב, לא נכנסת לגוף) ומגיעה עד הראש
  ctx.fillStyle = PN_C.mane; ctx.beginPath(); ctx.moveTo(Wt[0], Wt[1]);
  for (let i = 1; i <= 8; i++) { const k = i / 8, a = Q(k), b = Q(Math.max(0, k - 0.06)), dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1;
    const nx = dy / d, ny = -dx / d, w = (0.3 + 1.2 * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.5)) * (i % 2 ? 1 : 0.55) + Math.sin(t * 2 + i) * 0.08;
    ctx.lineTo(a[0] + nx * w, a[1] + ny * w); }
  ctx.lineTo(ht[0] + 0.4, ht[1] + 0.2);
  for (let i = 8; i >= 0; i--) { const a = Q(i / 8); ctx.lineTo(a[0] + 0.15, a[1] + 0.25); }
  ctx.fill();
  if (!st.noLegs && up < 0.5) legs(false);                                           // שוכב: הרגליים הקרובות מעל הגוף (כמו בציור)
  // ראש
  ctx.save(); ctx.translate(head[0], head[1]); ctx.rotate(tilt); ctx.scale(1.2, 1.2);           // ראש גדול – פוני חמוד
  const jaw = st.chew ? Math.max(0, Math.sin(t * 14)) * 0.35 : 0;
  const ea = -0.25 - (1 - hd) * 0.9;                                                // אוזניים (שמוטות כשעצוב)
  ctx.fillStyle = PN_C.dark; ctx.save(); ctx.translate(-0.2, -1.9); ctx.rotate(ea + 0.3); ctx.beginPath(); ctx.moveTo(-0.6, 0); ctx.quadraticCurveTo(0, -2.5, 0.7, 0); ctx.fill(); ctx.restore();   // האוזן הרחוקה
  ctx.fillStyle = PN_C.coat; ctx.beginPath(); ctx.ellipse(0, 0, 2.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(2.4, 0.9 + jaw * 0.5, 2.3, 1.55, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PN_C.light; ctx.beginPath(); ctx.ellipse(3.1, 1.15 + jaw * 0.6, 1.6, 1.25, 0.15, 0, Math.PI * 2); ctx.fill();
  if (PN_C.blaze) { ctx.fillStyle = '#fff6ea'; ctx.beginPath(); ctx.ellipse(1.7, -0.9, 1.6, 0.42, 0.45, 0, Math.PI * 2); ctx.fill(); }   // פס לבן על המצח
  ctx.fillStyle = '#7c4a2a'; ctx.beginPath(); ctx.ellipse(3.9, 0.7 + jaw * 0.4, 0.28, 0.2, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7c4a2a'; ctx.lineWidth = 0.22; ctx.beginPath();
  if (hd > 0.45) { ctx.moveTo(2.6, 1.9 + jaw); ctx.quadraticCurveTo(3.3, 2.3 + jaw, 4.0, 1.8 + jaw); ctx.stroke(); } else { ctx.fillStyle = '#7c4a2a'; ctx.beginPath(); ctx.ellipse(3.3, 2.0 + jaw, 0.32, 0.24, 0, 0, Math.PI * 2); ctx.fill(); }   // רעב: פה קטן פתוח
  // האוזן הקרובה
  ctx.fillStyle = PN_C.coat; ctx.save(); ctx.translate(-0.9, -1.7); ctx.rotate(ea); ctx.beginPath(); ctx.moveTo(-0.6, 0); ctx.quadraticCurveTo(0, -2.6, 0.7, 0); ctx.fill();
  ctx.fillStyle = '#e8a9a0'; ctx.beginPath(); ctx.moveTo(-0.25, -0.2); ctx.quadraticCurveTo(0.05, -1.7, 0.35, -0.2); ctx.fill(); ctx.restore();
  // עין – בלי מבט כועס: כשעצוב הגבה עולה לכיוון האף (כמו פרצוף עצוב), העין גדולה ונוצצת
  const blink = (t % 3.7) < 0.12, E = PN_C.eyes, sad = hd < 0.45;
  ctx.fillStyle = PN_C.eye;
  if (blink) { ctx.fillRect(0.3, -0.3, 1.2, 0.22); }
  else if (hd > 0.85) { ctx.lineWidth = 0.32; ctx.strokeStyle = PN_C.eye; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0.9, 0.0, 0.55, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }   // עין מחייכת
  else {
    const big = E === 'puppy' ? 1.25 : 1;
    ctx.beginPath(); ctx.ellipse(0.9, -0.2, 0.52 * big, 0.66 * big, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(1.1, -0.48, 0.22 * big, 0, Math.PI * 2); ctx.fill();
    if (E === 'puppy') { ctx.beginPath(); ctx.arc(0.72, 0.12, 0.1, 0, Math.PI * 2); ctx.fill(); if (sad) { ctx.fillStyle = 'rgba(147,197,253,.55)'; ctx.beginPath(); ctx.ellipse(0.9, 0.45, 0.5, 0.18, 0, 0, Math.PI); ctx.fill(); } }   // עיניים לחות
    if (E === 'sleepy' && sad) { ctx.fillStyle = PN_C.coat; ctx.beginPath(); ctx.ellipse(0.9, -0.62, 0.75, 0.55, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(0.15, -0.65, 1.5, 0.3);   // עפעף כבד
      ctx.strokeStyle = PN_C.eye; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(0.2, -0.4); ctx.quadraticCurveTo(0.9, -0.2, 1.6, -0.4); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(244,114,182,.35)'; ctx.beginPath(); ctx.ellipse(1.5, 0.75, 0.6, 0.35, 0, 0, Math.PI * 2); ctx.fill();
  // בלורית
  ctx.fillStyle = PN_C.mane; ctx.beginPath(); ctx.moveTo(-1.6, -1.6); ctx.quadraticCurveTo(0.2, -2.9, 1.1, -1.4); ctx.quadraticCurveTo(0.2, -1.9, -0.6, -0.9); ctx.fill();
  ctx.restore();
  ctx.restore();
  const lip = (hp, tl, ax, ay) => { ax = ax === undefined ? 3.7 : ax; ay = ay === undefined ? 1.9 : ay; return [hp[0] + 1.2 * (ax * Math.cos(tl) - ay * Math.sin(tl)), hp[1] + 1.2 * (ax * Math.sin(tl) + ay * Math.cos(tl))]; };   // השפה (בקצה הלוע) אחרי הסיבוב וההגדלה של הראש
  const m = lip(head, tilt), mg = lip([rx + 3.4, -5.1], 0.85, 4.75, 1.1);                    // mg = קצה הלוע כשהפוני אוכל מהקרקע                         // mg = איפה הפה נוגע בקרקע כשהוא אוכל
  return { mouth: [x + st.face * SC * m[0], g + SC * m[1]], back: g + SC * (by - ry + 0.7), food: x + st.face * SC * (mg[0] + 1.0) };                        // התפוח מונח ממש לפני קצה הלוע – לא עליו                                   // התפוח מונח ממש מול השפה
}
function pnMeter(x, y, n) {                                                       // שלושה תפוחים מעל הפוני – כמה הוא כבר אכל
  for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < n ? 1 : 0.28; pnApple(x - 4 + i * 4, y, 1.3); }
  ctx.globalAlpha = 1;
}
function pnThink(x, y, a) {                                                        // ענן מחשבה עם תפוח: "אני רעב"
  ctx.globalAlpha = a; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + 1.5, y + 5.5, 0.6, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(x + 0.6, y + 3.7, 0.95, 0, Math.PI * 2); ctx.fill();
  [[-2.2, 0, 2.4], [0.8, -0.9, 2.7], [3.2, 0.3, 2.2], [0.6, 1.2, 2.3]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill(); });
  pnApple(x + 0.5, y, 1.5); ctx.globalAlpha = 1;
}
function pnHearts(x, y, t0, now) {
  const k = now - t0; if (k > 1.6) return;
  for (let i = 0; i < 3; i++) { const kk = k - i * 0.18; if (kk < 0) continue; const yy = y - kk * 6, xx = x + Math.sin(kk * 5 + i * 2) * 1.5 + (i - 1) * 1.6;
    ctx.globalAlpha = Math.max(0, 1 - kk / 1.4); ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(xx - 0.45, yy, 0.55, 0, Math.PI * 2); ctx.arc(xx + 0.45, yy, 0.55, 0, Math.PI * 2); ctx.moveTo(xx - 1, yy + 0.2); ctx.lineTo(xx, yy + 1.3); ctx.lineTo(xx + 1, yy + 0.2); ctx.fill(); }
  ctx.globalAlpha = 1;
}

/* ---------- תנוחות של הנינג'ות ---------- */
function pnPick(k, hold) {                                                        // התכופפות (k), ואז עמידה עם התפוח מורם (hold)
  const P = poseIdle(performance.now() / 1000), L = (a, b, t) => a + (b - a) * t;
  if (hold === undefined) return Object.assign(P, { hipY: L(-4.6, -3.4, k), lean: L(0.05, 0.55, k), spine: 0.25 * k,
    legs: [[L(-0.15, -0.5, k), L(-0.1, -2.0, k)], [L(0.18, 1.35, k), L(0.12, -0.1, k)]], arms: [[0.6 * k, 0.9 * k], [L(0.35, 0.25, k), L(0.55, 0.3, k)]] });
  P.arms = [P.arms[0], [L(0.25, 2.3, hold), L(0.3, 2.6, hold)]]; P.lean = L(0.3, -0.05, hold); return P;
}
function pnToss(k) { const P = poseIdle(performance.now() / 1000); P.arms = [P.arms[0], [2.3 - 1.0 * k, 2.6 - 1.3 * k]]; P.lean = 0.12 * k; return P; }   // מגיש בתנופה קדימה
function pnRide(now, bob) { const P = poseIdle(now); return Object.assign(P, { hipY: -1.5, lean: 0.12, legs: [[0.4, -0.08], [0.6, 0.02]], feet: [0.3, 0.3], arms: [[0.9, 1.3], [2.6, 2.9 + Math.sin(now * 7) * 0.3]] }); }
function pnShakeP(t, now) {                                                       // החבר מנער את העץ
  const P = poseIdle(now), w = Math.sin(t * 15) * 0.18;
  return Object.assign(P, { lean: 0.25 + w * 0.4, arms: [[1.45 + w, 1.55 + w], [1.55 + w, 1.65 + w]], legs: [[-0.35, -0.25], [0.35, 0.2]] });
}

/* ---------- הסצנה ---------- */
function pnSay(S, line) { S.line = line; S.lineT = 0; speak('friend: ' + line.toLowerCase()); }
function pnFly(S, from, now) { from = from || [S.o.x + S.nx + 2, GROUND - 14]; S.fly = { x0: from[0], y0: from[1], t0: now }; }   // from חסר כשלא מציירים (בדיקות)
kxScene({
  type: 'ponyfeed', listen: ['pick up', 'put down', 'jump', 'down', 'throw', 'catch', 'kick', 'stop', 'run'], w: 220, e0: 12,
  banner: 'The pony is hungry! Say PICK UP!', time: 30, coins: 4, chip: false, autoGap: 0.6,
  start: () => ({ p: 'look', round: 0, demo: true, line: null, lineT: 9, fed: 0, fly: null, ap: null, hold: 0, who: 'f', wait: 0, lastPraise: -1,
                  shakeT: 0, ate: 1, eatT: -9, heartT: -9, ponyUp: 0, ponyFace: -1, px: PN.px, hop: 0, fFace: -1, saidFast: 0 }),
  update(S, dt) {
    S.lineT += dt; const now = performance.now() / 1000, o = S.o;
    if (S.fly && now - S.fly.t0 >= 0.6) { S.fly = null; S.eatT = now; S.ate = 0; sfx('pop'); }          // התפוח נחת ליד הפוני – הוא מתכופף לאכול
    if (!S.ate && now - S.eatT > 1.4) { S.ate = 1; S.fed++; S.heartT = now; }
    if (S.p === 'look') { if (S.t > 1.6 && !S.line) pnSay(S, "I'll shake the tree, and you pick up the apples!"); if (S.t > 5.0) { kxP(S, 'shake'); sfx('whoosh'); } }   // ענן המחשבה והבטן המקרקרת מספרים שהפוני רעב; משפט אחד שמחלק תפקידים
    else if (S.p === 'shake') {                                                  // החבר מנער – תפוח נופל
      if (S.t > 0.7 && !S.ap) { S.ap = { x: S.demo ? PN.fAp : PN.nAp, sx: PN.tree + (S.demo ? 5 : -6), t0: S.t }; sfx('whoosh'); }
      if (S.t > 1.7) kxP(S, S.demo ? 'fpick' : 'turnIn');
    }
    else if (S.p === 'fpick') {
      if (S.t > 0.45 && S.ap) { S.ap = null; S.hold = 1; pnSay(S, 'Pick up!'); }   // החבר אומר רק את המילה עצמה
      if (S.t > 1.3) S.fFace = 1;                                                // מסתובב אל הפוני
      if (S.t > 1.75 && S.hold) { S.hold = 0; pnFly(S, S.fHand, now); }
      if (S.t > 4.4) { S.demo = false; S.fFace = -1; kxP(S, 'shake'); sfx('whoosh'); }
    }
    else if (S.p === 'turnIn') { kxP(S, 'turn'); S.wait = 0; }                  // תור הילד: החבר רק מצביע ומסתכל
    else if (S.p === 'turn') { S.wait += dt; if (S.wait > PN.quiet) { kxP(S, 'redemo'); pnSay(S, 'Pick... up!'); } }
    else if (S.p === 'redemo') { if (S.t > 2.4) { kxP(S, 'turn'); S.wait = 0; } }
    else if (S.p === 'npick') {
      if (S.t > 0.35 && S.ap) { S.ap = null; S.hold = 1; }
      if (S.t > 1.15 && S.hold) { S.hold = 0; pnFly(S, S.nHand, now); }
      if (S.t > 4.0) { S.round++; if (S.round < PN.rounds) { kxP(S, 'shake'); sfx('whoosh'); } else { kxP(S, 'full'); pnSay(S, 'Yay!'); } }
    }
    else if (S.p === 'full') {                                                   // הפוני קם ומסתובב לדרך
      S.ponyUp = Math.min(1, S.t / 1.0); if (S.t > 1.3) S.ponyFace = 1;
      if (S.t > 1.8) { kxP(S, 'mount'); S.m0 = { n: S.nx, f: PN.fx }; sfx('whoosh'); }
    }
    else if (S.p === 'mount') { if (S.t > 0.8) { kxP(S, 'ride'); sfx('coin'); } }
    else if (S.p === 'ride') {                                                   // דוהרים – העולם זז
      S.px += 26 * dt; S.nx = S.px - 3.8;
      const over = S.o.x + S.nx - (kxNX() + 6); if (over > 0) { ropeShiftBy(over); if (flag) flag.x -= over; }
      if (mode === 'stage') { if (!flag && S.t > 1.2) flag = { x: viewR() + 30 }; }        // בשלב בודד: הפוני מביא אותם עד הדגל
      else if (S.t > 2.6) { kxP(S, 'hop'); S.hop0 = S.nx; }                       // במסע: הנינג'ה קופץ למטה והמסע ממשיך
    }
    else if (S.p === 'hop') {                                                    // הנינג'ה קופץ למטה, הפוני והחבר ממשיכים
      S.px += 34 * dt; if (S.o.x + S.px > W + 25) return 'done';
    }
  },
  expected: S => (S.p === 'turn' && S.t > 0.9 ? ['pick up'] : []),
  hintWord: () => null,                                                          // אין לחישה – החבר עצמו מדגים שוב
  cmd(S, w) {
    if (S.p !== 'turn' && S.p !== 'redemo') return;
    if (w !== 'pick up') { floatText(S.o.x + S.nx, GROUND - 22, w.toUpperCase() + '?', '#dc2626'); kxP(S, 'redemo'); pnSay(S, 'Pick... up!'); return; }
    const line = PN.praise[S.round % PN.praise.length];
    kxOk(S, w); kxP(S, 'npick'); pnSay(S, line); sfx('pop');
  },
  draw(o, S) {
    const g = GROUND, now = performance.now() / 1000;
    const sh = S && S.p === 'shake' && S.t < 1.1 ? Math.sin(S.t * 15) * 1.1 * (1 - S.t / 1.1) : 0;   // ניעור איטי יותר
    pnTree(o.x + PN.tree, g, sh);
    if (sh) for (let i = 0; i < 4; i++) { const k = (S.t * 1.4 + i * 0.27) % 1; ctx.fillStyle = '#38924a'; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.ellipse(o.x + PN.tree - 8 + i * 5 + Math.sin(k * 9 + i) * 1.5, g - 30 + k * 22, 0.7, 0.35, k * 6 + i, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }   // עלים נושרים
    // הפוני
    const ed = S ? now - S.eatT : 9, eating = ed < 2.4, graze = ed < 0.35 ? ed / 0.35 : ed < 1.4 ? 1 : ed < 1.75 ? 1 - (ed - 1.4) / 0.35 : 0, hd = !S ? 0 : S.p === 'full' || S.p === 'mount' || S.p === 'ride' || S.p === 'hop' ? 1 : Math.min(1, S.fed / 3 + (eating ? 0.12 : 0));
    const run = S && (S.p === 'ride' || S.p === 'hop') ? now * 2.6 : null;
    if (S && ed < 1.4) { const left = 1 - Math.min(1, Math.max(0, Math.floor((ed - 0.45) / 0.3) + 1) / 3); if (left > 0) { ctx.save(); ctx.beginPath(); ctx.rect(S.food - 3, g - 4, 6 * (S.ponyFace < 0 ? 1 : 1), 4); ctx.clip(); pnApple(S.food, g - 1.6, 1.6 * (0.45 + 0.55 * left)); ctx.restore(); } }   // התפוח על הקרקע – נגמר בנגיסות
    const pony = pnPony(o.x + (S ? S.px : PN.px), g, { face: S ? S.ponyFace : -1, up: S ? S.ponyUp : 0, head: hd, chew: eating && ed > 0.3, graze: S ? graze : 0, t: now, run });
    if (S) { S.mouth = pony.mouth; S.back = pony.back; S.food = pony.food; }
    if (S && S.ponyUp < 1) {
      if (S.p === 'look' || (S.fed === 0 && S.p === 'shake')) pnThink(o.x + PN.px - 13, g - 19, Math.min(1, (S.t + (S.p === 'shake' ? 2 : 0)) * 2));
      pnMeter(o.x + PN.px + 2, g - 16, S.fed);
    }
    if (S) pnHearts(pony.mouth[0] + 1, pony.mouth[1] - 4, S.heartT, now);
    if (S && S.fed === 0 && (S.p === 'look' || S.p === 'shake' || S.p === 'fpick') && (now % 1.4) < 0.8) {   // הבטן מקרקרת: גלים קטנים ליד הבטן
      const k = (now % 1.4) / 0.8, bx = o.x + PN.px + 2, by = g - 2.5; ctx.strokeStyle = 'rgba(120,70,30,' + (0.7 * (1 - k)) + ')'; ctx.lineWidth = 0.35; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const yy = by + i * 1.1 - 1, xx = bx + 1 + k * 2.5; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 0.6, yy - 0.5, xx + 1.2, yy); ctx.quadraticCurveTo(xx + 1.8, yy + 0.5, xx + 2.4, yy); ctx.stroke(); } }
    // החבר
    const fx = o.x + PN.fx; let P = poseIdle(now + 0.4), fh = 0, fxx = fx, ff = S ? S.fFace : -1;
    if (!S || S.p === 'look') { if (S && S.t > 0.4) { ff = 1; P.arms = [P.arms[0], [1.3, 1.5]]; } }                       // מצביע על הפוני
    else if (S.p === 'shake') P = pnShakeP(S.t, now);
    else if (S.p === 'fpick') P = S.t < 0.45 ? pnPick(Math.min(1, S.t / 0.4)) : S.t < 1.75 ? pnPick(0, Math.min(1, (S.t - 0.45) / 0.45)) : pnToss(Math.min(1, (S.t - 1.75) / 0.2));
    else if (S.p === 'redemo') { const c = S.t % 1.2, k = c < 0.6 ? Math.sin(c / 0.6 * Math.PI / 2) : 1 - (c - 0.6) / 0.6; P = pnPick(Math.max(0, k)); }
    else if (S.p === 'turn' || S.p === 'turnIn') P.arms = [P.arms[0], [1.35, 1.55]];
    else if (S.p === 'npick') { if (S.t > 1.3) { ff = 1; } if (S.t > 1.8) P.arms = [[-0.4, 0.2], [2.7, 3.0]]; }
    else if (S.p === 'full') { ff = 1; P.arms = [[-0.4, 0.2], [2.7, 3.0 + Math.sin(now * 8) * 0.3]]; }
    else if (S.p === 'mount') { const k = Math.min(1, S.t / 0.7); ff = 1; fxx = fx + (o.x + S.px + 2.4 - fx) * k; fh = Math.sin(k * Math.PI) * 7 + (S.back ? g - S.back : 0) * k; P = k < 1 ? poseAir ? poseAir(now) : P : pnRide(now); }
    else if (S.p === 'ride' || S.p === 'hop') { ff = 1; fxx = o.x + S.px + 2.4; fh = g - S.back; P = pnRide(now + 0.3); }
    const h = kxFriend(fxx, P, ff, fh); if (S) S.fHand = h;
    if (S && S.hold && S.p === 'fpick') pnApple(h[0], h[1] - 1.1);
  },
  front(o, S) {
    const now = performance.now() / 1000, g = GROUND;
    if (S.ap) {                                                                  // תפוח שנופל מהעץ ומתגלגל
      const k = (S.p === 'shake' ? S.t : 9) - S.ap.t0, fall = Math.min(1, k / 0.5), y0 = g - 28, yl = g - 1.6;
      let x = o.x + S.ap.sx, y = y0 + (yl - y0) * fall * fall, rot = 0;
      if (k > 0.5) { const r = Math.min(1, (k - 0.5) / 0.45), e = 1 - (1 - r) * (1 - r); x = o.x + S.ap.sx + (S.ap.x - S.ap.sx) * e; y = yl - Math.abs(Math.sin(r * Math.PI * 1.5)) * 1.6 * (1 - r); rot = (S.ap.x - S.ap.sx) * e * 0.6; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); pnApple(0, 0); ctx.restore();
    }
    if (S.fly) { const k = Math.min(1, (now - S.fly.t0) / 0.6), m = [S.food, GROUND - 1.6], x = S.fly.x0 + (m[0] - S.fly.x0) * k, y = S.fly.y0 + (m[1] - S.fly.y0) * k - Math.sin(k * Math.PI) * 7; pnApple(x, y, 1.6); }
    const cy = 22 - (typeof camDY === 'number' ? camDY : 0);
    if ((S.p === 'turn' || S.p === 'redemo') && S.round < 2) kxChipAt(W / 2, cy, 'PICK UP', false);
    else if (S.chipOk > 0) kxChipAt(W / 2, cy, 'PICK UP', true);
    if (S.p === 'turn' && S.round === 2 && S.t > 0.3) { ctx.font = '900 7px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#1e293b'; ctx.fillText('?', o.x + PN.fx, g - 21 + Math.sin(now * 4) * 0.6); }
  },
  ninja(S, now) {
    let P = poseIdle(now), h = 0;
    if (S.p === 'npick') P = S.t < 0.35 ? pnPick(S.t / 0.35) : S.t < 1.15 ? pnPick(0, Math.min(1, (S.t - 0.35) / 0.45)) : S.t < 1.6 ? pnToss(Math.min(1, (S.t - 1.15) / 0.2)) : (() => { const Q = poseIdle(now); if (S.t > 1.8) Q.arms = [[-0.4, 0.2], [2.7, 3.0]]; return Q; })();
    else if (S.p === 'full') { const Q = poseIdle(now); Q.arms = [[-0.4, 0.2], [2.7, 3.0 + Math.sin(now * 8) * 0.3]]; P = Q; }
    else if (S.p === 'mount') { const k = Math.min(1, S.t / 0.7), tx = S.px - 3.8; S.nx = S.m0.n + (tx - S.m0.n) * k; h = Math.sin(k * Math.PI) * 8 + (GROUND - S.back) * k; P = k < 1 ? poseAir(now) : pnRide(now); }
    else if (S.p === 'ride') { h = GROUND - S.back; P = pnRide(now); }
    else if (S.p === 'hop') { const k = Math.min(1, S.t / 0.55); h = (GROUND - S.back) * (1 - k) + Math.sin(k * Math.PI) * 4; P = k < 1 ? poseAir(now) : poseIdle(now); }
    S.nHand = kxNinja(S, P, h);
    if (S.hold && S.p === 'npick') pnApple(S.nHand[0], S.nHand[1] - 1.1);
  }
});
