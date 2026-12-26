// ════════ 무지개의 날기: 달려서 뛰고, 파닥여 오른다 ════════
// 누르면 활공, 떼면 급강하였는데 손을 떼는 순간 떨어져서 기대와 달랐다(2026-12-26). 누구나 아는 방식으로 바꾸었다
//  달리다가 뛰면  날갯짓 힘(FLY.max초)이 찬다. 공중에서 톡톡 누르거나 꾹 누르고 있으면 파닥이며 떠오른다. 누른 쪽으로 나아간다
//  힘은 첫 날갯짓부터 시간으로 닳는다(누르는 방식과 상관없다. 톡톡 누르면 닳지 않아 판을 통째로 건너뛰던 것을 막는다)
//  힘이 다하거나 천천히 뛰었으면  오르지는 못하고, 파닥이며 천천히 내려온다. 손을 떼면 보통처럼 떨어진다(내리꽂지 않는다)
'use strict';
const FLY={run:540,max:1.5,beat:0.26,up:-360,slow:200,ceil:430};
Object.assign(I18N.ko,{glideHint:'톡 치면 꼬리치기! 달리다 뛰면 잠깐 날아'}); Object.assign(I18N.en,{glideHint:'Tap to swing the tail! Run and jump to fly a little'});
{ const D={en:'Tap to swing the rainbow tail and knock down monsters around you. Run and jump to fly for a moment. In the air only the tail and feet attack.',ko:'톡 치면 무지개 꼬리를 휘둘러 둘레의 몬스터를 쓰러뜨린다. 달리다 뛰면 잠깐 난다. 나는 동안에는 꼬리와 발로만 공격한다.'}; Object.assign(TRAIT.rainbow,{name:{en:'Rainbow tail',ko:'무지개 꼬리'},desc:D}); COMPS.rainbow.desc=D; SHOWTXT.rainbow=[L2('Tap: tail swing! Run and jump: fly','톡 치면 꼬리치기, 달리다 뛰면 날기')]; }
const flying=()=>COMPID==='rainbow'&&state==='shell'&&!puActive('wing')&&!RD.on;
stepBall=(function(_s){ return function(dt){ const b=ball, was=shellStanding(b), v=Math.abs(b.vx); _s.apply(this,arguments); if(!flying()){ b.fly=0; return; } b.flapT=Math.max(0,(b.flapT||0)-dt);
  if(shellStanding(b)||b.cling){ b.fly=0; b.flyMax=0; b.flew=null; b.flapped=false; return; } if(was){ b.fly=b.flyMax=v>FLY.run?FLY.max:0; b.flew=press; b.flapped=false; }
  if(b.flapped&&b.fly>0) b.fly=Math.max(0,b.fly-dt);
  if(!press||b.gT<0.1||press.buffered) return; const fresh=b.flew!==press; b.flew=press; if(updraftAt(b.x,b.y)) return; const s=Math.sign(press.wx-b.x)||1; if(Math.abs(press.wx-b.x)>40) b.vx+=clamp(s*430-b.vx,-900*dt,900*dt);
  b.flapped=true; if(fresh) tailSwing(); if(fresh||b.flapT<=0){ b.flapT=FLY.beat; const can=b.fly>0&&gY(b.x)-b.y<FLY.ceil; if(can) b.vy=Math.min(b.vy,FLY.up); b.sq=0.22; sndAt(b.x,()=>{ if(AC) noise(AC.currentTime,0.09,'bandpass',can?900:600,0.9,can?0.16:0.09); }); vib(6); for(let i=0;i<4;i++) parts.push({x:b.x+(i%2?1:-1)*b.r*1.1,y:b.y+rnd(-6,10),vx:(i%2?1:-1)*rnd(30,90),vy:rnd(60,150),life:0.4,max:0.4,col:PCOL[i],size:rnd(4,8)}); hintOnce('glide',tr('glideHint')); }
  if(b.vy>FLY.slow) b.vy=FLY.slow; }; })(stepBall);
// 남은 힘: 몸 위의 무지개 활이 줄어든다
drawBall=(function(_d){ return function(){ const r=_d.apply(this,arguments), b=ball; if(ctx!==SKATE_CTX||titleOn||!(b.fly>0)||!flying()) return r; const k=b.fly/FLY.max; ctx.save(); ctx.lineCap='round'; for(let i=0;i<4;i++){ ctx.strokeStyle=['#ff7f9c','#ffc14d','#5fcf93','#5aa9ff'][i]; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(b.x,b.y,b.r*1.45+18-i*5,-Math.PI/2-0.95*k,-Math.PI/2+0.95*k); ctx.stroke(); } ctx.restore(); return r; }; })(drawBall);
// ════════ 무지개 꼬리: 공격하는 자리는 여기 하나다 ════════
// 전에는 날면서 몸으로 무엇이든 부수어 너무 셌고, 어디로 때리는지도 보이지 않았다(2026-12-26)
//  톡 치면(땅에서든 공중에서든) 굵은 무지개 꼬리가 몸 둘레를 한 바퀴 돌고, 꼬리가 닿는 둘레 안의 몬스터가 쓰러지고 날아오는 탄이 튕겨 나간다. 가시 달린 몬스터는 끄떡없다
//  나는 동안에는 몸이 빨라도 부딪히면 다친다(leap.js foeMeet). 꼬리로 치거나 발로 밟는다
const TAIL={t:9,cd:0,dir:-1,p:null,hold:0,len:0.26,reach:74,rest:0.5}, TAILC=['#ff6f91','#ffb347','#ffe066','#6fd69a','#6db3ff','#b48bff'];
const tailBody=()=>COMPID==='rainbow'&&state==='shell'&&!!ball.flapped&&!shellStanding(ball);   // 나는 중: 몸으로는 못 부순다
function tailSwing(){ if(COMPID!=='rainbow'||state!=='shell'||TAIL.cd>0||RD.on||titleOn||stage.cleared) return false; TAIL.t=0; TAIL.cd=TAIL.rest; TAIL.hit=new Set(); if(AC){ const q=AC.currentTime; noise(q,0.2,'bandpass',900,0.7,0.24); tone(q,0.18,'sine',300,760,0.09); } vib(10); return true; }
function tailHit(){ const b=ball, R=b.r+TAIL.reach; for(const o of waxes){ if(!o.alive||o.type!=='soldier'||o.boss||o.dead||TAIL.hit.has(o)||Math.hypot(o.x-b.x,o.y-b.y)>R+(o.r||30)*0.7) continue; TAIL.hit.add(o); const s=Math.sign(o.x-b.x)||1; if(spikyTop(o)){ sndTock&&sndTock(0.9); puff(o.x,o.y,5,'rgba(255,255,255,.9)',140,0.3,5,100); continue; } o.hp=0; shatter(o,o.x-s*(o.r||30),o.y,s*430,-300); bursts.push({x:o.x,y:o.y,t:0,r:80,ring:true,gold:true}); stop(0.045); vib(16); sndPong(1); }
  for(const p of PROJ) if(!p.back&&Math.hypot(p.x-b.x,p.y-b.y)<R){ p.back=true; p.t=3.6; p.vx=(Math.sign(p.x-b.x)||1)*620; p.vy=-420; sparkle(p.x,p.y,6); } }
step=(function(_s){ return function(dt){ const p0=TAIL.p; if(press&&COMPID==='rainbow'){ TAIL.p=press; TAIL.hold=press.hold; TAIL.gnd=state==='shell'&&(shellStanding(ball)||ball.gT<0.15); } const r=_s.apply(this,arguments); TAIL.t+=dt; TAIL.cd=Math.max(0,TAIL.cd-dt); if(TAIL.p&&!press){ if(p0&&TAIL.hold<0.17&&TAIL.gnd) tailSwing(); TAIL.p=null; } if(TAIL.t<TAIL.len&&state==='shell') tailHit(); return r; }; })(step);
loadLevel=(function(_l){ return function(){ TAIL.t=9; TAIL.cd=0; TAIL.p=null; return _l.apply(this,arguments); }; })(loadLevel);
// 공중에서 몸을 톡 치면 껍질을 깨지 않고 꼬리를 휘두른다
startSelfBurst=(function(_f){ return function(){ if(COMPID==='rainbow'&&state==='shell'&&!shellStanding(ball)){ tailSwing(); return; } return _f.apply(this,arguments); }; })(startSelfBurst);
const tailAng=()=>ctx===SKATE_CTX&&TAIL.t<TAIL.len?TAU*(1-Math.pow(1-TAIL.t/TAIL.len,2)):0;
function tailDraw(r,f,lw){ const d=(f.vx||0)<-40?1:(f.vx||0)>40?-1:(PART.tw||-1); PART.tw=d; TAIL.dir=d; const on=ctx===SKATE_CTX, sw=tailAng(), wag=on?Math.sin(T*(3+Math.min(6,Math.abs(f.vx||0)/120)))*0.12:0, big=sw?1.5:on?1.36:1; ctx.save(); ctx.rotate(d*(sw+wag-(PART.l||0)*0.25)); ctx.scale(d*big,big);
  const P=[]; for(let i=0;i<=26;i++){ const u=i/26; P.push([r*(0.72+0.95*u-0.33*u*u),r*(0.56-0.05*u-1.02*u*u),r*(0.13+0.21*Math.sin(Math.PI*Math.min(1,0.14+u*0.8)))]); }
  ctx.fillStyle=pInk(); for(const p of P){ ctx.beginPath(); ctx.arc(p[0],p[1],p[2]+lw,0,TAU); ctx.fill(); } P.forEach((p,i)=>{ ctx.fillStyle=i>22?'#fffaff':TAILC[Math.min(5,i/23*6|0)]; ctx.beginPath(); ctx.arc(p[0],p[1],p[2],0,TAU); ctx.fill(); }); ctx.fillStyle='rgba(255,255,255,.4)'; for(let i=6;i<22;i++){ ctx.beginPath(); ctx.arc(P[i][0]-r*0.05,P[i][1]-P[i][2]*0.5,r*0.05,0,TAU); ctx.fill(); } ctx.restore(); }
// 휘두른 자국: 꼬리가 닿는 둘레를 그대로 보여 준다
drawBall=(function(_d){ return function(){ const r=_d.apply(this,arguments), b=ball; if(ctx!==SKATE_CTX||titleOn||COMPID!=='rainbow'||state!=='shell'||TAIL.t>TAIL.len+0.12) return r; const a1=-TAIL.dir*0.3+TAIL.dir*tailAng()||TAIL.dir*TAU, fade=1-clamp((TAIL.t-TAIL.len)/0.12,0,1), base=TAIL.dir>0?0:Math.PI, span=Math.min(3.6,Math.abs(a1)); ctx.save(); ctx.globalAlpha=0.85*fade; ctx.lineCap='round'; for(let i=0;i<6;i++){ ctx.strokeStyle=TAILC[i]; ctx.lineWidth=11-i*0.6; const R=b.r+TAIL.reach-6-i*10, e=base+a1, s0=e-TAIL.dir*span*(1-i*0.06); ctx.beginPath(); ctx.arc(b.x,b.y,R,s0,e,TAIL.dir<0); ctx.stroke(); } ctx.restore(); return r; }; })(drawBall);
