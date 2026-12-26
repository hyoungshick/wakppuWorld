// ════════ 큰 초 대왕의 그림 ════════
// 보스전, 등장 영상, 엔딩이 모두 이 그림 하나를 쓴다. K에 자세를 적어 주면 그대로 그린다.
//  x, y: 발끝 자리   s: 크기   lean: 기울기   sq: 납작해짐   armor: 남은 갑옷(2, 1, 0)   mood: angry roar shock dizzy sad happy sleep
//  mouth: 입 벌림(0~1)   fl: 불꽃 크기   lx, ly: 눈길   hl, hr: 손 {x,y,rot,fist}   crack: 몸에 간 금(0~1)   flip: 거꾸로 박힘
'use strict';
const KW=118, KH=330;
function kingFlame(x,y,s,o){ if(s<=0.01) return; o=o||{}; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  const g=ctx.createRadialGradient(0,-60,10,0,-60,230); g.addColorStop(0,'rgba(255,190,90,'+(o.glow==null?0.55:o.glow)+')'); g.addColorStop(1,'rgba(255,150,70,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,-60,230,0,TAU); ctx.fill();
  // 겹겹의 불길: 바깥은 붉고 안쪽은 희다. 혀마다 다른 박자로 일렁인다
  const L=[['#e8412f',1],['#ff7a2c',0.8],['#ffb93f',0.58],['#fff2b4',0.33]];
  for(let q=0;q<L.length;q++){ const k=L[q][1], w=(n,a)=>Math.sin(T*(7+n*1.7)+n*2.1+q)*a*k; ctx.fillStyle=L[q][0]; ctx.beginPath(); ctx.moveTo(-62*k,4);
    ctx.bezierCurveTo(-98*k,-40*k,-84*k+w(1,8),-84*k,-92*k+w(2,14),-132*k+w(3,10)); ctx.bezierCurveTo(-62*k,-112*k,-50*k,-96*k,-44*k,-82*k);
    ctx.bezierCurveTo(-42*k,-130*k,-14*k+w(4,10),-160*k,4*k+w(5,18),-214*k+w(6,16)); ctx.bezierCurveTo(22*k,-160*k,44*k,-130*k,44*k,-84*k);
    ctx.bezierCurveTo(54*k,-98*k,66*k,-108*k,90*k+w(7,14),-126*k+w(8,10)); ctx.bezierCurveTo(86*k+w(9,8),-80*k,98*k,-40*k,62*k,4); ctx.closePath(); ctx.fill(); }
  ctx.restore(); }
function kingHand(h,s,side){ ctx.save(); ctx.translate(h.x,h.y); ctx.rotate(h.rot||0); const R=50;
  const g=ctx.createLinearGradient(0,-R,0,R); g.addColorStop(0,'#fff0cf'); g.addColorStop(0.6,'#eec08a'); g.addColorStop(1,'#b9745c'); ctx.fillStyle=g; ctx.strokeStyle=M_INK; ctx.lineWidth=5; ctx.lineJoin='round'; ctx.lineCap='round';
  if(h.fist){ ctx.beginPath(); ctx.roundRect(-R,-R*0.86,R*2,R*1.72,R*0.62); ctx.fill(); ctx.stroke(); ctx.lineWidth=4; for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.moveTo(i*R*0.5,R*0.84); ctx.lineTo(i*R*0.5,R*0.22); ctx.stroke(); } }
  else { for(let i=0;i<4;i++){ const a=-0.75+i*0.5+Math.sin(T*3+i)*0.05; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-13,-R*1.62,26,R*1.2,13); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fff8e6'; ctx.beginPath(); ctx.ellipse(-2,-R*1.4,5,8,0,0,TAU); ctx.fill(); ctx.fillStyle=g; ctx.restore(); }
    ctx.save(); ctx.rotate(side*1.55); ctx.beginPath(); ctx.roundRect(-13,-R*1.35,26,R*1.1,13); ctx.fill(); ctx.stroke(); ctx.restore(); ctx.beginPath(); ctx.ellipse(0,0,R*0.92,R*0.86,0,0,TAU); ctx.fill(); ctx.stroke(); }
  // 손목에서 늘어지는 촛농
  ctx.fillStyle='#ffe9c0'; for(let i=-1;i<=1;i++){ const l=16+8*Math.sin(T*2+i*2); ctx.beginPath(); ctx.moveTo(i*22-8,R*0.62); ctx.quadraticCurveTo(i*22-7,R*0.62+l,i*22,R*0.66+l); ctx.quadraticCurveTo(i*22+7,R*0.62+l,i*22+8,R*0.62); ctx.fill(); }
  ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-R*0.36,-R*0.42,R*0.22,R*0.11,-0.6,0,TAU); ctx.fill(); ctx.restore(); }
// 팔: 어깨 갑옷 밑에서 나와 팔꿈치를 거쳐 손목으로 이어지는 촛농 줄기. 몸이 기울면 어깨도 함께 간다
function kingArm(K,h,q){ const a=K.lean||0, c=Math.cos(a), s=Math.sin(a), sq=K.sq||0, X=q*92*(1+sq), Y=-196*(1-sq), x=X*c-Y*s, y=X*s+Y*c+(K.lift||0), w=h.fist?0:0.3; if(K.flip) return; const d=Math.hypot(h.x-x,h.y-y), by=h.y>y+90?-1:1; h.bend=h.bend==null?q*by:h.bend+(q*by-h.bend)*0.16; rgLimb(x,y,h.x-Math.sin(h.rot||0)*-14,h.y+(h.fist?-10:26),58,40,Math.max(150,d*1.05),h.bend,'#efc48f',{bulge:0.1}); }
// 다리: 옷자락 밑으로 나온 두 발이 번갈아 땅을 딛는다. 떠 있을 때는 발이 늘어져 버둥거린다
function kingFeet(K){ const W=K.feet; for(let i=0;i<2;i++){ const q=i?1:-1, f=W[i]; ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.r||0); rgLimb(q*8-f.x*0.25,-46-f.y,0,-18,60,52,60,q,'#c98a63'); const g=ctx.createLinearGradient(0,-44,0,4); g.addColorStop(0,'#e8955a'); g.addColorStop(1,'#7a3444'); ctx.fillStyle=g; ctx.strokeStyle=M_INK; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-46,2); ctx.quadraticCurveTo(-52,-42,0,-44); ctx.quadraticCurveTo(52,-42,46,2); ctx.quadraticCurveTo(0,10,-46,2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fff3d6'; ctx.lineWidth=3.5; for(const e of [-24,0,24]){ ctx.beginPath(); ctx.arc(e,-4,9,Math.PI,0); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); } }
function kingBodyPath(){ ctx.beginPath(); ctx.moveTo(-168,2); ctx.quadraticCurveTo(-160,-30,-134,-46); ctx.quadraticCurveTo(-112,-90,-106,-160); ctx.quadraticCurveTo(-120,-228,-104,-270); ctx.quadraticCurveTo(-104,-316,-88,-326);
  ctx.quadraticCurveTo(-66,-344,-46,-328); ctx.quadraticCurveTo(-20,-314,4,-330); ctx.quadraticCurveTo(34,-346,56,-328); ctx.quadraticCurveTo(82,-338,94,-318); ctx.quadraticCurveTo(108,-300,104,-268); ctx.quadraticCurveTo(120,-226,106,-160); ctx.quadraticCurveTo(112,-90,134,-46); ctx.quadraticCurveTo(160,-30,168,2); ctx.quadraticCurveTo(0,16,-168,2); ctx.closePath(); }
// 얼굴: 큰 몸에 콩알만 한 눈, 짧고 굵은 눈썹, 볼터치, 작은 입과 송곳니 하나. 제 딴에는 비장하다
function kingFace(K){ const m=K.mood||'angry', open=K.mouth||0, lx=(K.lx||0)*5, ly=(K.ly||0)*3, blink=((T*0.31)%1)>0.965, EX=50, EY=-212; ctx.lineCap='round'; ctx.lineJoin='round';
  for(const q of [-1,1]){ const ex=q*EX, ey=EY;
    // 볼터치
    ctx.fillStyle=m==='sad'?'rgba(255,140,130,.45)':'rgba(255,110,110,.55)'; ctx.beginPath(); ctx.ellipse(q*74,ey+25,20,12,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=3; for(const w of [-5,4]){ ctx.beginPath(); ctx.moveTo(q*74+w+2,ey+21); ctx.lineTo(q*74+w-2,ey+28); ctx.stroke(); }
    ctx.strokeStyle=M_INK; ctx.fillStyle=M_INK;
    if(m==='dizzy'){ ctx.lineWidth=5; ctx.beginPath(); for(let a=0;a<10;a+=0.5) ctx.lineTo(ex+Math.cos(a+T*5)*a*1.5,ey+Math.sin(a+T*5)*a*1.5); ctx.stroke(); }
    else if(m==='sleep'||m==='happy'||blink&&m!=='shock'){ ctx.lineWidth=7; ctx.beginPath(); if(m==='happy') ctx.arc(ex,ey+7,13,Math.PI*1.12,Math.PI*1.88); else ctx.arc(ex,ey-4,13,0.25,Math.PI-0.25); ctx.stroke(); }
    else if(m==='shock'){ ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(ex-q*-12,ey-12); ctx.lineTo(ex-q*10,ey); ctx.lineTo(ex-q*-12,ey+12); ctx.stroke(); }
    else { const r=m==='sad'?12:9.5, x=ex+lx, y=ey+ly; ctx.beginPath(); ctx.ellipse(x,y,r,r*1.35,0,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x+2.8,y-5.5,m==='sad'?4.6:3.4,0,TAU); ctx.fill(); if(m==='sad'){ ctx.beginPath(); ctx.arc(x-3.5,y+5,2.2,0,TAU); ctx.fill(); } if(m==='sad'){ ctx.fillStyle='rgba(190,230,255,.9)'; ctx.beginPath(); ctx.ellipse(x,y+r*0.95,r*0.8,4,0,0,TAU); ctx.fill(); } }
    // 짧고 굵은 눈썹: 화나면 안쪽이 내려가고 슬프면 안쪽이 올라간다
    if(m==='angry'||m==='roar'||m==='sad'){ const up=m==='roar'?-5+Math.sin(T*16)*1.5:0, d=m==='sad'?-7:9; ctx.strokeStyle='#7a3e2e'; ctx.lineWidth=m==='sad'?6:7.5; ctx.beginPath(); ctx.moveTo(ex-q*11,ey-25+up+d*0.6); ctx.lineTo(ex+q*10,ey-28+up-d*0.6); ctx.stroke(); } }
  // 입: 두 눈 사이 바로 아래에 조그맣게
  const my=EY+22; ctx.strokeStyle=M_INK; ctx.lineWidth=5;
  if(m==='sad'){ ctx.beginPath(); for(let i=0;i<=8;i++) ctx.lineTo(-14+i*3.5,my+2-Math.sin(i/8*Math.PI)*7+Math.sin(i*2+T*9)*1.3); ctx.stroke(); }
  else if(m==='sleep'){ ctx.beginPath(); ctx.arc(0,my,7,0,TAU); ctx.stroke(); }
  else if(m==='happy'){ ctx.fillStyle='#b8404e'; ctx.beginPath(); ctx.moveTo(-17,my-6); ctx.quadraticCurveTo(0,my-1,17,my-6); ctx.quadraticCurveTo(14,my+18,0,my+18); ctx.quadraticCurveTo(-14,my+18,-17,my-6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='#ff9aa2'; ctx.beginPath(); ctx.ellipse(0,my+12,8,4,0,0,TAU); ctx.fill(); }
  else if(open<0.35){ // 조그맣게 삐죽 내민 입
    ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-14,my+4); ctx.quadraticCurveTo(-7,my-5,0,my+1); ctx.quadraticCurveTo(7,my-5,14,my+4); ctx.stroke(); }
  else { const w=12+open*12, h=9+open*24, y0=my-8; const P=()=>{ ctx.beginPath(); ctx.moveTo(-w,y0+5); ctx.quadraticCurveTo(0,y0-7,w,y0+5); ctx.quadraticCurveTo(w*1.05,y0+h,0,y0+h+3); ctx.quadraticCurveTo(-w*1.05,y0+h,-w,y0+5); ctx.closePath(); };
    P(); ctx.save(); const g=ctx.createRadialGradient(0,y0+h,2,0,y0+h*0.8,w*1.5); g.addColorStop(0,'#ffe58a'); g.addColorStop(0.45,'#ff8f4a'); g.addColorStop(1,'#a52f42'); ctx.fillStyle=g; ctx.fill(); ctx.clip(); ctx.fillStyle='#ff9aa2'; ctx.beginPath(); ctx.ellipse(0,y0+h+1,w*0.55,h*0.26,0,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(w*0.7,y0-2); ctx.lineTo(w*0.2,y0-4); ctx.lineTo(w*0.45,y0+9); ctx.closePath(); ctx.fill(); ctx.restore(); P(); ctx.stroke(); } }
// 등에 꽂힌 태엽 열쇠: 딸깍 탑에서 만들어진 대왕이라 늘 천천히 감긴다
function kingKey(){ const k=Math.cos(T*1.8); ctx.save(); ctx.translate(112,-128); ctx.rotate(-0.12); ctx.strokeStyle=M_INK; ctx.lineWidth=5; ctx.fillStyle='#b9834a'; ctx.beginPath(); ctx.roundRect(-10,-8,46,16,5); ctx.fill(); ctx.stroke(); ctx.translate(40,0); for(const q of [-1,1]){ ctx.save(); ctx.translate(0,q*25*k); ctx.scale(1,Math.max(0.16,Math.abs(k))); ctx.beginPath(); ctx.ellipse(4,0,17,25,0,0,TAU); ctx.fillStyle='#ffcf5a'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(4,0,7,11,0,0,TAU); ctx.fillStyle='#8a5a44'; ctx.fill(); ctx.lineWidth=3.5; ctx.stroke(); ctx.lineWidth=5; ctx.restore(); } ctx.beginPath(); ctx.arc(4,0,8,0,TAU); ctx.fillStyle='#ffe9a8'; ctx.fill(); ctx.stroke(); ctx.restore(); }
function drawKing(K){ const s=K.s||1, sq=K.sq||0, A=K.armor==null?2:K.armor, calm=K.mood==='sad'||K.mood==='happy'||K.mood==='sleep', br=Math.sin(T*2.2)*0.012; ctx.save(); ctx.translate(K.x,K.y); ctx.scale(s,s);
  if(K.feet) kingFeet(K);
  if(K.hl){ kingArm(K,K.hl,-1); kingHand(K.hl,1,-1); }
  if(K.hr) kingArm(K,K.hr,1);
  ctx.save(); if(K.flip){ ctx.translate(0,-KH*0.5); ctx.rotate(K.flip); ctx.translate(0,KH*0.5); } ctx.translate(0,K.lift||0); ctx.rotate(K.lean||0); ctx.scale(1+sq-br,1-sq+br);
  // 머리 위 불꽃: 몸이 기울면 뒤로 쏠린다
  ctx.save(); ctx.translate(0,-316); ctx.rotate(-(K.lean||0)*0.8+(K.wind||0)); kingFlame(0,0,K.fl==null?1:K.fl,{glow:K.glow}); ctx.restore();
  ctx.lineJoin='round'; if(!calm&&!K.flip) kingKey();
  kingBodyPath(); const g=ctx.createLinearGradient(-120,0,120,0); if(calm){ g.addColorStop(0,'#fff6e4'); g.addColorStop(0.5,'#ffe9c6'); g.addColorStop(1,'#e8bd92'); } else { g.addColorStop(0,'#fff0cc'); g.addColorStop(0.42,'#f2c188'); g.addColorStop(0.8,'#c07a58'); g.addColorStop(1,'#8a4a56'); } ctx.fillStyle=g; ctx.fill();
  ctx.save(); ctx.clip(); const g2=ctx.createLinearGradient(0,-330,0,0); g2.addColorStop(0,'rgba(255,224,130,.75)'); g2.addColorStop(0.3,'rgba(255,190,110,0)'); g2.addColorStop(0.7,'rgba(90,30,80,0)'); g2.addColorStop(1,calm?'rgba(200,120,110,.25)':'rgba(80,26,74,.55)'); ctx.fillStyle=g2; ctx.fillRect(-180,-350,360,370);
  // 세로로 흘러 굳은 결
  ctx.strokeStyle='rgba(120,60,50,.28)'; ctx.lineWidth=5; for(let i=0;i<7;i++){ const x=-96+i*32; ctx.beginPath(); ctx.moveTo(x,-120+(i%3)*20); ctx.quadraticCurveTo(x+(i-3)*5,-60,x+(i-3)*13,4); ctx.stroke(); } ctx.restore();
  kingBodyPath(); ctx.strokeStyle=M_INK; ctx.lineWidth=6; ctx.stroke();
  // 녹아 흐르는 머리 테두리
  ctx.fillStyle='#fff7df'; ctx.strokeStyle=M_INK; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-104,-300); for(let i=0;i<8;i++){ const x=-104+i*26, l=[26,52,18,30,22,44,20,36][i]+Math.sin(T*1.5+i*1.3)*5; ctx.bezierCurveTo(x+2,-296+l,x+5,-290+l,x+13,-288+l); ctx.bezierCurveTo(x+21,-290+l,x+24,-296+l,x+26,-292); } ctx.quadraticCurveTo(108,-316,92,-322); ctx.quadraticCurveTo(80,-338,56,-328); ctx.quadraticCurveTo(34,-346,4,-330); ctx.quadraticCurveTo(-20,-314,-46,-328); ctx.quadraticCurveTo(-66,-344,-88,-326); ctx.quadraticCurveTo(-106,-318,-104,-300); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 작은 초 다섯이 둘러선 왕관
  if(!calm||K.crown) for(let i=0;i<5;i++){ const x=-84+i*42, y=-318-Math.sin(i/4*Math.PI)*8, h=30+(i===2?14:i%2?4:0); ctx.fillStyle=['#ff9fb8','#8fc6ff','#ffd95a','#9fe0b5','#c7a2ff'][i]; ctx.strokeStyle=M_INK; ctx.lineWidth=4; ctx.beginPath(); ctx.roundRect(x-9,y-h,18,h+8,5); ctx.fill(); ctx.stroke(); kingFlame(x,y-h-2,0.13*(K.fl==null?1:Math.min(1,K.fl+0.3)),{glow:0.25}); }
  if(!calm&&A>0){
    // 굳은 왁스 갑옷: 훔친 색색의 왁스를 눌러 붙였다
    const ag=ctx.createLinearGradient(0,-150,0,-20); ag.addColorStop(0,'#c9774a'); ag.addColorStop(1,'#6e2f3e'); ctx.strokeStyle=M_INK; ctx.lineWidth=5;
    ctx.fillStyle=ag; ctx.beginPath(); ctx.moveTo(-92,-122); ctx.quadraticCurveTo(0,-92,92,-122); ctx.quadraticCurveTo(100,-60,58,-26); ctx.quadraticCurveTo(0,0,-58,-26); ctx.quadraticCurveTo(-100,-60,-92,-122); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle='#ffcf6a'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-80,-108); ctx.quadraticCurveTo(0,-80,80,-108); ctx.stroke();
    ['#ff9fb8','#ffd95a','#8fc6ff'].forEach((c,i)=>{ const x=(i-1)*42, y=-62+(i===1?10:0); ctx.fillStyle=c; ctx.strokeStyle=M_INK; ctx.lineWidth=4; const p=Math.max(0,Math.sin(T*5-i*1.3))*3; ctx.beginPath(); ctx.roundRect(x-18,y-14,36,32,8); ctx.fillStyle='rgba(90,40,70,.75)'; ctx.fill(); ctx.stroke(); ctx.fillStyle=c; ctx.beginPath(); ctx.roundRect(x-16,y-19+p,32,28,8); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.beginPath(); ctx.roundRect(x-11,y-15+p,22,15,5); ctx.fill(); });   // 딸깍 탑의 키캡 단추: 차례로 눌린다
    if(A===1){ ctx.strokeStyle='#fff3c8'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-60,-114); ctx.lineTo(-30,-84); ctx.lineTo(-44,-60); ctx.lineTo(-8,-34); ctx.moveTo(70,-112); ctx.lineTo(52,-80); ctx.lineTo(66,-56); ctx.stroke(); }
    if(A>=2) for(const q of [-1,1]){ ctx.save(); ctx.translate(q*112,-196); ctx.rotate(q*0.35+Math.sin(T*2)*0.02); const pg=ctx.createLinearGradient(0,-44,0,30); pg.addColorStop(0,'#e8955a'); pg.addColorStop(1,'#7a3444'); ctx.fillStyle='#fff3d6'; ctx.strokeStyle=M_INK; ctx.lineWidth=4; for(const e of [-26,0,26]){ ctx.beginPath(); ctx.moveTo(e-11,-26); ctx.lineTo(e+q*6,-66+Math.abs(e)*0.6); ctx.lineTo(e+11,-26); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.fillStyle=pg; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-50,18); ctx.quadraticCurveTo(-48,-44,0,-46); ctx.quadraticCurveTo(48,-44,50,18); ctx.quadraticCurveTo(0,38,-50,18); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle='#ffcf6a'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-42,8); ctx.quadraticCurveTo(0,26,42,8); ctx.stroke(); ctx.restore(); } }
  // 금: 속의 불빛이 새어 나온다
  if(K.crack>0){ ctx.save(); ctx.strokeStyle='rgba(255,226,130,.95)'; ctx.lineWidth=5; ctx.shadowColor='#ff9a3a'; ctx.shadowBlur=12; const C=[[[-96,-190],[-60,-150],[-74,-116],[-34,-78]],[[98,-150],[64,-120],[76,-84],[30,-52]],[[10,-120],[-8,-90],[16,-62],[-4,-20]],[[70,-300],[82,-262],[58,-236]]]; C.slice(0,Math.ceil(K.crack*4)).forEach(l=>{ ctx.beginPath(); l.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); }); ctx.restore(); }
  kingFace(K);
  if(K.mood==='dizzy') bpStars(0,-352,86);
  if(K.tear){ ctx.fillStyle='#fff3cf'; const u=(T*0.55)%1; for(const q of [-1,1]){ ctx.globalAlpha*=0.95; ctx.beginPath(); ctx.ellipse(q*50,-206+u*70,7,11,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(150,90,60,.6)'; ctx.lineWidth=2.5; ctx.stroke(); } }
  ctx.restore();
  if(K.hr) kingHand(K.hr,1,1);
  ctx.restore(); }
