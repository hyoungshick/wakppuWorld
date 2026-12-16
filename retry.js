// ════════ 다시 도전이 빨라야 한다 ════════
// 1) 중간 깃발: 샘 사이가 멀어도 안전한 땅을 지날 때마다(약 1600마다) 작은 깃발이 꽂힌다.
//    쓰러지면 마지막 샘이나 깃발 가운데 더 가까운 곳에서 다시 시작한다. 깃발은 껍질을 고쳐 주지 않는다(샘의 몫).
//    추격 구간, 무너지는 다리, 구덩이 가장자리, 적 가까이, 보스 판에는 꽂히지 않는다.
// 2) 같은 자리에서 또 쓰러지면 쓰러지는 연출을 절반으로 줄인다(왜 졌는지는 처음에 이미 봤다).
// 3) 쓰러진 뒤 화면을 누르거나 A를 누르면 연출을 건너뛰고 바로 돌아간다.
'use strict';
const RETRY={cp:null,flagT:-9,g:0,x:-1e9,n:0,fast:false,skip:false};
startLevel=(function(_s){ return function(){ Object.assign(RETRY,{cp:null,flagT:-9,g:0,x:-1e9,n:0,fast:false,skip:false}); return _s.apply(this,arguments); }; })(startLevel);
function retrySafe(x){ const gy=gY(x);
  if(Math.abs(ball.y+ball.r-gy)>40||Math.abs(gY(x+40)-gY(x-40))>50) return false;                       // 평평한 진짜 땅 위
  const c=MECH.chase; if(c&&!c.done&&x>c.x0-600&&x<c.x1+200) return false;
  for(const C of COLL) if(x>C.a-500&&x<C.b+300) return false;
  for(const p of PITS) if(x>p.a-380&&x<p.b+380) return false;
  for(const k of rocks) if(x>k.x-80&&x<k.x+k.w+80&&k.y<gy-8&&k.y+k.h>gy-170) return false;              // 벽, 낮은 천장, 발판이 차지한 자리
  for(const o of waxes) if(o.alive&&o.type!=='plate'&&Math.abs(o.x-x)<(o.type==='soldier'?520:150)&&Math.abs(o.y-gy)<420) return false;
  for(const o of MECH.drips||[]) if(Math.abs(o.x-x)<220) return false;
  if(zoneType(x)||lockAt(x)) return false;
  return true; }
function retryBase(){ return lastSp?lastSp.x:LV.start; }
stepMech=(function(_s){ return function(dt){ _s(dt);
  if(!LV||LV.boss||titleOn||stage.cleared||state!=='shell'){ RETRY.g=0; return; }
  const b=ball; if(!b.on||Math.abs(b.vy)>400){ RETRY.g=0; return; } RETRY.g+=dt; if(RETRY.g<0.25) return; RETRY.g=0.15;
  const x=b.x; if(x<Math.max(RETRY.cp==null?-1e9:RETRY.cp,retryBase())+1600||x>LV.exit-700) return;
  if(!retrySafe(x)) return;
  RETRY.cp=x; RETRY.flagT=T; if(AC){ const t=AC.currentTime; bell(9,t,0.05); bell(14,t+0.07,0.045); } }; })(stepMech);
// 같은 자리에서 거듭 쓰러졌는지 센다
deathStart=(function(_d){ return function(c){ const r=_d.apply(this,arguments);
  RETRY.n=Math.abs(DEATH.x-RETRY.x)<1500?RETRY.n+1:1; RETRY.x=DEATH.x; RETRY.fast=RETRY.n>=2; RETRY.skip=false; return r; }; })(deathStart);
stepRespawn=(function(_s){ return function(dt){ const rs=respawn;
  if(rs&&!rs.moved){
    // 다시 시작할 자리: 추격 중이 아니고, 깃발이 마지막 샘보다 앞이며 쓰러진 곳보다 뒤일 때
    const c=MECH.chase, chasing=c&&c.active&&!c.done;
    if(rs.to==null&&!rs.flagged&&RETRY.cp!=null&&!chasing&&RETRY.cp>retryBase()+200&&RETRY.cp<rs.x+150){ rs.to=RETRY.cp; rs.flagged=true; if(rs.keep==null) rs.keep=1; }
    const grab=!!DEATH.grab; let lim=RETRY.fast?(grab?0.95:0.45):9;
    if(RETRY.skip&&DEATH.t>(grab?0.8:0.25)) lim=Math.min(lim,DEATH.t);
    if(DEATH.hold>lim) DEATH.hold=lim;
    if((RETRY.fast||RETRY.skip)&&DEATH.t>=DEATH.hold&&rs.t<0.2) rs.t=0.2; }
  const result=_s(dt);
  // 깃발은 위치만 저장한다. 일반 샘이나 추격전 복귀에는 기존 회복 규칙을 쓴다.
  if(rs&&rs.flagged&&rs.damage&&state==='shell'&&!respawn) Object.assign(ball,rs.damage);
  return result; }; })(stepRespawn);
cv.addEventListener('pointerdown',()=>{ if(state==='respawn'&&respawn&&!respawn.moved) RETRY.skip=true; });
gpGame=(function(_g){ return function(s,E,dt){ if(E&&E.a&&state==='respawn'&&respawn&&!respawn.moved) RETRY.skip=true; return _g.apply(this,arguments); }; })(gpGame);
// 깃발: 마지막으로 꽂힌 하나만 보인다
drawMechBack=(function(_d){ return function(x0,x1){ _d(x0,x1); const x=RETRY.cp; if(x==null||x<x0-60||x>x1+60) return;
  if(x<=retryBase()+200) return;                                                                        // 더 앞의 샘을 지났으면 샘이 기준이다
  const y=gY(x), k=Math.min(1,(T-RETRY.flagT)*4), pop=1+Math.max(0,1-(T-RETRY.flagT)*3)*0.5, w=Math.sin(T*3+x)*3;
  ctx.save(); ctx.translate(x,y+2); ctx.scale(pop*k,pop*k); ctx.lineJoin='round'; ctx.lineCap='round';
  ctx.strokeStyle='#5b4a44'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-58); ctx.stroke();
  ctx.fillStyle='#9fe3cf'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(1,-58); ctx.quadraticCurveTo(18,-56+w*0.4,34,-47+w); ctx.quadraticCurveTo(18,-42+w*0.4,1,-36); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#fffaf2'; ctx.beginPath(); ctx.arc(0,-60,4.5,0,TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }; })(drawMechBack);
// ───────── 속살로 막혔을 때: 껍질이 없으면 왁스를 못 깨므로, 앞으로 못 나아간 채 14초가 지나면 "샘에서 다시 시작" 버튼을 띄운다.
// (원래 버튼은 거의 제자리에 8초 머물 때만 떴다. 벽 앞에서 뛰고 구르며 애쓰는 동안에는 뜨지 않았다.)
const STUCK={maxX:-1e9,t:0,run:-1};
drawHUD=(function(_h){ return function(dt){ const r=_h.apply(this,arguments);
  if(!LV||!LV.exit||LV.boss||titleOn||paused||stage.cleared||state!=='flesh'||(MECH.chase&&MECH.chase.active&&!MECH.chase.done)){ STUCK.t=T; STUCK.maxX=state==='flesh'?Math.max(STUCK.maxX,focus().x):-1e9; return r; }
  const x=focus().x; if(STUCK.run!==RUN){ STUCK.run=RUN; STUCK.maxX=-1e9; } if(x>STUCK.maxX+150){ STUCK.maxX=x; STUCK.t=T; }
  if(T-STUCK.t>14&&rescueEl.hidden) rescueEl.hidden=false;
  return r; }; })(drawHUD);
