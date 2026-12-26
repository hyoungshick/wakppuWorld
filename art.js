// ════════ 월드 그림: 파스텔 동화 풍경 ════════
// 먼 배경은 월드마다 한 번 그려 두고(타일) 시차로 흘려 보낸다. 땅, 소품, 날리는 것은 매 프레임 그린다.
'use strict';
function hsh(i){ const x=Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); }
function mul32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function vgrad(c,y0,y1,stops){ const g=c.createLinearGradient(0,y0,0,y1); stops.forEach((s,i)=>g.addColorStop(Array.isArray(s)?s[0]:i/(stops.length-1),Array.isArray(s)?s[1]:s)); return g; }
function blob(c,x,y,r){ c.moveTo(x+r,y); c.arc(x,y,r,0,TAU); }
function star5(c,x,y,r,ri){ c.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, q=i%2?ri:r; c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } c.closePath(); }

// ───────── 월드별 정의
const ARTW=[null,
 { // 1 왁스 언덕: 딸기우유 빛 새벽, 크림 녹아 흐르는 언덕
  sky:[[0,'#f9c9e0'],[0.45,'#ffd9d6'],[0.8,'#ffebd9'],[1,'#fff5e2']], glow:{x:0.76,y:0.58,r:0.55,c:'255,236,200'}, sun:'#fff4d6',
  clouds:{c:'#fffaf6',s:'#f7d6e4',n:7,y:[0.08,0.4]}, mote:'motes', candle:'#f2c1d6',
  layers:[
   {par:0.11,y:60,h:230,w:1500,base:'#f3c3d8',draw:(c,w,h,R)=>{ c.fillStyle=vgrad(c,0,h,['#f6cde0','#efb9d1']); c.beginPath(); c.moveTo(0,h); for(let x=0;x<=w;x+=20) c.lineTo(x,h*0.45-Math.sin(x/w*TAU*2)*28-Math.sin(x/w*TAU*5+1)*14); c.lineTo(w,h); c.fill();
      for(let i=0;i<9;i++){ const x=R()*w, y=h*0.45-Math.sin(x/w*TAU*2)*28-Math.sin(x/w*TAU*5+1)*14, ch=24+R()*30; c.fillStyle='#f9d7e6'; c.beginPath(); c.roundRect(x-6,y-ch,12,ch+6,4); c.fill(); c.fillStyle='rgba(255,210,150,.9)'; c.beginPath(); c.ellipse(x,y-ch-7,3,6,0,0,TAU); c.fill(); } }},
   {par:0.24,y:110,h:250,w:1400,base:'#fbe3cf',draw:(c,w,h,R)=>{ // 녹아내린 왁스 대지
      for(let i=0;i<6;i++){ const cx=(i+0.3+R()*0.4)*w/6, mw=150+R()*110, mh=80+R()*90, top=h-mh; c.fillStyle=vgrad(c,top,h,['#fff3e3','#fbdcc4']); c.beginPath(); c.moveTo(cx-mw/2-30,h); c.quadraticCurveTo(cx-mw/2,top+20,cx-mw/2+16,top); c.lineTo(cx+mw/2-16,top); c.quadraticCurveTo(cx+mw/2,top+20,cx+mw/2+30,h); c.fill();
        c.fillStyle='#fffaf2'; c.beginPath(); c.roundRect(cx-mw/2+10,top-8,mw-20,18,9); c.fill(); for(let k=0;k<5;k++){ const dx=cx-mw/2+20+R()*(mw-40), dl=14+R()*34; c.beginPath(); c.roundRect(dx-5,top,10,dl,5); c.fill(); }
        c.fillStyle='rgba(240,190,170,.35)'; c.beginPath(); c.moveTo(cx+mw*0.15,top+10); c.lineTo(cx+mw/2-16,top+8); c.quadraticCurveTo(cx+mw/2,top+28,cx+mw/2+30,h); c.lineTo(cx+mw*0.3,h); c.fill();
        for(let k=0;k<2;k++){ const x=cx-mw*0.3+R()*mw*0.6; c.fillStyle='#ffeef5'; c.beginPath(); c.roundRect(x-5,top-26,10,22,3); c.fill(); c.fillStyle='rgba(255,200,130,.95)'; c.beginPath(); c.ellipse(x,top-31,3,5.5,0,0,TAU); c.fill(); } } }},
   {par:0.42,y:185,h:190,w:1300,base:'#ffd4c4',draw:(c,w,h,R)=>{ c.fillStyle=vgrad(c,0,h,['#ffdcc9','#fcc6b6']); c.beginPath(); c.moveTo(0,h); for(let x=0;x<=w;x+=16) c.lineTo(x,h*0.5-Math.sin(x/w*TAU*3)*22-Math.sin(x/w*TAU*7)*8); c.lineTo(w,h); c.fill();
      for(let i=0;i<10;i++){ const x=R()*w, y=h*0.5-Math.sin(x/w*TAU*3)*22-Math.sin(x/w*TAU*7)*8; c.strokeStyle='#e9a6a0'; c.lineWidth=3; c.beginPath(); c.moveTo(x,y+4); c.lineTo(x,y-22); c.stroke(); c.fillStyle=['#fff0f6','#ffe2ef','#fff6dc'][i%3]; c.beginPath(); blob(c,x,y-30,13); blob(c,x-9,y-24,9); blob(c,x+9,y-24,9); c.fill(); }
      for(let i=0;i<60;i++){ const x=R()*w, y=h*0.55+R()*h*0.4; c.fillStyle=['#fff4f8','#ffe0ec','#fff6d6'][i%3]; c.beginPath(); c.arc(x,y,1.6+R()*2,0,TAU); c.fill(); } }} ],
  ground:{body:['#f59db0','#dd7893','#bf5d7f'], rim:'#fff8ef', rimS:'rgba(160,60,100,.45)', hl:'#ffffff', style:'frost', dots:['#ff8fb0','#8fd6ff','#ffe07a','#b49cff','#7fe0b8']},
  rock:{f:['#fff6ea','#fbe2cf'],s:'#e9c3ad',top:'#fffdf8',drip:true}, prop:'candy', vig:'190,120,150' },
 { // 2 슬라임 늪: 박하빛 안개, 젤리 버섯과 연잎
  sky:[[0,'#c8e6ff'],[0.4,'#d4f3ec'],[0.8,'#e9fae6'],[1,'#f8fbe0']], glow:{x:0.3,y:0.5,r:0.6,c:'230,255,240'}, sun:'#fbfff0',
  clouds:{c:'#fbfffd',s:'#d2efe6',n:6,y:[0.06,0.3]}, mote:'bubbles', candle:'#bfe3dd',
  layers:[
   {par:0.09,y:70,h:300,w:1500,base:'#c6ece2',draw:(c,w,h,R)=>{ c.fillStyle='rgba(190,232,220,.9)';
      for(let i=0;i<8;i++){ const x=(i+R())*w/8, top=h*0.2+R()*h*0.25; c.fillRect(x-5,top,10,h-top); c.beginPath(); for(let k=0;k<6;k++) blob(c,x-50+k*20,top+Math.sin(k)*8,30+R()*12); c.fill();
        for(let k=0;k<7;k++){ const sx=x-60+k*20+R()*8, sl=40+R()*80; c.beginPath(); c.roundRect(sx-3,top,6,sl,3); c.fill(); c.beginPath(); c.arc(sx,top+sl,5,0,TAU); c.fill(); } }
      c.fillStyle=vgrad(c,h*0.7,h,['rgba(198,236,226,0)','#c6ece2']); c.fillRect(0,h*0.7,w,h*0.3); }},
   {par:0.22,y:120,h:260,w:1400,base:'#b2e4d6',draw:(c,w,h,R)=>{ // 젤리 버섯 숲
      for(let i=0;i<7;i++){ const x=(i+0.2+R()*0.6)*w/7, sh=90+R()*110, cw=80+R()*60, base=h; const col=['#ffc3dc','#d9c6ff','#ffd9b8','#c4ecff'][i%4];
        c.fillStyle='#e9fbf4'; c.beginPath(); c.moveTo(x-10,base); c.quadraticCurveTo(x-6,base-sh*0.6,x-8,base-sh); c.lineTo(x+8,base-sh); c.quadraticCurveTo(x+6,base-sh*0.6,x+12,base); c.fill();
        c.fillStyle=col; c.beginPath(); c.ellipse(x,base-sh,cw/2,cw*0.3,0,Math.PI,TAU); c.quadraticCurveTo(x,base-sh+cw*0.12,x-cw/2,base-sh); c.fill();
        c.fillStyle='rgba(255,255,255,.75)'; for(let k=0;k<4;k++){ c.beginPath(); c.arc(x-cw*0.3+k*cw*0.2,base-sh-cw*0.12-(k%2)*6,3+R()*3,0,TAU); c.fill(); }
        c.fillStyle='rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x-cw*0.18,base-sh-cw*0.17,cw*0.14,cw*0.05,-0.3,0,TAU); c.fill(); }
      c.fillStyle=vgrad(c,h*0.72,h,['rgba(178,228,214,0)','#b2e4d6']); c.fillRect(0,h*0.72,w,h*0.28); }},
   {par:0.4,y:185,h:170,w:1300,base:'#a6e2d4',draw:(c,w,h,R)=>{ c.fillStyle=vgrad(c,h*0.55,h,['#c3f0e7','#a6e2d4']); c.fillRect(0,h*0.55,w,h*0.45);
      c.strokeStyle='rgba(255,255,255,.6)'; c.lineWidth=2; for(let i=0;i<24;i++){ const x=R()*w, y=h*0.62+R()*h*0.3; c.beginPath(); c.moveTo(x,y); c.lineTo(x+20+R()*30,y); c.stroke(); }
      for(let i=0;i<16;i++){ const x=R()*w; c.strokeStyle='#8fcfb3'; c.lineWidth=3; c.beginPath(); c.moveTo(x,h*0.6); c.quadraticCurveTo(x+6,h*0.4,x+R()*14-7,h*0.18+R()*h*0.15); c.stroke(); c.fillStyle='#c79a86'; c.beginPath(); c.roundRect(x-3+R()*4-2,h*0.2+R()*h*0.12,7,22,4); c.fill(); }
      for(let i=0;i<10;i++){ const x=R()*w, y=h*0.6+R()*h*0.3; c.fillStyle='#8ed6b4'; c.beginPath(); c.ellipse(x,y,22,7,0,0.25,TAU-0.25); c.lineTo(x,y); c.fill(); if(i%3===0){ c.fillStyle='#ffc6dc'; c.beginPath(); blob(c,x+4,y-6,5); blob(c,x-2,y-7,4); c.fill(); } } }} ],
  ground:{body:['#4fb393','#36907a','#276f64'], rim:'#a9ef9f', rimS:'rgba(20,90,80,.45)', hl:'#ffffff', style:'jelly', dots:['#ffffff']},
  rock:{f:['#bdf3e6','#8fdccb'],s:'#6fc0ae',top:'#eafffa',jelly:true}, prop:'swamp', vig:'70,140,130' },
 { // 3 구슬 골짜기: 별빛 황혼, 유리 결정과 떠 있는 구슬
  sky:[[0,'#a9a7ee'],[0.35,'#c6cdfb'],[0.72,'#e7dcfb'],[1,'#ffe0ee']], glow:{x:0.24,y:0.22,r:0.35,c:'255,250,230'}, moon:true, stars:70,
  clouds:{c:'#f1ecff',s:'#c9c2f2',n:4,y:[0.12,0.36]}, mote:'sparkle', candle:'#b9b4ef', planets:true,
  layers:[
   {par:0.06,y:40,h:420,w:1600,base:'#cbc8f8',draw:(c,w,h,R)=>{ for(let i=0;i<12;i++){ const x=(i+R())*w/12, sh=h*(0.35+R()*0.55), sw=26+R()*30; c.fillStyle=['#d3d0fb','#cac6f6','#dcd4fb'][i%3]; c.beginPath(); c.moveTo(x-sw,h); c.lineTo(x-sw*0.6,h-sh*0.85); c.lineTo(x,h-sh); c.lineTo(x+sw*0.5,h-sh*0.8); c.lineTo(x+sw,h); c.fill(); c.fillStyle='rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x,h-sh); c.lineTo(x-sw*0.6,h-sh*0.85); c.lineTo(x-sw*0.3,h); c.lineTo(x,h); c.fill(); } }},
   {par:0.18,y:110,h:270,w:1400,base:'#b5bff0',draw:(c,w,h,R)=>{ // 줄무늬 지층의 메사
      for(let i=0;i<5;i++){ const cx=(i+0.5)*w/5+(R()-0.5)*80, mw=200+R()*120, mh=110+R()*120, top=h-mh;
        c.save(); c.beginPath(); c.moveTo(cx-mw/2-40,h); c.lineTo(cx-mw/2,top+12); c.quadraticCurveTo(cx-mw/2,top,cx-mw/2+14,top); c.lineTo(cx+mw/2-14,top); c.quadraticCurveTo(cx+mw/2,top,cx+mw/2,top+12); c.lineTo(cx+mw/2+40,h); c.closePath(); c.clip();
        const bands=['#c4cdf7','#b6c1f2','#cbc6f6','#b2bcef','#d2d0fb']; let y=top; let k=0; while(y<h){ const bh=14+R()*22; c.fillStyle=bands[k++%bands.length]; c.fillRect(cx-mw,y,mw*2,bh); y+=bh; }
        c.fillStyle='rgba(120,120,200,.16)'; c.fillRect(cx+mw*0.15,top,mw,h-top); c.restore();
        c.fillStyle='rgba(255,255,255,.6)'; c.fillRect(cx-mw/2+14,top,mw-28,3); } }},
   {par:0.38,y:190,h:200,w:1300,base:'#c2cdf6',draw:(c,w,h,R)=>{ c.fillStyle=vgrad(c,0,h,['#cfd8fb','#bfcaf5']); c.beginPath(); c.moveTo(0,h); for(let x=0;x<=w;x+=16) c.lineTo(x,h*0.55-Math.sin(x/w*TAU*2+1)*18-Math.sin(x/w*TAU*9)*5); c.lineTo(w,h); c.fill();
      for(let i=0;i<9;i++){ const x=R()*w, y=h*0.55-Math.sin(x/w*TAU*2+1)*18+4, n=3+((R()*3)|0); for(let k=0;k<n;k++){ const a=-0.5+k/(n-1||1)*1.0+(R()-0.5)*0.3, L=26+R()*34, wd=7+R()*4; c.save(); c.translate(x+(k-n/2)*6,y); c.rotate(a); c.fillStyle=['#e6f4ff','#f7dcff','#d9e8ff','#ffe2f2'][(i+k)%4]; c.beginPath(); c.moveTo(-wd,0); c.lineTo(-wd,-L*0.8); c.lineTo(0,-L); c.lineTo(wd,-L*0.8); c.lineTo(wd,0); c.fill(); c.fillStyle='rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(-wd,0); c.lineTo(-wd,-L*0.8); c.lineTo(0,-L); c.lineTo(0,0); c.fill(); c.restore(); } } }} ],
  ground:{body:['#8298ea','#6177d0','#4c5fb4'], rim:'#eef3ff', rimS:'rgba(50,64,150,.45)', hl:'#ffffff', style:'glass', dots:['#ff9fc8','#8fd0ff','#ffe58a','#b7a2ff','#9ff0cf']},
  rock:{f:['#e3e6ff','#c4c9f6'],s:'#9fa6e0',top:'#ffffff',crystal:true}, prop:'crystal', vig:'90,90,170' },
 { // 4 말랑이 숲: 솜사탕 나무와 꽃잎, 비스듬한 햇살
  sky:[[0,'#ffd0e6'],[0.45,'#ffe0de'],[0.8,'#fff0dc'],[1,'#fff8e0']], glow:{x:0.7,y:0.15,r:0.6,c:'255,246,220'}, rays:true, sun:'#fffbe8',
  clouds:{c:'#fffafc',s:'#f8d8e6',n:5,y:[0.05,0.25]}, mote:'petals', candle:'#f3c6db',
  layers:[
   {par:0.08,y:60,h:360,w:1500,base:'#f6d3e6',draw:(c,w,h,R)=>{ for(let i=0;i<10;i++){ const x=(i+R())*w/10, top=h*0.15+R()*h*0.3, cr=60+R()*40; c.fillStyle='#f0cddc'; c.fillRect(x-4,top,8,h-top); c.fillStyle=['#f9d6e8','#f2d2f2','#fde0dc'][i%3]; c.beginPath(); blob(c,x,top,cr); blob(c,x-cr*0.7,top+cr*0.3,cr*0.7); blob(c,x+cr*0.7,top+cr*0.3,cr*0.7); c.fill(); }
      c.fillStyle=vgrad(c,h*0.6,h,['rgba(246,211,230,0)','#f6d3e6']); c.fillRect(0,h*0.6,w,h*0.4); }},
   {par:0.2,y:120,h:320,w:1400,base:'#d4efb8',draw:(c,w,h,R)=>{ c.fillStyle=vgrad(c,h*0.7,h,['#ddf3c4','#cdeab0']); c.beginPath(); c.moveTo(0,h); for(let x=0;x<=w;x+=20) c.lineTo(x,h*0.8-Math.sin(x/w*TAU*2)*10); c.lineTo(w,h); c.fill();
      for(let i=0;i<7;i++){ const x=(i+0.2+R()*0.6)*w/7, top=h*0.12+R()*h*0.25, cr=52+R()*30; const tr=c.createLinearGradient(x-8,0,x+8,0); tr.addColorStop(0,'#f0c8b4'); tr.addColorStop(1,'#d9a996'); c.fillStyle=tr; c.beginPath(); c.moveTo(x-9,h*0.82); c.quadraticCurveTo(x-4,top+cr,x-5,top); c.lineTo(x+5,top); c.quadraticCurveTo(x+4,top+cr,x+11,h*0.82); c.fill();
        const cols=[['#ffc8de','#ffb1cf'],['#e4cbff','#d1b2f8'],['#ffd9c2','#ffc2a8'],['#ffe6f2','#ffc9e0']][i%4]; c.fillStyle=cols[1]; c.beginPath(); blob(c,x,top+8,cr); blob(c,x-cr*0.75,top+cr*0.35,cr*0.72); blob(c,x+cr*0.75,top+cr*0.35,cr*0.72); c.fill();
        c.fillStyle=cols[0]; c.beginPath(); blob(c,x-cr*0.15,top-4,cr*0.82); blob(c,x-cr*0.8,top+cr*0.22,cr*0.55); blob(c,x+cr*0.6,top+cr*0.18,cr*0.55); c.fill();
        c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x-cr*0.35,top-cr*0.35,cr*0.28,cr*0.14,-0.4,0,TAU); c.fill(); } }},
   {par:0.4,y:190,h:190,w:1300,base:'#c7e9a4',draw:(c,w,h,R)=>{ c.fillStyle=vgrad(c,0,h,['#d3efb0','#c1e69c']); c.beginPath(); c.moveTo(0,h); for(let x=0;x<=w;x+=16) c.lineTo(x,h*0.6-Math.sin(x/w*TAU*3)*14); c.lineTo(w,h); c.fill();
      for(let i=0;i<9;i++){ const x=R()*w, y=h*0.6-Math.sin(x/w*TAU*3)*14+3, s=0.7+R()*0.6; c.fillStyle='#fff6ec'; c.beginPath(); c.roundRect(x-5*s,y-22*s,10*s,24*s,4); c.fill(); c.fillStyle=['#ff9fb8','#ffb27e','#c7a2ff'][i%3]; c.beginPath(); c.ellipse(x,y-22*s,18*s,12*s,0,Math.PI,TAU); c.fill(); c.fillStyle='#fff'; for(let k=-1;k<=1;k++){ c.beginPath(); c.arc(x+k*8*s,y-27*s+Math.abs(k)*3*s,2.6*s,0,TAU); c.fill(); } }
      for(let i=0;i<14;i++){ const x=R()*w, y=h*0.62-Math.sin(x/w*TAU*3)*14; c.fillStyle='#b4e08e'; c.beginPath(); blob(c,x,y,14+R()*10); blob(c,x+14,y+3,11); blob(c,x-12,y+4,10); c.fill(); } }} ],
  ground:{body:['#b98a62','#9c6f4e','#7d573f'], rim:'#a4e06a', rimS:'rgba(70,110,40,.5)', hl:'#ffffff', style:'grass', dots:['#ffffff','#ffd1e3','#fff2a6']},
  rock:{f:['#ecc9a0','#c8976a'],s:'#a9794f',top:'#c9ec9e',moss:true,bark:true}, prop:'forest', vig:'200,120,150' },
 { // 5 딸깍 탑: 오로라가 흐르는 라벤더 밤, 키캡을 쌓은 탑
  sky:[[0,'#625fbd'],[0.3,'#8f80d6'],[0.62,'#c9a6e6'],[0.85,'#f4c0e2'],[1,'#ffd8e4']], glow:{x:0.5,y:0.9,r:0.7,c:'255,215,235'}, stars:110, aurora:true,
  clouds:{c:'#e9dcff',s:'#b9a6e8',n:3,y:[0.3,0.5]}, mote:'fireflies', candle:'#a896dd',
  layers:[
   {par:0.05,y:40,h:460,w:1700,base:'#a898db',draw:(c,w,h,R)=>{ for(let t=0;t<4;t++){ const x=(t+0.3+R()*0.4)*w/4, n=6+((R()*5)|0); let y=h; for(let k=0;k<n;k++){ const kw=(130-k*12)*(0.6+R()*0.3), kh=36+R()*16; c.fillStyle=['#ad9de0','#b5a5e6','#a594da'][k%3]; c.beginPath(); c.roundRect(x-kw/2,y-kh,kw,kh,10); c.fill(); c.fillStyle='rgba(255,255,255,.18)'; c.beginPath(); c.roundRect(x-kw/2+6,y-kh+4,kw-12,kh*0.45,7); c.fill();
          for(let q=0;q<3;q++) if(R()<0.5){ c.fillStyle='rgba(255,226,160,.85)'; c.fillRect(x-kw/2+10+q*(kw-24)/3,y-kh*0.42,6,6); } y-=kh+2; }
        c.strokeStyle='#ad9de0'; c.lineWidth=3; c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-40); c.stroke(); c.fillStyle='rgba(255,170,200,.95)'; c.beginPath(); c.arc(x,y-42,4,0,TAU); c.fill(); } }},
   {par:0.16,y:110,h:300,w:1400,base:'#b9a8e6',draw:(c,w,h,R)=>{ // 떠 있는 키캡 줄과 톱니
      for(let i=0;i<5;i++){ const gx=R()*w, gy=h*0.2+R()*h*0.4, gr=26+R()*30; c.fillStyle='rgba(200,184,240,.85)'; c.beginPath(); for(let k=0;k<24;k++){ const a=k/24*TAU, q=k%2?gr:gr*1.18; c.lineTo(gx+Math.cos(a)*q,gy+Math.sin(a)*q); } c.fill(); c.fillStyle='#b4a2e4'; c.beginPath(); c.arc(gx,gy,gr*0.35,0,TAU); c.fill(); }
      for(let r=0;r<3;r++){ const y0=h*0.35+r*h*0.18; for(let i=0;i<10;i++){ if(R()<0.35) continue; const x=(i+R()*0.3)*w/10, s=24+R()*10; c.fillStyle=['#c9b9f2','#d8c8f8','#bfaeee'][(i+r)%3]; c.beginPath(); c.roundRect(x,y0,s*1.2,s,7); c.fill(); c.fillStyle='rgba(255,255,255,.35)'; c.beginPath(); c.roundRect(x+4,y0+3,s*1.2-8,s*0.45,4); c.fill(); } }
      c.fillStyle=vgrad(c,h*0.75,h,['rgba(185,168,230,0)','#b9a8e6']); c.fillRect(0,h*0.75,w,h*0.25); }},
   {par:0.38,y:190,h:190,w:1300,base:'#c4b2ee',draw:(c,w,h,R)=>{ c.fillStyle=vgrad(c,0,h,['#cbbaf1','#bba8ea']); c.beginPath(); c.moveTo(0,h); for(let x=0;x<=w;x+=20) c.lineTo(x,h*0.62-((x/60|0)%3)*6); c.lineTo(w,h); c.fill();
      c.strokeStyle='rgba(150,130,210,.8)'; c.lineWidth=3; for(let i=0;i<5;i++){ const x=R()*w, L=160+R()*160; c.beginPath(); c.moveTo(x,h*0.4); c.quadraticCurveTo(x+L/2,h*0.62,x+L,h*0.38); c.stroke(); for(let k=1;k<5;k++){ const t=k/5, px=x+L*t, py=(1-t)*(1-t)*h*0.4+2*(1-t)*t*h*0.62+t*t*h*0.38; c.fillStyle=['#ffd8a8','#ffc0dc','#bfe8ff'][k%3]; c.beginPath(); c.arc(px,py+5,4,0,TAU); c.fill(); } }
      for(let i=0;i<10;i++){ const x=R()*w, n=1+((R()*3)|0); for(let k=0;k<n;k++){ const s=20-k*3; c.fillStyle=['#e2d6fb','#d3c3f6'][k%2]; c.beginPath(); c.roundRect(x-s*0.6,h*0.62-(k+1)*s*0.9,s*1.2,s*0.85,5); c.fill(); } } }} ],
  ground:{body:['#a48be4','#8069c8','#644fa8'], rim:'#f7f2ff', rimS:'rgba(60,40,130,.45)', hl:'#ffffff', style:'keys', dots:['#ffc4dc','#bdf0d8','#fff0a8','#c8d8ff','#ffd6b8']},
  rock:{f:['#ece4ff','#cfc0f4'],s:'#a998dc',top:'#ffffff',key:true}, prop:'tower', vig:'80,60,140' }];
let AW=ARTW[1];

// ───────── 미리 그린 배경 타일
const ARTC={key:'',layers:[],vig:null,vkey:''}; let ART_W=0;
const HAZE=[0.32,0.15,0];
function skyTint(){ return (AW.sky[2]&&AW.sky[2][1])||'#ffffff'; }
function mixHex(a,b,t){ const p=parseInt(a.slice(1),16), q=parseInt(b.slice(1),16), f=s=>Math.round((p>>s&255)*(1-t)+(q>>s&255)*t); return 'rgb('+f(16)+','+f(8)+','+f(0)+')'; }
function artPrep(){ const wi=ART_W||(LV&&LV.world)||1, R2=Math.min(2,DPR)*S, key=wi+':'+R2.toFixed(3);
  AW=ARTW[wi]||ARTW[1]; if(ARTC.key===key) return; ARTC.key=key; ARTC.layers=[]; ARTC.base=[]; ARTC.sky=null;
  for(let i=0;i<AW.layers.length;i++){ const L=AW.layers[i], cv2=document.createElement('canvas'); cv2.width=Math.max(1,Math.round(L.w*R2)); cv2.height=Math.max(1,Math.round(L.h*R2)); const c=cv2.getContext('2d'); c.scale(R2,R2); L.draw(c,L.w,L.h,mul32(wi*100+i*7+3));
    // 멀수록 하늘빛 안개에 옅어진다. 매 프레임 덮지 않고 미리 그린 그림에 한 번만 입힌다
    const hz=HAZE[i]||0; if(hz){ c.globalCompositeOperation='source-atop'; c.globalAlpha=hz; c.fillStyle=skyTint(); c.fillRect(0,0,L.w,L.h); }
    ARTC.layers.push(cv2); ARTC.base.push(hz?mixHex(L.base,skyTint(),hz):L.base); }
  ART.parts=[]; ART.clouds=null; ARTC.vkey=''; }
const ART={parts:[],clouds:null,lastT:0};

// ───────── 하늘
function drawSkyArt(k,hz){ const A=AW;
  // 하늘빛과 햇무리는 움직이지 않으므로 작은 그림에 한 번 그려 두고 늘려 쓴다
  const sy=Math.round(Math.max(H*0.7,hz+40)/12)*12, sk=W+'x'+H+'|'+sy; if(!ARTC.sky||ARTC.skyK!==sk){ ARTC.skyK=sk; const cv=ARTC.sky||document.createElement('canvas'); cv.width=Math.ceil(W/3); cv.height=Math.ceil(H/3); const c=cv.getContext('2d'); c.scale(1/3,1/3);
  c.fillStyle=vgrad(c,0,sy,A.sky); c.fillRect(0,0,W,H);
    if(A.glow){ const g=A.glow, gx=W*g.x, gy=H*g.y, gr=Math.max(W,H)*g.r; const gg=c.createRadialGradient(gx,gy,0,gx,gy,gr); gg.addColorStop(0,'rgba('+g.c+',.75)'); gg.addColorStop(0.35,'rgba('+g.c+',.28)'); gg.addColorStop(1,'rgba('+g.c+',0)'); c.fillStyle=gg; c.fillRect(0,0,W,H);
}   // 해는 life.js가 그린다
    ARTC.sky=cv; }
  ctx.drawImage(ARTC.sky,0,0,W,H);
  if(A.stars){ for(let i=0;i<A.stars;i++){ const x=hsh(i*3.1)*W, y=hsh(i*7.7)*H*0.62, tw=0.5+0.5*Math.sin(T*(1+hsh(i)*2)+i), s=(0.6+hsh(i*1.3)*1.4)*Math.max(1,S*1.6); ctx.globalAlpha=0.35+0.65*tw; ctx.fillStyle='#fffdf2'; if(hsh(i*5.3)>0.86){ star5(ctx,x,y,s*2.6,s*0.9); ctx.fill(); } else { ctx.beginPath(); ctx.arc(x,y,s*0.9,0,TAU); ctx.fill(); } } ctx.globalAlpha=1; }
  if(A.moon){ const mx=W*A.glow.x, my=H*A.glow.y, mr=Math.min(W,H)*0.075; ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.arc(mx+mr*0.45,my-mr*0.25,mr*0.88,0,TAU); ctx.clip('evenodd'); const mg=ctx.createRadialGradient(mx,my,mr*0.5,mx,my,mr*2.2); mg.addColorStop(0,'rgba(255,250,225,.5)'); mg.addColorStop(1,'rgba(255,250,225,0)'); ctx.fillStyle=mg; ctx.beginPath(); ctx.arc(mx,my,mr*2.2,0,TAU); ctx.fill(); ctx.fillStyle='#fffbea'; ctx.beginPath(); ctx.arc(mx,my,mr,0,TAU); ctx.fill(); ctx.restore(); }
  if(A.aurora){ ctx.save(); ctx.globalCompositeOperation='lighter'; for(let b=0;b<3;b++){ const cols=[['120,255,220'],['255,150,220'],['150,200,255']][b]; ctx.beginPath(); const y0=H*(0.12+b*0.08);
      for(let x=-20;x<=W+20;x+=16){ const y=y0+Math.sin(x*0.006+T*0.35+b*1.7)*H*0.05+Math.sin(x*0.017-T*0.6+b)*H*0.015; x===-20?ctx.moveTo(x,y):ctx.lineTo(x,y); }
      for(let x=W+20;x>=-20;x-=16){ const y=y0+Math.sin(x*0.006+T*0.35+b*1.7)*H*0.05+Math.sin(x*0.017-T*0.6+b)*H*0.015+H*(0.09+0.04*Math.sin(x*0.01+T*0.5+b)); ctx.lineTo(x,y); }
      ctx.closePath(); const g=ctx.createLinearGradient(0,y0,0,y0+H*0.14); g.addColorStop(0,'rgba('+cols+',.0)'); g.addColorStop(0.35,'rgba('+cols+',.22)'); g.addColorStop(1,'rgba('+cols+',0)'); ctx.fillStyle=g; ctx.fill(); } ctx.restore(); }
  if(A.planets){ for(let i=0;i<3;i++){ const px=((hsh(i+9)*W*1.4-cam.x*k*0.02+T*4*(i+1))%(W*1.4)+W*1.4)%(W*1.4)-W*0.2, py=H*(0.18+i*0.12)+Math.sin(T*0.4+i)*6, pr=Math.min(W,H)*(0.03+i*0.012);
      const g=ctx.createRadialGradient(px-pr*0.4,py-pr*0.4,pr*0.1,px,py,pr); const cc=[['#fff0fb','#f4b8e0'],['#eafcff','#9fd8f5'],['#fffbe6','#f7d98f']][i]; g.addColorStop(0,cc[0]); g.addColorStop(1,cc[1]); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,pr,0,TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(px,py,pr,0,TAU); ctx.clip(); ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=pr*0.18; ctx.beginPath(); ctx.moveTo(px-pr,py+pr*0.2); ctx.bezierCurveTo(px-pr*0.3,py-pr*0.5,px+pr*0.2,py+pr*0.7,px+pr,py-pr*0.1); ctx.stroke(); ctx.restore(); } }
  // 구름: 천천히 흘러가는 솜사탕 구름
  const C=A.clouds; if(C){ if(!ART.clouds){ const R=mul32(77+((LV&&LV.world)||1)); ART.clouds=[]; for(let i=0;i<C.n;i++) ART.clouds.push({x:R(),y:C.y[0]+R()*(C.y[1]-C.y[0]),s:0.7+R()*0.7,v:0.004+R()*0.008,n:4+((R()*3)|0),seed:R()*99}); }
    for(const c of ART.clouds){ const sx=((c.x+T*c.v-cam.x*k*0.00002*(1+c.s))%1.3+1.3)%1.3*W*1.0-W*0.15, sy=H*c.y, s=c.s*Math.min(W,H)*0.11;
      ctx.fillStyle=C.s; ctx.beginPath(); for(let i=0;i<c.n;i++){ const t=i/(c.n-1); blob(ctx,sx+(t-0.5)*s*2.6,sy+s*0.12-Math.sin(t*Math.PI)*s*0.45,s*(0.42+0.3*Math.sin(t*Math.PI))); } ctx.fill();
      ctx.fillStyle=C.c; ctx.beginPath(); for(let i=0;i<c.n;i++){ const t=i/(c.n-1); blob(ctx,sx+(t-0.5)*s*2.6,sy-Math.sin(t*Math.PI)*s*0.45,s*(0.42+0.3*Math.sin(t*Math.PI))); } ctx.fill(); } }
  if(A.rays){ ctx.save(); ctx.globalCompositeOperation='lighter'; for(let i=0;i<5;i++){ const x=W*(0.45+i*0.13)+Math.sin(T*0.3+i)*W*0.02, wd=W*(0.04+hsh(i)*0.05); ctx.globalAlpha=0.07+0.04*Math.sin(T*0.5+i*2); ctx.fillStyle='#fffbe8'; ctx.beginPath(); ctx.moveTo(x,-10); ctx.lineTo(x+wd,-10); ctx.lineTo(x+wd-W*0.25,H); ctx.lineTo(x-W*0.25,H); ctx.closePath(); ctx.fill(); } ctx.restore(); }
}
// 이야기 속 큰 초: 세상 끝 가장 높은 산꼭대기에 홀로 선 금빛 초. 월드가 바뀔수록 조금씩 커진다.
// 아주 멀리 있으므로 하늘빛 안개에 묻혀 흐리게 보인다(가까운 분홍 초들과 색도 모양도 다르게: 금빛 몸, 흘러내린 촛농, 높은 후광).
// 산 아래에서 왁스가 가는 줄기로 꼭대기를 향해 천천히 빨려 올라간다. GCB(0~1)는 1-1 첫 장면에서 비출 때 밝기.
let GCB=0;
// 자리는 여기 한 곳에서만 정한다: 화면 오른쪽 끝. 판을 나아갈수록 아주 조금 가까워진다(해는 왼쪽이라 겹치지 않는다)
// 큰 초로 가는 길을 얼마나 왔나(0~1). 스물다섯 판을 차례로 잇는다: 뒤로 갈수록 눈에 띄게 커진다
function gcNear(){ if(!LV) return 0; const w=LV.world||1, i=Math.max(0,(ORDER[w-1]||[]).indexOf(LV.id||'')); return clamp(((w-1)*5+i+clamp(LEN?cam.x/LEN:0,0,1))/25,0,1); }
function gcPos(hz){ const n=gcNear(), s=(0.46+0.34*n+0.78*n*n)*Math.min(1.2,Math.max(0.6,S*1.5)); return {s,x:W*(0.88-0.07*clamp(LEN?cam.x/LEN:0,0,1)),y:Math.max(hz+30*s,H*0.2+330*s)}; }
// 큰 초의 모습은 이 함수 하나로 그린다(판의 배경, 월드 지도, 여정이 모두 쓴다). 산과 성벽이 한 덩어리, 그 위에 초 하나. 세 덩어리뿐이다
// 멀리 있는 것은 반투명하게 그리지 않고 하늘빛을 섞은 불투명한 색으로 칠한다. 반투명하면 조각이 서로 비쳐 겹쳐 보인다
// y는 산자락, 꼭대기 불꽃은 y-400*s 쯤. o: haze 0(가까이)~1(아주 멀리), sky 섞을 하늘색, b 비출 때 밝기
function mixHex(a,b,u){ const h=s=>{ const n=parseInt(s.slice(1),16); return [(n>>16)&255,(n>>8)&255,n&255]; }, p=h(a), q=h(b); return 'rgb('+p.map((v,i)=>Math.round(v+(q[i]-v)*u)).join()+')'; }
function farCandle(x,y,s,o){ const c=ctx, hz=clamp(o.haze,0,1), b=o.b||0, M=(col,k)=>mixHex(col,o.sky,hz*(k??1)), fl=1+Math.sin(T*7)*0.06+0.2*b; c.save(); c.translate(x,y); c.scale(s,s); c.lineJoin=c.lineCap='round';
  const R=(150+90*(1-hz)+60*b)*(1+0.03*Math.sin(T*2.2)), g=c.createRadialGradient(0,-372,4,0,-372,R); g.addColorStop(0,'rgba(255,206,120,'+(0.6+0.3*b)+')'); g.addColorStop(0.5,'rgba(255,190,110,.2)'); g.addColorStop(1,'rgba(255,190,110,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,-372,R,0,TAU); c.fill();
  const ink=(w)=>{ if(hz>0.62||o.plain) return; c.strokeStyle=M('#4a2450',1); c.lineWidth=w; c.stroke(); };
  // 초(성벽 뒤에 선다), 그 앞에 산과 성벽 한 덩어리
  c.save(); /* 초는 성벽 뒤에 선다 */ c.beginPath(); c.moveTo(-40,-110); c.lineTo(-33,-318); c.lineTo(33,-318); c.lineTo(40,-110); c.closePath(); c.fillStyle=M('#f3c877'); c.fill(); ink(6); c.fillStyle=M('#dfa857'); c.beginPath(); c.moveTo(12,-300); c.lineTo(33,-300); c.lineTo(39,-110); c.lineTo(16,-110); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-42,-318); c.quadraticCurveTo(-42,-338,0,-338); c.quadraticCurveTo(42,-338,42,-318); c.lineTo(42,-292); c.arc(33,-292,9,0,Math.PI); c.quadraticCurveTo(19,-306,12,-300); c.lineTo(12,-262); c.arc(1,-262,11,0,Math.PI); c.lineTo(-10,-300); c.quadraticCurveTo(-18,-306,-24,-298); c.lineTo(-24,-284); c.arc(-33,-284,9,0,Math.PI); c.closePath(); c.fillStyle=M('#fff0cf'); c.fill(); ink(6);
  if(hz<0.5&&!o.plain){ const a=clamp((0.5-hz)*5,0,1); c.globalAlpha=a; c.strokeStyle='#4a2450'; c.lineWidth=7; for(const d of [-1,1]){ c.beginPath(); c.moveTo(d*25,-246); c.lineTo(d*9,-236); c.stroke(); c.fillStyle='#4a2450'; c.beginPath(); c.ellipse(d*15,-222,5,8,0,0,TAU); c.fill(); } c.beginPath(); c.arc(0,-190,9,Math.PI*1.15,Math.PI*1.85); c.stroke(); c.globalAlpha=1; }
  c.restore(); c.beginPath(); c.moveTo(-250,2); c.quadraticCurveTo(-150,-28,-112,-92); c.lineTo(-112,-160); c.lineTo(-94,-186); c.lineTo(-76,-160); c.lineTo(-76,-122); for(let i=0;i<4;i++){ const q=-76+i*38; c.lineTo(q+12,-122); c.lineTo(q+12,-138); c.lineTo(q+27,-138); c.lineTo(q+27,-122); } c.lineTo(76,-122); c.lineTo(76,-160); c.lineTo(94,-186); c.lineTo(112,-160); c.lineTo(112,-92); c.quadraticCurveTo(150,-28,250,2); c.closePath(); c.fillStyle=M('#7a4a92'); c.fill(); ink(6);
  c.fillStyle=M('#ffd06a',0.6); for(const [q,h] of [[-94,-138],[94,-138],[-40,-84],[40,-84]]){ c.beginPath(); c.roundRect(q-6,h-10,12,20,6); c.fill(); }
  if(hz<0.6){ c.fillStyle=M('#3c1c50'); c.beginPath(); c.moveTo(-17,-24); c.lineTo(-17,-56); c.arc(0,-56,17,Math.PI,0); c.lineTo(17,-24); c.quadraticCurveTo(0,-18,-17,-24); c.fill(); }
  c.fillStyle=M('#ff9a3d',0.35); c.beginPath(); c.moveTo(0,-400*fl+(fl-1)*330-14); c.bezierCurveTo(30,-372,20,-340,0,-340); c.bezierCurveTo(-20,-340,-30,-372,0,-400*fl+(fl-1)*330-14); c.fill(); ink(5); c.fillStyle='#fff0b8'; c.beginPath(); c.ellipse(0,-355,7,12,0,0,TAU); c.fill(); c.restore(); }
function drawGreatCandle(k,hz){ const m=document.getElementById('map'); if(m&&!m.hidden) return; const A=AW, P=gcPos(hz), s=P.s, n=gcNear(); farCandle(P.x,P.y+72*s,s*0.98,{plain:1,haze:(0.68-0.26*n)*(1-0.6*GCB),sky:(A.sky&&A.sky[2]&&A.sky[2][1])||'#ffebd9',b:GCB}); }
function drawLayersArt(k,hz){ const ze=cam.z;
  for(let i=0;i<AW.layers.length;i++){ const L=AW.layers[i], cv2=ARTC.layers[i]; if(!cv2) continue; const zl=1+(ze-1)*L.par*1.6, sc=S*zl, tw=L.w*sc, th=L.h*sc;
    const by=hz+L.y*sc, ty=by-th; let ox=-(((cam.x*L.par*k)%tw)+tw)%tw;
    for(let x=ox;x<W;x+=tw) ctx.drawImage(cv2,x,ty,tw+1,th);
    if(by<H){ ctx.fillStyle=ARTC.base[i]; ctx.fillRect(0,by-1,W,H-by+1); }
    if(i===0) drawGreatCandle(k,hz); }
  // 지평선 안개: 겹 사이에 깊이를 준다
  const fg=ctx.createLinearGradient(0,hz-40*S,0,hz+160*S); fg.addColorStop(0,'rgba(255,255,255,0)'); fg.addColorStop(0.5,'rgba(255,255,255,.12)'); fg.addColorStop(1,'rgba(255,255,255,0)'); ctx.fillStyle=fg; ctx.fillRect(0,hz-40*S,W,200*S); }

// ───────── 땅
function surf(i){ return base[i]+d[i]; }
function drawTerrainArt(x0,x1){
  const i0=clamp(Math.floor(x0/DX)-1,0,N-1), i1=clamp(Math.ceil(x1/DX)+1,0,N-1), G=AW.ground;
  const top=()=>{ ctx.moveTo(i0*DX,surf(i0)); for(let i=i0+1;i<=i1;i++) ctx.lineTo(i*DX,surf(i)); };
  ctx.beginPath(); top(); ctx.lineTo(i1*DX,cam.y+1400); ctx.lineTo(i0*DX,cam.y+1400); ctx.closePath();
  ctx.fillStyle=vgrad(ctx,cam.y-100,cam.y+620,G.body); ctx.fill();
  // 무늬: 땅에 붙어 함께 눌린다
  ctx.save(); ctx.clip(); const st=G.style;
  if(st==='frost'){ for(let x=Math.floor(x0/38)*38;x<x1;x+=38) for(let r=0;r<4;r++){ const h=hsh(x*0.37+r*11.3); if(h<0.35) continue; const px=x+hsh(x+r)*30, y=gY(px)+34+r*42+hsh(x*1.7+r)*20, a=hsh(x+r*3)*Math.PI; ctx.save(); ctx.translate(px,y); ctx.rotate(a); ctx.fillStyle=G.dots[((h*97)|0)%G.dots.length]; ctx.globalAlpha=0.75; ctx.beginPath(); ctx.roundRect(-6,-2.2,12,4.4,2.2); ctx.fill(); ctx.restore(); } ctx.globalAlpha=1; }
  else if(st==='jelly'){ for(let x=Math.floor(x0/64)*64;x<x1;x+=64) for(let r=0;r<4;r++){ const h=hsh(x*0.21+r*5.1); if(h<0.45) continue; const px=x+hsh(x+r)*50, y=gY(px)+62+r*52+h*18, q=7+h*11; ctx.save(); ctx.translate(px,y); ctx.rotate((h-0.7)*1.2); ctx.fillStyle='rgba(16,70,66,.28)'; ctx.beginPath(); ctx.ellipse(0,0,q*1.35,q*0.8,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(190,255,215,.2)'; ctx.beginPath(); ctx.ellipse(-q*0.3,-q*0.25,q*0.6,q*0.22,0,0,TAU); ctx.fill(); ctx.restore(); } }
  else if(st==='glass'){ ctx.strokeStyle='rgba(255,255,255,.28)'; ctx.lineWidth=3; for(let r=0;r<5;r++){ ctx.beginPath(); ctx.moveTo(i0*DX,surf(i0)+40+r*44); for(let i=i0+1;i<=i1;i++) ctx.lineTo(i*DX,base[i]+d[i]*0.6+40+r*44+Math.sin(i*0.15+r)*5); ctx.stroke(); }
    for(let x=Math.floor(x0/70)*70;x<x1;x+=70) for(let r=0;r<3;r++){ const h=hsh(x*0.13+r*7.7); if(h<0.45) continue; const px=x+hsh(x*2+r)*55, y=gY(px)+46+r*60+hsh(x+r*9)*20, mr=6+h*8; const g=ctx.createRadialGradient(px-mr*0.35,y-mr*0.35,1,px,y,mr); g.addColorStop(0,'#ffffff'); g.addColorStop(1,G.dots[((h*53)|0)%G.dots.length]); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,y,mr,0,TAU); ctx.fill(); } }
  else if(st==='grass'){ for(let x=Math.floor(x0/30)*30;x<x1;x+=30) for(let r=0;r<4;r++){ const h=hsh(x*0.51+r*3.3); if(h<0.5) continue; const px=x+hsh(x+r*2)*24, y=gY(px)+30+r*40+hsh(x*3+r)*18; ctx.fillStyle=h>0.9?'rgba(255,214,230,.8)':'rgba(255,255,255,.35)'; if(h>0.8){ ctx.beginPath(); for(let q=0;q<3;q++) blob(ctx,px+Math.cos(q*2.1)*3.2,y+Math.sin(q*2.1)*3.2,3.2); ctx.fill(); } else { ctx.beginPath(); ctx.arc(px,y,2.4,0,TAU); ctx.fill(); } } }
  else if(st==='keys'){ ctx.strokeStyle='rgba(110,90,170,.28)'; ctx.lineWidth=3; for(let x=Math.floor(x0/62)*62;x<x1;x+=62){ const y=gY(x); ctx.beginPath(); ctx.moveTo(x,y+4); ctx.lineTo(x,y+48); ctx.stroke(); }
    for(let x=Math.floor(x0/62)*62;x<x1;x+=62){ const y=gY(x+31); ctx.fillStyle=G.dots[(((x/62)|0)%G.dots.length+G.dots.length)%G.dots.length]; ctx.beginPath(); ctx.roundRect(x+6,y+9,50,24,8); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.beginPath(); ctx.roundRect(x+11,y+12,30,6,3); ctx.fill(); }
    ctx.strokeStyle='rgba(255,255,255,.18)'; ctx.lineWidth=2; for(let r=1;r<5;r++){ ctx.beginPath(); ctx.moveTo(i0*DX,surf(i0)+50+r*38); for(let i=i0+1;i<=i1;i++) ctx.lineTo(i*DX,base[i]+d[i]*0.5+50+r*38); ctx.stroke(); } }
  ctx.restore();
  // 윗면 테두리: 두툼한 크림, 젤리 광택, 유리 테
  ctx.lineJoin='round'; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(i0*DX,surf(i0)+9); for(let i=i0+1;i<=i1;i++) ctx.lineTo(i*DX,surf(i)+9); ctx.strokeStyle=G.rimS; ctx.lineWidth=10; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(i0*DX,surf(i0)+4); for(let i=i0+1;i<=i1;i++) ctx.lineTo(i*DX,surf(i)+4); ctx.strokeStyle=G.rim; ctx.lineWidth=12; ctx.stroke();
  if(st==='frost'){ ctx.fillStyle=G.rim; for(let x=Math.floor(x0/44)*44;x<x1;x+=44){ const h=hsh(x*0.77); if(h<0.3) continue; const px=x+h*20, y=gY(px)+8, L=10+h*26, wd=7+h*4; ctx.beginPath(); ctx.moveTo(px-wd,y-2); ctx.lineTo(px-wd*0.8,y+L-wd); ctx.arc(px,y+L-wd,wd*0.8,Math.PI,0,true); ctx.lineTo(px+wd,y-2); ctx.fill(); ctx.globalAlpha=0.42; ctx.strokeStyle=edgeInk(); ctx.lineWidth=1.8; ctx.stroke(); ctx.globalAlpha=1; ctx.fillStyle='rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(px-wd*0.3,y+L-wd*1.2,wd*0.22,0,TAU); ctx.fill(); ctx.fillStyle=G.rim; } }
  if(st==='grass'){ ctx.strokeStyle=G.rim; ctx.lineWidth=3; for(let x=Math.floor(x0/16)*16;x<x1;x+=16){ const h=hsh(x*0.91), y=gY(x)+2, sw=Math.sin(T*2+x*0.02)*2; ctx.beginPath(); ctx.moveTo(x-3,y); ctx.quadraticCurveTo(x-2,y-5-h*5,x-4+sw,y-8-h*7); ctx.moveTo(x+3,y); ctx.quadraticCurveTo(x+4,y-4-h*4,x+5+sw,y-7-h*5); ctx.stroke(); } }
  ctx.beginPath(); ctx.moveTo(i0*DX,surf(i0)+0.5); for(let i=i0+1;i<=i1;i++) ctx.lineTo(i*DX,surf(i)+0.5); ctx.strokeStyle=G.hl; ctx.lineWidth=2.5; ctx.stroke();
}

// ───────── 소품: 땅 위에 피어 있는 작은 것들 (밟으면 살짝 눌린다)
function drawPropsArt(x0,x1){ const kind=AW.prop, sp=96; const f=focus();
  for(let x=Math.floor(x0/sp)*sp;x<x1;x+=sp){ const h=hsh(x*0.173+((LV&&LV.world)||1)); if(h<0.42) continue; const px=x+hsh(x*1.31)*sp*0.8; if(px<(LV.start||0)-300) continue;
    const i=Math.round(px/DX); if(i<1||i>=N-1) continue; const y=surf(i); if(base[i]>1400) continue; const near=Math.abs(f.x-px)<40&&Math.abs(f.y-y)<90; const pd=px-f.x, pn=Math.max(0,1-Math.abs(pd)/150)*(Math.abs(f.y-y)<130?1:0), sq=near?0.78:1, sw=Math.sin(T*1.6+px*0.01)*0.08+(Math.sign(pd)||1)*pn*0.55, look=clamp((f.x-px)/220,-1,1), v=(h*1000|0)%4, s=0.8+hsh(px)*0.5;
    let blocked=false; for(const r of rocks){ if(px>r.x-10&&px<r.x+r.w+10&&y>r.y-10&&y<r.y+r.h+30){ blocked=true; break; } } if(blocked) continue;
    ctx.save(); ctx.translate(px,y+1); ctx.rotate(sw); ctx.scale(s,s*sq);
    if(kind==='candy'){ if(v===0){ ctx.fillStyle='#fff6ee'; ctx.beginPath(); ctx.roundRect(-5,-20,10,20,3); ctx.fill(); ctx.strokeStyle='#ff9fbf'; ctx.lineWidth=2; for(let q=0;q<3;q++){ ctx.beginPath(); ctx.moveTo(-5,-4-q*6); ctx.lineTo(5,-8-q*6); ctx.stroke(); } const fl=1+Math.sin(T*10+px)*0.15; ctx.fillStyle='rgba(255,190,110,.95)'; ctx.beginPath(); ctx.ellipse(0,-26,3.4*fl,6*fl,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,230,170,.35)'; ctx.beginPath(); ctx.arc(0,-26,11,0,TAU); ctx.fill(); }
      else if(v===1){ flower(0,-14,['#ff9fbf','#ffd0e2','#ffe7a0'][(px|0)%3],look); } else if(v===2){ ctx.fillStyle='#fff8f0'; ctx.beginPath(); blob(ctx,0,-8,9); blob(ctx,-7,-4,6); blob(ctx,7,-4,6); ctx.fill(); ctx.fillStyle='#ff6f8f'; ctx.beginPath(); ctx.arc(0,-18,4,0,TAU); ctx.fill(); }
      else { ctx.strokeStyle='#e8a2a6'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-22); ctx.stroke(); ctx.fillStyle=['#8fd6ff','#b49cff','#ffd07a'][(px|0)%3]; ctx.beginPath(); ctx.arc(0,-26,7,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(-2,-28,2.2,0,TAU); ctx.fill(); } }
    else if(kind==='swamp'){ if(v===0||v===1){ ctx.fillStyle='#f2fffb'; ctx.beginPath(); ctx.roundRect(-3.5,-16,7,16,3); ctx.fill(); ctx.fillStyle=['#ffc3dc','#d9c6ff'][v]; ctx.beginPath(); ctx.ellipse(0,-16,13,9,0,Math.PI,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(-5,-20,2,0,TAU); ctx.arc(4,-21,1.6,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,220,240,.25)'; ctx.beginPath(); ctx.arc(0,-18,16,0,TAU); ctx.fill(); }
      else if(v===2){ ctx.strokeStyle='#7cc9a5'; ctx.lineWidth=2.5; for(const q of [-5,0,5]){ ctx.beginPath(); ctx.moveTo(q,0); ctx.quadraticCurveTo(q+2,-14,q*1.8,-26-Math.abs(q)); ctx.stroke(); } ctx.fillStyle='#c79a86'; ctx.beginPath(); ctx.roundRect(-3,-34,6,14,3); ctx.fill(); }
      else { ctx.fillStyle='rgba(255,255,255,.55)'; ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=1.4; const bb=(T*0.6+hsh(px))%1; ctx.beginPath(); ctx.arc(0,-6-bb*30,4+bb*3,0,TAU); ctx.stroke(); } }
    else if(kind==='crystal'){ if(v<3){ const cols=['#e6f4ff','#f7dcff','#dff8ef']; for(let q=-1;q<=1;q++){ const L=(q?14:22)+v*3, wd=5; ctx.save(); ctx.rotate(q*0.35); ctx.fillStyle=cols[(v+q+3)%3]; ctx.beginPath(); ctx.moveTo(-wd,0); ctx.lineTo(-wd,-L*0.75); ctx.lineTo(0,-L); ctx.lineTo(wd,-L*0.75); ctx.lineTo(wd,0); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(-wd,0); ctx.lineTo(-wd,-L*0.75); ctx.lineTo(0,-L); ctx.lineTo(0,0); ctx.fill(); ctx.restore(); } if(Math.sin(T*3+px)>0.92){ ctx.fillStyle='#fff'; star5(ctx,4,-22,5,1.5); ctx.fill(); } }
      else { const g=ctx.createRadialGradient(-2,-9,1,0,-7,7); g.addColorStop(0,'#fff'); g.addColorStop(1,['#ff9fc8','#8fd0ff','#ffe58a'][(px|0)%3]); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,-7,7,0,TAU); ctx.fill(); } }
    else if(kind==='forest'){ if(v===0){ ctx.fillStyle='#fff6ec'; ctx.beginPath(); ctx.roundRect(-4,-14,8,14,3); ctx.fill(); ctx.fillStyle=['#ff9fb8','#ffb27e','#c7a2ff'][(px|0)%3]; ctx.beginPath(); ctx.ellipse(0,-14,14,10,0,Math.PI,TAU); ctx.fill(); ctx.fillStyle='#fff'; for(const q of [-6,1,7]){ ctx.beginPath(); ctx.arc(q,-18+Math.abs(q)*0.3,2.2,0,TAU); ctx.fill(); } }
      else if(v===1||v===2){ flower(0,-12,['#ffb7d0','#fff3a6','#d9c4ff'][(px|0)%3],look); ctx.strokeStyle='#8fcf6e'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-8); ctx.stroke(); }
      else { ctx.fillStyle='#b2df8c'; ctx.beginPath(); blob(ctx,0,-8,11); blob(ctx,-10,-4,8); blob(ctx,10,-4,8); ctx.fill(); ctx.fillStyle='#ffd1e3'; ctx.beginPath(); ctx.arc(-3,-12,2.4,0,TAU); ctx.arc(5,-8,2,0,TAU); ctx.fill(); } }
    else if(kind==='tower'){ if(v<2){ ctx.fillStyle=['#efe7ff','#ffe3f0'][v]; ctx.beginPath(); ctx.roundRect(-11,-18,22,18,5); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.roundRect(-8,-16,16,7,3); ctx.fill(); ctx.strokeStyle='rgba(120,100,180,.4)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.roundRect(-11,-18,22,18,5); ctx.stroke(); }
      else { ctx.strokeStyle='#9f8fd6'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-24); ctx.stroke(); const g=ctx.createRadialGradient(0,-28,0,0,-28,14); g.addColorStop(0,'rgba(255,230,170,.9)'); g.addColorStop(1,'rgba(255,230,170,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,-28,14,0,TAU); ctx.fill(); ctx.fillStyle='#fff1c4'; ctx.beginPath(); ctx.arc(0,-28,4,0,TAU); ctx.fill(); } }
    ctx.restore(); } }
// look(-1~1): 꽃 얼굴이 주인공 쪽을 본다
function flower(x,y,c,look){ const lk=(look||0)*1.5; ctx.fillStyle=c; ctx.beginPath(); for(let q=0;q<5;q++){ const a=q/5*TAU-Math.PI/2; blob(ctx,x+Math.cos(a)*5,y+Math.sin(a)*5,4.2); } ctx.fill(); ctx.fillStyle='#fff6c8'; ctx.beginPath(); ctx.arc(x+lk*0.6,y,3.8,0,TAU); ctx.fill(); if(look!=null){ ctx.fillStyle='#4a3340'; ctx.beginPath(); ctx.arc(x+lk-1.3,y-0.4,0.75,0,TAU); ctx.arc(x+lk+1.3,y-0.4,0.75,0,TAU); ctx.fill(); } }

// ───────── 바위(벽): 월드 재질
function drawRocksArt(x0,x1){ const R=AW.rock;
  for(const r of rocks){ if(r.x+r.w<x0||r.x>x1||r.h>1400||r.pan||r.gate||r.key||r.bgate||r.candle) continue;
    const g=ctx.createLinearGradient(r.x,0,r.x+r.w,0); g.addColorStop(0,R.f[0]); g.addColorStop(1,R.f[1]);
    ctx.fillStyle='rgba(60,40,80,.12)'; rr(r.x+5,r.y+8,r.w,r.h,12); ctx.fill();
    ctx.fillStyle=g; rr(r.x,r.y,r.w,r.h,12); ctx.fill();
    ctx.save(); rr(r.x,r.y,r.w,r.h,12); ctx.clip();
    if(R.jelly){ ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(r.x+6,r.y+8,Math.max(4,r.w*0.18),r.h-16); for(let y=r.y+30;y<r.y+r.h-10;y+=46){ ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(r.x+r.w*0.6+Math.sin(y+T)*4,y,4+hsh(y)*4,0,TAU); ctx.stroke(); } }
    else if(R.crystal){ ctx.fillStyle='rgba(255,255,255,.4)'; ctx.beginPath(); ctx.moveTo(r.x,r.y); ctx.lineTo(r.x+r.w*0.55,r.y); ctx.lineTo(r.x,r.y+Math.min(r.h,r.w*1.4)); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=1.5; for(let y=r.y+40;y<r.y+r.h;y+=60){ ctx.beginPath(); ctx.moveTo(r.x,y); ctx.lineTo(r.x+r.w,y-24); ctx.stroke(); } }
    else if(R.key){ for(let y=r.y+6;y<r.y+r.h-20;y+=Math.max(40,r.w*0.8)){ ctx.fillStyle='rgba(255,255,255,.45)'; rr(r.x+6,y,r.w-12,Math.min(16,r.h*0.3),6); ctx.fill(); ctx.strokeStyle='rgba(140,120,200,.3)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(r.x,y+Math.max(40,r.w*0.8)-4); ctx.lineTo(r.x+r.w,y+Math.max(40,r.w*0.8)-4); ctx.stroke(); } }
    else if(R.bark){ ctx.fillStyle='rgba(255,240,214,.4)'; ctx.fillRect(r.x+5,r.y+8,Math.max(4,r.w*0.1),r.h-14); ctx.strokeStyle='rgba(120,74,42,.3)'; ctx.lineWidth=2.6; ctx.lineCap='round'; ctx.beginPath(); for(let q=16;q<r.w-6;q+=19) for(let y=r.y+22+hsh(r.x+q)*30;y<r.y+r.h-14;y+=62+hsh(q+y)*30){ const L=20+hsh(q*2+y)*26; ctx.moveTo(r.x+q,y); ctx.quadraticCurveTo(r.x+q+5,y+L*0.5,r.x+q-1,Math.min(r.y+r.h-6,y+L)); } ctx.stroke(); if(r.w>80&&r.h>150){ const ky=r.y+r.h*0.72; ctx.beginPath(); ctx.ellipse(r.x+r.w*0.7,ky,15,20,0,0,TAU); ctx.moveTo(r.x+r.w*0.7+7,ky); ctx.ellipse(r.x+r.w*0.7,ky,7,10,0,0,TAU); ctx.stroke(); } }
    else { ctx.fillStyle='rgba(255,255,255,.45)'; ctx.fillRect(r.x+6,r.y+10,Math.max(4,r.w*0.14),r.h-20); }
    ctx.restore();
    // 윗면 모자
    ctx.fillStyle=R.top; rr(r.x-3,r.y-4,r.w+6,14,7); ctx.fill();
    if(R.drip){ for(let k=0;k<Math.max(1,r.w/30|0);k++){ const dx=r.x+8+hsh(r.x+k)*(r.w-16), L=8+hsh(r.x*3+k)*20; ctx.beginPath(); ctx.roundRect(dx-4,r.y,8,L,4); ctx.fill(); } }
    if(R.moss){ ctx.fillStyle='#b5e08c'; for(let k=0;k<Math.max(2,r.w/16|0);k++){ ctx.beginPath(); ctx.arc(r.x+4+k*(r.w-8)/Math.max(1,(r.w/16|0)-1||1),r.y-2,6+hsh(k+r.x)*3,0,TAU); ctx.fill(); } ctx.fillStyle='#ffc7dc'; ctx.beginPath(); ctx.arc(r.x+r.w*0.3,r.y-6,2.6,0,TAU); ctx.fill(); }
    ctx.fillStyle='rgba(255,255,255,.85)'; rr(r.x+5,r.y-2,Math.max(6,r.w*0.4),4,2); ctx.fill();
    // 외곽선: 땅과 같은 진한 색(edge.js). 모자까지 한 덩어리로 두른다
    ctx.strokeStyle=edgeInk(); ctx.lineWidth=3.4; ctx.lineJoin='round'; rr(r.x-2,r.y-4,r.w+4,r.h+4,11); ctx.stroke(); } }

// ───────── 화면에 날리는 것과 가장자리 빛
function drawAtmosArt(dt){ const kind=AW.mote, P=ART.parts, n=kind==='petals'?26:kind==='bubbles'?22:kind==='fireflies'?24:30, k=S*cam.z;
  while(P.length<n) P.push({x:Math.random()*W,y:Math.random()*H,v:Math.random(),p:Math.random()*TAU,s:0.6+Math.random()*0.9});
  const vx=-(cam.x-(ART.lcx??cam.x))*k, vy=-(cam.y-(ART.lcy??cam.y))*k; ART.lcx=cam.x; ART.lcy=cam.y;
  ctx.save();
  for(const q of P){ const par=0.3+q.s*0.5; q.x+=vx*par; q.y+=vy*par; q.p+=dt;
    if(kind==='petals'){ q.x+=(-18-q.v*20)*dt*S*3; q.y+=(26+q.v*22)*dt*S*3; }
    else if(kind==='bubbles'){ q.y-=(20+q.v*30)*dt*S*3; q.x+=Math.sin(q.p*1.5)*0.4; }
    else if(kind==='fireflies'){ q.x+=Math.sin(q.p*0.7+q.v*9)*0.5; q.y+=Math.cos(q.p*0.9+q.v*5)*0.4; }
    else if(kind==='sparkle'){ q.y-=4*dt*S*3; }
    else { q.y-=(8+q.v*10)*dt*S*3; q.x+=Math.sin(q.p+q.v*7)*0.3; }
    if(q.x<-30) q.x+=W+60; if(q.x>W+30) q.x-=W+60; if(q.y<-30) q.y+=H+60; if(q.y>H+30) q.y-=H+60;
    const sz=q.s*Math.max(1.2,S*3.2);
    if(kind==='petals'){ ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.p*1.3+q.v*6); ctx.scale(1,0.55+0.45*Math.sin(q.p*3+q.v*4)); ctx.fillStyle=q.v<0.5?'rgba(255,190,215,.85)':'rgba(255,224,236,.9)'; ctx.beginPath(); ctx.ellipse(0,0,sz*2.2,sz*1.3,0,0,TAU); ctx.fill(); ctx.restore(); }
    else if(kind==='bubbles'){ ctx.strokeStyle='rgba(255,255,255,.75)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(q.x,q.y,sz*2.6,0,TAU); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.22)'; ctx.fill(); ctx.fillStyle='rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(q.x-sz*0.9,q.y-sz*0.9,sz*0.6,0,TAU); ctx.fill(); }
    else if(kind==='fireflies'){ const a=0.45+0.55*Math.sin(q.p*3+q.v*10); const g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,sz*6); g.addColorStop(0,'rgba(255,236,160,'+(0.6*a)+')'); g.addColorStop(1,'rgba(255,236,160,0)'); ctx.fillStyle=g; ctx.fillRect(q.x-sz*6,q.y-sz*6,sz*12,sz*12); ctx.fillStyle='rgba(255,250,210,'+a+')'; ctx.beginPath(); ctx.arc(q.x,q.y,sz*0.9,0,TAU); ctx.fill(); }
    else if(kind==='sparkle'){ const a=Math.max(0,Math.sin(q.p*2+q.v*9)); ctx.fillStyle='rgba(255,255,255,'+a+')'; star5(ctx,q.x,q.y,sz*2.4*a+0.5,sz*0.6); ctx.fill(); }
    else { const a=0.5+0.5*Math.sin(q.p*1.5+q.v*8); ctx.fillStyle='rgba(255,250,235,'+(0.5+0.4*a)+')'; ctx.beginPath(); ctx.arc(q.x,q.y,sz*1.1,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,240,220,'+(0.18*a)+')'; ctx.beginPath(); ctx.arc(q.x,q.y,sz*3.4,0,TAU); ctx.fill(); } }
  ctx.restore();
  // 가장자리를 살짝 눌러 시선을 가운데로
  const vk=W+'x'+H+AW.vig; if(ARTC.vkey!==vk){ ARTC.vkey=vk; const g=ctx.createRadialGradient(W/2,H*0.55,Math.min(W,H)*0.35,W/2,H*0.55,Math.max(W,H)*0.78); g.addColorStop(0,'rgba('+AW.vig+',0)'); g.addColorStop(1,'rgba('+AW.vig+',.2)'); ARTC.vig=g; }
  if(QL.lv>1){ ctx.fillStyle=ARTC.vig; ctx.fillRect(0,0,W,H); } }   // 보통 화질에서는 glow.js의 햇빛 그림에 함께 들어 있다

// ───────── 엔진에 연결
drawBackdrop=function(k,hz){ artPrep(); drawSkyArt(k,hz); drawLayersArt(k,hz); };
drawTerrain=drawTerrainArt; drawRocks=drawRocksArt; drawProps=drawPropsArt; drawAtmos=drawAtmosArt;
