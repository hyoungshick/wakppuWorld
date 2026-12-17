// 통합 회귀 검사: 자동 점검(check.js)과 tools/qa/sim의 실제 플레이 봇들을 한 번에 돌리고 통과 여부를 판정한다.
// 사용법: node tools/qa/regress.js [--quick]
//   CHROME=/path/to/chrome  QA_OUT=/tmp/qa  환경 변수로 브라우저와 출력 폴더를 바꿀 수 있다.
// 끝 줄이 "REGRESS OK"면 전부 통과, "REGRESS FAIL"이면 실패 항목을 위에 적는다.
const { spawnSync } = require('child_process');
const path = require('path'), fs = require('fs'), os = require('os');
const QA = __dirname, SIM = path.join(QA, 'sim');
const OUT = process.env.QA_OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'wak-qa-'));
fs.mkdirSync(OUT, { recursive: true });
const quick = process.argv.includes('--quick');
const env = Object.assign({}, process.env, { QA_OUT: OUT });

function run(file, args, min) {
  const t0 = Date.now();
  const r = spawnSync('node', [file, ...args], { env, encoding: 'utf8', timeout: min * 60000, maxBuffer: 64 << 20 });
  const out = (r.stdout || '') + (r.stderr || '');
  return { out, code: r.status, sec: Math.round((Date.now() - t0) / 1000), timedOut: r.error && r.error.code === 'ETIMEDOUT' };
}
const lines = s => s.split('\n').filter(l => l && !/^\[agent-proxy\]|^- |^If a host|^Allowed domains|^Use the Read/.test(l));
const results = [];
function test(name, file, args, min, judge) {
  const r = run(file, args, min);
  let ok = false, note = '';
  try { [ok, note] = r.timedOut ? [false, 'timeout'] : judge(r.out, r.code); } catch (e) { ok = false; note = 'judge error: ' + e.message; }
  results.push({ name, ok, note, sec: r.sec });
  fs.writeFileSync(path.join(OUT, name.replace(/\W+/g, '_') + '.log'), r.out);
  console.log((ok ? 'PASS ' : 'FAIL ') + name + ' (' + r.sec + 's) ' + note);
}

// 1. 자동 점검
test('check', path.join(QA, 'check.js'), [], 15, o => [/OK: all checks passed/.test(o), lines(o).slice(-3).join(' | ')]);
// 2. 보스 1~4: 모든 판을 이겨야 한다
test('bosses', path.join(SIM, 'bb.js'), [quick ? 'casual' : 'casual,novice', '1'], 25, o => {
  const rs = lines(o).filter(l => l.startsWith('{') && l.includes('"id"')).map(l => JSON.parse(l));
  const lose = rs.filter(d => !d.dead).map(d => d.tier + ' ' + d.id);
  return [rs.length >= (quick ? 4 : 8) && !lose.length, rs.length + ' runs' + (lose.length ? ', lost: ' + lose.join(', ') : '')];
});
// 3. 최종 보스 고리가 깨진다
test('final boss rings', path.join(SIM, 'b5r2.js'), [], 5, o => { const m = o.match(/hp (\d+)->(-?\d+)/); return [!!m && +m[2] <= 0, m ? m[0] : 'no result']; });
// 4. 2 보스가 입구 벽을 막지 않는다
test('boss 2 entry walls', path.join(SIM, 'b2gate.js'), [], 5, o => {
  const L = o.match(/^L (\{.*\})/m), R = o.match(/^R (\{.*\})/m);
  if (!L || !R) return [false, 'no result'];
  const l = JSON.parse(L[1]), r = JSON.parse(R[1]);
  return [l.ballX > 620 && r.ballX < 3040 && /\[\]\s*$/.test(R.input), 'L ' + l.ballX + ' R ' + r.ballX];
});
// 5. 추격전 샘 복귀: 가까운 추격자만 밀어내고 먼 추격자는 당기지 않는다
test('chase return', path.join(SIM, 'chpull.js'), [], 5, o => {
  const m = o.match(/\{"far3000".*?\}\}/); if (!m) return [false, 'no result'];
  const d = JSON.parse(m[0]); return [d.far3000.after < -1000 && d.far300.after <= -900, m[0]];
});
// 6. 메뉴와 엔딩, 보스 후 흐름, 실제 입력, 친구 능력
test('menus and ending', path.join(SIM, 'menus.js'), [], 8, o => [/ERRS 0/.test(o), (o.match(/ERRS.*/) || ['no result'])[0]]);
test('boss to map flow', path.join(SIM, 'flow.js'), [], 8, o => [/ERRS 0 \[\]/.test(o), (o.match(/ERRS.*/) || ['no result'])[0]]);
test('pointer and keyboard', path.join(SIM, 'pr5.js'), [], 8, o => [/\}\s*\[\]\s*$/.test(lines(o).join('\n')), lines(o).slice(-1)[0] || '']);
test('friend powers', path.join(SIM, 'pw2.js'), [], 5, o => [/"slam":true/.test(o) && /^\[\]$/m.test(o), (o.match(/"slam":\w+/) || [''])[0]]);
// 7. 무작위 입력
for (const seed of quick ? [7] : [7, 19]) test('monkey seed ' + seed, path.join(SIM, 'monkey.js'), [String(seed)], 10, o => { const m = o.match(/errors (\d+)/); return [!!m && m[1] === '0', m ? m[0] : 'no result']; });
// 8. 일반 판 완주: 월드마다 하나 이상, 추격전 포함
const stages = quick ? 's12,s24,s33' : 's12,s21,s24,s33,s34,s43,s52';
const hm = path.join(OUT, 'stages.jsonl'); try { fs.unlinkSync(hm); } catch (_) { }
test('stage clears ' + stages, path.join(SIM, 'hmx.js'), [stages, 'casual', '1', hm], 45, () => {
  const rs = fs.existsSync(hm) ? fs.readFileSync(hm, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  const fail = rs.filter(d => !d.cleared).map(d => d.id);
  return [rs.length >= stages.split(',').length && !fail.length, rs.map(d => d.id + ' ' + (d.cleared ? d.sec + 's' : 'FAIL')).join(', ')];
});

const bad = results.filter(r => !r.ok);
console.log('\nlogs: ' + OUT);
console.log(bad.length ? 'REGRESS FAIL: ' + bad.map(r => r.name).join(', ') : 'REGRESS OK (' + results.length + ' tests)');
process.exit(bad.length ? 1 : 0);
