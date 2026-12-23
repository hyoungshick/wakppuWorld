// ════════ 왁스샘의 규칙: 언제, 어떻게 왁스를 입혀 주는가 ════════
// 샘물에 몸을 담그면 바로 입는다. 샘 위를 날아 지나가면 샘이 알아보고 왁스 물줄기를 뿜어 올려 감싸 준다.
// 껍질은 물줄기가 몸에 닿는 순간에 생긴다(허공에서 저절로 생기지 않는다).
// 한 샘이 해 주는 일: 속살에 껍질 입히기나 금 고치기는 통틀어 한 번(그 뒤 흐려진다), 벗겨진 겉왁스 다시 입히기는 따로 한 번.
// 친구 샘(s.comp)은 그 친구로 바꿔 준다. 샘에 관한 판정은 모두 이 파일을 지난다.
'use strict';
const SPOUT={jet:null,W:50,H:320,D:0.26};
const inBowl=(q,s)=>Math.abs(q.x-s.x)<SPOUT.W&&(q.y+q.r>springY(s)-34);
const overBowl=(q,s)=>Math.abs(q.x-s.x)<SPOUT.W&&q.y>springY(s)-SPOUT.H;
// 지금 이 샘이 이 몸에 해 줄 일
function springJob(s){ const b=ball;
  if(state==='flesh') return s.used?'':'coat';
  if(state!=='shell') return '';
  if(s.comp&&s.comp!==COMPID) return 'comp';
  if(s.rescue||s.used) return '';
  if(b.cracks>0) return T-healT>1.5?'heal':'';
  return !s.oc&&overcoatOn()&&!overN()&&T-(b.overT??-9)>1.2?'over':''; }
function springDo(s,job){ const b=ball;
  if(job==='comp'){ setComp(s.comp,true); return; }
  if(job==='over'){ s.oc=true; giveOvercoat(); return; }
  if(job==='heal'){ s.used=true; healT=T; b.cracks=0; b.crk=[]; hudT=T; sparkle(b.x,b.y,10); sndCoat(); vib(14); setFace('proud',1.2); return; }
  // 공중에서 껍질을 입는다: 날던 자리와 빠르기를 그대로 이어 간다
  const f=focus(), m=curSize(), x=f.x, y=f.y, vx=f.vx, vy=f.vy; s.used=true; if(s.comp) setComp(s.comp,true); toShell(x,m); b.y=Math.min(b.y,y); b.vx=vx; b.vy=Math.min(vy,-120); }
function springJet(s,job){ SPOUT.jet={s,job,t:0,hit:false,hx:s.x,hy:springY(s)}; if(AC){ const q=AC.currentTime; tone(q,0.24,'sine',260,820,0.09); noise(q,0.22,'bandpass',1500,0.8,0.09); }
  for(let i=0;i<10;i++) parts.push({x:s.x+rnd(-26,26),y:springY(s)-10,vx:rnd(-110,110),vy:rnd(-330,-120),life:0.6,max:0.6,col:i%2?'#ffe2a0':'#fff6dc',size:rnd(4,7),g:900,goo:true}); }
function springMeet(q){ for(const s of springs){ if(!overBowl(q,s)) continue; const job=springJob(s); if(!job) continue;
    if(inBowl(q,s)||q.on){ if(job==='coat'){ s.used=true; state='reshell'; reshell={sp:s,t:0}; SPOUT.jet=null; return true; } springDo(s,job); return false; }
    if(!SPOUT.jet||SPOUT.jet.hit){ springJet(s,job); return false; } }
  return false; }
function springShell(b){ springMeet(b); }
function springFlesh(){ for(const q of drops) if(springMeet(q)) return true; return false; }
step=(function(_s){ return function(dt){ _s(dt); const J=SPOUT.jet; if(!J) return; J.t+=dt; const f=focus();
  if(J.hit){ if(J.t>0.3) SPOUT.jet=null; return; }
  if(state!=='shell'&&state!=='flesh'){ SPOUT.jet=null; return; }
  J.hx=f.x; J.hy=f.y; if(J.t<SPOUT.D) return;
  const job=springJob(J.s); if(job) springDo(J.s,job); J.hit=true; J.t=0; }; })(step);
loadLevel=(function(_l){ return function(){ SPOUT.jet=null; return _l.apply(this,arguments); }; })(loadLevel);
// 물줄기: 그릇에서 솟아 몸을 따라가 닿고, 닿은 뒤에는 아래부터 끊겨 떨어진다
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); const J=SPOUT.jet; if(!J) return; const y0=springY(J.s)-8, x=J.s.x, e=J.hit?1:Math.min(1,J.t/SPOUT.D), k=e*(2-e), cut=J.hit?Math.min(1,J.t/0.3):0, tx=J.hx, ty=J.hy, cx=x+(tx-x)*0.12, cy=Math.min(ty,y0)-46, P=[];
  for(let i=0;i<=22;i++){ const u=cut+(1-cut)*i/22, v=u*k; P.push([(1-v)*(1-v)*x+2*v*(1-v)*cx+v*v*tx+Math.sin(v*9-T*16)*4*v,(1-v)*(1-v)*y0+2*v*(1-v)*cy+v*v*ty]); }
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.globalAlpha=1-cut*0.8;
  for(const [c,w] of [['rgba(214,138,62,.85)',19],['rgba(255,214,138,.98)',14],['rgba(255,250,228,.95)',5]]){ ctx.strokeStyle=c; ctx.lineWidth=w*(1-cut*0.6); ctx.beginPath(); P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); }
  const h=P[P.length-1], R=(state==='shell'?ball.r:20)*(J.hit?1.1+cut*0.5:0.55); ctx.strokeStyle='rgba(255,226,160,.95)'; ctx.lineWidth=7*(1-cut); if(J.hit&&cut<1){ ctx.beginPath(); ctx.arc(focus().x,focus().y,R,0,TAU); ctx.stroke(); } else { ctx.fillStyle='#ffe2a0'; ctx.beginPath(); ctx.arc(h[0],h[1],11,0,TAU); ctx.fill(); }
  ctx.restore(); }; })(drawMechFront);
