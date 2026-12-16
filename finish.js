// ════════ 판의 끝과 통과의 쾌감, 판마다 다른 음악 ════════
// 1) 종점: 원래의 파스텔 등불 아치 아래에 친구가 잠든 왁스 방울이 있다. 가까워지면 음이 차오르고 남은 거리가 오른쪽 끝에 뜬다.
// 2) 통과: 방울이 꾹 눌리고, 박자에 맞춰 금이 세 번 가고, 팡 깨지며 친구가 튀어나온다(구한 친구 수에 더해진다). 짧은 마무리 가락과 파스텔 불꽃.
// 3) 음악: 월드마다 자기 편곡을 쓰되, 판에 따라 신나는 팝, 스윙 재즈, 8비트 편곡이 섞여 나온다(모두 같은 가락, 같은 박자).
'use strict';
const STAGE_MUSIC={ s11:'bgm_w1', s12:'bgm_pop',  s13:'bgm_jazz', s14:'bgm_w1',
  s21:'bgm_w2', s22:'bgm_jazz', s23:'bgm_chip', s24:'bgm_pop',
  s31:'bgm_w3', s32:'bgm_chip', s33:'bgm_jazz', s34:'bgm_pop',
  s41:'bgm_w4', s42:'bgm_jazz', s43:'bgm_pop',  s44:'bgm_w4',
  s51:'bgm_w5', s52:'bgm_jazz', s53:'bgm_pop',  s54:'bgm_chip' };
for(const id in STAGE_MUSIC) if(LEVELS[id]) LEVELS[id].music=STAGE_MUSIC[id];
// 재즈에서는 박자 층의 하이햇과 박수가 스윙과 부딪히므로 넣지 않는다
if(typeof mlHat==='function'){ const _h=mlHat, _c=mlClap; mlHat=function(){ if(LV&&LV.music==='bgm_jazz') return; return _h.apply(this,arguments); }; mlClap=function(){ if(LV&&LV.music==='bgm_jazz') return; return _c.apply(this,arguments); }; }

const GOALFX={fw:[], flash:0, punch:0, near:0};
startLevel=(function(_s){ return function(){ GOALFX.fw=[]; GOALFX.flash=0; GOALFX.punch=0; SEAL.t=-1; SEAL.out=null; return _s.apply(this,arguments); }; })(startLevel);

// ───── 종점의 왁스 봉인: 아치 아래에 굳어 버린 친구 하나가 말랑한 왁스 방울 속에 잠들어 있다.
// 초롱이가 닿으면 방울이 꾹 눌리고, 박자에 맞춰 금이 세 번 가고, 팡 깨지면서 친구가 튀어나온다.
// 초롱이 껍질이 눌리고 깨지는 것과 같은 소리와 조각을 써서, 이 게임의 손맛 그대로 판을 끝낸다.
const SEAL={t:-1,x:0,cr:[],out:null};
const SEAL_R=58;
function sealCracks(){ const L=[]; for(let i=0;i<3;i++){ const a=-0.6+i*1.1+rnd(-0.25,0.25), pts=[[Math.cos(a)*SEAL_R*0.15,Math.sin(a)*SEAL_R*0.15]]; let r=SEAL_R*0.15, aa=a;
    while(r<SEAL_R*0.98){ r+=rnd(10,16); aa+=rnd(-0.45,0.45); pts.push([Math.cos(aa)*Math.min(r,SEAL_R*0.98),Math.sin(aa)*Math.min(r,SEAL_R*0.98)]); } L.push(pts); } return L; }
function drawSeal(){ const ex=LV.exit, gy=gY(ex), t=SEAL.t;
  if(t>=0.62){ drawFreed(); return; }
  let sx=1+Math.sin(T*2.2)*0.025, sy=1-Math.sin(T*2.2)*0.025;
  if(t>=0){ const k=Math.min(1,t/0.14); sx=1+0.26*Math.sin(k*Math.PI/2)-(t>0.14?0.1*Math.min(1,(t-0.14)/0.3):0); sy=1-0.24*Math.sin(k*Math.PI/2)+(t>0.14?0.08*Math.min(1,(t-0.14)/0.3):0);
    sx+=Math.sin(t*60)*0.015*(t>0.14?1:0); }
  const R=SEAL_R, cy=gy-R*sy;
  ctx.save(); ctx.translate(ex,cy); ctx.scale(sx,sy);
  ctx.fillStyle='rgba(120,90,80,.14)'; ctx.beginPath(); ctx.ellipse(0,R*0.98,R*0.95,9,0,0,TAU); ctx.fill();
  const g=ctx.createRadialGradient(-R*0.35,-R*0.4,6,0,0,R); g.addColorStop(0,'rgba(255,250,242,.96)'); g.addColorStop(0.6,'rgba(250,222,232,.9)'); g.addColorStop(1,'rgba(232,190,210,.92)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=4; ctx.stroke();
  // 속에 잠든 친구
  ctx.globalAlpha=0.75; ctx.fillStyle='#bfe6f7'; ctx.beginPath(); ctx.ellipse(0,R*0.18,R*0.48,R*0.42,0,0,TAU); ctx.fill(); ctx.globalAlpha=1;
  cuteFace(0,R*0.16,0.62,'sleep',0);
  // 윤기
  ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-R*0.42,-R*0.48,R*0.22,R*0.1,-0.6,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(-R*0.12,-R*0.66,3.5,0,TAU); ctx.fill();
  // 금
  const n=t<0?0:t<0.22?0:t<0.36?1:t<0.5?2:3;
  ctx.strokeStyle='rgba(150,110,120,.85)'; ctx.lineWidth=3; ctx.lineJoin='round'; ctx.lineCap='round';
  for(let i=0;i<n;i++){ const P=SEAL.cr[i]; ctx.beginPath(); ctx.moveTo(P[0][0],P[0][1]); for(const q of P) ctx.lineTo(q[0],q[1]); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(P[0][0]+1.5,P[0][1]+1.5); for(const q of P) ctx.lineTo(q[0]+1.5,q[1]+1.5); ctx.stroke(); ctx.strokeStyle='rgba(150,110,120,.85)'; ctx.lineWidth=3; }
  ctx.restore(); }
// 풀려난 친구가 통통 튀며 기뻐한다
function drawFreed(){ const o=SEAL.out; if(!o) return; const sq=1+Math.max(0,o.sq);
  ctx.save(); ctx.translate(o.x,o.y); ctx.scale(sq,2-sq); ctx.fillStyle='#bfe6f7'; ctx.strokeStyle='#fff'; ctx.lineWidth=4; ctx.beginPath(); ctx.ellipse(0,0,28,25,0,0,TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-10,-11,7,4,-0.5,0,TAU); ctx.fill(); cuteFace(0,2,0.62,'happy',-0.4); ctx.restore(); }
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(!LV||!LV.exit||LV.boss) return; const ex=LV.exit; if(ex<x0-400||ex>x1+400) return;
  drawSeal();
  for(const p of GOALFX.fw){ if(p.kind==='rocket'){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(p.x,p.y,4,0,TAU); ctx.fill(); }
    else { ctx.globalAlpha=Math.max(0,p.life)*0.3; ctx.fillStyle=p.col; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*2,0,TAU); ctx.fill(); ctx.globalAlpha=Math.max(0,p.life); ctx.beginPath(); ctx.arc(p.x,p.y,p.r*(0.5+0.5*p.life),0,TAU); ctx.fill(); ctx.globalAlpha=1; } } }; })(drawMechFront);

// ───── 움직임: 눌림 → 금 세 번(박자) → 팡, 풀려난 친구, 불꽃, 다가갈 때 차오르는 음
stepMech=(function(_s){ return function(dt){ _s(dt); if(GOALFX.flash>0) GOALFX.flash-=dt; if(GOALFX.punch>0) GOALFX.punch-=dt;
  if(SEAL.t>=0&&LV&&LV.exit){ const ex=LV.exit, gy=gY(ex), p=SEAL.t; SEAL.t+=dt; const q=SEAL.t, at=x=>p<x&&q>=x;
    if(at(0.22)||at(0.36)||at(0.5)){ const i=at(0.22)?0:at(0.36)?1:2; sndCrack(i===2?1:0,0.9+i*0.1); sndSnap(); if(i===2) sndCreak(); vib(14+i*6); shake=Math.max(shake,3+i*2);
      const P=SEAL.cr[i], e=P[P.length-1]; shellChips(2+i,ex+e[0],gy-SEAL_R+e[1],Math.sign(e[0])||1,0.9); }
    if(at(0.62)){ const cy=gy-SEAL_R; stop(0.1); GOALFX.punch=0.45; GOALFX.flash=0.08; shake=Math.max(shake,10); vib([30,20,60]);
      shellChips(14,ex,cy,1,1.4); shellChips(14,ex,cy,-1,1.4); puff(ex,cy,18,'rgba(255,240,246,.95)',320,0.6,7,200);
      for(let i=0;i<3;i++) bursts.push({x:ex,y:cy,t:0,r:90+i*55,ring:true,gold:i===0}); sparkle(ex,cy,22); confetti(110);
      sndCrack(1,1.2); sndSnap(); if(AC){ const t=AC.currentTime; noise(t,0.18,'lowpass',1400,0.8,0.25); [0,4,7,12].forEach((n,k)=>bell(n+2,t+0.04+k*0.05,0.13)); }
      SEAL.out=null; spawnFriend(ex,cy,0); { const fr=friends[friends.length-1]; if(fr){ fr.col='#bcd3f7'; fr.vx=120; fr.vy=-620; fr.t=0; stage.cols[stage.cols.length-1]='#bcd3f7'; } }   // 구한 친구 수에 들어간다
      for(let i=0;i<6;i++) fwRocket(ex+rnd(-60,60),cy-20,0.35+i*0.16,FW_COLS[i%FW_COLS.length]); }
    const o=SEAL.out; if(o){ o.vy+=1500*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.sq*=Math.exp(-10*dt); const g=gY(o.x)-25;
      if(o.y>g){ o.y=g; if(o.n<4){ o.vy=-[560,460,380,300][o.n]; o.n++; o.sq=-0.25; if(AC) tone(AC.currentTime,0.1,'sine',300+o.n*90,700+o.n*120,0.09); } else { o.vy=0; o.vx=0; } } o.vx*=1-dt*0.8; } }
  for(const p of GOALFX.fw){ p.vy+=(p.kind==='rocket'?300:220)*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=1-dt*(p.kind==='rocket'?0:1.2);
    if(p.kind==='rocket'){ p.t-=dt; if(p.t<=0){ p.dead=true; fwBurst(p.x,p.y,p.col); } } else { p.life-=dt*0.6; if(p.life<=0) p.dead=true; } }
  GOALFX.fw=GOALFX.fw.filter(p=>!p.dead);
  if(LV&&LV.exit&&!stage.cleared&&AC){ const d=LV.exit-focus().x, n=clamp(Math.floor((1-clamp(d,0,1400)/1400)*7+0.001),0,7); if(n>GOALFX.near) bell(2+n,qt(),0.07); GOALFX.near=n; } }; })(stepMech);
const FW_COLS=[['#f7b6c8','#fff'],['#ffe7a3','#fff'],['#bfe6f7','#fff'],['#d9c8f2','#fff'],['#bfeede','#fff']];
function fwRocket(x,y,delay,col){ GOALFX.fw.push({kind:'rocket',x,y,vx:rnd(-60,60),vy:-rnd(330,420),t:0.3+rnd(0,0.15)+delay,col:col||pick(FW_COLS)});
  if(AC) tone(AC.currentTime+delay,0.35,'triangle',700,1900,0.04); }
function fwBurst(x,y,col){ for(let i=0;i<28;i++){ const a=i/28*TAU, v=rnd(200,300); GOALFX.fw.push({kind:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,r:rnd(5,8),col:i%3?col[0]:col[1]}); }
  if(AC){ const t=AC.currentTime; noise(t,0.08,'highpass',3000,0.7,0.12); tone(t,0.12,'sine',220,80,0.12); } }

// ───── 통과 순간: 방울을 꾹 누르는 소리부터 시작한다
clearStage=(function(_c){ return function(){ const was=stage.cleared; const r=_c.apply(this,arguments); if(was||!stage.cleared||!LV||!LV.exit||LV.boss) return r;
  SEAL.t=0; SEAL.cr=sealCracks(); SEAL.out=null; vib(20); if(state==='shell'){ ball.vx=Math.min(ball.vx,60); ball.vy=Math.min(ball.vy,-260); }   // 방울에 막혀 살짝 튕긴다
  if(AC){ const t=AC.currentTime; tone(t,0.16,'sine',140,70,0.22); noise(t,0.12,'lowpass',500,0.8,0.12); tone(t+0.02,0.18,'triangle',420,260,0.05); }
  return r; }; })(clearStage);
// 마무리 가락은 짧고 시원한 것으로
playSting=(function(_p){ return function(k,soft){ if((!k||k==='sting_clear')&&MANI&&MANI.sounds&&MANI.sounds.sting_clear3&&LV&&!LV.boss) k='sting_clear3'; return _p.call(this,k,soft); }; })(playSting);
// 화면이 살짝 당겨졌다가 풀린다
chaseCam=(function(_c){ return function(dt,f){ cam.z/=GOALFX.zf||1; _c(dt,f); const z=GOALFX.punch>0?1+0.12*Math.sin(GOALFX.punch/0.45*Math.PI):1; cam.z*=z; GOALFX.zf=z; }; })(chaseCam);

// ───── 화면 위: 번쩍임, 남은 거리
drawMechScreen=(function(_d){ return function(){ _d.apply(this,arguments);
  if(GOALFX.flash>0){ ctx.fillStyle='rgba(255,255,255,'+(GOALFX.flash/0.1*0.45)+')'; ctx.fillRect(0,0,W,H); }
  // 남은 거리: 종점이 화면 밖 오른쪽에 있을 때
  if(LV&&LV.exit&&!stage.cleared&&!titleOn){ const f=focus(), d=LV.exit-f.x, sx=W/2+(LV.exit-200-cam.x)*S*cam.z; if(d>0&&d<2600&&sx>W){ const u=Math.min(W,H)/420, y=H*0.5;
    ctx.save(); ctx.globalAlpha=0.85+0.15*Math.sin(T*6); ctx.fillStyle='#ff7a59'; ctx.beginPath(); ctx.moveTo(W-8*u,y); ctx.lineTo(W-34*u,y-18*u); ctx.lineTo(W-34*u,y+18*u); ctx.closePath(); ctx.fill();
    ctx.font='bold '+(13*u|0)+'px system-ui,sans-serif'; ctx.textAlign='right'; ctx.fillStyle='#5a3d33'; ctx.fillText((LANG==='ko'?'도착 ':'GOAL ')+Math.ceil(d/100)+'m',W-40*u,y+5*u); ctx.restore(); } } }; })(drawMechScreen);

// 방울에 닿는 순간이 곧 통과다 (공 가운데가 출구를 지나기 전에)
stepMech=(function(_s){ return function(dt){ _s(dt); if(LV&&LV.exit&&!LV.boss&&!stage.cleared&&!MECH.captured&&(state==='shell'||state==='flesh')){ const f=focus(); if(f.x+(f.r||ball.r||26)>LV.exit-SEAL_R+6) clearStage(); } }; })(stepMech);
