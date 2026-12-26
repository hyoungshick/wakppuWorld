// ════════ 무지개의 재주: 톡톡 날기 ════════
// 다섯 친구의 싸우는 법은 같다: 빠르게 들이받거나 위에서 밟는다. 다른 것은 움직이는 재주 하나뿐이다
//  공중에서 톡톡톡 누를 때마다 날개를 쳐서 떠오른다. 첫 날갯짓부터 HOP.max초 동안만 날 수 있고, 땅이나 벽에 닿아야 다시 찬다. 남은 힘은 머리 위 무지개로 보인다
//  반짝이 이중 점프, 또르 내려찍기와 같은 길(friends.js AIRMOVE)로 들어오므로 땅에서 구르고 뛰는 조작과 섞이지 않는다
//  날 때는 느려서 금빛이 되지 않는다. 그대로 부딪히면 다친다
'use strict';
const HOP={max:1.2,up:-410,gap:0.09,vx:430,ceil:440,rib:[]};
Object.assign(I18N.ko,{glideHint:'공중에서 톡톡톡! 빠르게 누르면 날아'}); Object.assign(I18N.en,{glideHint:'Tap tap tap in the air to fly!'});
{ const D={en:'Tap quickly in the air to flap and fly for a moment. Land to fly again.',ko:'공중에서 톡톡 빠르게 누르면 잠깐 날아오른다. 땅에 닿으면 다시 날 수 있다.'}; Object.assign(TRAIT.rainbow,{name:{en:'Tap to fly',ko:'톡톡 날기'},desc:D}); COMPS.rainbow.desc=D; SHOWTXT.rainbow=[L2('Tap tap in the air to fly','공중에서 톡톡 누르면 잠깐 날아')]; }
const hopLeft=b=>b.hopT==null?HOP.max:Math.max(0,b.hopT);
AIRMOVE.rainbow={min:0.08,left:b=>hopLeft(b)>0&&!updraftAt(b.x,b.y),go:wx=>rainbowHop(wx)};
function rainbowHop(wx){ const b=ball; if(b.hopT==null) b.hopT=HOP.max; if(T-(b.hopAt||-9)<HOP.gap) return true; b.hopAt=T; b.hopN=(b.hopN||0)+1; const s=wx!=null&&Math.abs(wx-b.x)>30?Math.sign(wx-b.x):Math.sign(b.vx)||1;
  b.vy=gY(b.x)-b.y<HOP.ceil?Math.min(b.vy,HOP.up):Math.min(b.vy,-120); b.vx+=(s*HOP.vx-b.vx)*0.55; b.launchT=0; b.sq=0.24; b.on=false;
  if(AC){ const q=AC.currentTime; noise(q,0.1,'bandpass',850+b.hopN*70,0.9,0.18); tuned('fx_glock',Math.min(12,b.hopN*2),0,0.1); } vib(8); for(let i=0;i<8;i++) parts.push({x:b.x+(i%2?1:-1)*b.r*rnd(0.5,1.1),y:b.y+rnd(0,16),vx:(i%2?1:-1)*rnd(30,110),vy:rnd(70,190),life:0.45,max:0.45,col:PCOL[i%PCOL.length],size:rnd(5,10)}); hintOnce('glide',tr('glideHint')); return true; }
loadLevel=(function(_l){ return function(){ HOP.rib.length=0; return _l.apply(this,arguments); }; })(loadLevel);
stepBall=(function(_s){ return function(dt){ const b=ball; _s.apply(this,arguments); if(COMPID!=='rainbow'||state!=='shell'||RD.on) return; if(shellStanding(b)||b.cling){ b.hopT=null; b.hopN=0; b.glide=false; return; } if(b.hopT==null) return; b.hopT-=dt; b.glide=b.hopT>0; if(b.glide&&Math.abs(b.vx)>HOP.vx) b.vx*=Math.exp(-5*dt); }; })(stepBall);
// 힘이 다한 뒤에도 급히 톡톡 치다가 껍질이 깨지지 않게 한다
startSelfBurst=(function(_f){ return function(){ if(COMPID==='rainbow'&&state==='shell'&&!shellStanding(ball)) return; return _f.apply(this,arguments); }; })(startSelfBurst);
step=(function(_s){ return function(dt){ const r=_s.apply(this,arguments), R=HOP.rib; for(const p of R) p.t+=dt; while(R.length&&R[0].t>0.6) R.shift(); if(COMPID==='rainbow'&&state==='shell'&&ball.glide&&ball.hopT!=null) R.push({x:ball.x,y:ball.y,t:0}); return r; }; })(step);
// 지나간 자리의 무지개와, 머리 위에서 줄어드는 남은 힘
drawBall=(function(_d){ return function(){ const R=HOP.rib, C=['#ff7f9c','#ffb35c','#ffe066','#6fd69a','#6db3ff','#b48bff'], main=ctx===SKATE_CTX&&!titleOn; if(main&&R.length>2){ ctx.save(); ctx.lineCap='butt'; for(let i=0;i<6;i++){ ctx.strokeStyle=C[i]; ctx.lineWidth=ball.r*0.27; const y=(i-2.5)*ball.r*0.24; for(let q=4;q<R.length;q+=4){ const a=R[q-4], b=R[q]; if(Math.abs(b.x-a.x)>120) continue; ctx.globalAlpha=0.85*(1-b.t/0.6); ctx.beginPath(); ctx.moveTo(a.x,a.y+y); ctx.lineTo(b.x,b.y+y); ctx.stroke(); } } ctx.restore(); }
  const r=_d.apply(this,arguments), b=ball; if(!main||COMPID!=='rainbow'||state!=='shell'||b.hopT==null||b.hopT<=0) return r; const k=b.hopT/HOP.max; ctx.save(); ctx.lineCap='round'; for(const [w,q] of [[1,0],[0,1]]) for(let i=0;i<4;i++){ ctx.strokeStyle=w?'rgba(255,255,255,.95)':C[[0,2,3,4][i]]; ctx.lineWidth=w?10:5; ctx.beginPath(); ctx.arc(b.x,b.y,b.r*1.5+20-i*5,-Math.PI/2-0.95*k,-Math.PI/2+0.95*k); ctx.stroke(); } ctx.restore(); return r; }; })(drawBall);
