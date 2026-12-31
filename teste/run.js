'use strict';
/* Runs every file in cazuri/, each in its own page, four at a time. `npm test`, or `npm test -- touch items` for some of them.
   Chrome is looked for in its usual places; set CHROME to use another one. */
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), pup = require('puppeteer-core');
const wait = ms => new Promise(r => setTimeout(r, ms)), env = process.env;
const CHROME = [env.CHROME, env.PROGRAMFILES && env.PROGRAMFILES + '/Google/Chrome/Application/chrome.exe', env['PROGRAMFILES(X86)'] && env['PROGRAMFILES(X86)'] + '/Google/Chrome/Application/chrome.exe', env.LOCALAPPDATA && env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && fs.existsSync(p));
if (!CHROME) { console.error('Chrome was not found. Set CHROME to its full path.'); process.exit(1); }
const GAME = pathToFileURL(path.join(__dirname, '..', 'index.html')).href, DIR = path.join(__dirname, 'cazuri'), only = process.argv.slice(2);
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.js') && (!only.length || only.includes(f.slice(0, -3))));
const ready = g => g.waitForFunction('typeof UI !== "undefined" && (e => e.hidden || e.classList.contains("rdy"))(document.getElementById("load"))', { timeout: 60000 });

async function one(file) {
  const out = [], b = await pup.launch({ executablePath: CHROME, headless: 'new', args: ['--allow-file-access-from-files', '--enable-unsafe-swiftshader', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
  const ok = (name, good, seen) => out.push([!!good, name, seen]);
  try {
    const g = await b.newPage(); g.on('pageerror', e => ok('no script errors', false, e.message));
    await g.setViewport({ width: 400, height: 860, hasTouch: true }); await g.goto(GAME); await ready(g); await g.mouse.click(200, 300);
    const ev = f => g.evaluate(f);
    /** a hero with a weapon and a chest piece, standing in the village */
    const start = async (o = {}) => { await ev(`S = { ...NEW(), lang: 'ro', name: 'Test', cls: '${o.cls || 'voinic'}', stage: '${o.stage || 'hunt'}', lvl: ${o.lvl || 6} }; S.tree = { a: 1, b: 1 }; S.know.wood = 1; S.eq = { arma: mkItem('arma', 1, { b: '${{ arcas: 'arc', solomonar: 'toiag' }[o.cls] || 'buzdugan'}' }) }; S.bag = [mkItem('piept', 1)]; UI.resume()`); await wait(900); if (o.forest) { await ev(`S.maxTier = Math.max(S.maxTier, ${o.forest}); goForest(${o.forest}, 1)`); await wait(1600); } };
    await Promise.race([require(path.join(DIR, file))({ g, ev, wait, ok, start, ready }), wait(120000).then(() => { throw new Error('took more than two minutes'); })]);
  } catch (e) { ok('ran to the end', false, String(e.message).slice(0, 300)); }
  await b.close(); return out;
}
(async () => {
  let bad = 0, n = 0, i = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < files.length) { const f = files[i++], t = Date.now(), r = await one(f); console.log(`\n${f.slice(0, -3)} (${Math.round((Date.now() - t) / 1000)}s)`); for (const [good, name, seen] of r) { n++; if (!good) bad++; console.log(`  ${good ? 'ok  ' : 'FAIL'} ${name}${good || seen === undefined ? '' : ': ' + JSON.stringify(seen)}`); } } }));
  console.log(`\n${n - bad} of ${n} checks passed`); process.exit(bad || !n ? 1 : 0);
})();
