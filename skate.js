// ════════ 스케이트보드: 가장 빠르게 구를 때 발밑에 보드가 나타난다 ════════
// 보이고 들리는 것만 더한다. 빠르기, 충돌, 뛰는 높이는 그대로다.
//  나타남  땅에서 SKATE.on보다 빠르게 모두 0.09초 넘게 달리면 발밑에서 톡 튀어나오고, 두 발을 딛고 팔을 벌려 앞으로 기운다
//  달림    바퀴(작은 왁뿌볼)가 구르고, 땅의 기울기를 따라 눕고, 바퀴 뒤로 불꽃과 바람줄이 남는다
//  뛰기    떠 있는 동안 보드가 발밑에서 한 바퀴 돌고 내려앉을 때 다시 발에 붙는다
//  사라짐  느려지거나 벽에 붙거나 껍질이 깨지면 뒤로 튕겨 나가며 사라진다
'use strict';
const SKATE={on:1080,off:720,k:0,v:0,ride:false,t:0,hold:0,air:0,flip:0,rot:0,tilt:0,dir:1,lost:null,tick:0,n:0,last:-9};
const SKATE_CTX=ctx;   // 카드와 지도에 쓰는 얼굴 그림(heroArt)에는 보드를 넣지 않는다
loadLevel=(function(_l){ return function(){ Object.assign(SKATE,{k:0,v:0,ride:false,t:0,hold:0,air:0,flip:0,rot:0,tilt:0,dir:1,lost:null,tick:0,n:0,last:-9}); return _l.apply(this,arguments); }; })(loadLevel);
// 판의 색: 몸 색과 겹치지 않게 친구마다 짝이 되는 색
const SKATE_COL={wakppu:'#ff86a4',sparkle:'#7f8df2',torr:'#ffc247',chewy:'#5fcdb0',rainbow:'#ff9fc4'};
function skateCol(){ return SKATE_COL[COMPID]||'#ff86a4'; }
function skateOk(){ const b=ball; return state==='shell'&&!b.cling&&!b.stick&&!b.wk&&!(b.frz>0)&&!ITEM.act.wing&&!stage.cleared&&(b.sqz??1)>0.7; }
function skateStart(){ const S1=SKATE, b=ball; S1.ride=true; S1.hold=0; S1.t=0; S1.air=0; S1.flip=0; S1.dir=Math.sign(b.vx)||1; S1.lost=null; if(T-S1.last<2.5){ S1.last=T; return; } S1.last=T; S1.n++;
  const y=gY(b.x)-6; for(let i=0;i<10;i++) parts.push({x:b.x+rnd(-26,26),y,vx:-S1.dir*rnd(40,260)+b.vx*0.5,vy:-rnd(60,260),life:0.5,max:0.5,col:pick(['#fff','#ffe58a',skateCol()]),size:rnd(4,8),g:500,star:i%2===0}); bursts.push({x:b.x,y,t:0,r:84,ring:true}); vib([8,14,10]); setFace('proud',1.1);
  if(AC){ fxPlay('fx_wood',0.5,1.5); fxPlay('fx_snap',0.35,1.2,0.05); tuned('fx_marimba',4,qt(),0.09); tuned('fx_marimba',7,qt()+0.07,0.1); } if(S1.n%3===1) say('yahoo'); }
function skateEnd(){ const S1=SKATE, b=ball; S1.ride=false; S1.lost={x:b.x,y:b.y+b.r*0.95,vx:(b.vx||0)*0.45-S1.dir*70,vy:-300,a:S1.tilt,va:-S1.dir*9,t:0,r:b.r,col:skateCol()}; }
function skateStep(dt){ const S1=SKATE, b=ball, sp=Math.abs(b.vx||0), ok=skateOk(), near=b.on||b.gT<0.07||gY(b.x)-b.y-b.r<14;   // 잔물결 같은 땅에서 살짝 뜨는 것은 달리는 중으로 친다
  if(!S1.ride){ S1.hold=!ok||sp<S1.off?0:sp>S1.on?S1.hold+(near?dt:0):Math.max(0,S1.hold-dt); if(S1.hold>0.09&&near) skateStart(); }
  else { S1.t+=dt; if(!ok||sp<S1.off||S1.air>2.2){ skateEnd(); } }
  S1.v+=((S1.ride?1:0)-S1.k)*420*dt; S1.v*=Math.exp(-dt*22); S1.k=clamp(S1.k+S1.v*dt,0,1.25); if(!S1.ride){ S1.k=0; S1.v=0; }
  if(S1.ride){ const g=Math.atan2(gY(b.x+30)-gY(b.x-30),60); S1.rot=(S1.rot+b.vx*dt/(b.r*0.24))%(TAU*40); S1.dir=Math.sign(b.vx)||S1.dir;
    if(near){ if(S1.air>0.22&&AC){ fxPlay('fx_wood',0.42,1.25); } S1.air=0; S1.flip=0; S1.tilt+=(g-S1.tilt)*Math.min(1,dt*20);
      if(Math.random()<dt*34) parts.push({x:b.x-S1.dir*b.r*0.62,y:gY(b.x-S1.dir*b.r*0.62)-3,vx:-S1.dir*rnd(40,240),vy:-rnd(30,190),life:0.36,max:0.36,col:pick(['#ffd65a','#fff3c4','#ffab5c']),size:rnd(2.5,5),g:700,star:true});
      S1.tick+=sp*dt; if(S1.tick>330){ S1.tick=0; if(AC) fxPlay('fx_tick',0.16,0.75+(sp/6000)); } }
    else { S1.air+=dt; S1.tilt+=(clamp(b.vy/2600,-0.32,0.3)*S1.dir-S1.tilt)*Math.min(1,dt*9); if(S1.air>0.16) S1.flip=Math.min(1,S1.flip+dt/0.5); } }
  const L=S1.lost; if(L){ L.t+=dt; L.vy+=1500*dt; L.x+=L.vx*dt; L.y+=L.vy*dt; L.a+=L.va*dt; const g=gY(L.x)-10; if(L.y>g&&L.vy>0){ L.y=g; L.vy*=-0.45; L.va*=0.5; } if(L.t>0.9) S1.lost=null; } }
stepMech=(function(_s){ return function(dt){ _s(dt); if(!titleOn&&LV) skateStep(dt); }; })(stepMech);
// 판: 왁스를 굳혀 만든 양끝이 들린 판. (0,0)은 판 윗면 가운데, 바퀴 밑이 r*0.46
function drawBoard(r,col,rot,sy){ const w=r*1.2, h=r*0.2; ctx.lineJoin='round'; ctx.lineCap='round';
  ctx.save(); ctx.scale(1,sy); const under=sy<0; ctx.strokeStyle=INK; ctx.lineWidth=Math.max(2.4,r*0.08);
  for(const q of [-1,1]){ ctx.fillStyle='#cfd3e6'; ctx.beginPath(); ctx.roundRect(q*w*0.56-r*0.08,h*0.6,r*0.16,r*0.12,3); ctx.fill(); ctx.stroke(); ctx.save(); ctx.translate(q*w*0.56,r*0.31); ctx.rotate(rot); ctx.fillStyle='#fff6e6'; ctx.beginPath(); ctx.arc(0,0,r*0.17,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle=col; ctx.beginPath(); ctx.arc(0,0,r*0.075,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(91,74,68,.55)'; ctx.lineWidth=Math.max(1.2,r*0.035); ctx.beginPath(); ctx.moveTo(-r*0.11,0); ctx.lineTo(r*0.11,0); ctx.stroke(); ctx.restore(); ctx.strokeStyle=INK; ctx.lineWidth=Math.max(2.4,r*0.08); }
  const deck=()=>{ ctx.beginPath(); ctx.moveTo(-w*1.12,-r*0.2); ctx.quadraticCurveTo(-w*0.96,0,-w*0.7,0); ctx.lineTo(w*0.7,0); ctx.quadraticCurveTo(w*0.96,0,w*1.12,-r*0.2); ctx.quadraticCurveTo(w*1.2,-r*0.09,w*1.1,h*0.1); ctx.quadraticCurveTo(w*0.98,h,w*0.7,h); ctx.lineTo(-w*0.7,h); ctx.quadraticCurveTo(-w*0.98,h,-w*1.1,h*0.1); ctx.quadraticCurveTo(-w*1.2,-r*0.09,-w*1.12,-r*0.2); ctx.closePath(); };
  deck(); ctx.fillStyle=col; ctx.fill(); ctx.save(); deck(); ctx.clip(); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.fillRect(-w*1.3,-r*0.24,w*2.6,r*0.29); ctx.fillStyle='rgba(255,255,255,.9)'; for(const q of [-0.42,0,0.42]) ctx.fillRect(q*w-r*0.05,-r*0.3,r*0.1,r*0.6); ctx.restore(); deck(); ctx.stroke(); if(under){ ctx.fillStyle='#ffe58a'; star5(ctx,0,h*0.5,r*0.13,r*0.055); ctx.fill(); }
  ctx.restore(); }
drawBall=(function(_d){ return function(){ const S1=SKATE, b=ball, k=S1.k; if(ctx!==SKATE_CTX||!S1.ride||k<0.02||state!=='shell') return _d.apply(this,arguments); const r=b.r, lift=r*0.46*Math.min(1,k), cx=b.x, cy=b.y+r*0.98, out=S1.air?Math.min(1,S1.air*5)*(1-S1.flip):0;
  // 바람줄: 보드 뒤로 짧은 흰 줄
  ctx.save(); ctx.lineCap='round'; for(let i=0;i<4;i++){ const u=(T*3.2+i*0.27)%1, L=r*(0.7+0.9*hsh(i*7+S1.n)); ctx.strokeStyle='rgba(255,255,255,'+0.75*k*(1-u)+')'; ctx.lineWidth=3.4-i*0.5; const x=cx-S1.dir*(r*1.25+u*r*1.5), y=cy-r*(0.1+i*0.42); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-S1.dir*L,y); ctx.stroke(); } ctx.restore();
  // 몸: 보드 높이만큼 올라서서 앞으로 기운다
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(S1.tilt*0.7+S1.dir*0.1*Math.min(1,k)); ctx.translate(-cx,-cy-lift); const q=_d.apply(this,arguments); ctx.restore();
  // 보드: 몸 둘레의 빛무리에 묻히지 않게 몸보다 나중에 그린다. 뜨면 발밑으로 조금 떨어져 한 바퀴 돈다
  ctx.save(); ctx.translate(cx,cy-lift); ctx.rotate(S1.tilt); ctx.translate(0,out*r*0.5); const f=S1.flip>0&&S1.flip<1?Math.cos(S1.flip*TAU):1; ctx.scale(Math.min(1.12,k),1); drawBoard(r,skateCol(),S1.rot,Math.abs(f)<0.12?0.12*(f<0?-1:1):f); ctx.restore();
  return q; }; })(drawBall);
// 보드 위에서는 발을 구르지 않는다: 두 발은 벌려 딛고, 팔은 벌려 균형을 잡는다
const skating=b=>b===ball&&SKATE.ride&&SKATE.k>0.3&&ctx===SKATE_CTX&&state==='shell';
heroFeet=(function(_f){ return function(b,r,on,y0){ if(!skating(b)) return _f.apply(this,arguments); const up=SKATE.air>0.1?-r*0.07:0, L=LIMB[COMPID][1]||0.8; for(const s of [-1,1]) heroNub(s*r*0.46,y0-r*0.1+up,r*0.25*L,r*0.15*L,0); }; })(heroFeet);
heroPose=(function(_p){ return function(b,on){ if(!skating(b)) return _p.apply(this,arguments); const w=Math.sin(T*9)*0.07, a=SKATE.air>0.1?-0.3:0, d=SKATE.dir; return [[-1.08,(d>0?-0.42:0.02)+w+a],[1.08,(d>0?0.02:-0.42)-w+a]]; }; })(heroPose);
drawMechFront=(function(_d){ return function(){ _d.apply(this,arguments); const L=SKATE.lost; if(!L) return; ctx.save(); ctx.globalAlpha*=clamp((0.9-L.t)/0.35,0,1); ctx.translate(L.x,L.y); ctx.rotate(L.a); drawBoard(L.r,L.col,SKATE.rot,1); ctx.restore(); }; })(drawMechFront);
