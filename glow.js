// ════════ 빛과 깊이: 한 방향의 햇빛, 촛불 빛, 흐린 앞풍경, 겹치지 않는 글자, 자동 화질 ════════
// 원칙
//  1. 빛은 왼쪽 위의 해에서 온다. 왼쪽 위는 밝고 오른쪽 아래는 그늘진다. 물건, 땅, 주인공 모두 같은 방향을 따른다.
//  2. 가장 눈에 띄는 것은 주인공이다. 해와 배경은 옅게, 주인공 둘레는 밝게.
//  3. 매 프레임 그러데이션을 새로 만들지 않는다. 빛은 미리 그린 그림(GLC.spr)을 늘려 찍는다.
//  4. 화면의 글자는 모두 textSpot으로 자리를 얻는다. 먼저 자리 잡은 글자를 뒤의 글자가 덮지 않는다.
'use strict';
const GLC={spr:{},wash:null,wkey:'',fg:null,fkey:''};   // 미리 그린 그림(판을 넘어 남는다)
const GLO={trail:[]};   // 판 단위 상태

// ───────── 글자 자리: 프레임마다 비우고, 겹치면 위로, 위가 막히면 옆으로 비켜 준다
const TXR={r:[],cap:null,hint:null};
function textTop(){ return 74*Math.max(0.8,Math.min(1.25,H/390)); }
function textSpot(cx,cy,w,h){ const top=textTop(); cy=Math.max(cy,top+h/2);
  for(let n=0;n<8;n++){ const q=TXR.r.find(r=>cx-w/2<r.x+r.w&&cx+w/2>r.x&&cy-h/2<r.y+r.h&&cy+h/2>r.y); if(!q) break;
    const up=q.y-h/2-5; if(up-h/2>=top) cy=up; else { const rt=q.x+q.w+w/2+8; cx=rt+w/2<W-8?rt:q.x-w/2-8; } }
  cx=clamp(cx,w/2+6,W-w/2-6); TXR.r.push({x:cx-w/2,y:cy-h/2,w,h}); return [cx,cy]; }
// 월드 좌표에 뜨는 글자(이유 표시 등)도 같은 자리표를 쓴다
function textSpotW(x,y,w,h){ const k=S*cam.z, p=w2s(x,y), q=textSpot(p[0],p[1],w*k,h*k); return [x+(q[0]-p[0])/k,y+(q[1]-p[1])/k]; }
function capRect(){ TXR.cap=null; if(!capEl||capEl.style.opacity!=='1') return; const r=capEl.getBoundingClientRect(); if(r.height>0) TXR.cap={x:r.left-4,y:r.top-4,w:r.width+8,h:r.height+8}; }
capNext=(function(_c){ return function(){ const r=_c.apply(this,arguments); capRect(); return r; }; })(capNext);
render=(function(_r){ return function(){ TXR.r.length=0; if(TXR.cap&&capEl.style.opacity==='1') TXR.r.push(TXR.cap); if(TXR.hint){ TXR.r.push(TXR.hint); TXR.hint=null; } return _r.apply(this,arguments); }; })(render);

// ───────── 미리 그린 빛
function glowSpr(rgb){ let c=GLC.spr[rgb]; if(c) return c; c=document.createElement('canvas'); c.width=c.height=96; const g=c.getContext('2d'), q=g.createRadialGradient(48,48,0,48,48,48);
  q.addColorStop(0,'rgba('+rgb+',1)'); q.addColorStop(0.35,'rgba('+rgb+',.45)'); q.addColorStop(0.7,'rgba('+rgb+',.12)'); q.addColorStop(1,'rgba('+rgb+',0)'); g.fillStyle=q; g.fillRect(0,0,96,96); return GLC.spr[rgb]=c; }
function glowAt(x,y,rx,ry,rgb,a){ if(a<=0.01) return; const p=ctx.globalAlpha; ctx.globalAlpha=p*a; ctx.drawImage(glowSpr(rgb),x-rx,y-ry,rx*2,ry*2); ctx.globalAlpha=p; }

// ───────── 햇빛과 그늘: 화면 왼쪽 위는 따뜻하게, 오른쪽 아래는 월드 색으로 그늘지게(작은 그림 한 장을 늘려 덮는다)
function drawSunWash(){ const wi=(LV&&LV.world)||1, key=wi+'|'+Math.round(W/H*20); if(GLC.wkey!==key){ GLC.wkey=key; const c=document.createElement('canvas'); c.width=128; c.height=64; const g=c.getContext('2d');
    const a=g.createRadialGradient(34,8,2,34,8,84); a.addColorStop(0,'rgba(255,246,214,.32)'); a.addColorStop(0.45,'rgba(255,246,214,.12)'); a.addColorStop(1,'rgba(255,246,214,0)'); g.fillStyle=a; g.fillRect(0,0,128,64);
    const v=AW.vig, b=g.createLinearGradient(40,0,128,64); b.addColorStop(0,'rgba('+v+',0)'); b.addColorStop(1,'rgba('+v+',.24)'); g.fillStyle=b; g.fillRect(0,0,128,64); g.scale(1,0.5); const e=g.createRadialGradient(64,70,30,64,70,84); e.addColorStop(0,'rgba('+v+',0)'); e.addColorStop(1,'rgba('+v+',.2)'); g.fillStyle=e; g.fillRect(0,0,128,128); GLC.wash=c; }
  /* 가장자리 한 칸은 늘릴 때 옅어지므로 뺀다 */ ctx.drawImage(GLC.wash,1,1,126,62,0,0,W,H); }
drawAtmos=(function(_a){ return function(dt){ if(QL.lv<2) drawSunWash(); return _a.apply(this,arguments); }; })(drawAtmos);

// ───────── 물건의 빛: 왼쪽 위 테두리 빛, 오른쪽 아래 그늘, 땅에 닿은 그림자
drawWax=(function(_w){ return function(o){
  const lit=!titleOn&&o.alive!==false&&!o.boss&&!o.kind&&(o.type==='block'||o.type==='orb'||o.type==='thick'||o.type==='cage');
  const hw=o.round?o.r:o.w/2, hh=o.round?o.r:o.h/2;
  if(lit&&!o.float){ const gy=gY(o.x), up=gy-(o.y+hh); if(up<150&&up>-30){ const a=0.2*(1-Math.max(0,up)/150); ctx.fillStyle='rgba(70,40,75,'+a+')'; ctx.beginPath(); ctx.ellipse(o.x+hw*0.28,gy+4,hw*1.12,6,0,0,TAU); ctx.fill(); } }
  _w.apply(this,arguments); if(!lit||QL.lv>1) return;
  ctx.save(); ctx.translate(o.x,o.y); if(o.pop) ctx.scale(o.pop,o.pop); ctx.lineCap='round'; ctx.lineJoin='round';
  if(o.round){ ctx.strokeStyle='rgba(70,35,80,.17)'; ctx.lineWidth=hw*0.24; ctx.beginPath(); ctx.arc(0,0,hw*0.86,-0.25,Math.PI*0.72); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.72)'; ctx.lineWidth=Math.max(2,hw*0.1); ctx.beginPath(); ctx.arc(0,0,hw*0.84,Math.PI*1.02,Math.PI*1.52); ctx.stroke(); }
  else { const x=hw-5, y=hh-5, r=9; ctx.strokeStyle='rgba(70,35,80,.16)'; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(x,-y+r*2); ctx.lineTo(x,y-r); ctx.quadraticCurveTo(x,y,x-r,y); ctx.lineTo(-x+r*2,y); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-x,y-r*1.6); ctx.lineTo(-x,-y+r); ctx.quadraticCurveTo(-x,-y,-x+r,-y); ctx.lineTo(x-r*2.4,-y); ctx.stroke(); }
  ctx.restore(); }; })(drawWax);

// ───────── 땅: 겉은 빛이 스며 밝고 속은 짙다. 구른 자리에는 윤기 나는 왁스 자국이 남았다가 마른다
step=(function(_s){ return function(dt){ _s(dt); if(titleOn||!LV) return; const TR=GLO.trail, b=ball;
  if(state==='shell'&&Math.abs(b.vx)>150&&gY(b.x)-b.y<b.r+16){ const l=TR[TR.length-1]; if(!l||Math.abs(l.x-b.x)>16) TR.push({x:b.x,t:T,cut:!l||Math.abs(l.x-b.x)>90||T-l.t>0.3}); }
  while(TR.length&&(T-TR[0].t>2.2||TR.length>90)) TR.shift(); }; })(step);
drawTerrain=(function(_t){ return function(x0,x1){ _t.apply(this,arguments); if(QL.lv>1) return;
  // 스며든 빛
  const i0=clamp(Math.floor(x0/DX)-1,0,N-1), i1=clamp(Math.ceil(x1/DX)+1,0,N-1); ctx.lineJoin='round'; ctx.lineCap='round';
  for(const [off,lw,a] of [[24,30,0.13],[16,14,0.16]]){ ctx.strokeStyle='rgba(255,250,232,'+a+')'; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(i0*DX,surf(i0)+off); for(let i=i0+2;i<=i1;i+=2) ctx.lineTo(i*DX,surf(i)+off); ctx.stroke(); }
  // 왁스 자국
  const TR=GLO.trail, col=(SKIN.g&&SKIN.g[1])||'#9fe0cc';
  for(let i=1;i<TR.length;i++){ const p=TR[i-1], q=TR[i]; if(q.cut||q.x<x0&&p.x<x0||q.x>x1&&p.x>x1) continue; const k=1-(T-q.t)/2.2; if(k<=0) continue; const ya=gY(p.x)+3, yb=gY(q.x)+3;
    ctx.globalAlpha=0.42*k; ctx.strokeStyle=col; ctx.lineWidth=8*k+2; ctx.beginPath(); ctx.moveTo(p.x,ya); ctx.lineTo(q.x,yb); ctx.stroke();
    ctx.globalAlpha=0.7*k; ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(p.x,ya-2); ctx.lineTo(q.x,yb-2); ctx.stroke(); }
  ctx.globalAlpha=1;
  // 바닥에 번지는 빛: 샘의 초, 켜진 몽당초, 도착 등불
  const pool=(x,r,a)=>{ if(x>x0-r&&x<x1+r) glowAt(x,gY(x)+10,r,r*0.3,'255,206,128',a); };
  for(const s of springs) if(!s.rescue&&!s.used) pool(s.x,190,0.62+0.1*Math.sin(T*6+s.x));
  for(const c of MECH.candles) if(c.lit||c.on) pool(c.x,170,0.6);
  if(LV.exit&&!LV.boss) pool(LV.exit,240,0.6); }; })(drawTerrain);

// ───────── 주인공 둘레: 옅은 빛무리로 배경에서 떼어 낸다
const MAIN_CTX=ctx; function heroHalo(x,y,r){ if(ctx!==MAIN_CTX) return;   /* 따로 찍는 초상에는 빛무리를 넣지 않는다: 어두운 곳에서 네모난 자국이 보였다 */ glowAt(x,y,r*2.5,r*2.5,'255,255,246',0.62); glowAt(x+r*0.1,gY(x)+8,r*1.9,r*0.42,'255,255,240',gY(x)-y<r*3?0.5:0); }
drawBall=(function(_d){ return function(){ if(!titleOn&&state==='shell') heroHalo(ball.x,ball.y,ball.r); return _d.apply(this,arguments); }; })(drawBall);
drawMechFront=(function(_d){ return function(){ const r=_d.apply(this,arguments); if(state==='flesh'&&!titleOn&&drops.length){ const f=focus(); heroHalo(f.x,f.y,Math.max(24,f.r||26)); } return r; }; })(drawMechFront);

// ───────── 앞풍경: 카메라 바로 앞을 흐리게 스쳐 지나가는 것들. 아주 작게 그린 뒤 늘려서 저절로 흐려진다
const FGART={
  1:(c,x,R)=>{ c.fillStyle='#e58aa6'; c.beginPath(); for(let q=0;q<4;q++) blob(c,x-60+q*42,196-Math.sin(q*1.2)*26,40); c.fill(); c.fillStyle='#ffe9ef'; c.beginPath(); c.roundRect(x-12,92,24,84,8); c.fill(); c.fillStyle='#ffc46a'; c.beginPath(); c.ellipse(x,76,9,17,0,0,TAU); c.fill(); },
  2:(c,x,R)=>{ c.strokeStyle='#3f9f88'; c.lineWidth=13; c.lineCap='round'; for(let q=-2;q<=2;q++){ c.beginPath(); c.moveTo(x+q*24,210); c.quadraticCurveTo(x+q*30,140,x+q*46+18,84+Math.abs(q)*22); c.stroke(); } c.fillStyle='#b98a78'; c.beginPath(); c.roundRect(x+8,62,20,52,10); c.fill(); },
  3:(c,x,R)=>{ for(let q=-2;q<=2;q++){ const h=70+R()*70; c.fillStyle=['#7f9ce8','#a9b8ff','#c5a6f2'][(q+2)%3]; c.beginPath(); c.moveTo(x+q*36-22,210); c.lineTo(x+q*40-16,210-h*0.75); c.lineTo(x+q*44,210-h); c.lineTo(x+q*40+18,210-h*0.7); c.lineTo(x+q*36+22,210); c.fill(); } },
  4:(c,x,R)=>{ c.fillStyle='#5fae5a'; for(let q=-3;q<=3;q++){ c.beginPath(); c.ellipse(x+q*28,170+Math.abs(q)*10,15,58,q*0.24,0,TAU); c.fill(); } c.fillStyle='#ff9fc4'; c.beginPath(); for(let q=0;q<5;q++){ const a=q/5*TAU; blob(c,x+20+Math.cos(a)*18,100+Math.sin(a)*18,15); } c.fill(); c.fillStyle='#fff0a8'; c.beginPath(); c.arc(x+20,100,11,0,TAU); c.fill(); },
  5:(c,x,R)=>{ c.fillStyle='#6f58b8'; c.beginPath(); for(let q=0;q<20;q++){ const a=q/20*TAU, r=q%2?58:74; c.lineTo(x+Math.cos(a)*r,184+Math.sin(a)*r); } c.fill(); c.fillStyle='#a893ea'; c.beginPath(); c.arc(x,184,30,0,TAU); c.fill(); c.fillStyle='#ffd98a'; c.beginPath(); c.roundRect(x+80,168,60,44,12); c.fill(); }};
drawForeground=function(){ if(QL.lv>1) return; const wi=(LV&&LV.world)||1, LW=2600, LH=210, q=0.16;
  if(GLC.fkey!==''+wi){ GLC.fkey=''+wi; const c=document.createElement('canvas'); c.width=Math.ceil(LW*q); c.height=Math.ceil(LH*q); const g=c.getContext('2d'), R=mul32(900+wi); g.scale(q,q); for(const x of [260,1120,2060]) FGART[wi](g,x+R()*220,R); GLC.fg=c; }
  const k=S*cam.z*1.05, tw=LW*k, th=LH*k*0.62, ox=-(((cam.x*1.42*k)%tw)+tw)%tw; const p=ctx.globalAlpha; ctx.globalAlpha=0.62; ctx.imageSmoothingEnabled=true;
  for(let x=ox;x<W;x+=tw) ctx.drawImage(GLC.fg,x,H-th*0.96,tw,th); ctx.globalAlpha=p; };

loadLevel=(function(_l){ return function(){ GLO.trail.length=0; TXR.r.length=0; return _l.apply(this,arguments); }; })(loadLevel);
// 휴대폰이 뒤에 있던 게임의 그림 메모리를 거두어 가면, 돌아왔을 때 미리 그려 둔 배경과 빛이 빈 그림이 된다. 버리고 다시 그린다
function redrawCaches(){ ARTC.key=''; ARTC.layers=[]; ARTC.sky=null; ARTC.skyK=''; ARTC.vig=null; ARTC.vkey=''; GLC.spr={}; GLC.wash=null; GLC.wkey=''; GLC.fg=null; GLC.fkey=''; }
cv.addEventListener('contextrestored',redrawCaches);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) return; const c=ARTC.layers[0]||GLC.wash; try{ const g=c&&c.getContext&&c.getContext('2d'); if(g&&g.isContextLost&&g.isContextLost()) redrawCaches(); }catch(_){ } });
