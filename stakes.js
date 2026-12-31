// ════════ 손에 잡히는 시계들, 여기까지 깃발, 셋 중 하나 ════════
// 1. 여기까지    쓰러진 가장 먼 자리가 위쪽 길 막대에 남는다. 그 자리를 넘어서면 작게 울린다
// 2. 콤보 시계    이어 부수는 2초가 몸 둘레의 고리로 줄어든다. 부술 때마다 다시 찬다
// 3. 아이템 끝    3초 전부터 몸 둘레 고리와 똑딱 소리로 알린다
// 4. 셋 중 하나    선물 왁뿌볼 셋이 위아래로 묶여 있는 자리가 판마다 하나. 하나를 열면 나머지는 날아간다
'use strict';
const STAKE={far:0,farT:-9,passed:true,away:[],tick:{}};
function stakeOn(){ return !!LV&&/^s\d\d$/.test(LV.id)&&!!LV.exit; }
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); Object.assign(STAKE,{far:0,farT:-9,passed:true,away:[],tick:{}}); if(stakeOn()) giftTrio(); return r; }; })(startLevel);
deathStart=(function(_d){ return function(){ const r=_d.apply(this,arguments); if(stakeOn()&&DEATH.x>STAKE.far){ STAKE.far=DEATH.x; } STAKE.farT=T; STAKE.passed=false; return r; }; })(deathStart);
stepMech=(function(_s){ return function(dt){ _s(dt); for(let i=STAKE.away.length-1;i>=0;i--){ const a=STAKE.away[i]; a.t+=dt; a.y-=(120+a.t*500)*dt; if(a.t>0.9) STAKE.away.splice(i,1); }
  for(const k in ITEM.act){ const n=Math.ceil(ITEM.act[k]); if(n>=1&&n<=3&&STAKE.tick[k]!==n){ STAKE.tick[k]=n; if(AC){ const q=AC.currentTime; tone(q,0.05,'square',n===1?1500:1150,0,0.035); } } else if(n>3) STAKE.tick[k]=0; }
  if(!stakeOn()||titleOn||stage.cleared) return; const f=focus();
  if(!STAKE.passed&&(state==='shell'||state==='flesh')&&f.x>STAKE.far+40){ STAKE.passed=true; STAKE.farT=T; if(AC){ const q=AC.currentTime; [4,7,11].forEach((n,i)=>bell(n+3,q+i*0.06,0.1)); } sparkle(f.x,f.y-20,8); } }; })(stepMech);
function stakeRing(b,R,k,col,w,a){ ctx.save(); ctx.globalAlpha*=a; ctx.lineCap='round'; ctx.strokeStyle='rgba(255,252,240,.9)'; ctx.lineWidth=w+3; ctx.beginPath(); ctx.arc(b.x,b.y,R,-Math.PI/2,-Math.PI/2+TAU*k); ctx.stroke(); ctx.strokeStyle=col; ctx.lineWidth=w; ctx.stroke(); ctx.restore(); }
drawMechFront=(function(_d){ return function(){ const r=_d.apply(this,arguments); for(const a of STAKE.away){ ctx.save(); ctx.globalAlpha=clamp(1-a.t/0.9,0,1)*0.8; drawGiftBall(a); ctx.restore(); }
  if(titleOn||state!=='shell'||stage.cleared) return r; const b=ball;
  if(combo>=3&&comboT>0&&!FV.on&&!suckIn()) stakeRing(b,b.r+13,clamp(comboT/2,0,1),combo>=10?'#ff7f9c':'#ffb02e',4,0.85);
  let k=null; for(const q in ITEM.act) if(ITEM.act[q]>0&&ITEM.act[q]<=3&&(!k||ITEM.act[q]<ITEM.act[k])) k=q;
  if(k) stakeRing(b,b.r+23,ITEM.act[k]/3,ITEMDEF[k].col,5,0.55+0.45*Math.abs(Math.sin(T*(ITEM.act[k]<1?16:9)))); return r; }; })(drawMechFront);
// 위쪽 길 막대 위의 깃발. 자리는 drawHUD가 적어 둔 hud.bar를 쓴다
drawHUD=(function(_d){ return function(){ const r=_d.apply(this,arguments), B=hud.bar; if(!B||titleOn||!stakeOn()||MECH.ending) return r; const at=x=>B.x+B.w*clamp((x-LV.start)/(LV.exit-LV.start),0,1), y=B.y+B.h/2, u=B.u;
  if(STAKE.far&&!stage.cleared){ const x=at(STAKE.far), t=T-STAKE.farT, p=t<2.6?Math.abs(Math.sin(t*6))*(1-t/2.6):0, h=(15+7*p)*u; ctx.save(); ctx.globalAlpha=STAKE.passed&&t>1?0.45:1; ctx.strokeStyle='#fffaf0'; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.lineWidth=4.5*u; ctx.beginPath(); ctx.moveTo(x,y+7*u); ctx.lineTo(x,y-h); ctx.stroke(); ctx.strokeStyle='#8a5a48'; ctx.lineWidth=2*u; ctx.stroke();
    ctx.fillStyle='#ff7a6a'; ctx.beginPath(); ctx.moveTo(x,y-h); ctx.lineTo(x+(9+3*p)*u,y-h+4*u); ctx.lineTo(x,y-h+8*u); ctx.closePath(); ctx.fill(); ctx.restore(); }
  return r; }; })(drawHUD);

// ───── 셋 중 하나: 구르면 아래 것, 뛰면 가운데 것, 높이 뛰면 위의 것. 속이 비치므로 무엇을 고르는지 보인다. 어느 것도 늘 정답이 아니게 서로 다른 셋을 판마다 자리를 바꿔 묶는다
const TRIO_UP=[78,216,352];
function trioRoom(x,o){ return x>LV.start+2600&&x<LV.exit-1800&&!PITS.some(p=>x>p.a-420&&x<p.b+260)&&!onRideWay(x-200,x+200)&&!zoneType(x)&&!lockAt(x)&&Math.abs(gY(x-160)-gY(x+160))<70&&!rocks.some(k=>k.x<x+150&&k.x+k.w>x-150&&k.y<gY(x)-4)&&!waxes.some(q=>q.alive&&q!==o&&q.x>x-240-(q.w||0)/2&&q.x<x+130+(q.w||0)/2&&q.y<gY(x)+20&&q.type!=='plate')
  &&!(MECH.chase&&x>MECH.chase.x0-300&&x<MECH.chase.x1+200); }
function giftTrio(){ if(LV.id==='s11'||LV.bonus) return; const L=LV.exit-LV.start, mid=LV.start+L*0.55, B=waxes.filter(o=>o.alive&&o.type==='ibox'); if(!B.length) return;
  // 가운데쯤에서 셋이 설 빈자리를 찾고, 가까운 선물이 있으면 그것을 셋으로 바꾼다
  let at=null, o=null; for(let d=0;d<L*0.42&&at==null;d+=60) for(const x of [mid+d,mid-d]){ const q=B.reduce((m,c)=>Math.abs(c.x-x)<Math.abs(m.x-x)?c:m); if(trioRoom(x,q)){ at=x; o=q; break; } } if(at==null) return;
  const n=(+LV.id[1])*4+(+LV.id[2]), nowing=LV.world===1||(LV.M&&LV.M.nowing||[]).some(q=>at>q[0]&&at<q[1]), K=nowing?GIFTS.slice(0,3):GIFTS.filter((_,i)=>i!==n%4), set=[0,1,2].map(i=>K[(i+n)%3]), keep=GIFT_N, far=Math.abs(o.x-at)>500&&B.length<6; if(!far){ o.alive=false; waxes.splice(waxes.indexOf(o),1); }   /* 멀리 있는 선물을 옮겨 오면 그 자리가 휑해진다 */
  const T3=TRIO_UP.map((up,i)=>{ const q=itemBox(at,up); q.ik=set[i]; return q; }); GIFT_N=keep; for(const q of T3) q.trio=T3; }
openItemBox=(function(_o){ return function(o){ if(!o.alive) return; const r=_o.apply(this,arguments); if(o.trio) for(const q of o.trio) if(q!==o&&q.alive){ q.alive=false; STAKE.away.push({x:q.x,y:q.y,ik:q.ik,t:0}); } return r; }; })(openItemBox);
// 셋을 잇는 리본: 따로 놓인 셋이 아니라 한 묶음임을 보인다
drawGiftBall=(function(_g){ return function(o){ if(o.trio&&o===o.trio[0]){ ctx.save(); ctx.strokeStyle='rgba(255,250,236,.9)'; ctx.lineWidth=9; ctx.lineCap='round'; const y1=o.trio[2].y; ctx.beginPath(); ctx.moveTo(o.x,o.y); for(let y=o.y;y>=y1;y-=12) ctx.lineTo(o.x+Math.sin(y*0.045+T*2)*7,y); ctx.stroke(); ctx.strokeStyle='#ff8fa8'; ctx.lineWidth=4; ctx.stroke(); ctx.restore(); } return _g.apply(this,arguments); }; })(drawGiftBall);
