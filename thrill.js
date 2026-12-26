// ════════ 신남과 긴장: 깨면서 달리는 맛이 끊기지 않게 ════════
// 봇으로 스무 판을 재 보니(2026-12-26) 월드 1은 1분에 90~245개를 깨는데 4-1은 3개, 5-1과 5-2는 10개 안팎이었다. 5-2에는 25초 동안 깰 것이 없는 길도 있었다.
// 적이나 벽을 늘리지 않고, 달리는 사람에게만 즐거운 것을 셋 더한다. 어느 것도 길을 막거나 다치게 하지 않는다.
//  1. 방울 왁뿌볼: 스치기만 해도 톡 깨지고 빠르기를 잃지 않는다. 빈 길에 8분음표 간격으로 놓고, 구덩이 위에는 뛰는 길을 따라 놓는다
//     높이 날아오르면 날아가는 길 앞에도 방울이 줄지어 생긴다(재 보니 뜬 시간이 60~80%였다). 하늘 끝까지 솟아 판을 통째로 건너뛰지는 않게 천장도 둔다
//  2. 금왁뿌: 판 가운데에서 튀어나와 달아나는 꼬마. 세 번 부딪히면 크게 터진다. 놓치면 혀를 내밀고 날아갈 뿐이다
//  3. 마지막 볼링: 종점 앞의 방울 더미. 빠르게 부딪히면 와르르 무너진다
'use strict';
const MINI_R=23, MINI_COL=[['#ffd9e4','#ff9fbc'],['#d5f3e6','#7fd6b0'],['#ffeec2','#ffc95a'],['#dbe6ff','#93b4f5'],['#eadcff','#b795ee']];
// 이어 깨면 주제가의 첫머리를 닮은 짧은 가락이 된다. 음은 지금 나오는 곡의 조로, 때는 가장 가까운 16분음표에 맞춘다
const MINI_TUNE=[0,2,3,5,4,3,2,3, 0,2,3,5,7,6,5,5];
const THR={gold:null,at:0,run:0,runT:-9,pins:null,sky:-9,skyN:0,ay:0,pv:0};
loadLevel=(function(_l){ return function(){ Object.assign(THR,{gold:null,at:0,run:0,runT:-9,pins:null,sky:-9,skyN:0,ay:0,pv:0}); return _l.apply(this,arguments); }; })(loadLevel);
function mini(x,y,i,extra){ const c=MINI_COL[((i%5)+5)%5], o=addWax(Object.assign({type:'orb',round:true,float:true,x,y,r:MINI_R,thr:1,col:c[0],fill:c[1],top:null,mini:true},extra||{})); o.mat=null;
  o.onHit=(b,h)=>{ miniPop(o,b.vx,b.vy); return 'done'; }; return o; }
// 톡 깨짐: 콤보는 오르지만 피버와 겉왁스 회복에는 보태지 않는다(쉬워지기만 하지 않게). 이어질수록 음이 올라간다
function miniPop(o,vx,vy){ if(!o.alive) return; const fv=fever, sh=shake, hs=hitstop; shatter(o,o.x,o.y,(vx||0)*0.5,(vy||0)*0.5-60); fever=fv; feverGain(0.008,o.x,o.y); hitstop=hs; shake=Math.max(sh,Math.min(shake,3)); o.rt=1e9; if(o.gift) pickups.push({x:o.x,y:o.y,vx:(vx||0)*0.8,vy:-300,free:true,t:0,ph:0,alive:true});
  THR.run=T-THR.runT<1.1?THR.run+1:1; THR.runT=T; if(AC){ const n=THR.run-1; o.note!=null?tuned('fx_glock',Math.min(9,o.note),0,0.16):tuned('fx_marimba',MINI_TUNE[n%MINI_TUNE.length],qt(),0.15); } if(THR.run===4&&typeof setFace==='function') setFace('happy',0.9); if(o.pin) pinHit(o,vx); }
const miniFree=(x,y)=>!waxes.some(o=>o.alive&&o.type!=='plate'&&Math.abs(o.x-x)<(o.w||60)/2+MINI_R+14&&Math.abs(o.y-y)<(o.h||60)/2+MINI_R+10)&&!MECH.sticky.some(k=>x>k.x-190-MINI_R&&x<k.x+(k.w||0)+190+MINI_R&&y>k.y-200)&&!RINGS.some(g=>Math.abs(g.x-x)<50&&Math.abs(g.y-y)<60)&&!rocks.some(k=>x>k.x-34&&x<k.x+k.w+34&&y>k.y-34&&y<k.y+k.h+34);
const MINI_WAVE=[ [30,30,30,30,30,30], [34,70,118,150,150,118,70,34], [30,78,30,78,30,78,30], [150,190,212,212,190,150], [30,30,30,78,78,126] ];
function placeMinis(id){ const R=rngOf('mini'+id), x0=(LV.start||0)+620, x1=LV.exit-1150, ch=MECH.chase; let n=0, i=(R()*5)|0;
  // 구덩이 위: 뛰어넘는 포물선을 따라. 어디서 뛰면 되는지도 눈으로 알게 된다
  for(const p of PITS){ const a=p.a-90, b=p.b+90, k=Math.max(4,Math.min(9,Math.round((b-a)/112))), y0=Math.min(gY(a),gY(b)); for(let q=0;q<k;q++){ const t=(q+0.5)/k, x=a+(b-a)*t, y=y0-70-Math.sin(t*Math.PI)*150; if(miniFree(x,y)){ mini(x,y,i+q,{gift:q===(k>>1)}); n++; } } i++; }
  // 빈 길: 이미 있는 왁스 사이가 700 넘게 비면 무리 하나씩
  const X=[x0-400,...waxes.filter(o=>o.alive&&o.type!=='plate').map(o=>o.x),x1+300].sort((a,b)=>a-b);
  for(let q=0;q+1<X.length;q++){ const a=X[q], b=X[q+1]; if(b-a<700) continue; const k=Math.max(1,Math.floor((b-a)/950));
    for(let j=1;j<=k;j++){ const c=a+(b-a)*j/(k+1), W0=MINI_WAVE[(i++)%MINI_WAVE.length], g=112, s0=c-(W0.length-1)*g/2; if(s0<x0||s0+W0.length*g>x1) continue;
      W0.forEach((up,h)=>{ const x=s0+h*g, y=gY(x)-MINI_R-up+8; if(zoneType(x)==='slow'&&up<60||PITS.some(p=>x>p.a-130&&x<p.b+130)||gY(x)>1300||!miniFree(x,y)) return; mini(x,y,i+h,{gift:h===W0.length-1&&i%3===0}); n++; }); } }
  return n; }
// ───── 하늘길: 지금의 빠르기와 떨어지는 정도로 앞길을 내다보고, 그 길을 살짝 물결치며 따라간다
const SKY_TOP=1050;
function groundLine(x){ const p=PITS.find(p=>x>p.a-20&&x<p.b+20); return p?Math.min(gY(p.a-60),gY(p.b+60)):gY(clamp(x,0,LEN)); }   // 구덩이 위에서는 둘레 땅의 높이
function skyStep(dt){ const b=ball; if(state!=='shell'||b.on||MECH.chase&&MECH.chase.active||ITEM.act.wing){ THR.pv=b.vy; THR.ay=0; return; }
  const hi=groundLine(b.x)-b.y; if(hi>SKY_TOP&&b.vy<0) b.vy*=Math.exp(-dt*Math.min(5,(hi-SKY_TOP)/110)*1.6);
  const a=(b.vy-THR.pv)/dt; THR.pv=b.vy; if(a>200&&a<6000) THR.ay=THR.ay?THR.ay+(a-THR.ay)*0.2:a;
  if(hi<330||!THR.ay||T-THR.sky<1.5||Math.abs(b.vx)<240||b.x>LV.exit-1500) return; THR.sky=T; const n0=THR.skyN;
  for(let i=0;i<9;i++){ const t=0.42+i*BEAT/4, x=b.x+b.vx*t, y=b.y+b.vy*t+THR.ay*t*t/2+Math.sin(i*1.1)*26, h=groundLine(x)-y; if(x<60||x>LV.exit-900||h<90||y<cam.y-3000||!miniFree(x,y)) continue; const o=mini(x,y,THR.skyN++,{sky:T,bornT:null}); o.pop=1.5; }
  if(THR.skyN>n0&&AC) tuned('fx_glock',9,0,0.05);
  for(let i=waxes.length-1;i>=0;i--){ const o=waxes[i]; if(o.sky!=null&&(!o.alive||T-o.sky>4.5)) waxes.splice(i,1); } }
// 방울에도 얼굴이 있다: 졸다가, 누가 오면 눈을 동그랗게 뜬다
drawWax=(function(_d){ return function(o){ _d.apply(this,arguments); if(!o||!o.mini||!o.alive||o.pane) return; const f=focus(), d=Math.hypot(f.x-o.x,f.y-o.y), r=o.r, near=d<330, yw=o.yw=(o.yw||0)+((near?clamp((f.x-o.x)/200,-1,1)*0.5:0)-(o.yw||0))*0.14, at=u=>onBall(u,yw), lx=0, ly=near?clamp((f.y-o.y)/200,-1,1)*r*0.07:0; ctx.save(); ctx.translate(o.x+lx,o.y+ly); ctx.fillStyle='rgba(255,105,140,.55)'; for(const q of [-1,1]){ const p=at(q*0.52); if(p[1]<0.15) continue; ctx.beginPath(); ctx.ellipse(p[0]*r,r*0.3,r*0.17*p[1],r*0.1,0,0,TAU); ctx.fill(); } ctx.fillStyle=ctx.strokeStyle='#5b4a44'; ctx.lineCap='round'; ctx.lineWidth=2;
  for(const q of [-1,1]){ const p=at(q*0.33); ctx.beginPath(); if(near) ctx.ellipse(p[0]*r,r*0.06,r*0.1*p[1],r*0.14,0,0,TAU),ctx.fill(); else ctx.arc(p[0]*r,r*0.02,r*0.13,0.3,Math.PI-0.3),ctx.stroke(); }
  { const p=at(0)[0]*r; ctx.beginPath(); if(near) ctx.ellipse(p,r*0.32,r*0.07,r*0.09,0,0,TAU),ctx.fill(); else ctx.arc(p,r*0.24,r*0.08,0.2,Math.PI-0.2),ctx.stroke(); } ctx.restore(); }; })(drawWax);
// ───── 마지막 볼링
function pinRoom(c){ return !(MECH.chase&&MECH.chase.x1>c-200)&&Math.abs(gY(c-120)-gY(c+200))<90&&zoneType(c)!=='slow'&&!PITS.some(p=>c>p.a-420&&c<p.b+420)&&!rocks.some(k=>k.x<c+260&&k.x+k.w>c-160&&k.h<1400)&&!waxes.some(o=>o.alive&&o.type!=='plate'&&Math.abs(o.x-c-80)<210)&&!springs.some(q=>Math.abs(q.x-c-80)<230); }
function placePins(){ let c=0; for(let d=520;d<=2300&&!c;d+=60) if(pinRoom(LV.exit-d)) c=LV.exit-d; if(!c) return 0; THR.pins=pinPile(c); return THR.pins.P.length; }
function pinPile(c){ const g=gY(c+60), P=[], S={P,done:false}; let i=0;
  for(let r=0;r<4;r++) for(let q=0;q<4-r;q++){ P.push(mini(c+(q+r/2)*54,g-MINI_R*1.12-r*47,i++,{pin:S,r:27})); } return S; }
function pinHit(o,vx){ const G=o.pin; if(!G||G.done||Math.abs(vx||0)<330) return; G.done=true; const S1=G.P.filter(p=>p.alive).sort((a,b)=>Math.abs(a.x-o.x)-Math.abs(b.x-o.x)||b.y-a.y), run=RUN, dir=Math.sign(vx)||1;
  S1.forEach((p,k)=>runLater(0.035+k*0.04,()=>{ if(run!==RUN||!p.alive) return; miniPop(p,vx,-260); }));
  runLater(0.06+S1.length*0.04,()=>{ if(run!==RUN) return; const x=G.P[1].x+20, y=gY(x)-90; bursts.push({x,y,t:0,r:330,ring:true,gold:true}); sparkle(x,y,30); confetti(26); shake=Math.max(shake,13); vib([20,20,50]); if(AC){ fxPlay('fx_burst',0.8,0.95); fxPlay('fx_thud',0.9,0.8); [0,4,7,12].forEach((q,k)=>tuned('fx_glock',q,qt()+k*0.06,0.12)); } say('wow',true); }); }
// ───── 달아나는 금왁뿌
function goldRoom(x){ const e=x+4200; if(e>LV.exit-1900) return false; if(MECH.chase&&x<MECH.chase.x1+300) return false; if(PUFFS.some(p=>p.big&&p.land>x&&p.x<e)) return false; if(typeof TOY!=='undefined'&&TOY.on&&x<TOY.on.x1+200&&e>TOY.on.x0-200) return false;
  if(MECH.sticky.some(q=>q.x>x-300&&q.x<e)||MECH.scales.some(s=>s.x>x-500&&s.x<e)||rocks.some(k=>(k.gate||k.teach)&&k.x>x-300&&k.x<e)) return false; if(LV.M&&LV.M.trap&&LV.M.trap>x-500&&LV.M.trap<e) return false; return true; }
function placeGold(){ const a=LV.start+0.3*(LV.exit-LV.start), b=LV.exit-6200; let best=0; for(let x=a;x<b;x+=200) if(goldRoom(x)){ best=x; break; } if(!best) for(let x=LV.start+2200;x<a;x+=200) if(goldRoom(x)){ best=x; break; } THR.at=best; return best; }
startLevel=(function(_s){ return function(id){ const r=_s.apply(this,arguments); try{ if(/^s\d\d$/.test(LV&&LV.id||'')&&LV.id!=='s11'&&LV.exit){ if(FUN[LV.id]) FUN[LV.id](LV.M); placePins(); placeMinis(LV.id); placeGold(); } }catch(e){ console.warn('thrill',e); } return r; }; })(startLevel);
// 바닥의 돌과 구덩이는 스스로 뛰어넘는다: 앞쪽 돌의 윗면과 구덩이를 보고 떠야 할 높이를 정한다
function goldFloor(x){ let y=gY(x); for(const p of PITS) if(x>p.a-60&&x<p.b+60) y=Math.min(y,Math.min(gY(p.a-80),gY(p.b+80))-120); for(const k of rocks){ if(k.h>=1400||k.low) continue; if(x>k.x-90&&x<k.x+k.w+70) y=Math.min(y,k.y-10); } return y; }
function goldStart(){ const f=focus(); THR.at=0; const x=f.x+560; THR.gold={x,y:goldFloor(x)-420,vx:300,hop:0,hp:3,t:0,ph:'in',hit:-9,sq:0,left:13,run:0,lead:560}; sparkle(x,goldFloor(x)-300,14); if(AC){ [7,9,11,14].forEach((n,i)=>tuned('fx_glock',n,qt()+i*0.07,0.12)); } say('wow',true); }
function goldStep(dt){ const G=THR.gold; if(!G) return; G.t+=dt; const f=focus(), pv=Math.max(0,f.vx||0); let fl=goldFloor(G.x)-30;
  if(G.ph==='in'){ G.y+=(fl-G.y)*Math.min(1,dt*9); if(G.t>0.55){ G.ph='run'; G.t=0; if(AC) fxPlay('fx_boing',0.5,1.5); } return; }
  if(G.ph==='out'){ G.x+=(420+pv)*dt; G.y-=(300+G.t*900)*dt; if(G.t>1.3) THR.gold=null; return; }
  if(G.ph==='boom'){ if(G.t>0.4) THR.gold=null; return; }
  // 달아나는 빠르기: 쫓는 사람보다 조금 느려서 계속 달리면 반드시 가까워진다. 멀어지면 멈춰 서서 약을 올린다
  G.lead=G.x-f.x; const wait=G.lead>860; G.left-=dt*(wait?0.45:0); const want=wait?40:G.lead<-60?pv*1.35+260:Math.max(280,pv*0.8+(G.lead<240?50:0))+(T-G.hit<0.7?760:0); G.vx+=(want-G.vx)*Math.min(1,dt*(T-G.hit<0.7?12:4)); G.x+=G.vx*dt; G.run+=dt*(6+Math.abs(G.vx)*0.02);
  G.y+=(fl-Math.abs(Math.sin(G.run*0.55))*(wait?46:20)-G.y)*Math.min(1,dt*11); G.sq*=Math.exp(-dt*7); if(!wait) G.left-=dt;
  if(Math.random()<dt*22) parts.push({x:G.x-14,y:G.y+rnd(-16,22),vx:-60,vy:rnd(-50,10),life:0.6,max:0.6,col:pick(['#ffe27a','#fff6cf','#ffc23f']),size:rnd(4,8),g:60,star:true});
  // 가까워질수록 빨라지는 발소리
  G.tick=(G.tick||0)-dt; if(G.tick<=0){ const k=clamp(1-G.lead/700,0,1); G.tick=lerp(0.24,0.09,k); if(AC&&!wait) tuned('fx_marimba',10+Math.round(k*5),0,0.035+0.05*k); }
  const P=state==='shell'?[ball]:state==='flesh'?drops:[]; for(const b of P) if(T-G.hit>0.55&&Math.hypot(b.x-G.x,b.y-G.y)<b.r+46){ goldHit(G,b); break; }
  if(G.ph==='run'&&(G.left<=0||G.x>LV.exit-1500)){ G.ph='out'; G.t=0; if(AC){ fxPlay('fx_boing',0.5,1.2); tuned('fx_marimba',9,0,0.1); tuned('fx_marimba',5,qt()+0.12,0.1); } } }
function goldHit(G,b){ G.hit=T; G.hp--; G.sq=1; combo=(comboT>0?combo+1:1); comboT=2.4; shake=Math.max(shake,9); vib([16,14,26]); shardsCircle(G.x,G.y,30,'#ffe9a8',b.x,b.y,b.vx*0.3,-220); sparkle(G.x,G.y,14); if(AC){ fxPlay('fx_crack1',0.9,1.1); tuned('fx_glock',4+(3-G.hp)*3,0,0.16); }
  if(G.hp>0){ G.left=Math.max(G.left,5.5); G.vx=Math.max(900,b.vx*1.5); bursts.push({x:G.x,y:G.y,t:0,r:110,ring:true,gold:true}); for(let i=0;i<2;i++) pickups.push({x:G.x,y:G.y-20,vx:b.vx*0.9+rnd(-60,60),vy:-rnd(260,380),free:true,t:0,ph:i,alive:true}); return; }
  G.ph='boom'; G.t=0; for(const r of [180,300,430]) bursts.push({x:G.x,y:G.y,t:0,r,ring:true,gold:true}); for(let i=0;i<4;i++) shardsCircle(G.x+rnd(-20,20),G.y+rnd(-20,20),rnd(22,40),i%2?'#ffd75e':'#fff3c8',b.x,b.y,b.vx*0.4,-rnd(200,500)); sparkle(G.x,G.y,40); confetti(44); shake=Math.max(shake,16); vib([30,20,70]); slowT=Math.max(slowT,0.3);
  if(AC){ fxPlay('fx_burst',1,1.05); fxPlay('fx_crack2',0.9,1.1); [0,2,4,7,9,12].forEach((n,k)=>tuned('fx_glock',n+3,qt()+k*0.05,0.13)); }
  for(let i=0;i<8;i++) pickups.push({x:G.x,y:G.y-20,vx:b.vx*0.8+rnd(-240,240),vy:-rnd(320,620),free:true,t:0,ph:i,alive:true}); if(state==='shell') giveItem(G.x,G.y-40,'shield'); say('yahoo',true); setFace&&setFace('proud',1.2); }
function goldDraw(){ const G=THR.gold; if(!G||G.ph==='boom') return; const r=33, f=focus(), near=clamp(1-(G.x-f.x)/520,0,1), wait=G.ph==='run'&&G.lead>860, out=G.ph==='out', dir=wait?-1:1; ctx.save(); const a=out?clamp(1.3-G.t,0,1):1; ctx.globalAlpha*=a;
  const gl=ctx.createRadialGradient(G.x,G.y,8,G.x,G.y,96); gl.addColorStop(0,'rgba(255,226,110,.6)'); gl.addColorStop(1,'rgba(255,226,110,0)'); ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(G.x,G.y,96,0,TAU); ctx.fill(); ctx.translate(G.x,G.y); ctx.lineJoin='round'; ctx.lineCap='round';
  // 부지런한 두 발과 휘젓는 팔
  for(const q of [0,Math.PI]){ const c=Math.cos(G.run+q), s=Math.max(0,Math.sin(G.run+q)); ctx.fillStyle='#e8983a'; ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(c*17*(wait?0.5:1),r-1-s*13,11,8,c*0.3,0,TAU); ctx.fill(); ctx.stroke(); }
  ctx.rotate((wait?Math.sin(T*9)*0.14:0.1+near*0.12)); ctx.scale(1+G.sq*0.22*Math.sin(T*40),1-G.sq*0.2*Math.sin(T*40));
  for(const q of [-1,1]){ ctx.save(); ctx.translate(q*r*0.86,2); ctx.rotate(q*(wait?-0.9+Math.sin(T*16)*0.5:-0.5-near*0.8+Math.sin(G.run*1.1+q)*0.5)); ctx.fillStyle='#ffcf52'; ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(q*10,0,13,8,0,0,TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
  rgFill(()=>{ ctx.beginPath(); ctx.arc(0,0,r,0,TAU); },'#ffd75e',0,0,r,{light:0.75,dark:'rgba(214,120,20,.28)'});
  ctx.strokeStyle='#fffaf0'; ctx.lineWidth=2.6; for(let i=0;i<(3-G.hp)*2;i++){ const u=i*1.9+0.4; ctx.beginPath(); ctx.moveTo(Math.cos(u)*r*0.96,Math.sin(u)*r*0.96); ctx.lineTo(Math.cos(u+0.25)*r*0.62,Math.sin(u+0.25)*r*0.62); ctx.lineTo(Math.cos(u-0.1)*r*0.4,Math.sin(u-0.1)*r*0.4); ctx.stroke(); }
  rgFill(()=>{ ctx.beginPath(); ctx.moveTo(0,-r+3); ctx.bezierCurveTo(-8,-r-18,-26,-r-16,-20,-r-1); ctx.bezierCurveTo(-14,-r+7,-6,-r+5,0,-r+3); ctx.bezierCurveTo(8,-r-18,26,-r-16,20,-r-1); ctx.bezierCurveTo(14,-r+7,6,-r+5,0,-r+3); },'#ff8fab',0,-r-6,10,{w:2.8,light:0.3});
  rgFace(0,-3,r*1.75,T-G.hit<0.5?'hurt':wait||out?'happy':near>0.45?'panic':'smug',{turn:dir*(wait?0.5:near>0.45?-0.4:0.3),open:near>0.45?0.5:0,sep:0.3,my:0.2});
  if(out){ ctx.fillStyle='#ff8f9e'; ctx.strokeStyle=M_INK; ctx.lineWidth=2.4; ctx.beginPath(); ctx.roundRect(6,12,11,13,6); ctx.fill(); ctx.stroke(); } ctx.restore();
  // 화면 밖으로 앞서가면 가장자리의 금빛 화살표가 가리킨다
  const sp=w2s(G.x,G.y); if(sp[0]>W-10&&!out){ ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0); ctx.translate(W-34+Math.sin(T*9)*5,clamp(sp[1],H*0.3,H*0.75)); ctx.fillStyle='#ffd23f'; ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(18,0); ctx.lineTo(-6,-16); ctx.lineTo(-6,16); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
step=(function(_s){ return function(dt){ const r=_s.apply(this,arguments); if(titleOn||!LV||stage.cleared) return r; if(/^s\d\d$/.test(LV.id)) skyStep(dt); if(THR.at&&state==='shell'&&focus().x>THR.at&&focus().vx>120) goldStart(); if(THR.gold){ if(state==='respawn'){ if(THR.gold.ph==='run'){ THR.gold.ph='out'; THR.gold.t=0; } } goldStep(dt); } return r; }; })(step);
drawMechFront=(function(_d){ return function(){ _d.apply(this,arguments); if(!titleOn) goldDraw(); }; })(drawMechFront);
