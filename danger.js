// ════════ 맞을 일 늘리기: 그냥 굴러서는 못 부수는 공격수를 판마다 깔아 둔다 ════════
// 빠르게 구르면 웬만한 적은 부서진다. 그래서 위에서 떨어지는 공격(박쥐 내리꽂기, 불똥, 쿵쿵이 내려찍기),
// 날아오는 탄, 가까이 가면 터지는 폭탄을 길 위에 고르게 둔다. 피하려면 속도를 늦추거나 뛰어야 한다.
'use strict';
const DANGER_SET={1:['hopper','flyer','thrower','grunt'],2:['snail','thrower','flyer','cannon','hopper'],3:['stomper','thrower','roller','bomber','flyer','cannon'],
  4:['stomper','flyer','snail','cannon','spiky'],5:['stomper','bomber','spiky','flyer','cannon']};
// 총을 쏘는 적은 한 판에 몇 명만. 총알이 여기저기서 날아오면 굴러가는 재미가 끊긴다.
// 어디서 온 적이든(판에 적어 둔 것, 섞어 넣은 것, 새로 깐 것) 이 규칙 하나를 지난다: 서로 shotGap(leap.js 난이도 표의 shot) 안에는 두지 않고, 판 길이에 맞춘 수를 넘지 않는다.
const SHOOTS={cannon:1,thrower:1}, shotGap=()=>hard().shot, CALM={1:['grunt','hopper'],2:['snail','hopper'],3:['roller','grunt'],4:['snail','grunt'],5:['guard','grunt']};
const shooters=()=>FOES.filter(o=>o.alive&&!o.gone&&SHOOTS[o.kind]);
const shotMax=()=>LV.id==='s11'?0:Math.max(1,Math.floor(LEN/hard().shot*0.8));
const shotRoom=x=>{ const S=shooters(); return S.length<shotMax()&&S.every(o=>Math.abs(o.fx-x)>=shotGap()); };
function thinShooters(w){ const all=shooters().sort((a,b)=>a.fx-b.fx), keep=[], max=shotMax(); let n=0;
  for(const o of all){ const last=keep[keep.length-1]; if(o.keep||(keep.length<max&&(!last||o.fx-last.fx>=shotGap()))){ keep.push(o); continue; }
    const x=o.fx, c=CALM[w]||CALM[1]; o.alive=false; o.nodraw=true; o.gone=true; for(const A of [waxes,FOES]){ const i=A.indexOf(o); if(i>=0) A.splice(i,1); } makeFoe(c[n++%c.length],x); }
  return n; }
const DANGER_GAP={1:1150,2:1300,3:1220,4:1180,5:1120};   // 맞을 일은 있되 숨 돌릴 틈이 있게
function placeDanger(id){ let kind=''; const m=/^s(\d)(\d)$/.exec(id||''); if(!m||!LV||!LEN) return 0; const w=+m[1], first=id==='s11', set=first?['flyer','hopper']:DANGER_SET[w], gap=first?1100:DANGER_GAP[w];   // 1-1은 처음 배우는 판이라 순하게 if(!set) return 0;
  const ch=MECH.chase, busy=x=>{ if(ch&&x>ch.x0-200&&x<ch.x1+200) return true; if(rockNear(x,120,50)||onPuffWay(x-40,x+40)) return true;   /* 볼록이와 탈것의 길은 비운다 */
    for(const p of PITS) if(x>p.a-260&&x<p.b+260) return true;
    for(const s of returnSpots()){ const d=x-s.x; if(d>-260&&d<(kind==='cannon'?1050:720)) return true; }   // 되살아난 자리 바로 앞은 비운다
    if(LV.M&&LV.M.trap&&x>LV.M.trap-900&&x<LV.M.trap+900) return true;   // 갇히고 구하는 장면은 비워 둔다
    if(typeof DASH!=='undefined') for(const d of DASH) if(x>d.x-260&&x<d.x+d.w+260) return true;
    for(const k of rocks){ if(k.teach&&Math.abs(k.x-x)<500) return true;
      if(k.low&&x>k.x-200&&x<k.x+k.w+1100) return true;   // 낮은 틈을 막 빠져나온 말랑이 앞에는 공격수를 두지 않는다
      if(k.h<1400&&!k.plat&&!k.plank&&!k.house&&k.x>x-200&&k.x<x+1800&&gY(k.x+k.w/2)-k.y>150) return true; }   // 높은 벽 앞: 껍질이 깨지면 넘지 못한다
    if(MECH.sticky) for(const q of MECH.sticky) if(q.x!=null&&q.x>x-200&&q.x<x+1800) return true;
    for(const o of FOES) if(o.alive&&Math.abs(o.fx-x)<420) return true;
    for(const o of waxes) if(o.alive&&o.type==='soldier'&&o.kind&&Math.abs(o.x-x)<420) return true;   // 졸병 줄에 섞인 몬스터와도 겹치지 않게
    const g0=gY(x), g1=gY(x-70), g2=gY(x+70); return g0>1300||Math.abs(g1-g0)>40||Math.abs(g2-g0)>40; };
  let n=0, i=(w*7)%set.length;
  for(let x=(LV.start||0)+2400;x<(LV.exit||LEN)-1900;x+=gap){ while(SHOOTS[set[i%set.length]]&&!shotRoom(x)) i++; kind=set[i%set.length]; let at=-1; for(const d of [0,120,-120,240,-240]){ if(!busy(x+d)){ at=x+d; break; } } if(at<0) continue;
    const k=set[i++%set.length];
    const o=k==='flyer'?flyer(at,200+((at*0.37)%60)):k==='stomper'?stomper(at,250):makeFoe(k,at); if(o) o.dz=true;
    n++; }
  return n; }
startLevel=(function(_s){ return function(id){ const r=_s.apply(this,arguments); try{ const m=/^s(\d)\d$/.exec(id||''); if(m) thinShooters(+m[1]); placeDanger(id); }catch(e){ console.warn('danger',e); } return r; }; })(startLevel);

// ───── 같은 자리에서 자꾸 지면 조금 도와준다 (마리오의 도움 블록처럼)
// 같은 구덩이에 세 번 떨어지면 구덩이 위에 꿀 발판이 떠오르고, 여섯 번이면 더 촘촘해진다.
// 같은 자리에서 세 번 맞아 지면 그 근처에 새로 깐 공격수가 물러난다.
const MERCY={pit:{},spot:{}};
// 목숨을 다 잃어 같은 판을 처음부터 다시 하거나 '다시 하기'를 눌러도, 같은 판이면 구덩이에서 떨어진 횟수와 도움 발판을 그대로 둔다
startLevel=(function(_s){ return function(id){ const same=MERCY.id===id; if(!same){ MERCY.pit={}; MERCY.used=false; } MERCY.spot={}; MERCY.id=id; const r=_s.apply(this,arguments);
  if(same) try{ for(const k in MERCY.pit){ const p=PITS[k], n=MERCY.pit[k]; if(!p) continue; if(n>=3) mercyBridge(p,n>=6?2:1,true); } }catch(e){} return r; }; })(startLevel);
// 도움 발판: 구덩이를 고르게 나눠 덮는다. 처음(level 1)에는 발판 사이 틈이 200 이하, 더 떨어지면(level 2) 110 이하가 되게 놓는다.
// (예전에는 520 간격으로 놓아 폭 300~450 구덩이에는 발판 하나에 넘기 힘든 틈이 남았다)
function mercyBridge(p,level,quiet){ if(PLATS.some(k=>k.call&&k.x<p.b&&k.x+k.w>p.a)) return;   /* 승강기 위에 놓으면 천장이 되어 타고 올라갈 수 없다 */ const top=p.top-6, w=170, gap=level>=2?110:200, span=p.b-p.a;
  const old=PLATS.filter(k=>k.mercy&&k.x<p.b&&k.x+k.w>p.a); for(const k of old){ let i=rocks.indexOf(k); if(i>=0) rocks.splice(i,1); i=PLATS.indexOf(k); if(i>=0) PLATS.splice(i,1); }
  const n=Math.max(1,Math.ceil((span-gap)/(w+gap))), g=(span-n*w)/(n+1);
  for(let i=0;i<n;i++){ const x=p.a+g+i*(w+g); const k=plat(x,top,w,{col:'#ffe08a'}); k.mercy=true; if(!quiet) sparkle(x+w/2,top-10,3); }
  if(AC&&!quiet){ const q=AC.currentTime; [0,4,7,12].forEach((n,i)=>bell(n+12,q+i*0.07,0.12)); } }
fallPit=(function(_f){ return function(){ const f=focus(), x=f.x; _f.apply(this,arguments);
  const i=PITS.findIndex(p=>x>p.a-80&&x<p.b+80); if(i<0) return; const n=MERCY.pit[i]=(MERCY.pit[i]||0)+1, p=PITS[i];
  if(n===3){ mercyBridge(p,1); MERCY.used=true; } else if(n===6) mercyBridge(p,2); }; })(fallPit);
function mercySpot(x,w){ const k=Math.round(x/500), n=MERCY.spot[k]=(MERCY.spot[k]||0)+(w||1); if(n<3) return; MERCY.used=true;
  for(const o of FOES) if(o.dz&&o.alive&&Math.abs(o.fx-x)<800){ o.alive=false; o.gone=true; o.nodraw=true; puff(o.x,o.y,10,'rgba(255,255,255,.8)',200,0.5,6,100); }
  // 그래도 같은 자리에서 다섯 번 넘게 지면, 그 근처 졸병 줄에 섞인 몬스터도 물러난다
  if(n>=5) for(const o of waxes) if(o.alive&&o.type==='soldier'&&o.kind&&Math.abs(o.x-x)<600){ o.alive=false; puff(o.x,o.y,10,'rgba(255,255,255,.8)',200,0.5,6,100); } }
const heldNow=()=>!!(MECH.captured&&MECH.captured.ph==='caught');   // 왁스에 갇혀 동료를 기다리는 동안은 어떤 공격에도 다치지 않는다
loseFlesh=(function(_f){ return function(q){ if(heldNow()) return; const x=q&&q.x; const r=_f.apply(this,arguments); if(x!=null) mercySpot(x); return r; }; })(loseFlesh);
// 실제로 금이 늘었거나 껍질이 깨졌을 때만 센다(무적 시간 중 닿은 것은 세지 않는다). 도움을 받은 판은 기록에 표시한다.
hurtShell=(function(_h){ return function(){ if(heldNow()) return; const c0=ball.cracks, s0=state, x=ball.x; const r=_h.apply(this,arguments); if(s0==='shell'&&(ball.cracks>c0||state!==s0)) mercySpot(x,0.75); return r; }; })(hurtShell);
