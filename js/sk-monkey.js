/* ninja-voice-game – sk-monkey.js   (שלב בפיתוח – 5 בדצמבר 2026)
   החבר המורה, שלב שני: PICK UP ואז THROW, ו-DOWN (מסמך "שלבי החבר המורה").
   קוף שובב על עץ התפוחים חוטף לחבר את סרט הראש. החבר מדגים: "Pick up!" – מרים תפוח, "Throw!" – זורק, והקוף מקבל תפוח, מסתחרר ומתחבא.
   חבורה של שני קופים מציקה לנינג'ות: הראשון פוגע לחבר בראש ("Ouch! Hey, stop doing that!"), אחר כך הם זורקים תפוחים בתורות.
   תפוח של קוף מאט באוויר עד שהילד אומר DOWN (החבר: "Down!"), והנינג'ות מתכופפות.
   ואז תור הילד: PICK UP ואז THROW. THROW לפני PICK UP – "First pick up!". שלושה סבבים; בשלישי בלי צ'יפים.
   הקוף שזרק קופץ למקום אחר בעץ (גם תלוי מהזנב) ומוציא לשון. בסוף שני הקופים מטפסים ומתחבאים בעלווה ("Great! They're gone!").   מעט מילים – כמו בשלב הפוני. נבנה על sketchkit.js ומשתמש בציורים של sk-pony.js. */

const MK = { tree: 78, ms: 1.25, fx: 27, rounds: 3, quiet: 5, praise: ['Yes!', 'Great!'] };
const mkE = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const mkL = (a, b, k) => a + (b - a) * k;
const MK_PAL = [{ fur: '#8b5a2b', dark: '#6e4420', face: '#f0cfa4', ear: '#e7b98a', eye: '#1a120c' },     // הקוף הגדול
                { fur: '#b8763c', dark: '#94592a', face: '#f6dcb8', ear: '#eec497', eye: '#1a120c' }];    // הקוף הקטן – בהיר יותר
let MK_C = MK_PAL[0];

/* ---------- ציור ---------- */
function mkBanana(x, y, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
  ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.moveTo(-2.4, -0.6); ctx.quadraticCurveTo(0, 2.0, 2.4, -0.6); ctx.quadraticCurveTo(0, 0.9, -2.4, -0.6); ctx.fill();
  ctx.fillStyle = '#eab308'; ctx.beginPath(); ctx.moveTo(-2.2, -0.5); ctx.quadraticCurveTo(0, 1.4, 2.2, -0.5); ctx.quadraticCurveTo(0, 1.05, -2.2, -0.5); ctx.fill();
  ctx.fillStyle = '#5b3a1e'; ctx.fillRect(2.2, -0.9, 0.5, 0.5); ctx.fillRect(-2.7, -0.8, 0.4, 0.4);
  ctx.restore();
}
function mkBand(x, y, col, t) {                                                     // סרט הראש של החבר (נופף ביד הקוף או עף אליו)
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, 0, 1.6, 0.55, Math.sin(t * 6) * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 0.55; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1.2, 0); ctx.quadraticCurveTo(2.6, -0.6 + Math.sin(t * 9) * 0.6, 3.8, 0.4 + Math.sin(t * 9 + 1) * 0.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1.2, 0.2); ctx.quadraticCurveTo(2.4, 0.8, 3.4, 1.6 + Math.sin(t * 8) * 0.6); ctx.stroke();
  ctx.restore();
}
/* הקוף, פונה שמאלה (אל הנינג'ות). x,y = נקודת הישיבה (או מרכז הירכיים כשהוא תלוי).
   st: { t, who, hold, arm: 0..1 הנפה, up: ידיים למעלה, hang: תלוי ביד אחת מענף, recoil: 0..1 נהדף מפגיעה, angry: כועס, laugh, tongue } */
function mkMonkey(x, y, st) {
  MK_C = MK_PAL[st.who || 0]; const ms = MK.ms * (st.who ? 0.85 : 1);
  const t = st.t, hang = st.hang, ang = st.angry;
  const sway = hang ? Math.sin(t * 2.4) * 0.1 : Math.sin(t * 2.2) * 0.06;
  const rc = st.recoil ? Math.sin(Math.min(1, st.recoil) * Math.PI) : 0;              // נהדף אחורה מהפגיעה
  const rot = sway - rc * 0.55 + (st.laugh ? Math.sin(t * 18) * 0.06 : 0) + (ang ? Math.sin(t * 30) * 0.05 : 0);
  const jy = ang && !hang ? -Math.abs(Math.sin(t * 11)) * 1.1 : 0;                    // קופץ מעצבים
  ctx.save(); ctx.translate(x + rc * 2.2 * (st.who ? 0.85 : 1), y + jy); ctx.scale(-ms, ms); ctx.rotate(rot);   // מצוירים כשהפנים ימינה, ומתהפכים
  // זנב
  ctx.strokeStyle = MK_C.fur; ctx.lineWidth = 0.8; ctx.lineCap = 'round';
  const tw = Math.sin(t * 2.6) * 0.8;
  if (hang) { ctx.beginPath(); ctx.moveTo(-1.6, -0.6); ctx.bezierCurveTo(-3.5, 1.5, -2 + tw, 4.5, -3.6 + tw, 5.6); ctx.stroke(); }   // תלוי: הזנב משתלשל למטה
  else { ctx.beginPath(); ctx.moveTo(-1.8, -1.0); ctx.bezierCurveTo(-5, 0.5, -6.5 + tw, 5, -4.2 + tw, 6.2); ctx.bezierCurveTo(-2.6 + tw, 7, -2.2 + tw, 5.2, -3.4 + tw, 4.9); ctx.stroke(); }
  // רגליים
  if (hang) {                                                                       // תלוי: הרגליים משתלשלות ומתנדנדות
    const lk = Math.sin(t * 3) * 0.25;
    ctx.fillStyle = MK_C.dark; ctx.save(); ctx.translate(-0.4, -0.6); ctx.rotate(0.15 + lk); ctx.beginPath(); ctx.ellipse(0, 1.5, 0.75, 1.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = MK_C.fur; ctx.save(); ctx.translate(0.7, -0.6); ctx.rotate(-0.25 - lk); ctx.beginPath(); ctx.ellipse(0, 1.5, 0.8, 1.85, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = MK_C.face; ctx.beginPath(); ctx.ellipse(0.4, 3.3, 0.75, 0.45, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  } else {
    ctx.fillStyle = MK_C.dark;
    ctx.beginPath(); ctx.ellipse(1.2, -0.6, 1.6, 0.9, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = MK_C.fur; ctx.beginPath(); ctx.ellipse(1.6, -0.9, 1.7, 0.95, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = MK_C.face; ctx.beginPath(); ctx.ellipse(3.0, 0.1, 0.8, 0.45, 0, 0, Math.PI * 2); ctx.fill();   // כף רגל
  }
  // יד רחוקה: תלויה על הענף / מורמת / אגרוף כועס
  const up = st.up || 0;
  let fa = mkL(0.5, 2.8, up), fl = 3.0;
  if (hang) { fa = Math.PI + 0.32; fl = 5.6; }                                       // אוחזת בענף מעל הראש
  else if (ang) { fa = 2.3 + Math.sin(t * 26) * 0.35; }                               // מנופף באגרוף
  const fsx = hang ? -1.3 : -0.6, fsy = -4.4;
  ctx.strokeStyle = MK_C.dark; ctx.lineWidth = 0.9;
  const fhx = fsx + Math.sin(fa) * fl, fhy = fsy + Math.cos(fa) * fl;
  ctx.beginPath(); ctx.moveTo(fsx, fsy); ctx.lineTo(fhx, fhy); ctx.stroke();
  ctx.fillStyle = MK_C.face; ctx.beginPath(); ctx.arc(fhx, fhy, 0.6, 0, Math.PI * 2); ctx.fill();
  // גוף
  ctx.fillStyle = MK_C.fur; ctx.beginPath(); ctx.ellipse(0, -2.8, 2.2, 2.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = MK_C.face; ctx.beginPath(); ctx.ellipse(0.6, -2.4, 1.3, 1.8, 0, 0, Math.PI * 2); ctx.fill();   // בטן
  // ראש
  const hy = -7.2;
  ctx.fillStyle = MK_C.fur;
  ctx.beginPath(); ctx.arc(-1.9, hy - 0.2, 1.1, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(1.9, hy - 0.2, 1.1, 0, Math.PI * 2); ctx.fill();   // אוזניים
  ctx.fillStyle = MK_C.ear; ctx.beginPath(); ctx.arc(-1.9, hy - 0.2, 0.6, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(1.9, hy - 0.2, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = MK_C.fur; ctx.beginPath(); ctx.arc(0, hy, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ang ? '#f4a68a' : MK_C.face;                                        // פנים בצורת לב (אדומות כשכועס)
  ctx.beginPath(); ctx.arc(-0.55 + 0.5, hy - 0.4, 1.05, 0, Math.PI * 2); ctx.arc(0.55 + 0.5, hy - 0.4, 1.05, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.6, hy + 0.8, 1.55, 1.05, 0, 0, Math.PI * 2); ctx.fill();
  if (ang) {                                                                        // כועס: גבות מכווצות, עיניים צרות, שיניים חשוקות
    ctx.fillStyle = MK_C.eye; [-0.2, 1.3].forEach(ex => { ctx.beginPath(); ctx.ellipse(ex, hy - 0.3, 0.3, 0.22, 0, 0, Math.PI * 2); ctx.fill(); });
    ctx.strokeStyle = MK_C.eye; ctx.lineWidth = 0.32; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.8, hy - 1.25); ctx.lineTo(0.25, hy - 0.75); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1.9, hy - 1.25); ctx.lineTo(0.85, hy - 0.75); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(0.05, hy + 0.9, 1.2, 0.5); ctx.strokeStyle = MK_C.eye; ctx.lineWidth = 0.12; ctx.strokeRect(0.05, hy + 0.9, 1.2, 0.5);
    ctx.beginPath(); ctx.moveTo(0.05, hy + 1.15); ctx.lineTo(1.25, hy + 1.15); ctx.moveTo(0.45, hy + 0.9); ctx.lineTo(0.45, hy + 1.4); ctx.moveTo(0.85, hy + 0.9); ctx.lineTo(0.85, hy + 1.4); ctx.stroke();
  } else if (st.laugh) {
    ctx.strokeStyle = MK_C.eye; ctx.lineWidth = 0.25;
    [-0.2, 1.3].forEach(ex => { ctx.beginPath(); ctx.arc(ex, hy - 0.3, 0.35, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); });
  } else {
    ctx.fillStyle = MK_C.eye; [-0.2, 1.3].forEach(ex => { ctx.beginPath(); ctx.ellipse(ex, hy - 0.45, 0.33, 0.42, 0, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#fff'; [-0.2, 1.3].forEach(ex => { ctx.beginPath(); ctx.arc(ex + 0.1, hy - 0.6, 0.12, 0, Math.PI * 2); ctx.fill(); });
  }
  ctx.fillStyle = MK_C.dark; ctx.beginPath(); ctx.arc(0.45, hy + 0.45, 0.12, 0, Math.PI * 2); ctx.arc(0.85, hy + 0.45, 0.12, 0, Math.PI * 2); ctx.fill();   // נחיריים
  ctx.strokeStyle = MK_C.eye; ctx.lineWidth = 0.22;
  if (ang) { }
  else if (st.tongue) { ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.ellipse(0.65, hy + 1.05, 0.6, 0.32, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.ellipse(0.75, hy + 1.55 + Math.sin(t * 12) * 0.12, 0.42, 0.55, 0.2, 0, Math.PI * 2); ctx.fill(); }   // מוציא לשון
  else if (st.laugh || st.up) { ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.ellipse(0.65, hy + 1.15, 0.65, 0.4, 0, 0, Math.PI); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0.65, hy + 0.85, 0.6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }   // חיוך
  // יד קרובה: מונפת לזריקה / אגרוף כועס
  const ra = st.up ? 2.6 : ang ? 2.5 + Math.sin(t * 26 + 1.5) * 0.35 : mkL(1.2, -2.4, st.arm || 0);
  ctx.strokeStyle = MK_C.fur; ctx.lineWidth = 0.95;
  const hx = 0.8 + Math.sin(ra) * 3.0, hyy = -4.2 + Math.cos(ra) * 3.0;
  ctx.beginPath(); ctx.moveTo(0.8, -4.2); ctx.lineTo(hx, hyy); ctx.stroke();
  ctx.fillStyle = MK_C.face; ctx.beginPath(); ctx.arc(hx, hyy, 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const ox = x + rc * 2.2 * (st.who ? 0.85 : 1), oy = y + jy;
  const W2 = (lx, ly) => [ox - ms * (lx * Math.cos(rot) - ly * Math.sin(rot)), oy + ms * (lx * Math.sin(rot) + ly * Math.cos(rot))];   // נקודה מקומית → עולם
  return { hand: W2(hx, hyy), head: W2(0.4, hy), grip: W2(fhx, fhy) };
}
function mkSteam(x, y, t) {                                                        // אדים יוצאים מהראש של קוף כועס
  for (let i = 0; i < 3; i++) { const k = (t * 1.6 + i / 3) % 1; ctx.globalAlpha = 0.7 * (1 - k); ctx.fillStyle = '#e2e8f0';
    ctx.beginPath(); ctx.arc(x + (i - 1) * 1.6 + Math.sin(k * 6 + i) * 0.4, y - k * 4, 0.6 + k * 0.9, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
}
function mkStars(x, y, t) {                                                         // כוכבים מסתובבים מעל ראש מסוחרר
  for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1, sx = x + Math.cos(a) * 2.6, sy = y + Math.sin(a) * 0.8;
    ctx.fillStyle = '#facc15'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.3 : 0.75, an = k * Math.PI / 5 - Math.PI / 2; ctx.lineTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r); } ctx.fill(); }
}
function mkSplat(x, y, k) {                                                         // התפוח מתפצץ
  ctx.globalAlpha = Math.max(0, 1 - k);
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, d = 1 + k * 4; ctx.fillStyle = i % 2 ? '#dc2626' : '#fde68a'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d + k * k * 3, 0.55 * (1 - k * 0.5), 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
}

/* ---------- תנוחות ---------- */
function mkThrowPose(t, aim, now) {                                                 // זריקה כמו בשלב הטרול: מהמותן אל מאחורי הראש – ונמתחת קדימה
  const P = poseIdle(now), LOW = [0.45, 1.25], BACK = [-2.6, -3.15], END = [aim, aim], L2 = (A, B, k) => [mkL(A[0], B[0], k), mkL(A[1], B[1], k)];
  let arm, lean;
  if (t < 0.26) { const k = mkE(t / 0.26); arm = L2(LOW, BACK, k); lean = mkL(0.05, -0.12, k); }
  else { const k = mkE((t - 0.26) / 0.14); arm = L2(BACK, END, k); lean = mkL(-0.12, 0.3, k); }
  P.arms = [[mkL(0.3, -0.4, Math.min(1, t / 0.4)), 0.3], arm]; P.lean = lean; return P;
}
function mkDuck(now) { const P = poseIdle(now); return Object.assign(P, { hipY: -2.4, lean: 0.55, spine: 0.3, headTilt: 0.3, legs: [[-0.6, -2.2], [1.5, -0.2]], arms: [[2.5, 3.0], [2.3, 2.9]] }); }   // מתכופף, ידיים על הראש
function mkHold(now) { const P = poseIdle(now); P.arms = [P.arms[0], [0.45, 1.25 + Math.sin(now * 3) * 0.08]]; return P; }   // התפוח ביד, נמוך

/* ---------- הסצנה ---------- */
const MK_TS = 1.5;                                                                  // עץ גדול – פי אחד וחצי מעץ הפוני
// מקומות בעץ לכל קוף (ביחס לבסיס הגזע): [dx, dy, תלוי מהזנב?]. אחרי פגיעה הקוף קופץ למקום הבא
const MK_SPOTS = [[[-9, -36, 0], [-2, -46, 0], [-13, -52, 0], [4, -37, 0]],           // כולם יושבים בתוך הצמרת – רק במקומות שונים
                  [[-18, -45, 0], [6, -52, 0], [-6, -34, 0], [-4, -57, 0]]];
function mkTree(x, g, sh) { ctx.save(); ctx.translate(x, g); ctx.scale(MK_TS, MK_TS); pnTree(0, 0, sh / MK_TS); ctx.restore(); }
function mkBranch(x, y) { ctx.strokeStyle = '#6b3f1f'; ctx.lineCap = 'round'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 9, y + 2); ctx.quadraticCurveTo(x + 3, y - 0.4, x - 2.5, y + 0.3); ctx.stroke(); }   // ענף שהקוף נתלה עליו
function mkSay(S, line) { S.line = line; S.lineT = 0; speak('friend: ' + line.toLowerCase()); }
function mkLaugh() { if (VOICE_CLIPS['monkey: laugh']) speak('monkey: laugh'); else sfx('squawk'); }
function mkSpot(o, w, i) { const L = MK_SPOTS[w], q = L[i % L.length]; return [o.x + MK.tree + q[0], GROUND + q[1], q[2]]; }
function mkShoot(S, from, to, now, dur) { S.shot = { x0: from[0], y0: from[1], x1: to[0], y1: to[1], t0: now, dur }; }
kxScene({
  type: 'monkeythrow', listen: ['pick up', 'throw', 'down', 'jump', 'catch', 'kick', 'stop', 'run', 'put down'], w: 120, e0: 12,
  banner: 'Chase the monkeys away! Say DOWN, PICK UP, THROW', time: 40, coins: 5, chip: false, autoGap: 0.6,
  start: () => ({ p: 'intro', round: 0, mode: 'bonk', who: 0, sp: [0, 0], line: null, lineT: 9, shot: null, splat: null, nHold: 0, fHold: 0, fApple: 1, wait: 0, duck: 0, ball: null, pile: 3, mx: [0, 0], fleeX: 0 }),
  update(S, dt) {
    S.lineT += dt; const now = performance.now() / 1000, o = S.o, head = w => (S.mHead && S.mHead[w]) || mkSpot(o, w, S.sp[w]);
    if (S.shot && now - S.shot.t0 >= S.shot.dur) {                              // התפוח שלנו פגע בקוף שזרק
      const h = head(S.who); S.splat = { x: h[0], y: h[1], t0: now }; S.shot = null; sfx('splash'); sfx('squawk'); kxP(S, 'mhit'); setTimeout(() => sfx('squawk'), 450);
      if (S.praise) { S.praise = 0; mkSay(S, MK.praise[S.round % 2]); }
    }
    if (S.p === 'intro') { if (S.t > 1.3) kxP(S, 'mthrow'); }
    else if (S.p === 'mmove') { if (S.t > 0.75) { S.who ^= 1; kxP(S, 'mthrow'); } }   // הקוף שנפגע קפץ למקום חדש – עכשיו השני זורק
    else if (S.p === 'mthrow') {                                                 // הנפה, ותפוח טס
      if (S.t > 0.45 && !S.ball) { S.ball = { k: 0, from: (S.mHand && S.mHand[S.who]) || head(S.who) }; sfx('swish'); }
      const b = S.ball;
      if (b) {
        if (S.mode === 'demo' && b.k > 0.4 && !S.duck) { S.duck = 1; mkSay(S, 'Down!'); }   // החבר מדגים: "Down!" ושניהם מתכופפים
        const slow = S.mode === 'kid' && !S.duck && b.k > 0.42;
        if (slow && !b.slowed) { b.slowed = 1; S.wait = 0; mkSay(S, 'Down!'); }
        if (slow) { S.wait += dt; if (S.wait > MK.quiet) { S.wait = 0; mkSay(S, 'Down!'); } }
        b.k = Math.min(1, b.k + dt * (slow ? 0.012 : S.mode === 'bonk' ? 0.85 : 0.62));
        if (b.k >= 1) { S.ball = null; if (S.mode === 'bonk') { sfx('thud'); kxP(S, 'bonk'); } else { sfx('thud'); kxP(S, 'standUp'); } setTimeout(mkLaugh, 250); }
      }
    }
    else if (S.p === 'bonk') { if (S.t > 0.5 && !S.saidOuch) { S.saidOuch = 1; mkSay(S, 'Ouch! Hey, stop doing that!'); } if (S.t > 3.6) { S.who = 1; S.mode = 'demo'; kxP(S, 'mthrow'); } }
    else if (S.p === 'standUp') { if (S.t > 0.35) S.duck = 0; if (S.t > 0.8) { if (S.mode === 'demo') kxP(S, 'fpick'); else { kxP(S, 'pickTurn'); S.wait = 0; } } }
    else if (S.p === 'fpick') { if (S.t > 0.45 && !S.fHold) { S.fHold = 1; S.fApple = 0; mkSay(S, 'Pick up!'); } if (S.t > 1.6) { kxP(S, 'fthrow'); mkSay(S, 'Throw!'); } }
    else if (S.p === 'fthrow') { if (S.t > 0.4 && S.fHold) { S.fHold = 0; S.mode = 'kid'; mkShoot(S, S.fHand || [o.x + MK.fx + 2, GROUND - 12], head(S.who), now, 0.4); } }
    else if (S.p === 'mhit') { if (S.t > 1.4) { if (S.round >= MK.rounds) { kxP(S, 'flee'); S.fl = [mkSpot(o, 0, S.sp[0]), mkSpot(o, 1, S.sp[1])]; mkLaugh(); } else { S.sp[S.who]++; kxP(S, 'mmove'); sfx('swish'); } } }
    else if (S.p === 'pickTurn' || S.p === 'throwTurn') { S.wait += dt; if (S.wait > MK.quiet) { S.wait = 0; S.redemo = { w: S.p === 'pickTurn' ? 'pick' : 'throw', t0: now }; mkSay(S, S.p === 'pickTurn' ? 'Pick... up!' : 'Throw!'); } }
    else if (S.p === 'npick') { if (S.t > 0.35 && !S.nHold) { S.nHold = 1; S.pile--; } if (S.t > 1.0) { kxP(S, 'throwTurn'); S.wait = 0; } }
    else if (S.p === 'nthrow') { if (S.t > 0.4 && S.nHold) { S.nHold = 0; mkShoot(S, S.nHand || [o.x + S.nx + 2, GROUND - 12], head(S.who), now, 0.4); S.round++; S.praise = 1; } }
    if (S.p === 'flee' || S.p === 'exit') S.fleeT = (S.fleeT || 0) + dt;      // זמן מאז שהתחילו להתחבא (לא מתאפס ביציאה)
    if (S.p === 'flee') {                                                   // שני הקופים מתחבאים בעלווה
      if (S.t > 1.0 && !S.bye) { S.bye = 1; mkSay(S, "Great! They're gone!"); }
      if (S.t > 3.4) kxP(S, 'exit');
    }
    else if (S.p === 'exit' && kxExit(S, dt, MK.tree + 30)) return 'done';
  },
  expected: S => (S.p === 'mthrow' && S.ball && S.ball.slowed && S.t > 0.5 ? ['down'] : S.p === 'pickTurn' && S.t > 0.9 ? ['pick up'] : S.p === 'throwTurn' && S.t > 0.9 ? ['throw'] : []),
  hintWord: () => null,                                                          // אין לחישה – החבר עצמו מדגים
  cmd(S, w) {
    const o = S.o, bad = (line) => { floatText(o.x + S.nx, GROUND - 22, w.toUpperCase() + '?', '#dc2626'); S.wait = 0; mkSay(S, line); };
    if (S.p === 'mthrow' && S.ball && S.ball.slowed && !S.duck) { if (w === 'down') { S.duck = 1; kxOk(S, w); sfx('swish'); } else bad('Down!'); return; }
    if (S.p === 'pickTurn') { if (w === 'pick up') { kxOk(S, w); kxP(S, 'npick'); sfx('pop'); } else if (w === 'throw') bad('First pick up!'); else bad('Pick... up!'); return; }
    if (S.p === 'throwTurn') { if (w === 'throw') { kxOk(S, w); kxP(S, 'nthrow'); sfx('swish'); } else if (w !== 'pick up') bad('Throw!'); return; }
  },
  draw(o, S) {
    const g = GROUND, now = performance.now() / 1000, tx = o.x + MK.tree;
    if (S) { S.mHand = S.mHand || []; S.mHead = S.mHead || []; }
    const fleeing = S && (S.p === 'flee' || S.p === 'exit');
    const monkeys = behindPass => [1, 0].forEach(w => {                                                        // שני הקופים
      let [mx, my, hang] = mkSpot(o, w, S ? S.sp[w] : 0); const st = { t: now + w * 0.7, who: w };
      if (S && S.p === 'mmove' && S.who === w) { const a = mkSpot(o, w, S.sp[w] - 1), k = mkE(S.t / 0.7); mx = mkL(a[0], mx, k); my = mkL(a[1], my, k) - Math.sin(k * Math.PI) * 7; hang = k > 0.85 ? hang : 0; st.laugh = 1; }
      let behind = false;
      if (fleeing) {                                                              // מטפסים למעלה ומתחבאים בתוך העלווה
        const a = S.fl[w], ft = S.fleeT || 0, k = mkE(Math.min(1, Math.max(0, (ft - w * 0.3) / 0.8)));
        mx = mkL(a[0], tx + (w ? 5 : -3), k); my = mkL(a[1], g - 50, k) - Math.sin(k * Math.PI) * 3; behind = k > 0.45; st.laugh = 0;
      }
      if (behind !== behindPass) return;
      st.hang = hang;
      if (S) {
        const thr = S.who === w;
        if (S.p === 'intro') st.laugh = 1;
        else if (S.p === 'mhit' && thr) { st.recoil = S.t / 0.4; st.angry = S.t > 0.25; }   // נהדף מהפגיעה – ומתעצבן
        else if (S.p === 'mthrow' && thr) st.arm = S.t < 0.45 ? mkE(S.t / 0.35) : Math.max(0, 1 - (S.t - 0.45) * 3);
        else if (['bonk', 'standUp', 'pickTurn', 'throwTurn', 'npick', 'mhit', 'mthrow'].includes(S.p)) { if (thr && S.p !== 'mthrow') st.tongue = (now % 2.2) < 1.3; else st.laugh = (now + w) % 2 < 0.8; }   // מתגרים: לשון וצחוק
        st.hold = S.p === 'mthrow' && thr && S.t < 0.45 ? 'apple' : null;
      }
      if (hang) mkBranch(mx + 3.06 * MK.ms * (w ? 0.85 : 1), my - 9.7 * MK.ms * (w ? 0.85 : 1));   // הענף שהוא אוחז בו
      const m = mkMonkey(mx, my, st);
      if (S) { S.mHand[w] = m.hand; S.mHead[w] = m.head; }
      if (st.hold === 'apple') pnApple(m.hand[0], m.hand[1], 1.4);
      if (st.angry) mkSteam(m.head[0], m.head[1] - 3.4, now);
    });
    if (fleeing) monkeys(true);                                                   // קופים שכבר נבלעו בעלווה – מאחורי העץ
    const shake = S && S.p === 'mhit' && S.t < 0.5 ? Math.sin(S.t * 30) * 0.6 : fleeing && S.p === 'flee' && S.t < 2.2 ? Math.sin(S.t * 22) * 0.45 * (1 - S.t / 2.2) : 0;   // העלים רועדים כשהם מתחבאים
    mkTree(tx, g, shake);
    monkeys(false);
    // ערימת התפוחים מול הנינג'ה, והתפוח של החבר
    const pile = S ? S.pile : 3; [[16.5, -1.6], [18.3, -1.6], [17.4, -3.1]].slice(0, pile).forEach(([x, y]) => pnApple(o.x + x, g + y, 1.5));
    if (!S || S.fApple) pnApple(o.x + MK.fx + 3.5, g - 1.6, 1.5);
    // החבר
    const fx = o.x + MK.fx; let P = poseIdle(now + 0.4);
    if (S) {
      if (S.duck && (S.p === 'mthrow' || S.p === 'standUp')) P = mkDuck(now);
      else if (S.p === 'bonk') { P.arms = [P.arms[0], [2.85, 3.5 + Math.sin(now * 10) * 0.25]]; P.lean = -0.1; if (S.t > 1.6) P.arms = [P.arms[0], [1.9, 2.15]]; }   // משפשף את הראש, ואז מצביע על הקוף
      else if (S.p === 'fpick') P = S.t < 0.45 ? pnPick(Math.min(1, S.t / 0.4)) : mkHold(now);
      else if (S.p === 'fthrow') P = mkThrowPose(S.t, -4.0, now);
      else if (S.redemo && now - S.redemo.t0 < 2.2) { const c = (now - S.redemo.t0) % 1.1; P = S.redemo.w === 'pick' ? pnPick(c < 0.55 ? c / 0.55 : 1 - (c - 0.55) / 0.55) : mkThrowPose(Math.min(0.8, c), -4.0, now); }
      else if (S.p === 'pickTurn' || S.p === 'throwTurn') P.arms = [P.arms[0], [1.35, 1.55]];
      else if (S.p === 'flee' || S.p === 'exit') P.arms = [[-0.4, 0.2], [2.7, 3.0 + Math.sin(now * 8) * 0.3]];
    }
    const fh = kxFriend(fx, P, 1); if (S) S.fHand = fh;
    if (S && S.fHold) pnApple(fh[0], fh[1] - 1, 1.5);
    if (S && S.p === 'bonk' && S.t < 1.8) mkStars(fx, g - 15.5, now);           // כוכבים מעל הראש של החבר
  },
  front(o, S) {
    const now = performance.now() / 1000, g = GROUND;
    if (S.shot) { const s = S.shot, k = Math.min(1, (now - s.t0) / s.dur); pnApple(mkL(s.x0, s.x1, k), mkL(s.y0, s.y1, k) - Math.sin(k * Math.PI) * 2.5, 1.5); }
    if (S.splat) { const k = (now - S.splat.t0) / 0.6; if (k < 1) mkSplat(S.splat.x, S.splat.y, k); }
    if (S.ball) {                                                                // התפוח של הקוף
      const b = S.ball, x0 = b.from[0], y0 = b.from[1], k = b.k; let x, y;
      if (S.mode === 'bonk') { const tx = o.x + MK.fx, ty = g - 13.5; x = mkL(x0, tx, k); y = mkL(y0, ty, k) - Math.sin(k * Math.PI) * 4; }   // ישר אל הראש של החבר
      else { const x1 = o.x - 8; x = mkL(x0, x1, k); y = mkL(y0, g - 13, Math.min(1, k / 0.6)) + (k > 0.6 ? (k - 0.6) / 0.4 * 12 : 0) - Math.sin(Math.min(1, k / 0.6) * Math.PI) * 3; }
      const sl = b.slowed && !S.duck;
      ctx.save(); ctx.translate(x, y); ctx.rotate(now * (sl ? 1 : 10)); pnApple(0, 0, 1.6); ctx.restore();
      if (sl) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 0.3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 1 + i * 1.6, y - 1.6 + i * 0.6); ctx.lineTo(x + 2.2 + i * 1.6, y - 1.8 + i * 0.6); ctx.stroke(); } }   // קווי תנועה
    }
    if (S.p === 'bonk' && S.t < 0.6) { ctx.globalAlpha = 1 - S.t / 0.6; pnApple(o.x + MK.fx + 2 + S.t * 8, g - 14 + S.t * S.t * 30, 1.6); ctx.globalAlpha = 1; }   // התפוח קופץ מהראש
    const cy = 22 - (typeof camDY === 'number' ? camDY : 0), chips = S.round < 2;
    const want = S.p === 'mthrow' && S.ball && S.ball.slowed && !S.duck ? 'DOWN' : S.p === 'pickTurn' ? 'PICK UP' : S.p === 'throwTurn' ? 'THROW' : null;
    if (want && chips) kxChipAt(W / 2, cy, want, false);
    else if (S.chipOk > 0) kxChipAt(W / 2, cy, S.chipW.toUpperCase(), true);
    if (want && !chips && S.t > 0.3) { ctx.font = '900 7px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#1e293b'; ctx.fillText('?', o.x + MK.fx, g - 20 + Math.sin(now * 4) * 0.6); }
  },
  ninja(S, now) {
    let P = poseIdle(now);
    if (S.duck && (S.p === 'mthrow' || S.p === 'standUp')) P = mkDuck(now);
    else if (S.p === 'npick') P = S.t < 0.35 ? pnPick(S.t / 0.35) : mkHold(now);
    else if (S.p === 'throwTurn') P = mkHold(now);
    else if (S.p === 'nthrow') { const sh = (S.mHead && S.mHead[S.who]) || [S.o.x + MK.tree, GROUND - 34], d = sh[0] - (S.o.x + S.nx); P = S.t < 0.8 ? mkThrowPose(S.t, Math.atan2(d, sh[1] - GROUND + 11) - Math.PI * 2, now) : poseIdle(now); }
    else if (S.p === 'flee') { if (S.t > 1.0) P.arms = [[-0.4, 0.2], [2.7, 3.0 + Math.sin(now * 8) * 0.3]]; }
    else if (S.p === 'exit') P = poseRun(S.nx * 0.55);
    S.nHand = kxNinja(S, P);
    if (S.nHold) pnApple(S.nHand[0], S.nHand[1] - 1, 1.5);
  }
});
