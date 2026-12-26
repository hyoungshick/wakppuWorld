// ════════ 몬스터 도감: 새 몸, 화난 얼굴, 저마다 다른 능력 ════════
// 닌텐도 퍼스트 파티 게임(마리오, 커비)의 적 구성처럼, 몬스터마다 다른 몬스터와 겹치지 않는 역할이 하나씩 있다.
//  역할            몬스터                 처리법
//  걷는 기본형      촛농 졸병 (grunt)       세게 들이받기
//  뛰는 형          통통 촛농 (hopper)      땅에 있을 때 치기 (내려앉을 때 밑에 있으면 아프다)
//  위를 못 밟는 형  가시 촛농 (spiky)       위는 가시. 옆에서 빠르게 들이받아야 깨진다
//  등껍질 형        가시 달팽이 (snail)     머리는 아프다. 등껍질을 위나 뒤에서
//  돌진 형          공벌레 (roller)         굴러 오다 부딪혀 어지러울 때
//  나는 형          촛농 박쥐 (flyer)       내리꽂을 때 피하고, 아래에서 쏘아 올려
//  매복 형          키캡 쿵쿵이 (stomper)   내려찍은 뒤 옆에서
//  방패 형          박자 기사 (guard)       방패가 내려갔을 때나 뒤에서
//  쏘는 형          촛대 포탑 (cannon)      정면으로 날아오는 촛농 탄. 빠르게 구르면 탄을 깨고, 아주 세게 부딪쳐야 포탑이 깨진다
//  던지는 형        불똥 도깨비 (thrower)   포물선으로 불똥을 던진다. 떨어진 자리에 잠깐 불이 남는다
//  터지는 형        심지 폭탄 (bomber)      불을 붙이고 달려와 덮치며 터진다. 쳐서 날리면 부딪힌 곳에서 터져 둘레 왁스와 적을 깬다
//  쫓는 형          그을음 유령 (ghost)     등을 보이면 지형을 뚫고 쫓아오고, 마주 달려가면 얼굴을 가리고 멈춘다. 그때 친다
'use strict';
Object.assign(FOEINFO,{
  grunt:{col:'#f2e6d2',name:{en:'Drip Grunt',ko:'촛농 졸병'}},
  hopper:{col:'#f7d7c2',name:{en:'Boing Drip',ko:'통통 촛농'}},
  snail:{col:'#e8dcc4',name:{en:'Thorn Snail',ko:'가시 달팽이'}},
  roller:{col:'#d6e0f5',name:{en:'Pill Bug',ko:'공벌레'}},
  flyer:{col:'#f5c9dc',name:{en:'Drip Bat',ko:'촛농 박쥐'}},
  stomper:{col:'#e9e1fb',name:{en:'Keycap Thumper',ko:'키캡 쿵쿵이'}},
  guard:{col:'#e6dcf6',name:{en:'Beat Knight',ko:'박자 기사'}},
  spiky:{col:'#f6e3c8',name:{en:'Spike Drip',ko:'가시 촛농'}},
  cannon:{col:'#e9d8c2',name:{en:'Candle Cannon',ko:'촛대 포탑'}},
  thrower:{col:'#ffc9a8',name:{en:'Ember Imp',ko:'불똥 도깨비'}},
  bomber:{col:'#6d6072',name:{en:'Wick Bomb',ko:'심지 폭탄'}},
  ghost:{col:'#cfc6dc',name:{en:'Soot Ghost',ko:'그을음 유령'}} });
const M_INK='#3a2430';
const PROJ=[], PUDDLE=[];

// ───────── 새 몬스터 다섯
function spiky(x,extra){ const o=foe('spiky',x,Object.assign({range:120},extra||{})); o.dir=-1;
  o.onHit=(b,h,pw)=>{ if(h.ny<-0.35) return foeHurt(o,b,h);                       // 위에서 내려앉으면 가시에 찔린다
    if(pw>SOLDIER_THR*0.85) return foeBreak(o,b,h); return foeHurt(o,b,h); }; return o; }
function cannon(x,extra){ const o=foe('cannon',x,Object.assign({r:34},extra||{})); o.aim=-Math.PI*0.9; o.cd=1.6+rnd(0,1);
  o.onHit=(b,h,pw)=>{ if(pw>SOLDIER_THR*1.15) return foeBreak(o,b,h); return plainHurt(o,b,h); }; return o; }
function thrower(x,extra){ const o=foe('thrower',x,Object.assign({range:140},extra||{})); o.cd=1.5+rnd(0,1); o.hold=0;
  o.onHit=(b,h,pw)=>pw>SOLDIER_THR*0.6?foeBreak(o,b,h):'default'; return o; }
// 심지 폭탄: 플레이어를 보면 웅크려 불을 붙이고(crouch), 플레이어에게 달려와(run) 바로 앞에서 덮치듯 뛰어(leap) 내려앉자마자 터진다(land).
// 규칙은 하나다. 폭탄은 언제나 플레이어 쪽으로만 움직이고, 닿을 거리에 왔을 때만 터진다. 멀어지면 불을 끄고 돌아다니므로 엉뚱한 곳에서 혼자 터져 없어지지 않는다.
// 떨어질 자리에 터지는 범위가 미리 그려진다. 물러서거나 뛰어넘어 피하거나, 힘껏 쳐서 날리면(fly) 처음 부딪힌 곳에서 터져 둘레의 왁스와 적을 쓸어 준다. 되친 폭탄은 친 사람을 다치게 하지 않는다.
const BOMB={see:480,lose:900,high:260,crouch:0.36,run:330,acc:900,near:190,low:200,leap:0.46,land:0.3,R:150,safe:false};
function bomber(x,extra){ const o=foe('bomber',x,extra); o.fuse=-1; o.phs='walk'; o.v=0;
  o.onHit=(b,h,pw)=>{ if(o.phs==='fly') return 'done';
    if(pw>SOLDIER_THR*0.9&&(b.inv<=0||ITEM.act.star)){ bombFly(o,(b.vx||o.dir)*0.9+Math.sign(b.vx||-o.dir)*220,-460); solid(b,h,0.5); sndThud(0.5); sparkle(o.x,o.y,8); return 'done'; }
    if(o.phs==='run'||o.phs==='leap'||o.phs==='land'){ o.fuse=0; solid(b,h,0.3); return 'done'; }   // 달려든 폭탄은 몸에 닿는 순간 터진다
    if(o.phs==='walk') bombLight(o); return plainHurt(o,b,h); };
  o.can=(J,h,b,pw)=>o.phs==='fly'?'move':(pw!=null?pw:J)>SOLDIER_THR*0.9?'ok':'hurt'; return o; }   // 다른 적과 같이 금빛으로 빠를 때만 쳐낸다
function bombFly(o,vx,vy){ o.phs='fly'; o.bt=0; o.fuse=1.1; o.vx=vx; o.vy=vy; }
function bombLight(o){ o.phs='crouch'; o.bt=0; o.alertT=T; o.v=0; }
function bombCalm(o){ o.phs='walk'; o.bt=0; o.fuse=-1; o.v=0; }
function bombLeap(o,tx){ o.phs='leap'; o.bt=0; o.fuse=BOMB.leap+BOMB.land; o.sx=o.x; o.sy=o.y; o.tx=tx; sndBoing(0.7); puff(o.x,gY(o.x),6,'rgba(255,240,220,.9)',160,0.4,6,200); }
// 그 자리에 설 수 있나: 낭떠러지나 벽 속이 아니어야 한다
function foeStand(o,x,g0){ return Math.abs(gY(x)-g0)<150&&!rocks.some(k=>!k.oneway&&x>k.x-o.r&&x<k.x+k.w+o.r&&k.y+k.h>gY(x)-60&&k.y<gY(x)-20); }
// 뛰어내릴 자리: 플레이어가 있는 곳, 달아나는 중이면 조금 더 앞. 마주 오는 플레이어를 넘어가거나 뒤로 물러나는 자리는 고르지 않는다
function bombAim(o,f){ const s=Math.sign(f.x-o.x)||o.dir, lead=clamp((f.vx||0)*BOMB.leap*0.8,-260,260), want=o.x+s*clamp(Math.abs(f.x-o.x)+lead*s,0,440), g0=gY(o.x);
  for(let q=1;q>0;q-=0.125){ const x=lerp(o.x,want,q); if(foeStand(o,x,g0)&&!rocks.some(k=>!k.oneway&&k.y<g0-150&&k.y+k.h>g0-150&&k.x<Math.max(x,o.x)&&k.x+k.w>Math.min(x,o.x))) return x; } return o.x; }   // 높은 벽은 뚫고 넘지 않는다
// 싸울 만한 자리인가: 바위에 쫓기는 중이거나 낭떠러지 바로 옆이면 달려들지 않는다(밀려 떨어지는 억울한 죽음을 막는다)
function bombFair(f){ if(MECH.chase&&MECH.chase.active) return false; const g0=gY(f.x); for(const d of [-280,-190,-100,100,190,280]) if(gY(f.x+d)-g0>170) return false; return true; }
function bombWalk(o,v,dt){ const nx=o.x+o.dir*v*dt, ok=Math.abs(gY(nx)-gY(o.x))<Math.max(12,v*dt*2.5)&&foeStand(o,nx,gY(o.x)); if(ok) o.x=nx; o.y=gY(o.x)-o.r; return ok; }
function stepBomb(o,dt,f){ const dx=f.x-o.x, ad=Math.abs(dx), dy=Math.abs(f.y-o.y), live=(state==='shell'||state==='flesh')&&(o.phs==='leap'||o.phs==='land'||o.phs==='fly'||bombFair(f));
  if(o.phs==='idle') bombCalm(o);
  if(o.phs==='walk'){ o.dir=dx<0?-1:1; if(ad<BOMB.see&&dy<BOMB.high&&live) bombLight(o); if(ad<900&&ad>20) bombWalk(o,85,dt); else o.y=gY(o.x)-o.r; }
  else if(o.phs==='crouch'){ o.bt+=dt; o.dir=dx<0?-1:1; o.y=gY(o.x)-o.r; if(o.bt>=BOMB.crouch){ o.phs='run'; o.bt=0; o.v=120; } }
  else if(o.phs==='run'){ o.bt+=dt; const d=dx<0?-1:1; if(d!==o.dir&&ad>30){ o.dir=d; o.v=Math.min(o.v,120); } o.v=Math.min(BOMB.run,o.v+BOMB.acc*dt);
    if(!live||ad>BOMB.lose) bombCalm(o);
    else { const closing=Math.max(0,-(f.vx||0)*o.dir), near=BOMB.near+Math.min(130,closing*0.25), moved=ad>20&&bombWalk(o,o.v,dt); if(ad<=20) o.y=gY(o.x)-o.r;
      if(dy<BOMB.low&&ad<near) bombLeap(o,bombAim(o,f));
      else if(!moved&&ad>20){ o.v=120; const x=bombAim(o,f); if(dy<BOMB.low&&ad<440&&Math.abs(x-f.x)<BOMB.R) bombLeap(o,x); } } }   // 길이 막히면 뛰어서 닿을 때만 뛴다
  else if(o.phs==='leap'){ o.bt+=dt; const u=Math.min(1,o.bt/BOMB.leap), ty=gY(o.tx)-o.r; o.x=lerp(o.sx,o.tx,u); o.y=lerp(o.sy,ty,u)-4*u*(1-u)*130; if(u>=1){ o.phs='land'; o.bt=0; o.y=ty; sndThud(0.5); puff(o.x,gY(o.x),8,'rgba(255,240,220,.9)',200,0.4,6,200); } }
  else if(o.phs==='land'){ o.y=gY(o.x)-o.r; }
  else if(o.phs==='fly'){ o.bt+=dt; o.vy+=1500*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; const hit=waxes.some(w=>w!==o&&w.alive&&!(w.type==='orb')&&Math.hypot(w.x-o.x,w.y-o.y)<o.r+(w.r||Math.min(w.w||0,w.h||0)/2||20)); if(hit||(o.y>=gY(o.x)-o.r&&o.vy>0)){ o.y=Math.min(o.y,gY(o.x)-o.r); o.fuse=0; } }
  if(o.phs==='crouch'||o.phs==='run'){ const hz=o.phs==='run'?11:7; if(AC&&((o.bt*hz)|0)!==(((o.bt-dt)*hz)|0)) tone(AC.currentTime,0.03,'square',o.phs==='run'?1450:1200,1200,0.03); }
  if(o.fuse>=0){ const q=o.fuse; o.fuse-=dt; const hz=o.phs==='land'?22:14; if(AC&&((o.fuse*hz)|0)!==((q*hz)|0)) tone(AC.currentTime,0.03,'square',1700,1200,0.035);
    if(o.fuse<=0){ const mine=o.phs==='fly'; o.alive=false; o.gone=true; o.nodraw=true; BOMB.safe=mine; try{ boom(o.x,o.y,BOMB.R); } finally{ BOMB.safe=false; } if(mine){ combo=(comboT>0?combo+1:1); comboT=2; } } } }
const bombLit=o=>o.fuse>=0||o.phs==='crouch'||o.phs==='run';
// 무엇에 깨지든(구슬, 충격파, 친구의 공격) 폭탄은 조용히 사라지지 않고 튕겨 날아가 터진다
shatter=(function(_s){ return function(o,x,y,vx,vy){ if(!o||o.kind!=='bomber'||!o.alive) return _s.apply(this,arguments);
  o.hp=1; if(o.phs==='fly') o.fuse=0; else bombFly(o,clamp(vx||0,-420,420)||(Math.sign(o.x-focus().x)||1)*200,-380); }; })(shatter);
// 폭발: 하얗게 번쩍인 뒤 노랑, 주황, 빨강으로 부풀었다가 뭉게뭉게 흩어진다
const BLAST=[];
drawMechFront=(function(_d){ return function(){ _d.apply(this,arguments); for(const q of BLAST){ const u=q.t/0.42, k=1-Math.pow(1-u,3), R=q.R*(0.35+0.7*k); ctx.save(); ctx.translate(q.x,q.y); ctx.globalAlpha=Math.max(0,1-u*u);
  for(const [col,s,n] of [['#e8503a',1,11],['#ff9a3d',0.8,9],['#ffe07a',0.56,8],['#ffffff',0.36*(1-u),7]]){ ctx.fillStyle=col; ctx.beginPath(); for(let i=0;i<=n*2;i++){ const a=i/(n*2)*TAU+s*3, w=R*s*(i%2?0.8:1.04); i?ctx.lineTo(Math.cos(a)*w,Math.sin(a)*w):ctx.moveTo(Math.cos(a)*w,Math.sin(a)*w); } ctx.closePath(); ctx.fill(); } ctx.restore(); } }; })(drawMechFront);
// 터지는 범위: 떨어질 자리에 그려져 터질 때까지 안쪽이 차오른다
function drawBombZone(o){ if(o.kind!=='bomber'||!o.alive||(o.phs!=='leap'&&o.phs!=='land')) return; const x=o.phs==='leap'?o.tx:o.x, tot=BOMB.leap+BOMB.land, k=clamp(1-o.fuse/tot,0,1), y=gY(x), R=BOMB.R, fl=k>0.7&&((T*18)|0)%2;
  ctx.save(); ctx.translate(x,y-2); ctx.fillStyle='rgba(255,90,70,'+(fl?0.34:0.16)+')'; ctx.beginPath(); ctx.ellipse(0,0,R,R*0.2,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,90,70,.34)'; ctx.beginPath(); ctx.ellipse(0,0,R*k,R*0.2*k,0,0,TAU); ctx.fill();
  ctx.strokeStyle='rgba(235,60,50,.9)'; ctx.lineWidth=4; ctx.setLineDash([12,8]); ctx.lineDashOffset=-T*50; ctx.beginPath(); ctx.ellipse(0,0,R,R*0.2,0,0,TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
function ghost(x,up,extra){ const o=foe('ghost',x,Object.assign({r:30},extra||{})); o.float=true; o.up=up||140; o.gx=x; o.gy=gY(x)-o.up; o.shy=0;
  o.onHit=(b,h,pw)=>{ if(o.shy>0.6&&pw>SOLDIER_THR*0.5) return foeBreak(o,b,h); if(o.shy>0.6) return 'done'; return foeHurt(o,b,h); }; return o; }

// ───────── 움직임
function boom(x,y,R){ shake=Math.max(shake,12); vib([30,20,40]); sndThud(1); if(typeof sndCrack==='function') sndCrack(2,1);
  BLAST.push({x,y,R,t:0}); bursts.push({x,y,t:0,r:R*1.2,ring:true}); puff(x,y,26,'rgba(255,220,160,.95)',420,0.6,10,120); puff(x,y,16,'#ff8a3d',560,0.5,9,300); sparkle(x,y,14); puff(x,y,14,'rgba(90,80,100,.6)',260,0.9,14,-80);
  for(const w of waxes){ if(!w.alive||w.boss||w.vault||w.type==='plate'||w.type==='cage') continue; const d=Math.hypot(w.x-x,w.y-y); if(d<R+(w.r||w.w/2||0)){ if(w.kind==='bomber'){ if(w.phs!=='fly') bombFly(w,Math.sign(w.x-x||1)*260,-420); continue; }   /* 옆의 폭탄은 튕겨 나가 잇달아 터진다 */ w.hp=0; shatter(w,w.x,w.y,(w.x-x)*3,-300); } }
  const f=focus(); if(!BOMB.safe&&Math.hypot(f.x-x,f.y-y)<R){ window.LASTHIT={k:'bomb',t:T}; if(state==='shell') hurtShell(Math.sign(f.x-x)||1,f.x,f.y); else if(state==='flesh') for(const q of drops) hurtFlesh(q,Math.sign(q.x-x)||1); } }
function shoot(x,y,vx,vy,kind){ PROJ.push({x,y,vx,vy,kind,t:0,r:kind==='blob'?11:9}); if(AC){ const q=AC.currentTime; tone(q,0.12,'triangle',kind==='blob'?300:520,kind==='blob'?180:240,0.12); noise(q,0.08,'bandpass',900,1,0.06); } }
function stepMonsters(dt){ const f=focus(), fx=f.x, fy=f.y; for(let i=BLAST.length-1;i>=0;i--) if((BLAST[i].t+=dt)>0.42) BLAST.splice(i,1);
  for(const o of FOES){ if(!o.alive) continue; const gy=gY(o.x), dx=fx-o.x, far=Math.abs(dx)>900;
    if(o.kind==='grunt'){ if(o.px!=null&&Math.abs(o.x-o.px)>0.2) o.dir=Math.sign(o.x-o.px); o.px=o.x; continue; }
    if(o.kind==='spiky'){ const nx=o.x+o.dir*34*dt; if(foeStand(o,nx,gY(o.x))&&Math.abs(gY(nx)-gY(o.x))<6) o.x=nx; else o.dir*=-1; if(Math.abs(o.x-o.fx)>o.prange){ o.x=o.fx+Math.sign(o.x-o.fx)*o.prange; o.dir*=-1; } o.y=gY(o.x)-o.r*0.8; }
    else if(o.kind==='cannon'){ o.y=gy-o.r; o.x=o.fx; if(far) continue; const want=Math.atan2(fy-(o.y-o.r*0.4),dx); const lim=want>0?(dx<0?Math.PI:0):want; o.aim+=(clamp(lim,-Math.PI,0)-o.aim)*Math.min(1,dt*3); o.dir=dx<0?-1:1;
      o.cd-=dt; if(o.cd<0.55&&o.cd+dt>=0.55) o.pop=1.08; if(o.cd<=0){ o.cd=2.4+rnd(0,0.6); const mx=o.x+Math.cos(o.aim)*o.r*1.5, my=o.y-o.r*0.35+Math.sin(o.aim)*o.r*1.5; shoot(mx,my,Math.cos(o.aim)*430,Math.sin(o.aim)*430,'pellet'); o.pop=1.15; o.kick=1; puff(mx,my,6,'rgba(255,240,220,.9)',120,0.3,5,0); } o.kick=Math.max(0,(o.kick||0)-dt*5); }
    else if(o.kind==='thrower'){ o.dir=dx<0?-1:1; const hop=Math.max(0,Math.sin((o.t+o.ph)*3.2)); o.x=o.fx+Math.sin((o.t+o.ph)*0.7)*o.prange*0.5; o.yy=hop*26; o.y=gY(o.x)-o.r-o.yy; if(far) continue;
      o.cd-=dt; o.hold=clamp(1-o.cd/0.7,0,1); if(o.cd<=0&&Math.abs(dx)<720){ o.cd=2.6+rnd(0,0.7); const T0=0.95, vx=clamp(dx/T0,-520,520), vy=(fy-(o.y-o.r))/T0-0.5*900*T0; shoot(o.x+o.dir*o.r*0.6,o.y-o.r*1.1,vx,Math.max(-900,vy),'blob'); o.pop=1.12; } else if(o.cd<=0) o.cd=0.4; }
    else if(o.kind==='bomber') stepBomb(o,dt,f);
    else if(o.kind==='ghost'){ const facing=Math.sign(f.vx||0)===Math.sign(o.x-fx)&&Math.abs(f.vx||0)>120&&Math.abs(dx)<700;
      o.shy+=((facing?1:0)-o.shy)*Math.min(1,dt*6); if(o.shy<0.5&&Math.abs(dx)<760){ const a=Math.atan2(fy-30-o.gy,dx); o.gx+=Math.cos(a)*80*dt; o.gy+=Math.sin(a)*80*dt; }
      o.x=o.gx; o.y=o.gy+Math.sin(T*2+o.ph)*8; o.dir=dx<0?-1:1; } }
  // 탄: 껍질로 빠르게 구르는 중이면 탄을 깬다. 그 밖에는 아프다
  for(let i=PROJ.length-1;i>=0;i--){ const p=PROJ[i]; p.t+=dt; p.vy+=(p.kind==='blob'?900:160)*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; let gone=p.t>4;
    if(p.y>gY(p.x)-p.r){ gone=true; puff(p.x,gY(p.x),5,'rgba(255,236,200,.9)',120,0.3,4,200); if(p.kind==='blob') PUDDLE.push({x:p.x,t:0}); }
    for(const k of rocks){ if(k.h<1400&&p.x>k.x&&p.x<k.x+k.w&&p.y>k.y&&p.y<k.y+k.h){ gone=true; break; } }
    if(!gone&&(state==='shell'||state==='flesh')){ const bs=state==='shell'?[ball]:drops; for(const b of bs){ if(Math.hypot(p.x-b.x,p.y-b.y)>b.r+p.r) continue; gone=true;
        if(state==='shell'&&p.kind!=='blob'&&Math.hypot(b.vx,b.vy)*(SKIN.pw||1)>SOLDIER_THR*0.9){ sparkle(p.x,p.y,6); sndTock&&sndTock(0.8); combo=(comboT>0?combo+1:1); comboT=2; }
        else { window.LASTHIT={k:p.kind,t:T}; if(state==='shell') hurtShell(Math.sign(b.x-p.x)||1,p.x,p.y); else hurtFlesh(b,Math.sign(b.x-p.x)||1); } break; } }
    if(gone) PROJ.splice(i,1); }
  for(let i=PUDDLE.length-1;i>=0;i--){ const q=PUDDLE[i]; q.t+=dt; if(q.t>1.3){ PUDDLE.splice(i,1); continue; } const f2=focus(); if(Math.abs(f2.x-q.x)<26&&f2.y>gY(q.x)-f2.r-12){ window.LASTHIT={k:'puddle',t:T}; if(state==='shell'&&ball.inv<=0) hurtShell(Math.sign(f2.x-q.x)||1,q.x,gY(q.x)); else if(state==='flesh') for(const d of drops) if(d.inv<=0) hurtFlesh(d,Math.sign(d.x-q.x)||1); } } }
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); stepMonsters(dt); foeSettle(); }; }
{ const _ll=loadLevel; loadLevel=function(id){ PROJ.length=0; PUDDLE.length=0; BLAST.length=0; _ll(id); }; }

// ───────── 얼굴: 모두 화가 나 있다. 흰자 위로 굵은 눈썹이 가운데로 내려오고, 송곳니가 있다
function mFace(o,x,y,s,opt){ opt=opt||{}; const f=focus(), lx=clamp((f.x-o.x)/260,-1,1), ly=clamp((f.y-o.y)/260,-1,1), hurt=o.pop>1.07, er=s*(opt.eye||0.2), sep=s*(opt.sep||0.36);
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  const ya=foeTurn(o)*0.42; x+=Math.sin(ya)*s*0.1;
  for(const sgn of (opt.one?[0]:[-1,1])){ const bp=opt.one?[0,1]:onBall(sgn*sep/s,ya), cx=x+(opt.one?0:bp[0]*s), cy=y; ctx.save(); if(!opt.one){ ctx.translate(cx,0); ctx.scale(clamp(bp[1],0.5,1.1),1); ctx.translate(-cx,0); }
    if(hurt){ ctx.strokeStyle=M_INK; ctx.lineWidth=s*0.08; ctx.beginPath(); ctx.moveTo(cx-(sgn||1)*er,cy-er); ctx.lineTo(cx+(sgn||1)*er*0.6,cy); ctx.lineTo(cx-(sgn||1)*er,cy+er); ctx.stroke(); ctx.restore(); continue; }
    ctx.fillStyle=opt.glow||'#fffaf2'; ctx.beginPath(); ctx.ellipse(cx,cy,er*(opt.one?1.5:1),er*(opt.one?1.4:1.1),0,0,TAU); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=s*0.045; ctx.stroke();
    ctx.fillStyle=opt.pupil||M_INK; ctx.beginPath(); ctx.ellipse(cx+lx*er*0.42,cy+ly*er*0.35+er*0.12,er*(opt.slit?0.18:0.5),er*(opt.slit?0.75:0.6),0,0,TAU); ctx.fill();
    // 눈 위를 덮는 눈꺼풀(찡그림)
    if(!opt.one){ ctx.fillStyle=opt.skin||'#f2e6d2'; ctx.beginPath(); ctx.moveTo(cx-er*1.3,cy-er*1.25); ctx.lineTo(cx+er*1.3,cy-er*1.25); ctx.lineTo(cx+er*1.3,cy-er*(sgn>0?0.85:0.2)); ctx.lineTo(cx-er*1.3,cy-er*(sgn>0?0.2:0.85)); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle=M_INK; ctx.lineWidth=s*(opt.brow||0.11); ctx.beginPath(); if(opt.one){ ctx.moveTo(cx-er*1.6,cy-er*1.8); ctx.lineTo(cx,cy-er*1.1); ctx.lineTo(cx+er*1.6,cy-er*1.8); }
    else { ctx.moveTo(cx+sgn*er*1.35,cy-er*1.75); ctx.lineTo(cx-sgn*er*0.95,cy-er*0.95); } ctx.stroke(); ctx.restore(); }
  const my=y+s*(opt.my||0.42), mw=s*(opt.mw||0.3); ctx.strokeStyle=M_INK; ctx.lineWidth=s*0.075; ctx.fillStyle='#5a2a36';
  if(opt.mouth==='grin'){ ctx.beginPath(); ctx.moveTo(x-mw*1.3,my-s*0.06); ctx.quadraticCurveTo(x,my+s*0.3,x+mw*1.3,my-s*0.06); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fff';
    for(let i=0;i<5;i++){ const tx=x-mw*1.1+i*mw*0.55; ctx.beginPath(); ctx.moveTo(tx-mw*0.18,my-s*0.05); ctx.lineTo(tx+mw*0.18,my-s*0.05); ctx.lineTo(tx,my+s*0.06); ctx.fill(); } }
  else if(opt.mouth==='open'){ ctx.beginPath(); ctx.ellipse(x,my+s*0.04,mw*0.75,s*0.16,0,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fff'; for(const k of [-1,1]){ ctx.beginPath(); ctx.moveTo(x+k*mw*0.5,my-s*0.09); ctx.lineTo(x+k*mw*0.25,my-s*0.09); ctx.lineTo(x+k*mw*0.38,my+s*0.04); ctx.fill(); } }
  else { ctx.beginPath(); ctx.moveTo(x-mw,my+s*0.07); ctx.quadraticCurveTo(x,my-s*0.1,x+mw,my+s*0.07); ctx.stroke();                  // 찡그린 입과 송곳니 둘
    ctx.fillStyle='#fff'; ctx.strokeStyle=M_INK; ctx.lineWidth=s*0.03; for(const k of [-1,1]){ const tx=x+k*mw*0.55, ty=my+s*0.01; ctx.beginPath(); ctx.moveTo(tx-s*0.05,ty); ctx.lineTo(tx+s*0.05,ty); ctx.lineTo(tx,ty-s*0.11); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  ctx.restore(); }
// 공통 왁스 질감: 위쪽 반짝임과 흘러내린 촛농
function waxShine(x,y,w,h){ ctx.fillStyle='rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(x-w*0.25,y-h*0.3,w*0.16,h*0.08,-0.5,0,TAU); ctx.fill(); }
function drips(x0,x1,y,col,n,len){ ctx.fillStyle=col; for(let i=0;i<n;i++){ const x=x0+(x1-x0)*(i+0.5)/n, l=len*(0.5+0.5*((i*7)%3)/2); ctx.beginPath(); ctx.moveTo(x-6,y); ctx.quadraticCurveTo(x-5,y+l,x,y+l+4); ctx.quadraticCurveTo(x+5,y+l,x+6,y); ctx.fill(); } }
function flame(x,y,s){ const fl=1+Math.sin(T*15+x)*0.1; const g=ctx.createRadialGradient(x,y-s*0.6,1,x,y-s*0.6,s*2.2); g.addColorStop(0,'rgba(255,200,110,.5)'); g.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y-s*0.6,s*2.2,0,TAU); ctx.fill();
  ctx.fillStyle='#ff8a3d'; ctx.beginPath(); ctx.moveTo(x,y-s*1.6*fl); ctx.quadraticCurveTo(x+s*0.8,y-s*0.4,x,y); ctx.quadraticCurveTo(x-s*0.8,y-s*0.4,x,y-s*1.6*fl); ctx.fill(); ctx.fillStyle='#ffe08a'; ctx.beginPath(); ctx.ellipse(x,y-s*0.45,s*0.25,s*0.45,0,0,TAU); ctx.fill(); }
function body(path,c1,c2,x,y,r){ const g=ctx.createLinearGradient(x,y-r,x,y+r); g.addColorStop(0,c1); g.addColorStop(1,c2); path(); ctx.fillStyle=g; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.6; ctx.stroke(); }

// ───────── 그리기 (각자 원점은 몸 가운데)
function drawMonster(o){ const r=o.r, d=foeTurn(o); ctx.save(); ctx.translate(o.x,o.y); const p=o.pop||1; ctx.scale(p,2-p); const k=o.kind;
  if(k==='grunt'){ // 몽당초 몸통에 흘러내린 촛농, 머리에 불붙은 심지. 뚜벅뚜벅 걷는다
    const st=Math.sin(T*7+o.ph), w=r*0.82, h=r*1.0; ctx.fillStyle=M_INK; for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(s*w*0.5,h+(s*st>0?-4:0),r*0.26,r*0.15,0,0,TAU); ctx.fill(); }
    body(()=>{ ctx.beginPath(); ctx.moveTo(-w,h*0.9); ctx.lineTo(-w*0.95,-h*0.75); ctx.quadraticCurveTo(-w*0.5,-h*1.05,0,-h*0.92); ctx.quadraticCurveTo(w*0.5,-h*1.05,w*0.95,-h*0.75); ctx.lineTo(w,h*0.9); ctx.quadraticCurveTo(0,h*1.05,-w,h*0.9); ctx.closePath(); },'#fffaf0',o.col,0,0,r);
    drips(-w*0.8,w*0.8,-h*0.82,'#fffaf0',3,r*0.35); waxShine(0,0,w*2,h*2); drawCracksOf(o);
    ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,-h*0.95); ctx.lineTo(d*3,-h*1.25); ctx.stroke(); flame(d*3,-h*1.25,7);
    for(const s of [-1,1]){ ctx.strokeStyle=M_INK; ctx.lineWidth=3.5; ctx.beginPath(); ctx.moveTo(s*w*0.95,h*0.1); ctx.lineTo(s*w*1.3,h*0.35+(s*st>0?-5:2)); ctx.stroke(); }
    mFace(o,d*r*0.08,-h*0.15,r,{skin:'#fffaf0'}); }
  else if(k==='hopper'){ // 위가 뾰족한 촛농 방울에 용수철 다리. 이를 드러내고 웃는다
    const sq=o.yy<6?0.16:-0.06, coil=Math.max(4,r*0.5-o.yy*0.08); ctx.strokeStyle='#8a6a52'; ctx.lineWidth=3; ctx.beginPath(); for(let i=0;i<=12;i++){ const yy=r*0.75+i/12*coil, xx=Math.sin(i*1.6)*r*0.3; i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy); } ctx.stroke();
    ctx.save(); ctx.scale(1+sq,1-sq); body(()=>{ ctx.beginPath(); ctx.moveTo(0,-r*1.35); ctx.bezierCurveTo(r*0.4,-r*0.8,r*1.05,-r*0.2,r*0.95,r*0.35); ctx.quadraticCurveTo(r*0.8,r*0.9,0,r*0.88); ctx.quadraticCurveTo(-r*0.8,r*0.9,-r*0.95,r*0.35); ctx.bezierCurveTo(-r*1.05,-r*0.2,-r*0.4,-r*0.8,0,-r*1.35); ctx.closePath(); },'#fff3ea',o.col,0,0,r);
    waxShine(0,0,r*2,r*2); drawCracksOf(o); mFace(o,d*r*0.06,0,r*0.95,{mouth:'grin',skin:'#fde6d8'}); ctx.restore(); }
  else if(k==='spiky'){ // 납작한 왁스 등에 촛농 가시 다섯. 위에서 밟으면 아프다
    const w=r*1.15, h=r*0.75; ctx.fillStyle='#e9b98a'; for(let i=0;i<5;i++){ const a=Math.PI*(1.12+i*0.19), sx=Math.cos(a)*w*0.85, sy=Math.sin(a)*h*0.95+h*0.2; ctx.save(); ctx.translate(sx,sy); ctx.rotate(a+Math.PI/2); ctx.beginPath(); ctx.moveTo(-8,4); ctx.lineTo(0,-r*0.75); ctx.lineTo(8,4); ctx.closePath(); ctx.fillStyle='#fff2dc'; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.4; ctx.stroke(); ctx.restore(); }
    body(()=>{ ctx.beginPath(); ctx.moveTo(-w,h); ctx.bezierCurveTo(-w*1.05,-h*0.6,w*1.05,-h*0.6,w,h); ctx.closePath(); },'#fff6e8',o.col,0,0,r); ctx.fillStyle=M_INK; for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(s*w*0.55,h+2,r*0.22,r*0.12,0,0,TAU); ctx.fill(); }
    drawCracksOf(o); mFace(o,d*r*0.35,h*0.25,r*0.75,{skin:'#fff6e8'}); }
  else if(k==='snail'){ // 몸은 민달팽이, 등껍질에 가시. 눈은 더듬이 끝에서 노려본다
    const bob=Math.sin(T*3+o.ph)*2; ctx.save(); ctx.scale(-d,1);
    body(()=>{ ctx.beginPath(); ctx.moveTo(-r*1.5,r*0.95); ctx.quadraticCurveTo(-r*1.7,r*0.1,-r*1.05,-r*0.1+bob); ctx.quadraticCurveTo(-r*0.6,r*0.25,-r*0.2,r*0.6); ctx.lineTo(r*1.25,r*0.95); ctx.closePath(); },'#d6f2e4','#9fd8bd',0,0,r);
    for(const s of [-1,1]){ ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-r*1.15+s*5,-r*0.05+bob); ctx.lineTo(-r*1.35+s*9,-r*0.7+bob); ctx.stroke(); }
    ctx.translate(r*0.25,0); const g=ctx.createRadialGradient(-r*0.2,-r*0.3,2,0,0,r); g.addColorStop(0,'#fff6e6'); g.addColorStop(0.5,'#ffc99a'); g.addColorStop(1,'#d9c19a'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r*0.95,0,TAU); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.6; ctx.stroke();
    ctx.strokeStyle='rgba(120,80,50,.6)'; ctx.lineWidth=3; ctx.beginPath(); for(let a=0;a<TAU*2.2;a+=0.2){ const rr2=r*0.8*(1-a/(TAU*2.4)); ctx.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2); } ctx.stroke();
    for(let i=0;i<4;i++){ const a=Math.PI*(1.15+i*0.23); ctx.save(); ctx.translate(Math.cos(a)*r*0.92,Math.sin(a)*r*0.92); ctx.rotate(a+Math.PI/2); ctx.beginPath(); ctx.moveTo(-6,2); ctx.lineTo(0,-r*0.45); ctx.lineTo(6,2); ctx.closePath(); ctx.fillStyle='#fff'; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2; ctx.stroke(); ctx.restore(); }
    drawCracksOf(o); ctx.restore();
    mFace(o,d*r*1.35,-r*0.8+bob,r*0.42,{one:true,skin:'#d6f2e4',my:0.95,eye:0.38}); }
  else if(k==='roller'){ // 공벌레: 평소에는 마디진 등에 다리 여럿, 굴러올 때는 마디진 공
    const rolling=o.phs==='roll'||o.phs==='wind';
    if(rolling){ ctx.save(); ctx.rotate(o.spin||0); body(()=>{ ctx.beginPath(); ctx.arc(0,0,r,0,TAU); },'#eef3ff','#97ade0',0,0,r); ctx.strokeStyle=M_INK; ctx.lineWidth=2.2; for(let i=-2;i<=2;i++){ ctx.beginPath(); ctx.ellipse(0,0,Math.abs(i)*r*0.22+r*0.1,r,0,0,TAU); if(i) ctx.stroke(); } ctx.restore();
      ctx.save(); ctx.translate(d*r*0.15,-r*0.05); mFace(o,0,0,r*0.7,{skin:'#d6e0f5'}); ctx.restore(); }
    else { ctx.fillStyle=M_INK; for(let i=0;i<4;i++){ const lx=-r*0.7+i*r*0.47, sw=Math.sin(T*10+i*1.4)*(o.phs==='dizzy'?5:2); ctx.beginPath(); ctx.ellipse(lx+sw,r*0.72,r*0.09,r*0.2,0.3,0,TAU); ctx.fill(); }
      body(()=>{ ctx.beginPath(); ctx.moveTo(-r*1.15,r*0.6); ctx.bezierCurveTo(-r*1.1,-r*0.95,r*1.1,-r*0.95,r*1.15,r*0.6); ctx.closePath(); },'#eef3ff','#97ade0',0,0,r); ctx.strokeStyle=M_INK; ctx.lineWidth=2.2;
      for(let i=1;i<4;i++){ const xx=-r*1.1+i*r*0.55; ctx.beginPath(); ctx.moveTo(xx,r*0.58); ctx.quadraticCurveTo(xx+r*0.05,-r*0.6,xx+r*0.2,-r*0.62); ctx.stroke(); }
      for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(d*r*1.0,0); ctx.quadraticCurveTo(d*r*1.4,-r*0.6+s*4,d*r*1.6,-r*0.8+s*8); ctx.stroke(); }
      if(o.phs==='dizzy'){ eyes(d*r*0.6,r*0.0,r*0.6,'dizzy',0,0,false); for(let i=0;i<3;i++){ const a=T*5+i*TAU/3; ctx.fillStyle='#ffe07a'; star5(ctx,Math.cos(a)*r*0.8,-r*1.0+Math.sin(a)*r*0.25,6,2.4); ctx.fill(); } }
      else mFace(o,d*r*0.62,r*0.05,r*0.6,{skin:'#d6e0f5'}); } }
  else if(k==='flyer'){ // 촛농 박쥐: 뾰족 귀, 가장자리가 물결진 날개, 송곳니
    const fl=Math.sin(T*(o.phs==='dive'?30:14)+o.ph);
    for(const s of [-1,1]){ ctx.save(); ctx.scale(s,1); ctx.rotate(-0.25+fl*0.5); ctx.beginPath(); ctx.moveTo(r*0.5,-r*0.2); ctx.quadraticCurveTo(r*1.3,-r*1.2,r*2.1,-r*0.5); ctx.quadraticCurveTo(r*1.85,-r*0.1,r*1.75,r*0.3); ctx.quadraticCurveTo(r*1.5,r*0.05,r*1.3,r*0.35); ctx.quadraticCurveTo(r*1.05,r*0.1,r*0.8,r*0.4); ctx.quadraticCurveTo(r*0.65,r*0.15,r*0.45,r*0.3); ctx.closePath();
      ctx.fillStyle='#b98fb4'; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.4; ctx.stroke(); ctx.restore(); }
    body(()=>{ ctx.beginPath(); ctx.moveTo(-r*0.8,-r*0.3); ctx.lineTo(-r*0.75,-r*1.25); ctx.lineTo(-r*0.3,-r*0.72); ctx.quadraticCurveTo(0,-r*0.82,r*0.3,-r*0.72); ctx.lineTo(r*0.75,-r*1.25); ctx.lineTo(r*0.8,-r*0.3); ctx.quadraticCurveTo(r*0.95,r*0.55,0,r*0.85); ctx.quadraticCurveTo(-r*0.95,r*0.55,-r*0.8,-r*0.3); ctx.closePath(); },'#fbe4ee',o.col,0,0,r);
    drawCracksOf(o); mFace(o,0,-r*0.05,r*0.85,{skin:'#fbe4ee',mouth:o.phs==='dive'?'open':''}); }
  else if(k==='stomper'){ // 키캡 쿵쿵이: 아래쪽이 톱니처럼 깨진 큰 키캡
    const shk=o.phs==='warn'?Math.sin(T*80)*2.5:0; ctx.translate(shk,0); const s=r*1.05;
    if(o.phs==='up'||o.phs==='warn'){ ctx.fillStyle='rgba(80,60,120,'+(o.phs==='warn'?0.35:0.15)+')'; ctx.beginPath(); ctx.ellipse(0,o.yy+r+2,r*(0.6+0.4*(1-o.yy/o.up)),6,0,0,TAU); ctx.fill(); }
    body(()=>{ ctx.beginPath(); ctx.moveTo(-s,-s+12); ctx.quadraticCurveTo(-s,-s,-s+12,-s); ctx.lineTo(s-12,-s); ctx.quadraticCurveTo(s,-s,s,-s+12); ctx.lineTo(s,s); for(let i=6;i>=0;i--){ ctx.lineTo(-s+i*s/3,i%2?s-12:s); } ctx.closePath(); },'#f6f1ff','#b9a4ec',0,0,s);
    ctx.fillStyle='rgba(255,255,255,.7)'; rr(-s+8,-s+6,s*2-16,s*0.5,10); ctx.fill(); drawCracksOf(o);
    mFace(o,0,s*0.1,r*1.05,{skin:'#ece4ff',mouth:o.phs==='down'||o.phs==='slam'?'open':'grin',brow:0.14}); }
  else if(k==='guard'){ // 박자 기사: 키 큰 갑옷, 투구 틈으로 빛나는 눈, 깃털 장식, 방패
    const w=r*0.85, h=r*1.15; body(()=>{ rr(-w,-h,w*2,h*2,w*0.7); },'#f4f0ff','#a89bd6',0,0,h); ctx.fillStyle='#6d5fa8'; rr(-w*0.95,-h*0.55,w*1.9,h*0.38,8); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.4; ctx.stroke();
    ctx.fillStyle='#ffd26a'; for(const s of [-1,1]){ ctx.save(); ctx.translate(d*w*0.1+s*w*0.4,-h*0.36); ctx.rotate(s*-0.35*d); ctx.beginPath(); ctx.ellipse(0,0,w*0.22,h*0.07,0,0,TAU); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle=M_INK; ctx.lineWidth=4; for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(d*w*0.1+s*w*0.62,-h*0.62); ctx.lineTo(d*w*0.1+s*w*0.12,-h*0.48); ctx.stroke(); }
    ctx.fillStyle='#ff7aa8'; ctx.beginPath(); ctx.moveTo(0,-h); ctx.quadraticCurveTo(-d*r*0.9,-h*1.6,-d*r*1.1,-h*1.1+Math.sin(T*4)*4); ctx.quadraticCurveTo(-d*r*0.5,-h*1.15,0,-h); ctx.fill(); ctx.stroke(); drawCracksOf(o);
    const sy=-r*0.9*o.shield+r*0.35*(1-o.shield); ctx.save(); ctx.translate(d*r*1.05,sy); body(()=>{ ctx.beginPath(); ctx.moveTo(-r*0.32,-r*0.75); ctx.lineTo(r*0.32,-r*0.75); ctx.lineTo(r*0.32,r*0.3); ctx.quadraticCurveTo(0,r*0.9,-r*0.32,r*0.3); ctx.closePath(); },'#ffffff','#cdbff0',0,0,r);
    ctx.fillStyle=o.shield>0.5?'#ffcf5a':'rgba(140,120,180,.4)'; star5(ctx,0,-r*0.12,r*0.18,r*0.08); ctx.fill(); ctx.restore(); }
  else if(k==='cannon'){ // 촛대 포탑: 받침 위의 굵은 촛대 포신이 주인공을 겨눈다. 쏘기 전에 포구가 달아오른다
    const warm=clamp(1-o.cd/0.55,0,1); ctx.fillStyle='#8a6a52'; rr(-r*1.0,r*0.55,r*2.0,r*0.45,8); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.4; ctx.stroke();
    ctx.save(); ctx.translate(0,-r*0.35); ctx.rotate(o.aim); ctx.translate(-(o.kick||0)*8,0); body(()=>{ rr(-r*0.3,-r*0.42,r*1.85,r*0.84,r*0.3); },'#fff4e4','#d9b58c',0,0,r);
    ctx.fillStyle='rgba(255,'+(150-warm*60)+',80,'+(0.3+warm*0.6)+')'; ctx.beginPath(); ctx.ellipse(r*1.55,0,r*0.16,r*0.4,0,0,TAU); ctx.fill(); drips(r*0.1,r*1.3,-r*0.42,'#fff4e4',3,r*0.22); ctx.restore();
    body(()=>{ ctx.beginPath(); ctx.arc(0,-r*0.1,r*0.72,Math.PI*0.9,Math.PI*2.1); ctx.lineTo(r*0.8,r*0.6); ctx.lineTo(-r*0.8,r*0.6); ctx.closePath(); },'#fff7ea',o.col,0,0,r); drawCracksOf(o);
    mFace(o,0,r*0.05,r*0.62,{skin:'#fff7ea',mouth:warm>0.4?'open':''}); }
  else if(k==='thrower'){ // 불똥 도깨비: 뿔 둘, 꼬리, 손에 든 불똥
    const w=r*0.9; ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-d*w*0.8,r*0.4); ctx.quadraticCurveTo(-d*w*1.6,r*0.2,-d*w*1.5,-r*0.3); ctx.stroke(); ctx.fillStyle='#ff9a6b'; ctx.beginPath(); ctx.moveTo(-d*w*1.5,-r*0.5); ctx.lineTo(-d*w*1.35,-r*0.2); ctx.lineTo(-d*w*1.65,-r*0.25); ctx.fill();
    body(()=>{ ctx.beginPath(); ctx.moveTo(-w,r*0.85); ctx.quadraticCurveTo(-w*1.15,-r*0.2,-w*0.55,-r*0.8); ctx.lineTo(-w*0.75,-r*1.35); ctx.lineTo(-w*0.2,-r*0.92); ctx.quadraticCurveTo(0,-r*0.98,w*0.2,-r*0.92); ctx.lineTo(w*0.75,-r*1.35); ctx.lineTo(w*0.55,-r*0.8); ctx.quadraticCurveTo(w*1.15,-r*0.2,w,r*0.85); ctx.closePath(); },'#ffe0cc',o.col,0,0,r);
    drawCracksOf(o); mFace(o,d*r*0.05,-r*0.15,r*0.85,{skin:'#ffe0cc',mouth:'grin'});
    const hx=d*w*1.05, hy=-r*0.5-o.hold*r*0.5; ctx.strokeStyle=M_INK; ctx.lineWidth=3.5; ctx.beginPath(); ctx.moveTo(d*w*0.8,0); ctx.lineTo(hx,hy+8); ctx.stroke(); if(o.hold>0.05){ const g=ctx.createRadialGradient(hx,hy,1,hx,hy,16); g.addColorStop(0,'#fff2b0'); g.addColorStop(0.5,'#ff9a3d'); g.addColorStop(1,'rgba(255,120,60,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(hx,hy,16*o.hold+4,0,TAU); ctx.fill(); } }
  else if(k==='bomber'){ // 심지 폭탄: 동그란 몸이지만 굵은 심지와 발, 불붙으면 빨갛게 깜빡인다. 뛰기 전에 납작 웅크리고, 뛰면 길쭉해지고, 터지기 직전에 부푼다
    { const q=o.phs==='crouch'?clamp(o.bt/BOMB.crouch,0,1):0, sx=o.phs==='crouch'?1+0.28*q+Math.sin(T*50)*0.03*q:o.phs==='leap'?0.88:o.phs==='land'?1.12+Math.sin(T*60)*0.05:1, sy=o.phs==='crouch'?1-0.3*q:o.phs==='leap'?1.14:o.phs==='land'?1.08:1; ctx.translate(0,r*(1-sy)); if(o.phs==='fly') ctx.rotate(o.bt*14*(o.vx<0?-1:1)); if(o.phs==='run'){ ctx.translate(0,-Math.abs(Math.sin(T*13))*r*0.16); ctx.rotate(d*0.16+Math.sin(T*13)*0.06); } ctx.scale(sx,sy); }
    const lit=bombLit(o), blink=lit&&((T*(o.fuse>=0?18:8))|0)%2; ctx.fillStyle=M_INK; for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(s*r*0.45,r*0.9+(Math.sin(T*(o.phs==='run'?26:9)+s*1.57)>0&&o.phs!=='fly'?(o.phs==='run'?-7:-3):0),r*0.25,r*0.14,0,0,TAU); ctx.fill(); }
    body(()=>{ ctx.beginPath(); ctx.arc(0,0,r*0.95,0,TAU); },blink?'#ff9a8a':'#8a7c90',blink?'#d0402e':'#4a3f52',0,0,r); ctx.fillStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-r*0.35,-r*0.45,r*0.25,r*0.12,-0.6,0,TAU); ctx.fill();
    ctx.fillStyle='#a99db0'; rr(-r*0.25,-r*1.15,r*0.5,r*0.3,4); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2; ctx.stroke(); ctx.strokeStyle='#e8d6b8'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,-r*1.15); ctx.quadraticCurveTo(r*0.3,-r*1.5,r*0.1,-r*1.7); ctx.stroke();
    if(lit){ for(let i=0;i<4;i++){ const a=T*20+i*1.6; ctx.fillStyle=i%2?'#ffe07a':'#ff8a3d'; ctx.beginPath(); ctx.arc(r*0.1+Math.cos(a)*6,-r*1.72+Math.sin(a)*6,2.5,0,TAU); ctx.fill(); } }
    mFace(o,d*r*0.1,-r*0.05,r*0.8,{skin:blink?'#ff9a8a':'#8a7c90',glow:'#fff3c4',mouth:lit?'open':''}); }
  else if(k==='ghost'){ // 그을음 유령: 꼬리가 들쭉날쭉한 연기 몸. 마주 오면 두 손으로 얼굴을 가린다
    ctx.globalAlpha=0.55+0.35*(1-o.shy); body(()=>{ ctx.beginPath(); ctx.moveTo(-r,0); ctx.bezierCurveTo(-r,-r*1.35,r,-r*1.35,r,0); for(let i=0;i<=5;i++){ const x=r-i*r*0.4, y=r*(0.75+(i%2?0.35:0))+Math.sin(T*6+i)*4; ctx.lineTo(x,y); } ctx.closePath(); },'#f1edf8','#a99cbf',0,0,r);
    if(o.shy>0.5){ ctx.globalAlpha=1; mFace(o,0,-r*0.25,r*0.85,{skin:'#e7e1f1'}); ctx.fillStyle='#d9d1e8'; ctx.strokeStyle=M_INK; ctx.lineWidth=2.4; for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(s*r*0.32,-r*0.28,r*0.3,r*0.24,s*0.3,0,TAU); ctx.fill(); ctx.stroke(); } }
    else { ctx.globalAlpha=1; mFace(o,d*r*0.1,-r*0.3,r*0.9,{skin:'#e7e1f1',mouth:'open',pupil:'#ff6b8a'}); } ctx.globalAlpha=1; }
  ctx.restore(); }
drawFoe=function(o){ drawBombZone(o); EYE_DULL=true; try{ drawMonster(o); } finally { EYE_DULL=false; } drawFoeHabit(o); };
// 몬스터는 늘 화가 나 있다(맞은 직후만 질끈). '!'는 발견했을 때만
foeMood=function(o){ const near=foeNear(o); if(near&&!o.saw){ o.saw=true; o.alertT=T; } if(!near&&o.saw&&Math.abs(focus().x-o.x)>520) o.saw=false; return o.pop>1.06?'squeeze':'angry'; };
{ const _h=drawFoeHabit; drawFoeHabit=function(o){ foeMood(o); if(o.kind==='snail'){ const s=o.alertT; if(!(s&&T-s<0.75)) return; } _h(o); }; }
// 탄과 불 웅덩이
{ const _mf=drawMechFront; drawMechFront=function(x0,x1){ _mf(x0,x1);
    for(const q of PUDDLE){ const k=1-q.t/1.3, y=gY(q.x); ctx.fillStyle='rgba(255,140,60,'+(0.55*k)+')'; ctx.beginPath(); ctx.ellipse(q.x,y-2,26,7,0,0,TAU); ctx.fill(); for(let i=0;i<3;i++) flame(q.x-14+i*14,y-2,5*k+2); }
    for(const p of PROJ){ ctx.save(); ctx.translate(p.x,p.y); if(p.kind==='blob'){ const g=ctx.createRadialGradient(0,0,1,0,0,p.r*1.8); g.addColorStop(0,'#fff2b0'); g.addColorStop(0.5,'#ff9a3d'); g.addColorStop(1,'rgba(255,120,60,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,p.r*1.8,0,TAU); ctx.fill(); }
      else { ctx.rotate(Math.atan2(p.vy,p.vx)); ctx.fillStyle='rgba(255,230,190,.45)'; ctx.beginPath(); ctx.ellipse(-p.r*1.6,0,p.r*1.8,p.r*0.6,0,0,TAU); ctx.fill(); const g=ctx.createRadialGradient(-2,-3,1,0,0,p.r); g.addColorStop(0,'#fffdf4'); g.addColorStop(1,'#e2a764'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,p.r,0,TAU); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2; ctx.stroke(); }
      ctx.restore(); } }; }

// ───────── 배치: 월드마다 등장하는 몬스터. 쏘는 몬스터는 1월드부터 나온다
const MPOOL=[null,['grunt','hopper','spiky','cannon','grunt'],['snail','hopper','thrower','spiky','cannon'],['roller','grunt','bomber','cannon','thrower'],['flyer','ghost','thrower','bomber','snail'],['stomper','guard','ghost','cannon','spiky','bomber']];
function makeFoe(k,x){ if(k==='grunt'){ const o=soldier(x,{range:30}); o.kind='grunt'; o.nodraw=true; o.dir=-1; FOES.push(o); return o; } if(k==='hopper') return hopper(x); if(k==='snail') return snail(x); if(k==='roller') return roller(x); if(k==='flyer') return flyer(x,210); if(k==='stomper') return stomper(x,240);
  if(k==='guard') return guard(x); if(k==='spiky') return spiky(x); if(k==='cannon') return cannon(x); if(k==='thrower') return thrower(x); if(k==='bomber') return bomber(x); if(k==='ghost') return ghost(x,150); return soldier(x,{range:30}); }
foeOf=function(w,x,R){ const pool=MPOOL[w]||MPOOL[1], r=R?R():Math.random(); return makeFoe(pool[(r*pool.length)|0],x); };
for(let w=1;w<=5;w++) WFOES[w]=MPOOL[w].filter(k=>k!=='grunt');
mixFoes=(function(_m){ return function(w,id){ const kinds=WFOES[w]; if(!kinds) return; const R=mul32((id||'').split('').reduce((a,c)=>a*31+c.charCodeAt(0),7)); let n=0;
  for(const o of waxes.slice()){ if(o.type!=='soldier'||o.kind||o.wick||o.frost||o.boss||o.hero||o.capture) continue; if(R()<(id==='s53'?0.25:0.6)){ const k=kinds[(n++)%kinds.length], x=o.x0??o.x; o.alive=false; o.nodraw=true; o.gone=true; const i=waxes.indexOf(o); if(i>=0) waxes.splice(i,1); makeFoe(k,x); } } }; })(mixFoes);

// ───────── 단단한 왁스: 줄무늬와 '빨리!' 화살표. 충격량이 950을 넘어야 금이 가고, 1330을 넘으면 한 번에 깨진다
{ const _mf=drawMechFront; drawMechFront=function(x0,x1){ _mf(x0,x1);
    for(const o of waxes){ if(!o.alive||!o.hard||o.x<x0-200||o.x>x1+200) continue; ctx.save(); ctx.translate(o.x,o.y); rr(-o.w/2,-o.h/2,o.w,o.h,12); ctx.save(); ctx.clip();
      ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=7; for(let i=-2;i<=3;i++){ ctx.beginPath(); ctx.moveTo(-o.w/2+i*o.w*0.3,o.h/2); ctx.lineTo(-o.w/2+i*o.w*0.3+o.h*0.6,-o.h/2); ctx.stroke(); } ctx.restore();
      rr(-o.w/2,-o.h/2,o.w,o.h,12); ctx.strokeStyle='#9a6a3a'; ctx.lineWidth=4; ctx.stroke();
      const a=0.55+0.45*Math.sin(T*6); ctx.strokeStyle='rgba(255,255,255,'+a+')'; ctx.lineWidth=5; ctx.lineCap='round'; ctx.lineJoin='round'; for(const dx of [-10,6]){ ctx.beginPath(); ctx.moveTo(dx-6,-12); ctx.lineTo(dx+6,0); ctx.lineTo(dx-6,12); ctx.stroke(); }
      ctx.restore(); } }; }

// ───────── 보스 장식: 동그란 몸에 팔, 다리, 망토, 이빨, 뿔을 달아 보스마다 다른 실루엣을 만든다
function fang(x,y,s,dir){ ctx.fillStyle='#fff'; ctx.strokeStyle=M_INK; ctx.lineWidth=Math.max(1.5,s*0.12); ctx.beginPath(); ctx.moveTo(x-s*0.5,y); ctx.lineTo(x+s*0.5,y); ctx.lineTo(x,y+s*(dir||1)); ctx.closePath(); ctx.fill(); ctx.stroke(); }
function bossFangs(x,y,s){ const my=y+s*0.38; fang(x-s*0.09,my,s*0.09); fang(x+s*0.09,my,s*0.09); }
function arm(x0,y0,x1,y1,w,col){ ctx.strokeStyle=M_INK; ctx.lineWidth=w+5; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke(); ctx.strokeStyle=col; ctx.lineWidth=w; ctx.stroke(); }
const BOSSART={
  b1:{ back(B){ const o=waxes.find(q=>q.type==='boss'&&q.r===150); if(!o||!o.alive) return; const r=o.r, sw=Math.sin(T*3)*0.25;
      ctx.save(); ctx.translate(o.x,o.y);
      // 아래에 매단 곤돌라와 밧줄
      ctx.strokeStyle='#8a6a52'; ctx.lineWidth=3; for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(s*r*0.35,r*0.85); ctx.lineTo(s*r*0.28,r*1.45); ctx.stroke(); }
      body(()=>{ ctx.beginPath(); ctx.moveTo(-r*0.38,r*1.4); ctx.lineTo(r*0.38,r*1.4); ctx.lineTo(r*0.3,r*1.75); ctx.lineTo(-r*0.3,r*1.75); ctx.closePath(); },'#e8b47c','#a8703c',0,r*1.5,r*0.3);
      // 양옆의 견장 팔: 오른손은 칼, 왼손은 방패
      arm(r*0.85,0,r*1.25,r*0.25+Math.sin(T*4)*10,22,'#f3e6d4'); arm(-r*0.85,0,-r*1.2,r*0.3,22,'#f3e6d4');
      ctx.save(); ctx.translate(r*1.27,r*0.25+Math.sin(T*4)*10); ctx.rotate(-0.9+sw); ctx.fillStyle='#e9eef8'; ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-6,0); ctx.lineTo(-4,-r*0.9); ctx.quadraticCurveTo(0,-r*1.0,6,-r*0.88); ctx.lineTo(6,0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='#ffcf5a'; ctx.fillRect(-16,-4,32,10); ctx.strokeRect(-16,-4,32,10); ctx.restore();
      body(()=>{ ctx.beginPath(); ctx.ellipse(-r*1.22,r*0.32,r*0.28,r*0.36,0,0,TAU); },'#c0574c','#7a2e3e',-r*1.22,r*0.32,r*0.36); ctx.fillStyle='#ffd65a'; star5(ctx,-r*1.22,r*0.3,r*0.14,r*0.06); ctx.fill();
      for(const s of [-1,1]){ ctx.fillStyle='#ffd65a'; ctx.beginPath(); ctx.ellipse(s*r*0.82,-r*0.05,r*0.22,r*0.1,s*0.3,0,TAU); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.5; ctx.stroke(); for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(s*(r*0.66+i*r*0.1),r*0.02); ctx.lineTo(s*(r*0.68+i*r*0.1),r*0.16); ctx.stroke(); } }
      ctx.restore(); },
    front(B){ const o=waxes.find(q=>q.type==='boss'&&q.r===150); if(!o||!o.alive) return; ctx.save(); ctx.translate(o.x,o.y); bossFangs(0,-o.r*0.15,o.r*0.9); ctx.restore(); } },
  b2:{ back(B){ const o=waxes.find(q=>q.type==='boss'&&q.r===170); if(!o||!o.alive) return; const r=o.r; ctx.save(); ctx.translate(o.x,o.y);
      // 머리에 늘어진 슬라임 뿔 둘, 바닥에 흘러내린 웅덩이
      for(const s of [-1,1]){ ctx.save(); ctx.translate(s*r*0.55,-r*0.7); ctx.rotate(s*(0.5+Math.sin(T*2+s)*0.15)); body(()=>{ ctx.beginPath(); ctx.moveTo(-r*0.13,0); ctx.quadraticCurveTo(-r*0.05,-r*0.55,r*0.02,-r*0.62); ctx.quadraticCurveTo(r*0.1,-r*0.5,r*0.13,0); ctx.closePath(); },'#c7b3f2','#8a6ed6',0,-r*0.3,r*0.3); ctx.fillStyle='#ffe07a'; ctx.beginPath(); ctx.arc(r*0.02,-r*0.62,r*0.07,0,TAU); ctx.fill(); ctx.restore(); }
      ctx.fillStyle='rgba(161,132,230,.6)'; ctx.beginPath(); ctx.ellipse(0,r*0.85,r*1.25,r*0.16,0,0,TAU); ctx.fill(); ctx.restore(); },
    front(B){ const o=waxes.find(q=>q.type==='boss'&&q.r===170); if(!o||!o.alive) return; const r=o.r, cy=r*0.22, open=B.ph==='open'; ctx.save(); ctx.translate(o.x,o.y);
      // 핵을 둘러싼 커다란 입과 이빨: 삼키는 괴물이다
      ctx.strokeStyle='#5a2a36'; ctx.lineWidth=7; ctx.beginPath(); ctx.ellipse(0,cy,62+(open?14:0),58+(open?18:0),0,0,TAU); ctx.stroke();
      for(let i=0;i<10;i++){ const a=i/10*TAU+0.3, R=60+(open?14:0); const x=Math.cos(a)*R, y=cy+Math.sin(a)*(R-2); ctx.save(); ctx.translate(x,y); ctx.rotate(a+Math.PI/2); fang(0,0,13,1); ctx.restore(); }
      bossFangs(0,-r*0.45,r*0.8); ctx.restore(); } },
  b3:{ front(B){ if(!B.pts||B.wait>0) return; const p=B.pts[0], d=B.dir||1; ctx.save(); ctx.translate(p[0],p[1]);
      // 뱀 머리: 뿔 둘, 아래턱과 송곳니, 날름거리는 혀
      for(const s of [-1,1]){ ctx.save(); ctx.translate(-d*8+s*12,-26); ctx.rotate(-d*0.5+s*0.25); ctx.fillStyle='#fff6dd'; ctx.beginPath(); ctx.moveTo(-6,4); ctx.lineTo(0,-26); ctx.lineTo(6,4); ctx.closePath(); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.5; ctx.stroke(); ctx.restore(); }
      const tg=Math.max(0,Math.sin(T*5)); if(tg>0.2){ ctx.strokeStyle='#e0505a'; ctx.lineWidth=4; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(d*28,10); ctx.lineTo(d*(28+26*tg),12); ctx.lineTo(d*(36+30*tg),4); ctx.moveTo(d*(28+26*tg),12); ctx.lineTo(d*(36+30*tg),20); ctx.stroke(); }
      fang(d*12,10,9); fang(d*24,9,8); ctx.restore(); } },
  b4:{ back(B){ const body=waxes.find(q=>q.type==='boss'&&q.r===190); if(!body||!body.alive) return; const r=body.r; ctx.save(); ctx.translate(body.x,body.y);
      // 왕의 망토와 발, 홀
      body2(()=>{ ctx.beginPath(); ctx.moveTo(-r*0.7,-r*0.75); ctx.quadraticCurveTo(-r*1.45,r*0.2,-r*1.25,r*1.02); ctx.lineTo(r*1.25,r*1.02); ctx.quadraticCurveTo(r*1.45,r*0.2,r*0.7,-r*0.75); ctx.closePath(); },'#e25a78','#9a2e4c');
      ctx.fillStyle='#fffaf2'; ctx.fillRect(-r*1.28,r*0.92,r*2.56,r*0.14); ctx.fillStyle=M_INK; for(let i=0;i<9;i++){ ctx.beginPath(); ctx.arc(-r*1.15+i*r*0.29,r*0.99,3.5,0,TAU); ctx.fill(); }
      ctx.fillStyle=M_INK; for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(s*r*0.45,r*0.98,r*0.24,r*0.11,0,0,TAU); ctx.fill(); }
      arm(r*0.85,r*0.1,r*1.15,-r*0.05+Math.sin(T*3)*8,26,'#f6a9c5'); ctx.strokeStyle='#c9922e'; ctx.lineWidth=9; ctx.beginPath(); ctx.moveTo(r*1.15,r*0.35); ctx.lineTo(r*1.18,-r*0.75); ctx.stroke(); ctx.fillStyle='#ffd65a'; ctx.beginPath(); ctx.arc(r*1.18,-r*0.82,r*0.1,0,TAU); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.stroke();
      ctx.restore(); },
    front(B){ const body=waxes.find(q=>q.type==='boss'&&q.r===190); if(!body||!body.alive) return; ctx.save(); ctx.translate(body.x,body.y); const r=body.r;
      ctx.strokeStyle='#7a4a3a'; ctx.lineWidth=10; ctx.lineCap='round'; for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(s*6,-r*0.05); ctx.quadraticCurveTo(s*r*0.25,-r*0.12,s*r*0.38,-r*0.02+Math.sin(T*3)*4); ctx.stroke(); }   // 왕의 수염
      bossFangs(0,-r*0.35,r*0.75); ctx.restore(); } } };
function body2(path,c1,c2){ body(path,c1,c2,0,0,100); }
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); const A=BOSSART[id], B=MECH.boss; if(!A||!B||B._art) return; B._art=1; const _d=B.draw; B.draw=function(){ if(A.back) A.back(B); _d.apply(this,arguments); if(A.front) A.front(B); }; }; }
