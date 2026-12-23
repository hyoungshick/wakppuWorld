// ════════ 보스의 약점과 위험을 같은 말로 보여 주기 ════════
// 조준 예측과 같은 판정(part.can)을 써서, 지금 치면 깨지는 부위에는 금빛 과녁이 돌고, 닿으면 다치는 부위는 붉게 깜빡인다.
// 막혀 있는 부위에는 아무것도 그리지 않는다. 일반 적의 색 규칙(초록 깨짐, 빨강 다침)과 같다.
'use strict';
const BUI={seen:new WeakMap()};
function partState(o){ if(o.markState) return o.markState(); if(!o.can) return null; try{ /* 세게, 정면으로, 돌진해서 칠 때를 가정한다(충분히 세게 치면 열리는 부위를 보여 준다). 실제 조준 예측은 play.js hitVerdict가 같은 can을 실제 속도로 부른다 */ const r=o.can(99999,{nx:0,ny:1},Object.assign({},ball,{vx:0,vy:-2000,dash:true}),99999); return r; }catch(_){ return null; } }
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); if(!LV||!LV.boss||state!=='shell'&&state!=='flesh') return;
  for(const o of waxes){ if(!o.alive||!o.can||o.x<x0-200||o.x>x1+200) continue; const st=partState(o); if(st!=='ok'&&st!=='hurt') continue;
    const r=(o.round?o.r:Math.max(o.w||0,o.h||0)/2)+14, p=0.5+0.5*Math.sin(T*6);
    // 약점이 새로 열리면 짧게 반짝 소리
    const was=BUI.seen.get(o); if(st==='ok'&&was!=='ok'){ if(AC) bell(9,AC.currentTime,0.08); sparkle(o.x,o.y,6); } BUI.seen.set(o,st);
    ctx.save(); ctx.translate(o.x,o.y);
    if(st==='ok'){ ctx.strokeStyle='rgba(255,214,90,'+(0.6+0.35*p)+')'; ctx.lineWidth=6; ctx.lineCap='round';
      for(let i=0;i<3;i++){ const a=T*2.4+i*TAU/3; ctx.beginPath(); ctx.arc(0,0,r+p*6,a,a+0.8); ctx.stroke(); }
      ctx.fillStyle='rgba(255,240,170,.9)'; for(let i=0;i<4;i++){ const a=-T*3+i*Math.PI/2; ctx.beginPath(); ctx.arc(Math.cos(a)*(r+16),Math.sin(a)*(r+16),3.5,0,TAU); ctx.fill(); } }
      if(st==='ok'){ const ay=-r-46-Math.abs(Math.sin(T*5))*16; ctx.fillStyle='#ffcf4a'; ctx.strokeStyle='#8a5a1c'; ctx.lineWidth=3; ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(-18,ay); ctx.lineTo(18,ay); ctx.lineTo(18,ay+14); ctx.lineTo(30,ay+14); ctx.lineTo(0,ay+42); ctx.lineTo(-30,ay+14); ctx.lineTo(-18,ay+14); ctx.closePath(); ctx.fill(); ctx.stroke(); }   // 여기를 쳐!
    else { ctx.strokeStyle='rgba(236,80,90,'+(0.35+0.45*p)+')'; ctx.lineWidth=5; ctx.setLineDash([10,8]); ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore(); } }; })(drawMechFront);
// 보스 체력바 아래: 지금 할 일 한 줄(보스가 hint를 주면)
Object.assign(I18N.ko,{b2Arms:'주먹이 땅에 박히면 그 주먹을 쳐!',b2Hit:'지금! 박힌 주먹을 세게 쳐!',b2Dodge:'뛰어오르면 피해! 내려앉으면 입이 열려',b2Core:'입이 열렸어! 배 속 핵을 쳐!'});
Object.assign(I18N.en,{b2Arms:'When a fist sticks in the ground, hit that fist!',b2Hit:'Now! Hit the stuck fist hard!',b2Dodge:'Dodge the jump! It opens its mouth when it lands',b2Core:'Mouth open! Hit the core inside!'});
drawBossHUD=(function(_h){ return function(u,Tp){ _h(u,Tp); const B=MECH.boss; if(!B||!B.hint||B.dead||stage.cleared) return; const k=B.hint(); if(!k) return; const txt=tr(k), go=k==='b2Hit'||k==='b2Core';
  ctx.save(); ctx.font='800 '+(13*u|0)+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; const w=ctx.measureText(txt).width+28*u, h=26*u, x=W/2-w/2; let y=Tp+44*u;
  try{ if(capEl&&+getComputedStyle(capEl).opacity>0.05){ const rc=capEl.getBoundingClientRect(); if(rc.height>0&&rc.bottom+6>y) y=rc.bottom+6; } }catch(_){ }   /* 이야기 자막이 떠 있으면 그 아래에 */
  TXR.hint={x:x-4,y:y-4,w:w+8,h:h+8};
  ctx.fillStyle=go?'rgba(255,214,90,.95)':'rgba(255,252,246,.92)'; ctx.strokeStyle=go?'#c98a1c':'rgba(122,90,58,.35)'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(x,y,w,h,h/2); ctx.fill(); ctx.stroke();
  ctx.fillStyle=go?'#6a3a08':'#7a5a3a'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(txt,W/2,y+h/2+1); ctx.restore(); }; })(drawBossHUD);

// 맞혔는데 안 들어갔을 때: 왜 안 들어갔는지 그 자리에 잠깐 띄운다(세기가 모자람 / 지금은 막혀 있음)
Object.assign(I18N.ko,{whyHard:'더 세게!',whyLow:'더 아래, 배를 쳐!',whyWait:'지금은 막혀 있어! 화살표를 쳐'});
Object.assign(I18N.en,{whyHard:'Harder!',whyLow:'Aim lower at the belly!',whyWait:'Blocked now! Hit the arrow'});
const WHY={list:[],t:-9};
function bossWhy(p,b,h,verdict){ if(!LV||!LV.boss||T-WHY.t<0.7) return; let st=verdict||'guard'; try{ if(!verdict&&p.can) st=p.can(bpJ(b,h),h,b,Math.hypot(b.vx,b.vy)); }catch(_){ }
  if(st==='ok'||st==='hurt') return; WHY.t=T; WHY.list.push({x:b.x-h.nx*b.r,y:b.y-h.ny*b.r-30,t:0,k:st==='high'?'whyLow':st==='weak'?'whyHard':'whyWait'}); if(WHY.list.length>3) WHY.list.shift(); }
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); for(let i=WHY.list.length-1;i>=0;i--){ const w=WHY.list[i]; w.t+=1/60; if(w.t>1.3){ WHY.list.splice(i,1); continue; }
    const a=Math.min(1,(1.3-w.t)*3), y=w.y-w.t*40; ctx.save(); ctx.globalAlpha=a; ctx.font='800 26px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    const txt=tr(w.k), tw=ctx.measureText(txt).width+26, at=textSpotW(w.x,y,tw,44); ctx.translate(at[0]-w.x,at[1]-y); ctx.fillStyle=w.k==='whyHard'?'rgba(255,236,170,.95)':'rgba(255,255,255,.95)'; ctx.strokeStyle='rgba(120,90,60,.5)'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(w.x-tw/2,y-20,tw,40,20); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#6a4a2a'; ctx.fillText(txt,w.x,y+1); ctx.restore(); } }; })(drawMechFront);
startLevel=(function(_s){ return function(){ WHY.list.length=0; WHY.t=-9; return _s.apply(this,arguments); }; })(startLevel);
