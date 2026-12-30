// ════════ 새 아이템: 빨라지기, 높이 뛰기, 커지기, 작아지기, 날기, 왁스 탄 ════════
// 모두 '부서지는 손맛'을 키우는 쪽으로: 커지면 닿는 대로 으깨지고, 왁스 탄은 박자마다 한 발씩 나가며 음을 울린다.
'use strict';
Object.assign(ITEMDEF,{
  dash:{w:3,col:'#ffb020',t:8,glyph:'»',name:{en:'Zip Candy',ko:'번개 사탕'},desc:{en:'Super fast',ko:'엄청 빨라져'}},
  hop:{w:3,col:'#7ad08a',t:12,glyph:'⇡',name:{en:'Spring Jelly',ko:'용수철 젤리'},desc:{en:'Launch much higher',ko:'훨씬 높이 날아올라'}},
  giant:{w:2,col:'#ff6f91',t:8,glyph:'●',name:{en:'Big Bun',ko:'왕 찐빵'},desc:{en:'Huge! Crush everything',ko:'몸이 커져서 닿는 대로 으깨'}},
  tiny:{w:2,col:'#9b8cff',t:10,glyph:'·',name:{en:'Mini Drop',ko:'꼬마 물방울'},desc:{en:'Small and quick, slip through gaps',ko:'작고 날쌔져서 틈도 빠져나가'}},
  wing:{w:2,col:'#7cc8ff',t:8,glyph:'∿',name:{en:'Cloud Wings',ko:'구름 날개'},desc:{en:'Touch where to fly. Let go to float down',ko:'가고 싶은 곳을 누르면 그리로 날아. 떼면 천천히 내려와'}},
  shot:{w:2,col:'#ff7a4a',t:10,glyph:'⁍',name:{en:'Wax Popper',ko:'왁스 탄'},desc:{en:'Fires on every beat',ko:'박자마다 한 발씩 쏴'}} });
const SHOTS=[]; const PU={wasOn:false,lastBeat:-1,shotN:0};

// 손가락이 가리키는 세계 좌표. 봇이나 시험 입력(fixed)은 누른 x만 있으므로 공 위쪽을 목표로 삼는다
function wingTarget(){ if(!press) return null; if(press.fixed) return {x:press.wx,y:Math.max(ball.y-160,groundLine(press.wx)-260)}; /* 키보드나 패드로 누르고만 있으면 땅 위 260 높이로 날아간다(예전에는 끝없이 위로 솟아 화면 밖으로 나갔다) */ const sx=press.sx, sy=press.sy; return {x:cam.x+(sx-W/2)/(S*cam.z), y:cam.y+(sy-H*0.62)/(S*cam.z)}; }
function shellScale(){ return ITEM.act.giant?1.75:ITEM.act.tiny?0.55:1; }
function puActive(k){ return !!ITEM.act[k]&&state==='shell'; }
function stepPowerups(dt){ const b=ball; const sh=state==='shell';
  // 크기: 커지기, 작아지기
  // (크기는 stepBall이 shellScale()을 보고 맞춘다)
  // 번개 사탕: 땅에서 계속 밀어 준다
  if(puActive('dash')&&b.on){ const dir=Math.sign(b.vx)||1; if(Math.abs(b.vx)<1750) b.vx+=dir*1900*dt; if(Math.random()<dt*30) parts.push({x:b.x-dir*b.r,y:b.y+rnd(-b.r*0.6,b.r*0.6),vx:-dir*rnd(200,400),vy:rnd(-30,30),life:0.35,max:0.35,col:'#ffd36a',size:rnd(4,7),g:0,star:false}); }
  if(puActive('tiny')&&b.on){ const dir=Math.sign(b.vx)||1; if(Math.abs(b.vx)<1100) b.vx+=dir*500*dt; }
  // 용수철 젤리: 땅을 떠나는 순간 더 세게 튀어 오른다
  if(sh){ if(PU.wasOn&&!b.on&&b.vy<-260&&ITEM.act.hop){ b.vy*=1.45; sndBoing(); sparkle(b.x,b.y+b.r,8); } PU.wasOn=b.on; }
  // 구름 날개: 누르고 있으면 위로 뜬다
  // 구름 날개: 손가락을 댄 곳으로 날아간다. 손을 떼면 천천히 내려온다
  if(puActive('wing')&&press){ const T2=wingTarget(); if(T2){ T2.y=Math.max(T2.y,groundLine(T2.x)-700); /* 구덩이 위에서는 둘레 땅에서 잰다. 바닥에서 재던 때는 구덩이 위에 들어서면 아래로 끌려 들어갔다. 날개로도 땅에서 700 넘게는 못 올라간다: 화면 밖으로 사라지지 않게 */ const dx=T2.x-b.x, dy=T2.y-b.y, d=Math.hypot(dx,dy)||1, sp=Math.min(760,d*3.2);
      let tvx=dx/d*sp, tvy=dy/d*sp; if(groundLine(b.x)-b.y>700&&tvy<0) tvy=0; const k=Math.min(1,dt*5);
      b.vx+=(tvx-b.vx)*k; b.vy+=(tvy-b.vy)*k-G*dt; if(Math.random()<dt*20) puff(b.x+rnd(-b.r,b.r),b.y+b.r,1,'rgba(255,255,255,.9)',60,0.5,8,-40); } }
  else if(puActive('wing')&&!b.on&&b.vy>260) b.vy=260;
  // 왕 찐빵: 닿는 왁스를 으깬다
  if(puActive('giant')){ let n=0; for(const o of waxes){ if(!o.alive||o.boss||o.vault||o.type==='ibox') continue; const foe=o.type==='soldier', half=o.round?o.r:Math.max(o.w||0,o.h||0)/2, d=Math.hypot(o.x-b.x,o.y-b.y); if(d>b.r+(foe?half+16:half*0.8)) continue;
      o.hp=0; shatter(o,o.x,o.y,(o.x-b.x)*3,-260,{quiet:n++>1}); shake=Math.max(shake,6); }
    if(b.on&&Math.abs(b.vy)<5&&PU.giantLand!==true){ PU.giantLand=true; } }
  // 왁스 탄: 박자마다 한 발
  if(puActive('shot')){ const bt=Math.floor(beatNow()*2); if(bt!==PU.lastBeat){ PU.lastBeat=bt; fireShot(); } }
  for(let i=SHOTS.length-1;i>=0;i--){ const s=SHOTS[i]; s.t+=dt; s.vy+=G*0.35*dt; s.x+=s.vx*dt; s.y+=s.vy*dt;
    const gy=gY(s.x); if(s.y>gy-8){ s.y=gy-8; s.vy=-Math.abs(s.vy)*0.55; s.b++; }
    let hit=false; for(const o of waxes){ if(!o.alive||o.boss||o.vault||o.type==='ibox'||o.type==='cage'&&o.hidden&&false) continue; const half=o.round?o.r:Math.max(o.w||0,o.h||0)/2; if(Math.hypot(o.x-s.x,o.y-s.y)>half+12) continue;
      o.hp-=2; if(o.hp<=0) shatter(o,s.x,s.y,s.vx*0.3,-200,{quiet:true}); else crackStage(o,s.x,s.y); hit=true; break; }
    if(hit){ if(AC){ const t=AC.currentTime; bell([4,7,9,11][s.n%4],t,0.12); noise(t,0.04,'highpass',2400,0.9,0.12); } puff(s.x,s.y,6,'#ffd9b0',220,0.35,6,400); }
    if(hit||s.t>1.4||s.b>3||s.x>focus().x+1600) SHOTS.splice(i,1); } }
function fireShot(){ const b=ball, dir=Math.sign(b.vx)||1; SHOTS.push({x:b.x+dir*(b.r+10),y:b.y-6,vx:dir*1300+b.vx*0.5,vy:-220,t:0,b:0,n:PU.shotN++});
  if(AC){ const t=AC.currentTime; tone(t,0.06,'square',900,500,0.05); noise(t,0.02,'bandpass',3000,1,0.06); } }
function sndBoing(){ if(!AC) return; const t=AC.currentTime; tone(t,0.22,'sine',260,780,0.16); tone(t+0.05,0.14,'triangle',520,1040,0.06); }

stepMech=(function(_s){ return function(dt){ _s(dt); if(LV) stepPowerups(dt); }; })(stepMech);
resetMech=(function(_r){ return function(){ _r(); SHOTS.length=0; for(const k of Object.keys(ITEM.act)) delete ITEM.act[k]; PU.wasOn=false; }; })(resetMech);
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1);
  for(const s of SHOTS){ ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(s.t*14); ctx.fillStyle='#ffb35c'; ctx.beginPath(); ctx.arc(0,0,11,0,TAU); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-3,-3,3,0,TAU); ctx.fill(); ctx.restore(); }
  if(state==='shell'){ const b=ball;
    if(ITEM.act.wing&&press&&!press.fixed){ const T2=wingTarget(); ctx.save(); ctx.setLineDash([10,12]); ctx.lineDashOffset=-T*80; ctx.strokeStyle='rgba(124,200,255,.8)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(T2.x,T2.y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle='rgba(124,200,255,.35)'; ctx.beginPath(); ctx.arc(T2.x,T2.y,22+Math.sin(T*8)*4,0,TAU); ctx.fill(); ctx.restore(); }
    if(ITEM.act.wing){ for(const s of [-1,1]){ ctx.save(); ctx.translate(b.x+s*b.r*0.8,b.y-b.r*0.2); ctx.scale(s,1); ctx.rotate(-0.4+Math.sin(T*(press?22:8))*0.35); ctx.fillStyle='rgba(255,255,255,.95)'; ctx.strokeStyle='#9fd3ff'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(b.r*0.9,-b.r*0.9,b.r*1.3,-b.r*0.2); ctx.quadraticCurveTo(b.r*0.8,b.r*0.1,0,0); ctx.fill(); ctx.stroke(); ctx.restore(); } }
    if(ITEM.act.dash){ ctx.strokeStyle='rgba(255,190,60,.7)'; ctx.lineWidth=4; const dir=Math.sign(b.vx)||1; for(let i=0;i<3;i++){ ctx.beginPath(); ctx.moveTo(b.x-dir*(b.r+8),b.y-b.r*0.5+i*b.r*0.5); ctx.lineTo(b.x-dir*(b.r+40+i*10),b.y-b.r*0.5+i*b.r*0.5); ctx.stroke(); } } } }; })(drawMechFront);

// 상자 놓기: 5200쯤 달릴 때마다 하나(셋에서 다섯). 세 번에 두 번은 달리다 스치면 열리는 낮은 상자
function placeBoxes(){ if(!LV||LV.boss||LV.bonus||(LV.id==='play'||LV.id==='tut')) return; const x0=(LV.start||400)+1100, x1=(LV.exit||LEN)-900, all=()=>waxes.filter(o=>o.alive&&o.type==='ibox'), want=clamp(Math.round((x1-x0)/5200),3,5);
  const pitAt=x=>(typeof PITS!=='undefined')&&PITS.some(P=>x>P.a-250&&x<P.b+250), step=(x1-x0)/want; let put=all().length;
  for(let i=0;i<want&&put<want;i++){ const mid=x0+step*(i+0.5); if(all().some(o=>Math.abs(o.x-mid)<step*0.45)) continue;
    for(const d of [0,0.12,-0.12,0.24,-0.24,0.36,-0.36,0.46,-0.46]){ const x=mid+d*step, up=i%3===1?165:78;
      if(pitAt(x)||onRideWay(x-60,x+60)||rockNear(x,150,240)||waxes.some(o=>o.alive&&Math.abs(o.x-x)<(o.type==='soldier'?230:130)+(o.w||0)/2)||returnSpots().some(s=>Math.abs(s.x-x)<160)) continue; itemBox(x,up); put++; break; } } }
startLevel=(function(_s){ return function(id){ const r=_s.apply(this,arguments); try{ placeBoxes(); }catch(e){ console.log(e); } return r; }; })(startLevel);
// 날개를 단 동안에는 공을 톡 쳐도 껍질이 터지지 않는다(날아가려고 누른 손이 공 근처일 수 있다)
startSelfBurst=(function(_f){ return function(){ if(ITEM.act&&ITEM.act.wing) return; return _f.apply(this,arguments); }; })(startSelfBurst);
ITEMS.push({k:'ibox',n:IL2('Gift Wakppu Ball','선물 왁뿌볼'),d:IL2('Crack it open!','톡 깨면 선물이 나와!'),f:()=>waxes.filter(o=>o.alive&&o.type==='ibox').map(o=>({x:o.x,y:o.y,r:52}))});

// 왕 찐빵은 무적이 아니다: 맞으면 다치는 대신 도로 작아진다(버섯처럼). 무적은 피버뿐이다
hurtShell=(function(_h){ return function(nx,ix,iy){ const b=ball; if(!puActive('giant')||damageImmune(b)) return _h.apply(this,arguments); delete ITEM.act.giant; b.inv=1.1; b.vx=(nx||1)*320; b.vy=-360; sndPop(5); vib([20,20,30]); shake=Math.max(shake,8); setFace('dizzy',0.9); for(let i=0;i<14;i++){ const a=i/14*TAU; parts.push({x:b.x+Math.cos(a)*b.r,y:b.y+Math.sin(a)*b.r,vx:Math.cos(a)*260,vy:Math.sin(a)*260,life:0.45,max:0.45,col:'#ffb3c6',size:rnd(5,9)}); } }; })(hurtShell);
