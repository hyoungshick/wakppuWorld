// ════════ 지형 조각과 왁스 모으기 ════════
// 스테이지의 섞기 구간을 짧은 '조각'(언덕, 그릇, 계단, 낮은 굴, 돌파 벽, 물결, 낭떠러지, 골짜기, 병사 줄, 왁스 광산, 월드 기믹)으로 짜서
// 같은 무늬가 되풀이되지 않게 한다. 스테이지 이름으로 순서를 섞어 매번 같은 스테이지는 같은 모양이 된다.
'use strict';
function seedOf(n){ let h=7; for(const c of String(n)) h=(h*31+c.charCodeAt(0))|0; return h; }
function mul32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function rngOf(n){ return mul32(seedOf(n)); }

const PIECES={
  hills:{tb:t=>{ t.up(260,70).flat(260).down(260,70).flat(200); }, fill:(p,w)=>{ block(p.x0+390,52,64); GA(p.x0+120,p.x0+660,6,60,70); waxLump(p.x0+820,16); }},
  steps:{tb:t=>{ t.flat(150); t.mark('_s1'); t.step(70).flat(240); t.mark('_s2'); t.step(70).flat(240).down(400,140).flat(180); }, fill:(p,w)=>{ block(p.x0+330,50,60); orb(p.x0+640,150,28); foeOf(w,p.x1-120); GL(p.x0+250,p.x0+700,5,60); }},
  bowl:{tb:t=>{ t.down(280,170).flat(160).up(280,170).flat(160); }, fill:(p,w)=>{ GA(p.x0+120,p.x0+600,7,40,-70); orb(p.x0+360,330,30,{loot:1}); waxLump(p.x0+340,16); waxLump(p.x0+390,16); }},
  tunnel:{tb:t=>{ t.down(220,50).flat(560).up(220,50).flat(140); }, fill:(p,w)=>{ lowGap(p.x0+420,42); GL(p.x0+250,p.x0+380,3,30); waxField(p.x0+520,p.x0+900,8,14); }},   // 낮은 틈 뒤에는 늘 껍질을 되찾을 만큼(8개)
  gauntlet:{tb:t=>{ t.flat(950); }, fill:(p,w,R)=>{ foeOf(w,p.x0+260,R); foeOf(w,p.x0+560,R); if(R()<0.6) foeOf(w,p.x0+820,R); GA(p.x0+180,p.x0+880,8,70,90); waxLump(p.x0+410,16); waxLump(p.x0+700,16); }},
  breach:{tb:t=>{ t.up(280,110).flat(80).down(480,120).flat(340); }, fill:(p,w)=>{ thick(p.x0+960,70,150,2,{friend:1,loot:1}); GL(p.x0+380,p.x0+820,5,40); }},
  waves:{tb:t=>{ t.waves(3,520,50).flat(160); }, fill:(p,w)=>{ for(let i=0;i<3;i++) glit(p.x0+260+i*520,110); orb(p.x0+520,140,28); orb(p.x0+1040,140,28); waxLump(p.x0+1600,16); }},
  drop:{tb:t=>{ t.flat(260).to(90,210).flat(380); }, fill:(p,w)=>{ GA(p.x0+240,p.x0+560,6,90,-60); block(p.x0+620,52,64); waxLump(p.x0+480,16); }},
  pit:{tb:t=>{ t.flat(220).up(150,55).flat(40); t.pit(210); t.flat(320); }, fill:(p,w)=>{ spring(p.x0+90); GA(p.x0+330,p.x0+760,7,120,90); orb(p.x0+520,260,28); }, worlds:[3,5,1]},
  mine:{tb:t=>{ t.flat(200).down(160,40).flat(700).up(160,40).flat(120); }, fill:(p,w)=>{ lowGap(p.x0+560,42); waxField(p.x0+680,p.x0+1040,8,14); tower(p.x0+1150,3,50,40); }},
  ramp:{tb:t=>{ t.down(520,130).flat(60).up(150,95).flat(30); t.to(40,0); t.flat(420); }, fill:(p,w)=>{ GA(p.x0+780,p.x0+1150,6,180,90); orb(p.x0+1000,300,30,{loot:1}); }},
  // 월드 기믹
  paved:{tb:t=>{ t.flat(850); }, fill:(p,w)=>{ plateRun(p.x0+100,p.x0+750); GL(p.x0+100,p.x0+750,5,40); }, worlds:[1]},
  slime:{tb:t=>{ t.flat(260).down(200,30).flat(420).up(200,30).flat(160); }, fill:(p,w)=>{ zone('slow',p.x0+460,p.x0+880); dripper(p.x0+560,260,2,0); dripper(p.x0+780,260,2,0.5); waxLump(p.x0+670,16); }, worlds:[2]},
  marble:{tb:t=>{ t.down(760,170).flat(260); }, fill:(p,w)=>{ zone('ice',p.x0,p.x0+760); roller(p.x0+900); GL(p.x0+100,p.x0+700,6,40); }, worlds:[3]},
  bounce:{tb:t=>{ t.flat(900); }, fill:(p,w)=>{ zone('bouncy',p.x0+150,p.x0+750); flyer(p.x0+450,240); GA(p.x0+200,p.x0+700,6,200,60); }, worlds:[4]},
  frosty:{tb:t=>{ t.flat(260).down(200,40).flat(500).up(200,40).flat(160); }, fill:(p,w)=>{ zone('cold',p.x0+400,p.x0+820); candle(p.x0+360,p.x0+400,p.x0+820); frost(p.x0+640,{range:30}); }, worlds:[4]},
  beat:{tb:t=>{ t.flat(950); }, fill:(p,w)=>{ beatGate(p.x0+300,70,260,2,0); guard(p.x0+600); beatGate(p.x0+820,70,260,2,0.5); GL(p.x0+150,p.x0+900,6,50); }, worlds:[5]},
  // 질주: 발판, 긴 내리막, 줄지어 선 적을 들이받고, 끝의 점프대로 날아오른다
  dash:{tb:t=>{ t.flat(260).down(640,150).flat(560).up(150,90).flat(30); t.to(40,0); t.flat(460); },
    fill:(p,w,R)=>{ if(typeof dashPad==='function') dashPad(p.x0+70); GL(p.x0+300,p.x0+880,7,44); thick(p.x0+960,80,100,2,{thr:950,hard:true,col:'#e8b46c',friend:2,loot:6}); foeOf(w,p.x0+1150,R); foeOf(w,p.x0+1330,R); GA(p.x0+1560,p.x0+1980,6,170,90); }},
  keys:{tb:t=>{ t.flat(900); }, fill:(p,w)=>{ keycap(p.x0+300,120,90); stomper(p.x0+620,240); GL(p.x0+500,p.x0+800,4,60); }, worlds:[5]} };
const PIECE_SETS=[null,
  ['hills','steps','tunnel','gauntlet','breach','paved','drop','mine','waves','bowl','ramp'],
  ['bowl','slime','tunnel','gauntlet','steps','waves','mine','drop','slime','hills','ramp'],
  ['marble','pit','gauntlet','tunnel','steps','ramp','bowl','mine','waves','breach','drop'],
  ['bounce','frosty','gauntlet','bowl','tunnel','hills','ramp','mine','steps','waves','drop'],
  ['beat','keys','pit','gauntlet','steps','tunnel','ramp','mine','bowl','breach','waves']];
// 섞기 구간: 월드의 조각들을 섞어 길이 L만큼 이어 붙인다
// 스테이지를 길게: 추격 스테이지(각 월드의 4번째)를 뺀 모든 스테이지의 섞기 구간을 3.2배로
const EXT_MUL=3.2;
function extTB(t,L){ if(!/^s\d4$/.test(EXT_ID||'')) L*=EXT_MUL; const x0=t.x, w=EXT_W||1, R=rngOf((EXT_ID||'')+':'+(t.P.length)); let set=PIECE_SETS[w].slice();
  for(let i=set.length-1;i>0;i--){ const j=(R()*(i+1))|0; [set[i],set[j]]=[set[j],set[i]]; }
  // 대표 장면은 뽑기에 맡기지 않고 정해진 스테이지에 반드시 넣는다
  const cur=typeof STAGE_SETS!=='undefined'&&STAGE_SETS[EXT_ID];
  if(cur){ set=cur.slice(); }   // 손으로 짠 순서: 판의 주제를 처음엔 쉽게, 갈수록 겹치고 비틀어서
  else { const sig=SIGNATURE[EXT_ID]; if(sig&&!t.M._sig){ t.M._sig=1; set=[sig].concat(set.filter(k=>k!==sig)); } else set=set.filter(k=>!SIGSET.has(k));
    set.splice(1,0,'dash'); }   // 질주 조각은 섞기 구간마다 두 번째로 반드시 나온다
  const list=(t.M.pieces=t.M.pieces||[]); let i=0;
  while(t.x-x0<L){ const k=set[i%set.length]; i++; const a=t.x; PIECES[k].tb(t); list.push({k,x0:a,x1:t.x}); t.flat(140); }
  (t.M.ext=t.M.ext||[]).push([x0,t.x]); return t; }
function fillExt(M,w){ const R=rngOf('fill'+w+(M.ext?M.ext.length:0));
  for(const [x0] of (M.ext||[])) spring(x0+40);
  let n=0; for(const p of (M.pieces||[])){ if(n>0&&n%4===0&&p.k!=='tunnel'&&p.k!=='mine'&&p.k!=='pit') spring(p.x0+60); PIECES[p.k].fill(p,w,R); n++;
    if(n>1&&R()<0.45+0.08*w) foeOf(w,p.x1+70,R); } }
// ───────── 갈림길: 위(정밀 점프와 숨은 친구), 가운데(연속 격파와 속도), 아래(안전하게 샘에서 회복)
PIECES.fork={tb:t=>{ t.flat(220).down(260,170).flat(760).up(260,170).flat(240); },
  fill:(p,w,R)=>{ const top=gY(p.x0+200); // 가운데 다리 두 토막 사이에 틈이 있어, 느리면 아래로 떨어진다
    rocks.push({x:p.x0+240,y:top-2,w:520,h:26,bridge:true}); rocks.push({x:p.x0+880,y:top-2,w:310,h:26,bridge:true});   // 오르막 위는 덮지 않는다: 아래 길에서 다 큰 몸으로도 빠져나올 수 있어야 한다
    for(let i=0;i<6;i++){ const x=i>2?p.x0+925+(i-3)*95:p.x0+330+i*95; block(x,46,52,{lift:gY(x)-top+24}); }
    spring(p.x0+820); waxField(p.x0+560,p.x0+1100,5,14);   // 아래: 샘과 왁스
    for(let i=0;i<3;i++) wall(p.x0+420+i*260,top-210-i*70,22,150,{ledge:true}); GA(p.x0+420,p.x0+1100,7,300,90); } };
for(let w=1;w<=5;w++) if(PIECE_SETS[w]&&!PIECE_SETS[w].includes('fork')) PIECE_SETS[w].splice(1,0,'fork');
// 월드 1의 대표 장면: 거대한 왁스 케이크를 뚫으며 내려간다
PIECES.cake={tb:t=>{ t.flat(200).down(1300,280).flat(300); }, fill:(p,w)=>{ for(let i=0;i<5;i++){ const x=p.x0+380+i*230; tower(x,3+(i%2),60,44); } thick(p.x0+1450,110,160,2,{friend:2,loot:2}); GA(p.x0+300,p.x0+1400,10,50,30); }};
if(!PIECE_SETS[1].includes('cake')) PIECE_SETS[1].splice(3,0,'cake');

// 월드 4의 대표 장면: 커다란 말랑이를 밟고 구름 위까지 튀어 오른다
PIECES.megajump={tb:t=>{ t.flat(500).up(160,50).flat(1700); }, fill:(p,w)=>{ zone('bouncy',p.x0+60,p.x0+420); launcher(p.x0+470,50,-58,2250); GA(p.x0+560,p.x0+1900,14,380,620); for(let i=0;i<3;i++) orb(p.x0+900+i*300,760+((i%2)*120),30,{loot:1}); waxField(p.x0+1900,p.x0+2250,6,14); }};
const SIGNATURE={s42:'megajump'}, SIGSET=new Set(['cake','megajump']);
// 1월드: 판마다 주제 하나를 가르치고(쉬운 첫 만남), 겹치고(둘 이상 연달아), 비틀고(속도와 몬스터를 더해), 마무리한다
//  1-2 마을 뒷길: 낮은 틈과 터뜨리기  /  1-3 포장된 길: 포장 길, 두꺼운 왁스, 충격량  /  1-4 촛농 내리막: 추격 속 내리막 리듬
const STAGE_SETS={};
let EXT_W=1, EXT_ID='';

// ───────── 왁스 모으기: 속살로 왁스 조각을 주워 모으면 껍질을 다시 입는다. 껍질일 때 주우면 금이 하나 메워진다
const WG={lumps:[],meter:0,need:8,flash:0,own:false};
function waxLump(x,up){ WG.lumps.push({x,up:up||16,y:0,alive:true,ph:rnd(TAU),s:rnd(0.85,1.15)}); }
function waxField(x0,x1,n,up){ for(let i=0;i<n;i++){ const t=n>1?i/(n-1):0; waxLump(x0+(x1-x0)*t,(up||14)+Math.sin(t*Math.PI)*36); } }
function waxGain(v,x,y){ WG.meter=Math.min(WG.need,WG.meter+v); WG.flash=0.25; if(AC){ sndCrackle(4,0.04,0.7); const q=qt(); bell(2+Math.round(WG.meter)%7,q,0.09); } vib(5); }
// 맞아서 껍질이 깨지면 내 껍질 조각 다섯 덩이가 튀어 둘레에 떨어진다. 피하면서 넷을 붙이면 금 간 껍질을 다시 입는다(샘에서 입는 껍질보다 약하다)
// 전에는 깨진 자리 둘레에 붙일 왁스가 거의 없어서(재 보니 95%), 아무리 잘 피해도 샘까지 가는 수밖에 없었다
const OWN={n:5,v:2,fly:0.5,life:9,at:[80,165,250,335,420,505]};
function ownFloor(x,y){ let g=gY(x); if(pitAt(x)) g=1e9; for(const k of rocks) if(!k.gone&&!k.low&&x>k.x+12&&x<k.x+k.w-12&&k.y>y-50&&k.y<g) g=k.y; return g<y+340&&g>y-150?g:null; }
function spillOwnWax(x,y,away){ const spots=[], chase=MECH.chase&&MECH.chase.active&&!MECH.chase.done&&MECH.chase.kind!=='rise'; if(chase) away=1; WG.lumps=WG.lumps.filter(L=>!L.own);
  for(const s of [away,-away]) for(const d of OWN.at){ if(chase&&s<0) continue; const q=x+s*d, g=q>60&&q<LEN-60?ownFloor(q,y):null; if(g==null||rocks.some(k=>!k.plat&&!k.plank&&q>k.x-24&&q<k.x+k.w+24&&k.y<g-30&&k.y+k.h>g-90)) continue; spots.push([q,g]); }
  spots.slice(0,OWN.n).forEach(([q,g],i)=>WG.lumps.push({x,y,x0:x,y0:y,tx:q,gy:g,up:i%2?62:16,t:0,own:true,alive:true,ph:rnd(TAU),s:rnd(1.4,1.6)})); }
function stepOwnWax(L,dt){ L.t+=dt; if(L.t>OWN.life){ L.alive=false; return; } const u=Math.min(1,L.t/OWN.fly), y1=L.gy-L.up; L.x=L.x0+(L.tx-L.x0)*u; L.y=L.y0+(y1-L.y0)*u-Math.sin(u*Math.PI)*110+(u<1?0:Math.sin(T*2.2+L.ph)*3); }
function stepWaxGather(dt){ WG.flash=Math.max(0,WG.flash-dt); const f=focus();
  for(const L of WG.lumps){ if(!L.alive) continue; if(L.own){ stepOwnWax(L,dt); if(!L.alive||L.t<OWN.fly) continue; } else L.y=gY(L.x)-L.up+Math.sin(T*2.2+L.ph)*3; if(Math.abs(L.x-f.x)>400) continue;
    if(state==='flesh'){ for(const q of drops){ if(Math.hypot(q.x-L.x,q.y-L.y)<q.r+(L.own?26:18)){ L.alive=false; if(L.own) WG.own=true; waxGain(L.own?OWN.v:1,L.x,L.y); for(let k=0;k<5;k++) parts.push({x:L.x,y:L.y,vx:(q.x-L.x)*4+rnd(-60,60),vy:(q.y-L.y)*4-rnd(40,120),life:0.35,max:0.35,col:'#fbefd9',size:rnd(3,5),g:200}); break; } } }
    else if(state==='shell'){ const b=ball; if(Math.hypot(b.x-L.x,b.y-L.y)<b.r+16){ L.alive=false; sparkle(L.x,L.y,4); if(b.cracks>0){ b.cracks--; b.crk.pop(); hudT=T; sndCoat(); setFace('proud',0.6); } else if(AC){ const q=qt(); bell(5,q,0.08); } } } }
  // 바닥에 남은 왁스 부스러기(남의 것)도 속살로 지나가면 붙는다
  if(state==='flesh') for(let i=shards.length-1;i>=0;i--){ const s=shards[i]; if(!s.rest||s.mine) continue; for(const q of drops){ if(Math.abs(q.x-s.x)<q.r+6&&Math.abs(q.y-s.y)<q.r+14){ shards.splice(i,1); waxGain(0.34,s.x,s.y); break; } } }
  if(state==='flesh'&&WG.meter>=WG.need){ WG.meter=0; const fx=f.x, fy=f.y, vx=f.vx||0; toShell(fx,curSize()); ball.y=Math.min(ball.y,fy); ball.vx=vx; ball.vy=-240; ball.inv=0.8; ball.coat=0; if(WG.own){ ball.cracks=1; ball.crk=[mkCrack(rnd(TAU),shellMax()<3)]; } story('regrow'); }
  if(state==='shell'){ WG.meter=0; if(WG.own||WG.lumps.some(L=>L.own)){ WG.own=false; WG.lumps=WG.lumps.filter(L=>!L.own); } } }
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); stepWaxGather(dt); }; }
// 내 껍질에서 떨어진 조각은 다시 줍지 않는다
{ const _sc=shellChips; shellChips=function(...a){ const n0=shards.length; _sc(...a); for(let i=n0;i<shards.length;i++) shards[i].mine=true; }; }
function drawLump(L){ if(L.own&&L.t>OWN.life-2.4&&((L.t*9)|0)%2) return; ctx.save(); ctx.translate(L.x,L.y); ctx.scale(L.s,L.s); const g=ctx.createRadialGradient(-4,-5,1,0,0,14); g.addColorStop(0,'#fffdf6'); g.addColorStop(0.6,'#fbefd9'); g.addColorStop(1,'#e9d2ad');
  ctx.fillStyle=L.own?'rgba(255,196,70,.5)':'rgba(255,236,190,.35)'; ctx.beginPath(); ctx.arc(0,0,(L.own?19:17)+2*Math.sin(T*(L.own?7:3)+L.ph),0,TAU); ctx.fill();
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(-11,4); ctx.quadraticCurveTo(-13,-9,-2,-11); ctx.quadraticCurveTo(11,-12,12,-1); ctx.quadraticCurveTo(13,9,3,10); ctx.quadraticCurveTo(-1,16,-3,10); ctx.quadraticCurveTo(-10,10,-11,4); ctx.fill();
  ctx.strokeStyle=L.own?'#d9822b':'rgba(255,255,255,.95)'; ctx.lineWidth=L.own?2.4:1.6; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(-4,-5,4,2,-0.5,0,TAU); ctx.fill(); ctx.restore(); }
{ const _mf=drawMechFront; drawMechFront=function(x0,x1){ for(const L of WG.lumps) if(L.alive&&L.x>x0-40&&L.x<x1+40) drawLump(L); _mf(x0,x1); }; }
function drawWaxMeter(){ if(state!=='flesh'||(WG.meter<=0&&WG.flash<=0)||titleOn) return; const f=focus(), p=w2s(f.x,f.y-70), n=WG.need, a=Math.min(1,0.6+WG.flash*3);
  ctx.save(); ctx.globalAlpha=a; for(let i=0;i<n;i++){ const t=i/(n-1), x=p[0]+(t-0.5)*n*13, y=p[1]-Math.sin(t*Math.PI)*8, on=i<Math.floor(WG.meter+1e-6), part=(!on&&i===Math.floor(WG.meter))?WG.meter%1:0;
    ctx.fillStyle='rgba(120,96,70,.22)'; ctx.beginPath(); ctx.arc(x,y+1,5.5,0,TAU); ctx.fill(); ctx.fillStyle=on?'#fbefd9':'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(x,y,5,0,TAU); ctx.fill();
    if(part>0){ ctx.fillStyle='#fbefd9'; ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,5,-Math.PI/2,-Math.PI/2+part*TAU); ctx.fill(); }
    ctx.strokeStyle=on?'#d9b88f':'rgba(160,140,120,.5)'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.arc(x,y,5,0,TAU); ctx.stroke(); } ctx.restore(); }
{ const _ms=drawMechScreen; drawMechScreen=function(){ _ms(); drawWaxMeter(); }; }
// 스테이지를 불러올 때: 낮은 틈 바로 뒤의 샘은 빼고 왁스 조각을 깔아 둔다(스스로 깨고 지나가면 왁스를 모아 다시 입는다)
function afterBuild(L){ if(!L||L.boss) return;
  for(const k of rocks){ if(!k.low) continue; const x=k.x+k.w/2;
    for(let i=springs.length-1;i>=0;i--){ const s=springs[i]; if(s.x>x&&s.x<x+620&&!s.comp&&!s.keep){ springs.splice(i,1); } }
    if(!WG.lumps.some(q=>q.x>x&&q.x<x+700)) waxField(x+140,x+560,8,14); } }
{ const _ll=loadLevel; loadLevel=function(id){ WG.lumps=[]; WG.meter=0; WG.own=false; _ll(id); afterBuild(LEVELS[id]); }; }
// 내 껍질이 터지며 나온 조각은 줍지 않는다(바로 다시 입어 버리면 속살로 해야 할 일을 못 한다)
burstShell=(function(_bs){ return function(byHit,ix,iy){ const n0=shards.length; const r=_bs(byHit,ix,iy); for(let i=n0;i<shards.length;i++) if(!shards[i].src) shards[i].mine=true; if(byHit&&state==='flesh'&&LV&&!LV.boss&&LV.id!=='tut'){ const q=focus(); WG.meter=0; WG.own=false; spillOwnWax(q.x,q.y,ix<q.x?1:-1); } return r; }; })(burstShell);

// ════════ 월드 2, 3, 5의 대표 장면 ════════
const SCN={decor:[]};
{ const _ll=loadLevel; loadLevel=function(id){ SCN.decor=[]; _ll(id); }; }
// 2 슬라임 늪: 커다란 슬라임에게 꿀꺽 삼켜졌다가, 뱃속의 발사대로 튀어나온다
PIECES.gulp={tb:t=>{ t.flat(300).down(340,300).flat(560).up(340,300).flat(360); },
  fill:(p,w)=>{ const a=p.x0+300, b=p.x0+1540; zone('slow',a+120,b-120); launcher(p.x0+1010,64,-66,1750); GA(p.x0+1100,p.x0+1800,9,380,260); waxField(p.x0+700,p.x0+940,5,14); orb(p.x0+920,150,30,{loot:2,friend:1});
    SCN.decor.push({kind:'gulp',x0:a,x1:b,top:gY(p.x0+150),in:false,t:0}); }};
// 3 구슬 골짜기: 구슬 사태와 함께 긴 얼음 비탈을 질주한다
PIECES.avalanche={tb:t=>{ t.flat(320).down(2400,560).flat(200).up(140,80).flat(520); },
  fill:(p,w)=>{ zone('ice',p.x0+320,p.x0+2760); chute(p.x0+380,1.1,8,150); chute(p.x0+1300,1.7,6,120); for(let i=0;i<5;i++){ const x=p.x0+760+i*380; tower(x,2+(i%2),54,42); } GL(p.x0+500,p.x0+2600,14,44); GA(p.x0+2780,p.x0+3300,8,260,140); thick(p.x0+3420,90,150,2,{friend:2,loot:2});
    SCN.decor.push({kind:'avalanche',x0:p.x0+320,x1:p.x0+2900,in:false,t:0}); }};
// 5 딸깍 탑: 지금까지 구한 친구들이 길가에서 박자에 맞춰 연주하는 마지막 질주
PIECES.parade={tb:t=>{ t.flat(2700); },
  fill:(p,w)=>{ for(let i=0;i<12;i++){ const x=p.x0+360+i*185; if(x>p.x0+1440&&x<p.x0+1680) continue; /* 키캡 자리에는 놓지 않는다(키캡 속에 묻혀 깰 수 없었다) */ if(i%4===3) orb(x,170,28,{loot:1}); else block(x,46,54); } keycap(p.x0+1500,120,80); GA(p.x0+1560,p.x0+1900,6,220,120); for(let i=0;i<4;i++) orb(p.x0+2000+i*150,130+(i%2)*90,28); GL(p.x0+300,p.x0+2600,12,44);
    SCN.decor.push({kind:'parade',x0:p.x0+200,x1:p.x0+2650,in:false,t:0,beat:-1}); }};
Object.assign(SIGNATURE,{s22:'gulp',s32:'avalanche',s53:'parade'}); for(const k of ['gulp','avalanche','parade']) SIGSET.add(k);
function stepScenes(dt){ const f=focus(); for(const D of SCN.decor){ const inside=f.x>D.x0&&f.x<D.x1; D.t+=dt;
    if(D.kind==='gulp'){ const deep=inside&&f.y>D.top+90; if(deep&&!D.in){ D.in=true; D.t=0; sndGoo(1.4); if(AC){ const t=AC.currentTime; tone(t,0.3,'sine',300,90,0.22); } setFace('shock',1); shake=Math.max(shake,5); vib([20,40,30]); } if(!inside&&D.in){ D.in=false; D.t=0; sndPop(6); say('yahoo'); } }
    else if(D.kind==='avalanche'){ if(inside&&!D.in){ D.in=true; setFace('shock',1.2); shake=Math.max(shake,7); sndThud(0.8); } if(inside&&Math.random()<dt*2.5) shake=Math.max(shake,2.2); if(!inside) D.in=false; }
    else if(D.kind==='parade'){ if(inside&&AC){ const bi=Math.floor(beatNow()*2); if(bi!==D.beat){ D.beat=bi; const sc=[0,4,7,4,9,7,4,2,0,4,7,11,12,11,7,4]; bell(sc[bi%16]+(bi%4===0?0:12),qt(),0.07); } if(!D.in){ D.in=true; say('yahoo'); } } if(!inside) D.in=false; } } }
function drawScenes(x0,x1){ for(const D of SCN.decor){ if(D.x1<x0-200||D.x0>x1+200) continue;
    if(D.kind==='gulp'){ const cx=(D.x0+D.x1)/2, w=(D.x1-D.x0)/2+60, top=D.top, wob=Math.sin(T*2)*10, hgt=250+wob+(D.in?Math.sin(Math.min(1,D.t*3)*Math.PI)*40:0), f=focus();
      const g=ctx.createLinearGradient(0,top-hgt,0,top+320); g.addColorStop(0,'rgba(190,245,225,.5)'); g.addColorStop(1,'rgba(110,215,180,.62)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(cx-w,top+20); ctx.bezierCurveTo(cx-w*1.02,top-hgt*1.25,cx+w*1.02,top-hgt*1.25,cx+w,top+20); ctx.lineTo(cx+w,top+340); ctx.lineTo(cx-w,top+340); ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.75)'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(cx-w,top+20); ctx.bezierCurveTo(cx-w*1.02,top-hgt*1.25,cx+w*1.02,top-hgt*1.25,cx+w,top+20); ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(cx-w*0.45,top-hgt*0.55,w*0.16,hgt*0.1,-0.5,0,TAU); ctx.fill();
      const lx=clamp((f.x-cx)/600,-1,1), ey=top-hgt*0.5; for(const s of [-1,1]){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(cx+s*110,ey,34,D.in?8:40,0,0,TAU); ctx.fill(); if(!D.in){ ctx.fillStyle='#3f5a50'; ctx.beginPath(); ctx.arc(cx+s*110+lx*14,ey+6,17,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(cx+s*110+lx*14-6,ey,5,0,TAU); ctx.fill(); } }
      ctx.strokeStyle='#3f5a50'; ctx.lineWidth=7; ctx.lineCap='round'; ctx.beginPath(); if(D.in) ctx.arc(cx,ey+70,34,0.15*Math.PI,0.85*Math.PI); else ctx.ellipse(cx,ey+84,30,20+Math.sin(T*3)*6,0,0,TAU); ctx.stroke();
      for(let i=0;i<8;i++){ const bx=cx+(hsh(i*5.1)-0.5)*w*1.5, by=top+300-((T*40*(0.5+hsh(i))+hsh(i*3)*400)%(hgt+260)); ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(bx,by,6+hsh(i)*8,0,TAU); ctx.stroke(); } }
    else if(D.kind==='parade'){ const n=clamp(typeof villageCount==='function'?villageCount():0,4,22), step=(D.x1-D.x0)/n, bp=beatNow();
      for(let i=0;i<n;i++){ const x=D.x0+step*(i+0.5), gy=gY(x), ph=(bp+(i%2)*0.5)%1, j=Math.sin(Math.min(1,ph*1.6)*Math.PI)*26, f=focus(), near=Math.abs(f.x-x)<700;
        bkMallang(x,gy-22-(near?j:0)-150,20,FRIENDC[i%7],{face:near?'happy':'',sq:near?(1-j/26)*0.1:0}); ctx.fillStyle='rgba(255,250,240,.9)'; ctx.beginPath(); ctx.roundRect(x-30,gy-150,60,12,6); ctx.fill(); ctx.fillStyle='rgba(200,180,240,.7)'; ctx.fillRect(x-4,gy-140,8,140);
        if(near&&ph<0.5) bkNote(x+18,gy-210-ph*60,20,1-ph*2,FRIENDC[(i+3)%7]); }
      for(let i=0;i<10;i++){ const x=D.x0+(D.x1-D.x0)*i/9, y=gY(x)-330-Math.sin(i*1.3)*20; ctx.fillStyle=FRIENDC[i%7]; ctx.beginPath(); ctx.moveTo(x-16,y); ctx.lineTo(x+16,y); ctx.lineTo(x+Math.sin(T*3+i)*5,y+34); ctx.fill(); } } } }
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); stepScenes(dt); }; }
{ const _mb=drawMechBack; drawMechBack=function(x0,x1){ _mb(x0,x1); drawScenes(x0,x1); }; }
