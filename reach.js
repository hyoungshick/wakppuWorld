// ════════ 엄지 하나로: 어디를 눌러도 통한다 ════════
// 재 보니(2026-12-26) 화면 반폭은 780칸인데 공은 330칸 안쪽을 누를 때만 반응했다. 엄지를 편한 자리에 두면 굴러오지도, 떼어도 뛰지도 않았다.
//  1. 멀리 누르면 그 '방향'으로 읽는다. 땅은 공이 굴러올 수 있는 거리에서 패인다. 가까이(REACH 안) 누르면 예전처럼 누른 바로 그 자리다
//     그래서 손가락을 한자리에 두고만 있어도 땅이 늘 한발 앞에서 패이며 공이 계속 굴러간다
//  2. 공중에서 조금 일찍 떼어도 버리지 않는다. LATE초 안에 땅에 닿으면 그때 뛴다(말랑이일 때도)
//  3. 톡 쳐도 알아볼 만큼은 뛴다(TAPMIN)
//  4. 패이지 않는 곳(지붕, 발판, 포장)에서도 누른 쪽으로 천천히 구른다. 전에는 거기서 멈춘 몸이 눌러도 꿈쩍하지 않아, 뛰어야만 나올 수 있었다
// 건반, 장난감, 마지막 보스의 누르는 자리처럼 '거기'를 눌러야 하는 것 위에서는 바꾸지 않는다
'use strict';
const REACH=190, REACH_MAX=235, LATE=0.24, TAPMIN=0.45;
const LBUF={p:null,t:-9};
loadLevel=(function(_l){ return function(){ LBUF.p=null; LBUF.t=-9; return _l.apply(this,arguments); }; })(loadLevel);
function reachExact(x){ if(!LV||LV.id==='b5'||puActive('wing')) return true; if(MECH.keys.some(k=>Math.abs(x-k.x)<k.w/2+12)) return true; const M=typeof TOY!=='undefined'&&TOY.on; const fx=focus().x; return !!M&&x>M.x0-40&&x<M.x1+40&&fx>M.x0-120&&fx<M.x1+120; }
function reachWx(x){ if(state!=='shell'&&state!=='flesh'||reachExact(x)) return x; const f=focus(), o=x-f.x, a=Math.abs(o); return a<=REACH?x:f.x+Math.sign(o)*Math.min(REACH_MAX,REACH+(a-REACH)*0.1); }
// 땅이 늘 앞에서 패이면 끝없이 빨라진다. 멀리 눌러 얻는 힘은 달리는 빠르기(CRUISE)까지만 돕고, 그보다 빠르게는 가까이 정확히 눌러야 한다
const CRUISE=430;
const cruise=(o,vx,w)=>Math.abs(o)<=REACH+1||Math.sign(o)!==Math.sign(vx)?1:clamp(1-(Math.abs(vx)-CRUISE)/w,0.12,1);
stepTerrain=(function(_t){ return function(D,V,px,dep){ if(!press||press.fixed||px!==press.wx||!dep) return _t.apply(this,arguments); const f=focus(), a=[].slice.call(arguments); a[3]=dep*cruise(px-f.x,f.vx||0,260)*(paveNear(f.x,px)?0.3:1);   /* 포장 앞에서는 땅이 얕게 패인다. 깊게 패이면 포장의 가장자리가 벽이 되어 몸이 구덩이에 갇혔다 */ return _t.apply(this,a); }; })(stepTerrain);
kickOf=(function(_k){ return function(bx,px,dep){ const k=_k.apply(this,arguments); if(bx!==ball.x||state!=='shell') return k; return [k[0]*cruise(px-bx,ball.vx,320),k[1]]; }; })(kickOf);
doRelease=(function(_r){ return function(p){ const b=ball, dn=_r.apply(this,arguments); if(REL.fired||p.buffered){ LBUF.p=null; return dn; }
  LBUF.p=null; if(state==='shell'&&!RD.on&&!b.on&&b.gT>0.13&&!b.slam&&!b.cling&&!puActive('wing')&&COMPID!=='rainbow'&&p.depth/DMAX>0.12&&(b.vy||0)>-60){ LBUF.p={off:p.wx-b.x,depth:p.depth}; LBUF.t=T; }
  else if(state==='flesh'&&drops[0]){ const q=drops[0]; if(!q.on&&!q.stick&&q.gT>0.13&&p.depth/DMAX>0.12&&q.vy>-60){ LBUF.p={off:p.wx-q.x,depth:p.depth}; LBUF.t=T; } } return dn; }; })(doRelease);
step=(function(_s){ return function(dt){ _s.apply(this,arguments); const q=LBUF.p; if(!q) return; const b=state==='flesh'?drops[0]:ball; if(state!=='shell'&&!(state==='flesh'&&b)||press||RD.on||T-LBUF.t>LATE){ LBUF.p=null; return; } if(b.on&&!(b.frz>0)){ LBUF.p=null; doRelease({wx:b.x+q.off,depth:q.depth,buffered:true}); if(REL.fired){ sndPong(REL.dn); vib(10); } } }; })(step);
const PULL={v:300,a:620};
function paveNear(x,wx){ const s=Math.sign(wx-x); for(let d=0;d<=240;d+=40){ const l=lockAt(x+s*d); if(l===1||l===3) return true; } return false; }   // 누른 쪽 가까이에 포장이나 언 땅이 있으면 땅이 다 패이지 않는다. 언 땅을 빼 두었더니 그 앞에서 눌러도 꿈쩍하지 않아 어둠에 거듭 잡혔다
function rockPull(b,dt){ if(!press||!(b.on?paveNear(b.x,press.wx):b.rockT===T)||b.frz>0||b.stick||b.cling||RD.on) return; const o=press.wx-b.x, s=Math.sign(o); if(Math.abs(o)<40||b.vx*s>=PULL.v) return; b.vx=s*Math.min(PULL.v,b.vx*s+PULL.a*dt*(0.35+0.65*press.depth/DMAX)); }
step=(function(_s){ return function(dt){ const r=_s.apply(this,arguments); if(!titleOn&&LV){ if(state==='shell') rockPull(ball,dt); else if(state==='flesh') for(const q of drops) rockPull(q,dt); } return r; }; })(step);
//  5. 패이지 않는 곳에서 뛰어도 누르던 쪽으로 넘어간다. 전에는 곧장 위로만 떠서, 굴뚝에 붙은 몸이 제자리로 떨어지기를 되풀이했다
const LEAN={v:220,a:900,t:0.8};
doRelease=(function(_r){ return function(p){ const dn=_r.apply(this,arguments); if(REL.fired&&p) for(const b of state==='shell'?[ball]:state==='flesh'?drops:[]){ const o=p.wx-b.x; b.lean=T-(b.rockT||-9)<0.15&&Math.abs(o)>=40?{s:Math.sign(o),t:T}:null; } return dn; }; })(doRelease);
function leanStep(b,dt){ const L=b.lean; if(!L) return; const v=b.vx*L.s; if(T-L.t>LEAN.t||b.frz>0||b.stick||T-L.t>0.1&&(b.on||b.rockT===T&&b.vy>=0)){ b.lean=null; return; } if(v<LEAN.v) b.vx=L.s*Math.min(LEAN.v,v+LEAN.a*dt); }
step=(function(_s){ return function(dt){ const r=_s.apply(this,arguments); if(!titleOn&&LV) for(const b of state==='shell'?[ball]:state==='flesh'?drops:[]) leanStep(b,dt); return r; }; })(step);
