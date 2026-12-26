// ════════ 무지개의 날기: 달려서 뛰고, 파닥여 오른다 ════════
// 누르면 활공, 떼면 급강하였는데 손을 떼는 순간 떨어져서 기대와 달랐다(2026-12-26). 누구나 아는 방식으로 바꾸었다
//  달리다가 뛰면  날갯짓 힘(FLY.max초)이 찬다. 공중에서 톡톡 누르거나 꾹 누르고 있으면 파닥이며 떠오른다. 누른 쪽으로 나아간다
//  힘은 첫 날갯짓부터 시간으로 닳는다(누르는 방식과 상관없다. 톡톡 누르면 닳지 않아 판을 통째로 건너뛰던 것을 막는다)
//  힘이 다하거나 천천히 뛰었으면  오르지는 못하고, 파닥이며 천천히 내려온다. 손을 떼면 보통처럼 떨어진다(내리꽂지 않는다)
'use strict';
const FLY={run:430,max:2.6,beat:0.24,up:-430,slow:120,ceil:640};
Object.assign(I18N.ko,{glideHint:'달리다가 뛰고, 공중에서 톡톡 누르면 날아올라!'}); Object.assign(I18N.en,{glideHint:'Run, jump, then tap in the air to flap up!'});
Object.assign(TRAIT.rainbow,{name:{en:'Flap and fly',ko:'날갯짓'},desc:{en:'Run and jump, then tap or hold in the air to flap up. When tired, it floats down slowly.',ko:'달리다가 뛰어서 공중에서 톡톡 누르면 파닥파닥 날아오른다. 지치면 천천히 내려온다.'}});
const flying=()=>COMPID==='rainbow'&&state==='shell'&&!puActive('wing')&&!RD.on;
stepBall=(function(_s){ return function(dt){ const b=ball, was=shellStanding(b), v=Math.abs(b.vx); _s.apply(this,arguments); if(!flying()){ b.fly=0; return; } b.flapT=Math.max(0,(b.flapT||0)-dt);
  if(shellStanding(b)||b.cling){ b.fly=0; b.flyMax=0; b.flew=null; return; } if(was){ b.fly=b.flyMax=v>FLY.run?FLY.max:0; b.flew=press; b.flapped=false; }
  if(b.flapped&&b.fly>0) b.fly=Math.max(0,b.fly-dt);
  if(!press||b.gT<0.1||press.buffered) return; const fresh=b.flew!==press; b.flew=press; if(updraftAt(b.x,b.y)) return; const s=Math.sign(press.wx-b.x)||1; if(Math.abs(press.wx-b.x)>40) b.vx+=clamp(s*520-b.vx,-900*dt,900*dt);
  b.flapped=true; if(fresh||b.flapT<=0){ b.flapT=FLY.beat; const can=b.fly>0&&gY(b.x)-b.y<FLY.ceil; if(can) b.vy=Math.min(b.vy,FLY.up); b.sq=0.22; sndAt(b.x,()=>{ if(AC) noise(AC.currentTime,0.09,'bandpass',can?900:600,0.9,can?0.16:0.09); }); vib(6); for(let i=0;i<4;i++) parts.push({x:b.x+(i%2?1:-1)*b.r*1.1,y:b.y+rnd(-6,10),vx:(i%2?1:-1)*rnd(30,90),vy:rnd(60,150),life:0.4,max:0.4,col:PCOL[i],size:rnd(4,8)}); hintOnce('glide',tr('glideHint')); }
  if(b.vy>FLY.slow) b.vy=FLY.slow; }; })(stepBall);
// 남은 힘: 몸 위의 무지개 활이 줄어든다
drawBall=(function(_d){ return function(){ const r=_d.apply(this,arguments), b=ball; if(ctx!==SKATE_CTX||titleOn||!(b.fly>0)||!flying()) return r; const k=b.fly/FLY.max; ctx.save(); ctx.lineCap='round'; for(let i=0;i<4;i++){ ctx.strokeStyle=['#ff7f9c','#ffc14d','#5fcf93','#5aa9ff'][i]; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(b.x,b.y,b.r*1.45+18-i*5,-Math.PI/2-0.95*k,-Math.PI/2+0.95*k); ctx.stroke(); } ctx.restore(); return r; }; })(drawBall);
