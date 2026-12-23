// ════════ 벽차기, 끈적이 벽, 동료마다 늘 가진 힘, 새 친구 소개, 처음 화면 소리 ════════
'use strict';

// ───────── 1. 처음 화면 소리
// 앱(안드로이드)에서는 켜자마자 소리가 난다. 웹 브라우저는 첫 터치 전에는 소리를 막으므로, 첫 터치(로고나 타이틀 어디든)에서 바로 켠다.
try{ audioInit(); }catch(_){ }
for(const ev of ['pointerdown','keydown','touchstart']) document.addEventListener(ev,()=>{ try{ audioInit(); }catch(_){ } },{capture:true,passive:true});
{ let rung=false; const ring=()=>{ if(rung||!AC||AC.state!=='running') return; rung=true; const q=AC.currentTime+0.05; [7,9,11,14].forEach((n,i)=>bell(n,q+i*0.16,0.15)); setTimeout(mixBgm,0); };
  const tick=()=>{ ring(); if(!rung&&document.getElementById('hsIntro')) setTimeout(tick,120); }; setTimeout(tick,300); }

// ───────── 2. 목표 문구: '다시 시작 없이' 대신 게임의 다른 목표(촛농에 안 잡히기, 한 번도 안 떨어지기)와 같은 말투로
const NODOWN=L2c('Never go down','한 번도 안 쓰러지기');
for(const k in CHAL) if(CHAL[k].l&&CHAL[k].l.ko==='다시 시작 없이') CHAL[k].l=NODOWN;
chalOf=(function(_c){ return function(id){ const c=_c(id); if(c.l&&c.l.ko==='다시 시작 없이') c.l=NODOWN; return c; }; })(chalOf);
Object.assign(I18N.ko,{gBossA:'한 번도 안 쓰러지기',noFall:'한 번도 안 쓰러지기'}); Object.assign(I18N.en,{gBossA:'Never go down',noFall:'Never go down'});

// ───────── 3. 동료마다 늘 가진 힘(전용 스킬과 게이지 없이 늘 켜져 있다. 이름과 설명은 power.js에서 마무리한다)
// 벽차기 횟수: 공중에서 벽에 닿았을 때 누르면 벽을 차고 반대로 뛴다. 땅에 닿으면 다시 찬다.
const TRAIT={
  wakppu:{kicks:2,name:{en:'Lantern sight',ko:'등불 눈'},desc:{en:'Hidden friends glow nearby. Two wall kicks in a row.',ko:'숨은 친구가 가까우면 등불이 빛난다. 벽차기 두 번.'}},
  sparkle:{kicks:2,name:{en:'Double jump',ko:'이중 점프'},desc:{en:'Light and quick. Tap in the air to jump once more, toward where you tap.',ko:'가볍고 날쌔다. 공중에서 누르면 누른 쪽으로 한 번 더 뛴다.'}},
  torr:{kicks:1,name:{en:'Heavy landing',ko:'쿵 착지'},desc:{en:'Heavy. Landing from high up cracks the wax around it. One wall kick.',ko:'무겁다. 높은 데서 떨어지면 둘레 왁스가 쩍 갈라진다. 벽차기 한 번.'}},
  chewy:{kicks:99,name:{en:'Sticky body',ko:'찰싹 몸'},desc:{en:'Sticks to every wall, not just sticky ones, and wall kicks without limit. Bounces higher.',ko:'끈적이 벽이 아니어도 모든 벽에 찰싹 붙고, 벽차기를 끝없이 한다. 높이 튄다.'}},
  rainbow:{kicks:2,name:{en:'Rainbow glide',ko:'무지개 활공'},desc:{en:'Keep pressing in the air to glide down slowly.',ko:'공중에서 계속 누르고 있으면 천천히 미끄러지듯 내려온다.'}} };
for(const id in TRAIT) COMPS[id].trait=TRAIT[id];
Object.assign(I18N.en,{wkHint:'Tap now: wall kick!',stickHint:'Stuck on! Tap to kick off the wall',dashHint:'Tap in the air: double jump!',glideHint:'Keep pressing: glide'});
Object.assign(I18N.ko,{wkHint:'지금 눌러! 벽차기',stickHint:'찰싹! 누르면 벽을 차고 올라',dashHint:'공중에서 누르면 한 번 더 점프!',glideHint:'계속 누르면 둥실 활공'});
function hintOnce(key,text){ PROG.seen=PROG.seen||{}; const n=PROG.seen[key]||0; if(n>=3) return; PROG.seen[key]=n+1; saveProg(); bubble(text,1.6); }

// 벽 찾기: 땅이 아닌 세운 바위의 옆면. 낮은 틈, 저울, 다리, 성문, 너무 낮은 턱은 빼고
function wallNear(b){ for(const k of rocks){ if(k.low||k.pan||k.bridge||k.candle||k.h<70||k.h>1400) continue; if(b.y<k.y-b.r*0.1||b.y>k.y+k.h+b.r*0.3) continue;
    if(b.x<k.x&&k.x-b.x<b.r+6) return {k,s:-1}; if(b.x>k.x+k.w&&b.x-(k.x+k.w)<b.r+6) return {k,s:1}; } return null; }
stepBall=(function(_sb){ return function(dt){ const b=ball, wasOn=b.on, pvy=b.vy; _sb(dt); if(state!=='shell') return;
    b.clingCd=Math.max(0,(b.clingCd||0)-dt); if(b.wk){ b.wk.t-=dt; if(b.wk.t<=0) b.wk=null; } b.dashCd=Math.max(0,(b.dashCd||0)-dt);
    if(b.on){ b.kicks=0; b.cling=null; }
    if(shellStanding(b)) b.dashed=false;   // 바위나 발판에 내려서도 다시 뛸 수 있다
    // 붙은 벽을 차고 솟는 동안: 꼭대기를 넘으면 벽 위로 넘겨 주고, 그 전에는 벽 곁에 붙어 곧게 오른다(다시 붙으면 솟다 말고 멈추므로 내려올 때 붙는다)
    if(b.wj){ b.wj.t-=dt; const k=b.wj.k, s=b.wj.s, side=s<0?k.x-b.x:b.x-(k.x+k.w);
      if(b.wj.t<=0||b.on||b.cling) b.wj=null;
      else if(b.y+b.r*0.3<k.y&&side>-b.r&&side<b.r+80&&b.vy<260){ b.vx=-s*Math.max(300,Math.abs(b.vx)); b.vy=Math.min(b.vy,-240); b.wj=null; b.clingCd=0.4; }
      else if(b.vy<-60){ b.vx=0; b.x=s<0?k.x-b.r*0.97:k.x+k.w+b.r*0.97; } }
    // 쿵 착지(또르): 높은 데서 떨어지면 둘레 왁스가 갈라진다
    if(COMPID==='torr'&&b.on&&!wasOn&&pvy>820){ const R=150; shake=Math.max(shake,12); bursts.push({x:b.x,y:b.y+b.r,t:0,r:R,ring:true}); puff(b.x,b.y+b.r,12,'rgba(210,225,250,.9)',260,0.5,8,300); sndThud(1); vib([20,20,30]);
      for(const o of waxes){ if(!o.alive||o.boss||o.vault||o.float||o.type==='plate') continue; const d=Math.hypot(o.x-b.x,o.y-b.y); if(d>R+(o.round?o.r:Math.max(o.w,o.h)/2)) continue; if(o.type==='soldier'){ if(o.onHit) continue; } o.hp-=1; if(o.hp<=0) shatter(o,o.x,o.y+((o.h||o.r*2)/2),0,-300,{quiet:true}); else crackStage(o,o.x,o.y); } }
    // 무지개 활공: 공중에서 누르고 있으면 천천히 내려온다
    if(COMPID==='rainbow'&&!puActive('wing')&&press&&!b.on&&b.gT>0.12&&b.vy>210){ b.vy=210; if(Math.random()<dt*30){ const c=['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff','#c7a2ff'][(Math.random()*5)|0]; parts.push({x:b.x+rnd(-b.r,b.r),y:b.y+b.r*0.6,vx:rnd(-40,40),vy:rnd(30,80),life:0.7,max:0.7,col:c,size:rnd(5,8)}); } if(b.gT>0.4) hintOnce('glide',tr('glideHint')); }
    // 벽에 붙기: 끈적이 벽(쫀득이는 모든 벽)에 공중에서 닿으면 찰싹 붙어 천천히 미끄러진다
    if(b.cling){ const {k,s}=b.cling; b.cling.t+=dt; b.x=s<0?k.x-b.r*0.97:k.x+k.w+b.r*0.97; b.vx=0; b.vy=Math.min(Math.max(b.vy,-200),60); b.va*=0.8;
      if(Math.random()<dt*8) parts.push({x:b.x-s*b.r*0.9,y:b.y+rnd(-b.r*0.6,b.r*0.6),vx:-s*rnd(10,40),vy:rnd(20,80),life:0.7,max:0.7,col:'rgba(150,215,120,.85)',size:rnd(3,6),g:300,goo:true});
      if(b.y-b.r*0.3>k.y+k.h||b.y+b.r*0.4<k.y||b.cling.t>3.5){ b.cling=null; b.clingCd=0.3; } }
    else if(!b.on&&b.gT>0.06){ const w=wallNear(b); if(w){ /* 끈적이 벽은 세게 부딪혀 튕겨 나오는 순간에도 붙는다 */ const lim=w.k.sticky?300:40, into=w.s<0?b.vx>-lim:b.vx<lim;
        if(w.k.sticky||COMPID==='chewy'){ if(b.clingCd<=0&&into&&!(b.wj&&b.vy<-60)){ b.cling={k:w.k,s:w.s,t:0}; b.kicks=0; b.vx=0; b.vy=Math.min(b.vy,40); b.sq=0.5; sndSquish(0.8); sndGoo(0.8); vib(10); hintOnce('stick',tr('stickHint')); } }
        else if(!b.wk&&b.kicks<(SKIN.trait?SKIN.trait.kicks:2)){ b.wk={k:w.k,s:w.s,t:0.3}; hintOnce('wk',tr('wkHint')); } } } }; })(stepBall);

// 벽차기: 끈적이 벽에 붙어 있으면 위로 차고 올라가 다시 붙고(꼭대기 가까이면 넘어간다), 보통 벽이면 반대로 튄다
function wallKick(){ const b=ball; if(state!=='shell'||b.on) return false; const W=b.cling||b.wk; if(!W) return false;
  const {k,s}=W; const near=b.y-k.y<150;
  if(b.cling){ b.vx=0; b.vy=-(near?920:1080)*SKIN.kick; b.wj={k,s,t:1.2}; b.clingCd=0.16; }
  else { if(b.kicks>=(SKIN.trait?SKIN.trait.kicks:2)) return false; b.kicks++; b.vx=s*600; b.vy=-1000*SKIN.kick; b.clingCd=0.25; }
  b.cling=null; b.wk=null; b.launchT=0.5; b.on=false; b.sq=-0.5;
  const wx=s<0?k.x:k.x+k.w; puff(wx,b.y,8,'rgba(255,252,244,.95)',220,0.4,6,100); bursts.push({x:wx,y:b.y,t:0,r:70,ring:true}); sndPong(1); sndSquish(0.6); vib([10,16]); setFace('happy',0.6);
  return true; }
// 반짝이의 공중 동작(rules.js에서 이중 점프로 바꿨다)
function sparkleDash(){ const b=ball; if(COMPID!=='sparkle'||state!=='shell'||b.on||b.gT<0.12||b.dashed||b.dashCd>0) return false;
  const dir=Math.sign(b.vx)||SK.dir||1; b.dashed=true; b.dashCd=0.4; b.vx=dir*Math.max(Math.abs(b.vx),980); b.vy=Math.min(b.vy,-160); b.launchT=0.6;
  for(let i=0;i<16;i++) parts.push({x:b.x-dir*b.r,y:b.y+rnd(-b.r,b.r)*0.7,vx:-dir*rnd(120,300),vy:rnd(-60,60),life:0.5,max:0.5,col:i%2?'#ffe07a':'#fff',size:rnd(4,8),star:true});
  if(AC){ const q=AC.currentTime; bell(9,q,0.12); bell(12,q+0.06,0.12); } vib(12); return true; }
// ── 공중 동작은 여기 한 곳에서 정한다(반짝이 이중 점프, 또르 내려찍기). 마우스, 터치, 게임패드 모두 같은 길로 온다
// 순서: 벽차기 → 친구의 공중 동작 → 껍질 깨기. 공중 동작이 남아 있으면 몸을 눌러도 공중 동작이 먼저다.
// (폰에서는 떠 있는 몸을 바로 누르기 쉽다. 전에는 그때 이중 점프 대신 껍질이 깨졌다)
// min: 땅을 떠난 뒤 이만큼 지나야 쓸 수 있다. 그보다 일찍 톡 치면 버리지 않고 기억했다가 되는 순간 쓴다.
const AIRMOVE={ sparkle:{min:0.1,left:b=>!b.dashed&&!(b.dashCd>0),go:wx=>sparkleDash(wx)},
  torr:{min:0.18,left:b=>!b.slam&&gY(b.x)-(b.y+b.r)>=150,go:()=>torrSlam()} };
// 땅이나 바위, 발판 위에 서 있는가. 바위 위에서는 b.on이 거짓이므로 이 함수로 판단한다
function shellStanding(b){ return b.on||b.rockT===T; }
function airMoveLeft(){ const A=AIRMOVE[COMPID], b=ball; return !!A&&state==='shell'&&!shellStanding(b)&&!b.cling&&!puActive('wing')&&A.left(b); }
function airMoveReady(){ return airMoveLeft()&&ball.gT>=AIRMOVE[COMPID].min; }
function canPressAirAction(){
  return press&&!titleOn&&!stage.cleared&&!paused&&!puActive('wing')&&
    !(press.shellTap&&LV.burst&&!ball.cling&&!ball.wk&&!airMoveReady());
}
function airAction(){ return wallKick()||(airMoveReady()&&AIRMOVE[COMPID].go(press&&press.wx)); }
pressStart=(function(_ps){ return function(){ if(canPressAirAction()&&airAction()){ press=null; if(typeof GP!=='undefined') GP.held=false; return; } return _ps.apply(this,arguments); }; })(pressStart);
// 막 떠오른 순간에 톡 쳤다: 기억해 두면 stepAirTap이 쓴다. 몸을 친 것이었는데 그대로 내려앉으면 원래대로 껍질을 깬다
function keepAirTap(p){ if(!airMoveLeft()||airMoveReady()) return false; ball.airTap={t:0.25,wx:p.wx,shell:!!p.shellTap}; return true; }
function stepAirTap(dt){ const b=ball, q=b.airTap; if(!q) return; if(state!=='shell'||press){ b.airTap=null; return; }
  if(airMoveReady()){ b.airTap=null; AIRMOVE[COMPID].go(q.wx); return; }
  if((q.t-=dt)<=0||shellStanding(b)){ b.airTap=null; if(q.shell&&LV.burst) startSelfBurst(); } }
step=(function(_s){ return function(dt){ _s(dt); stepAirTap(dt); }; })(step);
// 반짝이 대시 안내: 처음 몇 번 공중에 높이 떴을 때
{ const _sb=stepBall; stepBall=function(dt){ _sb(dt); if(COMPID==='sparkle'&&state==='shell'&&!ball.on&&ball.gT>0.35&&!ball.dashed) hintOnce('dash',tr('dashHint')); }; }

// ───────── 4. 끈적이 벽 모습: 덩굴 줄 대신 꿀처럼 흘러내리는 초록 젤리와 손바닥 자국
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); for(const k of MECH.sticky){ if(k.x+k.w<x0-60||k.x>x1+60) continue; ctx.save();
    for(const s of [-1,1]){ const fx=s<0?k.x:k.x+k.w, top=k.y+6, bot=k.y+k.h-6;
      const g=ctx.createLinearGradient(fx-s*2,0,fx+s*20,0); g.addColorStop(0,'rgba(120,200,95,.92)'); g.addColorStop(1,'rgba(170,230,120,.55)'); ctx.fillStyle=g;
      ctx.beginPath(); ctx.moveTo(fx,top); for(let y=top;y<=bot;y+=18){ ctx.lineTo(fx+s*(12+5*Math.sin(y*0.05+T*1.5)),y); } ctx.lineTo(fx,bot); ctx.closePath(); ctx.fill();
      // 흘러내리는 방울
      for(let i=0;i<3;i++){ const ph=((T*0.35+i*0.37+k.x*0.001)%1), y=top+ph*(bot-top), xx=fx+s*(10+(i%2)*4); ctx.beginPath(); ctx.ellipse(xx,y,5,8+ph*4,0,0,TAU); ctx.fill(); }
      ctx.fillStyle='rgba(255,255,255,.55)'; for(let y=top+30;y<bot-20;y+=70){ ctx.beginPath(); ctx.ellipse(fx+s*7,y,2.5,9,0,0,TAU); ctx.fill(); }
      // 손바닥 자국: 여기 붙는다
      if(k.h>200){ const hy=k.y+k.h*0.45, hx=fx+s*8; ctx.fillStyle='rgba(70,140,60,.55)'; ctx.beginPath(); ctx.ellipse(hx,hy,9,11,0,0,TAU); ctx.fill(); for(let j=0;j<4;j++){ ctx.beginPath(); ctx.ellipse(hx-7+j*4.6,hy-15-(j===1||j===2?3:0),2.4,5,0,0,TAU); ctx.fill(); } } }
    ctx.restore(); } }; })(drawMechFront);
// 공중에서 벽차기를 할 수 있을 때, 벽 쪽에 작은 화살표(반대쪽 위로)
{ const _db=drawBall; drawBall=function(dt){ _db(dt); const b=ball; if(state!=='shell') return; const W=b.cling||b.wk; ctx.save();
    if(W){ const s=W.s, a=0.6+0.4*Math.sin(T*18); ctx.strokeStyle='rgba(255,200,90,'+a+')'; ctx.lineWidth=5; ctx.lineCap='round'; const x=b.x+s*(b.r+18), y=b.y-b.r*0.2; ctx.beginPath(); ctx.moveTo(x-s*4,y+14); ctx.lineTo(x+s*16,y-10); ctx.moveTo(x+s*16,y-10); ctx.lineTo(x+s*2,y-12); ctx.moveTo(x+s*16,y-10); ctx.lineTo(x+s*14,y+4); ctx.stroke(); }
    // 동료마다 다른 껍질 무늬: 한눈에 누가 들어 있는지 보이게
    const r=b.r, id=COMPID; ctx.translate(b.x,b.y); ballSquash(r);
    if(id==='sparkle'){ /* 별이 커지며 반짝이면 한 번 더 뛸 수 있고, 쓰고 나면 흐려진다 */ const rd=airMoveReady(), k=rd?1.45+0.35*Math.sin(T*16):b.dashed?0.75:1; ctx.fillStyle=b.dashed?'rgba(214,200,170,.7)':'#ffd23f'; for(let i=0;i<6;i++){ const a=i*TAU/6+b.ang; star5(ctx,Math.cos(a)*r*0.86,Math.sin(a)*r*0.86,r*0.11*k,r*0.05*k); ctx.fill(); } }
    else if(id==='torr'){ ctx.strokeStyle='rgba(79,127,196,.85)'; ctx.lineWidth=r*0.12; ctx.beginPath(); ctx.arc(0,0,r*0.9,b.ang-0.7,b.ang+0.7); ctx.stroke(); ctx.fillStyle='#e0edfd'; for(let i=-1;i<=1;i++){ const a=b.ang+i*0.45; ctx.beginPath(); ctx.arc(Math.cos(a)*r*0.9,Math.sin(a)*r*0.9,r*0.07,0,TAU); ctx.fill(); } }
    else if(id==='chewy'){ ctx.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<10;i++){ const a=i*2.4+b.ang; ctx.beginPath(); ctx.arc(Math.cos(a)*r*0.84,Math.sin(a)*r*0.84,r*0.035,0,TAU); ctx.fill(); } ctx.strokeStyle='rgba(234,139,176,.8)'; ctx.lineWidth=r*0.06; ctx.beginPath(); ctx.arc(0,0,r*0.95,0,TAU); ctx.stroke(); }
    else if(id==='rainbow'){ const cols=['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff','#c7a2ff']; ctx.lineWidth=r*0.07; cols.forEach((c,i)=>{ ctx.strokeStyle=c; ctx.globalAlpha=0.75; ctx.beginPath(); ctx.arc(0,0,r*(0.97-i*0.06),Math.PI*1.1+Math.sin(T)*0.2,Math.PI*1.9+Math.sin(T)*0.2); ctx.stroke(); }); ctx.globalAlpha=1; }
    /* 기본 말랑이는 무늬 없이 둔다(전에는 뜻 없는 점선 원이 있었다) */
    ctx.restore(); }; }

// ───────── 5. 새 친구 소개: 보스를 이겨 친구가 합류하면, 결과 화면 위에 그 친구의 생김새와 힘을 보여 준다
Object.assign(I18N.en,{nfTitle:'New friend!',nfLook:'Looks',nfTrait:'Always',nfSkill:'Skill',nfGo:'Go with this friend',nfKeep:'Stay with my friend',scaleWait:'Too light? Stay on the scale a little longer. It sinks slowly!',nfTip:'You can switch friends on the map any time.'});
Object.assign(I18N.ko,{nfTitle:'새 친구!',nfLook:'생김새',nfTrait:'늘 가진 힘',nfSkill:'스킬',nfGo:'이 친구와 가기',nfKeep:'지금 친구와 가기',scaleWait:'가벼우면 저울 위에서 조금 더 버텨 봐. 천천히 내려가!',nfTip:'지도에서 언제든 친구를 바꿀 수 있어.'});
const LOOK={sparkle:{en:'A small golden star with sequins and a star clip. Winks a lot.',ko:'스팽글을 두른 작은 금빛 별, 머리에 별 핀. 윙크를 잘한다.'},
  torr:{en:'A round blue marble with a headband. Says almost nothing.',ko:'머리띠를 맨 동그란 파란 구슬. 말이 거의 없다.'},
  chewy:{en:'A tall pink rice cake with long ears. Hides behind them when shy.',ko:'귀가 긴 키 큰 분홍 떡. 부끄러우면 귀로 얼굴을 가린다.'},
  rainbow:{en:'A see-through jelly with a rainbow halo. Always floating a little, often dozing.',ko:'무지개 띠를 두른 투명한 젤리. 늘 조금 떠 있고 자주 존다.'},
  wakppu:{en:'A mint slime with a little lantern on her head.',ko:'머리에 작은 등불을 단 민트색 슬라임.'}};
{ const css=document.createElement('style'); css.textContent=`
#nfriend{position:fixed;inset:0;z-index:31;display:flex;align-items:center;justify-content:center;background:rgba(40,28,36,.5)}
#nfriend[hidden]{display:none}
#nfriend .box{background:#fffaf2;border-radius:22px;padding:14px 18px;max-width:min(600px,94vw);max-height:92vh;overflow:auto;display:flex;gap:14px;align-items:center;box-shadow:0 10px 36px rgba(0,0,0,.25);animation:nfIn .45s cubic-bezier(.2,1.4,.4,1) both;font:600 13px/1.45 system-ui,sans-serif;color:#5d554b}
@keyframes nfIn{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
#nfriend .pic{flex:0 0 auto;width:120px;height:120px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#fff 40%,var(--c) 100%);animation:nfBob 1.6s ease-in-out infinite}
@keyframes nfBob{50%{transform:translateY(-6px) rotate(-3deg)}}
#nfriend h3{margin:0;font:900 13px/1 system-ui,sans-serif;color:#e0805a;letter-spacing:.1em}
#nfriend h2{margin:4px 0 2px;font:900 24px/1.1 'Black Han Sans',system-ui,sans-serif;color:#5d4a40}
#nfriend .q{margin:0 0 8px;color:#8a7a6a;font-style:italic}
#nfriend dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 10px}#nfriend dt{font-weight:900;color:#b08050;white-space:nowrap}#nfriend dd{margin:0}
#nfriend .row{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px}#nfriend small{color:#9a8a7a;font-size:11px}
#nfriend button{border:0;border-radius:14px;padding:9px 16px;background:linear-gradient(#ffbf7a,#f6995a);color:#fff;font:900 14px/1 system-ui,sans-serif;white-space:nowrap}
#nfriend .bts{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}#nfriend button.keep{background:#efe6d8;color:#6d5d50}`; document.head.appendChild(css);
  const ov=document.createElement('div'); ov.id='nfriend'; ov.hidden=true; document.body.appendChild(ov);
  window.showNewFriend=function(id){ const c=COMPS[id]; if(!c) return; ov.style.setProperty('--c',c.in);
    ov.innerHTML='<div class="box" style="--c:'+c.in+'"><div class="pic">'+compSVG(c,false,104)+'</div><div><h3>'+tr('nfTitle')+'</h3><h2>'+compName(c)+' <small>'+nm(c.title)+'</small></h2><p class="q">'+nm(c.line)+'</p>'
      +'<dl><dt>'+tr('nfLook')+'</dt><dd>'+nm(LOOK[id])+'</dd><dt>'+tr('nfTrait')+'</dt><dd><b>'+nm(c.trait.name)+'</b>: '+nm(c.trait.desc)+'</dd></dl>'+statHTML(id)
      +'<div class="row"><small>'+tr('nfTip')+'</small><span class="bts"><button class="keep">'+tr('nfKeep')+'</button><button class="go">'+tr('nfGo')+'</button></span></div></div></div>';
    ov.hidden=false; const o=SKIN; SKIN=c; say('hey',true); SKIN=o; if(AC){ const q=AC.currentTime; [0,4,7,12].forEach((n,i)=>bell(n+3,q+i*0.12,0.14)); }
    /* 새 친구로 바꿀지는 고르게 한다. 고르지 않으면 지금 친구 그대로다 */
    ov.querySelector('.go').onclick=()=>{ ov.hidden=true; PROG.sel=id; saveProg(); if(typeof renderMap==='function') try{ renderMap(); }catch(_){ } sndPop&&sndPop(4); };
    ov.querySelector('.keep').onclick=()=>{ ov.hidden=true; sndPop&&sndPop(2); }; };
  let pendingFriend=null, friendTimer=null;
  bossDefeat=(function(_bd){ return function(B,comp){
    const isNew=!B.dead&&comp&&!PROG.comps.includes(comp);
    _bd(B,comp);
    if(isNew) pendingFriend={id:comp,run:RUN};
  }; })(bossDefeat);
  function presentFriend(){
    clearTimeout(friendTimer);
    const f=pendingFriend; pendingFriend=null;
    if(f&&f.run===RUN&&RES.on&&!titleOn) showNewFriend(f.id);
  }
  showResult=(function(_sr){ return function(){
    const r=_sr.apply(this,arguments);
    if(pendingFriend) friendTimer=setTimeout(presentFriend,1400);
    return r;
  }; })(showResult);
  // 결과 연출을 건너뛰면 선택도 바로 보여 주고, 판을 떠나면 예약된 창을 취소한다.
  finishResult=(function(_finish){ return function(){
    _finish(); if(RES.on&&pendingFriend) presentFriend();
  }; })(finishResult);
  hideResult=(function(_hide){ return function(){
    clearTimeout(friendTimer); pendingFriend=null; ov.hidden=true;
    return _hide();
  }; })(hideResult);
  window.__g.finishResult=()=>finishResult();
  window.__g.showNewFriend=id=>showNewFriend(id); }

