// ════════ 보스의 약점과 위험을 같은 말로 보여 주기 ════════
// 조준 예측과 같은 판정(part.can)을 써서, 지금 치면 깨지는 부위에는 금빛 과녁이 돌고, 닿으면 다치는 부위는 붉게 깜빡인다.
// 막혀 있는 부위에는 아무것도 그리지 않는다. 일반 적의 색 규칙(초록 깨짐, 빨강 다침)과 같다.
'use strict';
const BUI={seen:new WeakMap()};
function partState(o){ if(!o.can) return null; try{ /* 세게, 정면으로, 돌진해서 칠 때를 가정한다(충분히 세게 치면 열리는 부위를 보여 준다). 실제 조준 예측은 play.js hitVerdict가 같은 can을 실제 속도로 부른다 */ const r=o.can(99999,{nx:0,ny:1},Object.assign({},ball,{vx:0,vy:-2000,dash:true}),99999); return r; }catch(_){ return null; } }
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); if(!LV||!LV.boss||state!=='shell'&&state!=='flesh') return;
  for(const o of waxes){ if(!o.alive||!o.can||o.x<x0-200||o.x>x1+200) continue; const st=partState(o); if(st!=='ok'&&st!=='hurt') continue;
    const r=(o.round?o.r:Math.max(o.w||0,o.h||0)/2)+14, p=0.5+0.5*Math.sin(T*6);
    // 약점이 새로 열리면 짧게 반짝 소리
    const was=BUI.seen.get(o); if(st==='ok'&&was!=='ok'){ if(AC) bell(9,AC.currentTime,0.08); sparkle(o.x,o.y,6); } BUI.seen.set(o,st);
    ctx.save(); ctx.translate(o.x,o.y);
    if(st==='ok'){ ctx.strokeStyle='rgba(255,214,90,'+(0.6+0.35*p)+')'; ctx.lineWidth=6; ctx.lineCap='round';
      for(let i=0;i<3;i++){ const a=T*2.4+i*TAU/3; ctx.beginPath(); ctx.arc(0,0,r+p*6,a,a+0.8); ctx.stroke(); }
      ctx.fillStyle='rgba(255,240,170,.9)'; for(let i=0;i<4;i++){ const a=-T*3+i*Math.PI/2; ctx.beginPath(); ctx.arc(Math.cos(a)*(r+16),Math.sin(a)*(r+16),3.5,0,TAU); ctx.fill(); } }
    else { ctx.strokeStyle='rgba(236,80,90,'+(0.35+0.45*p)+')'; ctx.lineWidth=5; ctx.setLineDash([10,8]); ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore(); } }; })(drawMechFront);
