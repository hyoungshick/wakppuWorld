// ════════ 부딪힘 읽기: 언제 부딪히면 공격이고 언제 다치는지 눈으로 보이게 한다 ════════
// 규칙은 원래 하나다. 내 힘(속도 x 크기 x 날아가는 중이면 더)이 병정의 문턱(SOLDIER_THR)을 넘으면 병정이 깨지고, 못 넘으면 내가 다친다.
// 왁스 덩어리는 부딪혀도 절대 아프지 않다(못 깨면 튕길 뿐). 일부 적은 아픈 쪽(창끝, 머리, 내려찍기)이 따로 있다.
// 그래서 보여 주는 것은 셋이다.
//  1. 공격 상태: 힘이 문턱을 넘으면 내 몸 둘레가 금빛으로 반짝이고 불꽃이 뒤로 흩어진다. 반짝일 때 부딪히면 공격이다
//  2. 적 머리 위 표시: 가까운 병정 위에 지금 부딪히면 어떻게 될지를 보여 준다(초록 별: 깨진다, 빨간 느낌표: 내가 다친다)
//  3. 다쳤을 때 이유: 느려서 다쳤으면 '더 빠르게!', 아픈 쪽에 부딪혔으면 '아픈 쪽이야!'를 그 자리에 잠깐 띄운다
'use strict';
Object.assign(I18N.ko,{clashSlow:'더 빠르게!',clashSide:'아픈 쪽이야!'});
Object.assign(I18N.en,{clashSlow:'Faster!',clashSide:'Wrong side!'});
const ATK={k:0,pw:0,pops:[],last:-9};
function attackPow(b){ return Math.hypot(b.vx,b.vy)*(1+b.size*0.02)*(b.launchT>0&&!b.on?1.45:1)*(typeof SKIN!=='undefined'?SKIN.pw:1); }
function attackOn(){ return state==='shell'&&ATK.pw>SOLDIER_THR; }
step=(function(_s){ return function(dt){ _s(dt); ATK.pw=state==='shell'?attackPow(ball):0; ATK.k+=((attackOn()?1:0)-ATK.k)*Math.min(1,dt*(attackOn()?14:6)); }; })(step);
loadLevel=(function(_l){ return function(){ ATK.k=0; ATK.pw=0; ATK.pops.length=0; return _l.apply(this,arguments); }; })(loadLevel);

// 1. 공격 상태: 몸 둘레 금빛 고리와 뒤로 흩어지는 불꽃
drawBall=(function(_d){ return function(){ const k=ATK.k;
  if(k>0.05&&state==='shell'){ const b=ball, r=b.r; ctx.save();
    const g=ctx.createRadialGradient(b.x,b.y,r*0.9,b.x,b.y,r*1.7); g.addColorStop(0,'rgba(255,200,80,'+0.75*k+')'); g.addColorStop(1,'rgba(255,214,110,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(b.x,b.y,r*1.7,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(255,210,90,'+0.95*k+')'; ctx.lineWidth=6+3*Math.sin(T*24); ctx.beginPath(); ctx.arc(b.x,b.y,r*1.12,0,TAU); ctx.stroke();
    const sp=Math.hypot(b.vx,b.vy)||1, ux=-b.vx/sp, uy=-b.vy/sp;
    for(let i=0;i<5;i++){ const a=(T*7+i*1.3)%1, d=r*(1.1+a*1.2), s=(1-a)*9*k, ox=-uy*(i-2)*r*0.28; ctx.fillStyle='rgba(255,226,140,'+(1-a)*k+')'; ctx.beginPath(); ctx.arc(b.x+ux*d+ox,b.y+uy*d-(i-2)*ux*r*0.28,s,0,TAU); ctx.fill(); }
    ctx.restore(); }
  return _d.apply(this,arguments); }; })(drawBall);

// 2. 적 머리 위 표시: 힘만으로 결정되는 병정(아픈 쪽이 따로 없는 병정)에만 붙인다. 내가 다가갈 때만 보인다
function plainSoldier(o){ return o.alive&&o.type==='soldier'&&!o.onHit&&!o.can&&!o.wick&&!o.boss; }
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(state!=='shell'||titleOn||stage.cleared) return;
  const b=ball;
  for(const o of waxes){ if(!plainSoldier(o)||o.x<x0||o.x>x1) continue; const dx=o.x-b.x; if(Math.abs(dx)>520||Math.abs(o.y-b.y)>320) continue;
    const near=1-Math.min(1,Math.abs(dx)/520), ok=ATK.pw>o.thr, coming=!(b.vx*dx<0&&Math.abs(b.vx)>200)||Math.abs(dx)<160;   // 빠르게 멀어지는 중이 아니면 보인다
    if(!coming) continue;
    const ps=1/(S*cam.z), R=(15+4*near)*ps, x=o.x, y=o.y-(o.r||30)-R*1.6-Math.sin(T*5)*4*ps;   // 화면에서 늘 같은 크기
    ctx.save(); ctx.globalAlpha=0.55+0.45*near;
    ctx.fillStyle=ok?'rgba(80,200,120,.95)':'rgba(236,90,90,.95)'; ctx.strokeStyle='#fff'; ctx.lineWidth=3*ps; ctx.beginPath(); ctx.arc(x,y,R,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fff';
    if(ok){ ctx.beginPath(); for(let i=0;i<10;i++){ const a=i/10*TAU-Math.PI/2, rr=i%2?R*0.32:R*0.72; ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } ctx.closePath(); ctx.fill(); }
    else { ctx.beginPath(); ctx.roundRect(x-R*0.12,y-R*0.6,R*0.24,R*0.72,R*0.1); ctx.fill(); ctx.beginPath(); ctx.arc(x,y+R*0.42,R*0.14,0,TAU); ctx.fill(); }
    ctx.restore(); }
  // 3. 다친 이유
  for(let i=ATK.pops.length-1;i>=0;i--){ const p=ATK.pops[i]; p.t+=1/60; if(p.t>1.2){ ATK.pops.splice(i,1); continue; }
    const a=Math.min(1,(1.2-p.t)*3), y=p.y-p.t*46; ctx.save(); ctx.globalAlpha=a; ctx.font='900 24px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    const txt=tr(p.k), tw=ctx.measureText(txt).width+24, at=textSpotW(p.x,y,tw,40); ctx.translate(at[0]-p.x,at[1]-y); ctx.fillStyle='rgba(255,236,236,.95)'; ctx.strokeStyle='rgba(200,80,80,.6)'; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(p.x-tw/2,y-18,tw,36,18); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#b04040'; ctx.fillText(txt,p.x,y+1); ctx.restore(); } }; })(drawMechFront);
hurtShell=(function(_h){ return function(nx,ix,iy){ const c0=ball.cracks, s0=state, inv=ball.inv; const r=_h.apply(this,arguments);
  if(inv<=0&&(ball.cracks>c0||state!==s0)&&T-ATK.last>0.6){
    // 가장 가까운 적을 보고 이유를 고른다: 힘만 보는 병정이면 '더 빠르게!', 아픈 쪽이 있는 적이면 '아픈 쪽이야!'
    let best=null, bd=1e9; for(const o of waxes){ if(!o.alive&&!o.dead) continue; if(o.type!=='soldier') continue; const d=Math.hypot(o.x-ball.x,o.y-ball.y); if(d<bd){ bd=d; best=o; } }
    if(best&&bd<(best.r||30)+ball.r+90){ ATK.last=T; ATK.pops.push({x:ball.x,y:ball.y-ball.r-40,t:0,k:plainSoldier(best)||(best.type==='soldier'&&!best.onHit&&!best.wick)?'clashSlow':'clashSide'}); if(ATK.pops.length>3) ATK.pops.shift(); } }
  return r; }; })(hurtShell);
