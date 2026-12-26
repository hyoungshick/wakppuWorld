// ════════ 최종 결전: 큰 초 대왕 ════════
// 이 싸움의 무기는 '꾹 누르기' 하나다. 친구를 바꾸는 샘도 발사대도 없다. 어느 친구로 와도 같은 방법으로 이긴다.
//  1막 돌진: 달려오는 길목의 땅을 꾹 눌러 두면 발이 빠져 고꾸라진다
//  2막 불길: 땅을 깊이 눌러 움푹한 곳에 숨으면 불길이 머리 위로 지나간다. 내뿜고 나면 숨이 차서 헐떡인다
//  3막 내려찍기: 그림자 아래를 꾹 눌러 대왕을 땅으로 받아 내고, 손을 떼면 땅이 튕겨 하늘로 날려 버린다
//  덮치기: 웅크렸다가 공중으로 뛰어 곧장 덮친다. 떨어질 자리를 눌러 받아 낼 수 있다
//  바닥 불: 불길, 던진 불덩이, 덮치기가 지나간 자리에 불이 붙는다. 싸움이 길어질수록 더 많이, 더 오래 탄다(kingHeat). 그 땅을 꾹 누르면 꺼진다
//  불길: 맞으면 한 방에 쓰러진다. 숨거나 뛰어넘어야 한다
//  결판: 마지막 한 방이 들어가면 그대로 이긴다. 대왕의 몸에서 빛이 새어 나오고 왕관의 초가 하나씩 튀다가 통째로 터진다(손댈 것은 없다. 친구마다 다르게 움직이던 '다 함께 꾹'은 없앴다)
//  마지막: 두꺼운 왁스 덩이 속에 작은 불꽃이 묻혀 있다. 세 번 들이받아 겉왁스를 깨면 이름이 풀려난다
// 눌러서 막지 못해도 공격 뒤에는 짧은 틈이 늘 생긴다(벽에 부딪힘, 헐떡임, 땅에 박힘). 잘 눌러 만든 틈은 더 길고, 한 번에 두 겹이 깨진다.
'use strict';
const KING={dent:30,lo:1120,hi:3680,charge:560,reach:1300,burn:4.2};
Object.assign(I18N.ko,{k5Trip:'달려온다! 앞쪽 땅을 꾹 눌러 발을 빠뜨려!',k5Hit:'지금이야! 들이받아!',k5Fire:'맞으면 끝장! 땅을 꾹 눌러 숨어!',k5Catch:'그림자 아래를 꾹 눌러 받아 내!',k5Toss:'지금 놓아! 하늘로 날려 버려!',k5Wow:'걸렸다!',k5Wax:'왁스를 들이받아 불꽃을 꺼내 줘!'});
Object.assign(I18N.en,{k5Trip:'Here it comes! Press the ground ahead to trip it!',k5Hit:'Now! Ram it!',k5Fire:'One hit and you are done! Press the ground and hide!',k5Catch:'Press under the shadow and catch it!',k5Toss:'Let go! Fling it to the sky!',k5Wow:'Gotcha!',k5Wax:'Ram the wax and free the little flame!'});
delete LEVELS.b5.story.tap;
Object.assign(LEVELS.b5.story,{start:{en:['The Great Candle King!'],ko:['큰 초 대왕이다!']},tip:{en:['Your weapon is the ground. Press it!'],ko:['우리의 무기는 땅이야. 꾹 눌러!']},
  fire:{en:['Its armor cracked! Now it breathes fire!'],ko:['갑옷에 금이 갔어! 이제 불을 뿜는다!']},leap:{en:['It is going to jump on us!'],ko:['뛰어올라 내려찍으려나 봐!']}});
// 지금 이 자리의 땅이 얼마나 눌려 있는지. 손가락이 근처를 누르고 있을 때만 센다
function dentAt(x){ const i=clamp(Math.round(x/DX),0,N-1); return Math.max(d[i]||0,d[Math.max(0,i-2)]||0,d[Math.min(N-1,i+2)]||0); }
function pressAt(x,w){ return !!press&&Math.abs(press.wx-x)<w&&dentAt(x)>KING.dent; }
function kingHurt(dir,x,y){ if(state==='shell'){ if(ball.inv<=0&&!damageImmune(ball)) hurtShell(dir,x,y); } else if(state==='flesh') for(const q of drops) if(q.inv<=0){ hurtFlesh(q,dir); break; } }
function kingRoar(v){ if(!AC) return; const t=AC.currentTime; tone(t,0.9*v,'sawtooth',92,44,0.2*v); tone(t+0.03,0.8*v,'square',61,34,0.11*v); noise(t,0.9*v,'lowpass',520,1.2,0.42*v); noise(t+0.1,0.6*v,'bandpass',1400,0.7,0.12*v); }
function kingWhoosh(l){ if(!AC) return; const t=AC.currentTime, f=noise(t,l,'bandpass',500,0.8,0.34); if(f) f.frequency.exponentialRampToValueAtTime(1700,t+l*0.7); }
bpRedef('b5',M=>{ for(const x of [360,1450,2500,3550]) spring(x); GL(700,1000,3); GL(3300,3600,3);
  const cx=1500, o=bpPart({round:false,x:cx,y:gY(cx)-KH/2,w:220,h:KH,hp:8,col:'#f2c188'});
  const B={o,cx,phase:'fight',ph:'sky',t:0,dir:-1,off:0,vy:0,fy:gY(cx)-1300,lean:0,sq:0,mouth:0,fl:1,n:0,down:0,flip:0,hands:{l:{x:-190,y:-150,rot:0},r:{x:190,y:-150,rot:0}},shellCol:'#e8b47c',burn:[],small:0,face:{x:cx,y:0,r:120},
    left(){ return [B.phase==='fight'?Math.max(0,o.hp)+1:B.phase==='clash'?1:0,9]; },
    act(){ return o.hp>=5?1:o.hp>=3?2:3; },
    hint(){ if(B.phase==='wick') return B.t>1.6?'k5Wax':null; if(B.phase!=='fight') return null; if(B.ph==='down') return 'k5Hit'; if(B.ph==='chargeW'||B.ph==='charge') return 'k5Trip'; if(B.ph==='fireW'||B.ph==='fire') return 'k5Fire'; if(B.ph==='caught') return 'k5Toss'; if(B.ph==='up'||B.ph==='aim'||B.ph==='drop'||B.ph==='pounceW'||B.ph==='pounce') return 'k5Catch'; return null; },
    go(ph){ B.ph=ph; B.t=0; },
    open(win,why,big){ B.go('down'); B.down=win; B.why=why; B.big=!!big; if(big) kingWow(B); bpWin(win); if(AC) bell(9,AC.currentTime,0.1); },
    next(){ const a=B.act(), L=a===1?['charge','lob','pounce','charge']:a===2?['fire','pounce','lob','charge','fire']:['leap','fire','lob','pounce','fire'], k=L[B.n++%L.length]; if(k==='charge'){ B.dir=Math.sign(focus().x-o.x)||1; B.go('chargeW'); bpTele(1); kingRoar(0.6); } else if(k==='fire'){ B.dir=Math.sign(focus().x-o.x)||1; B.go('fireW'); bpTele(1.15); kingWhoosh(1.1); if(!stage.seen.fire) kingSay('fire'); } else if(k==='pounce'){ B.go('pounceW'); bpTele(0.95); kingRoar(0.4); } else if(k==='leap'){ B.go('leapW'); bpTele(0.65); if(!stage.seen.leap) kingSay('leap'); } else { B.go('lob'); B.shot=0; bpTele(0.6); } },
    step(dt){ B.t+=dt; kingBurn(B,dt); if(B.phase==='fight') kingFight(B,dt); else if(B.phase==='clash') kingClash(B,dt); else kingEnd(B,dt); kingPose(B,dt); B.face.x=o.x; B.face.y=B.fy-210*(1-B.small*0.5); },
    draw(){ kingDraw(B); }};
  o.markState=()=>B.phase==='fight'&&B.ph==='down'?'ok':B.phase==='fight'&&(B.ph==='charge'||B.ph==='drop'||B.ph==='pounce')?'hurt':'guard';
  o.can=J=>B.phase!=='fight'?'guard':B.ph==='down'?(J>190?'ok':'weak'):(B.ph==='charge'||B.ph==='drop'||B.ph==='pounce')?'hurt':'guard';
  o.onHit=(b,h)=>{ if(B.phase!=='fight') return 'done'; const J=bpJ(b,h), away=Math.sign(b.x-o.x)||1;
    if(B.ph==='down'&&J>190){ const a0=B.act(); o.hp=Math.max(0,o.hp-(B.big?2:1)); bpCrack(B,o,b,h); if(B.big){ bossHit(B,b.x,b.y,true); } if(B.act()!==a0&&o.hp>0){ B.turn=true; for(let i=0;i<3;i++) shardsCircle(o.x+(i-1)*80,B.fy-140-(i%2)*60,42,'#a4523f',o.x,B.fy-140,rnd(-260,260),-rnd(260,480)); sndCrack(2,0.8); confetti(18); }
      solid(b,h,0.7); b.vy=Math.min(b.vy,-540); b.vx=away*460; b.inv=Math.max(b.inv,0.6); if(o.hp<=0) kingToClash(B); else { B.kick=-away*300; B.go('hurt'); kingRoar(0.5); } return 'done'; }
    if(B.ph==='charge'||B.ph==='drop'||B.ph==='pounce') return bpOuch(b,h); if(B.ph==='caught'||B.ph==='flung'||B.ph==='trip'||B.ph==='hurt'){ solid(b,h,0.4); return 'done'; }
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
  else if(B.ph==='lob'){ ground(); B.dir=Math.sign(dx)||B.dir; const n=(B.act()===1?2:3)+(kingHeat()>0.6?1:0); if(B.t>0.6+B.shot*0.42&&B.shot<n){ const T0=1.05, sx=o.x+B.dir*70, sy=B.fy-300, tx=f.x+(B.shot-(n-1)/2)*170, vx=clamp((tx-sx)/T0,-620,620), vy=(gY(clamp(tx,0,LEN))-sy)/T0-450*T0; shoot(sx,sy,vx,vy,'blob'); B.shot++; B.sq=0.08; } if(B.t>0.9+n*0.42) B.go('idle'); }
  else if(B.ph==='fireW'){ ground(); if(B.t<0.8) B.dir=Math.sign(dx)||B.dir; if(B.t>1.15){ B.go('fire'); kingWhoosh(2.1); kingRoar(0.7); } }
  else if(B.ph==='fire'){ ground(); shake=Math.max(shake,3); const len=KING.reach*Math.min(1,B.t/0.55), ax=dx*B.dir; if(B.t<2.2&&ax>60&&ax<len+90){ const low=dentAt(f.x)>KING.dent, high=f.y<gY(f.x)-150; if(!low&&!high){ kingScorch(B); } else if(low&&!B.hid){ B.hid=true; } }
    if(!B.lit&&B.t>1.3){ B.lit=true; const n=3+Math.round(kingHeat()*4); for(let i=0;i<n;i++) kingIgnite(B,o.x+B.dir*(300+i*(900/(n-1)))); }
    if(B.t>2.2){ B.lit=false; B.hot=false; const hid=B.hid; B.hid=false; B.open(2.8,'pant',hid); } }
  else if(B.ph==='leapW'){ ground(); if(B.t>0.65){ B.go('up'); B.vy=-2500; sndBoing(1); kingDust(o.x,14); } }
  else if(B.ph==='up'){ B.fy+=B.vy*dt; o.x+=clamp(f.x-o.x,-900*dt,900*dt); if(B.t>0.75){ B.go('aim'); B.tx=clamp(f.x,KING.lo-200,KING.hi+200); bpTele(1.15); } }
  // 그림자가 따라오다가 멈춘 뒤에 떨어진다
  else if(B.ph==='aim'){ if(B.t<0.55) B.tx+=clamp(f.x-B.tx,-520*dt,520*dt); B.tx=clamp(B.tx,KING.lo-200,KING.hi+200); o.x=B.tx; B.fy=gy-1700; if(B.t>1.15){ B.go('drop'); B.vy=1500; kingWhoosh(0.4); } }
  else if(B.ph==='drop'){ B.vy+=G*2*dt; B.fy+=B.vy*dt; if(B.fy>=gY(o.x)-30) kingTouch(B); }
  // 덮치기: 웅크린 동안 주인공을 노려보고, 뛰는 순간 떨어질 자리가 정해진다
  else if(B.ph==='pounceW'){ ground(); B.dir=Math.sign(dx)||B.dir; B.tx=clamp(f.x+(f.vx||0)*0.25,KING.lo-150,KING.hi+150); if(B.t>0.42){ B.go('pounce'); B.x0=o.x; B.y0=B.fy; sndBoing(1); kingWhoosh(0.55); kingDust(o.x,14); } }
  else if(B.ph==='pounce'){ const k=Math.min(1,B.t/0.62), e=k; o.x=lerp(B.x0,B.tx,e); B.fy=lerp(B.y0,gY(B.tx),e)-Math.sin(k*Math.PI)*430; if(k>=1) kingTouch(B); }
  else if(B.ph==='caught'){ B.off=0; B.fy=gY(o.x)+20; B.sq=0.12+0.04*Math.sin(B.t*30);
    // 손을 떼면 눌렸던 땅이 튕겨 올린다. 오래 붙들고 있어도 땅이 못 버티고 튕긴다
    if((!press&&B.t>0.08)||B.t>2.4){ B.go('flung'); B.vy=-1750; B.spin=0; sndPong(1); sndBoing(1); kingDust(o.x,16); bursts.push({x:o.x,y:gY(o.x),t:0,r:240,ring:true,gold:true}); shake=Math.max(shake,14); sndTinkle(); say('yahoo',true); combo=(comboT>0?combo+1:1); comboT=2; } }
  else if(B.ph==='flung'){ B.vy+=G*0.9*dt; B.fy+=B.vy*dt; B.spin+=dt; B.flip+=(Math.PI*3-B.flip)*Math.min(1,dt*2.4); if(B.vy>0&&B.fy>=gY(o.x)){ B.fy=gY(o.x); B.flip=Math.PI; kingLand(B); B.open(3.8,'flung',true); } }
  if(B.ph!=='trip'&&B.ph!=='down'&&B.ph!=='hurt'&&B.ph!=='caught') B.off*=Math.exp(-6*dt);
  const tall=B.why==='flung'&&B.ph==='down'?KH*0.9:KH; o.h=tall; o.y=B.fy-tall/2; o.harm=B.ph==='charge'||B.ph==='drop'||B.ph==='pounce'; }
// 내려앉는 순간: 눌러 둔 땅이면 받아 내고, 아니면 땅이 울리고 양옆에 불이 붙는다
function kingTouch(B){ const o=B.o; if(pressAt(o.x,210)){ B.go('caught'); B.fy=gY(o.x); sndGoo(1); sndBoing(1); shake=Math.max(shake,10); vib([20,10,40]);
    if(state==='shell'){ ball.inv=Math.max(ball.inv,1.6); if(Math.abs(ball.x-o.x)<170){ ball.vx=(Math.sign(ball.x-o.x)||1)*380; ball.vy=-420; } } else for(const q of drops) q.inv=Math.max(q.inv,1.4); return; }
  B.fy=gY(o.x); kingLand(B,230); B.off=34; for(const q of kingHeat()>0.5?[-460,-280,280,460]:[-300,300]) kingIgnite(B,o.x+q); B.open(2,'stuck'); }
// 바닥의 불: 붙기 전에 잠깐 연기가 나고, 닿으면 뜨겁다. 그 자리를 꾹 누르면 땅에 묻혀 꺼진다. 샘 둘레에는 붙지 않는다
const kingHeat=()=>clamp((T-RAGE.t0)/(RAGE_AT.b5*0.8),0,1);   // 0에서 1로: 싸움이 길어진 만큼
function kingIgnite(B,x){ const h=kingHeat(); if(x<760||x>4040||springs.some(q=>Math.abs(q.x-x)<150)||B.burn.some(q=>Math.abs(q.x-x)<120&&q.t<q.life-0.5)) return; if(B.burn.length>3+Math.round(h*7)) B.burn.shift(); B.burn.push({x,w:56,t:0,life:KING.burn+h*5}); }
// 불길을 맞으면 껍질이 남아 있어도 한 방에 쓰러진다. 한 번 내뿜는 불에는 한 번만
function kingScorch(B){ if(B.hot||victoryConfirmed()||ITEM.act.star||state!=='shell'&&state!=='flesh') return; B.hot=true; const f=focus(); puff(f.x,f.y,20,'rgba(70,50,60,.85)',240,0.8,12,-120); for(let i=0;i<18;i++) parts.push({x:f.x,y:f.y,vx:rnd(-260,260)+B.dir*160,vy:rnd(-380,-60),life:0.7,max:0.7,col:i%2?'#ffb93f':'#ff7a2c',size:rnd(6,13),g:300}); sndBurst(); shake=Math.max(shake,16); BPLOG.hurts++; window.DEATH_NEXT='breath'; fallPit(); }
function kingBurn(B,dt){ if(B.phase==='fight') while(PUDDLE.length) kingIgnite(B,PUDDLE.pop().x);   /* 던진 불덩이가 떨어진 자리에도 불이 붙는다 */
  for(let i=B.burn.length-1;i>=0;i--){ const q=B.burn[i], E=q.life; q.t+=dt; if(B.phase!=='fight') q.t=Math.max(q.t,E-0.4);
    if(q.t<E-0.4&&pressAt(q.x,150)){ q.t=E-0.35; puff(q.x,gY(q.x)-10,10,'rgba(255,255,255,.8)',150,0.6,12,-120); if(AC) noise(AC.currentTime,0.35,'highpass',3200,0.7,0.14); sparkle(q.x,gY(q.x)-20,6); }
    if(q.t>E){ B.burn.splice(i,1); continue; } if(q.t<0.45||q.t>E-0.45) continue; const f=focus(); if(Math.abs(f.x-q.x)<q.w*0.7&&gY(q.x)-f.y<(state==='shell'?ball.r:24)+34){ window.LASTHIT={k:'fire',t:T}; kingHurt(Math.sign(f.x-q.x)||1,q.x,gY(q.x)); } } }
function kingUp(B){ if(B.flip){ B.flip=0; kingDust(B.o.x,8); } B.why=null; }
// ───────── 결판: 다 함께 꾹
// 지난 안내가 밀려 있으면 지우고 지금 할 말을 바로 한다
function kingSay(k){ capQ=[]; capNext(true); story(k); }
const FALL={end:2.5,pop:0.45,gap:0.3};
function kingToClash(B){ const o=B.o; bossHit(B,o.x,B.fy-180,true); B.phase='clash'; B.go('fall'); B.flip=0; B.off=0; B.why=null; B.pops=0; B.burn.forEach(q=>q.t=Math.max(q.t,q.life-0.4)); o.harm=false; PROJ.length=0; PUDDLE.length=0; if(press) cancelPress(); B.side=Math.sign(ball.x-o.x)||-1; B.dir=B.side; B.kx=o.x; slowT=Math.max(slowT,0.9); stop(0.22); B.flash=0.9; shake=Math.max(shake,20); kingRoar(1); capQ=[]; capNext(true); if(state==='flesh') toShell(focus().x,Math.max(8,curSize())); }
function kingClash(B,dt){ const o=B.o, t=B.t; if(state==='flesh') toShell(focus().x,Math.max(8,curSize())); B.fy+=(gY(o.x)-B.fy)*Math.min(1,dt*10); o.y=B.fy-KH/2; const k=clamp(t/FALL.end,0,1); o.x=B.kx+Math.sin(T*70)*(2+9*k); shake=Math.max(shake,2+8*k);
  if(press) cancelPress(); if(state==='shell'){ ball.inv=Math.max(ball.inv,0.6); const gap=(ball.x-B.kx)*B.side; ball.vx+=((gap<330?B.side*360:gap>560?-B.side*240:0)-ball.vx)*Math.min(1,dt*4); setFace('happy',0.4); }
  // 왕관의 초가 하나씩 튀어 나간다. 한 음씩 오른다
  while(B.pops<5&&t>FALL.pop+B.pops*FALL.gap){ const i=B.pops++, x=o.x-84+i*42, y=B.fy-350; shardsCircle(x,y,26,['#ff9fb8','#8fc6ff','#ffd95a','#9fe0b5','#c7a2ff'][i],o.x,B.fy-200,(i-2)*160,-rnd(520,760)); bursts.push({x,y,t:0,r:90,ring:true,gold:true}); sndCrack(1,1+i*0.1); sndPop(3+i); vib(18); if(AC){ const q=AC.currentTime; bell(i*2+2,q,0.18); bell(i*2+6,q+0.04,0.12); } }
  if(Math.random()<dt*(10+50*k)) parts.push({x:o.x+rnd(-90,90),y:B.fy-rnd(40,300),vx:rnd(-300,300),vy:rnd(-420,-60),life:0.7,max:0.7,col:pick(['#fff2b4','#ffd95a','#ffb93f']),size:rnd(6,13),g:200,star:true});
  if(t>FALL.end){ o.x=B.kx; kingBreak(B); } }
function kingBreak(B){ const o=B.o, u=B.side; for(let i=0;i<12;i++) shardsCircle(o.x+rnd(-120,120),B.fy-rnd(30,340),rnd(34,60),['#fff1d2','#f2c188','#ff9fb8','#8fc6ff'][i%4],o.x,B.fy-160,rnd(-600,600)-u*260,-rnd(260,820)); confetti(140); FBCOL.forEach((c,i)=>{ for(let q=0;q<7;q++){ const a=-Math.PI*(0.08+0.84*(q+i/6)/7), v=rnd(520,1100); parts.push({x:o.x,y:B.fy-180,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1.5,max:1.5,col:c,size:rnd(9,17),g:420,star:true}); } }); for(const R of [620,820]) bursts.push({x:o.x,y:B.fy-170,t:0,r:R,ring:true,gold:R<700}); bursts.push({x:o.x,y:B.fy-170,t:0,r:460,ring:true,gold:true}); bursts.push({x:o.x,y:B.fy-170,t:0,r:280,ring:true}); sparkle(o.x,B.fy-180,50); sndBurst(); sndCrack(2,0.7); sndTinkle(); vib([60,30,120]); stop(0.3); shake=Math.max(shake,26); slowT=Math.max(slowT,1.3); B.flash=1;
  ball.vx=u*340; ball.vy=-620; if((ball.x-o.x)*u<220) ball.x=o.x+u*220; o.alive=false; B.wax=3; B.waxCd=0.6; B.waxT=0; B.waxK=0; B.wcr=[]; B.cx=o.x; B.phase='wick'; B.calm=true; B.go('calm'); if(press) cancelPress(); kingCalm(); fever=0; combo=0; comboT=0; PROG.ended=true; recordBossWin(); kingSay('wick'); }
function kingCalm(){ RAGE.on=false; if(typeof bgm!=='undefined'&&bgm&&bgm.src&&AC) bgm.src.playbackRate.setTargetAtTime(1,AC.currentTime,0.3); if(AC&&mus) mus.gain.setTargetAtTime(0.22,AC.currentTime,0.6); }
// ───────── 왁스가 다 깨지고 남은 것은 작은 초와 꺼져 가는 불꽃
function kingEnd(B,dt){ const f=focus(); B.small+=(1-B.small)*Math.min(1,dt*2.6); B.fy+=(gY(B.cx)-B.fy)*Math.min(1,dt*8); B.o.x=B.cx;
  if(B.phase==='wick'){ if(B.t>4.2&&!B.saidWhy){ B.saidWhy=true; story('why'); } kingWax(B,dt); }
  if(B.phase==='name'&&state==='shell'){ const q=ball.x-B.cx, s=Math.sign(q)||1; if(Math.abs(q)<112) ball.vx+=s*900*dt; else if(Math.abs(q)>124) ball.vx+=(-s*clamp((Math.abs(q)-124)*3,90,420)-ball.vx)*Math.min(1,dt*3); else ball.vx*=1-Math.min(1,dt*6); }
  if(B.phase==='name'){ B.nameT=(B.nameT||0)+dt; if(B.nameT>4.6) startEnding(B); } }
// 작은 불꽃을 묻은 바깥 왁스: 눈에 띄게 두꺼운 덩이. 어느 친구든 굴러와 부딪히면 한 겹씩 갈라지고, 세 번이면 깨진다
const WAXR=138; const waxAt=B=>({x:B.cx,y:gY(B.cx)-WAXR+10});
function kingWax(B,dt){ const c=waxAt(B); B.waxT+=dt; B.waxCd=Math.max(0,B.waxCd-dt); B.waxK*=Math.exp(-7*dt); if(state==='flesh') toShell(focus().x,Math.max(8,curSize())); if(state!=='shell') return; const b=ball, dx=b.x-c.x, dy=b.y-c.y, D=Math.hypot(dx,dy)||1, lim=WAXR+b.r;
  if(D<lim){ const nx=dx/D, ny=Math.min(0,dy/D), rel=-(b.vx*nx+b.vy*ny); b.x=c.x+dx/D*lim; if(dy<0) b.y=c.y+dy/D*lim; if(rel>0){ b.vx+=nx*rel; b.vy+=ny*rel; } if(rel>130&&!(B.waxCd>0)){ b.vx=(Math.sign(dx)||1)*430; b.vy=Math.min(b.vy,-430); b.on=false; b.gT=0.1; kingWaxHit(B,c.x+nx*WAXR,c.y+ny*WAXR); if(B.phase!=='wick') return; } }
  if(b.x<c.x-900) b.vx=Math.max(b.vx,200); if(b.x>c.x+900) b.vx=Math.min(b.vx,-200);
  if(B.waxT>14){ kingWaxHit(B,c.x+rnd(-60,60),c.y-WAXR*0.7); } }   // 한참 부딪히지 못하면 속의 불꽃이 스스로 한 겹 녹인다
function kingWaxHit(B,x,y){ const c=waxAt(B); B.wax--; B.waxCd=0.45; B.waxT=0; B.waxK=1; const a=Math.atan2(y-c.y,x-c.x); B.wcr.push([a,hsh(a*9)]); shardsCircle(x,y,34,'#ffe3b0',c.x,c.y,Math.cos(a)*300,-rnd(200,420)); bursts.push({x,y,t:0,r:150,ring:true,gold:true}); sndCrack(2,1.15-B.wax*0.1); sndPop(4); stop(0.09); shake=Math.max(shake,12); vib([24,16,30]); if(AC){ const q=AC.currentTime; bell(8-B.wax*2,q,0.18); bell(12-B.wax*2,q+0.06,0.13); } if(B.wax<=0) kingFree(B); }
function kingFree(B){ if(B.phase!=='wick') return; const c=waxAt(B); B.wax=0; setFace('happy',9); for(let i=0;i<10;i++){ const a=i/10*TAU; shardsCircle(c.x+Math.cos(a)*70,c.y+Math.sin(a)*70,34,['#ffe3b0','#fff4dc','#f2c188'][i%3],c.x,c.y,Math.cos(a)*520,Math.sin(a)*420-260); } bursts.push({x:c.x,y:c.y,t:0,r:320,ring:true,gold:true}); confetti(60); sndBurst(); finaleName(B); }
// 왁스 덩이 그리기: 뒤(불꽃을 감싼 빛과 속)와 앞(반투명한 겉, 굵은 테두리, 금)
function kingWaxDraw(B){ const c=waxAt(B), R=WAXR*(1+0.05*B.waxK), j=B.waxK*Math.sin(T*70)*8+(B.waxT>11?Math.sin(T*40)*2.5:0), n=3-B.wax; ctx.save(); ctx.translate(c.x+j,c.y);
  const P=q=>{ ctx.beginPath(); for(let i=0;i<=90;i++){ const a=i/90*TAU, w=R*q*(1+0.028*Math.sin(a*5+1)+0.018*Math.sin(a*9)); i?ctx.lineTo(Math.cos(a)*w,Math.sin(a)*w):ctx.moveTo(w,0); } ctx.closePath(); };
  P(1); ctx.fillStyle='rgba(255,190,110,.34)'; ctx.fill(); ctx.save(); ctx.clip(); for(const [w,c] of [[0.6,'rgba(244,168,92,.45)'],[0.44,'#eda65f'],[0.2,'#d98645']]){ P(1); ctx.strokeStyle=c; ctx.lineWidth=R*w; ctx.stroke(); } ctx.strokeStyle='rgba(255,244,214,.75)'; ctx.lineWidth=7; ctx.beginPath(); ctx.arc(0,0,R*0.765,0,TAU); ctx.stroke(); ctx.fillStyle='rgba(150,80,50,.22)'; ctx.beginPath(); ctx.ellipse(0,R*0.98,R*0.95,R*0.26,0,0,TAU); ctx.fill(); ctx.restore();
  // 위에서 흘러 굳은 촛농
  ctx.fillStyle='#fff1d0'; ctx.strokeStyle=M_INK; ctx.lineWidth=5; ctx.lineJoin='round'; ctx.beginPath(); const Q=a=>[Math.cos(a)*R*1.01,Math.sin(a)*R*1.01]; ctx.moveTo(...Q(Math.PI*1.12)); for(let i=0;i<=20;i++) ctx.lineTo(...Q(Math.PI*(1.12+0.76*i/20))); const L=[34,62,28,54,24,48]; const x0=R*0.94, w=x0*2/6; for(let i=0;i<6;i++){ const x=x0-i*w, l=L[i], y=-Math.sqrt(Math.max(0,R*R-Math.min(R*R,x*x)))*0.55-10; ctx.bezierCurveTo(x-w*0.1,y+l,x-w*0.35,y+l+12,x-w*0.5,y+l+12); ctx.bezierCurveTo(x-w*0.65,y+l+12,x-w*0.9,y+l,x-w,-Math.sqrt(Math.max(0,R*R-Math.min(R*R,(x-w)*(x-w))))*0.55-10); } ctx.closePath(); ctx.fill(); ctx.stroke();
  P(1); ctx.strokeStyle=M_INK; ctx.lineWidth=8; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(-R*0.62,-R*0.3,R*0.09,R*0.2,0.45,0,TAU); ctx.fill();
  // 금: 부딪힌 자리에서 가운데로 뻗고, 틈으로 불빛이 샌다
  for(const [a,h] of B.wcr) for(let s=-2;s<=2;s++){ ctx.beginPath(); let x=Math.cos(a)*R, y=Math.sin(a)*R; ctx.moveTo(x,y); for(let i=1;i<=5;i++){ const q=a+Math.PI+s*0.36+(hsh(h*50+i*3+s)-0.5)*0.9; x+=Math.cos(q)*R*0.2; y+=Math.sin(q)*R*0.2; ctx.lineTo(x,y); } ctx.strokeStyle=M_INK; ctx.lineWidth=11; ctx.stroke(); ctx.strokeStyle='#fff0a8'; ctx.lineWidth=5; ctx.stroke(); }
  ctx.restore();
  // 남은 겹
  if(B.t>1.6){ const y=c.y-R-54-Math.abs(Math.sin(T*4))*12, side=Math.sign(ball.x-c.x)||-1, ax=c.x+side*(R+44+Math.abs(Math.sin(T*5))*18); ctx.save(); ctx.strokeStyle=M_INK; ctx.lineJoin='round'; for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(c.x+(i-1)*34,y,12,0,TAU); ctx.fillStyle=i<B.wax?'#ffb95e':'rgba(255,255,255,.55)'; ctx.lineWidth=4; ctx.fill(); ctx.stroke(); } ctx.translate(ax,c.y+20); ctx.scale(-side,1); ctx.beginPath(); ctx.moveTo(30,0); ctx.lineTo(-4,-28); ctx.lineTo(-4,-12); ctx.lineTo(-34,-12); ctx.lineTo(-34,12); ctx.lineTo(-4,12); ctx.lineTo(-4,28); ctx.closePath(); ctx.fillStyle='#ffcf4a'; ctx.strokeStyle='#fff'; ctx.lineWidth=11; ctx.stroke(); ctx.strokeStyle='#8a5a1c'; ctx.lineWidth=4; ctx.stroke(); ctx.fill(); ctx.restore(); } }
function candleTip(B){ return {x:B.cx,y:(B.small!=null?B.fy:gY(B.cx))-(B.phase==='wick'?130:178)}; }
// 화낼 때까지의 시계는 결판이 시작되면 멈춘다
stepMech=(function(_s){ return function(dt){ const B=MECH.boss; if(LV&&LV.id==='b5'&&B&&B.phase&&B.phase!=='fight'){ RAGE.t0+=dt; if(RAGE.on&&left5()<=0) RAGE.t0=T-RAGE_AT.b5-RAGE.lose*0.3; } return _s(dt); }; })(stepMech);
function left5(){ return rageLeft()+RAGE.lose; }
rageFace=(function(_f){ return function(B){ return B&&B.face&&LV&&LV.id==='b5'?(B.phase==='fight'?B.face:null):_f(B); }; })(rageFace);

// ───────── 자세: 상태마다 기울기, 입, 손, 불꽃의 목표를 정하고 부드럽게 따라간다
// 걸음: 몸이 움직인 만큼 발을 옮긴다. 달리면 성큼성큼, 떠 있으면 두 발이 늘어진다
function kingWalk(B,dt){ const x=B.o.x, W=B.feet||(B.feet=[{x:-62,y:0,r:0,wx:x-62,t:1,a:0,h:0},{x:62,y:0,r:0,wx:x+62,t:1,a:0,h:0}]), gy=gY(x), air=B.fy<gy-14, v=dt>0?clamp((x-(B.wpx==null?x:B.wpx))/dt,-1500,1500):0; B.wpx=x; B.wv=(B.wv||0)+(v-(B.wv||0))*Math.min(1,dt*10); W.forEach((f,i)=>{ const q=i?1:-1; if(air){ f.x+=(q*56-B.wv*0.03-f.x)*Math.min(1,dt*12); f.y+=(18+Math.sin(T*22+i*Math.PI)*7-f.y)*Math.min(1,dt*12); f.r=Math.sin(T*22+i*Math.PI)*0.18; f.wx=x+f.x; f.t=1; return; }
    const to=x+q*62+clamp(B.wv*0.13,-86,86); if(f.t>=1&&Math.abs(f.wx-to)>46&&W[1-i].t>=0.6){ f.t=0; f.a=f.wx; } if(f.t<1){ f.t=Math.min(1,f.t+dt/(Math.abs(B.wv)>250?0.14:0.26)); const e=f.t*f.t*(3-2*f.t); f.wx=lerp(f.a,to,e); f.h=Math.sin(f.t*Math.PI); if(f.t>=1&&Math.abs(B.wv)>40){ puff(f.wx,gY(f.wx),4,'rgba(255,220,180,.8)',110,0.35,8,120); shake=Math.max(shake,2.5); B.bob=1; } } else f.h=0; if(Math.abs(f.wx-x)>190) f.wx=x+q*62; f.x=f.wx-x; f.y=gY(clamp(f.wx,0,LEN))-B.fy-f.h*34; f.r=f.h*0.3*Math.sign(B.wv||1); }); B.bob=Math.max(0,(B.bob||0)-dt*5); B.lift=-24+(B.bob||0)*9-(air?0:Math.max(W[0].h,W[1].h)*7); }
function kingPose(B,dt){ const p=B.ph, t=B.t, dr=B.dir, P={lean:0,mouth:0.12,fl:1,l:[-190,-150+Math.sin(T*2.4)*12,0,0],r:[190,-150+Math.cos(T*2.4)*12,0,0],mood:'angry',wind:0};
  if(B.phase==='clash'){ P.mood='shock'; P.mouth=1; P.lean=-B.side*0.1+Math.sin(T*17)*0.06; P.fl=1.2+0.5*Math.sin(T*23); const s=Math.sin(T*30)*24; P.l=[-215,-300+s,-0.8,0]; P.r=[215,-300-s,0.8,0]; }
  else if(B.phase!=='fight'){ P.fl=B.phase==='name'||B.phase==='ending'?1.5:0.3; P.mood=B.phase==='name'||B.phase==='ending'?'happy':'sad'; }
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
  else if(p==='pounceW'){ P.lean=-dr*0.12; P.mouth=0.4; P.l=[-180,-40,0,1]; P.r=[180,-40,0,1]; }
  else if(p==='pounce'){ P.mouth=1; P.mood='roar'; P.fl=1.5; P.lean=dr*0.28; P.wind=-dr*0.6; P.l=[dr*120-70,-300,dr*0.5,0]; P.r=[dr*120+70,-280,dr*0.5,0]; }
  else if(p==='leapW'){ P.mouth=0.5; P.l=[-170,-40,0,1]; P.r=[170,-40,0,1]; }
  else if(p==='up'||p==='aim'||p==='drop'){ P.mouth=0.9; P.mood='roar'; P.l=[-150,-10,0,1]; P.r=[150,-10,0,1]; P.fl=1.4; }
  else if(p==='caught'||p==='flung'){ P.mood='shock'; P.mouth=0.9; const s=Math.sin(T*30)*30; P.l=[-200,-260+s,-0.8,0]; P.r=[200,-260-s,0.8,0]; }
  // 자세는 용수철로 옮아간다: 묵직하게 출발해 조금 지나쳤다가 제자리로 돌아온다
  const hard=p==='trip'||p==='hurt'||p==='fire'||p==='pounce'||p==='charge', k=Math.min(1,dt*(hard?14:9)), V=B.pv||(B.pv={}), sp=(o,n,to,K,D,id)=>{ V[id]=V[id]||0; let m=Math.max(1,Math.ceil(dt*120)), h=dt/m; while(m--){ V[id]+=((to-o[n])*K-V[id]*D)*h; o[n]+=V[id]*h; } };
  if(B.phase==='fight'){ const sway=p==='roar'||p==='lob'||p==='think'||p==='idle'?Math.sin(T*3)*0.035:0; sp(B,'lean',P.lean+sway,hard?230:130,hard?17:12,'lean'); } else B.lean+=(P.lean-B.lean)*k; for(const n of ['mouth','fl']) B[n]+=(P[n]-B[n])*k; B.wind=(B.wind||0)+(P.wind-(B.wind||0))*k; kingWalk(B,dt); const sq=p==='leapW'||p==='pounceW'?0.2*Math.min(1,t/0.3):p==='down'&&t<0.3?0.12*(1-t/0.3):p==='caught'?B.sq:0; B.sq+=(sq-B.sq)*Math.min(1,dt*14); B.mood=P.mood;
  for(const [h,q] of [[B.hands.l,P.l],[B.hands.r,P.r]]){ const id=h===B.hands.l?'l':'r', K=hard?300:150, D=hard?20:14; sp(h,'x',q[0],K,D,id+'x'); sp(h,'y',q[1],K*(id==='l'?1:0.88),D,id+'y'); sp(h,'rot',q[2],K,D,id+'r'); h.fist=!!q[3]; } B.flash=Math.max(0,(B.flash||0)-dt*1.6); }
// ───────── 그리기
function kingPressMark(x,big){ const y=gY(x), p=(T*1.5)%1, dn=p<0.5?p*2:1; ctx.save(); ctx.translate(x,y); ctx.strokeStyle='rgba(255,214,90,'+(1-p)+')'; ctx.lineWidth=6; ctx.beginPath(); ctx.ellipse(0,4,40+p*70*(big||1),12+p*16,0,0,TAU); ctx.stroke(); ctx.translate(0,-58+dn*30); ctx.fillStyle='#fffaf2'; ctx.strokeStyle=M_INK; ctx.lineWidth=5; ctx.beginPath(); ctx.roundRect(-12,-50,24,64,12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-34,-84,68,48,20); ctx.fill(); ctx.stroke(); ctx.fillRect(-9.5,-48,19,24); ctx.lineWidth=3.5; for(const q of [-22,22]){ ctx.beginPath(); ctx.moveTo(q,-38); ctx.lineTo(q,-52); ctx.stroke(); } ctx.restore(); }
function kingDraw(B){ const o=B.o, p=B.ph, live=B.phase==='fight'||B.phase==='clash', gy=gY(o.x);
  if(B.phase==='fight'){
    // 떨어질 자리의 그림자
    if(p==='up'||p==='aim'||p==='drop'||p==='pounce'||p==='pounceW'){ const sx=p[0]==='p'?B.tx||o.x:o.x, k=p==='up'?0.2:p==='aim'?0.4+0.6*B.t/1.15:p==='pounceW'?0.3+B.t:1; bpShadow(sx,70+100*k,k); if(p!=='up') bpGlow(sx,gY(clamp(sx,0,LEN))-6,90+40*k,k); }
    for(const q of B.burn) kingBurnDraw(q);
    if(p==='fire'||p==='fireW'){ const k=p==='fire'?1:0, len=KING.reach; if(!k){ ctx.fillStyle='rgba(255,90,60,'+(0.16+0.12*Math.sin(T*18))+')'; ctx.beginPath(); for(let i=0;i<=20;i++){ const x=o.x+B.dir*(70+len*i/20); ctx.lineTo(x,gB(clamp(x,0,LEN))-120); } for(let i=20;i>=0;i--){ const x=o.x+B.dir*(70+len*i/20); ctx.lineTo(x,gB(clamp(x,0,LEN))+2); } ctx.fill(); } } }
  ctx.save(); if(live&&gy+B.off>gy+4){ ctx.beginPath(); ctx.moveTo(o.x-420,gy-1400); for(let x=o.x-420;x<=o.x+420;x+=20) ctx.lineTo(x,gY(clamp(x,0,LEN))+4); ctx.lineTo(o.x+420,gy-1400); ctx.closePath(); ctx.clip(); }
  const L=B.hands.l, R=B.hands.r, blink=B.ph==='down'&&B.t>B.down-0.7&&((T*12)|0)%2;
  if(live){ drawKing({x:o.x,y:B.fy,armor:B.phase==='clash'?0:3-B.act(),crack:B.phase==='clash'?1:clamp((8-o.hp)/7,0,1),lean:B.lean,sq:B.sq,mouth:B.mouth,fl:B.fl,wind:B.wind,mood:B.mood,flip:B.flip,lx:clamp((focus().x-o.x)/300,-1,1),ly:0.4,hl:L,hr:R,feet:B.flip?null:B.feet,lift:B.flip?0:B.lift||0}); if(blink){ ctx.strokeStyle='rgba(255,120,80,.8)'; ctx.lineWidth=6; ctx.beginPath(); ctx.ellipse(o.x,B.fy-170,150,190,0,0,TAU); ctx.stroke(); } }
  else { const s=B.phase==='wick'?lerp(0.6,0.4,B.small):0.5; drawKing({x:B.cx,y:B.fy,s,mood:B.mood,fl:B.fl*(B.phase==='name'||B.phase==='ending'?1.3:1),glow:B.phase==='name'?0.9:0.4,tear:B.phase==='wick',lx:clamp((focus().x-B.cx)/300,-1,1),sq:Math.sin(T*3)*0.02});
    if(B.phase==='wick') kingWaxDraw(B); }
  ctx.restore();
  if(p==='fire'&&B.phase==='fight') kingBreath(B);
  if(B.phase==='clash') kingFallDraw(B);
  if(B.phase==='fight'&&(state==='shell'||state==='flesh')){ if(p==='chargeW'||p==='charge') kingPressMark(clamp(o.x+B.dir*(p==='charge'?230:290),60,LEN-60)); else if(p==='fireW') kingPressMark(focus().x); else if(p==='aim'||p==='drop') kingPressMark(o.x,1.4); else if(p==='pounceW'||p==='pounce') kingPressMark(B.tx||o.x,1.4); }
}
// 땅을 훑는 불길: 눌러 팬 자리는 건너뛰고 원래 땅 높이로 지나간다
function kingBreath(B){ const o=B.o, k=Math.min(1,B.t/0.3)*(B.t>1.95?Math.max(0,1-(B.t-1.95)/0.25):1), len=KING.reach*Math.min(1,B.t/0.55), n=34; ctx.save(); for(const [c,w] of [['rgba(232,65,47,.9)',1],['rgba(255,132,44,.95)',0.74],['rgba(255,205,80,.95)',0.48],['rgba(255,247,200,.95)',0.24]]){ ctx.fillStyle=c; ctx.beginPath(); const top=[], bot=[]; for(let i=0;i<=n;i++){ const u=i/n, x=o.x+B.dir*(76+len*u), by=gB(clamp(x,0,LEN)), cy=lerp(B.fy-182,by-54,Math.min(1,u*3.2)), h=(26+58*Math.min(1,u*2.4))*w*k*(1-Math.pow(u,6))*(1+0.16*Math.sin(u*26-T*34+w*4)); top.push([x,cy-h]); bot.push([x,Math.min(cy+h,by-2)]); } top.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); bot.reverse().forEach(q=>ctx.lineTo(q[0],q[1])); ctx.closePath(); ctx.fill(); } ctx.restore();
  if(Math.random()<0.6){ const u=Math.random(), x=o.x+B.dir*(90+len*u); parts.push({x,y:gB(clamp(x,0,LEN))-rnd(20,110),vx:B.dir*rnd(100,300),vy:-rnd(60,200),life:0.5,max:0.5,col:'#ffb93f',size:rnd(5,10),g:0}); } }
// 결판: 금이 간 자리마다 빛이 뻗어 나오고, 점점 많아지다가 온몸이 하얗게 달아오른다
function kingFallDraw(B){ const o=B.o, x=o.x, y=B.fy-175, k=clamp(B.t/FALL.end,0,1), n=3+Math.floor(k*13); ctx.save(); ctx.translate(x,y); ctx.globalCompositeOperation='lighter'; for(let i=0;i<n;i++){ const a=hsh(i*5.3)*TAU+T*(i%2?0.35:-0.28), l=(420+520*k)*(0.6+0.4*hsh(i*2.1)), w=0.045+0.05*hsh(i*7.7)+0.05*k, g=ctx.createLinearGradient(0,0,Math.cos(a)*l,Math.sin(a)*l); g.addColorStop(0,'rgba(255,244,190,'+(0.5+0.4*k)+')'); g.addColorStop(1,'rgba(255,190,90,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a-w)*l,Math.sin(a-w)*l); ctx.lineTo(Math.cos(a+w)*l,Math.sin(a+w)*l); ctx.fill(); } const q=k*k, r=90+260*q, g=ctx.createRadialGradient(0,0,4,0,0,r); g.addColorStop(0,'rgba(255,253,236,'+(0.25+0.75*q)+')'); g.addColorStop(0.5,'rgba(255,224,130,'+0.6*q+')'); g.addColorStop(1,'rgba(255,180,80,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill(); ctx.restore(); }
function kingBurnDraw(q){ const y=gY(q.x), a=q.t<0.45?q.t/0.45:q.t>q.life-0.45?Math.max(0,(q.life-q.t)/0.45):1; ctx.fillStyle='rgba(70,20,40,'+(0.35*a)+')'; ctx.beginPath(); ctx.ellipse(q.x,y+2,q.w*1.1,9,0,0,TAU); ctx.fill(); for(const [dx,s] of [[-34,0.2],[34,0.22],[0,0.32]]) kingFlame(q.x+dx,gY(q.x+dx)+3,s*a*(1+0.08*Math.sin(T*11+dx)),{glow:0.3}); }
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
const GOHINT=['b2Hit','b2Core','k5Hit','k5Toss','k5Wax'];
// 결판과 그 뒤에는 몸을 톡 쳐도 껍질이 터지지 않는다
startSelfBurst=(function(_f){ return function(){ const B=MECH.boss; if(LV&&LV.id==='b5'&&B&&B.phase&&B.phase!=='fight') return; return _f.apply(this,arguments); }; })(startSelfBurst);
// 판을 떠나면 낮췄던 음악을 되돌린다
resetMech=(function(_r){ return function(){ if(MECH.boss&&MECH.boss.calm&&AC&&mus){ mus.gain.cancelScheduledValues(AC.currentTime); mus.gain.setTargetAtTime(0.55,AC.currentTime,0.25); } return _r.apply(this,arguments); }; })(resetMech);
// QA: 싸움을 건너뛰고 마지막 돌진의 끝, 껍질이 깨지는 순간으로
function kingSmash(){ const B=MECH.boss; if(state!=='shell') toShell(focus().x,8); B.side=Math.sign(ball.x-B.o.x)||-1; B.o.hp=0; B.phase='clash'; kingBreak(B); B.small=1; }
