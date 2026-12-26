// ════════ 월드 지도: 그 월드의 작은 땅 위로 구불구불한 길이 나 있고, 길 끝에 보스가 기다린다 ════════
'use strict';
const WM={n:[],t:0};
{ const st=document.createElement('style'); st.textContent=`
#map #mPath{position:absolute!important;inset:0;display:block!important;padding:0!important;pointer-events:none}
#map #mPath .ln2{display:none}
#map #mTop{position:absolute;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:2}
#map #mName{position:absolute;top:calc(62px + env(safe-area-inset-top));left:calc(16px + env(safe-area-inset-left));font-size:clamp(15px,4.2vh,22px)!important;white-space:nowrap;z-index:1;opacity:.95}
#map #mHint{display:none}
#map #mComps{position:absolute;bottom:calc(8px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:2;width:max-content;max-width:94vw}
#map #mComps .cpc{max-width:min(420px,46vw)}
#map #mPath .nd2{position:absolute!important;transform:translate(-50%,-50%)!important;pointer-events:auto;width:clamp(48px,12.5vh,68px);height:clamp(48px,12.5vh,68px);font-size:clamp(14px,3.4vh,19px)}
#map #mPath .nd2.boss{width:clamp(60px,15.5vh,84px);height:clamp(60px,15.5vh,84px)}
#map #mPath .nd2.cur{animation:none;box-shadow:0 0 0 5px rgba(255,200,90,.75),0 6px 0 rgba(150,120,90,.25)}
#map #mPath .nd2 .st i{width:12px;height:12px}#map #mPath .nd2 .st{gap:0}
/* Compact controls must not cover the stage buttons or one another. */
@media(max-width:700px){
  #map #mComps{gap:6px;padding:6px 8px;box-sizing:border-box}
  #map #mComps .cps{gap:4px;flex:none}
  #map #mComps .cp{width:42px;height:42px}
  #map #mComps .cp svg{width:36px;height:36px}
  #map #mComps .cpc{gap:6px;max-width:none}
  #map #mComps .cpc>svg{width:48px;height:48px;flex:none}
  #map #mComps .cpc .tx{overflow-wrap:anywhere}
}
@media(max-width:600px){
  #map #mPath .nd2 .nm{max-width:calc(18.5vw - 8px);box-sizing:border-box;overflow:hidden;text-overflow:ellipsis}
  #map #mComps{flex-direction:column;align-items:center;gap:4px;padding:4px 8px}
  #map #mComps .cpc{max-width:100%}
  #map #mComps .cpc .tx{font-size:11px;line-height:1.2}
  #map #mComps .cpc b{font-size:14px}
}
@media(max-width:600px) and (max-height:350px){
  #map #mComps .cpc>svg,#map #mComps .cpc .ttl,#map #mComps .cpc .ttl+br,#map #mComps .cpc .ln{display:none}
  #map #mComps .cpc .sk{margin-top:0}
  #map #mPath .nd2 .nm{top:calc(100% + 2px);font-size:10px;line-height:1.1;padding:2px 4px}
}
@media(max-width:440px){
  #map #mTop{top:calc(62px + env(safe-area-inset-top));right:auto;width:max-content;gap:8px}
  #map #mTop .wt{width:38px;height:38px;flex:none}
  #map #mName{top:calc(116px + env(safe-area-inset-top));margin-top:0;max-width:46vw;overflow:hidden;text-overflow:ellipsis}
  #map #mBonus{top:calc(106px + env(safe-area-inset-top))}
  #map #mPath .nd2{width:min(14vw,68px);height:min(14vw,68px)}
  #map #mPath .nd2.boss{width:min(17vw,84px);height:min(17vw,84px)}
}

`; document.head.appendChild(st); }
function wmPos(i,w){ return [W*(0.13+0.185*i), H*(0.44+0.06*Math.sin(i*1.7+w*1.3)+(i===4?-0.02:0))]; }
function wmLayout(){ WM.n=[]; let i=0; for(const b of document.querySelectorAll('#mPath .nd2')){ const p=wmPos(i,MAPW); b.style.left=p[0]+'px'; b.style.top=p[1]+'px'; WM.n.push({id:b.dataset.id,x:p[0],y:p[1],lk:b.classList.contains('lk'),cur:b.classList.contains('cur'),boss:b.classList.contains('boss'),done:!!(stBits(b.dataset.id)&1)}); i++; } }
renderMap=(function(_rm){ return function(){ _rm(); wmLayout(); }; })(renderMap);
addEventListener('resize',()=>{ if(!document.getElementById('map').hidden) setTimeout(wmLayout,60); });
function wmCurve(off,draw){ const P=WM.n; if(P.length<2) return; ctx.beginPath(); ctx.moveTo(P[0].x-W*0.2,P[0].y+off+H*0.03); ctx.quadraticCurveTo(P[0].x-W*0.08,P[0].y+off,P[0].x,P[0].y+off); for(let i=1;i<P.length;i++){ const a=P[i-1], b=P[i], mx=(a.x+b.x)/2; ctx.bezierCurveTo(mx,a.y+off,mx,b.y+off,b.x,b.y+off); } const L=P[P.length-1]; ctx.quadraticCurveTo(L.x+W*0.08,L.y+off,L.x+W*0.2,L.y+off+H*0.02); draw(); }
function wmLandmark(w,x,y,s,k){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(w===1){ if(k%2){ ctx.fillStyle='#fff6ee'; ctx.beginPath(); ctx.roundRect(-7,-46,14,46,5); ctx.fill(); ctx.strokeStyle='#ff9fbf'; ctx.lineWidth=3; for(let q=0;q<4;q++){ ctx.beginPath(); ctx.moveTo(-7,-8-q*10); ctx.lineTo(7,-14-q*10); ctx.stroke(); } const fl=1+Math.sin(WM.t*9+k)*0.15; ctx.fillStyle='rgba(255,220,150,.5)'; ctx.beginPath(); ctx.arc(0,-56,16,0,TAU); ctx.fill(); ctx.fillStyle='#ffb54d'; ctx.beginPath(); ctx.ellipse(0,-56,5*fl,9*fl,0,0,TAU); ctx.fill(); }
    else { ctx.fillStyle='#ffd9c6'; ctx.beginPath(); ctx.roundRect(-34,-30,68,30,8); ctx.fill(); ctx.fillStyle='#fff8f0'; ctx.beginPath(); ctx.roundRect(-38,-38,76,14,7); ctx.fill(); for(let q=0;q<4;q++){ ctx.beginPath(); ctx.roundRect(-30+q*17,-30,8,10+((q*7+k)%3)*6,4); ctx.fill(); } ctx.fillStyle='#ff6f8f'; ctx.beginPath(); ctx.arc(0,-44,7,0,TAU); ctx.fill(); } }
  else if(w===2){ const c=['#ffc3dc','#d9c6ff','#ffd9b8'][k%3]; ctx.fillStyle='#f2fffb'; ctx.beginPath(); ctx.roundRect(-6,-34,12,34,5); ctx.fill(); ctx.fillStyle=c; ctx.beginPath(); ctx.ellipse(0,-34,30,20,0,Math.PI,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.85)'; for(const q of [-14,0,13]){ ctx.beginPath(); ctx.arc(q,-42+Math.abs(q)*0.3,4,0,TAU); ctx.fill(); } ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=1.5; const bb=(WM.t*0.5+k*0.3)%1; ctx.beginPath(); ctx.arc(26,-10-bb*40,5+bb*3,0,TAU); ctx.stroke(); }
  else if(w===3){ const cs=['#e6f4ff','#f7dcff','#dff8ef']; for(let q=-1;q<=1;q++){ const L=(q?34:54), wd=10; ctx.save(); ctx.rotate(q*0.32); ctx.fillStyle=cs[(k+q+3)%3]; ctx.beginPath(); ctx.moveTo(-wd,0); ctx.lineTo(-wd,-L*0.75); ctx.lineTo(0,-L); ctx.lineTo(wd,-L*0.75); ctx.lineTo(wd,0); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(-wd,0); ctx.lineTo(-wd,-L*0.75); ctx.lineTo(0,-L); ctx.lineTo(0,0); ctx.fill(); ctx.restore(); } if(Math.sin(WM.t*3+k*2)>0.8){ ctx.fillStyle='#fff'; star5(ctx,8,-52,7,2.4); ctx.fill(); } }
  else if(w===4){ const c=[['#ffc8de','#ffb1cf'],['#e4cbff','#d1b2f8'],['#ffd9c2','#ffc2a8']][k%3]; ctx.fillStyle='#e2b6a2'; ctx.beginPath(); ctx.roundRect(-5,-40,10,40,4); ctx.fill(); ctx.fillStyle=c[1]; ctx.beginPath(); blob(ctx,0,-50,24); blob(ctx,-18,-40,17); blob(ctx,18,-40,17); ctx.fill(); ctx.fillStyle=c[0]; ctx.beginPath(); blob(ctx,-4,-55,19); blob(ctx,-19,-45,12); ctx.fill(); }
  else { let y=0; for(let q=0;q<3+(k%2);q++){ const kw=44-q*7, kh=17; ctx.fillStyle=['#e2d6fb','#ffd0e4','#cfe6ff','#fff0b8'][(q+k)%4]; ctx.beginPath(); ctx.roundRect(-kw/2,y-kh,kw,kh,5); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.6)'; ctx.beginPath(); ctx.roundRect(-kw/2+4,y-kh+3,kw-8,5,3); ctx.fill(); y-=kh+2; } ctx.fillStyle='rgba(255,230,170,'+(0.6+0.3*Math.sin(WM.t*4+k))+')'; ctx.beginPath(); ctx.arc(0,y-6,5,0,TAU); ctx.fill(); }
  ctx.restore(); }
function wmBoss(w,x,y,s,beaten){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); const bob=Math.sin(WM.t*2)*3; ctx.globalAlpha=beaten?0.55:1;
  ctx.fillStyle='rgba(90,60,90,.16)'; ctx.beginPath(); ctx.ellipse(0,4,40,8,0,0,TAU); ctx.fill(); ctx.translate(0,bob-34);
  const body=(c1,c2,r)=>{ const g=ctx.createRadialGradient(-r*0.3,-r*0.35,2,0,0,r); g.addColorStop(0,'#fff'); g.addColorStop(0.5,c1); g.addColorStop(1,c2); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=2.5; ctx.stroke(); };
  if(w===1){ body('#f6e6d0','#dcc3a0',32); ctx.fillStyle='#e8705f'; ctx.beginPath(); ctx.ellipse(0,-24,24,13,0,Math.PI,TAU); ctx.fill(); ctx.fillStyle='#ffd23f'; star5(ctx,0,-36,8,3.2); ctx.fill(); }
  else if(w===2){ ctx.scale(1.15,0.9); body('#bff0dc','#74cfae',32); ctx.strokeStyle='#3f5a50'; ctx.lineWidth=4; ctx.beginPath(); ctx.ellipse(0,16,10,7+Math.sin(WM.t*3)*3,0,0,TAU); ctx.stroke(); }
  else if(w===3){ for(let q=3;q>=1;q--){ ctx.save(); ctx.translate(q*24,Math.sin(WM.t*3+q)*5+8); ctx.scale(0.62-q*0.06,0.62-q*0.06); body('#e7ecff','#a9bfee',32); ctx.restore(); } body('#e7ecff','#9fb2ea',30); }
  else if(w===4){ body('#ffd6e6','#f09cc0',34); ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.moveTo(-20,-26); ctx.lineTo(-20,-44); ctx.lineTo(-10,-34); ctx.lineTo(0,-48); ctx.lineTo(10,-34); ctx.lineTo(20,-44); ctx.lineTo(20,-26); ctx.fill(); }
  else { ctx.fillStyle='#fbf1e2'; ctx.beginPath(); ctx.roundRect(-20,-34,40,70,10); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=2.5; ctx.stroke(); const fl=1+Math.sin(WM.t*8)*0.1; ctx.fillStyle='rgba(255,210,130,.5)'; ctx.beginPath(); ctx.arc(0,-52,26,0,TAU); ctx.fill(); ctx.fillStyle='#ffb54d'; ctx.beginPath(); ctx.ellipse(0,-50,7*fl,14*fl,0,0,TAU); ctx.fill(); }
  if(!beaten){ ctx.strokeStyle='#4a3f52'; ctx.lineWidth=3; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(-15,-8); ctx.lineTo(-5,-4); ctx.moveTo(15,-8); ctx.lineTo(5,-4); ctx.stroke(); ctx.fillStyle='#4a3f52'; ctx.beginPath(); ctx.arc(-9,1,3.2,0,TAU); ctx.arc(9,1,3.2,0,TAU); ctx.fill(); }
  else { ctx.strokeStyle='#4a3f52'; ctx.lineWidth=2.5; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(-9,0,4,Math.PI,TAU); ctx.moveTo(13,0); ctx.arc(9,0,4,Math.PI,TAU); ctx.moveTo(-6,9); ctx.quadraticCurveTo(0,14,6,9); ctx.stroke(); }
  ctx.restore(); }
function drawWorldMap(dt){ WM.t+=dt; const P=WM.n; if(P.length<2) return; const w=MAPW, G=ARTW[w].ground, u=Math.min(W,H*2)/900;
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  // 떠 있는 땅: 아래 그림자, 몸, 윗면 테두리
  wmCurve(H*0.16,()=>{ ctx.strokeStyle='rgba(90,60,90,.13)'; ctx.lineWidth=H*0.05; ctx.stroke(); });
  wmCurve(H*0.085,()=>{ ctx.strokeStyle=G.body[2]; ctx.lineWidth=H*0.13; ctx.stroke(); });
  wmCurve(H*0.07,()=>{ ctx.strokeStyle=G.body[1]; ctx.lineWidth=H*0.11; ctx.stroke(); });
  wmCurve(H*0.05,()=>{ ctx.strokeStyle=G.body[0]; ctx.lineWidth=H*0.075; ctx.stroke(); });
  wmCurve(H*0.012,()=>{ ctx.strokeStyle=G.rim; ctx.lineWidth=H*0.028; ctx.stroke(); });
  // 길: 지나온 곳은 금빛, 아직 못 간 곳은 점선
  for(let i=1;i<P.length;i++){ const a=P[i-1], b=P[i], mx=(a.x+b.x)/2, open=!b.lk; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.bezierCurveTo(mx,a.y,mx,b.y,b.x,b.y); ctx.setLineDash(open?[]:[3,13]); ctx.strokeStyle='rgba(120,90,70,.25)'; ctx.lineWidth=9; ctx.stroke(); ctx.strokeStyle=open?(a.done?'#ffcf6a':'#fff3d6'):'rgba(255,255,255,.8)'; ctx.lineWidth=5; ctx.stroke(); } ctx.setLineDash([]);
  // 사이사이 그 월드의 풍경
  for(let i=0;i<P.length-1;i++){ const a=P[i], b=P[i+1], x=(a.x+b.x)/2, y=(a.y+b.y)/2-H*0.045-(i%2)*H*0.01; wmLandmark(w,x,y,(0.8+(i%2)*0.2)*u,i); }
  wmLandmark(w,P[0].x-W*0.085,P[0].y-H*0.03,0.8*u,3); 
  // 길 끝의 보스
  const B=P[P.length-1]; wmBoss(w,Math.min(B.x+W*0.087,W-38*u),B.y+H*0.045,0.8*u,B.done);
  // 지금 갈 곳에 서 있는 주인공
  const cur=P.find(q=>q.cur)||P.slice().reverse().find(q=>!q.lk)||P[0], hop=Math.abs(Math.sin(WM.t*3))*9*u, nr=Math.min(34,Math.max(24,H*0.0625));
  { const id=COMPS[PROG.sel]?PROG.sel:'wakppu'; if(WM.who!==id){ WM.tada=WM.who?0:9; WM.who=id; } WM.tada=(WM.tada??9)+dt; const y=cur.y-nr-22*u-hop; tadaBack(cur.x,y,17*u,WM.tada,COMPS[id].ring); bkMallang(cur.x,y,17*u*tadaScale(WM.tada),id,{shell:true,face:'happy',sq:(1-hop/(9*u))*0.1}); }
  ctx.restore(); }
{ const mapEl=document.getElementById('map'); const _r=render; render=function(dt){ _r(dt); if(!mapEl.hidden&&!(typeof VIL!=='undefined'&&VIL.on)&&!(typeof BOOK!=='undefined'&&BOOK.on)){ ctx.setTransform(DPR,0,0,DPR,0,0); drawWorldMap(dt); } }; }
