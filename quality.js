// ════════ 자동 화질: 화면이 버벅이면 스스로 한 단계 낮춘다 ════════
// 0 보통 / 1 해상도 1.5배까지 / 2 해상도 1.15배, 빛 겹침과 앞풍경 끄기
// 낮춰도 빨라지지 않으면(절전 모드로 30장에 묶인 폰) 원래대로 되돌리고 더 건드리지 않는다.
'use strict';
const QL={lv:0,sum:0,n:0,last:0,before:0,done:false};
const QCAPS=[2,1.5,1.15];
function setQuality(lv){ QL.lv=lv; window.QCAP=QCAPS[lv]; const c=document.querySelector('canvas'); if(c) c.style.filter=lv>1?'none':'saturate(1.22) contrast(1.04)'; resize(); }
function qualityTick(now){ const d=now-QL.last; QL.last=now; if(QL.done||navigator.webdriver&&!window.__qlTest) return;
  if(titleOn||paused||document.hidden||d<=0||d>120){ return; }
  QL.sum+=d; if(++QL.n<150) return; const avg=QL.sum/QL.n; QL.sum=0; QL.n=0;
  if(QL.before){ if(avg>QL.before*0.92){ setQuality(Math.max(0,QL.lv-1)); QL.done=true; return; } QL.before=0; }
  if(avg>23&&QL.lv<2){ QL.before=avg; setQuality(QL.lv+1); } }
render=(function(_r){ return function(){ qualityTick(performance.now()); return _r.apply(this,arguments); }; })(render);
