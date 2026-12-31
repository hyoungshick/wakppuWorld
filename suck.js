// ════════ 유리관에 빨려 들기 (3-3) ════════
// 예전에는 공이 폴짝 뛰어 관에 들어가 조금 눌린 채 굴러갔다. 이제는 몸이 정말로 빨린다.
//  끌림(pull)  입구 앞에서 버티는 동안 앞쪽부터 입구로 가늘게 늘어난다
//  꿀꺽(gulp)  버티던 뒤쪽까지 한꺼번에 빨려 들어간다
//  관 속       납작하고 길쭉한 몸이 관의 굽이를 따라 휘며 흐른다
//  나올 때     앞쪽부터 도로 부풀며 빠져나온다
// 굵기와 늘어남은 몸의 각 부분이 '길의 어디에 있는가'만으로 정해진다. 그래서 들어갈 때와 나올 때의 모양을 따로 그리지 않는다
'use strict';
const SUCK={pull:0.42,gulp:0.72,near:230,thin:0.52,long:2.7,n:120,cv:null};
const suckIn=()=>!!RD.on&&RD.on.skin==='tube';                 // 둥근 몸에 맞춰 그리는 것(공격 불꽃 등)은 이 동안 쉰다
const suckOut=()=>ball.r*2.1;                                  // 입 밖으로 이만큼 나와야 다 빠져나온 것이다
const tubeMid=(r,s)=>{ const p=railAt(r,s); return {x:p.x+p.nx*34,y:p.y+p.ny*34,a:Math.atan2(p.ty,p.tx)}; };
// 길의 한 점. s<0은 입구 앞(처음 선 자리에서 입구까지의 굽은 길), s>len은 출구 밖의 곧은 길
function suckAt(r,s){ if(s>=0&&s<=r.len) return tubeMid(r,s); const M=tubeMid(r,s<0?0:r.len), c=Math.cos(M.a), n=Math.sin(M.a);
  if(s>r.len) return {x:M.x+c*(s-r.len),y:M.y+n*(s-r.len),a:M.a};
  const D=RD.D, h=D*0.5, u=1+s/D, bx=M.x-c*h, by=M.y-n*h, q=Math.max(0,u), dx=2*(1-q)*(bx-RD.x0)+2*q*(M.x-bx), dy=2*(1-q)*(by-RD.y0)+2*q*(M.y-by), L=Math.hypot(dx,dy)||1, p={x:(1-q)*(1-q)*RD.x0+2*q*(1-q)*bx+q*q*M.x,y:(1-q)*(1-q)*RD.y0+2*q*(1-q)*by+q*q*M.y,a:Math.atan2(dy,dx)};
  if(u<0){ p.x+=dx/L*u*D; p.y+=dy/L*u*D; } return p; }
function suckStep(r,dt,tapped){ const M=tubeMid(r,0); if(RD.t<=dt*1.5){ RD.D=Math.max(70,Math.hypot(RD.x0-M.x,RD.y0-M.y)); RD.s=-RD.D; setFace('surprise',SUCK.gulp); if(AC) fxPlay('fx_whoosh',0.5,0.7); }
  if(!RD.gone){ const a=clamp(RD.t/SUCK.pull,0,1), b=clamp((RD.t-SUCK.pull)/(SUCK.gulp-SUCK.pull),0,1); RD.s=-RD.D*(1-0.12*a*a-0.88*b*b);
    if(b>=1){ RD.gone=true; RD.s=0; RD.v=r.v; setFace('happy',2); hintOnce('ride_tube',tr('rd_tube')); vib([16,10,34]); shake=Math.max(shake,5); bursts.push({x:M.x,y:M.y,t:0,r:110,ring:true}); puff(M.x-20,M.y,8,'rgba(235,246,255,.9)',170,0.4,6,60); if(AC) fxPlay('fx_boing',0.6,0.75); } }
  else { RD.v+=(r.v-RD.v)*Math.min(1,dt*3.2); if(tapped){ RD.v=r.v*1.75; RD.dash=T; rideSnd([5,7],0.12); if(AC) fxPlay('fx_whoosh',0.4,1.35); sparkle(ball.x,ball.y,8); } RD.s+=RD.v*dt; }
  return suckAt(r,RD.s); }
// 몸의 한 부분(u: 뒤 -1, 앞 1)이 길의 s에 있을 때의 굵기와 늘어남
const suckE=u=>{ u=clamp(u,0,1); return u*u*(3-2*u); };
function suckShape(r,s,u){ const R=ball.r, k=Math.min(suckE((s+R*1.1)/(R*1.1+8)),1-suckE((s-r.len+8)/(R*1.1+8))), pull=RD.gone?0:suckE(RD.t/SUCK.pull)*suckE((u+0.35)/1.35)*(1-k), rush=clamp((RD.v-r.v)/r.v,0,0.8)*k, thin=Math.min(SUCK.thin,34/R);
  return {w:lerp(1,thin*(1+0.09*Math.sin(s*0.045-T*9)),k)*(1-0.62*pull)*(1-0.22*rush),l:lerp(1,SUCK.long,k)*(1+3.4*pull*pull)*(1+0.5*rush)}; }
// 몸을 다른 판에 바르게 그린 다음, 세로로 얇게 썰어 길을 따라 다시 붙인다
function suckDraw(draw,args){ const r=RD.on, b=ball, R=b.r, m=ctx.getTransform(), k=clamp(Math.hypot(m.a,m.b),0.5,2.6), HW=R*1.75, HH=R*2, w=Math.ceil(HW*2*k), h=Math.ceil(HH*2*k), main=ctx, sh=IDL.sh;
  const cv=SUCK.cv||(SUCK.cv=document.createElement('canvas')); if(cv.width<w||cv.height<h){ cv.width=Math.max(cv.width,w); cv.height=Math.max(cv.height,h); } const c=cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,cv.width,cv.height); c.save(); c.setTransform(k,0,0,k,w/2-k*b.x,h/2-k*b.y);
  if(RD.s<0) groundShadow(b.x,b.y,R*0.9);
  let out; try{ ctx=SKATE_CTX=c; IDL.sh=true; out=draw.apply(null,args); } finally{ ctx=SKATE_CTX=main; IDL.sh=sh; c.restore(); }
  const N=SUCK.n, du=HW*2/N/R, half=N/2, P=[], put=(i,dir)=>{ let s=RD.s; for(let j=0;j<half;j++){ const u=dir*(j+0.5)*du, q=suckShape(r,s,u), L=du*R*q.l; P[dir>0?half+j:half-1-j]={s:s+dir*L/2,L,w:q.w,u}; s+=dir*L; } }; put(0,1); put(0,-1);
  // 막 끌리기 시작할 때와 다 빠져나왔을 때는 제 모양에서, 제 모양으로 이어진다
  const mix=Math.min(suckE(RD.t/0.16),1-suckE((RD.s-r.len-R)/(suckOut()-R))), shiver=RD.gone?0:Math.sin(T*70)*1.6*suckE(RD.t/SUCK.pull);
  for(let i=0;i<N;i++){ const q=P[i], p=suckAt(r,q.s); ctx.save(); ctx.translate(lerp(b.x+q.u*R,p.x,mix),lerp(b.y,p.y,mix)+shiver); ctx.rotate(Math.atan2(Math.sin(p.a),Math.cos(p.a))*mix); ctx.drawImage(cv,i*w/N,0,w/N,h,-q.L/2-0.6,-HH*q.w,q.L+1.2,HH*2*q.w); ctx.restore(); }
  return out; }
// 입구로 빨려 드는 바람. 가까이 가면 보이기 시작해 무엇이 일어날지 먼저 알려 준다
function suckWind(r){ const M=tubeMid(r,0), d=M.x-ball.x, on=mine(r); if(on?RD.gone:d<-80||d>1100||T<r.cool) return; const f=on?1:clamp((1100-d)/500,0,0.75), sp=on?2.6:1.3; ctx.save(); ctx.lineCap='round';
  for(let i=0;i<11;i++){ const u=(T*sp+i*0.618)%1, y0=((i*0.37)%1-0.5)*250, at=q=>{ const e=1-q; return [M.x-300*e*Math.sqrt(e)-4,M.y+y0*e*e+Math.sin(q*5+i)*8*e]; }; ctx.strokeStyle='rgba(255,255,255,'+(f*0.95*Math.sin(u*Math.PI)).toFixed(3)+')'; ctx.lineWidth=2.5+4*u; ctx.beginPath(); for(let j=0;j<=5;j++){ const p=at(Math.min(1,u*u+j*0.035*(1+u))); j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]); } ctx.stroke(); } ctx.restore(); }
drawMechFront=(function(_d){ return function(){ _d.apply(this,arguments); if(ctx===SKATE_CTX) for(const r of RIDES) if(r.skin==='tube') suckWind(r); }; })(drawMechFront);
// 관이 꿀꺽 삼키고 뱉는 볼록함(입구와 출구 가까이에서만)과 입구 테의 크기
const suckGulp=r=>mine(r)&&RD.gone?Math.max(Math.exp(-RD.s/170),Math.exp(-Math.max(0,r.len-RD.s)/170)):0;
const suckLip=r=>!mine(r)?0.03*Math.sin(T*4):!RD.gone?0.24*suckE(RD.t/SUCK.pull)+0.03*Math.sin(T*50):Math.exp(-(RD.t-SUCK.gulp)*4.5)*-0.34*Math.cos((RD.t-SUCK.gulp)*26);
