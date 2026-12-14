// 시제품을 브라우저에서 띄우고 무작위 조작을 돌려 오류와 좌표 이상을 확인한다.
// 사용: node tools/smoke.js [분]   (크롬 경로는 CHROME 환경 변수로 바꿀 수 있다)
const path = require('path');
const { chromium } = require('playwright');
const minutes = +process.argv[2] || 5;
(async () => {
  const opt = { args: ['--no-sandbox'] };
  if (process.env.CHROME) opt.executablePath = process.env.CHROME;
  const browser = await chromium.launch(opt);
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('PAGEERR ' + e.message));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '#play');
  await page.waitForTimeout(300);
  await page.mouse.click(400, 300);          // 첫 입력: 왁스를 깨고 나온다
  await page.waitForTimeout(300);
  const result = await page.evaluate((minutes) => {
    const g = window.__g; let bad = 0, maxX = 0, mode = 0, left = 0; const seen = {};
    const body = () => g.state === 'shell' ? g.ball : (g.drops[0] || g.ball);
    for (let i = 0; i < 120 * 60 * minutes; i++) {
      if (left-- <= 0) {
        mode = Math.random(); left = 20 + Math.random() * 140 | 0;
        if (g.press) g.up();
        if (mode < 0.75) g.hold(body().x + (Math.random() < 0.8 ? 1 : -1) * (40 + Math.random() * 160));
        else if (mode < 0.8 && g.state === 'shell') g.burstShell(false);
      }
      if (g.press && mode < 0.5) g.press.wx = body().x + 110;
      g.step(1 / 120);
      const f = body();
      if (!(f.x === f.x) || !(f.y === f.y)) bad++;
      maxX = Math.max(maxX, f.x); seen[g.state] = (seen[g.state] || 0) + 1;
    }
    return { badCoords: bad, maxX: Math.round(maxX), states: seen, broken: g.stats.broken, friends: g.stats.friends };
  }, minutes);
  await browser.close();
  console.log(JSON.stringify(result));
  console.log(errors.length ? 'ERRORS ' + JSON.stringify(errors) : 'no errors');
  process.exit(errors.length || result.badCoords ? 1 : 0);
})();
