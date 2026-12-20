// ════════ 연출 다듬기: 뚝 끊기거나 한 프레임에 사라지던 장면에 프레임 단위 연출을 넣는다 ════════
// 1) 판 시작과 샘으로 돌아올 때: 화면이 크림색으로 덮였다가 주인공 자리에서 동그랗게 열린다(아이리스)
// 2) 보스를 이기면: 한 프레임에 사라지지 않고 떨고 번쩍이다가 부풀어 터진다. 구한 동료는 터지는 순간 튀어나온다
// 3) 샘에서 껍질을 다시 입을 때: 샘의 촛농이 소용돌이치며 말랑이를 감싸고, 다 감싸면 빛 고리가 퍼진다
// 4) 새 샘에 닿으면: 샘 옆 몽당초 불꽃이 확 커지고 빛 고리가 오른다(여기서 다시 시작한다는 표시)
// 5) 껍질이 땅에서 빠르게 구르면 뒤로 흙먼지가 인다
'use strict';
const FX={iris:null,wasRs:false,wasReshell:false,spPrev:null,spFx:[],coat:null,dustT:0,lvT:-9};
const fxEase=u=>{ u=clamp(u,0,1); return u*u*(3-2*u); };
const fxOut=u=>{ u=clamp(u,0,1); return 1-(1-u)*(1-u)*(1-u); };

// ───── 1. 아이리스: 크림색 막이 주인공을 중심으로 동그랗게 열린다
function fxIrisOpen(d){ FX.iris={t:0,d}; }
function drawIris(){ const I=FX.iris; if(!I||titleOn) return; const u=I.t/I.d; if(u>=1){ FX.iris=null; return; }
  const f=focus(), p=w2s(f.x,f.y), R0=Math.hypot(W,H)*1.05, r=R0*fxOut(u), cx=clamp(p[0],0,W), cy=clamp(p[1],0,H);
  ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0); ctx.fillStyle='rgba(250,245,236,.97)'; ctx.beginPath(); ctx.rect(0,0,W,H); ctx.arc(cx,cy,Math.max(0.5,r),0,TAU); ctx.fill('evenodd');
  const g=ctx.createRadialGradient(cx,cy,Math.max(0,r-26),cx,cy,r+2); g.addColorStop(0,'rgba(255,214,150,0)'); g.addColorStop(1,'rgba(255,196,120,'+(0.55*(1-u))+')');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,r+2,0,TAU); ctx.fill(); ctx.restore(); }
drawHUD=(function(_h){ return function(dt){ if(FX.iris){ FX.iris.t+=dt; veil=0; drawIris(); } return _h(dt); }; })(drawHUD);
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); FX.spFx.length=0; FX.coat=null; FX.wasRs=false; FX.wasReshell=false; FX.spPrev=null; FX.lvT=T; if(!window.__qaNoIris) fxIrisOpen(0.6); return r; }; })(startLevel);

// ───── 2. 보스가 쓰러지는 모습
bossDefeat=(function(_b){ return function(B,comp){ const was=!!(B&&B.dead), nf=friends.length; const r=_b.apply(this,arguments);
  if(B&&!was&&B.dead&&typeof B.draw==='function'&&!B.die){ let n=0,sx=0,sy=0; for(const o of waxes) if(o.boss&&isFinite(o.x)&&isFinite(o.y)&&o.x>-200&&o.x<LEN+200){ sx+=o.x; sy+=o.y; n++; }
    const D=B.die={t:0,x:n?sx/n:B.o.x,y:n?sy/n:B.o.y,col:B.shellCol||'#efe2cf',popped:false,next:0,held:friends.splice(nf)};
    const d=B.draw; B.draw=function(){ const t=D.t; if(t>1.2) return; const pop=t>0.85, k=pop?(t-0.85)/0.35:0;
      // 떨림이 점점 커지고, 터지기 직전(0.7~0.85초) 옆으로 납작해졌다가, 터지며 부풀고 옅어진다
      const amp=pop?0:Math.min(1,t/0.35)*7, ox=Math.sin(T*83)*amp, oy=Math.cos(T*67)*amp*0.6, w=clamp((t-0.7)/0.15,0,1);
      const sx=pop?1+0.18*fxOut(k):1+0.03*Math.sin(t*38)*(t/0.85)+0.08*w, sy=pop?1+0.18*fxOut(k):1-0.03*Math.sin(t*38)*(t/0.85)-0.08*w;
      const paint=(alpha,mode)=>{ ctx.save(); ctx.globalAlpha*=alpha; if(mode) ctx.globalCompositeOperation=mode; ctx.translate(D.x+ox,D.y+oy); ctx.scale(sx,sy); ctx.translate(-D.x,-D.y); B.dead=false; try{ d.call(B); } finally { B.dead=true; ctx.restore(); } };
      paint(pop?Math.max(0,1-k*1.3):1,null);
      // 맞은 것처럼 깜빡이는 빛(살짝만): 점점 잦아진다
      if(!pop){ const hz=8+10*(t/0.85); if(Math.sin(t*hz*TAU)>0.35) paint(0.14+0.16*(t/0.85),'lighter'); } }; }
  return r; }; })(bossDefeat);
function stepBossDie(dt){ const B=MECH.boss, D=B&&B.die; if(!D||D.t>1.3) return; D.t+=dt;
  if(D.t<0.85){ D.next-=dt; if(D.next<=0){ D.next=0.09+Math.random()*0.05; const a=Math.random()*TAU, rr=60+Math.random()*110, x=D.x+Math.cos(a)*rr, y=D.y+Math.sin(a)*rr*0.7;
      puff(x,y,4,'rgba(255,250,240,.9)',150,0.4,6,-60); parts.push({x,y,vx:rnd(-80,80),vy:rnd(-260,-120),life:0.6,max:0.6,col:D.col,size:rnd(5,9),g:900}); if(AC) sndCrack(0,1.1+Math.random()*0.4); } }
  else if(!D.popped){ D.popped=true; for(let i=0;i<7;i++){ const a=i/7*TAU+0.4, rr=i?70+Math.random()*50:0, x=D.x+Math.cos(a)*rr, y=D.y+Math.sin(a)*rr*0.7; shardsCircle(x,y,30+Math.random()*14,D.col,x,y,Math.cos(a)*240,Math.sin(a)*200-240); } bursts.push({x:D.x,y:D.y,t:0,r:320,ring:true,gold:true}); bursts.push({x:D.x,y:D.y,t:0,r:180,ring:true});
    puff(D.x,D.y,26,'rgba(255,252,244,.95)',420,0.7,10,120); sparkle(D.x,D.y,30); shake=Math.max(shake,18); stop(0.12); sndCrack(2,0.9); sndBurst(); vib([30,20,60]);
    for(const fr of D.held){ fr.x=D.x; fr.y=D.y; friends.push(fr); } D.held=[]; } }

// ───── 3. 샘에서 껍질을 다시 입는 모습
function drawReshellWrap(){ if(titleOn||state!=='reshell'||!reshell) return; const s=reshell.sp, t=reshell.t, u=clamp(t/0.45,0,1), e=fxEase(u), gy=springY(s), cx=s.x, cy=gy-24;
  ctx.save(); const gl=ctx.createRadialGradient(cx,cy,4,cx,cy,120); gl.addColorStop(0,'rgba(255,236,190,'+(0.55*e)+')'); gl.addColorStop(1,'rgba(255,236,190,0)'); ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(cx,cy,120,0,TAU); ctx.fill();
  // 그릇의 왁스가 리본처럼 솟아 말랑이를 빙글 감싼다(끝이 몸에 닿으며 껍질이 된다)
  ctx.lineCap='round'; ctx.lineJoin='round';
  for(let i=0;i<4;i++){ const ph=i/4*TAU, head=Math.min(1,e*1.25-i*0.05); if(head<=0.02) continue; const P=[];
    for(let j=0;j<=16;j++){ const v=j/16*head, a=ph+v*TAU*1.15+t*5, rad=48*(1-v)+20*v, x=cx+Math.cos(a)*rad, y=gy-2-(gy-2-cy)*v+Math.sin(a)*rad*0.32; P.push([x,y]); }
    const w=9*(1-u*0.4); for(const [st,lw] of [['rgba(214,150,80,.75)',w+3],['rgba(255,240,206,.97)',w]]){ ctx.strokeStyle=st; ctx.lineWidth=lw; ctx.beginPath(); P.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); } }
  ctx.restore(); }
// 샘이 하는 일을 그림으로: 지금 필요할 때만, 가장 가까운 샘 위에 작은 말풍선을 띄운다
//  말랑이(껍질 없음)일 때: 말랑이 -> 껍질 쓴 왁뿌볼,  금 간 껍질일 때: 금 간 공 -> 매끈한 공
function springNeed(){ if(titleOn||stage.cleared||paused) return ''; if(state==='flesh') return 'coat'; if(state==='shell'&&ball.cracks>0) return 'heal'; return ''; }
function drawSpringTip(){ const need=springNeed(); if(!need||!springs) return; const f=focus(); let best=null, bd=1e9;
  for(const s of springs){ if(s.used||s.comp||(need==='heal'&&s.rescue)) continue; const d=Math.abs(s.x-f.x); if(d<bd&&d<1100){ bd=d; best=s; } } if(!best) return;
  const ps=1/(S*cam.z), y=springY(best), bob=Math.sin(T*3)*4*ps, cx=best.x, cy=y-92*ps+bob, R=12*ps, k=Math.min(1,1.3-bd/1100);
  ctx.save(); ctx.globalAlpha=k; ctx.fillStyle='rgba(255,252,244,.95)'; ctx.strokeStyle='rgba(214,150,80,.9)'; ctx.lineWidth=2.5*ps;
  ctx.beginPath(); ctx.roundRect(cx-52*ps,cy-22*ps,104*ps,44*ps,20*ps); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx-8*ps,cy+21*ps); ctx.lineTo(cx,cy+32*ps); ctx.lineTo(cx+8*ps,cy+21*ps); ctx.fill();
  const L=cx-27*ps, Rr=cx+27*ps, sk=(SKIN&&SKIN.g&&SKIN.g[1])||'#7fd6b8';
  if(need==='coat'){ ctx.fillStyle=sk; ctx.beginPath(); ctx.ellipse(L,cy+4*ps,R*1.05,R*0.8,0,0,TAU); ctx.fill(); }
  else { ctx.fillStyle='#fbf3e4'; ctx.strokeStyle='rgba(150,120,90,.8)'; ctx.lineWidth=1.6*ps; ctx.beginPath(); ctx.arc(L,cy,R,0,TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(L-R*0.6,cy-R*0.3); ctx.lineTo(L-R*0.1,cy+R*0.1); ctx.lineTo(L+R*0.2,cy-R*0.4); ctx.lineTo(L+R*0.6,cy+R*0.3); ctx.stroke(); }
  ctx.fillStyle='#e0782c'; ctx.beginPath(); ctx.moveTo(cx-7*ps,cy-6*ps); ctx.lineTo(cx+5*ps,cy-6*ps); ctx.lineTo(cx+5*ps,cy-11*ps); ctx.lineTo(cx+13*ps,cy); ctx.lineTo(cx+5*ps,cy+11*ps); ctx.lineTo(cx+5*ps,cy+6*ps); ctx.lineTo(cx-7*ps,cy+6*ps); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,236,200,.95)'; ctx.strokeStyle='rgba(214,150,80,.95)'; ctx.lineWidth=2*ps; ctx.beginPath(); ctx.arc(Rr,cy,R*1.15,0,TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle=sk; ctx.beginPath(); ctx.arc(Rr,cy+1*ps,R*0.68,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(Rr-R*0.45,cy-R*0.5,R*0.3,R*0.15,-0.6,0,TAU); ctx.fill();
  ctx.restore(); }
function drawCoatFlash(){ const C=FX.coat; if(!C) return; const u=C.t/0.35; if(u>=1){ FX.coat=null; return; } const r=ball.r*(1+0.9*fxOut(u));
  ctx.save(); ctx.globalAlpha=1-u; ctx.fillStyle='rgba(255,255,250,.75)'; ctx.beginPath(); ctx.arc(ball.x,ball.y,ball.r*(1+0.15*u),0,TAU); ctx.fill();
  ctx.strokeStyle='rgba(255,214,140,.9)'; ctx.lineWidth=5*(1-u)+1; ctx.beginPath(); ctx.arc(ball.x,ball.y,r,0,TAU); ctx.stroke(); ctx.restore(); }

// ───── 4. 새 샘에 닿았을 때 몽당초 불꽃이 커진다
function drawSpringLight(){ for(let i=FX.spFx.length-1;i>=0;i--){ const E=FX.spFx[i], u=E.t/0.9; if(u>=1){ FX.spFx.splice(i,1); continue; } const s=E.s, y=springY(s), fx=s.x+78, fy=y-48;
    const big=Math.sin(Math.min(1,u*2.2)*Math.PI*0.5)*(1-fxEase((u-0.45)/0.55)), R=30+90*big;
    ctx.save(); const g=ctx.createRadialGradient(fx,fy,2,fx,fy,R); g.addColorStop(0,'rgba(255,214,120,'+(0.75*big)+')'); g.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(fx,fy,R,0,TAU); ctx.fill();
    ctx.fillStyle='rgba(255,154,60,'+(0.9*big)+')'; ctx.beginPath(); ctx.ellipse(fx,fy-14*big,8+10*big,14+26*big,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,241,184,'+big+')'; ctx.beginPath(); ctx.ellipse(fx,fy-8*big,4+5*big,7+12*big,0,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(255,205,110,'+(0.8*(1-u))+')'; ctx.lineWidth=4*(1-u)+1; ctx.beginPath(); ctx.ellipse(s.x+20,y-10-u*160,50+60*u,14+12*u,0,0,TAU); ctx.stroke(); ctx.restore(); } }

drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); drawSpringLight(); drawReshellWrap(); drawSpringTip(); }; })(drawMechFront);
// 껍질 번쩍임은 껍질 위에 그린다
drawBall=(function(_d){ return function(){ const r=_d.apply(this,arguments); drawCoatFlash(); return r; }; })(drawBall);

// ───── 매 틱: 상태가 바뀌는 순간을 잡는다
stepMech=(function(_s){ return function(dt){ _s(dt); stepBossDie(dt);
  if(FX.coat) FX.coat.t+=dt; for(const E of FX.spFx) E.t+=dt;
  // 샘으로 돌아온 순간: 균일하게 걷히던 막 대신 주인공 자리에서 열린다
  const rs=!!respawn; if(FX.wasRs&&!rs&&!titleOn&&!stage.cleared&&!window.__qaNoIris) fxIrisOpen(0.5); FX.wasRs=rs;
  // 샘에서 껍질을 다 입은 순간
  if(FX.wasReshell&&state==='shell'){ FX.coat={t:0}; bursts.push({x:ball.x,y:ball.y,t:0,r:ball.r*3.2,ring:true,gold:true}); } FX.wasReshell=state==='reshell';
  // 새 샘이 다시 시작할 곳이 된 순간(판을 막 시작한 때와 돌아온 때는 빼고)
  if(lastSp!==FX.spPrev){ if(lastSp&&!lastSp.rescue&&!respawn&&T-FX.lvT>1&&(state==='shell'||state==='flesh')){ FX.spFx.push({s:lastSp,t:0}); if(AC){ const q=AC.currentTime; bell(7,q,0.07); bell(11,q+0.09,0.06); } } FX.spPrev=lastSp; }
  // 빠르게 구를 때 흙먼지
  const b=ball; if(state==='shell'&&b.on&&Math.abs(b.vx)>760){ FX.dustT-=dt; if(FX.dustT<=0){ FX.dustT=0.045; const dir=Math.sign(b.vx), gy=gY(b.x);
      parts.push({x:b.x-dir*b.r*0.7,y:gy-4,vx:-dir*rnd(60,160),vy:-rnd(40,120),life:0.35,max:0.35,col:'rgba(255,250,240,.75)',size:rnd(5,9)*(0.6+b.r/60),g:-30}); } } }; })(stepMech);

// ════════ 둘째 묶음 ════════
// 6) 싸우는 도중에 새로 생기는 적(보스가 부르는 졸개, 얼음 병정 등)은 갑자기 나타나지 않고 땅에서 쑥 솟아난다
// 7) 동료를 바꾸면 몸 색이 한 프레임에 바뀌지 않고, 새 색의 방울이 감돌며 색이 스며들고 머리 위에 동료 표식이 떠오른다
// 8) 지도에서 판을 고르면 지도가 그 칸으로 다가가며 크림색 막이 그 칸으로 닫히고, 판에서 주인공 자리로 다시 열린다

// ───── 6. 새로 생기는 적
const BORN={live:false,list:[]};
startLevel=(function(_s){ return function(){ BORN.live=false; BORN.list.length=0; try{ return _s.apply(this,arguments); } finally { BORN.live=true; } }; })(startLevel);
addWax=(function(_a){ return function(o){ const r=_a.apply(this,arguments); if(BORN.live&&r&&r.type==='soldier'&&!r.boss&&!r.hero&&!r.capture&&LV&&!titleOn){ r.bornT=T; BORN.list.push(r); } return r; }; })(addWax);
const fxBack=u=>{ u=clamp(u,0,1)-1; return 1+2.7*u*u*u+1.7*u*u; };
function bornPaint(o,fn,args){ const a=T-o.bornT; if(!(a>=0&&a<0.45)) return fn.apply(this,args); const u=a/0.45, e=fxBack(u), sy=Math.max(0.02,e), sx=1.3-0.3*Math.min(1,e);
  const ay=o.float?o.y:o.y+(o.round?o.r:(o.h||0)/2); ctx.save(); ctx.translate(o.x,ay); ctx.scale(o.float?Math.max(0.02,e):sx,sy); ctx.translate(-o.x,-ay); try{ return fn.apply(this,args); } finally { ctx.restore(); } }
drawWax=(function(_d){ return function(o){ return o&&o.bornT!=null?bornPaint(o,_d,arguments):_d.apply(this,arguments); }; })(drawWax);
drawFoe=(function(_d){ return function(o){ return o&&o.bornT!=null?bornPaint(o,_d,arguments):_d.apply(this,arguments); }; })(drawFoe);
function stepBorn(){ for(let i=BORN.list.length-1;i>=0;i--){ const o=BORN.list[i]; BORN.list.splice(i,1); if(!o.alive) continue; const gy=o.float?o.y:gY(o.x), ice=!!o.frost, col=ice?'rgba(225,242,255,.95)':'rgba(255,250,240,.9)';
    puff(o.x,gy,12,col,220,0.45,7,260); bursts.push({x:o.x,y:gy-10,t:0,r:80,ring:true});
    for(let k=0;k<8;k++){ const a=Math.PI+k/7*Math.PI; parts.push({x:o.x+Math.cos(a)*24,y:gy-2,vx:Math.cos(a)*rnd(120,220),vy:-rnd(160,300),life:0.45,max:0.45,col:ice?'#d7ecfb':'#e8dcc8',size:rnd(4,7),g:900}); }
    if(AC&&Math.abs(o.x-focus().x)<1400){ const q=AC.currentTime; tone(q,0.16,'triangle',220,520,0.06); noise(q,0.12,'lowpass',900,0.8,0.06); } } }

// ───── 7. 동료 바꾸기: 색이 스며든다
const MORPH={t:9,from:null};
function hexRgb(h){ const m=/^#?([0-9a-f]{6})$/i.exec(h||''); if(!m) return null; const n=parseInt(m[1],16); return [(n>>16)&255,(n>>8)&255,n&255,1]; }
function anyRgb(c){ if(!c) return null; if(c[0]==='#') return hexRgb(c); const m=/rgba?\(([^)]+)\)/.exec(c); if(!m) return null; const p=m[1].split(',').map(Number); return [p[0],p[1],p[2],p[3]==null?1:p[3]]; }
function mixHex(a,b,k){ const A=hexRgb(a), B=hexRgb(b); if(!A||!B) return k<0.5?a:b; const v=i=>Math.round(A[i]+(B[i]-A[i])*k); return '#'+((1<<24)|(v(0)<<16)|(v(1)<<8)|v(2)).toString(16).slice(1); }
function mixCol(a,b,k){ const A=anyRgb(a), B=anyRgb(b); if(!A||!B) return k<0.5?a:b; const v=i=>A[i]+(B[i]-A[i])*k; return 'rgba('+(v(0)|0)+','+(v(1)|0)+','+(v(2)|0)+','+v(3).toFixed(3)+')'; }
function morphSkin(){ if(MORPH.t>=0.5||!MORPH.from) return null; const a=MORPH.from, b=SKIN, k=fxEase(MORPH.t/0.5);
  const s=Object.assign({},b,{in:mixHex(a.in,b.in,k),g:b.g.map((c,i)=>mixHex(a.g[i],c,k)),line:mixCol(a.line,b.line,k),crack:mixCol(a.crack,b.crack,k)});
  if(k<0.5){ s.dots=a.dots; s.beads=a.beads; s.rainbow=a.rainbow; } return s; }
setComp=(function(_s){ return function(id,fx){ const was=COMPID, old=SKIN; const r=_s.apply(this,arguments);
  if(fx&&was!==COMPID&&!titleOn){ MORPH.t=0; MORPH.from=old; if(state==='shell') ball.sq=Math.max(ball.sq||0,1.2); } return r; }; })(setComp);
function withMorph(fn,args){ const m=morphSkin(); if(!m) return fn.apply(this,args); const s=SKIN; SKIN=m; try{ return fn.apply(this,args); } finally { SKIN=s; } }
drawBall=(function(_d){ return function(){ const r=withMorph(_d,arguments); drawMorphFx(); return r; }; })(drawBall);
drawDrop=(function(_d){ return function(){ return withMorph(_d,arguments); }; })(drawDrop);
function drawMorphFx(){ const t=MORPH.t; if(t>=0.9||!MORPH.from) return; const f=focus(), r=state==='shell'?ball.r:24, x=f.x, y=f.y;
  // 새 색 방울이 몸 둘레를 돌며 안으로 스며든다
  if(t<0.5){ const u=t/0.5, e=fxEase(u); for(let i=0;i<8;i++){ const a=i/8*TAU+t*12, rad=r*(1.9-1.0*e), px=x+Math.cos(a)*rad, py=y+Math.sin(a)*rad*0.8;
      ctx.fillStyle=SKIN.in; ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=2; ctx.globalAlpha=1-u*0.6; ctx.beginPath(); ctx.arc(px,py,5+4*(1-u),0,TAU); ctx.fill(); ctx.stroke(); } ctx.globalAlpha=1; }
  // 머리 위로 새 동료의 표식이 톡 튀어 오른다
  if(typeof drawEmblem==='function'){ const u=t/0.9, s=13*fxBack(Math.min(1,u*2.2)), a=u<0.7?1:1-(u-0.7)/0.3; ctx.save(); ctx.globalAlpha=a; drawEmblem(COMPID,x,y-r-26-u*34,Math.max(1,s)); ctx.restore(); } }

// ───── 8. 지도에서 판으로
const MAPGO={busy:false,node:null};
document.addEventListener('click',e=>{ const n=e.target.closest&&e.target.closest('#mPath .nd2'); if(n) MAPGO.node=n; },true);
document.addEventListener('click',e=>{ const go=e.target.closest&&e.target.closest('#mCard .go'); if(!go||window.__qaNoIris) return;
  const fn=go.onclick; if(typeof fn!=='function') return; e.stopPropagation(); e.preventDefault(); if(MAPGO.busy) return;
  const m=document.getElementById('map'), card=document.getElementById('mCard'), n=MAPGO.node&&MAPGO.node.isConnected?MAPGO.node:null;
  const R=n?n.getBoundingClientRect():null, cx=R?R.left+R.width/2:innerWidth/2, cy=R?R.top+R.height/2:innerHeight/2;
  MAPGO.busy=true; if(card) card.hidden=true; if(AC){ const q=AC.currentTime; tone(q,0.35,'triangle',660,220,0.07); bell(9,q+0.05,0.06); }
  const ov=document.createElement('div'); ov.style.cssText='position:fixed;inset:0;z-index:9;pointer-events:auto'; document.body.appendChild(ov);
  if(m){ m.style.transformOrigin=cx+'px '+cy+'px'; m.style.transition='none'; }
  const R0=Math.hypot(innerWidth,innerHeight)*1.05, D=420, t0=performance.now();
  // 막은 판이 그려지기 시작한 뒤(두 프레임 뒤)에 걷는다. 그 사이 화면이 깜빡이지 않게
  const end=go=>{ MAPGO.busy=false; if(m){ m.style.transform=''; m.style.transformOrigin=''; } if(go) requestAnimationFrame(()=>requestAnimationFrame(()=>ov.remove())); else ov.remove(); };
  const tick=now=>{ const u=Math.min(1,(now-t0)/D), e=u*u*(3-2*u), r=Math.max(0,R0*(1-e));
    // 다른 화면으로 넘어갔으면 그만둔다
    if(!m||m.hidden||(n&&!n.isConnected)||(card&&!card.hidden)){ end(); return; }
    m.style.transform='scale('+(1+0.35*e)+')';
    ov.style.background='radial-gradient(circle at '+cx+'px '+cy+'px, rgba(250,245,236,0) '+Math.max(0,r-22)+'px, rgba(255,196,120,'+(0.5*(1-e)+0.1)+') '+r+'px, rgba(250,245,236,.97) '+(r+1)+'px)';
    if(u<1){ requestAnimationFrame(tick); return; }
    end(true); fn.call(go,e);
    if(document.hidden||!document.hasFocus()) setPause(true); };
  requestAnimationFrame(tick); },true);
// 지도에서 넘어온 판은 막이 다 닫힌 상태에서 열린다(곧바로 시작하던 것과 같은 아이리스)

stepMech=(function(_s){ return function(dt){ _s(dt); stepBorn(); if(MORPH.t<9) MORPH.t+=dt; }; })(stepMech);
