// The test: checks the lessons, clicks through all of them, and saves pictures to tools/out/.
//
//   npm run check                           everything, at computer size
//   npm run check -- --size=390x844         at phone size
//   npm run check -- --dark                 in dark mode
//   npm run check -- --clicks               only the click-through (can run beside the next one)
//   npm run check -- --pictures             only the pictures
//   npm run check -- --shots=home,tree/5    only these pictures: home, <pose>/<step>, <pose>/easier, <pose>/done
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { POSES, STAGES } from '../js/data/poses.js';
import { between, joints, LIMBS } from '../js/figure.js';
import { stepsOf } from '../js/scene.js';
import { ROOT, serve } from './static.mjs';

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const dark = process.argv.includes('--dark'), [W, H] = arg('size', '1400x860').split('x').map(Number), errors = [];

// ---------- the lessons themselves ----------

const PARTS = ['back', 'head'], POINTS = ['crown', 'hip', 'shoulder', 'chest', 'waist'];
/** Limbs must reach their target, and nothing may go through the floor. */
function checkBody(pose, name, view) {
  const J = joints(pose);
  for (const id of LIMBS[pose.kind]) {
    const L = J.limbs[id];
    if (L.miss > 1.5) errors.push(`${name}: ${id} cannot reach its place, ${L.miss.toFixed(1)} cm short`);
    if (Object.values(L).flat().some((v) => typeof v === 'number' && !Number.isFinite(v))) errors.push(`${name}: ${id} has a bad number`);
    if (view !== 'above') for (const k of ['mid', 'end']) if (L[k][1] < 2.4) errors.push(`${name}: ${id} ${k} is in the floor (${L[k][1].toFixed(1)} cm)`);
  }
  if (view !== 'above' && Math.min(J.hip[1], J.shoulder[1], J.crown[1]) < 4) errors.push(`${name}: the body is in the floor`);
}
for (const p of POSES) {
  for (const k of ['id', 'name', 'sanskrit', 'why', 'care', 'easier', 'box']) if (!p[k]) errors.push(`${p.id}: ${k} is missing`);
  if (!STAGES.includes(p.stage)) errors.push(`${p.id}: unknown stage`);
  [...stepsOf(p), { ...p.easier, easier: true }].forEach((s, i) => {
    const name = s.easier ? `${p.id} easier` : `${p.id} step ${i + 1}`, ids = LIMBS[s.pose.kind];
    if (!s.say || !s.tip) errors.push(`${name}: words are missing`);
    if (s.say.split(' ').length > 15) errors.push(`${name}: the instruction is too long (${s.say.split(' ').length} words)`);
    (s.move || []).forEach((m) => { if (![...ids, ...PARTS].includes(m)) errors.push(`${name}: unknown part ${m}`); });
    (s.trace || []).forEach((m) => { if (![...ids, ...POINTS].includes(m.replace('.mid', ''))) errors.push(`${name}: unknown point ${m}`); });
    if (s.from && s.from.kind === s.pose.kind) for (let t = 0; t <= 1; t += 0.1) checkBody(between(s.from, s.pose, t), `${name} at ${t.toFixed(1)}`, s.view); else checkBody(s.pose, name, s.view);
    if (s.flow) for (let t = 0; t <= 1; t += 0.1) checkBody(between(...s.flow, t), `${name} flow`, s.view);
  });
}
console.log(`${POSES.length} poses, ${POSES.reduce((n, p) => n + p.steps.length, 0)} steps checked`);

// ---------- the page ----------

const { url, close } = await serve(0), browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, colorScheme: dark ? 'dark' : 'light' });
page.on('pageerror', (e) => errors.push(`page error: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error' && !/ERR_|fonts\.g/.test(m.text())) errors.push(`console: ${m.text()}`); });
await page.goto(url); await page.waitForFunction(() => window.app, null, { timeout: 15000 });
const text = (s) => page.textContent(s), wide = async (name) => { const n = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (n > 0) errors.push(`${name}: the page is ${n}px too wide`); };
/** The words and the buttons must be inside the screen without scrolling. */
const fits = async (name) => { for (const id of ['say', 'tip', 'next']) { const b = await page.locator(`#${id}`).boundingBox(); if (!b || b.y < 0 || b.y + b.height > H + 1 || b.x < 0 || b.x + b.width > W + 1) errors.push(`${name}: #${id} is off the screen`); } const s = await page.locator('#picture').boundingBox(); if (s.height < H * 0.3) errors.push(`${name}: the picture is only ${Math.round(s.height)}px high`); };

if (!arg('shots') && !process.argv.includes('--pictures')) {
  await wide('home');
  if (await page.locator('#chart li').count() !== POSES.length) errors.push('home: not every pose is on the chart');
  await page.click('#start');
  for (const [k, p] of POSES.entries()) {
    if (await text('#name') !== p.name) errors.push(`${p.id}: did not open`);
    if (!await page.evaluate(() => document.getElementById('care').open)) errors.push(`${p.id}: the safety note is not open on step 1`);
    for (const [i, s] of p.steps.entries()) {
      if (await text('#say') !== s.say) errors.push(`${p.id} step ${i + 1}: wrong words`);
      await fits(`${p.id} step ${i + 1}`);
      if (await page.isVisible('#breath') !== !!(s.breath || s.hold || s.flow)) errors.push(`${p.id} step ${i + 1}: breathing circle is wrong`);
      if (i === 1) {
        await page.click('#easier'); if (await text('#say') !== p.easier.say) errors.push(`${p.id}: the easier way did not open`);
        if (await page.isVisible('#prev') || await page.isVisible('#easier')) errors.push(`${p.id}: too many buttons on the easier way`);
        await page.click('#next'); if (await text('#say') !== s.say) errors.push(`${p.id}: did not come back from the easier way`);
        await page.click('#prev'); await page.click('#next');
      }
      await page.click('#next');
    }
    if (!(await text('#say')).startsWith('You finished')) errors.push(`${p.id}: no finish screen`);
    await fits(`${p.id} finished`); await wide(p.id);
    if (k < POSES.length - 1) await page.click('#next');
  }
  await page.click('#next'); if (!await page.isVisible('#home')) errors.push('the last pose did not lead back home');
  if (await page.locator('.tick').count() !== POSES.length) errors.push('home: finished poses are not marked');
  await page.reload(); if (await page.locator('.tick').count() !== POSES.length) errors.push('progress was lost after a reload');
  // the figure really moves, then stops where it should; the breath counter counts; the browser's Back button works
  await page.goto(`${url}#/fold/3`); await page.waitForTimeout(100);
  const head = () => page.evaluate(() => document.querySelector('#picture .hair').getAttribute('d')), a = await head(); await page.waitForTimeout(2600); if (a === await head()) errors.push('the figure does not move');
  await page.goto(`${url}#/cobra/4`); await page.waitForTimeout(100); await page.evaluate(() => { window.app.stage.start -= 9; }); await page.waitForTimeout(150); if (!/Breath 2 of 3/.test(await text('#count'))) errors.push(`the breath counter shows "${await text('#count')}"`);
  await page.evaluate(() => { window.app.stage.start -= 60; }); await page.waitForTimeout(150); if (!/Done/.test(await text('#count'))) errors.push('the breath counter does not finish');
  await page.click('#home-btn'); await page.click('[data-pose="tree"]'); await page.goBack(); if (!await page.isVisible('#home')) errors.push('the Back button of the browser does not go home');
  console.log('clicked through every lesson');
  await page.evaluate(() => { localStorage.clear(); });
}

// ---------- pictures ----------

const OUT = path.join(ROOT, 'tools', 'out'), tag = `${dark ? '_dark' : ''}${W !== 1400 ? `_${W}` : ''}`; fs.mkdirSync(OUT, { recursive: true });
for (const name of process.argv.includes('--clicks') ? [] : arg('shots', 'home,easy/2,mountain/3,fold/3,catcow/4,child/3,cobra/3,tree/1,tree/5,tree/easier,corpse/5,corpse/done').split(',')) {
  const [id, n] = name.split('/');
  await page.goto('about:blank'); await page.goto(id === 'home' ? url : `${url}#/${id}/${Number(n) || 1}`); await page.waitForFunction(() => window.app); await page.evaluate(() => document.fonts.ready);
  if (n === 'easier') await page.click('#easier');
  if (n === 'done') { await page.evaluate((k) => { location.hash = `#/${window.app.S.lesson.id}/${k}`; }, 99); await page.waitForTimeout(50); await page.click('#next'); }
  if (id !== 'home') await page.evaluate(() => { window.app.stage.settle(); });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(OUT, `${name.replace('/', '_')}${tag}.png`), fullPage: id === 'home' });
}
await browser.close(); close();
if (errors.length) { console.log(`\n${errors.length} problems:\n  ${[...new Set(errors)].join('\n  ')}`); process.exit(1); }
console.log('No problems.');
