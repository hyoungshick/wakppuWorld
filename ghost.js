// ════════ 최고 기록 고스트: 가장 빨랐던 내 판이 반투명하게 함께 달린다 ════════
'use strict';
Object.assign(I18N.en,{ghostOn:'Best-run ghost On',ghostOff:'Best-run ghost Off',bestTag:'MY BEST'});
Object.assign(I18N.ko,{ghostOn:'최고 기록 고스트 켬',ghostOff:'최고 기록 고스트 끔',bestTag:'내 최고 기록'});
const GH={rec:[],cur:null,k:0,on:true,DT:0.12};
GH.on=false; try{ GH.on=localStorage.getItem('wakppu.ghost2')==='1'; }catch(_){ }   // 처음 하는 사람에게 헷갈리므로 기본은 끔, 설정에서 켠다
function ghLoad(id){ try{ const s=localStorage.getItem('wakppu.gh.'+id); if(s){ const o=JSON.parse(s); if(o&&o.p&&o.p.length>8) return o; } }catch(_){ } return null; }
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); GH.rec=[]; GH.k=0; GH.cur=(id==='play')?null:ghLoad(id); }; }
function stepGhost(){ if(!LV||LV.id==='play'||stage.cleared||titleOn) return; const t=T-stage.t0, f=focus(); while(GH.rec.length/2*GH.DT<=t&&GH.rec.length<6000) GH.rec.push(Math.round(f.x),Math.round(f.y)); }
clearStage=(function(_cs){ return function(){ const was=stage.cleared, t=T-stage.t0; const r=_cs(); if(!was&&stage.cleared&&LV&&LV.id!=='play'&&GH.rec.length>16){ const old=ghLoad(LV.id); if(!old||t<old.t){ try{ localStorage.setItem('wakppu.gh.'+LV.id,JSON.stringify({t:+t.toFixed(2),p:GH.rec})); }catch(_){ } } } return r; }; })(clearStage);
function ghAt(t){ const C=GH.cur, i=t/GH.DT, a=Math.floor(i), n=C.p.length/2; if(a>=n-1) return null; const f=i-a; return [C.p[a*2]+(C.p[a*2+2]-C.p[a*2])*f, C.p[a*2+1]+(C.p[a*2+3]-C.p[a*2+1])*f]; }
function drawGhost(){ if(!GH.on||!GH.cur||titleOn||stage.cleared||state==='trapped') return; const p=ghAt(T-stage.t0); if(!p) return; const r=state==='shell'?ball.r:26;
  ctx.save(); ctx.globalAlpha=0.38; ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(p[0],p[1],r,0,TAU); ctx.fill(); ctx.globalAlpha=0.7; ctx.strokeStyle=SKIN.ring||'#6fc6ab'; ctx.lineWidth=3; ctx.setLineDash([7,6]); ctx.lineDashOffset=-T*30; ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle=SKIN.ring||'#6fc6ab'; ctx.font='900 12px system-ui'; ctx.textAlign='center'; ctx.fillText(tr('bestTag'),p[0],p[1]-r-8); ctx.restore(); }
function drawGhostDelta(){ if(!GH.on||!GH.cur||titleOn||stage.cleared||state==='trapped'||uiEl.hidden) return; const C=GH.cur, f=focus(), n=C.p.length/2; while(GH.k<n-1&&C.p[GH.k*2]<f.x) GH.k++; while(GH.k>0&&C.p[GH.k*2-2]>=f.x) GH.k--; if(GH.k>=n-1) return;
  const d=(T-stage.t0)-GH.k*GH.DT; if(Math.abs(d)<0.15||T-stage.t0<2) return; const ahead=d<0, s=(ahead?'−':'+')+Math.abs(d).toFixed(1)+'s';
  ctx.save(); ctx.font='900 15px system-ui'; ctx.textAlign='center'; ctx.lineWidth=5; ctx.strokeStyle='rgba(255,252,246,.95)'; ctx.strokeText(s,W/2,H-14); ctx.fillStyle=ahead?'#3fae7c':'#e0705f'; ctx.fillText(s,W/2,H-14); ctx.restore(); }
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); stepGhost(); }; }
{ const _mf=drawMechFront; drawMechFront=function(x0,x1){ drawGhost(); _mf(x0,x1); }; }
{ const _ms=drawMechScreen; drawMechScreen=function(){ _ms(); drawGhostDelta(); }; }
{ const st=document.getElementById('stog'), b=document.createElement('button'); b.id='s_bGhost'; b.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#5d554b" stroke-width="2" stroke-dasharray="4 3"/><circle cx="9.5" cy="11" r="1.3" fill="#5d554b"/><circle cx="14.5" cy="11" r="1.3" fill="#5d554b"/><path class="x" d="M3 3l18 18" stroke="#ec6a5c" stroke-width="2.6" stroke-linecap="round"/></svg><span></span>'; st.appendChild(b);
  const sync=()=>{ b.setAttribute('aria-pressed',GH.on?'true':'false'); b.querySelector('span').textContent=tr(GH.on?'ghostOn':'ghostOff'); }; sync(); const _al=applyLang; applyLang=function(){ _al(); sync(); };
  b.onclick=()=>{ GH.on=!GH.on; try{ localStorage.setItem('wakppu.ghost2',GH.on?'1':'0'); }catch(_){ } sync(); }; }
