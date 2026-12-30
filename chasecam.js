// ════════ 쫓아오는 것: 화면을 넓혀 멀리서 서서히 다가오는 모습을 보여 준다 ════════
// 1) 시작하면 뒤쪽 멀리서 거대한 녹은 양초가 땅을 뚫고 솟아오르고, 카메라가 줌 아웃해서 그 모습을 함께 보여 준다
// 2) 순간 이동처럼 따라붙지 않는다. 멀어지면 빨라져서 화면 끝에 다시 나타난다
// 3) 잡히면 멀리 뒤에서 다시 솟아오른다
'use strict';
const CH_NEAR=760;
const CH_SIDE=k=>k==='wave'||k==='fall'||k==='dark';

stepChase=(function(_s){ return function(dt){ const c=MECH.chase; if(!c||!CH_SIDE(c.kind)) return _s(dt);
  if(c.done||MECH.captured) return; const f=focus(), alive=state==='shell'||state==='flesh';
  if(!c.active){ if(alive&&f.x>c.x0){ c.active=true; c.t=0; c.cp=c.x0; c.front=f.x-950; c.intro=0; CHZ=cam.z; c.emerge=0; if(typeof goalEl!=='undefined'){ goalEl.classList.remove('in'); goalTok++; } c.spd=0; story('chase'); sndCreak(); vib([30,30,30]); } return; }
  // 이미 탈출선을 넘었다면 같은 틱에 붙잡히지 않는다.
  if(alive&&f.x>c.x1){ c.done=true; story('safe'); return; }
  if(c.hold>0){ c.hold-=dt; return; }
  if(!alive&&!c.fall) return;   // 되살아나는 동안에는 쫓아오지 않는다. 다시 솟아오르는 준비도 주인공이 돌아온 뒤에 시작한다(틈으로 떨어지던 것은 마저 떨어진다)
  if(alive&&lastSp&&lastSp.x>c.cp&&lastSp.x<c.x1) c.cp=lastSp.x;
  // 솟아오르는 동안은 거의 움직이지 않는다
  if(c.intro<2.2){ c.intro+=dt; c.emerge=Math.min(1,c.intro/1.6); shake=Math.max(shake,3+4*(1-c.emerge)); if(((c.intro*6)|0)!==(((c.intro-dt)*6)|0)) vib(6); c.front=Math.max(c.front+60*dt,Math.min(f.x-1250,c.front+1600*dt)); c.spd=clamp(f.vx||0,0,1200); return; }   // 다 솟기 전에 주인공이 멀리 가 버리면 보이는 거리까지 함께 흘러온다
  // 틈(무너지는 다리나 구덩이)에 닿으면 가장자리에서 버티다 앞으로 고꾸라져 떨어진다. 한 번 떨어지면 이 추격은 끝나고 다시 나타나지 않는다
  if(c.fall){ const t0=c.fall.t; c.fall.t+=dt; const t=c.fall.t;
    if(t0<0.45&&t>=0.45){ shake=Math.max(shake,6); vib([20,30]); if(AC){ const q=AC.currentTime; tone(q,0.7,'triangle',380,70,0.12); } }
    if(t0<1.55&&t>=1.55&&AC){ const q=AC.currentTime; noise(q,0.35,'highpass',2600,0.8,0.07); tone(q,0.18,'sine',700,260,0.08); }
    if(t0<2.05&&t>=2.05&&AC){ const q=AC.currentTime; noise(q,0.6,'lowpass',380,0.7,0.14); tone(q,0.5,'sine',120,45,0.1); }
    if(t>2.4){ c.gone=true; c.done=true; c.fell=true; } return; }
  { const C=chaseGaps().find(C=>c.front>C.a-30&&c.front<C.b&&f.x>C.a-200); if(C){ c.front=C.a; c.spd=0; c.fall={t:0,x:C.a,gy:Math.min(gY(C.a-24),gY(C.a-44),gY(C.a-64))};
      if(AC){ const q=AC.currentTime; tone(q,0.5,'triangle',300,520,0.08); } shake=Math.max(shake,4); vib([20,20]); return; } }
  // 빠르기: 화면 끝에 늘 보이는 거리(CH_NEAR)까지는 주인공보다 빨리 따라붙고, 그 안에서는 제 걸음으로 다가온다. 계속 구르면 안 잡히고, 멈추거나 헤매면 잡힌다
  // 재 보니(2026-12-26) 솟는 동안 2,500쯤 벌어진 뒤로는 주인공보다 느려서 다시는 못 따라왔다. 쫓기는 판에서 쫓기지 않고 있었다
  c.t+=dt; const gap=f.x-c.front, far=Math.min(c.lag,CH_NEAR); c.fv=(c.fv||0)+(clamp(f.vx||0,0,1500)-(c.fv||0))*Math.min(1,dt*2.5);
  let v=Math.min(c.vmax,c.v+c.t*c.acc)*0.85;
  if(gap>far) v=Math.max(v,Math.min(2600,c.fv+(gap-far)*1.6));
  else if(gap<340) v*=0.74;                              // 바로 뒤까지 오면 숨 돌릴 틈을 조금 준다
  v*=gap>far?1:Math.max(0.6,1-0.1*(c.miss||0));                    // 같은 곳에서 자꾸 잡히면 조금씩 느려진다
  c.spd+=(v-c.spd)*Math.min(1,dt*(gap>far?5:2)); c.front+=c.spd*dt*(0.78+0.44*Math.max(0,Math.sin(T*5)));   // 출렁출렁 몸을 밀어 내며 움직인다
  if(alive&&!c.fall&&f.x<c.front+18) caught(); }; })(stepChase);
caught=(function(_c){ return function(){ _c.apply(this,arguments); const c=MECH.chase; if(!c||!CH_SIDE(c.kind)) return; c.miss=(c.missCp===c.cp?(c.miss||0):0)+1; c.missCp=c.cp; c.hold=0.6; c.front=c.cp-950; c.intro=0; c.emerge=0; c.spd=0; c.t=0; }; })(caught);

// ───── 카메라: 쫓기는 동안 뒤쪽까지 보이게 줌 아웃
let CHK=0, CHZ=0.8;
function chaseCam(dt,f){ const c=MECH.chase, on=!!(c&&c.active&&!c.done&&!c.gone&&CH_SIDE(c.kind)&&(state==='shell'||state==='flesh'||state==='respawn'));
  CHK+=((on?1:0)-CHK)*Math.min(1,dt*(on?3:0.9)); if(CHK<0.002||!c) return;
  const left=c.front-(c.intro<2.2?720:620), right=f.x+420, need=W/(S*Math.max(600,right-left));
  CHZ+=(clamp(need,0.42,0.92)-CHZ)*Math.min(1,dt*3);
  const z=Math.min(cam.z,CHZ); cam.z+=(z-cam.z)*CHK;
  const hw=W/2/(S*cam.z); let cx=(left+right)/2; if(right-left>2*hw) cx=right-hw;
  cam.x+=(cx-cam.x)*CHK; cam.x=clamp(cam.x,hw+8,LEN-hw-8); }

// ───── 거대한 녹은 양초: 둥근 몸, 흘러내리는 촛농, 머리 위 심지 불꽃, 앞으로 뻗는 손, 화났지만 귀여운 얼굴
function drawWaxWave(c){ if(c.gone) return; if(c.fall) return drawWaveFall(c); return drawWaxWave_(c); }
// 떨어지는 모습: 몸을 통째로 기울이지 않고, 동작 장면(키프레임) 10개를 정해 그 사이를 부드럽게 이어 그린다.
//  0.00 가장자리에 닿음 → 0.22 멈칫하며 뒤로 버팀 → 0.45 앞부분이 미끄러져 넘침 → 0.75 몸 절반이 흘러내리며 늘어남
//  → 1.00 얼굴까지 넘어가 매달림 → 1.25 목이 잘록해지고 불꽃이 흔들림 → 1.42 실처럼 가늘어짐 → 1.55 툭 끊겨 덩어리가 떨어지고 불꽃이 꺼짐
//  → 1.90 끊긴 줄기는 가장자리로 되감기고 덩어리는 멀어짐 → 2.40 아래로 사라지고 웅덩이도 다 흘러 들어감
// 좌표는 가장자리(ex, gy)를 원점으로 한다. back: 땅에 남은 몸의 뒤끝, h: 땅 위 몸 높이, w/L: 넘쳐 흐르는 줄기 굵기와 길이, b*: 떨어지는 덩어리
const WAVE_FALL_KEYS=[
  {t:0.00,back:-720,h:310,lean:0,    w:0,  bx:-40,by:-60, br:0,  faceK:0,   flame:1},
  {t:0.22,back:-705,h:300,lean:-0.12,w:0,  bx:-20,by:-40, br:0,  faceK:0,   flame:1},
  {t:0.45,back:-690,h:290,lean:0.07, w:150,bx:30, by:70,  br:70, faceK:0.1, flame:1},
  {t:0.75,back:-600,h:235,lean:0.12, w:220,bx:70, by:260, br:130,faceK:0.55,flame:1},
  {t:1.00,back:-480,h:170,lean:0.1,  w:170,bx:90, by:440, br:160,faceK:1,   flame:0.9},
  {t:1.25,back:-380,h:100,lean:0.06, w:90, bx:100,by:640, br:170,faceK:1,   flame:0.7},
  {t:1.42,back:-320,h:70, lean:0.03, w:22, bx:105,by:820, br:170,faceK:1,   flame:0.5},
  {t:1.55,back:-280,h:55, lean:0,    w:0,  bx:108,by:980, br:165,faceK:1,   flame:0.2},
  {t:1.90,back:-180,h:18, lean:0,    w:0,  bx:110,by:1500,br:160,faceK:1,   flame:0},
  {t:2.40,back:-100,h:0,  lean:0,    w:0,  bx:110,by:2400,br:150,faceK:1,   flame:0}];
function waveFallPose(t){ const K=WAVE_FALL_KEYS; if(t<=K[0].t) return Object.assign({},K[0]); for(let i=0;i<K.length-1;i++){ const A=K[i], B=K[i+1]; if(t>B.t) continue;
    let u=(t-A.t)/(B.t-A.t); u=u*u*(3-2*u); const P={}; for(const k in A) P[k]=A[k]+(B[k]-A[k])*u; return P; } return Object.assign({},K[K.length-1]); }
function drawWaveFall(c){ const F=c.fall, t=F.t, ex=F.x, gy=F.gy, P=waveFallPose(t);
  // 뒤에 끌리던 웅덩이: 몸의 뒤끝을 따라 가장자리 쪽으로 밀려가며 옅어진다
  { const k=clamp(t/1.7,0,1), L=ex-3200+(3200+P.back+160)*k*k*(3-2*k); drawWavePool(ex+P.back+720,gy,1,L); }
  ctx.save(); ctx.translate(ex,gy); if(t>2.0) ctx.globalAlpha*=Math.max(0,1-(t-2.0)/0.4);
  const s=Math.max(0.12,-P.back/720), h=P.h, ln=P.lean*h, st=clamp((t-0.8)/0.8,0,1), wob=Math.sin(T*9)*6*Math.min(1,P.w/120);
  const jig=t>1.55?Math.sin((t-1.55)*22)*Math.exp(-(t-1.55)*4)*0.14:0, rx=P.br*(1-0.1*st-jig), ry=P.br*(1+0.14*st+jig), wb=Math.min(P.w*1.1,P.br*1.2);
  // 부위: 땅에 남은 몸, 넘쳐 흐르는 줄기, 떨어지는 덩어리. 테두리를 먼저 굵게 긋고 위에 채워서 한 덩어리처럼 보이게 한다
  const parts=[];
  if(h>2) parts.push(()=>{ ctx.beginPath(); ctx.moveTo(P.back,30); ctx.quadraticCurveTo(P.back+70*s,-h*0.15,P.back+130*s,-h*0.62);
    ctx.bezierCurveTo(P.back+180*s,-h-10,-190*s+ln,-h-40,-70*s+ln,-h*0.62);
    if(P.w>4) ctx.quadraticCurveTo(10+ln*0.3,-h*0.35,P.w*0.5,8); else ctx.quadraticCurveTo(-10+ln*0.3,-h*0.2,20,30); ctx.lineTo(P.w>4?0:20,30); ctx.closePath(); });
  if(P.w>4&&P.br>0){ const wn=Math.max(6,P.w*0.38), my=P.by*0.62; parts.push(()=>{ ctx.beginPath(); ctx.moveTo(-6,-4);
    ctx.bezierCurveTo(-10+wob*0.3,P.by*0.25,P.bx-wn/2,my-P.by*0.1,P.bx-wn/2,my); ctx.quadraticCurveTo(P.bx-wn/2,P.by-P.br*0.6,P.bx-wb/2,P.by); ctx.lineTo(P.bx+wb/2,P.by);
    ctx.quadraticCurveTo(P.bx+wn/2,P.by-P.br*0.6,P.bx+wn/2,my); ctx.bezierCurveTo(P.bx+wn/2,my-P.by*0.1,P.w*0.95+wob,P.by*0.25,P.w,4); ctx.quadraticCurveTo(P.w*0.5,-14,-6,-4); ctx.closePath(); }); }
  if(P.br>2) parts.push(()=>{ ctx.beginPath(); ctx.ellipse(P.bx,P.by,rx,ry,0,0,TAU); });
  ctx.strokeStyle='#d98946'; ctx.lineWidth=12; ctx.lineJoin='round'; for(const f of parts){ f(); ctx.stroke(); }
  const g=ctx.createLinearGradient(0,-320,0,Math.max(200,P.by+P.br)); g.addColorStop(0,'#fff3dc'); g.addColorStop(0.3,'#ffd29b'); g.addColorStop(1,'#f0a462');
  ctx.fillStyle=g; for(const f of parts){ f(); ctx.fill(); }
  // 몸 위의 흘러내리는 줄기와 윤기
  if(h>60){ ctx.strokeStyle='rgba(225,140,70,.38)'; ctx.lineCap='round'; ctx.lineWidth=16*s;
    for(let i=0;i<5;i++){ const x=P.back+180*s+i*100*s, y0=-h+40+((i*61)%70)*s, l=(90+((i*37)%80))*Math.min(1,h/310); ctx.beginPath(); ctx.moveTo(x,y0); ctx.lineTo(x+ln*0.2,y0+l); ctx.stroke(); }
    ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-430*s+ln*0.5,-h+46,70*s,18*s,-0.35,0,TAU); ctx.fill(); }
  if(P.br>40){ ctx.fillStyle='rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(P.bx-rx*0.4,P.by-ry*0.45,rx*0.32,ry*0.12,-0.5,0,TAU); ctx.fill(); }
  // 얼굴: 땅 위 몸에서 떨어지는 덩어리로 옮겨 간다
  const k=P.faceK, mfx=-260*s+ln*0.7, mfy=-h*0.58, fx=mfx+(P.bx-mfx)*k, fy=mfy+(P.by-P.br*0.15-mfy)*k, fz=2.0+(clamp(P.br/85,0.8,2)-2.0)*k;
  // 심지와 불꽃: 몸 꼭대기에서 덩어리 꼭대기로. 떨어지며 흔들리다 꺼지고 연기가 오른다
  { const wx0=-300*s+ln*0.8, wy0=-h-14, wx=wx0+(P.bx-wx0)*k, wy=wy0+(P.by-ry-8-wy0)*k, bend=Math.sin(T*10)*8*st;
    ctx.strokeStyle='#4a2c22'; ctx.lineWidth=7; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(wx,wy+14); ctx.quadraticCurveTo(wx-6+bend,wy-10,wx+4+bend*1.5,wy-26); ctx.stroke();
    if(P.flame>0.02){ const fl=(1+Math.sin(T*17)*0.2)*P.flame; ctx.save(); ctx.globalAlpha*=Math.min(1,P.flame*1.5);
      const fg=ctx.createRadialGradient(wx+4,wy-48,4,wx+4,wy-48,90*fl); fg.addColorStop(0,'rgba(255,200,110,.55)'); fg.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=fg; ctx.beginPath(); ctx.arc(wx+4,wy-48,90*fl,0,TAU); ctx.fill();
      ctx.fillStyle='#ff9a3c'; ctx.beginPath(); ctx.ellipse(wx+4+bend,wy-52+30*(1-fl),15*fl,30*fl,0.1+bend*0.02,0,TAU); ctx.fill(); ctx.fillStyle='#ffe9a0'; ctx.beginPath(); ctx.ellipse(wx+5+bend,wy-44+20*(1-fl),7*fl,13*fl,0.1,0,TAU); ctx.fill(); ctx.restore(); }
    if(t>1.45&&t<2.3) for(let i=0;i<4;i++){ const q=((t-1.45)*1.4+i*0.22)%1; ctx.fillStyle='rgba(150,140,140,'+(0.45*(1-q))+')'; ctx.beginPath(); ctx.arc(wx+4+Math.sin(q*6+i)*10,wy-30-q*140,8+q*16,0,TAU); ctx.fill(); } }
  cuteFace(fx,fy,fz,'shock',0);
  // 두 손: 놀라서 위로 허우적거린다
  if(t>0.12&&t<2.1){ const hs=fz/2; for(let i=0;i<2;i++){ const sd=i?1:-1, ph=T*15+i*2.1, ax=fx+sd*(95*hs)+Math.sin(ph)*10, ay=fy-55*hs-Math.abs(Math.sin(ph*0.8))*26*hs;
      ctx.fillStyle=i?'#ffcf96':'#ffd9a8'; ctx.strokeStyle='#d98946'; ctx.lineWidth=5; ctx.beginPath(); ctx.ellipse(ax,ay,40*hs,26*hs,sd*0.6+Math.sin(ph)*0.3,0,TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#ffd9a8'; for(let j=0;j<3;j++){ ctx.beginPath(); ctx.arc(ax+sd*(12+j*10)*hs,ay-26*hs+Math.abs(j-1)*6*hs,10*hs,0,TAU); ctx.fill(); ctx.stroke(); } } }
  // 가장자리에서 튀는 촛농(앞부분이 넘칠 때)과, 떨어지며 위로 흩날리는 방울
  if(t>0.35&&t<0.9){ const q=(t-0.35)/0.55; ctx.fillStyle='rgba(255,214,160,'+(1-q)+')'; for(let i=0;i<7;i++){ const a=-Math.PI*0.15-i*0.13; ctx.beginPath(); ctx.arc(30+Math.cos(a)*160*q,-Math.sin(-a)*150*q+q*q*120,9-q*5,0,TAU); ctx.fill(); } }
  if(t>1.5&&t<2.3) for(let i=0;i<6;i++){ const q=((t-1.5)*1.6+i/6)%1; ctx.fillStyle='rgba(255,210,155,'+(0.85*(1-q))+')'; ctx.beginPath(); ctx.arc(P.bx+(i-2.5)*rx*0.35,P.by-ry-q*170,7*(1-q)+3,0,TAU); ctx.fill(); }
  // 끊긴 줄기: 가장자리에서 위로 되감기며 짧아진다
  if(t>1.5&&t<1.85){ const q=(t-1.5)/0.35, L=170*(1-q)*(1-q), w=16*(1-q*0.5); ctx.fillStyle='#ffd29b'; ctx.strokeStyle='#d98946'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-4,0); ctx.quadraticCurveTo(-6,L*0.6,4,L); ctx.arc(8,L,w*0.6,Math.PI,0,true); ctx.quadraticCurveTo(w+6,L*0.5,w+10,0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // 끊긴 뒤 가장자리에 남아 똑똑 떨어지는 방울
  if(t>1.8&&t<2.4){ const q=(t-1.8)/0.6; ctx.fillStyle='#ffd29b'; ctx.beginPath(); ctx.ellipse(10,14+q*40,9*(1-q*0.4),16*(1-q*0.3),0,0,TAU); ctx.fill(); }
  ctx.restore(); }
// 몸 뒤로 끌리는 녹은 촛농 웅덩이 (뒤쪽은 끊기지 않고 이어진다)
function drawWavePool(fx,gy,e,from){ const lg=ctx.createLinearGradient(0,gy-80,0,gy+60); lg.addColorStop(0,'#ffd7a3'); lg.addColorStop(1,'#e9a467'); ctx.fillStyle=lg; ctx.beginPath();
  const top=x=>gY(x)-40-Math.sin(x*0.01+T*2)*8-(x-(fx-3200))/2700*60*e;
  if(from==null){ ctx.moveTo(fx-3200,gY(fx-3200)+6); for(let x=fx-3200;x<=fx-560;x+=60) ctx.lineTo(x,top(x)); for(let x=fx-560;x>=fx-3200;x-=60) ctx.lineTo(x,gY(x)+6); ctx.closePath(); ctx.fill(); return; }   // 밑면은 땅을 따른다(전에는 땅속으로 네모나게 삐져나왔다)
  // 떨어지는 동안: 땅 위의 얇은 층만 그리고, 뒤끝은 가늘게 줄어들며 가장자리 쪽으로 빨려 간다
  const x0=Math.max(fx-3200,from), x1=fx-560; if(x1-x0<30) return; const r=x=>clamp((x-x0)/260,0,1);
  ctx.moveTo(x0,gY(x0)+6); for(let x=x0;x<=x1;x+=30){ const k=r(x); ctx.lineTo(x,gY(x)+6-(gY(x)+6-top(x))*k*(2-k)); } ctx.lineTo(x1,top(x1)); ctx.lineTo(x1,gY(x1)+6);
  for(let x=x1;x>=x0;x-=60) ctx.lineTo(x,gY(x)+6); ctx.closePath(); ctx.fill(); }
function drawWaxWave_(c){ const e=c.emerge==null?1:c.emerge, fx=c.front, gy=c.fixGy!=null?c.fixGy:gY(fx), sp=clamp((c.spd||0)/700,0,1);
  const H0=310*(0.15+0.85*e*e*(3-2*e)), bob=Math.sin(T*5)*6*e, lean=sp*40, sq=1+Math.sin(T*7)*0.025;
  const topY=gy-H0+bob, cx=fx-280;
  ctx.save();
  // 앞쪽 그림자와 뒤로 끌리는 촛농 웅덩이 (떨어지는 동안에는 따로 그린다)
  if(!c.noPool){ ctx.fillStyle='rgba(80,40,30,.18)'; ctx.beginPath(); ctx.ellipse(fx-120,gy+6,360,22,0,0,TAU); ctx.fill(); drawWavePool(fx,gy,e); }
  // 몸통
  ctx.translate(cx,gy); ctx.scale(sq,2-sq); ctx.translate(-cx,-gy);
  const g=ctx.createLinearGradient(cx-300,topY,cx+150,gy); g.addColorStop(0,'#fff3dc'); g.addColorStop(0.45,'#ffd29b'); g.addColorStop(1,'#f0a462');
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(fx-720,gy+30); ctx.quadraticCurveTo(fx-650,gy-H0*0.15,fx-590,gy-H0*0.62);
  ctx.bezierCurveTo(fx-540,topY-10,cx+90+lean,topY-40,fx-70+lean,gy-H0*0.62);   // 둥근 머리
  // 앞면: 아래로 갈수록 흘러내려 발끝이 앞으로 퍼진다
  for(let i=0;i<=10;i++){ const k=i/10, y=gy-H0*0.62*(1-k); ctx.lineTo(fx-70+lean*(1-k)+70*k*k+Math.sin(k*9+T*6)*8*k,y); }
  ctx.lineTo(fx+20,gy+30); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#d98946'; ctx.lineWidth=6; ctx.lineJoin='round'; ctx.stroke();
  // 몸 위의 흘러내리는 줄기
  ctx.strokeStyle='rgba(225,140,70,.38)'; ctx.lineCap='round'; ctx.lineWidth=16;
  for(let i=0;i<5;i++){ const x=fx-540+i*100, y0=topY+40+((i*61)%70), l=90+((i*37)%80)+Math.sin(T*1.5+i)*18; ctx.beginPath(); ctx.moveTo(x,y0); ctx.lineTo(x,y0+l); ctx.stroke(); }
  // 윤기
  ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(cx-150,topY+46,70,18,-0.35,0,TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(cx-30,topY+38,9,0,TAU); ctx.fill();
  ctx.restore();
  // 머리 위 심지와 불꽃
  const wx=cx-20+lean*0.6, wy=topY-14; ctx.strokeStyle='#4a2c22'; ctx.lineWidth=7; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(wx,wy+14); ctx.quadraticCurveTo(wx-6,wy-10,wx+4,wy-26); ctx.stroke();
  if(e>0.6){ const fl=1+Math.sin(T*13)*0.15, a=(e-0.6)/0.4; ctx.globalAlpha=a;
    const fg=ctx.createRadialGradient(wx+4,wy-48,4,wx+4,wy-48,90); fg.addColorStop(0,'rgba(255,200,110,.55)'); fg.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=fg; ctx.beginPath(); ctx.arc(wx+4,wy-48,90,0,TAU); ctx.fill();
    ctx.fillStyle='#ff9a3c'; ctx.beginPath(); ctx.ellipse(wx+4,wy-52,15*fl,30*fl,0.1,0,TAU); ctx.fill(); ctx.fillStyle='#ffe9a0'; ctx.beginPath(); ctx.ellipse(wx+5,wy-44,7,13,0.1,0,TAU); ctx.fill(); ctx.globalAlpha=1; }
  // 앞으로 뻗는 두 손 (번갈아 휘젓는다)
  if(e>0.5&&c.grabT==null) for(let i=0;i<2;i++){ const ph=T*5+i*Math.PI, ax=fx-40+lean+Math.cos(ph)*30+i*14, ay=gy-H0*0.38+Math.sin(ph)*26-i*30;
    ctx.fillStyle=i?'#ffcf96':'#ffd9a8'; ctx.strokeStyle='#d98946'; ctx.lineWidth=5; ctx.beginPath(); ctx.ellipse(ax,ay,46,30,-0.3+Math.sin(ph)*0.2,0,TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#ffd9a8'; for(let j=0;j<3;j++){ ctx.beginPath(); ctx.arc(ax+34,ay-14+j*14,11,0,TAU); ctx.fill(); ctx.stroke(); } }
  // 발 앞으로 튀는 촛농
  if(!c.noPool){ ctx.fillStyle='#ffd29b'; for(let i=0;i<6;i++){ const ph=(T*1.6+i/6)%1; ctx.beginPath(); ctx.arc(fx+30+ph*120*(0.4+sp),gy-10-Math.sin(ph*Math.PI)*(60+70*sp),8*(1-ph)+3,0,TAU); ctx.fill(); } }
  // 얼굴
  const f=focus(); cuteFace(cx+20+lean*0.7,topY+H0*0.42,2.0*(0.5+0.5*e),c.fallFace?'shock':c.grabT!=null&&c.grabT>0.6?'happy':'angry',clamp((f.x-cx)/500,-1,1));
  if(c.grabT!=null&&c.grabT>0.85&&c.grabT<1.4){ const k=(c.grabT-0.85)/0.55, bx=fx-120-k*240, by=gy-H0*0.42; ctx.fillStyle='#ffd29b'; ctx.strokeStyle='#d98946'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(bx,by,30*(1-k*0.5),0,TAU); ctx.fill(); ctx.stroke(); } }

// ───── 화면 밖에 있을 때는 왼쪽 가장자리가 숨 쉬듯 붉어진다
drawMechScreen=(function(_d){ return function(){ _d.apply(this,arguments); const c=MECH.chase; if(!c||!c.active||c.done||!CH_SIDE(c.kind)) return;
  const sx=W/2+(c.front-cam.x)*S*cam.z; if(sx>0) return; const near=clamp(1-(-sx)/(W*0.8),0,1), a=(0.25+0.45*near)*(0.7+0.3*Math.sin(T*(4+6*near)));
  const g=ctx.createLinearGradient(0,0,90*S,0); g.addColorStop(0,'rgba(255,140,60,'+a+')'); g.addColorStop(1,'rgba(255,140,60,0)'); ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0); ctx.fillStyle=g; ctx.fillRect(0,0,90*S,H); ctx.restore(); }; })(drawMechScreen);

// 쫓기는 동안에는 목표 카드가 괴물을 가리지 않게 띄우지 않는다
showGoals=(function(_g){ return function(){ const c=MECH.chase; if(c&&c.active&&!c.done&&CH_SIDE(c.kind)) return; return _g.apply(this,arguments); }; })(showGoals);

// 쫓기는 구간의 왁스 덩어리는 한 번에 부서지도록 무르게 둔다(쫓기면서 막히지 않게)
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); const c=MECH.chase; if(c&&CH_SIDE(c.kind)) for(const o of waxes){ if(o.alive&&o.x>c.x0-200&&o.x<c.x1&&(o.type==='block'||o.type==='thick')){ o.hp=1; o.maxHp=1; o.thr=Math.min(o.thr||230,110); } } return r; }; })(startLevel);

// ───── 전용 카메라: 마지막 입력부터 이름이 불꽃에 닿을 때까지 작은 말랑이와 불꽃을 한 화면에 담는다
// 둘의 가운데를 비추고, 둘 사이 거리에 맞춰 넉넉히 물러난다. 튄 조각이 날아가는 동안은 조각과 불꽃을 따라간다.
// 이 동안 버튼과 게이지는 숨겨 장면에 집중하게 한다.
const FCAM={k:0};
function finaleCamOn(){ const B=MECH.boss; return !!(LV&&LV.id==='b5'&&B&&B.phase==='name'&&state!=='respawn'); }
// 촛농 괴물이 빠지는 틈: 무너지는 바위 다리와, 모든 구덩이(무너지는 판자 다리 포함). 예전에는 바위 다리에서만 떨어지고 다른 구덩이는 허공을 걸어 건넜다
function chaseGaps(){ const a=[], c=MECH.chase; if(typeof COLL!=='undefined') for(const C of COLL) a.push({a:C.a,b:C.b}); if(c&&c.kind==='wave'&&typeof PITS!=='undefined') for(const p of PITS) a.push({a:p.a,b:p.b}); return a; }
chaseCam=(function(_c){ return function(dt,f){ _c(dt,f); const on=finaleCamOn(); FCAM.k+=((on?1:0)-FCAM.k)*Math.min(1,dt*(on?2.2:1.2));
  if(uiEl){ const hide=on; if(hide!==!!FCAM.hid){ FCAM.hid=hide; uiEl.style.visibility=hide?'hidden':''; } }
  if(FCAM.k<0.002) return; const B=MECH.boss; if(!B) return;
  const fx=candleTip(B).x, fy=candleTip(B).y, p=B.phase==='shard'&&B.shard?B.shard:ball, px=p.x, py=p.y;
  const dx=Math.abs(px-fx)+520, dy=Math.abs(py-fy)+420, z=clamp(Math.min(W/(S*dx),H/(S*dy)),0.28,1);
  FCAM.z=FCAM.z==null?cam.z:FCAM.z+(z-FCAM.z)*Math.min(1,dt*2.5);
  const mx=(px+fx)/2, my=(py+fy)/2;
  cam.z+=(FCAM.z-cam.z)*FCAM.k; const k=S*cam.z, cy=my+(0.62-0.5)*H/k;
  cam.x+=(mx-cam.x)*FCAM.k; cam.y+=(cy-cam.y)*FCAM.k; }; })(chaseCam);
startLevel=(function(_s){ return function(){ FCAM.k=0; FCAM.z=null; if(FCAM.hid&&uiEl){ uiEl.style.visibility=''; FCAM.hid=false; } return _s.apply(this,arguments); }; })(startLevel);
// 마지막 장면 동안 화면 위 게이지와 숫자도 감춘다(부드럽게 사라졌다 돌아온다)
drawHUD=(function(_h){ return function(dt){ if(FCAM.k>0.98) return; if(FCAM.k>0.02){ ctx.save(); ctx.globalAlpha*=1-FCAM.k; _h(dt); ctx.restore(); return; } _h(dt); }; })(drawHUD);

// 어둠 속 눈도 틈에 닿으면 아래로 가라앉으며 사라진다
drawDarkEyes=(function(_d){ return function(c){ if(c.gone) return; if(!c.fall) return _d(c); const t=c.fall.t, fr=c.front; ctx.save(); ctx.globalAlpha*=Math.max(0,1-t/1.4); ctx.translate(0,t*t*260); c.front=c.fall.x; try{ _d(c); } finally { c.front=fr; ctx.restore(); } }; })(drawDarkEyes);
// 떨어져서 추격이 끝났어도, 원래 탈출선에 닿으면 그 판의 이야기(safe)는 그대로 나온다
stepChase=(function(_s){ return function(dt){ _s(dt); const c=MECH.chase; if(!c||!c.fell||c.safeSaid) return; const f=focus(); if((state==='shell'||state==='flesh')&&f.x>c.x1){ c.safeSaid=true; story('safe'); } }; })(stepChase);
