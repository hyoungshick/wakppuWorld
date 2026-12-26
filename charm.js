// ════════ 친구마다 다른 생김새와 버릇: 윤곽만 봐도 누구인지 안다. 쉬면 하품하고, 재채기하고, 춤춘다 ════════
// 초롱   머리에 새싹 줄기와 흔들리는 작은 등불 / 흥얼흥얼, 멀리 살펴보기
// 반짝이 용수철 위의 큰 별과 뒤로 날리는 노란 목도리 / 짠 하고 포즈, 껍질 닦기
// 또르   이마에 질끈 묶은 띠, 크고 두툼한 주먹과 발 / 힘주기, 느릿느릿 흔들흔들
// 쫀득이 축 늘어졌다가 떨어질 때 솟는 긴 귀 / 덜덜 떨기, 재채기
// 무지개 구름 머리와 파닥이는 작은 날개, 발 대신 구름 / 콧방울 불며 졸다 깜짝, 둥실 한 바퀴
// 보이는 것과 들리는 것만 다룬다. 판정은 그대로 원이다.
'use strict';
const PART={a:0,va:0,l:0,vl:0,tw:0};
const LIMB={wakppu:[1,1],sparkle:[0.9,0.95],torr:[1.55,1.4],chewy:[1.05,1.15],rainbow:[0.8,0]};   // [손, 발] 크기. 0이면 구름
const IDL={act:'',t:0,d:1,next:3.2,n:0,mouth:0,k:0,lean:0,hands:null,said:0,eye:''};
loadLevel=(function(_l){ return function(){ Object.assign(PART,{a:0,va:0,l:0,vl:0,tw:0}); Object.assign(IDL,{act:'',t:0,d:1,next:3.2,n:0,mouth:0,k:0,lean:0,hands:null,said:0,eye:''}); return _l.apply(this,arguments); }; })(loadLevel);
// 머리 장식은 몸을 늦게 따라온다: 달리면 뒤로 눕고, 떨어지면 위로 솟고, 멈추면 앞으로 한 번 흔들린다
function stepParts2(dt){ const f=focus(), ta=clamp(-(f.vx||0)/780,-1.1,1.1), tl=(f.on||f.gT<0.06)?0:clamp((f.vy||0)/900,-1,1), soft=COMPID==='chewy'?[95,6.5]:COMPID==='torr'?[210,15]:[150,8.5];
  PART.va+=((ta-PART.a)*soft[0]-PART.va*soft[1])*dt; PART.a=clamp(PART.a+PART.va*dt,-1.5,1.5); PART.vl+=((tl-PART.l)*soft[0]-PART.vl*soft[1])*dt; PART.l=clamp(PART.l+PART.vl*dt,-1.3,1.3); }
const pInk=()=>skinInk(0.75);
function pFill(c,lw){ ctx.fillStyle=c; ctx.fill(); ctx.strokeStyle=pInk(); ctx.lineWidth=lw; ctx.stroke(); }
// 껍질 뒤에 그리는 것
function charBack(r,f){ const id=COMPID, lw=Math.max(1.4,r*0.045), a=PART.a, l=PART.l; ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  if(id==='sparkle'){ // 목도리 두 가닥
    const d=(f.vx||0)<-40?1:(f.vx||0)>40?-1:(PART.tw||-1); PART.tw=d; const sp=clamp(Math.abs(f.vx||0)/700,0,1); for(const s of [1,0]){ const L=r*(1.05+s*0.25)*(0.72+0.5*sp), y0=r*(0.42+s*0.1), hang=(1-sp)*r*0.62+l*-r*0.5; ctx.beginPath(); const P=[]; for(let i=0;i<=8;i++){ const u=i/8, w=Math.sin(T*(6+sp*9)-u*4.2+s)*r*0.09*u*(0.5+sp); P.push([d*(r*0.72+L*u),y0+hang*u*u+w]); }
      P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]-r*0.1*(1-i/14)):ctx.moveTo(p[0],p[1]-r*0.1)); for(let i=8;i>=0;i--) ctx.lineTo(P[i][0],P[i][1]+r*0.1*(1+i/16)); ctx.closePath(); pFill(s?'#f2a93a':'#ffc94d',lw); } }
  else if(id==='chewy'){ // 긴 귀 둘: 마디 하나로 접힌다
    const cv=clamp(CHR.cover*1.6,0,1); for(const s of [-1,1]){ ctx.save(); ctx.translate(s*r*0.36,-r*0.82); const up=clamp(l*1.15,-0.5,1.1), base=s*(0.5-0.42*up)+a*0.55+s*cv*0.5; ctx.rotate(base); const L=r*0.62, bend=clamp(s*(1.35-1.5*Math.max(0,up))+a*0.7+s*0.12*Math.sin(T*2.2+s)+s*cv*0.9,-2.4,2.4), ex=Math.sin(bend*0.72)*L*0.95, ey=-L-Math.cos(bend*0.72)*L*0.75;
      ctx.beginPath(); ctx.moveTo(-r*0.15,0); ctx.quadraticCurveTo(-r*0.23,-L*0.95,ex-r*0.12*Math.cos(bend),ey-r*0.1); ctx.quadraticCurveTo(ex+r*0.12,ey-r*0.12,ex+r*0.15,ey+r*0.05); ctx.quadraticCurveTo(r*0.25,-L*0.75,r*0.15,0); ctx.closePath(); pFill(SKIN.g[1],lw);
      ctx.strokeStyle='#ff9db5'; ctx.lineWidth=r*0.1; ctx.beginPath(); ctx.moveTo(0,-r*0.12); ctx.quadraticCurveTo(r*0.01,-L*0.8,ex*0.72,ey*0.93); ctx.stroke(); ctx.restore(); } }
  else if(id==='rainbow'){ tailDraw(r,f,lw);   // 무지개 꼬리(fly.js): 공격하는 자리
    const g=ball.glide&&f===ball, fast=g?26:(f.on||f.gT<0.06)?3.2:15, fl=Math.sin(T*fast)*(g?0.7:0.42)-0.25; for(const s of [-1,1]){ ctx.save(); ctx.translate(s*r*0.88,-r*0.12); ctx.scale(s,1); ctx.rotate(-0.35+fl*0.8); ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(r*0.28,-r*0.62,r*0.78,-r*0.42); ctx.quadraticCurveTo(r*0.72,-r*0.14,r*0.52,-r*0.1); ctx.quadraticCurveTo(r*0.5,r*0.1,r*0.28,r*0.08); ctx.quadraticCurveTo(r*0.16,r*0.2,0,r*0.14); ctx.closePath(); pFill('#fffaff',lw); ctx.restore(); } }
  else if(id==='torr'){ // 뒤통수 매듭에서 날리는 띠
    const d=(f.vx||0)<-40?1:(f.vx||0)>40?-1:(PART.tw||-1); PART.tw=d; const sp=clamp(Math.abs(f.vx||0)/700,0,1); for(const s of [0,1]){ ctx.beginPath(); const x0=d*r*0.86, y0=-r*0.42, L=r*(0.62+s*0.12); const tx=x0+d*L*(0.55+0.45*sp), ty=y0+r*(0.42+s*0.16)*(1-sp)-l*r*0.35+Math.sin(T*(7+sp*8)+s*1.4)*r*0.06; ctx.moveTo(x0,y0-r*0.07); ctx.quadraticCurveTo((x0+tx)/2,y0-r*0.12,tx,ty-r*0.08); ctx.lineTo(tx+d*r*0.02,ty+r*0.1); ctx.quadraticCurveTo((x0+tx)/2,y0+r*0.1,x0,y0+r*0.08); ctx.closePath(); pFill('#4d74b8',lw); } }
  ctx.restore(); }
// 껍질 앞, 머리 위에 그리는 것
function charTop(r,dim){ const id=COMPID, lw=Math.max(1.4,r*0.045), a=PART.a, l=PART.l; ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  if(id==='torr'){ // 이마 띠
    ctx.beginPath(); ctx.moveTo(-r*0.9,-r*0.44); ctx.quadraticCurveTo(0,-r*0.76,r*0.9,-r*0.44); ctx.lineTo(r*0.965,-r*0.24); ctx.quadraticCurveTo(0,-r*0.54,-r*0.965,-r*0.24); ctx.closePath(); pFill('#5f88cf',lw); ctx.save(); ctx.translate(0,-r*0.545); embPath('pound',r*0.105); ctx.fillStyle='#fff'; ctx.fill(); ctx.restore();
    const d=PART.tw||-1; ctx.beginPath(); ctx.arc(d*r*0.93,-r*0.35,r*0.1,0,TAU); pFill('#5f88cf',lw); }
  else if(id==='sparkle'){ // 용수철과 별
    const h=r*(0.42+0.1*l), tx=a*r*0.34, ty=-r*0.98-h; ctx.strokeStyle='#d99a2b'; ctx.lineWidth=r*0.05; ctx.beginPath(); for(let i=0;i<=14;i++){ const u=i/14; ctx.lineTo(tx*u*u+Math.sin(u*TAU*2.5)*r*0.075*(1-u*0.4),-r*0.98-h*u); } ctx.stroke(); ctx.translate(tx,ty-r*0.16); ctx.rotate(a*0.6+Math.sin(T*2.4)*0.08); embPath('star',r*0.33); pFill('#ffd042',lw*1.1); ctx.fillStyle='rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-r*0.08,-r*0.09,r*0.07,r*0.04,-0.6,0,TAU); ctx.fill();
    const tw=Math.max(0,Math.sin(T*2.1)); if(tw>0.7){ ctx.strokeStyle='rgba(255,255,255,'+(tw-0.7)*3+')'; ctx.lineWidth=r*0.035; const q=r*0.2; ctx.beginPath(); ctx.moveTo(r*0.26-q,-r*0.24); ctx.lineTo(r*0.26+q,-r*0.24); ctx.moveTo(r*0.26,-r*0.24-q); ctx.lineTo(r*0.26,-r*0.24+q); ctx.stroke(); } }
  else if(id==='chewy'){ // 한쪽 귀 밑의 작은 하트 핀
    ctx.translate(r*0.42,-r*0.88); ctx.rotate(0.3+a*0.2); embPath('heart',r*0.17); pFill('#ff7d9c',lw*0.9); }
  else if(id==='rainbow'){ // 구름 머리와 무지개
    ctx.translate(a*r*0.1,-r*(1+0.05*Math.sin(T*2.2))); ['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff'].forEach((c,i)=>{ ctx.strokeStyle=c; ctx.lineWidth=r*0.075; ctx.beginPath(); ctx.arc(0,r*0.02,r*(0.44-i*0.07),Math.PI,0); ctx.stroke(); });
    ctx.beginPath(); for(const [x,y,q] of [[-0.42,0.02,0.15],[-0.22,-0.05,0.17],[0.02,0.02,0.16],[0.24,-0.04,0.17],[0.43,0.03,0.14]]){ ctx.moveTo(x*r+q*r,y*r); ctx.arc(x*r,y*r,q*r,0,TAU); } ctx.strokeStyle=pInk(); ctx.lineWidth=lw*2; ctx.stroke(); ctx.fillStyle='#fffdff'; ctx.fill(); }
  else { // 초롱: 새싹 줄기 끝에 등불
    const tx=a*r*0.3+r*0.2, ty=-r*(1.42-0.06*l); ctx.strokeStyle='#3f9c7c'; ctx.lineWidth=r*0.075; ctx.beginPath(); ctx.moveTo(0,-r*0.97); ctx.quadraticCurveTo(-r*0.08+a*r*0.05,-r*1.3,tx,ty); ctx.stroke();
    for(const s of [-1,1]){ ctx.save(); ctx.translate(-r*0.01,-r*1.1); ctx.rotate(s*(0.95-0.35*l)+a*0.35); ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(-r*0.15,-r*0.2,0,-r*0.4); ctx.quadraticCurveTo(r*0.15,-r*0.2,0,0); pFill('#7fd9a8',lw*0.8); ctx.restore(); }
    const sw=a*0.7+Math.sin(T*2.2)*0.12; ctx.translate(tx,ty); ctx.rotate(sw); ctx.strokeStyle=pInk(); ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,r*0.09); ctx.stroke(); if(!dim) glowAt(0,r*0.25,r*0.42,r*0.42,'255,214,130',0.5+0.3*PULSE+0.4*CHR.glow); ctx.translate(0,r*0.26); embPath('lantern',r*0.18); pFill(dim?'#cfd8d2':'#ffd98a',lw); }
  ctx.restore(); }
heroBack=(function(_h){ return function(b,r){ if(!titleOn){ charBack(r,b); } return _h.apply(this,arguments); }; })(heroBack);
heroBackDrop=(function(_h){ return function(q,cx,cy,R){ if(!titleOn&&q===focus()){ ctx.save(); ctx.translate(cx,cy); charBack(R*0.98,q); ctx.restore(); } return _h.apply(this,arguments); }; })(heroBackDrop);
drawDrop=(function(_d){ return function(q){ const r=_d.apply(this,arguments); if(!titleOn&&q===focus()&&state==='flesh'){ const R=q.r, cy=q.y+R*(1-q.flat); ctx.save(); ctx.translate(q.x,cy+R*(1-q.flat)*0.9); charTop(R*0.95,COMPID==='wakppu'&&MEND.used); ctx.restore(); } return r; }; })(drawDrop);
heroFeet=(function(_f){ return function(b,r,on,y0){ if(COMPID!=='rainbow') { const k=LIMB[COMPID][1], n=heroNub; if(k===1) return _f.apply(this,arguments); heroNub=(x,y,w,h,a)=>n(x,y,w*k,h*k,a); try{ return _f.apply(this,arguments); } finally{ heroNub=n; } }
  // 무지개는 작은 구름을 타고 있다
  const lw=Math.max(1.4,r*0.045), sp=clamp(Math.abs(b.vx||0)/700,0,1), y=y0+r*0.02+Math.sin(T*2.6)*r*0.03, d=(b.vx||0)<0?-1:1; ctx.save(); ctx.beginPath(); for(const [x,yy,q] of [[-0.5,0.03,0.15],[-0.25,-0.03,0.2],[0.05,0,0.22],[0.33,-0.02,0.18],[0.55,0.04,0.12]]){ const X=x*r-d*sp*r*0.18*(x*d<0?1.6:0.4); ctx.moveTo(X+q*r,y+yy*r); ctx.arc(X,y+yy*r,q*r,0,TAU); } ctx.strokeStyle=pInk(); ctx.lineWidth=lw*2; ctx.stroke(); ctx.fillStyle='#fffdff'; ctx.fill(); ctx.restore(); }; })(heroFeet);

// ───────── 쉴 때의 몸짓 [길이(초)]. 손: [[왼x,왼y],[오른x,오른y]], k: 눌림(+)과 늘어남(-), lean: 기울기, mouth: 입 벌림
const YAWN={wakppu:2.1,sparkle:1.7,torr:3,chewy:1.5,rainbow:2.8};
const ACTS={wakppu:['hum','look','yawn'],sparkle:['pose','polish','yawn'],torr:['flex','rock','yawn'],chewy:['shiver','sneeze','yawn'],rainbow:['doze','drift','yawn']};
const ACT_D={hum:2.6,look:2,pose:1.3,polish:1.9,flex:1.8,rock:2.6,shiver:1.6,sneeze:1.9,doze:4.2,drift:1.8,teeter:0.9};
const ease=u=>u<0?0:u>1?1:u*u*(3-2*u), hump=(u,a,b,c,d)=>ease((u-a)/(b-a))*(1-ease((u-c)/(d-c)));
const POSE={
  yawn:u=>{ const m=hump(u,0.12,0.42,0.68,0.88), s=hump(u,0.02,0.4,0.7,0.95), q=m*Math.sin(T*31)*0.012; const cover=COMPID==='sparkle'||COMPID==='chewy'; return {mouth:2.35*m, k:-0.1*s+0.07*hump(u,0.8,0.88,0.92,1)+q, lean:0.1*s*(COMPID==='torr'?1.4:1), eye:u>0.1&&u<0.93?'sleep':'', hands:cover?[[-1.0,0.25+0.1*s],[1.0-0.02*s,0.2-0.72*s]]:[[-0.94-0.1*s,0.2-1.05*s],[0.94+0.1*s,0.2-1.05*s]]}; },
  hum:u=>({lean:0.13*Math.sin(u*TAU*2.5)*hump(u,0,0.1,0.9,1), k:0.03*Math.sin(u*TAU*5), eye:'happy', mouth:0.35+0.25*Math.sin(u*TAU*5), hands:[[-1.0,0.05+0.2*Math.sin(u*TAU*5)],[1.0,0.05-0.2*Math.sin(u*TAU*5)]]}),
  look:u=>({lean:0.12*Math.sin(u*TAU), look:Math.sin(u*TAU)*1.6, k:-0.05*hump(u,0,0.2,0.8,1), hands:u<0.5?[[-1.02,0.2],[0.98,-0.6]]:[[-0.98,-0.6],[1.02,0.2]]}),
  pose:u=>({lean:-0.16*hump(u,0.25,0.45,0.85,1), k:0.1*hump(u,0,0.15,0.2,0.35)-0.08*hump(u,0.25,0.45,0.85,1), eye:u>0.3?'wink':'', hands:u<0.25?[[-0.8,0.5],[0.8,0.5]]:[[-1.0,0.35],[1.0,-0.86]]}),
  polish:u=>({lean:0.05*Math.sin(u*TAU*4), eye:'proud', hands:[[-1.0,0.2],[1.03+0.05*Math.cos(u*TAU*5),-0.1+0.42*Math.sin(u*TAU*5)]]}),
  flex:u=>{ const h=hump(u,0.05,0.3,0.8,1), q=Math.sin(T*38)*0.012*h; return {k:-0.07*h+q, eye:h>0.5?'squeeze':'', hands:[[-1.12,0.2-0.85*h+q],[1.12,0.2-0.85*h-q]]}; },
  rock:u=>({lean:0.2*Math.sin(u*TAU*2)*hump(u,0,0.15,0.85,1), eye:'sleep', hands:null}),
  shiver:u=>({lean:Math.sin(T*62)*0.022, k:0.05, eye:'shy', hands:[[-0.55,0.4+Math.sin(T*55)*0.02],[0.55,0.4-Math.sin(T*55)*0.02]]}),
  sneeze:u=>{ const a=hump(u,0.05,0.2,0.24,0.32)+1.5*hump(u,0.34,0.56,0.6,0.64), b=hump(u,0.62,0.66,0.7,0.95); return {lean:0.09*a-0.2*b, k:-0.07*a+0.17*b, mouth:a>0.2?1.1*Math.min(1,a):b*0.7, eye:b>0.1?'squeeze':a>0.4?'worried':'', hands:b>0.1?[[-0.5,0.32],[0.5,0.32]]:[[-1.0,0.1],[1.0,0.1]]}; },
  doze:u=>({lean:0.12*Math.sin(u*TAU*1.5)*(u<0.8?1:0), k:u<0.8?0.04*Math.sin(u*TAU*3):-0.1*hump(u,0.8,0.84,0.88,1), eye:u<0.8?'sleep':'shock', mouth:u<0.8?0:0.9*hump(u,0.8,0.83,0.9,1), bub:u<0.8?(0.35+0.65*u)*(0.62+0.38*Math.sin(u*TAU*3-1.5)):0, hands:null}),
  drift:u=>({spin:ease(u)*TAU, hop:Math.sin(u*Math.PI), eye:'happy', hands:[[-1.0,-0.2],[1.0,-0.2]]}),
  teeter:u=>({lean:0.2*Math.sin(u*TAU*3), eye:'shock', hands:[[-1.05,-0.2+0.45*Math.sin(T*24)],[1.05,-0.2-0.45*Math.sin(T*24)]]})};
// ───────── 목소리: 친구가 원래 가진 목소리 조각을 휘어서 쓴다(하품은 길게 내려가고, 재채기 앞은 점점 올라간다)
function voBend(key,pts,vol,o){ if(!AC) return 0; o=o||{}; const own='vo_'+(COMPID==='wakppu'?'':COMPID+'_')+key, k=hasS(own)?own:'vo_'+key; if(!hasS(k)) return 0; const it=SMP[k], b=it.bufs[0], s=AC.createBufferSource(), g=AC.createGain(), f=AC.createBiquadFilter(), t=AC.currentTime+(o.at||0), D=o.dur;
  s.buffer=b; s.playbackRate.setValueAtTime(pts[0],t); pts.slice(1).forEach((p,i)=>s.playbackRate.linearRampToValueAtTime(p,t+D*(i+1)/(pts.length-1))); f.type='lowpass'; f.frequency.setValueAtTime(o.f0||5200,t); f.frequency.linearRampToValueAtTime(o.f1||5200,t+D); const v=(it.gain??1)*vol*0.62; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+D*0.12); g.gain.setValueAtTime(v,t+D*0.6); g.gain.linearRampToValueAtTime(0.0001,t+D);
  s.connect(f).connect(g).connect(sfx); s.start(t); s.stop(t+D+0.05); return D; }
function breath(at,dur,f0,f1,v){ if(!AC) return; const t=AC.currentTime+at, s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=noiseBuf; s.loop=true; f.type='bandpass'; f.Q.value=1.4; f.frequency.setValueAtTime(f0,t); f.frequency.linearRampToValueAtTime(f1,t+dur); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v,t+dur*0.7); g.gain.linearRampToValueAtTime(0.0001,t+dur); s.connect(f).connect(g).connect(sfx); s.start(t,0.2); s.stop(t+dur+0.05); }
const later=(at,fn)=>runLater(at,()=>{ if(AC&&!titleOn&&IDL.act) fn(); });
const ACT_S={
  yawn:d=>{ breath(d*0.05,d*0.34,700,1700,0.05); voBend('wow',{wakppu:[0.72,0.86,0.6,0.46],sparkle:[0.8,1.02,0.78,0.6],torr:[0.62,0.7,0.5,0.36],chewy:[0.95,1.2,1,0.8],rainbow:[0.6,0.7,0.5,0.4]}[COMPID],0.95,{at:d*0.36,dur:d*0.42,f0:4200,f1:900}); breath(d*0.72,d*0.22,1300,500,0.045); later(d*0.86,()=>{ voBend('hehe',[0.72,0.62],0.5,{dur:0.3,f1:1600}); }); },
  hum:d=>{ const L=[[2,0],[4,1],[5,2],[4,3],[7,4],[5,6]], S=d/8; for(const [n,i] of L){ const t=AC.currentTime+0.15+i*S, f=SCALE[n]*2, o=AC.createOscillator(), v=AC.createOscillator(), vg=AC.createGain(), g=AC.createGain(); o.type='sine'; o.frequency.setValueAtTime(f*0.96,t); o.frequency.linearRampToValueAtTime(f,t+0.05); v.frequency.value=6; vg.gain.value=f*0.012; v.connect(vg).connect(o.frequency); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.045,t+0.04); g.gain.linearRampToValueAtTime(0.0001,t+S*0.9); o.connect(g).connect(sfx); o.start(t); v.start(t); o.stop(t+S); v.stop(t+S); } },
  look:()=>{ sndRustle(); later(0.95,sndRustle); later(1.5,()=>voBend('hey',[0.85,1.1],0.5,{dur:0.3})); },
  pose:()=>{ later(0.32,()=>{ const t=AC.currentTime; [7,9,11].forEach((n,i)=>tuned('fx_glock',n,t+i*0.05,0.1,i===2?1:0)); say('yahoo',true); sparkle(focus().x,focus().y-focus().r*1.5,8); }); },
  polish:()=>{ for(let i=0;i<5;i++) later(0.1+i*0.36,()=>{ const t=AC.currentTime; tone(t,0.09,'sine',1500,2300,0.028); tone(t+0.1,0.09,'sine',2200,1450,0.022); }); later(1.7,()=>{ tuned('fx_glock',9,0,0.08,1); sparkle(focus().x+focus().r*0.6,focus().y-focus().r*0.5,3); }); },
  flex:()=>{ voBend('strain',[0.7,0.82,0.6],1,{at:0.2,dur:0.9}); later(0.35,sndCreak); later(1.45,()=>breath(0,0.35,1500,600,0.05)); },
  rock:d=>{ for(let i=0;i<4;i++) later(d*(0.13+i*0.25),()=>fxPlay('fx_wood',0.3,0.5+(i%2)*0.06)); },
  shiver:()=>{ for(let i=0;i<13;i++) later(0.05+i*0.11+(i%3)*0.012,()=>fxPlay('fx_tick',0.42,1.5+(i%2)*0.2)); voBend('strain',[1.2,1.32,1.18],0.5,{at:0.3,dur:0.6}); },
  sneeze:d=>{ voBend('strain',[1,1.25],0.6,{at:d*0.06,dur:0.25}); voBend('strain',[1.1,1.6],0.8,{at:d*0.36,dur:0.42}); later(d*0.63,()=>{ const t=AC.currentTime; noise(t,0.13,'bandpass',2600,0.8,0.2); noise(t+0.02,0.2,'highpass',4200,0.7,0.07); voBend('pop',[1.25,0.9],1,{dur:0.28}); const f=focus(); for(let i=0;i<7;i++) parts.push({x:f.x,y:f.y+f.r*0.2,vx:rnd(-150,150),vy:-rnd(20,150),life:0.5,max:0.5,col:'rgba(220,240,255,.9)',size:rnd(2,5),g:500}); PART.vl=9; vib(8); }); },
  doze:d=>{ for(let i=0;i<3;i++){ breath(d*(0.02+i*0.26),0.5,420,620,0.035); breath(d*(0.02+i*0.26)+0.55,0.45,900,380,0.03); } later(d*0.8,()=>{ fxPlay('fx_pop',1.3,1.2); say('wow',true); const f=focus(); puff(f.x+f.r*0.4,f.y+f.r*0.2,6,'rgba(210,235,255,.9)',120,0.35,4,0); }); },
  drift:()=>{ const t=AC.currentTime; [4,7,9,11,14].forEach((n,i)=>tuned('fx_kalimba',n,t+i*0.16,0.09)); },
  teeter:()=>{ voBend('ouch',[1.05,1.25,1,1.2],0.7,{dur:0.7}); sndRustle(); }};
function actStart(a){ IDL.act=a; IDL.t=0; IDL.d=a==='yawn'?YAWN[COMPID]:ACT_D[a]; IDL.n++; if(AC&&AC.state==='running'){ try{ ACT_S[a](IDL.d); }catch(e){ console.warn('act',e); } } }
function actEnd(){ if(IDL.act&&ball.face===IDL.eye&&IDL.eye){ ball.faceT=0; ball.face=''; } IDL.act=''; IDL.mouth=IDL.k=IDL.lean=IDL.spin=0; IDL.hands=null; IDL.eye=''; IDL.bub=0; IDL.hop=0; }
function pitEdge(f){ for(const p of PITS) if((Math.abs(f.x-p.a)<f.r*1.5&&f.x<p.a+4)||(Math.abs(f.x-p.b)<f.r*1.5&&f.x>p.b-4)) return true; return false; }
function stepIdle(dt){ const f=focus(), ok=(state==='shell'||state==='flesh')&&!stage.cleared&&!press&&!ball.crumb&&CHR.still>0&&!(MECH.captured)&&!(LV.boss&&MECH.boss&&!MECH.boss.dead);
  if(!ok){ if(IDL.act) actEnd(); IDL.next=3.2; IDL.n=0; return; }
  if(!IDL.act){ if(CHR.still>0.35&&IDL.next<90&&pitEdge(f)&&!IDL.teet){ IDL.teet=true; actStart('teeter'); } else if(CHR.still>IDL.next){ const L=ACTS[COMPID]; actStart(CHR.still>13&&IDL.n%2?'yawn':L[IDL.n%L.length]); } return; }
  IDL.t+=dt; const u=IDL.t/IDL.d; if(u>=1){ const a=IDL.act; actEnd(); IDL.next=CHR.still+(a==='teeter'?1.6:2.2+((IDL.n*0.37)%1)*1.8); return; }
  const P=POSE[IDL.act](u); IDL.mouth=P.mouth||0; IDL.k=P.k||0; IDL.lean=P.lean||0; IDL.spin=P.spin||0; IDL.hands=P.hands||null; IDL.eye=P.eye||''; IDL.bub=P.bub||0; IDL.hop=P.hop||0; if(P.look!=null) CHR.look=P.look; if(P.eye){ ball.face=P.eye; ball.faceT=0.08; } else if(IDL.act!=='rock') { ball.faceT=0; ball.face=''; }
  if(IDL.act==='yawn'&&u>0.62&&!(IDL.tear===IDL.n)){ IDL.tear=IDL.n; for(const s of [-1,1]) parts.push({x:f.x+s*f.r*0.42,y:f.y-f.r*0.08,vx:s*26,vy:-30,life:0.7,max:0.7,col:'rgba(150,205,255,.95)',size:4,g:380}); }
  if(IDL.act==='hum'&&Math.random()<dt*2.2) parts.push({x:f.x+rnd(-20,20),y:f.y-f.r*1.5,vx:rnd(-20,20),vy:-70,life:1,max:1,col:SKIN.ring||'#6fc6ab',size:8,note:true,g:-30}); }
loadLevel=(function(_l){ return function(){ IDL.teet=false; IDL.tear=-1; IDL.bub=IDL.hop=IDL.spin=0; return _l.apply(this,arguments); }; })(loadLevel);
heroPose=(function(_h){ return function(b,on){ const P=IDL.hands||_h.apply(this,arguments); return P; }; })(heroPose);
mouthAmt=(function(_m){ return function(){ return Math.max(_m(),IDL.mouth); }; })(mouthAmt);
step=(function(_s){ return function(dt){ const r=_s.apply(this,arguments); if(LV&&!titleOn){ stepParts2(dt); stepIdle(dt); } return r; }; })(step);
// 몸을 기울이거나 돌아도 그림자는 땅에 그대로 있다
groundShadow=(function(_g){ return function(){ if(IDL.sh) return; return _g.apply(this,arguments); }; })(groundShadow);
// 콧방울과 둥실 떠오르기
drawBall=(function(_d){ return function(){ const h=IDL.hop||0, l=IDL.lean, w=IDL.spin||0, b=ball, on=h||l||w; if(on){ groundShadow(b.x,b.y-h*b.r*0.9,b.r); IDL.sh=true; ctx.save(); ctx.translate(b.x,b.y+b.r-h*b.r*0.9); ctx.rotate(l); ctx.translate(0,-b.r); ctx.rotate(w); ctx.translate(-b.x,-b.y); } const r=_d.apply(this,arguments); if(on){ ctx.restore(); IDL.sh=false; } noseBub(ball.x,ball.y,ball.r); return r; }; })(drawBall);
drawDrop=(function(_d){ return function(q){ const on=q===focus()&&(IDL.lean||IDL.spin); if(on){ ctx.save(); ctx.translate(q.x,q.y+q.r); ctx.rotate(IDL.lean); ctx.translate(0,-q.r); ctx.rotate(IDL.spin||0); ctx.translate(-q.x,-q.y); } const r=_d.apply(this,arguments); if(on) ctx.restore(); if(q===focus()) noseBub(q.x,q.y,q.r); return r; }; })(drawDrop);
function noseBub(x,y,r){ const k=IDL.bub||0; if(k<=0.02) return; const R=r*0.42*k; ctx.save(); ctx.translate(x+r*0.12+R*0.75,y+r*0.2); ctx.fillStyle='rgba(205,232,255,.6)'; ctx.strokeStyle='rgba(120,160,205,.8)'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(-R*0.32,-R*0.36,R*0.2,R*0.12,-0.6,0,TAU); ctx.fill(); ctx.restore(); }
