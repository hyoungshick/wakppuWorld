// ════════ 맞을 일 늘리기: 그냥 굴러서는 못 부수는 공격수를 판마다 깔아 둔다 ════════
// 빠르게 구르면 웬만한 적은 부서진다. 그래서 위에서 떨어지는 공격(박쥐 내리꽂기, 불똥, 쿵쿵이 내려찍기),
// 날아오는 탄, 가까이 가면 터지는 폭탄을 길 위에 고르게 둔다. 피하려면 속도를 늦추거나 뛰어야 한다.
'use strict';
const DANGER_SET={1:['flyer','thrower'],2:['flyer','thrower','cannon'],3:['thrower','stomper','flyer','bomber'],
  4:['cannon','stomper','flyer','thrower'],5:['stomper','cannon','bomber','flyer','thrower']};
const DANGER_GAP={1:1100,2:980,3:900,4:860,5:820};
function placeDanger(id){ let kind=''; const m=/^s(\d)(\d)$/.exec(id||''); if(!m||!LV||!LEN) return 0; const w=+m[1], set=DANGER_SET[w], gap=DANGER_GAP[w]; if(!set) return 0;
  const ch=MECH.chase, busy=x=>{ if(ch&&x>ch.x0-200&&x<ch.x1+200) return true;
    for(const p of PITS) if(x>p.a-260&&x<p.b+260) return true;
    for(const s of springs){ const d=x-s.x; if(d>-260&&d<(kind==='cannon'?1050:720)) return true; }   // 되살아난 자리 바로 앞은 비운다
    if(typeof DASH!=='undefined') for(const d of DASH) if(x>d.x-260&&x<d.x+d.w+260) return true;
    for(const k of rocks){ if(k.teach&&Math.abs(k.x-x)<500) return true;
      if(k.h<1400&&!k.plat&&!k.plank&&!k.house&&k.x>x-200&&k.x<x+1800&&gY(k.x+k.w/2)-k.y>150) return true; }   // 높은 벽 앞: 껍질이 깨지면 넘지 못한다
    if(MECH.sticky) for(const q of MECH.sticky) if(q.x!=null&&q.x>x-200&&q.x<x+1800) return true;
    for(const o of FOES) if(o.alive&&Math.abs(o.fx-x)<240) return true;
    const g0=gY(x), g1=gY(x-70), g2=gY(x+70); return g0>1300||Math.abs(g1-g0)>40||Math.abs(g2-g0)>40; };
  let n=0, i=(w*7)%set.length;
  for(let x=(LV.start||0)+1500;x<LEN-900;x+=gap){ kind=set[i%set.length]; let at=-1; for(const d of [0,120,-120,240,-240]){ if(!busy(x+d)){ at=x+d; break; } } if(at<0) continue;
    const k=set[i++%set.length];
    if(k==='flyer') flyer(at,200+((at*0.37)%60)); else if(k==='stomper') stomper(at,250); else window[k](at);
    n++; }
  return n; }
startLevel=(function(_s){ return function(id){ const r=_s.apply(this,arguments); try{ placeDanger(id); }catch(e){ console.warn('danger',e); } return r; }; })(startLevel);
