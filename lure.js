// ════════ 꾀어내기: 숨은 것은 글로 알려 주지 않고, 눈과 귀를 끌어 스스로 찾게 한다 ════════
//  1. 반딧불: 아직 못 찾은 숨은 친구나 길가 놀이터가 가까워지면 반딧불 하나가 나와 그쪽으로 앞장선다. 지나치면 한 번 데리러 온다
//  2. 숨은 친구의 콧노래: 갇힌 친구에게서 음표가 피어오르고, 가까울수록 노래가 커진다
//  3. 길가 놀이터의 설명 글을 없앴다. 대신 무엇을 하면 되는지 손짓 그림 하나가 움직여 보인다
'use strict';
const LURE={x:0,y:0,k:0,tg:null,t:0,back:0,hum:0,seen:null,trail:[]};
function lureReset(){ LURE.k=0; LURE.tg=null; LURE.t=0; LURE.back=0; LURE.hum=0; LURE.x=LURE.y=0; LURE.seen=new Map(); LURE.trail.length=0; }
startLevel=(function(_s){ return function(){ lureReset(); return _s.apply(this,arguments); }; })(startLevel);
function lureSpots(){ const L=[]; for(const o of waxes) if(o.alive&&o.type==='cage'&&o.hidden&&!o.found) L.push({key:o,x:o.x,y:o.y,cage:true}); const M=typeof TOY!=='undefined'?TOY.on:null; if(M&&!M.done&&!M.near) L.push({key:M,x:M.c,y:gY(M.c)-120}); if(typeof NOOK!=='undefined'&&COMPID==='torr') for(const n of NOOK.list) if(n.lump.alive) L.push({key:n.lump,x:n.lump.x,y:n.lump.y-60}); return L; }
step=(function(_s){ return function(dt){ _s(dt); if(titleOn||!LV||LV.boss||LV.bonus||LV.id==='tut'||stage.cleared||(state!=='shell'&&state!=='flesh')||(MECH.chase&&MECH.chase.active)){ LURE.k=Math.max(0,LURE.k-dt*2); return; }
  if(!LURE.seen) lureReset(); const f=focus(), S1=lureSpots(); let best=null, bd=1e9; for(const q of S1){ const d=q.x-f.x, n=LURE.seen.get(q.key)||0; if(d>1250||d<-900||(d<-160&&n>=1)) continue; const v=Math.abs(d)+(d<0?300:0); if(v<bd){ bd=v; best=q; } }
  if(!best){ LURE.k=Math.max(0,LURE.k-dt*1.5); LURE.tg=null; } else { if(LURE.tg!==best.key){ LURE.tg=best.key; LURE.t=0; if(LURE.k<0.1){ LURE.x=f.x+60; LURE.y=f.y-120; } } LURE.t+=dt; LURE.k=Math.min(1,LURE.k+dt*2);
    // 앞장서 가다가 기다리고, 따라오지 않으면 되돌아와 한 바퀴 돈다
    const d=best.x-f.x, past=d<-160, cyc=(LURE.t%3.6)/3.6, lead=past?(LURE.t<2.4?0:1):cyc<0.62?fxEase(cyc/0.62):1-fxEase((cyc-0.62)/0.38), reach=Math.min(Math.abs(d),620)*Math.sign(d), tx=f.x+90*(1-lead)+reach*lead, ey=Math.abs(d)<=620?best.y-(best.cage?52:0):f.y-150+(best.y-f.y+150)*0.5, ty=lerp(f.y-130,ey,lead)+Math.sin(T*5)*14;
    if(past&&LURE.t>5) LURE.seen.set(best.key,1); const k=Math.min(1,dt*4.2); LURE.x+=(tx+Math.cos(T*4)*16-LURE.x)*k; LURE.y+=(ty-LURE.y)*k;
    LURE.trail.push({x:LURE.x,y:LURE.y,t:0}); if(LURE.trail.length>60) LURE.trail.shift(); }
  for(let i=LURE.trail.length-1;i>=0;i--) if((LURE.trail[i].t+=dt)>0.9) LURE.trail.splice(i,1);
  LURE.hum-=dt; if(LURE.hum<=0){ LURE.hum=BEAT*2; for(const q of S1){ const d=Math.hypot(q.x-f.x,q.y-f.y); if(d>820) continue; const n=[4,7,9,7,5,4,2,4][(LURE.n=((LURE.n||0)+1)%8)], v=0.02+0.075*(1-d/820); if(AC){ bell(n,qt(),v); } for(let i=0;i<2;i++) parts.push({x:q.x+rnd(-14,14),y:q.y-34,vx:rnd(-26,26),vy:-rnd(60,95),life:1.5,max:1.5,col:i?'#ffd36a':'#ff9fb8',size:rnd(5,8),g:-24,star:true}); LURE.notes=(LURE.notes||[]).filter(z=>T-z.t<1.6); LURE.notes.push({x:q.x+rnd(-18,18),y:q.y-40,t:T}); break; } } }; })(step);
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(titleOn) return; ctx.save(); ctx.textAlign='center'; ctx.lineJoin='round';
  for(const z of LURE.notes||[]){ const u=(T-z.t)/1.6; if(u<0||u>1) continue; ctx.globalAlpha=Math.sin(u*Math.PI); ctx.font='900 30px system-ui'; ctx.lineWidth=6; ctx.strokeStyle='#fffaf0'; const x=z.x+Math.sin(u*7)*12, y=z.y-u*90; ctx.strokeText('♪',x,y); ctx.fillStyle='#f0962a'; ctx.fillText('♪',x,y); }
  if(LURE.k>0.02){ ctx.globalAlpha=1; for(const p of LURE.trail){ const u=1-p.t/0.9; ctx.fillStyle='rgba(255,236,130,'+0.5*u*LURE.k+')'; ctx.beginPath(); ctx.arc(p.x,p.y,2+4*u,0,TAU); ctx.fill(); }
    const x=LURE.x, y=LURE.y, p=0.75+0.25*Math.sin(T*9), g=ctx.createRadialGradient(x,y,2,x,y,46*p); g.addColorStop(0,'rgba(255,248,170,'+0.95*LURE.k+')'); g.addColorStop(0.35,'rgba(255,224,90,'+0.5*LURE.k+')'); g.addColorStop(1,'rgba(255,214,80,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,46*p,0,TAU); ctx.fill();
    ctx.globalAlpha=LURE.k; for(const s of [-1,1]){ ctx.save(); ctx.translate(x,y-5); ctx.rotate(s*(0.7+Math.sin(T*46)*0.35)); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(s*8,-5,10,5,0,0,TAU); ctx.fill(); ctx.restore(); } ctx.fillStyle='#fff6b0'; ctx.strokeStyle='#a8761e'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(x,y,8,10,0,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#4a2f1a'; ctx.beginPath(); ctx.arc(x-3,y-3,1.7,0,TAU); ctx.arc(x+3,y-3,1.7,0,TAU); ctx.fill(); }
  ctx.restore(); }; })(drawMechFront);
// 놀이터: 글 대신 손짓 그림. 하는 방법(mode)에 따라 다르게 움직인다
const LURE_GEST={touch:'touch',order:'touch',press:'press',hold:'hold',count:'press',turn:'turn',beat:'beat',none:'turn'};
drawToySign=function(M,D){ const x=M.x0+26, y=gY(x), n=Math.min(M.need,D.count?D.count(M):M.n), dots=Math.min(8,M.need), k=Math.max(1,0.62/(S*cam.z)), won=M.done||(PROG.toy&&PROG.toy[M.id]);
  tLine('#a5825c',7,x,y+4,x,y-60); tBox(x-34,y-96,68,46,10,'#fff4e0'); ctx.strokeStyle='#c99f74'; ctx.lineWidth=3; ctx.stroke(); ctx.fillStyle=won?'#ffcf4a':'#e6cdb0'; star5(ctx,x,y-73,16,7); ctx.fill(); if(!won) glowAt(x,y-73,46,46,'255,220,120',0.35+0.3*Math.sin(T*4));
  const f=focus(), a=clamp(Math.min((f.x-M.x0+520)/200,(M.x1-f.x)/160),0,1)*(M.done?0:1); if(a<=0.02) return;
  const g=LURE_GEST[D.mode||'touch'], o=M.items.length?(M.items.filter(q=>!q.on).sort((p,q)=>Math.abs(p.x-f.x)-Math.abs(q.x-f.x))[0]||M.items[0]):{x:f.x,gy:gY(f.x),y:0}; const ox=o.x, oy=(o.air?(o.py??o.gy-o.y):o.gy)-(g==='beat'?330:g==='press'||g==='hold'?-6:150);
  ctx.save(); ctx.globalAlpha=a; ctx.translate(ox,oy); ctx.scale(k,k); ctx.lineCap='round'; ctx.lineJoin='round'; const ring=(r,al)=>{ ctx.strokeStyle='rgba(255,150,60,'+al+')'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.stroke(); };
  const arrow=(dx,dy,r)=>{ ctx.save(); ctx.translate(dx,dy); ctx.rotate(r); ctx.fillStyle='#ff9f3a'; ctx.strokeStyle='#fffaf0'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(18,0); ctx.lineTo(-6,-15); ctx.lineTo(-6,-6); ctx.lineTo(-20,-6); ctx.lineTo(-20,6); ctx.lineTo(-6,6); ctx.lineTo(-6,15); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); };
  if(g==='touch') arrow(0,Math.abs(Math.sin(T*4))*-16,Math.PI/2);
  else if(g==='turn'){ const s=Math.sin(T*3); arrow(-34+Math.min(0,s)*16,0,Math.PI); arrow(34+Math.max(0,s)*16,0,0); }
  else if(g==='beat'){ const b=beatNow()%1; ring(24,1); ring(24+(1-b)*42,0.3+0.6*b); }
  else { const u=(T/(g==='hold'?1.8:0.9))%1, dn=u<0.25?u/0.25:u<0.75?1:1-(u-0.75)/0.25; ring(18+dn*20,0.85*dn); ctx.translate(0,26-dn*12); ctx.fillStyle='#fffaf0'; ctx.strokeStyle='#7a5a44'; ctx.lineWidth=4; ctx.beginPath(); ctx.roundRect(-9,-14,18,46,9); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-22,18,44,28,12); ctx.fill(); ctx.stroke(); }
  ctx.restore(); ctx.save(); ctx.globalAlpha=a; for(let i=0;i<dots;i++) tCirc(clamp(f.x,M.x0+80,M.x1-80)+(i-(dots-1)/2)*17*k,gY(f.x)-(H*0.36)/(S*cam.z),6*k,i<Math.floor(n/M.need*dots+0.001)?'#ffb84a':'rgba(255,250,240,.85)'); ctx.restore(); };
