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
// ───────── "샘에서 다시 시작"을 써야 할 때 알려 준다
// 막힌 이유를 짚어 말풍선으로 알려 주고, 버튼을 띄워 반짝이게 한다. 같은 막힘에는 한 번만 말한다.
//  1) 속살인데 바로 앞을 왁스가 막고 있다: 속살은 왁스를 깰 수 없다 → 4초 만에 알린다
//  2) 속살로 14초 동안 앞으로 못 나아갔다
//  3) 껍질로 10초 동안 앞으로 못 나아갔다(구덩이 아래, 틈에 끼임 등)
Object.assign(I18N.ko,{stuckWax:'껍질이 없으면 왁스를 깰 수 없어. 오른쪽 아래 버튼을 눌러 껍질을 다시 입자!',stuckWaxSpring:'껍질이 없으면 왁스를 깰 수 없어. 오른쪽 위 "샘에서 다시 시작"을 눌러 껍질을 입고 와!',shellOffer:'껍질 입기',stuckFlesh:'길이 막혔다면 오른쪽 위 "샘에서 다시 시작"을 눌러 봐.',stuckShell:'움직일 수 없다면 오른쪽 위 "샘에서 다시 시작"을 눌러 봐.'});
Object.assign(I18N.en,{stuckWax:'Bare jelly can\'t break wax. Tap the button at the bottom right to put your shell back on!',stuckWaxSpring:'Bare jelly can\'t break wax. Tap "Back to Spring" at the top right to get a shell!',shellOffer:'Shell up',stuckFlesh:'Stuck? Tap "Back to Spring" at the top right.',stuckShell:'Can\'t move on? Tap "Back to Spring" at the top right.'});
{ const st=document.createElement('style'); st.textContent='#bRescue.call{animation:rescueCall .9s ease-in-out infinite;box-shadow:0 0 0 4px rgba(255,190,70,.55)}@keyframes rescueCall{50%{transform:scale(1.12)}}'; document.head.appendChild(st); }
const STUCK={maxX:-1e9,t:0,run:-1,said:false};
function stuckWaxAhead(){ const q=drops.length?drops.reduce((a,b)=>b.m>a.m?b:a):null; if(!q) return false;
  const W=waxes.filter(o=>o.alive&&o.type!=='plate'&&o.type!=='soldier'&&o.type!=='ibox'&&!o.boss), hw=o=>o.round?o.r:(o.w||0)/2, hh=o=>o.round?o.r:(o.h||0)/2;
  for(const dir of [1,-1]){ for(const o of W){ const d=dir>0?(o.x-hw(o))-(q.x+q.r):(q.x-q.r)-(o.x+hw(o)); if(d<-20||d>140) continue; if(!(o.y+hh(o)>q.y-q.r-10&&o.y-hh(o)<q.y+q.r+10)) continue;
      // 이 왁스와 같은 기둥(위로 쌓인 것 포함)이 속살이 뛰어넘을 수 없을 만큼 높은가
      const top=Math.max(...W.filter(v=>Math.abs(v.x-o.x)<hw(o)+10).map(v=>gY(v.x)-(v.y-hh(v)))); if(top>200) return true; } }
  return false; }
// 속살로 왁스 앞에 막히면, 지금 친구의 스킬 버튼이 한 번 "껍질 입기"가 되고 게이지가 곧바로 찬다(등불 껍질과 같은 동작).
// 스킬 버튼을 쓸 수 없는 판(1-1, 놀이터)이면 샘으로 안내한다.
const OFFER={on:false};
function offerShell(){ if(typeof skOn!=='function'||!skOn()) return false; OFFER.on=true; SK.g=1; skKey=''; if(PROG.seen) PROG.seen.skillTip=1; /* 첫 스킬 안내 말풍선이 이 안내와 겹치지 않게 */ skEl.classList.add('offer'); return true; }
function offerEnd(){ if(!OFFER.on) return; OFFER.on=false; skKey=''; skEl.classList.remove('offer'); }
useSkill=(function(_u){ return function(){ if(OFFER.on&&state==='flesh'&&SK.g>=1&&!SK.act&&skOn()){ const f=focus(), vx=f.vx||0, fy=f.y; SK.g=0; offerEnd(); toShell(f.x,curSize()); ball.y=Math.min(ball.y,fy); ball.vx=vx; ball.vy=-260; ball.inv=1;
    bursts.push({x:ball.x,y:ball.y,t:0,r:150,ring:true,gold:true}); sparkle(ball.x,ball.y,18); say('yahoo',true); vib([14,24,40]); setFace('proud',1.2); STUCK.said=false; rescueEl.classList.remove('call'); return true; }
  return _u.apply(this,arguments); }; })(useSkill);
skUI=(function(_s){ return function(){ _s.apply(this,arguments); if(OFFER.on&&state!=='flesh') offerEnd(); if(OFFER.on&&!skEl.hidden){ const lab=skEl.querySelector('.lab'); if(lab.textContent!==tr('shellOffer')){ lab.textContent=tr('shellOffer'); skEl.querySelector('.core').innerHTML=SKICON.shell; } } }; })(skUI);
{ const st=document.createElement('style'); st.textContent='#skill.offer{animation:rescueCall .9s ease-in-out infinite}'; document.head.appendChild(st); }
startLevel=(function(_s){ return function(){ offerEnd(); return _s.apply(this,arguments); }; })(startLevel);
function stuckCall(key){ if(STUCK.said) return; STUCK.said=true;
  if(key==='stuckWax'&&!offerShell()) key='stuckWaxSpring';
  if(key!=='stuckWax'){ rescueEl.hidden=false; rescueEl.classList.add('call'); } showNote(tr(key),5500); if(AC){ const t=AC.currentTime; bell(7,t,0.08); bell(4,t+0.12,0.07); } }
rescueEl.addEventListener('click',()=>rescueEl.classList.remove('call'));
drawHUD=(function(_h){ return function(dt){ const r=_h.apply(this,arguments);
  const off=!LV||!LV.exit||LV.boss||titleOn||paused||stage.cleared||(state!=='flesh'&&state!=='shell')||(MECH.chase&&MECH.chase.active&&!MECH.chase.done);
  if(STUCK.run!==RUN){ STUCK.run=RUN; STUCK.maxX=-1e9; STUCK.t=T; STUCK.said=false; rescueEl.classList.remove('call'); }
  if(off){ STUCK.t=T; return r; }
  const x=focus().x; if(x>STUCK.maxX+150){ STUCK.maxX=x; STUCK.t=T; STUCK.said=false; rescueEl.classList.remove('call'); }
  const idle=T-STUCK.t;
  const wax=state==='flesh'&&stuckWaxAhead();
  if(state==='flesh'){ if(idle>4&&wax) stuckCall('stuckWax'); else if(idle>14) stuckCall('stuckFlesh'); }
  else if(idle>10) stuckCall('stuckShell');
  // 원래 규칙(거의 제자리에 8초)으로 버튼이 먼저 떴어도 이유를 함께 알려 준다
  if(!rescueEl.hidden&&!STUCK.said&&idle>6) stuckCall(wax?'stuckWax':state==='flesh'?'stuckFlesh':'stuckShell');
  return r; }; })(drawHUD);
