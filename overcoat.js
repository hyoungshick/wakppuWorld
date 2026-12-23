// ════════ 겉왁스: 껍질을 한 겹 더 감싸는 두툼한 왁스 ════════
// 껍질을 새로 입으면 겉왁스가 함께 생긴다. 처음 맞는 한 번은 아무리 세도 겉왁스가 대신 떨어져 나가고 금이 가지 않는다.
// 그 뒤로는 원래 규칙대로다(약한 공격 세 번, 센 공격 두 번에 깨진다). 금 없는 몸으로 샘을 지나면 샘을 쓰지 않고도 겉왁스가 다시 입혀진다.
'use strict';
Object.assign(I18N.ko,{overHit:'겉왁스가 막아 줬어!'}); Object.assign(I18N.en,{overHit:'The outer wax took the hit!'});
function overcoatOn(){ return LV&&LV.id!=='tut'; }
function giveOvercoat(quiet){ const b=ball; if(!overcoatOn()||b.over) return; b.over=true; b.overK=0; if(!quiet){ sparkle(b.x,b.y,8); sndCoat(); } }
// 껍질을 입는 순간은 여러 갈래(판 시작, 샘, 되살아남)지만 모두 '껍질이 아니던 상태에서 껍질로' 바뀐다. 금을 안고 돌아온 경우는 뺀다
step=(function(_s){ return function(dt){ _s(dt); const b=ball, was=b.overS; b.overS=state;   /* 판 시작(breakOut)처럼 step 밖에서 바뀌는 것도 잡도록 지난 상태를 몸에 적어 둔다 */
  if(state==='shell'&&was!=='shell'&&!b.cracks) giveOvercoat(true);
  if(state!=='shell') b.over=false;
  else if(!b.over&&!b.cracks&&T-(b.overT||-9)>1.2) for(const s of springs) if(!s.rescue&&!s.used&&Math.abs(b.x-s.x)<50&&b.y>springY(s)-320){ giveOvercoat(); break; }
  b.overK=(b.overK||0)+((b.over?1:0)-(b.overK||0))*Math.min(1,dt*9); }; })(step);
hurtShell=(function(_h){ return function(nx,ix,iy){ const b=ball; if(!b.over||state!=='shell'||b.shield||damageImmune(b)) return _h.apply(this,arguments);
  DMG=1; b.over=false; b.overT=T; b.inv=0.9; b.vx=nx*300; b.vy=-380; hudT=T; if(ix===undefined){ ix=b.x-nx*b.r; iy=b.y; }
  shellChips(6,ix,iy,nx,1.2); puff(ix,iy,10,'rgba(255,226,160,.95)',220,0.45,7,300); bursts.push({x:b.x,y:b.y,t:0,r:b.r*2.2,ring:true,gold:true}); sndCrack(0,1); sndPeel(1); vib(20); stop(0.04); shake=Math.max(shake,5); setFace('shock',0.6);
  hintOnce('over',tr('overHit')); }; })(hurtShell);
// 모습: 몸 둘레의 캐러멜빛 왁스 층(공격할 때의 금빛과 헷갈리지 않게). 위쪽은 윤기, 아래쪽은 살짝 흘러내린 방울
drawBall=(function(_d){ return function(){ const r=_d.apply(this,arguments), b=ball, k=b.overK||0; if(k<0.03||state!=='shell') return r;
  const R=b.r*(1.06+0.03*Math.sin(T*3)); ctx.save(); ctx.translate(b.x,b.y); ballSquash(b.r); ctx.globalAlpha*=k; ctx.strokeStyle='rgba(226,150,82,.8)'; ctx.lineWidth=b.r*0.2; ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.stroke();
  ctx.strokeStyle='rgba(255,250,225,.95)'; ctx.lineWidth=b.r*0.07; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(0,0,R+b.r*0.03,-2.7,-1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,R+b.r*0.03,-1.25,-1.05); ctx.stroke();
  ctx.fillStyle='rgba(226,150,82,.85)'; for(const [a,s] of [[1.15,0.12],[1.75,0.16],[2.2,0.1]]){ ctx.beginPath(); ctx.ellipse(Math.cos(a)*R,Math.sin(a)*R+b.r*0.07,b.r*s*0.8,b.r*s*1.2,0,0,TAU); ctx.fill(); }
  ctx.restore(); return r; }; })(drawBall);
// 왼쪽 위 초상: 껍질 세 칸 바깥에 캐러멜빛 고리 하나
function drawOverHud(x,y,r,u){ const k=ball.overK||0; if(k<0.03||state!=='shell') return; ctx.save(); ctx.globalAlpha*=k; ctx.strokeStyle='#9a5a2a'; ctx.lineWidth=6*u; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.stroke(); ctx.strokeStyle='#e29652'; ctx.lineWidth=4*u; ctx.stroke(); ctx.strokeStyle='#fff6d8'; ctx.lineWidth=1.4*u; ctx.beginPath(); ctx.arc(x,y,r,-2.7,-1.6); ctx.stroke(); ctx.restore(); }
