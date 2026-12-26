// ════════ 게임성 보강: 스테이지 도전, 정확한 궤적, 박자 판정, 콤보와 피버, 연쇄 파괴, 숨은 친구 배치 ════════
'use strict';
Object.assign(I18N.en,{perfectJ:'PERFECT',greatJ:'GREAT',feverT:'FEVER!',chalPfx:'Challenge'});
Object.assign(I18N.ko,{perfectJ:'완벽!',greatJ:'좋아!',feverT:'피버!',chalPfx:'도전'});

// ───────── 스테이지 기록
const GSX={trick:0,tricks:0,hurt:0,maxCombo:0,burstBest:0,perfects:0,resp:0,manual:0,caught:0};
{ const _ll=loadLevel; loadLevel=function(id){ Object.assign(GSX,{trick:0,tricks:0,hurt:0,maxCombo:0,burstBest:0,perfects:0,resp:0,manual:0,caught:0}); FV.on=false; FV.t=0; FV.wind=0; FV.fly.length=0; JUDGE.length=0; _ll(id); placeHidden(LEVELS[id]);
  // 이미 구한 친구는 획득 연출을 다시 거치지 않는다.
  hud.hidShown=stage.hidden; }; }
// ───────── 스테이지별 특별 도전(세 번째 도장 자리였던 크기 20을 대신한다)
const L2c=(en,ko)=>({en,ko});
const CHAL={
  s11:{l:L2c('10 combo','10연속 격파'),t:()=>GSX.maxCombo>=10},
  s12:{l:L2c('5 wax in one burst','한 번 터뜨려 왁스 5개 깨기'),t:()=>GSX.burstBest>=5},
  s13:{l:L2c('Break 80% of the paving','포장 길 80% 깨기'),t:()=>{ let a=0,b=0; for(const o of waxes) if(o.type==='plate'){ a++; if(!o.alive) b++; } return a>0&&b/a>=0.8; }},
  s14:{l:L2c('Never caught by the wax','촛농에 안 잡히기'),t:()=>GSX.caught===0},
  s21:{l:L2c('No respawn','한 번도 안 쓰러지기'),t:()=>GSX.resp===0},
  s22:{l:L2c('5 on-beat launches','박자 맞춰 5번 쏘기'),t:()=>GSX.perfects>=5},
  s23:{l:L2c('Open every gate','저울 문 모두 열기'),t:()=>MECH.scales.length>0&&MECH.scales.every(s=>s.open)},
  s24:{l:L2c('Never caught by the swamp','늪에 안 잡히기'),t:()=>GSX.caught===0},
  s31:{l:L2c('15 combo','15연속 격파'),t:()=>GSX.maxCombo>=15},
  s32:{l:L2c('No respawn','한 번도 안 쓰러지기'),t:()=>GSX.resp===0},
  s33:{l:L2c('No fall','한 번도 안 떨어지기'),t:()=>GSX.resp===0},
  s34:{l:L2c('8 on-beat launches','박자 맞춰 8번 쏘기'),t:()=>GSX.perfects>=8},
  s41:{l:L2c('12 combo','12연속 격파'),t:()=>GSX.maxCombo>=12},
  s42:{l:L2c('4 wax in one burst','한 번 터뜨려 왁스 4개 깨기'),t:()=>GSX.burstBest>=4},
  s43:{l:L2c('Light every candle','몽당초 모두 켜기'),t:()=>MECH.candles.length>0&&MECH.candles.every(c=>c.lit)},
  s44:{l:L2c('Outrun the dark','어둠에 안 잡히기'),t:()=>GSX.caught===0},
  s51:{l:L2c('6 on-beat launches','박자 맞춰 6번 쏘기'),t:()=>GSX.perfects>=6},
  s52:{l:L2c('No respawn','한 번도 안 쓰러지기'),t:()=>GSX.resp===0},
  s53:{l:L2c('20 combo','20연속 격파'),t:()=>GSX.maxCombo>=20},
  s54:{l:L2c('No respawn','한 번도 안 쓰러지기'),t:()=>GSX.resp===0} };
function chalOf(id){ return CHAL[id]||{l:L2c('No respawn','한 번도 안 쓰러지기'),t:()=>GSX.resp===0}; }
// 클리어 판정: [출구, 특별 도전, 숨은 친구 셋]. 보스는 [출구, 다시 시작 없이, 2분 안에]
function chalOK(){ if(LV&&!LV.boss&&(LV.id!=='play'&&LV.id!=='tut')) return !!chalOf(LV.id).t(); return stage.maxSize>=20; }
showResult=(function(_sr){ return function(got,sec){ _sr(got,sec); if(LV&&!LV.boss&&(LV.id!=='play'&&LV.id!=='tut')){ const c=chalOf(LV.id); document.getElementById('st1l').textContent=nm(c.l); } }; })(showResult);

// 쓰러짐과 붙잡힘은 death.js에서 각 사건이 시작될 때 한 번만 센다.
function stepRecords(){ if(combo>GSX.maxCombo) GSX.maxCombo=combo; }

// ───────── 한 번 터뜨려 깬 왁스 수
burstShell=(function(_bs){ return function(byHit,ix,iy){ const b0=stats.broken; const r=_bs(byHit,ix,iy); if(!byHit){ const n=stats.broken-b0; if(n>GSX.burstBest) GSX.burstBest=n; } return r; }; })(burstShell);

// ───────── 박자 판정: PERFECT(±50ms), GREAT(±100ms). 놓쳐도 벌점은 없다
const JUDGE=[];
doRelease=(function(_dr){ return function(p){ const dn=_dr(p); if(REL.fired&&REL.g>0){ const f=focus(), k=REL.g===2?'perfectJ':'greatJ'; JUDGE.push({x:f.x,y:f.y-60,t:0,k}); GSX.perfects++;
      feverGain((REL.g===2?0.08:0.04)+(LV.id==='tut'?0.25:0)); BEATLESSON.hits++; PROG.seen.beatOk=Math.min(9,(PROG.seen.beatOk||0)+1); if(LV.id!=='tut') hintOnce('gauge',tr('gaugeHint')); } return dn; }; })(doRelease);

// ───────── 맞았을 때 어떻게 되는가: 실제 충돌 처리(index.html stepBall, 보스 부위의 can)와 같은 규칙
// ok 깨짐(초록) / weak 금만 가거나 튕김(노랑) / guard 막힘, hurt 내가 다침(빨강) / move 결과를 알 수 없음(흰색)
function hitVerdict(o,b,h,size,launched){ const k=(1+size*0.02)*(launched?1.45:1)*SKIN.pw, pw=Math.hypot(b.vx,b.vy)*k, vn=b.vx*h.nx+b.vy*h.ny, J=Math.max(0,-vn)*k;
  // 실제 충돌(index.html stepBall)과 똑같이 돌진 여부(dash)를 계산해 넘긴다
  if(o.can){ const bb=Object.assign({},b,{dash:pw>SOLDIER_THR}); const r=o.can(o.type==='boss'&&typeof BOSS_JK!=='undefined'?J*BOSS_JK:J,h,bb,pw); return r==='ok'||r==='weak'||r==='hurt'?r:r==='bounce'||r==='move'?'move':'guard'; }
  if(o.type==='ibox') return pw>=160?'ok':'weak';
  if(o.onHit) return 'move';
  if(pw>o.thr&&(vn<-60||(o.type==='soldier'&&vn<0))){ const dmg=J>o.thr?1+Math.floor((J-o.thr)/IMPACT_STEP):1; return o.hp-dmg<=0?'ok':'weak'; }
  return o.type==='soldier'?'hurt':'weak'; }
const VERDICT_COL={ok:'rgba(80,200,120,.95)',weak:'rgba(240,190,60,.95)',guard:'rgba(236,90,90,.95)',hurt:'rgba(236,90,90,.95)',move:'rgba(255,255,255,.95)'};
// ───────── 궤적 예측: 실제 발사와 같은 배율(박자 보너스, 동료, 튕기는 땅)을 쓴다
predict=(function(_pr){ return function(){ if(!press||press.hold<0.1) return null;
  const src=state==='shell'?ball:(state==='flesh'&&drops.length?drops.reduce((a,b)=>b.m>a.m?b:a):null); if(!src||src.gT>0.13||Math.abs(src.x-press.wx)>330) return null;
  const dn=press.depth/DMAX, gr=beatGrade(dn), ob=gr>0, m=BEATM[gr]*kickMul(src);
  const kk=ledgeAssist(src,press.wx,kickOf(src.x,press.wx,press.depth),dn); const D=d.slice(), V=vd.slice();
  const b={x:src.x,y:src.y,vx:src.vx+kk[0]*m,vy:Math.min(src.vy,0)+kk[1]*m,r:src.r,on:true,dent:0}; const pts=[]; let left=false, land=null, hit=null; const e=state==='shell'?0.12:0.02;
  for(let s=0;s<130;s++){ stepTerrain(D,V,null,0,[],STEP); b.vy+=G*STEP; b.x+=b.vx*STEP; b.y+=b.vy*STEP; const c=collideGround(b,D,V,e);
    if(!c) left=true; else if(left&&s>8){ land=[b.x,b.y+b.r]; break; }
    if(left&&!hit&&s%2===0){ for(const o of waxes){ if(!o.alive||o.type==='plate'||Math.abs(o.x-b.x)>200) continue; const h=hitTest(b,o); if(h){ const v=hitVerdict(o,b,h,src.size||1,true); hit={o,v,ok:v==='ok'}; break; } } if(hit) break; }
    if(left&&s%6===0) pts.push([b.x,b.y]); }
  pts.on=ob; pts.land=land; pts.hit=hit; return pts; }; })(predict);
function drawPredict(){ if(!press||hitstop>0) return; const pts=predict(); if(!pts) return; const gold=pts.on;
  for(let i=0;i<pts.length;i++){ ctx.fillStyle=gold?'rgba(240,170,40,'+(0.85*(1-i/pts.length))+')':'rgba(110,98,86,'+(0.55*(1-i/pts.length))+')'; ctx.beginPath(); ctx.arc(pts[i][0],pts[i][1],(gold?5.2:4.5)-i*0.12,0,TAU); ctx.fill(); }
  if(pts.land){ ctx.fillStyle=gold?'rgba(240,170,40,.35)':'rgba(90,70,60,.22)'; ctx.beginPath(); ctx.ellipse(pts.land[0],gY(pts.land[0])+1,26,6,0,0,TAU); ctx.fill(); }
  if(pts.hit){ const o=pts.hit.o, rad=(o.round?o.r:Math.max(o.w,o.h)/2)+10; ctx.strokeStyle=VERDICT_COL[pts.hit.v]||VERDICT_COL.move; ctx.lineWidth=4; ctx.setLineDash([8,6]); ctx.lineDashOffset=-T*40; ctx.beginPath(); ctx.arc(o.x,o.y,rad,0,TAU); ctx.stroke(); ctx.setLineDash([]); } }

// ───────── 콤보 단계와 피버
// 피버는 한 판에 한두 번뿐인 잔치다(재 보니 달리는 시간의 40%가 피버라 특별하지 않았다, 2026-12-26).
// 켜진 동안의 볼거리는 party.js
const FV_SEC=7, FV_WIND=0.75, FV={on:false,t:0,g:0,lastBeat:-1,wind:0,fly:[]};
// 켜지는 까닭은 하나뿐이다: 왼쪽 위 ♪ 게이지가 가득 찼을 때. 왁스를 깨거나 박자에 맞추거나 묘기를 하면 음표가 날아가 게이지를 채운다.
// 게이지를 올리는 곳은 모두 이 함수를 지난다. 피버 동안에는 차지 않고, 끝나면 빈 게이지에서 다시 모은다(그래서 저절로 드물다)
function feverGain(a,x,y){ if(FV.on||FV.wind>0||titleOn||!LV) return; const o=fever; fever=Math.min(1,fever+a); feverT=T; if(x!=null&&FV.fly.length<9) FV.fly.push({x,y,t:0}); if(AC) for(const k of [0.5,0.75,0.9]) if(o<k&&fever>=k) [0,2,4].forEach((n,i)=>tuned('fx_glock',n+Math.round(k*8),0.05+i*0.06,0.08)); }
function stepCombo(dt){ const f=focus();
  // 10콤보: 빨라지고 음악 위에 종소리가 얹힌다
  if(combo>=10&&state==='shell'){ const sp=Math.hypot(ball.vx,ball.vy); if(sp<900&&ball.on) ball.vx+=Math.sign(ball.vx||1)*120*dt; }
  if((combo>=10||FV.on)&&AC){ const bi=Math.floor(beatNow()); if(bi!==FV.lastBeat){ FV.lastBeat=bi; const q=qt(); const sc=[0,4,7,9,11,7,4,2]; bell(sc[bi%8]+(FV.on?7:0),q,FV.on?0.09:0.06); } }
  // 15콤보: 둘레의 반짝 조각이 저절로 끌려온다
  if(combo>=15||FV.on) for(const p of pickups){ if(p.alive&&!p.free&&Math.hypot(p.x-f.x,p.y-f.y)<520){ p.free=true; p.t=0.45; p.vx=(f.x-p.x)*1.2; p.vy=(f.y-p.y)*1.2-150; } }
  // 음악 게이지(♪)가 가득 차도 피버다. 게이지는 박자에 맞춰 뗄 때마다 차고, 피버 동안 줄어들어 남은 시간을 보여 준다
  const full=fever>=0.999&&!stage.cleared&&!titleOn;
  for(let i=FV.fly.length-1;i>=0;i--) if((FV.fly[i].t+=dt*1.9)>=1) FV.fly.splice(i,1);
  // 가득 차면 먼저 게이지가 부르르 떨고, 거기서 음표가 주인공에게 쏟아져 온다. 그다음에 피버가 켜진다
  if(!FV.on&&!(FV.wind>0)&&full&&state==='shell'){ FV.wind=FV_WIND; hintOnce('fever',tr('feverHint')); vib([12,40,12,40,12]); if(AC) [0,2,4,5,7,9,11].forEach((n,i)=>tuned('fx_glock',n,i*FV_WIND/8,0.13)); }
  else if(FV.wind>0){ fever=0.999; FV.wind-=dt; if(state!=='shell'||stage.cleared) FV.wind=0; else if(FV.wind<=0){ FV.wind=0; FV.on=true; FV.t=FV_SEC; partyStart(); say('yahoo',true); shake=Math.max(shake,8); vib([20,30,20,30,60]); if(AC){ const q=qt(); [0,4,7,12,16].forEach((n,i)=>bell(n,q+i*S16,0.18)); } } }
  if(FV.on){ FV.t-=dt; fever=clamp(FV.t/FV_SEC,0,1)*0.998; if(state!=='shell'||FV.t<=0){ FV.on=false; combo=0; comboT=0; fever=0; partyEnd(state==='shell'); } else { /* 피버는 부수는 힘만 세진다. 무적과 저절로 낫기는 없앴다(가시나 공격에 맞으면 그대로 금이 간다) */
      for(const o of waxes){ if(o.alive&&o.type==='thick'&&Math.abs(o.x-ball.x)<o.w/2+ball.r+20&&Math.abs(o.y-ball.y)<o.h/2+ball.r+20) o.hp=1; }
      if(Math.random()<dt*40) parts.push({x:ball.x+rnd(-ball.r,ball.r),y:ball.y+rnd(-ball.r,ball.r),vx:-ball.vx*0.2+rnd(-40,40),vy:rnd(-60,20),life:0.5,max:0.5,col:pick(['#ffd65a','#fff2b0','#ffb84d']),size:rnd(3,6),star:true,g:0}); } } }
function drawComboTrail(){ if(state!=='shell') return; const lvl=FV.on?3:combo>=10?2:combo>=5?1:0; if(!lvl) return; const tr0=ball.trail||[]; if(tr0.length<3) return;
  const cols=lvl===3?['#ffd65a','#ffb84d','#fff2b0']:lvl===2?['#ff9fc8','#8fd0ff','#ffe58a','#b7a2ff']:['#ffe3a0','#ffd0e2'];
  for(let i=0;i<tr0.length-1;i++){ ctx.globalAlpha=0.12+i*0.06; ctx.fillStyle=cols[i%cols.length]; ctx.beginPath(); ctx.arc(tr0[i][0],tr0[i][1],ball.r*(0.75+i*0.035),0,TAU); ctx.fill(); } ctx.globalAlpha=1;
  if(FV.on){ ctx.strokeStyle='rgba(255,210,90,'+(0.55+0.3*PULSE)+')'; ctx.lineWidth=6; ctx.beginPath(); ctx.arc(ball.x,ball.y,ball.r+8+3*PULSE,0,TAU); ctx.stroke(); } }
function drawFeverScreen(dt){ for(let i=JUDGE.length-1;i>=0;i--){ const j=JUDGE[i]; j.t+=dt; if(j.t>0.9){ JUDGE.splice(i,1); continue; } const p=w2s(j.x,j.y-j.t*40); /* 주인공을 가리지 않게: 겹치면 몸 아래로 내린다 */ { const f=focus(), h=w2s(f.x,f.y), R=(f.r||30)*S*cam.z; if(Math.abs(p[0]-h[0])<R+80&&Math.abs(p[1]-h[1])<R+26) p[1]=Math.min(H-16,h[1]+R+44); } const a=1-Math.max(0,(j.t-0.5)/0.4), s=j.t<0.08?j.t/0.08*1.25:1.25-Math.min(0.25,(j.t-0.08)*2);
    ctx.save(); ctx.globalAlpha=a; ctx.translate(p[0],p[1]); ctx.scale(s,s); ctx.font='900 '+(j.k==='perfectJ'?20:16)+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.lineWidth=5; ctx.strokeStyle='#fffaf0'; ctx.strokeText(tr(j.k),0,0); ctx.fillStyle=j.k==='perfectJ'?'#f0a020':'#5aa58f'; ctx.fillText(tr(j.k),0,0); ctx.restore(); }
  if(FV.on){ ctx.save(); ctx.globalAlpha=0.35+0.2*PULSE; const g=ctx.createLinearGradient(0,0,W*0.08,0); g.addColorStop(0,'rgba(255,200,80,.9)'); g.addColorStop(1,'rgba(255,200,80,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W*0.08,H); ctx.save(); ctx.translate(W,0); ctx.scale(-1,1); ctx.fillRect(0,0,W*0.08,H); ctx.restore();
    ctx.strokeStyle='rgba(255,240,200,.7)'; ctx.lineWidth=2; for(let i=0;i<10;i++){ const y=(hsh(i*3.3)*H+T*900*(0.6+hsh(i)))%H; ctx.beginPath(); ctx.moveTo(W*0.02,y); ctx.lineTo(W*0.02+40,y); ctx.moveTo(W*0.98,y); ctx.lineTo(W*0.98-40,y); ctx.stroke(); } ctx.restore();
} }

// ───────── 연쇄 파괴: 빠르게 튄 왁스 조각이 다른 왁스를 깬다. 한 번의 정확한 발사로 탑이 통째로 무너진다
shatter=(function(_sh){ return function(o,ix,iy,bvx,bvy,opt){ const n0=shards.length; const r=_sh(o,ix,iy,bvx,bvy,opt); for(let i=n0;i<shards.length;i++){ shards[i].chain=o.mini?0:1; shards[i].src=o; }   /* 방울 조각은 가벼워서 다른 왁스를 깨지 못한다 */ return r; }; })(shatter);
function stepChain(){ const f=focus(); let k=0;
  for(const s of shards){ if(!s.chain||s.rest||k>60) continue; const sp=Math.hypot(s.vx,s.vy); if(sp<330) continue; k++;
    for(const o of waxes){ if(!o.alive||o===s.src||o.boss||o.vault||o.type==='plate'||o.type==='cage'||o.kind||Math.abs(o.x-s.x)>140) continue; const hh=o.round?{dx:s.x-o.x,dy:s.y-o.y,r:o.r}:null;
      const inside=o.round?hh.dx*hh.dx+hh.dy*hh.dy<(o.r+4)*(o.r+4):Math.abs(s.x-o.x)<o.w/2+4&&Math.abs(s.y-o.y)<o.h/2+4; if(!inside) continue;
      s.chain=0; s.vx*=0.3; s.vy*=-0.3; o.hp-=1; if(o.hp<=0) shatter(o,s.x,s.y,s.vx*2,s.vy*2-100); else { crackStage(o,s.x,s.y); } break; } } }

// ───────── 숨은 친구: 출발점 왼쪽에 두지 않고, 갈림길 위나 높은 곳에 둔다. 스테이지마다 꼭 셋
function placeHidden(L){ if(!L||L.boss||(L.id==='play'||L.id==='tut')) return; if(L.id==='s11'){ const all=waxes.filter(o=>o.type==='cage'&&o.hidden).sort((a,b)=>a.x-b.x).slice(0,3), bits=hidBitsOf(L.id); all.forEach((o,i)=>{ o.hi=i; o.found=!!(bits>>i&1); o.was=o.found; }); stage.hidBits=bits; stage.hidden=pop3(bits); return; }
  const cages=waxes.filter(o=>o.alive&&o.type==='cage'&&o.hidden);
  const spots=[]; for(const p of (L.M.pieces||[])){ if(p.k==='fork') spots.unshift({x:p.x0+1180,up:420}); else if(p.k==='bowl'||p.k==='ramp'||p.k==='steps'||p.k==='waves') spots.push({x:(p.x0+p.x1)/2,up:360}); }
  if(!spots.length) spots.push({x:LEN*0.55,up:360});
  const left=cages.filter(o=>o.x<L.start); let si=0;
  for(const o of left){ const sp=spots[(si++)%spots.length]; moveCage(o,sp.x,sp.up); }
  let all=waxes.filter(o=>o.alive&&o.type==='cage'&&o.hidden);
  while(all.length>3){ const o=all[all.length-1]; o.alive=false; waxes.splice(waxes.indexOf(o),1); all.pop(); }
  while(all.length<3){ const sp=spots[(si++)%spots.length]; const o=cage(sp.x,sp.up); all.push(o); }
  // 같은 자리에 겹치지 않게 벌려 놓는다
  const x0=L.start+500, x1=(L.exit||LEN)-500, fr=[0.5,0.25,0.75,0.4,0.6,0.15,0.85,0.33,0.66];
  for(let i=1;i<all.length;i++){ if(!all.slice(0,i).some(o=>Math.abs(o.x-all[i].x)<450)) continue; for(const f of fr){ const x=x0+(x1-x0)*f; if(all.some(o=>o!==all[i]&&Math.abs(o.x-x)<450)) continue; if(Math.abs(gY(x)-gY(x-250))>380||Math.abs(gY(x)-gY(x+250))>380) continue; moveCage(all[i],x,340); break; } }
  // 친구마다 번호를 주고, 전에 구한 친구는 구한 것으로 표시한다(여러 판에 걸쳐 모을 수 있다)
  all.sort((a,b)=>a.x-b.x); const bits=hidBitsOf(L.id); all.forEach((o,i)=>{ o.hi=i; o.found=!!(bits>>i&1); o.was=o.found; }); stage.hidBits=bits; stage.hidden=pop3(bits); }
function hidBitsOf(id){ let b=((PROG.hid||{})[id]|0)&7; if(stBits(id)&4) b=7; return b; }
function pop3(b){ return (b&1)+(b>>1&1)+(b>>2&1); }
function hidOK(){ if(LV&&LV.boss) return stage.hidden>=3; if(LV&&(LV.id==='play'||LV.id==='tut')) return stage.hidden>=3; return pop3(stage.hidBits|0)>=3; }
if(PROG.hidv!==2){ const h=PROG.hid||{}; for(const k in h) h[k]=(1<<Math.min(3,h[k]|0))-1; PROG.hid=h; PROG.hidv=2; }
function moveCage(o,x,up){ o.x=o.x0=x; o.up=up; const y=gY(x)-up; o.y=o.y0=y; o.float=up>0; }

{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); stepRecords(); stepCombo(dt); stepChain(); }; }
{ const _mf=drawMechFront; drawMechFront=function(x0,x1){ drawComboTrail(); _mf(x0,x1); }; }
{ const _ms=drawMechScreen; drawMechScreen=function(){ _ms(); drawFeverScreen(1/60); }; }
