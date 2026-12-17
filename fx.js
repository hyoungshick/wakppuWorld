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
function drawReshellWrap(){ if(state!=='reshell'||!reshell) return; const s=reshell.sp, t=reshell.t, u=clamp(t/0.45,0,1), e=fxEase(u), gy=springY(s), cx=s.x, cy=gy-24;
  ctx.save(); const gl=ctx.createRadialGradient(cx,cy,4,cx,cy,120); gl.addColorStop(0,'rgba(255,236,190,'+(0.55*e)+')'); gl.addColorStop(1,'rgba(255,236,190,0)'); ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(cx,cy,120,0,TAU); ctx.fill();
  for(let i=0;i<9;i++){ const a=i/9*TAU+t*9, rad=(1-e)*96+18, h=(1-e)*28, x=cx+Math.cos(a)*rad, y=cy+12-h+Math.sin(a)*rad*0.38;
    const b=i/9*TAU+(t-0.05)*9, bx=cx+Math.cos(b)*(rad+10), by=cy+12-h+Math.sin(b)*(rad+10)*0.38;
    ctx.lineCap='round'; ctx.strokeStyle='rgba(217,160,96,'+(0.5+0.4*(1-u))+')'; ctx.lineWidth=10*(1-u*0.5); ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(x,y); ctx.stroke();
    ctx.strokeStyle='rgba(255,246,228,.95)'; ctx.lineWidth=6*(1-u*0.5); ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(x,y); ctx.stroke();
    ctx.fillStyle='#fbefd9'; ctx.strokeStyle='#d9a060'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(x,y,6+4*(1-u),0,TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore(); }
function drawCoatFlash(){ const C=FX.coat; if(!C) return; const u=C.t/0.35; if(u>=1){ FX.coat=null; return; } const r=ball.r*(1+0.9*fxOut(u));
  ctx.save(); ctx.globalAlpha=1-u; ctx.fillStyle='rgba(255,255,250,.75)'; ctx.beginPath(); ctx.arc(ball.x,ball.y,ball.r*(1+0.15*u),0,TAU); ctx.fill();
  ctx.strokeStyle='rgba(255,214,140,.9)'; ctx.lineWidth=5*(1-u)+1; ctx.beginPath(); ctx.arc(ball.x,ball.y,r,0,TAU); ctx.stroke(); ctx.restore(); }

// ───── 4. 새 샘에 닿았을 때 몽당초 불꽃이 커진다
function drawSpringLight(){ for(let i=FX.spFx.length-1;i>=0;i--){ const E=FX.spFx[i], u=E.t/0.9; if(u>=1){ FX.spFx.splice(i,1); continue; } const s=E.s, y=springY(s), fx=s.x+62, fy=y-28;
    const big=Math.sin(Math.min(1,u*2.2)*Math.PI*0.5)*(1-fxEase((u-0.45)/0.55)), R=30+90*big;
    ctx.save(); const g=ctx.createRadialGradient(fx,fy,2,fx,fy,R); g.addColorStop(0,'rgba(255,214,120,'+(0.75*big)+')'); g.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(fx,fy,R,0,TAU); ctx.fill();
    ctx.fillStyle='rgba(255,154,60,'+(0.9*big)+')'; ctx.beginPath(); ctx.ellipse(fx,fy-14*big,8+10*big,14+26*big,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,241,184,'+big+')'; ctx.beginPath(); ctx.ellipse(fx,fy-8*big,4+5*big,7+12*big,0,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(255,205,110,'+(0.8*(1-u))+')'; ctx.lineWidth=4*(1-u)+1; ctx.beginPath(); ctx.ellipse(s.x+20,y-10-u*160,50+60*u,14+12*u,0,0,TAU); ctx.stroke(); ctx.restore(); } }

drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); drawSpringLight(); drawReshellWrap(); }; })(drawMechFront);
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
