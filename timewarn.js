// ════════ 시간 경고: 갑자기 끝나지 않게, 남은 시간이 줄수록 점점 또렷하게 ════════
//  60초  시계가 커지고 주황색으로 바뀐다. '1분 남았어' 한 줄과 종 두 번
//  30초  가운데 위로 '서둘러! 30초' 띠가 지나가고, 시계가 빨개지며 박자마다 째깍 소리가 깔린다
//  10초  큰 숫자로 초를 세고, 1초마다 소리가 높아지며 화면 가장자리가 붉게 뛴다
//   0초  종이 울리며 '시간 끝!'이 크게 뜬 뒤에 샘으로 돌아간다
// 일반 판의 제한 시간과 보스전(화날 때까지, 화난 뒤 질 때까지)이 같은 경고를 쓴다. 남은 시간은 timeUrgency 한 곳에서만 읽는다.
'use strict';
const TW={lv:0,sec:-1,num:0,numT:9,ban:'',banT:9,banD:1.8,end:9,k:0,tick:-1,key:'',last:0};
Object.assign(I18N.ko,{twMin:'1분 남았어',twHurry:'서둘러! 30초',twRage:'10초 뒤 보스가 화낸다!',twEnd:'시간 끝!'});
Object.assign(I18N.en,{twMin:'1 minute left',twHurry:'Hurry! 30 seconds',twRage:'The boss gets angry soon!',twEnd:"Time's up!"});
// 지금 세는 시간: {key 무엇을 세는가, left 남은 초, soft 0이 되어도 지지 않는가}
function timeUrgency(){ if(!LV||titleOn||stage.cleared||MECH.ending) return null; const a=typeof rageLeft==='function'?rageLeft():null;
  if(a!=null){ if(MECH.boss&&MECH.boss.dead) return null; return RAGE.on?{key:'lose',left:a+RAGE.lose}:{key:'rage',left:a,soft:true}; } const l=tlLeft(); return l==null?null:{key:'stage',left:l}; }
function twBanner(t,d){ TW.ban=t; TW.banT=0; TW.banD=d||1.8; }
function twReset(){ Object.assign(TW,{lv:0,sec:-1,num:0,numT:9,ban:'',banT:9,k:0,tick:-1,key:'',last:0}); }
startLevel=(function(_s){ return function(){ twReset(); TW.end=9; return _s.apply(this,arguments); }; })(startLevel);
stepMech=(function(_s){ return function(dt){ _s(dt); TW.numT+=dt; TW.banT+=dt; TW.end+=dt; if(TW.end>0.05&&TW.end<1.5&&(state==='shell'||state==='flesh')) TW.end=1.5;   /* 연출을 건너뛰고 돌아왔으면 가림막도 바로 걷는다 */ const U=timeUrgency(); if(!U||(state!=='shell'&&state!=='flesh'&&state!=='trapped')){ TW.k=Math.max(0,TW.k-dt*3); if(!U) TW.lv=0; return; }
  const L=U.left; if(U.key!==TW.key||L>TW.last+5){ TW.key=U.key; TW.lv=0; TW.sec=-1; } TW.last=L;
  const lv=L<=0?0:L<=10?3:L<=30?2:L<=60?1:0; TW.k+=((U.soft?0:lv===3?1:0)-TW.k)*Math.min(1,dt*4);
  if(lv>TW.lv){ if(lv===1&&!U.soft&&L>50){ twBanner(tr('twMin'),1.6); if(AC){ const q=AC.currentTime; bell(7,q,0.13); bell(7,q+0.22,0.13); } }
    if(lv===2&&!U.soft&&U.key!=='lose'&&L>20){ twBanner(tr('twHurry'),2.2); vib([20,40,20]); if(AC){ const q=AC.currentTime; [5,9,5,9,12].forEach((n,i)=>bell(n,q+i*0.1,0.14)); } }
    if(lv===3&&U.soft&&L>8) twBanner(tr('twRage'),2); TW.lv=lv; } else if(lv<TW.lv) TW.lv=lv;
  if(U.soft) return;
  // 30초부터 박자마다 째깍. 마지막 10초는 큰 숫자와 함께 1초마다 높아지는 소리
  if(lv===2){ const b=Math.floor(beatNow()); if(b!==TW.tick){ TW.tick=b; if(AC) tone(AC.currentTime,0.035,'square',b%2?1500:1900,1300,0.022); } }
  if(lv===3){ TW.banT=Math.max(TW.banT,TW.banD); const s=Math.ceil(L); if(s!==TW.sec){ TW.sec=s; TW.num=s; TW.numT=0; vib(s<=3?[30,30,30]:16); if(AC){ const q=AC.currentTime, f=s<=3?1320:760+(10-s)*50; tone(q,s<=3?0.2:0.11,'triangle',f,f,0.17); tone(q,0.05,'square',f*2,f*2,0.035); if(s<=3) tone(q+0.14,0.16,'triangle',f,f,0.12); } } } }; })(stepMech);
// 0초: 이유가 시간일 때만 종을 울리고, 그 자리에 조금 더 머문다
deathStart=(function(_d){ return function(c){ const r=_d.apply(this,arguments); if(c==='time'){ TW.end=0; TW.lv=0; TW.numT=9; TW.banT=9; DEATH.hold=1.7; DEATH.show=0; if(AC){ const q=AC.currentTime; for(let i=0;i<7;i++){ tone(q+i*0.075,0.07,'square',1900,1900,0.05); tone(q+i*0.075,0.09,'triangle',2400,2400,0.08); } [7,4,2,0].forEach((n,i)=>bell(n,q+0.62+i*0.16,0.16)); } vib([60,40,60,40,120]); } return r; }; })(deathStart);
function twText(txt,x,y,px,fill,line,a,s){ ctx.save(); ctx.globalAlpha=a; ctx.translate(x,y); ctx.scale(s,s); ctx.font='900 '+(px|0)+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.strokeStyle='#fffaf2'; ctx.lineWidth=px*0.26; ctx.strokeText(txt,0,0); ctx.strokeStyle=line; ctx.lineWidth=px*0.08; ctx.strokeText(txt,0,0); ctx.fillStyle=fill; ctx.fillText(txt,0,0); ctx.restore(); }
function twEdge(a){ const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.hypot(W,H)*0.55); g.addColorStop(0,'rgba(235,70,70,0)'); g.addColorStop(1,'rgba(235,70,70,'+a+')'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
function twPop(t){ return t<0.12?0.5+t/0.12*0.72:t<0.24?1.22-(t-0.12)/0.12*0.22:1; }
drawMechScreen=(function(_d){ return function(){ _d.apply(this,arguments); if(titleOn||!LV) return; const u=clamp(Math.min(W,H)/420,0.8,1.6); ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0);
  if(TW.k>0.02) twEdge(TW.k*(0.14+0.24*Math.max(0,1-TW.numT*1.6)));
  if(TW.lv===3&&TW.numT<1){ const s=twPop(TW.numT), hot=TW.num<=3; twText(String(TW.num),W/2,H*0.27,(hot?84:66)*u,hot?'#e8443c':'#ff7a4a','#8a2f2a',TW.numT>0.75?(1-TW.numT)/0.25*0.9:0.9,s); }
  if(TW.banT<TW.banD){ const t=TW.banT, d=TW.banD, a=Math.min(1,t/0.1,(d-t)/0.3); twText(TW.ban,W/2,H*0.27,30*u,'#ff7a4a','#8a2f2a',Math.max(0,a),twPop(t)); }
  if(TW.end<1.8){ const t=TW.end, a=Math.min(1,(1.8-t)/0.3); ctx.fillStyle='rgba(70,36,60,'+0.42*a*Math.min(1,t/0.15)+')'; ctx.fillRect(0,0,W,H); const x=W/2, y=H*0.4, r=34*u, sh=t<0.7?Math.sin(t*70)*0.16:0;
    ctx.save(); ctx.globalAlpha=a; ctx.translate(x,y-r*0.7); ctx.rotate(sh); ctx.scale(twPop(t),twPop(t)); ctx.strokeStyle='#8a2f2a'; ctx.lineWidth=4*u; ctx.fillStyle='#ffcf5a'; for(const s of [-1,1]){ ctx.beginPath(); ctx.arc(s*r*0.72,-r*0.78,r*0.34,0,TAU); ctx.fill(); ctx.stroke(); } ctx.fillStyle='#e8605a'; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fffaf2'; ctx.beginPath(); ctx.arc(0,0,r*0.74,0,TAU); ctx.fill(); ctx.stroke(); ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(0,-r*0.5); ctx.lineTo(0,0); ctx.lineTo(0,-r*0.44); ctx.stroke(); ctx.restore();
    twText(tr('twEnd'),x,y+r*1.05,40*u,'#ff6a4a','#8a2f2a',a,twPop(Math.max(0,t-0.08))); }
  ctx.restore(); }; })(drawMechScreen);
// 시계: 60초부터 커지고 색이 바뀐다
window.parTick=(function(_p){ return function(){ _p(); const c=document.getElementById('parclock'); if(!c||c.style.display==='none') return; const U=timeUrgency(), L=U?U.left:999, lv=L<=10?3:L<=30?2:L<=60?1:0, px=[12,16,19,22][lv]+'px'; if(c.style.fontSize!==px) c.style.fontSize=px;
  const bg=lv>=2?'#e0504a':lv===1?'#ffb347':'#fffaf2', fg=lv>=2?'#fff':lv===1?'#5d3a10':'#5d4a40'; if(c.__bg!==bg){ c.__bg=bg; c.style.background=bg; } c.style.color=fg; c.style.transformOrigin='100% 0'; c.style.transform=lv>=2&&((T*(lv===3?4:2))|0)%2?'scale(1.1)':'none'; }; })(window.parTick);
