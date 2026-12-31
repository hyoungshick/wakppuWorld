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
if (process.argv.includes('--lint-timers')) process.exit(0);   // 아래 timer lint 항목이 이 파일을 빈 실행으로 부른다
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
// 1-1. 판 안의 늦은 실행은 runLater로: 화면 효과용 setTimeout 개수가 늘면 실패한다
test('timer lint', __filename, ['--lint-timers'], 1, () => {
  const allow = JSON.parse(fs.readFileSync(path.join(QA, 'timers-allow.json'), 'utf8')), root = path.resolve(QA, '../..'), over = [];
  for (const f of fs.readdirSync(root).filter(f => f.endsWith('.js') || f === 'index.html')) { const n = (fs.readFileSync(path.join(root, f), 'utf8').match(/setTimeout\(/g) || []).length; if (n > (allow[f] || 0)) over.push(f + ' ' + n + '>' + (allow[f] || 0)); }
  return [!over.length, over.length ? 'use runLater for in-stage delays (core.js): ' + over.join(', ') : 'ok'];
});
// 1-2. 판을 다시 시작해도 처음 시작한 것과 같은 상태인지(이전 판 상태 잔류 검사)
// 되풀이되던 짜임새를 막는 설계 규칙, 그리고 아직 모르는 버그를 찾는 마구 놀기(laws.js의 법칙을 한 번이라도 어기면 실패)
test('design lint', path.join(QA, 'lint.js'), [], 1, o => [/LINT OK/.test(o), lines(o).slice(-4).join(' / ').slice(0, 300)]);
// 저장 실패, 연결 끊김, 두 탭 동시 사용을 일부러 일으킨다
test('sturdy storage and network', path.join(SIM, 'sturdy.js'), [], 5, o => [/STURDY OK/.test(o), lines(o).filter(l => /FAIL/.test(l)).join(' / ').slice(0, 400) || 'STURDY OK']);
test('laws hold', path.join(SIM, 'lawtest.js'), [], 2, o => [/LAWTEST OK/.test(o), lines(o).slice(0, 4).join(' / ').slice(0, 300)]);
test('world laws', path.join(SIM, 'soak.js'), ['all', quick ? '1500' : '500', String(1 + (Date.now() / 864e5 | 0) % 9999)], quick ? 14 : 30, o => [/SOAK OK/.test(o), lines(o).slice(-4).join(' / ').slice(0, 400)]);
test('fresh restart state', path.join(SIM, 'freshstate.js'), [quick ? 'tut,s12,b2,s44' : 'tut,x2,all'], 20, o => [/FRESH OK/.test(o), lines(o).filter(l => !/^FRESH/.test(l)).slice(0, 6).join(' | ') || 'same']);
test('smooth frames', path.join(SIM, 'smooth.js'), [], 3, o => [/SMOOTH OK/.test(o), lines(o).filter(l => /^\{/.test(l)).join(' ')]);
test('never stops', path.join(SIM, 'guard.js'), [], 3, o => [/GUARD OK/.test(o), o.slice(0,200)]);
test('bomber runs at player', path.join(SIM, 'bomber.js'), [], 3, o => [/BOMBER OK/.test(o), (o.match(/BOMBER.*/) || ['no result'])[0].slice(0, 200)]);
test('late bridges', path.join(SIM, 'bridge.js'), [], 5, o => [/BRIDGE OK/.test(o), (o.match(/BRIDGE.*/) || ['no result'])[0].slice(0, 200)]);
test('jump bridges', path.join(SIM, 'jumpbot.js'), [quick ? 's34' : 's23,s34,s52', 'good'], 8, o => [/JUMP OK/.test(o), (o.match(/JUMP .*/) || ['no result'])[0].slice(0, 200)]);
test('room sound', path.join(SIM, 'reverb.js'), [], 4, o => [/REVERB OK/.test(o), (o.match(/REVERB.*/) || ['no result'])[0].slice(0, 240)]);
// 1-3. 불변 조건: 무작위 터치, 키, 화면 전환, 창 가림을 섞어도 규칙이 깨지지 않는지
for (const seed of quick ? [3] : [3, 11, 29]) test('invariants seed ' + seed, path.join(SIM, 'inv.js'), [String(seed), quick ? '40' : '75'], 6, o => [/INV OK/.test(o), (o.match(/\{"seed".*\}/) || ['no result'])[0].slice(0, 240)]);
// 2. 보스 1~4: 모든 판을 이겨야 한다
test('bosses', path.join(SIM, 'bb.js'), [quick ? 'casual' : 'casual,novice', '1'], 25, o => {
  const rs = lines(o).filter(l => l.startsWith('{') && l.includes('"id"')).map(l => JSON.parse(l));
  const lose = rs.filter(d => !d.dead).map(d => d.tier + ' ' + d.id);
  return [rs.length >= (quick ? 4 : 8) && !lose.length, rs.length + ' runs' + (lose.length ? ', lost: ' + lose.join(', ') : '')];
});
// 3. 최종 보스 고리가 깨진다
test('final boss by press only', path.join(SIM, 'king.js'), [quick ? 'casual,novice' : 'skilled,casual,novice,never', '3'], 8, o => { /* 서툰 조작은 가끔 진다. 한 판이 아니라 이긴 비율로 본다 */ const m=o.match(/KING (\d+)\/(\d+)/); return [/KING OK/.test(o) || !!m && m[1] / m[2] >= 0.8, lines(o).filter(l => /KING/.test(l)).pop() || 'no result']; });
// 4. 2 보스 싸움터 양끝: 보스가 끝에 있어도 밖에서 들어올 수 있고, 껍질을 잃은 말랑이는 샘까지 나갈 수 있다
test('boss 2 entry', path.join(SIM, 'b2gate.js'), [], 5, o => [/B2GATE OK/.test(o), (o.match(/B2GATE.*/) || ['no result'])[0].slice(0, 200)]);
// 껍질이 깨진 자리에서 피하며 조각을 붙여 다시 입을 수 있다
test('soft body regrow', path.join(SIM, 'regrow.js'), [], 5, o => [/REGROW OK/.test(o), (o.match(/REGROW.*/) || ['no result'])[0].slice(0, 200)]);
// 울타리와 굴뚝에 붙어 서도 껍질과 말랑한 몸 모두 넘어간다
test('fences and chimneys', path.join(SIM, 'fence.js'), [], 5, o => [/FENCE OK/.test(o), (o.match(/FENCE.*/) || ['no result'])[0].slice(0, 200)]);
// 날개는 구덩이 위에서 끌려 내려가지 않고, 저울 문은 뛰어넘을 수 있고, 갇힌 자리에는 가시가 없다
test('fair pits and gates', path.join(SIM, 'pitfair.js'), [], 6, o => [/PITFAIR OK/.test(o), (o.match(/PITFAIR.*/) || ['no result'])[0].slice(0, 200)]);
test('stomp chains', path.join(SIM, 'stompon.js'), [], 4, o => [/STOMPON OK/.test(o), (o.match(/STOMPON.*/) || ['no result'])[0].slice(0, 200)]);
test('frozen ground and launchers', path.join(SIM, 'coldway.js'), [], 5, o => [/COLDWAY OK/.test(o), (o.match(/COLDWAY.*/) || ['no result'])[0].slice(0, 200)]);
test('bridge lip and beat gates', path.join(SIM, 'beatway.js'), [], 5, o => [/BEATWAY OK/.test(o), (o.match(/BEATWAY[^]*/) || ['no result'])[0].slice(0, 200)]);
test('sucked into the glass tube', path.join(SIM, 'suck.js'), [], 3, o => [/SUCK OK/.test(o), (o.match(/SUCK[^]*/) || ['no result'])[0].slice(0, 200)]);
test('gift choice and quick retry', path.join(SIM, 'stakes.js'), [], 5, o => [/STAKE OK/.test(o), (o.match(/STAKE[^]*/) || ['no result'])[0].slice(0, 200)]);
// 5. 추격전 샘 복귀: 추격자가 어디 있었든 돌아오면 950 이상 떨어져 있다
test('chase return', path.join(SIM, 'chpull.js'), [], 5, o => {
  const m = o.match(/\{"far3000".*\}\}/); if (!m) return [false, 'no result'];
  const d = JSON.parse(m[0]); return [Object.values(d).every(v => v.state === 'shell' && v.after <= -940 && v.after >= -1000 && !(v.crept > 5)), m[0]];
});
// 6. 메뉴와 엔딩, 보스 후 흐름, 실제 입력, 친구 능력
test('menus and ending', path.join(SIM, 'menus.js'), [], 8, o => [/ERRS 0/.test(o), (o.match(/ERRS.*/) || ['no result'])[0]]);
test('boss to map flow', path.join(SIM, 'flow.js'), [], 8, o => [/ERRS 0 \[\]/.test(o), (o.match(/ERRS.*/) || ['no result'])[0]]);
test('pointer and keyboard', path.join(SIM, 'pr5.js'), [], 8, o => [/\}\s*\[\]\s*$/.test(lines(o).join('\n')), lines(o).slice(-1)[0] || '']);
test('friend powers', path.join(SIM, 'pw2.js'), [], 5, o => [/"slam":true/.test(o) && /^\[\]$/m.test(o), (o.match(/"slam":\w+/) || [''])[0]]);
// 7. 무작위 입력
for (const seed of quick ? [7] : [7, 19]) test('monkey seed ' + seed, path.join(SIM, 'monkey.js'), [String(seed)], 10, o => { const m = o.match(/errors (\d+)/); return [!!m && m[1] === '0', m ? m[0] : 'no result']; });
// 8. 일반 판 완주: 월드마다 하나 이상, 추격전 포함
const stages = quick ? 'tut,s12,s24,s33' : 'tut,s12,s21,s24,s33,s34,s43,s52';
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
