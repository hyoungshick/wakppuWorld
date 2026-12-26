// ════════ 무지개 왁뿌볼: 깨면 피버 ════════
// 피버가 켜지는 까닭은 이것 하나뿐이다. 전에는 작은 게이지가 왁스, 박자, 묘기로 조금씩 차서 왜 켜졌는지 보이지 않았다(2026-12-26).
// 길 위에 큼직한 무지개 왁뿌볼이 놓여 있고, 껍질째 부딪쳐 깨면 바로 피버가 시작된다. 멀리서도 빛기둥이 보이고, 화면 위 길잡이 줄에도 무지개 점으로 찍힌다
// 한 판에 두 개(1-1과 연습 마당은 하나). 구덩이와 몬스터를 넘는 사이사이 숨이 트이는 자리다.
// 켜진 동안은 무적이고, 몬스터든 닿는 대로 부서진다. 무적은 이것 하나뿐이다. 피버 동안 왁스를 깨면 시간이 조금씩 늘어난다
'use strict';
const FBALLS=[], FB_R=62, FB_H=100;
Object.assign(I18N.ko,{fballHint:'무지개 왁뿌볼을 깨면 피버!'});
Object.assign(I18N.en,{fballHint:'Smash the rainbow ball: fever!'});
loadLevel=(function(_l){ return function(){ FBALLS.length=0; FV.call=null; return _l.apply(this,arguments); }; })(loadLevel);
function fballAdd(x){ FBALLS.push({x,y:gY(x)-FB_H,alive:true,t:0,ph:x*0.01}); }
function fballClear(x){ return !PITS.some(p=>x>p.a-260&&x<p.b+200)&&!onRideWay(x-140,x+140)&&!rockNear(x,190,200)&&!lockAt(x)&&!returnSpots().some(s=>Math.abs(s.x-x)<220)&&!waxes.some(o=>o.alive&&o.type!=='orb'&&!o.mini&&Math.abs(o.x-x)<150+(o.w||0)/2)&&!MECH.keys.some(k=>Math.abs(k.x-x)<k.w/2+120)&&Math.abs(gY(x+60)-gY(x-60))<70; }
function placeFballs(){ FBALLS.length=0; if(!LV||LV.boss||LV.bonus||LV.id==='play'||!LV.exit) return; if(LV.id==='tut'){ fballAdd(PRAC.beat[1]-250); return; }
  if(!/^s\d\d$/.test(LV.id)) return; const L=LV.exit-LV.start;
  const Q=LV.id==='s11'?[0.6]:[0.32,0.7];
  for(const q of Q){ let best=null, bs=-1e9; for(const wide of [0.13,0.2,0.3,0.45,0.46]) if(best==null) for(let i=-48;i<=48;i++){ const x=LV.start+L*(q+i/48*wide); if(!fballClear(x)||x<LV.start+L*0.12||FBALLS.some(o=>Math.abs(o.x-x)<2500)) continue; let n=0; for(const o of waxes) if(o.x>x+100&&o.x<x+3400&&partyCan(o)&&!o.mini) n+=o.type==='orb'?0.5:1; if(RIDES.some(r=>r.x>x-300&&r.x<x+2400)) n-=8; const s=n-Math.abs(i)*0.06; if(s>bs){ bs=s; best=x; } } if(best!=null) fballAdd(best); } }
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); placeFballs(); return r; }; })(startLevel);
function fballBreak(o){ o.alive=false; o.t=0; const b=ball; FV.call={x:o.x,y:o.y}; PCOL.forEach((c,i)=>shardsCircle(o.x+Math.cos(i/5*TAU)*20,o.y+Math.sin(i/5*TAU)*20,26,c,b.x,b.y,b.vx*0.3,-260)); for(const r of [110,200]) bursts.push({x:o.x,y:o.y,t:0,r,ring:true,gold:true}); sparkle(o.x,o.y,26); shake=Math.max(shake,9); stop(0.1); vib([20,20,40]); stats.broken++; combo=(comboT>0?combo:0)+1; comboT=2; if(AC){ fxPlay('fx_snap',0.8,1.1); [0,2,4,5,7,9,11].forEach((n,i)=>tuned('fx_glock',n,i*FV_WIND/8,0.14)); } }
step=(function(_s){ return function(dt){ _s.apply(this,arguments); if(titleOn||!LV||!FBALLS.length) return; FSPOT.t+=dt; const f=focus(); for(const o of FBALLS){ o.t+=dt; if(!o.alive) continue; const dx=f.x-o.x; if(Math.abs(dx)>900) continue; { const g=gY(o.x), t=dx>-520&&dx<90&&state==='shell'?clamp(f.y+(f.vy||0)*0.08,g-430,g-FB_H):g-FB_H; o.y+=(t-o.y)*Math.min(1,dt*(t<g-FB_H?9:3)); }   /* 뛰어서 다가오면 그 높이로 떠올라 마중한다 */ if(dx>-760&&dx<0) hintOnce1(o); if(state==='shell'&&!FV.on&&!(FV.wind>0)&&!RD.on&&Math.hypot(dx,f.y-o.y)<ball.r+FB_R+8) fballBreak(o); } }; })(step);
let FB_SEEN=0; const stBitsSeen=()=>FB_SEEN++>1;
function hintOnce1(o){ if(!o.told){ o.told=true; if(o===FBALLS[0]&&!RD.on&&!(MECH.chase&&MECH.chase.active&&!MECH.chase.done)&&!stBitsSeen()){ FSPOT.o=o; FSPOT.t=0; slowT=Math.max(slowT,0.7); if(AC) [0,4,7,12].forEach((n,i)=>tuned('fx_glock',n,i*0.08,0.16)); } hintOnce('fball',tr('fballHint')); } }
// 모습: 별빛을 두른 진한 무지개 공. 다른 왁스는 모두 옅은 색이라 이것만 진하다. 뒤에서 금빛 별이 돌고, 무지개 기둥이 하늘까지 서고, 머리 위 화살표가 까딱인다
const FBCOL=['#ff4f6e','#ff9a2e','#ffd92e','#3fd07a','#3da4ff','#a266ff'];
function burstStar(c,n,R0,R1){ c.beginPath(); for(let i=0;i<n*2;i++){ const a=i/(n*2)*TAU, q=i%2?R1:R0; i?c.lineTo(Math.cos(a)*q,Math.sin(a)*q):c.moveTo(Math.cos(a)*q,Math.sin(a)*q); } c.closePath(); }
function fbBall(c,R,spin){ c.save(); c.beginPath(); c.arc(0,0,R,0,TAU); c.clip(); c.save(); c.rotate(spin); FBCOL.forEach((q,i)=>{ c.fillStyle=q; c.fillRect(-R,-R+i*R/3,R*2,R/3+1); }); c.restore(); c.fillStyle='rgba(90,30,110,.2)'; c.beginPath(); c.arc(0,0,R*1.3,0,TAU); c.arc(-R*0.16,-R*0.18,R*1.02,TAU,0,true); c.fill('evenodd'); c.restore(); c.beginPath(); c.arc(0,0,R,0,TAU); c.strokeStyle='#fff'; c.lineWidth=R*0.2; c.stroke(); c.strokeStyle=M_INK; c.lineWidth=R*0.085; c.stroke(); c.fillStyle='rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(-R*0.44,-R*0.54,R*0.25,R*0.13,-0.7,0,TAU); c.fill(); }
function drawFball(o){ const y=o.y+Math.sin(T*2.6+o.ph)*7, near=clamp(1-Math.hypot(focus().x-o.x,focus().y-o.y)/620,0,1), R=FB_R*(1+0.07*PULSE), gy=gY(o.x); ctx.save();
  for(let i=0;i<6;i++){ const a=(i-3)*17, b=a+17, g=ctx.createLinearGradient(0,gy,0,gy-900); g.addColorStop(0,FBCOL[i]); g.addColorStop(1,'rgba(255,255,255,0)'); ctx.globalAlpha=0.34+0.14*PULSE; ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(o.x+a*0.8,gy); ctx.lineTo(o.x+a*1.7,gy-900); ctx.lineTo(o.x+b*1.7,gy-900); ctx.lineTo(o.x+b*0.8,gy); ctx.fill(); } ctx.globalAlpha=1;
  ctx.translate(o.x,y); ctx.save(); ctx.rotate(T*0.8); burstStar(ctx,10,R*(1.62+0.1*PULSE),R*1.16); ctx.lineJoin='round'; ctx.fillStyle='#ffd23f'; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=9; ctx.stroke(); ctx.strokeStyle='#b06a1c'; ctx.lineWidth=3.6; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.rotate(Math.sin(T*(5+near*9)+o.ph)*(0.04+0.08*near)); fbBall(ctx,R,-0.5+Math.sin(T*1.4)*0.25); rgFace(0,4,R*1.25,'happy',{ph:0.4}); ctx.restore();
  for(let i=0;i<5;i++){ const a=T*1.7+i/5*TAU, sx=Math.cos(a)*R*1.95, sy=Math.sin(a)*R*0.62; star5(ctx,sx,sy,13+4*Math.sin(a),6); ctx.fillStyle='#fff6b8'; ctx.fill(); ctx.strokeStyle='#b06a1c'; ctx.lineWidth=2.6; ctx.lineJoin='round'; ctx.stroke(); }
  { const q=-R*2.15-14*Math.abs(Math.sin(T*4)); ctx.beginPath(); ctx.moveTo(-22,q-26); ctx.lineTo(22,q-26); ctx.lineTo(0,q); ctx.closePath(); ctx.lineJoin='round'; ctx.strokeStyle='#fff'; ctx.lineWidth=12; ctx.stroke(); ctx.fillStyle='#ff4f6e'; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=3.4; ctx.stroke(); }
  ctx.restore(); }
// 화면 밖에 있을 때: 오른쪽 가장자리에 작은 무지개 공이 떠서 곧 나온다고 알린다. 처음 만나는 공은 잠깐 느려지며 둘레가 어두워진다
const FSPOT={t:9}; loadLevel=(function(_l){ return function(){ FSPOT.t=9; return _l.apply(this,arguments); }; })(loadLevel);
drawMechScreen=(function(_d){ return function(){ if(!titleOn&&FSPOT.t<1.3&&FSPOT.o&&FSPOT.o.alive){ const p=w2s(FSPOT.o.x,FSPOT.o.y), a=Math.sin(clamp(FSPOT.t/1.3,0,1)*Math.PI), q=FB_R*S*cam.z; ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0); const g=ctx.createRadialGradient(p[0],p[1],q*2.1,p[0],p[1],q*5.5); g.addColorStop(0,'rgba(50,20,80,0)'); g.addColorStop(1,'rgba(50,20,80,'+0.62*a+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); ctx.restore(); }
  const r=_d.apply(this,arguments); if(titleOn||stage.cleared||FV.on||RD.on||state!=='shell'&&state!=='flesh') return r; const f=focus(); for(const o of FBALLS){ if(!o.alive||o.x<f.x||o.x-f.x>2600) continue; const p=w2s(o.x,o.y); if(p[0]<W+70||false) continue; const y=clamp(p[1],110,H-90), k=1+0.14*PULSE, R=17; ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0); ctx.translate(W-40-SA.r,y); ctx.scale(k,k); ctx.beginPath(); ctx.moveTo(R+14,0); ctx.lineTo(R+2,-9); ctx.lineTo(R+2,9); ctx.closePath(); ctx.fillStyle='#ff4f6e'; ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.stroke(); ctx.save(); ctx.rotate(T); burstStar(ctx,10,R*1.5,R*1.1); ctx.fillStyle='#ffd23f'; ctx.fill(); ctx.restore(); fbBall(ctx,R,-0.5); ctx.restore(); break; } return r; }; })(drawMechScreen);
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); for(const o of FBALLS) if(o.alive&&o.x>x0-160&&o.x<x1+160) drawFball(o); }; })(drawMechFront);
// 피버의 모습: 몸 빛깔 자체가 무지개로 물결치며 번쩍인다. 얼굴과 명암은 그대로 두고 색만 바꾼다. 몸 둘레의 고리는 어색해서 없앴다
// 끝나기 2초 전부터는 제 빛깔과 무지개빛이 번갈아 나와 곧 끝난다는 것을 알린다. 눈이 아프지 않게 밝기는 1초에 세 번 안쪽으로만 출렁인다
drawBall=(function(_d){ return function(){ const r=_d.apply(this,arguments); if(ctx!==SKATE_CTX||titleOn||!FV.on||state!=='shell') return r; const b=ball, R=b.r*1.04, end=FV.t<2, k=end?0.5+0.5*Math.sin(T*15):1; if(k<0.05) return r;
  const band=a=>{ const g=ctx.createLinearGradient(-R*0.8,-R,R*0.8,R), o=(T*1.5)%1; for(let i=0;i<=12;i++) g.addColorStop(i/12,'hsla('+(((i/12*1.3-o)*360%360+360)%360|0)+',100%,58%,'+a+')'); return g; };
  ctx.save(); ctx.translate(b.x,b.y); ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.clip(); ctx.globalCompositeOperation='color'; ctx.fillStyle=band(k); ctx.fillRect(-R,-R,R*2,R*2); ctx.globalCompositeOperation='source-over'; ctx.fillStyle=band(0.26*k); ctx.fillRect(-R,-R,R*2,R*2);
  // 번쩍: 흰 빛줄기가 몸을 비스듬히 훑고 지나간다
  { const u=(T*2.6)%1, x=lerp(-R*2,R*2,u); ctx.rotate(0.5); ctx.fillStyle='rgba(255,255,255,'+0.62*k+')'; ctx.fillRect(x-R*0.24,-R*1.6,R*0.42,R*3.2); ctx.fillStyle='rgba(255,255,255,'+0.4*k+')'; ctx.fillRect(x+R*0.3,-R*1.6,R*0.14,R*3.2); } ctx.restore();
  if(Math.random()<0.5){ const a=Math.random()*TAU; parts.push({x:b.x+Math.cos(a)*b.r,y:b.y+Math.sin(a)*b.r,vx:Math.cos(a)*90-b.vx*0.1,vy:Math.sin(a)*90-60,life:0.5,max:0.5,col:FBCOL[Math.random()*6|0],size:rnd(5,10),g:60,star:true}); } return r; }; })(drawBall);
