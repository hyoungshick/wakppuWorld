// ════════ 부딪힘 읽기: 언제 부딪히면 공격이고 언제 다치는지 눈으로 보이게 한다 ════════
// 규칙은 하나다. 내 힘(속도 x 크기 x 날아가는 중이면 더)이 CHARGE를 넘어 금빛이면 어디로 부딪혀도 몬스터가 깨지고, 아니면 위에서 밟아야 한다. 가시 달린 것만 예외로 늘 아프다(판정은 leap.js foeMeet).
// 왁스 덩어리는 부딪혀도 절대 아프지 않다(못 깨면 튕길 뿐). 
// 그래서 보여 주는 것은 셋이다.
//  1. 공격 상태: 힘이 문턱을 넘으면 금빛 혜성처럼 꼬리가 붙는다(leap.js가 그린다). 그때 부딪히면 공격이다
//  2. 적 머리 위 표시: 월드 1에서만, leap.js가 그린다
//  3. 다쳤을 때 이유: 느려서 다쳤으면 '더 빠르게!', 아픈 쪽에 부딪혔으면 '아픈 쪽이야!'를 그 자리에 잠깐 띄운다
'use strict';
Object.assign(I18N.ko,{clashSlow:'더 빠르게!',clashSide:'아픈 쪽이야!'});
Object.assign(I18N.en,{clashSlow:'Faster!',clashSide:'Wrong side!'});
const ATK={k:0,pw:0,pops:[],last:-9};
function attackPow(b){ return Math.hypot(b.vx,b.vy)*(1+b.size*0.02)*(b.launchT>0&&!b.on?1.45:1)*(typeof SKIN!=='undefined'?SKIN.pw:1); }
const CHARGE=950;   // 재어 보니(2026-12-26) 굴러가는 힘의 가운데 값이 1,200쯤이다. 멈칫하거나 막 뛰어나온 때는 못 넘고, 제대로 달리면 넘는다
function attackOn(){ return state==='shell'&&ATK.pw>CHARGE; }
step=(function(_s){ return function(dt){ _s(dt); ATK.pw=state==='shell'?attackPow(ball):0; ATK.k+=((attackOn()?1:0)-ATK.k)*Math.min(1,dt*(attackOn()?14:6)); }; })(step);
loadLevel=(function(_l){ return function(){ ATK.k=0; ATK.pw=0; ATK.pops.length=0; return _l.apply(this,arguments); }; })(loadLevel);

function plainSoldier(o){ return o.alive&&o.type==='soldier'&&!o.onHit&&!o.can&&!o.wick&&!o.boss; }
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(state!=='shell'||titleOn||stage.cleared) return;
  // 3. 다친 이유
  for(let i=ATK.pops.length-1;i>=0;i--){ const p=ATK.pops[i]; p.t+=1/60; if(p.t>1.2){ ATK.pops.splice(i,1); continue; }
    const a=Math.min(1,(1.2-p.t)*3), y=p.y-p.t*46; ctx.save(); ctx.globalAlpha=a; ctx.font='900 24px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    const txt=tr(p.k), tw=ctx.measureText(txt).width+24, at=textSpotW(p.x,y,tw,40); ctx.translate(at[0]-p.x,at[1]-y); ctx.fillStyle='rgba(255,236,236,.95)'; ctx.strokeStyle='rgba(200,80,80,.6)'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(p.x-tw/2,y-18,tw,36,18); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#b04040'; ctx.fillText(txt,p.x,y+1); ctx.restore(); } }; })(drawMechFront);
hurtShell=(function(_h){ return function(nx,ix,iy){ const c0=ball.cracks, s0=state, inv=ball.inv; const r=_h.apply(this,arguments);
  if(inv<=0&&(ball.cracks>c0||state!==s0)&&T-ATK.last>0.6){
    // 가장 가까운 적을 보고 이유를 고른다: 힘만 보는 병정이면 '더 빠르게!', 아픈 쪽이 있는 적이면 '아픈 쪽이야!'
    let best=null, bd=1e9; for(const o of waxes){ if(!o.alive&&!o.dead) continue; if(o.type!=='soldier') continue; const d=Math.hypot(o.x-ball.x,o.y-ball.y); if(d<bd){ bd=d; best=o; } }
    if(best&&bd<(best.r||30)+ball.r+90){ ATK.last=T; ATK.pops.push({x:ball.x,y:ball.y-ball.r-40,t:0,k:best.kind!=='spiky'?'clashSlow':'clashSide'}); if(ATK.pops.length>3) ATK.pops.shift(); } }
  return r; }; })(hurtShell);
