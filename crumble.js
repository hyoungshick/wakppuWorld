// ════════ 야금야금 깨지는 왁스: 실제 왁뿌처럼 잔금이 번지고, 조각이 들려서 떨어진다 ════════
'use strict';
const CRB={split:0.5, tick:0};
const WAXC=['#fbf0dc','#f8e9d0','#fff6e8'];

// ───────── 소리: 바스락거리는 잔금, 마지막에 껍질이 벗겨지는 소리와 속살의 말랑한 소리
function sndWaxTick(k){ if(!AC) return; const t=AC.currentTime+Math.random()*0.012; k=k||1;
  noise(t,0.004+Math.random()*0.006,'bandpass',rnd(2600,7600),rnd(2,6),0.05+0.07*k*Math.random());
  if(Math.random()<0.35) noise(t+0.006,0.01,'highpass',rnd(5000,9000),0.7,0.03*k);
  if(Math.random()<0.25) tone(t,0.012,'triangle',rnd(900,1700),rnd(500,800),0.025*k); }
function sndCrackle(n,span,k){ if(!AC) return; const t0=AC.currentTime; for(let i=0;i<n;i++){ const t=t0+Math.pow(Math.random(),1.6)*span; noise(t,0.003+Math.random()*0.007,'bandpass',rnd(2200,8000),rnd(2,7),(0.04+0.08*Math.random())*(k||1)); } }
function sndPeel(k){ if(!AC) return; const t=AC.currentTime; k=k||1;
  sndCrackle(22,0.16,1.1*k);
  noise(t+0.01,0.07,'bandpass',1400,1.2,0.12*k); noise(t+0.03,0.05,'lowpass',420,0.8,0.18*k);
  tone(t+0.02,0.05,'sine',150,90,0.12*k);
  // 속살이 드러나며 말랑하게 출렁이는 소리
  const o=AC.createOscillator(), g=AC.createGain(), f=AC.createBiquadFilter(); o.type='sine'; o.frequency.setValueAtTime(240,t+0.08); o.frequency.exponentialRampToValueAtTime(130,t+0.24);
  f.type='lowpass'; f.frequency.value=600; g.gain.setValueAtTime(0.0001,t+0.08); g.gain.linearRampToValueAtTime(0.1*k,t+0.1); g.gain.exponentialRampToValueAtTime(0.0001,t+0.3); o.connect(f).connect(g).connect(sfx); o.start(t+0.08); o.stop(t+0.32); }

// ───────── 잔금 그물: 껍질 좌표(반지름 1). 시작점에서 안쪽으로, 가장자리에서 가장자리로 번진다
function crackNet(a0){ const C=[]; let id=0;
  function grow(x,y,dir,len,depth,start,w){ const pts=[[x,y]], seg=0.07+Math.random()*0.04; let L=0; const me={pts,start,spd:rnd(2.2,3.6)-depth*0.4,w,len:0,lens:[0],shown:0,tip:0};
    for(let i=0;i<40&&L<len;i++){ dir+=rnd(-0.5,0.5); const nx=x+Math.cos(dir)*seg, ny=y+Math.sin(dir)*seg, m=Math.hypot(nx,ny); if(m>0.97){ x=nx*0.97/m; y=ny*0.97/m; L+=seg; pts.push([x,y]); me.lens.push(L); break; }
      x=nx; y=ny; L+=seg; pts.push([x,y]); me.lens.push(L);
      if(depth<3&&Math.random()<0.22) grow(x,y,dir+(Math.random()<0.5?1:-1)*rnd(0.7,1.3),len*rnd(0.25,0.5),depth+1,start+L/me.spd,w*0.7); }
    me.len=L; C.push(me); }
  grow(Math.cos(a0)*0.97,Math.sin(a0)*0.97,a0+Math.PI+rnd(-0.3,0.3),rnd(1.2,1.6),0,0,2.2);
  for(let k=0;k<4;k++){ const a=a0+rnd(1,5.3), st=0.06+k*0.075+rnd(0,0.05); grow(Math.cos(a)*0.97,Math.sin(a)*0.97,a+Math.PI+rnd(-0.7,0.7),rnd(0.5,1.1),1,st,1.6); }
  return C; }

// ───────── 톡 치면 시작. 더 치면 더 빨리 번진다
startSelfBurst=function(){ const b=ball; if(b.crumb){ b.crumb.t+=0.12; sndCrackle(6,0.05,1); vib(6); b.sq=Math.max(b.sq,0.25); return; }
  const a=Math.atan2(-1,(Math.random()-0.5))-b.ang; b.crumb={t:0,net:crackNet(a),flakes:0}; b.breakT=-1; setFace('shock',0.6); say('strain',true); b.sq=0.3; sndCrackle(8,0.06,1); vib(8); };
function crumbPt(b,p){ const c=Math.cos(b.ang), s=Math.sin(b.ang), x=p[0]*b.r, y=p[1]*b.r; return [b.x+x*c-y*s, b.y+x*s+y*c]; }
function flake(x,y,vx,vy,sz){ const q=sz||rnd(2.5,5), k=rnd(0.4,1); shards.push({mine:true,pts:[[-q,-q*0.4*k],[q*0.8,-q*0.5],[q,q*0.3],[-q*0.6,q*0.5*k]],x,y,vx,vy,ang:rnd(TAU),va:rnd(-14,14),life:rnd(1.6,2.6),col:pick(WAXC),alpha:0.95,rest:false,rad:q*0.6}); if(shards.length>320) shards.splice(0,shards.length-320); }
stepSelfBurst=function(dt){ const b=ball, C=b.crumb; if(!C) return; if(state!=='shell'){ b.crumb=null; return; }
  C.t+=dt; let grew=0; b.vx*=1-2.2*dt;
  for(const c of C.net){ const want=clamp((C.t-c.start)*c.spd,0,c.len); if(want>c.shown){ grew+=want-c.shown; c.shown=want;
      // 금 끝에서 부스러기가 들려 떨어진다
      if(want-c.tip>0.22){ c.tip=want; let i=1; while(i<c.lens.length-1&&c.lens[i]<want) i++; const w=crumbPt(b,c.pts[i]); flake(w[0],w[1],rnd(-50,50)+b.vx*0.3,-rnd(10,90)+b.vy*0.2); C.flakes++; } } }
  CRB.tick-=dt; if(grew>0&&CRB.tick<=0){ CRB.tick=0.016+Math.random()*0.03; sndWaxTick(Math.min(1.4,0.6+grew*14)); if(Math.random()<0.35) vib(3+((Math.random()*4)|0)); b.sq=Math.max(b.sq,Math.min(0.12,grew*2)); }
  if(C.t>=CRB.split) burstShell(false); };

// ───────── 마지막: 껍질이 잔금을 따라 조각조각 벗겨져 떨어지고, 속살이 출렁 드러난다
function crumbleFinal(b){ const r=b.r, n=8+((Math.random()*3)|0), A=[]; for(let k=0;k<n;k++) A.push(k/n*TAU+rnd(-0.18,0.18)+b.ang);
  for(let k=0;k<n;k++){ const a0=A[k], a1=A[(k+1)%n]+(k===n-1?TAU:0), am=(a0+a1)/2, ri=r*rnd(0.72,0.8), P=[];
    for(let j=0;j<=4;j++){ const a=a0+(a1-a0)*j/4; P.push([Math.cos(a)*r,Math.sin(a)*r]); } for(let j=4;j>=0;j--){ const a=a0+(a1-a0)*j/4; P.push([Math.cos(a)*ri*(1+rnd(-0.05,0.05)),Math.sin(a)*ri*(1+rnd(-0.05,0.05))]); }
    let mx=0,my=0; for(const p of P){ mx+=p[0]; my+=p[1]; } mx/=P.length; my/=P.length;
    const up=Math.sin(am)<0, sp=rnd(50,130);
    shards.push({mine:true,pts:P.map(p=>[p[0]-mx,p[1]-my]),x:b.x+mx,y:b.y+my,vx:Math.cos(am)*sp+b.vx*0.35,vy:Math.sin(am)*sp*(up?0.6:0.3)-rnd(20,90)+b.vy*0.25,ang:0,va:rnd(-3.5,3.5),life:rnd(2.6,3.6),col:pick(WAXC),alpha:0.97,rest:false,rad:Math.max(5,r*0.22)}); }
  for(let k=0;k<14;k++){ const a=rnd(TAU), rr=r*rnd(0.75,1); flake(b.x+Math.cos(a)*rr,b.y+Math.sin(a)*rr,Math.cos(a)*rnd(20,90)+b.vx*0.3,-rnd(30,140)); }
  puff(b.x,b.y,10,'rgba(255,250,240,.55)',80,0.6,4,60);
  sndPeel(1); vib([8,14,6,10,12,18,20]); shake=Math.max(shake,2.5); stop(0.04); setFace('happy',1.2);
  setTimeout(()=>say('hehe'),260); }
function crumbToward(b,o){ const dx=o.x-b.x, dy=o.y-b.y, d=Math.hypot(dx,dy)||1; for(let k=0;k<2;k++) flake(b.x+dx/d*b.r,b.y+dy/d*b.r,dx/d*rnd(320,460),dy/d*rnd(320,460)-120,rnd(3,5)); }

function drawCrumb(b,r){ const C=b.crumb; if(!C) return; ctx.lineCap='round'; ctx.lineJoin='round';
  for(const pass of [0,1,2]) for(const c of C.net){ if(c.shown<=0) continue; ctx.beginPath(); ctx.moveTo(c.pts[0][0]*r,c.pts[0][1]*r);
      for(let i=1;i<c.pts.length;i++){ if(c.lens[i]<=c.shown) ctx.lineTo(c.pts[i][0]*r,c.pts[i][1]*r); else { const f=(c.shown-c.lens[i-1])/(c.lens[i]-c.lens[i-1]); ctx.lineTo((c.pts[i-1][0]+(c.pts[i][0]-c.pts[i-1][0])*f)*r,(c.pts[i-1][1]+(c.pts[i][1]-c.pts[i-1][1])*f)*r); break; } }
      if(pass===0){ ctx.strokeStyle='rgba(120,92,60,.28)'; ctx.lineWidth=c.w+1.6; ctx.stroke(); }
      else if(pass===1){ ctx.strokeStyle=SKIN.crack; ctx.lineWidth=c.w; ctx.stroke(); }
      else { ctx.save(); ctx.translate(-0.8,-0.8); ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=0.9; ctx.stroke(); ctx.restore(); } }
  // 금이 많이 간 쪽의 가장자리가 살짝 들린다
  const k=clamp(C.t/CRB.split,0,1); if(k>0.55){ ctx.strokeStyle='rgba(255,255,255,'+((k-0.55)*1.6)+')'; ctx.lineWidth=2; for(const c of C.net){ if(c.shown<c.len*0.8) continue; const p=c.pts[c.pts.length-1]; ctx.beginPath(); ctx.arc(p[0]*r*0.98,p[1]*r*0.98,r*0.09,0,TAU); ctx.stroke(); } } }

// ───────── 처음 갇혀 있던 큰 왁스 덩어리도 같은 방식으로: 잔금이 번지고 조각이 떨어진다
const TRAP_T=1.05;
stepTrapBreak=function(dt){ if(trap.t<0) return; trap.t+=dt; const o={x:ball.x,y:ball.y,w:130,h:140,cr:trap.cr};
  trap.k=trap.k||0; const due=Math.floor(trap.t/0.095); while(trap.k<due&&trap.k<10){ const ix=ball.x+rnd(-58,58), iy=ball.y+rnd(-64,64); addCrack(o,ix,iy); trap.pop=1.025; sndCrackle(7,0.09,1.1); vib(4+trap.k);
      for(let q=0;q<2+(trap.k>>1);q++) flake(ix+rnd(-10,10),iy+rnd(-10,10),rnd(-60,60),-rnd(20,110)); trap.k++; }
  CRB.tick-=dt; if(CRB.tick<=0){ CRB.tick=0.03+Math.random()*0.05; sndWaxTick(0.7); }
  trap.pop+=(1-trap.pop)*Math.min(1,dt*10);
  if(trap.t>=TRAP_T){ trap.t=-1; breakOut(); } };
function crumbleBlock(o){ const nx=4, ny=4, cw=o.w/nx, ch=o.h/ny;
  for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const x0=-o.w/2+i*cw, y0=-o.h/2+j*ch, P=[[x0+rnd(0,4),y0+rnd(0,4)],[x0+cw+rnd(-4,0),y0+rnd(0,5)],[x0+cw+rnd(-5,0),y0+ch+rnd(-4,0)],[x0+rnd(0,5),y0+ch+rnd(-4,0)]];
    let mx=0,my=0; for(const p of P){ mx+=p[0]; my+=p[1]; } mx/=4; my/=4; const side=Math.sign(mx)||1;
    shards.push({pts:P.map(p=>[p[0]-mx,p[1]-my]),x:o.x+mx,y:o.y+my,vx:side*rnd(30,120)+mx*0.6,vy:-rnd(40,160)+my*0.4,ang:0,va:rnd(-4,4),life:rnd(2.8,3.8),col:pick(['#efe4d4','#f3e9da','#eadfcd']),alpha:0.98,rest:false,rad:12}); }
  for(let k=0;k<24;k++) flake(o.x+rnd(-o.w/2,o.w/2),o.y+rnd(-o.h/2,o.h/2),rnd(-110,110),-rnd(40,200),rnd(3,6));
  puff(o.x,o.y,14,'rgba(255,250,240,.55)',110,0.7,5,60); }
{ const _ts=toShell; toShell=function(...a){ ball.crumb=null; return _ts(...a); }; }
