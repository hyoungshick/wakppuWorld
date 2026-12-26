// ════════ 무지개의 재주: 둥실 ════════
// 다섯 친구의 싸우는 법은 같다: 빠르게 들이받거나 위에서 밟는다. 다른 것은 움직이는 재주 하나뿐이다(반짝이 이중 점프, 또르 내려찍기, 쫀득이 벽 타기, 무지개 둥실)
//  공중에서 꾹 누르고 있으면 한 번 살짝 떠오른 뒤 무지개를 그리며 천천히 내려온다. 높이 오르거나 오래 날지는 못한다. 손을 떼면 보통처럼 떨어져 밟을 수 있다
//  땅에서 누르기 시작한 손가락은 세지 않는다(누른 땅이 꺼지며 잠깐 뜨는 것과 섞이지 않게)
//  떠 있는 동안은 느려서 금빛이 되지 않는다. 그대로 부딪히면 다른 친구처럼 다친다. 멀리 건너는 대신 약한 것이 값이다
// 꼬리를 돌려 때리고 파닥여 오르던 것은 이 친구만 따로 노는 데다 다른 게임의 캐릭터가 떠올라 없앴다(2026-12-26)
'use strict';
const FLOAT={puff:-300,slow:110,vx:430,rib:[]};
Object.assign(I18N.ko,{glideHint:'공중에서 꾹 누르면 둥실!'}); Object.assign(I18N.en,{glideHint:'Hold in the air to float!'});
{ const D={en:'Hold in the air to float down slowly on a rainbow. Let go to drop and stomp.',ko:'공중에서 꾹 누르면 무지개를 그리며 천천히 내려온다. 손을 떼면 떨어져 밟는다.'}; Object.assign(TRAIT.rainbow,{name:{en:'Rainbow float',ko:'둥실'},desc:D}); COMPS.rainbow.desc=D; SHOWTXT.rainbow=[L2('Hold in the air to float','공중에서 꾹 누르면 둥실 떠 있어')]; }
loadLevel=(function(_l){ return function(){ FLOAT.rib.length=0; return _l.apply(this,arguments); }; })(loadLevel);
stepBall=(function(_s){ return function(dt){ const b=ball; _s.apply(this,arguments); if(COMPID!=='rainbow'||state!=='shell'||puActive('wing')||RD.on) return;
  if(shellStanding(b)||b.cling){ b.puffed=false; b.glide=false; b.gndP=press; return; } if(!press||press===b.gndP||press.buffered||b.gT<0.1||updraftAt(b.x,b.y)) return;
  if(!b.puffed){ b.puffed=true; b.vy=Math.min(b.vy,FLOAT.puff); b.sq=-0.25; sndAt(b.x,()=>{ if(AC) noise(AC.currentTime,0.22,'bandpass',700,0.8,0.15); }); vib(8); for(let i=0;i<8;i++) parts.push({x:b.x+rnd(-b.r,b.r),y:b.y+b.r*0.8,vx:rnd(-70,70),vy:rnd(40,130),life:0.45,max:0.45,col:'rgba(255,255,255,.9)',size:rnd(6,12)}); hintOnce('glide',tr('glideHint')); }
  if(b.vy<0) return; b.glide=true; b.vy=Math.min(b.vy,FLOAT.slow); const s=Math.sign(press.wx-b.x)||1, d=Math.abs(press.wx-b.x); b.vx+=clamp((d>40?s*FLOAT.vx:0)-b.vx,-1100*dt,900*dt); }; })(stepBall);
// 지나간 자리에 남는 무지개
step=(function(_s){ return function(dt){ const r=_s.apply(this,arguments), R=FLOAT.rib; for(const p of R) p.t+=dt; while(R.length&&R[0].t>0.7) R.shift(); if(COMPID==='rainbow'&&state==='shell'&&ball.glide&&!ball.on) R.push({x:ball.x,y:ball.y,t:0}); return r; }; })(step);
drawBall=(function(_d){ return function(){ const R=FLOAT.rib; if(ctx===SKATE_CTX&&!titleOn&&R.length>2){ ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round'; for(let i=0;i<6;i++){ ctx.strokeStyle=['#ff7f9c','#ffb35c','#ffe066','#6fd69a','#6db3ff','#b48bff'][i]; ctx.lineWidth=ball.r*0.27; const y=(i-2.5)*ball.r*0.24; for(let q=4;q<R.length;q+=4){ const a=R[q-4], b=R[q]; if(Math.abs(b.x-a.x)>120) continue; ctx.globalAlpha=0.9*(1-b.t/0.7); ctx.beginPath(); ctx.moveTo(a.x,a.y+y); ctx.lineTo(b.x,b.y+y); ctx.stroke(); } } ctx.restore(); } return _d.apply(this,arguments); }; })(drawBall);
