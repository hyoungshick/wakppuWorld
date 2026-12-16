// ════════ 판의 끝과 통과의 쾌감, 판마다 다른 음악 ════════
// 1) 종점: 원래의 파스텔 등불 아치에 결승 테이프와 돌아가는 표지판을 더했다. 가까워지면 음이 차오르고 남은 거리가 오른쪽 끝에 뜬다.
// 2) 통과: 잠깐 멈칫, 링 소리, 테이프가 끊어지고, 화면이 살짝 당겨졌다 풀리고, 표지판이 휙휙 돌아 초롱이 얼굴로 멈추고, 짧은 마무리 가락과 파스텔 불꽃.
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

const GOALFX={tape:null, fw:[], flash:0, punch:0, near:0};
startLevel=(function(_s){ return function(){ GOALFX.tape=null; GOALFX.fw=[]; GOALFX.flash=0; GOALFX.punch=0; SIGN.spin=0; SIGN.done=false; return _s.apply(this,arguments); }; })(startLevel);

// ───── 결승 테이프와 돌아가는 표지판 (원래의 파스텔 등불 아치는 그대로 둔다)
// 표지판: 굳어 버린 친구의 화난 얼굴이 있다가, 통과하면 휙휙 돌아 초롱이의 웃는 얼굴로 멈춘다
const SIGN={spin:0,done:false};
function signX(){ return LV.exit+150; }
function drawSign(){ const sx=signX(), gy=gY(sx), top=gy-150, R=40;
  ctx.strokeStyle='#c9b8a4'; ctx.lineWidth=8; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(sx,gy+2); ctx.lineTo(sx,top+R); ctx.stroke();
  ctx.fillStyle='#e9dccb'; ctx.beginPath(); ctx.ellipse(sx,gy+3,16,5,0,0,TAU); ctx.fill();
  const sp=SIGN.spin, ang=sp>0?(1-Math.pow(1-Math.min(1,sp/1.4),3))*Math.PI*9:0, c=Math.cos(ang), back=(Math.floor((ang+Math.PI/2)/Math.PI)%2)===1;
  const showHappy=SIGN.done?true:(sp>0?back:false);
  ctx.save(); ctx.translate(sx,top); ctx.scale(Math.max(0.06,Math.abs(c)),1);
  ctx.fillStyle=showHappy?'#bfeede':'#f4c2c9'; ctx.strokeStyle='#fff'; ctx.lineWidth=6; ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle=showHappy?'#8fd3bf':'#e6a3ad'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,0,R-7,0,TAU); ctx.stroke();
  if(Math.abs(c)>0.25) cuteFace(0,2,0.62,showHappy?'happy':'angry',0);
  ctx.restore();
  if(sp>0&&sp<1.6) for(let i=0;i<3;i++){ const a=T*14+i*2.1; ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(sx+Math.cos(a)*(R+14),top+Math.sin(a)*(R+14)*0.4,3,0,TAU); ctx.fill(); } }
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(!LV||!LV.exit||LV.boss) return; const ex=LV.exit; if(ex<x0-400||ex>x1+400) return; const y=gY(ex)-62;
  drawSign();
  if(!GOALFX.tape){ ctx.lineCap='round'; ctx.strokeStyle='#f7b6c8'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(ex-70,y); for(let i=1;i<=8;i++) ctx.lineTo(ex-70+17.5*i,y+Math.sin(T*4+i)*2+5*Math.sin(i/8*Math.PI)); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=2; ctx.setLineDash([6,8]); ctx.stroke(); ctx.setLineDash([]); }
  else if(GOALFX.tape.t<1){ const t=GOALFX.tape.t; ctx.globalAlpha=Math.min(1,(1-t)*3); ctx.strokeStyle='#f7b6c8'; ctx.lineWidth=6; ctx.lineCap='round';
    for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(ex+s*70,y); for(let i=1;i<=4;i++){ const k=i/4; ctx.lineTo(ex+s*70-s*17.5*i+s*k*k*50*Math.min(1,t*4),y+k*k*46*Math.min(1,t*3)+Math.sin(T*10+i)*3*k); } ctx.stroke(); } ctx.globalAlpha=1; }
  for(const p of GOALFX.fw){ if(p.kind==='rocket'){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(p.x,p.y,4,0,TAU); ctx.fill(); }
    else { ctx.globalAlpha=Math.max(0,p.life)*0.3; ctx.fillStyle=p.col; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*2,0,TAU); ctx.fill(); ctx.globalAlpha=Math.max(0,p.life); ctx.beginPath(); ctx.arc(p.x,p.y,p.r*(0.5+0.5*p.life),0,TAU); ctx.fill(); ctx.globalAlpha=1; } } }; })(drawMechFront);

// ───── 움직임: 불꽃, 표지판 회전과 그 째깍 소리, 다가갈 때 차오르는 음
stepMech=(function(_s){ return function(dt){ _s(dt); if(GOALFX.tape) GOALFX.tape.t+=dt; if(GOALFX.flash>0) GOALFX.flash-=dt; if(GOALFX.punch>0) GOALFX.punch-=dt;
  if(SIGN.spin>0&&!SIGN.done){ const prev=SIGN.spin; SIGN.spin+=dt; const tick=k=>Math.floor(Math.pow(Math.min(1,k/1.4),0.45)*26);
    if(AC&&tick(SIGN.spin)!==tick(prev)){ const q=AC.currentTime, i=tick(SIGN.spin); tone(q,0.04,'square',1400+(i%2)*500,1400+(i%2)*500,0.035); }
    if(SIGN.spin>=1.45){ SIGN.done=true; const sx=signX(); sparkle(sx,gY(sx)-150,16); bursts.push({x:sx,y:gY(sx)-150,t:0,r:80,ring:true,gold:true}); confettiAt(sx,gY(sx)-150,'#bfeede');
      if(AC){ const q=AC.currentTime; tone(q,0.25,'square',1568,1568,0.05); tone(q+0.06,0.4,'square',2093,2093,0.05); bell(9,q,0.14); } } }
  for(const p of GOALFX.fw){ p.vy+=(p.kind==='rocket'?300:220)*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=1-dt*(p.kind==='rocket'?0:1.2);
    if(p.kind==='rocket'){ p.t-=dt; if(p.t<=0){ p.dead=true; fwBurst(p.x,p.y,p.col); } } else { p.life-=dt*0.6; if(p.life<=0) p.dead=true; } }
  GOALFX.fw=GOALFX.fw.filter(p=>!p.dead);
  if(LV&&LV.exit&&!stage.cleared&&AC){ const d=LV.exit-focus().x, n=clamp(Math.floor((1-clamp(d,0,1400)/1400)*7+0.001),0,7); if(n>GOALFX.near) bell(2+n,qt(),0.07); GOALFX.near=n; } }; })(stepMech);
const FW_COLS=[['#f7b6c8','#fff'],['#ffe7a3','#fff'],['#bfe6f7','#fff'],['#d9c8f2','#fff'],['#bfeede','#fff']];
function fwRocket(x,y,delay,col){ GOALFX.fw.push({kind:'rocket',x,y,vx:rnd(-60,60),vy:-rnd(330,420),t:0.3+rnd(0,0.15)+delay,col:col||pick(FW_COLS)});
  if(AC) tone(AC.currentTime+delay,0.35,'triangle',700,1900,0.04); }
function fwBurst(x,y,col){ for(let i=0;i<28;i++){ const a=i/28*TAU, v=rnd(200,300); GOALFX.fw.push({kind:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,r:rnd(5,8),col:i%3?col[0]:col[1]}); }
  if(AC){ const t=AC.currentTime; noise(t,0.08,'highpass',3000,0.7,0.12); tone(t,0.12,'sine',220,80,0.12); } }

// ───── 통과 순간: 멈칫 → 링 소리 → 테이프 → 화면이 살짝 당겨졌다 풀림 → 표지판 회전 → 짧고 시원한 마무리 가락
clearStage=(function(_c){ return function(){ const was=stage.cleared; const r=_c.apply(this,arguments); if(was||!stage.cleared||!LV||!LV.exit||LV.boss) return r;
  const ex=LV.exit, gy=gY(ex); GOALFX.tape={t:0}; GOALFX.flash=0.1; GOALFX.punch=0.45; SIGN.spin=0.001; SIGN.done=false; stop(0.12); shake=Math.max(shake,6); vib([25,20,50]);
  for(let i=0;i<3;i++) bursts.push({x:ex,y:gy-60-i*24,t:0,r:110+i*60,ring:true,gold:true});
  for(let i=0;i<6;i++) fwRocket(ex+(i%2?110:-110)+rnd(-20,20),gy-230,0.5+i*0.18,FW_COLS[i%FW_COLS.length]);
  if(AC){ const t=AC.currentTime; tone(t,0.5,'sine',1568,1568,0.1); tone(t+0.05,0.6,'sine',2093,2093,0.09); tone(t+0.1,0.7,'sine',2637,2637,0.06); noise(t,0.25,'bandpass',5000,1,0.05); }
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
