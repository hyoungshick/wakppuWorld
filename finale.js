// ════════ 마지막 한 번: 내 껍질을 직접 깨는 장면 ════════
// 모든 왁스 겹이 깨지고 작은 불꽃만 남으면, 음악이 잦아들고 화면이 어두워지며 왁뿌볼과 불꽃만 비춘다.
// 껍질의 금이 희미하게 빛나고, 지금 쓰는 장치에 맞는 버튼이 천천히 떠오른다. 껍질을 깨면 음악이 다시 차오른다.
'use strict';
const FIN={on:false,t:0,done:false};
// 판을 나갈 때에는 성공 효과음을 내지 않고 음악과 화면만 원래대로 돌린다.
function resetFinale(){
  if(FIN.on&&AC&&mus){
    mus.gain.cancelScheduledValues(AC.currentTime);
    mus.gain.setTargetAtTime(0.55,AC.currentTime,0.25);
  }
  FIN.on=false; FIN.done=false; FIN.t=0;
}
resetMech=(function(reset){ return function(){ resetFinale(); return reset(); }; })(resetMech);
openMap=(function(open){ return function(...args){ resetFinale(); return open(...args); }; })(openMap);
toTitle=(function(show){ return function(){ resetFinale(); return show(); }; })(toTitle);
function finaleWait(){ const B=MECH.boss; return LV&&LV.id==='b5'&&B&&B.phase==='wait'; }
stepMech=(function(_s){ return function(dt){ _s(dt); const on=finaleWait()&&state==='shell';
  if(on&&!FIN.on){ FIN.on=true; FIN.t=0; if(AC&&mus) mus.gain.setTargetAtTime(0.08,AC.currentTime,0.8); }
  if(FIN.on){ FIN.t+=dt; if(!on){ FIN.on=false; FIN.done=true; if(AC&&mus){ mus.gain.cancelScheduledValues(AC.currentTime); mus.gain.setTargetAtTime(0.6,AC.currentTime,0.25); const t=AC.currentTime; [0,4,7,9,12,16].forEach((n,i)=>bell(n,t+i*0.09,0.13)); } } } }; })(stepMech);
// 금이 빛나는 껍질
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); if(!FIN.on||titleOn||!finaleWait()) return; const b=ball, k=Math.min(1,FIN.t/2), p=0.5+0.5*Math.sin(T*3);
  ctx.save(); ctx.translate(b.x,b.y); ctx.strokeStyle='rgba(255,214,120,'+(0.35+0.5*p)*k+')'; ctx.lineWidth=4; ctx.lineJoin='round'; ctx.shadowColor='rgba(255,200,100,.9)'; ctx.shadowBlur=14*k;
  ctx.beginPath(); ctx.moveTo(b.r*0.2,-b.r*0.98); ctx.lineTo(b.r*0.05,-b.r*0.6); ctx.lineTo(b.r*0.3,-b.r*0.4); ctx.lineTo(b.r*0.1,-b.r*0.1); ctx.stroke(); ctx.restore(); }; })(drawMechFront);
// 화면: 어두운 막과 두 개의 빛(왁뿌볼, 불꽃), 그리고 장치에 맞는 버튼
drawMechScreen=(function(_d){ return function(){ _d(); if(!FIN.on||titleOn||!finaleWait()) return; const k=Math.min(1,FIN.t/2.5), B=MECH.boss;
  const [bx,by]=w2s(ball.x,ball.y), [fx,fy]=w2s(candleTip(B).x,candleTip(B).y);
  // 어두운 막에 구멍 두 개: 따로 그린 다음 한 번에 얹는다(본 캔버스에서 바로 지우면 바탕이 하얗게 비친다)
  const oc=FIN.oc||(FIN.oc=document.createElement('canvas')); if(oc.width!==Math.ceil(W)||oc.height!==Math.ceil(H)){ oc.width=Math.ceil(W); oc.height=Math.ceil(H); }
  const c2=oc.getContext('2d'); c2.globalCompositeOperation='source-over'; c2.clearRect(0,0,oc.width,oc.height); c2.fillStyle='rgba(30,18,40,'+(0.6*k)+')'; c2.fillRect(0,0,oc.width,oc.height); c2.globalCompositeOperation='destination-out';
  for(const [x,y,r] of [[bx,by,130],[fx,fy,100]]){ const g=c2.createRadialGradient(x,y,r*0.35,x,y,r); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)'); c2.fillStyle=g; c2.beginPath(); c2.arc(x,y,r,0,TAU); c2.fill(); }
  ctx.save(); ctx.drawImage(oc,0,0,W,H);
  ctx.restore();
  // 버튼은 2.5초 뒤부터 천천히
  const a=clamp((FIN.t-2.5)/1.5,0,1); if(a<=0) return; const y=by-ball.r*S*cam.z-70+Math.sin(T*2.5)*5, dev=(typeof DEV!=='undefined'?DEV.last:'touch');
  ctx.save(); ctx.globalAlpha=a; ctx.translate(bx,y);
  if(dev==='pad'||dev==='key'){ const lab=dev==='pad'?'X':'X'; ctx.fillStyle=dev==='pad'?'#4f7fd9':'#fffaf2'; if(dev==='pad'){ ctx.beginPath(); ctx.arc(0,0,26,0,TAU); ctx.fill(); } else { rr(-26,-24,52,48,10); ctx.fill(); }
    ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=3; if(dev==='pad'){ ctx.beginPath(); ctx.arc(0,0,26,0,TAU); ctx.stroke(); } else { rr(-26,-24,52,48,10); ctx.strokeStyle='#5d4a40'; ctx.stroke(); }
    ctx.fillStyle=dev==='pad'?'#fff':'#5d4a40'; ctx.font='900 24px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(lab,0,1); }
  else { const tap=(T*1.4)%1, dy=tap<0.3?tap*30:(1-tap)*12; ctx.fillStyle='#fffaf2'; ctx.strokeStyle='#5d4a40'; ctx.lineWidth=3; ctx.beginPath(); rr(-9,-30+dy,18,38,9); ctx.fill(); ctx.stroke();
    if(tap<0.3){ ctx.strokeStyle='rgba(255,214,120,.9)'; ctx.beginPath(); ctx.arc(0,14,20+tap*40,0,TAU); ctx.stroke(); } }
  ctx.restore(); }; })(drawMechScreen);
