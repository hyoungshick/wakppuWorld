// ════════ 별 셋: 잘한 만큼은 별로만 말한다 ════════
// 모든 판의 별은 똑같이 셋이다: 끝까지 가기, 한 번도 안 쓰러지기, 숨은 친구 모두 구하기. 판마다 뜻이 달라 외워야 하던 별도, 따로 매기던 S/A/B/C 등급도 없앴다(2026-12-26)
// 한 월드의 별 열두 개를 다 모으면 그 월드에서 황금 보드를 탄다
'use strict';
Object.assign(I18N.ko,{noFallS:'안 쓰러지기',goldB:'이 월드 별을 다 모았어! 이제 황금 보드를 탄다'});
Object.assign(I18N.en,{noFallS:'No falls',goldB:'Every star in this world! You ride the golden board'});
hurtShell=(function(_h){ return function(){ const b=ball, c=b.cracks, s=state, o=b.over||0; const r=_h.apply(this,arguments); if(b.cracks>c||state!==s||(b.over||0)<o) GSX.hurt++; return r; }; })(hurtShell);
function goldBoard(w){ return worldStamps(w||(LV&&LV.world)||1)>=12; }
clearStage=(function(_c){ return function(){ const id=LV&&LV.id, was=goldBoard(); const r=_c.apply(this,arguments); if(!was&&/^s/.test(id||'')&&goldBoard()) runLater(1.2,()=>showNote(tr('goldB'),4200),{afterClear:true}); return r; }; })(clearStage);
