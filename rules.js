// ════════ 몸과 죽음의 규칙 (2026-12-16 확정) ════════
// 목숨과 하트는 없다. 떨어지거나 속살로 맞으면 바로 앞 샘에서 다시 한다.
// 껍질이 몇 번 버티는지는 친구마다 다르다(overcoat.js의 GUARD, shellMax). 기본은 세 번. 센 공격은 한 번에 두 칸(가시, 창, 내려찍기, 폭발), 아주 센 공격은 한 번에 깨진다.
'use strict';
// 1. 목숨과 하트 끄기
livesOn=function(){ return false; };
{ const el=document.getElementById('lifepill'); if(el) el.remove(); }
heart=function(){ return {alive:false}; };
for(let i=ITEMS.length-1;i>=0;i--) if(ITEMS[i].k==='heart') ITEMS.splice(i,1);

// 2. 공격 세기
let DMG=1, HITREST=0;   // HITREST: 겉왁스가 막고 남은 보스 공격의 칸 수
// 별을 얻은 프레임에는 아직 stepItems가 inv를 갱신하지 않았을 수 있다.
// 피격 기록과 방어막 처리보다 먼저 무적 여부를 확인한다.
// 보스의 마지막 일격부터 결과 창까지는 stage.cleared가 아직 거짓일 수 있다.
function victoryConfirmed(){ return stage.cleared||!!stage.bossWin; }
function damageImmune(body){ return victoryConfirmed()||body.inv>0||!!ITEM.act.star; }
const FOE_DMG={spiky:2,stomper:2,ghost:2,bomber:2,guard:1,grunt:1,hopper:1,snail:1,roller:1,flyer:1,cannon:1,thrower:1};
// 피해 처리 순서: 1 무적이면 끝 → 2 비눗방울 코팅이면 통째로 막고 끝 → 3 깨질 때 등불 수선 → 4 세기만큼 금 → 5 소리와 진동(원래 처리)
hurtShell=(function(_h){ return function(nx,ix,iy){ let d=HITREST||((LV&&LV.boss&&DMG<2)?2:DMG); HITREST=0; DMG=1; if(state==='shell'&&ball.cracks===0&&d>shellMax()-1) d=shellMax()-1;   /* 금이 없는 껍질은 한 번에 깨지지 않는다 */   /* 보스의 공격은 모두 두 칸 */ const b=ball;
  if(damageImmune(b)) return;
  if(b.shield) return _h(nx,ix,iy);
  if(state==='shell'&&b.cracks+d>=shellMax()&&typeof lanternMend==='function'&&lanternMend('hit')){
    b.vx=nx*340; b.vy=-400; return;
  }
  if(d>1){ const extra=Math.min(shellMax()-1-b.cracks,d-1); const a=ix!==undefined?Math.atan2(iy-b.y,ix-b.x)-b.ang:rnd(TAU);
    for(let i=0;i<extra;i++){ b.crk.push(mkCrack(a+(i+1)*0.9,true)); } b.cracks+=Math.max(0,extra); }
  return _h(nx,ix,iy); }; })(hurtShell);
foeHurt=(function(_f){ return function(o,b,h){ DMG=FOE_DMG[o.kind]||1; if(o.kind==='stomper'&&o.phs==='slam') DMG=2; const r=_f(o,b,h); DMG=1; return r; }; })(foeHurt);
plainHurt=(function(_f){ return function(o,b,h){ DMG=FOE_DMG[o.kind]||1; const r=_f(o,b,h); DMG=1; return r; }; })(plainHurt);
boom=(function(_f){ return function(x,y,R){ DMG=2; const r=_f(x,y,R); DMG=1; return r; }; })(boom);
{ const _w=wick; wick=function(x,dir,extra){ const o=_w(x,dir,extra); const _o=o.onHit; o.onHit=(b,h,pw)=>{ DMG=2; const r=_o(b,h,pw); DMG=1; return r; }; return o; }; }
// 속살은 한 번 맞으면 끝(별 껍질 중엔 괜찮다)
hurtFlesh=(function(_h){ return function(q,dir){ if(damageImmune(q)) return; q.m=1; return _h(q,dir); }; })(hurtFlesh);

// 3. 떨어질 때: 휘파람처럼 떨어지는 소리, 바닥 없는 어둠 속 '퐁', 그리고 박자에 맞춘 짧은 아쉬운 가락
function sndFall(){ if(!AC) return; const t=AC.currentTime;
  tone(t,0.62,'square',1180,150,0.045); tone(t,0.62,'triangle',880,110,0.12);           // 휘이이— 하고 떨어진다
  noise(t+0.58,0.12,'lowpass',500,0.8,0.18); tone(t+0.6,0.14,'sine',180,60,0.22);       // 퐁
  const bp=beatNow(), wait=(Math.ceil(bp*2+1.6)-bp*2)*BEAT/2;                            // 다음 8분 박자부터
  [7,5,4,2,0].forEach((n,i)=>{ bell(n,t+wait+i*BEAT/2,0.1); tone(t+wait+i*BEAT/2,0.18,'square',SCALE[n]/2,0,0.025); }); }
function sndBack(){ if(!AC) return; const t=AC.currentTime; [0,4,7].forEach((n,i)=>bell(n+2,t+i*0.05,0.11)); tone(t,0.15,'sine',300,900,0.1); }
fallPit=(function(_f){ return function(){ const f=focus(); _f(); sndFall(); stop(0.05); shake=Math.max(shake,9); vib([40,30,80]);
  FALLFX.t=0; FALLFX.x=f.x; FALLFX.y=Math.min(f.y,MECH.pitY||f.y); }; })(fallPit);
const FALLFX={t:9,x:0,y:0};
// 떨어진 자리에서 작아지며 사라지는 모습
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); if(FALLFX.t<0.6){ const k=FALLFX.t/0.6, r=34*(1-k);
  ctx.save(); ctx.globalAlpha=1-k; ctx.fillStyle='#bfeede'; ctx.beginPath(); ctx.arc(FALLFX.x,FALLFX.y+k*120,r,0,TAU); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke(); ctx.restore(); } }; })(drawMechFront);
stepMech=(function(_s){ return function(dt){ FALLFX.t+=dt; const was=state; _s(dt); }; })(stepMech);
// 다시 나타날 때 반짝
{ let prev=''; const _st=stepMech; stepMech=function(dt){ _st(dt); if(prev==='respawn'&&(state==='shell'||state==='flesh')){ sndBack(); sparkle(focus().x,focus().y,12); } prev=state; }; }

// 4. 반짝이: 이중 점프. 공중에서 한 번 누르면 그 자리에서 한 번 더 뛴다(앞으로 조금 밀어 준다)
sparkleDash=function(wx){ const b=ball; if(COMPID!=='sparkle'||state!=='shell'||b.on||b.gT<0.1||b.dashed||b.dashCd>0) return false;
  // 누른 쪽으로 방향을 잡는다(좌우 차이가 작으면 지금 가던 쪽)
  const aim=wx!=null&&Math.abs(wx-b.x)>50?Math.sign(wx-b.x):0, dir=aim||Math.sign(b.vx)||SK.dir||1; b.dashed=true; b.dashCd=0.3; b.vy=-960; b.vx=dir*clamp(Math.abs(aim?wx-b.x:b.vx)*1.6,380,560); b.launchT=0.5;
  for(let i=0;i<14;i++){ const a=i/14*TAU; parts.push({x:b.x+Math.cos(a)*b.r,y:b.y+b.r*0.8+Math.sin(a)*8,vx:Math.cos(a)*240,vy:Math.abs(Math.sin(a))*120+60,life:0.45,max:0.45,col:i%2?'#ffe07a':'#fff',size:rnd(4,7),g:0,star:true}); }
  bursts.push({x:b.x,y:b.y+b.r,t:0,r:70,ring:true,gold:true});
  if(AC){ const q=AC.currentTime; tone(q,0.16,'square',520,1040,0.05); bell(7,q,0.12); bell(11,q+0.05,0.1); } vib(12); return true; };
// 쓴 샘은 흐려져서 다시 쓸 수 없음을 보여 준다(되살아나는 자리로는 그대로 쓰인다)
drawSpring=(function(_d){ return function(s){ if(!s.used) return _d(s); ctx.save(); ctx.globalAlpha*=0.45; _d(s); ctx.restore(); }; })(drawSpring);
// 샘을 처음 쓸 때 한 번만 알려 준다: 샘은 한 번만 고쳐 준다
Object.assign(I18N.ko,{springOnce:'샘은 한 번만 고쳐 줘. 쓴 샘은 흐려져!'});
Object.assign(I18N.en,{springOnce:'Each spring heals only once. Used springs fade!'});
stepMech=(function(_s){ return function(dt){ _s(dt); if(!LV||!springs) return; for(const s of springs) if(s.used&&!s.tipped){ s.tipped=true; if(!s.rescue&&typeof hintOnce==='function') hintOnce('springOnce',tr('springOnce')); } }; })(stepMech);
