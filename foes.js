// ════════ 악당들: 월드마다 생김새와 움직임이 다른 왁스 병사 ════════
// 여기에는 움직임과 생김새만 있다. 부딪혔을 때 누가 이기는지는 모든 몬스터가 똑같이 leap.js의 foeMeet 하나로 정한다
'use strict';
let FOES=[];
const FOEINFO={
  grunt:{col:'#eee3d1',name:{en:'Wax Grunt',ko:'굳덩이'}},
  hopper:{col:'#f6dccb',name:{en:'Hop Drip',ko:'통통 촛농'}},
  snail:{col:'#e8dcc4',name:{en:'Wax Snail',ko:'왁스 달팽이'}},
  roller:{col:'#dfe6f6',name:{en:'Marble Roller',ko:'구슬 굴림이'}},
  flyer:{col:'#fbe4ee',name:{en:'Fluff Bat',ko:'솜털 박쥐'}},
  stomper:{col:'#e9e1fb',name:{en:'Keycap Thumper',ko:'키캡 쿵쿵이'}},
  guard:{col:'#e6dcf6',name:{en:'Beat Guard',ko:'박자 경비'}} };
function foe(kind,x,extra){ const o=soldier(x,Object.assign({range:0,col:FOEINFO[kind].col},extra||{})); o.prange=o.range; o.range=0; o.kind=kind; o.nodraw=true; o.fx=x; o.t=rnd(0,2); o.dir=-1; o.phs='idle'; o.yy=0; FOES.push(o); return o; }
function foeHurt(o,b,h){ solid(b,h,0.5); b.vx=(Math.sign(b.x-o.x)||1)*380; b.vy=-420; o.pop=1.15; if(b.inv<=0) hurtShell(Math.sign(b.x-o.x)||1,b.x-h.nx*b.r,b.y-h.ny*b.r); return 'done'; }

// 1 통통 촛농: 제자리에서 통통 뛴다
function hopper(x,extra){ const o=foe('hopper',x,extra); return o; }
// 2 왁스 달팽이: 천천히 기어 다닌다
function snail(x,extra){ const o=foe('snail',x,Object.assign({range:160},extra||{})); o.dir=-1;
  return o; }
// 3 구슬 굴림이: 가까이 오면 굴러서 달려든다. 벽이나 언덕, 구덩이 끝에 닿으면 어지러워한다
function roller(x,extra){ const o=foe('roller',x,extra); o.spin=0;
  return o; }
// 4 솜털 박쥐: 공중에서 흔들리다 아래로 덮친다
function flyer(x,up,extra){ const o=foe('flyer',x,extra); o.up=up||210; o.float=false;
  return o; }
// 5 키캡 쿵쿵이: 위에 떠 있다가 밑에 오면 쿵 내려찍는다
function stomper(x,up,extra){ const o=foe('stomper',x,Object.assign({r:44},extra||{})); o.up=up||250; o.yy=o.up; o.phs='up';
  return o; }
// 6 박자 경비: 박자에 맞춰 방패를 올렸다 내린다
function guard(x,extra){ const o=foe('guard',x,extra); o.shield=1;
  return o; }

function stepFoes(dt){ const f=focus(), fx=f.x;
  for(const o of FOES){ if(!o.alive){ if(o.kind!=='grunt'){ o.x0=o.fx; o.phs=o.kind==='stomper'?'up':'idle'; } continue; } o.t+=dt; const gy=gY(o.x);
    if(o.kind==='hopper'){ const P=1.25, q=0.6875/P, u=((o.t+o.ph)%P)/P, air=u<q?Math.sin(u/q*Math.PI):0; const was=o.yy; o.yy=air*150; if(was>8&&o.yy<=8){ o.pop=1.22; if(Math.abs(o.x-fx)<700) sndThud(0.25); puff(o.x,gy,3,'rgba(255,248,236,.7)',60,0.3,4,100); } if(was<=1&&o.yy>1) o.pop=0.82;
      o.y=gy-o.r-o.yy; o.dir=Math.sign(fx-o.x)||-1; }
    else if(o.kind==='snail'){ o.x+=o.dir*26*dt; if(Math.abs(o.x-o.fx)>o.prange){ o.x=o.fx+Math.sign(o.x-o.fx)*o.prange; o.dir*=-1; } o.y=gY(o.x)-o.r; }
    else if(o.kind==='grunt'){ o.y=gy-o.r; }
    else if(o.kind==='roller'){ if(o.phs==='idle'){ o.x+=(o.fx-o.x)*Math.min(1,dt*2); if(Math.abs(fx-o.x)<620&&Math.abs(f.y-o.y)<260){ o.phs='wind'; o.t=0; o.dir=Math.sign(fx-o.x)||-1; } }
      else if(o.phs==='wind'){ o.spin-=o.dir*dt*6; if(o.t>0.45){ o.phs='roll'; o.t=0; o.v=0; } }
      else if(o.phs==='roll'){ o.v=Math.min(420,(o.v||0)+900*dt); const nx=o.x+o.dir*o.v*dt, slope=gY(nx)-gY(o.x); let hit=slope<-o.v*dt*1.4; for(const k of rocks){ if(!k.low&&k.h<1400&&nx+o.r>k.x&&nx-o.r<k.x+k.w&&gY(nx)-o.r>k.y) hit=true; }
        if(hit||o.t>2.6){ o.phs='dizzy'; o.t=0; o.pop=1.2; sndThud(0.5); shake=Math.max(shake,3); } else { o.x=nx; o.spin+=o.dir*o.v*dt/o.r; } }
      else if(o.phs==='dizzy'){ if(o.t>1.8){ o.phs='back'; o.t=0; } }
      else if(o.phs==='back'){ o.x+=(o.fx-o.x)*Math.min(1,dt*1.2); o.spin-=Math.sign(o.fx-o.x)*dt*4; if(Math.abs(o.x-o.fx)<10){ o.phs='idle'; } }
      o.y=gY(o.x)-o.r; }
    else if(o.kind==='flyer'){ const base=gY(o.fx)-o.up;
      if(o.phs==='idle'){ o.x=o.fx+Math.sin(o.t*1.1+o.ph)*70; o.y=base+Math.sin(o.t*2.3)*14; if(Math.abs(fx+(f.vx||0)*0.4-o.x)<(gY(fx)-f.y>150?300:190)&&(f.y>o.y+60||gY(fx)-f.y>150&&f.y>o.y-260)&&o.t>(o.sky?0.4:1.2)){ o.phs='dive'; o.t=0; o.tx=fx+(f.vx||0)*0.45; const hi=landY(fx)-f.y>150; o.ty=hi?clamp(f.y+(f.vy||0)*0.25+300*0.25*0.25,base-240,landY(fx)-o.r):landY(o.tx)-o.r; o.y0d=o.y;   /* 내려갈 자리의 높이는 덮치기 시작할 때 한 번만 정한다 */ } }
      else if(o.phs==='dive'){ const k=Math.min(1,o.t/0.5); o.x+=(o.tx-o.x)*Math.min(1,dt*4); { const y0=o.y0d; const to=y0+(o.ty-y0)*Math.sin(k*Math.PI*0.5); o.y=Math.min(to,landY(o.x)-o.r); }   /* 공중에 떠 있는 상대는 그 높이로 덮친다 */ if(o.t>0.55){ o.phs='rise'; o.t=0; o.rx=o.x; o.ry=o.y; } }
      // 되오르기: 떠난 자리(rx, ry)에서 맴도는 자리까지 시간으로 정한다. 지금 y에 조금씩 더하면, 병사를 땅에 붙이는 규칙(stepWax)이 매번 지워서 바닥에 있다가 순간이동했다
      else if(o.phs==='rise'){ const k=Math.min(1,o.t/1.15), e=k*k*(3-2*k); o.x=o.rx+(o.fx+Math.sin(o.ph)*70-o.rx)*e; o.y=o.ry+(base-o.ry)*e; if(k>=1){ o.phs='idle'; o.t=0; } } }
    else if(o.kind==='stomper'){ const top=o.up;
      if(o.phs==='up'){ o.yy+=(top-o.yy)*Math.min(1,dt*3); if(Math.abs(fx+(f.vx||0)*0.42-o.x)<110&&o.t>0.8){ o.phs='warn'; o.t=0; } }
      else if(o.phs==='warn'){ if(o.t>0.38){ o.phs='slam'; o.t=0; o.vy2=0; } }
      else if(o.phs==='slam'){ o.vy2=(o.vy2||0)+3600*dt; o.yy-=o.vy2*dt; if(o.yy<=0){ o.yy=0; o.phs='down'; o.t=0; o.pop=1.25; shake=Math.max(shake,6); sndThud(0.9); vib(18); puff(o.x,gy,10,'rgba(245,240,255,.85)',220,0.4,6,200); } }
      else if(o.phs==='down'){ if(o.t>1.3){ o.phs='up'; o.t=0; } }
      o.x=o.fx; o.y=gy-o.r-o.yy; }
    else if(o.kind==='guard'){ o.dir=Math.sign(fx-o.x)||-1; const bp=beatNow(), up=Math.floor(bp)%2===0; o.shield+=((up?1:0)-o.shield)*Math.min(1,dt*14); o.y=gy-o.r; } } }
// 스스로 움직이는 적은 한 프레임의 움직임이 모두 끝난 자리를 제자리(x0)로 삼는다. 움직이는 단계를 더 붙이면 반드시 그 뒤에 불러야 한다(먼저 부르면 매 프레임 제자리로 되돌려져 걷지 못한다).
// 굳덩이는 stepWax가 x0 둘레로 순찰시킨다. x0을 건드리면 이동이 쌓여 멀리 달아난다
function foeSettle(){ for(const o of FOES) if(o.alive&&o.kind!=='grunt') o.x0=o.x; }

{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); stepFoes(dt); }; }

// ───────── 그리기
// 적의 성격: 종류마다 평소 표정과 플레이어를 봤을 때의 반응이 다르다. 모두 왁스에 조종당하는 중이라 눈에 빛이 없다.
//  굳덩이 병사: 멍하니 행진하다가 발견하면 '!' 하고 화낸다     깡충이: 늘 들떠서 히죽       달팽이: 꾸벅꾸벅 졸다가 가까이 오면 짜증
//  데굴이: 구를 때 신나고 감길 때 벼르고, 부딪히면 어질어질    날개: 얄밉게 웃다가 내리꽂을 때 신남
//  쿵쿵이: 위에서 내려다보며 거만, 내리찍기 전 부들부들 화냄    방패병: 턱 들고 거만하다가 발견하면 화냄
function foeNear(o){ const f=focus(); return Math.abs(f.x-o.x)<330&&Math.abs(f.y-o.y)<260; }
function drawCracksOf(o){ if(!o.cr||!o.cr.length) return; ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=2; for(const l of o.cr){ ctx.beginPath(); ctx.moveTo(l[0][0],l[0][1]); for(let i=1;i<l.length;i++) ctx.lineTo(l[i][0],l[i][1]); ctx.stroke(); } }
// 성격 소품: 발견했을 때 '!', 조는 달팽이의 'z', 부들부들 쿵쿵이의 김, 들뜬 깡충이의 땀방울
function drawFoeHabit(o){ const r=o.r; ctx.save(); ctx.translate(o.x,o.y);
  const head=o.kind==='stomper'?-r*1.25:o.kind==='snail'?-r*0.9:-r*(o.kind==='guard'||o.kind==='grunt'?1.35:1.25);
  if(o.alertT&&T-o.alertT<0.75&&o.kind!=='hopper'&&o.kind!=='snail'){ const k=(T-o.alertT)/0.75, s=1+0.5*Math.max(0,1-k*4); ctx.translate(0,head-10-6*Math.min(1,k*3)); ctx.scale(s,s); ctx.globalAlpha=k>0.75?(1-k)*4:1;
    ctx.fillStyle='#ff6b6b'; ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.font='900 26px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.strokeText('!',0,0); ctx.fillText('!',0,0); ctx.restore(); return; }
  if(o.kind==='snail'&&!foeNear(o)){ ctx.fillStyle='rgba(120,110,150,.7)'; ctx.font='800 14px system-ui'; ctx.textAlign='center'; for(let i=0;i<2;i++){ const k=((T*0.5+i*0.5+o.ph)%1); ctx.globalAlpha=Math.sin(k*Math.PI); ctx.fillText('z',(o.dir<0?-1:1)*r*1.2+k*14,head-k*22); } }
  if(o.kind==='stomper'&&o.phs==='warn'){ for(let i=0;i<3;i++){ const k=((T*2+i/3)%1), s=i%2?1:-1; ctx.globalAlpha=0.7*(1-k); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(s*r*(0.7+k*0.4),-r*1.05-k*26,5+k*8,0,TAU); ctx.fill(); } }
  if(o.kind==='hopper'&&Math.sin(T*2+o.ph)>0.4){ ctx.fillStyle='rgba(150,200,255,.85)'; ctx.beginPath(); const x=r*0.75, y=-r*0.75+((T*1.5+o.ph)%1)*6; ctx.moveTo(x,y-6); ctx.quadraticCurveTo(x+5,y+2,x,y+4); ctx.quadraticCurveTo(x-5,y+2,x,y-6); ctx.fill(); }
  ctx.restore(); }
{ const _mf=drawMechFront; drawMechFront=function(x0,x1){ _mf(x0,x1); for(const o of waxes) if(o.alive&&o.type==='soldier'&&o.x>x0-100&&o.x<x1+100) drawFoeHabit(o); }; }
{ const _mf=drawMechFront; drawMechFront=function(x0,x1){ for(const o of FOES){ if(o.alive&&o.x>x0-200&&o.x<x1+200) drawFoe(o); } _mf(x0,x1); }; }

// 평범한 병사도 투구를 쓴 굳덩이로 그린다(심지 병사와 서리 병사는 제 모습대로)
function adoptGrunts(){ for(const o of waxes){ if(o.type==='soldier'&&!o.kind&&!o.wick&&!o.frost&&!o.boss&&!o.hero){ o.kind='grunt'; o.nodraw=true; o.dir=-1; FOES.push(o); } } }
// 월드마다 병사 몇은 그 월드의 새 악당으로 바꿔 세운다
const WFOES=[null,['hopper'],['snail','hopper'],['roller'],['flyer','snail'],['stomper','guard']];
{ const _ll=loadLevel; loadLevel=function(id){ FOES=[]; _ll(id); const L=LEVELS[id]; if(L&&!L.boss&&id!=='s11'&&(id!=='play'&&id!=='tut')&&!(MECH.chase&&MECH.chase.kind)) mixFoes(L.world,id); adoptGrunts(); }; }
