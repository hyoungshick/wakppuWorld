// ════════ 보이는 만큼 믿을 수 있게: 발사 궤적과 앞을 내다보는 카메라 ════════
// 1) 궤적 예측은 실제 공의 한 걸음(stepBall)과 같은 순서로 계산한다: 중력, 공기 저항, 땅 마찰,
//    바위와 발판 충돌, 발사 뒤 왁스 쪽으로 살짝 휘는 조준 보조까지 넣어서, 표시한 자리에 실제로 떨어진다.
//    도착 자리는 땅 위 과녁으로, 구덩이에 빠지는 궤적은 빨간 가위표로 보여 준다.
// 2) 카메라는 공중에서는 다음 착지점을, 달릴 때는 앞의 위험(구덩이, 적)을 화면 안에 넣는다.
//    덧붙이는 이동량은 그릴 때만 얹고 다음 프레임에 걷어 내므로 기본 카메라와 다투지 않는다.
'use strict';
const SIGHT={steps:300,terrain:70};
function sightPit(x){ for(const p of PITS) if(x>p.a&&x<p.b) return p; return null; }
// 실제 rockCollide와 같은 판정(소리 없이). 위에 올라서면 'top', 옆이나 아래에 부딪히면 'side'
function sightRocks(b,isBall,e){ let res=null;
  for(const k of rocks){ if(Math.abs(b.x-(k.x+k.w/2))>k.w/2+b.r+4) continue;
    if(k.low&&isBall){ const gy=gY(clamp(b.x,k.x,k.x+k.w)); if(b.y>gy-b.r*1.4) continue; }
    const cx=clamp(b.x,k.x,k.x+k.w), cy=clamp(b.y,k.y,k.y+k.h), dx=b.x-cx, dy=b.y-cy, dd=dx*dx+dy*dy; if(dd>=b.r*b.r) continue;
    let nx,ny,pen; if(dd<1e-6){ nx=b.x<k.x+k.w/2?-1:1; ny=0; pen=b.r; } else { const dist=Math.sqrt(dd); nx=dx/dist; ny=dy/dist; pen=b.r-dist; }
    solid(b,{nx,ny,pen},e); res=ny<-0.6?'top':(res||'side'); }
  return res; }
function predict(){ if(!press||press.hold<0.1||puActive('wing')) return null;
  const isBall=state==='shell', src=isBall?ball:(state==='flesh'&&drops.length?drops.reduce((a,b)=>b.m>a.m?b:a):null);
  if(!src||src.gT>0.13||Math.abs(src.x-press.wx)>330) return null;
  const dn=press.depth/DMAX, gr=beatGrade(dn), ob=gr>0, m=BEATM[gr]*kickMul(src);
  const hop0=src.hopLow, foe0=src.hopFoe; src.hopLow=null; const kk=ledgeAssist(src,press.wx,kickOf(src.x,press.wx,press.depth),dn), hop=src.hopLow, foe=src.hopFoe; src.hopLow=hop0; src.hopFoe=foe0; if(kk[1]===0) return null;   // 미리 그려 보는 것이 실제 공을 바꾸지 않게
  const D=d.slice(), V=vd.slice();
  const b={x:src.x,y:src.y,vx:src.vx+kk[0]*m,vy:Math.min(src.vy,0)+kk[1]*m,r:src.r,on:true,dent:src.dent||0,launchT:isBall&&dn>0.2?1.5:0,hopLow:hop,hopFoe:foe};
  const pts=[]; let left=false, land=null, hit=null, pit=null, bonk=null;
  for(let s=0;s<SIGHT.steps;s++){
    if(s<SIGHT.terrain) stepTerrain(D,V,null,0,[],STEP);
    b.vy+=G*STEP; b.vx*=1-0.04*STEP; b.x+=b.vx*STEP; b.y+=b.vy*STEP;
    if(b.hopLow) hopStep(b,STEP,false);
    if(b.x<0||b.x>LEN) break;
    const e=zoneType(b.x)==='bouncy'?0.62:(isBall?SKIN.e:0.02), c=collideGround(b,D,V,e);
    if(c){ const tx=-c.ny, ty=c.nx, vt=b.vx*tx+(b.vy-c.gv)*ty, f=1-Math.exp(-0.22*STEP); b.vx-=vt*f*tx; b.vy-=vt*f*ty; }
    if(!c) left=true; else if(left&&s>8){ land=[b.x,b.y+b.r]; break; }
    // 발사 뒤 가까운 왁스 쪽으로 살짝 휜다(실제와 같은 식)
    if(!c&&b.launchT>0){ b.launchT-=STEP; const sp0=Math.hypot(b.vx,b.vy);
      if(sp0>220&&!toFoe(b)){ const va=Math.atan2(b.vy,b.vx); let best=null, bs=1e9, bd=0;
        for(const o of waxes){ if(!o.alive||o.type==='plate') continue; const dx=o.x-b.x, dy=o.y-b.y, dist=Math.hypot(dx,dy); if(dist>380||dist<1) continue;
          let da=Math.atan2(dy,dx)-va; da=Math.atan2(Math.sin(da),Math.cos(da)); if(Math.abs(da)>0.62) continue; const sc=Math.abs(da)*300+dist; if(sc<bs){ bs=sc; best=o; bd=da; } }
        if(best){ const turn=clamp(bd,-2.6*STEP,2.6*STEP), cs=Math.cos(turn), sn=Math.sin(turn), vx=b.vx*cs-b.vy*sn, vy=b.vx*sn+b.vy*cs; b.vx=vx; b.vy=vy; } } }
    else if(c) b.launchT=0;
    const rk=sightRocks(b,isBall,0.3);
    if(rk==='top'&&left&&s>8){ land=[b.x,b.y+b.r]; break; }
    if(rk==='side'&&left&&!bonk) bonk=[b.x,b.y];
    if(left&&s%2===0){ for(const o of waxes){ if(!o.alive||o.type==='plate'||Math.abs(o.x-b.x)>(o.boss?520:260)) continue; const h=hitTest(b,o); if(h){ const v=hitVerdict(o,b,h,src.size||1,b.launchT>0); hit={o,v,ok:v==='ok'}; break; } } if(hit) break; }
    if(left){ const p=sightPit(b.x); if(p&&b.y>p.top+90){ pit=[b.x,p.top]; break; } }
    if(left&&s%6===0) pts.push([b.x,b.y]); }
  if(left&&(land||pit||hit)) pts.push([b.x,b.y]);
  // 예전 표시(맞을 왁스 강조)가 쓰는 값
  press.aim=hit?hit.o:null;
  pts.on=ob; pts.land=land; pts.hit=hit; pts.pit=pit; pts.bonk=bonk; SIGHT.last=pts; SIGHT.lastT=T; return (pts.length>2||hit||pit||land)?pts:null; }
function drawPredict(){ if(!press||hitstop>0){ return; } const pts=predict(); if(!pts) return; const gold=pts.on, n=pts.length;
  const col=a=>gold?'rgba(240,170,40,'+a+')':'rgba(96,82,74,'+a+')';
  for(let i=0;i<n;i++){ const k=i/n; ctx.fillStyle=col((gold?0.9:0.7)*(1-k*0.55)); ctx.beginPath(); ctx.arc(pts[i][0],pts[i][1],Math.max(2.6,(gold?5.4:4.8)-k*2),0,TAU); ctx.fill(); }
  if(pts.bonk){ const [x,y]=pts.bonk; ctx.strokeStyle=col(0.8); ctx.lineWidth=3; ctx.lineCap='round'; for(let i=0;i<4;i++){ const a=i/4*TAU+0.4; ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*8,y+Math.sin(a)*8); ctx.lineTo(x+Math.cos(a)*16,y+Math.sin(a)*16); ctx.stroke(); } }
  if(pts.land){ const x=pts.land[0], y=pts.land[1]+1, p=0.5+0.5*Math.sin(T*7);
    // 땅 위 과녁: 채운 타원과 테두리, 그 위에 내려앉는 화살표
    ctx.fillStyle=col(0.28); ctx.beginPath(); ctx.ellipse(x,y,30,7,0,0,TAU); ctx.fill();
    ctx.strokeStyle=col(0.95); ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(x,y,30+p*4,7+p,0,0,TAU); ctx.stroke();
    const ay=y-22-p*6; ctx.fillStyle=col(0.95); ctx.beginPath(); ctx.moveTo(x-9,ay-12); ctx.lineTo(x+9,ay-12); ctx.lineTo(x,ay); ctx.closePath(); ctx.fill(); }
  if(pts.pit){ const x=pts.pit[0], y=pts.pit[1]+26, p=0.5+0.5*Math.sin(T*9), s=15+p*3;
    ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=9; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x-s,y-s); ctx.lineTo(x+s,y+s); ctx.moveTo(x+s,y-s); ctx.lineTo(x-s,y+s); ctx.stroke();
    ctx.strokeStyle='rgba(232,72,72,.98)'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(x-s,y-s); ctx.lineTo(x+s,y+s); ctx.moveTo(x+s,y-s); ctx.lineTo(x-s,y+s); ctx.stroke(); }
  if(pts.hit){ const o=pts.hit.o, rad=(o.round?o.r:Math.max(o.w,o.h)/2)+10; ctx.strokeStyle=VERDICT_COL[pts.hit.v]||VERDICT_COL.move; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(o.x,o.y,rad+Math.sin(T*8)*2,0,TAU); ctx.stroke(); } }

// ───────── 앞을 내다보는 카메라
const LA={ax:0,ay:0,az:0,px:0,py:0,pz:0,cx:null,q:null};
// 지금 속도로 날아가면 어디에 닿는가(땅, 바위나 발판 위, 구덩이 어귀)
function laFlight(f){ let x=f.x, y=f.y, vx=f.vx||0, vy=f.vy||0; const r=f.r||20, h=1/45;
  for(let i=0;i<95;i++){ vy+=G*h; x+=vx*h; y+=vy*h; if(x<0||x>LEN) return null;
    const p=sightPit(x); if(p&&y>p.top+60) return {x,y:p.top+50};
    if(vy>0){ for(const k of rocks){ if(x>k.x-6&&x<k.x+k.w+6&&y+r>=k.y&&y+r-vy*h<=k.y+12) return {x,y:k.y}; } }
    const gy=gY(x); if(!p&&y+r>=gy) return {x,y:gy}; }
  return null; }
// 달리는 방향 앞의 가장 가까운 위험: 구덩이 어귀, 굳은 말랑이
function laHazard(f){ const vx=f.vx||0, av=Math.abs(vx); if(av<260) return null; const dir=Math.sign(vx), range=clamp(av*1.35,520,1250); let best=null, bd=range;
  for(const p of PITS){ const e=dir>0?p.a:p.b, dd=(e-f.x)*dir; if(dd>40&&dd<bd){ bd=dd; best={x:e+dir*170,y:p.top}; } }
  for(const o of waxes){ if(!o.alive||o.type!=='soldier'||o.hero) continue; const dd=(o.x-f.x)*dir; if(dd>60&&dd<bd&&Math.abs(o.y-f.y)<700){ bd=dd; best={x:o.x+dir*70,y:o.y+30}; } }
  return best; }
// 두 점(나와 볼 곳)이 여백을 두고 화면에 들어오게 하는 이동량과 줌
function laFit(P,Q){ const mX=150, mT=210, mB=110, z0=cam.z;
  const top=Math.min(P.y,Q.y)-mT, bot=Math.max(P.y+70,Q.y)+mB, needW=Math.abs(Q.x-P.x)+2*mX, needH=bot-top;
  const z=Math.max(0.5,Math.min(z0,W/(S*needW),H/(S*needH))), k=S*z, hw=W/2/k, up=0.62*H/k, dn=0.38*H/k;
  let lo=Math.max(P.x,Q.x)+mX-hw, hi=Math.min(P.x,Q.x)-mX+hw, cx=lo<=hi?clamp(cam.x,lo,hi):clamp((lo+hi)/2,P.x+mX-hw,P.x-mX+hw);
  lo=bot-dn; hi=top+up; const cy=lo<=hi?clamp(cam.y,lo,hi):clamp((lo+hi)/2,P.y+70+mB-dn,P.y-mT+up);
  return {dx:cx-cam.x,dy:cy-cam.y,dz:z-z0}; }
function laTarget(f){ if(titleOn||paused||MECH.ending||stage.cleared||(state!=='shell'&&state!=='flesh')) return null;
  if(MECH.chase&&MECH.chase.active&&!MECH.chase.done) return null;                 // 추격 카메라가 맡는다
  if((typeof FCAM!=='undefined'&&FCAM.k>0.01)||(typeof DEATH!=='undefined'&&DEATH.grab)) return null;
  const src=state==='shell'?ball:(drops.length?drops.reduce((a,b)=>b.m>a.m?b:a):null); if(!src) return null;
  const P={x:f.x,y:f.y}; let Q=null;
  if(!src.on&&(src.gT||0)>0.12) Q=laFlight(src);                                   // 공중: 다음 착지점
  else if(press&&SIGHT.last&&T-SIGHT.lastT<0.1&&(SIGHT.last.land||SIGHT.last.pit)){ const L=SIGHT.last.land||SIGHT.last.pit; Q={x:L[0],y:L[1]}; }   // 조준 중: 예측한 도착 자리
  else Q=laHazard(src);                                                            // 달리는 중: 앞의 위험
  return Q?laFit(P,Q):null; }
function laStep(dt,f){ const t=laTarget(f)||{dx:0,dy:0,dz:0}, touch=press&&!press.fixed;
  // 손가락으로 누르는 동안 가로 이동과 줌을 바꾸면 손가락 밑의 땅이 달라져 조준이 흔들린다. 세로만 움직인다
  // 두 번 걸러서 따라간다: 볼 곳이 바뀌는 순간에도 화면이 툭 끊기지 않고 부드럽게 출발한다
  const ease=(a,b,up,dn)=>a+(b-a)*Math.min(1,dt*(Math.abs(b)>Math.abs(a)?up:dn));
  LA.tx=ease(LA.tx||0,t.dx,9,4); LA.ty=ease(LA.ty||0,t.dy,9,4); LA.tz=ease(LA.tz||0,t.dz,9,4);
  if(!touch){ LA.ax=ease(LA.ax,LA.tx,8,3.2); LA.az=ease(LA.az,LA.tz,8,3.2); }
  LA.ay=ease(LA.ay,LA.ty,8,3.2);
  if(Math.abs(LA.ax)<0.3) LA.ax=0; if(Math.abs(LA.ay)<0.3) LA.ay=0; if(Math.abs(LA.az)<0.001) LA.az=0; }
chaseCam=(function(_c){ return function(dt,f){ _c(dt,f); laStep(dt,f);
  const x0=cam.x, y0=cam.y, z0=cam.z; cam.z=z0+LA.az; const hw=W/2/(S*cam.z);
  cam.x=LEN>2*hw+16?clamp(x0+LA.ax,hw+8,LEN-hw-8):x0; cam.y=y0+LA.ay;
  LA.px=cam.x-x0; LA.py=cam.y-y0; LA.pz=cam.z-z0; LA.cx=cam.x; LA.cy=cam.y; LA.cz=cam.z; }; })(chaseCam);
// 덧붙인 이동량은 다음 프레임이 시작할 때 걷어 낸다. 그 사이 누군가 카메라를 옮겼으면(판 시작, 다시 시작) 그대로 두고 처음부터 다시 얹는다
render=(function(_r){ return function(dt){
  if(LA.cx===cam.x&&LA.cy===cam.y&&LA.cz===cam.z){ cam.x-=LA.px; cam.y-=LA.py; cam.z-=LA.pz; } else { LA.ax=LA.ay=LA.az=0; LA.tx=LA.ty=LA.tz=0; }
  LA.px=LA.py=LA.pz=0; LA.cx=null; return _r(dt); }; })(render);
