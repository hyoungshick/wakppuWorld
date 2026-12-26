// ════════ 긴장: 조마조마한 때와 시원한 때가 번갈아 오게 ════════
// 판마다 재어 보고(2026-12-26) 정한 네 가지 규칙이다. 숫자는 여기에만 있다
//  1 빈 길    1,500 넘게 아무 일도 없는 길에는 몬스터를 한 조 세운다. 피버로 달리는 길과 장난감이 있는 길은 쉬는 자리라 그대로 둔다
//  2 쫓기는 길  뒤에서 쫓아올 때도 앞에 걸림돌이 있어야 멈칫하는 순간이 생긴다. 총 쏘는 것은 두지 않는다
//  4 막힘 없음  껍질을 잃고 8초가 지나면 가장 가까운 지나온 샘이 다시 찬다. 껍질 없이는 못 깨는 왁스 앞에서 갇히지 않는다
//  3 세기     월드가 갈수록 몬스터가 조금씩 재빨라진다. 빈틈의 길이는 그대로다
'use strict';
const TENSE={gap:1500,fever:5200,chase:3300,
  crew:{1:['grunt','hopper'],2:['snail','hopper'],3:['roller','spiky'],4:['snail','flyer'],5:['guard','stomper']}, run:{1:['grunt','hopper'],3:['roller'],4:['snail','flyer']}};
const tnToy=(a,b)=>!!TOY.on&&TOY.on.x1>a&&TOY.on.x0<b;
// 몬스터를 세워도 되는 자리인가: 되살아나는 자리, 구덩이, 벽, 탈것, 건반, 장난감, 비탈은 비운다. 끈적이 벽은 껍질 없이 넘으므로 앞뒤를 다 비운다
function tnFree(x){ const g=gY(x), late=LV&&LV.world>=4; return !DASH.some(d=>x>d.x-60&&x<d.x+d.w+60)&&!MECH.drips.some(h=>Math.abs(h.x-x)<70)&&!returnSpots().some(s=>x-s.x>-(late?160:260)&&x-s.x<(late?400:620))&&!PITS.some(p=>x>p.a-(late?170:300)&&x<p.b+(late?230:300))&&!rockNear(x,170,120)&&!onRideWay(x-160,x+160)&&!MECH.keys.some(k=>Math.abs(k.x-x)<k.w/2+140)&&!DASH.some(d=>x>d.x-260&&x<d.x+500)&&!(MECH.sticky||[]).some(q=>q.x!=null&&q.x>x-1300&&q.x<x+1200)&&!rocks.some(k=>k.low&&x>k.x-300&&x<k.x+1100)&&!FBALLS.some(o=>Math.abs(o.x-x)<340)&&!tnToy(x-160,x+160)
  &&!waxes.some(o=>o.alive&&!o.mini&&!o.float&&o.type!=='orb'&&Math.abs(o.x-x)<110+(o.w||0)/2)&&!FOES.some(o=>o.alive&&Math.abs(o.x-x)<420)&&!(LV.M&&LV.M.trap&&Math.abs(x-LV.M.trap)<900)&&g<1e4&&Math.abs(gY(x-70)-g)<34&&Math.abs(gY(x+70)-g)<34; }
function tnBusy(x){ const C=MECH.chase; return FOES.some(o=>o.alive&&Math.abs(o.x-x)<620)||PITS.some(p=>p.b>x-100&&p.a-x<520)||MECH.drips.some(h=>h.alive&&Math.abs(h.x-x)<320)||!!C&&x>C.x0&&x<C.x1||onRideWay(x-100,x+100)||FBALLS.some(o=>x>o.x-300&&x<o.x+TENSE.fever)||tnToy(x-100,x+100); }
function tnPut(kinds,x,k){ for(const d of [0,120,-120,240,-240,360,-360,500,-500,700,-700]) if(tnFree(x+d)){ const o=makeFoe(kinds[k%kinds.length],x+d); if(o) o.tn=true; return true; } return false; }
function placeTension(){ if(!LV||!/^s\d\d$/.test(LV.id)||LV.id==='s11'||LV.bonus) return; const w=LV.world, C=MECH.chase; let k=+LV.id[2];
  if(C&&TENSE.run[w]&&C.kind!=='rise') for(let x=C.x0+2600;x<C.x1-900;x+=TENSE.chase) if(!FOES.some(o=>o.alive&&Math.abs(o.x-x)<1300)&&tnPut(TENSE.run[w],x,k)) k++;
  const runs=[]; let r=null; for(let x=LV.start+1500;x<LV.exit-500;x+=100){ if(tnBusy(x)){ if(r) runs.push(r); r=null; } else if(r) r[1]=x; else r=[x,x]; } if(r) runs.push(r);
  for(const [a,b] of runs){ if(b-a<TENSE.gap) continue; const n=Math.max(1,Math.round((b-a)/2200)); for(let i=0;i<n;i++) if(tnPut(TENSE.crew[w],a+(b-a)*(i+0.5)/n,k)) k++; } }
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); const live=BORN.live; BORN.live=false; try{ placeTension(); } finally{ BORN.live=live; } return r; }; })(startLevel);
const tnPace=()=>LV&&/^s/.test(LV.id)?hard().pace:1;   // 빠르기는 leap.js의 난이도 표에서
stepFoes=(function(_f){ return function(dt){ return _f(dt*tnPace()); }; })(stepFoes);
stepMonsters=(function(_f){ return function(dt){ return _f(dt*tnPace()); }; })(stepMonsters);
let tnBare=0;
loadLevel=(function(_l){ return function(){ tnBare=0; return _l.apply(this,arguments); }; })(loadLevel);
stepMech=(function(_s){ return function(dt){ _s.apply(this,arguments); if(titleOn||!LV) return; if(state!=='flesh'){ tnBare=0; return; } tnBare+=dt; if(tnBare<8) return; const x=focus().x; let best=null; for(const s of springs) if(s.x<x+200&&(!best||s.x>best.x)) best=s; if(best&&best.used){ best.used=false; sparkle(best.x,(best.y??gY(best.x))-30,16); if(AC) tuned('fx_glock',7,0,0.12); } tnBare=0; }; })(stepMech);
