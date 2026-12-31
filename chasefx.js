// ════════ 쫓아오는 것과 바위: 화났지만 귀여운 얼굴 ════════
// 이 세계에서는 웬만한 물건에 다 얼굴이 있다. 피해야 하는 녀석은 화난 얼굴, 그래도 귀엽게.
'use strict';

// ───── 얼굴 하나 그리기: 큰 흰자, 반짝이는 눈동자, 볼터치. mood: angry | sleep | calm
function cuteFace(x,y,s,mood,look){ look=look||0; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  const blink=mood!=='sleep'&&((T*0.7+x*0.001)%3)<0.08;
  ctx.fillStyle='rgba(255,120,150,.45)'; ctx.beginPath(); ctx.ellipse(-30,14,11,6,0,0,TAU); ctx.ellipse(30,14,11,6,0,0,TAU); ctx.fill();
  if(mood==='sleep'){ ctx.strokeStyle='#4a2338'; ctx.lineWidth=4; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(-17,-2,9,0.15*Math.PI,0.85*Math.PI); ctx.moveTo(26,-2); ctx.arc(17,-2,9,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(0,16,5,0,Math.PI); ctx.stroke(); ctx.restore(); return; }
  for(const sx of [-1,1]){ ctx.save(); ctx.translate(sx*17,-2);
    if(blink){ ctx.strokeStyle='#4a2338'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-10,0); ctx.lineTo(10,0); ctx.stroke(); ctx.restore(); continue; }
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(0,0,12,15,0,0,TAU); ctx.fill(); ctx.strokeStyle='#4a2338'; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle='#2b1424'; ctx.beginPath(); ctx.ellipse(look*4+sx*1,3,7,9,0,0,TAU); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(look*4-2,-1,3,0,TAU); ctx.arc(look*4+3,6,1.5,0,TAU); ctx.fill();
    if(mood==='angry'){ ctx.strokeStyle='#4a2338'; ctx.lineWidth=6; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(sx*15,-24); ctx.lineTo(-sx*11,-13); ctx.stroke(); }
    ctx.restore(); }
  ctx.strokeStyle='#4a2338'; ctx.lineWidth=4; ctx.lineCap='round'; ctx.lineJoin='round';
  if(mood==='angry'){ ctx.fillStyle='#7a2c4a'; ctx.beginPath(); ctx.moveTo(-9,22); ctx.quadraticCurveTo(0,13,9,22); ctx.quadraticCurveTo(0,19,-9,22); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(-6,20); ctx.lineTo(-4,24); ctx.lineTo(-2,19.5); ctx.fill(); ctx.beginPath(); ctx.moveTo(6,20); ctx.lineTo(4,24); ctx.lineTo(2,19.5); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0,14,6,0.1*Math.PI,0.9*Math.PI); ctx.stroke(); }
  ctx.restore(); }

// ───── 1. 쫓아오는 촛농: 잡히면 잠깐 멈추고 멀리서 다시 온다
caught=(function(_c){ return function(){ _c.apply(this,arguments); const c=MECH.chase; if(!c) return; c.hold=2.4; if(c.kind==='rise'){ c.front=gY(c.cp)+900; c.easy=Math.max(0.5,(c.easy||1)*0.82); }   /* 잠길 때마다 조금씩 천천히 차오른다 */
   else c.front=c.cp-1500; }; })(caught);
stepChase=(function(_s){ return function(dt){ const c=MECH.chase; if(c&&c.active&&!c.done&&c.hold>0){ c.hold-=dt; c.t=0; return; } return _s(dt); }; })(stepChase);

// 어둠의 끝에서 빛나는 두 눈
function drawDarkEyes(c){ const fx=c.front, gy=gY(fx); const g=ctx.createRadialGradient(fx-80,gy-220,10,fx-80,gy-220,260); g.addColorStop(0,'rgba(40,24,60,.75)'); g.addColorStop(1,'rgba(40,24,60,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(fx-80,gy-220,260,0,TAU); ctx.fill();
  for(const sx of [-1,1]){ const x=fx-80+sx*46, y=gy-240+Math.sin(T*3)*6; ctx.fillStyle='rgba(255,210,120,.25)'; ctx.beginPath(); ctx.arc(x,y,30,0,TAU); ctx.fill();
    ctx.fillStyle='#ffe28a'; ctx.beginPath(); ctx.ellipse(x,y,17,13,sx*0.35,0,TAU); ctx.fill(); ctx.fillStyle='#3a1a30'; ctx.beginPath(); ctx.ellipse(x+5,y+2,6,8,0,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x+3,y-2,2.5,0,TAU); ctx.fill(); } }

// 차오르는 것: 화면 아래에서 출렁이며 올라온다. 다른 추격자처럼 화난 얼굴이 이쪽을 올려다본다. 2월드는 늪, 5월드는 뜨거운 촛농
function drawRiseWax(c,x0,x1){ const hot=LV&&LV.world>=5, y=c.front, f=focus(), wave=x=>y+Math.sin(x*0.02+T*3)*8+Math.sin(x*0.007-T*1.7)*6, C=hot?['#ffd27a','#ff9d4a','#e0662f','255,170,80']:['#cfe9a0','#96c86e','#5f9a4c','150,200,110'];
  if(hot){ const h=ctx.createLinearGradient(0,y-150,0,y); h.addColorStop(0,'rgba('+C[3]+',0)'); h.addColorStop(1,'rgba('+C[3]+',.42)'); ctx.fillStyle=h; ctx.fillRect(x0-60,y-150,x1-x0+120,156); }
  const g=ctx.createLinearGradient(0,y-10,0,y+260); g.addColorStop(0,C[0]); g.addColorStop(0.16,C[1]); g.addColorStop(1,C[2]); ctx.globalAlpha=0.94; ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x0-60,y+2000); for(let x=x0-60;x<=x1+60;x+=24) ctx.lineTo(x,wave(x)); ctx.lineTo(x1+60,y+2000); ctx.closePath(); ctx.fill(); ctx.globalAlpha=1;
  ctx.strokeStyle='rgba(255,250,230,.85)'; ctx.lineWidth=5; ctx.lineCap='round'; ctx.beginPath(); for(let x=x0-60;x<=x1+60;x+=24) ctx.lineTo(x,wave(x)); ctx.stroke();
  // 부글부글 올라와 터지는 방울
  for(let i=Math.floor((x0-60)/110);i<=(x1+60)/110;i++){ const u=(T*(0.55+hsh(i*3.1)*0.4)+hsh(i*7.7))%1, bx=i*110+hsh(i*1.9)*80, r=(7+hsh(i*5.3)*9)*(u<0.85?0.5+u*0.6:1.1-(u-0.85)*5); if(r<1) continue; ctx.fillStyle='rgba(255,245,215,.55)'; ctx.beginPath(); ctx.arc(bx,wave(bx)+46*(1-u),r,0,TAU); ctx.fill(); }
  const fx=c.faceX=c.faceX==null?f.x-120:c.faceX+clamp(f.x-120-c.faceX,-60,60)*0.12, k=1+Math.sin(T*5)*0.03; ctx.fillStyle=C[1]; ctx.beginPath(); ctx.ellipse(fx,wave(fx)+12,92*k,56/k,0,Math.PI,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,250,230,.85)'; ctx.lineWidth=5; ctx.beginPath(); ctx.ellipse(fx,wave(fx)+12,92*k,56/k,0,Math.PI*1.04,Math.PI*1.96); ctx.stroke(); cuteFace(fx,wave(fx)-16,2.1,'angry',clamp((f.x-fx)/200,-1,1)); }

// ───── 2. 굴러오는 큰 바위: 반질반질한 촛농 바위에 화난 얼굴. 몸은 구르고 얼굴은 앞을 본다
function drawBoulder(x,y,r,rot){ ctx.save(); ctx.translate(x,y);
  ctx.fillStyle='rgba(60,30,50,.22)'; ctx.beginPath(); ctx.ellipse(16,r-4,r*0.95,18,0,0,TAU); ctx.fill();
  const g=ctx.createRadialGradient(-r*0.35,-r*0.4,r*0.1,0,0,r*1.05); g.addColorStop(0,'#fff4e6'); g.addColorStop(0.45,'#f3c9a0'); g.addColorStop(1,'#c9875a'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.clip(); ctx.rotate(rot);
  // 구르는 무늬: 굳은 촛농 조각과 금
  for(let i=0;i<7;i++){ const a=i/7*TAU, d=r*0.62; ctx.fillStyle=i%2?'rgba(200,120,70,.35)':'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(Math.cos(a)*d,Math.sin(a)*d,r*0.2,r*0.13,a,0,TAU); ctx.fill(); }
  ctx.strokeStyle='rgba(150,80,40,.45)'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-r*0.9,-r*0.2); ctx.lineTo(-r*0.5,-r*0.05); ctx.lineTo(-r*0.6,r*0.25); ctx.moveTo(r*0.7,r*0.5); ctx.lineTo(r*0.4,r*0.3); ctx.stroke(); ctx.restore();
  ctx.strokeStyle='#9c5a34'; ctx.lineWidth=7; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=8; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(0,0,r*0.86,-2.6,-1.7); ctx.stroke();
  ctx.restore(); cuteFace(x+r*0.12,y-r*0.05,r/40,'angry',1); }

// ───── 3. 길을 막는 바위와 벽: 졸린 얼굴(피할 녀석이 아니니까)
drawRocks=(function(_d){ return function(x0,x1){ _d(x0,x1);
  for(const k of rocks){ if(k.x+k.w<x0||k.x>x1||k.h>1400||k.low||k.plat||k.plank||k.house||k.pan||k.gate||k.key||k.bgate||k.candle||k.sticky||k.w<90||k.h<70) continue;
    const s=Math.min(1.1,Math.min(k.w,k.h)/150); if(s<0.45) continue; const cx=k.x+k.w/2, cy=k.y+Math.min(k.h*0.42,110);
    ctx.fillStyle='rgba(255,255,255,.35)'; rr(k.x+8,k.y+6,k.w-16,10,5); ctx.fill();
    cuteFace(cx,cy,s,'sleep'); } }; })(drawRocks);
