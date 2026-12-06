/* ninja-voice-game – config.js
   הגדרות: מילים, רמות קושי, שלבים, וגדלים של כל המכשולים
   כל קבצי js/ נטענים לפי הסדר ב-ninja-voice-game.html וחולקים את אותם משתנים גלובליים. */

/* ============================================================
   הגדרות
   ============================================================ */
const MODEL_URL = 'https://ccoreilly.github.io/vosk-browser/models/vosk-model-small-en-us-0.15.tar.gz';

// כל המילים שהמשחק מכיר
const WORDS = ['jump', 'down', 'kick', 'throw', 'catch', 'fly', 'stop', 'run', 'swim', 'climb', 'push', 'pull', 'hide', 'block', 'leap', 'dive', 'crawl', 'fire', 'let go', 'ride', 'fight', 'hold', 'pick up', 'put down', 'help', 'push together', 'push on three', 'want', 'fishing', 'boar', 'jetpack', 'wolves', 'bike', 'seesaw', 'troll', 'apples', 'snowball', 'kite', 'hideseek', 'bandit', 'cliffdive', 'heights', 'skyroad', 'daruma', 'fair', 'pillow', 'dragonfeed', 'simondrum', 'fruitcut', 'lanerun', 'tugwar', 'jumprope', 'portalfly', 'portalriver', 'iceslide', 'stacker', 'cannonaim', 'dojocopy', 'molewhack', 'ponyfeed', 'monkeythrow'];   // WANT עבר לסוף · FISHING – עולם השייט
// סדר התחנות במסע – אפשר לשנות בעורך (tester → 🧭). נשמר ב-ninjaVoice_wordOrder (ומסתנכרן בין מכשירים)
const WORDS_DEFAULT = WORDS.slice();
// שלבים בפיתוח (2026-11-16, לבקשת זיו): פתוחים תמיד באימון ומסומנים 🚧, אבל לא מופיעים במסע.
// התחנה שלהם במסע נשארת (המספרים לא זזים וההתקדמות השמורה לא נפגעת) – פשוט עוברים בה בלי שיעור. מוכן? מוציאים מהרשימה
const DEV_WORDS = ['boar', 'bike', 'wolves', 'troll', 'apples', 'snowball', 'kite', 'hideseek', 'bandit', 'cliffdive', 'heights', 'skyroad', 'daruma', 'fair', 'pillow', 'dragonfeed', 'simondrum', 'fruitcut', 'lanerun', 'tugwar', 'jumprope', 'portalfly', 'portalriver', 'iceslide', 'stacker', 'cannonaim', 'dojocopy', 'molewhack', 'ponyfeed', 'monkeythrow'];
// שלבים מבוטלים (דשבורד הבודק, 2026-12-05): לא מופיעים במשחק בכלל – לא באימון, לא במסע, לא במיקס ולא במסך המילים.
// התחנה שלהם במסע נשארת ועוברים בה בלי שיעור, בדיוק כמו בשלב בפיתוח – כך ההתקדמות השמורה לא נפגעת.
// OFF_WORDS = מה שזיו ביטל ושלח לקלוד (נכנס לקוד, עובד בכל המכשירים). הבחירה בדשבורד (ninjaVoice_dash) גוברת עליו.
const OFF_WORDS = [];
let _dashRaw = null, _dashS = {};
function dashStages() {                                                        // { word: { r: 0–5, n: 'note', off: true/false } }
  let raw = null; try { raw = localStorage.getItem('ninjaVoice_dash'); } catch (e) {}
  if (raw !== _dashRaw) { _dashRaw = raw; try { const d = JSON.parse(raw || 'null'); _dashS = d && d.s ? d.s : {}; } catch (e) { _dashS = {}; } }
  return _dashS;
}
function isOff(w) { const e = dashStages()[w]; return e && typeof e.off === 'boolean' ? e.off : OFF_WORDS.includes(w); }
function isDev(w) { return DEV_WORDS.includes(w) || isOff(w); }                // מבוטל מתנהג במסע כמו שלב בפיתוח
(function applyWordOrder() {
  try {
    const ord = JSON.parse(localStorage.getItem('ninjaVoice_wordOrder') || 'null');
    if (!Array.isArray(ord)) return;
    const known = ord.filter((w, i) => WORDS_DEFAULT.includes(w) && ord.indexOf(w) === i);
    const rest = WORDS_DEFAULT.filter(w => !known.includes(w));                  // מילים חדשות שנוספו מאז – בסוף
    if (known[0] !== 'jump') return;                                            // JUMP תמיד ראשונה (התחנה של כולם)
    WORDS.splice(0, WORDS.length, ...known, ...rest);
  } catch (e) {}
})();
// WANT עבר לסוף המסע (פעם אחת בכל מכשיר): מי שכבר עבר אותו – התחנה שלו יורדת באחת,
// כך שפתוחות לו בדיוק אותן מילים כמו קודם (חוץ מ-WANT, שנשאר אצלו "נלמד"). שום מילה חדשה לא נפתחת בלי שיעור.
(function moveWantToEnd() {
  try {
    if (localStorage.getItem('ninjaVoice_mig_wantEnd')) return;
    const saved = JSON.parse(localStorage.getItem('ninjaVoice_wordOrder') || 'null');
    const OLD_DEFAULT = ['jump', 'down', 'kick', 'throw', 'catch', 'fly', 'stop', 'run', 'swim', 'climb', 'push', 'pull', 'hide', 'block', 'leap', 'dive', 'crawl', 'fire', 'want', 'let go', 'ride', 'fight', 'hold', 'pick up', 'put down', 'help', 'push together', 'push on three'];
    const old = Array.isArray(saved) && saved.includes('want') ? saved : OLD_DEFAULT;
    const wi = old.indexOf('want');
    const players = JSON.parse(localStorage.getItem('ninjaVoice_players') || '[]');
    for (const p of players) {
      if (!p || p.id === 'tester' || String(p.name || '').trim().toLowerCase() === 'tester') continue;
      const k = 'ninjaVoice_p' + p.id + '_station', v = JSON.parse(localStorage.getItem(k) || 'null');
      if (typeof v === 'number' && wi >= 0 && v >= wi) localStorage.setItem(k, JSON.stringify(Math.max(0, v - 1)));
    }
    if (Array.isArray(saved) && saved.includes('want')) {                      // סדר ששמרו בעורך – גם בו WANT עובר לסוף
      const ord = saved.filter(w => w !== 'want').concat('want');
      localStorage.setItem('ninjaVoice_wordOrder', JSON.stringify(ord));
      const i = WORDS.indexOf('want'); if (i >= 0) { WORDS.splice(i, 1); WORDS.push('want'); }
    }
    localStorage.setItem('ninjaVoice_mig_wantEnd', '1');
  } catch (e) {}
})();
const WORD_ICON = { jump: '⬆️', down: '⬇️', kick: '🦶', throw: '✴️', catch: '🟡', fly: '🪁',
                    stop: '✋', run: '💨', swim: '🌊', climb: '🧗', push: '🪨', pull: '🪢', hide: '🌿', block: '🛡️', leap: '🤸', dive: '🤿', crawl: '🐛', fire: '🔥', want: '🙋', 'let go': '🪢', ride: '🐉', fight: '⚔️', hold: '🎋', 'pick up': '🏋️', 'put down': '🫳', help: '🆘', 'push together': '🚣', 'push on three': '🎃', fishing: '🎣', boar: '🐗', jetpack: '🚀', wolves: '🐺', bike: '🚲', seesaw: '🤝', troll: '👹', apples: '🍎', snowball: '⛄', kite: '🪁', hideseek: '🙈', molewhack: '🔨', ponyfeed: '🐴', monkeythrow: '🐒', dojocopy: '🥋', cannonaim: '🎯', stacker: '📦', iceslide: '🧊', portalriver: '🌊', portalfly: '🐉', jumprope: '🤸', tugwar: '🪢', lanerun: '🏃', fruitcut: '🍉', simondrum: '🥁', dragonfeed: '🐲', pillow: '🛏️', fair: '🎯', daruma: '🎎', skyroad: '🌤️', heights: '🧗', cliffdive: '🏔️', bandit: '🥷', duck: '🙇', shake: '🌳', eat: '😋', roll: '🌀', ring: '🔔', brake: '🛑', 'get off': '🛬', yes: '👍' };

// רמות קושי – קובעות מהירות, לבבות וקפיצה.
// gapT = הזמן (בשניות) בין מכשול למכשול. מוגדר בזמן ולא במרחק,
// כדי שתמיד יהיה מספיק זמן להגיב – גם כשהמהירות עולה.
// gravity / jumpV = הקפיצה. ברמה הקלה היא "מרחפת" יותר.
const LEVELS = {
  easy:   { speed: 35, accel: 0,   maxSpeed: 35, gapT: [2.6, 3.6], lives: 5,        penalty: 1, gravity: 100, jumpV: 63, forgive: 1.5 },
  medium: { speed: 50, accel: 0,   maxSpeed: 50, gapT: [1.8, 2.6], lives: 3,        penalty: 0, gravity: 160, jumpV: 80, forgive: 0 },
  hard:   { speed: 55, accel: 0.5, maxSpeed: 70, gapT: [1.5, 2.2], lives: 2,        penalty: 0, gravity: 160, jumpV: 80, forgive: 0 }
};

// שלבים. כל זוג מילים מקבל 3 שלבים: מילה אחת, מילה שנייה, ומעורבב.
// מילים חדשות בעתיד = מוסיפים כאן שלבים.
const STAGES = [
  { name: 'JUMP',         words: ['jump'],           count: 4,  hint: 'Say JUMP to jump over boxes' },
  { name: 'DOWN',         words: ['down'],           count: 4,  hint: 'Say DOWN to duck under beams' },
  { name: 'JUMP + DOWN',  words: ['jump', 'down'],   count: 10, hint: 'Read the word!' },
  { name: 'KICK',         words: ['kick'],           count: 4,  hint: 'Say KICK to break walls' },
  { name: 'THROW',        words: ['throw'],          count: 4,  hint: 'Say THROW to stop enemies' },
  { name: 'KICK + THROW', words: ['kick', 'throw'],  count: 10, hint: 'Read the word!' },
  { name: 'CATCH',        words: ['catch'],          count: 4,  hint: 'Say CATCH to grab coins' },
  { name: 'JUMP + FLY',   words: ['fly'],            count: 4,  hint: 'Say JUMP, then FLY over the lava' },
  { name: 'CATCH + FLY',  words: ['catch', 'fly'],   count: 10, hint: 'Read the word!' },
  { name: 'STOP',         words: ['stop'],           count: 4,  hint: 'Say STOP before the rock falls' },
  { name: 'RUN',          words: ['run'],            count: 4,  hint: 'Say RUN to cross the fire field' },
  { name: 'STOP + RUN',   words: ['stop', 'run'],    count: 10, hint: 'Read the word!' },
  { name: 'SWIM',         words: ['swim'],           count: 4,  hint: 'Say SWIM to cross the lake' },
  { name: 'CLIMB',        words: ['climb'],          count: 4,  hint: 'Say CLIMB to go up the cliff' },
  { name: 'SWIM + CLIMB', words: ['swim', 'climb'],  count: 10, hint: 'Read the word!' },
  { name: 'PUSH',         words: ['push'],           count: 4,  hint: 'Say PUSH to move the rock' },
  { name: 'PULL',         words: ['pull'],           count: 4,  hint: 'Say PULL to open the gate' },
  { name: 'PUSH + PULL',  words: ['push', 'pull'],   count: 10, hint: 'Read the word!' },
  { name: 'HIDE',         words: ['hide'],           count: 4,  hint: 'Say HIDE when the guards come' },
  { name: 'BLOCK',        words: ['block'],          count: 4,  hint: 'Say BLOCK to stop the arrows' },
  { name: 'HIDE + BLOCK', words: ['hide', 'block'],  count: 10, hint: 'Read the word!' },
  { name: 'LEAP',         words: ['leap'],           count: 4,  hint: 'Say LEAP to fly through the window' },
  { name: 'DIVE',         words: ['dive'],           count: 4,  hint: 'Say DIVE to swim under the net' },
  { name: 'LEAP + DIVE',  words: ['leap', 'dive'],   count: 10, hint: 'Read the word!' },
  { name: 'CRAWL',        words: ['crawl'],          count: 4,  hint: 'Say CRAWL to go under the big rock' },
  { name: 'FIRE',         words: ['fire'],           count: 4,  hint: 'Say FIRE to smash the ice wall' },
  { name: 'CRAWL + FIRE', words: ['crawl', 'fire'],  count: 10, hint: 'Read the word!' },
  { name: 'I WANT',       words: ['want'],           count: 3,  hint: 'Say I WANT, then the thing you need' },
  { name: 'LET GO',       words: ['let go'],         count: 4,  hint: 'Say CATCH to grab the rope, then LET GO', world: 5 },
  { name: 'RIDE',         words: ['ride'],           count: 8,  hint: 'RIDE the dragon · UP / DOWN past rocks · FIRE at bats · grab the coins', world: 2 },
  { name: 'FIGHT',        words: ['fight'],          count: 4,  hint: 'Say FIGHT, FIGHT, FIGHT to win the duel', world: 4 },
  { name: 'HOLD',         words: ['hold'],           count: 4,  hint: 'Say HOLD to grab the bamboo before the wind', world: 0 },
  { name: 'PICK UP',      words: ['pick up'],        count: 4,  hint: 'Say PICK UP to grab the treasure', world: 3 },
  { name: 'PICK UP + PUT DOWN', words: ['put down'],  count: 4,  hint: 'PICK UP the rock · PUT DOWN · JUMP', world: 3 },
  { name: 'PICK UP + THROW', words: ['pick up', 'throw'], count: 8, hint: 'PICK UP the rope · THROW · PULL', world: 3 },
  { name: 'HELP',         words: ['help'],           count: 4,  hint: 'Stuck in the mud! Your friend throws a rope · CATCH · HOLD', world: 0 },
  { name: 'PUSH TOGETHER', words: ['push together'], count: 1, hint: 'PUSH the boat with your friend · JUMP in', world: 0 },
  { name: 'PUSH ON THREE', words: ['push on three'], count: 3, hint: 'Count with the kid · PUSH on THREE · JUMP in', world: 0 },
  { name: 'FISHING', words: ['fishing'], count: 2, hint: 'JUMP in · THROW the line · PULL when the fish bites', world: 0 },
  { name: 'WILD BOAR', words: ['boar'], count: 1, hint: 'SNEAK from tree to tree · HIDE when a boar looks', world: 0 },   // יער: מתחבאים מאחורי העצים (boar.js)   // הילד אומר PUSH ו-JUMP (boat.js)   // הילד עוד לא אומר HELP – רק CATCH ו-HOLD (mud.js)
  { name: 'JET PACK', words: ['jetpack'], count: 1, hint: 'PICK UP · PUT ON · FLY · UP / DOWN · DOWN to land · FLY again', world: 0 },   // תהום: לובשים תרמיל סילון ועפים (jetstage.js)
  { name: 'WOLVES', words: ['wolves'], count: 1, hint: 'CATCH the rope · HOLD · CLIMB · JUMP onto the hill', world: 2 },   // זאבים ביער מושלג: כדור פורח מחלץ (wolves.js)
  { name: 'BIKE', words: ['bike'], count: 1, hint: 'RIDE · RING the bell · JUMP · BRAKE · STOP · GET OFF', world: 0 },   // רכיבה על אופניים עם חבר (bike.js)
  { name: 'HIGH WALL', words: ['seesaw'], count: 1, hint: 'JUMP on the board · CATCH · CLIMB · then help your friend: CATCH · THROW · PULL', world: 0 },   // קיר גבוה עם מקפצה, עם חבר (seesaw.js)
  { name: 'TROLL', words: ['troll'], count: 1, hint: 'ROLL between his legs · PICK UP a stone · THROW it at the troll', world: 0 },
  { name: 'APPLE TREE', words: ['apples'], count: 1, hint: 'SHAKE the tree · EAT an apple', world: 0 },
  { name: 'SNOWBALL FIGHT', words: ['snowball'], count: 1, hint: 'DUCK when the yeti throws · THROW when he laughs', world: 2 },
  { name: 'KITE RESCUE', words: ['kite'], count: 1, hint: 'PICK UP the stick · CLIMB on your friend · PUSH the kite', world: 0 },
  { name: 'HIDE AND SEEK', words: ['hideseek'], count: 1, hint: 'HIDE behind the bush · JUMP out when he turns around', world: 0 },
  { name: 'SAMURAI DUEL', words: ['bandit'], count: 1, hint: 'BLOCK his sword · KICK when he is dizzy', world: 1 },
  { name: 'CLIFF DIVE', words: ['cliffdive'], count: 1, hint: 'CLIMB the vine twice · DIVE into the lake', world: 0 },
  { name: 'SKY PATH', words: ['heights'], count: 1, hint: 'CLIMB · JUMP · SWING · OPEN the parachute – up and down!', world: 0 },
  { name: 'SKY ROAD', words: ['skyroad'], count: 1, hint: 'No ground! JUMP · DOWN · OPEN · CLIMB · SWING · RIDE – down deep and up high', world: 0 },
  { name: 'DARUMA', words: ['daruma'], count: 1, hint: 'RUN when she turns away · STOP when she turns back · RING the bell', world: 0 },
  { name: 'FUN FAIR', words: ['fair'], count: 1, hint: 'Over the shoulder! THROW at the right moment – hoop, targets, cans', world: 1 },
  { name: 'PILLOW FIGHT', words: ['pillow'], count: 1, hint: 'DUCK when the pillow is high · JUMP when it is low · SWING back!', world: 0 },
  { name: 'FEED THE DRAGON', words: ['dragonfeed'], count: 1, hint: 'Look at the bubble – say APPLE, FISH or CAKE', world: 0 },
  { name: 'COLOR DRUMS', words: ['simondrum'], count: 1, hint: 'Watch the drums – then say the colors in order: RED, BLUE, GREEN', world: 0 },
  { name: 'FRUIT NINJA', words: ['fruitcut'], count: 1, hint: 'CUT when the fruit is in the circle – never cut a bomb', world: 0 },
  { name: 'PORTAL · RUN', words: ['lanerun'], count: 1, hint: 'Through the portal! LEFT · RIGHT · JUMP · DOWN', world: 0 },
  { name: 'TUG OF WAR', words: ['tugwar'], count: 1, hint: 'HOLD when the sumo pulls · PULL when he is tired', world: 0 },
  { name: 'JUMP ROPE', words: ['jumprope'], count: 1, hint: 'JUMP every time the rope comes down – count to six', world: 0 },
  { name: 'PORTAL · DRAGON', words: ['portalfly'], count: 1, hint: 'Through the portal! UP · DOWN – dodge the storm clouds, fly through the rings', world: 0 },
  { name: 'PORTAL · RIVER', words: ['portalriver'], count: 1, hint: 'Through the portal! LEFT · RIGHT · JUMP – ride the river', world: 0 },
  { name: 'ICE CAVE', words: ['iceslide'], count: 1, hint: 'UP · DOWN · LEFT · RIGHT – slide on the ice, get three gems', world: 0 },
  { name: 'BOX TOWER', words: ['stacker'], count: 1, hint: 'Say STOP – drop the box right on the tower', world: 0 },
  { name: 'BAMBOO CANNON', words: ['cannonaim'], count: 1, hint: 'UP · DOWN to aim – then FIRE!', world: 0 },
  { name: 'COPY THE SENSEI', words: ['dojocopy'], count: 1, hint: 'Watch the sensei and say his move: JUMP · KICK · BLOCK · DOWN', world: 0 },
  { name: 'MOLES', words: ['molewhack'], count: 1, hint: 'Say the color of the helmet: RED · BLUE · GREEN', world: 0 },
  { name: 'PONY', words: ['ponyfeed'], count: 1, hint: 'The pony is hungry! Say PICK UP to feed it', world: 0 },
  { name: 'MONKEY', words: ['monkeythrow'], count: 1, hint: 'Say DOWN, then PICK UP and THROW', world: 0 }
];
// איזה עולם לכל זוג מילים (0 במבוק, 1 כפר בלילה, 2 שלג, 3 קניון, 4 מקדש)
const PAIR_WORLD = [0, 1, 2, 3, 0, 4, 1, 2, 3, 0, 3];

// איזה מכשול מתאים לכל מילה
const WORD_OBSTACLE = { jump: 'box', down: 'beam', kick: 'wall', throw: 'enemy', catch: 'coin', fly: 'river',
                        stop: 'rock', run: 'bridge', swim: 'lake', climb: 'cliff', push: 'boulder', pull: 'gate', hide: 'guard', block: 'arrows',
                        leap: 'window', dive: 'pond', crawl: 'bramble', fire: 'ice', want: 'door', 'let go': 'chasm', ride: 'dragon', fight: 'duel', hold: 'gust', 'pick up': 'lift', 'put down': 'lift', help: 'mud', 'push together': 'boat', 'push on three': 'cart', fishing: 'fishboat', boar: 'boar', jetpack: 'jetgap', wolves: 'wolfden', bike: 'bikeway', seesaw: 'seesaw', troll: 'troll', apples: 'apples', snowball: 'snowfight', kite: 'kite', hideseek: 'hideseek', bandit: 'bandit', cliffdive: 'cliffdive', heights: 'heights', skyroad: 'skyroad', daruma: 'daruma', fair: 'fair', pillow: 'pillow', dragonfeed: 'dragonfeed', molewhack: 'molewhack', ponyfeed: 'ponyfeed', monkeythrow: 'monkeythrow', dojocopy: 'dojocopy', cannonaim: 'cannonaim', stacker: 'stacker', iceslide: 'iceslide', portalriver: 'portalriver', portalfly: 'portalfly', jumprope: 'jumprope', tugwar: 'tugwar', lanerun: 'lanerun', fruitcut: 'fruitcut', simondrum: 'simondrum' };
// זיהוי קולי: מילה שמתאימה למכשול שעל המסך מופעלת מיד. מילה אחרת מחכה לתוצאה הסופית, ומופעלת רק בביטחון גבוה
const VOICE = { confMin: 0.8, waitMs: 350, logMax: 600, echoRefire: 1500 };   // echoRefire: מילה שנחסמה כהד ועדיין שם אחרי כך הרבה זמן מסוף הקול – היא של הילד   // waitMs: מילה שלא מתאימה למכשול הקרוב מחכה לכל היותר כך לציון, ואז מופעלת בכל מקרה
// אילו מילים "מצופות" ליד כל מכשול (ההפך של WORD_OBSTACLE, ועוד מילים שעובדות יחד)
const OBSTACLE_WORDS = Object.fromEntries(Object.entries(WORD_OBSTACLE).map(([w, t]) => [t, [w]]));
OBSTACLE_WORDS.river = ['jump', 'fly'];
OBSTACLE_WORDS.chasm = ['catch', 'let go'];
OBSTACLE_WORDS.skyrock = ['up', 'down'];
OBSTACLE_WORDS.bat = ['fire'];
OBSTACLE_WORDS.lift = ['pick up', 'put down', 'jump'];
OBSTACLE_WORDS.mud = ['catch', 'hold'];
OBSTACLE_WORDS.boat = ['push', 'jump'];
OBSTACLE_WORDS.cart = ['push', 'jump'];
const HIT_WORD = { ponyfeed: 'PICK UP!', monkeythrow: 'THROW!', molewhack: 'RED!', dojocopy: 'KICK!', cannonaim: 'FIRE!', stacker: 'STOP!', iceslide: 'UP!', portalriver: 'LEFT!', portalfly: 'UP!', jumprope: 'JUMP!', tugwar: 'HOLD!', lanerun: 'LEFT!', fruitcut: 'CUT!', simondrum: 'RED!', dragonfeed: 'FISH!', pillow: 'DUCK!', fair: 'THROW!', daruma: 'STOP!', skyroad: 'JUMP!', heights: 'CLIMB!', cliffdive: 'CLIMB!', bandit: 'BLOCK!', hideseek: 'HIDE!', kite: 'CLIMB!', snowfight: 'DUCK!', apples: 'SHAKE!', troll: 'ROLL!', box: 'JUMP!', beam: 'DOWN!', wall: 'KICK!', enemy: 'THROW!', river: 'JUMP + FLY!',
                   rock: 'STOP!', bridge: 'RUN!', lake: 'SWIM!', cliff: 'CLIMB!', boulder: 'PUSH!', gate: 'PULL!', guard: 'HIDE!', arrows: 'BLOCK!',
                   window: 'LEAP!', pond: 'DIVE!', coin: 'CATCH!', bramble: 'CRAWL!', ice: 'FIRE!', door: 'I WANT A KEY!', chasm: 'CATCH… LET GO!', dragon: 'RIDE!', duel: 'FIGHT!', gust: 'HOLD!', lift: 'PICK UP!', mud: 'CATCH… HOLD!', boat: 'PUSH… JUMP!', cart: 'PUSH on THREE!', skyrock: 'UP or DOWN!', bat: 'FIRE!' };

// "העולם" של המשחק: 160 על 100 יחידות, מוגדל לגודל המסך
const W = 160, H = 100, GROUND = 72;   // קרקע גבוהה יותר – מקום לעומק מתחתיה (בורות, צלילה, נתיב קדמי)
const PLAYER = { x: 25, w: 8, h: 14, duckW: 10, duckH: 8 };
const DUCK_TIME = 1.0;                 // כמה זמן הנינג'ה נשאר כפוף אחרי כל "down"
const INVULN_TIME = 1.2;               // זמן חסינות אחרי פגיעה
const BOX = { w: 6, h: 9 };            // JUMP – קופצים מעליו
const BEAM = { w: 8, clear: 11, thick: 5 }; // DOWN – מתכופפים מתחתיו
const WALL = { w: 5, h: 30 };          // KICK – גבוה מדי לקפיצה
const KICK = { time: 0.5, range: 14 }; // בעיטה פעילה חצי שנייה, מגיעה 14 יחידות קדימה
const ENEMY = { w: 9, h: 22, extra: 0.3 }; // THROW – אויב גבוה, רץ מהר יותר מהמסך
const SHURIKEN = { speed: 110, cooldown: 0.35 };
const COIN = { y: GROUND - 24, reachBack: 4, reachFwd: 56, hold: 0.7 }; // CATCH – מטבע זהב באוויר. reachFwd הוגדל (2026-11-18) – הרבה פספוסים אחרי שהינשוף (שהגדיל את הטווח) ירד. hold – CATCH מוקדם מדי מחכה רגע למטבע
// תפיסה ביד אחת (2026-11-17, לבקשת זיו): היד נשלחת אל המטבע – למעלה כשהוא קרוב, קדימה כשהוא רחוק. המטבע עף אל היד,
// היד נסגרת ומושכת אותו אל הצד, ואז הוא עף למונה. החלקים – מתוך T (שניות)
const CATCH_ANIM = { backAt: 2,   // מטבע כמעט עבר (פחות מזה לפני מרכז הנינג'ה) – תופסים ביד האחורית, למעלה ואחורה
                     T: 1.0, fly: 0.32, close: 0.42, absorb: 0.68, toHud: 0.72, up: 2.65, fwd: 1.8 };
const FLY = { time: 2.5, sink: 3 };    // FLY – גלישה 2.5 שניות, יורד לאט
const RIVER_FACTOR = 1.5;              // הנהר רחב פי 1.5 ממה שקפיצה רגילה עוברת
// מילים חדשות
const ROCK = { size: 8, hangY: GROUND - 40, fall: 0.9, warn: 0.75 };   // STOP – סלע נופל כשמגיעים אליו
const STOP_TIME = 1.6;                                               // העולם עוצר לשנייה וחצי
const RUN_BOOST = { mult: 2.2, time: 2.0 };                          // RUN – מהירות כפולה לשתי שניות
const BRIDGE = { factor: 4.0, delay: 0.3, chase: 1.7 };            // שדה אש ארוך: האש מתחילה בכניסה ורודפת – מהירה מהליכה (1), איטית מריצה (2.2)
const LAKE = { factor: 3.0 }, SWIM_TIME = 1.2;                       // SWIM – אגם ארוך. שוחים עד הסוף
const DROWN = { easy: 1.1, other: 0.8 };                              // כמה זמן שוקעים במים לפני שנכשלים – אפשר עוד להציל עם SWIM
const CLIFF = { w: 14, h: 40, range: 2.5, time: 2.6, ladder: 12, top: 0.5, lift: 6, onX: 2.2 };   // time – משך הטיפוס מלמטה עד למעלה · top – העלייה מעל שפת הצוק (lift – כמה עולים בה) · onX – הסולם לפני הדמות (בגובה הרגליים)  // CLIMB – צוק גבוה עם סולם נשען. מטפסים כשמגיעים לסולם
const BOULDER = { r: 10, range: 25 };                                // PUSH – סלע עגול גדול, אפשר לדחוף מרחוק
const GATE = { w: 5, rope: 4, lift: 38, time: 1.4, want: 2.5 };   // want ארוך – מתקרבים לאט (approachSlow), שה-PULL לא יפוג בדרך     // PULL – עוצרים ליד החבל ומושכים עד שהסורג עולה למעלה
const GUARD = { w: 9, h: 18, walk: 14, gap: 5 }, HIDE_TIME = 1.8;    // HIDE – שני שומרים עם פנסים
GUARD.span = GUARD.w * 2 + GUARD.gap;                                 // רוחב הזוג
const HIDE_ROCK = { w: 34, h: 12, lead: 25 };                          // HIDE – ערימת סלעים: הנינג'ה מתכופף לפניה, השומרים עוברים מאחוריה (רואים אותם מעליה)
const ARROWS = { w: 7, speed: 30 }, BLOCK_TIME = 0.8;                 // BLOCK – מטח חיצים בכל הגבהים
const WINDOW = { w: 10, top: GROUND - 18, bot: GROUND - 5, range: 4 }; // LEAP – קיר עבה עם מעבר צר באמצע הגובה
const LEAP = { y: 6.5, h: 5, w: 12, want: 0.9, free: 0.45, arc: 3, roll: 0.5 };   // אחרי הזינוק – גלגול על הקרקע   // זינוק בקשת קלה דרך טבעת האש
const POND = { factor: 2.2, net: 3, deep: 8 }, DIVE_TIME = 1.2;        // DIVE – רשת שיורדת עמוק לתוך המים, צוללים מתחתיה
let CAVE_STYLE = 'cave';       // מראה המערה: 'cave' = גוש סלע אחד עם קיר פנימי כהה, 'boulders' = סלעים גדולים, 'chunks' = הגושים הישנים
const BRAMBLE = { factor: 1.3, gap: 6.5, want: 1.0, slow: 0.6, ramp: 46, exit: 14, mouth: 34 };   // CRAWL – מערה שהתקרה שלה יורדת בהדרגה עד שחייבים לזחוליה
// ניקוד במסע: ערך בסיס לפי קושי הפעולה, ועוד נקודה כל 3 תחנות. המספר מופיע על המכשול
const WORD_POINTS = { ponyfeed: 4, monkeythrow: 5, molewhack: 5, dojocopy: 5, cannonaim: 5, stacker: 5, iceslide: 5, portalriver: 5, portalfly: 5, jumprope: 4, tugwar: 5, lanerun: 5, fruitcut: 5, simondrum: 5, dragonfeed: 4, pillow: 4, fair: 4, daruma: 4, skyroad: 8, heights: 6, cliffdive: 4, bandit: 5, hideseek: 4, kite: 4, snowball: 4, apples: 3, troll: 5, seesaw: 4, jetpack: 3, wolves: 3, bike: 3, boar: 3, help: 4, 'push together': 3, 'push on three': 3, fishing: 3, 'pick up': 2, 'put down': 4, 'let go': 4, ride: 4, fight: 3, hold: 3, jump: 1, down: 1, catch: 1, kick: 2, throw: 2, stop: 2, push: 2, hide: 2,
                      fly: 3, run: 3, swim: 3, climb: 3, pull: 3, block: 3, crawl: 3, fire: 3, leap: 4, dive: 4, want: 4 };
// I WANT: סוחר עם עגלה לפני דלת נעולה. אומרים I WANT ואז את שם החפץ
const ITEMS = { key: { icon: '🔑', say: 'a key' }, rope: { icon: '🪢', say: 'a rope' }, torch: { icon: '🔦', say: 'a torch' } };
const ITEM_WORDS = Object.keys(ITEMS);
const DOOR = { w: 15, h: 30, stopAt: 54, needs: 'key' };   // stopAt: איפה הנינג'ה נעצר מול הסוחר (רחוק מהשער)
const ICE = { w: 13, h: 42 };                                          // FIRE – קיר קרח עבה. רק כדור אש שובר אותו (בעיטה לא)
const FIREBALL = { speed: 95, cooldown: 0.5 };
const ARROW_HEIGHTS = [GROUND - 3, GROUND - 8, GROUND - 13, GROUND - 18, GROUND - 22];   // גבוה מדי לקפוץ מעליו, נמוך מדי להתכופף

