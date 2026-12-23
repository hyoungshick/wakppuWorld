// ════════ 물건의 재질: 발판, 승강기, 다리, 끈적이 벽, 저울, 발사대가 그 월드에서 난 것처럼 보이게 ════════
// 원칙
//  1. 같은 장치라도 재질은 월드를 따른다. 언덕은 과자와 크림, 늪은 잎과 줄기, 골짜기는 수정, 숲은 나무와 이끼, 탑은 태엽과 놋쇠.
//  2. 색은 그 월드의 땅과 하늘에서 가져오고, 빛은 왼쪽 위에서 온다(glow.js와 같은 방향).
//  3. 허공에서 뚝 끊기지 않는다. 매달린 줄은 위로 갈수록, 기둥은 아래로 갈수록 안개에 묻힌다.
//  4. 하는 일은 모양으로 알린다. 밟으면 올라가는 것에는 자라나는 기둥과 위쪽 화살표가 있다.
// 새 월드나 새 장치를 더할 때는 MAT에 재질을, 아래에 그리기 함수를 더한다. 움직임과 판정은 여기서 건드리지 않는다.
'use strict';
const MAT=[null,
 {top:'#fff8ee',body:['#ffdca8','#eeb07c'],edge:'#d08f62',rope:'240,170,180',goo:['#ff9fb4','#ffd3da','#f07d98'],pit:'132,58,92',mist:'255,214,214',pole:['#fff3ee','#ff9fb0']},
 {top:'#c9f3a8',body:['#7fd08a','#3f9f7c'],edge:'#2f8468',rope:'70,150,110',goo:['#8fe0a0','#d9f9c0','#55bd88'],pit:'16,78,86',mist:'190,240,224',pole:['#8fdc86','#3d9a6d']},
 {top:'#f4f9ff',body:['#cfdcff','#8fa6ee'],edge:'#7288d6',rope:'200,214,255',goo:['#a9b8ff','#e4e6ff','#7f8eea'],pit:'44,50,126',mist:'214,222,255',pole:['#e8f0ff','#93a8f2']},
 {top:'#b9e58a',body:['#e2bb8e','#b98458'],edge:'#94643f',rope:'110,160,90',goo:['#f7a8c0','#ffe0e8','#e27fa0'],pit:'58,84,52',mist:'240,240,200',pole:['#d9ae80','#a87650']},
 {top:'#ffe9a8',body:['#f3cf84','#c9944e'],edge:'#9a6b34',rope:'226,186,110',goo:['#c7a4ff','#f0dcff','#9f78ea'],pit:'52,34,112',mist:'214,190,255',pole:['#ffe3a0','#c08a44']} ];
function matW(){ return (LV&&LV.world)||1; }
function vg(y0,y1,a,b){ const g=ctx.createLinearGradient(0,y0,0,y1); g.addColorStop(0,a); g.addColorStop(1,b); return g; }
function hg(x0,x1,...c){ const g=ctx.createLinearGradient(x0,0,x1,0); c.forEach((q,i)=>g.addColorStop(i/(c.length-1),q)); return g; }
function leafAt(x,y,l,w,r,c){ ctx.save(); ctx.translate(x,y); ctx.rotate(r); ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(l*0.5,-w,l,0); ctx.quadraticCurveTo(l*0.5,w,0,0); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.45)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(2,0); ctx.lineTo(l*0.8,0); ctx.stroke(); ctx.restore(); }
function gearAt(x,y,r,a,c,hole){ ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.fillStyle=c; ctx.beginPath(); for(let i=0;i<20;i++){ const q=i/20*TAU, rr2=i%4<2?r:r*0.8; ctx.lineTo(Math.cos(q)*rr2,Math.sin(q)*rr2); } ctx.closePath(); ctx.fill(); ctx.fillStyle=hole; ctx.beginPath(); ctx.arc(0,0,r*0.34,0,TAU); ctx.fill(); ctx.restore(); }
function tinyEyes(x,y,awake){ ctx.fillStyle='#4a2f40'; ctx.strokeStyle='#4a2f40'; ctx.lineWidth=2; ctx.lineCap='round'; for(const d of [-11,11]){ ctx.beginPath(); if(awake){ ctx.arc(x+d,y,2.8,0,TAU); ctx.fill(); } else { ctx.arc(x+d,y-1,3.2,0.2,Math.PI-0.2); ctx.stroke(); } } ctx.fillStyle='rgba(255,130,150,.4)'; ctx.beginPath(); ctx.ellipse(x-20,y+4,4.5,2.6,0,0,TAU); ctx.ellipse(x+20,y+4,4.5,2.6,0,0,TAU); ctx.fill(); }

// ───────── 판 하나: 발판, 승강기, 다리 조각이 함께 쓴다. big이면 얼굴과 장식까지
function matSlab(x,y,w,h,big,seed){ const wi=matW(), M=MAT[wi]; seed=seed||0;
  ctx.fillStyle='rgba(50,30,70,.14)'; ctx.beginPath(); ctx.ellipse(x+w/2+5,y+h+7,w*0.47,big?7:4,0,0,TAU); ctx.fill();
  if(wi===2&&big){ // 연잎: 가운데가 두툼하고 가장자리가 살짝 말린다
    ctx.fillStyle=vg(y,y+h+8,M.body[0],M.body[1]); ctx.beginPath(); ctx.moveTo(x-6,y+3); ctx.quadraticCurveTo(x+w/2,y-5,x+w+6,y+3); ctx.quadraticCurveTo(x+w*0.9,y+h+2,x+w/2,y+h+7); ctx.quadraticCurveTo(x+w*0.1,y+h+2,x-6,y+3); ctx.fill();
    ctx.fillStyle=M.top; ctx.beginPath(); ctx.moveTo(x-6,y+3); ctx.quadraticCurveTo(x+w/2,y-6,x+w+6,y+3); ctx.quadraticCurveTo(x+w/2,y+11,x-6,y+3); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.4)'; ctx.lineWidth=1.6; ctx.beginPath(); for(let i=1;i<6;i++){ const q=x+w*i/6; ctx.moveTo(q,y+7); ctx.lineTo(x+w/2+(q-x-w/2)*0.72,y+h+1); } ctx.stroke();
    ctx.fillStyle='#ff9fc4'; for(let i=0;i<5;i++){ const a=-Math.PI+i*Math.PI/4; ctx.beginPath(); ctx.ellipse(x+w-20+Math.cos(a)*7,y-3+Math.sin(a)*7,7,4,a,0,TAU); ctx.fill(); } ctx.fillStyle='#fff1a8'; ctx.beginPath(); ctx.arc(x+w-20,y-4,4,0,TAU); ctx.fill(); }
  else if(wi===3){ // 수정 판: 아래로 뾰족한 결정
    ctx.fillStyle=vg(y,y+h+16,M.body[0],M.body[1]); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+w,y); const n=Math.max(2,Math.round(w/34)); for(let i=n;i>=0;i--) ctx.lineTo(x+w*i/n+(i===n?-3:i===0?3:0),y+h+(i%2?big?15:7:-3)); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.42)'; ctx.beginPath(); for(let i=0;i<n;i+=2){ ctx.moveTo(x+w*i/n+4,y+5); ctx.lineTo(x+w*(i+0.62)/n,y+5); ctx.lineTo(x+w*(i+0.3)/n+3,y+h); } ctx.fill(); ctx.fillStyle=M.top; rr(x-2,y-2,w+4,8,4); ctx.fill(); if(big) glowAt(x+w/2,y+h+8,w*0.55,34,'190,205,255',0.35); }
  else if(wi===4){ // 통나무: 껍질 결과 이끼 모자
    ctx.fillStyle=vg(y,y+h,M.body[0],M.body[1]); rr(x,y,w,h,h*0.46); ctx.fill(); ctx.strokeStyle='rgba(120,76,44,.35)'; ctx.lineWidth=1.8; ctx.beginPath(); for(let i=0;i<Math.max(1,w/46|0);i++){ const q=x+16+hsh(seed+i*3.1)*(w-46); ctx.moveTo(q,y+h*0.62); ctx.quadraticCurveTo(q+12,y+h*0.5,q+24,y+h*0.64); } ctx.stroke();
    ctx.fillStyle='#f3d9b4'; ctx.beginPath(); ctx.ellipse(x+w-5,y+h/2,big?6:4,h*0.4,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(150,100,64,.6)'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.ellipse(x+w-5,y+h/2,big?3:2,h*0.2,0,0,TAU); ctx.stroke();
    ctx.fillStyle=M.top; ctx.beginPath(); const n=Math.max(3,w/15|0); for(let i=0;i<=n;i++) blob(ctx,x+4+(w-10)*i/n,y+1,5+hsh(seed+i)*3); ctx.fill(); if(big){ ctx.fillStyle='#ffc7dc'; for(const q of [0.18,0.74]){ ctx.beginPath(); for(let i=0;i<5;i++) blob(ctx,x+w*q+Math.cos(i*1.257)*4,y-5+Math.sin(i*1.257)*4,3); ctx.fill(); } ctx.fillStyle='#fff3b0'; for(const q of [0.18,0.74]){ ctx.beginPath(); ctx.arc(x+w*q,y-5,2.4,0,TAU); ctx.fill(); } } }
  else if(wi===5){ // 놋쇠 틀에 건반 윗면
    ctx.fillStyle=vg(y,y+h,M.body[0],M.body[1]); rr(x,y,w,h,8); ctx.fill(); ctx.fillStyle='rgba(120,76,30,.35)'; for(let q=x+12;q<x+w-6;q+=big?34:28){ ctx.beginPath(); ctx.arc(q,y+h-7,2.4,0,TAU); ctx.fill(); }
    ctx.fillStyle='#fffaf2'; rr(x+3,y-3,w-6,big?12:9,5); ctx.fill(); ctx.strokeStyle='rgba(130,104,190,.45)'; ctx.lineWidth=1.6; ctx.beginPath(); for(let q=x+26;q<x+w-12;q+=24){ ctx.moveTo(q,y-2); ctx.lineTo(q,y+(big?8:5)); } ctx.stroke(); }
  else if(wi===2){ // 늪의 다리 조각: 엮은 갈대
    ctx.fillStyle=vg(y,y+h,'#d9e29a','#8fae62'); rr(x,y,w,h,7); ctx.fill(); ctx.strokeStyle='rgba(84,120,60,.45)'; ctx.lineWidth=1.8; ctx.beginPath(); for(let q=x+9;q<x+w-4;q+=9){ ctx.moveTo(q,y+3); ctx.lineTo(q,y+h-3); } ctx.stroke(); ctx.fillStyle='#5fae7a'; rr(x+w*0.18,y-1,6,h+2,3); ctx.fill(); rr(x+w*0.76,y-1,6,h+2,3); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.45)'; rr(x+4,y+2,w-8,4,2); ctx.fill(); }
  else { // 과자 판에 크림
    ctx.fillStyle=vg(y,y+h,M.body[0],M.body[1]); rr(x,y,w,h,9); ctx.fill(); ctx.strokeStyle='rgba(196,124,76,.32)'; ctx.lineWidth=1.8; ctx.beginPath(); for(let q=x+14;q<x+w-6;q+=17){ ctx.moveTo(q,y+9); ctx.lineTo(q-6,y+h-3); } ctx.stroke();
    ctx.fillStyle=M.top; ctx.beginPath(); ctx.moveTo(x-3,y+3); ctx.quadraticCurveTo(x-3,y-4,x+6,y-4); ctx.lineTo(x+w-6,y-4); ctx.quadraticCurveTo(x+w+3,y-4,x+w+3,y+3); const n=Math.max(2,w/22|0); for(let i=n;i>0;i--){ const a=x-3+(w+6)*i/n, b=x-3+(w+6)*(i-1)/n; ctx.quadraticCurveTo((a+b)/2,y+(i%2?9:16+hsh(seed+i)*(big?8:3)),b,y+4); } ctx.fill();
    if(big){ ctx.fillStyle='#ff6f8f'; ctx.beginPath(); ctx.arc(x+w*0.82,y-9,6,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(x+w*0.82-2,y-11,1.8,0,TAU); ctx.fill(); } }
  // 왼쪽 위 빛
  ctx.fillStyle='rgba(255,255,255,.55)'; rr(x+7,y-1,Math.max(8,w*0.34),3,1.5); ctx.fill(); }

// 위로 갈수록 안개에 묻히는 줄
function fadeRope(x,y,L,sway){ const M=MAT[matW()], wi=matW(), g=ctx.createLinearGradient(0,y-L,0,y); g.addColorStop(0,'rgba('+M.rope+',0)'); g.addColorStop(1,'rgba('+M.rope+',.85)'); ctx.strokeStyle=g; ctx.lineWidth=wi===5?3:3.4; ctx.setLineDash(wi===5?[7,5]:[]); ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+sway,y-L*0.5,x+sway*0.4,y-L); ctx.stroke(); ctx.setLineDash([]);
  if(wi===2||wi===4) for(let i=1;i<4;i++){ ctx.globalAlpha=1-i*0.26; leafAt(x+sway*0.25*i,y-L*0.17*i,13,5,i%2?-0.6:Math.PI+0.6,'rgba('+M.rope+',1)'); ctx.globalAlpha=1; } }
drawPlat=function(k){ const x=k.x, y=k.y, w=k.w, h=k.h, wi=matW(), M=MAT[wi], sw=Math.sin(T*1.1+k.x0*0.01)*5;
  if(k.call){ drawLift(k); return; }
  fadeRope(x+18,y+2,300,sw); fadeRope(x+w-18,y+2,300,sw);
  matSlab(x,y,w,h,true,k.x0); tinyEyes(x+w/2,y+(wi===5?18:15),true); };
// 밟으면 올라가는 승강기: 아래에서 자라 올라오는 기둥이 판을 받친다. 쉴 때는 존다. 타면 눈을 뜨고 쑥 자란다
function drawLift(k){ const wi=matW(), M=MAT[wi], x=k.x, y=k.y, w=k.w, h=k.h, cx=x+w/2, on=k.onT>0, L=1000, sq=k.sqz||0, gr=(k.y0+k.ay-y)*0.03, lag=k.lag||0, W=q=>q<470?liftBulge(k,q):0;
  ctx.save(); // 기둥
  const pw=wi===5?26:wi===2?24:34, y0=y+h-2; ctx.fillStyle=hg(cx-pw/2,cx+pw/2,M.pole[0],M.pole[0],M.pole[1]); ctx.beginPath(); ctx.moveTo(cx-pw/2,y0); if(wi===2||wi===4){ const Q=[]; for(let q=0;q<=L;q+=q<470?9:40) Q.push(q); const X=q=>Math.sin(q*0.013+lag*0.8)*(7+Math.abs(sq)*26); for(const q of Q) ctx.lineTo(cx-pw/2-q*0.012+X(q)-W(q),y0+q); for(const q of Q.reverse()) ctx.lineTo(cx+pw/2+q*0.012+X(q)+W(q),y0+q); } else { ctx.lineTo(cx-pw/2,y0+L); ctx.lineTo(cx+pw/2,y0+L); ctx.lineTo(cx+pw/2,y0); } ctx.closePath(); ctx.fill();
  if(wi===1){ ctx.save(); ctx.clip(); ctx.strokeStyle='#ff7f98'; ctx.lineWidth=11; ctx.beginPath(); for(let q=-20+((gr*40)%44);q<L;q+=44){ ctx.moveTo(cx-pw,y0+q+22); ctx.lineTo(cx+pw,y0+q-12); } ctx.stroke(); ctx.restore(); }
  else if(wi===2){ for(let i=0;i<9;i++){ const q=26+i*96, s=i%2?1:-1, px=cx+Math.sin(q*0.013+lag*0.8)*(7+Math.abs(sq)*26)+s*(pw*0.4+W(q)), fp=lag*0.75-W(q)*0.045+Math.sin(T*1.6+i)*0.06; leafAt(px,y0+q,46+W(q)*0.8+4*Math.sin(T*1.6+i),13,s>0?-0.35-fp:Math.PI+0.35+fp,i%3?'#6fcf86':'#a8e88a'); } ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=3; ctx.beginPath(); for(let q=8;q<L;q+=40) ctx.lineTo(cx-pw*0.24+Math.sin(q*0.013)*7,y0+q); ctx.stroke(); }
  else if(wi===3){ ctx.fillStyle='rgba(255,255,255,.45)'; ctx.beginPath(); for(let q=10;q<L;q+=88){ ctx.moveTo(cx-pw/2,y0+q); ctx.lineTo(cx-2,y0+q+20); ctx.lineTo(cx-pw/2,y0+q+60); } ctx.fill(); }
  else if(wi===4){ ctx.strokeStyle='rgba(116,72,42,.4)'; ctx.lineWidth=2.4; ctx.beginPath(); for(let q=20;q<L;q+=58){ const o=Math.sin(q*0.013)*7; ctx.moveTo(cx-9+o,y0+q); ctx.quadraticCurveTo(cx-2+o,y0+q+18,cx-8+o,y0+q+36); ctx.moveTo(cx+7+o,y0+q+24); ctx.lineTo(cx+6+o,y0+q+46); } ctx.stroke(); for(let i=0;i<5;i++){ const q=60+i*170, s=i%2?1:-1; ctx.strokeStyle=M.pole[1]; ctx.lineWidth=8; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(cx+s*12,y0+q); ctx.quadraticCurveTo(cx+s*34,y0+q-6,cx+s*46,y0+q-22); ctx.stroke(); ctx.fillStyle=['#ffb3cc','#c9a8f5','#ffc89a'][i%3]; ctx.beginPath(); blob(ctx,cx+s*50,y0+q-34,17); blob(ctx,cx+s*37,y0+q-26,12); blob(ctx,cx+s*62,y0+q-25,12); ctx.fill(); } }
  else { ctx.strokeStyle='rgba(130,84,36,.5)'; ctx.lineWidth=3; ctx.beginPath(); for(let q=6;q<L;q+=16){ ctx.moveTo(cx+pw/2-9,y0+q); ctx.lineTo(cx+pw/2,y0+q); } ctx.stroke(); for(const p of k.pulse||[]) if(p.q>0&&p.q<460) glowAt(cx,y0+p.q,26,34,'255,240,170',0.95);   /* 태엽: 누른 힘이 톱니를 돌리고 톱니 막대를 밀어 올린다 */
    ctx.strokeStyle='rgba(122,90,154,.55)'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(cx-32,y0+34); ctx.lineTo(cx-32,y+h-2); ctx.stroke(); gearAt(cx-32,y0+34,25+Math.abs(sq)*14,gr,'#d9a75c','#7a5a9a'); gearAt(cx+34,y0+50,18+Math.abs(sq)*10,-gr*1.4,'#f0c97c','#7a5a9a'); }
  // 판을 받치는 받침
  ctx.fillStyle=M.body[1]; ctx.beginPath(); ctx.moveTo(cx-w*0.3,y+h-4); ctx.quadraticCurveTo(cx-pw*0.6,y+h+8,cx-pw/2,y+h+26); ctx.lineTo(cx+pw/2,y+h+26); ctx.quadraticCurveTo(cx+pw*0.6,y+h+8,cx+w*0.3,y+h-4); ctx.fill();
  ctx.translate(cx,y); ctx.rotate(k.tl||0); ctx.scale(1+sq*0.35,1-sq*0.5); ctx.translate(-cx,-y); matSlab(x,y,w,h,true,k.x0);
  // 밟힌 자리: 연잎은 물결이 번지고, 건반은 그 칸이 눌려 불이 들어온다
  if(on){ const f=focus(), fx=clamp(f.x,x+16,x+w-16); if(wi===5){ const kx=x+3+Math.floor((fx-x-3)/24)*24; ctx.fillStyle='rgba(255,196,110,.95)'; rr(kx,y-1,23,11,4); ctx.fill(); } else for(let i=0;i<2;i++){ const u=(k.onT*1.5+i/2)%1; ctx.strokeStyle='rgba(255,255,255,'+0.75*(1-u)+')'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.ellipse(fx,y+3,10+u*46,2+u*4,0,0,TAU); ctx.stroke(); } }
  tinyEyes(cx,y+(wi===5?18:15),on?k.onT>0.2:k.y<k.y0); ctx.restore();
  // 위쪽 화살표: 타면 올라간다는 표시. 타고 있을 때는 감춘다
  if(!on&&Math.abs(y-(k.y0+k.ay))<30){ const f=focus(), near=clamp(1-Math.abs(f.x-cx)/900,0,1); if(near>0) for(let i=0;i<3;i++){ const ph=(T*0.8+i/3)%1; ctx.globalAlpha=near*Math.sin(ph*Math.PI)*0.95; const yy=y-26-ph*56; ctx.strokeStyle='#fff'; ctx.lineWidth=11; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(cx-15,yy+8); ctx.lineTo(cx,yy-6); ctx.lineTo(cx+15,yy+8); ctx.stroke(); ctx.strokeStyle=M.edge; ctx.lineWidth=5.5; ctx.stroke(); } ctx.globalAlpha=1; }
  else if(on&&Math.random()<0.3&&(wi===2||wi===4)) parts.push({x:cx+rnd(-w*0.3,w*0.3),y:y+h+10,vx:rnd(-50,50),vy:rnd(10,70),life:0.8,max:0.8,col:wi===2?'#a8e88a':'#ffc7dc',size:rnd(4,7),g:120}); }
drawPlank=function(k){ const x=k.x, y=k.y, w=k.w, h=k.h, sh=k.t>=0&&!k.gone?Math.sin(T*60)*2*Math.min(1,k.t/k.wait+0.3):0;
  ctx.save(); ctx.translate(x+w/2+sh,y+h/2); if(k.gone) ctx.rotate((k.vy/900)*(k.i%2?1:-1)); if(!k.gone&&k.i>0){ ctx.strokeStyle='rgba('+MAT[matW()].rope+',.9)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-w/2-6,0); ctx.lineTo(-w/2+4,0); ctx.stroke(); }
  matSlab(-w/2,-h/2,w,h,false,k.x);
  if(k.t>=0){ ctx.strokeStyle=MAT[matW()].edge; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(-6,-h/2); ctx.lineTo(2,-2); ctx.lineTo(-4,4); ctx.lineTo(4,h/2); ctx.moveTo(2,-2); ctx.lineTo(14,2); ctx.stroke(); }
  ctx.restore(); };

// ───────── 끈적이 벽: 월드 색의 시럽이 흘러내린다. 손바닥 자국과 윤기로 붙는 벽임을 알린다
function drawStickyWall(k){ const G2=MAT[matW()].goo, x=k.x-9, w=k.w+18, y=k.y-4, h=k.h+6, n=Math.max(4,h/44|0);
  ctx.fillStyle='rgba(50,30,70,.13)'; ctx.beginPath(); ctx.roundRect(x+7,y+10,w,h,16); ctx.fill();
  ctx.fillStyle=hg(x,x+w,G2[1],G2[0],G2[2]); ctx.beginPath(); ctx.moveTo(x+4,y+12); ctx.quadraticCurveTo(x+w*0.25,y-12,x+w/2,y-5); ctx.quadraticCurveTo(x+w*0.8,y-14,x+w-4,y+12);
  // 옆면은 goo.js의 점들을 따라간다: 몸이 닿은 곳이 말려 올라오고 떨어지면 출렁인다
  for(let q=12;q<h;q+=9) ctx.lineTo(x+w-4+3*Math.sin(T*1.6+q*0.043)+gooAt(k,'R',q-4),y+q); ctx.lineTo(x+w-3,y+h); ctx.lineTo(x+3,y+h);
  for(let q=h-4;q>12;q-=9) ctx.lineTo(x+4-3*Math.sin(T*1.6+q*0.041+2)-gooAt(k,'L',q-4),y+q); ctx.closePath(); ctx.fill();
  // 흘러내리는 굵은 줄기
  ctx.fillStyle=G2[1]; ctx.globalAlpha=0.6; for(let i=0;i<3;i++){ const px=x+w*(0.24+i*0.26), L=Math.min(h*0.7,46+hsh(k.x+i)*110+10*Math.sin(T*0.9+i*2)); ctx.beginPath(); ctx.moveTo(px-6,y+4); ctx.lineTo(px+6,y+4); ctx.lineTo(px+5,y+L); ctx.arc(px,y+L,7,0,Math.PI); ctx.closePath(); ctx.fill(); } ctx.globalAlpha=1;
  // 거품과 윤기
  for(let i=0;i<4;i++){ const ph=(T*0.2+i*0.27)%1; ctx.strokeStyle='rgba(255,255,255,'+0.7*(1-ph)+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x+w*(0.28+0.5*hsh(k.x*0.3+i)),y+h-ph*(h-24),3.5+i,0,TAU); ctx.stroke(); }
  ctx.fillStyle='rgba(255,255,255,.72)'; ctx.beginPath(); ctx.roundRect(x+w*0.13,y+20,5,Math.min(84,h*0.35),2.5); ctx.fill(); ctx.beginPath(); ctx.arc(x+w*0.13+2.5,y+30+Math.min(84,h*0.35),2.6,0,TAU); ctx.fill();
  if(h>180) for(let q=0;q<Math.min(3,h/240|0)+1;q++){ const hx=x+w*(q%2?0.62:0.4), hy=y+h*(0.4+q*0.24); if(hy>y+h-30) break; ctx.fillStyle=G2[2]; ctx.globalAlpha=0.75; ctx.beginPath(); ctx.ellipse(hx,hy,8.5,10,0,0,TAU); for(let j=0;j<4;j++){ ctx.moveTo(hx-7+j*4.6+2.4,hy-14); ctx.ellipse(hx-7+j*4.6,hy-14-(j===1||j===2?3:0),2.4,4.8,0,0,TAU); } ctx.fill(); ctx.globalAlpha=1; } }

// ───────── 저울과 문(늪): 연꽃 저울이 내려가면 갈대 문이 올라간다
function drawScaleGate(s){ const M=MAT[matW()], p=s.pan, g=s.gate, cx=p.x+p.w/2, fl=s.flow||0; drawRoot(s); drawGateStems(s);
  ctx.fillStyle=M.pole[1]; rr(cx-7,p.y+p.h-6,14,Math.max(10,gY(s.x)+44-p.y-p.h),5); ctx.fill();
  ctx.fillStyle='#ffb3cf'; for(let i=-3;i<=3;i++){ ctx.beginPath(); ctx.ellipse(cx+i*24,p.y+15,17,12,i*0.16,0,TAU); ctx.fill(); } ctx.fillStyle='#ffd3e2'; for(let i=-2;i<=2;i++){ ctx.beginPath(); ctx.ellipse(cx+i*27,p.y+18,14,9,i*0.12,0,TAU); ctx.fill(); }
  ctx.fillStyle=vg(p.y,p.y+p.h,M.top,M.body[1]); ctx.beginPath(); ctx.moveTo(p.x-3,p.y+2); ctx.quadraticCurveTo(cx,p.y-4,p.x+p.w+3,p.y+2); ctx.quadraticCurveTo(cx+p.w*0.4,p.y+p.h*0.75,cx,p.y+p.h*0.8); ctx.quadraticCurveTo(cx-p.w*0.4,p.y+p.h*0.75,p.x-3,p.y+2); ctx.fill();
  lotus(cx+p.w*0.36,p.y-2,fl,17);
  const n=Math.min(s.need,12), sz=state==='shell'||state==='flesh'?curSize():0; for(let i=0;i<n;i++) glitMini(cx+(i-(n-1)/2)*11,p.y+12,sz>i);
  // 갈대 문
  // 수액이 차는 만큼 들썩이고, 올라갈 때는 잠깐 길게 늘었다가 멈추며 출렁인다
  const tease=s.open?0:fl, x=g.x+(tease>0.05?Math.sin(T*34)*1.6*tease:0), y=g.y-(tease>0.05?Math.abs(Math.sin(T*8))*9*tease:0), w=g.w, h=g.h-(s.lift?26:0); lotus(x+w/2,y-4,fl,23);
  ctx.fillStyle='rgba(40,40,60,.13)'; rr(x+6,y+8,w,h,10); ctx.fill(); ctx.fillStyle=vg(y,y+h,'#cfe093','#7da05e'); rr(x,y,w,h,12); ctx.fill();
  ctx.strokeStyle='rgba(84,120,60,.42)'; ctx.lineWidth=2.4; ctx.beginPath(); for(let q=x+11;q<x+w-4;q+=10){ ctx.moveTo(q,y+10); ctx.lineTo(q,y+h-4); } ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.38)'; rr(x+4,y+10,5,h-24,2.5); ctx.fill();
  for(let q=y+30;q<y+h-20;q+=74){ ctx.strokeStyle='#4f9f74'; ctx.lineWidth=7; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x-2,q); ctx.quadraticCurveTo(x+w/2,q+9,x+w+2,q-2); ctx.stroke(); leafAt(x+w-2,q-2,18,7,-0.5,'#7fd08a'); }
  for(const d of [0.2,0.5,0.8]){ ctx.strokeStyle='#7da05e'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x+w*d,y+6); ctx.lineTo(x+w*d,y-10); ctx.stroke(); ctx.fillStyle='#a9745a'; ctx.beginPath(); ctx.roundRect(x+w*d-4,y-30-(d===0.5?8:0),8,24,4); ctx.fill(); } }

// ───────── 발사대: 나팔꽃처럼 입을 벌리고 쏠 쪽을 본다. 빨려 들어가면 볼록해졌다가 뱉는다
const TRUMPET=[null,['#ffb3c6','#ff8fab','#fff3f0'],['#ffb0d6','#e885bd','#fff0f8'],['#c4b8ff','#9a8cf0','#f4f0ff'],['#ffc08a','#f59a68','#fff4e2'],['#ffd98a','#d9a14e','#fffaf0']];
function drawLauncherAt(L){ const C=TRUMPET[matW()], b=1+L.sq*0.22+(L.body?0.12:0), wv=Math.sin(T*2.4+L.x)*0.03; ctx.save(); ctx.translate(L.x,L.y);
  glowAt(0,0,74,74,'255,240,220',0.35); ctx.rotate(L.ang+Math.PI/2+wv);
  // 갈 길: 점선
  ctx.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<4;i++){ const ph=(T*0.9+i/4)%1; ctx.globalAlpha=Math.sin(ph*Math.PI)*0.85; ctx.beginPath(); ctx.arc(0,-46-ph*96,5-ph*2,0,TAU); ctx.fill(); } ctx.globalAlpha=1;
  leafAt(-16,34,34,11,Math.PI-0.7,MAT[matW()].pole[1]); leafAt(16,34,34,11,0.7,MAT[matW()].pole[1]);
  ctx.fillStyle=hg(-36,36,C[2],C[0],C[1]); ctx.beginPath(); ctx.moveTo(-12*b,42); ctx.quadraticCurveTo(-34*b,22,-26*b,2); ctx.quadraticCurveTo(-24*b,-14,-40*b,-24); ctx.lineTo(40*b,-24); ctx.quadraticCurveTo(24*b,-14,26*b,2); ctx.quadraticCurveTo(34*b,22,12*b,42); ctx.quadraticCurveTo(0,48,-12*b,42); ctx.fill();
  ctx.fillStyle=C[0]; ctx.beginPath(); for(let i=0;i<7;i++) blob(ctx,(-36+i*12)*b,-25-3*Math.sin(i/6*Math.PI),9.5); ctx.fill(); ctx.fillStyle=C[1]; ctx.beginPath(); ctx.ellipse(0,-25,31*b,8,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(90,40,80,.45)'; ctx.beginPath(); ctx.ellipse(0,-24,24*b,5.4,0,0,TAU); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(-17*b,12,4,12,0.2,0,TAU); ctx.fill(); ctx.rotate(-(L.ang+Math.PI/2)-wv); const a=L.ang+Math.PI/2; cuteFace(-Math.sin(a)*14,Math.cos(a)*14,0.4,L.body?'shock':'happy',Math.sin(a)); ctx.restore(); }

// ───────── 탑의 장치: 박자 기둥은 태엽 메트로놈, 키캡은 두께가 있는 말랑한 자판
function drawBeatPillar(g){ const r=g.rock, on=g.state===0, x=r.x, y=r.y, w=r.w, h=r.h; ctx.fillStyle='rgba(50,30,90,.16)'; rr(x+7,y+8,w,h,12); ctx.fill();
  ctx.fillStyle=hg(x,x+w,on?'#e6d8ff':'#f2ecff',on?'#bfa4f0':'#d8cbf6',on?'#9478d8':'#b8a6e6'); rr(x,y+8,w,h,10); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=2; ctx.beginPath(); for(let q=y+58;q<Math.min(y+h,cam.y+700);q+=46){ ctx.moveTo(x+6,q); ctx.lineTo(x+w-6,q); } ctx.stroke();
  ctx.fillStyle=vg(y-2,y+20,'#ffe7a8','#cf9a50'); rr(x-5,y-2,w+10,22,9); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.7)'; rr(x+3,y+1,w*0.4,4,2); ctx.fill();
  if(w>=34) gearAt(x+w/2,y+42,Math.min(15,w*0.3),(on?1:-1)*T*1.4,'#e2b268','#8468c4'); const lr=5+(on?2.4*PULSE:0); if(on) glowAt(x+w/2,y+9,26,26,'255,170,110',0.8); ctx.fillStyle=on?'#ff8f5a':'#a99acb'; ctx.beginPath(); ctx.arc(x+w/2,y+9,lr,0,TAU); ctx.fill(); }
const KEYC=['#fff3f7','#f1ecff','#eaf6ff','#fff6e2','#eafaf0'];
function drawKeycapAt(k){ const r=k.rock, x=r.x, y=r.y, w=r.w, h=k.h+40, i=Math.abs(Math.round(k.x/97))%5, dn=k.stepN>0; ctx.fillStyle='rgba(50,30,90,.16)'; rr(x+5,y+9,w,h,13); ctx.fill(); ctx.fillStyle=vg(y+16,y+h,'#cdbcf0','#a48fdc'); rr(x-1,y+12,w+2,h-8,12); ctx.fill();
  ctx.fillStyle=vg(y,y+34,KEYC[i],'#e2d8f6'); rr(x,y,w,34,12); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.75)'; rr(x+7,y+4,w-14,20,9); ctx.fill(); ctx.fillStyle=dn?'#ff9f6a':'rgba(140,118,190,.6)'; ctx.font='900 15px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(['♪','★','♥','◆','●'][i],x+w/2,y+14); }

// ───────── 구덩이: 월드 색으로 깊어지고, 바닥에는 안개가 깔린다. 벽 쪽은 그늘진다
function drawPitDepth(P){ const M=MAT[matW()], y=P.low+4, w=P.b-P.a; const g=ctx.createLinearGradient(0,y,0,y+620); g.addColorStop(0,'rgba('+M.pit+',0)'); g.addColorStop(0.3,'rgba('+M.pit+',.34)'); g.addColorStop(1,'rgba('+M.pit+',.9)'); ctx.fillStyle=g; ctx.fillRect(P.a,y,w,1600);
  for(const [q,d] of [[P.a,1],[P.b,-1]]){ const sg=ctx.createRadialGradient(0,0,0,0,0,1); sg.addColorStop(0,'rgba('+M.pit+',.5)'); sg.addColorStop(1,'rgba('+M.pit+',0)'); ctx.save(); ctx.beginPath(); ctx.rect(P.a,y,w,1000); ctx.clip(); ctx.translate(q,y+460); ctx.scale(Math.min(120,w*0.34),420); ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(0,0,1,0,TAU); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.beginPath(); ctx.rect(P.a,y,w,900); ctx.clip(); for(let i=0;i<3;i++){ const yy=y+300+i*90+Math.sin(T*0.5+i)*8; for(let q=0;q<Math.ceil(w/210)+1;q++) glowAt(P.a+((q*210+T*(10+i*6)+i*90)%(w+260))-130,yy,190,46,M.mist,0.14+i*0.05); }
  for(let i=0;i<5;i++){ const ph=(T*0.16+i/5)%1; glowAt(P.a+w*((i*0.37+0.15)%1)+Math.sin(T+i)*9,y+400-ph*330,9,9,M.mist,Math.sin(ph*Math.PI)*0.9); } ctx.restore(); }
drawMechBack=(function(_d){ return function(x0,x1){ _d.apply(this,arguments);   // 발판과 다리는 구덩이의 어둠 위에 그린다
  for(const k of PLATS) if(k.x+k.w>x0-80&&k.x<x1+80) drawPlat(k); for(const k of PLANKS) if(k.x+k.w>x0&&k.x<x1) drawPlank(k); }; })(drawMechBack);
// 허공에 뜬 선반(숨은 자리)은 줄에 매달려 있다
drawMechBack=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); for(const k of rocks) if(k.nook&&k.w>k.h&&k.x+k.w>x0&&k.x<x1){ const sw=Math.sin(T*1.1+k.x*0.01)*4; fadeRope(k.x+26,k.y+2,320,sw); fadeRope(k.x+k.w-26,k.y+2,320,sw); } }; })(drawMechBack);
