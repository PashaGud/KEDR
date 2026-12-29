// ============================================================
//  KEDR — home: the student's own cedar + the forester's welcome.
//  Progress lives in this browser only (no accounts yet).
// ============================================================
(function(){
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent, text) => { const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};

/* ---------- the forester's words (Pavel's story, v2 · 28 Oct) ---------- */
//  dog: Archik's pose on that panel ('stand' | 'look' | 'sit' | 'lie' | 'jump')
//  shovel: true → the shovel stands in the ground on that panel · rabbits: true → two rabbits run off
const WELCOME = [
  { dog: 'jump', pose: 'wave',  text: "Hello, my dear friend. You came here for the loveliest reason: curiosity about how this world works. (Or maybe a physics exam is stepping on your toes. That's fine too.)" },
  { dog: 'sit', pose: 'think', text: "Don't take me for a teacher or a tutor. I'm not one. Think of me as a friendly neighbour, or an older brother who can give you some advice." },
  { dog: 'look', pose: 'point', text: "I know a bit of physics and maths, and a few tips on how to start and what to watch out for. I live up in the Russian mountains, with my lovely dog, Archik." },
  { dog: 'lie', pose: 'think', text: "Do you trust me, kid? I've walked this road myself. The hardest part is that you don't see progress quickly. It comes after months, sometimes years." },
  { dog: 'sit', pose: 'think', text: "But when it comes, it puts a smile on your face. It means you were patient enough to see it. Oh, so many got scared and left before that moment. So patience is our key." },
  { dog: 'look', pose: 'wave',  text: "Whenever you feel your patience getting weak, or even lost, come to me and we'll find it again. Keys are my thing. And with any question, come back here, to me." },
  { dog: 'stand', dogFlip: true, pose: 'point', rabbits: true, text: "In Russia we say: chase two rabbits, and you'll catch neither. Meaning: focus on one thing." },
  { dog: 'beg', pose: 'offer', shovel: true, text: "We'll do the opposite. Alongside your learning, I'll ask you to do one more thing." },
  { dog: 'stand', pose: 'offer', shovel: true, text: "Here's a seedling of the most majestic tree there is, if you ask me: a cedar. You, me and Archik will plant it together, and you'll look after it." },
];

/* ---------- what the forester says later, as the student moves on ----------
   Each speech plays once, on the home screen, the first time its condition holds.
   when(n) gets the number of solved problems. Add new speeches to the end. */
const SPEECHES = [
  { id: 'how-to-grow', when: n => true,
    text: "Here's how we look after it. Read a theory card, solve a problem, tick it. Every problem you truly solve helps your cedar grow." },
];

/* ---------- growth stages ---------- */
//  share = part of all kinematics problems SOLVED (0 … 1); "first" = at least one solved
const STAGES = [
  { share: 0,    name: 'Just planted',  note: 'a tiny sprout in fresh soil' },
  { share: 'first', name: 'Seedling',   note: 'your first problem solved — it has started' },
  { share: .15,  name: 'Sapling',       note: 'first real branches' },
  { share: .35,  name: 'Young cedar',   note: 'taller than Archik now' },
  { share: .65,  name: 'Tall cedar',    note: 'the first cones are coming' },
  { share: 1,    name: 'Full-grown cedar', note: 'every problem solved — full grown' },
];

/* ---------- drawing helpers ---------- */
function clump(g, cx, cy, w, h){
  const grp = el('g', {}, g); const n = Math.max(3, Math.round(w / 16));
  [['#2c4334', 6, 0], ['#3f5e47', 0, -2], ['#5b7d5c', -6, -4]].forEach(([c, dy], li) => {
    for (let i = 0; i < n; i++){
      const t = i / (n - 1), arch = Math.sin(Math.PI * t), x = cx - w/2 + t*w + (rnd() - .5) * 6;
      const r = (h * .35 + arch * h * .35) * (1 - li * .18) * (.8 + rnd() * .3);
      if (li === 2 && rnd() < .45) continue;
      el('circle', { cx: x, cy: cy - arch * h * .35 + dy + (rnd() - .5) * 4, r }, grp).setAttribute('fill', c);
    }
  });
  for (let i = 0; i < n * 4; i++){
    const t = rnd(), x = cx - w/2 + t*w, y = cy - Math.sin(Math.PI*t) * h * .5 + (rnd() - .3) * h * .5, a = -Math.PI/2 + (rnd() - .5) * 2.2, L = 5 + rnd() * 7;
    el('line', { x1: x, y1: y, x2: x + Math.cos(a)*L, y2: y + Math.sin(a)*L, stroke: rnd() < .5 ? '#6f9070' : '#22362a', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, grp);
  }
}
function cone(g, x, y){
  const c = el('g', { transform: `translate(${x} ${y}) rotate(${(rnd()-.5)*30})` }, g);
  el('ellipse', { cx: 0, cy: 0, rx: 5, ry: 8, fill: '#8a5a32' }, c);
  el('path', { d: 'M-4 -2 Q0 1 4 -2 M-4 3 Q0 6 4 3', stroke: '#5b3a20', 'stroke-width': .9, fill: 'none' }, c);
}
// письмо в руке лесника: видно, когда пришёл ответ (html.kedr-letter, см. forester-chat.js)
function envelope(g, x, y, s){
  const o = el('g', { transform: `translate(${x} ${y}) scale(${s})`, class: 'f-letter' }, g), e = el('g', { class: 'f-env' }, o);
  el('rect', { x: -6, y: -34, width: 50, height: 34, rx: 3, fill: '#fffdf6', stroke: '#33291f', 'stroke-width': 2 }, e);
  el('path', { d: 'M-6 -33 L19 -13 L44 -33', fill: 'none', stroke: '#33291f', 'stroke-width': 2 }, e);
  el('circle', { cx: 19, cy: -13, r: 5, fill: '#c8452f' }, e);
}
// a cedar of a given stage, standing at (x, y)
function cedar(g, x, y, stage, seen){
  seed = 31;
  const grp = el('g', { class: 'cedar' }, g);
  el('ellipse', { cx: x, cy: y + 4, rx: 34 + stage * 10, ry: 7, fill: '#4f6a45', opacity: .55 }, grp);
  if (stage === 0){
    el('path', { d: `M${x-18} ${y+2} Q${x} ${y-12} ${x+18} ${y+2} Z`, fill: '#6a4c38' }, grp);
    el('line', { x1: x, y1: y-6, x2: x, y2: y-26, stroke: '#5b4030', 'stroke-width': 2.2 }, grp);
    for (let i = 0; i < 7; i++){ const a = -Math.PI/2 + (i-3) * .32; el('line', { x1: x, y1: y-24, x2: x + Math.cos(a)*12, y2: y-24 + Math.sin(a)*12, stroke: '#4f7a52', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, grp); }
    return grp;
  }
  const H = [0, 70, 150, 250, 350, 420][stage], tiers = [0, 2, 4, 6, 8, 9][stage], W = [0, 60, 120, 190, 260, 300][stage];
  el('path', { d: `M${x - 3 - stage*2} ${y} C ${x-2} ${y-H*.5}, ${x-1} ${y-H*.8}, ${x} ${y-H} L ${x+1} ${y-H} C ${x+2} ${y-H*.8}, ${x+3} ${y-H*.5}, ${x + 3 + stage*2} ${y} Z`, fill: '#5b4030' }, grp);
  for (let i = 0; i < tiers; i++){
    const t = i / Math.max(1, tiers - 1), ty = y - H * (.25 + .7 * t), w = W * (1 - .7 * t), side = i % 2 ? 1 : -1;
    clump(grp, x + side * w * .12, ty, w, 26 + (1 - t) * 30 * (stage / 5));
  }
  if (stage >= 4){ const n = Math.min(14, Math.max(3, Math.round(seen / 4))); for (let i = 0; i < n; i++){ const t = rnd(); cone(grp, x + (rnd() - .5) * W * (1 - .6*t) * .7, y - H * (.3 + .55 * t) + 18); } }
  return grp;
}

/* ---------- the forester (placeholder drawing) ---------- */
function forester(g, x, y, pose, s){
  const f = el('g', { transform: `translate(${x} ${y}) scale(${s || 1})` }, g);
  // stump
  el('path', { d: 'M-46 0 L-42 -52 L42 -52 L46 0 Z', fill: '#7a5a43' }, f);
  el('ellipse', { cx: 0, cy: -52, rx: 42, ry: 11, fill: '#c9a77d' }, f);
  [26, 17, 8].forEach(r => el('ellipse', { cx: 0, cy: -52, rx: r, ry: r * .26, fill: 'none', stroke: '#a3805b', 'stroke-width': 1 }, f));
  // cane
  el('path', { d: 'M58 0 L46 -118 Q44 -132 56 -132', fill: 'none', stroke: '#4a3424', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, f);
  // legs + boots
  el('path', { d: 'M-18 -58 L-30 -8 M14 -58 L22 -8', stroke: '#3b3f35', 'stroke-width': 15, 'stroke-linecap': 'round' }, f);
  el('ellipse', { cx: -34, cy: -3, rx: 14, ry: 7, fill: '#2a2018' }, f); el('ellipse', { cx: 26, cy: -3, rx: 14, ry: 7, fill: '#2a2018' }, f);
  // body (jacket; зимой — пуховик)
  const JK = ENV.winter ? '#8a3b2c' : '#4f6a45', JD = ENV.winter ? '#6b2b20' : '#3c5235';
  el('path', { d: ENV.winter ? 'M-36 -58 Q-40 -130 0 -138 Q40 -130 36 -58 Z' : 'M-30 -60 Q-34 -128 0 -136 Q34 -128 30 -60 Z', fill: JK }, f);
  if (ENV.winter) [-118, -100, -82].forEach(y => el('path', { d: `M-34 ${y} Q0 ${y + 6} 34 ${y}`, stroke: JD, 'stroke-width': 1.6, fill: 'none' }, f));
  el('path', { d: 'M0 -134 L0 -62', stroke: JD, 'stroke-width': 2 }, f);
  if (!ENV.winter) el('rect', { x: -24, y: -104, width: 14, height: 10, rx: 2, fill: JD }, f);
  // arms
  const armR = { wave: 'M22 -124 Q48 -150 54 -180', offer: 'M22 -122 Q56 -110 76 -112', think: 'M22 -122 Q34 -100 14 -150', point: 'M22 -124 Q60 -140 86 -150' }[pose] || 'M22 -122 Q40 -96 46 -86';
  el('path', { d: 'M-22 -122 Q-40 -96 -30 -78', stroke: JK, 'stroke-width': ENV.winter ? 16 : 13, fill: 'none', 'stroke-linecap': 'round' }, f);
  el('path', { d: armR, stroke: JK, 'stroke-width': ENV.winter ? 16 : 13, fill: 'none', 'stroke-linecap': 'round' }, f);
  const hand = { wave: [54, -182], offer: [78, -112], think: [14, -152], point: [88, -151] }[pose] || [46, -84];
  el('circle', { cx: hand[0], cy: hand[1], r: ENV.winter ? 8 : 7, fill: ENV.winter ? '#4a3424' : '#e2b48c' }, f);   // зимой — рукавица
  // head, beard, hat
  el('circle', { cx: 0, cy: -158, r: 20, fill: '#e2b48c' }, f);
  el('path', { d: 'M-17 -154 Q-16 -128 0 -126 Q16 -128 17 -154 Q8 -146 0 -147 Q-8 -146 -17 -154 Z', fill: '#7b5a3e' }, f);
  el('circle', { cx: -7, cy: -162, r: 2, fill: '#2a2018' }, f); el('circle', { cx: 7, cy: -162, r: 2, fill: '#2a2018' }, f);
  if (ENV.winter){   // ушанка
    el('path', { d: 'M-22 -168 Q-24 -196 0 -198 Q24 -196 22 -168 Z', fill: '#6b5442' }, f);
    el('path', { d: 'M-24 -172 L-27 -146 Q-21 -142 -17 -150 L-16 -170 Z M24 -172 L27 -146 Q21 -142 17 -150 L16 -170 Z', fill: '#8c735e' }, f);
    el('path', { d: 'M-23 -176 Q0 -186 23 -176 L23 -168 Q0 -176 -23 -168 Z', fill: '#a58c74' }, f);
  } else {
  el('ellipse', { cx: 0, cy: -174, rx: 36, ry: 7, fill: '#5b4030' }, f);
  el('path', { d: 'M-20 -175 Q-18 -200 0 -200 Q18 -200 20 -175 Z', fill: '#6a4c38' }, f);
  el('rect', { x: -20, y: -182, width: 40, height: 5, fill: '#3b2a1e' }, f);
  }
  // what's in the hand
  if (pose === 'offer'){
    const sx = hand[0] + 4, sy = hand[1] - 4;
    el('ellipse', { cx: sx, cy: sy + 6, rx: 11, ry: 9, fill: '#a9876a' }, f);
    el('line', { x1: sx, y1: sy, x2: sx, y2: sy - 30, stroke: '#5b4030', 'stroke-width': 2 }, f);
    for (let i = 0; i < 7; i++){ const a = -Math.PI/2 + (i-3) * .33; el('line', { x1: sx, y1: sy - 28, x2: sx + Math.cos(a)*13, y2: sy - 28 + Math.sin(a)*13, stroke: '#4f7a52', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, f); }
  }
  return f;
}
// Archik — soft-coated wheaten terrier, drawn from Pavel's photos (draft_claude/Archik/)
//  pale wavy wheat coat · greyish beard round a black nose · small fold-over ears · fringe over
//  dark eyes · tail up · long legs · brown leather collar · tongue often out. Faces left.
//  pose: 'stand' | 'look' (head up at the forester) | 'sit' | 'lie' | 'jump' | 'beg' (up on hind legs); flip: face right
const AC = { coat: '#e8d6b0', shade: '#cdb586', tip: '#b8996a', beard: '#c4b392', beardD: '#8f8270', ink: '#1f1a16', tongue: '#d9706a', collar: '#6b4a2e' };
function archikHead(d, tf){
  const h = el('g', { transform: tf || '' }, d), C = AC;
  const fur = (dd, fill) => el('path', { d: dd, fill }, h);
  el('path', { d: 'M-21 -58 Q-10 -54 1 -59', stroke: C.collar, 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round' }, h);
  el('circle', { cx: -12, cy: -54, r: 2.2, fill: '#c9a24a' }, h);
  fur('M-28 -74 Q-28 -92 -12 -92 Q2 -92 2 -76 Q2 -64 -10 -62 Q-22 -62 -28 -74 Z', C.coat);
  fur('M-26 -78 Q-40 -80 -42 -70 Q-43 -60 -38 -55 Q-34 -51 -30 -54 Q-26 -50 -22 -54 Q-18 -54 -16 -60 Q-14 -70 -26 -78 Z', C.beard);
  el('path', { d: 'M-38 -58 l-1 4 M-33 -55 l0 4 M-27 -55 l1 4', stroke: C.beardD, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, h);
  el('ellipse', { cx: -37, cy: -71, rx: 8, ry: 7, fill: '#a39479', opacity: .8 }, h);
  fur('M-31 -56 Q-30 -48 -26 -49 Q-23 -51 -25 -56 Z', C.tongue);
  el('ellipse', { cx: -40, cy: -73, rx: 5, ry: 4, fill: C.ink }, h);
  el('circle', { cx: -41.5, cy: -74.5, r: 1.2, fill: '#6b625a' }, h);
  el('circle', { cx: -20, cy: -80, r: 2.8, fill: C.ink }, h);
  el('circle', { cx: -20.8, cy: -80.8, r: .9, fill: '#fff' }, h);
  fur('M-28 -84 Q-24 -90 -16 -88 Q-12 -86 -14 -82 Q-18 -86 -22 -83 Q-25 -82 -28 -84 Z', C.shade);
  fur('M-8 -90 Q0 -97 6 -88 Q4 -80 -2 -78 Q-4 -84 -8 -90 Z', C.tip);
  return h;
}
function archik(g, x, y, s, pose, flip){
  pose = pose || 'stand';
  const k = s || 1, outer = el('g', { transform: `translate(${x} ${y}) scale(${flip ? -k : k} ${k})` }, g);
  const d = el('g', { class: 'archik ' + pose }, outer), C = AC;
  const fur = (dd, fill) => el('path', { d: dd, fill }, d);
  const curls = pts => pts.forEach(([cx, cy]) => el('path', { d: `M${cx - 3} ${cy} q3 -4 6 0`, stroke: C.shade, 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round' }, d));
  const leg = (x1, y1, x2, y2, c, w) => el('path', { d: `M${x1} ${y1} L${x2} ${y2}`, stroke: c, 'stroke-width': w || 11, 'stroke-linecap': 'round' }, d);
  const paw = lx => fur(`M${lx - 9} 0 Q${lx - 9} -8 ${lx - 1} -8 Q${lx + 7} -8 ${lx + 6} 0 Z`, C.coat);

  if (pose === 'beg'){   // up on the hind legs, front paws reaching out to play
    el('path', { d: 'M44 -30 Q64 -32 66 -52', stroke: C.coat, 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round', class: 'wag' }, d);
    leg(28, -36, 26, -5, C.shade, 10); paw(27);
    const gb = el('g', { transform: 'rotate(62 36 -40)' }, d);
    const gfur = (dd, fill) => el('path', { d: dd, fill }, gb);
    const gleg = (x1, y1, x2, y2, c) => el('path', { d: `M${x1} ${y1} L${x2} ${y2}`, stroke: c, 'stroke-width': 10, 'stroke-linecap': 'round' }, gb);
    gleg(0, -36, -32, -32, C.shade);
    gfur('M-10 -52 Q14 -60 40 -54 Q50 -46 46 -30 L42 -26 Q38 -22 34 -26 Q30 -21 26 -25 Q22 -20 18 -24 Q14 -19 10 -23 Q6 -18 2 -23 Q-2 -18 -6 -24 Q-14 -28 -14 -38 Z', C.coat);
    gleg(4, -40, -36, -50, C.coat);
    el('circle', { cx: -37, cy: -50, r: 6, fill: C.coat }, gb); el('circle', { cx: -33, cy: -32, r: 5.5, fill: C.shade }, gb);
    [[16,-50],[28,-46],[36,-38],[24,-34]].forEach(([cx, cy]) => el('path', { d: `M${cx - 3} ${cy} q3 -4 6 0`, stroke: C.shade, 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round' }, gb));
    gfur('M-22 -40 Q-26 -60 -16 -68 L0 -64 Q4 -50 -4 -38 Q-14 -32 -22 -40 Z', C.coat);
    archikHead(gb, 'rotate(-48 -10 -60)');
    leg(40, -34, 41, -5); paw(41);
  } else if (pose === 'sit'){
    el('path', { d: 'M44 -6 Q62 -6 64 -20', stroke: C.coat, 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round', class: 'wag' }, d);
    fur('M4 -2 Q2 -40 18 -50 Q40 -52 44 -26 Q48 -4 36 -2 Z', C.coat);            // haunch + back
    leg(-4, -40, -6, -5, C.shade, 10); leg(8, -40, 8, -5, C.coat); paw(-5); paw(9);
    fur('M-20 -50 Q-24 -70 -12 -76 L4 -72 Q12 -54 6 -40 Q-8 -34 -20 -50 Z', C.coat); // chest
    curls([[24, -36], [34, -24], [16, -22], [-6, -56]]);
    archikHead(d, 'translate(6 -14)');
  } else if (pose === 'lie'){
    el('path', { d: 'M44 -10 Q62 -8 70 -4', stroke: C.coat, 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }, d);
    fur('M-12 -6 Q-10 -30 16 -32 Q44 -32 48 -14 Q50 0 36 0 L-10 0 Z', C.coat);     // body flat on the ground
    leg(-8, -4, -36, -3, C.coat, 9); leg(-4, -8, -32, -9, C.shade, 8);              // front paws stretched out
    fur('M34 0 Q30 -14 42 -16 Q50 -10 46 0 Z', C.shade);                            // hind leg tucked
    curls([[6, -22], [20, -26], [32, -20], [14, -12]]);
    archikHead(d, 'translate(-4 40) rotate(-6 -12 -70)');
  } else {
    const look = pose === 'look';
    el('path', { d: 'M40 -46 Q54 -64 46 -84', stroke: C.coat, 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round', class: 'wag' }, d);
    el('path', { d: 'M46 -84 q3 -4 -1 -7', stroke: C.tip, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', class: 'wag' }, d);
    if (pose === 'jump'){ leg(30, -34, 44, -14, C.shade, 10); leg(-2, -34, -18, -20, C.shade, 10); }
    else { leg(30, -34, 32, -6, C.shade, 10); leg(-2, -34, 0, -6, C.shade, 10); }
    fur('M-10 -52 Q14 -60 40 -54 Q50 -46 46 -30 L42 -26 Q38 -22 34 -26 Q30 -21 26 -25 Q22 -20 18 -24 Q14 -19 10 -23 Q6 -18 2 -23 Q-2 -18 -6 -24 Q-14 -28 -14 -38 Z', C.coat);
    if (pose === 'jump'){ leg(40, -32, 54, -12); leg(8, -32, -10, -16); }
    else { [40, 8].forEach(lx => { leg(lx, -32, lx - 1, -5); paw(lx); }); }
    curls([[4,-46],[16,-50],[28,-46],[36,-38],[12,-36],[24,-34],[-4,-40],[38,-16],[6,-14]].filter(([, cy]) => pose !== 'jump' || cy < -20));
    fur('M-22 -40 Q-26 -60 -16 -68 L0 -64 Q4 -50 -4 -38 Q-14 -32 -22 -40 Z', C.coat);
    archikHead(d, look ? 'rotate(16 -10 -60)' : '');
  }
  return outer;
}
// two little rabbits for "chase two rabbits" — run in opposite directions
function rabbit(g, x, y, s, flip){
  const r = el('g', { transform: `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`, class: 'hop' }, g);
  el('ellipse', { cx: 0, cy: -12, rx: 14, ry: 10, fill: '#a99a86' }, r);
  el('circle', { cx: 14, cy: -2 - 18, r: 7, fill: '#a99a86' }, r);
  el('path', { d: 'M14 -26 Q12 -42 18 -44 Q20 -36 18 -26 Z M18 -26 Q22 -40 27 -40 Q26 -32 21 -25 Z', fill: '#a99a86' }, r);
  el('circle', { cx: 17, cy: -21, r: 1.4, fill: '#1f1a16' }, r);
  el('circle', { cx: -14, cy: -14, r: 4.5, fill: '#f4efe6' }, r);
  el('path', { d: 'M-8 -4 L-16 0 M8 -4 L14 0', stroke: '#8f816e', 'stroke-width': 4, 'stroke-linecap': 'round' }, r);
  return r;
}

/* ---------- the Altai snow leopard (irbis) — always far away, never close ---------- */
//  drawn facing right, feet at (0,0); legs stride while it walks
function snowLeopard(g){
  const L = el('g', { class: 'irbis' }, g), fur = '#dcd8cd', sh = '#c4bfb2', sp = '#6e6a62';
  el('path', { d: 'M-22 -15 Q-46 -14 -50 -30 Q-52 -40 -44 -40', stroke: fur, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, L);
  el('path', { d: 'M-46 -40 l3 0', stroke: sp, 'stroke-width': 7, 'stroke-linecap': 'round' }, L);
  [[-12, sh, 'b'], [16, sh, 'a']].forEach(([lx, c, k]) => el('path', { d: `M${lx} -12 L${lx} -1`, stroke: c, 'stroke-width': 5, 'stroke-linecap': 'round', class: 'stride ' + k }, L));
  el('ellipse', { cx: 0, cy: -16, rx: 25, ry: 8.5, fill: fur }, L);
  [[-8, fur, 'a'], [20, fur, 'b']].forEach(([lx, c, k]) => el('path', { d: `M${lx} -12 L${lx} -1`, stroke: c, 'stroke-width': 5, 'stroke-linecap': 'round', class: 'stride ' + k }, L));
  el('circle', { cx: 27, cy: -21, r: 7, fill: fur }, L);
  el('path', { d: 'M23 -27 l1 -4 l3 3 Z M28 -28 l2 -4 l2 4 Z', fill: sh }, L);
  el('circle', { cx: 31, cy: -22, r: 1.1, fill: '#2a2018' }, L);
  [[-14,-18],[-4,-21],[6,-17],[14,-20],[-8,-12],[2,-12],[12,-13],[-18,-13],[-34,-17],[-45,-27]].forEach(([cx, cy]) =>
    el('circle', { cx, cy, r: 1.7, fill: 'none', stroke: sp, 'stroke-width': 1 }, L));
  return L;
}
// 07.12 (Павел): после BEAR_FROM решённых задач медведь уже сидит у кедра, когда открываешь главную, и через несколько секунд уходит; чем выше кедр, тем дольше сидит; у взрослого кедра остаётся
const BEAR_FROM = 20;   // решённых задач, с которых медведь начинает приходить
const BEAR_STAY = [6, 6, 10, 18, 30, 0];   // секунд у кедра после открытия главной, по стадиям; 0 = не уходит совсем (взрослый кедр)
function bear(g){   // facing left, feet at y = 0, about 90 px long
  const B = '#5a3b26', D = '#3e2818', L = '#8a6244';
  el('ellipse', { cx: 6, cy: -30, rx: 42, ry: 26, fill: B }, g);                       // body
  el('ellipse', { cx: 20, cy: -44, rx: 22, ry: 14, fill: B }, g);                       // hump
  [[-26, 0], [-12, 2], [18, 0], [32, 2]].forEach(([x, k]) => el('rect', { x: x - 7, y: -22, width: 14, height: 22, rx: 6, fill: k ? D : B }, g));   // legs
  el('circle', { cx: -36, cy: -40, r: 17, fill: B }, g);                                // head
  el('circle', { cx: -40, cy: -56, r: 6, fill: B }, g); el('circle', { cx: -26, cy: -55, r: 6, fill: B }, g);   // ears
  el('circle', { cx: -40, cy: -56, r: 3, fill: D }, g); el('circle', { cx: -26, cy: -55, r: 3, fill: D }, g);
  el('ellipse', { cx: -50, cy: -36, rx: 9, ry: 7, fill: L }, g);                        // snout
  el('circle', { cx: -57, cy: -38, r: 3, fill: '#1c120b' }, g);                         // nose
  el('circle', { cx: -40, cy: -44, r: 2.2, fill: '#1c120b' }, g);                       // eye
  return g;
}
function bearVisit(parent, xNear, xFar, y, s, stay){   // 07.12: медведь уже сидит у кедра, когда ученик открывает главную; через stay секунд уходит в лес (0 — остаётся)
  const g = el('g', { transform: `translate(${xNear} ${y})` }, parent);
  const turn = el('g', {}, g); bear(el('g', { transform: `scale(${s})` }, turn));
  if (!stay) return g;
  const walk = 7, b = stay + 's';
  el('animateTransform', { attributeName: 'transform', type: 'translate', from: `${xNear} ${y}`, to: `${xFar} ${y}`, dur: walk + 's', begin: b, fill: 'freeze' }, g);
  el('animateTransform', { attributeName: 'transform', type: 'scale', from: '-1 1', to: '-1 1', dur: '0.01s', begin: b, fill: 'freeze' }, turn);   // разворачивается к лесу
  el('animate', { attributeName: 'opacity', from: 1, to: 0, dur: '1.5s', begin: (stay + walk - 1.5) + 's', fill: 'freeze' }, g);
  return g;
}
// walk back and forth between two points (turning round at each end)
function irbisWalk(parent, x1, y1, x2, y2, s, dur){
  const g = el('g', { opacity: .85 }, parent);
  const turn = el('g', {}, g); const body = el('g', { transform: `scale(${s})` }, turn); snowLeopard(body);
  const am = el('animateMotion', { dur: dur + 's', repeatCount: 'indefinite', path: `M${x1} ${y1} L${x2} ${y2}`, keyPoints: '0;1;0', keyTimes: '0;.5;1', calcMode: 'linear', rotate: 'auto' }, g);
  el('animateTransform', { attributeName: 'transform', type: 'scale', values: '1 1;-1 1', keyTimes: '0;.5', calcMode: 'discrete', dur: dur + 's', repeatCount: 'indefinite' }, turn);
  return g;
}
// spots on the far ridge of the home landscape, picked at random each visit
const IRBIS_HOME = [[150, 440, 300, 500], [300, 500, 430, 430], [430, 430, 600, 520], [600, 520, 760, 450], [760, 450, 900, 510]];
const IRBIS_HOME_PHONE = [[760, 450, 900, 510], [900, 510, 1050, 440], [600, 520, 760, 450]];

/* ---------- landscape ---------- */
/* the student with a watering can, at the start of the trail (18.11.2026) */
function student(g, x, y, s){
  const st = el('g', { transform: `translate(${x} ${y}) scale(${s})` }, g);
  el('ellipse', { cx: 2, cy: 2, rx: 34, ry: 5, fill: '#33291f', opacity: .18 }, st);                       // shadow
  el('rect', { x: -33, y: -112, width: 14, height: 40, rx: 5, fill: '#6a4c38' }, st);                     // backpack
  el('path', { d: 'M-8 -60 L-11 -6 M8 -60 L11 -6', stroke: '#3f5a7a', 'stroke-width': 12, 'stroke-linecap': 'round' }, st);   // jeans
  el('ellipse', { cx: -9, cy: -2, rx: 10, ry: 4.5, fill: '#3b2e24' }, st); el('ellipse', { cx: 14, cy: -2, rx: 10, ry: 4.5, fill: '#3b2e24' }, st);
  const HC = ENV.winter ? '#3d6fa3' : '#c0712e';
  el('path', { d: ENV.winter ? 'M-25 -114 Q0 -126 25 -114 L28 -56 Q0 -49 -28 -56 Z' : 'M-21 -112 Q0 -124 21 -112 L25 -58 Q0 -51 -25 -58 Z', fill: HC }, st);         // hoodie / зимой пуховик
  if (ENV.winter) [-100, -86, -72].forEach(y => el('path', { d: `M-26 ${y} Q0 ${y + 5} 26 ${y}`, stroke: '#2f5884', 'stroke-width': 1.4, fill: 'none' }, st));
  if (!ENV.winter){
  el('path', { d: 'M-12 -118 Q0 -110 12 -118', stroke: '#9c5a24', 'stroke-width': 3, fill: 'none' }, st);  // hood edge
  el('path', { d: 'M-6 -112 L-6 -96 M6 -112 L6 -96', stroke: '#f4ecdc', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, st);  // strings
  }
  const BALL = false;  // 07.12 (Павел): на ЕГЭ человечек как в IB — без мяча;   // 24.11: на ЕГЭ Виталик держит под мышкой жёлто-синий волейбольный мяч
  if (BALL){
    const bx = -36, by = -83, br = 18, cid = 'vball' + Math.round(Math.random() * 1e6), AW = ENV.winter ? 12 : 10;
    const cp = el('clipPath', { id: cid }, st); el('circle', { cx: bx, cy: by, r: br }, cp);
    el('circle', { cx: bx, cy: by, r: br, fill: '#f2c230' }, st);
    const pn = el('g', { 'clip-path': `url(#${cid})` }, st), B = '#1e4fa8';
    // синяя волна через верх и узкий синий край справа (жёлто-синий волейбольный мяч, без надписей)
    el('path', { d: `M${bx - 20} ${by - 3} C${bx - 10} ${by - 14} ${bx + 6} ${by - 14} ${bx + 20} ${by - 9} L${bx + 20} ${by - 3} C${bx + 6} ${by - 8} ${bx - 8} ${by - 6} ${bx - 20} ${by + 4} Z`, fill: B }, pn);
    el('path', { d: `M${bx + 12} ${by - 5} C${bx + 9} ${by + 3} ${bx + 9} ${by + 11} ${bx + 12} ${by + 20} L${bx + 20} ${by + 20} L${bx + 20} ${by - 6} Z`, fill: B }, pn);
    el('path', { d: `M${bx - 12} ${by + 4} C${bx - 4} ${by + 11} ${bx + 4} ${by + 11} ${bx + 9} ${by + 8}`, fill: 'none', stroke: '#c99a1c', 'stroke-width': 0.8 }, pn);
    el('ellipse', { cx: bx - 4, cy: by - 9, rx: 5, ry: 2.2, fill: '#fff', opacity: .3, transform: `rotate(-20 ${bx - 4} ${by - 9})` }, pn);
    el('circle', { cx: bx, cy: by, r: br, fill: 'none', stroke: '#33291f', 'stroke-width': 1 }, st);
    // рука прижимает мяч к боку: плечо идёт по внешнему краю мяча, кисть снизу
    el('path', { d: 'M-21 -106 C-36 -105 -54 -98 -55 -82 C-56 -68 -46 -62 -34 -64', stroke: HC, 'stroke-width': AW, fill: 'none', 'stroke-linecap': 'round' }, st);
    el('circle', { cx: -31, cy: -65, r: 5.5, fill: ENV.winter ? '#4a3424' : '#e8c39e' }, st);
  } else {
  el('path', { d: 'M-19 -108 Q-26 -90 -25 -72', stroke: HC, 'stroke-width': ENV.winter ? 12 : 10, fill: 'none', 'stroke-linecap': 'round' }, st);  // left arm
  el('circle', { cx: -25, cy: -67, r: 5, fill: '#e8c39e' }, st);
  }
  // watering can
  const can = el('g', {}, st);
  el('path', { d: 'M44 -100 Q55 -116 66 -100', stroke: '#5f7480', 'stroke-width': 4, fill: 'none' }, can);           // handle
  el('rect', { x: 40, y: -100, width: 30, height: 26, rx: 4, fill: '#7f97a3' }, can);                                // body
  el('rect', { x: 40, y: -92, width: 30, height: 4, fill: '#6a838f' }, can);
  el('path', { d: 'M70 -84 L92 -100', stroke: '#7f97a3', 'stroke-width': 5, 'stroke-linecap': 'round' }, can);      // spout
  el('ellipse', { cx: 94, cy: -101, rx: 3, ry: 6, fill: '#5f7480', transform: 'rotate(-35 94 -101)' }, can);         // rose
  [0, .5, 1].forEach((d, i) => {                                                                                       // drops
    const c = el('circle', { cx: 97 + i * 3, cy: -98, r: 2.2, fill: '#9cc3d5' }, can);
    el('animate', { attributeName: 'cy', from: -98, to: -62, dur: '1.4s', begin: d + 's', repeatCount: 'indefinite' }, c);
    el('animate', { attributeName: 'opacity', values: '0;1;0', dur: '1.4s', begin: d + 's', repeatCount: 'indefinite' }, c);
  });
  el('path', { d: 'M19 -108 Q36 -112 52 -110', stroke: HC, 'stroke-width': ENV.winter ? 12 : 10, fill: 'none', 'stroke-linecap': 'round' }, st);  // right arm to the handle
  el('circle', { cx: 54, cy: -110, r: 5, fill: '#e8c39e' }, st);                                                         // hand on the handle
  el('rect', { x: -4, y: -128, width: 8, height: 9, fill: '#e8c39e' }, st);                                              // neck
  el('circle', { cx: 0, cy: -140, r: 15, fill: '#edc9a0' }, st);                                                        // head
  el('path', { d: 'M-15 -141 Q-15 -160 2 -158 Q17 -157 15 -140 Q10 -150 0 -148 Q-9 -148 -15 -141 Z', fill: '#4a3424' }, st);  // hair
  el('circle', { cx: 5, cy: -140, r: 1.7, fill: '#33291f' }, st); el('circle', { cx: 11, cy: -140, r: 1.7, fill: '#33291f' }, st);
  el('path', { d: 'M5 -133 Q8.5 -130 12 -133', stroke: '#8a5a3e', 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round' }, st);  // smile
  el('circle', { cx: 13, cy: -136, r: 2.6, fill: '#e9a98b', opacity: ENV.winter ? .95 : .6 }, st);                     // cheek (зимой румянее)
  if (ENV.winter){
    el('path', { d: 'M-12 -125 Q0 -118 13 -125 L13 -119 Q0 -112 -12 -119 Z', fill: '#c8553d' }, st);                    // шарф
    el('path', { d: 'M8 -120 L12 -100 L17 -101 L14 -121 Z', fill: '#c8553d' }, st);
    el('path', { d: 'M-16 -143 Q-16 -164 0 -164 Q16 -164 16 -143 Z', fill: '#c8553d' }, st);                             // шапка
    el('rect', { x: -17, y: -147, width: 34, height: 6, rx: 3, fill: '#f4ecdc' }, st);
    el('circle', { cx: 0, cy: -166, r: 5, fill: '#f4ecdc' }, st);                                                        // помпон
  }
  return st;
}

/* ---------- живое небо и времена года (24.11.2026) ----------
   Время суток — по часам ученика; восход/закат — для его часового пояса (skyPlace). Зима (снег, пуховики) — с 15 ноября по 20 марта.
   Проверка: index.html?sky=dawn|day|dusk|night&season=winter|summer */
// 24.11: солнце считается для места ученика — по его часовому поясу (город-столица пояса), без запроса геолокации
const TZ_PLACE = { 'Europe/Moscow':[55.75,37.6], 'Europe/Kaliningrad':[54.7,20.5], 'Europe/Samara':[53.2,50.1], 'Europe/Volgograd':[48.7,44.5], 'Europe/Saratov':[51.5,46], 'Europe/Ulyanovsk':[54.3,48.4], 'Europe/Astrakhan':[46.3,48],
  'Asia/Yekaterinburg':[56.8,60.6], 'Asia/Omsk':[55,73.4], 'Asia/Novosibirsk':[55,82.9], 'Asia/Barnaul':[53.35,83.8], 'Asia/Tomsk':[56.5,85], 'Asia/Novokuznetsk':[53.75,87.1], 'Asia/Krasnoyarsk':[56,92.9], 'Asia/Irkutsk':[52.3,104.3], 'Asia/Chita':[52,113.5], 'Asia/Yakutsk':[62,129.7], 'Asia/Vladivostok':[43.1,131.9], 'Asia/Sakhalin':[47,142.7], 'Asia/Magadan':[59.6,150.8], 'Asia/Kamchatka':[53,158.6],
  'Europe/Riga':[56.95,24.1], 'Europe/Tallinn':[59.4,24.75], 'Europe/Vilnius':[54.7,25.3], 'Europe/Minsk':[53.9,27.6], 'Europe/Kyiv':[50.45,30.5], 'Europe/Kiev':[50.45,30.5], 'Europe/Chisinau':[47,28.8],
  'Europe/Madrid':[40.4,-3.7], 'Atlantic/Canary':[28.1,-15.4], 'Europe/Lisbon':[38.7,-9.1], 'Europe/London':[51.5,-0.1], 'Europe/Dublin':[53.35,-6.3], 'Europe/Paris':[48.9,2.35], 'Europe/Brussels':[50.85,4.35], 'Europe/Amsterdam':[52.4,4.9], 'Europe/Zurich':[47.4,8.5], 'Europe/Berlin':[52.5,13.4], 'Europe/Copenhagen':[55.7,12.6], 'Europe/Oslo':[59.9,10.75], 'Europe/Stockholm':[59.3,18.1], 'Europe/Helsinki':[60.2,24.9], 'Europe/Vienna':[48.2,16.4], 'Europe/Prague':[50.1,14.4], 'Europe/Warsaw':[52.2,21], 'Europe/Rome':[41.9,12.5], 'Europe/Athens':[38,23.7], 'Europe/Istanbul':[41,29], 'Europe/Belgrade':[44.8,20.5], 'Europe/Budapest':[47.5,19],
  'Asia/Tbilisi':[41.7,44.8], 'Asia/Yerevan':[40.2,44.5], 'Asia/Baku':[40.4,49.9], 'Asia/Almaty':[43.2,76.9], 'Asia/Tashkent':[41.3,69.2], 'Asia/Bishkek':[42.9,74.6], 'Asia/Dubai':[25.2,55.3], 'Asia/Jerusalem':[31.8,35.2], 'Asia/Shanghai':[31.2,121.5], 'Asia/Tokyo':[35.7,139.7], 'Asia/Singapore':[1.35,103.8],
  'America/New_York':[40.7,-74], 'America/Chicago':[41.9,-87.6], 'America/Denver':[39.7,-105], 'America/Los_Angeles':[34,-118.2], 'America/Toronto':[43.65,-79.4], 'Australia/Sydney':[-33.9,151.2] };
function skyPlace(){
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch(e) {}
  if (TZ_PLACE[tz]) return TZ_PLACE[tz];
  const jan = new Date(new Date().getFullYear(), 0, 1).getTimezoneOffset();   // поясное время без летнего сдвига
  const lat = /^(Australia|Pacific\/Auckland|America\/(Argentina|Santiago|Sao_Paulo))/.test(tz) ? -35 : 50;
  return [lat, -jan / 60 * 15];
}
function skyEnv(){
  const q = new URLSearchParams(location.search), now = new Date(), [lat, lon] = skyPlace(), rad = Math.PI / 180;
  const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5);
  // восход/закат (упрощённая формула NOAA): склонение солнца и уравнение времени
  const dec = 23.44 * Math.sin(2 * Math.PI * (284 + doy) / 365) * rad, B = 2 * Math.PI * (doy - 81) / 364;
  const eqt = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  let cosH = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
  cosH = Math.max(-1, Math.min(1, cosH));
  const Hh = Math.acos(cosH) / rad / 15, noonUTC = (720 - 4 * lon - eqt) / 60, tzh = -now.getTimezoneOffset() / 60;
  const noon = noonUTC + tzh, rise = noon - Hh, set = noon + Hh, h = now.getHours() + now.getMinutes() / 60;
  let phase = h < rise - .6 || h > set + .6 ? 'night' : h < rise + .6 ? 'dawn' : h > set - .6 ? 'dusk' : 'day';
  if (Hh >= 11.9) phase = 'day'; if (Hh <= .1) phase = 'night';   // полярный день / ночь
  const m = now.getMonth() + 1, d = now.getDate();
  let winter = (m === 11 && d >= 15) || m === 12 || m <= 2 || (m === 3 && d <= 20);
  if (lat < 0) winter = (m === 5 && d >= 15) || (m >= 6 && m <= 8) || (m === 9 && d <= 20);   // южное полушарие
  if (q.get('sky')) phase = q.get('sky');
  if (q.get('season')) winter = q.get('season') === 'winter';
  const sunT = Math.min(1, Math.max(0, (h - rise) / (set - rise)));     // 0 восход … 1 закат
  return { phase, winter, sunT: phase === 'dawn' ? .04 : phase === 'dusk' ? .96 : sunT, rise, set };
}
const ENV = skyEnv();
const SKY = {
  dawn:  { sky: ['#9fb3d1', '#f3c6b3', '#f9dcb8'], far: '#a7aebf', mid: '#8d98a3', tint: ['#ffb38a', .14] },
  day:   { sky: ['#e9e1cf', '#f4ead6', '#efe3c8'], far: '#b9c2c7', mid: '#8fa09c', tint: null },
  dusk:  { sky: ['#5f6f9e', '#e48f7a', '#f6c48e'], far: '#8f8aa6', mid: '#6f7790', tint: ['#ff7a50', .18] },
  night: { sky: ['#0f1730', '#1f2c52', '#33416a'], far: '#3d4766', mid: '#2e3854', tint: ['#0d1430', .45] }
};
function landscape(svg){
  const E = ENV, S = SKY[E.phase] || SKY.day, W = E.winter;
  const g1 = W ? '#e8edf1' : '#6f8a63', g2 = W ? '#dbe3ea' : '#5e7853', caps = W ? 1 : .9;
  const sx = 120 + E.sunT * 1160, sy = 360 - Math.sin(Math.PI * E.sunT) * 250;
  let celestial = '';
  if (E.phase === 'night'){
    let st = ''; for (let i = 0; i < 90; i++){ const x = (i * 157.3) % 1400, y = (i * 61.7) % 380, r = (i % 7 === 0) ? 1.8 : 1; st += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r}" fill="#fff" opacity="${(.4 + (i % 5) * .12).toFixed(2)}"/>`; }
    celestial = st + `<circle cx="1010" cy="140" r="36" fill="#f4f0dc"/><circle cx="1024" cy="130" r="32" fill="${S.sky[0]}"/>`;
  } else if (E.phase === 'day'){
    celestial = `<circle cx="${sx}" cy="${sy}" r="54" fill="#f2d9a3" opacity=".8"/>`;
  } else {
    celestial = `<circle cx="${sx}" cy="${Math.max(sy, 330)}" r="80" fill="#ffd9a0" opacity=".35"/><circle cx="${sx}" cy="${Math.max(sy, 330)}" r="46" fill="#ffc27a" opacity=".95"/>`;
  }
  const farCaps = W ? 'M120 360 L160 397 L135 400 L100 380Z M820 330 L858 365 L835 368 L790 360Z M1300 320 L1335 352 L1310 356 L1270 348Z ' : '';
  svg.innerHTML = `<defs>
    <linearGradient id="h-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.sky[0]}"/><stop offset=".6" stop-color="${S.sky[1]}"/><stop offset="1" stop-color="${S.sky[2]}"/></linearGradient>
    <linearGradient id="h-mist" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${S.sky[2]}" stop-opacity="0"/><stop offset=".5" stop-color="${S.sky[2]}" stop-opacity="${E.phase === 'night' ? .25 : .9}"/><stop offset="1" stop-color="${S.sky[2]}" stop-opacity="0"/></linearGradient></defs>
  <rect width="1400" height="860" fill="url(#h-sky)"/>
  ${celestial}
  <path d="M0 470 L120 360 L210 410 L330 280 L450 390 L560 300 L700 420 L820 330 L960 410 L1080 300 L1200 380 L1300 320 L1400 380 L1400 860 L0 860Z" fill="${S.far}"/>
  <path d="${farCaps}M330 280 L365 312 L345 318 L380 340 L330 330Z M1080 300 L1110 330 L1092 334 L1120 352 L1078 344Z M560 300 L588 326 L570 330 Z" fill="#f4f1ea" opacity="${caps}"/>
  <path d="M0 540 L150 440 L300 500 L430 430 L600 520 L760 450 L900 510 L1050 440 L1220 520 L1400 460 L1400 860 L0 860Z" fill="${S.mid}"/>
  ${W ? '<path d="M150 440 L185 463 L120 460Z M430 430 L470 456 L395 452Z M760 450 L800 470 L725 468Z M1050 440 L1090 462 L1012 460Z M1400 460 L1360 474 L1400 480Z" fill="#eef1f4" opacity=".85"/>' : ''}
  <rect class="mist" x="-100" y="430" width="1700" height="120" fill="url(#h-mist)"/>
  <path d="M0 860 L0 700 C 260 680, 520 640, 760 580 C 900 545, 1000 520, 1080 520 C 1200 520, 1320 545, 1400 560 L1400 860Z" fill="${g1}"/>
  <path d="M0 860 L0 770 C 300 735, 600 715, 900 690 C 1100 670, 1300 662, 1400 668 L1400 860Z" fill="${g2}"/>
  ${S.tint ? `<rect width="1400" height="860" fill="${S.tint[0]}" opacity="${S.tint[1]}" style="mix-blend-mode:multiply" pointer-events="none"/>` : ''}`;
}
// снегопад — поверх всего, рисуется в конце
function snowfall(svg){
  if (!ENV.winter) return;
  const g = el('g', { 'pointer-events': 'none', opacity: ENV.phase === 'night' ? .7 : .9 }, svg);
  for (let i = 0; i < 70; i++){
    const x = (i * 193.7) % 1400, r = 1.4 + (i % 4) * .7, dur = 7 + (i % 6) * 1.6, beg = -((i * 1.37) % dur);
    const c = el('circle', { cx: x, cy: -10, r, fill: '#fff' }, g);
    el('animate', { attributeName: 'cy', from: -10, to: 870, dur: dur + 's', begin: beg + 's', repeatCount: 'indefinite' }, c);
    el('animate', { attributeName: 'cx', values: `${x};${x + 18};${x - 6};${x}`, dur: (dur * .7).toFixed(1) + 's', begin: beg + 's', repeatCount: 'indefinite' }, c);
  }
}

/* ---------- home page ---------- */
window.KedrHome = function(ctx){
  const { K, order, seenMap, solvedMap, P, T, lbl, UNITS, unitOfId, setUnit, route = {} } = ctx;
  const root = document.getElementById('home'); let drawnPhone = null;
  const probs = K.problems.map(p => p.id), total = probs.length;
  const solvedCount = () => probs.filter(id => solvedMap()[id]).length;
  /* Доля роста. Раздел с маршрутом пройден, когда решён маршрут; раздел без маршрута — все его задачи. Разделы равны, B.4 для SL не считается.
     Берём большее из старого счёта и нового, чтобы ни у кого кедр не уменьшился. */
  const w1 = id => solvedMap()[id] ? (window.KedrLearn ? KedrLearn.weight(id, solvedMap()) : 1) : 0;
  function grown(n){
    if (document.documentElement.classList.contains('ege')) return n / total;
    const sl = store.get('kedr-level', '') === 'SL', parts = UNITS.map(u => { const ids = route[u] ? route[u].map(g => g.main).filter(id => P[id]) : probs.filter(id => unitOfId(id) === u && !(sl && P[id].level === 'HL')); return ids.length ? ids.reduce((s, id) => s + w1(id), 0) / ids.length : null; }).filter(x => x != null);
    return Math.max(n / total, parts.reduce((s, x) => s + x, 0) / Math.max(1, parts.length));
  }
  const stageOf = n => { const g = grown(n) + 1e-9; return STAGES.reduce((s, st, i) => (st.share === 'first' ? n > 0 : g >= st.share) ? i : s, 0); };
  // 22.12.2026, этап 4: задача, решённая с подсказкой, даёт кедру половину (learn.js); остальное решённое — как раньше, 1
  const LEARN = window.KedrLearn, growth = () => probs.reduce((s, id) => s + (solvedMap()[id] ? (LEARN ? LEARN.weight(id, solvedMap()) : 1) : 0), 0);
  // ближайшая цель вместо «n of 416»: тема, в которой ученик сейчас, и сколько в ней осталось
  const topic = p => p.linkLevel === 'card' ? p.anchors[0].split('#')[0] + '#__syn' : p.anchors[0];
  function nearGoal(id){
    if (!id) return null;
    const U = unitOfId(id), R = route[U];
    if (R) { const ids = R.map(g => g.main).filter(x => P[x]), k = ids.filter(x => solvedMap()[x]).length; if (k < ids.length) return { title: U + ' route', k, n: ids.length }; }
    const left = K.problems.filter(p => !solvedMap()[p.id]);
    const key = P[id] ? topic(P[id]) : T[id] ? ((T[id].anchors || []).map(a => id + '#' + a.id).find(k => left.some(p => topic(p) === k)) || (left.some(p => topic(p) === id + '#__syn') ? id + '#__syn' : null)) : null;
    if (!key) return null;
    const [c, a] = key.split('#'), ps = K.problems.filter(p => topic(p) === key), k = ps.filter(p => solvedMap()[p.id]).length;
    const x = T[c] && (T[c].anchors || []).find(q => q.id === a);
    return { title: a === '__syn' ? 'Whole-card challenges' : x ? x.title : T[c] ? T[c].title : '', k, n: ps.length };
  }
  // Логика кнопок — КНОПКИ.md
  const done = id => P[id] ? !!solvedMap()[id] || !!(LEARN && LEARN.waiting(id, solvedMap())) : !!seenMap()[id];
  const inOrder = order.filter(id => P[id] || T[id]);
  const unitIdx = id => Math.max(0, UNITS.indexOf(unitOfId(id)));
  function nextStep(){
    if (document.documentElement.classList.contains('ege')) return { id: 'T04', label: 'Открыть: Баллистика' };   // 24.11: в ЕГЭ пока только T04
    const back = LEARN && LEARN.due(solvedMap());
    if (back && P[back.id]) return { id: back.id, label: 'Time to come back → ' + nm(back.id), note: back.id === back.from ? 'you used some help last time; now try it on your own' : 'like ' + nm(back.from) + ', where you used some help' };
    const last = store.get('kedr-last', null), anySeen = Object.keys(seenMap()).length;
    const first = UNITS.map(u => inOrder.find(id => unitOfId(id) === u)).find(Boolean);
    if (!anySeen && !last) return { id: first, label: 'Start → ' + unitOfId(first) };
    const onRoute = u => { const r = (route[u] || []).map(g => g.main).filter(id => P[id]), id = r.find(x => !done(x)); if (!id) return null;
      const c = P[id].anchors[0].split('#')[0]; return T[c] && !T[c].stub && !seenMap()[c] ? c : id; };
    if (last && P[last] && !solvedMap()[last]) {   // не получилась — другая задача на тот же навык
      const g = (route[unitOfId(last)] || []).find(x => x.main === last || x.more.includes(last)), r = store.get('kedr-rating', {})[last];
      const q = g && r != null && r < 3 && [g.main, ...g.more].find(x => x !== last && P[x] && !done(x));
      if (q) return { id: q, label: 'Try a similar one → ' + nm(q), note: 'the same skill as ' + nm(last) };
    }
    if (last && P[last] && !solvedMap()[last]) return { id: last, label: 'Back to ' + nm(last) };
    if (last && (P[last] || T[last])){
      const u = unitOfId(last), i = inOrder.indexOf(last);
      const rt = onRoute(u); if (rt) return { id: rt, label: 'Next → ' + nm(rt) };
      const same = !route[u] && inOrder.slice(i + 1).concat(inOrder.slice(0, i)).find(id => unitOfId(id) === u && !done(id));
      if (same) return { id: same, label: 'Next → ' + nm(same) };
      for (let k = 1; k <= UNITS.length; k++){
        const U = UNITS[(unitIdx(last) + k) % UNITS.length], id = route[U] ? onRoute(U) : inOrder.find(x => unitOfId(x) === U && !done(x));
        if (id) return { id, label: 'Next unit → ' + U };
      }
      return null;
    }
    const id = inOrder.find(x => !done(x));
    return id ? { id, label: 'Next → ' + nm(id) } : null;
  }
  const nm = id => T[id] ? 'theory ' + (/^T\d+$/.test(id) ? parseInt(id.slice(1), 10) : id) : lbl(id);
  const goalText = id => P[id] ? (P[id].concept || '') : T[id] ? (T[id].title || '') : '';

  function render(animatePlant){
    const planted = store.get('kedr-planted', false);
    const n = solvedCount(), st = stageOf(growth()), S = STAGES[st];
    const last = store.get('kedr-last-stage', st);
    const heard = store.get('kedr-heard', {});
    const step = nextStep(), mapUnit = (step && unitOfId(step.id)) || unitOfId(store.get('kedr-last', null)) || UNITS[0];
    const EGE_HOME = document.documentElement.classList.contains('ege'), goal = EGE_HOME ? null : nearGoal(step && step.id);
    const speech = planted && !animatePlant ? SPEECHES.find(sp => !heard[sp.id] && sp.when(n)) : null;
    root.innerHTML = `
      <svg id="homeSvg" viewBox="0 0 1400 860" preserveAspectRatio="xMidYMid slice"></svg>
      <div class="home-title">
        <div class="kicker">Physics Course</div>
        <h1 class="logo" aria-label="Kedr"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -1680 4512 1770" aria-hidden="true" xmlns:c2pa="http://c2pa.org/manifest"><defs><mask id="kedr-cone" maskUnits="userSpaceOnUse" x="-30" y="-1680" width="4512" height="1770"><path d="M3141.0,-788 C3231.0,-684.876 3321.0,-581.752 3321.0,-493.36 C3321.0,-322.672 3240.0,-280 3141.0,-280 C3042.0,-280 2961.0,-322.672 2961.0,-493.36 C2961.0,-581.752 3051.0,-684.876 3141.0,-788 Z" fill="#fff"/><g fill="none" stroke="#000" stroke-width="28" stroke-linecap="round"><path d="M2889.0,-518.76 Q3105.0,-661.0 3393.0,-823.56"/><path d="M3393.0,-518.76 Q3177.0,-661.0 2889.0,-823.56"/><path d="M2889.0,-381.6 Q3105.0,-523.84 3393.0,-686.4"/><path d="M3393.0,-381.6 Q3177.0,-523.84 2889.0,-686.4"/><path d="M2889.0,-244.43999999999997 Q3105.0,-386.67999999999995 3393.0,-549.24"/><path d="M3393.0,-244.43999999999997 Q3177.0,-386.67999999999995 2889.0,-549.24"/></g></mask></defs><g fill="currentColor"><path d="M111 0H419V-410L616 -639L1037 0H1392L819 -846L1377 -1490H1008L640 -1060C566 -971 492 -883 419 -795V-1490H111Z"/><path d="M1950 24C2206 24 2410 -122 2449 -332H2180C2153 -250 2074 -197 1959 -197C1804 -197 1714 -298 1709 -454H2460V-533C2460 -855 2251 -1080 1940 -1080C1637 -1080 1422 -849 1422 -527C1422 -206 1630 24 1950 24ZM1711 -642C1727 -774 1814 -856 1946 -856C2079 -856 2167 -774 2182 -642Z"/><path d="M3059 22C3198 22 3311 -39 3372 -162H3373V0H3663V-1490H3369V-910H3368C3300 -1024 3194 -1078 3057 -1078C2787 -1078 2602 -853 2602 -529C2602 -198 2783 22 3059 22ZM3135 -218C2992 -218 2899 -331 2899 -529C2899 -727 2992 -840 3135 -840C3284 -840 3383 -717 3383 -529C3383 -340 3284 -218 3135 -218Z"/><path d="M3832 0H4127V-572C4127 -731 4216 -815 4337 -815C4387 -815 4442 -811 4464 -810V-1061C4440 -1062 4411 -1063 4377 -1063C4238 -1063 4158 -1003 4119 -876H4116V-1056H3832Z"/><rect x="-30" y="-1680" width="4512" height="1770" mask="url(#kedr-cone)"/></g><metadata><c2pa:manifest>AAAWgmp1bWIAAAAeanVtZGMycGEAEQAQgAAAqgA4m3EDYzJwYQAAABZcanVtYgAAAEdqdW1kYzJtYQARABCAAACqADibcQN1cm46YzJwYTpkYWVhYjcxMy0zODE2LTRjYjctOWY0OC02YTc4NzlkNTAxMjEAAAADl2p1bWIAAAApanVtZGMyYXMAEQAQgAAAqgA4m3EDYzJwYS5hc3NlcnRpb25zAAAAALxqdW1iAAAARGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaW5ncmVkaWVudC52MwAAAAAYYzJzaFBQLnWeJdCWxUHcBYdu3vAAAABwY2JvcqNpZGM6Zm9ybWF0bWltYWdlL3N2Zyt4bWxqaW5zdGFuY2VJRHgseG1wOmlpZDo5NGNhNGJlOC0zOTE4LTQ0ZDItYTYyMi1lYzgxYjQ2ZjhhMzZscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNozH8qfOGiL0+S+1eMol3+SgAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggFZJDHKZqkPO2vrN7kI2imGhshRE6kG9HltaL4J9heFmkZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaHcmpk5XhJNnvaxar/FBNyIAAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIGtw+VQmZbp0Quj+XoaBmqbO+XJQTo9jrHrNm1XSoUh7ZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GQeVZmxlbmd0aBkeBAAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOmRhZWFiNzEzLTM4MTYtNGNiNy05ZjQ4LTZhNzg3OWQ1MDEyMS9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOjUzNzJhZDhhLTVlZGMtNDVmZC1iNzk1LTg0OGQ1ZjBiNWE2OXJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCAVkkMcpmqQ87a+s3uQjaKYaGyFETqQb0eW1ovgn2F4WaJjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFggMfIVrLcAh940PYDFhebbq8vhW/uz7G+kUeTNotYdFLyiY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFgg9cY2IOG7854gj/OhJC55VIwU/TOIqBrrkkJ/wiUBdu90Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQNJGQQuZQFAAFIdYRzygLCKJqZX2a6A7418DO2Qu+OiwFsAp945jCMWLtes6UnEHj571sA6kEPo4r4DdlTTJ/wk=</c2pa:manifest></metadata></svg></h1>
        <div class="hand">${planted ? 'your cedar grows — have trust' : 'every physicist starts with a seedling'}</div>
      </div>
      ${planted ? `
      <div class="ycard">
        <div class="kicker">Your cedar</div>
        <div class="stage">${S.name}</div>
        <div class="hand" style="font-size:20px;margin:-2px 0 10px">${S.note}</div>
        ${goal ? `<div class="small">Nearest goal: <b>${goal.title}</b></div>
        <div class="bar2" style="margin-top:6px"><i style="width:${Math.round(100*goal.k/goal.n)}%"></i></div>
        <div class="small">${goal.n === goal.k ? 'topic finished' : (goal.n - goal.k) + (goal.n - goal.k === 1 ? ' problem' : ' problems') + ' to go'}${n ? ' · ' + n + ' solved so far' : ''}</div>` : EGE_HOME ? `<div class="bar2"><i style="width:${Math.round(100*n/total)}%"></i></div>
        <div class="small">${n} of ${total} problems solved</div>` : `<div class="small">${n} solved</div>`}
        <svg class="rings" viewBox="-60 -60 120 120" id="ringsSvg"></svg>
        <div class="small" style="text-align:center;margin-top:-4px">each ring — one unit: ${UNITS[0]} inside → ${UNITS[UNITS.length-1]} outside</div>
        ${step ? `<a class="cta" href="#${step.id}">${step.label}</a><div class="goal">${step.note || goalText(step.id)}</div>` : `<a class="cta" href="#map">All solved — open the map</a>`}
        <a class="cta ghost" href="#map" id="unitMapBtn">Map: ${mapUnit}</a>
      </div>` : ''}
      ${speech ? `<div class="say"><div class="hand">${speech.text}</div><button class="next">Got it</button></div>` : ''}
      ${st > last ? `<div class="toast">Your cedar grew! Now: <b>${S.name}</b></div>` : ''}`;
    store.set('kedr-last-stage', st);
    { const mb = root.querySelector('#unitMapBtn'); if (mb) mb.onclick = () => setUnit(mapUnit); }
    const sayBtn = root.querySelector('.say .next'); if (sayBtn) sayBtn.onclick = () => { heard[speech.id] = true; store.set('kedr-heard', heard); root.querySelector('.say').remove(); };
    const svg = document.getElementById('homeSvg'); landscape(svg);
    const PHONE = innerWidth < 760; drawnPhone = PHONE;
    if (PHONE) svg.setAttribute('viewBox', '600 130 560 560'); else svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');   // desktop: never crop the bottom (the trail)   // phone: old diagonal trail for now (serpentine is desktop only)
    { const spots = innerWidth < 760 ? IRBIS_HOME_PHONE : IRBIS_HOME, sp = spots[Math.floor(Math.random() * spots.length)];
      const ig = document.createElementNS(NS, 'g'); svg.insertBefore(ig, svg.querySelector('.mist').nextSibling); irbisWalk(ig, ...sp, 1, 46); }
    // trail with sections
    // serpentine trail (18.11.2026): right → left → right → left, up the hill to the cedar
    const TRAIL = PHONE ? 'M150 840 C 300 820, 360 790, 470 770 S 600 730, 650 700 S 760 630, 800 605 S 830 585, 845 578' : 'M170 842 C 450 838, 750 830, 1000 820 C 1085 816, 1090 762, 1000 760 C 780 756, 560 750, 340 742 C 255 739, 250 692, 340 690 C 560 683, 790 672, 1000 660 C 1080 656, 1085 614, 1000 612 C 880 610, 760 612, 650 614';
    const trail = el('path', { d: TRAIL, fill: 'none', stroke: '#efe3c8', 'stroke-width': 5, 'stroke-dasharray': '2 12', 'stroke-linecap': 'round' }, svg);
    const L = trail.getTotalLength();
    let units = [{ n: 'Kinematics', ready: true, unit: 'Kinematics' }, { n: 'Forces & momentum', ready: true, unit: 'Forces & momentum' }, { n: 'Energy', ready: true, unit: 'Energy' }, { n: 'Thermal energy', ready: true, unit: 'Thermal energy' }, { n: 'Thermodynamics', ready: true, unit: 'Thermodynamics' }, { n: 'Current & circuits', ready: true, unit: 'Current & circuits' }, { n: 'Waves' }, { n: 'Fields' }, { n: 'Quantum & nuclear', ready: true, unit: 'Quantum & nuclear' }];
    let UNIT_AT = PHONE ? [.10, .195, .29, .385, .48, .575, .68, .78, .88] : [.08, .19, .30, .435, .53, .625, .75, .84, .92];   // places along the trail, away from the bends
    const EGE_MAP = document.documentElement.classList.contains('ege');
    if (EGE_MAP) {   // 09.12 (Павел): темы ЕГЭ по структуре КИМ ФИПИ-2026 — механика, молекулярная, электродинамика, квантовая; волн отдельно нет
      units = [{ n: 'Кинематика', ready: true, unit: 'Kinematics' }, { n: 'Динамика' }, { n: 'Статика и гидростатика' }, { n: 'Законы сохранения' },
        { n: 'Колебания' }, { n: 'МКТ и газовые законы' }, { n: 'Термодинамика' },
        { n: 'Электростатика', ready: true, unit: 'Электростатика' }, { n: 'Постоянный ток' }, { n: 'Магнитное поле и индукция' }, { n: 'Оптика' },
        { n: 'Фотоэффект и атом' }, { n: 'Ядро' }];
      UNIT_AT = PHONE ? units.map((u, i) => .12 + i * .76 / 12) : [.080, .131, .170, .235, .360, .427, .482, .536, .617, .753, .900, .949, .987];   // Кинематика там же, где в IB (ученик перед ней); 1-й участок — механика без колебаний, 2-й — колебания, МКТ, термо, электростатика, ток и магнетизм — 3-й (в обход надписи «место для твоего кедра»), оптика и квантовая — 4-й
    }
    units.forEach((u, i) => {
      const p = trail.getPointAtLength(L * UNIT_AT[i]), s = el('g', { transform: `translate(${p.x} ${p.y})`, opacity: u.ready ? 1 : .55, class: u.ready ? 'hot' : '' }, svg);
      el('line', { x1: 0, y1: 0, x2: 0, y2: -34, stroke: '#33291f', 'stroke-width': 2 }, s);
      el('path', { d: 'M0 -34 L22 -28 L0 -22 Z', fill: u.ready ? '#d9a032' : '#cdbf9f' }, s);
      if (u.ready) el('circle', { cx: 0, cy: 0, r: 15, fill: '#f2c94c', opacity: .5, class: 'glow' }, s);
      el('circle', { cx: 0, cy: 0, r: 5, fill: u.ready ? '#33291f' : '#9a8c70' }, s);
      if (u.ready || !PHONE) el('text', { x: 10, y: -40, 'font-family': 'Bricolage Grotesque', 'font-weight': 600, 'font-size': u.ready ? 18 : 14, fill: u.ready ? '#33291f' : '#f4ecdc', stroke: u.ready ? '#f4ecdc' : '#3f5440', 'stroke-width': u.ready ? 4 : 3, 'paint-order': 'stroke' }, s, u.n + (u.ready || EGE_MAP ? '' : ' · soon'));
      if (u.ready) s.addEventListener('click', () => { window._kedrUnit = u.unit; try { localStorage.setItem('kedr-unit', u.unit); } catch(e) {} location.hash = '#map'; });
    });
    // the student's cedar at the end of the trail
    const CX = PHONE ? 880 : 640, CY = PHONE ? 572 : 614;
    if (planted){
      const QS = new URLSearchParams(location.search), stQ = QS.get('stage');
      if (QS.get('stages') === 'all'){   // просмотр всех стадий: index.html?stages=all
        STAGES.forEach((S2, i) => { const x = 140 + i * 230, y = 760; cedar(svg, x, y, i, 40); el('text', { x, y: y + 34, 'text-anchor': 'middle', 'font-family': 'Bricolage Grotesque', 'font-weight': 600, 'font-size': 18, fill: '#f9f4e9', stroke: '#33291f', 'stroke-width': 3, 'paint-order': 'stroke' }, svg, i + ' · ' + S2.name); });
      }
      const stShow = stQ !== null && STAGES[+stQ] ? +stQ : st;   // ?stage=0..5 — показать кедр нужной стадии
      const tree = QS.get('stages') === 'all' ? el('g', {}, svg) : cedar(svg, CX, CY, stShow, stQ !== null ? 40 : n);
      if (QS.get('stages') !== 'all' && (n >= BEAR_FROM || stQ !== null || QS.get('bear') === '1')) bearVisit(svg, CX + 95, CX + (PHONE ? 300 : 420), CY + 8, PHONE ? .8 : .7, BEAR_STAY[stShow]);
      if (animatePlant){ tree.style.transformOrigin = CX + 'px ' + CY + 'px'; tree.style.transform = 'scale(.05)'; requestAnimationFrame(() => requestAnimationFrame(() => { tree.style.transition = 'transform 1.6s cubic-bezier(.2,1.4,.4,1)'; tree.style.transform = 'scale(1)'; })); setTimeout(() => render(false), 1900); }
      el('text', { x: CX, y: CY + 36, 'text-anchor': 'middle', 'font-family': 'Caveat', 'font-size': 24, fill: '#f9f4e9' }, svg, 'your cedar');
    } else {
      el('path', { d: `M${CX-18} ${CY+2} Q${CX} ${CY-8} ${CX+18} ${CY+2}`, stroke: '#6a4c38', 'stroke-width': 4, fill: 'none' }, svg);
      el('text', { x: CX, y: CY + 34, 'text-anchor': 'middle', 'font-family': 'Caveat', 'font-size': 24, fill: '#f9f4e9' }, svg, 'a spot for your cedar');
    }
    // the student with a watering can, in front of Kinematics (desktop serpentine only)
    if (!PHONE){ const ui = Math.max(0, units.findIndex(u => u.unit === mapUnit)), k0 = trail.getPointAtLength(L * UNIT_AT[0]), q = trail.getPointAtLength(L * UNIT_AT[ui]);
      const sx = 312 + (q.x - k0.x), sy = 848 + (q.y - k0.y); student(svg, sx, sy, .56);
      if (false) el('text', { x: sx, y: sy - 100, 'text-anchor': 'middle', 'font-family': 'Caveat', 'font-size': 24, fill: ENV.phase === 'night' ? '#ffb38a' : '#c8553d', stroke: ENV.phase === 'night' ? '#2e3854' : '#fff7ee', 'stroke-width': 4, 'paint-order': 'stroke', 'font-weight': 600 }, svg, 'Виталик'); }   // имя — цветом шапки и шарфа;   // 24.11: подпись ученика на ЕГЭ-сайте   // 24.11: stands at the unit the student is working on now
    // forester at the start of the trail
    const fg = el('g', { class: 'hot' }, svg);
    const F = PHONE ? { x: 722, y: 636, s: .46, dx: 56, dy: 8, ds: .4, tx: 692, ty: 530 } : { x: 90, y: 735, s: .72, dx: 85, dy: 35, ds: .62, tx: 40, ty: 575 };   // 22.12: на телефоне лесник раньше был за краем
    forester(fg, F.x, F.y, planted ? 'wave' : 'offer', F.s); archik(fg, F.x + F.dx, F.y + F.dy, F.ds);
    if (planted){
      const T0 = { x: F.tx, y: F.ty, 'font-family': 'Caveat', 'font-size': PHONE ? 26 : 22, fill: '#f9f4e9' };
      el('text', { ...T0, class: 'f-calm' }, fg, PHONE ? 'ask the forester' : 'need a hint? ask the forester');
      el('text', { ...T0, class: 'f-letter', 'font-weight': 700 }, fg, 'a letter for you!');
      envelope(fg, F.x + 54 * F.s, F.y - 184 * F.s, F.s * 1.1);
    }
    // 22.12 (этап 3): клик по леснику — чат; комикс — кнопкой внутри чата. ЕГЭ — как раньше, комикс
    const talk = () => planted && window.KedrChat ? KedrChat.open() : welcome();
    fg.setAttribute('role', 'button'); fg.setAttribute('tabindex', '0'); fg.setAttribute('aria-label', 'Ask the forester');
    fg.addEventListener('click', talk); fg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); talk(); } });
    if (ENV.winter){   // на снегу светлые надписи и тропа не видны — делаем их тёмными
      trail.setAttribute('stroke', '#8e9bab');
      svg.querySelectorAll('text').forEach(t => { const f = t.getAttribute('fill'); if (f === '#f9f4e9' || f === '#f4ecdc'){ const N = ENV.phase === 'night'; t.setAttribute('fill', N ? '#eef2f5' : '#3d4c5c'); if (t.getAttribute('stroke')) t.setAttribute('stroke', N ? '#2e3854' : '#eef2f5'); } });
    }
    if (ENV.phase === 'night') fg.querySelectorAll('text').forEach(t => t.setAttribute('fill', '#e8edf3'));   // только подпись лесника над горами; флажки не трогаем (24.11)   // подпись над горами ночью — светлая
    snowfall(svg); root.classList.toggle('night', ENV.phase === 'night'); root.classList.toggle('dusk', ENV.phase === 'dusk');
    // rings
    const rs = document.getElementById('ringsSvg');
    if (rs){
      const sol = solvedMap();
      el('circle', { r: 56, fill: '#6a4c38' }, rs); el('circle', { r: 52, fill: '#e8d3ae' }, rs);
      el('circle', { r: 9, fill: '#8a6a4e' }, rs);
      const step = Math.min(10, 40 / Math.max(1, UNITS.length));
      UNITS.forEach((u, i) => {
        const ids = K.problems.map(p => p.id).filter(id => unitOfId(id) === u);
        const f = ids.length ? ids.filter(id => sol[id]).length / ids.length : 0;
        const r = 14 + i * step;
        el('circle', { r, fill: 'none', stroke: '#c9ad82', 'stroke-width': 6 }, rs);
        if (f > 0){ const c = 2 * Math.PI * r; el('circle', { r, fill: 'none', stroke: '#d9a032', 'stroke-width': 6, 'stroke-dasharray': `${c*f} ${c}`, transform: 'rotate(-90)' }, rs); }
        el('title', {}, rs, u + ': ' + ids.filter(id => sol[id]).length + ' / ' + ids.length);
      });
    }
    const EGEW = document.documentElement.classList.contains('ege');   // 24.11: на ЕГЭ-сайте лесник встречает отдельно, даже если в IB уже встречал
    if ((!planted && !store.get('kedr-welcomed', false)) || (EGEW && !store.get('kedr-welcomed-ege', false))) welcome();
  }

  /* ---------- the comic welcome ---------- */
  function welcome(){
    let i = 0;
    const ov = document.createElement('div'); ov.className = 'comic'; document.body.appendChild(ov);
    const draw = () => {
      const w = WELCOME[i], last = i === WELCOME.length - 1;
      ov.innerHTML = `<div class="panel">
        <svg viewBox="0 0 900 460" class="scene"></svg>
        <div class="bubble">${w.text}</div>
        <div class="row">
          <span class="dots">${WELCOME.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span>
          <button class="skip">Skip</button>
          ${i ? '<button class="back">Back</button>' : ''}
          <button class="next">${last ? (store.get('kedr-planted', false) ? 'Back to my cedar' : 'Plant it') : 'Next'}</button>
        </div></div>`;
      const sc = ov.querySelector('.scene');
      sc.innerHTML = `<rect width="900" height="460" fill="#efe3c8"/>
        <path d="M0 300 L120 230 L230 270 L360 190 L480 260 L620 200 L760 270 L900 220 L900 460 L0 460Z" fill="#b9c2c7"/>
        <path d="M0 460 L0 380 C 250 350, 600 340, 900 360 L900 460Z" fill="#6f8a63"/>`;
      // the snow leopard wanders far behind, in a different spot on each panel
      const IR = [[760, 860], null, [640, 720], [820, 880], null, [700, 800], null, [840, 880], [640, 700]][i];
      if (IR) irbisWalk(sc, IR[0], 352, IR[1], 352, .55, 22);
      // the forester's own grown cedar behind him (left, clear of the speech bubble)
      const bg = el('g', { opacity: .9 }, sc); cedar(bg, 120, 372, 3, 0);
      forester(sc, 300, 410, w.pose, 1.15);
      archik(sc, w.dog === 'lie' ? 470 : w.dog === 'beg' ? 420 : 460, 412, 1.05, w.dog, w.dogFlip);
      if (w.rabbits){ rabbit(sc, 620, 420, 1.1, false); rabbit(sc, 860, 404, .9, true); }
      if (w.shovel){ // shovel stuck in the ground
        el('line', { x1: 560, y1: 412, x2: 590, y2: 300, stroke: '#6a4c38', 'stroke-width': 5, 'stroke-linecap': 'round' }, sc);
        el('path', { d: 'M548 410 L575 418 L580 444 L556 452 Z', fill: '#8a8f94', transform: 'rotate(-12 565 430)' }, sc);
      }
      ov.querySelector('.skip').onclick = () => close(true);
      const b = ov.querySelector('.back'); if (b) b.onclick = () => { i--; draw(); };
      ov.querySelector('.next').onclick = () => { if (last) close(true); else { i++; draw(); } };
    };
    const close = plant => {
      store.set('kedr-welcomed', true); if (document.documentElement.classList.contains('ege')) store.set('kedr-welcomed-ege', true);
      const first = !store.get('kedr-planted', false);
      if (plant) store.set('kedr-planted', true);
      ov.remove(); render(plant && first);
    };
    draw();
  }

  /* 22.12.2026: если страница открылась в фоне или в узком окне, рисунок остаётся «телефонным» и на компьютере выглядит сильно приближенным.
     Как только настоящая ширина известна — перерисовать под неё. */
  const refit = () => { if (drawnPhone === null || !innerWidth || drawnPhone === (innerWidth < 760) || root.style.display === 'none' || document.querySelector('.comic')) return; render(); };
  let refitT = 0; const refitSoon = () => { clearTimeout(refitT); refitT = setTimeout(refit, 120); };
  addEventListener('resize', refitSoon); addEventListener('pageshow', refitSoon); document.addEventListener('visibilitychange', refitSoon);
  // Safari может подготовить страницу заранее и не прислать resize — поэтому ещё следим за самим блоком и перепроверяем после загрузки
  if (window.ResizeObserver) new ResizeObserver(refitSoon).observe(root);
  addEventListener('focus', refitSoon); addEventListener('load', refitSoon); [400, 1200, 3000].forEach(t => setTimeout(refit, t));

  return { render, welcome };
};
})();
