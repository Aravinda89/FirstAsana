// The two screens: the chart of all poses, and a lesson. Addresses are #/tree (a lesson) and #/tree/3 (a step).
import { POSES } from './data/poses.js';
import { Stage, sceneSVG, stepsOf } from './scene.js';

const $ = (id) => document.getElementById(id);
const VIEW = { side: 'Seen from the side', front: 'Seen from the front, like a mirror', above: 'Seen from above' };
const S = { lesson: null, i: 0, mode: 'steps' };          // mode: 'steps', 'easier' or 'finished'

// ---------- progress, kept in this browser only ----------

const done = new Set((() => { try { return JSON.parse(localStorage.getItem('first-asana.done')) || []; } catch { return []; } })());
const markDone = (id) => { done.add(id); try { localStorage.setItem('first-asana.done', JSON.stringify([...done])); } catch { /* private window: progress lasts until it closes */ } };

// ---------- the chart ----------

const CHART = [-100, 104, 184];                            // every figure on the chart is drawn to the same scale
function drawHome() {
  const next = POSES.find((p) => !done.has(p.id));
  $('start').textContent = !next ? 'Practise again' : done.size ? `Next: ${next.name}` : `Start with ${next.name}`;
  $('start').onclick = () => open((next || POSES[0]).id);
  $('chart').innerHTML = POSES.map((p, i) => `<li><button type="button" data-pose="${p.id}"><span class="label"><span class="name">${i + 1}. ${p.name}</span><span class="meta">${p.stage}, ${p.steps.length} steps</span></span>${sceneSVG(p, { ...p.steps[p.cover], props: p.steps[p.cover].props.map((x) => (x.type === 'mat' ? { ...x, x: 2, w: 200 } : x)) }, 400, 390, { bare: true, box: CHART })}${done.has(p.id) ? '<span class="tick">Done</span>' : ''}</button></li>`).join('');
}
$('chart').addEventListener('click', (e) => { const b = e.target.closest('[data-pose]'); if (b) open(b.dataset.pose); });

// ---------- a lesson ----------

let seen = {};
const stage = new Stage($('picture'), (t) => {
  // Only touch the page when something changed.
  const set = (k, v, f) => { if (seen[k] !== v) { seen[k] = v; f(v); } };
  set('breathing', t.breathing, (v) => { $('breath').hidden = !v; });
  if (t.breathing) {
    set('word', t.inhale ? 'Breathe in' : 'Breathe out', (v) => { $('breath').lastElementChild.textContent = v; });
    set('size', (0.62 + 0.38 * t.amount).toFixed(3), (v) => $('breath').style.setProperty('--size', v));
  }
  const s = stage.step;
  if (s.hold) set('count', t.done ? 'done' : t.breaths, () => { $('count').innerHTML = `${'<b class="full"></b>'.repeat(t.breaths)}${'<b></b>'.repeat(s.hold - t.breaths)}<span>${t.done ? 'Done. Go on when you are ready.' : `Breath ${t.breaths + 1} of ${s.hold}`}</span>`; });
  if (s.rest) set('count', t.left, (v) => { $('count').innerHTML = v ? `<span class="time">${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}</span>` : '<span>Done. Come back slowly.</span>'; });
});

function showStep() {
  const { lesson, i, mode } = S, steps = stepsOf(lesson), last = i === steps.length - 1, following = POSES[POSES.indexOf(lesson) + 1];
  const step = mode === 'easier' ? { ...lesson.easier, from: lesson.easier.pose } : steps[i];
  $('name').textContent = lesson.name;
  $('where').textContent = mode === 'easier' ? 'Easier way' : mode === 'finished' ? lesson.sanskrit : `Step ${i + 1} of ${steps.length}`;
  $('say').textContent = mode === 'finished' ? `You finished ${lesson.name}.` : step.say;
  $('tip').textContent = mode === 'finished' ? (following ? `Take a breath or two. Next is ${following.name}: ${following.why}` : 'That was the last pose. You now know a full practice, from sitting to resting.') : step.tip;
  $('viewName').textContent = VIEW[step.view];
  $('again').hidden = mode !== 'steps' || !step.move?.length;
  $('count').hidden = mode !== 'steps' || !(step.hold || step.rest);
  $('easier').hidden = mode !== 'steps';
  $('care').hidden = mode === 'finished'; $('care').lastElementChild.textContent = lesson.care; $('care').open = mode === 'steps' && i === 0;
  $('prev').textContent = mode === 'finished' ? 'Repeat' : 'Back'; $('prev').disabled = mode === 'steps' && i === 0; $('prev').hidden = mode === 'easier';
  $('next').textContent = mode === 'easier' ? 'Back to the steps' : mode === 'finished' ? (following ? `Start ${following.name}` : 'All poses') : last ? 'Finish' : 'Next step';
  document.querySelectorAll('#strip button').forEach((b, k) => { if (mode === 'steps' && k === i) { b.setAttribute('aria-current', 'step'); b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } else b.removeAttribute('aria-current'); });
  $('panel').scrollTop = 0;
  seen = {}; stage.show(lesson, mode === 'finished' ? { ...step, from: step.pose, move: [], trace: [], cues: [], hold: 0, rest: 0, flow: null, breath: null } : step);
}
const go = (i, mode = 'steps') => { S.i = i; S.mode = mode; history.replaceState(null, '', `#/${S.lesson.id}/${i + 1}`); showStep(); };
const open = (id) => { history.pushState(null, '', id ? `#/${id}` : location.pathname + location.search); route(); };

function next() {
  if (S.mode === 'easier') return go(S.i);
  if (S.mode === 'finished') return open(POSES[POSES.indexOf(S.lesson) + 1]?.id);
  if (S.i < S.lesson.steps.length - 1) return go(S.i + 1);
  markDone(S.lesson.id); S.mode = 'finished'; return showStep();
}
function prev() {
  if (S.mode === 'easier') return go(S.i);
  if (S.mode === 'finished') return go(0);
  if (S.i) go(S.i - 1);
}
$('next').onclick = next; $('prev').onclick = prev;
$('again').onclick = () => { seen = {}; stage.replay(); };
$('easier').onclick = () => go(S.i, 'easier');
$('home-btn').onclick = () => open('');
$('strip').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go([...b.parentElement.children].indexOf(b)); });
addEventListener('keydown', (e) => { if (!S.lesson || e.ctrlKey || e.altKey || e.metaKey) return; if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); });

// ---------- keep the screen on during a lesson, where the browser allows it ----------

let lock = null;
async function keepAwake() {
  const want = !!S.lesson && document.visibilityState === 'visible';
  try { if (want && (!lock || lock.released)) lock = await navigator.wakeLock?.request('screen'); else if (!want && lock) { await lock.release(); lock = null; } } catch { /* not allowed: the screen dims as usual */ }
}
document.addEventListener('visibilitychange', keepAwake);

// ---------- which screen ----------

function route() {
  const [, id, n] = location.hash.split('/'), lesson = POSES.find((p) => p.id === id) || null;
  S.lesson = lesson; S.mode = 'steps'; S.i = lesson ? Math.min(lesson.steps.length, Math.max(1, Number.parseInt(n, 10) || 1)) - 1 : 0;
  $('home').hidden = !!lesson; $('lesson').hidden = !lesson; stage.paused = !lesson;
  document.title = lesson ? `${lesson.name}, step by step | First Asana` : 'First Asana: beginner yoga, one step at a time';
  if (lesson) {
    $('strip').innerHTML = lesson.steps.map((s, i) => `<button type="button" aria-label="Step ${i + 1}: ${s.say}"><span>${i + 1}</span>${sceneSVG(lesson, s, 132, 92, { bare: true })}</button>`).join('');
    showStep();
  } else { drawHome(); scrollTo(0, 0); }
  keepAwake();
}
addEventListener('hashchange', route);
route();

window.app = { S, POSES, stage, done };                   // used by tools/check.mjs
