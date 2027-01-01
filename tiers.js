// ════════ 몸이 곧 체력이다: 갑옷 → 온전한 껍질 → 반쪽 껍질 → 맨몸 ════════
// 큰 마리오와 작은 마리오처럼, 숫자를 읽지 않아도 몸을 보면 몇 번 더 버티는지 안다
//  갑옷(over)   캐러멜빛 왁스를 머리까지 두껍게 뒤집어써 몸집이 크다. 맞으면 갑옷만 벗겨진다. 두 겹인 친구는 더 크다
//  온전(full)   껍질이 말짱하다. 세 번 버티는 친구는 한 번 맞으면 금이 간다(cracked)
//  반쪽(half)   한 번만 더 맞으면 껍질이 없어진다. 위쪽 껍질이 날아가고 달걀에서 막 나온 것처럼 머리가 드러난다
//  맨몸         껍질이 없다(state flesh). 작고 말랑하다
// 바뀌는 순간에는 앞뒤 모습이 번갈아 깜박여서 무엇이 달라졌는지 보인다. 왼쪽 위 초상도 같은 네 모습이고, 옆의 알 개수가 남은 횟수다
'use strict';
// 주인공의 왁스는 겉왁스부터 반쪽 껍질까지 모두 같은 꿀빛이다. 겉은 진하고 속은 맑을 뿐이다. 예전에는 한 번 맞으면 캐러멜빛이 갑자기 하얗게 바뀌었다
const HONEY={cup:'#ffcd6e',shade:'rgba(232,134,40,.5)',pip:'#ffdf9c',chip:'#ffc860'};
const TIER={cur:'full',prev:'full',t:-9,FLASH:0.5};
function tierOf(){ const b=ball; if(state!=='shell') return state==='flesh'?'bare':'full'; return (b.over|0)>0?'over':b.cracks>0&&b.cracks>=shellMax()-1?'half':'full'; }
function tierShown(){ const u=T-TIER.t; return u>=0&&u<TIER.FLASH&&((u*14)|0)%2===0&&TIER.prev!=='bare'&&TIER.cur!=='bare'?TIER.prev:TIER.cur; }
const isHalf=()=>state==='shell'&&tierShown()==='half';
loadLevel=(function(_l){ return function(){ TIER.cur=TIER.prev='full'; TIER.t=-9; return _l.apply(this,arguments); }; })(loadLevel);
step=(function(_s){ return function(){ const r=_s.apply(this,arguments); if(state!=='shell'&&state!=='flesh') return r; const n=tierOf(); if(n!==TIER.cur){ TIER.prev=TIER.cur; TIER.cur=n; TIER.t=T; const b=ball;
    if(n==='half'){ shardsCircle(b.x,b.y-b.r*0.5,b.r*0.95,HONEY.cup,b.x,b.y-b.r*0.2,b.vx*0.3,-420); for(let i=0;i<7;i++) parts.push({x:b.x+rnd(-b.r,b.r)*0.7,y:b.y-b.r*0.7,vx:rnd(-260,260),vy:rnd(-460,-220),life:0.6,max:0.6,col:HONEY.chip,size:rnd(6,11),g:900}); }
    else if(TIER.prev==='half'&&n==='full'||n==='over'&&TIER.prev!=='bare') bursts.push({x:b.x,y:b.y,t:0,r:b.r*2,ring:true,gold:true}); } return r; }; })(step);
// 달걀 껍질의 들쭉날쭉한 가장자리
const CUP_EDGE=[[-1,0.02],[-0.74,0.32],[-0.5,0.12],[-0.24,0.4],[0.02,0.2],[0.28,0.42],[0.52,0.14],[0.76,0.33],[1,0.02]];
function cupPath(c,r){ const a0=Math.asin(0.02); c.beginPath(); CUP_EDGE.forEach((p,i)=>{ const x=p[0]*r*Math.sqrt(1-0.0004), y=p[1]*r; i?c.lineTo(x,y):c.moveTo(x,y); }); c.arc(0,0,r,a0,Math.PI-a0); c.closePath(); }
// 반쪽 껍질 그릇: 구르는 쪽으로 살짝 기울고 달그락거린다. 껍질의 테 색은 친구마다 다르다
function drawHalfShell(b,r){ const v=clamp(b.vx/900,-1,1); ctx.save(); ctx.rotate(v*0.2+(b.on?Math.sin(b.x*0.035)*0.09:0)); ctx.lineJoin='round'; cupPath(ctx,r); ctx.fillStyle=HONEY.cup; ctx.fill(); ctx.save(); ctx.clip();
  ctx.fillStyle=HONEY.shade; ctx.beginPath(); ctx.ellipse(r*0.2,r*1.02,r*1.05,r*0.42,-0.12,0,TAU); ctx.fill(); ctx.strokeStyle=SKIN.ring||'#6fc6ab'; ctx.lineWidth=r*0.13; ctx.beginPath(); ctx.arc(0,0,r*0.95,0,TAU); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(-r*0.6,r*0.42,r*0.09,r*0.2,-0.55,0,TAU); ctx.fill();
  ctx.strokeStyle='#8a5a40'; ctx.lineWidth=Math.max(2,r*0.055); ctx.beginPath(); for(const L of [[[0.28,0.42],[0.17,0.56],[0.3,0.68],[0.2,0.84]],[[-0.24,0.4],[-0.34,0.55],[-0.2,0.68]]]) L.forEach((p,i)=>i?ctx.lineTo(p[0]*r,p[1]*r):ctx.moveTo(p[0]*r,p[1]*r)); ctx.stroke(); ctx.restore();
  cupPath(ctx,r); ctx.strokeStyle='#6d4636'; ctx.lineWidth=Math.max(2.4,r*0.075); ctx.stroke(); ctx.restore(); }
// 갑옷 한 겹: 바닥에 닿는 곳은 그대로 두고 위로 갈수록 두껍다. 그래서 몸집이 커 보여도 땅에 파묻히지 않는다. 안쪽은 비워 얼굴이 보인다
function coatRing(c,r,i,wob){ const R=r*(1.2+i*0.15)*(1+wob), cy=-r*(0.17+i*0.13), Ri=i?r*1.2:r*0.9, ci=i?-r*0.17:0, col=i?['#ff8a4c','#d9602a']:['#ffc24d','#f0922e'];
  const outer=()=>c.arc(0,cy,R,0,TAU), inner=()=>{ c.moveTo(Ri,ci); c.arc(0,ci,Ri,TAU,0,true); };
  c.lineJoin=c.lineCap='round'; c.beginPath(); outer(); inner(); c.fillStyle=col[0]; c.fill('evenodd'); c.save(); c.clip('evenodd'); c.fillStyle=col[1]; c.beginPath(); c.arc(0,cy,R*1.2,0,TAU); c.moveTo(R,cy); c.arc(-r*0.09,cy-r*0.1,R*0.97,TAU,0,true); c.fill('evenodd'); c.restore();
  c.strokeStyle='#6d4636'; c.lineWidth=Math.max(2.2,r*0.075); c.beginPath(); outer(); c.stroke(); c.lineWidth=Math.max(1.5,r*0.045); c.beginPath(); inner(); c.stroke();
  if(!i) for(const [a,w,L] of [[-2.5,0.13,0.26],[-2.05,0.1,0.15],[-1.12,0.11,0.17],[-0.68,0.14,0.3]]){ const x=Math.cos(a)*Ri*0.99, y=Math.sin(a)*Ri*0.99; c.beginPath(); c.moveTo(x-r*w,y-r*0.05); c.lineTo(x-r*w*0.8,y+r*L*0.6); c.arc(x,y+r*L*0.6,r*w*0.8,Math.PI,0,true); c.lineTo(x+r*w,y-r*0.05); c.fillStyle=col[0]; c.fill(); c.stroke(); }   // 안쪽으로 흘러내린 촛농
  c.strokeStyle='rgba(255,255,255,.95)'; c.lineWidth=r*0.085; c.beginPath(); c.arc(0,cy,R*0.93,-2.62,-2.1); c.stroke(); c.beginPath(); c.arc(0,cy,R*0.93,-1.9,-1.83); c.stroke(); }
// 몸을 그리는 가장 안쪽(power.js)에서 부른다: 보드를 타고 뜨거나 기울 때 갑옷도 몸과 함께 움직인다
function tierCoat(b){ const n=Math.max(1,TIER.cur==='over'?b.over|0:1); for(let i=Math.min(2,n)-1;i>=0;i--) coatRing(ctx,b.r,i,0.01*Math.sin(T*4+i)); ctx.save(); ctx.translate(0,-b.r*(n>1?0.62:0.36)); charTop(b.r,COMPID==='wakppu'&&MEND.used); ctx.restore(); }
// ───────── 왼쪽 위: 같은 네 모습의 초상과, 남은 횟수만큼의 알
function tierBody(x,y,R,mode){ const k=state==='respawn'||state==='reshell'?'bare':tierShown(), bare=k==='bare', fr=bare?R*0.62:R*0.8, up=k==='half'?-R*0.16:0; ctx.save(); ctx.translate(x,y); 
  if(!bare&&k!=='half'){ ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.fillStyle=HONEY.pip; ctx.fill(); ctx.strokeStyle='#6d4636'; ctx.lineWidth=R*0.1; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0,up+(bare?R*0.2:0),k==='half'?R*0.84:fr,0,TAU); ctx.fillStyle=SKIN.in; ctx.fill(); ctx.strokeStyle=SKIN.line; ctx.lineWidth=R*0.07; ctx.stroke(); PROTAG=true; eyes(0,up+(bare?R*0.2:-R*0.02),fr*1.12,mode,0,0,((T*0.37)%1)>0.965); PROTAG=false;
  if(k==='half') { cupPath(ctx,R); ctx.fillStyle=HONEY.cup; ctx.fill(); ctx.strokeStyle='#6d4636'; ctx.lineWidth=R*0.1; ctx.lineJoin='round'; ctx.stroke(); }
  else if(k==='full'&&ball.cracks>0){ ctx.strokeStyle='#8a5a40'; ctx.lineWidth=R*0.1; ctx.lineJoin='round'; ctx.beginPath(); [[0.35,-0.95],[0.2,-0.62],[0.45,-0.42],[0.32,-0.2]].forEach((p,i)=>i?ctx.lineTo(p[0]*R,p[1]*R):ctx.moveTo(p[0]*R,p[1]*R)); ctx.stroke(); }
  if(k==='over') for(let i=Math.min(2,Math.max(1,ball.over|0))-1;i>=0;i--) coatRing(ctx,R,i,0);
  ctx.restore(); }
// 알: 진한 캐러멜빛은 갑옷, 맑은 꿀빛은 껍질. 맞을 때마다 앞에서부터 하나씩 깨져 떨어진다
function tierPips(x,y,u){ const sh=state==='shell', SM=shellMax(), OV=overcoatOn()?guardOf().over:0, left=(sh?SM-ball.cracks:state==='trapped'?SM:0), ov=sh?ball.over|0:0, n=SM+OV, hp=clamp((T-hudT)/0.45,0,1), last=sh&&left+ov===1; let i=0;
  for(;i<n;i++){ const coat=i>=SM, on=coat?i-SM<ov:i<left, cx=x+i*17.5*u, r=7.2*u*(last&&i===0?1+0.18*Math.abs(Math.sin(T*7)):1), gone=!on&&hp<1&&i===(coat?SM+ov:left)&&(coat||!ov);
    const egg=(q)=>{ ctx.beginPath(); ctx.ellipse(cx,y,q*0.92,q*1.08,0,0,TAU); };
    if(on){ egg(r); ctx.fillStyle=coat?'#f0922e':HONEY.pip; ctx.fill(); ctx.strokeStyle=last?'#d8432f':'#6d4636'; ctx.lineWidth=2*u; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(cx-r*0.3,y-r*0.4,r*0.22,r*0.3,0.5,0,TAU); ctx.fill(); }
    else { egg(r*0.9); ctx.fillStyle='rgba(90,64,54,.16)'; ctx.fill(); ctx.strokeStyle='rgba(109,70,54,.45)'; ctx.lineWidth=1.4*u; ctx.stroke(); }
    if(gone) for(const s of [-1,1]){ ctx.save(); ctx.globalAlpha*=1-hp; ctx.translate(cx+s*hp*13*u,y-Math.sin(hp*3)*9*u+hp*hp*16*u); ctx.rotate(s*hp*2.4); ctx.beginPath(); ctx.arc(0,0,r*1.15,s>0?-Math.PI/2:Math.PI/2,s>0?Math.PI/2:Math.PI*1.5); ctx.closePath(); ctx.fillStyle=coat?'#f0922e':HONEY.pip; ctx.fill(); ctx.strokeStyle='#6d4636'; ctx.lineWidth=1.6*u; ctx.stroke(); ctx.restore(); } } }
