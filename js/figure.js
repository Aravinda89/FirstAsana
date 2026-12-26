// The person. A pose is a small set of numbers; this file turns it into joints, and joints into drawn shapes.
//
// Units are centimetres. x goes right, y goes up, the top of the mat is y = 0. Angles are degrees, 0 = right, 90 = up.
//
// A pose:
//   kind   'side' (faces right) or 'front' (faces you)
//   hip    [x, y]        middle of the hips
//   spine  [a, b, c]     direction of the lower, middle and upper back
//   neck, head           direction of the neck, and of the top of the head
//   limbs                side: aN lN (near arm, leg) aF lF (far)     front: aL lL aR lR (left and right of the screen)
// A limb: { to: [x, y] wrist or ankle, bend: 1 or -1 which way the elbow or knee goes }, plus optional
//   mid    [x, y]        place the elbow or knee by hand, for a limb that points at you and so looks shorter
//   dir                  direction of the hand or toes
//   thumb  -1..1, wide 0..1, flat 0..1   how the hand is turned
//   shape  'side' or 'front'             how the foot is seen
//   kneel  true          the knee is on the floor

const RAD = Math.PI / 180;
export const LEN = { a: [28, 25], l: [42, 40] };
const SHOULDER = 43, NECK = 50;            // distance along the spine from the hips
const FAR = [1.5, 2];                      // far limbs sit a little up the picture, which gives depth
export const LIMBS = { side: ['aF', 'lF', 'lN', 'aN'], front: ['lL', 'lR', 'aL', 'aR'] };

const mix = (a, b, t) => a + (b - a) * t;
const mix2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const turn = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t;
const add = (p, ang, r) => [p[0] + Math.cos(ang * RAD) * r, p[1] + Math.sin(ang * RAD) * r];
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD;

/** Points along the back, one per centimetre, from s = -11 (below the hips) to s = 56 (into the neck). */
function backbone(pose) {
  const [a, b, c] = pose.spine, at = (s) => (s < 8 ? a : s < 24 ? mix(a, b, (s - 8) / 16) : s < 41 ? mix(b, c, (s - 24) / 17) : c);
  const pts = new Map([[0, pose.hip]]);
  for (let s = 1, p = pose.hip; s <= 56; s++) { p = add(p, at(s - 0.5), 1); pts.set(s, p); }
  for (let s = -1; s >= -11; s--) pts.set(s, add(pose.hip, a, s));
  return { at: (s) => pts.get(Math.round(s)), ang: at };
}

/** Elbow or knee for a limb from root to its target. Returns the end too, because a target can be out of reach. */
function reach(root, to, [u, l], bend) {
  const want = dist(root, to), d = Math.min(Math.max(want, Math.abs(u - l) + 0.5), u + l - 0.05), base = angle(root, to);
  const open = Math.acos(Math.min(1, Math.max(-1, (u * u + d * d - l * l) / (2 * u * d)))) / RAD;
  return { mid: add(root, base + open * bend, u), end: add(root, base, d), miss: want - d };
}

/** Work out where every joint is. */
export function joints(pose) {
  const back = backbone(pose), J = { kind: pose.kind, pose, back, hip: pose.hip, limbs: {} };
  J.shoulder = back.at(SHOULDER); J.neck = back.at(NECK); J.headBase = add(J.neck, pose.neck, 8); J.crown = add(J.headBase, pose.head, 22);
  for (const id of LIMBS[pose.kind]) {
    const spec = pose[id], arm = id[0] === 'a', side = id[1], s = arm ? SHOULDER : 0;
    let root = arm ? J.shoulder : J.hip, off = [0, 0];
    if (side === 'F') off = FAR;
    if (side === 'L' || side === 'R') root = add(root, back.ang(s) + (side === 'L' ? 90 : -90), arm ? 14.5 : 8);
    const move = (p) => [p[0] + off[0], p[1] + off[1]];
    root = move(root);
    const r = spec.mid ? { mid: move(spec.mid), end: move(spec.to), miss: 0 } : reach(root, move(spec.to), LEN[id[0]], spec.bend ?? (arm ? -1 : 1));
    const dir = spec.dir ?? (arm ? angle(r.mid, r.end) : pose.kind === 'side' ? 0 : -90);
    J.limbs[id] = { root, ...r, dir, thumb: spec.thumb ?? 0, wide: spec.wide ?? 0, flat: spec.flat ?? 0, flip: spec.flip ?? 1, shape: spec.shape ?? (pose.kind === 'side' ? 'side' : 'front') };
  }
  return J;
}

/** The pose part of the way from a to b (t from 0 to 1). Planted hands and feet stay where they are. */
export function between(a, b, t) {
  if (t <= 0) return a; if (t >= 1 || a.kind !== b.kind) return b;
  const A = joints(a), B = joints(b);
  const out = { ...b, hip: mix2(a.hip, b.hip, t), spine: a.spine.map((v, i) => turn(v, b.spine[i], t)), neck: turn(a.neck, b.neck, t), head: turn(a.head, b.head, t) };
  if (a.lN?.kneel && b.lN?.kneel) {                                     // kneeling: the hips turn round the knee, which stays down
    const p = A.limbs.lN, q = B.limbs.lN;
    out.hip = add(mix2(p.mid, q.mid, t), turn(angle(p.mid, p.root), angle(q.mid, q.root), t), LEN.l[0]);
  }
  const roots = joints(out).limbs;
  for (const id of LIMBS[a.kind]) {
    const p = A.limbs[id], q = B.limbs[id], sa = a[id], sb = b[id], off = id[1] === 'F' ? FAR : [0, 0];
    let to;
    if (id[0] === 'a' && dist(p.end, q.end) > 1) {                     // arms swing round the shoulder
      const root = roots[id].root, ang = turn(angle(p.root, p.end), angle(q.root, q.end), t);
      to = add(root, ang, mix(dist(p.root, p.end), dist(q.root, q.end), t)); to[1] = Math.max(to[1], Math.min(p.end[1], q.end[1]));
    } else {                                                            // legs go straight there, lifted a little
      to = mix2(p.end, q.end, t); if (id[0] === 'l' && !sa.kneel) to[1] += Math.sin(Math.PI * t) * Math.min(3, dist(p.end, q.end) * 0.15);
    }
    const back = (v) => [v[0] - off[0], v[1] - off[1]], num = (k) => mix(p[k], q[k], t);
    out[id] = { to: back(to), bend: mix(sa.bend ?? (id[0] === 'a' ? -1 : 1), sb.bend ?? (id[0] === 'a' ? -1 : 1), t), dir: turn(p.dir, q.dir, t), thumb: num('thumb'), wide: num('wide'), flat: num('flat'), flip: q.flip, shape: t < 0.5 ? p.shape : q.shape };
    if (sa.mid || sb.mid) out[id].mid = back(mix2(p.mid, q.mid, t));
  }
  return out;
}

// ---------- drawing ----------

const n = (v) => Math.round(v * 10) / 10, P = (p) => `${n(p[0])} ${n(-p[1])}`;
function curve(pts, start = 'M') {
  let d = `${start}${P(pts[0])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
    d += `C${P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${P(c)}`;
  }
  return d;
}
/** A soft tube along some points, with its own width to the left and right of the direction of travel. */
function ribbon(pts, left, right = left, round = true) {
  const L = [], R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = dist(a, b) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    L.push([p[0] + nx * left[i], p[1] + ny * left[i]]); R.unshift([p[0] - nx * right[i], p[1] - ny * right[i]]);
  });
  const cap = (a, b) => (round ? `A${n(dist(a, b) / 2)} ${n(dist(a, b) / 2)} 0 0 1 ${P(b)}` : `L${P(b)}`);
  return `${curve(L)}${cap(L.at(-1), R[0])}${curve(R, 'L')}${cap(R.at(-1), L[0])}Z`;
}
const along = (a, b, k) => Array.from({ length: k }, (_, i) => mix2(a, b, i / (k - 1)));
/** Place a drawing made round (0, 0) at p. dir is where its x axis points; flip turns it over. */
function stamp(cmds, p, dir, flip = 1) {
  const c = Math.cos(dir * RAD), s = Math.sin(dir * RAD);
  return cmds.map(([k, ...v]) => { let o = k; for (let i = 0; i < v.length; i += 2) { const x = v[i], y = v[i + 1] * flip; o += `${i ? ' ' : ''}${P([p[0] + x * c - y * s, p[1] + x * s + y * c])}`; } return o; }).join('') + 'Z';
}
const blob = (x, y, r) => { const k = r * 0.552; return [['M', x + r, y], ['C', x + r, y + k, x + k, y + r, x, y + r], ['C', x - k, y + r, x - r, y + k, x - r, y], ['C', x - r, y - k, x - k, y - r, x, y - r], ['C', x + k, y - r, x + r, y - k, x + r, y]]; };

const FOOT = {
  side: [['M', -3.2, 2], ['C', -4.6, -1, -7.2, -3.6, -6.6, -6.4], ['C', -6.2, -8.2, -3, -7.9, 0, -7.7], ['C', 5, -7.4, 10, -8, 14.5, -8], ['C', 18.6, -8, 18.8, -4.9, 15.4, -4.2], ['C', 10.4, -3.2, 6, -0.8, 3.3, 2.6]],
  front: [['M', -1, -3.4], ['C', 3, -4.2, 6.4, -5.2, 8, -4.6], ['C', 10.4, -3.8, 10.4, 3.8, 8, 4.6], ['C', 6.4, 5.2, 3, 4.2, -1, 3.4]],
};
const HEAD = {
  side: [['M', -4.6, -1], ['C', -9.6, 3.4, -11.6, 9.4, -10.2, 14.6], ['C', -8.4, 21.2, 0.8, 23.8, 5.8, 20.2], ['C', 8.8, 18, 9.5, 15, 9.1, 12.4], ['C', 9.4, 11, 11, 9.3, 11.7, 7.9], ['C', 11.9, 7, 10.4, 6.7, 9.7, 6.4], ['C', 10.4, 5.2, 10.1, 4.4, 9.4, 4], ['C', 9.8, 2, 9, 0.2, 7, -0.4], ['C', 4.4, -1, 2.4, -0.4, 0.8, 0.6], ['C', -1, -1, -3, -1.6, -4.6, -1]],
  front: [['M', 0, -1.6], ['C', -5, -1.6, -8.4, 3.4, -8.6, 10], ['C', -8.8, 17.4, -5.4, 22, 0, 22], ['C', 5.4, 22, 8.8, 17.4, 8.6, 10], ['C', 8.4, 3.4, 5, -1.6, 0, -1.6]],
};
const HAIR = {
  side: [...[['M', 8.7, 17.2], ['C', 6.6, 23.4, -4, 25.4, -9.2, 19.6], ['C', -13, 15, -12.4, 7, -7.6, 1.8], ['C', -6, 1.6, -4.2, 3.6, -3.4, 6.4], ['C', -2.6, 9.4, -0.6, 10.6, 0.8, 12.4], ['C', 3.4, 15.4, 6, 15.8, 8.7, 17.2]], ...blob(-6.8, 24, 5)],
  front: [...[['M', 9.1, 9.6], ['C', 10.4, 18.6, 6.4, 24, 0, 24], ['C', -6.4, 24, -10.4, 18.6, -9.1, 9.6], ['C', -7.6, 13.4, -4.6, 17.2, 0, 17.4], ['C', 4.6, 17.2, 7.6, 13.4, 9.1, 9.6]], ...blob(0, 27, 5.2)],
};
const EYES = {
  side: { open: blob(5.9, 11, 1), shut: [['M', 4, 11.2], ['C', 5, 9.7, 7, 9.7, 8, 11], ['C', 7, 10.4, 5, 10.4, 4, 11.2]] },
  front: {
    open: [...blob(-3.4, 10.6, 1), ...blob(3.4, 10.6, 1)],
    shut: [['M', -5.4, 11], ['C', -4.4, 9.4, -2.4, 9.4, -1.4, 11], ['C', -2.4, 10.2, -4.4, 10.2, -5.4, 11], ['M', 1.4, 11], ['C', 2.4, 9.4, 4.4, 9.4, 5.4, 11], ['C', 4.4, 10.2, 2.4, 10.2, 1.4, 11]],
  },
};
const SMILE = [['M', -2.6, 4.6], ['C', -1.4, 2.9, 1.4, 2.9, 2.6, 4.6], ['C', 1.4, 3.6, -1.4, 3.6, -2.6, 4.6]];

// Widths along the back: [distance from the hips, front, back] for the side, [distance, half width] for the front.
const SIDE = [[-11, 2.6, 3.4], [-9, 5.4, 7], [-5, 8, 10.4], [0, 9.2, 11.6], [7, 9.3, 10.4], [16, 8.8, 7.4], [25, 9.6, 8.2], [34, 11.2, 9.6], [41, 9.4, 9.2], [46, 6.4, 7.2], [51, 4.6, 5.2]];
const FRONT = [[-11, 4], [-9, 9], [-5, 14], [0, 15.8], [7, 15.2], [16, 11.8], [25, 12.4], [34, 14.6], [41, 15.6], [46, 13], [51, 5]];

function torso(J, from, to, breath, grow = 0) {
  const rows = (J.kind === 'side' ? SIDE : FRONT).filter(([s]) => s >= from && s <= to), pts = rows.map(([s]) => J.back.at(s));
  const puff = (s) => breath * Math.max(0, 1 - Math.abs(s - 27) / 18);
  const back = rows.map((r) => (J.kind === 'side' ? r[2] + 0.4 * puff(r[0]) : r[1] + 0.8 * puff(r[0])) + grow), front = rows.map((r) => (J.kind === 'side' ? r[1] + 1.8 * puff(r[0]) : r[1] + 0.8 * puff(r[0])) + grow);
  return ribbon(pts, back, front, false);
}
function limb(J, id) {
  const L = J.limbs[id], arm = id[0] === 'a', side = J.kind === 'side';
  if (arm) {
    const upper = ribbon(along(L.root, L.mid, 5), [5.1, 5, 4.5, 4, 3.7]), lower = ribbon(along(L.mid, L.end, 5), [3.7, 4, 3.6, 2.9, 2.5]);
    const w = (v) => mix(v, v * (side ? 0.62 : 0.66), 1 - L.wide) * mix(1, 0.72, L.flat), hand = ribbon(along(add(L.end, L.dir, -1), add(L.end, L.dir, 14), 5), [2.6, w(4), w(4.4), w(3.8), w(2.2)]);
    const t = L.thumb, root = add(L.end, L.dir, 3), thumb = Math.abs(t) > 0.15 ? ribbon(along(root, add(root, L.dir + 38 * t, 7.5 * Math.abs(t)), 3), [1.9, 1.7, 1.3]) : '';
    return { sleeve: ribbon(along(L.root, mix2(L.root, L.mid, 0.34), 3), [5.6, 5.7, 5.4]), skin: upper + lower + hand + thumb, all: upper + lower + hand + thumb };
  }
  const thigh = side ? ribbon(along(L.root, L.mid, 5), [9.4, 9.2, 8.2, 7, 6], [9.8, 9, 7.6, 6.2, 5.6]) : ribbon(along(L.root, L.mid, 5), [8.6, 8.6, 7.8, 6.6, 5.7]);
  const shin = side ? ribbon(along(L.mid, L.end, 5), [5.9, 5.4, 4.8, 4, 3.5], [5.7, 7, 6.2, 4.4, 3.4]) : ribbon(along(L.mid, L.end, 5), [5.7, 6.2, 5.6, 4.2, 3.5]);
  const foot = stamp(FOOT[L.shape], L.end, L.dir, L.flip);
  return { cloth: thigh + shin, skin: foot, all: thigh + shin + foot };
}

/** Every shape of the figure, back to front: [{ part, cls, d }]. breath 0..1 fills the chest and belly. */
export function shapes(pose, breath = 0) {
  const J = joints(pose), side = J.kind === 'side', out = [], put = (part, cls, d) => out.push({ part, cls, d });
  const drawLimb = (id) => {
    const s = limb(J, id), far = id[1] === 'F' ? ' far' : '', arm = id[0] === 'a';
    put(id, 'halo', s.all);
    put(id, `skin${far}`, s.skin);
    put(id, `${arm ? 'top' : 'legs'}${far}`, arm ? s.sleeve : s.cloth);
  };
  const drawHead = () => {
    const neck = ribbon(along(J.back.at(47), add(J.headBase, J.pose.head, 3), 4), [5.2, 4.7, 4.5, 4.5]), dir = pose.head - 90, k = J.kind;
    put('head', 'halo', neck + stamp(HEAD[k], J.headBase, dir) + stamp(HAIR[k], J.headBase, dir));
    put('head', 'skin', neck);
    put('head', 'skin', stamp(HEAD[k], J.headBase, dir));
    put('head', 'hair', stamp(HAIR[k], J.headBase, dir));
    put('head', 'face', stamp(EYES[k][pose.eyes || 'open'], J.headBase, dir) + (k === 'front' ? stamp(SMILE, J.headBase, dir) : ''));
  };
  const drawBack = () => {
    put('back', 'halo', torso(J, -11, 51, breath));
    put('back', 'skin', torso(J, 34, 51, breath));
    put('back', 'legs', torso(J, -11, 16, breath));
    put('back', 'top', torso(J, 7, 46, breath, 0.3));
  };
  if (side) { drawLimb('aF'); drawLimb('lF'); drawHead(); drawBack(); drawLimb('lN'); drawLimb('aN'); }
  else { drawBack(); drawLimb('lL'); drawLimb('lR'); put('back', 'legs', torso(J, -11, 16, breath, 0.4)); drawHead(); drawLimb('aL'); drawLimb('aR'); }
  return out;
}

/** The whole outline as plain paths, for the faint "where you came from" figure. */
export const outline = (pose) => shapes(pose).filter((s) => !['halo', 'face'].includes(s.cls)).map((s) => `<path d="${s.d}"/>`).join('');

/** A point on the body by name, for arrows and labels: a limb id is its hand or foot. */
export function point(pose, name) {
  const J = joints(pose);
  if (name === 'crown') return J.crown; if (name === 'hip') return J.hip; if (name === 'shoulder') return J.shoulder;
  if (name === 'chest') return J.back.at(34); if (name === 'waist') return J.back.at(18);
  if (name.endsWith('.mid')) return J.limbs[name.slice(0, 2)].mid;
  return J.limbs[name].end;
}

/** A still picture of a pose as SVG text, used for the small pictures. */
export const still = (pose) => shapes(pose).filter((s) => s.cls !== 'halo').map((s) => `<path class="${s.cls}" d="${s.d}"/>`).join('');
