// ════════ 엔딩 여행: 되살아난 다섯 월드를 다 함께 돌고, 크레딧이 올라간다 ════════
// 그림으로 흉내 내지 않고 실제 스테이지를 불러와 달린다. 적과 장애물은 치우고, 마을 친구들과 이제는 친구가 된 대장들이 길가에서 노래한다.
// 음악(bgm_credits)은 네 마디마다 다른 친구의 악기가 이끈다. 월드가 바뀌는 때를 그 마디에 맞췄다.
'use strict';
const TOURS=[
  {id:'s12',t:0,en:'Every morning on the Wax Hills starts with a song again.',ko:'왁스 언덕의 아침은 다시 노래로 시작해.'},
  {id:'s21',t:11.4,en:'The Slime Swamp hums along, bubble by bubble.',ko:'슬라임 늪은 보글보글 따라 부르고,'},
  {id:'s31',t:19.0,en:'In Marble Valley, the marbles roll just for fun.',ko:'구슬 골짜기에선 구슬들이 놀러 다녀.'},
  {id:'s41',t:26.7,en:'The Mallang Forest is warm. Nobody shivers anymore.',ko:'말랑이 숲은 따뜻해졌어. 이제 아무도 떨지 않아.'},
  {id:'s51',t:34.3,en:'And on the Click Tower, a small candle is smiling.',ko:'그리고 딸깍 탑 위에서는, 작아진 큰 초가 웃고 있어.'} ];
const TOUR={on:false,t:0,i:-1,x0:0,v:0,fin:49.5,end:73,done:null,pals:[]};
Object.assign(I18N.ko,{crMake:'기획 · 제작',crHero:'함께 굴러간 친구들',crBoss:'맞서 싸웠지만, 이제는 친구',crHome:n=>'집으로 돌아온 말랑이 '+n+'명',crAI:'함께 만든 AI',crMusic:'음악 소리',crYou:'그리고 여기까지 함께 굴러 준',crYou2:'너!',finMsg:'불은 나눌수록 밝아지고\n노래는 함께 부를수록 커져',finSub:'네가 나눠 준 작은 불, 고마워!'});
Object.assign(I18N.en,{crMake:'Created by',crHero:'The friends who rolled along',crBoss:'Once foes, now friends',crHome:n=>n+' Mallangs back home',crAI:'Made together with',crMusic:'Sound of the music',crYou:'And the one who rolled all the way here',crYou2:'YOU!',finMsg:'A flame grows brighter when you share it.\nA song grows bigger when we sing it together.',finSub:'Thank you for sharing your little light!'});
{ const st=document.createElement('style'); st.textContent=`
#credits{position:fixed;inset:0;z-index:7;overflow:hidden;pointer-events:auto}#credits[hidden]{display:none}
#credits .roll{position:absolute;right:calc(3vw + env(safe-area-inset-right));top:0;width:min(44vw,430px);text-align:center;color:#fffdf4;font:800 clamp(13px,2.5vh,20px)/1.5 "Nunito",system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;-webkit-text-stroke:4px #5b3f70;paint-order:stroke fill;word-break:keep-all;will-change:transform}
#credits .roll h1{margin:0 0 .2em;font:900 clamp(34px,11vh,76px)/1 'Black Han Sans','Arial Black',system-ui,sans-serif;color:#ffe07a;-webkit-text-stroke:9px #b4552e}
#credits .roll h2{margin:3.2em 0 .5em;font:800 clamp(11px,2.1vh,16px)/1.3 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#ffd9ea;letter-spacing:.08em}
#credits .roll p{margin:.1em 0;font-size:1.25em}#credits .roll .big{font-size:1.9em;color:#ffe07a}
#credits .roll .who{display:flex;align-items:center;justify-content:center;gap:.6em;margin:.15em 0;font-size:1.25em}
#credits .cap{position:absolute;left:calc(4vw + env(safe-area-inset-left));bottom:calc(4vh + env(safe-area-inset-bottom));max-width:46vw;font:800 clamp(14px,3.6vh,26px)/1.35 "Nunito",system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#fffdf6;-webkit-text-stroke:5px #5b3f70;paint-order:stroke fill;word-break:keep-all;transition:opacity .5s}
#credits .msg{position:absolute;left:0;right:0;top:9vh;text-align:center;white-space:pre-line;font:900 clamp(22px,7.4vh,52px)/1.3 "Nunito",system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#fff3c4;-webkit-text-stroke:8px #6b3f6e;paint-order:stroke fill;opacity:0;transition:opacity 1.6s;word-break:keep-all}
#credits .msg small{display:block;margin-top:.5em;font-size:.52em;color:#ffffff;-webkit-text-stroke:5px #6b3f6e}
#credits .skip{position:absolute;top:calc(12px + env(safe-area-inset-top));left:calc(14px + env(safe-area-inset-left));border:0;border-radius:18px;padding:9px 16px;background:rgba(255,252,246,.8);font:800 13px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#6a5a72;cursor:pointer}`; document.head.appendChild(st); }
const credEl=document.createElement('div'); credEl.id='credits'; credEl.hidden=true; credEl.innerHTML='<div class="roll"></div><div class="cap"></div><div class="msg"></div><button class="skip"></button>'; document.body.appendChild(credEl);
function creditsHTML(){ const who=(id,sub)=>'<div class="who">'+compSVG(COMPS[id],false,46)+'<span>'+compName(COMPS[id])+(sub||'')+'</span></div>', n=villageCount();
  return '<h1>WAK &amp; ROLL</h1><p>'+(LANG==='ko'?'왁앤롤':'')+'</p><h2>'+tr('crMake')+'</h2><p class="big">HERSOFT</p><h2>'+tr('crHero')+'</h2>'+who('wakppu',LANG==='ko'?' · 초롱':' · Chorong')+COMP_ORDER.slice(1).map(c=>who(c)).join('')
    +'<h2>'+tr('crBoss')+'</h2>'+['b1','b2','b3','b4','b5'].map(b=>'<p>'+nm(BOSSNAME[b])+'</p>').join('')+(n?'<h2>&nbsp;</h2><p>'+tr('crHome',n)+'</p>':'')
    +'<h2>'+tr('crAI')+'</h2><p>Claude</p><p>'+(LANG==='ko'?'아스트라':'Astra')+'</p><p>Gemini</p><h2>'+tr('crMusic')+'</h2><p>GeneralUser GS</p><h2>'+tr('crYou')+'</h2><p class="big">'+tr('crYou2')+'</p>'; }
// 바위도 구덩이도 없는 평화로운 길을 찾는다
function tourSpot(need){ let best=[LV.start||600,-1e9]; for(let x=Math.max(500,(LV.start||400));x<LEN-need-700;x+=200){ let s=0; for(const r of rocks) if(r.x<x+need+350&&r.x+r.w>x-420&&r.h>12) s-=r.sticky?900:500; if(typeof PITS!=='undefined') for(const p of PITS) if(p.a<x+need+300&&p.b>x-400) s-=900; for(const k of MECH.sticky) if(k.x>x-400&&k.x<x+need+350) s-=900;
    let mx=-1e9,mn=1e9; for(let q=0;q<=need;q+=100){ const y=gY(x+q); mx=Math.max(mx,y); mn=Math.min(mn,y); } const amp=mx-mn; s-=Math.abs(amp-150)*0.8+Math.max(0,amp-320)*3; if(s>best[1]) best=[x,s]; } return best[0]; }
function tourLoad(i){ const S5=TOURS[i], dur=(i<4?TOURS[i+1].t:TOUR.fin)-S5.t, v=i<4?300:250; TOUR.i=i; loadLevel(S5.id); titleOn=true; TOUR.x0=tourSpot(v*dur+500); TOUR.v=v; const a=TOUR.x0-500, b=TOUR.x0+v*dur+900;
  // 싸움에 쓰던 것은 모두 치운다
  waxes.length=0; if(typeof FOES!=='undefined') FOES.length=0; PROJ.length=0; pickups.length=0; springs.length=0; if(typeof RINGS!=='undefined') RINGS.length=0; if(typeof DASH!=='undefined') DASH.length=0; if(typeof PLATS!=='undefined') PLATS.length=0; if(typeof RETRY!=='undefined'&&RETRY.marks) RETRY.marks=[]; if(typeof WG!=='undefined') WG.lumps=[]; if(typeof COLL!=='undefined') COLL.length=0;
  Object.assign(MECH,{drips:[],hot:[],marbles:[],launchers:[],keys:[],gates:[],scales:[],events:[],chase:null,sticky:[],candles:[]}); for(let k=rocks.length-1;k>=0;k--) if(rocks[k].x<b&&rocks[k].x+rocks[k].w>a) rocks.splice(k,1); LV=Object.assign({},LV,{exit:0,dark:0});
  setComp('wakppu'); state='shell'; ball.size=12; ball.r=shellR(12); ball.x=TOUR.x0; ball.y=gY(ball.x)-ball.r; ball.cracks=0; ball.crk=[]; ball.inv=0; ball.coat=1; ball.over=0; ball.overK=0; cam.x=ball.x; cam.y=gY(ball.x)-90; cam.z=0.95;
  // 길가의 관객: 마을 친구 셋씩, 가운데쯤에는 그 월드의 대장
  TOUR.pals=[]; for(let x=TOUR.x0+330,k=0;x<b;x+=250,k++) TOUR.pals.push({x,k,c:FRIENDC[(k*3+i)%7],lamp:k%2===0}); TOUR.boss=TOUR.x0+v*dur*(i<4?0.58:0.72);
  credEl.querySelector('.cap').style.opacity=0; TOUR.said=false; }
function playTour(done){ TOUR.on=true; TOUR.t=0; TOUR.i=-1; TOUR.done=done; TOUR.fini=false; TOUR.h=0; uiEl.hidden=true; rescueEl.hidden=true; titleEl.hidden=true; credEl.hidden=false; credEl.querySelector('.skip').textContent=tr('skip')+' ›'; credEl.querySelector('.msg').style.opacity=0; credEl.querySelector('.msg').innerHTML=tr('finMsg').replace(/</g,'&lt;')+'<small>'+tr('finSub')+'</small>'; const r=credEl.querySelector('.roll'); r.innerHTML=creditsHTML(); r.style.transform='translateY('+innerHeight+'px)'; fillHart(r);
  capQ=[]; capNext(true); { const c=document.getElementById('parclock'); if(c) c.style.display='none'; } if(AC&&mus){ mus.gain.cancelScheduledValues(AC.currentTime); mus.gain.setTargetAtTime(0.6,AC.currentTime,0.2); } playSting('bgm_credits',true); tourLoad(0); }
function tourEnd(){ if(!TOUR.on) return; TOUR.on=false; credEl.hidden=true; const d=TOUR.done; TOUR.done=null; if(d) d(); }
credEl.querySelector('.skip').onclick=e=>{ e.stopPropagation(); stopSting(true); tourEnd(); };
function tourTick(dt){ TOUR.t+=dt; const t=TOUR.t; if(t<TOUR.fin){ let i=0; for(let k=0;k<5;k++) if(t>=TOURS[k].t) i=k; if(i!==TOUR.i) tourLoad(i); const q=t-TOURS[i].t, b=ball; if(q>0.6&&!TOUR.said){ TOUR.said=true; const c=credEl.querySelector('.cap'); c.textContent=TOURS[i][LANG]||TOURS[i].en; c.style.opacity=NARR.subs?1:0; } b.x=TOUR.x0+TOUR.v*q; const hop=Math.max(0,Math.sin(t*3.3))*(Math.sin(t*0.55)>0.2?46:8); b.y=gY(b.x)-b.r-hop; b.vx=TOUR.v; b.vy=0; b.on=hop<2; b.ang+=TOUR.v/b.r*dt; b.face='happy'; b.faceT=9; b.idle=0; }
  else if(!TOUR.fini){ TOUR.fini=true; credEl.querySelector('.cap').style.opacity=0; TOUR.ft=0; }
  if(TOUR.fini) TOUR.ft+=dt;
  // 크레딧은 마지막 장면의 글이 나오기 전에 모두 올라간다
  const r=credEl.querySelector('.roll'); if(!TOUR.h) TOUR.h=r.offsetHeight||1; const k=clamp((t-2.5)/(TOUR.fin+7-2.5),0,1); r.style.transform='translateY('+(innerHeight-(innerHeight+TOUR.h+20)*k).toFixed(1)+'px)'; if(t>TOUR.fin+7.6) credEl.querySelector('.msg').style.opacity=1;
  if(t>TOUR.end) tourEnd(); }
// 여행하는 동안의 화면: 게임 그림을 그대로 쓰되 카메라만 옆으로 따라간다
chaseCam=(function(_c){ return function(dt,f){ if(!TOUR.on) return _c(dt,f); cam.z=1.12; const s=S*cam.z; cam.x=clamp(ball.x+W*0.02/s,W/2/s+8,LEN-W/2/s-8); cam.y+=(gY(ball.x)-85-cam.y)*Math.min(1,dt*3); }; })(chaseCam);
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); if(!TOUR.on||TOUR.fini) return; const t=TOUR.t;
  for(const p of TOUR.pals){ if(p.x<x0-60||p.x>x1+60||Math.abs(p.x-TOUR.boss)<150) continue; const y=gY(p.x), j=Math.abs(Math.sin(t*3.3+p.k))*13; if(p.lamp) drawStub(p.x+34,gY(p.x+34),true,false); bkMallang(p.x,y-21-j,20,p.c,{face:'happy',sq:(1-j/13)*0.08}); const n=(t*0.6+p.k*0.37)%1; bkNote(p.x+14,y-54-n*46,20,1-n,FRIENDC[(p.k+2)%7]); }
  // 이제는 친구가 된 대장
  if(TOUR.boss>x0-200&&TOUR.boss<x1+200){ const x=TOUR.boss, y=gY(x), w=TOUR.i+1; if(w===5) drawKing({x,y:y+4,s:0.42,mood:'happy',fl:0.8,glow:0.7,crown:true,lean:Math.sin(t*3.3)*0.07,sq:Math.sin(t*6.6)*0.02}); else { WM.t=T; wmBoss(w,x,y-Math.abs(Math.sin(t*3.3))*10,1.7,'pal'); } }
  // 뒤따르는 네 친구
  COMP_ORDER.slice(1).forEach((c,i)=>{ const x=ball.x-82*(i+1), j=Math.max(0,Math.sin(t*3.3-0.5*(i+1)))*(18+i*3); drawHero(c,x,gY(clamp(x,0,LEN))-28-j,29,{face:'happy',shell:true,rot:Math.sin(t*3.3-i)*0.08,lift:j/29}); }); }; })(drawMechFront);
// 마지막 장면: 다 함께 모인 밤. 가운데에는 작아진 큰 초
function tourFinal(t){ const u=H/300; kfNight(1); teStars(60,T,0.5); for(const b of [[0.14,0.3,0.4,'rgba(255,159,184,A)'],[0.86,0.28,1.1,'rgba(255,214,122,A)'],[0.28,0.16,1.9,'rgba(160,210,255,A)'],[0.72,0.15,2.6,'rgba(199,162,255,A)'],[0.5,0.1,3.2,'rgba(159,224,181,A)']]) teBurst(W*b[0],H*b[1],50*u,((t-b[2])%3.2+3.2)%3.2,b[3]);
  for(let i=0;i<14;i++){ const p=(t*0.06+hsh(i*3.3))%1; teLantern(W*(0.03+0.072*i)+Math.sin(T+i)*9*u,H*(0.72-0.7*p),6*u,['#ffcf7a','#ffb7c8','#ffe6a0'][i%3],Math.min(1,p*5)*(1-p)); }
  bkHills(H*0.7,'#6a56a0',12*u,0.007,1); for(let i=0;i<9;i++) bkHouse(W*(0.04+0.115*i),H*0.755,0.7*u,true); ctx.fillStyle='#e7b9d2'; ctx.beginPath(); ctx.ellipse(W/2,H*1.04,W*0.9,H*0.29,0,0,TAU); ctx.fill();
  const g=ctx.createRadialGradient(W/2,H*0.62,8,W/2,H*0.62,H*0.6); g.addColorStop(0,'rgba(255,222,140,.8)'); g.addColorStop(1,'rgba(255,210,130,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for(let i=0;i<16;i++){ const x=W*(0.03+0.0627*i); if(Math.abs(x-W/2)<W*0.24) continue; const j=Math.abs(Math.sin(t*3.3+i*0.8))*11*u; bkMallang(x,H*(0.83+(i%2)*0.03)-j,13*u,FRIENDC[i%7],{face:'happy'}); }
  for(let w=1;w<5;w++){ WM.t=T; wmBoss(w,W*[0,0.09,0.21,0.78,0.92][w],H*0.93-Math.abs(Math.sin(t*3.3+w))*8*u,0.7*u,'pal'); }
  kfSmallKing(W/2,H*0.86,0.31*u,{mood:'happy',fl:0.85,glow:0.7,crown:true,lean:Math.sin(t*3.3)*0.07,sq:Math.sin(t*6.6)*0.02});
  [['sparkle',-1.42],['torr',1.42],['chewy',-0.78],['rainbow',0.78],['wakppu',0]].forEach(([c,q],i)=>{ const x=W/2+q*92*u, j=Math.abs(Math.sin(t*3.3+i*0.7))*12*u, r=(c==='wakppu'?27:23)*u, y=H*(c==='wakppu'?0.92:0.885)-j; drawHero(c,x,y,r,{face:'happy',shell:true,sq:(1-j/(12*u))*0.05,lift:j/r}); const n=(t*0.5+i*0.23)%1; bkNote(x+r,y-r-n*40*u,16*u,1-n,c); }); if(t<0.8){ ctx.fillStyle='rgba(255,250,240,'+(1-t/0.8)+')'; ctx.fillRect(0,0,W,H); } }
render=(function(_r){ return function(dt){ if(!TOUR.on) return _r(dt); tourTick(dt); if(!TOUR.on) return _r(dt); if(TOUR.fini){ ctx.setTransform(DPR,0,0,DPR,0,0); tourFinal(TOUR.ft); return; } _r(dt); ctx.setTransform(DPR,0,0,DPR,0,0); const q=TOUR.t-TOURS[TOUR.i].t, nx=(TOUR.i<4?TOURS[TOUR.i+1].t:TOUR.fin)-TOUR.t, a=Math.max(1-q/0.7,1-nx/0.5,0); if(a>0){ ctx.fillStyle='rgba(255,250,240,'+Math.min(1,a)+')'; ctx.fillRect(0,0,W,H); } }; })(render);
mixBgm=(function(_m){ return function(){ if(!TOUR.on) return _m.apply(this,arguments); if(!AC) return; if(bgm) bgm.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.2); if(titleSrc) titleSrc.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.1); }; })(mixBgm);
// 이야기 → 여행과 크레딧 → 끝 카드
startEnding=function(B){ B.phase='ending'; B.t=0; PROG.ended=true; recordBossWin(); saveProg(); stage.cleared=true; stage.clearT=T; if(press){ press=null; pressStop(); } uiEl.hidden=true; rescueEl.hidden=true; capQ=[]; capNext(true);
  if(AC&&mus){ mus.gain.cancelScheduledValues(AC.currentTime); mus.gain.setTargetAtTime(0.55,AC.currentTime,0.5); } playSting('bgm_ending',true); ensureS('bgm_credits'); if(bgm) bgm.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.5); say('wow',true); MECH.ending={t:0,step:()=>{},draw:()=>{},screen:()=>{}};
  const run=RUN; runLater(1.6,()=>{ if(run===RUN&&!titleOn&&MECH.boss===B) playBook('outro',()=>playTour(()=>showEndCard())); },{afterClear:true}); };
toTitle=(function(_t){ return function(){ if(TOUR.on){ TOUR.on=false; TOUR.done=null; credEl.hidden=true; } return _t.apply(this,arguments); }; })(toTitle);
openMap=(function(_o){ return function(){ if(TOUR.on){ TOUR.on=false; TOUR.done=null; credEl.hidden=true; stopSting(true); } return _o.apply(this,arguments); }; })(openMap);
