// ════════ 동료 다섯: 성격, 목소리, 생김새, 늘 가진 힘 ════════
'use strict';
const COMPX={
  wakppu:{ nameEnd:{en:'Chorong',ko:'초롱'}, title:{en:'The Little Lantern',ko:'작은 등불'}, voice:1.0, acc:'lantern', ring:'#6fc6ab',
    line:{en:'I can do it! Let\'s go!',ko:'할 수 있어! 가자!'}, quip:{en:'Hmm hmm ♪',ko:'흠흠 ♪'}, cheer:{en:'Shell on!',ko:'껍질 다시 입자!'} },
  sparkle:{ title:{en:'The Show-off Star',ko:'자랑쟁이 별'}, voice:1.2, acc:'star', ring:'#f0bd45',
    line:{en:'Look at me! Shiny, right?',ko:'나 좀 봐! 반짝반짝하지?'}, quip:{en:'Nobody\'s watching? Boo.',ko:'아무도 안 봐? 칫.'}, cheer:{en:'Ta-daa!',ko:'짜잔!'} },
  torr:{ title:{en:'The Quiet Rolling Stone',ko:'말 없는 구슬'}, voice:0.78, acc:'band', ring:'#7fa6dc',
    line:{en:'...Leave it to me.',ko:'...맡겨.'}, quip:{en:'...',ko:'...'}, cheer:{en:'Rolling.',ko:'간다.'} },
  chewy:{ title:{en:'The Shy Bouncer',ko:'수줍은 통통이'}, voice:1.1, vol:0.8, acc:'ears', ring:'#ea8bb0',
    line:{en:'U-um... I\'ll do my best!',ko:'저, 저기... 열심히 할게!'}, quip:{en:'Is... is someone looking?',ko:'누, 누가 보고 있어?'}, cheer:{en:'Hup!',ko:'영차!'} },
  rainbow:{ title:{en:'The Dreamy Drifter',ko:'꿈꾸는 떠돌이'}, voice:0.92, acc:'halo', ring:'#a888e6',
    line:{en:'Mm... the clouds are humming...',ko:'음... 구름이 노래해...'}, quip:{en:'Zzz... five more minutes...',ko:'쿨... 오 분만 더...'}, cheer:{en:'Wheee...',ko:'둥실...'} } };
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

// ───────── 말풍선 상태(전용 스킬과 게이지는 없앴다: 친구마다 늘 가진 힘 하나로 논다)
const SK={bub:null,idleSaid:false,dir:1};
function skOn(){ return !titleOn&&!stage.cleared&&LV&&LV.id!=='s11'&&(LV.id!=='play'&&LV.id!=='tut')&&!MECH.ending; }
function confettiAt(x,y,c){ for(let i=0;i<18;i++){ const a=rnd(TAU); parts.push({x,y,vx:Math.cos(a)*rnd(150,360),vy:Math.sin(a)*rnd(150,360)-150,life:1,max:1,col:i%3?c:'#fff',size:rnd(5,9),g:700,conf:true,ph:rnd(TAU)}); } }
function puffRing(x,y){ for(let i=0;i<14;i++){ const a=Math.PI+i/13*Math.PI; parts.push({x:x+Math.cos(a)*30,y,vx:Math.cos(a)*rnd(160,260),vy:-rnd(20,90),life:0.5,max:0.5,col:'rgba(255,240,248,.9)',size:rnd(7,12)}); } }
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); const f=focus(); if(f&&Math.abs(f.vx||0)>40) SK.dir=Math.sign(f.vx); stepQuips(dt); stepSqueeze(dt); }; }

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

{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); SK.bub=null; if(id!=='s11'&&(id!=='play'&&id!=='tut')&&LV&&!LV.boss) duringRun(900,()=>{ if(!SK.bub) bubble(nm(typeof charPick==='function'?charPick('line'):SKIN.line),2.2); }); }; }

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
  const sc=COMPS[PROG.sel]||COMPS.wakppu; h+='</div><div class="cpc" style="--c:'+sc.ring+'">'+compSVG(sc,false,72)+'<div class="tx"><span class="ttl">'+nm(sc.title)+'</span><br><b>'+compName(sc)+'</b> <span class="ln">“'+nm(sc.line)+'”</span><br>'+'<span class="sk">◆ '+nm(sc.trait.name)+'</span> '+nm(GUARD_SHORT[PROG.sel]||GUARD_SHORT.wakppu)+statHTML(PROG.sel)+'</div></div>';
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
