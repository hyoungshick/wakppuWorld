// ════════ 쫓아오는 것: 화면을 넓혀 멀리서 서서히 다가오는 모습을 보여 준다 ════════
// 1) 시작하면 뒤쪽 멀리서 거대한 녹은 양초가 땅을 뚫고 솟아오르고, 카메라가 줌 아웃해서 그 모습을 함께 보여 준다
// 2) 순간 이동처럼 따라붙지 않는다. 멀어지면 조금씩 빨라져서 슬금슬금 따라온다
// 3) 잡히면 멀리 뒤에서 다시 솟아오른다
'use strict';
const CH_SIDE=k=>k==='wave'||k==='fall'||k==='dark';

stepChase=(function(_s){ return function(dt){ const c=MECH.chase; if(!c||!CH_SIDE(c.kind)) return _s(dt);
  if(c.done||MECH.captured) return; const f=focus(), alive=state==='shell'||state==='flesh';
  if(!c.active){ if(alive&&f.x>c.x0){ c.active=true; c.t=0; c.cp=c.x0; c.front=f.x-950; c.intro=0; CHZ=cam.z; c.emerge=0; if(typeof goalEl!=='undefined'){ goalEl.classList.remove('in'); goalTok++; } c.spd=0; story('chase'); sndCreak(); vib([30,30,30]); } return; }
  // 이미 탈출선을 넘었다면 같은 틱에 붙잡히지 않는다.
  if(alive&&f.x>c.x1){ c.done=true; story('safe'); return; }
  if(c.hold>0){ c.hold-=dt; return; }
  if(alive&&lastSp&&lastSp.x>c.cp&&lastSp.x<c.x1) c.cp=lastSp.x;
  // 솟아오르는 동안은 거의 움직이지 않는다
  if(c.intro<2.2){ c.intro+=dt; c.emerge=Math.min(1,c.intro/1.6); shake=Math.max(shake,3+4*(1-c.emerge)); if(((c.intro*6)|0)!==(((c.intro-dt)*6)|0)) vib(6); c.front+=60*dt; return; }
  // 무너지는 다리 구간에서는 바위가 쫓아오므로 촛농 괴물은 다리 앞 벼랑에서 멈춰 기다린다. 다리를 다 건너면 뒤에서 다시 솟아오른다
  // 무너지는 다리: 촛농 괴물은 계속 쫓아오다가 다리에 올라서는 순간 다리와 함께 떨어진다. 다리를 다 건너면 뒤에서 다시 솟아오른다
  if(c.fall){ c.fall.t+=dt; if(c.fall.t>1.7) c.gone=true;
    if(c.gone&&!chaseGaps().some(C=>f.x>C.a-500&&f.x<C.b+350)){ c.fall=null; c.gone=false; c.front=f.x-1000; c.intro=0; c.emerge=0; c.spd=0; c.t=0; } return; }
  { const C=chaseGaps().find(C=>c.front>C.a+40&&c.front<C.b&&f.x>C.a-200); if(C){ c.fall={t:0,x:c.front};
      if(AC){ const q=AC.currentTime; tone(q,0.9,'triangle',520,90,0.12); noise(q+0.05,0.5,'lowpass',700,0.8,0.18); } shake=Math.max(shake,8); vib([20,30,40]); return; } }
  c.t+=dt; const gap=f.x-c.front; let v=Math.min(c.vmax,c.v+c.t*c.acc)*0.85;               // 예전보다 15% 천천히
  if(gap>c.lag) v+=Math.min(c.vmax*0.9,(gap-c.lag)*0.7);                 // 멀어지면 서서히 조금 더 빨리
  v*=Math.max(0.6,1-0.1*(c.miss||0));                    // 같은 곳에서 자꾸 잡히면 조금씩 느려진다
  c.spd+=(v-c.spd)*Math.min(1,dt*1.2); c.front+=c.spd*dt*(0.78+0.44*Math.max(0,Math.sin(T*5)));   // 출렁출렁 몸을 밀어 내며 움직인다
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
drawWaxWave=function(c){ if(c.gone) return; if(c.fall){ const t=c.fall.t, gy0=gY(c.fall.x); ctx.save(); ctx.translate(c.fall.x-280,gy0); ctx.rotate(-Math.min(0.9,t*0.8)); ctx.translate(0,t*t*900); ctx.translate(-(c.fall.x-280),-gy0); c.fallFace=true; drawWaxWave_(c); c.fallFace=false; ctx.restore();
    if(t<0.5) for(let i=0;i<8;i++){ const a=i/8*Math.PI+Math.PI, k=t/0.5; ctx.fillStyle='rgba(255,226,180,'+(1-k)+')'; ctx.beginPath(); ctx.arc(c.fall.x-120+Math.cos(a)*120*k,gy0+Math.sin(a)*90*k,8,0,TAU); ctx.fill(); } return; }
  return drawWaxWave_(c); };
function drawWaxWave_(c){ const e=c.emerge==null?1:c.emerge, fx=c.front, gy=gY(fx), sp=clamp((c.spd||0)/700,0,1);
  const H0=310*(0.15+0.85*e*e*(3-2*e)), bob=Math.sin(T*5)*6*e, lean=sp*40, sq=1+Math.sin(T*7)*0.025;
  const topY=gy-H0+bob, cx=fx-280;
  ctx.save();
  // 앞쪽 그림자
  ctx.fillStyle='rgba(80,40,30,.18)'; ctx.beginPath(); ctx.ellipse(fx-120,gy+6,360,22,0,0,TAU); ctx.fill();
  // 몸 뒤로 끌리는 녹은 촛농 웅덩이 (뒤쪽은 끊기지 않고 이어진다)
  const lg=ctx.createLinearGradient(0,gy-80,0,gy+60); lg.addColorStop(0,'#ffd7a3'); lg.addColorStop(1,'#e9a467');
  ctx.fillStyle=lg; ctx.beginPath(); ctx.moveTo(fx-3200,gy+200); ctx.lineTo(fx-3200,gy-40);
  for(let x=fx-3200;x<=fx-560;x+=60) ctx.lineTo(x,gY(x)-40-Math.sin(x*0.01+T*2)*8-(x-(fx-3200))/2700*60*e);
  ctx.lineTo(fx-560,gy+200); ctx.closePath(); ctx.fill();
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
  ctx.fillStyle='#ffd29b'; for(let i=0;i<6;i++){ const ph=(T*1.6+i/6)%1; ctx.beginPath(); ctx.arc(fx+30+ph*120*(0.4+sp),gy-10-Math.sin(ph*Math.PI)*(60+70*sp),8*(1-ph)+3,0,TAU); ctx.fill(); }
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
function finaleCamOn(){ const B=MECH.boss; return !!(LV&&LV.id==='b5'&&B&&(B.phase==='wait'||B.phase==='shard'||B.phase==='name')&&state!=='respawn'); }
// 촛농 괴물이 빠지는 틈: 무너지는 바위 다리와, 모든 구덩이(무너지는 판자 다리 포함). 예전에는 바위 다리에서만 떨어지고 다른 구덩이는 허공을 걸어 건넜다
function chaseGaps(){ const a=[], c=MECH.chase; if(typeof COLL!=='undefined') for(const C of COLL) a.push({a:C.a,b:C.b}); if(c&&c.kind==='wave'&&typeof PITS!=='undefined') for(const p of PITS) a.push({a:p.a,b:p.b}); return a; }
chaseCam=(function(_c){ return function(dt,f){ _c(dt,f); const on=finaleCamOn(); FCAM.k+=((on?1:0)-FCAM.k)*Math.min(1,dt*(on?2.2:1.2));
  if(uiEl){ const hide=on; if(hide!==!!FCAM.hid){ FCAM.hid=hide; uiEl.style.visibility=hide?'hidden':''; } }
  if(FCAM.k<0.002) return; const B=MECH.boss; if(!B) return;
  const fx=B.cx, fy=gY(B.cx)-1030, p=B.phase==='shard'&&B.shard?B.shard:ball, px=p.x, py=p.y;
  const dx=Math.abs(px-fx)+520, dy=Math.abs(py-fy)+420, z=clamp(Math.min(W/(S*dx),H/(S*dy)),0.28,1);
  FCAM.z=FCAM.z==null?cam.z:FCAM.z+(z-FCAM.z)*Math.min(1,dt*2.5);
  const mx=(px+fx)/2, my=(py+fy)/2;
  cam.z+=(FCAM.z-cam.z)*FCAM.k; const k=S*cam.z, cy=my+(0.62-0.5)*H/k;
  cam.x+=(mx-cam.x)*FCAM.k; cam.y+=(cy-cam.y)*FCAM.k; }; })(chaseCam);
startLevel=(function(_s){ return function(){ FCAM.k=0; FCAM.z=null; if(FCAM.hid&&uiEl){ uiEl.style.visibility=''; FCAM.hid=false; } return _s.apply(this,arguments); }; })(startLevel);
// 마지막 장면 동안 화면 위 게이지와 숫자도 감춘다(부드럽게 사라졌다 돌아온다)
drawHUD=(function(_h){ return function(dt){ if(FCAM.k>0.98) return; if(FCAM.k>0.02){ ctx.save(); ctx.globalAlpha*=1-FCAM.k; _h(dt); ctx.restore(); return; } _h(dt); }; })(drawHUD);
