// Draws every step of every lesson on one page: node tools/sheet.mjs [pose id]. Saves tools/out/sheet_<pose>.png
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { ROOT, serve } from './static.mjs';

const { url, close } = await serve(0), browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 960, height: 700 } });
page.on('pageerror', (e) => console.log(`page error: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') console.log(m.text()); });
fs.mkdirSync(path.join(ROOT, 'tools', 'out'), { recursive: true });
const all = ['easy', 'mountain', 'fold', 'catcow', 'child', 'cobra', 'tree', 'corpse'], want = process.argv.slice(2);
for (const id of want.length ? want : all) {
  await page.goto(`${url}tools/sheet.html?pose=${id}`);
  await page.waitForFunction(() => document.body.dataset.ready, null, { timeout: 8000 });
  await page.screenshot({ path: path.join(ROOT, 'tools', 'out', `sheet_${id}.png`), fullPage: true });
}
await browser.close(); close(); console.log('done');
