// ════════ 살아 있는 세상: 노래하는 길가 생물, 얼굴 있는 하늘, 쫀득한 변형, 선명한 색 ════════
// 로코로코의 원칙(캐릭터는 따라 하지 않는다): 단순한 덩어리, 쨍한 단색, 점 눈 두 개, 세상 모든 것이 반응한다.
'use strict';
// ───────── 1. 길가 노래꾼: 월드마다 다른 작은 생물. 지나가면 튀어 오르며 한 음씩 노래하고, 빠르게 이어 지나가면 음계가 올라간다
const SINGER={1:{body:'#ff5a7a',stem:'#3fb56b',kind:'bud'},2:{body:'#6fd14f',stem:'#2f9a55',kind:'frog'},3:{body:'#4fb6ff',stem:'#7fd6ff',kind:'drop'},4:{body:'#ff8a3d',stem:'#fff1d6',kind:'shroom'},5:{body:'#a46bff',stem:'#ffcf4a',kind:'note'}};
let SINGERS=[], SINGC={n:0,t:-9};
function placeSingers(){ SINGERS=[]; if(!LV||LV.boss||!LEN) return; const R=rngOf('sing'+LV.id); let x=500;
  while(x<LEN-500){ x+=320+R()*520; const busy=rocks.some(k=>x>k.x-80&&x<k.x+(k.w||0)+80&&k.h<1400)||waxes.some(o=>o.alive&&!o.float&&Math.abs(o.x-x)<90)||returnSpots().some(s=>Math.abs(s.x-x)<110)||Math.abs(gY(x-30)-gY(x+30))>26;
    if(busy) continue; const n=1+(R()<0.35?1:0)+(R()<0.15?1:0); for(let i=0;i<n;i++) SINGERS.push({x:x+i*62,s:1.2+R()*0.6,ph:R()*TAU,pop:0,sung:-9,col:R()<0.2?1:0}); } }
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); placeSingers(); }; }
function stepSingers(dt){ const f=focus(), sp=Math.hypot(f.vx||0,f.vy||0);
  for(const s of SINGERS){ s.pop+=(0-s.pop)*Math.min(1,dt*6); if(Math.abs(s.x-f.x)<70&&T-s.sung>1.2&&(state==='shell'||state==='flesh')){ s.sung=T; s.pop=1;
      // 빠르게 이어 지나가면 다음 음, 멈칫하면 처음 음으로
      SINGC.n=T-SINGC.t<1.1?SINGC.n+1:0; SINGC.t=T; const deg=[0,2,4,5,7,9,11,12,14,16][Math.min(9,SINGC.n)]; if(AC) bell(deg,qt(),0.09+Math.min(0.06,sp/12000));
      parts.push({x:s.x,y:gY(s.x)-46*s.s,vx:rnd(-30,30),vy:-120,life:0.9,max:0.9,col:SINGER[LV.world||1].body,size:7,note:true,g:-40}); } } }
function drawSingers(x0,x1){ const W0=SINGER[(LV&&LV.world)||1]; const f=focus();
  for(const s of SINGERS){ if(s.x<x0-60||s.x>x1+60) continue; const gy=gY(s.x), sc=s.s, near=clamp(1-Math.abs(s.x-f.x)/300,0,1), sway=Math.sin(T*2.2+s.ph)*0.12+(f.x>s.x?-1:1)*near*0.08;
    const stretch=1+s.pop*0.55, h=34*sc*stretch, col=s.col?'#ffd23f':W0.body; ctx.save(); ctx.translate(s.x,gy+2); ctx.rotate(sway);
    // 줄기
    ctx.strokeStyle=W0.stem; ctx.lineWidth=5*sc; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-6*sc,-h*0.5,0,-h); ctx.stroke();
    ctx.fillStyle=W0.stem; ctx.beginPath(); ctx.ellipse(-9*sc,-h*0.35,8*sc,3.5*sc,-0.5,0,TAU); ctx.ellipse(9*sc,-h*0.5,8*sc,3.5*sc,0.5,0,TAU); ctx.fill();
    // 머리: 단색 덩어리, 테두리 없음
    ctx.translate(0,-h); const r=15*sc*(1+s.pop*0.15), sq=1-s.pop*0.18; ctx.scale(1/sq,sq); ctx.fillStyle=col; ctx.beginPath();
    if(W0.kind==='bud'){ ctx.ellipse(0,-r*0.7,r,r*0.95,0,0,TAU); }
    else if(W0.kind==='frog'){ ctx.ellipse(0,-r*0.6,r*1.15,r*0.8,0,0,TAU); ctx.moveTo(-r*0.5,-r*1.2); ctx.arc(-r*0.5,-r*1.25,r*0.38,0,TAU); ctx.moveTo(r*0.88,-r*1.25); ctx.arc(r*0.5,-r*1.25,r*0.38,0,TAU); }
    else if(W0.kind==='drop'){ ctx.moveTo(0,-r*2.1); ctx.quadraticCurveTo(r*1.2,-r*0.6,0,0); ctx.quadraticCurveTo(-r*1.2,-r*0.6,0,-r*2.1); }
    else if(W0.kind==='shroom'){ ctx.ellipse(0,-r*0.9,r*1.3,r*0.85,0,Math.PI,TAU); ctx.lineTo(r*0.6,0); ctx.lineTo(-r*0.6,0); ctx.closePath(); }
    else { ctx.ellipse(0,-r*0.5,r,r*0.8,-0.3,0,TAU); ctx.rect(r*0.75,-r*2.4,r*0.22,r*1.9); }
    ctx.fill();
    if(W0.kind==='shroom'){ ctx.fillStyle='#fff6e6'; for(const [dx,dy,rr] of [[-0.6,-1.2,0.22],[0.45,-1.35,0.18],[0.05,-1.55,0.14]]){ ctx.beginPath(); ctx.arc(dx*r,dy*r,rr*r,0,TAU); ctx.fill(); } }
    // 얼굴: 점 눈 둘, 노래할 때 동그란 입
    const ey=W0.kind==='drop'?-r*0.75:W0.kind==='shroom'?-r*0.35:-r*0.7, blink=((T*0.4+s.ph)%1)>0.96;
    ctx.fillStyle='#2a1f2a'; for(const dx of [-r*0.32,r*0.32]){ ctx.beginPath(); if(blink) ctx.rect(dx-r*0.1,ey-1,r*0.2,2); else ctx.ellipse(dx,ey,r*0.1,r*0.14,0,0,TAU); ctx.fill(); }
    if(s.pop>0.15){ ctx.beginPath(); ctx.ellipse(0,ey+r*0.38,r*0.13*(0.6+s.pop),r*0.18*(0.6+s.pop),0,0,TAU); ctx.fill(); }
    ctx.restore(); } }
drawProps=(function(_d){ return function(x0,x1){ _d(x0,x1); if(LV&&!titleOn) drawSingers(x0,x1); }; })(drawProps);
step=(function(_s){ return function(dt){ _s(dt); if(LV&&!titleOn) stepSingers(dt); }; })(step);
// 음표 모양 조각
render=(function(_r){ return function(dt){ _r(dt); }; })(render);

// ───────── 2. 얼굴 있는 하늘: 월드마다 해나 달이 졸다가, 빠르게 달리면 눈을 뜨고 콤보가 쌓이면 웃는다
const SKYF={1:{c:'#ffd890',r:'#ffeabf'},2:{c:'#e6f5b4',r:'#f4fbd6'},3:{c:'#dcefff',r:'#ffffff'},4:{c:'#ffcf9c',r:'#ffe6c4'},5:{c:'#ece0ff',r:'#fff6cc'}};
drawBackdrop=(function(_d){ return function(k,hz){ _d(k,hz); if(!LV) return; const w=LV.world||1, C=SKYF[w], f=focus(), sp=Math.hypot(f.vx||0,f.vy||0);
    const R=Math.min(H*0.072,42), x=W*0.3-(LEN?cam.x/LEN:0)*W*0.05, y=H*0.31+Math.sin(T*0.6)*4;   // 해는 왼쪽 위, 큰 초는 오른쪽 끝. 서로 겹치지 않는다. 주인공보다 눈에 띄지 않게 작고 옅게
    ctx.save(); ctx.translate(x,y); if(typeof glowAt==='function') glowAt(0,0,R*4,R*4,'255,248,220',0.75);
    ctx.fillStyle=C.r; ctx.globalAlpha=0.9; for(let i=0;i<10;i++){ const a=i/10*TAU+T*0.15; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(R*1.32,0,R*0.26,R*0.13,0,0,TAU); ctx.fill(); ctx.restore(); }
    ctx.globalAlpha=1; ctx.fillStyle=C.c; ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.fill();
    const awake=sp>700||state==='flesh', happy=combo>=5&&comboT>0;
    ctx.fillStyle='#3a2430'; ctx.strokeStyle='#3a2430'; ctx.lineWidth=Math.max(2,R*0.06); ctx.lineCap='round';
    for(const dx of [-R*0.33,R*0.33]){ ctx.beginPath(); if(happy){ ctx.arc(dx,-R*0.05,R*0.12,Math.PI*1.1,Math.PI*1.9); ctx.stroke(); } else if(awake){ ctx.ellipse(dx,-R*0.08,R*0.07,R*0.11,0,0,TAU); ctx.fill(); } else { ctx.arc(dx,-R*0.1,R*0.12,0.15*Math.PI,0.85*Math.PI); ctx.stroke(); } }
    ctx.beginPath(); if(awake||happy){ ctx.ellipse(0,R*0.3,R*0.12,R*(happy?0.14:0.1),0,0,TAU); ctx.fill(); } else { ctx.arc(0,R*0.28,R*0.06,0,TAU); ctx.fill(); }
    ctx.fillStyle='rgba(255,120,120,.35)'; for(const dx of [-R*0.55,R*0.55]){ ctx.beginPath(); ctx.ellipse(dx,R*0.15,R*0.14,R*0.08,0,0,TAU); ctx.fill(); }
    if(!awake&&!happy){ ctx.fillStyle='rgba(58,36,48,.5)'; ctx.font='900 '+Math.round(R*0.3)+'px system-ui'; ctx.fillText('z',R*0.8,-R*0.7-Math.sin(T*2)*4); }
    ctx.restore(); }; })(drawBackdrop);

// ───────── 3. 쫀득한 변형: 공중에서는 날아가는 쪽으로 늘어나고, 떨어지면 납작
drawBall=(function(_db){ return function(dt){ const b=ball, sp=Math.hypot(b.vx,b.vy), J=typeof JEL!=='undefined'?JEL:{st:0,sa:0}, fly=!b.on&&sp>=350&&!RD.on, tg=fly?clamp((sp-350)/2200,0,0.16):0;
    J.st+=(tg-J.st)*(1-Math.exp(-(dt||0.016)*(tg>J.st?16:24))); if(fly) J.sa=Math.atan2(b.vy,b.vx); const s=J.st, a=J.sa; if(s<0.004) return _db(dt);   // 뜨고 내릴 때 늘어난 몸이 뚝 바뀌지 않는다
    ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(a); ctx.scale(1+s,1-s*0.8); ctx.rotate(-a); ctx.translate(-b.x,-b.y); try{ _db(dt); } finally{ ctx.restore(); } }; })(drawBall);

// ───────── 4. 선명한 색: 화면 전체 채도를 조금 올린다(그래픽 카드가 처리해 부담이 거의 없다)
{ const cvs=document.querySelector('canvas'); if(cvs) cvs.style.filter='saturate(1.22) contrast(1.04)'; }
