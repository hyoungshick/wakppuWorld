// ════════ 몸과 죽음의 규칙 (2026-12-16 확정) ════════
// 목숨과 하트는 없다. 떨어지거나 속살로 맞으면 바로 앞 샘에서 다시 한다.
// 껍질이 몇 번 버티는지는 친구마다 다르다(overcoat.js의 GUARD, shellMax). 기본은 세 번. 센 공격은 한 번에 두 칸(가시, 창, 내려찍기, 폭발), 아주 센 공격은 한 번에 깨진다.
'use strict';
// 1. 공격 세기
// 지금 이 공격의 세기. 이 파일 밖에서는 바꾸지 않는다. withHit 안에서만 살아 있고, 막히든 오류가 나든 끝나면 반드시 원래대로 돌아온다(값이 남아 다음 공격이 세지던 버그가 거듭되었다)
let DMG=1;
function withHit(dmg,fn){ const was=DMG; DMG=dmg; try{ return fn(); } finally{ DMG=was; } }
// 별을 얻은 프레임에는 아직 stepItems가 inv를 갱신하지 않았을 수 있다.
// 피격 기록과 방어막 처리보다 먼저 무적 여부를 확인한다.
// 보스의 마지막 일격부터 결과 창까지는 stage.cleared가 아직 거짓일 수 있다.
function victoryConfirmed(){ return stage.cleared||!!stage.bossWin; }
function damageImmune(body){ return victoryConfirmed()||body.inv>0||!!ITEM.act.star; }
const FOE_DMG={spiky:2,stomper:2,ghost:2,bomber:2,guard:1,grunt:1,hopper:1,snail:1,roller:1,flyer:1,cannon:1,thrower:1};
// 피해 처리 순서: 1 무적이면 끝 → 2 비눗방울 코팅이면 통째로 막고 끝 → 3 깨질 때 등불 수선 → 4 세기만큼 금 → 5 소리와 진동(원래 처리)
hurtShell=(function(_h){ return function(nx,ix,iy,rest){ let d=rest||((LV&&LV.boss&&DMG<2)?2:DMG);   /* rest: 겉왁스가 막고 남은 칸 수 */ if(state==='shell'&&ball.cracks===0&&d>shellMax()-1) d=shellMax()-1;   /* 금이 없는 껍질은 한 번에 깨지지 않는다 */   /* 보스의 공격은 모두 두 칸 */ const b=ball;
  if(damageImmune(b)) return;
  if(b.shield) return _h(nx,ix,iy);
  if(state==='shell'&&b.cracks+d>=shellMax()&&typeof lanternMend==='function'&&lanternMend('hit')){
    b.vx=nx*340; b.vy=-400; return;
  }
  if(d>1){ const extra=Math.min(shellMax()-1-b.cracks,d-1); const a=ix!==undefined?Math.atan2(iy-b.y,ix-b.x)-b.ang:rnd(TAU);
    for(let i=0;i<extra;i++){ b.crk.push(mkCrack(a+(i+1)*0.9,true)); } b.cracks+=Math.max(0,extra); }
  return _h(nx,ix,iy); }; })(hurtShell);
foeHurt=(function(_f){ return function(o,b,h){ return withHit(o.kind==='stomper'&&o.phs==='slam'?2:FOE_DMG[o.kind]||1,()=>_f(o,b,h)); }; })(foeHurt);
boom=(function(_f){ return function(x,y,R){ return withHit(2,()=>_f(x,y,R)); }; })(boom);
// 속살은 한 번 맞으면 끝(별 껍질 중엔 괜찮다)
hurtFlesh=(function(_h){ return function(q,dir){ if(damageImmune(q)) return; q.m=1; return _h(q,dir); }; })(hurtFlesh);

// 2. 떨어질 때: 휘파람처럼 떨어지는 소리, 바닥 없는 어둠 속 '퐁', 그리고 박자에 맞춘 짧은 아쉬운 가락
function sndFall(){ if(!AC) return; const t=AC.currentTime;
  tone(t,0.62,'square',1180,150,0.045); tone(t,0.62,'triangle',880,110,0.12);           // 휘이이— 하고 떨어진다
  noise(t+0.58,0.12,'lowpass',500,0.8,0.18); tone(t+0.6,0.14,'sine',180,60,0.22);       // 퐁
  const bp=beatNow(), wait=(Math.ceil(bp*2+1.6)-bp*2)*BEAT/2;                            // 다음 8분 박자부터
  [7,5,4,2,0].forEach((n,i)=>{ bell(n,t+wait+i*BEAT/2,0.1); tone(t+wait+i*BEAT/2,0.18,'square',SCALE[n]/2,0,0.025); }); }
function sndBack(){ if(!AC) return; const t=AC.currentTime; [0,4,7].forEach((n,i)=>bell(n+2,t+i*0.05,0.11)); tone(t,0.15,'sine',300,900,0.1); }
fallPit=(function(_f){ return function(){ const f=focus(); _f(); sndFall(); stop(0.05); shake=Math.max(shake,9); vib([40,30,80]);
  FALLFX.t=0; FALLFX.x=f.x; FALLFX.y=Math.min(f.y,fallLine(f)); }; })(fallPit);
const FALLFX={t:9,x:0,y:0};
// 떨어진 자리에서 작아지며 사라지는 모습
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); if(FALLFX.t<0.6){ const k=FALLFX.t/0.6, r=34*(1-k);
  ctx.save(); ctx.globalAlpha=1-k; ctx.fillStyle='#bfeede'; ctx.beginPath(); ctx.arc(FALLFX.x,FALLFX.y+k*120,r,0,TAU); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.stroke(); ctx.restore(); } }; })(drawMechFront);
stepMech=(function(_s){ return function(dt){ FALLFX.t+=dt; _s(dt); }; })(stepMech);
// 다시 나타날 때 반짝
{ let prev=''; const _st=stepMech; stepMech=function(dt){ _st(dt); if(prev==='respawn'&&(state==='shell'||state==='flesh')){ sndBack(); sparkle(focus().x,focus().y,12); } prev=state; }; }

// 3. 반짝이: 이중 점프. 공중에서 한 번 누르면 그 자리에서 한 번 더 뛴다(앞으로 조금 밀어 준다)
function sparkleDash(wx){ const b=ball; if(COMPID!=='sparkle'||state!=='shell'||b.on||b.gT<0.1||b.dashed||b.dashCd>0) return false;
  // 누른 쪽으로 방향을 잡는다(좌우 차이가 작으면 지금 가던 쪽)
  const aim=wx!=null&&Math.abs(wx-b.x)>50?Math.sign(wx-b.x):0, dir=aim||Math.sign(b.vx)||SK.dir||1; b.dashed=true; b.dashCd=0.3; b.vy=-960; b.vx=dir*clamp(Math.abs(aim?wx-b.x:b.vx)*1.6,380,560); b.launchT=0.5;
  for(let i=0;i<14;i++){ const a=i/14*TAU; parts.push({x:b.x+Math.cos(a)*b.r,y:b.y+b.r*0.8+Math.sin(a)*8,vx:Math.cos(a)*240,vy:Math.abs(Math.sin(a))*120+60,life:0.45,max:0.45,col:i%2?'#ffe07a':'#fff',size:rnd(4,7),g:0,star:true}); }
  bursts.push({x:b.x,y:b.y+b.r,t:0,r:70,ring:true,gold:true});
  if(AC){ const q=AC.currentTime; tone(q,0.16,'square',520,1040,0.05); bell(7,q,0.12); bell(11,q+0.05,0.1); } vib(12); return true; }
// 남은 왁스가 곧 샘의 상태다. 겉왁스만 다시 입었으면 반쯤 남고(금은 아직 고쳐 준다), 다 쓰면 그릇이 비고 초가 꺼진다
// (되살아나는 자리로는 그대로 쓰인다). 예전에는 조금 흐려질 뿐이라 쓴 샘인지 알 수 없었다
const springLeft=s=>s.used?0:s.oc?0.5:1;
function drawSpentSpring(s,lv){ const y=springY(s), cold=clamp(1-lv*2,0,1), C=(a,b)=>mixHex(a,b,cold); ctx.save(); ctx.translate(s.x,y); ctx.lineJoin=ctx.lineCap='round';
  ctx.save(); ctx.translate(0,-12); ctx.scale(1.3,1.3); ctx.fillStyle=C('#d99554','#a79a96'); ctx.beginPath(); ctx.ellipse(0,-2,56,13,0,Math.PI,TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0,-1,49,10,0,0,TAU); ctx.fillStyle=C('#8f5a34','#6f625f'); ctx.fill(); ctx.save(); ctx.clip();   // 그릇 안이 들여다보인다
  ctx.fillStyle='rgba(40,20,20,.22)'; ctx.beginPath(); ctx.ellipse(0,-7,49,8,0,0,TAU); ctx.fill();
  if(lv>0.02){ ctx.fillStyle='#ffb84a'; ctx.beginPath(); ctx.ellipse(0,6-3*lv,20+28*lv,3+6*lv,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,246,214,.8)'; ctx.beginPath(); ctx.ellipse(-8,5-3*lv,7+8*lv,1.3+lv,0,0,TAU); ctx.fill(); }
  ctx.restore(); ctx.fillStyle=C('#e9a865','#c3b6b0'); ctx.strokeStyle=C('#b8733a','#857772'); ctx.lineWidth=2.2; ctx.beginPath(); ctx.ellipse(0,-1,56,13,0,0,Math.PI); ctx.quadraticCurveTo(-54,18,-30,22); ctx.lineTo(30,22); ctx.quadraticCurveTo(54,18,56,-1); ctx.closePath(); ctx.fill(); ctx.stroke();
  for(const [x,l] of [[-30,9],[-22,14],[24,11]]){ ctx.strokeStyle=C('#ffc55c','#ddd3cd'); ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(x,10); ctx.lineTo(x,10+l*0.7); ctx.stroke(); }   // 흘러내려 굳은 자국
  ctx.fillStyle=C('#cf8a4c','#9d908b'); ctx.beginPath(); ctx.ellipse(0,23,26,5,0,0,TAU); ctx.fill(); ctx.restore();
  ctx.translate(78,-14); ctx.fillStyle=C('#f6ead6','#dcd5d0'); rr(-9,-14,18,16,6); ctx.fill(); ctx.strokeStyle='rgba(130,112,100,.6)'; ctx.lineWidth=1.4; ctx.stroke(); ctx.strokeStyle='#5d4a44'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(0,-14); ctx.quadraticCurveTo(1,-19,4,-21); ctx.stroke();
  if(!cold){ const fl=1+Math.sin(T*11)*0.12; ctx.fillStyle='#ffb74d'; ctx.beginPath(); ctx.ellipse(2,-25,4*fl,7*fl,0,0,TAU); ctx.fill(); }
  else { ctx.lineWidth=3; for(let k=0;k<2;k++){ const u=(T*0.35+k*0.5)%1; ctx.strokeStyle='rgba(120,108,112,'+(0.5*cold*Math.sin(u*Math.PI)).toFixed(3)+')'; ctx.beginPath(); for(let i=0;i<=6;i++){ const v=u*46+i*3.4, x=4+Math.sin(v*0.16+T*2)*(2+v*0.08), yy=-22-v; i?ctx.lineTo(x,yy):ctx.moveTo(x,yy); } ctx.stroke(); } }
  ctx.restore(); }
drawSpring=(function(_d){ return function(s){ if(s.rescue){ if(!s.used) return _d(s); ctx.save(); ctx.globalAlpha*=0.45; _d(s); ctx.restore(); return; } const lv=s.lv==null?springLeft(s):s.lv; return lv>0.98?_d(s):drawSpentSpring(s,lv); }; })(drawSpring);
// 샘을 처음 쓸 때 한 번만 알려 준다: 샘은 한 번만 고쳐 준다
Object.assign(I18N.ko,{springOnce:'샘은 한 번만 고쳐 줘. 쓴 샘은 비어 버려!'});
Object.assign(I18N.en,{springOnce:'Each spring heals only once. Used springs run dry!'});
stepMech=(function(_s){ return function(dt){ _s(dt); if(!LV||!springs) return; for(const s of springs){ const g=springLeft(s); s.lv=s.lv==null?g:s.lv+clamp(g-s.lv,-dt*1.6,dt*1.6); } for(const s of springs) if(s.used&&!s.tipped){ s.tipped=true; if(!s.rescue&&typeof hintOnce==='function') hintOnce('springOnce',tr('springOnce')); } }; })(stepMech);
