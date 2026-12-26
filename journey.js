// ════════ 여정: 판을 깰 때마다 큰 초의 본거지로 한 걸음씩 다가간다 ════════
// '다음'을 누르면 세상 전체를 잇는 한 장의 긴 그림이 펼쳐지고, 주인공이 지금 판에서 다음 판까지 보드를 타고 간다.
// 오른쪽 끝에는 언제나 큰 초의 성이 보인다. 멀 때는 안개 속의 작은 불빛이고, 다가갈수록 커지고 하늘이 어두워지고 웅웅거림이 커진다.
// 누르면 바로 넘어간다. 지나온 월드에는 구해 낸 친구가 서 있고, 만나지 않은 보스는 고치로 남아 있다
'use strict';
Object.assign(I18N.ko,{jnLeft:n=>'큰 초의 성까지 '+n+'판',jnLast:'큰 초의 성 앞에 왔다!'}); Object.assign(I18N.en,{jnLeft:n=>n+' stage'+(n>1?'s':'')+' to the Great Candle\'s castle',jnLast:'You are at the Great Candle\'s castle!'});
const JN={on:false,t:0,a:0,b:0,done:null,cv:null,raf:0,sh:0}, JN_LEN=3.7, JN_GAP=230;
const jnIdx=id=>{ for(let w=0;w<5;w++){ const i=ORDER[w].indexOf(id); if(i>=0) return w*5+i; } return -1; };
const jnY=x=>{ const u=x/JN_GAP; return 210-u*7-Math.sin(u*0.9)*26-Math.sin(u*2.3+1)*9; };   // 뒤로 갈수록 오르막이다
{ const c=document.createElement('canvas'); c.id='journey'; c.hidden=true; c.style.cssText='display:none;position:fixed;inset:0;width:100%;height:100%;z-index:28;touch-action:none;cursor:pointer'; document.body.appendChild(c); JN.cv=c; const skip=e=>{ e.preventDefault(); e.stopPropagation(); if(JN.t>0.35) jnEnd(); }; c.addEventListener('pointerdown',skip); addEventListener('keydown',e=>{ if(JN.on&&!e.repeat){ e.preventDefault(); e.stopPropagation(); if(JN.t>0.35) jnEnd(); } },true); }
function journey(from,to,done){ const a=jnIdx(from), b=jnIdx(to); if(a<0||b<0||b<=a){ done(); return false; } Object.assign(JN,{on:true,t:0,a,b,done,last:performance.now(),hop:-1}); JN.cv.hidden=false; JN.cv.style.display='block'; const d=Math.min(2,window.devicePixelRatio||1); JN.cv.width=innerWidth*d; JN.cv.height=innerHeight*d; JN.d=d;
  if(AC){ const n=b/24, t=AC.currentTime; tone(t,2.6,'sine',46+n*10,38,0.1+0.22*n); noise(t+0.2,2.4,'lowpass',160+n*260,0.6,0.05+0.12*n); [0,2,4,5,7].forEach((k,i)=>tuned('fx_marimba',k,0.35+i*0.16,0.12)); }
  const loop=()=>{ if(!JN.on) return; const now=performance.now(), dt=Math.min(0.05,(now-JN.last)/1000); JN.last=now; jnStep(dt); if(JN.on) requestAnimationFrame(loop); }; requestAnimationFrame(loop); return true; }
function jnEnd(){ if(!JN.on) return; JN.on=false; const f=JN.done; JN.done=null; if(f) f(); JN.cv.hidden=true; JN.cv.style.display='none'; }
function jnStep(dt){ JN.t+=dt; if(JN.t>=JN_LEN){ jnEnd(); return; } jnDraw(); }
function jnMix(a,b,u){ const h=s=>{ const n=parseInt(s.slice(1),16); return [(n>>16)&255,(n>>8)&255,n&255]; }, p=h(a), q=h(b); return 'rgb('+p.map((v,i)=>Math.round(v+(q[i]-v)*u)).join()+')'; }
const JN_SKY=[['#ffd7e4','#ffeccf'],['#bfeee2','#eafbe6'],['#b9c6ff','#e6dcff'],['#ffb9c9','#ffd9b4'],['#6a4aa6','#e58aa8']];
function jnDraw(){ const c=JN.cv.getContext('2d'), keep=ctx, w=JN.cv.width/JN.d, h=JN.cv.height/JN.d, t=JN.t, go=clamp((t-0.55)/2.0,0,1), u=go*go*(3-2*go), p=JN.a+(JN.b-JN.a)*u, near=p/24, k=h/390, X=i=>i*JN_GAP, hx=X(p), camX=hx+w/k*0.12, T0=T; ctx=c; T=T0+t;
  try{ c.setTransform(JN.d,0,0,JN.d,0,0); const wi=Math.min(4,p/5), i0=Math.floor(wi), f=wi-i0, i1=Math.min(4,i0+1), g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,jnMix(JN_SKY[i0][0],JN_SKY[i1][0],f)); g.addColorStop(1,jnMix(JN_SKY[i0][1],JN_SKY[i1][1],f)); c.fillStyle=g; c.fillRect(0,0,w,h);
    // 다가갈수록 저무는 하늘
    c.fillStyle='rgba(58,18,74,'+(0.5*near*near)+')'; c.fillRect(0,0,w,h);
    // 큰 초의 성: 화면 오른쪽에 늘 보인다. 가까울수록 커지고 또렷해진다
    const cs=(0.33+0.6*near*near+0.12*near), cx=w*(0.83-0.1*near), cy=h*(0.37+0.19*near), rm=1+0.02*Math.sin(T*2); c.save(); const gl=c.createRadialGradient(cx,cy-190*cs*k,4,cx,cy-190*cs*k,(150+260*near)*k); gl.addColorStop(0,'rgba(255,190,90,'+(0.75+0.2*Math.sin(T*5))+')'); gl.addColorStop(0.4,'rgba(255,140,90,'+(0.22+0.2*near)+')'); gl.addColorStop(1,'rgba(255,140,90,0)'); c.fillStyle=gl; c.beginPath(); c.arc(cx,cy-190*cs*k,(150+260*near)*k,0,TAU); c.fill();
    c.globalAlpha=0.42+0.58*near; jnCastle(cx,cy,cs*k*rm,near); c.restore();
    // 불티
    for(let i=0;i<10+26*near;i++){ const q=(T*(0.1+0.05*(i%4))+i*0.317)%1, x=cx+Math.sin(i*4.1+q*5)*w*0.5*q-w*0.25*q, y=cy-200*cs*k-q*h*0.3+Math.sin(i)*20; c.fillStyle='rgba(255,'+(150+(i%3)*35)+',90,'+Math.sin(q*Math.PI)*(0.35+0.6*near)+')'; c.beginPath(); c.arc(x,y,(1.4+(i%3))*k,0,TAU); c.fill(); }
    // 먼 산줄기
    for(let L=0;L<2;L++){ c.fillStyle=L?'rgba(90,50,110,'+(0.16+0.2*near)+')':'rgba(120,80,140,'+(0.1+0.14*near)+')'; c.beginPath(); c.moveTo(0,h); for(let x=0;x<=w;x+=12){ const q=x/k+camX*(0.25+L*0.2); c.lineTo(x,h*(0.62+L*0.07)-Math.sin(q*0.006+L*2)*20*k-Math.sin(q*0.017)*9*k); } c.lineTo(w,h); c.fill(); }
    // 길: 다섯 월드가 이어진 한 줄기 땅
    c.save(); c.translate(w/2,h*0.52); c.scale(k,k); c.translate(-camX,-jnY(hx)); const x0=camX-w/k*0.6, x1=camX+w/k*0.6;
    for(let q=0;q<5;q++){ const a=Math.max(x0,q?X(q*5)-JN_GAP/2:-900), b=Math.min(x1,q<4?X(q*5+5)-JN_GAP/2:X(24)+900); if(b<=a) continue; const G1=ARTW[q+1].ground, top=()=>{ for(let x=a;x<=b+8;x+=8) c.lineTo(Math.min(x,b),jnY(Math.min(x,b))); }; const gg=c.createLinearGradient(0,60,0,480); G1.body.forEach((v,i)=>gg.addColorStop(i/2,v)); c.fillStyle=gg; c.beginPath(); top(); c.lineTo(b,900); c.lineTo(a,900); c.closePath(); c.fill(); c.lineJoin='round'; c.strokeStyle=G1.rim; c.lineWidth=13; c.beginPath(); top(); c.stroke(); c.strokeStyle=EDGE_INK[q+1]; c.lineWidth=4; c.save(); c.translate(0,-6); c.beginPath(); top(); c.stroke(); c.restore();
      const wt=WM.t; WM.t=T; for(let i=0;i<9;i++){ const x=X(q*5)-JN_GAP*0.3+i*JN_GAP*0.55; if(x<a||x>b) continue; wmLandmark(q+1,x,jnY(x)-4,0.95+(i%3)*0.16,i); } WM.t=wt; }
    for(let i=Math.floor(x0/47);i*47<x1;i++) for(let r=0;r<4;r++){ const q=hsh(i*1.7+r*9.1); if(q<0.45) continue; const x=i*47+q*30, y=jnY(x)+58+r*52+q*24; c.save(); c.translate(x,y); c.rotate(q*9); c.fillStyle=['rgba(255,255,255,.5)','rgba(255,240,170,.6)','rgba(255,190,215,.6)'][(q*97|0)%3]; c.beginPath(); c.roundRect(-7,-2.6,14,5.2,2.6); c.fill(); c.restore(); }
    c.fillStyle='rgba(50,14,70,'+0.34*near*near+')'; c.beginPath(); c.moveTo(x0,900); for(let x=x0;x<=x1;x+=16) c.lineTo(x,jnY(x)-8); c.lineTo(x1,900); c.fill();
    // 지나온 길은 금빛, 앞길은 점선
    c.lineCap='round'; const line=(a,b,d,col,lw)=>{ c.setLineDash(d); c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); for(let x=a;x<=b;x+=8) c.lineTo(x,jnY(x)+20); c.stroke(); c.setLineDash([]); }; line(Math.max(x0,0),Math.max(0,hx),[],'#ffcf52',9); line(hx+16,Math.min(x1,X(24)),[2,18],'rgba(255,255,255,.95)',7);
    for(let i=0;i<25;i++){ const x=X(i), y=jnY(x)+20; if(x<x0||x>x1) continue; const q=Math.floor(i/5)+1, boss=i%5===4, past=i<=JN.a||(i===JN.b&&go>=1), R=boss?19:13; c.fillStyle=past?'#ffcf52':'#fff'; c.strokeStyle=M_INK; c.lineWidth=3; c.beginPath(); c.arc(x,y,R*(i===JN.b&&go>=1?1.25:1),0,TAU); c.fill(); c.stroke(); if(past){ c.fillStyle='#fff'; star5(c,x,y,R*0.62,R*0.27); c.fill(); } else { c.fillStyle='#7a5a6e'; c.font='900 '+(boss?16:12)+'px system-ui'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(boss?'!':q+'-'+(i%5+1),x,y+1); }
      if(boss&&i<24&&x-hx>-900){ const wt=WM.t; WM.t=T; const W0=W; W=1e6; wmBoss(q,x+66,jnY(x+66)-2,0.9,!!(stBits('b'+q)&1)); W=W0; WM.t=wt; } }
    // 주인공: 보드를 타고 간다. 닿으면 폴짝
    const id=COMPS[PROG.sel]?PROG.sel:'wakppu', land=clamp((go-0.97)/0.03,0,1), jump=go>0&&go<1?Math.abs(Math.sin(go*Math.PI*3))*26:0, tail=t>2.55?Math.abs(Math.sin((t-2.55)*8))*20:0, y=jnY(hx)-34-jump-tail, sl=Math.atan2(jnY(hx+20)-jnY(hx-20),40);
    if(go>0&&go<1) for(let i=0;i<5;i++){ const q=(T*4+i*0.2)%1; c.strokeStyle='rgba(255,255,255,'+0.9*(1-q)+')'; c.lineWidth=4; c.beginPath(); c.moveTo(hx-40-q*50,y-22+i*11); c.lineTo(hx-72-q*60,y-22+i*11); c.stroke(); }
    c.save(); c.translate(hx,y); c.rotate(sl); if(go>0&&go<1){ c.save(); c.translate(0,19); drawBoard(24,SKATE_COL[id]||'#ff86a4',T*20,1); c.restore(); } c.restore(); drawHero(id,hx,y-6,26,{face:near>0.85?'proud':'happy',rot:sl,shadow:false}); c.restore();
    // 남은 길
    const left=24-JN.b, tx=left?tr('jnLeft',left):tr('jnLast'), a=clamp((t-0.2)/0.3,0,1)*clamp((JN_LEN-t)/0.25,0,1); c.globalAlpha=a; c.font='900 '+Math.round(23*Math.min(k,w/520))+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round'; c.lineWidth=8*k; c.strokeStyle='rgba(74,32,84,.92)'; c.strokeText(tx,w/2,h*0.11); c.fillStyle=left<5?'#ffd23f':'#fff'; c.fillText(tx,w/2,h*0.11); c.globalAlpha=1;
    const wipe=t<0.28?1-t/0.28:t>JN_LEN-0.25?1-(JN_LEN-t)/0.25:0; if(wipe>0){ c.fillStyle='rgba(255,250,240,'+wipe+')'; c.fillRect(0,0,w,h); }
  } finally{ ctx=keep; T=T0; } }
// 큰 초의 성: 뾰족한 왁스 산 위에 녹아내린 성벽과 창, 한가운데에 큰 초. 가까워지면 얼굴이 보인다
function jnCastle(x,y,s,near){ const c=ctx; c.save(); c.translate(x,y); c.scale(s,s); c.lineJoin='round'; const ink='#4a2450', b1='#7d4b92', b2='#5e3678'; c.lineWidth=4; c.strokeStyle=ink;
  c.fillStyle=b2; c.beginPath(); c.moveTo(-260,150); c.quadraticCurveTo(-130,40,-92,-10); c.lineTo(92,-10); c.quadraticCurveTo(130,40,260,150); c.closePath(); c.fill(); c.stroke();
  for(const [q,hh,wd] of [[-78,92,38],[78,92,38],[-116,56,30],[116,56,30]]){ c.fillStyle=b1; c.beginPath(); c.roundRect(q-wd/2,-hh,wd,hh+40,6); c.fill(); c.stroke(); c.fillStyle='#fbe6c4'; c.beginPath(); c.moveTo(q-wd/2-5,-hh+6); c.quadraticCurveTo(q,-hh-14,q+wd/2+5,-hh+6); for(let i=0;i<3;i++){ const a=q+wd/2+5-(i+0.5)*(wd+10)/3; c.quadraticCurveTo(a+4,-hh+20+(i%2)*10,a-(wd+10)/6,-hh+6); } c.closePath(); c.fill(); c.stroke(); c.fillStyle='rgba(255,205,90,'+(0.75+0.25*Math.sin(T*6+q))+')'; c.beginPath(); c.roundRect(q-6,-hh+30,12,18,6); c.fill(); c.stroke(); const fl=1+0.15*Math.sin(T*9+q); c.fillStyle='#ffb347'; c.beginPath(); c.ellipse(q,-hh-20,6,11*fl,0,0,TAU); c.fill(); c.stroke(); }
  c.fillStyle=b1; c.beginPath(); c.moveTo(-100,20); c.lineTo(-100,-34); for(let i=0;i<5;i++){ const a=-100+i*40; c.lineTo(a+20,-34); c.lineTo(a+20,-20); c.lineTo(a+40,-20); c.lineTo(a+40,-34); } c.lineTo(100,20); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#2f1440'; c.beginPath(); c.moveTo(-22,20); c.lineTo(-22,-2); c.arc(0,-2,22,Math.PI,0); c.lineTo(22,20); c.closePath(); c.fill(); c.stroke();
  drawKing({x:0,y:-26,s:0.44,armor:2,crown:true,mood:'angry',mouth:near>0.8?0.35+0.3*Math.sin(T*4):0.1,fl:0.9,glow:0.5,lean:Math.sin(T*1.4)*0.03}); c.restore(); }
// '다음'을 누르면 여정을 지나 다음 판으로. 처음 판(1-1)에서 나올 때부터 보인다
{ const nx=document.getElementById('bNext'), old=nx.onclick; nx.onclick=function(){ const n=LV&&nextOf(LV.id); if(!LV||LV.id==='b5'||!n||!unlocked(n)) return old.apply(this,arguments); const me=this, ar=arguments; journey(LV.id,n,()=>old.apply(me,ar)); }; }
