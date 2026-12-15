// ════════ 판의 끝과 통과의 쾌감, 판마다 다른 음악 ════════
// 1) 종점: 멀리서도 보이는 거대한 양초 문, 하늘로 솟는 빛기둥, 결승 테이프, 바닥의 체크무늬 띠.
//    가까워지면 문의 등불이 하나씩 켜지고 남은 거리가 오른쪽 끝에 뜬다.
// 2) 통과: 테이프가 끊어지고, 화면이 번쩍이고, 양초 문에서 불꽃이 연달아 터지고, 팡파르가 울린다.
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

const GOALFX={lit:0, tape:null, fw:[], flash:0, stamp:0, near:0};
startLevel=(function(_s){ return function(){ GOALFX.lit=0; GOALFX.tape=null; GOALFX.fw=[]; GOALFX.flash=0; GOALFX.stamp=0; return _s.apply(this,arguments); }; })(startLevel);

// ───── 종점 그리기 (땅보다 뒤)
drawMechBack=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(!LV||!LV.exit) return; const ex=LV.exit; if(ex<x0-900||ex>x1+900) return;
  const gy=gY(ex), f=focus(), d=ex-f.x;
  // 하늘로 솟는 빛기둥 (멀리서 먼저 보인다)
  const a=0.22+0.08*Math.sin(T*3); const bg=ctx.createLinearGradient(ex-120,0,ex+120,0); bg.addColorStop(0,'rgba(255,230,150,0)'); bg.addColorStop(0.5,'rgba(255,230,150,'+a+')'); bg.addColorStop(1,'rgba(255,230,150,0)');
  ctx.fillStyle=bg; ctx.fillRect(ex-120,gy-2400,240,2400);
  for(let i=0;i<10;i++){ const k=(T*0.35+i/10)%1; ctx.fillStyle='rgba(255,245,200,'+(0.8*(1-k))+')'; ctx.beginPath(); ctx.arc(ex+Math.sin(i*7.3+T)*70,gy-40-k*700,3+2*(1-k),0,TAU); ctx.fill(); }
  // 바닥의 체크무늬 띠
  for(let i=-6;i<6;i++) for(let j=0;j<2;j++){ ctx.fillStyle=((i+j)&1)?'#fff8ea':'#5a3d33'; ctx.fillRect(ex+i*16,gy-1+j*8,16,8); }
  // 거대한 양초 기둥 두 개
  for(const s of [-1,1]){ const px=ex+s*170, h=330, top=gY(px)-h;
    const cg=ctx.createLinearGradient(px-30,0,px+30,0); cg.addColorStop(0,'#f6d6ab'); cg.addColorStop(0.45,'#fff3de'); cg.addColorStop(1,'#e8b67c');
    ctx.fillStyle=cg; ctx.strokeStyle='#c98a4b'; ctx.lineWidth=4; ctx.beginPath(); ctx.roundRect(px-30,top,60,h+6,[14,14,4,4]); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#fff3de'; for(let k=0;k<3;k++){ ctx.beginPath(); ctx.ellipse(px-18+k*18,top+6+((k*13)%20),7,16+(k%2)*10,0,0,TAU); ctx.fill(); }
    ctx.strokeStyle='#4a2c22'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(px,top); ctx.lineTo(px,top-16); ctx.stroke();
    const fl=1+Math.sin(T*12+s)*0.12, R=28+(GOALFX.flash>0?20:0);
    const gl=ctx.createRadialGradient(px,top-30,2,px,top-30,90+R); gl.addColorStop(0,'rgba(255,210,120,.6)'); gl.addColorStop(1,'rgba(255,210,120,0)'); ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(px,top-30,90+R,0,TAU); ctx.fill();
    ctx.fillStyle='#ff9a3c'; ctx.beginPath(); ctx.ellipse(px,top-36,14*fl,28*fl,0,0,TAU); ctx.fill(); ctx.fillStyle='#ffe9a0'; ctx.beginPath(); ctx.ellipse(px,top-30,6,12,0,0,TAU); ctx.fill();
    cuteFace(px,top+90,1.1,'happy',clamp(-s*0.6,-1,1)); }
  // 두 기둥을 잇는 줄과 등불: 가까워질수록 하나씩 켜진다
  const ly0=gY(ex)-300, n=7; GOALFX.lit=stage.cleared?n:clamp(Math.floor((1-clamp(d,0,1400)/1400)*n+0.001),0,n);
  ctx.strokeStyle='#8a6a52'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(ex-170,ly0); ctx.quadraticCurveTo(ex,ly0+90,ex+170,ly0); ctx.stroke();
  for(let k=0;k<n;k++){ const t=(k+0.5)/n, lx=ex-170+340*t, ly=ly0+180*t*(1-t)+18, on=k<GOALFX.lit;
    if(on){ ctx.fillStyle='rgba(255,214,150,.4)'; ctx.beginPath(); ctx.arc(lx,ly,20+4*PULSE,0,TAU); ctx.fill(); }
    ctx.fillStyle=on?['#ff8f6b','#ffc85a','#9be37a','#6cc7ff','#b49cff','#ff8fc8','#ffc85a'][k]:'#b9a691'; ctx.beginPath(); ctx.ellipse(lx,ly,10,13,0,0,TAU); ctx.fill(); }
  // 깃발 현수막
  const by=ly0+48; ctx.fillStyle='#ff7a59'; ctx.strokeStyle='#c8492f'; ctx.lineWidth=3; ctx.beginPath(); ctx.roundRect(ex-92,by,184,46,12); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#fff'; ctx.font='bold 30px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(LANG==='ko'?'도착':'GOAL',ex,by+24); ctx.textAlign='left'; ctx.textBaseline='alphabetic'; }; })(drawMechBack);

// ───── 결승 테이프 (왁스와 같은 층, 공 앞)
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(!LV||!LV.exit) return; const ex=LV.exit; if(ex<x0-400||ex>x1+400) return; const y=gY(ex)-70;
  if(!GOALFX.tape){ ctx.strokeStyle='#ff4d6d'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(ex-140,y); for(let i=1;i<=10;i++) ctx.lineTo(ex-140+28*i,y+Math.sin(T*4+i)*3+6*Math.sin(i/10*Math.PI)); ctx.stroke();
    ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.setLineDash([10,10]); ctx.stroke(); ctx.setLineDash([]); }
  else if(GOALFX.tape.t<1.2){ const t=GOALFX.tape.t; ctx.globalAlpha=Math.min(1,(1.2-t)*3); for(const s of [-1,1]){ ctx.strokeStyle='#ff4d6d'; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(ex+s*140,y); for(let i=1;i<=5;i++){ const k=i/5; ctx.lineTo(ex+s*140-s*28*i+s*k*k*90*Math.min(1,t*3),y+k*k*70*Math.min(1,t*2)+Math.sin(T*9+i)*4*k); } ctx.stroke(); } ctx.globalAlpha=1; }
  // 불꽃
  for(const p of GOALFX.fw){ if(p.kind==='rocket'){ ctx.fillStyle='#fff3c4'; ctx.beginPath(); ctx.arc(p.x,p.y,5,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,220,150,.6)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*0.05,p.y-p.vy*0.05); ctx.stroke(); }
    else { ctx.globalAlpha=Math.max(0,p.life)*0.35; ctx.fillStyle=p.col; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*2.2,0,TAU); ctx.fill(); ctx.globalAlpha=Math.max(0,p.life); ctx.beginPath(); ctx.arc(p.x,p.y,p.r*(0.5+0.5*p.life),0,TAU); ctx.fill(); ctx.globalAlpha=1; } } }; })(drawMechFront);

// ───── 불꽃 움직임
stepMech=(function(_s){ return function(dt){ _s(dt); if(GOALFX.tape) GOALFX.tape.t+=dt; if(GOALFX.flash>0) GOALFX.flash-=dt; if(GOALFX.stamp>0) GOALFX.stamp+=dt;
  for(const p of GOALFX.fw){ p.vy+=(p.kind==='rocket'?300:220)*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=1-dt*(p.kind==='rocket'?0:1.2);
    if(p.kind==='rocket'){ p.t-=dt; if(p.t<=0){ p.dead=true; fwBurst(p.x,p.y,p.col); } } else { p.life-=dt*0.55; if(p.life<=0) p.dead=true; } }
  GOALFX.fw=GOALFX.fw.filter(p=>!p.dead);
  // 가까워지는 동안 등불이 켜질 때마다 한 음씩 올라간다
  if(LV&&LV.exit&&!stage.cleared&&AC){ const d=LV.exit-focus().x, n=clamp(Math.floor((1-clamp(d,0,1400)/1400)*7+0.001),0,7); if(n>GOALFX.near){ bell(2+n,qt(),0.08); } GOALFX.near=n; } }; })(stepMech);
const FW_COLS=[['#ff6b8b','#ffd1dc'],['#ffd166','#fff3c4'],['#7bdff2','#e0fbff'],['#b49cff','#ece5ff'],['#8ee07a','#e4ffd9']];
function fwRocket(x,y,delay,col){ GOALFX.fw.push({kind:'rocket',x,y,vx:rnd(-80,80),vy:-rnd(330,420),t:0.3+rnd(0,0.15)+delay,col:col||pick(FW_COLS)});
  if(AC) tone(AC.currentTime+delay,0.5,'sine',400,1600,0.05); }
function fwBurst(x,y,col){ for(let i=0;i<36;i++){ const a=i/36*TAU, v=rnd(220,340); GOALFX.fw.push({kind:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,r:rnd(6,10),col:i%3?col[0]:col[1]}); }
  if(AC){ const t=AC.currentTime; noise(t,0.35,'lowpass',900,0.7,0.22); noise(t+0.02,0.6,'highpass',4000,0.5,0.06); }
  shake=Math.max(shake,6); }

// ───── 통과 순간
clearStage=(function(_c){ return function(){ const was=stage.cleared; const r=_c.apply(this,arguments); if(was||!stage.cleared||!LV||!LV.exit||LV.boss) return r;
  const ex=LV.exit, gy=gY(ex); GOALFX.tape={t:0}; GOALFX.flash=0.18; GOALFX.stamp=0.001; shake=Math.max(shake,14); vib([40,30,80]);
  confetti(150);
  for(let i=0;i<4;i++) bursts.push({x:ex,y:gy-60-i*30,t:0,r:160+i*80,ring:true,gold:true});
  for(let i=0;i<8;i++) fwRocket(ex+(i%2?170:-170)+rnd(-20,20),gY(ex)-345,i*0.22,FW_COLS[i%FW_COLS.length]);
  if(AC){ const t=AC.currentTime; noise(t,0.12,'bandpass',2400,2,0.25); tone(t,0.35,'square',880,1760,0.05); }
  return r; }; })(clearStage);
// 기존 짧은 마무리 대신 팡파르
playSting=(function(_p){ return function(k,soft){ if((!k||k==='sting_clear')&&MANI&&MANI.sounds&&MANI.sounds.sting_clear2&&LV&&!LV.boss) k='sting_clear2'; return _p.call(this,k,soft); }; })(playSting);

// ───── 화면 위: 번쩍임, 남은 거리
drawMechScreen=(function(_d){ return function(){ _d.apply(this,arguments);
  if(GOALFX.flash>0){ ctx.fillStyle='rgba(255,255,240,'+(GOALFX.flash/0.18*0.75)+')'; ctx.fillRect(0,0,W,H); }
  // 남은 거리: 종점이 화면 밖 오른쪽에 있을 때
  if(LV&&LV.exit&&!stage.cleared&&!titleOn){ const f=focus(), d=LV.exit-f.x, sx=W/2+(LV.exit-200-cam.x)*S*cam.z; if(d>0&&d<2600&&sx>W){ const u=Math.min(W,H)/420, y=H*0.5;
    ctx.save(); ctx.globalAlpha=0.85+0.15*Math.sin(T*6); ctx.fillStyle='#ff7a59'; ctx.beginPath(); ctx.moveTo(W-8*u,y); ctx.lineTo(W-34*u,y-18*u); ctx.lineTo(W-34*u,y+18*u); ctx.closePath(); ctx.fill();
    ctx.font='bold '+(13*u|0)+'px system-ui,sans-serif'; ctx.textAlign='right'; ctx.fillStyle='#5a3d33'; ctx.fillText((LANG==='ko'?'도착 ':'GOAL ')+Math.ceil(d/100)+'m',W-40*u,y+5*u); ctx.restore(); } } }; })(drawMechScreen);
