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
  puddle:['Stepped in hot wax','뜨거운 촛농을 밟았어'], drip:['Hit by a hot wax drop','떨어지는 촛농에 맞았어'], wick:['Burned by a wick','심지 불에 데었어'], boss:['Hit by the boss','보스에게 맞았어'], hit:['Got hit','맞았어'] };
function deathText(){ const k=DEATH_TXT[DEATH.cause]||DEATH_TXT.hit, ko=LANG==='ko';
  const base=ko?k[1]:k[0]; if(!DEATH.flesh||['pit','boulder','chaser','dark','rise'].includes(DEATH.cause)) return base;
  return ko?'껍질이 깨진 채 '+base:'Without a shell: '+base; }
function hitCause(){ const h=window.LASTHIT; if(h&&T-h.t<0.4) return h.k; return LV&&LV.boss?'boss':'hit'; }
function deathStart(cause){ const f=focus(); DEATH.t=0; DEATH.cause=cause; DEATH.flesh=state==='flesh'; DEATH.x=f.x; DEATH.y=Math.min(f.y,(MECH.pitY||f.y+400)-40); DEATH.show=1; window.LASTHIT=null; window.DEATH_NEXT=null; }

// 누가 때렸는지 적어 둔다
foeHurt=(function(_f){ return function(o){ window.LASTHIT={k:o.kind,t:T}; return _f.apply(this,arguments); }; })(foeHurt);
plainHurt=(function(_f){ return function(o){ window.LASTHIT={k:o.kind,t:T}; return _f.apply(this,arguments); }; })(plainHurt);
boom=(function(_f){ return function(){ window.LASTHIT={k:'bomb',t:T}; return _f.apply(this,arguments); }; })(boom);
// 죽는 세 갈래
fallPit=(function(_f){ return function(){ const c=window.DEATH_NEXT||'pit'; const was=state; const r=_f.apply(this,arguments); if(state==='respawn'&&was!=='respawn') deathStart(c); return r; }; })(fallPit);
caught=(function(_f){ return function(){ const k=MECH.chase&&MECH.chase.kind; const c=k==='dark'?'dark':k==='rise'?'rise':'chaser'; const was=state; const r=_f.apply(this,arguments); if(state==='respawn'&&was!=='respawn') deathStart(c); return r; }; })(caught);
loseFlesh=(function(_f){ return function(){ const c=hitCause(); const was=state; const r=_f.apply(this,arguments); if(state==='respawn'&&was!=='respawn'){ deathStart(c); DEATH.flesh=true; } return r; }; })(loseFlesh);

// 샘으로 돌아가기 전에 그 자리에서 0.9초 머문다
stepRespawn=(function(_s){ return function(dt){ if(respawn&&!respawn.moved&&DEATH.t<0.9){ return; } return _s(dt); }; })(stepRespawn);
stepMech=(function(_s){ return function(dt){ _s(dt); const was=DEATH.t; DEATH.t+=dt;
  if(was<0.001&&DEATH.t>=0.001){ stop(0.14); if(AC){ const t=AC.currentTime; tone(t,0.09,'square',660,330,0.06); } }
  if(was<0.18&&DEATH.t>=0.18&&AC){ const t=AC.currentTime; tone(t,0.55,'triangle',780,140,0.1); }      // 뿅 하고 떨어지는 소리
  if(DEATH.show>0&&DEATH.t>1.9) DEATH.show=Math.max(0,DEATH.show-dt*3); }; })(stepMech);

// 그 자리에서 튀어 올랐다 떨어지는 초롱이
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(DEATH.t>1.1) return; const t=DEATH.t, k=Math.max(0,t-0.14);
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
startLevel=(function(_s){ return function(){ DEATH.t=9; DEATH.show=0; window.LASTHIT=null; window.DEATH_NEXT=null; return _s.apply(this,arguments); }; })(startLevel);
