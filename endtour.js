// ════════ 엔딩 여행: 되살아난 다섯 월드를 다 함께 돌고, 크레딧이 올라간다 ════════
// 그림으로 흉내 내지 않고 실제 스테이지를 불러와 달린다. 적과 장애물은 치우고, 마을 친구들과 이제는 친구가 된 대장들이 길가에서 노래한다.
// 음악(bgm_credits)은 게임의 노래들을 오케스트라로 엮은 모음곡이다. 월드가 바뀌는 때를 그 월드의 노래가 시작하는 마디에, 밤하늘의 불꽃은 센박에 맞췄다.
// 시각은 music/score.py의 credits()에서 나온 값이다. 곡의 빠르기를 고치면 여기도 함께 고친다.
'use strict';
const TOURS=[
  {id:'s12',t:0,en:'Every morning on the Wax Hills starts with a song again.',ko:'왁스 언덕의 아침은 다시 노래로 시작해.'},
  {id:'s21',t:19.05,en:'The Slime Swamp hums along, bubble by bubble.',ko:'슬라임 늪은 보글보글 따라 부르고,'},
  {id:'s31',t:34.29,en:'In Marble Valley, the marbles roll just for fun.',ko:'구슬 골짜기에선 구슬들이 놀러 다녀.'},
  {id:'s41',t:49.52,en:'The Mallang Forest is warm. Nobody shivers anymore.',ko:'말랑이 숲은 따뜻해졌어. 이제 아무도 떨지 않아.'},
  {id:'s51',t:64.76,en:'And on the Click Tower, a small candle is smiling.',ko:'그리고 딸깍 탑 위에서는, 작아진 큰 초가 웃고 있어.'},
  {id:'s11',t:83.89,en:'Now, everyone together, all the way home!',ko:'이제 모두 함께, 집으로!'} ];
// 불꽃이 터지는 때와 크기(0 멀리, 1 작게, 2 크게, 3 아주 크게)
const TOURFW=[[100.6,3],[101.65,1],[102.71,1],[103.76,1],[104.29,1],[104.82,1],[105.88,1],[106.94,1],[108.0,1],[108.53,1],[109.07,2],[110.13,1],[111.2,1],[112.26,1],[112.8,1],[113.33,1],[114.4,1],[115.47,1],[116.57,1],[117.15,1],[117.74,2],[118.34,1],[118.95,2],[119.58,1],[120.2,2],[120.84,1],[121.49,2],[122.15,1],[122.81,2],[123.49,1],[124.18,2],[124.88,1],[125.58,3],[125.67,2],[125.76,2],[125.9,2],[126.15,2],[126.64,1],[127.15,1],[127.65,1],[128.97,0],[130.97,0],[134.41,0],[138.01,0]];
const TOUR={on:false,view:false,t:0,i:-1,x0:0,v:0,fin:100.45,end:146.53,done:null,pals:[]};
Object.assign(I18N.ko,{crMake:'기획 · 제작',crHero:'함께 굴러간 친구들',crBoss:'앞을 막아선 왁스 대장들',crHome:n=>'집으로 돌아온 말랑이 '+n+'명',crMusic:'음악 소리',crYou:'그리고 여기까지 함께 굴러 준',crYou2:'너!',finMsg:'불은 나눌수록 밝아지고\n노래는 함께 부를수록 커져',finSub:'네가 나눠 준 작은 불, 고마워!'});
Object.assign(I18N.en,{crMake:'Created by',crHero:'The friends who rolled along',crBoss:'The wax that stood in the way',crHome:n=>n+' Mallangs back home',crMusic:'Sound of the music',crYou:'And the one who rolled all the way here',crYou2:'YOU!',finMsg:'A flame grows brighter when you share it.\nA song grows bigger when we sing it together.',finSub:'Thank you for sharing your little light!'});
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
function creditsHTML(){ const who=id=>'<div class="who">'+compSVG(COMPS[id],false,46)+'<span>'+(COMPS[id].nameEnd?nm(COMPS[id].nameEnd):compName(COMPS[id]))+'</span></div>', n=villageCount();
  return '<h1>WAK &amp; ROLL</h1><p>'+(LANG==='ko'?'왁앤롤':'')+'</p><h2>'+tr('crMake')+'</h2><p class="big">HERSOFT</p><h2>'+tr('crHero')+'</h2>'+who('wakppu')+COMP_ORDER.slice(1).map(c=>who(c)).join('')
    +'<h2>'+tr('crBoss')+'</h2>'+['b1','b2','b3','b4','b5'].map(b=>'<p>'+nm(BOSSNAME[b])+'</p>').join('')+(n?'<h2>&nbsp;</h2><p>'+tr('crHome',n)+'</p>':'')
    +'<h2>'+tr('crMusic')+'</h2><p>GeneralUser GS</p><h2>'+tr('crYou')+'</h2><p class="big">'+tr('crYou2')+'</p>'; }
// 바위도 구덩이도 없는 평화로운 길을 찾는다
function tourSpot(need){ let best=[LV.start||600,-1e9]; for(let x=Math.max(500,(LV.start||400));x<LEN-need-700;x+=200){ let s=0; for(const r of rocks) if(r.x<x+need+350&&r.x+r.w>x-420&&r.h>12) s-=r.sticky?900:500; if(typeof PITS!=='undefined') for(const p of PITS) if(p.a<x+need+300&&p.b>x-400) s-=900; for(const k of MECH.sticky) if(k.x>x-400&&k.x<x+need+350) s-=900;
    let mx=-1e9,mn=1e9; for(let q=0;q<=need;q+=100){ const y=gY(x+q); mx=Math.max(mx,y); mn=Math.min(mn,y); } const amp=mx-mn; s-=Math.abs(amp-150)*0.8+Math.max(0,amp-320)*3; if(s>best[1]) best=[x,s]; } return best[0]; }
function tourLoad(i){ const S5=TOURS[i], dur=(i<TOURS.length-1?TOURS[i+1].t:TOUR.fin)-S5.t, v=i===5?330:270; TOUR.i=i; { const song=stingSrc; stingSrc=null; loadLevel(S5.id); stingSrc=song; }   /* 판을 불러올 때 음악을 끄는데, 여행의 노래는 끊기면 안 된다 */ titleOn=true; TOUR.x0=tourSpot(v*dur+500); TOUR.v=v; const a=TOUR.x0-500, b=TOUR.x0+v*dur+900;
  // 싸움에 쓰던 것은 모두 치운다
  waxes.length=0; if(typeof FOES!=='undefined') FOES.length=0; PROJ.length=0; pickups.length=0; springs.length=0; if(typeof RINGS!=='undefined') RINGS.length=0; if(typeof DASH!=='undefined') DASH.length=0; if(typeof PLATS!=='undefined') PLATS.length=0; if(typeof RETRY!=='undefined'&&RETRY.marks) RETRY.marks=[]; if(typeof WG!=='undefined') WG.lumps=[]; if(typeof COLL!=='undefined') COLL.length=0;
  Object.assign(MECH,{drips:[],hot:[],marbles:[],launchers:[],keys:[],gates:[],scales:[],events:[],chase:null,sticky:[],candles:[]}); for(let k=rocks.length-1;k>=0;k--) if(rocks[k].x<b&&rocks[k].x+rocks[k].w>a) rocks.splice(k,1); LV=Object.assign({},LV,{exit:0,dark:0});
  setComp('wakppu'); state='shell'; ball.size=12; ball.r=shellR(12); ball.x=TOUR.x0; ball.y=gY(ball.x)-ball.r; ball.cracks=0; ball.crk=[]; ball.inv=0; ball.coat=1; ball.over=0; ball.overK=0; cam.x=ball.x; cam.y=gY(ball.x)-90; cam.z=0.95;
  // 길가의 관객: 마을 친구 셋씩, 가운데쯤에는 그 월드의 대장
  TOUR.pals=[]; for(let x=TOUR.x0+330,k=0;x<b;x+=250,k++) TOUR.pals.push({x,k,c:FRIENDC[(k*3+i)%7],lamp:k%2===0}); TOUR.boss=TOUR.x0+v*dur*0.6;
  credEl.querySelector('.cap').style.opacity=0; TOUR.said=false; }
function playTour(done){ TOUR.on=true; TOUR.t=0; TOUR.i=-1; TOUR.done=done; TOUR.fini=false; TOUR.h=0; TOUR.a0=null; TOUR.fw=0; TOUR.up=0; for(const k of FWS) ensureS(k); uiEl.hidden=true; rescueEl.hidden=true; titleEl.hidden=true; credEl.hidden=false; credEl.querySelector('.skip').textContent=tr('skip')+' ›'; credEl.querySelector('.msg').style.opacity=0; credEl.querySelector('.msg').innerHTML=tr('finMsg').replace(/</g,'&lt;')+'<small>'+tr('finSub')+'</small>'; const r=credEl.querySelector('.roll'); r.innerHTML=creditsHTML(); r.style.transform='translateY('+innerHeight+'px)'; fillHart(r);
  capQ=[]; capNext(true); { const c=document.getElementById('parclock'); if(c) c.style.display='none'; } if(AC&&mus){ mus.gain.cancelScheduledValues(AC.currentTime); mus.gain.setTargetAtTime(0.7,AC.currentTime,0.2); } playSting('bgm_credits',true); tourLoad(0); }
function tourEnd(){ if(!TOUR.on) return; TOUR.on=false; credEl.hidden=true; const d=TOUR.done; TOUR.done=null; if(d) d(); }
credEl.querySelector('.skip').onclick=e=>{ e.stopPropagation(); stopSting(true); tourEnd(); };
// 여행의 시계는 음악을 따른다: 화면이 버벅여도 월드와 불꽃이 곡의 박자에서 벗어나지 않는다
function tourClock(dt){ TOUR.t+=dt; if(!AC||AC.state!=='running'||!stingSrc||!stingSrc.src) return; if(TOUR.a0==null) TOUR.a0=AC.currentTime+0.02; const er=AC.currentTime-TOUR.a0-TOUR.t; TOUR.t+=er>1.5?er:clamp(er,-dt*0.6,dt*1.5); }
const FWCOL=[['255,93,115','255,209,102'],['76,201,240','255,255,255'],['179,136,255','255,138,216'],['122,229,130','255,243,176'],['255,169,77','255,224,102'],['255,107,107','116,192,252']];
function fwAt(i){ const p=TOURFW[i][1], h=k=>hsh(i*7.3+k*3.1); return {x:p===3?0.5+(i?(h(1)-0.5)*0.3:0):0.08+0.84*((i*0.382+0.2)%1), y:p===3?0.26:p===0?0.4+h(2)*0.1:0.12+h(2)*0.24, r:[34,56,82,122][p], c:FWCOL[(i*5+3)%FWCOL.length], q:h(4)}; }
const FWS=['fx_firework','fx_fwbig','fx_fwfar','fx_fwstar','fx_fwrise'];
// 소리(music/firework.py): 큰 것은 가슴을 울리고, 먼 것은 뒤늦게 낮게 들리고, 어떤 것은 별이 타닥타닥 쏟아진다. 터지는 자리에 따라 좌우로 나뉘어 들린다
function fwSound(k,i,v,rate,late){ if(!AC||!hasS(k)) return; let dest=sfx; if(AC.createStereoPanner){ dest=AC.createStereoPanner(); dest.pan.value=clamp((fwAt(i).x-0.5)*1.5,-0.8,0.8); dest.connect(sfx); } playS(k,{vol:v,rate,dest,t:late?AC.currentTime+late:0}); }
function fwTick(){ const t=TOUR.t; while(TOUR.up<TOURFW.length&&t>=TOURFW[TOUR.up][0]-0.75){ const i=TOUR.up++, p=TOURFW[i][1]; if((p>=2||p===1&&i%3===0)&&t<TOURFW[i][0]-0.4) fwSound('fx_fwrise',i,p>=2?0.2:0.12,0.92+hsh(i)*0.2); }
  while(TOUR.fw<TOURFW.length&&t>=TOURFW[TOUR.fw][0]){ const i=TOUR.fw++, p=TOURFW[i][1]; if(t<TOURFW[i][0]+0.5){ fwSound(p===0?'fx_fwfar':p===1?'fx_firework':'fx_fwbig',i,[0.4,0.5,0.6,0.85][p],[1,1.08,1.06,0.94][p]+(hsh(i*2.7)-0.5)*0.12); if(p===3||p===2||i%2) fwSound('fx_fwstar',i,p>=2?0.42:0.24,0.9+hsh(i*5)*0.25,0.28); if(p>=2) vib(p===3?[45]:[18]); } } }
function fwDraw(u){ const t=TOUR.t; ctx.save(); ctx.lineCap='round'; for(let i=0;i<TOURFW.length;i++){ const e=t-TOURFW[i][0]; if(e<-0.75||e>2.3) continue; const f=fwAt(i), X=W*f.x, Y=H*f.y;
    if(e<0){ const k=1+e/0.75, z=1-(1-k)*(1-k), y=lerp(H*0.72,Y,z), x=X+Math.sin(k*9)*3*u; ctx.strokeStyle='rgba(255,226,160,.55)'; ctx.lineWidth=2.4*u; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(X,y+(26*(1-k)+6)*u); ctx.stroke(); ctx.fillStyle='#fff6d0'; ctx.beginPath(); ctx.arc(x,y,2.4*u,0,TAU); ctx.fill(); continue; }
    const R=f.r*u, out=1-Math.exp(-e*2.6), fade=Math.max(0,1-Math.pow(e/2.3,2)); if(e<0.35){ const a=(1-e/0.35)*0.6, g=ctx.createRadialGradient(X,Y,1,X,Y,R*1.7); g.addColorStop(0,'rgba(255,250,225,'+a+')'); g.addColorStop(1,'rgba('+f.c[0]+',0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(X,Y,R*1.7,0,TAU); ctx.fill(); }
    const n=f.r>70?34:22; for(let ring=0;ring<2;ring++){ const m=ring?Math.round(n*0.55):n, rr=R*(ring?0.55:1); for(let j=0;j<m;j++){ const an=(j+ring*0.5)/m*TAU+f.q, sp=0.86+0.28*hsh(i*13+j*1.7+ring), d=rr*out*sp, d0=rr*(1-Math.exp(-Math.max(0,e-0.13)*2.6))*sp, gy=e*e*9*u, x=X+Math.cos(an)*d, y=Y+Math.sin(an)*d+gy, tw=e>1.1?0.5+0.5*Math.sin(T*31+j*9):1, a=fade*tw; if(a<0.03) continue; ctx.strokeStyle='rgba('+(e<0.18?'255,255,240':f.c[ring])+','+a.toFixed(2)+')'; ctx.lineWidth=(ring?1.8:2.5)*u*(1-e*0.22); ctx.beginPath(); ctx.moveTo(X+Math.cos(an)*d0,Y+Math.sin(an)*d0+gy*0.82); ctx.lineTo(x,y); ctx.stroke(); } } }
  ctx.restore(); }
function tourTick(dt){ if(TOUR.skipTo){ const t=TOUR.skipTo; TOUR.skipTo=0; TOUR.t=t; stopSting(); const it=SMP.bgm_credits; if(AC&&it){ const src=AC.createBufferSource(), g=AC.createGain(); src.buffer=it.bufs[0]; g.gain.value=it.gain??1; src.connect(g).connect(mus); src.start(AC.currentTime+0.02,t); stingSrc={src,g}; TOUR.a0=AC.currentTime+0.02-t; } }
  tourClock(dt); fwTick(); const t=TOUR.t; if(t<TOUR.fin){ let i=0; for(let k=0;k<TOURS.length;k++) if(t>=TOURS[k].t) i=k; if(i!==TOUR.i) tourLoad(i); const q=t-TOURS[i].t, b=ball; if(q>0.6&&!TOUR.said){ TOUR.said=true; const c=credEl.querySelector('.cap'); c.textContent=TOURS[i][LANG]||TOURS[i].en; c.style.opacity=NARR.subs?1:0; } b.x=TOUR.x0+TOUR.v*q; const hop=Math.max(0,Math.sin(t*3.3))*(Math.sin(t*0.55)>0.2?46:8); b.y=gY(b.x)-b.r-hop; b.vx=TOUR.v; b.vy=0; b.on=hop<2; b.ang+=TOUR.v/b.r*dt; b.face='happy'; b.faceT=9; b.idle=0; }
  else if(!TOUR.fini){ TOUR.fini=true; credEl.querySelector('.cap').style.opacity=0; TOUR.ft=0; }
  if(TOUR.fini) TOUR.ft+=dt;
  // 크레딧은 마지막 장면의 글이 나오기 전에 모두 올라간다
  const r=credEl.querySelector('.roll'); if(!TOUR.h) TOUR.h=r.offsetHeight||1; const k=clamp((t-2.5)/(TOUR.fin+7.5-2.5),0,1); r.style.transform='translateY('+(innerHeight-(innerHeight+TOUR.h+20)*k).toFixed(1)+'px)'; if(t>109.27) credEl.querySelector('.msg').style.opacity=1;
  if(t>TOUR.end) tourEnd(); }
// 여행하는 동안의 화면: 게임 그림을 그대로 쓰되 카메라만 옆으로 따라간다
chaseCam=(function(_c){ return function(dt,f){ if(!TOUR.on) return _c(dt,f); cam.z=1.12; const s=S*cam.z; cam.x=clamp(ball.x+W*0.02/s,W/2/s+8,LEN-W/2/s-8); cam.y+=(gY(ball.x)-85-cam.y)*Math.min(1,dt*3); }; })(chaseCam);
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); if(!TOUR.on||TOUR.fini) return; const t=TOUR.t;
  for(const p of TOUR.pals){ if(p.x<x0-60||p.x>x1+60||TOUR.i>=4&&Math.abs(p.x-TOUR.boss)<150) continue; const y=gY(p.x), j=Math.abs(Math.sin(t*3.3+p.k))*13; if(p.lamp) drawStub(p.x+34,gY(p.x+34),true,false); bkMallang(p.x,y-21-j,20,p.c,{face:'happy',sq:(1-j/13)*0.08}); const n=(t*0.6+p.k*0.37)%1; bkNote(p.x+14,y-54-n*46,20,1-n,FRIENDC[(p.k+2)%7]); }
  // 네 월드의 대장은 친구를 가둔 왁스였다. 깨져서 친구가 나왔으니 여기에는 없다. 남은 것은 작아진 큰 초뿐이다
  if(TOUR.i>=4&&TOUR.boss>x0-200&&TOUR.boss<x1+200) drawKing({x:TOUR.boss,y:gY(TOUR.boss)+4,s:0.42,mood:'happy',fl:0.8,glow:0.7,crown:true,lean:Math.sin(t*3.3)*0.07,sq:Math.sin(t*6.6)*0.02});
  // 뒤따르는 네 친구
  COMP_ORDER.slice(1).forEach((c,i)=>{ const x=ball.x-82*(i+1), home=TOUR.i===i, j=home?Math.abs(Math.sin(t*3.3-0.5*(i+1)))*62:Math.max(0,Math.sin(t*3.3-0.5*(i+1)))*(18+i*3);   /* 제 월드에 온 친구는 신이 나서 높이 뛴다 */ drawHero(c,x,gY(clamp(x,0,LEN))-28-j,29,{face:'happy',shell:true,rot:Math.sin(t*3.3-i)*0.08,lift:j/29,yaw:clamp((ball.vx||0)/200,-1,1)*0.4+Math.sin(t*1.7-i)*0.1}); }); }; })(drawMechFront);
// 마지막 장면: 다 함께 모인 밤. 가운데에는 작아진 큰 초
function tourFinal(t){ const u=H/300; kfNight(1); teStars(60,T,0.5); fwDraw(u);
  for(let i=0;i<14;i++){ const p=(t*0.06+hsh(i*3.3))%1; teLantern(W*(0.03+0.072*i)+Math.sin(T+i)*9*u,H*(0.72-0.7*p),6*u,['#ffcf7a','#ffb7c8','#ffe6a0'][i%3],Math.min(1,p*5)*(1-p)); }
  bkHills(H*0.7,'#6a56a0',12*u,0.007,1); for(let i=0;i<9;i++) bkHouse(W*(0.04+0.115*i),H*0.755,0.7*u,true); ctx.fillStyle='#e7b9d2'; ctx.beginPath(); ctx.ellipse(W/2,H*1.04,W*0.9,H*0.29,0,0,TAU); ctx.fill();
  const g=ctx.createRadialGradient(W/2,H*0.62,8,W/2,H*0.62,H*0.6); g.addColorStop(0,'rgba(255,222,140,.8)'); g.addColorStop(1,'rgba(255,210,130,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for(let i=0;i<16;i++){ const x=W*(0.03+0.0627*i); if(Math.abs(x-W/2)<W*0.24) continue; const j=Math.abs(Math.sin(t*3.3+i*0.8))*11*u; bkMallang(x,H*(0.83+(i%2)*0.03)-j,13*u,FRIENDC[i%7],{face:'happy'}); }
  kfSmallKing(W/2,H*0.86,0.31*u,{mood:'happy',fl:0.85,glow:0.7,crown:true,lean:Math.sin(t*3.3)*0.07,sq:Math.sin(t*6.6)*0.02});
  [['sparkle',-1.42],['torr',1.42],['chewy',-0.78],['rainbow',0.78],['wakppu',0]].forEach(([c,q],i)=>{ const x=W/2+q*92*u, j=Math.abs(Math.sin(t*3.3+i*0.7))*12*u, r=(c==='wakppu'?27:23)*u, y=H*(c==='wakppu'?0.92:0.885)-j; drawHero(c,x,y,r,{face:'happy',shell:true,sq:(1-j/(12*u))*0.05,lift:j/r}); const n=(t*0.5+i*0.23)%1; bkNote(x+r,y-r-n*40*u,16*u,1-n,c); }); if(t<0.8){ ctx.fillStyle='rgba(255,250,240,'+(1-t/0.8)+')'; ctx.fillRect(0,0,W,H); } }
render=(function(_r){ return function(dt){ if(!TOUR.on) return _r(dt); tourTick(dt); if(!TOUR.on) return _r(dt); if(TOUR.fini){ ctx.setTransform(DPR,0,0,DPR,0,0); tourFinal(TOUR.ft); return; } _r(dt); ctx.setTransform(DPR,0,0,DPR,0,0); const q=TOUR.t-TOURS[TOUR.i].t, nx=(TOUR.i<TOURS.length-1?TOURS[TOUR.i+1].t:TOUR.fin)-TOUR.t, a=Math.max(1-q/0.7,1-nx/0.5,0); if(a>0){ ctx.fillStyle='rgba(255,250,240,'+Math.min(1,a)+')'; ctx.fillRect(0,0,W,H); } }; })(render);
mixBgm=(function(_m){ return function(){ if(!TOUR.on&&!TOUR.view) return _m.apply(this,arguments); if(!AC) return; if(bgm) bgm.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.2); if(titleSrc) titleSrc.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.1); }; })(mixBgm);
// 이야기 → 여행과 크레딧 → 끝 카드
startEnding=function(B){ B.phase='ending'; B.t=0; PROG.ended=true; recordBossWin(); saveProg(); stage.cleared=true; stage.clearT=T; if(press){ press=null; pressStop(); } uiEl.hidden=true; rescueEl.hidden=true; capQ=[]; capNext(true);
  if(AC&&mus){ mus.gain.cancelScheduledValues(AC.currentTime); mus.gain.setTargetAtTime(0.55,AC.currentTime,0.5); } playSting('bgm_ending',true); ensureS('bgm_credits'); if(bgm) bgm.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.5); say('wow',true); MECH.ending={t:0,step:()=>{},draw:()=>{},screen:()=>{}};
  const run=RUN; runLater(1.6,()=>{ if(run===RUN&&!titleOn&&MECH.boss===B) playBook('outro',()=>playTour(()=>showEndCard())); },{afterClear:true}); };
toTitle=(function(_t){ return function(){ ENDC.tok++; const el=document.getElementById('endcard'); if(el&&el.classList.contains('auto')){ el.classList.remove('auto'); el.onclick=null; } TOUR.view=false; if(TOUR.on){ TOUR.on=false; TOUR.done=null; credEl.hidden=true; } return _t.apply(this,arguments); }; })(toTitle);
openMap=(function(_o){ return function(){ TOUR.view=false; if(TOUR.on){ TOUR.on=false; TOUR.done=null; credEl.hidden=true; stopSting(true); } return _o.apply(this,arguments); }; })(openMap);
// ───────── 끝 카드: 단추 없이 잠시 머물다가 HERSOFT 로고를 거쳐 처음 화면으로 돌아간다. 화면을 누르면 바로 넘어간다
{ const st=document.createElement('style'); st.textContent='#endcard.auto .card{display:none}#endcard.auto{cursor:pointer;background:radial-gradient(ellipse at 50% 45%,#4a3568,#1a1228);animation:ecIn 1.2s ease both}#endcard.auto h1{animation:ecUp 1.6s ease both}#endcard.auto p,#endcard.auto small{animation:ecUp 1.6s .7s ease both}@keyframes ecIn{from{opacity:0}}@keyframes ecUp{from{opacity:0;transform:translateY(14px)}}'; document.head.appendChild(st); }
const ENDC={tok:0};
function endCardGo(tok){ const el=document.getElementById('endcard'); if(tok!==ENDC.tok||el.hidden||!el.classList.contains('auto')) return; ENDC.tok++; hersoftIdent(()=>{ el.classList.remove('auto'); toTitle(); }); }
showEndCard=(function(_s){ return function(){ _s(); const el=document.getElementById('endcard'); el.classList.remove('true'); el.classList.add('auto'); if(typeof gpFocus==='function') gpFocus(null); const tok=++ENDC.tok; el.onclick=()=>endCardGo(tok); setTimeout(()=>endCardGo(tok),6500); }; })(showEndCard);
openMap=(function(_o){ return function(){ ENDC.tok++; const el=document.getElementById('endcard'); if(el.classList.contains('auto')){ el.classList.remove('auto'); el.hidden=true; } return _o.apply(this,arguments); }; })(openMap);
// ───────── 엔딩만 보기: 주소 뒤에 ?ending=1이면 이야기부터, ?ending=2면 여행과 크레딧부터, ?ending=3이면 불꽃놀이부터
// 소리는 첫 터치에서 켜지므로 타이틀의 TAP TO START를 누른 때 시작한다. 저장된 진행은 건드리지 않는다
function watchEnding(k){ TOUR.view=true; titleOn=true; titleEl.hidden=true; if(press){ press=null; pressStop(); } mixBgm(); const tour=()=>{ playTour(()=>showEndCard()); if(k===3){ TOUR.skipTo=TOUR.fin-4; } };
  ensureS('bgm_credits'); if(k===1){ if(AC&&mus) mus.gain.setTargetAtTime(0.55,AC.currentTime,0.3); playSting('bgm_ending',true); playBook('outro',tour); } else ensureS('bgm_credits').then(tour,tour); }
{ let k=0; try{ k=+(new URLSearchParams(location.search).get('ending')||0); }catch(_){ } if(k){ const b=document.getElementById('bS11'), go=b.onclick; b.onclick=function(e){ if(!k) return go.call(b,e); const q=clamp(k|0,1,3); k=0; audioInit&&audioInit(); const wait=(n)=>{ if(MANI||n<=0) return watchEnding(q); setTimeout(()=>wait(n-1),100); }; const run=()=>wait(40); if(!LANG_SAVED&&!window.__qaSkipTitle&&window.langPick) window.langPick(run); else run(); }; } }
