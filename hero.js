// ════════ 주인공의 몸짓: 짧은 손발과 젤리 몸 ════════
// 몸은 껍질을 거의 채우고, 껍질 밖으로 작은 손과 발이 나온다. 손발은 하는 일을 그대로 보여 준다.
//  걸을 때 종종걸음, 빨리 구르면 발이 바퀴처럼 돌고, 뛰어오르면 만세, 떨어지면 버둥버둥, 누르고 있으면 두 손을 모아 힘을 주고, 벽에 붙으면 벽을 짚는다.
// 보이는 것만 다룬다. 판정은 그대로 원이다.
'use strict';
const HERO={w:0,ph:0,hx:[-1,1],hy:[0.15,0.15],up:0,dt:0};
loadLevel=(function(_l){ return function(){ Object.assign(HERO,{w:0,ph:0,up:0,hx:[-1,1],hy:[0.15,0.15],dt:0}); return _l.apply(this,arguments); }; })(loadLevel);
function heroPose(b,on){ const sp=Math.abs(b.vx||0), t=T; let L=[-1.04,0.22], R=[1.04,0.22];
  const c=b.cling||b.stick, hap=ball.faceT>0&&(ball.face==='happy'||ball.face==='proud'||ball.face==='wink');
  if(c){ const s=-c.s; L=[s*0.95,-0.42]; R=[s*1.0,0.3]; }
  else if(press&&on&&(press.depth||0)>3){ const k=Math.min(1,press.depth/50), q=Math.sin(t*40)*0.02*k; L=[-0.96-0.04*k+q,0.42+0.36*k]; R=[0.96+0.04*k+q,0.42+0.36*k]; }   // 두 손으로 땅을 짚고 웅크린다
  else if(!on&&(b.vy||0)<-120){ L=[-0.86,-0.72]; R=[0.86,-0.72]; }                      // 만세
  else if(!on&&(b.vy||0)>160){ L=[-1.06,-0.25+0.28*Math.sin(t*26)]; R=[1.06,-0.25-0.28*Math.sin(t*26)]; }   // 버둥버둥
  else if(hap){ L=[-0.95,-0.42+0.14*Math.sin(t*12)]; R=[0.95,-0.42-0.14*Math.sin(t*12)]; }
  else if(on&&sp>40){ const q=Math.sin(HERO.ph)*0.2; L=[-1.04,0.2+q]; R=[1.04,0.2-q]; }
  else if((typeof CHR!=='undefined'?CHR.still:0)>3&&((t*0.23)%1)<0.28){ R=[1.0,-0.5+0.2*Math.sin(t*11)]; }   // 이쪽을 보고 손을 흔든다
  return [L,R]; }
function heroNub(x,y,w,h,a){ ctx.save(); ctx.translate(x,y); ctx.rotate(a||0); ctx.fillStyle=SKIN.g[1]; ctx.beginPath(); ctx.ellipse(0,0,w,h,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-w*0.25,-h*0.35,w*0.4,h*0.28,0,0,TAU); ctx.fill(); ctx.strokeStyle=skinInk(0.75); ctx.lineWidth=Math.max(1.3,Math.min(w,h)*0.2); ctx.beginPath(); ctx.ellipse(0,0,w,h,0,0,TAU); ctx.stroke(); ctx.restore(); }
function heroFeet(b,r,on,y0){ const sp=Math.abs(b.vx||0), d=(b.vx||0)<0?-1:1, fw=r*0.25, fh=r*0.16;
  if(b.cling||b.stick){ const s=-(b.cling||b.stick).s; heroNub(s*r*0.72,y0*0.78,fh,fw); return; }
  if(!on){ const k=clamp((b.vy||0)/700,-1,1), sw=Math.sin(T*(k>0?22:9))*0.12; for(const s of [-1,1]) heroNub(s*r*0.36-d*Math.min(0.2,sp/2600)*r,y0+r*(0.1-0.1*k)+s*sw*r,fw*0.9,fh*1.1,s*0.3+k*0.35*s); return; }
  if(press&&press.depth>6&&b===ball&&sp<430){ const k=Math.min(1,press.depth/50); for(const s of [-1,1]) heroNub(s*r*(0.36+0.2*k),y0,fw*(1+0.18*k),fh*(1-0.12*k),s*0.12*k); return; }   // 웅크릴 때는 두 발을 벌려 버틴다
  if(sp>430){ for(let i=0;i<4;i++){ const a=HERO.ph*1.6+i*TAU/4; ctx.globalAlpha=0.85; heroNub(Math.cos(a)*r*0.42,y0-r*0.02+Math.sin(a)*r*0.13,fw*0.8,fh*0.8); } ctx.globalAlpha=1; return; }   // 발이 안 보이게 뛴다
  for(const s of [-1,1]){ const a=HERO.ph+(s>0?Math.PI:0), mv=Math.min(1,sp/60); heroNub(s*r*0.34+Math.cos(a)*d*r*0.2*mv,y0-Math.max(0,Math.sin(a))*r*0.2*mv,fw,fh,-Math.max(0,Math.sin(a))*0.4*d*mv); } }
// 손발은 껍질보다 먼저 그려 뒤에서 나온 것처럼 보인다
function heroBack(b,r){ if(titleOn) return; const on=b.on||b.gT<0.06, P=heroPose(b,on), o=1+0.06*Math.min(2,b.overK||0); if(typeof gearBack==='function') gearBack(0,0,r,b);
  for(let i=0;i<2;i++){ { const e=1-Math.exp(-(HERO.dt||0.016)*17); HERO.hx[i]+=(P[i][0]-HERO.hx[i])*e; HERO.hy[i]+=(P[i][1]-HERO.hy[i])*e; } heroNub(HERO.hx[i]*r*1.02*o,HERO.hy[i]*r*o,r*0.17*LIMB[COMPID][0],r*0.15*LIMB[COMPID][0]); }
  heroFeet(b,r,on,r*0.98*o); }
function heroBackDrop(q,cx,cy,R){ if(titleOn) return; const on=q.gT<0.1; if(typeof gearBack==='function'&&q===drops[0]){ ctx.save(); ctx.translate(cx,cy); gearBack(0,0,R,q); ctx.restore(); }
  const P=heroPose(q,on), wx=1+Math.max(0,1-q.flat)*0.5+(on?0.12:0); ctx.save(); ctx.translate(cx,cy); for(let i=0;i<2;i++) heroNub(P[i][0]*R*wx*0.98,P[i][1]*R*q.flat+R*0.05,R*0.17*LIMB[COMPID][0],R*0.15*LIMB[COMPID][0]); ctx.translate(0,on?Math.min(R,gY(q.x)-cy)-R*0.98:0); heroFeet(q,R,on,R*0.96); ctx.restore(); }
// 젤리 몸의 깊이: 아래는 짙고 배에는 빛이 고인다
function heroShade(path,R){ ctx.save(); path(); ctx.clip(); ctx.fillStyle=skinInk(0.16); ctx.beginPath(); ctx.ellipse(R*0.1,R*1.02,R*1.25,R*0.52,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.2)'; ctx.beginPath(); ctx.ellipse(0,R*0.72,R*0.5,R*0.14,0,0,TAU); ctx.fill(); ctx.restore(); }
step=(function(_s){ return function(dt){ _s(dt); if(titleOn) return; const f=focus(); HERO.ph=(HERO.ph+Math.abs(f.vx||0)*dt/Math.max(9,(f.r||26)*0.42))%(TAU*50); }; })(step);
