// ════════ 친구마다 하나의 확실한 힘, 한눈에 구별되는 껍질, 친구마다 다른 길 ════════
// 전용 스킬과 게이지를 없앤 대신, 왁스를 고르는 순간부터 그 친구의 힘을 마음대로 쓴다.
'use strict';

// ───────── 1. 늘 가진 힘의 설명
Object.assign(TRAIT.wakppu,{name:{en:'Lantern mend',ko:'등불 수선'},desc:{en:'Once per stage, the lantern mends the shell just before it breaks. If you lose the shell in front of wax, the lantern puts it back on. Hidden friends glow nearby.',ko:'판마다 한 번, 껍질이 깨지기 직전에 등불이 고쳐 준다. 껍질 없이 왁스 앞에 막히면 등불이 껍질을 다시 입혀 준다. 숨은 친구가 가까우면 빛난다.'}});
Object.assign(TRAIT.torr,{name:{en:'Ground pound',ko:'쿵 내려찍기'},desc:{en:'Tap in the air to slam straight down. Hits hard, and slams break even Torr boxes. One wall kick.',ko:'공중에서 누르면 곧장 내리꽂힌다. 세게 부딪고, 내려찍으면 또르 상자도 깨진다. 벽차기 한 번.'}});
Object.assign(TRAIT.chewy,{name:{en:'Sticky body',ko:'찰싹 몸'},desc:{en:'Sticks to every wall and wall kicks without limit. Climbs where nobody else can.',ko:'모든 벽에 찰싹 붙고 벽차기를 끝없이 한다. 남들이 못 오르는 곳을 오른다.'}});
Object.assign(TRAIT.rainbow,{name:{en:'Glide and dive',ko:'활공과 급강하'},desc:{en:'Hold in the air to glide and ride rising air. Let go to dive fast.',ko:'공중에서 누르고 있으면 활공하며 올라가는 바람을 탄다. 떼면 빠르게 내리꽂는다.'}});
Object.assign(I18N.ko,{mendNow:'등불이 껍질을 고쳤어!',mendStuck:'등불이 껍질을 다시 입혀 줬어!',slamHint:'공중에서 누르면 쿵 내려찍기!',diveHint:'손을 떼면 급강하!',nookTip:'친구마다 보물에 가는 길이 달라!',hardWax:'또르 상자는 또르만 깰 수 있어.'});
Object.assign(I18N.en,{mendNow:'The lantern mended your shell!',mendStuck:'The lantern put your shell back on!',slamHint:'Tap in the air: ground pound!',diveHint:'Let go to dive!',nookTip:'Each friend has a different way to the treasure!',hardWax:'Only Torr can break a Torr box.'});

// ───────── 2. 작은 말랑이: 등불 수선(판마다 한 번)
// 친구마다 껍질을 지키는 방식이 다르다. 숫자는 overcoat.js의 GUARD에 있다
Object.assign(TRAIT.wakppu.desc,{en:'Cracks heal by themselves while you stay unhurt. Once per stage the lantern saves the shell just before it breaks.',ko:'맞지 않고 버티면 금이 저절로 아문다. 판마다 한 번은 깨지기 직전에 등불이 껍질을 지켜 준다.'});
Object.assign(TRAIT.sparkle.desc,{en:'Jumps once more in the air, and nothing can hurt it at that moment. Pulls glitter in and rolls fastest. Thinnest shell.',ko:'공중에서 한 번 더 뛰고, 뛰는 순간에는 다치지 않는다. 반짝이를 끌어모으고 가장 빠르다. 껍질은 가장 얇다.'});
Object.assign(TRAIT.torr.desc,{en:'Tap in the air to slam down and smash hard wax. Thickest shell with two outer layers. Jumps low.',ko:'공중에서 누르면 내리꽂아 단단한 왁스도 깬다. 껍질이 가장 두껍고 겉왁스도 두 겹이다. 점프는 낮다.'});
Object.assign(TRAIT.chewy.desc,{en:'Sticks to every wall and jumps highest. Bounces back out of each pit once. Tough shell.',ko:'모든 벽에 붙고 가장 높이 뛴다. 구덩이에 빠져도 구덩이마다 한 번은 튀어나온다. 껍질이 질기다.'});
Object.assign(TRAIT.rainbow.desc,{en:'Hold to glide, let go to dive. The outer wax grows back again and again.',ko:'누르면 활공하고 떼면 내리꽂는다. 겉왁스가 벗겨져도 잠시 뒤 다시 돋아난다.'});
const MEND={used:false};
function mendFx(x,y){ bursts.push({x,y,t:0,r:130,ring:true,gold:true}); sparkle(x,y,16); confettiAt(x,y,'#9fe8cf'); sndCoat(); vib([12,30,18]); if(AC){ const q=AC.currentTime; [4,7,11].forEach((n,i)=>bell(n,q+i*0.07,0.12)); } setFace('proud',1.2); }
// how: 'hit' 깨지기 직전, 'stuck' 껍질 없이 왁스 앞에 막힘
function lanternMend(how){ if(COMPID!=='wakppu'||MEND.used||!LV||LV.boss||LV.id==='s11'||(LV.id==='play'||LV.id==='tut')) return false;
  if(how==='stuck'){ if(state!=='flesh'||!drops.length) return false; const q=drops.reduce((a,b)=>b.m>a.m?b:a); MEND.used=true; toShell(q.x,curSize()); ball.y=Math.min(ball.y,q.y); mendFx(ball.x,ball.y); showNote(tr('mendStuck'),3000); return true; }
  MEND.used=true; ball.cracks=0; ball.crk=[]; ball.coat=0.3; ball.inv=1.0; hudT=T; mendFx(ball.x,ball.y); bubble(tr('mendNow'),1.8); return true; }
loadLevel=(function(_l){ return function(){ MEND.used=false; return _l.apply(this,arguments); }; })(loadLevel);

// ───────── 3. 또르: 쿵 내려찍기 / 무지개: 놓으면 급강하
function torrSlam(){ const b=ball; if(COMPID!=='torr'||state!=='shell'||b.on||b.cling||b.wk||b.slam) return false;
  if(b.gT<0.18||gY(b.x)-(b.y+b.r)<150) return false;
  b.slam=true; b.vx*=0.15; b.vy=1750; b.launchT=0.4; b.va=0; b.sq=-0.6;
  for(let i=0;i<10;i++) parts.push({x:b.x+rnd(-b.r,b.r),y:b.y-b.r,vx:rnd(-40,40),vy:-rnd(60,160),life:0.35,max:0.35,col:i%2?'#cfe1fb':'#fff',size:rnd(5,9)});
  if(AC){ const q=AC.currentTime; tone(q,0.18,'sine',420,120,0.12); } vib(14); return true; }
// 누르기와 잇는 일은 friends.js의 AIRMOVE가 한다

function hardHit(o,n,x,y){ o.hp-=n; if(o.hp<=0) shatter(o,x,y,0,-300,{quiet:false}); else { crackStage(o,x,y); o.pop=1.15; } }
stepBall=(function(_sb){ return function(dt){ const b=ball, wasOn=b.on; _sb(dt); if(state!=='shell') return;
  // 내려찍고 땅에 닿았다: 더 넓게, 단단한 왁스까지 깬다
  if(COMPID==='torr'&&b.slam&&b.on&&!wasOn){ b.slam=false; const R=240; bursts.push({x:b.x,y:b.y+b.r,t:0,r:R,ring:true,gold:true}); shake=Math.max(shake,15); stop(0.06);
    for(const o of waxes){ if(!o.alive||o.boss||o.float||o.type==='plate'||o.type==='soldier') continue; const d=Math.hypot(o.x-b.x,o.y-b.y); if(d>R+(o.round?o.r:Math.max(o.w,o.h)/2)) continue; hardHit(o,o.vault?2:1,o.x,o.y); } }
  if(b.on) b.slam=false;
  if(b.slam&&Math.random()<dt*40) parts.push({x:b.x+rnd(-b.r,b.r)*0.6,y:b.y-b.r,vx:0,vy:-rnd(80,200),life:0.3,max:0.3,col:'rgba(207,225,251,.9)',size:rnd(5,9)});
  if(COMPID==='torr'&&!b.on&&b.gT>0.45&&gY(b.x)-b.y>260) hintOnce('slam',tr('slamHint'));
  if(COMPID==='rainbow'){
    if(puActive('wing')){ b.glide=false; return; }
    const up=updraftAt(b.x,b.y);
    if(press&&!b.on&&b.gT>0.1){ if(b.vy>150||up){ b.glide=true; } if(up){ b.vy=Math.max(b.vy-3600*dt,-560); if(b.y>up.top+40) b.vx+=((up.x-b.x)*4-b.vx)*Math.min(1,dt*3); else b.vx+=(320-b.vx)*Math.min(1,dt*4); if(Math.random()<dt*30) parts.push({x:b.x+rnd(-b.r,b.r),y:b.y+b.r,vx:rnd(-20,20),vy:rnd(60,140),life:0.5,max:0.5,col:'rgba(255,255,255,.8)',size:rnd(4,7)}); } }
    if(b.on||!press) b.glide=false; } }; })(stepBall);

// 취소, 포커스 상실, 일시정지는 손을 뗀 입력이 아니다. 실제 활공 종료에서만 급강하한다.
doRelease=(function(release){ return function(p){
  const b=ball, dive=COMPID==='rainbow'&&state==='shell'&&b.glide&&!b.on&&!p.buffered&&!puActive('wing');
  const dn=release(p);
  if(dive){
    b.glide=false;
    if(!REL.fired){
      b.vy=Math.max(b.vy,950); b.vx*=1.1; b.launchT=0.35;
      bursts.push({x:b.x,y:b.y,t:0,r:60,ring:true});
      if(AC) tone(AC.currentTime,0.16,'sine',900,300,0.08);
      hintOnce('dive',tr('diveHint'));
    }
  }
  return dn;
}; })(doRelease);

// ───────── 4. 껍질 생김새: 친구 색 껍질, 위로 서 있는 표식, 금이 가면 사라지는 테두리
const EMB={wakppu:'lantern',sparkle:'star',torr:'pound',chewy:'heart',rainbow:'arc'};
function embPath(kind,s){ ctx.beginPath();
  if(kind==='star'){ for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?s*0.45:s; ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r); } ctx.closePath(); }
  else if(kind==='heart'){ ctx.moveTo(0,s*0.85); ctx.bezierCurveTo(-s*1.25,-s*0.05,-s*0.55,-s*1.05,0,-s*0.35); ctx.bezierCurveTo(s*0.55,-s*1.05,s*1.25,-s*0.05,0,s*0.85); ctx.closePath(); }
  else if(kind==='pound'){ ctx.moveTo(-s*0.95,-s*0.75); ctx.lineTo(s*0.95,-s*0.75); ctx.lineTo(s*0.95,-s*0.25); ctx.lineTo(s*0.4,-s*0.25); ctx.lineTo(0,s*0.9); ctx.lineTo(-s*0.4,-s*0.25); ctx.lineTo(-s*0.95,-s*0.25); ctx.closePath(); }
  else if(kind==='arc'){ ctx.arc(0,s*0.35,s,Math.PI,0); ctx.lineTo(s*0.5,s*0.35); ctx.arc(0,s*0.35,s*0.5,0,Math.PI,true); ctx.closePath(); }
  else { /* lantern */ ctx.moveTo(-s*0.3,-s*0.95); ctx.lineTo(s*0.3,-s*0.95); ctx.lineTo(s*0.3,-s*0.7); ctx.quadraticCurveTo(s*0.85,-s*0.55,s*0.8,0); ctx.quadraticCurveTo(s*0.85,s*0.6,s*0.3,s*0.75); ctx.lineTo(s*0.3,s*0.95); ctx.lineTo(-s*0.3,s*0.95); ctx.lineTo(-s*0.3,s*0.75); ctx.quadraticCurveTo(-s*0.85,s*0.6,-s*0.8,0); ctx.quadraticCurveTo(-s*0.85,-s*0.55,-s*0.3,-s*0.7); ctx.closePath(); } }
// 친구 표식: 색이 없어도 모양으로 구별된다(등불, 별, 내려찍기, 하트, 무지개)
function drawEmblem(id,x,y,s,dim){ const c=COMPS[id]||COMPS.wakppu, kind=EMB[id]||'lantern'; ctx.save(); ctx.translate(x,y); ctx.lineJoin='round';
  embPath(kind,s*1.18); ctx.fillStyle='#fff'; ctx.fill(); ctx.strokeStyle='rgba(70,55,80,.35)'; ctx.lineWidth=Math.max(1,s*0.12); ctx.stroke();
  embPath(kind,s); if(kind==='arc'){ const g=ctx.createLinearGradient(0,-s,0,s*0.4); ['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff','#c7a2ff'].forEach((v,i)=>g.addColorStop(i/4,v)); ctx.fillStyle=g; } else ctx.fillStyle=c.ring; ctx.globalAlpha=dim?0.45:1; ctx.fill();
  if(kind==='lantern'&&!dim){ ctx.fillStyle='rgba(255,236,170,'+(0.55+0.35*PULSE)+')'; ctx.beginPath(); ctx.ellipse(0,0,s*0.35,s*0.45,0,0,TAU); ctx.fill(); }
  ctx.restore(); }
function shellRim(id,r,a,ang){ const c=COMPS[id]||COMPS.wakppu; ctx.save(); ctx.globalAlpha*=a; ctx.rotate(ang); ctx.strokeStyle=c.ring; ctx.fillStyle=c.ring; ctx.lineCap='round';
  if(id==='sparkle'){ ctx.lineWidth=r*0.05; ctx.beginPath(); ctx.arc(0,0,r*0.94,0,TAU); ctx.stroke(); for(let i=0;i<6;i++){ const q=i/6*TAU; ctx.save(); ctx.translate(Math.cos(q)*r*0.94,Math.sin(q)*r*0.94); ctx.rotate(q); embPath('star',r*0.13); ctx.fill(); ctx.restore(); } }
  else if(id==='torr'){ ctx.lineWidth=r*0.14; ctx.beginPath(); ctx.arc(0,0,r*0.92,0,TAU); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=r*0.035; ctx.beginPath(); ctx.arc(0,0,r*0.92,0,TAU); ctx.stroke(); }
  else if(id==='chewy'){ ctx.lineWidth=r*0.07; ctx.beginPath(); for(let i=0;i<=48;i++){ const q=i/48*TAU, rr2=r*(0.93+0.035*Math.sin(q*8)); i?ctx.lineTo(Math.cos(q)*rr2,Math.sin(q)*rr2):ctx.moveTo(Math.cos(q)*rr2,Math.sin(q)*rr2); } ctx.closePath(); ctx.stroke(); }
  else if(id==='rainbow'){ ['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff'].forEach((v,i)=>{ ctx.strokeStyle=v; ctx.lineWidth=r*0.036; ctx.beginPath(); ctx.arc(0,0,r*(0.975-i*0.036),0,TAU); ctx.stroke(); }); }
  else { ctx.lineWidth=r*0.07; ctx.beginPath(); ctx.arc(0,0,r*0.94,0,TAU); ctx.stroke(); ctx.lineWidth=r*0.05; for(let i=0;i<4;i++){ const q=i/4*TAU+Math.PI/4; ctx.beginPath(); ctx.moveTo(Math.cos(q)*r*0.87,Math.sin(q)*r*0.87); ctx.lineTo(Math.cos(q)*r*0.99,Math.sin(q)*r*0.99); ctx.stroke(); } }
  ctx.restore(); }
drawBall=(function(_db){ return function(dt){ const r0=_db.apply(this,arguments); const b=ball; if(state!=='shell'&&state!=='trapped') return r0;
  const rimA=[1,0.6,0.25][Math.min(2,Math.round(b.cracks/Math.max(1,shellMax()-1)*2))]*(b.coat==null?1:b.coat); const r=b.r;
  ctx.save(); ctx.translate(b.x,b.y); if(typeof ballSquash==='function') ballSquash(r);
  if(isHalf()){ charTop(r,COMPID==='wakppu'&&MEND.used); ctx.restore(); return r0; }
  // 껍질 전체에 친구 색을 얇게 입힌다
  const c=SKIN.ring||'#6fc6ab', g=ctx.createRadialGradient(0,0,r*0.55,0,0,r); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(1,c); ctx.globalAlpha=0.32*rimA+0.08; ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill(); ctx.globalAlpha=1;
  shellRim(COMPID,r,rimA,b.ang);
  // 굴러도 늘 위를 보는 표식(갑옷을 입으면 갑옷 위에 얹는다: tiers.js)
  if(state!=='shell'||tierShown()!=='over') charTop(r,COMPID==='wakppu'&&MEND.used);
  ctx.restore(); return r0; }; })(drawBall);
// 교체 샘은 받게 될 친구, 일반 샘은 지금 친구의 표식을 보여 준다.
drawSpring=(function(_d){ return function(s){ _d(s); if(titleOn||s.rescue) return; const y=springY(s); ctx.save(); ctx.globalAlpha*=s.used?0.35:0.85; drawEmblem(s.comp||COMPID,s.x,y-72+Math.sin(T*2+s.x)*5,11); ctx.restore(); }; })(drawSpring);

// ───────── 5. 친구마다 다른 길: 보물 쉼터
// 높은 선반 위 보물: 쫀득이는 매달린 기둥을 타고, 반짝이는 이중 점프로, 무지개는 올라가는 바람을 타고 오른다.
// 선반 아래 또르 상자 속 보물: 또르만 내려찍어 깬다(다른 친구는 넘어가면 된다).
const NOOK={list:[]};
function updraftAt(x,y){ for(const n of NOOK.list){ const u=n.up; if(x>u.a&&x<u.b&&y<n.gy+40&&y>u.top-60) return u; } return null; }
function nookSpot(){ const L=LV, ex=L.exit||LEN, end=ex-900, a=Math.max(L.start+1200,ex*0.3), cand=[];
  for(let x=a;x<end;x+=40){ const x0=x-280, x1=x+290; let lo=1e9, hi=-1e9, ok=true;
    for(let q=x0;q<=x1;q+=20){ const y=gY(q); lo=Math.min(lo,y); hi=Math.max(hi,y); if(zoneType(q)||lockAt(q)){ ok=false; break; } }
    if(!ok||hi-lo>70||hi>2600) continue; const gy=lo;   /* 구덩이는 아래 PITS로 거른다. 길게 내려온 땅은 깊어도 길이다 */
    const c=MECH.chase; if(c&&x1>c.x0-500&&x0<c.x1+300) continue; if(onPuffWay(x0,x1)) continue;
    if(COLL.some(C=>x1>C.a-300&&x0<C.b+300)||PITS.some(p=>x1>p.a-300&&x0<p.b+300)) continue;
    if(rocks.some(k=>k.h<1400&&x1>k.x-80&&x0<k.x+k.w+80&&k.y<gy+20&&k.y+k.h>gy-620)) continue;
    if(waxes.some(o=>o.alive&&!o.dz&&o.type!=='plate'&&Math.abs(o.x-x)<(o.type==='soldier'?620:320)&&o.y>gy-700)) continue;
    if(returnSpots().some(s=>Math.abs(s.x-x)<300)||(typeof DASH!=='undefined'&&DASH.some(p=>x1>p.x-60&&x0<p.x+p.w+60))||(MECH.drips||[]).some(o=>Math.abs(o.x-x)<300)||(MECH.keys||[]).some(k=>Math.abs(k.x-x)<400)) continue;
    let mech=false; for(const k in MECH){ const v=MECH[k]; if(!Array.isArray(v)) continue; for(const o of v) if(o&&typeof o.x==='number'&&o.x>x0-560&&o.x<x1+200){ mech=true; break; } if(mech) break; } if(mech) continue;
    cand.push(x); }
  if(!cand.length) return null; const mid=ex*0.6; cand.sort((p,q)=>Math.abs(p-mid)-Math.abs(q-mid)); return cand[0]; }
function buildNook(){ NOOK.list=[]; if(!LV||LV.boss||LV.bonus||LV.id==='s11'||(LV.id==='play'||LV.id==='tut')||!LV.exit) return; const x=nookSpot(); if(x==null) return;
  const pw=280, px=x-20; let gy=1e9; for(let q=px-240;q<=px+pw;q+=20) gy=Math.min(gy,gY(q)); const H=360;
  for(const p of pickups) if(p.alive&&!p.free&&p.x>px-260&&p.x<px+pw+20) p.alive=false;           // 겹치는 반짝이는 치운다
  const shelf={x:px,y:gy-H,w:pw,h:30,nook:true}; rocks.push(shelf);
  const pillar={x:px,y:gy-H,w:40,h:H-175+(gY(px+20)-gy),nook:true}; rocks.push(pillar);                    // 쫀득이가 붙어 오르는 매달린 기둥
  for(let i=0;i<5;i++){ const t=i/4, xx=px+80+(pw-110)*t, yy=gy-H-50-Math.sin(t*Math.PI)*40; glit(xx,gY(xx)-yy); }                                                               // 선반 위 보물
  const up={a:px-230,b:px-95,top:gy-H-110,x:px-162};                                          // 무지개가 타는 올라가는 바람
  const lump=block(px+pw*0.55,64,44,{vault:true,thr:1e9,hp:2,col:'#d9c6a6',fill:'#a8916f',loot:6,nook:true});
  lump.onHit=(b,h,pw2)=>{ const vn=b.vx*h.nx+b.vy*h.ny; if(COMPID==='torr'&&(b.slam||pw2>420)&&vn<-60){ hardHit(lump,b.slam?2:1,b.x-h.nx*b.r,b.y-h.ny*b.r); if(lump.alive) solid(b,h,0.5); return 'done'; }
    nope(b,h); lump.flash=1;
    if(COMPID!=='torr'){
      // 옆면에 부딪쳤을 때 내리막 끝까지 되튕기지 않도록 수평 반동만 제한한다.
      if(vn<0&&Math.abs(h.nx)>0.7&&b.vx*h.nx>0) b.vx=clamp(b.vx,-260,260);
      hintOnce('hardWax',tr('hardWax'));
    }
    return 'done'; };
  lump.can=(J,h,b,pw2)=>COMPID==='torr'&&(b.slam||pw2==null||pw2>420)?'ok':'guard';
  NOOK.list.push({x,gy,H,shelf,pillar,up,lump,said:false}); }
loadLevel=(function(_ll){ return function(id){ NOOK.list=[]; return _ll(id); }; })(loadLevel);
// 나중에 깔리는 공격수(danger.js)가 보물 쉼터에 겹치면 치운다
// 판을 다 만든 뒤(구덩이, 나중에 깔리는 공격수까지)에 자리를 고른다. 다시 하기도 startLevel을 지난다
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); NOOK.list=[]; try{ buildNook(); }catch(e){ NOOK.list=[]; }
  for(const n of NOOK.list){ const a=n.up.a-320, b=n.shelf.x+n.shelf.w+320;
    for(const o of waxes) if(o.alive&&o.dz&&o!==n.lump){ const x=o.fx!=null?o.fx:o.x; if(x>a&&x<b) o.alive=false; } } return r; }; })(startLevel);
stepMech=(function(_s){ return function(dt){ _s(dt); for(const n of NOOK.list){ if(!n.said&&Math.abs(focus().x-(n.up.a-250))<160&&(state==='shell'||state==='flesh')){ n.said=true; bubble(tr('nookTip'),2.2); } } }; })(stepMech);
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); for(const n of NOOK.list){ if(n.x<x0-800||n.x>x1+800) continue; const u=n.up;
    // 올라가는 바람: 흰 줄이 위로 흐른다
    ctx.save(); for(let i=0;i<7;i++){ const t=(T*0.7+i/7)%1, xx=u.a+(u.b-u.a)*((i*0.37)%1), yy=n.gy-t*(n.gy-u.top); ctx.globalAlpha=0.5*Math.sin(t*Math.PI); ctx.strokeStyle='#fff'; ctx.lineWidth=4; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(xx+Math.sin(T*3+i)*6,yy); ctx.quadraticCurveTo(xx+10,yy-30,xx+Math.sin(T*3+i+1)*6,yy-60); ctx.stroke(); } ctx.restore();
    // 또르 상자의 표식
    const L=n.lump; if(L.alive){ drawEmblem('torr',L.x,L.y-L.h/2-18,10); if(L.flash>0){ L.flash-=0.04; } }
    // 갈림길 표지판: 이 보물에 갈 수 있는 친구들
    const sx=u.a-250, sy=gY(sx); ctx.save(); ctx.fillStyle='#b89870'; ctx.fillRect(sx-4,sy-120,8,120); ctx.fillStyle='#fff8ec'; ctx.strokeStyle='#b89870'; ctx.lineWidth=3; ctx.beginPath(); ctx.roundRect(sx-62,sy-150,124,40,12); ctx.fill(); ctx.stroke(); ctx.restore();
    ['chewy','sparkle','rainbow','torr'].forEach((id,i)=>drawEmblem(id,sx-45+i*30,sy-130,9)); } }; })(drawMechFront);
// 또르 상자는 진한 왁스에 쇠테와 못을 그린다(아주 빠르게 들이받으면 깨지는 원래의 단단한 왁스와 다르다)
drawWax=(function(_dw){ return function(o){ _dw(o); if(!o.vault||!o.alive) return; ctx.save(); ctx.strokeStyle='rgba(120,95,70,.75)'; ctx.lineWidth=4; ctx.beginPath(); ctx.roundRect(o.x-o.w/2+3,o.y-o.h/2+3,o.w-6,o.h-6,8); ctx.stroke(); ctx.fillStyle='rgba(120,95,70,.7)'; for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ ctx.beginPath(); ctx.arc(o.x+dx*(o.w/2-11),o.y+dy*(o.h/2-11),3.5,0,TAU); ctx.fill(); } ctx.restore(); }; })(drawWax);

// ───────── 6. 마지막 보스의 겹에도 같은 표식
// (stages.js의 겹 그리기 뒤에 그린다)
// ───────── 7. 힘을 쓸 때 친구 말버릇(예전 스킬 대사)과 목소리
{ const cheer=()=>{ if(typeof charLine==='function') charLine('cheer'); };
  const _sd=sparkleDash; sparkleDash=function(){ const r=_sd.apply(this,arguments); if(r){ cheer(); say('jump2'); } return r; };
  const _ts=torrSlam; torrSlam=function(){ const r=_ts.apply(this,arguments); if(r){ cheer(); say('yahoo'); } return r; };
  stepBall=(function(_sb){ return function(dt){ const g0=ball.glide, c0=ball.cling; _sb(dt); if(state!=='shell') return;
    if(COMPID==='rainbow'&&!g0&&ball.glide) cheer();
    if(COMPID==='chewy'&&!c0&&ball.cling) cheer(); }; })(stepBall); }

// ───────── 8. 처음 보는 것 안내에 또르 상자와 올라가는 바람을 더한다
if(typeof ITEMS!=='undefined'){
  ITEMS.push({k:'vault',n:IL2('Torr box','또르 상자'),d:IL2('Only Torr can break it.','또르만 깰 수 있어.'),f:()=>NOOK.list.filter(n=>n.lump.alive).map(n=>({x:n.lump.x,y:n.lump.y,r:Math.max(n.lump.w,n.lump.h)/2+16}))});
  ITEMS.push({k:'updraft',n:IL2('Rising air','올라가는 바람'),d:IL2('Rainbow glides up on it.','무지개가 활공하면 타고 올라.'),f:()=>NOOK.list.map(n=>({x:n.up.x,y:n.gy-200,r:90}))}); }

// ───────── 9. 왼쪽 위 얼굴에도 친구 표식(작은 말랑이는 등불 수선을 쓰면 흐려진다)
drawHUD=(function(_h){ return function(dt){ const r=_h.apply(this,arguments); if(titleOn||MECH.ending||!LV) return r;
  const u=clamp(Math.min(W,H)/390,0.9,1.35), L=12+SA.l, Tp=12+SA.t-(stage.cleared?clamp((T-stage.clearT)/0.4,0,1)*90:0), pr=25*u;
  drawEmblem(COMPID,L+pr+4*u+pr*0.78,Tp+pr+4*u+pr*0.78,7.5*u,COMPID==='wakppu'&&MEND.used); return r; }; })(drawHUD);
