// The picture round the person: floor, mat, props, arrows and labels. Also the moving stage used in a lesson.
import { between, outline, point, shapes, still } from './figure.js';

export const BREATH = 4;                   // seconds for one breath in, and the same for one breath out
const BELOW = 17;                          // cm of floor shown under the mat
const n = (v) => Math.round(v * 10) / 10;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Fit a box [left, right, top] into w by h pixels, keeping foot pixels free at the bottom. u is centimetres per pixel. */
function frame(box, view, w, h, foot = 0) {
  const [l, r, top] = box, below = view === 'above' ? top : BELOW, u = Math.max((r - l) / w, (top + below) / (h - foot)), W = w * u, H = h * u, spare = H - foot * u - top - below;
  return { x: (l + r) / 2 - W / 2, y: -(top + spare * (view === 'above' ? 0.5 : 0.6)), W, H, u };
}

// ---------- floor, mat and props ----------

const rect = (cls, x, y, w, h, r = 0) => `<rect class="${cls}" x="${n(x)}" y="${n(-y - h)}" width="${n(w)}" height="${n(h)}" rx="${r}"/>`;
const PROPS = {
  mat: ({ x, w }) => `<path class="mat" d="M${x - w / 2 + 4} -5.5H${x + w / 2 - 4}L${x + w / 2} 4H${x - w / 2}Z"/><path class="mat-edge" d="M${x - w / 2} 4H${x + w / 2}V6.2H${x - w / 2}Z"/>`,
  cushion: ({ x, w, h }) => rect('prop', x - w / 2, 0, w, h, Math.min(4, h / 2)) + `<path class="prop-line" d="M${x - w / 2 + 3} ${-h / 2}H${x + w / 2 - 3}"/>`,
  roll: ({ x, y, r }) => `<circle class="prop" cx="${x}" cy="${-y}" r="${r}"/><path class="prop-line" d="M${x + r * 0.55} ${-y}a${r * 0.5} ${r * 0.5} 0 1 1 ${-r * 0.5} ${-r * 0.5}"/>`,
  // The back rest is behind the sitter, or on the far side when flipped.
  chair: ({ x, h, flip = 0 }) => { const s = flip ? -1 : 1, L = (dx, w) => (s > 0 ? x + dx : x - dx - w); return rect('prop-dark', L(-20, 4), 0, 4, h) + rect('prop-dark', L(16, 4), 0, 4, h) + rect('prop-dark', L(-20, 4), h, 4, 44, 2) + rect('prop', L(-20, 6), h + 22, 6, 22, 2) + rect('prop', L(-21, 43), h - 4, 43, 5, 2); },
  wall: ({ x }) => rect('wall-solid', x - 400, -4, 400, 424) + `<path class="wall-line" d="M${x} 4V-420"/>`,
  spot: ({ x, y }) => `<circle class="spot-ring" cx="${x}" cy="${-y}" r="5.4"/><circle class="spot" cx="${x}" cy="${-y}" r="2.4"/>`,
};
function backdrop(step, f) {
  if (step.view === 'above') return `<rect class="floor" x="${n(f.x)}" y="${n(f.y)}" width="${n(f.W)}" height="${n(f.H)}"/><rect class="mat" x="-96" y="-34" width="198" height="68" rx="2"/>`;
  return `<rect class="floor" x="${n(f.x)}" y="-9" width="${n(f.W)}" height="${n(f.y + f.H + 9)}"/>${(step.props || []).map((p) => PROPS[p.type](p)).join('')}`;
}

// ---------- arrows and labels ----------

/** The real path a body point takes during the movement, drawn as an arrow. */
function trail(from, to, name, u) {
  const out = name === 'crown' ? 7 : 0, at = (t) => { const p = between(from, to, t), a = point(p, name); return out ? [a[0] + Math.cos(p.head * Math.PI / 180) * out, a[1] + Math.sin(p.head * Math.PI / 180) * out] : a; };
  let pts = Array.from({ length: 25 }, (_, i) => at(i / 24));
  const len = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  if (len < 12) return '';                                           // too short to read as an arrow
  return arrow(pts, len, u);
}
function arrow(pts, len, u) {
  const head = Math.min(13 * u, len * 0.45), end = pts.at(-1);
  pts = pts.filter((p) => Math.hypot(p[0] - end[0], p[1] - end[1]) > head * 0.8);
  if (pts.length < 2) return '';
  const base = pts.at(-1), a = Math.atan2(end[1] - base[1], end[0] - base[0]), wing = (s) => `${n(end[0] - Math.cos(a + s) * head * 1.2)} ${n(-(end[1] - Math.sin(a + s) * head * 1.2))}`;
  const line = `M${pts.map((p) => `${n(p[0])} ${n(-p[1])}`).join('L')}`, tip = `M${n(end[0])} ${n(-end[1])}L${wing(0.48)}L${wing(-0.48)}Z`;
  return `<path class="arrow-case" d="${line}" stroke-width="${n(9 * u)}"/><path class="arrow-case" d="${tip}" stroke-width="${n(5 * u)}"/><path class="arrow" d="${line}" stroke-width="${n(4.5 * u)}"/><path class="arrow-tip" d="${tip}"/>`;
}
function cue(c, pose, f) {
  const u = f.u;
  if (c.line) { const d = `M${c.line.map((p) => `${p[0]} ${-p[1]}`).join('L')}`, dash = `stroke-dasharray="${n(5 * u)} ${n(10 * u)}"`; return `<path class="guide-case" d="${d}" stroke-width="${n(5 * u)}" ${dash}/><path class="guide" d="${d}" stroke-width="${n(2.6 * u)}" ${dash}/>`; }
  if (c.arrow) { const [a, b] = c.arrow; return arrow(Array.from({ length: 13 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 12, a[1] + (b[1] - a[1]) * i / 12]), Math.hypot(b[0] - a[0], b[1] - a[1]), u); }
  const on = Array.isArray(c.on) ? c.on : point(pose, c.on), size = 16 * u, w = c.text.length * size * 0.54, right = c.at[0] >= on[0];
  const x = right ? clamp(c.at[0], f.x, f.x + f.W - w - 8 * u) : clamp(c.at[0], f.x + w + 8 * u, f.x + f.W), y = c.at[1], gap = 5 * u;
  const above = Math.abs(on[0] - x) < w * 0.5 && Math.abs(on[1] - y) > size, sx = above ? x + (right ? 1 : -1) * w * 0.2 : x - (right ? gap : -gap), sy = above ? y + (on[1] > y ? size * 0.9 : -size * 0.35) : y + size * 0.3;
  return `<path class="lead" d="M${n(sx)} ${n(-sy)}L${n(on[0])} ${n(-on[1])}" stroke-width="${n(1.8 * u)}"/><circle class="lead-dot" cx="${n(on[0])}" cy="${n(-on[1])}" r="${n(3.6 * u)}"/><text class="note" x="${n(x)}" y="${n(-y)}" font-size="${n(size)}" stroke-width="${n(5 * u)}" text-anchor="${right ? 'start' : 'end'}">${c.text}</text>`;
}
const marks = (step, f) => (step.cues || []).map((c) => cue(c, step.pose, f)).join('') + (step.from ? (step.trace || []).map((t) => trail(step.from, step.pose, t, f.u)).join('') : '');

/** Steps with their starting pose filled in: the pose of the step before, unless the step names its own. */
export const stepsOf = (lesson) => lesson.steps.map((s, i) => ({ ...s, from: s.from || lesson.steps[i - 1]?.pose }));

/** A still picture of one step. bare leaves out arrows and labels. */
export function sceneSVG(lesson, step, w, h, { bare = false, box } = {}) {
  const f = frame(box || step.box || lesson.box, step.view, w, h), i = lesson.steps.indexOf(step), full = i < 0 ? step : stepsOf(lesson)[i];
  return `<svg viewBox="${n(f.x)} ${n(f.y)} ${n(f.W)} ${n(f.H)}" aria-hidden="true">${backdrop(step, f)}<g>${still(step.pose)}</g>${bare ? '' : marks(full, f)}</svg>`;
}

// ---------- the moving stage ----------

/**
 * Draws one step at a time into an <svg> and keeps it moving.
 * onTick({ breathing, amount, inhale, breaths, left, done }) runs every frame, for the breathing circle and the counters.
 */
export class Stage {
  constructor(svg, onTick) {
    this.svg = svg; this.onTick = onTick; this.step = null; this.paused = false;
    svg.innerHTML = '<g class="back"></g><g class="ghost"></g><g class="person"></g><g class="marks"></g>';
    [this.back, this.ghost, this.person, this.marks] = svg.children;
    new ResizeObserver(() => this.layout()).observe(svg);
    const loop = (now) => { if (!this.paused && this.step) this.draw(now / 1000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  show(lesson, step) {
    this.lesson = lesson; this.step = step;
    this.from = step.move?.length && step.from?.kind === step.pose.kind ? step.from : step.pose;
    this.moves = this.from !== step.pose && !reduced();
    this.wait = this.moves ? 0.7 : 0;                                   // time to see the arrow before the movement
    this.length = this.moves ? (step.breath ? BREATH : 1.8) : 0;
    this.layout(); this.replay();
  }
  replay() { this.start = performance.now() / 1000; this.draw(this.start); }
  /** Jump to the end of the movement, for tests and pictures. */
  settle() { this.start = performance.now() / 1000 - this.wait - this.length - 0.01; this.draw(performance.now() / 1000); }

  layout() {
    if (!this.step) return;
    const w = this.svg.clientWidth, h = this.svg.clientHeight; if (!w || !h) return;
    const s = this.step, f = frame(s.box || this.lesson.box, s.view, w, h, 46);       // room for the buttons under the mat
    this.svg.setAttribute('viewBox', `${n(f.x)} ${n(f.y)} ${n(f.W)} ${n(f.H)}`);
    this.back.innerHTML = backdrop(s, f);
    this.marks.innerHTML = marks({ ...s, from: this.from }, f);
    this.ghost.innerHTML = this.from !== s.pose ? outline(this.from) : '';
  }

  draw(now) {
    const s = this.step, t = now - this.start - this.wait, k = this.length ? clamp(t / this.length, 0, 1) : 1, after = Math.max(0, t - this.length);
    // One breath is in for BREATH seconds, then out. A step with its own breath starts there and carries on.
    const clock = s.breath ? Math.max(0, t) + (s.breath === 'out' ? BREATH : 0) : after, phase = (clock % (2 * BREATH)) / BREATH, inhale = phase < 1;
    const amount = (1 - Math.cos(Math.PI * phase)) / 2, breathing = !!(s.breath || s.hold || s.flow);
    const pose = s.flow ? between(s.flow[1], s.flow[0], reduced() ? (inhale ? 1 : 0) : amount) : between(this.from, s.pose, ease(k));
    this.paint(shapes(pose, reduced() ? 0 : amount), new Set(s.flow ? [] : s.move || []));
    const breaths = s.hold ? Math.min(s.hold, Math.floor(after / (2 * BREATH))) : 0, left = s.rest ? Math.max(0, Math.ceil(s.rest - after)) : 0;
    this.onTick?.({ breathing, amount, inhale, breaths, left, moving: k < 1, done: k >= 1 && (!s.hold || breaths >= s.hold) && (!s.rest || !left) });
  }

  paint(list, hot) {
    const key = list.map((s) => s.part + s.cls).join();
    if (key !== this.key) { this.key = key; this.person.innerHTML = list.map(() => '<path/>').join(''); }
    list.forEach((s, i) => {
      const el = this.person.children[i], cls = s.cls === 'halo' ? (hot.has(s.part) ? 'halo on' : 'halo') : s.cls;
      if (el.getAttribute('class') !== cls) el.setAttribute('class', cls);
      if (s.cls !== 'halo' || hot.has(s.part)) el.setAttribute('d', s.d);
    });
  }
}
