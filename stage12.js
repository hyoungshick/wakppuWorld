// ════════ 1-2 마을 뒷길: 광장 표시 ════════
// 둥글게 선 왁스 한가운데 바닥이 은은하게 빛나, 여기서 터뜨리면 된다는 것을 보여 준다(점선 테두리는 뺐다).
'use strict';
resetMech=(function(_r){ return function(){ _r(); window.PLAZAS=[]; }; })(resetMech);
drawMechBack=(function(_d){ return function(x0,x1){ _d(x0,x1); for(const P of (window.PLAZAS||[])){ if(P.x<x0-300||P.x>x1+300) continue;
  const left=waxes.some(o=>o.alive&&Math.abs(o.x-P.x)<200); if(!left) continue;
  const y=gY(P.x)-6, k=0.5+0.5*Math.sin(T*5);
  ctx.save(); ctx.translate(P.x,y); ctx.scale(1,0.28);
  ctx.fillStyle='rgba(255,214,110,'+(0.18+0.14*k)+')'; ctx.beginPath(); ctx.arc(0,0,150,0,TAU); ctx.fill();
  ctx.restore(); } }; })(drawMechBack);
// 굴뚝 굴: 길게 이어진 마을 집들. 아래쪽 아치로 속살만 지나간다
drawRocks=(function(_d){ return function(x0,x1){ const hs=rocks.filter(r=>r.house); for(const r of hs){ r._h=r.h; r.h=99999; } _d(x0,x1); for(const r of hs) r.h=r._h;
  const cols=matW()===2?[['#e9f7dc','#ff9fb8'],['#fff3e2','#f5b98a'],['#dff4f0','#b7a2ea'],['#fdeef4','#7fcfae']]:[['#fff1ea','#ff9fb4'],['#fff6e0','#f5bd7c'],['#ffe9ee','#f58fa9'],['#fff3f7','#d9a5e0']];   // 늪은 버섯 갓 지붕, 언덕은 과자집
  for(const r of hs){ if(r.x+r.w<x0||r.x>x1) continue; const n=Math.max(1,Math.round(r.w/250)), hw=r.w/n, base=r.y+r.h;
    for(let i=0;i<n;i++){ const hx=r.x+i*hw, c=cols[i%4], top=r.y+((i*37)%3)*22, roofH=70+((i*53)%3)*14;
      ctx.fillStyle='rgba(80,50,90,.12)'; rr(hx+6,top+8,hw,base-top,10); ctx.fill();
      ctx.fillStyle=c[0]; rr(hx,top,hw,base-top,10); ctx.fill(); ctx.strokeStyle=c[1]; ctx.lineWidth=3; ctx.stroke();
      if(i%2===0){ ctx.fillStyle=c[1]; rr(hx+hw*0.7,top-roofH*0.9,26,48,5); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.6)'; for(let k=0;k<3;k++){ const ph=(T*0.4+k/3+i*0.13)%1; ctx.globalAlpha=0.6*(1-ph); ctx.beginPath(); ctx.arc(hx+hw*0.7+13+Math.sin(ph*6+k)*8,top-roofH*0.9-ph*90,8+ph*14,0,TAU); ctx.fill(); } ctx.globalAlpha=1; }
      { const g=ctx.createLinearGradient(hx,0,hx+hw,0); g.addColorStop(0,'rgba(255,255,255,.4)'); g.addColorStop(0.4,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(110,60,100,.14)'); ctx.fillStyle=g; rr(hx,top,hw,base-top,10); ctx.fill(); }
      ctx.fillStyle='rgba(90,50,90,.13)'; ctx.fillRect(hx+3,top+4,hw-6,16);
      ctx.fillStyle=c[1]; ctx.beginPath(); ctx.moveTo(hx-16,top+4); ctx.quadraticCurveTo(hx+hw*0.04,top-roofH*0.86,hx+hw/2,top-roofH*0.9); ctx.quadraticCurveTo(hx+hw*0.96,top-roofH*0.86,hx+hw+16,top+4); ctx.quadraticCurveTo(hx+hw/2,top+20,hx-16,top+4); ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.8)'; for(const [u,v,q] of [[0.2,0.3,9],[0.4,0.62,12],[0.62,0.34,10],[0.8,0.42,8],[0.5,0.14,6]]){ ctx.beginPath(); ctx.ellipse(hx+hw*u,top-roofH*v,q*1.25,q*0.8,0,0,TAU); ctx.fill(); }
      for(let w=0;w<2;w++){ const wx=hx+hw*(0.24+w*0.4), wy=top+40; const lit=0.5+0.5*Math.sin(T*2+i+w*2);
        ctx.fillStyle='rgba(255,226,140,'+(0.55+0.35*lit)+')'; rr(wx,wy,hw*0.2,44,8); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke(); ctx.beginPath(); ctx.moveTo(wx+hw*0.1,wy); ctx.lineTo(wx+hw*0.1,wy+44); ctx.stroke(); }
      ctx.fillStyle=MAT[matW()].pole[1]; for(let k=0;k<3;k++) leafAt(hx+hw*(0.2+k*0.3),base-24,22,8,-Math.PI/2+(k-1)*0.5,MAT[matW()].top); }
    // 아래쪽 통로: 집들 밑으로 뚫린 아치
    ctx.fillStyle='#8a5a7a'; ctx.globalAlpha=0.55; rr(r.x+6,base-26,r.w-12,26,10); ctx.fill(); ctx.globalAlpha=1;
    ctx.fillStyle='rgba(255,214,140,.5)'; for(let x=r.x+60;x<r.x+r.w-30;x+=140){ ctx.beginPath(); ctx.arc(x,base-14,4+Math.sin(T*3+x)*1.5,0,TAU); ctx.fill(); }
    ctx.strokeStyle='#fff'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(r.x+6,base); ctx.lineTo(r.x+r.w-6,base); ctx.stroke(); }
    for(const r of rocks) if(r.fence&&r.x+r.w>x0&&r.x<x1) drawFence(r); }; })(drawRocks);
// 울타리와 굴뚝: 깨지지 않는 땅과 같은 딸기색에 크림을 얹는다. 버섯 지붕에 가리지 않게 집보다 앞에 그린다
function drawFence(r){ const g=ctx.createLinearGradient(r.x,0,r.x+r.w,0); g.addColorStop(0,'#ff9dbb'); g.addColorStop(1,'#e2668f'); ctx.save(); ctx.lineJoin='round';
  ctx.fillStyle=g; rr(r.x,r.y,r.w,r.h,10); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(r.x+6,r.y+12,4,r.h-18); ctx.fillStyle='rgba(150,40,85,.28)'; for(const q of [0.38,0.68]) ctx.fillRect(r.x+r.w*q-1.5,r.y+10,3,r.h-16);
  ctx.strokeStyle=edgeInk(); ctx.lineWidth=3.4; rr(r.x,r.y,r.w,r.h,10); ctx.stroke();
  ctx.fillStyle='#fff3f6'; ctx.beginPath(); ctx.roundRect(r.x-4,r.y-5,r.w+8,14,7); ctx.fill(); ctx.stroke(); ctx.beginPath(); for(const [q,L] of [[0.2,11],[0.52,17],[0.82,9]]) ctx.roundRect(r.x+r.w*q-4,r.y+3,8,L,4); ctx.fill(); ctx.restore(); }
