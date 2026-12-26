// ════════ 쓰러진 값: 반짝이를 흘린다 ════════
// 목숨 숫자는 없다. 대신 모은 반짝이가 목숨 노릇을 한다.
//  쓰러지면     반짝이 SPILL개를 그 자리에 흘리고 가까운 샘이나 깃발에서 다시 시작한다. 흘린 것은 사라지지 않고 기다리므로 가서 주우면 되찾는다
//  빈손이면     반짝이가 하나도 없을 때 쓰러지면 그 판을 처음부터 한다. 되살아날 때 빈손이면 미리 알려 준다
// 1-1, 연습, 보너스, 보스 판에는 쓰지 않는다. 같은 자리에서 자꾸 지면 돕는 장치(danger.js)는 처음부터 다시 해도 그대로 이어진다
'use strict';
const SPILL=5, SPL={again:false,safe:0,n:0,empty:false};
Object.assign(I18N.ko,{spillN:n=>'반짝이 '+n+'개를 흘렸어. 가서 줍자!',spill0:'빈손이야! 또 쓰러지면 처음부터',spillAgain:'반짝이가 없어서 처음부터!'});
Object.assign(I18N.en,{spillN:n=>'You dropped '+n+'. Go pick them up!',spill0:'Nothing left! Fall again and the stage restarts',spillAgain:'No sparkles left. From the start!'});
loadLevel=(function(_l){ return function(){ Object.assign(SPL,{again:false,safe:0,n:0,empty:false}); return _l.apply(this,arguments); }; })(loadLevel);
const spillOn=()=>!!LV&&/^s\d\d$/.test(LV.id)&&LV.id!=='s11';
// 마지막으로 단단히 디딘 자리: 구덩이에 떨어져도 여기에 흘린다
function spillSafe(){ const f=focus(); if(state!=='shell'&&state!=='flesh'||typeof RD!=='undefined'&&RD.on) return; const x=f.x; if(Math.abs(f.y+(f.r||24)-gY(x))>40||gY(x)>2600||PITS.some(p=>x>p.a-90&&x<p.b+60)||COLL.some(C=>x>C.a-60&&x<C.b+60)) return; SPL.safe=x; }
deathStart=(function(_d){ return function(){ const r=_d.apply(this,arguments); if(!spillOn()||!respawn) return r; const flesh=respawn.keep==null, have=flesh?(stage.lastSize||1):respawn.keep;   /* 말랑이로 쓰러졌으면 껍질이 깨질 때 갖고 있던 만큼으로 센다 */
  if(have<=(flesh?2:1)){ SPL.again=true; return r; }
  const n=Math.min(SPILL,have-1), x0=SPL.safe||DEATH.x; respawn.keep=have-n; SPL.n=n; SPL.empty=respawn.keep<=1;
  for(let i=0;i<n;i++){ const x=clamp(x0-150+i*300/Math.max(1,n-1),80,LEN-80), ok=!PITS.some(p=>x>p.a-24&&x<p.b+24)?x:x0-i*16; pickups.push({x:DEATH.x,y:DEATH.y,home:[ok,58+(i%2)*34],ph:i*1.3,t:0,alive:true,free:false,spill:true,fly:0,fx:DEATH.x,fy:DEATH.y}); }
  if(AC) [9,7,5,4,2].slice(0,n).forEach((q,i)=>tuned('fx_glock',q,0.25+i*0.07,0.13)); return r; }; })(deathStart);
// 흘린 반짝이는 쓰러진 자리에서 포물선을 그리며 흩어진 뒤 제자리에 뜬다
stepPickups=(function(_s){ return function(dt){ _s.apply(this,arguments); spillSafe(); for(const p of pickups) if(p.spill&&p.alive&&p.fly<1){ p.fly=Math.min(1,p.fly+dt*1.5); const u=p.fly, tx=p.home[0], ty=gY(tx)-p.home[1]; p.x=lerp(p.fx,tx,u); p.y=lerp(p.fy,ty,u*u)-Math.sin(u*Math.PI)*130; if(p.fly>=1) p.x=tx; } }; })(stepPickups);
stepRespawn=(function(_s){ return function(dt){ if(SPL.again&&respawn&&respawn.t+dt>=0.55) return; const r=_s.apply(this,arguments); if(!respawn&&SPL.n){ if(SPL.empty) showNote(tr('spill0'),2600); else hintOnce('spill',tr('spillN',SPL.n)); SPL.n=0; } return r; }; })(stepRespawn);
// 처음부터: 물리 한 걸음이 다 끝난 뒤에 판을 새로 연다
step=(function(_s){ return function(){ _s.apply(this,arguments); if(SPL.again&&state==='respawn'&&respawn&&respawn.t>=0.5){ const id=LV.id; startLevel(id); runLater(0.5,()=>{ bubble(tr('spillAgain'),2.4); setFace('worried',1.2); }); } }; })(step);
// 흘린 자리: 멀리서도 보이게 옅은 빛 기둥
drawMechBack=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); for(const p of pickups){ if(!p.spill||!p.alive||p.x<x0-60||p.x>x1+60) continue; const y=gY(p.x), g=ctx.createLinearGradient(0,y,0,y-190); g.addColorStop(0,'rgba(255,226,120,'+(0.34+0.14*PULSE)+')'); g.addColorStop(1,'rgba(255,226,120,0)'); ctx.fillStyle=g; ctx.fillRect(p.x-13,y-190,26,190); ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.sin(T*2.4+p.ph)*0.25); ctx.lineJoin='round'; star5(ctx,0,0,23,10.5); ctx.strokeStyle='#fff'; ctx.lineWidth=9; ctx.stroke(); ctx.strokeStyle=M_INK; ctx.lineWidth=4; ctx.stroke(); ctx.fillStyle='#ffd23f'; ctx.fill(); ctx.restore(); } }; })(drawMechBack);
