// ════════ 고향: 월드와 보스마다 유난히 잘 맞는 친구가 있다 ════════
// 모든 판과 보스는 누구로도 깰 수 있다. 다만 맞는 친구로 가면 그 월드의 골칫거리가 거꾸로 힘이 된다.
// 화면에서는 설명하지 않는다. 몸 둘레에 빛이 오르고, 지도에서 그 친구가 들썩일 뿐이다(스스로 찾아내는 재미).
//  월드 1 초롱   바삭한 왁스가 등불에 데워져, 하나를 깨면 옆의 것도 따라 금이 간다
//  월드 2 반짝이 끈적임이 스팽글에서 미끄러진다: 늪이 느리게 하지 못하고, 촛농비는 반짝이가 된다. 다시 뛰는 동안 부딪힌 적은 깨지고, 왁스를 깰 때마다 또 뛸 수 있다
//  월드 3 또르   구슬끼리는 한편이다: 부딪힌 구슬이 앞으로 튀어 나가 길을 뚫고, 구르는 또르는 적을 깔고 지나간다
//  월드 4 쫀득이 통통 튀는 숲이 놀이터다: 공중에서 부딪힌 적은 깨지고, 깨면 또 튄다. 땅에 닿기 전까지는 통통 튀던 공이 잦아들듯 조금씩 낮아진다
//  월드 5 무지개 졸린 노래에 군단이 잠든다: 가까이 온 적은 잠들어 다치게 하지 않고, 닿으면 깨진다
//  보스  풍선 대장과 큰 슬랑이는 반짝이, 구슬 뱀은 또르, 왕말랑이는 쫀득이
'use strict';
const KIN={1:'wakppu',2:'sparkle',3:'torr',4:'chewy',5:'rainbow'}, KINBOSS={b1:'sparkle',b2:'sparkle',b3:'torr',b4:'chewy'};
const KS={dash:0,chain:0,mote:0,oc:false,hops:0};
// 예전에는 횟수를 세지 않고 작은 방울로도 튀어서, 방울이 줄지은 4-2에서는 30초 동안 땅에 내려오지 않기도 했다
// 세 번까지로 세어 보니 네 번째에 갑자기 안 튀어 당황스러웠다. 그래서 횟수는 세지 않고 높이와 소리와 고리가 함께 잦아든다
const kinHop=n=>640*Math.pow(0.8,n);
function kinFor(L){ return !L||L.bonus?null:L.boss?KINBOSS[L.id]||null:/^s\d\d$/.test(L.id)?KIN[L.world||1]:null; }
function kinWorld(w){ return !titleOn&&!!LV&&!LV.boss&&state==='shell'&&(LV.world||1)===w&&kinFor(LV)===COMPID; }
function kinBoss(id){ return !titleOn&&!!LV&&LV.id===id&&state==='shell'&&KINBOSS[id]===COMPID; }
startLevel=(function(_s){ return function(){ KS.dash=0; KS.chain=0; KS.mote=0; KS.oc=false; KS.hops=0; return _s.apply(this,arguments); }; })(startLevel);

// 월드 1: 옆으로 번지는 금. 한 번에 두 다리까지만
shatter=(function(_s){ return function(o,x,y){ const was=o&&o.alive, r=_s.apply(this,arguments);
  if(!was||!o||o.alive) return r; if(KS.chain<2&&kinWorld(1)&&(o.type==='block'||o.type==='orb'||o.type==='thick')){ const d=KS.chain, ox=o.x, oy=o.y; runLater(0.09,()=>{ KS.chain=d+1; try{ let n=0; for(const q of waxes.slice()){ if(!q.alive||q.boss||q.vault||(q.type!=='block'&&q.type!=='orb'&&q.type!=='thick')||Math.hypot(q.x-ox,q.y-oy)>165||n>=2) continue; n++; kinSay(); q.hp--; if(q.hp<=0) shatter(q,q.x,q.y,(q.x-ox)*2,-200,{quiet:true}); else crackStage(q,q.x,q.y); } } finally{ KS.chain=0; } }); }
  if(kinWorld(2)) ball.dashed=false;
  if(kinWorld(4)&&!ball.on&&!o.mini){ const b=ball, v=kinHop(KS.hops++), k=v/640; if(b.vy>-v){ b.vy=-v; b.sq=Math.max(b.sq||0,0.55*k); bursts.push({x:b.x,y:b.y+b.r*0.8,t:0,r:30+60*k,ring:true}); if(AC) fxPlay('fx_boing',0.5*k,0.7+0.7*k); } }
  return r; }; })(shatter);
// 월드 2
zoneType=(function(_z){ return function(x){ const z=_z(x); return z==='slow'&&x===ball.x&&kinWorld(2)?(kinSay(),''):z; }; })(zoneType);
sparkleDash=(function(_d){ return function(){ const r=_d.apply(this,arguments); if(r) KS.dash=0.75; return r; }; })(sparkleDash);
// 월드 3
marbleMeet=(function(_m){ return function(m,q){ if(q!==ball||!(kinWorld(3)||kinBoss('b3'))) return _m(m,q); const dx=m.x-q.x, dy=m.y-q.y, rr=m.r+q.r; if(dx*dx+dy*dy>=rr*rr) return; const s=Math.sign(q.vx)||1; m.x=q.x+s*(rr+4); m.y=Math.min(m.y,q.y); m.vx=s*Math.max(760,Math.abs(q.vx)*1.35); m.vy=-180; if(AC&&Math.random()<0.6) tone(AC.currentTime,0.05,'sine',rnd(1800,3200),0,0.05); }; })(marbleMeet);
// 부딪힌 적을 깔고 지나가는가
function kinCrush(o,b){ const w=LV.world||1, v=Math.hypot(b.vx,b.vy); return w===2?KS.dash>0:w===3?v>150:w===4?!b.on:w===5?!!o.zz:false; }
step=(function(_s){ return function(dt){ if(!titleOn&&LV&&state==='shell'&&!LV.boss&&kinWorld(LV.world||1)){ const b=ball; KS.dash=Math.max(0,KS.dash-dt); if(b.on) KS.hops=0;
    if((LV.world||1)>1) for(const o of waxes.slice()){ if(!o.alive||o.type!=='soldier'||o.boss||o.hero||o.capture||Math.abs(o.x-b.x)>420) continue;
      if(LV.world===5){ if(!o.zz&&Math.hypot(o.x-b.x,o.y-b.y)<340){ o.zz=T||0.01; kinSay(); if(o.kind==='bomber') bombCalm(o); sndAt(o.x,()=>{ if(AC) tone(AC.currentTime,0.3,'sine',420,240,0.07); }); } if(o.zz){ if(o.cd!=null) o.cd=Math.max(o.cd,1.4); if(o.kind==='bomber'&&o.phs!=='fly') bombCalm(o); } }
      if(Math.hypot(o.x-b.x,o.y-b.y)<b.r+(o.r||30)+6&&kinCrush(o,b)&&!(o.kind==='bomber'&&o.phs==='fly')){ kinSay(); o.hp=0; shatter(o,o.x,o.y,b.vx*0.6+(o.x-b.x)*2,-320); b.inv=Math.max(b.inv,0.12); shake=Math.max(shake,4); } }
    if(LV.world===2) for(let i=MECH.hot.length-1;i>=0;i--){ const h=MECH.hot[i]; if(Math.hypot(h.x-b.x,h.y-b.y)<b.r+h.r+34){ kinSay(); sparkle(h.x,h.y,5); if(AC) bell(9,AC.currentTime,0.05); MECH.hot.splice(i,1); } } }
  _s(dt);
  // 고향의 빛: 몸 둘레에 친구 빛깔의 작은 빛이 오른다
  if(state==='shell'&&!titleOn&&LV&&!stage.cleared&&kinFor(LV)===COMPID&&(KS.mote-=dt)<=0){ KS.mote=0.16; const b=ball, a=rnd(TAU); parts.push({x:b.x+Math.cos(a)*b.r*1.25,y:b.y+Math.sin(a)*b.r*0.9,vx:b.vx*0.5,vy:-rnd(50,120),life:0.7,max:0.7,col:Math.random()<0.5?COMPS[COMPID].ring:'#fffbe6',size:rnd(4,7),g:-60,star:true}); }
  kinBossStep(dt); }; })(step);
// 잠든 적 위의 Z
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(titleOn||!LV||LV.world!==5) return; ctx.save(); ctx.textAlign='center'; ctx.lineJoin='round'; for(const o of waxes){ if(!o.alive||!o.zz||o.x<x0-60||o.x>x1+60) continue; for(let i=0;i<3;i++){ const u=(T*0.6+i/3)%1; ctx.globalAlpha=Math.sin(u*Math.PI); ctx.font='900 '+(13+u*13|0)+'px system-ui'; ctx.lineWidth=4; ctx.strokeStyle='#fffaf2'; const x=o.x+12+u*22, y=o.y-(o.r||30)-6-u*42; ctx.strokeText('Z',x,y); ctx.fillStyle='#9a7be0'; ctx.fillText('Z',x,y); } } ctx.restore(); }; })(drawMechFront);

// 보스
function kinBossStep(dt){ const B=MECH.boss; if(!B||B.dead||!LV||!LV.boss) return;
  if(kinBoss('b2')&&B.arms){ for(const a of B.arms) if(a.st==='stuck') a.t-=dt*0.5; if(B.ph==='open') B.t-=dt*0.5; }   // 눈이 부셔 더 오래 버둥댄다
  if(kinBoss('b4')&&B.hands&&!B.bare&&B.hands.some(p=>!p.alive)){ B.bare=true; story('crown'); }   // 쫀득이는 한 손만 떼어 내면 곧장 왕관까지 튀어 오른다
  if(kinBoss('b4')&&B.hands) for(const p of B.hands) if(p.st==='stuck'||p.st==='tired'||p.st==='dizzy') p.t-=dt*0.4;
  if(kinBoss(LV.id)){ if(!KS.oc){ KS.oc=true; ball.over=Math.max(overN(),2); }   // 든든하게 시작한다
    for(let i=PROJ.length-1;i>=0;i--){ const p=PROJ[i]; if(Math.hypot(p.x-ball.x,p.y-ball.y)<ball.r+p.r+16){ sparkle(p.x,p.y,7); if(AC) bell(7,AC.currentTime,0.07); PROJ.splice(i,1); } } }   // 날아온 탄은 별이 되어 흩어진다
  if(LV.id==='b3'&&B.segs&&!B.kin){ B.kin=true; for(const p of B.segs){ if(p.knot) continue; const h0=p.onHit; p.onHit=function(b,h){ if(kinBoss('b3')&&bpJ(b,h)>150){ const S=B.snakes.find(s=>s.segs.includes(p)); if(S&&!(S.wait>0)&&p.y<=gY(p.x)+p.r*0.2){ let k=null,bd=1e9; for(const q of S.segs) if(q.knot&&q.alive&&q.y<=gY(q.x)+q.r*0.2){ const d=Math.abs(S.segs.indexOf(q)-S.segs.indexOf(p)); if(d<bd){ bd=d; k=q; } } if(k){ const hh=Object.assign({},h); return bpJ(b,hh)>220?k.onHit(b,hh):(solid(b,h,0.5),b.vy=-420,'done'); } solid(b,h,0.5); b.vy=-420; return 'done'; } } return h0.apply(this,arguments); }; }
  } }
bossHit=(function(_h){ return function(B){ const r=_h.apply(this,arguments); if(!B||B.dead||B.kinHit) return r;
  if(kinBoss('b1')&&B.ph==='air'&&B.balloons){ B.kinHit=true; runLater(0.28,()=>{ B.kinHit=false; if(B.dead||B.ph!=='air') return; const p=B.balloons.filter(q=>q.alive)[0]; if(p&&B.balloons.filter(q=>q.alive).length>1){ B.kinHit=true; bpBreak(B,p,false); B.kinHit=false; } }); }
  else if(kinBoss('b2')&&B.ph==='open'&&B.o.hp>1) B.o.hp=1;
  return r; }; })(bossHit);
// 지도: 지금 펼친 월드가 고향인 친구가 들썩인다
{ const st=document.createElement('style'); st.textContent='#map .cp.kin{animation:kinHop 1.5s ease-in-out infinite}@keyframes kinHop{0%,55%,100%{transform:none}65%{transform:translateY(-7px) rotate(-7deg)}75%{transform:none}85%{transform:translateY(-4px) rotate(6deg)}}'; document.head.appendChild(st); }
renderMap=(function(_r){ return function(){ const r=_r.apply(this,arguments), w=+(document.querySelector('#map .wt.on')||{}).dataset?.w||MAPW||1; for(const b of document.querySelectorAll('#map .cp')) b.classList.toggle('kin',!b.classList.contains('lk')&&KIN[w]===b.dataset.c); return r; }; })(renderMap);
