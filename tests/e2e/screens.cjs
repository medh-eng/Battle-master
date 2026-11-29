/* Screens around the march: title, Settings & About, the Daily March's camp (rival faces) and a
   camp reveal (train). Screenshots go to <outdir>.
   Usage: node tests/e2e/screens.cjs <url> <outdir> [width height]
   In the cloud sandbox: PW=/opt/npm-tools/node_modules/playwright CHROME=/usr/bin/google-chrome */
const { chromium } = require(process.env.PW || 'playwright');
const [url = 'http://localhost:4173/', out = '.', W = '1280', H = '720'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +W, height: +H } });
  await p.addInitScript(() => { try { localStorage.setItem('bm.notice.v1', '1'); localStorage.setItem('yuddh.knowcard.v1', '1'); if (!localStorage.getItem('bm.meta.v1')) localStorage.setItem('bm.meta.v1', JSON.stringify({ tutorial: true, drill: true })); } catch (e) { /* private */ } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const shot = n => p.screenshot({ path: `${out}/${n}.png` });
  const press = async (label) => {
    let bs = [];
    for (let i = 0; i < 60; i++) { bs = (await p.evaluate(() => window.__yuddhButtons ? window.__yuddhButtons() : [])).filter(x => x.label === label); if (bs[0]) break; await p.waitForTimeout(250); }
    if (!bs[0]) throw new Error(`no button "${label}"`);
    await p.mouse.click(bs[0].x, bs[0].y);
  };
  const dom = async (text) => { const l = p.locator('#bm-ui button', { hasText: text }).first(); await l.waitFor({ timeout: 20000 }); await l.click(); await p.waitForTimeout(500); };
  const back = () => p.evaluate(() => window.__yuddhBack());
  await p.goto(url); await p.waitForTimeout(3000); await shot('01-title');
  await press('Settings'); await p.waitForTimeout(1500); await shot('02-settings');
  await p.locator('#bm-ui').evaluate(e => e.scrollTo(0, 9999)); await p.waitForTimeout(300); await shot('03-settings-credits');
  const r1 = await back(); await p.waitForTimeout(1500);   // phone Back → title
  await press('Daily march'); await p.waitForTimeout(3000); await shot('04-daily-camp');
  // give the march gold to show the reveal
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('bm.run.v1')); s.gold = 20; localStorage.setItem('bm.run.v1', JSON.stringify(s)); });
  await p.reload(); await p.waitForTimeout(2500); await press('Continue march'); await p.waitForTimeout(2500);
  await dom('Train'); await p.waitForTimeout(1800); await shot('05-reveal-train');
  await p.mouse.click(+W / 2, +H / 2); await p.waitForTimeout(400);
  await dom('Evolve'); await p.waitForTimeout(1800); await shot('06-reveal-evolve');
  await p.mouse.click(+W / 2, +H / 2); await p.waitForTimeout(400);
  const r2 = await back(); await p.waitForTimeout(1500); await shot('07-after-back');
  console.log(JSON.stringify({ backFromSettings: r1, backFromCamp: r2, errors: errs }));
  await b.close();
})().catch(e => { console.error('SCREENS FAILED', e); process.exit(1); });
