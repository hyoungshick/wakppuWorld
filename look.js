// ════════ 그림 품질: 땅의 깊이와 재질, 앞쪽 흐린 풍경, 캐릭터의 그림자와 빛 ════════
'use strict';
// ───────── 땅: 테두리 아래로 부드러운 그늘이 지고, 깊어질수록 어두워지며, 겹겹이 지층 결이 보인다
drawTerrain=(function(_dt){ return function(x0,x1){ _dt(x0,x1); const i0=clamp(Math.floor(x0/DX)-1,0,N-1), i1=clamp(Math.ceil(x1/DX)+1,0,N-1), G=AW.ground;
    ctx.save(); ctx.beginPath(); ctx.moveTo(i0*DX,surf(i0)+16); for(let i=i0+1;i<=i1;i++) ctx.lineTo(i*DX,surf(i)+16); ctx.lineTo(i1*DX,cam.y+1400); ctx.lineTo(i0*DX,cam.y+1400); ctx.closePath(); ctx.clip();
    ctx.lineJoin='round'; ctx.lineCap='round';
    for(const [off,wd,a] of [[20,22,0.075],[34,30,0.05],[56,44,0.03]]){ ctx.beginPath(); ctx.moveTo(i0*DX,surf(i0)+off); for(let i=i0+1;i<=i1;i++) ctx.lineTo(i*DX,surf(i)+off); ctx.strokeStyle='rgba(90,50,80,'+a+')'; ctx.lineWidth=wd; ctx.stroke(); }
    // 지층 결: 눌린 자리를 따라 함께 휜다
    for(let r=0;r<4;r++){ const off=120+r*95; ctx.beginPath(); for(let i=i0;i<=i1;i+=2){ const y=base[i]+d[i]*Math.max(0,0.55-r*0.12)+off+Math.sin(i*0.09+r*2.1)*10; i===i0?ctx.moveTo(i*DX,y):ctx.lineTo(i*DX,y); } ctx.strokeStyle='rgba(255,255,255,'+(0.16-r*0.03)+')'; ctx.lineWidth=14-r*2; ctx.stroke();
      ctx.beginPath(); for(let i=i0;i<=i1;i+=2){ const y=base[i]+d[i]*Math.max(0,0.55-r*0.12)+off+12+Math.sin(i*0.09+r*2.1)*10; i===i0?ctx.moveTo(i*DX,y):ctx.lineTo(i*DX,y); } ctx.strokeStyle='rgba(90,50,80,'+(0.05-r*0.008)+')'; ctx.lineWidth=5; ctx.stroke(); }
    const dg=ctx.createLinearGradient(0,cam.y+120,0,cam.y+760); dg.addColorStop(0,'rgba(70,40,80,0)'); dg.addColorStop(1,'rgba(70,40,80,.22)'); ctx.fillStyle=dg; ctx.fillRect(x0-20,cam.y+120,x1-x0+40,1400);
    ctx.restore();
    // 윗면에 반짝이는 빛 알갱이
    for(let x=Math.floor(x0/90)*90;x<x1;x+=90){ const h=hsh(x*0.61); if(h<0.55) continue; const px=x+h*60, y=gY(px)+2, a=0.4+0.6*Math.max(0,Math.sin(T*2.2+px*0.03)); ctx.fillStyle='rgba(255,255,255,'+a+')'; ctx.beginPath(); ctx.ellipse(px,y,7,2.2,0,0,TAU); ctx.fill(); } }; })(drawTerrain);

// ───────── 앞쪽 풍경: 화면 맨 아래로 흐리게 지나가며 깊이를 만든다
function drawForeground(){ if(titleOn&&!LV) return; const w=(LV&&LV.world)||1, k=S*cam.z, sp=560, par=1.55, cx=cam.x*par, hgt=H*0.2, G=AW.ground;
  ctx.save(); ctx.globalAlpha=0.5; ctx.filter='none';
  const x0=Math.floor((cx-W/k)/sp)*sp;
  for(let x=x0;x<cx+W/k+sp;x+=sp){ const h=hsh(x*0.37+w*9); if(h<0.45) continue; const sx=W/2+(x+h*200-cx)*k*0.9, by=H+hgt*0.12, s=hgt*(0.7+h*0.6)/100; if(sx<-160||sx>W+160) continue;
    ctx.save(); ctx.translate(sx,by); ctx.scale(s,s); ctx.fillStyle=G.body[2]; const sw=Math.sin(T*1.2+x)*0.04; ctx.rotate(sw);
    if(w===1){ ctx.beginPath(); ctx.roundRect(-14,-120,28,120,10); ctx.fill(); ctx.beginPath(); ctx.ellipse(0,-134,10,18,0,0,TAU); ctx.fill(); ctx.beginPath(); blob(ctx,-40,-10,30); blob(ctx,38,-6,26); ctx.fill(); }
    else if(w===2){ ctx.beginPath(); ctx.roundRect(-10,-90,20,90,8); ctx.fill(); ctx.beginPath(); ctx.ellipse(0,-90,60,40,0,Math.PI,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(50,-10,40,12,0,0,TAU); ctx.fill(); }
    else if(w===3){ for(const q of [-1,0,1]){ ctx.save(); ctx.rotate(q*0.3); const L=q?90:140; ctx.beginPath(); ctx.moveTo(-18,0); ctx.lineTo(-18,-L*0.75); ctx.lineTo(0,-L); ctx.lineTo(18,-L*0.75); ctx.lineTo(18,0); ctx.fill(); ctx.restore(); } }
    else if(w===4){ ctx.beginPath(); for(let q=0;q<5;q++) blob(ctx,-60+q*30,-20-Math.sin(q*1.3)*14,34); ctx.fill(); ctx.beginPath(); ctx.roundRect(-4,-110,8,90,4); ctx.fill(); ctx.beginPath(); for(let q=0;q<5;q++){ const a=q/5*TAU; blob(ctx,Math.cos(a)*14,-118+Math.sin(a)*14,11); } ctx.fill(); }
    else { let y=0; for(let q=0;q<4;q++){ const kw=90-q*14; ctx.beginPath(); ctx.roundRect(-kw/2,y-34,kw,32,9); ctx.fill(); y-=36; } }
    ctx.restore(); }
  ctx.restore();
  const fg=ctx.createLinearGradient(0,H*0.86,0,H); fg.addColorStop(0,'rgba(255,255,255,0)'); fg.addColorStop(1,'rgba(255,255,255,.16)'); ctx.fillStyle=fg; ctx.fillRect(0,H*0.86,W,H*0.14); }
drawAtmos=(function(_da){ return function(dt){ if(!titleOn&&document.getElementById('map').hidden) drawForeground(); _da(dt); }; })(drawAtmos);

// ───────── 캐릭터: 땅에 드리운 그림자, 하늘빛 테두리 광, 땅에서 올라오는 반사광
function groundShadow(x,y,r){ const gy=gY(x), hgt=clamp((gy-y-r)/420,0,1), a=0.2*(1-hgt*0.75), w=r*(1.05-hgt*0.35); if(gy-y>900) return; ctx.fillStyle='rgba(80,45,75,'+a+')'; ctx.beginPath(); ctx.ellipse(x,gy+4,w,Math.max(3,r*0.2*(1-hgt*0.5)),0,0,TAU); ctx.fill(); }
drawBall=(function(_db){ return function(dt){ const b=ball, r=b.r; groundShadow(b.x,b.y,r); _db(dt);
    const sq=b.sqz??1; if(sq<0.98) return; ctx.save(); ctx.lineCap='round';
    const sun=AW.glow?clamp((AW.glow.x-0.5)*2,-1,1):0.5, a0=-Math.PI/2+sun*0.9;
    ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=Math.max(2,r*0.07); ctx.beginPath(); ctx.arc(b.x,b.y,r-ctx.lineWidth*0.6,a0-0.55,a0+0.55); ctx.stroke();
    const gcol=AW.ground.body[0]; ctx.globalAlpha=0.5; ctx.strokeStyle=gcol; ctx.lineWidth=Math.max(2,r*0.09); ctx.beginPath(); ctx.arc(b.x,b.y,r-ctx.lineWidth*0.7,Math.PI*0.25,Math.PI*0.75); ctx.stroke();
    ctx.restore(); }; })(drawBall);
drawDrop=(function(_dd){ return function(q,face){ groundShadow(q.x,q.y,q.r*0.9); return _dd(q,face); }; })(drawDrop);
