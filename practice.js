// ════════ 연습 마당: 1-1 앞에서 조작, 공격, 피해를 한 가지씩 해 보며 배운다 ════════
// 처음 시작하면 시작 이야기 다음에 이 마당을 지나 1-1로 이어진다. 지도의 1-1 카드에서 다시 할 수 있고, 오른쪽 위 버튼으로 건너뛸 수 있다.
// 판 이름은 'tut'. 놀이터('play')처럼 도전, 시간 기록, 아이템 상자, 친구 능력, 무작위 적, 숨은 친구가 꺼져 있다(각 파일의 'play'||'tut' 조건).
//  가. 굴리기: 깨어난 말랑이로 가고 싶은 쪽 땅을 꾹 누르고 있으면 그쪽으로 굴러간다. 첫 왁스 샘에서 껍질을 입는다
//  나. 뛰어오르기: 앞쪽 땅을 눌렀다 떼면 튀어 오른다. 낮은 턱, 조금 더 높은 턱
//  다. 부수기: 내리막에서 붙은 속도로 왁스 줄을 들이받는다. 깰수록 몸이 커진다
//  라. 쏘아 부수기: 높이 뜬 왁스는 튀어 올라 들이받는다
//  라-2. 박자: 고리에 맞춰 떼면 ♪ 게이지가 차고, 가득 차면 피버
//  마. 두 번째 왁스 샘: 금 간 껍질이 낫고, 쓰러지면 여기서 다시 시작한다
//  바. 왁스 병정과 피해: 내리막에서 몸이 금빛으로 반짝이는 것(공격 상태, clash.js)을 보여 주고, 반짝일 때 부딪히면 이기고 아니면 다친다는 것을 배운다.
//     병정 머리 위 표시(초록 별: 깨진다, 빨간 느낌표: 다친다)도 함께. 금과 껍질 깨짐은 그때그때 설명한다
//  사. 마무리: 두 번째 샘과 병정 하나, 그리고 1-1로
'use strict';
// 배울 것 하나마다 자리를 따로 둔다: 안내가 나오고, 그것만 해 보고, 잠깐 쉬어 가는 평지(반짝이만 이어진다)를 지나 다음 것으로.
// 쉬는 평지는 600~900 정도. 앞 것을 해 보는 동안 다음 것이 화면에 같이 보이지 않게 한다.
const CPS_PRAC=[[0,560],[1400,560],[1600,566],[2800,570],[4900,576],
  [5500,580],[5700,600],[6300,770],[6450,786],[7700,792],[8300,796],[10300,802],[12100,806],
  [12400,810],[12600,830],[13200,960],[13350,968],[14500,972],[15100,990],[16200,1000]];
const PRAC={exit:15700, sp:[1750,11750], beat:[9500,11300], skip:null};
LEVELS.tut={name:{en:'Practice Path',ko:'연습 마당'},world:1,len:16200,cps:CPS_PRAC,start:300,respawn:true,burst:false,
  lift:[2900,4900],tap:null,exit:PRAC.exit,
  marks:[[330,'roll'],[1450,'shell'],[2900,'jump'],[5450,'smash'],[8150,'launch'],[9500,'beat'],[11500,'spring'],[12300,'glow'],[13250,'soldier'],[15350,'done']],
  build(){
    // 가. 굴리기: 넓은 평지에 반짝이 길
    GA(480,1300,5,40,0);
    // 첫 샘: 여기서 껍질을 입는다(1-1과 같은 흐름). 샘 뒤는 쉬는 평지
    springs.push({x:PRAC.sp[0]});
    GA(2050,2700,4,46,10);
    // 나. 뛰어오르기: 낮은 턱, 조금 사이를 두고 조금 더 높은 턱(1-1과 같은 손가락 안내가 붙는다)
    wall(3400,Math.min(gY(3400),gY(3444))-78,378,44,{teach:1});
    wall(4300,Math.min(gY(4300),gY(4344))-104,404,44,{teach:2});
    arc(3340,3500,3,140,40); arc(4240,4400,3,170,40);
    GA(4850,5350,3,46,10);
    // 다. 부수기: 내리막에서 속도를 붙여 왁스 줄로
    GA(5700,6300,5,46,20);
    for(let i=0;i<5;i++) block(6800+i*190,52,62);
    GA(7900,8100,2,46,10);
    // 라. 쏘아 부수기: 높이 뜬 왁스 둘. 굴러서는 닿지 않는다
    orb(8700,170,30,{loot:1}); orb(9050,210,30);
    // 라-2. 박자와 음악 게이지: 넓은 평지에 뜬 왁스 셋. 고리가 몸에 닿는 순간 떼면 게이지가 차고, 가득 차면 피버(beat.js가 고리와 화살표를 그린다)
    GA(9350,9700,3,46,10); orb(10050,150,30); orb(10450,170,30); orb(10850,190,30,{loot:1});
    // 마. 두 번째 왁스 샘
    springs.push({x:PRAC.sp[1]});
    // 바. 반짝임과 왁스 병정: 내리막에서 금빛으로 반짝인 채 평지의 병정에게
    GA(12650,13150,5,46,10);
    soldier(13700,{range:20});
    // 사. 마무리: 왁스 덩이 사이의 병정 하나
    GA(14100,14500,4,46,10);
    block(14750,52,62); soldier(15050,{range:24}); block(15300,52,62);
    GA(15400,15650,3,46,10);
  }};
// 자막: 다른 판처럼 [영어, 한국어]. 문장을 고치면 narration/lines.json을 다시 만들고 녹음을 새로 받는다
STORY_GAME.tut={
  roll:['Press and hold the ground where you want to go. You roll that way!','가고 싶은 쪽 땅을 꾹 누르고 있어 봐. 그쪽으로 굴러가!'],
  shell:['A wax spring! Put on a shell here. With a shell you can smash wax.','왁스 샘이야! 여기서 껍질을 입어. 껍질이 있어야 왁스를 부술 수 있어.'],
  jump:['A ledge! Press the ground in front, then let go. Hold longer to fly higher!','턱이 있어! 앞쪽 땅을 꾹 눌렀다가 떼 봐. 오래 누를수록 높이 떠!'],
  smash:['Ram the wax fast and it breaks! Wax blocks never hurt you.','왁스에 빠르게 부딪히면 깨져! 왁스 덩어리는 부딪혀도 아프지 않아.'],
  launch:['Wax up high? Launch yourself and crash into it!','높이 떠 있는 왁스는 튀어 올라서 들이받아!'],
  beat:['Hear the beat? Hold, and let go when the ring touches you. The ♪ gauge fills up!','음악에 맞춰 볼까? 꾹 누르고 있다가 고리가 몸에 닿을 때 떼 봐. 왼쪽 위 ♪ 게이지가 차올라!'],
  fever:['The gauge is full. Fever time! Even hard wax breaks in one hit.','게이지가 가득 찼어. 피버 타임! 단단한 왁스도 한 번에 깨져!'],
  spring:['Another spring! It mends cracks, and you start again here if you fall.','또 샘이야! 금 간 껍질을 고쳐 주고, 쓰러지면 여기서 다시 시작해.'],
  glow:['Roll fast and you glow gold! Glowing means you are strong enough to attack.','빠르게 구르면 몸이 금빛으로 반짝여! 반짝일 때가 공격할 수 있는 때야.'],
  soldier:['A wax soldier! Glowing, you smash it. Not glowing, it cracks your shell. Check the mark above it!','왁스 병정이야! 반짝일 때 부딪히면 이기고, 반짝이지 않을 때 부딪히면 내가 다쳐. 머리 위 표시를 봐!'],
  crack:['Ouch, a crack! Three cracks and the shell breaks.','아야, 금이 갔어! 금이 세 번 가면 껍질이 깨져.'],
  flesh:['Shell broken! Touch a wax spring to grow it back. Hits now make you smaller.','껍질이 깨졌어! 왁스 샘에 닿으면 껍질이 다시 생겨. 이대로 맞으면 몸이 작아져.'],
  again:['Back at the spring. Try once more!','샘에서 다시 시작이야. 한 번 더 해 보자!'],
  done:['Nicely done! Now the real adventure begins.','잘했어! 이제 진짜 모험을 떠나자.']};
{ const L=LEVELS.tut; L.story={}; for(const [k,v] of Object.entries(STORY_GAME.tut)) L.story[k]={en:[v[0]],ko:[v[1]]}; }
stageTitle=(function(_t){ return function(id){ return id==='tut'?nm(LEVELS.tut.name):_t(id); }; })(stageTitle);

// 처음 하는 사람: 시작 이야기 다음에 연습 마당(book.js의 시작 버튼이 부른다). 이미 했거나 기록이 있으면 바로 1-1
function practiceDone(){ return !!(PROG.seen&&PROG.seen.tut)||Object.keys(PROG.st||{}).length>0; }
function startFirstStage(){ startLevel('s11'); capQ=[]; capNext(true); stage.seen.start=0; story('start'); if(document.hidden||!document.hasFocus()) setPause(true); }
function finishPractice(){ PROG.seen=PROG.seen||{}; PROG.seen.tut=1; saveProg(); }
// 마당 끝: 결과 화면 없이 1-1로 이어진다. 갑자기 넘어가지 않게 세 박자로 잇는다
//  1. 연습 끝 카드(무엇을 했는지, 이제 무엇이 시작되는지)  2. 크림색으로 천천히 덮인다  3. 1-1 이름 카드와 함께 막이 열린다
Object.assign(I18N.ko,{pracDone:'연습 끝!',pracNext:'이제 진짜 모험이야. 친구들을 찾으러 가자!'});
Object.assign(I18N.en,{pracDone:'Practice done!',pracNext:'Now the real adventure begins. Let\'s go find your friends!'});
const PTR={el:null,veil:null,on:false};
{ const v=document.createElement('div'); v.id='pracVeil'; v.style.cssText='position:fixed;inset:0;z-index:40;background:#faf5ec;opacity:0;pointer-events:none;transition:opacity .55s ease';
  const c=document.createElement('div'); c.id='pracCard'; c.style.cssText='position:fixed;left:50%;top:42%;z-index:41;transform:translate(-50%,-50%) scale(.9);opacity:0;pointer-events:none;transition:opacity .35s ease,transform .45s cubic-bezier(.2,1.4,.4,1);text-align:center;padding:16px 26px;border-radius:24px;background:rgba(255,252,246,.94);box-shadow:0 6px 24px rgba(160,110,70,.25);color:#6a4a2a;font-family:system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;max-width:86vw';
  document.body.appendChild(v); document.body.appendChild(c); PTR.veil=v; PTR.el=c; }
function pracCard(big,small){ const c=PTR.el; c.innerHTML='<div style="font-weight:900;font-size:30px;color:#e0782c">'+big+'</div>'+(small?'<div style="margin-top:6px;font-weight:700;font-size:16px">'+small+'</div>':''); c.style.opacity=1; c.style.transform='translate(-50%,-50%) scale(1)'; }
function pracCardOff(){ PTR.el.style.opacity=0; PTR.el.style.transform='translate(-50%,-50%) scale(.9)'; }
function pracVeil(on){ PTR.veil.style.opacity=on?1:0; }
function practiceToStage(skip){ if(PTR.on) return; PTR.on=true; if(skip){ capQ=[]; capNext(true); }
  const go=()=>{ pracVeil(true); runLater(0.6,()=>{ PTR.on=false; pracCardOff(); startFirstStage(); pracVeil(false);
      runLater(0.45,()=>pracCard(stageTitle('s11'),'')); runLater(2.15,pracCardOff); },{afterClear:true}); };
  if(skip){ go(); return; }
  runLater(0.5,()=>pracCard(tr('pracDone'),tr('pracNext')),{afterClear:true});
  runLater(2.7,go,{afterClear:true}); }
// 다시 시작하거나 다른 판을 열면 넘어가던 중이던 것을 걷는다
loadLevel=(function(_l){ return function(){ PTR.on=false; pracCardOff(); pracVeil(false); return _l.apply(this,arguments); }; })(loadLevel);
// 제목 화면으로 나가면 넘어가던 중이라도 걷는다
(function guard(){ if(titleOn&&(PTR.on||PTR.el.style.opacity==='1'||PTR.veil.style.opacity==='1')){ PTR.on=false; pracCardOff(); pracVeil(false); } requestAnimationFrame(guard); })();
clearStage=(function(_c){ return function(){ if(!LV||LV.id!=='tut') return _c.apply(this,arguments);
  if(stage.cleared) return; stage.cleared=true; finishPractice(); say('happy',true); setFace('happy',1.4); sparkle(focus().x,focus().y-40,14); practiceToStage(false); }; })(clearStage);

// 그때그때 설명: 첫 금, 첫 껍질 깨짐, 샘에서 다시 시작
step=(function(_s){ return function(dt){ const c0=ball.cracks, s0=state; _s(dt);
  if(!LV||LV.id!=='tut'||stage.cleared) return;
  if(state==='shell'&&ball.cracks>c0&&ball.cracks<3) story('crack');
  if(s0==='shell'&&state==='flesh') story('flesh');
  if(s0==='respawn'&&state!=='respawn'){ stage.seen.again=0; story('again'); } }; })(step);

// 건너뛰기 버튼: 연습 마당을 하는 동안만 오른쪽 위에 보인다
{ const b=document.createElement('button'); b.id='bSkipTut'; b.type='button'; b.hidden=true;
  b.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 58px);right:calc(env(safe-area-inset-right,0px) + 12px);z-index:30;padding:6px 14px;border-radius:16px;border:2px solid rgba(120,96,80,.35);background:rgba(255,252,246,.9);color:#6a4a2a;font:700 14px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;';
  document.body.appendChild(b); PRAC.skip=b;
  b.onclick=()=>{ if(!LV||LV.id!=='tut'||stage.cleared) return; finishPractice(); stage.cleared=true; practiceToStage(true); };
  Object.assign(I18N.ko,{skipTut:'건너뛰기 ▶',practice:'연습 마당'}); Object.assign(I18N.en,{skipTut:'Skip ▶',practice:'Practice Path'});
  (function loop(){ const on=!!(LV&&LV.id==='tut'&&!titleOn&&!paused&&!stage.cleared&&typeof SCR!=='undefined'&&SCR.cur==='play'); if(b.hidden===on){ b.hidden=!on; if(on) b.textContent=tr('skipTut'); } requestAnimationFrame(loop); })(); }

// 지도의 1-1 카드에서 연습 마당을 다시 할 수 있다
renderMap=(function(_rm){ return function(){ _rm(); const n=document.querySelector('#mPath .nd2[data-id="s11"]'); if(!n) return; const old=n.onclick;
  n.onclick=function(){ const r=old&&old.apply(this,arguments); const c=document.getElementById('mCard'), go=c&&c.querySelector('.go'); if(!go||c.querySelector('.prac')) return r;
    const p=document.createElement('button'); p.className='prac'; p.textContent='✎ '+tr('practice');
    p.style.cssText='display:block;width:100%;margin-top:8px;border:2px solid #f0b07a;border-radius:16px;padding:8px;font:800 15px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#b8642c;background:#fff7ee;cursor:pointer'; go.after(p);
    p.onclick=()=>{ c.hidden=true; document.getElementById('map').hidden=true; startLevel('tut'); }; return r; }; }; })(renderMap);
