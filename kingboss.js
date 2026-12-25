// ════════ 최종 결전: 큰 초 대왕 ════════
// 이 싸움의 무기는 '꾹 누르기' 하나다. 친구를 바꾸는 샘도 발사대도 없다. 어느 친구로 와도 같은 방법으로 이긴다.
//  1막 돌진: 달려오는 길목의 땅을 꾹 눌러 두면 발이 빠져 고꾸라진다
//  2막 불길: 땅을 깊이 눌러 움푹한 곳에 숨으면 불길이 머리 위로 지나간다. 내뿜고 나면 숨이 차서 헐떡인다
//  3막 내려찍기: 그림자 아래를 꾹 눌러 대왕을 땅으로 받아 내고, 손을 떼면 땅이 튕겨 하늘로 날려 버린다
//  결판: 친구들이 다 함께 꾹 눌러 왁스 덩이를 밀어내고, 놓는 순간 한 덩어리로 날아가 갑옷을 깬다
// 눌러서 막지 못해도 공격 뒤에는 짧은 틈이 늘 생긴다(벽에 부딪힘, 헐떡임, 땅에 박힘). 잘 눌러 만든 틈은 더 길고, 한 번에 두 겹이 깨진다.
'use strict';
const KING={dent:30,lo:1120,hi:3680,charge:560,reach:860};
Object.assign(I18N.ko,{k5Trip:'달려온다! 앞쪽 땅을 꾹 눌러 발을 빠뜨려!',k5Hit:'지금이야! 들이받아!',k5Fire:'땅을 꾹 눌러 움푹한 곳에 숨어!',k5Catch:'그림자 아래를 꾹 눌러 받아 내!',k5Toss:'지금 놓아! 하늘로 날려 버려!',k5Hold:'다 함께 꾹! 누르고 있어!',k5Go:'지금 놓아!!',k5Wow:'걸렸다!'});
Object.assign(I18N.en,{k5Trip:'Here it comes! Press the ground ahead to trip it!',k5Hit:'Now! Ram it!',k5Fire:'Press the ground and hide in the dent!',k5Catch:'Press under the shadow and catch it!',k5Toss:'Let go! Fling it to the sky!',k5Hold:'All together, keep pressing!',k5Go:'LET GO!!',k5Wow:'Gotcha!'});
Object.assign(LEVELS.b5.story,{start:{en:['The Great Candle King!'],ko:['큰 초 대왕이다!']},tip:{en:['Your weapon is the ground. Press it!'],ko:['우리의 무기는 땅이야. 꾹 눌러!']},
  fire:{en:['Its armor cracked! Now it breathes fire!'],ko:['갑옷에 금이 갔어! 이제 불을 뿜는다!']},leap:{en:['It is going to jump on us!'],ko:['뛰어올라 내려찍으려나 봐!']},clash:{en:['This is it. All together!'],ko:['마지막이야. 다 함께!']}});
// 지금 이 자리의 땅이 얼마나 눌려 있는지. 손가락이 근처를 누르고 있을 때만 센다
function dentAt(x){ const i=clamp(Math.round(x/DX),0,N-1); return Math.max(d[i]||0,d[Math.max(0,i-2)]||0,d[Math.min(N-1,i+2)]||0); }
function pressAt(x,w){ return !!press&&Math.abs(press.wx-x)<w&&dentAt(x)>KING.dent; }
function kingHurt(dir,x,y){ if(state==='shell'){ if(ball.inv<=0&&!damageImmune(ball)) hurtShell(dir,x,y); } else if(state==='flesh') for(const q of drops) if(q.inv<=0){ hurtFlesh(q,dir); break; } }
function kingRoar(v){ if(!AC) return; const t=AC.currentTime; tone(t,0.9*v,'sawtooth',92,44,0.2*v); tone(t+0.03,0.8*v,'square',61,34,0.11*v); noise(t,0.9*v,'lowpass',520,1.2,0.42*v); noise(t+0.1,0.6*v,'bandpass',1400,0.7,0.12*v); }
function kingWhoosh(l){ if(!AC) return; const t=AC.currentTime, f=noise(t,l,'bandpass',500,0.8,0.34); if(f) f.frequency.exponentialRampToValueAtTime(1700,t+l*0.7); }
bpRedef('b5',M=>{ for(const x of [360,1450,2500,3550]) spring(x); GL(700,1000,3); GL(3300,3600,3);
  const cx=1500, o=bpPart({round:false,x:cx,y:gY(cx)-KH/2,w:220,h:KH,hp:8,col:'#f2c188'});
  const B={o,cx,phase:'fight',ph:'sky',t:0,dir:-1,off:0,vy:0,fy:gY(cx)-1300,lean:0,sq:0,mouth:0,fl:1,n:0,down:0,flip:0,hands:{l:{x:-190,y:-150,rot:0},r:{x:190,y:-150,rot:0}},shellCol:'#e8b47c',meter:0,small:0,face:{x:cx,y:0,r:120},
    left(){ return [B.phase==='fight'?Math.max(0,o.hp)+1:B.phase==='clash'?1:0,9]; },
    act(){ return o.hp>=5?1:o.hp>=3?2:3; },
    hint(){ if(B.phase==='clash') return B.meter>=1?'k5Go':'k5Hold'; if(B.phase!=='fight') return null; if(B.ph==='down') return 'k5Hit'; if(B.ph==='chargeW'||B.ph==='charge') return 'k5Trip'; if(B.ph==='fireW'||B.ph==='fire') return 'k5Fire'; if(B.ph==='caught') return 'k5Toss'; if(B.ph==='up'||B.ph==='aim'||B.ph==='drop') return 'k5Catch'; return null; },
    go(ph){ B.ph=ph; B.t=0; },
    open(win,why,big){ B.go('down'); B.down=win; B.why=why; B.big=!!big; if(big) kingWow(B); bpWin(win); if(AC) bell(9,AC.currentTime,0.1); },
    next(){ const a=B.act(), L=a===1?['charge','lob','charge']:a===2?['fire','charge','fire','lob']:['leap','leap','fire'], k=L[B.n++%L.length]; if(k==='charge'){ B.dir=Math.sign(focus().x-o.x)||1; B.go('chargeW'); bpTele(1); kingRoar(0.6); } else if(k==='fire'){ B.dir=Math.sign(focus().x-o.x)||1; B.go('fireW'); bpTele(1.15); kingWhoosh(1.1); if(!stage.seen.fire) kingSay('fire'); } else if(k==='leap'){ B.go('leapW'); bpTele(0.65); if(!stage.seen.leap) kingSay('leap'); } else { B.go('lob'); B.shot=0; bpTele(0.6); } },
    step(dt){ B.t+=dt; if(B.phase==='fight') kingFight(B,dt); else if(B.phase==='clash') kingClash(B,dt); else kingEnd(B,dt); kingPose(B,dt); B.face.x=o.x; B.face.y=B.fy-210*(1-B.small*0.5); },
    draw(){ kingDraw(B); }};
  o.markState=()=>B.phase==='fight'&&B.ph==='down'?'ok':B.phase==='fight'&&(B.ph==='charge'||B.ph==='drop')?'hurt':'guard';
  o.can=J=>B.phase!=='fight'?'guard':B.ph==='down'?(J>190?'ok':'weak'):(B.ph==='charge'||B.ph==='drop')?'hurt':'guard';
  o.onHit=(b,h)=>{ if(B.phase!=='fight') return 'done'; const J=bpJ(b,h), away=Math.sign(b.x-o.x)||1;
    if(B.ph==='down'&&J>190){ const a0=B.act(); o.hp=Math.max(0,o.hp-(B.big?2:1)); bpCrack(B,o,b,h); if(B.big){ bossHit(B,b.x,b.y,true); } if(B.act()!==a0&&o.hp>0){ B.turn=true; for(let i=0;i<3;i++) shardsCircle(o.x+(i-1)*80,B.fy-140-(i%2)*60,42,'#a4523f',o.x,B.fy-140,rnd(-260,260),-rnd(260,480)); sndCrack(2,0.8); confetti(18); }
      solid(b,h,0.7); b.vy=Math.min(b.vy,-540); b.vx=away*460; b.inv=Math.max(b.inv,0.6); if(o.hp<=0) kingToClash(B); else { B.kick=-away*300; B.go('hurt'); kingRoar(0.5); } return 'done'; }
    if(B.ph==='charge'||B.ph==='drop') return bpOuch(b,h); if(B.ph==='caught'||B.ph==='flung'||B.ph==='trip'||B.ph==='hurt'){ solid(b,h,0.4); return 'done'; }
    nope(b,h); o.flash=1; return 'done'; };
  B.lump=true; MECH.boss=B; });
function kingWow(B){ const f=focus(); sparkle(f.x,f.y-20,12); combo=(comboT>0?combo+1:1); comboT=2; bubble(tr('k5Wow'),1.1); if(AC){ const t=AC.currentTime; [0,4,7,12].forEach((n,i)=>bell(n+5,t+i*0.05,0.12)); } }
function kingLand(B,power){ shake=Math.max(shake,16); sndThud(1); kingDust(B.o.x,18); vib([30,20,50]); if(power) shockwave(B.o.x,power); }
function kingDust(x,n){ puff(x-90,gY(x-90),n,'rgba(255,240,214,.9)',300,0.6,12,160); puff(x+90,gY(x+90),n,'rgba(255,240,214,.9)',300,0.6,12,160); }
function kingFight(B,dt){ const o=B.o, f=focus(), gy=gY(o.x), dx=f.x-o.x, rest=B.act()===3?0.55:0.85; const ground=()=>{ B.fy+=(gY(o.x)+B.off-B.fy)*Math.min(1,dt*16); };
  if(B.ph==='sky'){ B.vy+=G*dt; B.fy+=B.vy*dt; if(B.fy>=gy){ B.fy=gy; B.vy=0; kingLand(B); B.go('roar'); kingRoar(1); story('tip'); } }
  else if(B.ph==='roar'){ ground(); if(B.t<0.9){ shake=Math.max(shake,5); if(state==='shell'&&ball.on&&Math.abs(dx)<700) ball.vx+=Math.sign(dx||1)*520*dt; } if(B.t>1.25) B.go('idle'); }
  else if(B.ph==='idle'){ B.off*=1-Math.min(1,dt*8); ground(); B.dir=Math.sign(dx)||B.dir; const want=Math.abs(dx)<430?-B.dir:Math.abs(dx)>640?B.dir:0; o.x=clamp(o.x+want*140*dt,KING.lo,KING.hi); if(B.t>rest) B.next(); }
  else if(B.ph==='chargeW'){ ground(); if(B.t<0.7) B.dir=Math.sign(dx)||B.dir; if(B.t>1){ B.go('charge'); B.stepT=0; } }
  else if(B.ph==='charge'){ o.x+=B.dir*(KING.charge+(8-o.hp)*18)*Math.min(1,0.4+B.t*2)*dt; ground(); B.stepT-=dt; if(B.stepT<=0){ B.stepT=0.24; sndThud(0.8); shake=Math.max(shake,5); puff(o.x-B.dir*80,gy,5,'rgba(255,240,214,.85)',160,0.4,9,120); }
    // 앞발이 닿는 자리의 땅이 눌려 있으면 고꾸라진다
    const foot=o.x+B.dir*70; if(pressAt(foot,190)||pressAt(o.x+B.dir*20,190)){ B.go('trip'); B.x0=o.x; sndGoo(1); sndBoing(1); if(state==='shell'){ ball.inv=Math.max(ball.inv,1); if(Math.abs(ball.x-o.x)<190){ ball.vx=(Math.sign(ball.x-o.x)||B.dir)*420; ball.vy=Math.min(ball.vy,-260); } } combo=(comboT>0?combo+1:1); comboT=2; }
    else if((B.dir<0&&o.x<=KING.lo)||(B.dir>0&&o.x>=KING.hi)||B.t>2.6){ o.x=clamp(o.x,KING.lo,KING.hi); kingLand(B); B.open(2.3,'wall'); } }
  else if(B.ph==='trip'){ B.off+=(46-B.off)*Math.min(1,dt*10); ground(); o.x=B.x0+B.dir*40*Math.min(1,B.t/0.4); if(B.t>0.5){ kingLand(B); B.open(3.4,'trip',true); } }
  else if(B.ph==='down'){ if(B.why==='flung'){ B.off=0; } ground(); if(B.t>B.down){ kingUp(B); B.go('idle'); } }
  else if(B.ph==='hurt'){ B.kick*=Math.exp(-3*dt); o.x=clamp(o.x+B.kick*dt,KING.lo,KING.hi); B.off*=Math.exp(-8*dt); ground(); if(B.t>0.75){ kingUp(B); if(B.turn){ B.turn=false; B.go('roar'); kingRoar(1); B.n=0; } else B.go('idle'); } }
  else if(B.ph==='lob'){ ground(); B.dir=Math.sign(dx)||B.dir; const n=B.act()===1?2:3; if(B.t>0.6+B.shot*0.42&&B.shot<n){ const T0=1.05, sx=o.x+B.dir*70, sy=B.fy-300, tx=f.x+(B.shot-(n-1)/2)*170, vx=clamp((tx-sx)/T0,-620,620), vy=(gY(clamp(tx,0,LEN))-sy)/T0-450*T0; shoot(sx,sy,vx,vy,'blob'); B.shot++; B.sq=0.08; } if(B.t>0.9+n*0.42) B.go('idle'); }
  else if(B.ph==='fireW'){ ground(); if(B.t<0.8) B.dir=Math.sign(dx)||B.dir; if(B.t>1.15){ B.go('fire'); kingWhoosh(1.3); kingRoar(0.7); } }
  else if(B.ph==='fire'){ ground(); shake=Math.max(shake,3); const len=KING.reach*Math.min(1,B.t/0.3), ax=dx*B.dir; if(B.t<1.35&&ax>60&&ax<len+90){ const low=dentAt(f.x)>KING.dent, high=f.y<gY(f.x)-150; if(!low&&!high){ window.LASTHIT={k:'fire',t:T}; kingHurt(B.dir,f.x-B.dir*20,f.y); } else if(low&&!B.hid){ B.hid=true; } }
    if(B.t>1.35){ const hid=B.hid; B.hid=false; B.open(2.8,'pant',hid); } }
  else if(B.ph==='leapW'){ ground(); if(B.t>0.65){ B.go('up'); B.vy=-2500; sndBoing(1); kingDust(o.x,14); } }
  else if(B.ph==='up'){ B.fy+=B.vy*dt; o.x+=clamp(f.x-o.x,-900*dt,900*dt); if(B.t>0.75){ B.go('aim'); B.tx=clamp(f.x,KING.lo-200,KING.hi+200); bpTele(1.15); } }
  // 그림자가 따라오다가 멈춘 뒤에 떨어진다
  else if(B.ph==='aim'){ if(B.t<0.55) B.tx+=clamp(f.x-B.tx,-520*dt,520*dt); B.tx=clamp(B.tx,KING.lo-200,KING.hi+200); o.x=B.tx; B.fy=gy-1700; if(B.t>1.15){ B.go('drop'); B.vy=1500; kingWhoosh(0.4); } }
  else if(B.ph==='drop'){ B.vy+=G*2*dt; B.fy+=B.vy*dt; if(B.fy>=gY(o.x)-30){ if(pressAt(o.x,210)){ B.go('caught'); B.fy=gY(o.x); sndGoo(1); sndBoing(1); shake=Math.max(shake,10); vib([20,10,40]);
        if(state==='shell'){ ball.inv=Math.max(ball.inv,1.6); if(Math.abs(ball.x-o.x)<170){ ball.vx=(Math.sign(ball.x-o.x)||1)*380; ball.vy=-420; } } else for(const q of drops) q.inv=Math.max(q.inv,1.4); }
      else { B.fy=gY(o.x); kingLand(B,230); B.off=34; B.open(2,'stuck'); } } }
  else if(B.ph==='caught'){ B.off=0; B.fy=gY(o.x)+20; B.sq=0.12+0.04*Math.sin(B.t*30);
    // 손을 떼면 눌렸던 땅이 튕겨 올린다. 오래 붙들고 있어도 땅이 못 버티고 튕긴다
    if((!press&&B.t>0.08)||B.t>2.4){ B.go('flung'); B.vy=-1750; B.spin=0; sndPong(1); sndBoing(1); kingDust(o.x,16); bursts.push({x:o.x,y:gY(o.x),t:0,r:240,ring:true,gold:true}); shake=Math.max(shake,14); sndTinkle(); say('yahoo',true); combo=(comboT>0?combo+1:1); comboT=2; } }
  else if(B.ph==='flung'){ B.vy+=G*0.9*dt; B.fy+=B.vy*dt; B.spin+=dt; B.flip+=(Math.PI*3-B.flip)*Math.min(1,dt*2.4); if(B.vy>0&&B.fy>=gY(o.x)){ B.fy=gY(o.x); B.flip=Math.PI; kingLand(B); B.open(3.8,'flung',true); } }
  if(B.ph!=='trip'&&B.ph!=='down'&&B.ph!=='hurt'&&B.ph!=='caught') B.off*=Math.exp(-6*dt);
  const tall=B.why==='flung'&&B.ph==='down'?KH*0.9:KH; o.h=tall; o.y=B.fy-tall/2; o.harm=B.ph==='charge'||B.ph==='drop'; }
function kingUp(B){ if(B.flip){ B.flip=0; kingDust(B.o.x,8); } B.why=null; }
// ───────── 결판: 다 함께 꾹
// 지난 안내가 밀려 있으면 지우고 지금 할 말을 바로 한다
function kingSay(k){ capQ=[]; capNext(true); story(k); }
function kingToClash(B){ const o=B.o; bossHit(B,o.x,B.fy-180,true); B.phase='clash'; B.go('back'); B.flip=0; B.off=0; B.why=null; B.meter=0; o.harm=false; PROJ.length=0; if(press) cancelPress(); B.side=Math.sign(ball.x-o.x)||-1; const mid=clamp(o.x,1700,3000); B.kx=mid; B.bx=mid+B.side*470; slowT=Math.max(slowT,0.7); kingSay('clash'); if(state==='flesh') toShell(focus().x,Math.max(8,curSize())); }
function kingClash(B,dt){ const o=B.o; if(state==='flesh') toShell(B.bx,Math.max(8,curSize())); if(state!=='shell') return;
  o.x+=(B.kx-o.x)*Math.min(1,dt*4); B.fy+=(gY(o.x)-B.fy)*Math.min(1,dt*10); o.y=B.fy-KH/2; B.dir=B.side; ball.inv=Math.max(ball.inv,0.5); ball.cracks=Math.min(ball.cracks,Math.max(0,shellMax()-1));
  if(B.ph==='back'){ ball.x+=(B.bx-ball.x)*Math.min(1,dt*3.2); ball.vx*=1-Math.min(1,dt*5); if(B.t>1.3){ B.go('hold'); B.pal=0; kingRoar(0.9); shake=Math.max(shake,8); } return; }
  if(B.ph==='hold'){ ball.x+=(B.bx-ball.x)*Math.min(1,dt*9); ball.vx=0; B.pal=Math.min(1,(B.pal||0)+dt*1.6); const on=!!press; if(on) B.held=true;
    B.meter=clamp(B.meter+(on?0.4:-0.16)*dt,0,1); shake=Math.max(shake,1.5+B.meter*3.5); if(on){ B.tk=(B.tk||0)-dt; if(B.tk<=0){ B.tk=0.22-0.1*B.meter; if(AC) bell(Math.round(B.meter*12),AC.currentTime,0.09); vib(6+B.meter*14); } }
    if(B.meter>=1&&!B.full){ B.full=true; if(AC){ const t=AC.currentTime; [0,4,7,12].forEach((n,i)=>bell(n+4,t+i*0.05,0.14)); } say('strain',true); }
    if(B.full&&on) B.meter=1; if(B.full&&!on){ B.go('fly'); B.x0=ball.x; B.y0=ball.y; sndPong(1); sndBoing(1); say('yahoo',true); shake=Math.max(shake,12); } return; }
  if(B.ph==='fly'){ const k=Math.min(1,B.t/0.55), e=k*k; ball.x=lerp(B.x0,o.x,e); ball.y=lerp(B.y0,B.fy-190,e)-Math.sin(k*Math.PI)*190; ball.vx=ball.vy=0; ball.ang+=dt*20; sparkle(ball.x,ball.y,2); if(k>=1) kingBreak(B); } }
function kingBreak(B){ const o=B.o; for(let i=0;i<9;i++) shardsCircle(o.x+rnd(-100,100),B.fy-rnd(40,320),rnd(34,56),['#f2c188','#a4523f','#fff0cc'][i%3],o.x,B.fy-160,rnd(-520,520),-rnd(260,760)); confetti(80); bursts.push({x:o.x,y:B.fy-170,t:0,r:420,ring:true,gold:true}); bursts.push({x:o.x,y:B.fy-170,t:0,r:260,ring:true}); sparkle(o.x,B.fy-180,46); sndBurst(); sndCrack(2,0.7); sndTinkle(); vib([60,30,120]); stop(0.22); shake=Math.max(shake,24); slowT=Math.max(slowT,1.1); B.flash=1;
  ball.vx=-B.side*0+B.side*300; ball.vy=-640; o.alive=false; B.cx=o.x; B.phase='wick'; B.go('calm'); kingCalm(); kingSay('wick'); }
function kingCalm(){ RAGE.on=false; if(typeof bgm!=='undefined'&&bgm&&bgm.src&&AC) bgm.src.playbackRate.setTargetAtTime(1,AC.currentTime,0.3); if(AC&&mus) mus.gain.setTargetAtTime(0.22,AC.currentTime,0.6); }
// ───────── 왁스가 다 깨지고 남은 것은 작은 초와 꺼져 가는 불꽃
function kingEnd(B,dt){ const f=focus(); B.small+=(1-B.small)*Math.min(1,dt*2.6); B.fy+=(gY(B.cx)-B.fy)*Math.min(1,dt*8); B.o.x=B.cx;
  if(B.phase==='wick'){ if(B.t>4.2&&!B.saidWhy){ B.saidWhy=true; story('why'); } if(B.t>9){ B.phase='wait'; story('tap'); LV.tap=[0,1e9]; stats.scattered=false; } }
  // 마지막 겹을 터뜨려 깼다면 이미 쓴 샘에 의존하지 않고 마지막 입력을 준비한다
  if(B.phase==='wait'&&state==='flesh') toShell(f.x,curSize());
  if((B.phase==='wick'||B.phase==='wait')&&state==='shell'){ const s=Math.sign(ball.x-B.cx)||1, q=ball.x-B.cx; if(Math.abs(q)<190) ball.vx+=s*900*dt; else if(Math.abs(q)>330) ball.vx+=(-s*clamp((Math.abs(q)-330)*2,0,420)-ball.vx)*Math.min(1,dt*3); }
  if(B.phase==='name'){ B.nameT=(B.nameT||0)+dt; if(B.nameT>4.6) startEnding(B); }
  if(B.shard){ const s=B.shard, q=candleTip(B); s.t+=dt; const k=Math.min(1,s.t/0.9), e=k*k*(3-2*k); s.x=lerp(s.x0,q.x,e); s.y=lerp(s.y0,q.y,e)-Math.sin(k*Math.PI)*260; if(k>=1){ B.shard=null; finaleName(B); } } }
function candleTip(B){ return {x:B.cx,y:(B.small!=null?B.fy:gY(B.cx))-178}; }
// 화낼 때까지의 시계는 결판이 시작되면 멈춘다
stepMech=(function(_s){ return function(dt){ const B=MECH.boss; if(LV&&LV.id==='b5'&&B&&B.phase&&B.phase!=='fight'){ RAGE.t0+=dt; if(RAGE.on&&left5()<=0) RAGE.t0=T-RAGE_AT.b5-RAGE.lose*0.3; } return _s(dt); }; })(stepMech);
function left5(){ return rageLeft()+RAGE.lose; }
rageFace=(function(_f){ return function(B){ return B&&B.face&&LV&&LV.id==='b5'?(B.phase==='fight'?B.face:null):_f(B); }; })(rageFace);

// ───────── 자세: 상태마다 기울기, 입, 손, 불꽃의 목표를 정하고 부드럽게 따라간다
function kingPose(B,dt){ const p=B.ph, t=B.t, dr=B.dir, P={lean:0,mouth:0.12,fl:1,l:[-190,-150+Math.sin(T*2.4)*12,0,0],r:[190,-150+Math.cos(T*2.4)*12,0,0],mood:'angry',wind:0};
  if(B.phase==='clash'){ P.lean=B.side*(0.1+0.1*(1-B.meter)); P.mouth=0.8; P.mood='roar'; P.fl=1.15; const u=B.side; P.l=[u*150-40,-210,u*1.3,0]; P.r=[u*150+50,-140,u*1.3,0]; if(p==='fly'){ P.mood='shock'; P.lean=-B.side*0.2; } if(p==='back'){ P.mood='dizzy'; P.lean=-B.side*0.12; } }
  else if(B.phase!=='fight'){ P.fl=B.phase==='name'||B.phase==='ending'?1.5:B.phase==='wait'?0.24:0.3; P.mood=B.phase==='name'||B.phase==='ending'?'happy':'sad'; }
  else if(p==='sky'){ P.mouth=1; P.mood='roar'; P.l=[-210,-330,0.4,1]; P.r=[210,-330,-0.4,1]; }
  else if(p==='roar'){ P.mouth=1; P.mood='roar'; P.fl=1.5; P.lean=-dr*0.1; P.l=[-230,-270+Math.sin(T*40)*4,-0.5,0]; P.r=[230,-270+Math.cos(T*40)*4,0.5,0]; }
  else if(p==='chargeW'){ P.lean=-dr*0.2*Math.min(1,t*1.4); P.mouth=0.6; P.fl=1.25; P.l=[-170-dr*40,-90,0,1]; P.r=[170-dr*40,-90,0,1]; }
  else if(p==='charge'){ P.lean=dr*0.24; P.mouth=0.9; P.mood='roar'; P.wind=-dr*0.5; P.fl=1.3; const s=Math.sin(t*13); P.l=[dr*130-60+s*60,-140-s*20,dr*0.4,1]; P.r=[dr*130+60-s*60,-140+s*20,dr*0.4,1]; }
  else if(p==='trip'){ P.lean=dr*0.5; P.mouth=0.9; P.mood='shock'; const s=Math.sin(t*40)*50; P.l=[-200,-260+s,-1,0]; P.r=[200,-260-s,1,0]; }
  else if(p==='down'){ P.mood=B.why==='pant'?'dizzy':'dizzy'; P.mouth=B.why==='pant'?0.5+0.3*Math.sin(T*9):0.3; P.fl=B.why==='pant'?0.35:0.55; P.lean=B.why==='trip'?dr*0.34+Math.sin(T*3)*0.03:Math.sin(T*3)*0.08; P.l=[-150,-30,0,1]; P.r=[150,-30,0,1]; if(B.why==='flung'){ P.mood='shock'; P.lean=Math.sin(T*9)*0.05; P.l=[-190,-60+Math.sin(T*12)*26,0.6,0]; P.r=[190,-60-Math.sin(T*12)*26,-0.6,0]; P.fl=0.2; } }
  else if(p==='hurt'){ P.mood='shock'; P.lean=Math.sign(B.kick||1)*0.22; P.mouth=0.7; P.l=[-210,-230,-0.8,0]; P.r=[210,-230,0.8,0]; }
  else if(p==='lob'){ const s=Math.sin(Math.min(1,t/0.6)*Math.PI/2); P.mouth=0.4; const y=-330*s-60; if(dr>0){ P.r=[90,y,0.3,0]; } else P.l=[-90,y,-0.3,0]; }
  else if(p==='fireW'){ P.lean=-dr*0.26*Math.min(1,t); P.mouth=0.25+0.75*Math.min(1,t); P.fl=1+0.8*Math.min(1,t); P.l=[-160,-60,0,1]; P.r=[160,-60,0,1]; }
  else if(p==='fire'){ P.lean=dr*0.3; P.mouth=1; P.mood='roar'; P.fl=0.9-0.3*Math.min(1,t); P.wind=-dr*0.4; P.l=[-170,-40,0,1]; P.r=[170,-40,0,1]; }
  else if(p==='leapW'){ P.mouth=0.5; P.l=[-170,-40,0,1]; P.r=[170,-40,0,1]; }
  else if(p==='up'||p==='aim'||p==='drop'){ P.mouth=0.9; P.mood='roar'; P.l=[-150,-10,0,1]; P.r=[150,-10,0,1]; P.fl=1.4; }
  else if(p==='caught'||p==='flung'){ P.mood='shock'; P.mouth=0.9; const s=Math.sin(T*30)*30; P.l=[-200,-260+s,-0.8,0]; P.r=[200,-260-s,0.8,0]; }
  const k=Math.min(1,dt*(p==='trip'||p==='hurt'||p==='fire'?14:9)); for(const n of ['lean','mouth','fl']) B[n]+=(P[n]-B[n])*k; B.wind=(B.wind||0)+(P.wind-(B.wind||0))*k; const sq=p==='leapW'?0.16*Math.min(1,t/0.4):p==='down'&&t<0.3?0.12*(1-t/0.3):p==='caught'?B.sq:0; B.sq+=(sq-B.sq)*Math.min(1,dt*14); B.mood=P.mood;
  for(const [h,q] of [[B.hands.l,P.l],[B.hands.r,P.r]]){ h.x+=(q[0]-h.x)*k; h.y+=(q[1]-h.y)*k; h.rot+=(q[2]-h.rot)*k; h.fist=!!q[3]; } B.flash=Math.max(0,(B.flash||0)-dt*1.6); }
// ───────── 그리기
function kingPressMark(x,big){ const y=gY(x), p=(T*1.5)%1, dn=p<0.5?p*2:1; ctx.save(); ctx.translate(x,y); ctx.strokeStyle='rgba(255,214,90,'+(1-p)+')'; ctx.lineWidth=6; ctx.beginPath(); ctx.ellipse(0,4,40+p*70*(big||1),12+p*16,0,0,TAU); ctx.stroke(); ctx.translate(0,-58+dn*30); ctx.fillStyle='#fffaf2'; ctx.strokeStyle=M_INK; ctx.lineWidth=5; ctx.beginPath(); ctx.roundRect(-12,-50,24,64,12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-34,-84,68,48,20); ctx.fill(); ctx.stroke(); ctx.fillRect(-9.5,-48,19,24); ctx.lineWidth=3.5; for(const q of [-22,22]){ ctx.beginPath(); ctx.moveTo(q,-38); ctx.lineTo(q,-52); ctx.stroke(); } ctx.restore(); }
function kingDraw(B){ const o=B.o, p=B.ph, live=B.phase==='fight'||B.phase==='clash', gy=gY(o.x);
  if(B.phase==='fight'){
    // 떨어질 자리의 그림자
    if(p==='up'||p==='aim'||p==='drop'){ const k=p==='up'?0.2:p==='aim'?0.4+0.6*B.t/1.15:1; bpShadow(o.x,70+100*k,k); if(p!=='up') bpGlow(o.x,gy-6,90+40*k,k); }
    if(p==='fire'||p==='fireW'){ const k=p==='fire'?1:0, len=KING.reach; if(!k){ ctx.fillStyle='rgba(255,90,60,'+(0.16+0.12*Math.sin(T*18))+')'; ctx.beginPath(); for(let i=0;i<=20;i++){ const x=o.x+B.dir*(70+len*i/20); ctx.lineTo(x,gB(clamp(x,0,LEN))-120); } for(let i=20;i>=0;i--){ const x=o.x+B.dir*(70+len*i/20); ctx.lineTo(x,gB(clamp(x,0,LEN))+2); } ctx.fill(); } } }
  ctx.save(); if(live&&gy+B.off>gy+4){ ctx.beginPath(); ctx.moveTo(o.x-420,gy-1400); for(let x=o.x-420;x<=o.x+420;x+=20) ctx.lineTo(x,gY(clamp(x,0,LEN))+4); ctx.lineTo(o.x+420,gy-1400); ctx.closePath(); ctx.clip(); }
  const L=B.hands.l, R=B.hands.r, blink=B.ph==='down'&&B.t>B.down-0.7&&((T*12)|0)%2;
  if(live){ drawKing({x:o.x,y:B.fy,armor:3-B.act(),crack:clamp((8-o.hp)/7,0,1),lean:B.lean,sq:B.sq,mouth:B.mouth,fl:B.fl,wind:B.wind,mood:B.mood,flip:B.flip,lx:clamp((focus().x-o.x)/300,-1,1),ly:0.4,hl:L,hr:R}); if(blink){ ctx.strokeStyle='rgba(255,120,80,.8)'; ctx.lineWidth=6; ctx.beginPath(); ctx.ellipse(o.x,B.fy-170,150,190,0,0,TAU); ctx.stroke(); } }
  else { const s=lerp(0.9,0.5,B.small); drawKing({x:B.cx,y:B.fy,s,mood:B.mood,fl:B.fl*(B.phase==='name'||B.phase==='ending'?1.3:1),glow:B.phase==='name'?0.9:0.4,tear:B.phase==='wick'||B.phase==='wait',lx:clamp((focus().x-B.cx)/300,-1,1),sq:Math.sin(T*3)*0.02});
    if(B.lump){ const q=candleTip(B); ctx.fillStyle='#e8b47c'; ctx.strokeStyle=M_INK; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(q.x+22,q.y+18,17,0,TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle='rgba(255,200,90,'+(0.4+0.5*PULSE)+')'; ctx.setLineDash([5,6]); ctx.beginPath(); ctx.arc(q.x+22,q.y+18,27,0,TAU); ctx.stroke(); ctx.setLineDash([]); } }
  ctx.restore();
  if(p==='fire'&&B.phase==='fight') kingBreath(B);
  if(B.phase==='clash'&&B.ph!=='back') kingClashDraw(B);
  if(B.phase==='fight'&&(state==='shell'||state==='flesh')){ if(p==='chargeW'||p==='charge') kingPressMark(clamp(o.x+B.dir*(p==='charge'?230:290),60,LEN-60)); else if(p==='fireW') kingPressMark(focus().x); else if(p==='aim'||p==='drop') kingPressMark(o.x,1.4); }
  if(B.shard){ ctx.fillStyle='#fbefd9'; ctx.save(); ctx.translate(B.shard.x,B.shard.y); ctx.rotate(T*12); ctx.beginPath(); ctx.moveTo(-10,-6); ctx.lineTo(12,-4); ctx.lineTo(4,10); ctx.closePath(); ctx.fill(); ctx.restore(); } }
// 땅을 훑는 불길: 눌러 팬 자리는 건너뛰고 원래 땅 높이로 지나간다
function kingBreath(B){ const o=B.o, k=Math.min(1,B.t/0.3)*(B.t>1.15?Math.max(0,1-(B.t-1.15)/0.2):1), len=KING.reach*Math.min(1,B.t/0.3), n=26; ctx.save(); for(const [c,w] of [['rgba(232,65,47,.9)',1],['rgba(255,132,44,.95)',0.74],['rgba(255,205,80,.95)',0.48],['rgba(255,247,200,.95)',0.24]]){ ctx.fillStyle=c; ctx.beginPath(); const top=[], bot=[]; for(let i=0;i<=n;i++){ const u=i/n, x=o.x+B.dir*(76+len*u), by=gB(clamp(x,0,LEN)), cy=lerp(B.fy-160,by-54,Math.min(1,u*3.2)), h=(26+58*Math.min(1,u*2.4))*w*k*(1-Math.pow(u,6))*(1+0.16*Math.sin(u*26-T*34+w*4)); top.push([x,cy-h]); bot.push([x,Math.min(cy+h,by-2)]); } top.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); bot.reverse().forEach(q=>ctx.lineTo(q[0],q[1])); ctx.closePath(); ctx.fill(); } ctx.restore();
  if(Math.random()<0.6){ const u=Math.random(), x=o.x+B.dir*(90+len*u); parts.push({x,y:gB(clamp(x,0,LEN))-rnd(20,110),vx:B.dir*rnd(100,300),vy:-rnd(60,200),life:0.5,max:0.5,col:'#ffb93f',size:rnd(5,10),g:0}); } }
// 결판: 대왕의 왁스 덩이와 우리의 빛이 맞부딪친다. 누를수록 덩이가 대왕 쪽으로 밀린다
function kingClashDraw(B){ const o=B.o, u=B.side, kx=o.x+u*150, ky=B.fy-175, by=gB(clamp(B.bx,0,LEN))-40, m=B.meter, hit=lerp(0.2,0.84,m), px=lerp(B.bx,kx,hit), py=lerp(by,ky,hit)-10; if(B.ph==='fly') return; ctx.save(); ctx.lineCap='round';
  for(const [c,w] of [['rgba(232,65,47,.75)',74],['rgba(255,160,60,.9)',46],['#ffe9a8',18]]){ ctx.strokeStyle=c; ctx.lineWidth=w*(1+0.08*Math.sin(T*40)); ctx.beginPath(); ctx.moveTo(kx,ky); ctx.lineTo(px,py); ctx.stroke(); }
  const cols=['#8fdcc5','#ffd96e','#9ec4f2','#f6a9c5','#c6a7f3']; for(let i=0;i<5;i++){ const a=i-2; ctx.strokeStyle=cols[i]; ctx.lineWidth=(press?15:7)*(1+0.12*Math.sin(T*30+i)); ctx.beginPath(); ctx.moveTo(B.bx,by); ctx.quadraticCurveTo((B.bx+px)/2,(by+py)/2+a*34+Math.sin(T*12+i)*8,px,py); ctx.stroke(); }
  const r=58+Math.sin(T*26)*5+m*20, g=ctx.createRadialGradient(px,py,4,px,py,r*2); g.addColorStop(0,'#fffdf0'); g.addColorStop(0.3,'#ffe28a'); g.addColorStop(1,'rgba(255,150,70,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(px,py,r*2,0,TAU); ctx.fill();
  // 곁에서 함께 누르는 친구들
  const L=(PROG.comps||[]).concat('wakppu').filter((c,i,a)=>c!==COMPID&&a.indexOf(c)===i).slice(0,4), pk=B.pal||0; L.forEach((c,i)=>{ const x=B.bx+u*(64+i*56)+u*(1-pk)*500, y=gY(clamp(x,0,LEN))-26-(press?0:Math.abs(Math.sin(T*6+i))*12); relayFace(c,x,y-8,76,press?-u*0.22:0,press?0.14:0); });
  // 모으는 힘
  const w=240, bx=B.bx-w/2, y=by-190; ctx.fillStyle='rgba(255,252,244,.95)'; ctx.strokeStyle=M_INK; ctx.lineWidth=5; ctx.beginPath(); ctx.roundRect(bx,y,w,30,15); ctx.fill(); ctx.stroke(); if(m>0.02){ const mg=ctx.createLinearGradient(bx,0,bx+w,0); cols.forEach((c,i)=>mg.addColorStop(i/4,c)); ctx.fillStyle=mg; ctx.beginPath(); ctx.roundRect(bx+5,y+5,Math.max(20,(w-10)*m),20,10); ctx.fill(); } ctx.restore();
  if(!press&&!B.full) kingPressMark(B.bx-u*4,1.3); }
// 결전의 하늘: 가장자리가 어두워지고 대왕의 불빛이 번진다. 깨지는 순간은 하얗게, 이름을 찾으면 아침빛
drawMechScreen=(function(_d){ return function(){ const B=MECH.boss; if(!titleOn&&LV&&LV.id==='b5'&&B&&B.phase&&!MECH.ending){ const live=B.phase==='fight'||B.phase==='clash', k=live?1:1-B.small; ctx.save(); if(k>0.02){ const p=w2s(B.o.x,B.fy-240), g=ctx.createRadialGradient(p[0],p[1],H*0.2,p[0],p[1],W*0.8); g.addColorStop(0,'rgba(255,130,50,'+(0.05*k)+')'); g.addColorStop(0.5,'rgba(80,24,70,'+(0.04*k)+')'); g.addColorStop(1,'rgba(38,14,54,'+(0.34*k)+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
    if(B.phase==='name'){ const a=Math.min(1,(B.nameT||0)/3), g=ctx.createLinearGradient(0,H,0,0); g.addColorStop(0,'rgba(255,214,130,'+(0.42*a)+')'); g.addColorStop(1,'rgba(255,170,150,'+(0.22*a)+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
    if(B.flash>0){ ctx.fillStyle='rgba(255,252,236,'+Math.min(1,B.flash)+')'; ctx.fillRect(0,0,W,H); } ctx.restore(); } return _d.apply(this,arguments); }; })(drawMechScreen);
// 카메라: 대왕과 주인공이 함께 들어오도록 물러난다. 하늘로 뛰어오른 동안은 그림자를 본다
chaseCam=(function(_c){ return function(dt,f){ _c(dt,f); const B=MECH.boss; if(titleOn||!LV||LV.id!=='b5'||!B||!B.phase||!['fight','clash','wick'].includes(B.phase)||state==='respawn'||stage.cleared) return;
  const gap=Math.min(1050,Math.abs(B.o.x-f.x)), z=clamp(Math.min(W/(S*(gap+560)),H/(S*(B.phase==='wick'?420:620))),0.5,B.phase==='wick'?1.15:0.86), k=Math.min(1,dt*3); cam.z+=(z-cam.z)*k; const s=S*cam.z, mx=f.x+clamp(B.o.x-f.x,-1050,1050)*0.5, hw=W/2/s; cam.x+=(clamp(mx,hw+8,LEN-hw-8)-cam.x)*Math.min(1,dt*4.5); const gy=gY(clamp(f.x,0,LEN)); cam.y+=(gy-0.2*H/s-cam.y)*Math.min(1,dt*6); }; })(chaseCam);
// 결전의 하늘: 평소의 파스텔 하늘에 붉은 노을과 불티를 덮는다. 대왕이 화낼수록, 막이 넘어갈수록 짙어진다
drawBackdrop=(function(_d){ return function(k,hz){ _d.apply(this,arguments); const B=MECH.boss; if(titleOn||!LV||LV.id!=='b5'||!B||!B.phase) return; const a=(B.phase==='fight'||B.phase==='clash'?1:1-B.small)*(0.62+0.1*B.act()); if(a<0.02) return; ctx.save(); ctx.globalAlpha=Math.min(0.92,a); const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#2a1044'); g.addColorStop(0.5,'#8a2f55'); g.addColorStop(0.85,'#f0714a'); g.addColorStop(1,'#ffb25e'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); ctx.globalAlpha=a; for(let i=0;i<34;i++){ const p=(T*(0.06+0.09*hsh(i*3.7))+hsh(i))%1; ctx.fillStyle=i%3?'#ffc26a':'#ff8a4a'; ctx.globalAlpha=a*Math.sin(p*Math.PI)*0.8; ctx.beginPath(); ctx.arc(W*hsh(i*7.1)+Math.sin(T+i)*16,H*(1-p),1.2+2*hsh(i*2.9),0,TAU); ctx.fill(); } ctx.restore(); }; })(drawBackdrop);
// 안내 줄에서 '지금!'에 해당하는 말은 금빛으로(bossui.js)
const GOHINT=['b2Hit','b2Core','k5Hit','k5Toss','k5Go'];
// 결판 중에는 몸을 톡 쳐도 껍질이 터지지 않는다
startSelfBurst=(function(_f){ return function(){ const B=MECH.boss; if(LV&&LV.id==='b5'&&B&&B.phase==='clash') return; return _f.apply(this,arguments); }; })(startSelfBurst);
// QA: 싸움을 건너뛰고 마지막 한 번 앞으로
function kingToWait(){ const B=MECH.boss; B.o.alive=false; B.cx=B.o.x; B.phase='wick'; B.ph='calm'; B.small=1; B.fy=gY(B.cx); B.t=9; kingCalm(); }
