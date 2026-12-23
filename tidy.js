// ════════ 판을 다 차린 뒤 마지막 정리 ════════
// "깨지지도 않고 지나가지도 못하는" 자리가 생기지 않게, 판이 시작될 때 한 번 훑는다.
// 1) 같은 자리에 겹쳐 놓인 똑같은 왁스는 하나만 남긴다(하나를 깨도 똑같은 것이 남아 안 깨진 것처럼 보인다).
// 2) 끈적이 벽을 타고 오르는 길(벽 바로 옆)에 떠 있는 왁스나 서 있는 병사는 벽에서 떼어 놓는다.
//    껍질이 없는 속살은 왁스를 깰 수 없어서, 벽 옆에 왁스가 있으면 오르다 막힌다.
// 3) 자동으로 놓인 것(꿀 왁스 방울, 추가 공격수)이 바위 속에 들어가 있으면 치운다. 손으로 놓은 것은 박자 문처럼 움직이는 바위와 잠깐 겹칠 수 있어 건드리지 않는다.
'use strict';
// 밀어낸 자리가 달리기 발판 위면 안 된다(발판은 비어 있어야 한다)
function tidyOnPad(nx,hw){ return typeof DASH!=='undefined'&&DASH.some(p=>nx+hw>p.x-20&&nx-hw<p.x+p.w+20); }
const TIDY={log:[]};
function tidyRemove(o){ let i=waxes.indexOf(o); if(i>=0) waxes.splice(i,1); if(typeof FOES!=='undefined'){ i=FOES.indexOf(o); if(i>=0) FOES.splice(i,1); }
  for(const k in MECH){ const a=MECH[k]; if(Array.isArray(a)){ i=a.indexOf(o); if(i>=0) a.splice(i,1); } } }
function tidyInRock(o){ return rocks.find(k=>!k.plat&&!k.plank&&o.x>k.x+4&&o.x<k.x+k.w-4&&o.y>k.y+4&&o.y<k.y+k.h-4); }
function tidyMove(o,nx){ const dy=gY(nx)-gY(o.x); o.x=nx; o.y+=dy; if(o.x0!=null) o.x0=nx; if(o.y0!=null) o.y0+=dy; if(o.fx!=null) o.fx=nx; }
function tidyLevel(){ TIDY.log=[]; if(!LV) return;
  // 1) 겹친 것
  const seen=new Set(); for(const o of waxes.slice()){ if(!o.alive||o.boss) continue; const key=o.type+'|'+(o.kind||'')+'|'+Math.round(o.x/2)+'|'+Math.round(o.y/2); if(seen.has(key)){ tidyRemove(o); TIDY.log.push('dup '+key); } else seen.add(key); }
  // 1-1) 종류가 다른 병사 둘이 한 자리에 겹쳐 서 있으면 하나를 옆으로 옮긴다
  { const S=waxes.filter(o=>o.alive&&o.type==='soldier'&&!o.boss); for(let i=0;i<S.length;i++) for(let j=i+1;j<S.length;j++){ const a=S[i], b=S[j]; if(Math.abs(a.x-b.x)>12||Math.abs(a.y-b.y)>12) continue; const o=b.kind?b:a;
      for(const nx of [o.x+220,o.x-220,o.x+330,o.x-330]){ if(nx<LV.start+200||nx>LEN-300) continue; if((typeof PITS!=='undefined'&&PITS.some(p=>nx>p.a-60&&nx<p.b+60))||rockNear(nx,60,50)||waxes.some(w=>w!==o&&w.alive&&Math.abs(w.x-nx)<70&&Math.abs(w.y-o.y)<90)) continue; tidyMove(o,nx); TIDY.log.push('split overlapping soldiers at '+(a.x|0)); break; } } }
  // 2) 끈적이 벽 옆
  for(const k of MECH.sticky){ for(const s of [-1,1]){ const face=s<0?k.x:k.x+k.w;
      // 이쪽이 오르는 쪽인가(반대쪽은 보통 고원 바위가 붙어 있다)
      if(rocks.some(q=>q!==k&&!q.plat&&!q.plank&&!q.sticky&&q.h>100&&q.y<k.y+40&&(s<0?(q.x+q.w>face-200&&q.x<face):(q.x<face+200&&q.x+q.w>face)))) continue;
      for(const o of waxes.slice()){ if(!o.alive||o.boss||o.type==='plate') continue; const hw=o.round?o.r:(o.w||0)/2, hh=o.round?o.r:(o.h||0)/2;
        const d=s<0?face-(o.x+hw):(o.x-hw)-face, need=o.float?170:240; if(d<-10||d>=need) continue; if(o.y+hh<k.y-210||o.y-hh>k.y+k.h) continue; if(tidyInRock(o)) continue;
        let moved=false; for(const extra of [0,110,220,330]){ const nx=s<0?face-need-extra-hw:face+need+extra+hw; if(nx<LV.start+150||nx>LEN-300) continue;
          const pit=typeof PITS!=='undefined'&&PITS.some(p=>nx>p.a-40&&nx<p.b+40), dy=gY(nx)-gY(o.x);
          if(pit||rockNear(nx,o.float?gY(o.x)-o.y:60,hw+20)||waxes.some(w=>w!==o&&w.alive&&Math.abs(w.x-nx)<hw+30&&Math.abs(w.y-(o.y+dy))<hh+30)||returnSpots().some(sp=>Math.abs(sp.x-nx)<hw+40&&!o.float)||(!o.float&&tidyOnPad(nx,hw))) continue;
          tidyMove(o,nx); TIDY.log.push('moved '+o.type+' from wall '+(k.x|0)); moved=true; break; }
        if(!moved&&(o.type==='ibox'||o.dz)){ tidyRemove(o); TIDY.log.push('removed '+o.type+' by wall '+(k.x|0)); } } } }
  // 2-1) 갇힌 친구(새장) 자리에 겹쳐 선 병사는 옆으로 비킨다
  for(const c of waxes){ if(!c.alive||c.type!=='cage') continue; for(const o of waxes.slice()){ if(!o.alive||o.type!=='soldier'||o.boss||Math.abs(o.x-c.x)>90||Math.abs(o.y-c.y)>110) continue;
      let done=false; for(const nx of [c.x-230,c.x+230,c.x-330,c.x+330]){ if(nx<LV.start+200||nx>LEN-300) continue; if((typeof PITS!=='undefined'&&PITS.some(p=>nx>p.a-60&&nx<p.b+60))||rockNear(nx,60,50)||waxes.some(w=>w!==o&&w.alive&&Math.abs(w.x-nx)<70&&Math.abs(w.y-o.y)<90)) continue; tidyMove(o,nx); TIDY.log.push('moved soldier off a cage at '+(c.x|0)); done=true; break; }
      if(!done&&o.dz){ tidyRemove(o); TIDY.log.push('removed soldier on a cage at '+(c.x|0)); } } }
  // 3) 바위 속에 놓인 자동 배치물
  for(const o of waxes.slice()){ if(!o.alive||!(o.type==='ibox'||o.dz)) continue; if(tidyInRock(o)){ tidyRemove(o); TIDY.log.push('removed '+o.type+' inside rock'); } }
}
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); try{ tidyLevel(); }catch(e){ console.warn('tidy',e); } return r; }; })(startLevel);
