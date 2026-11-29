/* Scripted playtest of the Ford Drill (the coached first battle), entered the way a new player meets it:
   title → New march → Field Manual (skipped to the end) → drill briefing → the coach's steps, doing what
   each one asks with real drags → end screen → Continue → the muster. Screenshots go to <outdir>.
   Usage: node tests/e2e/drill.cjs <url> <outdir> [width height]
   In the cloud sandbox: PW=/opt/npm-tools/node_modules/playwright CHROME=/usr/bin/google-chrome */
const { chromium } = require(process.env.PW || 'playwright');
const [url = 'http://localhost:4173/', out = '.', W = '1280', H = '720'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: +W, height: +H } });
  await p.addInitScript(() => { window.__yuddhLongPressMs = 4000; try { localStorage.setItem('bm.notice.v1', '1'); localStorage.setItem('yuddh.knowcard.v1', '1'); } catch (e) { /* private */ } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const shot = n => p.screenshot({ path: `${out}/${n}.png` });
  const press = async (label) => {
    let bs = [];
    for (let i = 0; i < 80; i++) { bs = (await p.evaluate(() => window.__yuddhButtons ? window.__yuddhButtons() : [])).filter(x => x.label === label); if (bs[0]) break; await p.waitForTimeout(250); }
    if (!bs[0]) throw new Error(`no button "${label}"`);
    await p.mouse.click(bs[0].x, bs[0].y);
  };
  const dom = async (text) => { const l = p.locator('#bm-ui button', { hasText: text }).first(); await l.waitFor({ timeout: 20000 }); await l.click(); await p.waitForTimeout(400); };
  const info = () => p.evaluate(() => { const y = window.__yuddh; const st = y.state(); return { active: st.active, over: st.over, winner: st.winner, turn: st.turn, busy: y.busy(), hq: st.players.map(q => q.hq.hp), kosha: st.players[0].kosha, units: st.players[0].support.length + st.front.units.length, hand: st.players[0].hand.length, coach: y.coach() }; });
  const idle = async () => { for (let i = 0; i < 240; i++) { const y = await info(); if (!y.busy && (y.active === 0 || y.over)) return y; await p.waitForTimeout(250); } return info(); };
  const drag = async (f, t) => {
    if (f.y > +H * 0.7) { await p.mouse.move(f.x, +H * 0.45); await p.waitForTimeout(400); }
    await p.mouse.move(f.x, f.y); await p.waitForTimeout(300); await p.mouse.down();
    for (let i = 1; i <= 10; i++) await p.mouse.move(f.x + (t.x - f.x) * i / 10, f.y + (t.y - f.y) * i / 10);
    await p.waitForTimeout(80); await p.mouse.up();
  };

  await p.goto(url); await p.waitForTimeout(3000);
  await press('New march'); await p.waitForTimeout(2000);
  // the Field Manual: step to its last lesson
  for (let i = 0; i < 20; i++) { const n = p.locator('#bm-ui button', { hasText: 'Next lesson' }); if (!(await n.count())) break; await n.first().click(); await p.waitForTimeout(250); }
  await shot('00-manual-end');
  await dom('To the Ford Drill');
  await p.waitForFunction(() => !!window.__yuddh && window.__yuddhButtons().some(b => b.label === 'Begin the drill'), null, { timeout: 90000 });
  await p.waitForTimeout(1500); await shot('01-briefing');
  await press('Begin the drill'); await p.waitForTimeout(4000);
  const seen = []; let shots = 0, failed = 0;
  for (let round = 0; round < 30; round++) {
    let y = await idle(); if (y.over) break;
    // read and tap through any tap steps
    for (let k = 0; k < 12; k++) {
      await p.waitForTimeout(500); y = await info();
      if (y.coach.shown && !seen.includes(y.coach.step)) { seen.push(y.coach.step); await shot(`02-coach-${String(y.coach.step).padStart(2, '0')}`); shots++; }
      if (!(y.coach.shown && y.coach.tap)) break;
      await p.mouse.click(+W / 2, +H / 2); await p.waitForTimeout(400);
    }
    // the inspect step: tap a card in hand twice
    if (y.coach.step === 3) { const h = await p.evaluate(() => window.__yuddh.hand()); if (h[0]) { await p.mouse.click(h[0].x, h[0].y); await p.waitForTimeout(600); await p.mouse.click(h[0].x, h[0].y); await p.waitForTimeout(600); } }
    for (let k = 0; k < 10; k++) {
      const moves = await p.evaluate(() => window.__yuddh.moves());
      if (!moves.length) break;
      const rank = m => /Fort/.test(m.what) ? 0 : /attacks/.test(m.what) ? 1 : /advances/.test(m.what) ? 2 : /deploy/.test(m.what) ? 3 : 4;
      moves.sort((a, c) => rank(a) - rank(c));
      const m = moves[0], before = JSON.stringify(await info());
      await drag(m.from, m.to);
      y = await idle();
      if (JSON.stringify(y) === before) { failed++; break; }
      if (y.coach.shown && !seen.includes(y.coach.step)) { seen.push(y.coach.step); await shot(`02-coach-${String(y.coach.step).padStart(2, '0')}`); shots++; }
      if (y.over || (y.coach.shown && y.coach.tap)) break;
    }
    y = await info(); if (y.over) break;
    if (y.coach.shown && y.coach.tap) continue;
    const end = await p.evaluate(() => window.__yuddh.endTurn());
    await p.mouse.click(end.x, end.y); await p.waitForTimeout(1200);
  }
  const fin = await idle();
  await p.waitForTimeout(2500); await shot('03-end');
  await press('Continue'); await p.waitForTimeout(2500); await shot('04-after');
  const muster = await p.locator('#bm-ui button', { hasText: 'Choose' }).count();
  console.log(JSON.stringify({ fin, coachStepsSeen: seen, failed, musterShown: muster > 0, errors: errs }, null, 1));
  await b.close();
})().catch(e => { console.error('PLAYTEST FAILED', e); process.exit(1); });
