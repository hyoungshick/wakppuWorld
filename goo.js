// ════════ 끈적임: 붙기 전, 붙는 순간, 미끄러지는 동안, 떨어질 때가 한 동작으로 이어진다 ════════
// 표면  끈적이 벽과 끈적한 땅의 겉면은 용수철로 이어진 점들이다. 다가오면 먼저 마중 나오고, 닿으면 몸 둘레로 말려 올라와 감싸고, 떨어지면 출렁이며 돌아간다
// 실    몸과 표면 사이에 실이 여러 가닥 붙는다. 미끄러지면 비스듬히 늘어나고, 차고 나가면 길게 늘어지다 하나씩 끊겨 양쪽으로 말려 들어간다
// 몸    벽에 붙으면 납작하게 눌리고, 떨어질 때는 벽 쪽으로 길게 늘었다가 돌아온다
// 모두 보이는 것만 다룬다. 붙고 떨어지는 판정은 friends.js와 world.js가 정한다.
'use strict';
const GOO={th:[],hug:0,hv:0,dir:1,was:null,D:13};
loadLevel=(function(_l){ return function(){ GOO.th.length=0; GOO.hug=GOO.hv=0; GOO.dir=1; GOO.was=null; return _l.apply(this,arguments); }; })(loadLevel);
function gooSkin(o,key,len){ const G3=o.goo||(o.goo={}); if(!G3[key]) G3[key]={d:new Float32Array(Math.ceil(len/GOO.D)+1),v:new Float32Array(Math.ceil(len/GOO.D)+1),f:new Float32Array(Math.ceil(len/GOO.D)+1),live:0}; return G3[key]; }
function gooAt(o,key,q){ const S1=o.goo&&o.goo[key]; if(!S1) return 0; const i=clamp(q/GOO.D,0,S1.d.length-1.001), a=i|0, u=i-a; return S1.d[a]*(1-u)+S1.d[a+1]*u; }
function gooPull(S1,q,p,w){ if(!S1) return; const c=q/GOO.D, R=Math.ceil(w/GOO.D*2.4); for(let i=Math.max(0,Math.floor(c-R));i<=Math.min(S1.f.length-1,Math.ceil(c+R));i++){ const u=(i-c)*GOO.D/w; S1.f[i]=Math.max(S1.f[i],p*Math.exp(-u*u)); } S1.live=2.5; }
// 몸 둘레로 말려 올라온 테두리
function gooRim(S1,q,r,p){ if(!S1) return; const c=q/GOO.D, R=Math.ceil(r*1.9/GOO.D); for(let i=Math.max(0,Math.floor(c-R));i<=Math.min(S1.f.length-1,Math.ceil(c+R));i++){ const u=Math.abs((i-c)*GOO.D)/r, e=(u-0.92)/0.34; S1.f[i]=Math.max(S1.f[i],p*(u<0.92?0.55+0.45*Math.exp(-e*e):Math.exp(-e*e))); } S1.live=2.5; }
function gooStep(S1,dt){ if(!S1||S1.live<=0) return; S1.live-=dt; const {d,v,f}=S1, n=d.length; for(let i=0;i<n;i++){ const l=i?d[i-1]:d[i], r=i<n-1?d[i+1]:d[i]; v[i]+=((f[i]-d[i])*(f[i]>d[i]?420:150)+(l+r-2*d[i])*520-v[i]*(f[i]>0.5?20:7.5))*dt; } for(let i=0;i<n;i++){ d[i]=clamp(d[i]+v[i]*dt,-14,60); f[i]=0; } if(S1.live<=0){ d.fill(0); v.fill(0); } }
const gooBody=b=>state==='shell'?b===ball:state==='flesh'&&drops.includes(b);
function gooEnd(h){ const b=h.b; return [b.x+Math.cos(h.a)*b.r*0.86,b.y+Math.sin(h.a)*b.r*0.86]; }
function gooThread(b,a,ax,ay,skin,q,col,on,i){ const h={b,a,ax,ay,skin,q,col,on,i,max:150+hsh(i*7.3+T*31)*210,w:8+hsh(i*3.1+ax)*7,t:0,cut:0,mx:ax,my:ay,vx:0,vy:0,ex:ax,ey:ay}; [h.ex,h.ey]=gooEnd(h); h.mx=(h.ex+ax)/2; h.my=(h.ey+ay)/2; GOO.th.push(h); return h; }
function gooCut(h){ if(h.cut) return; h.cut=0.001; h.bx=h.mx; h.by=h.my; if(GOO.th.filter(o=>!o.cut).length%3===0) sndSquish(0.16);
  for(let j=0;j<2;j++) parts.push({x:h.mx,y:h.my,vx:rnd(-50,50),vy:rnd(-90,20),life:0.7,max:0.7,col:h.col,size:rnd(3,5.5),g:800,goo:true}); }
// 지금 몸이 무엇에 붙어 있는가
function gooHold(b){ const c=b.cling||b.stick; if(c) return {wall:c.k,s:c.s};
  if(!b.on&&b.gT>0.08) return null; for(const z of MECH.zones) if(z.type==='slow'&&b.x>z.x0&&b.x<z.x1) return {zone:z}; return null; }
function stepGoo(dt){ if(!LV||!MECH.sticky.length&&!GOO.th.length&&!MECH.zones.some(z=>z.type==='slow')&&!GOO.was&&!ball.cling) { GOO.hug=GOO.hv=0; return; }
  const bs=state==='shell'?[ball]:state==='flesh'?drops:[], f=focus();
  for(const b of bs){ const H1=gooHold(b);
    if(H1&&H1.wall){ const k=H1.wall, s=H1.s, face=s<0?k.x:k.x+k.w, key=s<0?'L':'R', S1=k.sticky?gooSkin(k,key,k.h):null, col=k.sticky?MAT[matW()].goo[0]:'#ffb3cf';
      gooRim(S1,b.y-k.y,b.r,b.r*0.5);
      const mine=GOO.th.filter(h=>h.b===b&&!h.cut); for(let i=0;i<9;i++){ if(mine.some(h=>h.i===i)) continue; const a=(s<0?0:Math.PI)+(s<0?1:-1)*(i/8-0.5)*2.5, ay=clamp(b.y+Math.sin(a)*b.r*1.15,k.y+4,k.y+k.h); gooThread(b,a,face,ay,S1,ay-k.y,col,'w',i); } }
    else if(H1&&H1.zone){ const z=H1.zone, S1=gooSkin(z,'T',z.x1-z.x0); gooRim(S1,b.x-z.x0,b.r*0.9,b.r*0.3);
      const mine=GOO.th.filter(h=>h.b===b&&!h.cut); for(let i=0;i<7;i++){ if(mine.some(h=>h.i===i)) continue; const a=Math.PI/2+(i/6-0.5)*1.9, ax=clamp(b.x+Math.cos(a)*b.r*1.1,z.x0+4,z.x1-4); const h=gooThread(b,a,ax,gY(ax),S1,ax-z.x0,'#b98be0','z',i); h.max=60+hsh(i*5.7+T*17)*95; } }
    else for(const k of MECH.sticky){ if(b.y<k.y-10||b.y>k.y+k.h) continue; for(const s of [-1,1]){ const gap=s<0?k.x-b.x-b.r:b.x-b.r-k.x-k.w; if(gap>0&&gap<90&&(s<0?b.vx>0:b.vx<0)) gooPull(gooSkin(k,s<0?'L':'R',k.h),b.y-k.y,Math.min(gap,30)*(1-gap/110),b.r*0.7); } } }
  // 실
  for(let n=GOO.th.length-1;n>=0;n--){ const h=GOO.th[n]; h.t+=dt; if(h.cut){ h.cut+=dt; if(h.cut>0.42) GOO.th.splice(n,1); continue; }
    if(!gooBody(h.b)){ gooCut(h); continue; } if(h.on==='z') h.ay=gY(h.ax);
    [h.ex,h.ey]=gooEnd(h); const dx=h.ex-h.ax, dy=h.ey-h.ay, L=Math.hypot(dx,dy), held=!!gooHold(h.b), tx=(h.ex+h.ax)/2, ty=(h.ey+h.ay)/2+Math.max(0,30-L*0.12);
    h.vx+=((tx-h.mx)*210-h.vx*11)*dt; h.vy+=((ty-h.my)*210-h.vy*11)*dt; h.mx+=h.vx*dt; h.my+=h.vy*dt; h.L=L;
    gooPull(h.skin,h.q,Math.min(34,8+L*0.16),15);
    if(L>(held&&h.on==='w'?Math.min(h.max,h.b.r*2.3):h.max)||(!held&&h.t>1.6)) gooCut(h); }
  if(GOO.th.length>60) GOO.th.splice(0,GOO.th.length-60);
  // 표면
  for(const k of MECH.sticky) if(k.goo&&Math.abs(k.x-f.x)<1600){ gooStep(k.goo.L,dt); gooStep(k.goo.R,dt); }
  for(const z of MECH.zones) if(z.goo) gooStep(z.goo.T,dt);
  // 껍질 몸: 붙으면 눌리고, 떨어지는 순간 벽 쪽으로 늘어난다
  const c=state==='shell'?ball.cling:null; if(c){ GOO.dir=-c.s; if(!GOO.was) GOO.hv+=3.2; } else if(GOO.was){ GOO.hv-=5.2; }
  GOO.was=c; const tg=c?0.13+0.02*Math.sin(T*7):0; GOO.hv+=((tg-GOO.hug)*230-GOO.hv*11)*dt; GOO.hug=clamp(GOO.hug+GOO.hv*dt,-0.3,0.3);
  // 말랑이: 철썩 퍼졌다가 제 무게로 축 처진다
  if(state==='flesh') for(const q of drops) if(q.stick){ const u=q.stick.t=(q.stick.t||0)+dt, e=clamp((u-0.16)/0.4,0,1); q.phi=e<0.02?(q.stick.s<0?0:Math.PI):Math.PI/2; const t2=e<0.02?-0.34:0.05+0.2*e+0.03*Math.sin(T*6); q.s+=(t2-q.s)*Math.min(1,dt*(e<0.02?26:9)); q.sv=0; } }
step=(function(_s){ return function(dt){ _s(dt); if(!titleOn) stepGoo(dt); }; })(step);
ballSquash=(function(_b){ return function(r){ const h=GOO.hug; if(Math.abs(h)>0.004&&state==='shell'){ ctx.translate(GOO.dir*r*h*0.95,0); ctx.scale(1-h,1+h*0.6); } return _b(r); }; })(ballSquash);

// 실 한 가닥: 양 끝은 두껍고 가운데는 늘어난 만큼 가늘다
function gooRibbon(x0,y0,mx,my,x1,y1,w0,wm,w1,col){ const cx=2*mx-(x0+x1)/2, cy=2*my-(y0+y1)/2, A=[], B=[], N=10; for(let i=0;i<=N;i++){ const u=i/N, v=1-u, x=v*v*x0+2*u*v*cx+u*u*x1, y=v*v*y0+2*u*v*cy+u*u*y1, tx=2*v*(cx-x0)+2*u*(x1-cx), ty=2*v*(cy-y0)+2*u*(y1-cy), l=Math.hypot(tx,ty)||1, e=Math.abs(2*u-1), w=(wm+((u<0.5?w0:w1)-wm)*e*e*e)/2; A.push([x-ty/l*w,y+tx/l*w]); B.push([x+ty/l*w,y-tx/l*w]); }
  ctx.fillStyle=col; ctx.beginPath(); A.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); for(let i=N;i>=0;i--) ctx.lineTo(B[i][0],B[i][1]); ctx.closePath(); ctx.fill();
  if(wm>1.6){ ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=Math.min(2,wm*0.35); ctx.beginPath(); for(let i=2;i<=N-2;i++) ctx.lineTo(B[i][0]*0.7+A[i][0]*0.3,B[i][1]*0.7+A[i][1]*0.3); ctx.stroke(); } }
function drawGooThread(h){ if(!h.cut){ const L=h.L||1, wm=clamp(h.w*Math.sqrt(26/Math.max(26,L)),1.5,h.w), we=h.w*1.7; const rx=h.on==='w'?Math.sign(h.ax-h.ex)*9:0, ry=h.on==='z'?-3:0; gooRibbon(h.ax+rx,h.ay+ry,h.mx,h.my,h.ex,h.ey,we,wm,we*0.8,h.col); return; }
  // 끊긴 뒤: 두 도막이 제 쪽으로 말려 들어가며 끝에 방울이 맺힌다
  const u=h.cut/0.42, k=(1-u)*(1-u), live=gooBody(h.b), E=live?gooEnd(h):[h.ex,h.ey], wob=Math.sin(h.cut*46)*12*k;
  for(const [x,y,on] of [[h.ax,h.ay,1],[E[0],E[1],live]]){ if(!on) continue; const tx=x+(h.bx-x)*k, ty=y+(h.by-y)*k+26*u*k, w=h.w*(1.4-u*0.9); gooRibbon(x,y,(x+tx)/2+wob*0.5,(y+ty)/2+wob,tx,ty,w,Math.max(1.4,w*0.4),w*0.7,h.col); ctx.fillStyle=h.col; ctx.beginPath(); ctx.arc(tx,ty,2.4+3*(1-u),0,TAU); ctx.fill(); } }
const gooFront=h=>!h.cut&&(h.L||0)<h.b.r*1.5&&h.i%3===0;   // 짧은 가닥 몇은 몸 앞으로 넘어와 감싼다
drawMechFront=(function(_d){ return function(x0,x1){ for(const h of GOO.th) if(!gooFront(h)) drawGooThread(h); _d.apply(this,arguments); }; })(drawMechFront);   // 벽보다 먼저 그려서 실의 뿌리가 벽 속에 묻힌다
function gooOver(b){ for(const h of GOO.th) if(h.b===b&&gooFront(h)) drawGooThread(h); const c=b.cling||b.stick; if(!c||!c.k.sticky) return;
  // 몸 가장자리를 덮은 얇은 막
  const face=c.s<0?c.k.x:c.k.x+c.k.w, d=c.s, G2=MAT[matW()].goo; ctx.save(); ctx.globalAlpha*=0.8; ctx.fillStyle=G2[0]; ctx.beginPath(); const t0=b.y-b.r*0.95, t1=b.y+b.r*0.95; ctx.moveTo(face-d*2,t0-b.r*0.25); ctx.quadraticCurveTo(face+d*b.r*0.12,t0,face+d*b.r*(0.3+0.04*Math.sin(T*5)),b.y-b.r*0.5); ctx.quadraticCurveTo(face+d*b.r*0.08,b.y,face+d*b.r*(0.36+0.04*Math.sin(T*4+1)),b.y+b.r*0.52); ctx.quadraticCurveTo(face+d*b.r*0.14,t1,face-d*2,t1+b.r*0.35); ctx.closePath(); ctx.fill(); ctx.restore(); }
drawBall=(function(_d){ return function(){ const r=_d.apply(this,arguments); if(state==='shell') gooOver(ball); return r; }; })(drawBall);
drawDrop=(function(_d){ return function(q){ const r=_d.apply(this,arguments); if(state==='flesh'&&(q.stick||GOO.th.length)) gooOver(q); return r; }; })(drawDrop);
