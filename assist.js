// ════════ 도움: 같은 곳에서 거듭 막히면 조금씩 너그러워진다 ════════
// 추격 판: 붙잡힐 때마다 쫓아오는 것이 15%씩 느려진다(최대 78%까지). 새 샘을 지나면 원래 빠르기로 돌아간다.
{ const _sc=stepChase; stepChase=function(dt){ const c=MECH.chase; if(!c||!c.mercy) return _sc(dt);
    const k=Math.max(0.22,1-0.15*c.mercy), v=c.v, vm=c.vmax, a=c.acc, cp=c.cp; c.v*=k; c.vmax*=k; c.acc*=k;
    try{ _sc(dt); /* 여섯 번 넘게 붙잡혔으면, 다시 출발해 충분히 벗어날 때까지는 덮치지 않고 뒤에서 기다린다 */ if(c.mercy>=6&&c.kind!=='rise'&&focus().x<c.cp+900) c.front=Math.min(c.front,c.cp-420); } finally { c.v=v; c.vmax=vm; c.acc=a; } if(c.cp!==cp) c.mercy=0; }; }
{ const _ca=caught; caught=function(){ const c=MECH.chase; if(c) c.mercy=(c.mercy||0)+1; return _ca.apply(this,arguments); }; }
// 껍질 없이는 못 지나는 두꺼운 왁스 앞에서 샘이 너무 멀면(2500 이상, 바로 앞에 촛농이나 몬스터가 있으면 1400 이상) 그 앞에 샘을 하나 둔다.
// 맞아서 말랑이가 된 채 거기까지 가면, 수천 걸음을 되돌아가지 않고 바로 앞에서 다시 껍질을 쓸 수 있다.
// 이 샘은 말랑이에게 껍질만 씌워 준다. 금 간 껍질을 고치지 않고, 다시 시작하는 자리도 되지 않는다(난이도는 그대로).
function assistSprings(){ if(!LV||LV.boss||!/^s\d\d$/.test(LV.id)) return 0; let n=0;
  const busy=x=>rocks.some(k=>x>k.x-160&&x<k.x+(k.w||0)+160)||waxes.some(o=>o.alive&&!o.float&&o.type!=='drip'&&Math.abs(o.x-x)<170)||springs.some(s=>Math.abs(s.x-x)<300)||(typeof DASH!=='undefined'&&DASH.some(d=>Math.abs(d.x-x)<200))||Math.abs(gY(x-40)-gY(x+40))>30||rocks.some(k=>k.low&&k.x-x>-120&&k.x-x<700);   // 낮은 틈 바로 앞은 안 된다: 껍질을 깨고 지나려는데 다시 씌우면 갇힌다
  const blockers=waxes.filter(o=>o.alive&&!o.float&&!o.boss&&o.type!=='soldier'&&((o.type==='thick'||o.hard||o.thr>=300)&&(o.h||0)>=70||gY(o.x)-(o.y-(o.h||0)/2)>90)).sort((a,b)=>a.x-b.x);
  for(const o of blockers){ const back=springs.filter(s=>s.x<o.x).reduce((m,s)=>Math.max(m,s.x),-1e9); const risky=MECH.drips.some(d=>d.x<o.x&&o.x-d.x<900)||waxes.some(q=>q.alive&&q.type==='soldier'&&Math.abs(o.x-q.x)<900); if(o.x-back<(risky?1400:2500)) continue;
    for(let x=o.x-450;x>o.x-1400;x-=50){ if(!busy(x)){ spring(x,{rescue:true}); n++; break; } } }
  // 낮은 틈(말랑이로 지나는 곳)을 나오자마자 껍질이 있어야 깨지는 것이 있으면, 그 사이에 구조 샘을 둔다
  for(const k of rocks.filter(k=>k.low)){ const o=blockers.find(o=>o.x>k.x&&o.x-k.x<1500); if(!o||springs.some(s=>s.x>k.x&&s.x<o.x)) continue;
    for(let x=k.x+(k.w||0)+160;x<o.x-180;x+=40){ if(!busy(x)){ spring(x,{rescue:true}); n++; break; } } }
  return n; }
// 샘 간격: 판 조각마다 제 샘을 하나씩 들고 와서 샘이 수백 걸음마다 늘어서던 것을 정리한다.
// 샘은 껍질을 고치는 곳이라 드물어야 반갑다. 하지만 다시 시작하는 자리까지 드물어지면 같은 구간을 되풀이하게 된다.
// 그래서 치운 샘의 자리는 RETRY.marks에 남기고, 지나가면 깃발이 꽂힌다(retry.js). 고치는 일과 돌아오는 자리는 따로다. 보통 샘은 앞 샘과 SPRING_GAP 이상 떨어진 것만 남긴다.
// 남기는 것: 판을 만든 사람이 일부러 둔 샘(구조 샘, 동료 샘, 높은 곳의 샘, keep 표시). 정리한 뒤 assistSprings가
// 껍질 없이는 못 지나는 곳 앞에 꼭 필요한 구조 샘만 다시 채운다(그래서 막히는 곳은 생기지 않는다).
const SPRING_GAP=2800;
function thinSprings(){ RETRY.marks=[]; if(!LV||LV.boss||!/^s\d\d$/.test(LV.id)) return 0; const fixed=s=>s.rescue||s.comp||s.keep||s.y!==undefined;
  const list=springs.slice().sort((a,b)=>a.x-b.x), keep=[]; let last=-1e9;
  for(const s of list){ if(fixed(s)||s.x-last>=SPRING_GAP||!keep.length){ keep.push(s); last=s.x; } }
  RETRY.marks=list.filter(s=>!keep.includes(s)).map(s=>s.x);
  const cut=springs.length-keep.length; springs.length=0; springs.push(...keep); return cut; }
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); assistSprings(); }; }
