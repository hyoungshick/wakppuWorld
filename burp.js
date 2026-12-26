// ════════ 볼록이와 실로폰: 턱마다 멈추던 판(2-4 차오르는 늪, 5-4 촛농 폭포)을 통통 튀어 오르는 판으로 ════════
// 재 보니(2026-12-26) 두 판은 빈 평지와 턱만 되풀이되고, 턱마다 멈췄다가 다시 쏘아야 해서 흐름이 끊겼다.
//  1. 볼록이: 턱 아래에서 졸고 있는 말랑한 친구. 굴러가면 볼을 부풀렸다가 꺼억 하고 위로 쏘아 올린다. 날아가는 길에 방울이 줄지어 나온다
//     처음 닿을 때 한 번만 재어, 어떤 빠르기로 와도 턱 위의 정해 둔 자리에 내려앉는다(샘을 지나치거나 벽에 부딪히지 않게)
//  2. 실로폰 왁스: 점점 높아지는 얇은 왁스 막대. 달리면서 부수면 음계가 되고 빠르기를 잃지 않는다
//  3. 방울 탑: 종점의 볼링 더미와 같은 것을 길 가운데에도
'use strict';
const PUFFS=[]; resetMech=(function(_r){ return function(){ _r(); PUFFS.length=0; }; })(resetMech);
const PUFF_SKIN={2:{body:'#a9e08c',edge:'#6fb75d',hat:'leaf'},5:{body:'#ffe2b4',edge:'#e8a860',hat:'wick'}};
// x: 볼록이 자리, land: 내려앉을 자리(x 좌표), o.up: 내려앉을 땅에서 더 솟는 높이, o.big: 마지막 큰 트림
function puffer(x,land,o){ const p=Object.assign({x,land,up:105,t:9,sq:0,ph:x*0.01,near:0,n:0},o||{}); PUFFS.push(p);
  // 높이 솟는 볼록이는 꼭대기에 고리를 하나 건다. 닿는 자리와 나는 길이 늘 같아서 고리 한가운데를 지난다
  if(p.up>=180){ const r=34, x0=x-40, y0=gY(x)-r, y1=gY(land)-r, rise=y0-y1+p.up, vy=Math.sqrt(2*G*rise), t=vy/G+Math.sqrt(2*(rise-(y0-y1))/G), vx=(land-x0)/t; RINGS.push({x:x0+vx*vy/G,y:y0-rise,t:0,hit:0}); }
  return p; }
// 볼록이의 길(앞뒤 여유 포함) 위인가: 다른 자동 배치가 피해 간다
function onPuffWay(a,b){ return PUFFS.some(p=>b>p.x-260&&a<p.land+220); }
function puffFire(p,b){ const y0=b.y, y1=gY(p.land)-b.r, rise=Math.max(60,y0-y1+p.up), vy=Math.sqrt(2*G*rise), t=vy/G+Math.sqrt(2*Math.max(20,rise-(y0-y1))/G), first=T-(p.last??-9)>0.8;
  b.stick=null; b.on=false; b.gT=9; b.vy=-vy; b.vx=(p.land-b.x)/t; if(b===ball){ b.launchT=0; b.sq=0.5; b.va=b.vx/b.r; } p.last=T; p.t=0; p.sq=1; p.n++; if(!first) return;
  const w5=LV.world===5; for(let i=0,n=p.big?17:7;i<n;i++){ const s=0.13+(t-0.2)*i/(n-1), x=b.x+b.vx*s, y=y0-vy*s+G*s*s/2+(p.big?Math.sin(i*0.9)*46:Math.sin(i*1.3)*14); if(y>gY(x)-40||rocks.some(k=>x>k.x-20&&x<k.x+k.w+20&&y>k.y-20&&y<k.y+k.h+20)) continue; const m=mini(x,y,p.n+i,{sky:T+(p.big?2:0)}); m.pop=1.5; }
  puff(p.x,gY(p.x)-60,p.big?18:9,w5?'rgba(255,236,200,.95)':'rgba(205,245,180,.95)',p.big?420:260,0.5,8,120); bursts.push({x:p.x,y:gY(p.x)-50,t:0,r:p.big?260:90,ring:true,gold:!!p.big}); vib(p.big?[20,20,60]:[10,8,18]); shake=Math.max(shake,p.big?13:4);
  if(AC){ if(hasS('fx_frog')) playS('fx_frog',{vol:p.big?0.75:0.42,rate:p.big?0.5:0.72+(p.x*0.013%0.2)}); fxPlay('fx_boing',p.big?0.9:0.55,p.big?0.75:1.1); [0,2,4,7].forEach((k,i)=>tuned('fx_kalimba',k+(p.big?2:0),qt()+i*0.05,0.1)); }
  if(p.big){ confetti(30); say('yahoo',true); setFace('happy',1.4); } else if(p.n===1&&PUFFS.indexOf(p)%3===0) say('giggle'); }
stepMech=(function(_s){ return function(dt){ _s(dt); if(!PUFFS.length) return; const bs=state==='shell'?[ball]:state==='flesh'?drops:[], f=focus();
  for(const p of PUFFS){ p.t+=dt; p.sq*=Math.exp(-dt*5); const want=bs.length&&f.x<p.x+30&&p.x-f.x<430?1-Math.max(0,p.x-f.x)/430:0; p.near+=(want-p.near)*Math.min(1,dt*(want>p.near?14:5));
    for(const b of bs){ if(b.frz>0||b.vx<-60||Math.abs(b.x-p.x)>46||b.y<gY(b.x)-b.r-64||b.puffT>T) continue; b.puffT=T+0.45; puffFire(p,b); } }
  // 속살도 방울과 막대를 톡톡 깬다
  if(state==='flesh') for(const o of waxes) if(o.mini&&o.alive) for(const q of drops) if(Math.abs(q.x-o.x)<q.r+(o.pane?o.w/2:o.r)&&Math.abs(q.y-o.y)<q.r+(o.pane?o.h/2:o.r)){ miniPop(o,q.vx,q.vy); break; } }; })(stepMech);
loadLevel=(function(_l){ return function(){ ball.puffT=0; return _l.apply(this,arguments); }; })(loadLevel);
// 땅과 하나인 듯 솟은 둥근 몸. 멀리서는 졸고, 다가오면 숨을 들이켜 볼이 빵빵해지고, 쏘아 올릴 때 입을 크게 벌린다
function drawPuff(p){ const y=gY(p.x)+10, S=p.big?1.55:1, C=PUFF_SKIN[LV.world]||PUFF_SKIN[2], k=p.near, br=Math.sin(T*2+p.ph)*0.025, out=p.t<0.5, wob=p.sq*Math.sin(p.t*34)*0.22, sx=(1+k*0.2-wob+br)*S, sy=(1+k*0.14+(out?0.3*(1-p.t/0.5):0)+wob-br)*S;
  ctx.save(); ctx.translate(p.x,y); if(k>0.6) ctx.translate(Math.sin(T*46)*1.6*(k-0.6)*2,0); ctx.scale(sx,sy); ctx.lineJoin='round'; ctx.lineCap='round';
  const dome=()=>{ ctx.beginPath(); ctx.moveTo(-66,4); ctx.bezierCurveTo(-64,-34,-42,-70,0,-70); ctx.bezierCurveTo(42,-70,64,-34,66,4); ctx.quadraticCurveTo(0,14,-66,4); ctx.closePath(); };
  for(const q of [-1,1]){ ctx.fillStyle=C.body; ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(q*58,-3+Math.sin(T*3+q)*1.5,17,11,0,0,TAU); ctx.fill(); ctx.stroke(); }
  rgFill(dome,C.body,0,-34,56,{w:3.4});
  if(C.hat==='leaf'){ ctx.save(); ctx.translate(0,-69); ctx.rotate(Math.sin(T*2.2+p.ph)*0.1+(out?-0.5:0)); for(const q of [-1,1]){ ctx.fillStyle=q<0?'#6cc26a':'#86d47c'; ctx.beginPath(); ctx.moveTo(0,2); ctx.quadraticCurveTo(q*8,-22,q*30,-18); ctx.quadraticCurveTo(q*24,1,0,2); ctx.fill(); ctx.lineWidth=2.8; ctx.stroke(); } ctx.restore(); }
  else { ctx.fillStyle='#fff7e6'; ctx.beginPath(); ctx.moveTo(-40,-56); ctx.bezierCurveTo(-26,-78,26,-78,40,-56); for(let i=0;i<5;i++){ const x=40-i*16-8; ctx.quadraticCurveTo(x+7,-44+(i%2)*9,x,-52); ctx.lineTo(x-8,-56); } ctx.closePath(); ctx.fill(); ctx.lineWidth=2.8; ctx.stroke(); ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(0,-72); ctx.lineTo(1,-82); ctx.stroke(); const fl=1+k*0.5+Math.sin(T*13+p.ph)*0.12; ctx.fillStyle='#ffb347'; ctx.beginPath(); ctx.moveTo(1,-84-24*fl); ctx.quadraticCurveTo(14,-92,1,-81); ctx.quadraticCurveTo(-12,-92,1,-84-24*fl); ctx.fill(); ctx.lineWidth=2.2; ctx.stroke(); ctx.fillStyle='#fff3b0'; ctx.beginPath(); ctx.ellipse(1,-87,3,6,0,0,TAU); ctx.fill(); }
  if(k>0.25&&!out){ ctx.fillStyle='rgba(255,130,150,'+0.35*k+')'; for(const q of [-1,1]){ ctx.beginPath(); ctx.arc(q*38,-31,15*k,0,TAU); ctx.fill(); } }
  rgFace(0,-45,92,out?'happy':k>0.82?'strain':k>0.12?'calm':'tired',{ph:p.ph,turn:out?0.15:-0.1*k,lx:-k,open:out?1:0}); 
  if(out){ ctx.fillStyle='#a8455a'; ctx.strokeStyle='#4a3048'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(4,-24,11,13*(1-p.t*0.8),0,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#ff9aa8'; ctx.beginPath(); ctx.ellipse(4,-17,7,4,0,0,TAU); ctx.fill(); }
  ctx.restore(); if(k<0.05&&p.t>1&&!p.n){ ctx.save(); ctx.fillStyle=hexA('#7a6a88',0.75); ctx.font='800 20px Pretendard, sans-serif'; for(let i=0;i<2;i++){ const u=(T*0.45+i*0.5+p.ph)%1; ctx.globalAlpha=Math.sin(u*Math.PI); ctx.fillText('z',p.x+44*S+u*18,y-64*S-u*40); } ctx.restore(); } }
drawMechBack=(function(_d){ return function(x0,x1){ _d(x0,x1); for(const p of PUFFS) if(p.x>x0-160&&p.x<x1+160) drawPuff(p); }; })(drawMechBack);
// ───── 실로폰: 첫 막대가 낮은 음, 마지막 막대가 가장 높다
function xylo(x,n,o){ o=o||{}; const g=o.gap||66; let k=0; for(let i=0;i<n;i++){ const xx=x+i*g, h=70+i*(o.rise||Math.min(17,130/n)), y=gY(xx)-h/2, c=MINI_COL[i%5]; if(PUFFS.some(p=>Math.abs(p.x-xx)<(p.big?125:84))||rocks.some(q=>xx>q.x-40&&xx<q.x+q.w+40&&q.y<y+h/2)||waxes.some(q=>q.alive&&!q.float&&Math.abs(q.x-xx)<q.w/2+30)) continue;
    const w=addWax({type:'block',x:xx,w:24,h,thr:1,col:c[0],fill:c[1],top:'',mini:true,pane:true,note:(o.n0||0)+i,gift:i===n-1}); w.mat=null; w.onHit=(b)=>{ miniPop(w,b.vx,b.vy-140); return 'done'; }; k++; } return k; }
// 끈끈한 벽 옆에 나란히 뜬 방울: 말랑이로 벽을 뛰어오르며 톡톡 깬다
function wallBubbles(x,n){ const g=gY(x-90); for(let i=0;i<n;i++) mini(x-104-(i%2)*46,g-80-i*62,i,{gift:i===n-1}); }
// ════════ 판마다 넣는 것. 볼록이는 판을 지을 때 놓아서, 뒤이은 자동 배치(적, 쉼터 문, 상자)가 피해 가게 한다
const PUFF_PLAN={
  s24(M){ for(let i=1;i<=4;i++){ const st=M['a'+i]-440; puffer(st-150,st+190); }
    [130,200,330,240].forEach((up,k)=>puffer(M['cliff'+(k+1)]-230,M['top'+(k+1)]-(k%2?60:-60),{up})); puffer(M.sp4+900,M.sp4+2060,{big:true,up:560}); },
  s54(M){ const R=[]; for(let x=M.ch;x<M.end;x+=10) if(gY(x)-gY(x+10)>8&&(!R.length||x-R[R.length-1][1]>60)) R.push([x,x]); else if(R.length&&gY(x)-gY(x+10)>8) R[R.length-1][1]=x;
    // 턱마다: 끈끈한 벽이 바로 앞에 선 턱(3번, 7번 구역의 끝)은 벽 타기로 남긴다
    for(const [a,b] of R){ if(MECH.sticky.some(k=>k.x>a-420&&k.x<a+90)) continue; const sp=springs.find(s=>s.x>b&&s.x<b+420), land=sp?sp.x-70:b+(b>M.z8?110:170); puffer(a-150,land,{up:sp?85:100}); }
    puffer(M.sp4+950,M.sp4+2080,{big:true,up:600}); } };
for(const id in PUFF_PLAN){ const L=LEVELS[id], _b=L.build; L.build=()=>{ _b(); PUFF_PLAN[id](L.M); }; }
const FUN={
  s24(M){ const Q=i=>M['cliff'+i]; xylo(560,7); for(let i=1;i<=4;i++) wallBubbles(Q(i)-58,3);
    xylo(M.top1+130,6); pinPile(M.top2+190); xylo(M.top3+90,4,{gap:56}); for(let i=1;i<=4;i++) xylo(M['a'+i]-110,4,{gap:50,n0:i});
    xylo(M.end-190,9); },
  s54(M){ xylo(560,8);
    for(const z of ['z1','z2','z4','z5','z8']) dashPad(M[z]-90,150);
    xylo(M.z5+270,3,{gap:54,n0:4});
    // 샘을 지날 때마다 짧은 석 음. 올라갈수록 한 음씩 높아진다
    ['sp1','sp2','sp3','sp4b','sp5b','sp6b','sp7b'].forEach((k,i)=>xylo(M[k]+58,3,{gap:36,rise:14,n0:i})); xylo(M.z7-190,5); xylo(M.z8-190,3,{gap:44});
    for(const k of MECH.sticky) wallBubbles(k.x,4);
    xylo(M.end+130,5); xylo(M.sp4+90,4); } };
