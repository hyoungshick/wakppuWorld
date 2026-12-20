// ════════ 구멍, 움직이는 발판, 무너지는 다리, 목숨 ════════
// 마리오와 소닉처럼 떨어지면 목숨을 잃는다. 판마다 목숨 셋, 하트 왁스를 먹으면 하나 더.
// 무너지는 다리는 밟는 순서대로 음계를 울리며 깨진다. 박자에 맞춰 떨어져 나가, 달리는 것만으로 노래가 된다.
'use strict';
const PLATS=[], PLANKS=[], HEARTS=[];
const LIFE={n:3,max:5,go:0,flash:0,lost:0};
Object.assign(I18N.en,{lifeOver:'Out of lives! Back to the start.',oneUp:'1UP!',lifeLost:'Fell in!'});
Object.assign(I18N.ko,{lifeOver:'목숨을 다 썼어. 처음부터 다시!',oneUp:'목숨 하나 더!',lifeLost:'떨어졌어!'});

// ───── 만들기
// 움직이는 발판: ax, ay 만큼 왕복한다. per 초에 한 번
function plat(x,y,w,o){ o=o||{}; const k={x,y,w,h:26,plat:true,x0:x,y0:y,ax:o.ax||0,ay:o.ay||0,per:o.per||4,ph:o.ph||0,dx:0,dy:0,col:o.col||'#ffd9a8'}; if(o.call){ k.call=true; k.y=y+k.ay; k.onT=0; k.offT=9; } rocks.push(k); PLATS.push(k); return k; }
// 무너지는 다리: x0..x1 을 판자로 덮는다. 밟으면 금이 가고 다음 박자에 떨어진다
function plankBridge(x0,x1,y,o){ o=o||{}; const w=64, n=Math.max(1,Math.floor((x1-x0)/(w+4))); const list=[];
  for(let i=0;i<n;i++){ const k={x:x0+i*(w+4),y,y0:y,w,h:22,plank:true,i,t:-1,vy:0,gone:false,delay:o.delay||0.26,col:o.col||'#f5d7a6'}; rocks.push(k); PLANKS.push(k); list.push(k); } return list; }
// 하트 왁스: 먹으면 목숨 하나 더
function heart(x,up,o){ const h={x,y:(o&&o.y!=null)?o.y:gY(x)-up,alive:true,ph:rnd(TAU)}; HEARTS.push(h); return h; }

resetMech=(function(_r){ return function(){ _r(); PLATS.length=0; PLANKS.length=0; HEARTS.length=0; }; })(resetMech);

// 판을 새로 시작하면 목숨을 채운다
startLevel=(function(_s){ return function(id){ const keep=LIFE.go>0; LIFE.go=0; LIFE.n=3; LIFE.lost=0; return _s.apply(this,arguments); }; })(startLevel);
function livesOn(){ return LV&&!LV.bonus&&(LV.id!=='play'&&LV.id!=='tut'); }

// ───── 발판과 다리 움직이기
function riders(k){ const out=[]; const bs=state==='shell'?[ball]:(state==='flesh'?drops:[]);
  for(const b of bs){ if(b.x<k.x-b.r*0.4||b.x>k.x+k.w+b.r*0.4) continue; const gap=k.y-(b.y+b.r); if(gap>-14&&gap<10&&b.vy>-120) out.push(b); } return out; }
function stepPlats(dt){
  for(const k of PLATS){ const rd=riders(k); let nx, ny;
    if(k.call){ // 부르면 오는 승강기: 아래에서 기다리다가 올라타면 잠깐 뒤 위로 올라가고, 내리면 잠깐 뒤 내려온다. 위쪽 땅에서 기다리면 올라와 맞이한다
      const f=focus(), lo=k.y0+k.ay, hi=k.y0-k.ay, on=rd.length>0, above=(state==='shell'||state==='flesh')&&f.x>k.x+k.w-6&&f.x<k.x+k.w+420&&f.y<k.y0;
      if(on){ k.onT+=dt; k.offT=0; } else { k.offT+=dt; k.onT=0; }
      // 대기 시간은 아래층에서 처음 탈 때만 적용한다. 위층에서 다시 타도 발판을 내리지 않는다.
      const keepUp=k.wasUp&&(on||k.offT<1);
      const want=above||keepUp||(on&&k.onT>0.3)?hi:lo;
      k.wasUp=want===hi; const v=250*dt;
      nx=k.x0; ny=k.y+clamp(want-k.y,-v,v); }
    else { const a=TAU*(T/k.per+k.ph); nx=k.x0+k.ax*Math.sin(a); ny=k.y0+k.ay*Math.sin(a); }
    const dx=nx-k.x, dy=ny-k.y;
    for(const b of rd){ b.x+=dx; b.y+=dy; if(dy>0) b.vy=Math.max(b.vy,0); } k.dx=dx; k.dy=dy; k.x=nx; k.y=ny; }
  for(const k of PLANKS){ if(k.gone) { if(k.y<(k.y0??0)+3000){ k.vy+=G*0.8*dt; k.y+=k.vy*dt; } continue; }
    if(k.t<0){ if(riders(k).length) { k.t=0; plankCrack(k); } continue; }
    k.t+=dt; if(k.t>=k.wait){ k.gone=true; k.vy=40; const i=rocks.indexOf(k); if(i>=0) rocks.splice(i,1); plankDrop(k); } }
  // 떨어진 판자는 지우지 않는다: 다시 시작하면 제자리로 돌아온다
  const f=focus(); for(const h of HEARTS){ if(!h.alive) continue; if(Math.hypot(f.x-h.x,f.y-h.y)<(f.r||40)+30){ h.alive=false; oneUp(h.x,h.y); } }
}
// 밟은 판자: 바로 금 가는 소리와 음 하나. 떨어지는 때는 다음 8분 박자에 맞춘다
const PLANK_NOTES=[0,2,4,5,7,9,7,5,4,2];
function plankCrack(k){ const bp=beatNow(), eighth=bp*2, next=Math.ceil(eighth+ k.delay/(BEAT/2)); k.wait=Math.max(k.delay,(next-eighth)*BEAT/2);
  if(AC){ const t=AC.currentTime; noise(t,0.03,'bandpass',2600,1.2,0.12); bell(PLANK_NOTES[k.i%PLANK_NOTES.length],t,0.09); }
  puff(k.x+k.w/2,k.y,3,'rgba(255,240,215,.9)',120,0.3,4,400); }
function plankDrop(k){ const x=k.x+k.w/2;
  if(AC){ const t=AC.currentTime; noise(t,0.05,'highpass',1800,0.8,0.14); tone(t,0.09,'triangle',360,180,0.1); if(typeof sndCrackle==='function') sndCrackle(5,0.06,1); }
  for(let j=0;j<4;j++) parts.push({x:x+rnd(-26,26),y:k.y+rnd(0,16),vx:rnd(-120,120),vy:rnd(-160,20),life:rnd(0.6,1),max:1,col:pick(['#f5d7a6','#fbefd9','#e9c48e']),size:rnd(4,7),g:900,star:false}); }
function oneUp(x,y){ if(livesOn()){ LIFE.n=Math.min(LIFE.max,LIFE.n+1); } LIFE.flash=1;
  if(AC){ const t=AC.currentTime; [0,2,4,7,9].forEach((n,i)=>bell(n+2,t+i*0.07,0.14)); }
  sparkle(x,y,14); showNote(tr('oneUp'),1200); vib([10,20,10]); }

stepMech=(function(_s){ return function(dt){ if(LV) stepPlats(dt); _s(dt); }; })(stepMech);

// ───── 떨어지면 목숨을 잃는다
function loseLife(x,y){ if(!livesOn()||LIFE.go) return false; LIFE.n--; LIFE.lost++; LIFE.flash=-1;
  if(AC){ const t=AC.currentTime; tone(t,0.55,'square',880,140,0.06); tone(t,0.55,'triangle',660,110,0.12); bell(0,t+0.5,0.1); }
  shake=Math.max(shake,10); vib([30,40,60]);
  if(LIFE.n<=0){ LIFE.go=1; showNote(tr('lifeOver'),1600); const id=LV.id, run=RUN; runLater(1.3,()=>{ if(RUN===run&&!titleOn&&LV&&LV.id===id&&LIFE.go) startLevel(id); }); /* 그 사이 지도로 나갔으면 끌어오지 않는다 */ return true; }
  showNote(tr('lifeLost')+'  ♥'+LIFE.n,900); return false; }
fallPit=(function(_f){ return function(){ const f=focus(); _f(); loseLife(f.x,f.y); }; })(fallPit);
loseFlesh=(function(_f){ return function(q){ _f(q); loseLife(q.x,q.y); }; })(loseFlesh);

// ───── 그리기
drawRocks=(function(_d){ return function(x0,x1){ const hide=[]; for(const k of rocks) if(k.plat||k.plank){ hide.push([k,k.h]); k.h=99999; } _d(x0,x1); for(const [k,h] of hide) k.h=h;
  for(const k of PLATS){ if(k.x+k.w<x0||k.x>x1) continue; drawPlat(k); }
  for(const k of PLANKS){ if(k.x+k.w<x0||k.x>x1) continue; drawPlank(k); }
  for(const h of HEARTS){ if(!h.alive||h.x<x0-60||h.x>x1+60) continue; drawHeart(h); } }; })(drawRocks);
function drawPlat(k){ const x=k.x,y=k.y,w=k.w,h=k.h;
  // 아래로 길게 늘어진 촛농 줄: 어디에 매달렸는지 보이게
  ctx.strokeStyle='rgba(255,240,220,.55)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x+14,y); ctx.lineTo(x+14,y-900); ctx.moveTo(x+w-14,y); ctx.lineTo(x+w-14,y-900); ctx.stroke();
  ctx.fillStyle='rgba(80,40,60,.16)'; rr(x+4,y+8,w,h,12); ctx.fill();
  ctx.fillStyle=k.col; rr(x,y,w,h,12); ctx.fill(); ctx.strokeStyle='#e8a86a'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle='#fffaf0'; ctx.beginPath(); ctx.moveTo(x+6,y+4); for(let i=0;i<=6;i++){ const xx=x+6+(w-12)*i/6; ctx.quadraticCurveTo(xx-(w-12)/12,y+12+(i%2)*6,xx,y+5); } ctx.lineTo(x+w-6,y+2); ctx.lineTo(x+6,y+2); ctx.fill();
  const e=Math.sin(T*3+k.x)*1.5; ctx.fillStyle='#5a3048'; ctx.beginPath(); ctx.arc(x+w/2-12,y+16+e*0,2.6,0,TAU); ctx.arc(x+w/2+12,y+16,2.6,0,TAU); ctx.fill(); }
function drawPlank(k){ const x=k.x,y=k.y,w=k.w,h=k.h, sh=k.t>=0&&!k.gone?Math.sin(T*60)*2*Math.min(1,k.t/k.wait+0.3):0;
  ctx.save(); ctx.translate(x+w/2+sh,y+h/2); if(k.gone) ctx.rotate((k.vy/900)*(k.i%2?1:-1));
  ctx.fillStyle='rgba(80,40,60,.14)'; rr(-w/2+3,-h/2+5,w,h,6); ctx.fill();
  ctx.fillStyle=k.col; rr(-w/2,-h/2,w,h,6); ctx.fill(); ctx.strokeStyle='#d9a467'; ctx.lineWidth=2.5; ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.55)'; rr(-w/2+5,-h/2+3,w-10,5,3); ctx.fill();
  if(k.t>=0){ ctx.strokeStyle='#a8703a'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-6,-h/2); ctx.lineTo(2,-2); ctx.lineTo(-4,4); ctx.lineTo(4,h/2); ctx.moveTo(2,-2); ctx.lineTo(14,2); ctx.stroke(); }
  ctx.restore(); }
function drawHeart(h){ const y=h.y+Math.sin(T*3+h.ph)*6, s=1+Math.sin(T*6+h.ph)*0.06;
  ctx.save(); ctx.translate(h.x,y); ctx.scale(s,s); ctx.fillStyle='rgba(255,120,150,.25)'; ctx.beginPath(); ctx.arc(0,0,34,0,TAU); ctx.fill();
  ctx.fillStyle='#ff6f91'; ctx.beginPath(); ctx.moveTo(0,16); ctx.bezierCurveTo(-30,-4,-16,-28,0,-12); ctx.bezierCurveTo(16,-28,30,-4,0,16); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-8,-10,4,6,-0.6,0,TAU); ctx.fill(); ctx.restore(); }

// 목숨 표시: 왼쪽 위 작은 알약
{ const el=document.createElement('div'); el.id='lifepill';
  el.style.cssText='position:absolute;left:84px;top:54px;z-index:6;padding:2px 9px;border-radius:12px;background:rgba(255,255,255,.88);color:#e2557a;font:800 13px/18px system-ui,sans-serif;box-shadow:0 2px 6px rgba(120,60,90,.18);pointer-events:none;transition:transform .15s';
  (document.getElementById('ui')||document.body).appendChild(el);
  drawHUD=(function(_h){ return function(dt){ _h(dt); const on=livesOn()&&(state==='shell'||state==='flesh'||state==='respawn'||state==='reshell'); el.style.display=on?'block':'none'; if(!on) return;
    const txt='♥ '+LIFE.n; if(el.textContent!==txt) el.textContent=txt; if(LIFE.flash){ el.style.transform='scale('+(1+0.35*Math.abs(LIFE.flash))+')'; LIFE.flash*=Math.max(0,1-dt*5); if(Math.abs(LIFE.flash)<0.02){ LIFE.flash=0; el.style.transform=''; } } }; })(drawHUD); }

// 처음 보는 장치 설명
ITEMS.push(
  {k:'plat',n:IL2('Moving platform','움직이는 발판'),d:IL2('Wait for it, then roll on.','기다렸다가 올라타.'),f:()=>PLATS.map(k=>({x:k.x+k.w/2,y:k.y,r:k.w/2+20}))},
  {k:'plank',n:IL2('Crumbling bridge','무너지는 다리'),d:IL2('Don\'t stop. It falls behind you.','멈추지 마. 지나가면 떨어져.'),f:()=>PLANKS.filter(k=>!k.gone&&k.t<0).slice(0,1).map(k=>({x:k.x+k.w,y:k.y,r:90}))},
  {k:'heart',n:IL2('Heart wax','하트 왁스'),d:IL2('One more life.','목숨이 하나 늘어.'),f:()=>HEARTS.filter(h=>h.alive).map(h=>({x:h.x,y:h.y,r:46}))});

// 구멍 안쪽: 깊이 떨어지는 어둠. 판을 시작할 때 땅이 갑자기 깊어지는 곳을 찾아 둔다
const PITS=[];
function findPits(){ PITS.length=0; if(!LV||!LEN) return; let a=null, top=0;
  const near=x=>{ let m=1e9; for(let d=-2000;d<=2000;d+=100) m=Math.min(m,gY(clamp(x+d,0,LEN))); return m; };
  for(let x=0;x<=LEN;x+=8){ const deep=gY(x)-near(x)>1100;
    if(deep&&a==null){ a=x; top=gY(Math.max(0,x-40)); } else if(!deep&&a!=null){ PITS.push({a:a-10,b:x+10,top:Math.min(top,gY(x+40))}); a=null; } } }
startLevel=(function(_s){ return function(id){ const r=_s.apply(this,arguments); try{ findPits(); }catch(_){ } return r; }; })(startLevel);
drawMechBack=(function(_d){ return function(x0,x1){ _d(x0,x1); for(const P of PITS){ if(P.b<x0||P.a>x1) continue;
  const y=P.top+30, g=ctx.createLinearGradient(0,y,0,y+520); g.addColorStop(0,'rgba(90,40,80,0)'); g.addColorStop(0.45,'rgba(70,30,70,.55)'); g.addColorStop(1,'rgba(40,16,48,.92)');
  ctx.fillStyle=g; ctx.fillRect(P.a,y,P.b-P.a,1600);
  ctx.fillStyle='rgba(255,255,255,.18)'; for(let i=0;i<4;i++){ const ph=(T*0.35+i/4)%1, xx=P.a+(P.b-P.a)*((i*0.37+0.2)%1); ctx.globalAlpha=1-ph; ctx.beginPath(); ctx.arc(xx,y+420-ph*300,3+ph*3,0,TAU); ctx.fill(); } ctx.globalAlpha=1; } }; })(drawMechBack);

// ───── 뒤에서 무너지는 다리와 굴러오는 큰 사탕 바위
const COLL=[];
function collapseBridge(a,L,ey,slope,o){ o=o||{}; const planks=plankBridge(a+2,a+L-2,ey); planks.forEach((k,i)=>{ k.y=ey+i*slope; k.coll=true; });
  const C={a,b:a+L,ey,slope,planks,front:a-260,active:false,v:o.v||560,acc:o.acc||70,vmax:o.vmax||980,rot:0,done:false}; COLL.push(C); return C; }
resetMech=(function(_r){ return function(){ _r(); COLL.length=0; }; })(resetMech);
function stepCollapse(dt){ const f=focus();
  for(const C of COLL){ if(C.done) continue;
    if(!C.active){ if((state==='shell'||state==='flesh')&&f.x>C.a+40&&f.x<C.b){ C.active=true; C.front=C.a+60; C.t=0; C.drop=0; C.v0=C.v0||C.v; C.v=C.vStart||C.v0; if(AC){ const t=AC.currentTime; noise(t,1.2,'lowpass',120,0.7,0.35); tone(t,0.8,'sawtooth',60,40,0.08); } shake=Math.max(shake,10); showNote(tr('runNow'),900); } continue; }
    C.t+=dt;
    // 바위는 하늘에서 떨어져 다리 들머리에 쿵 내려앉은 뒤에 구르기 시작한다(0.7초). 떨어지는 동안은 깔리지 않는다
    if(C.drop!=null&&C.drop<BDROP){ C.drop+=dt; if(C.drop>=BDROP) boulderLand(C); else { if(C.drop>BDROP-0.32&&!C.whist){ C.whist=true; if(AC) tone(AC.currentTime,0.3,'sine',900,260,0.06); } continue; } }
    C.v=Math.min(C.vmax,C.v+C.acc*dt); C.front+=C.v*dt; C.rot+=C.v*dt/90;
    if(Math.random()<dt*12) shake=Math.max(shake,3);
    for(const k of C.planks){ if(k.t<0&&!k.gone&&k.x<C.front+40){ k.t=0; k.wait=0.05; plankCrack(k); } }
    // 바위에 깔리면 끝
    if((state==='shell'||state==='flesh')&&f.x>C.a-100&&f.x<C.b&&f.x<C.front+110){ window.DEATH_NEXT='boulder'; fallPit(); C.active=false; for(const k of C.planks) if(!k.gone){ k.t=-1; } C.front=C.a-260;
      // 여러 번 깔리면 바위가 조금씩 느려진다(최소 55%)
      C.miss=(C.miss||0)+1; const m=C.miss>=5?0.3:Math.max(0.45,1-0.15*C.miss); C.v0=C.v0||C.v; C.vmax0=C.vmax0||C.vmax; C.v=C.v0*m; C.vmax=C.vmax0*m; C.vStart=C.v; }
    if(C.front>C.b+200){ C.done=true; } }
  // 자동 부활도 수동 샘 귀환과 똑같이 복귀 지점 앞의 다리를 되살린다.
  if(state==='respawn') resetBridgesFrom((respawn&&respawn.to!=null)?respawn.to:(lastSp?lastSp.x:0));
}
function resetBridgesFrom(rx){
  for(const C of COLL){ if(C.b<rx) continue; C.active=false; C.done=false; C.front=C.a-260; C.drop=null; C.whist=false;
    for(const k of C.planks){ k.t=-1; k.vy=0; k.y=C.ey+k.i*C.slope; if(k.gone){ k.gone=false; } if(!rocks.includes(k)) rocks.push(k); } }
  for(const k of PLANKS){ if(k.coll) continue; if(k.x>rx&&(k.gone||k.t>=0)){ k.gone=false; k.t=-1; k.vy=0; k.y=k.y0??k.y; if(!rocks.includes(k)) rocks.push(k); } }
}
stepMech=(function(_s){ return function(dt){ if(LV) stepCollapse(dt); _s(dt); }; })(stepMech);
const BDROP=0.7;
function boulderY(C,x,r){ const k=C.planks.find(q=>q.x+q.w>x)||C.planks[C.planks.length-1]; return (k?k.y:C.ey)-r+10; }
function boulderLand(C){ const x=C.front, y=boulderY(C,x,150)+150; shake=Math.max(shake,18); stop(0.06); vib([30,20,50]);
  bursts.push({x,y,t:0,r:220,ring:true}); puff(x,y-10,18,'rgba(245,215,166,.9)',320,0.7,9,300);
  for(let i=0;i<14;i++) parts.push({x:x+rnd(-140,140),y:y-6,vx:rnd(-380,380),vy:-rnd(200,560),life:0.7,max:0.7,col:pick(['#f5d7a6','#fbefd9','#e9c48e']),size:rnd(5,10),g:1100,star:false});
  for(const k of C.planks) if(k.t<0&&!k.gone&&k.x<x+60){ k.t=0; k.wait=0.05; plankCrack(k); }
  if(AC){ const t=AC.currentTime; noise(t,0.5,'lowpass',160,1,0.12); tone(t,0.45,'sine',110,38,0.22); } }
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); for(const C of COLL){ if(!C.active) continue; const x=C.front, r=150, yl=boulderY(C,x,r);
  // 떨어지는 중: 땅에 점점 커지는 그림자, 위에서 내려오는 바위와 바람 줄
  if(C.drop!=null&&C.drop<BDROP){ const p=C.drop/BDROP, y=yl-(1-p*p)*1300;
    ctx.fillStyle='rgba(60,30,50,'+(0.12+0.3*p)+')'; ctx.beginPath(); ctx.ellipse(x,yl+r-6,r*(0.35+0.65*p),18*(0.4+0.6*p),0,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=4; ctx.lineCap='round'; for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.moveTo(x+i*70,y-r-30); ctx.lineTo(x+i*70,y-r-150-60*p); ctx.stroke(); }
    drawBoulder(x,y,r,C.rot+p*0.6); continue; }
  const y=yl;
  drawBoulder(x,y,r,C.rot);
  for(let i=0;i<3;i++) parts.push({x:x-r*0.6+rnd(-20,20),y:y+r-10,vx:-rnd(60,180),vy:-rnd(80,240),life:0.5,max:0.5,col:pick(['#f5d7a6','#fbefd9']),size:rnd(4,8),g:900,star:false}); } }; })(drawMechFront);
Object.assign(I18N.en,{runNow:'RUN!'}); Object.assign(I18N.ko,{runNow:'달려!'});
ITEMS.push({k:'collapse',n:IL2('Collapsing bridge','무너지는 다리'),d:IL2('Something is rolling after you. Run!','뒤에서 뭔가 굴러와. 달려!'),f:()=>COLL.filter(C=>!C.done).slice(0,1).map(C=>({x:C.a+200,y:C.ey,r:110}))});
