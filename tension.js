// ════════ 긴장의 결: 경쾌하게 달리되, 아무 일도 없는 길이 길게 이어지지 않게 ════════
// 잰 것(봇이 뛴 한 판에서 맞은 횟수, 겉왁스가 막은 것 포함): 월드 1이 1.75번인데 월드 2~4는 0.5~0.8번이었다. 갈수록 오히려 한가해졌다.
// 껍질을 약하게 하는 대신, 월드 2부터 적이 뜸한 긴 길에만 때를 맞춰 넘는 적을 한 무리씩 둔다. 총을 쏘는 적은 쓰지 않는다.
//  - 한 무리는 하나나 둘. 앞의 것이 신호를 보내고(쿵쿵이는 흔들리고, 굴림이는 뒤로 감는다) 뛰거나 멈춰서 넘는다
//  - 되살아나는 자리, 구덩이, 높은 벽, 낮은 틈, 추격 구간, 달리기 발판 앞은 비워 둔다
'use strict';
installTwists();   // twists.js: 판 전용 장면의 움직임과 그림을 이어 붙인다
const QUIET={2:1900,3:1250,4:1300,5:2200}, DUO={2:[['spiky'],['hopper'],['snail'],['flyer']],3:[['stomper'],['spiky'],['hopper'],['roller']],4:[['stomper'],['spiky'],['flyer'],['hopper']],5:[['stomper'],['guard'],['spiky'],['guard']]};
const inToy=x=>typeof TOY!=='undefined'&&TOY.on&&x>TOY.on.x0-140&&x<TOY.on.x1+140;   // 길가 놀이터는 쉬는 곳이다
function calmSpot(x){ if(inToy(x)||onPuffWay(x-60,x+60)) return false; const ch=MECH.chase; if(ch&&x>ch.x0-300&&x<ch.x1+400) return false; if(rockNear(x,130,60)||zoneType(x)==='slow') return false;
  for(const p of PITS) if(x>p.a-650&&x<p.b+500) return false; for(const C of COLL) if(x>C.a-400&&x<C.b+300) return false;
  for(const s of returnSpots()){ const d=x-s.x; if(d>-240&&d<560) return false; }
  if(LV.M&&LV.M.trap&&Math.abs(x-LV.M.trap)<900) return false;
  if(typeof DASH!=='undefined') for(const q of DASH) if(x>q.x-300&&x<q.x+q.w+420) return false;
  for(const k of rocks){ if((k.teach||k.gate||k.pan)&&Math.abs(k.x-x)<500) return false; if(k.low&&x>k.x-260&&x<k.x+k.w+1100) return false;
    if(k.h<1400&&!k.plat&&!k.plank&&!k.house&&k.x>x-220&&k.x<x+800&&gY(k.x+k.w/2)-k.y>150) return false; }
  for(const q of MECH.sticky) if(q.x>x-220&&q.x<x+800) return false; for(const s of MECH.scales) if(Math.abs(s.x-x)<500) return false; for(const q of MECH.launchers) if(Math.abs(q.x-x)<350) return false;
  for(const o of waxes) if(o.alive&&(o.type==='soldier'?Math.abs(o.x-x)<500:!o.float&&o.type!=='plate'&&Math.abs(o.x-x)<95)) return false;
  const g=gY(x); return g<1300&&Math.abs(gY(x-80)-g)<74&&Math.abs(gY(x+80)-g)<74; }
// 2-1은 껍질을 벗고 벽을 타는 판이라 말랑이로 다니는 길이 길다. 거기에는 더 두지 않는다
function fillQuiet(id){ const m=/^s(\d)(\d)$/.exec(id||''); if(!m||!QUIET[+m[1]]||id==='s21'||!LV||!LV.exit) return 0; const w=+m[1], G0=QUIET[w], R=rngOf('quiet'+id); let n=0, i=+m[2];
  const xs=[(LV.start||0)+1500,...waxes.filter(o=>o.alive&&o.type==='soldier').map(o=>o.x).sort((a,b)=>a-b),LV.exit-1100];
  for(let q=0;q+1<xs.length;q++){ const a=xs[q], b=xs[q+1]; if(b-a<G0*1.35) continue; const k=Math.min(6,Math.floor((b-a)/G0));
    for(let j=1;j<=k;j++){ const want=a+(b-a)*j/(k+1); let at=null; for(let d=0;d<=G0*0.5&&at==null;d+=60) for(const s of [1,-1]) if(calmSpot(want+s*d)){ at=want+s*d; break; } if(at==null) continue;
      const set=DUO[w][(i++)%DUO[w].length]; set.forEach((kind,h)=>{ const x=at+h*(330+R()*70); if(h&&!calmSpotLoose(x)) return; const o=kind==='flyer'?flyer(x,210+R()*50):kind==='stomper'?stomper(x,250):makeFoe(kind,x); if(o){ o.dz=true; o.quiet=true; n++; } }); } }
  return n; }
function calmSpotLoose(x){ return !inToy(x)&&!rockNear(x,130,60)&&!PITS.some(p=>x>p.a-300&&x<p.b+300)&&!returnSpots().some(s=>x-s.x>-200&&x-s.x<420)&&Math.abs(gY(x-70)-gY(x+70))<60; }
startLevel=(function(_s){ return function(id){ const r=_s.apply(this,arguments); try{ if(fillQuiet(id)) assistSprings(); }catch(e){ console.warn('tension',e); } return r; }; })(startLevel);
