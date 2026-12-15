// ════════ 동료 다섯: 성격, 목소리, 생김새, 고유 스킬 ════════
'use strict';
const COMPX={
  wakppu:{ nameEnd:{en:'Chorong',ko:'초롱'}, title:{en:'The Little Lantern',ko:'작은 등불'}, voice:1.0, acc:'lantern', ring:'#6fc6ab',
    line:{en:'I can do it! Let\'s go!',ko:'할 수 있어! 가자!'}, quip:{en:'Hmm hmm ♪',ko:'흠흠 ♪'}, cheer:{en:'Shell on!',ko:'껍질 다시 입자!'},
    skill:{id:'shell',name:{en:'Lantern Shell',ko:'등불 껍질'},desc:{en:'Puts the wax shell back on anywhere, or mends every crack.',ko:'어디서든 왁스 껍질을 다시 입거나, 금 간 껍질을 말끔히 고친다.'}} },
  sparkle:{ title:{en:'The Show-off Star',ko:'자랑쟁이 별'}, voice:1.2, acc:'star', ring:'#f0bd45',
    line:{en:'Look at me! Shiny, right?',ko:'나 좀 봐! 반짝반짝하지?'}, quip:{en:'Nobody\'s watching? Boo.',ko:'아무도 안 봐? 칫.'}, cheer:{en:'Ta-daa!',ko:'짜잔!'},
    skill:{id:'star',name:{en:'Starburst',ko:'별빛 팡'},desc:{en:'A ring of starlight cracks every wax nearby and pulls glitter to you.',ko:'별빛 고리를 터뜨려 둘레의 왁스에 금을 내고 반짝 조각을 끌어온다.'}} },
  torr:{ title:{en:'The Quiet Rolling Stone',ko:'말 없는 구슬'}, voice:0.78, acc:'band', ring:'#7fa6dc',
    line:{en:'...Leave it to me.',ko:'...맡겨.'}, quip:{en:'...',ko:'...'}, cheer:{en:'Rolling.',ko:'간다.'},
    skill:{id:'rush',name:{en:'Marble Rush',ko:'구슬 돌진'},desc:{en:'Rolls ahead like a cannonball, smashing wax. Nothing can hurt it while rolling.',ko:'포탄처럼 앞으로 굴러 왁스를 부순다. 구르는 동안은 다치지 않는다.'}} },
  chewy:{ title:{en:'The Shy Bouncer',ko:'수줍은 통통이'}, voice:1.1, vol:0.8, acc:'ears', ring:'#ea8bb0',
    line:{en:'U-um... I\'ll do my best!',ko:'저, 저기... 열심히 할게!'}, quip:{en:'Is... is someone looking?',ko:'누, 누가 보고 있어?'}, cheer:{en:'Hup!',ko:'영차!'},
    skill:{id:'leap',name:{en:'Mochi Leap',ko:'쫀득 점프'},desc:{en:'Squishes down and springs sky-high.',ko:'꾹 눌렸다가 하늘 높이 튀어 오른다.'}} },
  rainbow:{ title:{en:'The Dreamy Drifter',ko:'꿈꾸는 떠돌이'}, voice:0.92, acc:'halo', ring:'#a888e6',
    line:{en:'Mm... the clouds are humming...',ko:'음... 구름이 노래해...'}, quip:{en:'Zzz... five more minutes...',ko:'쿨... 오 분만 더...'}, cheer:{en:'Wheee...',ko:'둥실...'},
    skill:{id:'float',name:{en:'Rainbow Drift',ko:'무지개 둥실'},desc:{en:'Floats gently for a while, drifting over pits and gaps.',ko:'한동안 둥실 떠서 골짜기와 틈을 건넌다.'}} } };
for(const id in COMPX) Object.assign(COMPS[id],COMPX[id]);
function compName(c){ return nm(c.id==='wakppu'&&PROG.ended?c.nameEnd:c.name); }

// ───────── 목소리: 동료마다 높낮이와 크기가 다르다
{ const _playS=playS; playS=function(k,o){ if(k&&k.startsWith('vo_')&&!k.startsWith('vo_'+COMPID+'_')){ o=Object.assign({},o||{}); o.rate=(o.rate||1)*(SKIN.voice||1); o.vol=(o.vol??1)*(SKIN.vol||1); } return _playS(k,o); }; }

// ───────── 생김새: 눈을 그릴 때 머리 장식을 함께 그린다
{ const _eyes=eyes; eyes=function(x,y,r,mode,lx,ly,blink){
    if(!PROTAG) return _eyes(x,y,r,mode,lx,ly,blink);
    const A=SKIN.acc; let m=mode;
    if(A==='halo'&&!m&&Math.sin(T*0.5)>0.35) m='happy';
    EYE_STYLE={star:'star',band:'half',ears:'big',halo:'dreamy'}[A]||''; _eyes(x,y,r,m,lx,ly,blink); EYE_STYLE='';   // 동료마다 다른 눈매
    drawAcc(x,y,r,A); }; }
function drawAcc(x,y,r,A){ const top=y-r*0.62;
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round'; const sc=A==='band'?1.05:A==='ears'?1.15:1.4; ctx.translate(x,y); ctx.scale(sc,sc); ctx.translate(-x,-y);
  if(A==='lantern'){ const sw=Math.sin(T*2.2)*0.18; ctx.translate(x+r*0.08,top); ctx.rotate(sw); ctx.strokeStyle='rgba(70,140,120,.8)'; ctx.lineWidth=r*0.06; ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(r*0.12,-r*0.28,r*0.02,-r*0.42); ctx.stroke();
    const ly=-r*0.52, g=ctx.createRadialGradient(r*0.02,ly,0,r*0.02,ly,r*0.34); g.addColorStop(0,'rgba(255,214,130,'+(0.45+0.3*PULSE)+')'); g.addColorStop(1,'rgba(255,214,130,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(r*0.02,ly,r*0.34,0,TAU); ctx.fill();
    ctx.fillStyle='#ffcf7a'; ctx.beginPath(); ctx.ellipse(r*0.02,ly,r*0.11,r*0.13,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(220,120,60,.6)'; ctx.lineWidth=r*0.025; ctx.beginPath(); ctx.moveTo(r*0.02,ly-r*0.13); ctx.lineTo(r*0.02,ly+r*0.13); ctx.stroke();
    ctx.fillStyle='#e88a5a'; ctx.fillRect(r*0.02-r*0.06,ly-r*0.16,r*0.12,r*0.04); ctx.fillRect(r*0.02-r*0.06,ly+r*0.12,r*0.12,r*0.04); }
  else if(A==='star'){ ctx.translate(x+r*0.42,top+r*0.02); ctx.rotate(0.3+Math.sin(T*3)*0.08); ctx.fillStyle='#ffd23f'; star5(ctx,0,0,r*0.2,r*0.09); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=r*0.03; ctx.stroke();
    ctx.rotate(-0.3); for(let i=0;i<3;i++){ const a=T*2+i*2.1, gl=Math.max(0,Math.sin(T*4+i*2)); if(gl<0.3) continue; ctx.fillStyle='rgba(255,255,255,'+gl+')'; star5(ctx,Math.cos(a)*r*0.6-r*0.42,Math.sin(a)*r*0.4+r*0.3,r*0.08*gl,r*0.025); ctx.fill(); } }
  else if(A==='band'){ ctx.translate(x,top+r*0.08); ctx.fillStyle='#4f7fc4'; ctx.beginPath(); ctx.ellipse(0,0,r*0.62,r*0.1,0,Math.PI*1.05,Math.PI*1.95); ctx.lineTo(r*0.55,r*0.06); ctx.ellipse(0,r*0.06,r*0.56,r*0.08,0,Math.PI*1.95,Math.PI*1.05,true); ctx.fill();
    const fl=Math.sin(T*9)*r*0.05; ctx.beginPath(); ctx.moveTo(-r*0.52,-r*0.02); ctx.quadraticCurveTo(-r*0.8,-r*0.05+fl,-r*0.95,r*0.1+fl); ctx.quadraticCurveTo(-r*0.75,r*0.04,-r*0.55,r*0.06); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r*0.52,r*0.02); ctx.quadraticCurveTo(-r*0.75,r*0.18-fl,-r*0.82,r*0.3-fl); ctx.quadraticCurveTo(-r*0.62,r*0.16,-r*0.5,r*0.08); ctx.fill();
    ctx.strokeStyle='rgba(60,70,100,.7)'; ctx.lineWidth=r*0.05; for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(s*r*0.36,r*0.2); ctx.lineTo(s*r*0.14,r*0.27); ctx.stroke(); } }
  else if(A==='ears'){ for(const s of [-1,1]){ ctx.save(); ctx.translate(x+s*r*0.32,top+r*0.06); ctx.rotate(s*(0.35+Math.sin(T*3+s)*0.08)); ctx.fillStyle=SKIN.g[1]; ctx.beginPath(); ctx.ellipse(0,-r*0.2,r*0.13,r*0.26,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(0,-r*0.2,r*0.06,r*0.16,0,0,TAU); ctx.fill(); ctx.restore(); } }
  else if(A==='halo'){ ctx.translate(x,top-r*0.18+Math.sin(T*1.6)*r*0.04); const cols=['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff','#c7a2ff']; ctx.lineWidth=r*0.05; cols.forEach((c,i)=>{ ctx.strokeStyle=c; ctx.beginPath(); ctx.arc(0,r*0.12,r*(0.42-i*0.055),Math.PI*1.1,Math.PI*1.9); ctx.stroke(); });
    ctx.fillStyle='#fff'; ctx.beginPath(); blob(ctx,-r*0.36,r*0.1,r*0.09); blob(ctx,-r*0.27,r*0.08,r*0.07); blob(ctx,r*0.36,r*0.1,r*0.09); blob(ctx,r*0.28,r*0.08,r*0.07); ctx.fill(); }
  ctx.restore(); }

// ───────── 스킬 게이지
const SK={g:0.5,act:null,ready:false,bub:null,hint:false,idleSaid:false};
function skOn(){ return !titleOn&&!stage.cleared&&LV&&LV.id!=='s11'&&LV.id!=='play'&&!MECH.ending&&!(LV.id==='b5'&&MECH.boss&&MECH.boss.phase!=='rings'); }
function skGain(v){ if(!skOn()) return; const was=SK.g; SK.g=Math.min(1,SK.g+v); if(was<1&&SK.g>=1){ if(AC){ const q=qt(); bell(5,q,0.13); bell(9,q+S16,0.13); bell(12,q+S16*2,0.15); } vib([8,30,8]); } }
{ const _sh=shatter; shatter=function(o,...a){ const r=_sh(o,...a); if(!o.boss) skGain(o.type==='thick'?0.16:0.09); return r; }; }
{ const _pf=perfect; perfect=function(c){ _pf(c); skGain(0.07); }; }
{ const _sp=stepPickups; stepPickups=function(dt){ let n0=0; for(const p of pickups) if(p.alive) n0++; _sp(dt); let n1=0; for(const p of pickups) if(p.alive) n1++; if(n1<n0) skGain(0.045*(n0-n1)); }; }

function useSkill(){ if(!skOn()||SK.g<1||SK.act) return false; if(state==='trapped'||state==='respawn'||state==='reshell') return false;
  const id=SKIN.skill.id, f=focus(); SK.g=0; say('yahoo',true); bubble(nm(typeof charPick==='function'?charPick('cheer'):SKIN.cheer),1.2); vib([14,24,40]);
  bursts.push({x:f.x,y:f.y,t:0,r:150,ring:true,gold:true}); sparkle(f.x,f.y,18);
  if(id==='shell'){ if(state==='flesh'){ const fx=f.x, fy=f.y, vx=f.vx||0; toShell(fx,curSize()); ball.y=Math.min(ball.y,fy); ball.vx=vx; ball.vy=-260; ball.inv=1.0; }
      else { ball.cracks=0; ball.crk=[]; ball.coat=0.25; ball.inv=0.8; sndCoat(); } setFace('proud',1.2); confettiAt(f.x,f.y,'#9fe8cf'); }
  else if(id==='star'){ const R=420; bursts.push({x:f.x,y:f.y,t:0,r:R,ring:true,gold:true}); bursts.push({x:f.x,y:f.y,t:-0.06,r:R*0.7,ring:true}); let n=0;
      for(const o of waxes){ if(!o.alive) continue; const dx=o.x-f.x, dy=o.y-f.y, half=o.round?o.r:Math.max(o.w||0,o.h||0)/2; if(dx*dx+dy*dy>(R+half)*(R+half)) continue; const dist=Math.hypot(dx,dy)||1;
        if(o.boss){ if(o.onBurst) o.onBurst(dist); continue; } if(o.type==='plate') continue; o.hp-=1; n++; const ix=o.x-dx/dist*Math.min(dist,half*0.8), iy=o.y-dy/dist*Math.min(dist,half*0.8); if(o.hp<=0) shatter(o,ix,iy,dx/dist*300,dy/dist*300,{quiet:n>2}); else crackStage(o,ix,iy); }
      for(const p of pickups){ if(!p.alive||p.free) continue; if(Math.hypot(p.x-f.x,p.y-f.y)<760){ p.free=true; p.t=0.45; p.vx=(f.x-p.x)*1.5; p.vy=(f.y-p.y)*1.5-200; } }
      for(let i=0;i<30;i++){ const a=i/30*TAU; parts.push({x:f.x,y:f.y,vx:Math.cos(a)*rnd(380,620),vy:Math.sin(a)*rnd(380,620),life:0.7,max:0.7,col:i%2?'#ffe07a':'#fff',size:rnd(6,10),star:true}); }
      shake=Math.max(shake,10); sndTinkle(); if(AC){ const q=qt(); [7,9,11,14].forEach((n,i)=>bell(n,q+i*S16*0.5,0.14)); } }
  else if(id==='rush'){ const dir=Math.sign(f.vx||0)||SK.dir||1; SK.act={kind:'rush',t:1.15,dir}; if(state==='shell'){ ball.vy=Math.min(ball.vy,-120); } setFace('angry',1.2); sndBurst(); shake=Math.max(shake,8); }
  else if(id==='leap'){ if(state==='shell'){ ball.vy=-1560; ball.vx*=0.7; ball.sq=-0.9; ball.inv=0.4; } else for(const q of drops){ q.vy=-1420; q.sq=-0.8; } puffRing(f.x,f.y+30); sndPop(5); setFace('happy',1); SK.act={kind:'leap',t:0.9}; }
  else if(id==='float'){ SK.act={kind:'float',t:5}; setFace('happy',2); if(AC){ const q=qt(); [0,4,7,11,14].forEach((n,i)=>bell(n,q+i*S16,0.11)); } }
  return true; }
function confettiAt(x,y,c){ for(let i=0;i<18;i++){ const a=rnd(TAU); parts.push({x,y,vx:Math.cos(a)*rnd(150,360),vy:Math.sin(a)*rnd(150,360)-150,life:1,max:1,col:i%3?c:'#fff',size:rnd(5,9),g:700,conf:true,ph:rnd(TAU)}); } }
function puffRing(x,y){ for(let i=0;i<14;i++){ const a=Math.PI+i/13*Math.PI; parts.push({x:x+Math.cos(a)*30,y,vx:Math.cos(a)*rnd(160,260),vy:-rnd(20,90),life:0.5,max:0.5,col:'rgba(255,240,248,.9)',size:rnd(7,12)}); } }
function stepSkill(dt){ const A=SK.act; const f=focus(); if(Math.abs(f.vx||0)>40) SK.dir=Math.sign(f.vx);
  if(skOn()&&state!=='trapped') skGain(dt*0.011);
  if(!A) return; A.t-=dt;
  if(A.kind==='rush'){ if(state==='shell'){ ball.vx=A.dir*1380; ball.inv=Math.max(ball.inv,0.15); if(Math.random()<dt*40) parts.push({x:ball.x-A.dir*ball.r,y:ball.y+rnd(-ball.r,ball.r)*0.6,vx:-A.dir*rnd(100,240),vy:rnd(-40,40),life:0.35,max:0.35,col:Math.random()<0.5?'#cfe1fb':'#fff',size:rnd(5,10)}); }
      else for(const q of drops){ q.vx=A.dir*980; q.inv=Math.max(q.inv||0,0.15); } }
  else if(A.kind==='float'){ const up=G*0.8*dt; if(state==='shell'){ ball.vy-=up; if(ball.vy>170) ball.vy=170; } else for(const q of drops){ q.vy-=up; if(q.vy>150) q.vy=150; }
    if(Math.random()<dt*30){ const c=['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff','#c7a2ff'][(Math.random()*5)|0]; parts.push({x:f.x+rnd(-20,20),y:f.y+rnd(10,30),vx:rnd(-30,30),vy:rnd(20,60),life:0.9,max:0.9,col:c,size:rnd(5,9)}); } }
  if(A.t<=0||state==='respawn'||state==='trapped') SK.act=null; }
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); stepSkill(dt); stepQuips(dt); stepSqueeze(dt); }; }

// ───────── 성격: 말풍선과 혼잣말
function bubble(text,t){ SK.bub={text,t:t||1.6,max:t||1.6}; }
function stepQuips(dt){ if(SK.bub){ SK.bub.t-=dt; if(SK.bub.t<=0) SK.bub=null; }
  const idle=state==='shell'?ball.idle:0; if(idle>5&&!SK.idleSaid&&skOn()){ SK.idleSaid=true; bubble(nm(typeof charPick==='function'?charPick('quip'):SKIN.quip),2.4); const qf={halo:'sleep',ears:'shy',star:'pout',band:'',lantern:'happy'}[SKIN.acc]; if(qf) setFace(qf,2.4); }
  if(idle<1) SK.idleSaid=false; }
function drawBubble(){ const B=SK.bub; if(!B||titleOn) return; const f=focus(), p=w2s(f.x,f.y-(state==='shell'?ball.r:40)-30), a=Math.min(1,B.t*4,(B.max-B.t)*8);
  ctx.save(); ctx.globalAlpha=a; ctx.font='800 14px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; const w=ctx.measureText(B.text).width+22, h=28, x=clamp(p[0]-w/2,8,W-w-8), y=clamp(p[1]-h-(1-a)*8,60,H-h-8);
  ctx.fillStyle='rgba(80,60,90,.18)'; ctx.beginPath(); ctx.roundRect(x+2,y+3,w,h,14); ctx.fill(); ctx.fillStyle='#fffdf8'; ctx.beginPath(); ctx.roundRect(x,y,w,h,14); ctx.fill(); ctx.strokeStyle=SKIN.ring; ctx.lineWidth=2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(clamp(p[0],x+14,x+w-14)-6,y+h); ctx.lineTo(clamp(p[0],x+14,x+w-14),y+h+8); ctx.lineTo(clamp(p[0],x+14,x+w-14)+6,y+h); ctx.fillStyle='#fffdf8'; ctx.fill();
  ctx.fillStyle='#5d4f66'; ctx.textBaseline='middle'; ctx.fillText(B.text,x+11,y+h/2+1); ctx.restore(); }
{ const _ms=drawMechScreen; drawMechScreen=function(){ _ms(); drawBubble(); }; }

// ───────── 스킬 버튼: 오른쪽 아래, 엄지 자리
{ const st=document.createElement('style'); st.textContent=`
#skill{position:fixed;right:calc(16px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));width:74px;height:74px;border-radius:50%;border:0;padding:0;z-index:2;touch-action:none;background:none;cursor:pointer}
#skill[hidden]{display:none}
#skill .ring{position:absolute;inset:0;border-radius:50%;background:conic-gradient(var(--c) calc(var(--g)*1turn),rgba(255,255,255,.55) 0);box-shadow:0 4px 0 rgba(80,60,90,.18),0 6px 16px rgba(80,60,90,.18)}
#skill .core{position:absolute;inset:7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--b) 70%);display:flex;align-items:center;justify-content:center;filter:saturate(.35) brightness(1.05);opacity:.8;transition:filter .2s,opacity .2s}
#skill.ready .core{filter:none;opacity:1}
#skill.ready{animation:skPulse 1s ease-in-out infinite}
#skill.ready::after{content:"";position:absolute;inset:-8px;border-radius:50%;border:3px solid var(--c);opacity:.0;animation:skRing 1s ease-out infinite}
@keyframes skPulse{50%{transform:scale(1.08)}}
@keyframes skRing{0%{opacity:.8;transform:scale(.9)}100%{opacity:0;transform:scale(1.25)}}
#skill .lab{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);white-space:nowrap;font:900 11px/1 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#fff;background:var(--c);border-radius:10px;padding:4px 8px;box-shadow:0 2px 0 rgba(0,0,0,.12)}
`; document.head.appendChild(st); }
const SKICON={
  shell:'<svg width="38" height="38" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" fill="#fff8ec" stroke="#d9b88f" stroke-width="1.6"/><circle cx="12" cy="13" r="4.4" fill="#8fdcc5"/><path d="M12 2.5v3M7.5 4l1.2 2.4M16.5 4l-1.2 2.4" stroke="#ffb74d" stroke-width="1.8" stroke-linecap="round"/></svg>',
  star:'<svg width="38" height="38" viewBox="0 0 24 24"><path d="M12 2.5l2.7 6 6.5.6-4.9 4.3 1.5 6.4L12 16.4l-5.8 3.4 1.5-6.4L2.8 9.1l6.5-.6z" fill="#ffd23f" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  rush:'<svg width="38" height="38" viewBox="0 0 24 24"><circle cx="14" cy="12" r="6.5" fill="#9ec4f2" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="10" r="1.8" fill="#fff"/><path d="M2 9h5M1 12h5M2 15h5" stroke="#5b86c4" stroke-width="2" stroke-linecap="round"/></svg>',
  leap:'<svg width="38" height="38" viewBox="0 0 24 24"><ellipse cx="12" cy="16" rx="7" ry="4.5" fill="#f8b5ce" stroke="#fff" stroke-width="1.5"/><path d="M12 11V3M8.5 6.5L12 3l3.5 3.5" stroke="#e06c97" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  float:'<svg width="38" height="38" viewBox="0 0 24 24"><path d="M3 15a9 9 0 0 1 18 0" stroke="#ff9fb8" stroke-width="2" fill="none"/><path d="M5.5 15a6.5 6.5 0 0 1 13 0" stroke="#ffd27a" stroke-width="2" fill="none"/><path d="M8 15a4 4 0 0 1 8 0" stroke="#8fc6ff" stroke-width="2" fill="none"/><ellipse cx="6" cy="17" rx="3.4" ry="2" fill="#fff"/><ellipse cx="18" cy="17" rx="3.4" ry="2" fill="#fff"/></svg>' };
const skEl=document.createElement('button'); skEl.id='skill'; skEl.hidden=true; skEl.innerHTML='<div class="ring"></div><div class="core"></div><div class="lab"></div>'; document.body.appendChild(skEl);
skEl.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); audioInit(); if(!useSkill()){ sndTock&&sndTock(1); skEl.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:220}); } });
let skKey='';
function skUI(){ const on=skOn()&&!uiEl.hidden&&!paused; if(skEl.hidden===on) skEl.hidden=!on; if(!on) return;
  const k=SKIN.id+LANG; if(k!==skKey){ skKey=k; skEl.querySelector('.core').innerHTML=SKICON[SKIN.skill.id]; skEl.querySelector('.lab').textContent=nm(SKIN.skill.name); skEl.style.setProperty('--c',SKIN.ring); skEl.style.setProperty('--b',SKIN.g[1]); }
  skEl.style.setProperty('--g',SK.g.toFixed(3)); const rd=SK.g>=1&&!SK.act; if(rd!==SK.ready){ SK.ready=rd; skEl.classList.toggle('ready',rd); } }
(function skLoop(){ try{ skUI(); }catch(_){ } requestAnimationFrame(skLoop); })();
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); SK.g=0.5; SK.act=null; SK.bub=null; if(id!=='s11'&&id!=='play'&&LV&&!LV.boss) setTimeout(()=>{ if(LV&&LV.id===id&&!titleOn) bubble(nm(typeof charPick==='function'?charPick('line'):SKIN.line),2.2); },900); }; }

// ───────── 지도: 동료 카드
function compSVG(c,locked,size){ const s=size||64, id=c.id; const g=c.g; let acc='';
  if(id==='wakppu') acc='<path d="M33 14q3-6 0-10" stroke="#5aa58f" stroke-width="2" fill="none"/><circle cx="33" cy="4" r="5" fill="#ffd27a" opacity=".45"/><ellipse cx="33" cy="4" rx="3" ry="3.6" fill="#ffc35a"/>';
  else if(id==='sparkle') acc='<path d="M44 9l1.6 3.6 3.9.4-2.9 2.6.9 3.8L44 17.4l-3.5 2 .9-3.8-2.9-2.6 3.9-.4z" fill="#ffd23f" stroke="#fff" stroke-width="1"/>';
  else if(id==='torr') acc='<path d="M13 17q19-7 38 0v4q-19-6-38 0z" fill="#4f7fc4"/><path d="M14 18q-6 1-9 6q4-2 9-2z" fill="#4f7fc4"/><path d="M21 27l6 2M43 27l-6 2" stroke="#3c4664" stroke-width="2" stroke-linecap="round"/>';
  else if(id==='chewy') acc='<ellipse cx="22" cy="10" rx="5" ry="9" fill="'+g[1]+'" transform="rotate(-20 22 10)"/><ellipse cx="42" cy="10" rx="5" ry="9" fill="'+g[1]+'" transform="rotate(20 42 10)"/>';
  else if(id==='rainbow') acc='<path d="M16 14a16 12 0 0 1 32 0" stroke="#ff9fb8" stroke-width="2.4" fill="none"/><path d="M19.5 14a12.5 9 0 0 1 25 0" stroke="#ffd27a" stroke-width="2.4" fill="none"/><path d="M23 14a9 6.5 0 0 1 18 0" stroke="#8fc6ff" stroke-width="2.4" fill="none"/>';
  // 얼굴은 게임 속 얼굴 규칙과 같다: 세로로 긴 반짝이는 눈, 볼터치, 동료마다 다른 눈매
  const eye=(cx)=>'<ellipse cx="'+cx+'" cy="31" rx="3.1" ry="4.1" fill="#3a2d36"/><circle cx="'+(cx-0.9)+'" cy="29.4" r="1.35" fill="#fff"/><circle cx="'+(cx+1)+'" cy="32.6" r="0.6" fill="#fff"/>';
  const half=(cx)=>'<path d="M'+(cx-3.1)+' 30.4a3.1 4.1 0 0 0 6.2 0z" fill="#3a2d36"/><path d="M'+(cx-3.9)+' 30.4h7.8" stroke="#3a2d36" stroke-width="1.8" stroke-linecap="round"/><circle cx="'+(cx-0.9)+'" cy="31.6" r="1" fill="#fff"/>';
  const blush='<ellipse cx="18.5" cy="37.5" rx="4" ry="2.4" fill="#ff7e96" opacity="'+(id==='chewy'?0.5:0.32)+'"/><ellipse cx="45.5" cy="37.5" rx="4" ry="2.4" fill="#ff7e96" opacity="'+(id==='chewy'?0.5:0.32)+'"/>';
  const eyes=blush+(id==='rainbow'?'<path d="M22.5 32q3.5-4 7 0M34.5 32q3.5-4 7 0" stroke="#3a2d36" stroke-width="2.3" fill="none" stroke-linecap="round"/>'
    :id==='torr'?half(26)+half(38)
    :eye(26)+eye(38)+(id==='sparkle'?'<path d="M22.6 27.6l-2.2-1.8M41.4 27.6l2.2-1.8" stroke="#3a2d36" stroke-width="1.4" stroke-linecap="round"/>':''));
  const mouth=id==='torr'?'<path d="M29 40h6" stroke="#3a2d36" stroke-width="2" stroke-linecap="round"/>':'<path d="M28 38.6q4 3.6 8 0" stroke="#3a2d36" stroke-width="2.1" fill="none" stroke-linecap="round"/>';
  const gid='cg'+id+s;
  if(locked) return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 64 64"><circle cx="32" cy="34" r="22" fill="rgba(120,100,130,.25)"/><text x="32" y="42" text-anchor="middle" font-size="22" font-weight="900" fill="rgba(255,255,255,.9)" font-family="system-ui">?</text></svg>';
  return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 64 64"><defs><radialGradient id="'+gid+'" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="'+g[0]+'"/><stop offset=".6" stop-color="'+g[1]+'"/><stop offset="1" stop-color="'+g[2]+'"/></radialGradient></defs><ellipse cx="32" cy="56" rx="16" ry="3" fill="rgba(60,40,70,.15)"/>'+({sparkle:'<path d="M32 9C35 16 53 22 53 37A21 20 0 0 1 11 37C11 22 29 16 32 9Z" fill="url(#'+gid+')"/>',torr:'<ellipse cx="32" cy="37" rx="25" ry="18" fill="url(#'+gid+')"/>',chewy:'<ellipse cx="32" cy="34" rx="19" ry="23" fill="url(#'+gid+')"/>',rainbow:'<circle cx="32" cy="34" r="21" fill="url(#'+gid+')" opacity=".85"/><path d="M14 44L50 22" stroke="#ffd27a" stroke-width="4" opacity=".35"/><path d="M16 50L52 28" stroke="#9fe0b5" stroke-width="4" opacity=".3"/>'}[id]||'<circle cx="32" cy="34" r="21" fill="url(#'+gid+')"/>')+'<ellipse cx="25" cy="24" rx="7" ry="3.5" fill="#fff" opacity=".55" transform="rotate(-25 25 24)"/>'+eyes+mouth+acc+'</svg>'; }
{ const st=document.createElement('style'); st.textContent=`
#map{background:transparent!important}
#mComps{display:flex!important;align-items:stretch;gap:10px;background:rgba(255,252,248,.82);border-radius:22px;padding:10px 12px;box-shadow:0 6px 0 rgba(90,70,100,.12),0 10px 30px rgba(90,70,100,.14);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);max-width:94vw}
#mComps .cps{display:flex;gap:6px;align-items:center}
#mComps .cp{width:56px;height:56px;border-radius:18px;border:3px solid transparent;background:rgba(255,255,255,.7)!important;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .15s}
#mComps .cp.on{border-color:var(--c);background:#fff!important;transform:translateY(-3px) scale(1.06);box-shadow:0 4px 0 rgba(0,0,0,.06)}
#mComps .cp.lk{opacity:.6;cursor:default}
#mComps .cpc{display:flex;gap:10px;align-items:center;min-width:0;max-width:420px}
#mComps .cpc .tx{font:600 12px/1.35 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#6a5a72;word-break:keep-all}
#mComps .cpc b{font:900 16px/1.1 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#4d3f56}
#mComps .cpc .ttl{font:800 11px/1 system-ui;color:var(--c);letter-spacing:.02em}
#mComps .cpc .ln{font-style:italic;color:#8a7a92}
#mComps .cpc .sk{display:inline-block;margin-top:3px;background:var(--c);color:#fff;border-radius:8px;padding:2px 7px;font-weight:900;font-size:11px}
`; document.head.appendChild(st); }
renderMap=(function(_rm){ return function(){ _rm(); const cbox=document.getElementById('mComps'); let h='<div class="cps">';
  for(const id of COMP_ORDER){ const c=COMPS[id], has=PROG.comps.includes(id)||UNLOCK_ALL; h+='<button class="cp'+(PROG.sel===id?' on':'')+(has?'':' lk')+'" data-c="'+id+'" style="--c:'+c.ring+'">'+compSVG(c,!has,46)+'</button>'; }
  const sc=COMPS[PROG.sel]||COMPS.wakppu; h+='</div><div class="cpc" style="--c:'+sc.ring+'">'+compSVG(sc,false,72)+'<div class="tx"><span class="ttl">'+nm(sc.title)+'</span><br><b>'+compName(sc)+'</b> <span class="ln">“'+nm(sc.line)+'”</span><br>'+(sc.trait?'<span class="sk">◆ '+nm(sc.trait.name)+'</span> '+nm(sc.trait.desc):nm(sc.desc))+'<br><span class="sk">★ '+nm(sc.skill.name)+'</span> '+nm(sc.skill.desc)+'</div></div>';
  cbox.innerHTML=h; cbox.style.display='';
  for(const b of cbox.querySelectorAll('.cp')) b.onclick=()=>{ if(b.classList.contains('lk')){ sndTock&&sndTock(1); return; } const was=PROG.sel; PROG.sel=b.dataset.c; saveProg(); renderMap(); if(AC&&was!==PROG.sel){ const q=qt(); bell(4,q,0.14); const c=COMPS[PROG.sel], o=SKIN; SKIN=c; say('hey',true); SKIN=o; } }; }; })(renderMap);

// ───────── 지도 뒤: 고른 월드의 풍경이 천천히 흐른다
let MAPCAM=0;
{ const mapEl=document.getElementById('map'); const _r=render;
  render=function(dt){ if(mapEl.hidden) return _r(dt);
    const sv={x:cam.x,y:cam.y,z:cam.z}; MAPCAM+=dt*60; cam.x=MAPCAM; cam.y=560; cam.z=1; ART_W=MAPW;
    ctx.setTransform(DPR,0,0,DPR,0,0); const k=S, hz=H*0.6; drawBackdrop(k,hz);
    const G=ARTW[MAPW].ground; ctx.fillStyle=vgrad(ctx,hz+120*S,H,G.body); ctx.beginPath(); ctx.moveTo(0,H); for(let x=0;x<=W;x+=20) ctx.lineTo(x,hz+150*S+Math.sin((x+MAPCAM*0.6)*0.01)*10*S); ctx.lineTo(W,H); ctx.fill();
    ctx.strokeStyle=G.rim; ctx.lineWidth=10*S; ctx.beginPath(); for(let x=0;x<=W;x+=20) ctx.lineTo(x,hz+150*S+Math.sin((x+MAPCAM*0.6)*0.01)*10*S); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fillRect(0,0,W,H); drawAtmos(dt);
    ART_W=0; cam.x=sv.x; cam.y=sv.y; cam.z=sv.z; }; }
