// ════════ 보스전: 열린 약점 쪽으로 떼면 거기까지 날아간다 ════════
// 손으로만 싸우는 봇(tools/qa/sim/bosshand.js)으로 재 보니(2026-12-26) 금빛 과녁이 떠 있어도 못 닿았다. 왕말랑이의 왕관은 뛰는 높이보다 100쯤 높았고, 밟고 오르라던 배는 바깥으로 튕겨 냈다
// 잘해야 하는 것은 '언제'와 '어디서'다: 공격을 피하고, 약점이 열린 때를 보고, 가까이 가서 그쪽으로 뗀다. 날아가는 길을 맞추는 일은 여기서 해 준다
//  - 과녁(partState가 ok)인 부위에만, 손가락이 그쪽일 때만, BAIM.far 안에서만 돕는다. 막힌 부위로는 돕지 않는다
//  - 점선 예측(play.js, sight.js)도 같은 ledgeAssist를 거치므로 그려진 길 그대로 날아간다
'use strict';
const BAIM={far:680,min:0.3,fast:1150};
// 부위가 움직이는 빠르기(조금 앞을 겨눈다)
stepMech=(function(_s){ return function(dt){ _s.apply(this,arguments); if(!LV||!LV.boss||dt<=0) return; { const b=ball, o=b.aimO, left=(b.aimT||0)-T; if(o){ if(left<0.05||!o.alive||state!=='shell') b.aimO=null; else if(!b.on) b.vx+=clamp((o.x+(o.avx||0)*left-b.x)/left-b.vx,-1100*dt,1100*dt); } }   /* 날아가는 동안 움직이는 약점을 조금 따라간다 */ for(const o of waxes) if(o.boss&&o.alive){ const k=Math.min(1,dt*12); if(o.amx!=null){ o.avx=(o.avx||0)+(clamp((o.x-o.amx)/dt,-900,900)-(o.avx||0))*k; o.avy=(o.avy||0)+(clamp((o.y-o.amy)/dt,-900,900)-(o.avy||0))*k; } o.amx=o.x; o.amy=o.y; } }; })(stepMech);
function aimPart(b,px){ if(!LV||!LV.boss||state!=='shell'||b!==ball&&b.size==null) return null; const s=Math.sign(px-b.x)||1; let best=null, bd=1e9; for(const o of waxes){ if(!o.alive||!o.boss||!o.can) continue; const dx=o.x-b.x; if(Math.abs(dx)>BAIM.far||dx*s<-70||partState(o)!=='ok') continue; const d=Math.abs(dx)+Math.abs(o.y-b.y)*0.3; if(d<bd){ bd=d; best=o; } } return best; }
// b에서 o까지 가는 처음 속도. 높은 것은 넘어가서 위에서 내리찍고(풍선처럼 떠 있는 것은 아래에서 올려 치고), 낮은 것은 빠르게 곧장 간다
function aimVel(b,o){ const half=o.round?o.r:(o.h||60)/2, hang=!!o.round, dy=o.y-b.y; let ty, t, vy;
  for(let i=0, lx=0, ly=0;i<3;i++){ const x=o.x+lx, y=o.y+ly; if(o.knot){ ty=y-half-b.r*0.6; const up=Math.max(20,b.y-ty)+150, v=Math.sqrt(2*G*up); vy=-v; t=v/G+Math.sqrt(2*150/G); }   /* 뱀의 매듭: 옆은 가시 마디가 막으니 위에서 내리찍는다 */
    else if(dy<-120){ if(hang){ const up=Math.max(40,b.y-y), v=Math.sqrt(2*G*(up+90)); vy=-v; t=(v-Math.sqrt(2*G*90))/G; } else { ty=y-half-b.r; const up=Math.max(30,b.y-ty)+80, v=Math.sqrt(2*G*up); vy=-v; t=v/G+Math.sqrt(2*80/G); } }
    else { t=clamp(Math.abs(x-b.x)/BAIM.fast,0.14,0.6); vy=(y-b.y-0.5*G*t*t)/t; } if(i===2) return [(x-b.x)/t,vy,t]; lx=clamp((o.avx||0)*t,-260,260); ly=dy<-120?0:clamp((o.avy||0)*t,-80,80); } }
ledgeAssist=(function(_l){ return function(b,px,k,dn){ const r=_l.apply(this,arguments); if(!(dn>=BAIM.min)||r[1]===0) return r; const o=aimPart(b,px); if(!o) return r; const V=aimVel(b,o), m=BEATM[beatGrade(dn)]*kickMul(b); return [(V[0]-(b.vx||0))/m,(V[1]-Math.min(b.vy||0,0))/m]; }; })(ledgeAssist);
// 높은 약점을 향해 날아오르는 동안에는 몸통에 걸리지 않고 앞으로 스쳐 오른다(배에 붙어서 떼면 배에 막혀 제자리에서 통통거리기만 했다)
doRelease=(function(_d){ return function(p){ const o=p&&state==='shell'&&ball.gT<=0.13?aimPart(ball,p.wx):null, V=o?aimVel(ball,o):null; const r=_d.apply(this,arguments); if(V&&REL.fired&&r>=BAIM.min){ if(o.y-ball.y<-120) ball.toHigh=T+V[2]+0.1; ball.aimO=o; ball.aimT=T+V[2]; } return r; }; })(doRelease);
loadLevel=(function(_l){ return function(){ ball.toHigh=0; ball.aimO=null; return _l.apply(this,arguments); }; })(loadLevel);
