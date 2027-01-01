// ════════ 공통 규칙: 판 수명, 화면 전환, 입력, 피해, 일시정지를 한 곳에서 지킨다 ════════
// 다른 파일들은 기능마다 함수를 감싸 덧붙이는 방식이라, 판을 바꿀 때 상태를 비우거나 입력을 막는 일이
// 곳곳에 흩어져 있었다. 이 파일은 마지막에 실렸어서 가장 바깥에서 아래 규칙을 한 번에 적용한다.
//  1. 판 수명: 판 안에서 늦게 실행할 일은 runLater로 예약한다. 게임 시계로 흐르므로 일시정지하면 멈추고,
//     판이 바뀌거나 지도와 타이틀로 나가면 저절로 취소된다.
//  2. 화면 전환: 지금 화면(타이틀, 지도, 플레이, 쉬기, 결과, 이야기책 등)이 바뀌는 순간 누르던 입력과 조준을 모두 비우고,
//     바뀌기 전에 시작된 터치와 키는 새 화면에 전달하지 않는다. 보이지 않거나 가려진 버튼은 눌리지 않는다.
//  3. 피해: 판이 끝났거나(클리어, 보스 마지막 일격) 쓰러지는 중이면 어떤 피해도 받지 않는다. 클리어와 쓰러짐은 동시에 일어나지 않는다.
//  4. 일시정지: 창이 가려지거나 포커스를 잃으면 한 곳에서 쉬기로 바꾼다.
'use strict';

// ───────── 1. 판 수명: 게임 시계 예약
const RUNQ={q:[]};
// sec초 뒤에 fn을 실행한다. 판이 바뀌면 취소된다. opt.afterClear가 없으면 클리어 뒤에는 실행하지 않는다.
function runLater(sec,fn,opt){ const o=opt||{}; RUNQ.q.push({t:T+Math.max(0,sec),fn,run:RUN,afterClear:!!o.afterClear}); }
function runQueueStep(){
  if(!RUNQ.q.length) return;
  const due=[]; RUNQ.q=RUNQ.q.filter(e=>{ if(e.run!==RUN) return false; if(T>=e.t){ due.push(e); return false; } return true; });
  for(const e of due){ if(e.run!==RUN||titleOn) continue; if(stage.cleared&&!e.afterClear) continue; try{ e.fn(); }catch(err){ console.error(err); } }
}
step=(function(_s){ return function(dt){ _s(dt); runQueueStep(); }; })(step);
// 예전 이름: 밀리초 단위, 일시정지 중이거나 클리어 뒤에는 실행하지 않는다.
function duringRun(ms,fn){ runLater(ms/1000,()=>{ if(!paused) fn(); }); }
loadLevel=(function(_l){ return function(){ RUNQ.q.length=0; return _l.apply(this,arguments); }; })(loadLevel);

// 전역 함수 바꿔 끼우기: let/function으로 선언된 전역도 이름으로 감쌀 수 있게 한다.
function wrapGlobal(name,mk){ let f; try{ f=(0,eval)(name); }catch(_){ return; } if(typeof f!=='function') return; window.__coreWrap=mk(f); (0,eval)(name+'=window.__coreWrap'); delete window.__coreWrap; }
wrapGlobal('toTitle',f=>function(){ RUNQ.q.length=0; return f.apply(this,arguments); });
wrapGlobal('openMap',f=>function(){ RUNQ.q.length=0; return f.apply(this,arguments); });

// 판마다 새로 시작해야 하는 상태: 게임이 처음 실렸을 때의 값을 떠 두었다가 판을 시작할 때마다 그대로 되돌린다.
// 새 기능이 판 단위 상태를 만들면 이 목록에 이름만 더하면 된다(tools/qa/sim/freshstate.js가 빠진 것을 찾아 준다).
const RUN_STATE=['ball','stage','DEATH','SEAL','ML','POL','STUCK','FALLFX','JB','CLT','DANGER','BSG','MORPH'];
// 시간을 늦추는 것은 보스를 쓰러뜨리거나 판을 마칠 때뿐이다. 달리는 중에는 어떤 연출도 게임을 늦추지 않는다(재어 보니 판마다 1.6초쯤 3분의 1 빠르기로 기어갔다)
function slowMo(t){ if(LV&&LV.boss||stage.cleared) slowT=Math.max(slowT,t); }
const RUN_SCALARS={BOSS_HIT:-9,rustleT:-9,tockT:-9,landT:-9,healT:-9,relT:-9,combo:0,comboT:0,fever:0,feverT:-9,beatStreak:0,hitstop:0,shake:0,slowT:0};
const RUN_PRISTINE={};
// DOM와 오디오처럼 값 복사만으로 되돌릴 수 없는 판 연출은 여기서 정리한다.
// 판을 떠나거나 다시 시작할 때 같은 정리 규칙을 적용한다.
const RUN_EFFECTS=[clearDanger];
function resetRunEffects(){ for(const clear of RUN_EFFECTS) clear(); }
// 평범한 객체와 배열만 복사한다. 화면 요소, 오디오 같은 객체는 같은 것을 그대로 가리킨다
function deepCopy(v){ if(v==null||typeof v!=='object') return v; if(Array.isArray(v)) return v.map(deepCopy); if(Object.getPrototypeOf(v)!==Object.prototype) return v; return Object.fromEntries(Object.entries(v).filter(([,x])=>typeof x!=='function').map(([k,x])=>[k,deepCopy(x)])); }
for(const n of RUN_STATE){ try{ const o=(0,eval)(n); if(o&&typeof o==='object') RUN_PRISTINE[n]=deepCopy(o); }catch(_){ } }
function resetRunState(){
  resetRunEffects();
  for(const n in RUN_PRISTINE){ let o; try{ o=(0,eval)(n); }catch(_){ continue; } if(!o) continue;
    for(const k of Object.keys(o)){ const x=o[k]; if(k in RUN_PRISTINE[n]||typeof x==='function') continue; if(x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)!==Object.prototype) continue; delete o[k]; }
    Object.assign(o,deepCopy(RUN_PRISTINE[n])); }
  for(const k in RUN_SCALARS){ try{ window.__coreV=RUN_SCALARS[k]; (0,eval)(k+'=window.__coreV'); }catch(_){ } } delete window.__coreV;
}
loadLevel=(function(_l){ return function(){ resetRunState(); return _l.apply(this,arguments); }; })(loadLevel);

// ───────── 2. 화면 전환과 입력
const SCR={cur:'',seq:0,downs:new Map(),releases:new Map(),keys:new Map()};
// 입력을 받는 최상위 겹침 화면의 우선순위는 패드와 공통 규칙이 공유한다.
// INTRO.on은 플레이를 멈추지 않는 발견 안내이므로 여기에 넣지 않는다.
const SCREEN_LAYERS=['credits','resetq','langpick','hsIntro','nfriend','plog','book','mCard','village','settings','result','endcard','pause','map','title'];
function currentLayer(){
  for(const id of SCREEN_LAYERS){
    const el=document.getElementById(id); if(!el||el.hidden) continue;
    if(id==='pause'&&!paused) continue;
    const cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden') continue;
    if(el.offsetParent===null&&cs.position!=='fixed') continue;
    return el;
  }
  return null;
}
function currentScreen(layer=currentLayer()){
  if(layer) return layer.id;
  if(titleOn) return 'title';
  if(typeof MECH!=='undefined'&&MECH.ending) return 'ending';
  return 'play';
}
// 화면이 바뀌면 조작을 처음 상태로 돌린다. 이전 화면에서 누르던 손가락, 키, 패드 버튼, 조준은 새 화면에서 아무 일도 하지 않는다.
function resetControls(){
  if(press){ press=null; pressStop(); }
  if(typeof clearControlInput==='function') clearControlInput();
  if(typeof GP!=='undefined'){ GP.held=false; if(GP.foc) gpFocus(null); }
  relT=-9; if(typeof REL!=='undefined'){ REL.fired=false; REL.g=0; REL.dn=0; }
}
function screenCheck(){
  const now=performance.now();
  for(const [id,r] of SCR.releases) if(now-r.at>2000) SCR.releases.delete(id);
  const layer=currentLayer(), s=currentScreen(layer);
  if(s===SCR.cur){
    // 같은 지도/목록을 다시 그려도 이전 DOM 버튼을 계속 선택할 수 없다.
    if(typeof GP!=='undefined'&&GP.foc&&(!layer||!layer.contains(GP.foc))) gpFocus(null);
    return;
  }
  const prev=SCR.cur; SCR.cur=s; SCR.seq++; if(!prev) return;
  resetControls();
  if(s!=='play') resetRunEffects();
  if(window.__qaInv) window.__qaInv.screens.push(prev+'>'+s);
}
// 매 그림 프레임마다 확인한다(일시정지 중에도 돈다)
(function loop(){ try{ screenCheck(); }catch(_){ } requestAnimationFrame(loop); })();
// 화면 전환 함수 직후에도 바로 확인해서, 같은 프레임 안에 이어지는 입력이 새 화면으로 새지 않게 한다.
for(const k of ['setPause','startLevel','toTitle','openMap','showResult','hideResult']) wrapGlobal(k,f=>function(){ const r=f.apply(this,arguments); screenCheck(); return r; });

// 패드/키 폴링도 같은 프레임의 화면 변경을 먼저 반영한다.
wrapGlobal('gpRead',f=>function(){ screenCheck(); return f.apply(this,arguments); });

// 보이는 버튼인지: 숨김, 투명, 가림을 모두 따진다
function actionable(el,x,y){
  { const cs=getComputedStyle(el); if(cs.visibility==='hidden'||cs.pointerEvents==='none') return false; }   // 이 두 속성은 상속되므로 버튼 자신의 값만 본다
  let op=1; for(let e=el;e&&e!==document.body;e=e.parentElement){ if(e.hidden||e.inert) return false; const cs=getComputedStyle(e); if(cs.display==='none') return false; op*=+cs.opacity; } if(op<0.35) return false;
  const r=el.getBoundingClientRect(); if(r.width<2||r.height<2) return false;
  if(x!=null){ const top=document.elementFromPoint(x,y); if(top&&top!==el&&!el.contains(top)&&!top.contains(el)) return false; }
  return true;
}
function coreBlock(e,why){ e.stopImmediatePropagation(); if(e.cancelable) e.preventDefault(); if(window.__qaInv) window.__qaInv.blocked.push(why+':'+e.type); }
// 터치와 클릭: 화면이 바뀌기 전에 시작된 누르기는 새 화면에 닿지 않는다. 보이지 않는 버튼은 눌리지 않는다.
addEventListener('pointerdown',e=>{ screenCheck(); SCR.releases.delete(e.pointerId); SCR.downs.set(e.pointerId,SCR.seq);
  const b=e.target.closest&&e.target.closest('button,[role=button],a'); if(b&&!actionable(b,e.clientX,e.clientY)) coreBlock(e,'hidden-button'); },true);
addEventListener('pointercancel',e=>{ SCR.downs.delete(e.pointerId); SCR.releases.delete(e.pointerId); },true);
for(const ev of ['pointerup','click']) addEventListener(ev,e=>{
  screenCheck();
  const id=e.pointerId!=null&&e.pointerId>=0?e.pointerId:null;
  const seq=id==null?null:(SCR.downs.get(id)??SCR.releases.get(id)?.seq);
  if(id!=null){
    // pointerup 뒤 브라우저가 별도로 click을 보낼 수 있다. 그때까지 누른 화면의 세대를 보존한다.
    if(ev==='pointerup'){ SCR.downs.delete(id); if(seq!=null) SCR.releases.set(id,{seq,at:performance.now()}); }
    else SCR.releases.delete(id);
  }
  if(seq!=null&&seq!==SCR.seq){ coreBlock(e,'stale-press'); return; }
  if(ev==='click'&&e.detail>0){ const b=e.target.closest&&e.target.closest('button,[role=button],a'); if(b&&!actionable(b,e.clientX,e.clientY)) coreBlock(e,'hidden-button'); }
},true);
// 키보드: 화면이 바뀌기 전에 누른 키를 떼는 동작은 새 화면에서 무시한다. 포커스된 버튼이 보이지 않으면 Enter와 Space로도 누를 수 없다.
addEventListener('keydown',e=>{ screenCheck(); if(!e.repeat) SCR.keys.set(e.code||e.key,SCR.seq);
  if((e.key==='Enter'||e.key===' ')&&document.activeElement&&document.activeElement.matches&&document.activeElement.matches('button,[role=button],a')&&!actionable(document.activeElement)) coreBlock(e,'hidden-focus'); },true);
addEventListener('keyup',e=>{ screenCheck(); const id=e.code||e.key, seq=SCR.keys.get(id); SCR.keys.delete(id); if(seq!=null&&seq!==SCR.seq) coreBlock(e,'stale-key'); },true);

// ───────── 3. 피해와 판 결과
function runOver(){ return titleOn||(typeof victoryConfirmed==='function'?victoryConfirmed():stage.cleared); }
for(const k of ['hurtShell','hurtFlesh','loseFlesh']) wrapGlobal(k,f=>function(){ if(runOver()||state==='respawn'){ if(window.__qaInv&&stage.cleared) window.__qaInv.ignoredHits++; return; } return f.apply(this,arguments); });
wrapGlobal('deathStart',f=>function(){ if(runOver()) return; return f.apply(this,arguments); });
// 쓰러지는 중에는 클리어되지 않는다(탈출과 쓰러짐이 같은 프레임에 겹쳐도 하나만 일어난다)
wrapGlobal('clearStage',f=>function(){ if(!stage.cleared&&state==='respawn'&&!(LV&&LV.boss)) return; return f.apply(this,arguments); });

// ───────── 4. 일시정지
function autoPause(){ resetControls(); if(!titleOn&&!stage.cleared&&!paused&&!(typeof MECH!=='undefined'&&MECH.ending)) setPause(true); }
addEventListener('pagehide',autoPause);
document.addEventListener('freeze',autoPause);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) autoPause(); });

// ───────── QA: 매 프레임 지켜야 할 규칙을 확인한다(__qaInv를 켠 테스트에서만)
step=(function(_s){ return function(dt){ const Q=window.__qaInv; if(!Q) return _s(dt);
  const c0=stage.cleared, hurt0=hud.hurtT, run0=RUN; _s(dt);
  if(paused&&press) Q.v.push('press while paused');
  if(c0&&stage.cleared&&run0===RUN&&hud.hurtT!==hurt0) Q.v.push('hurt after clear '+(LV&&LV.id));
  if(RUNQ.q.some(e=>e.run!==RUN)) Q.v.push('stale run timer');
  if(!['shell','flesh','respawn','trapped','reshell'].includes(state)) Q.v.push('bad state '+state);
  if(!isFinite(ball.x)||!isFinite(ball.y)) Q.v.push('ball NaN');
}; })(step);
