// ════════ 1-2 마을 뒷길: 광장 표시 ════════
// 둥글게 선 왁스 한가운데 바닥에 빛나는 원을 그려, 여기서 터뜨리면 된다는 것을 보여 준다.
'use strict';
resetMech=(function(_r){ return function(){ _r(); window.PLAZAS=[]; }; })(resetMech);
drawMechBack=(function(_d){ return function(x0,x1){ _d(x0,x1); for(const P of (window.PLAZAS||[])){ if(P.x<x0-300||P.x>x1+300) continue;
  const left=waxes.some(o=>o.alive&&Math.abs(o.x-P.x)<200); if(!left) continue;
  const y=gY(P.x)-6, k=0.5+0.5*Math.sin(T*5);
  ctx.save(); ctx.translate(P.x,y); ctx.scale(1,0.28);
  ctx.fillStyle='rgba(255,214,110,'+(0.18+0.14*k)+')'; ctx.beginPath(); ctx.arc(0,0,150,0,TAU); ctx.fill();
  ctx.strokeStyle='rgba(255,190,70,'+(0.55+0.35*k)+')'; ctx.lineWidth=10; ctx.setLineDash([26,18]); ctx.lineDashOffset=-T*60; ctx.beginPath(); ctx.arc(0,0,150+k*10,0,TAU); ctx.stroke();
  ctx.restore(); } }; })(drawMechBack);
// 굴뚝 굴: 길게 이어진 마을 집들. 아래쪽 아치로 속살만 지나간다
drawRocks=(function(_d){ return function(x0,x1){ const hs=rocks.filter(r=>r.house); for(const r of hs){ r._h=r.h; r.h=99999; } _d(x0,x1); for(const r of hs) r.h=r._h;
  const cols=[['#ffd6e4','#f49ab8'],['#fff0c9','#f2c46a'],['#dff3e4','#8fcfa2'],['#e6defa','#a993e0']];
  for(const r of hs){ if(r.x+r.w<x0||r.x>x1) continue; const n=Math.max(1,Math.round(r.w/250)), hw=r.w/n, base=r.y+r.h;
    for(let i=0;i<n;i++){ const hx=r.x+i*hw, c=cols[i%4], top=r.y+((i*37)%3)*22, roofH=70+((i*53)%3)*14;
      ctx.fillStyle='rgba(80,50,90,.12)'; rr(hx+6,top+8,hw,base-top,10); ctx.fill();
      ctx.fillStyle=c[0]; rr(hx,top,hw,base-top,10); ctx.fill(); ctx.strokeStyle=c[1]; ctx.lineWidth=3; ctx.stroke();
      ctx.fillStyle=c[1]; ctx.beginPath(); ctx.moveTo(hx-14,top+6); ctx.quadraticCurveTo(hx+hw/2,top-roofH*1.25,hx+hw+14,top+6); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#fff'; ctx.globalAlpha=0.5; ctx.beginPath(); ctx.ellipse(hx+hw*0.32,top-roofH*0.35,hw*0.16,9,-0.3,0,TAU); ctx.fill(); ctx.globalAlpha=1;
      if(i%2===0){ ctx.fillStyle=c[1]; rr(hx+hw*0.7,top-roofH*0.9,26,48,5); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.6)'; for(let k=0;k<3;k++){ const ph=(T*0.4+k/3+i*0.13)%1; ctx.globalAlpha=0.6*(1-ph); ctx.beginPath(); ctx.arc(hx+hw*0.7+13+Math.sin(ph*6+k)*8,top-roofH*0.9-ph*90,8+ph*14,0,TAU); ctx.fill(); } ctx.globalAlpha=1; }
      for(let w=0;w<2;w++){ const wx=hx+hw*(0.24+w*0.4), wy=top+40; const lit=0.5+0.5*Math.sin(T*2+i+w*2);
        ctx.fillStyle='rgba(255,226,140,'+(0.55+0.35*lit)+')'; rr(wx,wy,hw*0.2,44,8); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke(); ctx.beginPath(); ctx.moveTo(wx+hw*0.1,wy); ctx.lineTo(wx+hw*0.1,wy+44); ctx.stroke(); }
      ctx.fillStyle='rgba(255,255,255,.55)'; for(let k=0;k<5;k++){ ctx.beginPath(); ctx.arc(hx+hw*(0.1+k*0.2),top+4,7,0,TAU); ctx.fill(); } }
    // 아래쪽 통로: 집들 밑으로 뚫린 아치
    ctx.fillStyle='#8a5a7a'; ctx.globalAlpha=0.55; rr(r.x+6,base-26,r.w-12,26,10); ctx.fill(); ctx.globalAlpha=1;
    ctx.fillStyle='rgba(255,214,140,.5)'; for(let x=r.x+60;x<r.x+r.w-30;x+=140){ ctx.beginPath(); ctx.arc(x,base-14,4+Math.sin(T*3+x)*1.5,0,TAU); ctx.fill(); }
    ctx.strokeStyle='#fff'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(r.x+6,base); ctx.lineTo(r.x+r.w-6,base); ctx.stroke(); } }; })(drawRocks);
