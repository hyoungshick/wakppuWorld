// ════════ 막판 긴장: 시간이 줄수록 세계가 함께 급해진다 ════════
// timewarn.js가 숫자와 글로 알린다면, 여기서는 눈과 귀와 손으로 느끼게 한다. 남은 시간은 timeUrgency 한 곳에서만 읽는다.
//  60초부터  화면 위쪽에 도화선이 나타나 불꽃이 폭탄 쪽으로 타들어 간다
//  45초부터  하늘이 노을에서 붉은 밤으로 저물고 불티가 날린다
//  30초부터  음악이 빨라지고(박자도 함께), 심장 소리가 깔리고, 주인공이 땀을 흘리며 서두른다
//  10초부터  심장이 두 배로 뛰고, 땅이 울리고, 화면이 심장에 맞춰 조여 온다
'use strict';
const HUR={k:0,L:0,dusk:0,rate:1,hb:0,beat:9,say:0,ac:0,emb:[]};
function hurReset(){ HUR.k=0; HUR.ac=0; HUR.L=0; HUR.dusk=0; HUR.hb=0; HUR.beat=9; HUR.say=0; HUR.emb.length=0; }
startLevel=(function(_s){ return function(){ hurReset(); return _s.apply(this,arguments); }; })(startLevel);
// 음악과 박자를 같이 빠르게 한다: 음악만 빨라지면 박자 문과 박자 맞추기가 어긋난다
function hurRate(want){ if(!AC) return; const now=AC.currentTime, d=HUR.ac?Math.min(0.1,Math.max(0,now-HUR.ac)):0; HUR.ac=now; if(LV&&LV.boss){ HUR.rate=1; return; }   // 보스의 빠르기는 bossflow.js가 맡는다
  HUR.rate+=(want-HUR.rate)*Math.min(1,d*3); if(Math.abs(HUR.rate-1)<0.002&&want===1){ if(HUR.rate!==1&&bgm&&bgm.src) bgm.src.playbackRate.value=1; HUR.rate=1; return; }
  if(bgm&&bgm.src&&Math.abs(bgm.src.playbackRate.value-HUR.rate)>0.002) bgm.src.playbackRate.value=HUR.rate; beat0-=d*(HUR.rate-1); }
function heartThump(v){ HUR.beat=0; if(!AC) return; const t=AC.currentTime; tone(t,0.13,'sine',92,44,0.34*v); tone(t+0.17,0.11,'sine',76,38,0.24*v); }
stepMech=(function(_s){ return function(dt){ _s(dt); const U=timeUrgency(), live=state==='shell'||state==='flesh', L=U&&!U.soft?U.left:999; HUR.beat+=dt;
  const on=live&&L>0&&L<=60; HUR.k+=((on?1:0)-HUR.k)*Math.min(1,dt*(on?3:6)); HUR.L=on?L:HUR.L;
  const lim=LV&&LV.boss?30:45; HUR.dusk+=((live&&L<=lim?clamp(1-(L-6)/(lim-6),0,1):0)-HUR.dusk)*Math.min(1,dt*(live?1.6:4));
  hurRate(live&&L<=10?1.2:live&&L<=30?1.1:1);
  if(!live||L>30||L<=0||(U&&U.key==='rage')) return;
  // 심장: 30초에 1초마다, 끝으로 갈수록 0.42초까지 빨라진다
  HUR.hb-=dt; if(HUR.hb<=0){ HUR.hb=L<=10?0.42+L*0.02:0.62+(L-10)*0.02; heartThump(L<=10?1:0.55); if(L<=10){ shake=Math.max(shake,2.5+(10-L)*0.35); vib(12); } }
  const f=focus(); if(Math.random()<dt*(L<=10?9:4)) parts.push({x:f.x+rnd(-14,14),y:f.y-(f.r||30)*0.7,vx:-(f.vx||0)*0.15+rnd(-90,90),vy:rnd(-230,-120),life:0.55,max:0.55,col:'#bfe6ff',size:rnd(4,7),g:900});   // 땀방울
  HUR.say-=dt; if(HUR.say<=0){ HUR.say=L<=10?4.5:8; if(state==='shell'){ setFace('shock',0.9); say('strain'); } } }; })(stepMech);
// 저무는 하늘과 불티: 땅과 주인공은 또렷하게 두고 위에서부터 물들인다
drawMechScreen=(function(_d){ return function(){ const k=titleOn||!LV?0:HUR.dusk; if(k>0.01){ ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0);
    const hot=clamp((k-0.55)/0.45,0,1), g=ctx.createLinearGradient(0,0,0,H*0.95); g.addColorStop(0,'rgba('+(150-60*hot|0)+','+(52-30*hot|0)+','+(80-20*hot|0)+','+0.62*k+')'); g.addColorStop(0.5,'rgba(255,'+(130-50*hot|0)+',70,'+0.3*k+')'); g.addColorStop(1,'rgba(255,140,70,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    const n=6+16*k|0; for(let i=0;i<n;i++){ const u=(T*(0.16+(i%5)*0.03)+i*0.37)%1, x=((i*0.618+Math.sin(T*0.7+i)*0.03+u*0.12)%1)*W, y=H*(1.02-u*1.05); ctx.fillStyle='rgba(255,'+(150+(i%3)*35)+',80,'+0.85*k*Math.sin(u*Math.PI)+')'; ctx.beginPath(); ctx.arc(x,y,1.5+(i%3),0,TAU); ctx.fill(); }
    const L=HUR.L||0; if(L<=30&&HUR.beat<0.4&&state!=='respawn'){ const p=(1-HUR.beat/0.4)*(L<=10?0.42:0.2), v=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*(L<=10?0.34:0.46),W/2,H/2,Math.hypot(W,H)*0.55); v.addColorStop(0,'rgba(150,10,30,0)'); v.addColorStop(1,'rgba(150,10,30,'+p+')'); ctx.fillStyle=v; ctx.fillRect(0,0,W,H); }
    ctx.restore(); }
  const r=_d.apply(this,arguments); if(!titleOn&&HUR.k>0.02&&LV) drawFuse(); return r; }; })(drawMechScreen);
// 도화선: 남은 1분이 그대로 심지의 길이다
function drawFuse(){ const L=clamp(HUR.L||0,0,60), u=clamp(Math.min(W,H)/420,0.8,1.5), w=Math.min(W*0.42,330*u), x0=W/2-w/2, y=66*u, a=HUR.k, q=L/60, hot=L<=10, jx=hot?Math.sin(T*50)*2.2:0;
  ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0); ctx.globalAlpha=a; ctx.lineCap='round'; ctx.translate(jx,0);
  const P=v=>[x0+26*u+(w-26*u)*v,y+Math.sin(v*9)*3.2*u];
  const line=(a0,b0,c,lw)=>{ ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.beginPath(); for(let i=0;i<=24;i++){ const p=P(lerp(a0,b0,i/24)); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]); } ctx.stroke(); };
  line(q,1,'rgba(70,50,60,.28)',4*u); line(0,q,'#fffaf2',10*u); line(0,q,'#8a6a4e',6*u); ctx.setLineDash([5*u,6*u]); line(0,q,'#e8cfa2',3*u); ctx.setLineDash([]);
  const bx=x0+6*u, br=(15+(L<=30?2.5*Math.abs(Math.sin(T*(hot?14:6))):0))*u; ctx.fillStyle=hot&&((T*10)|0)%2?'#e8443c':'#4a3f52'; ctx.strokeStyle='#fffaf2'; ctx.lineWidth=3*u; ctx.beginPath(); ctx.arc(bx,y,br,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(bx-br*0.35,y-br*0.4,br*0.28,br*0.16,-0.6,0,TAU); ctx.fill();
  const s=P(q), g=ctx.createRadialGradient(s[0],s[1],1,s[0],s[1],24*u); g.addColorStop(0,'rgba(255,240,170,.95)'); g.addColorStop(1,'rgba(255,140,50,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(s[0],s[1],24*u,0,TAU); ctx.fill();
  for(let i=0;i<7;i++){ const an=T*(9+i)+i*2.1, d=(4+((T*30+i*7)%12))*u; ctx.fillStyle=i%2?'#fff2a8':'#ff8a3d'; ctx.beginPath(); ctx.arc(s[0]+Math.cos(an)*d,s[1]+Math.sin(an)*d,(i%2?2:2.8)*u,0,TAU); ctx.fill(); }
  ctx.restore(); }
