// ════════ 제한 시간 (마리오처럼) ════════
// 오른쪽 위 시계는 이제 남은 시간을 거꾸로 센다. 30초가 남으면 시계가 빨개지며 서두르라는 소리가 나고,
// 마지막 10초는 1초마다 째깍거린다. 0이 되면 시간이 다 됐다는 이유와 함께 샘으로 돌아가고, 시간은 처음부터 다시 센다.
// 번개 기록(목표 시간 안에 깨기)은 그대로이고, 목표 시간 안일 때는 시계 앞에 번개가 붙는다.
// 제한 시간은 봇이 깬 시간(중앙값)의 세 배쯤으로, 2분 30초에서 6분 사이로 정했다. 1-1과 보스 판에는 없다.
'use strict';
const TIME_LIMIT={"s12":170,"s13":150,"s14":150,"s21":330,"s22":200,"s23":150,"s24":240,"s31":150,"s32":150,"s33":150,"s34":150,"s41":270,"s42":150,"s43":150,"s44":150,"s51":150,"s52":270,"s53":210,"s54":200};
const TL={start:0,hurry:false,lastTick:-1,frozen:null};
// 세 가지 시간을 따로 둔다: 남은 제한 시간(TL, 시간 초과 때 다시 셈), 판 전체 시간(stage.t0부터), 공식 깬 시간(stage.clearSec). 깨는 순간 남은 시간을 얼린다.
if(typeof DEATH_TXT!=='undefined') DEATH_TXT.time=['Time ran out','시간이 다 됐어'];
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); TL.start=T; TL.hurry=false; TL.lastTick=-1; TL.frozen=null; return r; }; })(startLevel);
clearStage=(function(_c){ return function(){ if(!stage.cleared&&TL.frozen==null){ const l=tlLeft(); if(l!=null) TL.frozen=Math.max(0,l); } return _c.apply(this,arguments); }; })(clearStage);
function tlLeft(){ const lim=LV&&TIME_LIMIT[LV.id]; if(!lim) return null; return tickSeconds(lim-(T-TL.start)); }
stepMech=(function(_s){ return function(dt){ _s(dt); const left=tlLeft(); if(left==null||stage.cleared||titleOn) return;
  if(!TL.hurry&&left<=30&&left>0){ TL.hurry=true; if(AC){ const q=AC.currentTime; [0,4,7,12,7,12].forEach((n,i)=>bell(n+5,q+i*0.09,0.11)); } if(typeof showNote==='function') showNote(LANG==='ko'?'서둘러!':'Hurry up!',1600); }
  if(left<=10&&left>0){ const s=Math.ceil(left); if(s!==TL.lastTick){ TL.lastTick=s; if(AC) tone(AC.currentTime,0.05,'square',1200,1200,0.04); } }
  if(left<=0&&(state==='shell'||state==='flesh')){ window.DEATH_NEXT='time'; fallPit(); } }; })(stepMech);
// 시간 초과와 부활이 겹치면 같은 쓰러짐으로 처리한다. 연출을 건너뛰어도 조작이 돌아온 순간부터 다시 센다.
stepRespawn=(function(_s){ return function(dt){
  const r=_s(dt);
  if(!respawn&&!titleOn&&!stage.cleared){
    const left=tlLeft();
    if(left!=null&&left<=0){ TL.start=T; TL.hurry=false; TL.lastTick=-1; }
  }
  return r;
}; })(stepRespawn);
// 시계: 남은 시간을 보여 준다
window.parTick=(function(){ let last=''; return function(){ const c=document.getElementById('parclock'); if(!c) return; const lim=LV&&TIME_LIMIT[LV.id];
  const show=!titleOn&&!!lim&&!uiEl.hidden; c.style.display=show?'block':'none'; if(!show) return;
  const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'), el=tickSeconds(T-stage.t0), par=parOf(LV);
  const left=stage.cleared?(TL.frozen!=null?TL.frozen:0):Math.max(0,tlLeft()), lightning=(stage.cleared?(stage.clearSec||0):el)<=par;
  const txt=(lightning?'⚡ ':'⏱ ')+fmt(Math.ceil(left)); if(txt!==last){ last=txt; c.textContent=txt; }
  c.style.color=left<=30?'#e0605a':'#5d4a40'; c.style.transform=left<=30&&!stage.cleared&&((T*(left<=10?4:2))|0)%2?'scale(1.12)':'none'; }; })();
