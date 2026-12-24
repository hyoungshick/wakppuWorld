// ════════ 보스전 흐름 다듬기 ════════
// 1) 보스전에서 껍질을 다시 입는 곳은 샘 하나뿐이다. 바닥 부스러기를 모아 갑자기 껍질이 생기지 않는다.
//    말랑이가 되면 아직 쓰지 않은 가장 가까운 샘 위에 '여기서 껍질을 다시 입어' 표시가 뜬다(화면 밖이면 가장자리 화살표).
//    샘은 다른 판과 같이 한 번만 쓸 수 있다.
// 2) 보스 앞 질주 구간(또는 바로 앞 판)에서 먹은 아이템은 보스 무대까지 그대로 이어진다.
'use strict';

// ───── 1. 보스전의 껍질 다시 입기
// 바닥 부스러기와 왁스 조각으로 모으는 껍질은 보스전에서 쓰지 않는다(껍질일 때 금 메우기는 그대로)
stepWaxGather=(function(_g){ return function(dt){ if(LV&&LV.boss&&state==='flesh'){ WG.meter=0; WG.flash=0; return; } return _g(dt); }; })(stepWaxGather);
// 샘은 보스전에서도 한 번만 쓴다(껍질 다시 입기든 금 고치기든). 다 쓴 뒤 말랑이로 맞아 쓰러지면 마지막 샘에서 껍질을 입고 다시 시작한다.

const BSG={k:0,hint:false};
Object.assign(I18N.ko,{bossSpring:'껍질을 다시 입는 곳',bossSpringHint:'말랑이가 됐어! 빛나는 샘으로 가면 껍질을 다시 입어.'});
Object.assign(I18N.en,{bossSpring:'Shell back on here',bossSpringHint:'Shell broken! Go to a glowing spring to put it back on.'});
function bossSpringTarget(){ if(!LV||!LV.boss||state!=='flesh'||titleOn||stage.cleared||MECH.ending) return null; const f=focus(); let best=null, bd=1e9;
  for(const s of springs){ if(s.used||s.rescue) continue; const d=Math.abs(s.x-f.x); if(d<bd){ bd=d; best=s; } } return best; }
stepMech=(function(_s){ return function(dt){ _s(dt); const s=bossSpringTarget(); BSG.k+=((s?1:0)-BSG.k)*Math.min(1,dt*(s?4:6)); BSG.s=s||BSG.s;
  if(s&&!BSG.hint){ BSG.hint=true; if(typeof hintOnce==='function') hintOnce('bossSpring',tr('bossSpringHint')); } }; })(stepMech);
// 빛나는 샘: 말랑이인 동안 샘 둘레에 빛 기둥을 세운다
drawSpring=(function(_d){ return function(s){ _d(s); if(!LV||!LV.boss||state!=='flesh'||s.used||s.rescue) return; const y=springY(s), p=0.5+0.5*Math.sin(T*4);
  ctx.save(); const g=ctx.createLinearGradient(0,y-420,0,y); g.addColorStop(0,'rgba(255,226,150,0)'); g.addColorStop(1,'rgba(255,226,150,'+(0.35+0.25*p)+')'); ctx.fillStyle=g; ctx.fillRect(s.x-48,y-420,96,420);
  ctx.strokeStyle='rgba(255,190,90,'+(0.5+0.4*p)+')'; ctx.lineWidth=4; ctx.setLineDash([10,8]); ctx.lineDashOffset=-T*30; ctx.beginPath(); ctx.ellipse(s.x,y,70+6*p,20+2*p,0,0,TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }; })(drawSpring);
// 표시: 샘 위에 통통 튀는 화살표와 이름표. 샘이 화면 밖이면 그쪽 가장자리에 화살표를 띄운다
drawMechScreen=(function(_d){ return function(){ _d.apply(this,arguments); if(titleOn||BSG.k<0.02||!BSG.s) return; const s=BSG.s, y=springY(s);
  const p=w2s(s.x,y-150-Math.abs(Math.sin(T*3.2))*14), m=34, off=p[0]<m?-1:p[0]>W-m?1:0, x=clamp(p[0],m,W-m), yy=clamp(p[1],70,H-60);
  ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0); ctx.globalAlpha*=BSG.k; const label=tr('bossSpring');
  ctx.font='800 14px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; const tw=ctx.measureText(label).width+22;
  const lx=off<0?x+18:off>0?x-18-tw:x-tw/2, ly=off?yy-14:yy-58;
  ctx.fillStyle='rgba(255,250,238,.95)'; ctx.strokeStyle='#e2a64c'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.roundRect(lx,ly,tw,28,14); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#7a5228'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(label,lx+11,ly+14.5);
  ctx.fillStyle='#ffb74d'; ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.beginPath();
  if(off){ ctx.moveTo(x+off*14,yy); ctx.lineTo(x-off*6,yy-14); ctx.lineTo(x-off*6,yy+14); }
  else { ctx.moveTo(x,yy+16); ctx.lineTo(x-15,yy-8); ctx.lineTo(x+15,yy-8); }
  ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }; })(drawMechScreen);

// ───── 2. 아이템을 보스 무대까지 가지고 간다
// 판을 깨는 순간 켜져 있던 아이템(남은 시간)과 비눗방울 코팅을 기억해 두었다가, 바로 이어지는 보스 판에서 그대로 돌려준다.
// 이어지는 길: 보스 앞 질주 구간 → 보스 무대, 월드의 넷째 판 → 보스 앞 질주 구간. 다른 판으로 가거나 다시 하기를 하면 사라진다.
Object.assign(I18N.ko,{itemKeep:'아이템을 그대로 가지고 왔어!'});
Object.assign(I18N.en,{itemKeep:'Your items came with you!'});
let ITEM_CARRY=null;
function bossOfLevel(id){ const L=LEVELS[id]; if(!L) return null; if(L.run) return L.run; return L.boss?id:null; }
function carryFits(from,id){ const bid=bossOfLevel(id); if(!bid) return false; if(from===bid+'r') return id===bid;
  for(const row of ORDER){ const i=row.indexOf(bid); if(i>0) return row[i-1]===from; } return false; }
clearStage=(function(_c){ return function(){ if(LV&&!stage.cleared){ const act={}; for(const k in ITEM.act) if(ITEM.act[k]>0.3) act[k]=ITEM.act[k];
    ITEM_CARRY=(Object.keys(act).length||ball.shield)?{from:LV.id,act,shield:!!ball.shield}:null; }
  return _c.apply(this,arguments); }; })(clearStage);
loadLevel=(function(_l){ return function(id){ const C=ITEM_CARRY; ITEM_CARRY=null; BSG.k=0; BSG.s=null; const r=_l.apply(this,arguments);
  if(C&&carryFits(C.from,id)){ for(const k in C.act) ITEM.act[k]=C.act[k]; if(C.shield) ball.shield=true; if(typeof bubble==='function') bubble(tr('itemKeep'),1.6); }
  return r; }; })(loadLevel);

// ════════ 보스의 화: 오래 끌면 보스가 붉으락푸르락 화를 낸다 ════════
// 보스 판에는 시간 제한이 없는 대신, 시계가 '화날 때까지 남은 시간'을 거꾸로 센다. 0이 되면
//  - 대장의 얼굴이 빨갛게 달아오르고 머리 위에 화난 표시와 김이 오른다
//  - 움직임이 빨라진다(보스의 모든 시간이 RAGE.speed배로 흐른다)
//  - 탄이 늘어난다(한 번 쏠 때 옆으로 한 발씩 더)
//  - 음악이 빨라진다
// 화난 뒤에도 RAGE.lose초 안에 이기지 못하면 시간이 다 된 것으로 지고, 보스전을 처음부터 다시 한다(질질 끌지 않게).
const RAGE_AT={b1:90,b2:100,b3:110,b4:120,b5:150};
const RAGE={t0:0,on:false,k:0,speed:1.25,rate:1.12,lose:30,over:false,tick:-1};
function rageLeft(){ const lim=LV&&RAGE_AT[LV.id]; if(!lim) return null; return lim-(T-RAGE.t0); }
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); RAGE.t0=T; RAGE.on=false; RAGE.k=0; RAGE.over=false; return r; }; })(startLevel);
function rageWrap(B){ if(!B||B.__rage) return; B.__rage=true;
  const st=B.step; B.step=function(dt){ return st.call(this,RAGE.on&&!B.dead?dt*RAGE.speed:dt); };
  const dr=B.draw; B.draw=function(){ dr.apply(this,arguments); if(RAGE.k>0.01&&!B.dead) drawRageFace(B); }; }
// 화난 얼굴을 그릴 곳: 보스마다 얼굴이 있는 부분(뱀은 머리, 왕말랑이는 왕관 아래 몸)
function rageFace(B){ const id=LV&&LV.id; if(id==='b3'){ const h=(B.snakes&&B.snakes[0]&&B.snakes[0].segs||B.segs||[]).find(q=>q&&q.alive!==false); if(h) return h.y>gY(h.x)?null:h; } if(id==='b4'&&B.body) return B.body; return B.o; }
function drawRageFace(B){ const o=rageFace(B); if(!o||o.alive===false) return; const r=o.r||Math.max(o.w||60,o.h||60)/2, k=RAGE.k, x=o.x, y=o.y;
  ctx.save();
  // 달아오른 얼굴: 붉은 기운이 숨 쉬듯 진해졌다 옅어진다
  const pul=0.75+0.25*Math.sin(T*9), g=ctx.createRadialGradient(x,y,r*0.2,x,y,r*1.05); g.addColorStop(0,'rgba(255,60,50,'+(0.62*k*pul)+')'); g.addColorStop(1,'rgba(255,70,60,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r*1.05,0,TAU); ctx.fill();
  // 화난 표시(네 갈래 핏줄)
  const mx=x+r*0.7, my=y-r*0.85, s=r*0.38*(0.9+0.15*Math.sin(T*12)); ctx.strokeStyle='rgba(225,40,50,'+k+')'; ctx.lineWidth=Math.max(4,r*0.1); ctx.lineCap='round';
  for(let q=0;q<4;q++){ const a=q*Math.PI/2+Math.PI/4; ctx.beginPath(); ctx.moveTo(mx+Math.cos(a)*s*0.35,my+Math.sin(a)*s*0.35); ctx.quadraticCurveTo(mx+Math.cos(a+0.6)*s,my+Math.sin(a+0.6)*s,mx+Math.cos(a)*s,my+Math.sin(a)*s); ctx.stroke(); }
  // 머리에서 오르는 김
  for(let q=0;q<3;q++){ const u=(T*0.9+q/3)%1; ctx.fillStyle='rgba(255,255,255,'+(0.6*k*(1-u))+')'; ctx.beginPath(); ctx.arc(x+(q-1)*r*0.45+Math.sin(T*3+q)*6,y-r*1.05-u*r*0.9,r*(0.12+0.16*u),0,TAU); ctx.fill(); }
  ctx.restore(); }
stepMech=(function(_s){ return function(dt){ _s(dt); const B=MECH.boss; if(!B||!LV||!LV.boss||titleOn) return; rageWrap(B);
  const left=rageLeft(); if(left==null||stage.cleared||B.dead){ RAGE.k=Math.max(0,RAGE.k-dt*2); return; }
  // 시간 초과: 쓰러짐 연출(시간이 다 됐어)이 끝나면 보스전을 처음부터 다시 한다
  if(RAGE.over){ if(state!=='respawn'){ const id=LV.id; RAGE.over=false; startLevel(id); } return; }
  if(RAGE.on&&left<=-RAGE.lose&&(state==='shell'||state==='flesh')){ RAGE.over=true; window.DEATH_NEXT='time'; fallPit(); return; }
  if(!RAGE.on&&left<=0){ RAGE.on=true; shake=Math.max(shake,10); if(typeof showNote==='function') showNote(LANG==='ko'?'보스가 화났다! '+RAGE.lose+'초 안에 이겨!':'The boss is furious! Win within '+RAGE.lose+' s!',2200); if(AC){ const q=AC.currentTime; [0,-1,-2,-3].forEach((n,i)=>tone(q+i*0.12,0.14,'sawtooth',220*Math.pow(2,n/12),180*Math.pow(2,n/12),0.08)); } }
  RAGE.k+=((RAGE.on?1:0)-RAGE.k)*Math.min(1,dt*3);
  // 질 때까지 마지막 10초는 1초마다 째깍
  if(RAGE.on){ const r=left+RAGE.lose; if(r<=10&&r>0){ const q=Math.ceil(r); if(q!==RAGE.tick){ RAGE.tick=q; if(AC) tone(AC.currentTime,0.05,'square',1200,1200,0.04); } } }
  // 음악: 곡이 바뀌어 새로 틀어도 같은 빠르기를 유지한다
  if(bgm&&bgm.src&&AC){ const want=RAGE.on?RAGE.rate:1; if(Math.abs(bgm.src.playbackRate.value-want)>0.004) bgm.src.playbackRate.setTargetAtTime(want,AC.currentTime,0.4); } }; })(stepMech);
// 탄: 화가 나면 한 발 쏠 때 양옆으로 조금 벌어진 탄이 하나씩 더 나간다
shoot=(function(_s){ return function(x,y,vx,vy,kind){ _s(x,y,vx,vy,kind); if(!RAGE.on||!LV||!LV.boss||RAGE.__in) return; RAGE.__in=true;
  try{ const a=Math.atan2(vy,vx), sp=Math.hypot(vx,vy); for(const d of [-0.22,0.22]) _s(x,y,Math.cos(a+d)*sp,Math.sin(a+d)*sp,kind); } finally { RAGE.__in=false; } }; })(shoot);
// 판을 떠나면 음악 빠르기를 되돌린다
toTitle=(function(_t){ return function(){ RAGE.on=false; RAGE.k=0; RAGE.over=false; if(bgm&&bgm.src&&AC) bgm.src.playbackRate.setTargetAtTime(1,AC.currentTime,0.1); return _t.apply(this,arguments); }; })(toTitle);
loadLevel=(function(_l){ return function(){ if(RAGE.on&&bgm&&bgm.src&&AC) bgm.src.playbackRate.setTargetAtTime(1,AC.currentTime,0.1); RAGE.on=false; RAGE.k=0; RAGE.t0=T; RAGE.over=false; return _l.apply(this,arguments); }; })(loadLevel);
// 시계: 보스 판에서는 화날 때까지 남은 시간(😠). 화가 나면 빨간 불꽃과 함께 질 때까지 남은 시간(🔥)
window.parTick=(function(_p){ return function(){ _p(); const c=document.getElementById('parclock'); if(!c) return; const left=rageLeft();
  if(left==null||titleOn||uiEl.hidden||stage.cleared){ return; } c.style.display='block';
  const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const txt=RAGE.on?'🔥 '+fmt(Math.ceil(Math.max(0,left+RAGE.lose))):'😠 '+fmt(Math.ceil(Math.max(0,left))); if(c.textContent!==txt) c.textContent=txt;
  c.style.color=RAGE.on||left<=20?'#e0605a':'#5d4a40'; c.style.transform=(RAGE.on||left<=10)&&((T*(RAGE.on?3:4))|0)%2?'scale(1.12)':'none'; }; })(window.parTick);
