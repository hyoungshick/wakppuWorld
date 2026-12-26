// ════════ 친구마다 다른 껍질: 얼마나 버티고, 어떻게 되살아나는가 ════════
// over  겉왁스 겹 수. 맞으면 한 겹이 대신 떨어져 나가고 금이 가지 않는다. 월드 2부터 보스의 공격(두 칸)은 한 겹이 한 칸만 막고 나머지는 껍질에 금을 낸다
// hp    금이 몇 칸 가면 껍질이 깨지는가(약한 공격 한 칸, 센 공격 두 칸)
// heal  이만큼(초) 안 맞으면 금이 한 칸 아문다     regrow 이만큼 안 맞으면 겉왁스가 다시 돋는다
// pit   구덩이마다 한 번 튀어나온다               dodge  이중 점프 순간 다치지 않는 시간
// spd   구르는 빠르기                              pull   반짝이를 끌어당기는 거리
// 보스와 싸울 때는 heal과 regrow가 BOSS_SLOW배로 더디다(버티기만 해서는 이기지 못한다)
// stat  고르는 화면의 막대: 튼튼함, 빠르기, 힘, 점프(1~5)
'use strict';
const BOSS_SLOW=2, COMBO_MEND=10;
const GUARD={
  wakppu: {over:1,hp:2,heal:10,  spd:1,   stat:[3,3,2,3]},
  sparkle:{over:0,hp:2,dodge:0.55,spd:1.3,pull:240,stat:[1,5,2,4]},
  torr:   {over:2,hp:3,          spd:1,   stat:[5,2,5,1]},
  chewy:  {over:1,hp:3,pit:true, spd:1,   stat:[4,3,2,5]},
  rainbow:{over:1,hp:2,regrow:9, spd:1,   stat:[3,3,3,3]} };
function guardOf(id){ return GUARD[id||COMPID]||GUARD.wakppu; }
function shellMax(){ return LV&&LV.id==='tut'?3:guardOf().hp; }   // 연습길은 '금이 세 번 가면 깨진다'고 가르친다
Object.assign(I18N.ko,{overHit:'겉왁스가 막아 줬어!',stTough:'튼튼',stFast:'빠르기',stPow:'힘',stJump:'점프',pitPop:'쫀득! 다시 튀어 올라!',healed:'금이 아물었어!',comboMend:'신난다! 껍질이 단단해졌어!'});
Object.assign(I18N.en,{overHit:'The outer wax took the hit!',stTough:'Tough',stFast:'Speed',stPow:'Power',stJump:'Jump',pitPop:'Boing! Back up!',healed:'The crack healed!',comboMend:'On a roll! The shell toughened up!'});
function statHTML(id){ const st=guardOf(id).stat, c=(COMPS[id]||COMPS.wakppu).ring; return '<span class="cst" style="display:grid;grid-template-columns:repeat(8,auto);gap:2px 4px;margin-top:4px;justify-content:start;align-items:center;font:800 10px/1.1 system-ui,sans-serif">'+['stTough','stFast','stPow','stJump'].map((k,i)=>'<span>'+tr(k)+'</span><span style="display:inline-flex;gap:1px" aria-label="'+st[i]+'/5">'+[1,2,3,4,5].map(n=>'<i style="width:4px;height:7px;border-radius:2px;background:'+(n<=st[i]?c:'rgba(120,100,90,.18)')+'"></i>').join('')+'</span>').join('')+'</span>'; }

// 지도에서는 한 줄로 짧게: 껍질을 지키는 방식
const GUARD_SHORT={wakppu:L2('Cracks heal on their own','버티면 금이 저절로 아문다'),sparkle:L2('Safe while jumping, thin shell','뛰는 순간 무적, 껍질은 얇다'),torr:L2('Thickest shell, low jump','껍질이 가장 두껍고 점프는 낮다'),chewy:L2('Bounces out of pits','구덩이에서 튀어나온다'),rainbow:L2('Outer wax grows back','겉왁스가 다시 돋는다')};
function overcoatOn(){ return LV&&LV.id!=='tut'; }
function overN(){ return ball.over|0; }
function giveOvercoat(quiet){ const b=ball, m=guardOf().over; if(!overcoatOn()||overN()>=m) return false; b.over=m; if(!quiet){ sparkle(b.x,b.y,8); sndCoat(); } return true; }
function healCrack(){ const b=ball; if(b.cracks<=0) return false; b.cracks--; b.crk.pop(); hudT=T; sparkle(b.x,b.y,10); sndCoat(); setFace('proud',0.6); return true; }
// 한 칸 나아진다: 금이 있으면 금부터, 없으면 겉왁스를
function mendStep(){ return state==='shell'&&(healCrack()||giveOvercoat()); }

// 껍질을 입는 순간은 여러 갈래(판 시작, 샘, 되살아남)지만 모두 '껍질이 아니던 상태에서 껍질로' 바뀐다. 금을 안고 돌아온 경우는 뺀다
step=(function(_s){ return function(dt){ _s(dt); const b=ball, was=b.overS, G1=guardOf(); b.overS=state;   /* step 밖에서 바뀌는 것(breakOut 등)도 잡도록 지난 상태를 몸에 적어 둔다 */
  if(state==='shell'&&was!=='shell'&&!b.cracks) giveOvercoat(true);
  if(state!=='shell') b.over=0;
  else { const slow=LV&&LV.boss?BOSS_SLOW:1, calm=T-Math.max(hud.hurtT,b.overT??-9,b.healAt??-9);
    if(G1.heal&&b.cracks>0&&calm>G1.heal*slow){ healCrack(); b.healAt=T; hintOnce('healed',tr('healed')); }
    if(G1.regrow&&overcoatOn()&&!overN()&&calm>G1.regrow*slow){ giveOvercoat(); b.healAt=T; }
    if(G1.pull&&!titleOn) for(const p of pickups){ if(!p.alive||p.free) continue; const dx=b.x-p.x, dy=b.y-p.y, d=Math.hypot(dx,dy); if(d<G1.pull&&d>4){ const k=Math.min(1,dt*(3+9*(1-d/G1.pull))); p.x+=dx*k; p.y+=dy*k; } }
    if(G1.spd>1&&press&&b.on){ const v=Math.abs(b.vx), lim=760; if(v>90&&v<lim&&Math.sign(press.wx-b.x)===Math.sign(b.vx)) b.vx*=1+(G1.spd-1)*dt*3; } }
  const n=state==='shell'?overN():0; b.overK=(b.overK||0)+(n-(b.overK||0))*Math.min(1,dt*9); }; })(step);
hurtShell=(function(_h){ return function(nx,ix,iy){ const b=ball; if(!overN()||state!=='shell'||b.shield||damageImmune(b)) return _h.apply(this,arguments);
  const boss=!!(LV&&LV.boss), d=boss&&LV.world>1?Math.max(2,DMG):1, took=Math.min(d,b.over); DMG=1; b.over-=took; b.overT=T;
  if(d>took){ shellChips(8,ix??b.x-nx*b.r,iy??b.y,nx,1.4); sndPeel(1); HITREST=d-took; const r=_h.apply(this,arguments); HITREST=0; return r; }
  b.inv=1; b.vx=nx*300; b.vy=-380; hudT=T; if(ix===undefined){ ix=b.x-nx*b.r; iy=b.y; }
  shellChips(6,ix,iy,nx,1.2); puff(ix,iy,10,'rgba(255,226,160,.95)',220,0.45,7,300); bursts.push({x:b.x,y:b.y,t:0,r:b.r*2.2,ring:true,gold:true}); sndCrack(0,1); sndPeel(1); vib(20); stop(0.04); shake=Math.max(shake,5); setFace('shock',0.6);
  hintOnce('over',tr('overHit')); }; })(hurtShell);
// 보스에게 맞은 느낌: 더 세게 날아가고, 화면이 크게 흔들리며 잠깐 멈춘다
hurtShell=(function(_h){ return function(nx){ const b=ball, k0=b.cracks+overN()*-1, s0=state, r=_h.apply(this,arguments); if(LV&&LV.boss&&(b.cracks-overN()!==k0||state!==s0)){ shake=Math.max(shake,16); stop(0.09); vib([30,20,50]); bursts.push({x:b.x,y:b.y,t:0,r:b.r*3,ring:true}); if(state==='shell'){ b.vx=nx*460; b.vy=-470; } if(AC) tone(AC.currentTime,0.28,'sine',150,46,0.28); } return r; }; })(hurtShell);
// 도중에 친구가 바뀌면 새 친구의 껍질 두께에 맞춘다. 바뀌는 순간 깨지지는 않는다
setComp=(function(_s){ return function(){ const r=_s.apply(this,arguments), b=ball, m=shellMax()-1; if(b.cracks>m){ b.cracks=m; b.crk=b.crk.slice(-m); } if(overN()) b.over=guardOf().over; return r; }; })(setComp);
// 신나게 이어 깨면 껍질도 나아진다: COMBO_MEND번 이을 때마다 한 칸
shatter=(function(_s){ return function(){ const c0=combo, r=_s.apply(this,arguments); if(combo>c0&&!arguments[0].mini&&combo>=COMBO_MEND&&combo%COMBO_MEND===0&&mendStep()) hintOnce('comboMend',tr('comboMend')); return r; }; })(shatter);
// 반짝이: 이중 점프 순간에는 다치지 않는다
sparkleDash=(function(_d){ return function(){ const r=_d.apply(this,arguments); if(r) ball.inv=Math.max(ball.inv,guardOf().dodge||0); return r; }; })(sparkleDash);
// 쫀득이: 구덩이에 빠져도 구덩이마다 한 번은 바닥을 차고 튀어나온다
fallPit=(function(_f){ return function(){ const b=ball;
  if(guardOf().pit&&state==='shell'&&window.DEATH_NEXT!=='time'){ const i=PITS.findIndex(p=>b.x>p.a-80&&b.x<p.b+80), used=b.pitUsed||(b.pitUsed=[]);
    if(i>=0&&!used.includes(i)){ used.push(i); const p=PITS[i], fwd=b.x<p.b+60?p.b+110-b.x:200;
      b.y=p.top+90; b.vy=-1150; b.vx=clamp(fwd/0.8,-900,900); b.on=false; b.gT=0.2; b.launchT=0.6; b.inv=1; b.sq=-0.7; b.cling=b.wk=b.wj=null; b.kicks=0;
      sndBoing(1); puff(b.x,b.y+b.r,16,'rgba(255,200,225,.95)',300,0.6,9,200); bursts.push({x:b.x,y:b.y,t:0,r:120,ring:true}); vib([14,20,14]); say('wow',true); setFace('happy',1); bubble(tr('pitPop'),1.4); return; } }
  return _f.apply(this,arguments); }; })(fallPit);
// 말랑이로 쓰러져도 모은 크기의 절반은 지킨다
burstShell=(function(_b){ return function(byHit){ if(byHit) stage.lastSize=ball.size; return _b.apply(this,arguments); }; })(burstShell);
loseFlesh=(function(_l){ return function(){ const n=stage.lastSize||1; _l.apply(this,arguments); if(respawn&&respawn.keep==null&&n>3) respawn.keep=Math.ceil(n/2); }; })(loseFlesh);

// 모습: 몸 둘레의 캐러멜빛 왁스 층(공격할 때의 금빛과 헷갈리지 않게). 두 겹이면 고리도 둘
drawBall=(function(_d){ return function(){ const r=_d.apply(this,arguments), b=ball; let K=b.overK||0; if(K<0.03||state!=='shell') return r;
  ctx.save(); ctx.translate(b.x,b.y); ballSquash(b.r); const a0=ctx.globalAlpha;
  for(let i=0;i<2&&K>0.03;i++,K-=1){ const R=b.r*(1.035+i*0.095+0.012*Math.sin(T*3+i)); ctx.globalAlpha=a0*Math.min(1,K); ctx.strokeStyle=i?'rgba(238,158,96,.82)':'rgba(250,186,124,.86)'; ctx.lineWidth=b.r*0.08; ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.stroke();
    ctx.strokeStyle='rgba(255,250,225,.95)'; ctx.lineWidth=b.r*0.032; ctx.lineCap='round'; ctx.beginPath(); ctx.arc(0,0,R+b.r*0.012,-2.7,-1.8); ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,R+b.r*0.03,-1.25,-1.05); ctx.stroke();
    ctx.fillStyle='rgba(250,186,124,.92)'; if(!i) for(const [a,s] of [[1.15,0.12],[1.75,0.16],[2.2,0.1]]){ ctx.beginPath(); ctx.ellipse(Math.cos(a)*R,Math.sin(a)*R+b.r*0.045,b.r*s*0.6,b.r*s*0.95,0,0,TAU); ctx.fill(); } }
  ctx.restore(); return r; }; })(drawBall);
// 왼쪽 위 초상: 껍질 칸 바깥에 겉왁스 고리(겹 수만큼)
function drawOverHud(x,y,r,u){ let K=ball.overK||0; if(K<0.03||state!=='shell') return; ctx.save(); const a0=ctx.globalAlpha; for(let i=0;i<2&&K>0.03;i++,K-=1){ const R=r+i*5*u; ctx.globalAlpha=a0*Math.min(1,K); ctx.strokeStyle='#9a5a2a'; ctx.lineWidth=5.4*u; ctx.beginPath(); ctx.arc(x,y,R,0,TAU); ctx.stroke(); ctx.strokeStyle=i?'#c97a3e':'#e29652'; ctx.lineWidth=3.6*u; ctx.stroke(); ctx.strokeStyle='#fff6d8'; ctx.lineWidth=1.2*u; ctx.beginPath(); ctx.arc(x,y,R,-2.7,-1.6); ctx.stroke(); } ctx.restore(); }
