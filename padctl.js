// ════════ 게임패드와 키보드 조작 다시 짜기 ════════
// 스틱 좌우: 바라보는 방향. 스틱 위아래: 발사 각도(위로 밀면 높이, 아래로 밀면 멀리 낮게). 손을 떼면 기본 각도로 돌아온다.
// A 누르기: 땅 누르기, A 떼기: 발사, B: 조준 취소, X: 껍질 깨기, START: 쉬기.
// 누르는 자리는 발사력이 약해지지 않는 범위(40~260)에서만 움직인다. 구름 날개 중에는 스틱으로 360도 비행.
'use strict';
const AIM={dir:1,tilt:0};          // tilt -1(높이) .. 0(기본) .. 1(멀리)
const DEV={last:'touch'};          // touch | mouse | pad | key
let GPFLY=null;
// 화면 전환 전의 키와 조준은 버린다. 패드 버튼을 계속 누르고 있으면 새 입력으로 읽지 않도록 GP.prev는 유지한다.
function clearControlInput(){
  GP.keys.clear(); GP.kb={}; GP.taps=null; GP.held=false; GPFLY=null;
}
function resetAim(){
  clearControlInput();
  AIM.dir=1; AIM.tilt=0; GP.off=aimOff();
}
resetMech=(function(reset){ return function(){ reset(); resetAim(); }; })(resetMech);
// 포커스나 패드를 잃으면 누르기를 취소한다. 다음 프레임의 키 떼기로 발사하지 않는다.
function interruptInput(){
  clearControlInput();
  // 포커스를 잃어도 연결된 패드의 B/START를 새로 누른 것으로 읽어 일시정지를 풀지 않는다.
  if(!GP.pad) GP.prev={};
  cancelPress();
  if(!titleOn&&!stage.cleared&&!paused&&!MECH.ending) setPause(true);
}
addEventListener('blur',interruptInput);
function onPadLost(index){
  if(!GP.pad||GP.pad.index!==index) return;
  // 키보드로 방향을 바꿔도 패드 A를 놓은 것으로 처리하지 않는다.
  const aiming=GP.padA&&GP.held&&!GP.kb.a;
  GP.pad=null; GP.padA=false;
  if(aiming||DEV.last==='pad') interruptInput();
}
addEventListener('gamepaddisconnected',e=>onPadLost(e.gamepad.index));
addEventListener('pointerdown',e=>{ if(e.pointerId===77) return; DEV.last=e.pointerType==='mouse'?'mouse':'touch'; },true);
addEventListener('keydown',e=>{ DEV.last='key'; },true);
function aimOff(){ const t=AIM.tilt, o=t<0?140+t*90:140+t*115; return AIM.dir*clamp(o,40,260); }
gpGame=function(s,E,dt){ if(GP.foc) gpFocus(null); if(GP.pad&&(s.a||s.b||s.x2||s.y2||s.x||s.y)&&!Object.values(GP.kb).some(Boolean)) DEV.last='pad';
  if(E.st&&!titleOn&&!paused&&!stage.cleared&&!MECH.ending){ setPause(true); return; }
  if(titleOn||paused||stage.cleared||MECH.ending||state==='respawn'){
    GPFLY=null; GP.held=false; if(press&&press.fixed) cancelPress(); return;
  }
  const f=focus();
  // 방향과 각도: 스틱을 놓으면 기본 각도로 부드럽게
  if(s.x) AIM.dir=Math.sign(s.x);
  const want=s.y||0; AIM.tilt+=(want-AIM.tilt)*Math.min(1,dt*(want?6:4));
  GP.off=aimOff();
  // 구름 날개: 스틱 방향으로 날아간다
  if(typeof ITEM!=='undefined'&&ITEM.act&&ITEM.act.wing&&state==='shell'){ const mx=s.x||0, my=s.y||0; GPFLY=(mx||my)?{x:ball.x+mx*320,y:ball.y+my*320}:null; } else GPFLY=null;
  // 같은 프레임에 조준과 취소가 함께 들어와도 새 누름을 만들지 않는다.
  if(E.b&&(E.a||GP.held)){
    if(press&&press.fixed) cancelPress();
    GP.held=false; return;
  }
  if(E.a){ audioInit(); gpTip(); if(state==='trapped'){ startTrapBreak(); return; } if(!press){ __g.hold(f.x+GP.off); pressStart(); GP.held=!!press; } }
  if(GP.held&&press&&press.fixed){ press.wx=f.x+GP.off; if(!s.a){ const p=press; press=null; pressStop(); GP.held=false; const dn=doRelease(p); if(dn>0.12){ sndPong(dn); vib(Math.round(6+dn*14)); if(dn>0.45) stats.launched=true; } } } else if(!s.a) GP.held=false;
  if(E.x2){ if(state==='shell'){ if(LV.burst) startSelfBurst(); else { ball.sq=0.9; sndSquish(0.7); setFace('happy',0.7); } } else if(state==='trapped') startTrapBreak(); }
};
// 날개 목표: 스틱이 있으면 스틱, 아니면 손가락
{ const _wt=wingTarget; wingTarget=function(){ if(GPFLY) return GPFLY; return _wt(); }; }
{ const _st=stepPowerups; stepPowerups=function(dt){ if(GPFLY&&!press&&ITEM.act.wing&&state==='shell'){ const b=ball, T2={x:GPFLY.x,y:Math.max(GPFLY.y,gY(clamp(GPFLY.x,0,LEN))-700)}, dx=T2.x-b.x, dy=T2.y-b.y, d=Math.hypot(dx,dy)||1, sp=Math.min(760,d*3.2), k=Math.min(1,dt*5);
      let tvy=dy/d*sp; if(gY(b.x)-b.y>700&&tvy<0) tvy=0; b.vx+=(dx/d*sp-b.vx)*k; b.vy+=(tvy-b.vy)*k-G*dt; } _st(dt); }; }

// 장치에 맞는 조작 안내
const TIPS={pad:{en:'A: hold and release to launch  /  Stick: direction and angle  /  B: cancel  /  X: pop shell',ko:'A: 누르고 떼서 쏘기  /  스틱: 방향과 각도  /  B: 취소  /  X: 껍질 깨기'},
  key:{en:'Space: hold and release to launch  /  Arrows: direction and angle  /  Backspace: cancel  /  X: pop shell',ko:'스페이스: 누르고 떼서 쏘기  /  방향키: 방향과 각도  /  백스페이스: 취소  /  X: 껍질 깨기'}};
// 1-1에서는 아직 쓸 수 없는 조작을 보여 주지 않는다: 누르고 떼기만. 1-2부터 전체 안내를 한 번 더 보여 준다
const TIPS1={pad:{en:'A: hold and release to launch',ko:'A: 누르고 떼서 쏘기'},key:{en:'Space: hold and release to launch',ko:'스페이스: 누르고 떼서 쏘기'}};
gpTip=function(){ const basic=!LV||LV.id==='s11', lv=basic?'basic':'full'; GP.tips=GP.tips||{}; const tipKey=lv+'-'+DEV.last; if(GP.tips[tipKey]) return; if(DEV.last!=='pad'&&DEV.last!=='key') return; const T3=(basic?TIPS1:TIPS)[DEV.last==='pad'?'pad':'key']; GP.tips[tipKey]=true; GP.tipped=true; const old=document.getElementById('gptip'); if(old) old.remove(); const d=document.createElement('div'); d.id='gptip'; d.textContent=T3[LANG]||T3.en; document.body.appendChild(d); setTimeout(()=>{ d.style.opacity=0; setTimeout(()=>d.remove(),600); },5200); };
// 버튼 이름: 장치마다
function btnName(k){ const pad={pop:'X',launch:'A'}, key={pop:'X',launch:LANG==='ko'?'스페이스':'Space'}; return DEV.last==='pad'?pad[k]:key[k]; }
function isPadOrKey(){ return DEV.last==='pad'||DEV.last==='key'; }

// 조준 표시: 방향 화살표와 각도선(예측 궤적이 같이 그려진다)
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); if(!GP.used||!isPadOrKey()||titleOn||stage.cleared||state!=='shell'||GP.held) return; const b=ball, kv=kickOf(b.x,b.x+GP.off,DMAX), a=Math.atan2(kv[1],kv[0]);
  ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(a); ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=4; ctx.setLineDash([8,8]); ctx.lineDashOffset=-T*40; ctx.beginPath(); ctx.moveTo(b.r+6,0); ctx.lineTo(b.r+70,0); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='rgba(255,255,255,.9)'; ctx.beginPath(); ctx.moveTo(b.r+82,0); ctx.lineTo(b.r+66,-9); ctx.lineTo(b.r+66,9); ctx.fill(); ctx.restore(); }; })(drawMechFront);
// 시작 화면: 'TAP TO START' 글씨가 재생 버튼과 겹쳐서 하나로 합친다. 버튼이 숨 쉬듯 커졌다 작아지고, 화면 어디를 눌러도 시작하는 건 그대로
{ const st=document.createElement('style'); st.textContent='#title .ttap{display:none!important} #bS11{animation:playPulse 1.6s ease-in-out infinite} @keyframes playPulse{50%{transform:scale(1.08)}}'; document.head.appendChild(st); }
