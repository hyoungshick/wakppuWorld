// ════════ 죽는 순간을 분명하게, 이유를 정확하게 ════════
// 예전에는 0.3초 만에 샘으로 돌아가서 무엇에 왜 졌는지 알기 어려웠다.
// 이제는 잠깐 멈칫하고, 그 자리에서 초롱이가 눈을 질끈 감고 튀어 올랐다 떨어지며(마리오처럼),
// 화면 위쪽에 이유가 한 줄로 뜬다. 그 뒤 샘으로 돌아간다(모두 약 1.5초).
'use strict';
window.LASTHIT=null; window.DEATH_NEXT=null;
const DEATH={t:9,x:0,y:0,cause:'',flesh:false,show:0};
const DEATH_TXT={
  pit:['Fell into a pit','구덩이에 떨어졌어'], boulder:['Crushed by the rolling boulder','굴러오는 바위에 깔렸어'],
  chaser:['Caught by the melting candle','촛농 괴물에게 잡혔어'], dark:['Caught by the eyes in the dark','어둠 속 눈에게 잡혔어'], rise:['Swallowed by the rising wax','차오르는 촛농에 잠겼어'],
  spiky:['Pricked by spikes','가시에 찔렸어'], stomper:['Squashed by the stomper','쿵쿵이에게 찍혔어'], ghost:['Touched a ghost','유령에 닿았어'],
  bomber:['A bomb went off','폭탄이 터졌어'], bomb:['A bomb went off','폭탄이 터졌어'], flyer:['Hit by a diving bat','내리꽂는 박쥐에 맞았어'],
  cannon:['Hit by a cannonball','포탄에 맞았어'], pellet:['Hit by a cannonball','포탄에 맞았어'], thrower:['Hit by a fire blob','불똥에 맞았어'], blob:['Hit by a fire blob','불똥에 맞았어'],
  guard:['Speared by a guard','창에 찔렸어'], grunt:['Bumped into a soldier','병정과 부딪혔어'], soldier:['Bumped into a soldier','병정과 부딪혔어'],
  hopper:['Bumped into a hopper','뛰는 적과 부딪혔어'], snail:['Bumped into a snail','달팽이와 부딪혔어'], roller:['Hit by a roller','구르는 적에 맞았어'],
  breath:['Burned up by the fire breath','불길에 휩쓸렸어'], fire:['Touched the burning floor','바닥의 불에 데었어'],
  puddle:['Stepped in hot wax','뜨거운 촛농을 밟았어'], drip:['Hit by a hot wax drop','떨어지는 촛농에 맞았어'], wick:['Burned by a wick','심지 불에 데었어'], boss:['Hit by the boss','보스에게 맞았어'], hit:['Got hit','맞았어'] };
function deathText(){ const k=DEATH_TXT[DEATH.cause]||DEATH_TXT.hit, ko=LANG==='ko';
  const base=ko?k[1]:k[0]; if(!DEATH.flesh||['pit','boulder','chaser','dark','rise','breath'].includes(DEATH.cause)) return base;
  return ko?'껍질이 깨진 채 '+base:'Without a shell: '+base; }
function hitCause(){ const h=window.LASTHIT; if(h&&T-h.t<0.4) return h.k; return LV&&LV.boss?'boss':'hit'; }
function deathStart(cause){
  GSX.resp++; plogFall();
  const f=focus(); (window.__dl=window.__dl||[]).push(cause+'@'+(f.x|0)); DEATH.t=0; DEATH.hold=0.9; DEATH.grab=null; DEATH.cause=cause; DEATH.flesh=state==='flesh'; DEATH.x=f.x; DEATH.y=Math.min(f.y,fallLine(f)-40); DEATH.show=1; window.LASTHIT=null; window.DEATH_NEXT=null; }

// 누가 때렸는지 적어 둔다
foeHurt=(function(_f){ return function(o){ window.LASTHIT={k:o.kind,t:T}; return _f.apply(this,arguments); }; })(foeHurt);
plainHurt=(function(_f){ return function(o){ window.LASTHIT={k:o.kind,t:T}; return _f.apply(this,arguments); }; })(plainHurt);
boom=(function(_f){ return function(){ window.LASTHIT={k:'bomb',t:T}; return _f.apply(this,arguments); }; })(boom);
// 죽는 세 갈래
// 구덩이가 아닌 까닭(시간, 불길, 바위)으로 쓰러뜨릴 때는 반드시 이것을 부른다. 쓰러지지 않고 살아났을 때도(츄이의 되튀기) 까닭이 남아 다음 낙사에 붙지 않는다
function dieOf(cause){ window.DEATH_NEXT=cause; try{ return fallPit(); } finally{ window.DEATH_NEXT=null; } }
fallPit=(function(_f){ return function(){
  if(victoryConfirmed()) return;
  const c=window.DEATH_NEXT||'pit'; const was=state; const r=_f.apply(this,arguments); if(state==='respawn'&&was!=='respawn') deathStart(c); return r; }; })(fallPit);
caught=(function(_f){ return function(){
  if(victoryConfirmed()) return;
  const ch=MECH.chase, k=ch&&ch.kind; const c=k==='dark'?'dark':k==='rise'?'rise':'chaser'; const was=state, f=focus(), fx=f.x, fy=f.y;
  const keep=ch?{front:ch.front,emerge:ch.emerge,intro:ch.intro}:null; const r=_f.apply(this,arguments);
  if(state==='respawn'&&was!=='respawn'){ GSX.caught++; deathStart(c);
    // 촛농 괴물: 바로 죽지 않고 손으로 붙잡아 끌어당겨 꿀꺽 삼킨 뒤에 샘으로 돌아간다
    if(c==='chaser'&&ch&&keep){ ch.after={front:ch.front,emerge:ch.emerge,intro:ch.intro}; Object.assign(ch,keep); ch.spd=0; ch.grabT=0; ch.hold=2.4; DEATH.grab={x:fx,y:fy}; DEATH.hold=1.55; } }
  return r; }; })(caught);
loseFlesh=(function(_f){ return function(){
  if(victoryConfirmed()) return;
  const c=hitCause(); const was=state; const r=_f.apply(this,arguments); if(state==='respawn'&&was!=='respawn'){ deathStart(c); DEATH.flesh=true; } return r; }; })(loseFlesh);

// 샘으로 돌아가기 전에 그 자리에서 0.9초 머문다
stepRespawn=(function(_s){ return function(dt){ if(respawn&&!respawn.moved&&DEATH.t<(DEATH.hold||0.9)){ return; } return _s(dt); }; })(stepRespawn);
stepMech=(function(_s){ return function(dt){ _s(dt); const was=DEATH.t; DEATH.t+=dt;
  if(was<0.001&&DEATH.t>=0.001){ stop(0.14); if(AC){ const t=AC.currentTime; tone(t,0.09,'square',660,330,0.06); } }
  if(was<0.18&&DEATH.t>=0.18&&AC){ const t=AC.currentTime; tone(t,0.55,'triangle',780,140,0.1); }      // 뿅 하고 떨어지는 소리
  if(DEATH.show>0&&DEATH.t>(DEATH.hold+1)) DEATH.show=Math.max(0,DEATH.show-dt*3);
  const ch=MECH.chase; if(DEATH.grab&&ch){ ch.grabT=DEATH.t; const at=x=>was<x&&DEATH.t>=x;
    if(at(0.2)&&AC){ const q=AC.currentTime; noise(q,0.18,'lowpass',600,1,0.25); tone(q,0.2,'sine',180,120,0.12); vib(30); }        // 철퍽 붙잡힘
    if(at(0.3)&&AC){ const q=AC.currentTime; tone(q,0.4,'triangle',300,120,0.07); }                                                     // 쭈욱 끌려감
    if(at(0.75)&&AC){ const q=AC.currentTime; tone(q,0.25,'sine',240,70,0.2); noise(q,0.15,'bandpass',300,2,0.2); vib([20,10,40]); }   // 꿀꺽
    if(at(1.25)&&AC){ const q=AC.currentTime; noise(q,0.22,'lowpass',400,0.8,0.2); }                                                     // 꺼억
    if(DEATH.t>=DEATH.hold-0.02&&ch.after){ Object.assign(ch,ch.after); ch.after=null; ch.grabT=null; ch.hold=0.6; DEATH.grab=null; } } }; })(stepMech);

// 그 자리에서 튀어 올랐다 떨어지는 초롱이
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(DEATH.grab){ drawGrab(); return; } if(DEATH.t>1.1) return; const t=DEATH.t, k=Math.max(0,t-0.14);
  const x=DEATH.x, y=DEATH.y-420*k+1100*k*k, a=t<0.9?1:Math.max(0,(1.1-t)/0.2);
  ctx.save(); ctx.globalAlpha=a; ctx.translate(x,y); ctx.rotate(k*2.5);
  ctx.fillStyle=DEATH.flesh?'#bfeede':'#fbefd9'; ctx.strokeStyle='#fff'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(0,0,26,0,TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle='#4a2338'; ctx.lineWidth=4; ctx.lineCap='round';
  for(const sx of [-9,9]){ ctx.beginPath(); ctx.moveTo(sx-5,-7); ctx.lineTo(sx+5,1); ctx.moveTo(sx+5,-7); ctx.lineTo(sx-5,1); ctx.stroke(); }   // X 눈
  ctx.beginPath(); ctx.ellipse(0,11,5,4,0,0,TAU); ctx.stroke(); ctx.restore(); }; })(drawMechFront);

// 화면: 잠깐 붉게 물들고, 위쪽에 이유가 한 줄로 뜬다
drawMechScreen=(function(_d){ return function(){ _d.apply(this,arguments); if(DEATH.show<=0||titleOn) return; const t=DEATH.t, u=Math.min(W,H)/420;
  if(t<0.6){ const a=(0.6-t)/0.6*0.35; const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.max(W,H)*0.75); g.addColorStop(0,'rgba(255,120,140,0)'); g.addColorStop(1,'rgba(255,120,140,'+a+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  if(t<0.12) return; const s=t<0.26?0.6+((t-0.12)/0.14)*0.5:t<0.36?1.1-((t-0.26)/0.1)*0.1:1, al=Math.min(1,DEATH.show);
  const txt=deathText(); ctx.save(); ctx.globalAlpha=al; ctx.translate(W/2,H*0.26); ctx.scale(s,s);
  ctx.font='800 '+(19*u|0)+'px system-ui,sans-serif'; const w=ctx.measureText(txt).width+40*u, h=40*u;
  ctx.fillStyle='rgba(255,255,255,.94)'; ctx.strokeStyle='#f08ca0'; ctx.lineWidth=3*u; ctx.beginPath(); ctx.roundRect(-w/2,-h/2,w,h,h/2); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#8a3a4e'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(txt,0,1*u); ctx.restore(); }; })(drawMechScreen);
startLevel=(function(_s){ return function(){ DEATH.t=9; DEATH.show=0; DEATH.grab=null; window.LASTHIT=null; window.DEATH_NEXT=null; return _s.apply(this,arguments); }; })(startLevel);

// 촛농 괴물이 붙잡아 삼키는 장면
function drawGrab(){ const ch=MECH.chase, G=DEATH.grab; if(!ch) return; const t=DEATH.t, fx=ch.front, gy=gY(fx), r=26;
  const mx=fx-110, my=gy-150, e=x=>x<0?0:x>1?1:x*x*(3-2*x);
  const pull=e((t-0.25)/0.4), sw=t<0.6?1:Math.max(0,1-(t-0.6)/0.2);
  const bx=G.x+(mx-G.x)*pull+(t<0.6?Math.sin(t*40)*3:0), by=G.y+(my-G.y)*pull-Math.sin(pull*Math.PI)*40;
  // 손: 몸에서 뻗어 나와 공을 감싼다
  const reach=e(t/0.2), hands=[[-1,0.55],[1,-0.35]];
  for(const [s,a] of hands){ const hx0=fx-40, hy0=gy-120, hx=hx0+(bx+s*r*0.6-hx0)*reach, hy=hy0+(by-r*0.5*s-hy0)*reach;
    ctx.strokeStyle='#ffd29b'; ctx.lineWidth=32; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(hx0,hy0); ctx.quadraticCurveTo((hx0+hx)/2,Math.min(hy0,hy)-40,hx,hy); ctx.stroke();
    ctx.strokeStyle='#d98946'; ctx.lineWidth=3; ctx.stroke(); }
  if(sw>0){ ctx.save(); ctx.translate(bx,by); const st=t>0.2&&t<0.6?Math.sin(t*35)*0.12:0; ctx.scale(sw*(1+st),sw*(1-st));
    ctx.fillStyle='rgba(255,250,240,.92)'; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill(); ctx.strokeStyle='#5b4a44'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle=(SKIN&&SKIN.in)||'#8fdcc5'; ctx.beginPath(); ctx.arc(0,0,r*0.65,0,TAU); ctx.fill();
    PROTAG=false; eyes(0,-2,r*0.7,t<0.2?'shock':'squeeze',0,0,false);
    // 촛농이 공을 덮어 간다
    const cov=e((t-0.2)/0.4); if(cov>0){ ctx.fillStyle='rgba(255,214,160,.9)'; ctx.beginPath(); ctx.arc(0,0,r+2,Math.PI*0.5-cov*Math.PI,Math.PI*0.5+cov*Math.PI); ctx.closePath(); ctx.fill(); }
    ctx.restore(); }
  // 꼭 쥔 손
  if(t<0.7) for(const s of [-1,1]){ ctx.fillStyle='#ffd9a8'; ctx.strokeStyle='#d98946'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(bx+s*r*0.8,by-s*r*0.3,22*sw,17*sw,0,0,TAU); ctx.fill(); ctx.stroke(); }
  // 꺼억: 촛농 방울이 입에서 튀어나온다
  if(t>1.25&&t<1.55){ const k=(t-1.25)/0.3; ctx.fillStyle='rgba(255,226,180,'+(1-k)+')'; for(let i=0;i<5;i++){ ctx.beginPath(); ctx.arc(mx+20+i*12*k,my-20-k*40-i*6,6-i,0,TAU); ctx.fill(); } } }

// 잡히는 동안 카메라가 그 자리로 다가간다
chaseCam=(function(_c){ return function(dt,f){ _c(dt,f); const G=DEATH.grab, ch=MECH.chase; if(!G||!ch) return; const k=Math.min(1,DEATH.t*5)*(DEATH.t>DEATH.hold-0.25?Math.max(0,(DEATH.hold-DEATH.t)/0.25):1);
  const tx=(G.x+ch.front-110)/2, tz=1.35; cam.z+=(tz-cam.z)*k; cam.x+=(tx-cam.x)*k; cam.y+=((gY(G.x)-130)-cam.y)*k*0.5; }; })(chaseCam);
