// ════════ 이어지는 동작: 스프링처럼 눌렸다 되튀는 몸, 천천히 감기는 눈, 돌아서는 적, 발소리 ════════
// 값이 한 프레임에 뚝 바뀌지 않게 한다. 몸의 눌림은 목표값을 스프링으로 따라가므로 착지하면 눌렸다가 살짝 늘어나고 다시 돌아온다.
// 보이는 것과 들리는 것만 다룬다. 판정은 그대로다.
'use strict';
// ───────── 1. 주인공의 몸: 친구마다 무르기가 다르다 [되돌아오는 힘, 가라앉는 빠르기]
const JK={wakppu:[1300,20],sparkle:[1900,22],torr:[2600,52],chewy:[720,11],rainbow:[1000,17]};
const JEL={k:0,v:0,vy:0,sq:0,on:true,lid:0,blink:false,face:'',pop:0,st:0,sa:0,step:-1,land:-9,foe:-9,alert:-9,ft:-9,air:0,fall:0};
loadLevel=(function(_l){ return function(){ Object.assign(JEL,{k:0,v:0,vy:0,sq:0,on:true,lid:0,blink:false,face:'',pop:0,st:0,sa:0,step:-1,land:-9,foe:-9,alert:-9,ft:-9,air:0,fall:0}); return _l.apply(this,arguments); }; })(loadLevel);
ballSq=function(){ return JEL.k; };
// 부딪힌 힘(b.sq가 튀어 오른 만큼)은 스프링을 한 번 때린다. 그 뒤로는 눌림, 늘어남, 눌림이 저절로 이어지며 잦아든다
function stepShellSpring(dt){ const b=ball, J=JK[COMPID]||JK.wakppu; if(state!=='shell'){ JEL.k=JEL.v=0; JEL.vy=b.vy; JEL.sq=b.sq; return; }
  const w=Math.sqrt(J[0]), hit=b.sq-(JEL.sq||0); if(Math.abs(hit)>0.08) JEL.v+=clamp(hit,-1,1)*0.42*w; JEL.sq=b.sq;
  let tg=press&&press.depth?squatOf()*0.36*(COMPID==='torr'?0.72:COMPID==='chewy'?1.12:1):0; if(tg>0.24) tg+=0.012*Math.sin(T*34)*squatOf();   // 꾹 누를수록 납작하게 웅크리고, 끝까지 누르면 바르르 떤다 if(b.on&&!press&&Math.abs(b.vx)<60) tg=0.022*Math.sin(T*2.7);   // 가만히 있을 때의 숨
  if(typeof IDL!=='undefined') tg+=IDL.k;
  const up=JEL.vy-b.vy; if(up>420&&b.vy<-200) JEL.v-=clamp(up/1000,0.4,1.5)*0.17*w;       // 튀어 오르는 순간 위로 길어진다
  JEL.vy=b.vy; JEL.v+=((tg-JEL.k)*J[0]-JEL.v*J[1])*dt; JEL.k=clamp(JEL.k+JEL.v*dt,-0.3,0.46); }
// 얼마나 웅크렸나(0~1): 처음에는 빨리, 끝으로 갈수록 천천히. 몸이 눌린 자리 가까이 땅에 있을 때만
function squatOf(){ const b=ball; if(!press||!press.depth||state!=='shell') return 0; const d=press.depth, near=b.on||b.gT<0.12||b.rockT===T?1:0.25; return near*(0.55*clamp(d/34,0,1)+0.45*clamp((d-34)/52,0,1)); }

// ───────── 2. 표정이 바뀌는 순간과 눈 깜빡임: 뚝 바뀌지 않고 눈꺼풀이 내려온다(생김새는 그대로)
function stepFace(dt){ JEL.lid+=((JEL.blink?1:0)-JEL.lid)*(1-Math.exp(-dt*(JEL.blink?48:26))); if(ball.face!==JEL.face){ JEL.face=ball.face; JEL.pop=1; } JEL.pop*=Math.exp(-dt*11); }
eyes=(function(_e){ return function(x,y,r,mode,lx,ly,blink){ if(!PROTAG||titleOn) return _e.apply(this,arguments); JEL.blink=!!blink;
  const lid=mode?0:JEL.lid, p=JEL.pop*Math.cos((1-JEL.pop)*9)*0.13;
  if(lid<0.05&&Math.abs(p)<0.01) return _e(x,y,r,mode,lx,ly,false); if(lid>0.8) return _e(x,y,r,mode,lx,ly,true);
  LIDK=1-lid; ctx.save(); ctx.translate(x,y+r*0.2); ctx.scale(1+p,1-p); ctx.translate(-x,-y-r*0.2); try{ return _e(x,y,r,mode,lx,ly,false); } finally{ ctx.restore(); LIDK=1; } }; })(eyes);

// ───────── 3. 적: 돌아설 때 몸이 홀쭉해졌다가 반대쪽을 보고, 맞거나 뛰면 출렁이고, 걸을 때 뒤뚱거린다
const FEELF=new WeakMap();
function foeFeel(o){ let q=FEELF.get(o); if(!q){ q={p:o.pop||1,v:0,d:o.dir||-1,t:0,y:0,al:o.alertT,hx:o.x}; FEELF.set(o,q); } return q; }
function stepFoeFeel(dt){ const f=focus(); for(const o of FOES){ if(!o.alive||Math.abs(o.x-cam.x)>1300) continue; const q=foeFeel(o), dir=o.dir<0?-1:1; let tg=o.pop||1; q.yd=(q.yd==null?dir:q.yd)+(dir-(q.yd==null?dir:q.yd))*(1-Math.exp(-dt*10));
    if(dir!==q.d){ q.t+=dt; tg=0.8; if(q.t>0.075){ q.d=dir; q.t=0; } } else q.t=0; if((o.pop||1)>1.07) q.h=0.4; else q.h=Math.max(0,(q.h||0)-dt);
    q.v+=((tg-q.p)*900-q.v*19)*dt; q.p=clamp(q.p+q.v*dt,0.7,q.h>0?1.42:1.06); if(!(q.h>0)&&q.p>=1.06&&q.v>0) q.v=0;   /* 1.07이 넘으면 아픈 얼굴이 된다. 맞은 직후에만 넘는다 */
     q.sp=(q.sp||0)+((Math.abs(o.x-q.hx)/dt)-(q.sp||0))*Math.min(1,dt*8); q.hx=o.x; foeSound(o,q,f); } }
// 몬스터가 바라보는 쪽(-1~1): 돌아설 때 옆으로 붙은 얼굴과 더듬이가 정면을 거쳐 반대쪽으로 미끄러진다
function foeTurn(o){ const q=FEELF.get(o); const v=q&&q.yd!=null&&!titleOn?q.yd:o.dir<0?-1:1; return o.kind==='snail'?(v<0?-1:1)*Math.max(0.42,Math.abs(v)):v; }   // 달팽이는 몸 전체를 좌우로 뒤집어 그리므로 너무 얇아지지 않게 한다
const WADDLE={grunt:[7,0.07],spiky:[9,0.035],bomber:[9,0.08],thrower:[6.4,0.06],guard:[5,0.03],snail:[3,0.025]};
drawMonster=(function(_d){ return function(o){ const q=FEELF.get(o); if(!q||titleOn) return _d.apply(this,arguments); const p0=o.pop, d0=o.dir, w=WADDLE[o.kind], mv=clamp((q.sp||0)/40,0,1);
  o.pop=q.p+(o.kind==='flyer'||o.kind==='ghost'?0:0.014*Math.sin(T*3.1+(o.ph||0)*2)); o.dir=q.d; ctx.save();
  if(w&&mv>0.05){ const s=Math.sin(T*w[0]+(o.ph||0)); ctx.translate(o.x,o.y+o.r); ctx.rotate(s*w[1]*mv); ctx.translate(-o.x,-o.y-o.r-Math.abs(s)*2.2*mv); }
  else if(o.kind==='flyer'){ ctx.translate(o.x,o.y+Math.sin(T*14+(o.ph||0))*-2.4); ctx.rotate(clamp((q.sp||0)/900,0,0.2)*q.d); ctx.translate(-o.x,-o.y); }
  try{ return _d.apply(this,arguments); } finally{ ctx.restore(); o.pop=p0; o.dir=d0; } }; })(drawMonster);

// ───────── 4. 소리: 걸으면 발소리, 구르면 구르는 소리, 빠르게 날면 바람 소리. 친구마다 내려앉는 소리가 다르다
// 발소리는 땅의 재질을 따른다 [소리, 크기, 높이]
const STEPS={1:['fx_tock',0.2,1.5],2:['fx_rustle',1.5,1],3:['fx_tick',0.5,0.8],4:['fx_wood',0.22,1.35],5:['fx_tock',0.17,1.95]};
function stepFoot(b){ const n=Math.floor(HERO.ph/Math.PI); if(n===JEL.step) return; JEL.step=n; if(!AC||!(b.on||b.gT<0.06)||T-(JEL.ft||-9)<0.115&&T>=(JEL.ft||-9)) return; const sp=Math.abs(b.vx||0); if(sp<45||sp>760) return; JEL.ft=T;
  const v=clamp(0.55+sp/700,0.5,1.1)*(n%2?0.82:1), rt=(n%2?0.94:1.05)*(COMPID==='torr'?0.72:COMPID==='sparkle'?1.18:1);
  if(state==='flesh'){ if(hasS('fx_squish')) fxPlay('fx_squish',0.3*v,1.35*rt); return; } const S0=STEPS[LV.world||1]; if(hasS(S0[0])) fxPlay(S0[0],S0[1]*v,S0[2]*rt); }
const LANDS={wakppu:v=>fxPlay('fx_squish',0.75*v,1.15),sparkle:v=>tuned('fx_glock',7,0,0.05*v,1),torr:v=>fxPlay('fx_wood',0.9*v,0.55),chewy:v=>{ fxPlay('fx_squish',1.1*v,0.72); fxPlay('fx_boing',0.3*v,0.7,0.05); },rainbow:v=>tuned('fx_kalimba',4,0,0.09*v)};
function stepLand(b){ const on=b.on||b.gT<0.03; if(on&&!JEL.on&&(b.air||JEL.air||0)>0.22&&(T-JEL.land>0.3||T<JEL.land)){ JEL.land=T; if(AC&&hasS('fx_squish')) LANDS[COMPID](clamp((JEL.fall||0)/900,0.35,1.1)); } JEL.on=on; if(!on){ JEL.fall=Math.max(0,b.vy||0); JEL.air=(JEL.air||0)+STEP; } else JEL.air=0; }
// 이어지는 소리 둘: 구르는 소리(낮은 웅웅거림에 왁스가 톡톡 튀는 결)와 바람 소리. 한 번 만들어 계속 돌리고 크기와 빠르기만 바꾼다
const ROLL={ready:false,src:null,g:null,air:null,ag:null,f:null,gv:-1,av:-1};
function rollMake(){ if(ROLL.ready||!AC||!sfx) return; ROLL.ready=true; const sr=AC.sampleRate, n=sr*2, B=AC.createBuffer(1,n,sr), x=B.getChannelData(0), A=AC.createBuffer(1,n,sr), y=A.getChannelData(0); let lp=0, h=7;
  const R=()=>{ h=(h*16807)%2147483647; return h/2147483647*2-1; }; for(let i=0;i<n;i++){ lp=lp*0.965+R()*0.035; const t=i/sr; x[i]=lp*2.6*(0.72+0.28*Math.sin(TAU*9*t)); y[i]=R()*0.5; }
  for(let k=0;k<46;k++){ const p=Math.floor((R()*0.5+0.5)*(n-900)), a=0.05+0.11*(R()*0.5+0.5), w=0.09+0.1*(R()*0.5+0.5); for(let i=0;i<700;i++) x[p+i]+=a*Math.sin(i*w)*Math.exp(-i/110); }
  for(const b of [x,y]) for(let i=0;i<2000;i++){ const k=i/2000; b[n-2000+i]=b[n-2000+i]*(1-k)+b[i]*k; }   // 이음매를 없앤다
  const mk=(buf,ty,fq,q)=>{ const s=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=buf; s.loop=true; s.loopStart=2000/sr; f.type=ty; f.frequency.value=fq; f.Q.value=q; g.gain.value=0; s.connect(f).connect(g).connect(SPC.dry||sfx); s.start(); return [s,g,f]; };
  [ROLL.src,ROLL.g,ROLL.f]=mk(B,'lowpass',900,0.5); [ROLL.air,ROLL.ag,ROLL.af]=mk(A,'bandpass',700,0.9); }
function rollSet(){ if(!AC||!sfx) return; if(!ROLL.ready){ if(titleOn||!LV||!SPC.ready) return; try{ rollMake(); }catch(_){ return; } } if(!ROLL.g) return; const b=focus(), live=!titleOn&&!paused&&LV&&!stage.cleared&&(state==='shell'||state==='flesh'), sp=Math.hypot(b.vx||0,b.vy||0), gx=Math.abs(b.vx||0), on=b.on||b.gT<0.05;
  const g=live&&on&&gx>260?clamp((gx-260)/900,0,1)*(state==='flesh'?0.026:0.06)*(COMPID==='torr'?1.25:1):0, a=live&&!on&&sp>620?clamp((sp-620)/1300,0,1)*0.04:0, t=AC.currentTime;
  if(Math.abs(g-ROLL.gv)>0.002||g===0&&ROLL.gv!==0){ ROLL.gv=g; ROLL.g.gain.setTargetAtTime(g,t,g?0.05:0.035); } if(g){ const rt=clamp(0.62+gx/1500,0.6,1.7)*(COMPID==='torr'?0.8:COMPID==='sparkle'?1.12:1); ROLL.src.playbackRate.setTargetAtTime(rt,t,0.06); ROLL.f.frequency.setTargetAtTime(420+gx*0.75,t,0.06); }
  if(Math.abs(a-ROLL.av)>0.002||a===0&&ROLL.av!==0){ ROLL.av=a; ROLL.ag.gain.setTargetAtTime(a,t,a?0.09:0.06); } if(a) ROLL.af.frequency.setTargetAtTime(420+sp*0.5,t,0.08); }
// 적의 기척: 가까이 있는 것만, 있는 쪽에서 작게 난다
function near01(o,f,D){ return clamp(1-Math.abs(o.x-f.x)/D,0,1); }
function foeSound(o,q,f){ if(!AC||titleOn||(state!=='shell'&&state!=='flesh')) return; const nr=near01(o,f,620); if(nr<=0) return;
  if(o.alertT!==q.al){ q.al=o.alertT; if(T-JEL.alert>0.35||T<JEL.alert){ JEL.alert=T; const k=clamp(30/(o.r||30),0.7,1.5); sndAt(o.x,()=>{ const t=AC.currentTime; tone(t,0.06,'triangle',620*k,860*k,0.05*nr+0.02); tone(t+0.075,0.1,'triangle',880*k,1240*k,0.06*nr+0.02); }); } return; }
  const gap=T-JEL.foe; if(gap<0.1&&gap>=0) return; const s=Math.sin(T*({grunt:7,bomber:9,thrower:6.4,flyer:14}[o.kind]||0)+(o.ph||0)), was=q.s0||0; q.s0=s;
  if((o.kind==='grunt'||o.kind==='bomber')&&(was<=0)!==(s<=0)&&(q.sp||0)>12&&hasS('fx_tock')){ JEL.foe=T; sndAt(o.x,()=>fxPlay('fx_tock',0.13*nr,o.kind==='grunt'?0.85:1.7)); }
  else if(o.kind==='flyer'&&was>0&&s<=0&&hasS('fx_rustle')){ JEL.foe=T; sndAt(o.x,()=>fxPlay('fx_rustle',1.2*nr,0.7)); }
  else if((o.kind==='hopper'||o.kind==='thrower')&&(q.y||0)>8&&(o.yy||0)<=8&&hasS('fx_boing')){ JEL.foe=T; sndAt(o.x,()=>fxPlay('fx_boing',0.32*nr,o.kind==='hopper'?1.75:2.1)); }
  q.y=o.yy||0; }

step=(function(_s){ return function(dt){ const r=_s.apply(this,arguments); if(!LV||titleOn) return r; stepShellSpring(dt); stepFace(dt); stepFoeFeel(dt); if(state==='shell'||state==='flesh'){ const f=focus(); stepFoot(f); stepLand(f); } return r; }; })(step);
render=(function(_r){ return function(dt){ HERO.dt=dt||0.016; rollSet(); return _r.apply(this,arguments); }; })(render);
