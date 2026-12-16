// ════════ 맞을 일 늘리기: 그냥 굴러서는 못 부수는 공격수를 판마다 깔아 둔다 ════════
// 빠르게 구르면 웬만한 적은 부서진다. 그래서 위에서 떨어지는 공격(박쥐 내리꽂기, 불똥, 쿵쿵이 내려찍기),
// 날아오는 탄, 가까이 가면 터지는 폭탄을 길 위에 고르게 둔다. 피하려면 속도를 늦추거나 뛰어야 한다.
'use strict';
const DANGER_SET={1:['flyer','thrower','cannon'],2:['flyer','thrower','cannon'],3:['thrower','stomper','flyer','bomber'],
  4:['cannon','stomper','flyer','thrower'],5:['stomper','cannon','bomber','flyer','thrower']};
const DANGER_GAP={1:800,2:980,3:900,4:860,5:820};
function placeDanger(id){ let kind=''; const m=/^s(\d)(\d)$/.exec(id||''); if(!m||!LV||!LEN) return 0; const w=+m[1], first=id==='s11', set=first?['flyer','thrower']:DANGER_SET[w], gap=first?1100:DANGER_GAP[w];   // 1-1은 처음 배우는 판이라 순하게 if(!set) return 0;
  const ch=MECH.chase, busy=x=>{ if(ch&&x>ch.x0-200&&x<ch.x1+200) return true; if(rockNear(x,120,50)) return true;
    for(const p of PITS) if(x>p.a-260&&x<p.b+260) return true;
    for(const s of springs){ const d=x-s.x; if(d>-260&&d<(kind==='cannon'?1050:720)) return true; }   // 되살아난 자리 바로 앞은 비운다
    if(typeof DASH!=='undefined') for(const d of DASH) if(x>d.x-260&&x<d.x+d.w+260) return true;
    for(const k of rocks){ if(k.teach&&Math.abs(k.x-x)<500) return true;
      if(k.h<1400&&!k.plat&&!k.plank&&!k.house&&k.x>x-200&&k.x<x+1800&&gY(k.x+k.w/2)-k.y>150) return true; }   // 높은 벽 앞: 껍질이 깨지면 넘지 못한다
    if(MECH.sticky) for(const q of MECH.sticky) if(q.x!=null&&q.x>x-200&&q.x<x+1800) return true;
    for(const o of FOES) if(o.alive&&Math.abs(o.fx-x)<420) return true;
    for(const o of waxes) if(o.alive&&o.type==='soldier'&&o.kind&&Math.abs(o.x-x)<420) return true;   // 졸병 줄에 섞인 몬스터와도 겹치지 않게
    const g0=gY(x), g1=gY(x-70), g2=gY(x+70); return g0>1300||Math.abs(g1-g0)>40||Math.abs(g2-g0)>40; };
  let n=0, i=(w*7)%set.length;
  for(let x=(LV.start||0)+2400;x<(LV.exit||LEN)-1900;x+=gap){ kind=set[i%set.length]; let at=-1; for(const d of [0,120,-120,240,-240]){ if(!busy(x+d)){ at=x+d; break; } } if(at<0) continue;
    const k=set[i++%set.length];
    const o=k==='flyer'?flyer(at,200+((at*0.37)%60)):k==='stomper'?stomper(at,250):window[k](at); if(o) o.dz=true;
    n++; }
  return n; }
startLevel=(function(_s){ return function(id){ const r=_s.apply(this,arguments); try{ placeDanger(id); }catch(e){ console.warn('danger',e); } return r; }; })(startLevel);

// ───── 같은 자리에서 자꾸 지면 조금 도와준다 (마리오의 도움 블록처럼)
// 같은 구덩이에 세 번 떨어지면 구덩이 위에 꿀 발판이 떠오르고, 여섯 번이면 더 촘촘해진다.
// 같은 자리에서 세 번 맞아 지면 그 근처에 새로 깐 공격수가 물러난다.
const MERCY={pit:{},spot:{}};
startLevel=(function(_s){ return function(){ MERCY.pit={}; MERCY.spot={}; MERCY.used=false; return _s.apply(this,arguments); }; })(startLevel);
function mercyBridge(p,step){ const top=p.top-6; let n=0; for(let x=p.a+130;x<p.b-90;x+=step){ plat(x-85,top,170,{col:'#ffe08a'}); sparkle(x,top-10,3); n++; }
  /* 좁은 구덩이는 위 계산으로는 발판이 하나도 안 놓인다. 가운데에 하나를 놓는다 */
  if(!n&&!p.mercy){ const w=Math.min(170,Math.max(90,p.b-p.a-70)), x=(p.a+p.b)/2; plat(x-w/2,top,w,{col:'#ffe08a'}); sparkle(x,top-10,3); } p.mercy=true;
  if(AC){ const q=AC.currentTime; [0,4,7,12].forEach((n,i)=>bell(n+12,q+i*0.07,0.12)); } }
fallPit=(function(_f){ return function(){ const f=focus(), x=f.x; _f.apply(this,arguments);
  const i=PITS.findIndex(p=>x>p.a-80&&x<p.b+80); if(i<0) return; const n=MERCY.pit[i]=(MERCY.pit[i]||0)+1, p=PITS[i];
  if(n===3){ mercyBridge(p,520); MERCY.used=true; } else if(n===6) mercyBridge(p,260); }; })(fallPit);
function mercySpot(x,w){ const k=Math.round(x/500), n=MERCY.spot[k]=(MERCY.spot[k]||0)+(w||1); if(n<3) return; MERCY.used=true;
  for(const o of FOES) if(o.dz&&o.alive&&Math.abs(o.fx-x)<800){ o.alive=false; o.gone=true; o.nodraw=true; puff(o.x,o.y,10,'rgba(255,255,255,.8)',200,0.5,6,100); }
  // 그래도 같은 자리에서 다섯 번 넘게 지면, 그 근처 졸병 줄에 섞인 몬스터도 물러난다
  if(n>=5) for(const o of waxes) if(o.alive&&o.type==='soldier'&&o.kind&&Math.abs(o.x-x)<600){ o.alive=false; puff(o.x,o.y,10,'rgba(255,255,255,.8)',200,0.5,6,100); } }
loseFlesh=(function(_f){ return function(q){ const x=q&&q.x; const r=_f.apply(this,arguments); if(x!=null) mercySpot(x); return r; }; })(loseFlesh);
// 실제로 금이 늘었거나 껍질이 깨졌을 때만 센다(무적 시간 중 닿은 것은 세지 않는다). 도움을 받은 판은 기록에 표시한다.
hurtShell=(function(_h){ return function(){ const c0=ball.cracks, s0=state, x=ball.x; const r=_h.apply(this,arguments); if(s0==='shell'&&(ball.cracks>c0||state!==s0)) mercySpot(x,0.75); return r; }; })(hurtShell);
