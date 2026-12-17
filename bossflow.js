// ════════ 보스전 흐름 다듬기 ════════
// 1) 보스전에서 껍질을 다시 입는 곳은 샘 하나뿐이다. 바닥 부스러기를 모아 갑자기 껍질이 생기지 않는다.
//    말랑이가 되면 이미 쓴 샘도 다시 빛나고, 가장 가까운 샘 위에 '여기서 껍질을 다시 입어' 표시가 뜬다(화면 밖이면 가장자리 화살표).
//    샘이 금을 고쳐 주는 것은 예전처럼 한 번뿐이다.
// 2) 보스 앞 질주 구간(또는 바로 앞 판)에서 먹은 아이템은 보스 무대까지 그대로 이어진다.
'use strict';

// ───── 1. 보스전의 껍질 다시 입기
// 바닥 부스러기와 왁스 조각으로 모으는 껍질은 보스전에서 쓰지 않는다(껍질일 때 금 메우기는 그대로)
stepWaxGather=(function(_g){ return function(dt){ if(LV&&LV.boss&&state==='flesh'){ WG.meter=0; WG.flash=0; return; } return _g(dt); }; })(stepWaxGather);
// 말랑이인 동안은 쓴 샘을 빌려 다시 켠다. 껍질로 돌아오면 다시 '쓴 샘'으로 되돌려 금 고치기는 한 번만 되게 한다
stepMech=(function(_s){ return function(dt){ _s(dt); if(!LV||!LV.boss||!springs) return; const soft=state==='flesh'||state==='reshell';
  for(const s of springs){ if(s.rescue) continue;
    if(state==='flesh'&&s.used&&!s.lent){ s.used=false; s.lent=true; s.glowT=0; }
    else if(!soft&&s.lent){ s.used=true; s.lent=false; } } }; })(stepMech);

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
