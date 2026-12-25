// ════════ 손맛 다듬기: 멈칫 없애기, 긴장감, 아이템, 속도감 ════════
'use strict';

// ───────── 1. 멈칫 없애기
// 측정(40초 굴리기): 타격 정지가 96번, 합해서 7.4초를 요청했다. 빠르게 부술수록 충격량이 커져 한 번에 0.16~0.26초 멈췄다.
// 상용 게임처럼, 달리는 중의 작은 격파는 1~2프레임만 멈추고, 큰 순간(보스, 껍질이 깨짐)에만 길게 멈춘다.
const STOP_BIG=0.11;   // 이보다 긴 정지는 보스와 큰 사건에서만
stop=(function(_s){ return function(t){ const f=focus(), sp=Math.hypot(f.vx||0,f.vy||0), boss=LV&&LV.boss;
    if(!boss&&t<0.2){ if(sp>420) t=Math.min(t,sp>900?0.018:0.03); else t=Math.min(t,0.06); }
    if(!boss&&sp>420&&T-(stop.lt||-9)<0.25) return; stop.lt=T; return _s(t); }; })(stop);
impactFX=(function(_f){ return function(x,y,n){ const h=hitstop; _f(x,y,n); hitstop=Math.min(hitstop,Math.max(h,0.03)); }; })(impactFX);

// ───────── 2. 긴장감
// (가) 껍질이 맞으면 모은 왁스 조각이 흩어진다(3초 안에 다시 주우면 돌려받는다). 잃을 것이 생겨야 조심하게 된다.
hurtShell=(function(_h){ return function(nx,ix,iy){ const b=ball; if(b.inv>0||b.shield) return _h.apply(this,arguments); const c0=b.cracks; _h.apply(this,arguments);
    if(state==='shell'&&b.cracks>c0&&b.size>2){ const n=Math.min(3,b.size-2); b.size-=n; for(let i=0;i<n;i++) pickups.push({x:b.x,y:b.y-b.r,vx:(i-1)*rnd(220,320)+nx*120,vy:-rnd(420,560),free:true,lost:true,t:0,ph:rnd(TAU),alive:true}); } }; })(hurtShell);
// (나) 위기: 금이 두 줄이면(한 번 더 맞으면 껍질이 깨진다) 심장 소리와 붉은 테두리, 음악이 조금 먹먹해진다
const DANGER={on:false,beat:0};
{ const v=document.createElement('div'); v.id='dangerv'; v.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity .3s;background:radial-gradient(ellipse at center,rgba(255,80,80,0) 55%,rgba(230,60,70,.42) 100%)'; document.body.appendChild(v); DANGER.el=v; }
function clearDanger(){
  if(DANGER.on&&mus&&AC) mus.gain.setTargetAtTime(0.55,AC.currentTime,0.3);
  DANGER.on=false; DANGER.beat=0; DANGER.el.style.opacity=0;
}
function stepDanger(dt){ const on=!titleOn&&!paused&&!stage.cleared&&SCR.cur==='play'&&state==='shell'&&ball.cracks>=shellMax()-1&&!(LV&&(LV.id==='s11'||LV.id==='tut'));
  if(!on){ if(DANGER.on) clearDanger(); return; }
  if(!DANGER.on){ DANGER.on=true; if(mus&&AC) mus.gain.setTargetAtTime(0.36,AC.currentTime,0.3); }
  // 심장 박동과 붉은 효과 모두 같은 게임 시계로 흐른다. 이전 박동의 예약이 남지 않는다.
  DANGER.beat-=dt; if(DANGER.beat<=0){ DANGER.beat=0.62; if(AC){ const t=AC.currentTime; tone(t,0.09,'sine',70,48,0.22); tone(t+0.16,0.08,'sine',64,44,0.16); } DANGER.el.style.opacity=0.9; }
  else if(DANGER.beat<=0.44&&DANGER.el.style.opacity!=='0.35') DANGER.el.style.opacity=0.35;
}
// (다) 아슬아슬: 빠르게 구르며 탄이나 몬스터를 스치고 지나가면 콤보가 오르고 반짝 조각을 받는다
const NEAR=[]; Object.assign(I18N.en,{nearMiss:'Close call!'}); Object.assign(I18N.ko,{nearMiss:'아슬아슬!'});
function stepNear(dt){ if(state!=='shell'||ball.inv>0) return; const b=ball, sp=Math.hypot(b.vx,b.vy); if(sp<520) return;
  const chk=(o,r)=>{ if(o._nm) return; const d=Math.hypot(o.x-b.x,o.y-b.y); if(d<r+b.r+34&&d>r+b.r+2){ o._nm=1; combo=(comboT>0?combo+1:1); comboT=2; NEAR.push({x:b.x,y:b.y-b.r-30,t:0}); if(AC){ const q=AC.currentTime; bell(10,q,0.09); bell(13,q+0.05,0.08); } } };
  if(typeof PROJ!=='undefined') for(const p of PROJ) chk(p,p.r||9);
  for(const o of waxes) if(o.alive&&o.type==='soldier'&&o.kind&&Math.abs(o.x-b.x)<160) chk(o,o.r||30); }
// (라) 번개 기록: 판마다 목표 시간이 있고, 오른쪽 위 시계가 남은 시간을 보여 준다. 안에 들어오면 번개 표시를 준다
Object.assign(I18N.en,{parGot:'Lightning run!'}); Object.assign(I18N.ko,{parGot:'번개 기록!'});
function parOf(L){ return Math.max(20,Math.round(L.len/820/5)*5); }
{ const c=document.createElement('div'); c.id='parclock'; c.style.cssText='position:fixed;right:calc(12px + env(safe-area-inset-right));top:calc(62px + env(safe-area-inset-top));z-index:3;pointer-events:none;font:900 12px/1 system-ui,sans-serif;color:#5d4a40;background:#fffaf2;border:2px solid rgba(93,74,64,.16);border-radius:999px;padding:5px 10px 5px 8px;box-shadow:0 3px 0 rgba(93,74,64,.10);display:none;font-variant-numeric:tabular-nums'; document.body.appendChild(c);
  let lastTxt=''; window.parTick=function(){ const show=!titleOn&&LV&&/^s\d\d$/.test(LV.id)&&LV.id!=='s11'&&!uiEl.hidden; c.style.display=show?'block':'none'; if(!show) return;
    const par=parOf(LV), el=stage.cleared?(stage.clearSec||0):tickSeconds(T-stage.t0), left=par-el, fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
    const txt=(left>=0?'⚡ ':'')+fmt(Math.max(0,el))+' / '+fmt(par); if(txt!==lastTxt){ lastTxt=txt; c.textContent=txt; }
    c.style.color=left<0?'#a09482':left<10?'#e0605a':'#5d4a40'; c.style.transform=left>=0&&left<10&&((T*2)|0)%2?'scale(1.08)':'none'; }; }
clearStage=(function(_c){ return function(){
  if(LV&&/^s\d\d$/.test(LV.id)&&!stage.cleared){
    const sec=tickSeconds(T-stage.t0); stage.clearSec=sec;
    if(sec<=parOf(LV)){
      PROG.par=PROG.par||{};
      PROG.par[LV.id]=Math.min(PROG.par[LV.id]||1e9,Math.round(sec));
      saveProg();
      const run=RUN;
      runLater(0.9,()=>{
        if(run===RUN&&!titleOn&&stage.cleared) showNote('⚡ '+tr('parGot')+' '+Math.round(sec)+'s',2600);
      },{afterClear:true});
    }
  }
  return _c.apply(this,arguments);
}; })(clearStage);

// ───────── 3. 아이템: 공중에 뜬 '?' 왁스 상자를 깨면 바로 효과가 난다
const ITEMDEF={
  magnet:{w:3,col:'#ff8fa8',t:10,name:{en:'Magnet Candy',ko:'자석 사탕'},desc:{en:'Pulls in wax pieces',ko:'왁스 조각을 끌어당겨'}},
  star:{w:2,col:'#ffd23f',t:7,name:{en:'Star Shell',ko:'별 껍질'},desc:{en:'Unbreakable, faster, smashes anything',ko:'다치지 않고 더 빨라지고 뭐든 깨'}},
  shield:{w:3,col:'#8fc6ff',t:0,name:{en:'Bubble Coat',ko:'비눗방울 코팅'},desc:{en:'Blocks one hit',ko:'한 번 막아 줘'}},
  boom:{w:2,col:'#ff9a5a',t:0,name:{en:'Pop Firework',ko:'팡 폭죽'},desc:{en:'Cracks all wax around you',ko:'둘레 왁스를 한꺼번에 깨'}} };
const ITEM={act:{},fx:[]};
// 선물 왁뿌볼: 반투명한 왁스 껍질 속에 아이템이 갇혀 안에서 톡톡 두드린다. 다가가면 껍질에 금이 가고 빛이 새어 나온다
// 낮게 뜬 상자(up이 110 아래)는 구르며 스치기만 해도 열리고, 높은 상자는 뛰어올라 친다. 어느 쪽이든 달리던 빠르기를 잃지 않는다
function itemBox(x,up){ const low=up<110, o=addWax({type:'ibox',float:true,x,y:gY(x)-up,w:58,h:58,thr:160,nodraw:true,col:'#ffd98a'}); o.ik=pickItem(); o.low=low;
  o.onHit=(b,h,pw)=>{ if(!low&&pw<160) return 'default'; if(!low){ const vx=b.vx; solid(b,h,0.4); if(Math.sign(b.vx)!==Math.sign(vx)||Math.abs(b.vx)<Math.abs(vx)*0.8) b.vx=vx*0.9; b.vy=Math.min(b.vy,-420); } openItemBox(o,b.vx); return 'done'; }; return o; }
// 꿀 왁스 방울을 연다. 껍질로 세게 치거나, 껍질이 없는 속살로 닿기만 해도 열린다(속살은 왁스를 못 깨므로 길을 막지 않게)
function openItemBox(o,vx){ if(!o.alive) return; o.alive=false; const D=ITEMDEF[o.ik]; shardsCircle(o.x,o.y,38,'#fff1d2',o.x,o.y,(vx||0)*0.2,-300); shardsCircle(o.x,o.y,26,D?D.col:'#ffd98a',o.x,o.y,(vx||0)*0.3,-180); if(AC){ const t=AC.currentTime; noise(t,0.05,'bandpass',2200,1,0.16); bell(9,t,0.1); } puff(o.x,o.y,10,'rgba(255,214,120,.9)',260,0.5,7,300); giveItem(o.x,o.y,o.ik); }
// 선물 왁뿌볼 그리기: 껍질의 빛깔은 속에 든 아이템의 빛깔이다(여러 번 보면 무엇이 들었는지 알아챈다)
function drawGiftBall(o){ const D=ITEMDEF[o.ik]||{col:'#ffd98a'}, f=focus(), near=clamp(1-Math.hypot(f.x-o.x,f.y-o.y)/460,0,1), r=37, ph=(T*(0.9+near*0.9)+o.x*0.013)%1, knock=ph<0.3?Math.sin(ph/0.3*Math.PI*3)*(1-ph/0.3):0;
  ctx.save(); ctx.translate(o.x,o.y+Math.sin(T*2.2+o.x)*4);
  const hg=ctx.createRadialGradient(0,0,r*0.7,0,0,r*(1.9+0.3*near)); hg.addColorStop(0,'rgba(255,232,150,'+(0.42+0.3*near)+')'); hg.addColorStop(1,'rgba(255,232,150,0)'); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(0,0,r*2.2,0,TAU); ctx.fill();
  ctx.rotate(Math.sin(T*1.6+o.x)*0.1+knock*0.05); ctx.scale(1+knock*(0.05+0.06*near),1-knock*(0.05+0.06*near));
  // 심지 리본: 위로 묶은 왁스 매듭
  ctx.strokeStyle=M_INK; ctx.lineWidth=2.8; ctx.fillStyle=D.col; for(const q of [-1,1]){ ctx.beginPath(); ctx.moveTo(0,-r+3); ctx.bezierCurveTo(q*10,-r-22,q*32,-r-20,q*24,-r-3); ctx.bezierCurveTo(q*18,-r+7,q*8,-r+5,0,-r+3); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0,0,r,0,TAU); const g=ctx.createRadialGradient(-r*0.35,-r*0.4,3,0,0,r*1.05); g.addColorStop(0,'#fffdf4'); g.addColorStop(0.45,'#ffeec4'); g.addColorStop(1,'#f0b878'); ctx.fillStyle=g; ctx.fill();
  ctx.save(); ctx.clip();
  // 껍질에 섞인 빛깔 소용돌이
  ctx.globalAlpha=0.5; ctx.strokeStyle=D.col; ctx.lineWidth=11; ctx.lineCap='round'; for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(-r*0.9+i*5,r*0.9,r*(0.75+i*0.52),-1.5,0.1); ctx.stroke(); }
  // 속에 비치는 아이템
  ctx.globalAlpha=0.5+0.3*near; ctx.fillStyle='rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(knock*5,2,r*0.56,0,TAU); ctx.fill(); ctx.fillStyle=D.col; ctx.font='900 '+(r*0.95|0)+'px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(D.glyph||{magnet:'U',star:'★',shield:'◯',boom:'✸'}[o.ik]||'★',knock*5,4); ctx.restore();
  ctx.strokeStyle=M_INK; ctx.lineWidth=3.2; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.stroke();
  // 금: 다가갈수록 길어지고 빛이 샌다
  const n=2+Math.round(near*4), C=[[r*0.2,-r*0.98],[r*0.02,-r*0.66],[r*0.34,-r*0.46],[r*0.12,-r*0.2],[r*0.46,r*0.02],[r*0.24,r*0.34],[r*0.62,r*0.62]]; for(const [c,w] of [['rgba(255,214,90,'+(0.5+0.5*near)+')',7],['#7a4630',2.6]]){ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineJoin='round'; ctx.lineCap='round'; ctx.beginPath(); C.slice(0,n+1).forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); }
  ctx.fillStyle='rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(-r*0.42,-r*0.48,r*0.24,r*0.12,-0.7,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(-r*0.66,-r*0.12,r*0.07,0,TAU); ctx.fill();
  if(near>0.35&&knock>0.4){ ctx.strokeStyle='rgba(122,70,48,.8)'; ctx.lineWidth=3; for(const q of [-1,1]) for(let i=0;i<2;i++){ ctx.beginPath(); ctx.arc(0,0,r+9+i*7,q<0?Math.PI-0.35:-0.35,q<0?Math.PI+0.35:0.35); ctx.stroke(); } }
  ctx.restore(); }
function pickItem(){ const ks=Object.keys(ITEMDEF), tot=ks.reduce((a,k)=>a+ITEMDEF[k].w,0); let r=Math.random()*tot, k=ks[0]; for(const q of ks){ r-=ITEMDEF[q].w; if(r<=0){ k=q; break; } } return k; }
function giveItem(x,y,fixed){ const k=fixed||pickItem();
  const D=ITEMDEF[k]; ITEM.fx.push({k,x,y,t:0}); sparkle(x,y,20); bursts.push({x,y,t:0,r:120,ring:true,gold:true}); vib([12,20,30]);
  if(AC){ const q=AC.currentTime; [0,4,7,12,16].forEach((n,i)=>bell(n+2,q+i*0.06,0.13)); }
  bubble(nm(D.name)+'! '+nm(D.desc),2);
  if(k==='shield'){ ball.shield=true; }
  else if(k==='boom'){ const f=focus(), R=420; bursts.push({x:f.x,y:f.y,t:0,r:R,ring:true,gold:true}); shake=Math.max(shake,12); sndBurst(); let n=0;
    for(const o of waxes){ if(!o.alive||o.boss||o.vault||o.type==='plate'||o.type==='ibox') continue; const dx=o.x-f.x, dy=o.y-f.y, d=Math.hypot(dx,dy)||1, half=o.round?o.r:Math.max(o.w||0,o.h||0)/2; if(d>R+half) continue; o.hp-=2; n++; if(o.hp<=0) shatter(o,o.x,o.y,dx/d*320,dy/d*320,{quiet:n>2}); else crackStage(o,o.x,o.y); } }
  else {
    // 크기 효과만 서로 교체한다. 이전 효과가 뒤늦게 다시 나타나지 않는다.
    if(k==='giant') delete ITEM.act.tiny;
    if(k==='tiny') delete ITEM.act.giant;
    ITEM.act[k]=D.t;
  }
}
function stepItems(dt){
  for(const k in ITEM.act){
    ITEM.act[k]-=dt;
    if(ITEM.act[k]>0) continue;
    delete ITEM.act[k];
    // 비행 중 누른 채로 시간이 끝나도 발사 입력으로 이어지지 않게 한다.
    if(k==='wing'&&state==='shell'&&press){
      cancelPress();
      GP.held=false;
    }
  }
  for(let i=ITEM.fx.length-1;i>=0;i--){ const e=ITEM.fx[i]; e.t+=dt; e.y-=60*dt; if(e.t>1.1) ITEM.fx.splice(i,1); }
  const f=focus();
  if(ITEM.act.magnet) for(const p of pickups){ if(!p.alive||p.lost) continue; const d=Math.hypot(p.x-f.x,p.y-f.y); if(d<460&&!p.free){ p.free=true; p.t=0.45; p.vx=0; p.vy=0; } }
  if(ITEM.act.star&&state==='shell'){ const b=ball; b.inv=Math.max(b.inv,0.15); if(b.on){ const dir=Math.sign(b.vx)||1; if(Math.abs(b.vx)<1250) b.vx+=dir*700*dt; }
    if(Math.random()<dt*40){ const c=['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff','#c7a2ff'][(Math.random()*5)|0]; parts.push({x:b.x+rnd(-b.r,b.r),y:b.y+rnd(-b.r,b.r),vx:-b.vx*0.2,vy:rnd(-40,40),life:0.5,max:0.5,col:c,size:rnd(5,9),star:true}); } } }
// 별 껍질: 부딪는 힘을 세 배로
stepBall=(function(_sb){ return function(dt){ if(!ITEM.act.star) return _sb(dt); const K=SKIN, pw=K.pw; K.pw=pw*3; try{ return _sb(dt); } finally{ K.pw=pw; } /* 도중에 친구가 바뀌어도 힘을 올린 바로 그 친구를 되돌린다 */ }; })(stepBall);
// 비눗방울 코팅: 한 번 막는다
hurtShell=(function(_h){ return function(nx,ix,iy){ const b=ball; if(b.shield&&b.inv<=0){ b.shield=false; b.inv=1; b.vx=nx*300; b.vy=-380; for(let i=0;i<16;i++){ const a=i/16*TAU; parts.push({x:b.x+Math.cos(a)*b.r,y:b.y+Math.sin(a)*b.r,vx:Math.cos(a)*240,vy:Math.sin(a)*240,life:0.5,max:0.5,col:'rgba(180,220,255,.9)',size:rnd(5,9)}); } sndPop(6); vib(20); return; } return _h.apply(this,arguments); }; })(hurtShell);
{ const _ll=loadLevel; loadLevel=function(id){ ITEM.act={}; ITEM.fx=[]; ball.shield=false; RINGS.length=0; _ll(id); if(LV&&/^s\d\d$/.test(id)&&id!=='s11') placeExtras(); }; }

// ───────── 4. 속도감: 부스트 고리, 바람 소리
const RINGS=[];
function placeExtras(){ const M=LV.M; if(!M||!M.pieces) return; const R=rngOf('extra'+LV.id);
  for(const p of M.pieces){ const mid=(p.x0+p.x1)/2, r=R();
    const free=!/tunnel|mine|pit/.test(p.k)&&!waxes.some(o=>o.alive&&Math.abs(o.x-mid)<120&&!o.float);
    if(r<0.3&&free) itemBox(mid,170);
    else if(r>0.55){ // 내리막이나 평지 끝에 고리 세 개를 활처럼
      const x0=p.x0+(p.x1-p.x0)*0.55; for(let i=0;i<3;i++){ const x=x0+i*150; RINGS.push({x,y:gY(x)-90-Math.sin(i/2*Math.PI)*70,t:0,hit:0}); } } }
  // 판마다 상자가 적어도 둘
  for(const p of M.pieces){ if(waxes.filter(o=>o.type==='ibox').length>=2) break; const mid=(p.x0+p.x1)/2; if(/tunnel|mine|pit/.test(p.k)||rockNear(mid,170,240)||waxes.some(o=>o.alive&&Math.abs(o.x-mid)<200)) continue; if(p.x0>3000) itemBox(mid,170); } }
function stepRings(dt){ if(state!=='shell') return; const b=ball;
  for(const g of RINGS){ if(g.hit){ g.t+=dt; continue; } if(Math.abs(g.x-b.x)<46+b.r*0.3&&Math.abs(g.y-b.y)<70){ g.hit=1; g.t=0; const dir=Math.sign(b.vx)||1; b.vx=dir*Math.min(1500,Math.abs(b.vx)+260); b.launchT=Math.max(b.launchT,0.4);
      const n=RINGS.filter(q=>q.hit&&Math.abs(q.x-g.x)<400).length; if(AC){ const q=AC.currentTime; bell(6+n*3,q,0.13); bell(9+n*3,q+0.05,0.1); } sparkle(g.x,g.y,10); shake=Math.max(shake,3); combo=(comboT>0?combo+1:1); comboT=2; } } }
// 바람 소리: 빠를수록 커지고 높아진다
const WIND={src:null};
function stepWind(){ if(!AC||!noiseBuf) return; if(!WIND.src){ const s=AC.createBufferSource(); s.buffer=noiseBuf; s.loop=true; const fl=AC.createBiquadFilter(); fl.type='bandpass'; fl.Q.value=0.8; const g=AC.createGain(); g.gain.value=0; s.connect(fl).connect(g).connect(sfx); s.start(); WIND.src=s; WIND.fl=fl; WIND.g=g; }
  const f=focus(), sp=Math.hypot(f.vx||0,f.vy||0), on=!titleOn&&!paused&&(state==='shell'||state==='flesh'), k=on?clamp((sp-450)/900,0,1):0;
  WIND.g.gain.setTargetAtTime(k*0.09,AC.currentTime,0.12); WIND.fl.frequency.setTargetAtTime(500+k*1600,AC.currentTime,0.12); }

// ───────── 연결
step=(function(_s){ return function(dt){ _s(dt); if(titleOn||!LV) return; stepItems(dt); stepRings(dt); stepNear(dt); stepDanger(dt);
  for(let i=NEAR.length-1;i>=0;i--){ NEAR[i].t+=dt; if(NEAR[i].t>0.8) NEAR.splice(i,1); } }; })(step);
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); ctx.save();
    for(const o of waxes) if(o.alive&&o.type==='ibox'&&o.x>x0-120&&o.x<x1+120) drawGiftBall(o);
    // 부스트 고리
    for(const g of RINGS){ if(g.x<x0-80||g.x>x1+80) continue; const a=g.hit?Math.max(0,1-g.t*3):1; if(a<=0) continue; const s=g.hit?1+g.t*2:1; ctx.save(); ctx.globalAlpha=a; ctx.translate(g.x,g.y); ctx.scale(s*0.55,s);
      ctx.strokeStyle='#ffd23f'; ctx.lineWidth=12; ctx.beginPath(); ctx.arc(0,0,46,0,TAU); ctx.stroke(); ctx.strokeStyle='#fff6c8'; ctx.lineWidth=4; ctx.stroke(); ctx.restore();
      if(!g.hit){ ctx.fillStyle='rgba(255,210,63,.8)'; ctx.font='900 16px system-ui'; ctx.textAlign='center'; ctx.fillText('»',g.x,g.y+6); } }
    // 아이템 이름이 떠오르는 효과
    for(const e of ITEM.fx){ const D=ITEMDEF[e.k], a=Math.min(1,(1.1-e.t)*3); ctx.globalAlpha=a; { const u=Math.min(1,e.t/0.22), r=36*(u<1?u*1.2:1+0.05*Math.sin(T*12)), y=e.y-96; ctx.fillStyle='rgba(255,246,200,.6)'; ctx.beginPath(); ctx.arc(e.x,y,r*1.5,0,TAU); ctx.fill(); ctx.fillStyle=D.col; ctx.strokeStyle='#fff'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(e.x,y,r,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fff'; ctx.font='900 '+(38*u|0)+'px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(D.glyph||{magnet:'U',star:'★',shield:'◯',boom:'✸'}[e.k]||'★',e.x,y+2); ctx.textBaseline='alphabetic'; } ctx.fillStyle=D.col; ctx.strokeStyle='#fff'; ctx.lineWidth=4; ctx.font='900 32px system-ui,sans-serif'; ctx.textAlign='center'; ctx.lineWidth=6; ctx.strokeText(nm(D.name),e.x,e.y-40); ctx.fillText(nm(D.name),e.x,e.y-40); }
    for(const n of NEAR){ ctx.globalAlpha=Math.min(1,(0.8-n.t)*4); ctx.fillStyle='#ff7a5a'; ctx.strokeStyle='#fff'; ctx.lineWidth=4; ctx.font='900 26px system-ui,sans-serif'; ctx.textAlign='center'; ctx.lineWidth=6; ctx.strokeText(tr('nearMiss'),n.x,n.y-n.t*40); ctx.fillText(tr('nearMiss'),n.x,n.y-n.t*40); }
    ctx.globalAlpha=1;
    // 비눗방울 코팅과 별 껍질의 모습
    if(state==='shell'){ const b=ball; if(b.shield){ ctx.save(); ctx.translate(b.x,b.y); ballSquash(b.r+9); ctx.translate(-b.x,-b.y); ctx.strokeStyle='rgba(150,205,255,.85)'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+9+Math.sin(T*6)*2,0,TAU); ctx.stroke(); ctx.fillStyle='rgba(200,230,255,.18)'; ctx.fill(); ctx.restore(); }
      if(ITEM.act.star){ ctx.strokeStyle='hsla('+((T*400)%360)+',90%,70%,.85)'; ctx.lineWidth=6; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+6,0,TAU); ctx.stroke(); } }
    ctx.restore(); }; })(drawMechFront);
// 화면 왼쪽 아래: 켜진 아이템과 남은 시간
drawMechScreen=(function(_d){ return function(){ _d(); parTick(); stepWind(); const ks=Object.keys(ITEM.act).concat(ball.shield&&state==='shell'?['shield']:[]); if(!ks.length||titleOn) return;
    ctx.save(); let x=18; const y=H-70; for(const k of ks){ const D=ITEMDEF[k], left=ITEM.act[k], frac=D.t?left/D.t:1;
      ctx.fillStyle='#fffaf2'; ctx.beginPath(); ctx.arc(x+18,y,20,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(93,74,64,.2)'; ctx.lineWidth=2; ctx.stroke();
      ctx.strokeStyle=D.col; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(x+18,y,20,-Math.PI/2,-Math.PI/2+TAU*frac); ctx.stroke();
      ctx.fillStyle=D.col; ctx.font='900 16px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(D.glyph||{magnet:'U',star:'★',shield:'◯',boom:'✸'}[k],x+18,y+1); x+=48; }
    ctx.restore(); }; })(drawMechScreen);
window.__g.ITEM=ITEM; window.__g.giveItem=k=>{ const d=ITEMDEF; const w={}; for(const q in d) w[q]=d[q].w; for(const q in d) d[q].w=q===k?1:0; giveItem(focus().x,focus().y-80); for(const q in d) d[q].w=w[q]; };
