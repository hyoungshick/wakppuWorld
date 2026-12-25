// ════════ 그림책: 시작 이야기와 엔딩 ════════
// 게임 그림체 그대로 캔버스에 그린 장면을 한 장씩 넘긴다. 장마다 자막과 내레이션(영어, 한국어)이 붙고, 언제든 건너뛸 수 있다.
'use strict';
Object.assign(I18N.en,{skip:'Skip',story:'Storybook',tapNext:'Tap to continue'});
Object.assign(I18N.ko,{skip:'건너뛰기',story:'그림책',tapNext:'눌러서 넘기기'});
const FRIENDC=['#9fe0c8','#ffd27a','#9ec4f2','#f8b5ce','#c6a7f3','#ffc8a8','#b9e59a'];
const BKCAM=[[1.02,1.12,1,0.3],[1.14,1.03,0,-1],[1.03,1.13,-1,0.4],[1.12,1.03,1,0],[1.02,1.16,-0.6,0.5],[1.04,1.2,0,0.2],[1.1,1.02,0.5,-0.5]];
const BOOK={on:false,kind:'',pages:null,i:0,t:0,done:null,tok:0};

// ───────── 그리는 도구
function bkSky(c0,c1,c2){ ctx.fillStyle=vgrad(ctx,0,H,[[0,c0],[0.6,c1],[1,c2]]); ctx.fillRect(0,0,W,H); }
function bkHills(y,col,amp,f,ph){ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(0,H); for(let x=0;x<=W+20;x+=20) ctx.lineTo(x,y-Math.sin(x*f+ph)*amp-Math.sin(x*f*2.3+1+ph)*amp*0.35); ctx.lineTo(W,H); ctx.fill(); }
function bkCloud(x,y,s,c){ ctx.fillStyle=c||'rgba(255,255,255,.9)'; ctx.beginPath(); blob(ctx,x,y,s); blob(ctx,x-s*0.9,y+s*0.25,s*0.7); blob(ctx,x+s*0.9,y+s*0.2,s*0.75); blob(ctx,x+s*0.3,y-s*0.35,s*0.65); ctx.fill(); }
function bkHouse(x,y,s,lit){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.fillStyle='#fff3e6'; ctx.beginPath(); ctx.roundRect(-22,-30,44,30,6); ctx.fill(); ctx.fillStyle='#f4a9b8'; ctx.beginPath(); ctx.moveTo(-28,-28); ctx.quadraticCurveTo(0,-58,28,-28); ctx.closePath(); ctx.fill();
  ctx.fillStyle=lit?'#ffd37a':'#d9cfe0'; ctx.beginPath(); ctx.roundRect(-7,-20,14,12,4); ctx.fill(); if(lit){ const g=ctx.createRadialGradient(0,-14,1,0,-14,34); g.addColorStop(0,'rgba(255,210,120,.55)'); g.addColorStop(1,'rgba(255,210,120,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,-14,34,0,TAU); ctx.fill(); } ctx.restore(); }
// 말랑이: 몸, 눈, 왁스 껍질, 금
function bkMallang(x,y,r,col,o){ o=o||{}; ctx.save(); ctx.translate(x,y); if(o.sq) ctx.scale(1+o.sq,1-o.sq);
  ctx.fillStyle='rgba(60,40,70,.13)'; ctx.beginPath(); ctx.ellipse(0,r*0.95,r*0.9,r*0.16,0,0,TAU); ctx.fill();
  const ri=o.shell?r*0.66:r; const g=ctx.createRadialGradient(-ri*0.3,-ri*0.35,ri*0.1,0,0,ri*1.1); g.addColorStop(0,'#ffffff'); g.addColorStop(0.35,col); g.addColorStop(1,shade(col)); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,ri,0,TAU); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-ri*0.32,-ri*0.42,ri*0.26,ri*0.13,-0.5,0,TAU); ctx.fill();
  eyes(0,-ri*0.04,ri*1.1,o.face||'',o.lx||0,0,!!o.blink);
  if(o.shell){ const sg=ctx.createRadialGradient(0,0,r*0.3,0,0,r); sg.addColorStop(0,'rgba(255,248,234,.12)'); sg.addColorStop(0.6,'rgba(255,246,230,.35)'); sg.addColorStop(0.8,'rgba(252,240,220,.85)'); sg.addColorStop(1,'rgba(248,232,204,.98)');
    ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=Math.max(2,r*0.05); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=r*0.08; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(0,0,r*0.88,-2.45,-1.8); ctx.stroke(); }
  if(o.crack){ ctx.strokeStyle=o.glow?'rgba(255,214,120,'+(0.5+0.4*Math.sin(T*4))+')':'rgba(160,130,100,.6)'; ctx.lineWidth=o.glow?r*0.09:2; ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(r*0.2,-r*0.98); ctx.lineTo(r*0.05,-r*0.7); ctx.lineTo(r*0.28,-r*0.5); ctx.lineTo(r*0.12,-r*0.22); ctx.stroke(); if(o.glow){ ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.stroke(); } }
  if(o.helm){ ctx.fillStyle=o.helm; ctx.beginPath(); ctx.ellipse(0,-r*0.72,r*0.7,r*0.36,0,Math.PI,TAU); ctx.fill(); }
  ctx.restore(); }
// 네모난 왁스 덩어리에 갇힌 말랑이(게임 첫 장면의 주인공과 같은 모양)
function bkBlock(x,y,s,face,a){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.globalAlpha=a==null?1:a;
  ctx.fillStyle='rgba(60,40,70,.13)'; ctx.beginPath(); ctx.ellipse(0,74,62,10,0,0,TAU); ctx.fill();
  drawWax({x:0,y:0,w:130,h:140,col:'#efe4d4',type:'block',cr:[],pop:1,round:false}); eyes(0,-4,62,face||'angry',0,0,false); ctx.restore(); }
function shade(hex){ const n=parseInt(hex.slice(1),16), r=(n>>16)&255, g=(n>>8)&255, b=n&255, k=0.78; return 'rgb('+(r*k|0)+','+(g*k|0)+','+(b*k|0)+')'; }
function bkNote(x,y,s,a,c){ ctx.save(); ctx.globalAlpha=a; ctx.fillStyle=c||'#e0a33a'; ctx.font='700 '+s+'px system-ui'; ctx.textAlign='center'; ctx.fillText('♪',x,y); ctx.restore(); }
function bkCandle(x,y,s,o){ o=o||{}; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(o.layers) for(let i=o.layers;i>0;i--){ ctx.fillStyle=['#efe3cf','#e8dac3','#f3e8d6'][i%3]; ctx.beginPath(); ctx.roundRect(-30-i*14,-150+i*6,60+i*28,150-i*6,18); ctx.fill(); }
  ctx.fillStyle='#fbf1e2'; ctx.beginPath(); ctx.roundRect(-30,-150,60,150,14); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(-20,-140,8,120);
  ctx.strokeStyle='#5d554b'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,-150); ctx.lineTo(0,-162); ctx.stroke();
  const fs=o.small?0.55:1, fl=1+Math.sin(T*8)*0.08; const g=ctx.createRadialGradient(0,-185,2,0,-185,110*fs); g.addColorStop(0,'rgba(255,210,130,.75)'); g.addColorStop(1,'rgba(255,210,130,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,-185,110*fs,0,TAU); ctx.fill();
  ctx.fillStyle='#ffb54d'; ctx.beginPath(); ctx.ellipse(0,-182,12*fs*fl,24*fs*fl,0,0,TAU); ctx.fill(); ctx.fillStyle='#fff1c4'; ctx.beginPath(); ctx.ellipse(0,-176,5*fs,10*fs,0,0,TAU); ctx.fill();
  if(o.face){ eyes(0,-90,34,o.face,0,0,false); } ctx.restore(); }

// ───────── 장면
const U=()=>Math.min(W,H*2)/900;
const BOOKS={
 open:[
  {en:'Long ago, in a soft and squishy land, lived the Mallangs. Each one had a name, and every name had its own little song.',
   ko:'옛날 옛적, 말랑하고 폭신한 나라에 말랑이들이 살았습니다. 말랑이마다 이름이 있었고, 이름마다 저만의 짧은 노래가 있었습니다.',
   draw:t=>{ const u=U(); bkSky('#ffd6e8','#ffe9d9','#fff6e2'); bkCloud(W*0.2,H*0.18,40*u); bkCloud(W*0.72,H*0.12,32*u); bkHills(H*0.62,'#f6cfe0',26*u,0.006,0); bkHills(H*0.74,'#ffd9c6',20*u,0.009,2);
     for(let i=0;i<4;i++) bkHouse(W*(0.12+i*0.25),H*0.7,1.1*u,true);
     for(let i=0;i<7;i++){ const x=W*(0.1+i*0.13), j=Math.abs(Math.sin(t*3+i*0.9)), y=H*0.86-j*30*u; bkMallang(x,y,26*u,FRIENDC[i],{face:'happy',sq:(1-j)*0.12}); bkNote(x+14*u,y-40*u-((t*40+i*17)%60)*u,16*u,1-((t*40+i*17)%60)/60,FRIENDC[(i+2)%7]); } }},
  {en:'On the highest mountain burned the Great Candle, and its warm light reached every house.',
   ko:'가장 높은 산 꼭대기에는 큰 초가 타고 있었고, 그 따뜻한 빛은 집집마다 닿았습니다.',
   draw:t=>{ const u=U(); bkSky('#ffc9dc','#ffe2cf','#fff3dc'); ctx.save(); ctx.globalCompositeOperation='lighter'; for(let i=0;i<9;i++){ const a=-Math.PI/2+(i-4)*0.22+Math.sin(t*0.5)*0.03; ctx.fillStyle='rgba(255,230,170,.08)'; ctx.beginPath(); ctx.moveTo(W/2,H*0.28); ctx.lineTo(W/2+Math.cos(a-0.05)*W,H*0.28+Math.sin(a-0.05)*W*-1); ctx.lineTo(W/2+Math.cos(a+0.05)*W,H*0.28+Math.sin(a+0.05)*W*-1); ctx.fill(); } ctx.restore();
     ctx.fillStyle='#f3c2d6'; ctx.beginPath(); ctx.moveTo(W*0.15,H); ctx.quadraticCurveTo(W*0.42,H*0.36,W/2,H*0.34); ctx.quadraticCurveTo(W*0.58,H*0.36,W*0.85,H); ctx.fill(); bkCandle(W/2,H*0.36,0.7*u,{});
     bkHills(H*0.82,'#ffd6c4',14*u,0.01,1); for(let i=0;i<6;i++) bkHouse(W*(0.08+i*0.17),H*0.8,0.9*u,true); for(let i=0;i<5;i++) bkMallang(W*(0.15+i*0.17),H*0.88,18*u,FRIENDC[i],{face:'happy',lx:0}); }},
  {en:'But the Great Candle grew afraid of burning down. So it began to gather the wax of the whole land.',
   ko:'그런데 큰 초는 타서 작아지는 것이 무서워졌습니다. 그래서 온 나라의 왁스를 긁어모으기 시작했습니다.',
   draw:t=>{ const u=U(); bkSky('#c9b8e8','#e4c6e2','#f5dfe4'); ctx.fillStyle='#d9b9d8'; ctx.beginPath(); ctx.moveTo(W*0.12,H); ctx.quadraticCurveTo(W*0.42,H*0.38,W/2,H*0.36); ctx.quadraticCurveTo(W*0.58,H*0.38,W*0.88,H); ctx.fill();
     for(let i=0;i<8;i++){ const k=((t*0.35+i/8)%1), sx=i%2?W*(0.05+0.05*i):W*(0.95-0.05*i), sy=H*0.95; const x=sx+(W/2-sx)*k, y=sy+(H*0.3-sy)*k-Math.sin(k*Math.PI)*60*u; ctx.fillStyle='rgba(250,238,218,'+(1-k*0.6)+')'; ctx.beginPath(); ctx.ellipse(x,y,10*u,14*u,0,0,TAU); ctx.fill(); }
     bkCandle(W/2,H*0.38,0.62*u,{layers:3+((t*1.2)|0)%2,face:'shock',small:true}); }},
  {en:'Wax poured down the hills. Every Mallang it covered forgot its name, and marched away in the wax army.',
   ko:'왁스는 언덕을 타고 흘러내렸고, 왁스에 덮인 말랑이들은 제 이름을 잊은 채 왁스 군단이 되어 행진했습니다.',
   draw:t=>{ const u=U(); bkSky('#e7d9ee','#efe3e6','#f7efe4'); bkHills(H*0.66,'#e6dbe8',18*u,0.006,0); bkHills(H*0.8,'#efe4d8',10*u,0.012,1);
     const off=(t*40*u)%(110*u); for(let i=-1;i<9;i++){ const x=W*1.05-i*110*u-off, st=Math.sin(t*6+i)*0.5+0.5; bkMallang(x,H*0.82-st*6*u,30*u,FRIENDC[(i+7)%7],{shell:true,face:'sleep',helm:'#d8c8ad'}); }
     for(let i=0;i<3;i++){ ctx.fillStyle='rgba(120,90,110,.25)'; ctx.font='800 '+(20*u)+'px system-ui'; ctx.fillText(LANG==='ko'?'뚜벅':'tromp',W*(0.2+i*0.3),H*0.55+Math.sin(t*6+i)*4); } }},
  {en:'At the very end of the line walked one little Mallang in a cracked shell. It could not quite remember its name... but it knew it had to save its friends.',
   ko:'행렬의 맨 끝에는 금 간 껍질을 입은 작은 말랑이가 걸어가고 있었습니다. 이름은 잘 생각나지 않았지만... 친구들을 구해야 한다는 생각이 들었습니다.',
   draw:t=>{ const u=U(); bkSky('#e9dcf0','#f3e6ea','#fbf3e6'); bkHills(H*0.78,'#efe4d8',10*u,0.01,0); for(let i=1;i<5;i++) bkMallang(W*0.62+i*120*u+t*16*u,H*0.8-Math.abs(Math.sin(t*5+i))*5*u,30*u,FRIENDC[i],{shell:true,face:'sleep',helm:'#d8c8ad'});
     const x=W*0.36, y=H*0.62; bkMallang(x,y,90*u,'#8fdcc5',{shell:true,crack:true,glow:true,face:'',lx:Math.sin(t*1.1)*0.75,sq:Math.sin(t*9)*0.012,blink:((t*0.4)%1)>0.93});
     for(let i=0;i<4;i++){ const k=((t*0.3+i/4)%1); bkNote(x+30*u+k*120*u,y-90*u-k*120*u,(18+k*6)*u,1-k,'#7ccab0'); } }},
  {en:'And one morning, the crack split wide open...',
   ko:'그리고 어느 아침, 그 금이 쩍 벌어졌습니다...',
   draw:t=>{ const u=U(); bkSky('#ffe1d0','#fff0dc','#fff8e8'); const x=W/2, y=H*0.55, r=120*u; const k=Math.min(1,t/2.4);
     const g=ctx.createRadialGradient(x,y,0,x,y,r*2.4); g.addColorStop(0,'rgba(255,236,180,'+(0.3+0.5*k)+')'); g.addColorStop(1,'rgba(255,236,180,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
     bkMallang(x+Math.sin(t*38)*k*k*5*u,y+Math.cos(t*31)*k*k*3*u,r,'#8fdcc5',{shell:true,crack:true,glow:true,face:k>0.7?'shock':'',lx:Math.sin(t*2)*(1-k)*0.5,sq:Math.sin(t*14)*0.03*k});
     ctx.save(); ctx.translate(x,y); ctx.strokeStyle='rgba(255,214,120,.95)'; ctx.lineWidth=3*u; ctx.lineJoin='round'; const n=Math.floor(k*9);
     for(let i=0;i<n;i++){ const a=i*0.7+0.3; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r); ctx.lineTo(Math.cos(a+0.15)*r*0.7,Math.sin(a+0.15)*r*0.7); ctx.lineTo(Math.cos(a-0.1)*r*0.45,Math.sin(a-0.1)*r*0.45); ctx.stroke(); } ctx.restore();
     if(k>=1&&((t*20)|0)%2) { ctx.fillStyle='rgba(255,255,255,.25)'; ctx.fillRect(0,0,W,H); } }} ],
 end:[
  {line:0,draw:t=>{ const u=U(); bkSky('#ffd9c8','#ffeedd','#fff8ea'); const x=W/2, y=H*0.58; const g=ctx.createRadialGradient(x,y,0,x,y,260*u); g.addColorStop(0,'rgba(255,220,150,.7)'); g.addColorStop(1,'rgba(255,220,150,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
     { const hp=Math.abs(Math.sin(Math.max(0,t-1.2)*3.2))*Math.min(1,Math.max(0,t-1.2))*38*u; bkMallang(x,y-hp,80*u,'#8fdcc5',{face:'happy',sq:(hp<4*u&&t>1.4)?0.1:-0.04}); } ctx.save(); ctx.translate(x+6*u,y-110*u); ctx.rotate(Math.sin(T*2)*0.1); ctx.fillStyle='#ffcf7a'; ctx.beginPath(); ctx.ellipse(0,0,16*u,20*u,0,0,TAU); ctx.fill(); ctx.restore();
     ctx.save(); ctx.font='900 '+(44*u)+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.globalAlpha=Math.min(1,t/1.5); ctx.lineWidth=8*u; ctx.strokeStyle='#e9862f'; ctx.strokeText(LANG==='ko'?'초롱':'Chorong',x,H*0.2); ctx.fillStyle='#fff8ea'; ctx.fillText(LANG==='ko'?'초롱':'Chorong',x,H*0.2); ctx.restore(); }},
  {line:1,draw:t=>{ const u=U(); bkSky('#ffd6e8','#ffe9d9','#fff6e2'); bkHills(H*0.7,'#f6cfe0',20*u,0.006,0); for(let i=0;i<9;i++){ const x=W*(0.06+i*0.11), j=Math.abs(Math.sin(t*3.2+i*0.7)), y=H*0.82-j*22*u; bkMallang(x,y,(i===4?34:24)*u,i===4?'#8fdcc5':FRIENDC[i%7],{face:'happy'}); bkNote(x,y-50*u-((t*50+i*13)%70)*u,16*u,1-((t*50+i*13)%70)/70,FRIENDC[(i+3)%7]); } }},
  {line:2,draw:t=>{ const u=U(); bkSky('#e8d6ee','#f3e3e8','#fbefe2'); bkCandle(W*0.62,H*0.86,0.85*u,{layers:1,small:true}); const k=Math.min(1,t/3); const gx=W*0.3+k*W*0.22, gy=H*0.8-Math.sin(k*Math.PI)*40*u; ctx.save(); ctx.translate(gx,gy); ctx.scale(1.6*u,1.6*u); drawStub(0,0,true,false); ctx.restore(); eyes(gx,gy-30*u*1.6*0.5,20*u,'happy',0,0,false); }},
  {line:3,draw:t=>{ const u=U(); bkSky('#ffd0dc','#ffe3d4','#fff2df'); ctx.fillStyle='#f3c2d6'; ctx.beginPath(); ctx.moveTo(W*0.2,H); ctx.quadraticCurveTo(W*0.45,H*0.45,W/2,H*0.43); ctx.quadraticCurveTo(W*0.55,H*0.45,W*0.8,H); ctx.fill();
     for(let i=0;i<24;i++){ const k=Math.min(1,(t*0.6+i*0.02)), a=-Math.PI*0.05-i/24*Math.PI*0.9, d=k*Math.min(W,H)*(0.25+0.25*hsh(i)); const x=W/2+Math.cos(a)*d*1.4, y=H*0.4+Math.sin(a)*d*0.8+k*k*H*0.25; ctx.save(); ctx.translate(x,y); ctx.scale(0.25*u,0.25*u); bkCandle(0,0,1,{small:true}); ctx.restore(); } }},
  {line:4,draw:t=>{ const u=U(); bkSky('#3d3a78','#6b5a9e','#a68bbd'); for(let i=0;i<60;i++){ ctx.fillStyle='rgba(255,250,230,'+(0.4+0.4*Math.sin(T*2+i))+')'; ctx.beginPath(); ctx.arc(hsh(i)*W,hsh(i*3.1)*H*0.5,1.4,0,TAU); ctx.fill(); }
     bkHills(H*0.7,'#4f4686',18*u,0.006,0); for(let i=0;i<8;i++) bkHouse(W*(0.06+i*0.125),H*0.74+(i%2)*14*u,0.95*u,t>i*0.35);
     for(let i=0;i<5;i++){ const x=W*(0.1+i*0.2)-((t*30)%80)*u, y=H*0.9; bkMallang(x,y,18*u,FRIENDC[i],{face:'happy'}); ctx.save(); ctx.translate(x+16*u,y-20*u); ctx.scale(0.18*u,0.18*u); bkCandle(0,0,1,{small:true}); ctx.restore(); } }},
  {line:5,draw:t=>{ const u=U(); bkSky('#ffe0b8','#fff0d0','#fffbe8'); ctx.save(); ctx.globalCompositeOperation='lighter'; for(let i=0;i<10;i++){ ctx.fillStyle='rgba(255,240,200,.06)'; ctx.beginPath(); ctx.moveTo(W*(0.1*i),0); ctx.lineTo(W*(0.1*i)+60*u,0); ctx.lineTo(W*(0.1*i)-120*u,H); ctx.lineTo(W*(0.1*i)-180*u,H); ctx.fill(); } ctx.restore();
     bkHills(H*0.6,'#ffd9c0',20*u,0.005,0); bkHills(H*0.72,'#d8f0b8',16*u,0.008,1); for(let i=0;i<7;i++) bkHouse(W*(0.08+i*0.14),H*0.76,0.9*u,true); for(let i=0;i<6;i++) bkCloud(W*(0.1+i*0.18),H*(0.12+(i%2)*0.08),22*u); }},
  {line:6,draw:t=>{ const u=U(); bkSky('#ffd6e8','#ffe9d9','#fff6e2'); bkHills(H*0.72,'#f6cfe0',16*u,0.006,0);
     for(let i=0;i<12;i++){ const x=W*(0.05+i*0.085), j=Math.abs(Math.sin(t*4+i)), y=H*0.88-j*26*u; if(i===6) continue; bkMallang(x,y,20*u,FRIENDC[i%7],{face:'happy'}); }
     const x=W/2, y=H*0.62; const g=ctx.createRadialGradient(x,y,0,x,y,150*u); g.addColorStop(0,'rgba(255,214,130,'+(0.45+0.2*Math.sin(t*3))+')'); g.addColorStop(1,'rgba(255,214,130,0)'); ctx.fillStyle=g; ctx.fillRect(x-160*u,y-160*u,320*u,320*u);
     bkMallang(x,y,60*u,'#8fdcc5',{shell:true,crack:true,glow:true,face:'happy'});
     for(let i=0;i<30;i++){ const k=((t*0.25+hsh(i))%1); ctx.fillStyle=FRIENDC[i%7]; ctx.save(); ctx.translate(hsh(i*7)*W,k*H); ctx.rotate(t*3+i); ctx.fillRect(-4,-2,8,4); ctx.restore(); } }} ] };
for(const p of BOOKS.end){ p.en=ENDING.en[p.line]; p.ko=ENDING.ko[p.line]; }
// 짧은 판: 게임을 시작할 때와 끝낼 때는 세 컷만 큰 글씨로 빠르게 보여 준다. 긴 그림책은 설정의 '이야기'에서 볼 수 있다
const QK=(src,en,ko)=>({en,ko,draw:src.draw,quick:1});
BOOKS.intro=[QK(BOOKS.open[0],'Long ago in the Mallang land, everyone sang their own name as a little song.','옛날 말랑이 나라에서는 모두가 자기 이름을 짧은 노래로 불렀어.'),
  QK(BOOKS.open[2],'But the Great Candle grew afraid of burning down, and began to gather all the wax in the land.','그런데 타서 작아지는 게 무서워진 큰 초가 온 나라의 왁스를 긁어모으기 시작했어.'),
  {en:'The wax piled so high it spilled down into the villages. Every Mallang it sealed hardened, forgot its name, and wore a scary face.',ko:'넘치도록 쌓인 왁스가 마을로 흘러내렸어. 왁스에 갇힌 말랑이들은 딱딱하게 굳어 이름을 잊었고, 얼굴도 무섭게 변했어.',quick:1,draw:t=>{ const u=U(); bkSky('#d9c6e0','#e9d6dc','#f4e6dc'); bkHills(H*0.66,'#dccbd8',16*u,0.006,0);
     ctx.save(); ctx.translate(W/2,H*0.34); ctx.scale(0.38*u,0.38*u); bkCandle(0,0,1,{layers:3}); ctx.restore();
     // 긁어모은 왁스가 산에서 넘쳐 마을로 쏟아진다. 왁스가 덮친 말랑이는 게임 첫 장면의 주인공처럼 네모난 왁스 덩어리에 갇힌다
     const k=Math.max(0,Math.min(1,(t-0.15)/1.1)), y0=H*0.4, y1=H*0.7, yf=y0+(y1-y0)*k, hw=30*u+(W*0.5-30*u)*k, fade=1-Math.max(0,Math.min(0.75,(t-1.5)*1.2));
     ctx.fillStyle='rgba(240,220,190,'+(0.96*fade)+')'; ctx.strokeStyle='rgba(176,142,104,'+(0.7*fade)+')'; ctx.lineWidth=3*u; ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(W/2-26*u,y0-10*u); ctx.lineTo(W/2+26*u,y0-10*u); ctx.lineTo(W/2+hw,yf);
     for(let n=16;n>=0;n--){ const x=W/2-hw+2*hw*n/16; ctx.lineTo(x,yf+(n%2?16:4)*u*k+Math.sin(t*3+n)*3*u); } ctx.closePath(); ctx.fill(); ctx.stroke();
     for(let i=0;i<9;i++){ const x=W*(0.1+i*0.1), y=H*0.58+(i%2)*10*u, d=Math.abs(i-4)/4, c=Math.max(0,Math.min(1,(t-0.55-d*0.5)*2.2));
       if(c<1) bkMallang(x,y,24*u,FRIENDC[i%7],{face:c>0?'shock':'happy'});
       if(c>0) bkBlock(x,y-4*u,0.5*u,'angry',c); } }},
  {en:'One little Mallang was sealed too. It could not quite remember its name... but it knew it had to save its friends.',ko:'작은 말랑이 하나도 왁스 속에 갇혔어. 이름은 잘 생각나지 않았지만... 친구들을 구해야 한다는 생각이 들었어.',quick:1,draw:t=>{ const u=U(); bkSky('#e9dcef','#f3e6ea','#fbf1e6'); bkHills(H*0.66,'#e6d6e2',16*u,0.006,0);
     for(let i=0;i<10;i++){ if(i===4||i===5) continue; const x=W*(0.06+i*0.098), y=H*0.6+(i%2)*10*u; bkBlock(x,y,0.42*u,'angry',1); }
     // 왁스가 떨어져 초롱이를 덮고, 게임 첫 장면과 같은 네모난 왁스 덩어리가 된다
     const x=W/2, y=H*0.42, k=Math.max(0,Math.min(1,(t-0.2)/0.9));
     for(let i=0;i<6;i++){ const d=Math.max(0,Math.min(1,(t-i*0.12)*1.6)); if(d>=1) continue; ctx.fillStyle='rgba(243,228,206,.95)'; ctx.beginPath(); ctx.ellipse(x+(i-2.5)*18*u,H*0.05+d*(y-H*0.05),9*u,14*u,0,0,TAU); ctx.fill(); }
     if(k<1) bkMallang(x,y,44*u,'#8fdcc5',{shell:true,face:'shock'});
     ctx.save(); ctx.translate(x,y); ctx.scale(1.25*u,1.25*u); ctx.globalAlpha=k;
     drawWax({x:0,y:0,w:130,h:140,col:'#efe4d4',type:'block',cr:[[[-65,-20],[-30,-8],[-12,-30],[6,-6],[20,-22]],[[6,-6],[10,20],[30,34]]],pop:1+Math.sin(t*3)*0.01,round:false});
     if(k>=1){ const g=ctx.createRadialGradient(18,-12,0,18,-12,60); g.addColorStop(0,'rgba(255,214,130,'+(0.5+0.3*Math.sin(t*4))+')'); g.addColorStop(1,'rgba(255,214,130,0)'); ctx.fillStyle=g; ctx.fillRect(-50,-80,140,140); }
     ctx.globalAlpha=k*0.85; eyes(0,6,34,'sleep',0,0,false); ctx.restore(); }}];
BOOKS.outro=[QK(BOOKS.end[0],'Chorong! The lost name is back.','초롱! 잃어버렸던 이름을 되찾았어.'),
  QK(BOOKS.end[4],'The Great Candle became little candles for every home.','큰 초는 작은 초로 나뉘어 집집마다 불을 밝혔어.'),
  QK(BOOKS.end[6],'The Mallang land is singing again.','말랑이 나라에 다시 노래가 울려 퍼져.')];

// ───────── 넘기는 틀
{ const st=document.createElement('style'); st.textContent=`
#book{position:fixed;inset:0;z-index:7;cursor:pointer;-webkit-tap-highlight-color:transparent}
#book[hidden]{display:none}
#book .txt{position:absolute;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(760px,88vw);background:rgba(255,252,246,.92);border-radius:20px;padding:14px 22px;box-shadow:0 6px 0 rgba(90,70,100,.12),0 10px 30px rgba(90,70,100,.18);font:600 clamp(14px,2.4vw,19px)/1.55 "Nunito",system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#5a4a5e;text-align:center;word-break:keep-all;transition:opacity .5s}
#book .txt.off{opacity:0}
#book .skip{position:absolute;top:calc(12px + env(safe-area-inset-top));right:calc(14px + env(safe-area-inset-right));border:0;border-radius:18px;padding:9px 16px;background:rgba(255,252,246,.85);font:800 13px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#6a5a72;cursor:pointer;box-shadow:0 3px 0 rgba(90,70,100,.12)}
#book .dots{position:absolute;top:calc(20px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:7px}
#book .dots i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.6);box-shadow:0 0 0 1.5px rgba(120,100,130,.25)}
#book .dots i.on{background:#f0a050}
#book .next{position:absolute;right:calc(22px + env(safe-area-inset-right));bottom:calc(90px + env(safe-area-inset-bottom));font:800 12px system-ui;color:rgba(90,70,100,.55);animation:bkPulse 1.4s ease-in-out infinite}
@keyframes bkPulse{50%{opacity:.3}}
#book.quick .txt{background:none;box-shadow:none;padding:0 10px;bottom:calc(24px + env(safe-area-inset-bottom));font:800 clamp(16px,3vw,24px)/1.35 "Nunito",system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#fffdf6;-webkit-text-stroke:5px #5b3f70;paint-order:stroke fill;letter-spacing:.01em;transition:opacity .12s}
#book.quick .txt.pop{animation:bkPop .38s cubic-bezier(.2,1.5,.4,1)}
@keyframes bkPop{0%{transform:translateX(-50%) scale(.6)}100%{transform:translateX(-50%) scale(1)}}`; document.head.appendChild(st); }
const bookEl=document.createElement('div'); bookEl.id='book'; bookEl.hidden=true; bookEl.innerHTML='<div class="dots"></div><button class="skip"></button><div class="next"></div><div class="txt"></div>'; document.body.appendChild(bookEl);
function playBook(kind,done){ const P=BOOKS[kind]; if(!P) return done&&done(); BOOK.on=true; BOOK.kind=kind; BOOK.pages=P; BOOK.i=-1; BOOK.done=done; BOOK.title=!titleEl.hidden; titleEl.hidden=true; bookEl.hidden=false; uiEl.hidden=true; rescueEl.hidden=true; capQ=[]; capNext(true);
  bookEl.classList.toggle('quick',!!P[0].quick); bookEl.querySelector('.skip').textContent=tr('skip')+' ›'; bookEl.querySelector('.dots').innerHTML=P.map(()=>'<i></i>').join(''); bookPage(0); }
function bookPage(i){ const P=BOOK.pages; if(i>=P.length) return bookEnd(); BOOK.i=i; BOOK.t=0; const tok=++BOOK.tok; const p=P[i], text=p[LANG]||p.en, tx=bookEl.querySelector('.txt');
  [...bookEl.querySelectorAll('.dots i')].forEach((d,k)=>d.classList.toggle('on',k===i)); tx.classList.add('off'); bookEl.querySelector('.next').textContent='';
  setTimeout(()=>{ if(BOOK.tok!==tok) return; tx.textContent=text; tx.style.display=NARR.subs?'':'none'; tx.classList.remove('off'); },250);
  if(p.quick){ // 짧은 판: 큰 글씨가 튀어나오고 목소리가 끝나면 저절로 넘어간다
    setTimeout(()=>{ if(BOOK.tok!==tok) return; tx.textContent=text; tx.style.display=''; tx.classList.remove('off','pop'); void tx.offsetWidth; tx.classList.add('pop'); },110);
    if(AC){ const q=AC.currentTime; bell(5+i*2,q,0.09); tone(q,0.16,'sine',150,70,0.16); if(i===P.length-1) bell(12,q+0.18,0.08); }
    // 목소리가 끝나고 잠깐 뒤, 그리고 최소 3초가 지나야 넘어간다
    let tm=false, vo=false; const go=()=>{ if(tm&&vo&&BOOK.tok===tok&&BOOK.on) bookPage(i+1); };
    setTimeout(()=>{ tm=true; go(); },p.dur||3000); // 녹음이 아직 없는 줄은 기기 음성으로 읽지 않고 조용히 넘긴다 (큰 글씨 컷에는 기계 음성이 어울리지 않는다)
    const rec=typeof MANI!=='undefined'&&MANI&&MANI.sounds&&MANI.sounds[narrKey(LANG,text)];
    (rec?speakLine(text,LANG):Promise.resolve()).then(()=>setTimeout(()=>{ vo=true; go(); },350)); return; }
  if(AC){ const q=qt(); bell(7,q,0.06); }
  const t0=performance.now(); speakLine(text,LANG).then(()=>{ if(BOOK.tok!==tok||!BOOK.on) return; bookEl.querySelector('.next').textContent=tr('tapNext')+' ›'; const wait=Math.max(900,2600-(performance.now()-t0)); setTimeout(()=>{ if(BOOK.tok===tok&&BOOK.on) bookPage(i+1); },wait); }); }
function bookEnd(){ if(!BOOK.on) return; BOOK.on=false; BOOK.tok++; stopSpeak(); bookEl.hidden=true; const d=BOOK.done; BOOK.done=null; if(d) d(); }
bookEl.addEventListener('click',e=>{ if(e.target.classList.contains('skip')){ e.stopPropagation(); bookEnd(); return; } if(BOOK.t<(bookEl.classList.contains('quick')?0.3:0.5)) return; bookPage(BOOK.i+1); });
{ const _r=render; render=function(dt){ if(!BOOK.on) return _r(dt); BOOK.t+=dt; ctx.setTransform(DPR,0,0,DPR,0,0); const p=BOOK.pages[BOOK.i]; const H0=H, hh=Math.round(H0*(p&&p.quick?0.78:0.8)); if(p){ H=hh; ctx.save(); /* floor를 적은 장은 화면 아래까지 그림이 이어진다 */ if(p.floor){ ctx.fillStyle=p.floor; ctx.fillRect(0,0,W,H0); } ctx.beginPath(); ctx.rect(0,0,W,p.floor?H0:hh); ctx.clip(); try{ // 카메라: 장마다 천천히 다가가거나 물러나며 옆으로 흐른다
      const c=p.cam||BKCAM[BOOK.i%BKCAM.length], k=Math.min(1,BOOK.t/(p.quick?3.2:9)), e=k*(2-k), z=c[0]+(c[1]-c[0])*e, px=c[2]*(z-1)*W*0.45*(e*2-1), py=c[3]*(z-1)*hh*0.45*(e*2-1); ctx.translate(W/2+px,hh/2+py); ctx.scale(z,z); ctx.translate(-W/2,-hh/2); p.draw(BOOK.t); }catch(e){ } ctx.restore(); H=H0; ctx.setTransform(1,0,0,1,0,0); if(!p.floor) ctx.drawImage(cv,0,(hh-2)*DPR,W*DPR,2*DPR,0,hh*DPR,W*DPR,(H0-hh)*DPR+1); ctx.setTransform(DPR,0,0,DPR,0,0); if(p.quick){ const bg=ctx.createLinearGradient(0,H0*0.55,0,H0); bg.addColorStop(0,'rgba(70,45,90,0)'); bg.addColorStop(1,'rgba(70,45,90,.42)'); ctx.fillStyle=bg; ctx.fillRect(0,H0*0.55,W,H0*0.45); } }
    // 장이 바뀔 때 부드럽게
    { const ft=p&&p.quick?0.22:0.4; if(BOOK.t<ft){ ctx.fillStyle='rgba(255,250,244,'+(1-BOOK.t/ft)+')'; ctx.fillRect(0,0,W,H); } } const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.4,W/2,H/2,Math.max(W,H)*0.75); vg.addColorStop(0,'rgba(90,60,90,0)'); vg.addColorStop(1,'rgba(90,60,90,.18)'); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H); }; }

// ───────── 연결: 처음 시작할 때 시작 이야기, 큰 초 뒤에 엔딩 이야기
document.getElementById('bS11').onclick=()=>{ audioInit(); const any=Object.keys(PROG.st).length>0; if(any) return openMap(); if(!PROG.seen.open){ PROG.seen.open=1; saveProg(); titleEl.hidden=true; playBook('intro',()=>{
    // 처음이면 연습 마당부터(practice.js). 연습 마당 끝에서 1-1이 이어진다
    if(typeof practiceDone==='function'&&!practiceDone()){ startLevel('tut'); if(document.hidden||!document.hasFocus()) setPause(true); return; }
    startLevel('s11'); stage.seen.start=1; capQ=[]; capNext(true);
    // 이야기가 자동으로 끝날 때 창을 떠나 있다면 첫 판의 기록 시간을 멈춘다.
    if(document.hidden||!document.hasFocus()) setPause(true);
  }); } else if(typeof practiceDone==='function'&&!practiceDone()) startLevel('tut'); else startLevel('s11'); };
startEnding=function(B){ B.phase='ending'; B.t=0;
  PROG.ended=true; recordBossWin(); saveProg();
  stage.cleared=true; stage.clearT=T; if(press){ press=null; pressStop(); } uiEl.hidden=true; rescueEl.hidden=true; capQ=[]; capNext(true);
  playSting('bgm_ending',true); if(bgm) bgm.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.5); say('wow',true); MECH.ending={t:0,step:()=>{},draw:()=>{},screen:()=>{}};
  const run=RUN;
  runLater(1.6,()=>{ if(run===RUN&&!titleOn&&MECH.boss===B) playBook('outro',()=>showEndCard()); },{afterClear:true}); };
// 설정에서 이야기 다시 보기
// 설정의 그림책 버튼은 없앴다. 이야기는 처음 시작할 때의 데모 하나로 합쳤다. 그 자리에는 완전 초기화를 둔다
Object.assign(I18N.en,{resetAll:'Reset all',resetQ:'Erase all progress and settings and start over?',resetYes:'Erase',resetNo:'Cancel'});
Object.assign(I18N.ko,{resetAll:'처음부터',resetQ:'모든 기록과 설정을 지우고 처음부터 할까요?',resetYes:'지우기',resetNo:'취소'});
{ const st=document.getElementById('stog'); const b=document.createElement('button'); b.id='s_bReset'; b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="#5d554b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>'; st.appendChild(b);
  const sync=()=>{ b.querySelector('span').textContent=tr('resetAll'); }; sync(); const _al=applyLang; applyLang=function(){ _al(); sync(); };
  b.onclick=()=>{ if(document.getElementById('resetq')) return;
    const ov=document.createElement('div'); ov.id='resetq';
    ov.innerHTML='<div class="box"><p></p><div class="rqb"><button class="rqno"></button><button class="rqyes"></button></div></div>';
    ov.querySelector('p').textContent=tr('resetQ'); ov.querySelector('.rqno').textContent=tr('resetNo'); ov.querySelector('.rqyes').textContent=tr('resetYes');
    document.body.appendChild(ov); ov.querySelector('.rqno').onclick=()=>ov.remove();
    ov.querySelector('.rqyes').onclick=()=>{ try{ const ks=[]; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); /* 언어도 지워서 처음처럼 언어를 다시 고른다 */ if(k&&k.indexOf('wakppu')===0) ks.push(k); } ks.forEach(k=>localStorage.removeItem(k)); }catch(_){ } location.reload(); }; }; }
{ const st=document.createElement('style'); st.textContent=`#resetq{position:fixed;inset:0;z-index:60;background:rgba(60,40,30,.35);display:flex;align-items:center;justify-content:center}
#resetq .box{background:#fffaf2;border-radius:22px;padding:22px 24px 18px;max-width:300px;box-shadow:0 6px 0 rgba(120,100,80,.25);text-align:center;font:600 16px system-ui,sans-serif;color:#5d554b}
#resetq .rqb{display:flex;gap:10px;justify-content:center;margin-top:14px}#resetq button{border:0;border-radius:14px;padding:10px 18px;font:700 15px system-ui,sans-serif;background:#f1e8db;color:#5d554b}
#resetq button.rqyes{background:#f08ca0;color:#fff}`; document.head.appendChild(st); }
