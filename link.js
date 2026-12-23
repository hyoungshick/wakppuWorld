// ════════ 밟는 것과 움직이는 것을 잇는다: 누른 힘이 흘러가 저쪽을 밀어 올리는 것이 보인다 ════════
// 승강기  밟으면 발판이 눌리고 → 볼록한 힘이 줄기를 타고 내려갔다가 → 되돌아 올라오며 발판을 밀어 올린다
// 저울과 문  밟으면 연꽃이 눌리고 → 땅 위로 이어진 뿌리에 수액이 차오르며 흘러가 → 문 밑에 닿으면 줄기 두 개가 자라 문을 들어 올린다
//            무게가 모자라면 수액이 모자란 만큼만 차고 문은 들썩이기만 한다(얼마나 더 커야 하는지 보인다)
'use strict';
// ───── 승강기 발판의 움직임(값은 stepPlats가 채운다)
function liftFeel(k,rd,dt){ const cx=k.x+k.w/2, b=rd[0], on=!!b, P=k.pulse||(k.pulse=[]);
  if(on&&!k.fOn){ k.sqv=(k.sqv||0)+3+Math.min(3,Math.abs(k.hitV||0)/260); P.push({q:0,v:900,up:false}); sndSquish(0.5); vib(8);
    for(let i=0;i<8;i++) parts.push({x:cx+rnd(-k.w*0.5,k.w*0.5),y:k.y+4,vx:rnd(-90,90),vy:rnd(-130,-30),life:0.5,max:0.5,col:MAT[matW()].top,size:rnd(3,6),g:500}); }
  const rise=k.dy<-0.5; if(rise&&!k.fUp){ k.sqv=(k.sqv||0)-4.5; if(AC){ const q=AC.currentTime; tone(q,0.4,'sine',210,520,0.08); } }
  if(!rise&&k.fUp) k.sqv=(k.sqv||0)+3.4; if(rise){ k.pt=(k.pt||0)-dt; if(k.pt<=0){ k.pt=0.16; P.push({q:430,v:-1000,up:true}); } } else k.pt=0;
  k.fOn=on; k.fUp=rise; for(let i=P.length-1;i>=0;i--){ const p=P[i]; p.q+=p.v*dt; if(p.q>460||p.q<-10){ if(p.up&&p.q<-10) k.sqv=(k.sqv||0)-0.5; P.splice(i,1); } }
  k.sqv=(k.sqv||0)+((0-(k.sqz||0))*240-(k.sqv||0)*12)*dt; k.sqz=clamp((k.sqz||0)+k.sqv*dt,-0.35,0.35);
  const tt=on?clamp((b.x-cx)/k.w,-0.5,0.5)*0.09:0; k.tv=(k.tv||0)+((tt-(k.tl||0))*130-(k.tv||0)*9)*dt; k.tl=(k.tl||0)+k.tv*dt; k.lag=(k.lag||0)+(clamp(k.dy/Math.max(dt,0.001)/330,-1,1)-(k.lag||0))*Math.min(1,dt*7); }
function liftBulge(k,q){ let w=0; for(const p of k.pulse||[]) { const u=(q-p.q)/24; w+=13*Math.exp(-u*u); } return w; }

// ───── 저울에서 문까지 이어진 뿌리
function rootPath(s){ if(s.root) return s.root; const a=s.x+58, b=s.gate.x+s.gate.w/2, P=[]; for(let x=a;x<=b;x+=16) P.push(x); P.push(b); return s.root=P; }
const rootY=(s,x)=>gY(x)+9+4*Math.sin(x*0.031);
function stepLink(s,on,sz,dt){ const full=s.open?1:on?Math.min(0.9,0.9*sz/s.need):0; if(s.open) s.flow=Math.min(1,(s.flow||0)+dt/0.34); else s.flow=(s.flow||0)+(full-(s.flow||0))*Math.min(1,dt*(on?5:2.2));
  if(on&&!s.fOn){ s.beat=0; sndSquish(0.6); } s.fOn=on; s.beat=(s.beat||0)+dt;
  if(s.open&&s.flow>=1){ if(!s.lift){ s.lift=true; s.gv=0; shake=Math.max(shake,5); sndSquish(0.9); const gx=s.gate.x+s.gate.w/2, gy=gY(gx); for(let i=0;i<18;i++) parts.push({x:gx+rnd(-34,34),y:gy-4,vx:rnd(-190,190),vy:rnd(-380,-90),life:0.8,max:0.8,col:pick(['#a8e88a','#ffd36e','#ffb3cf']),size:rnd(4,8),g:900}); if(AC){ const q=AC.currentTime; [0,4,7].forEach((n,i)=>bell(n,q+i*0.09,0.1)); } }
    const left=s.gate.y-(s.gy0-620); if(left>0.5){ s.gv=Math.min(820,(s.gv||0)+2600*dt,Math.sqrt(2*1500*left)+14); s.gate.y=Math.max(s.gy0-620,s.gate.y-s.gv*dt); } else s.gv=0; }
  s.swing=(s.swing||0)+(((s.gv||0)/820-(s.swing||0)))*Math.min(1,dt*6); }
function drawRoot(s){ const P=rootPath(s), n=P.length, fl=s.flow||0, f=focus(), near=clamp(1.5-Math.abs(f.x-(P[0]+P[n-1])/2)/900,0,1); if(near<=0) return; const L=P[n-1]-P[0], head=P[0]+L*fl, idle=!s.open&&fl<0.03;
  const thick=x=>{ let w=9; if(x<head) w+=3+3.4*Math.max(0,Math.sin((x-T*430)*0.045)); const u=(x-head)/22; if(fl>0.02&&fl<1) w+=11*Math.exp(-u*u); return w; };
  const band=(grow,c)=>{ ctx.fillStyle=c; ctx.beginPath(); for(let i=0;i<n;i++) ctx.lineTo(P[i],rootY(s,P[i])-thick(P[i])/2-grow); for(let i=n-1;i>=0;i--) ctx.lineTo(P[i],rootY(s,P[i])+thick(P[i])/2+grow); ctx.closePath(); ctx.fill(); };
  ctx.save(); band(2,'rgba(30,92,70,.55)'); band(0,'#5fb583'); if(fl>0.02){ ctx.save(); ctx.beginPath(); ctx.rect(P[0]-10,-9e3,Math.max(0,head-P[0])+16,2e4); ctx.clip(); band(-1.5,'#ffe08a'); ctx.restore(); glowAt(head,rootY(s,head),46,30,'255,226,130',s.open&&fl>=1?0:0.8); }
  for(let i=0,x=P[0]+44;x<P[n-1]-30;x+=88,i++){ const lit=x<head, r=(i%2?-0.5:-2.6)+(lit?(i%2?-0.45:0.45)+0.12*Math.sin(T*9+i):0.05*Math.sin(T*2+i)); leafAt(x,rootY(s,x)-3,lit?27:19,lit?10:7,r,lit?'#b8f08a':'#6fcf86'); }
  if(idle) for(let i=0;i<3;i++){ const u=(T*0.32+i/3)%1, x=P[0]+L*u; ctx.fillStyle='rgba(255,240,180,'+0.75*Math.sin(u*Math.PI)*near+')'; ctx.beginPath(); ctx.arc(x,rootY(s,x),3.6,0,TAU); ctx.fill(); }
  ctx.restore(); }
// 문을 들어 올리는 두 줄기: 땅에서 자라 문 밑을 받친다
function drawGateStems(s){ const g=s.gate, gx=g.x+g.w/2, y0=gY(gx)+8, y1=g.y+g.h-26, H1=y0-y1; if(!s.lift||H1<4) return; for(const d of [-1,1]){ const sw=(s.swing||0)*14*d+Math.sin(T*1.6+d)*3, bx=gx+d*30, mx=gx+d*(46+H1*0.05)+sw; ctx.lineCap='round'; for(const [c,w] of [['#2f8a63',15],['#69c784',11],['rgba(255,255,255,.35)',3]]){ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(bx,y0); ctx.quadraticCurveTo(mx,(y0+y1)/2,gx+d*12,y1); ctx.stroke(); }
    for(let i=1;i<6;i++){ const u=i/6*0.9, v=1-u, x=v*v*bx+2*u*v*mx+u*u*(gx+d*12), y=v*v*y0+2*u*v*(y0+y1)/2+u*u*y1; if(H1>i*80) leafAt(x+d*4,y,Math.min(34,(H1-i*80)*0.4),11,d>0?-0.4+(s.swing||0)*0.8:Math.PI+0.4-(s.swing||0)*0.8,'#8fe08a'); }
    for(let i=0;i<2;i++){ const u=(T*1.5+i/2)%1; if((s.swing||0)>0.1){ const v=1-u, x=v*v*bx+2*u*v*mx+u*u*(gx+d*12), y=v*v*y0+u*v*(y0+y1)+u*u*y1; ctx.fillStyle='rgba(255,224,138,.9)'; ctx.beginPath(); ctx.ellipse(x,y,9,14,0,0,TAU); ctx.fill(); } } } }
// 저울과 문에 똑같이 핀 연꽃: 수액이 차는 만큼 함께 벌어진다
function lotus(x,y,k,r){ ctx.save(); ctx.translate(x,y); for(let i=0;i<7;i++){ const a=-Math.PI/2+(i-3)*(0.12+0.34*k); ctx.fillStyle=i%2?'#ffb3cf':'#ff8fb8'; ctx.beginPath(); ctx.ellipse(Math.cos(a)*r*0.62,Math.sin(a)*r*0.62,r*0.62,r*0.26,a,0,TAU); ctx.fill(); } ctx.fillStyle='#ffe58a'; ctx.beginPath(); ctx.arc(0,-r*0.12,r*(0.12+0.14*k),0,TAU); ctx.fill(); ctx.restore(); if(k>0.1) glowAt(x,y-r*0.4,r*1.5,r*1.3,'255,214,150',0.5*k); }
