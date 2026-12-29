// ════════ 세계의 법칙: 무엇이 움직이든, 누가 만들었든 한 걸음마다 지켜야 하는 것 ════════
// 몬스터와 보스는 저마다 다른 파일에서 저마다의 상태로 움직인다. 그래서 "상태에 들어갔다가 나오지 못한다", "자리를 바로 바꿔 써서 순간이동한다",
// "말없이 사라진다", "벽 속에 갇힌다" 같은 일이 새 몬스터를 만들 때마다 다른 모습으로 되풀이되었다(2026-12-28).
// 하나하나를 믿는 대신, 모든 움직임이 끝난 뒤 여기서 한 번에 확인한다. 어긴 것은 바로잡고(놀이는 이어진다) LAW.log에 적는다(검사에서는 실패다).
//  1. 이어짐    몬스터와 보스의 몸은 한 걸음에 갈 수 있는 거리만 간다
//  2. 끝맺음    쉬는 상태가 아닌 모든 상태에는 끝나는 때가 있다. 표에 없는 새 상태도 기본 한도(LAW.max)를 지킨다
//  3. 보임      화면 안의 몬스터는 부서지는 모습 없이 사라지지 않는다
//  4. 자리      몬스터는 땅속에, 플레이어는 벽 속에 머물지 않는다
//  5. 조작      어디에 얹히거나 끼었든, 멈춰 있는 몸은 언제나 뛸 수 있다
//  6. 판의 흐름 되살아나기와 껍질 입기, 이긴 뒤의 마무리는 정해진 시간 안에 끝난다
'use strict';
const LAW={log:[],now:[],n:0,seen:{},worst:{},v:3200,leap:90,max:8,fix:true,mem:new WeakMap(),st:'',run:-1,stT:0,in:0,winRun:-1};
// 오래 머물러도 되는 상태. 여기에 없으면 끝나야 하는 상태다
const LAW_REST={phs:['idle','walk','run','up'],st:['idle'],ph:['hi','arms','idle','eye','sky']};
// 어겼을 때 돌아갈 상태
const lawHome=o=>o.kind==='stomper'?'up':o.kind==='bomber'?'walk':'idle';
function lawBreak(rule,who,more,size){ LAW.n++; const k=(LV&&LV.id)+' '+rule+' '+who; if(size>(LAW.worst[k]||0)) LAW.worst[k]=size; if(LAW.seen[k]){ LAW.seen[k]++; if(!LAW.now.some(l=>l.startsWith(k))&&LAW.now.length<6) LAW.now.push(k); return; } LAW.seen[k]=1; const line=k+(more?' '+more:'')+' t'+(T-stage.t0).toFixed(1); if(LAW.log.length<60) LAW.log.push(line); if(LAW.now.length<6) LAW.now.push(line); }
function lawMem(o){ let m=LAW.mem.get(o); if(!m||m.run!==RUN||T-m.T>0.1||T-stage.t0<0.1){ /* 판이 놓이는 첫 순간은 움직임이 아니다 */ m={run:RUN,T,x:o.x,y:o.y,fresh:true}; LAW.mem.set(o,m); } else m.fresh=false; return m; }
// 1. 이어짐: 몸에는 최고 속도가 있다(늘 지킨다). 그 몇 배를 한 걸음에 건너뛰려 하면 자리를 잘못 바꿔 쓴 것이다
function lawMove(o,name,dt){ const m=lawMem(o); if(!m.fresh){ const dx=o.x-m.x, dy=o.y-m.y, d=Math.hypot(dx,dy), lim=LAW.v*dt+4, top=cam.y-H/2/(cam.z||1)-(o.r||(o.h||0)/2||40); if(d>lim&&!(o.y<top&&m.y<top)){   /* 화면 위로 완전히 벗어나 있는 동안에는 자리를 옮겨도 된다 */  if(d>LAW.leap) lawBreak('jump',name+' '+(o.phs||o.st||''),(d|0)+'px ('+(m.x|0)+','+(m.y|0)+')>('+(o.x|0)+','+(o.y|0)+')',d);
    o.x=m.x+dx/d*lim; o.y=m.y+dy/d*lim; if(o.kind&&o.kind!=='grunt'&&'x0' in o) o.x0=o.x; } } m.x=o.x; m.y=o.y; m.T=T; return m; }
// 땅을 걷는 몬스터는 구덩이와 벼랑 끝에서 멈춘다. 어떻게 움직이는 몬스터든 끝을 저마다 살필 필요가 없다
const LAW_AIR={flyer:1,ghost:1,stomper:1};
function lawEdge(o,m){ if(m.fresh||o.float||LAW_AIR[o.kind]||o.phs==='leap'||o.phs==='fly') return; const dx=o.x-m.x, dg=gY(o.x)-gY(m.x); if(!dx||Math.abs(dg)<40+Math.abs(dx)*3&&!(pitAt(o.x)&&!pitAt(m.x))) return; o.x=m.x; o.y-=dg; if(o.kind&&o.kind!=='grunt') o.x0=o.x; if(o.dir) o.dir=-Math.sign(dx); if(o.phs==='roll'){ o.phs='dizzy'; o.t=0; } else if(o.phs==='back'){ o.fx=o.x; o.phs='idle'; o.t=0; } }
// 2. 끝맺음
function lawEnd(o,key,name,home){ const v=o[key]; if(v===undefined) return; const m=lawMem(o), k='$'+key; if(m[k]!==v){ m[k]=v; m[k+'t']=T; return; } if(LAW_REST[key]&&LAW_REST[key].includes(v)) return; if(T-m[k+'t']>LAW.max){ lawBreak('endless',name,key+'='+v); m[k+'t']=T; if(LAW.fix&&home!=null){ if(typeof home==='function') home(o); else { o[key]=home; o.t=0; } } } }
shatter=(function(_s){ return function(o){ if(o) LAW.mem.set(o,{run:-1,T:-9}); return _s.apply(this,arguments); }; })(shatter);
function lawFoes(dt,f){ const half=W/2/(cam.z||1);
  for(const o of waxes){ if(o.type!=='soldier'||o.boss) continue; /* 멀리 있는 몬스터도 움직이는 동안에는 똑같이 지킨다 */ const name=o.kind||(o.wick?'wick':o.frost?'frost':'soldier');
    if(!o.alive){ const m=LAW.mem.get(o); if(m&&m.run===RUN&&m.live&&T-m.T<0.1&&Math.abs(o.x-cam.x)<half&&!o.gone){ lawBreak('vanish',name,o.phs||''); if(LAW.fix) puff(m.x,m.y,12,'rgba(255,250,240,.95)',220,0.5,8,120); } if(m) m.live=false; continue; }
    lawEdge(o,lawMem(o)); const m=lawMove(o,name,dt); m.live=true; lawEnd(o,'phs',name,lawHome(o));
    if(!o.float&&o.y-(o.r||30)>landY(o.x)+30){ m.under=(m.under||0)+dt; if(m.under>0.5){ m.under=0; lawBreak('buried',name,'x'+(o.x|0)); if(LAW.fix) o.y=landY(o.x)-(o.r||30); } } else m.under=0; } }
function lawBoss(dt){ const B=MECH.boss; if(!B||B.dead||stage.bossWin||B.phase&&B.phase!=='fight') return; const id=LV.id;
  if(B.o&&!B.snakes) lawMove(B.o,'body '+(B.ph||''),dt); lawEnd(B,'ph','body',b=>{ if(typeof b.go==='function') b.go('idle'); });
  for(const L of [B.arms,B.hands]) if(Array.isArray(L)) for(const p of L) if(p.alive!==false){ lawMove(p,'limb',dt); lawEnd(p,'st','limb',p.st==='back'?'idle':'back'); }
  if(B.snakes) for(const S of B.snakes){ const m=lawMem(S); m.T=T; if(m.md!==S.mode){ m.md=S.mode; m.mt=T; } else if(T-m.mt>22){ m.mt=T; lawBreak('endless','snake',S.mode); } } }
// 4. 플레이어가 벽 속에 있는가
function lawPlace(dt,f){ if(state!=='shell'&&state!=='flesh'){ LAW.in=0; return; } let k=null; for(const q of rocks) if(f.x>q.x+6&&f.x<q.x+q.w-6&&f.y>q.y+6&&f.y<q.y+q.h-6){ k=q; break; } LAW.in=k?(LAW.in||0)+dt:0; if(LAW.in>0.8){ LAW.in=0; lawBreak('inside wall',state,'x'+(f.x|0)+' y'+(f.y|0)); if(LAW.fix) lawReturn(); } }
function lawReturn(){ const x=RETRY.cp!=null&&RETRY.cp>retryBase()?RETRY.cp:lastSp?lastSp.x:LV.start; respawn=null; stage.noFall=false; toShell(x,Math.max(1,curSize())); }
// 5. 조작: 발밑이 땅이 아니면(왁스 위, 벽과 왁스 사이) 공중에 있는 것으로 쳐서 떼도 뛰지 못했다. 커진 말랑이가 1-2의 구슬과 집 사이에 끼면 영영 나오지 못했다(2026-12-28)
function lawStand(dt){ if(state!=='shell'&&state!=='flesh'||RD.on||puActive('wing')) return; for(const b of state==='shell'?[ball]:drops){ const m=lawMem(b); m.T=T; if(m.ax==null||Math.hypot(b.x-m.ax,b.y-m.ay)>26){ m.ax=b.x; m.ay=b.y; m.calm=0; } else m.calm+=dt; if(m.calm>0.45&&b.gT>0&&!b.stick&&!b.cling&&!(b.frz>0)) b.gT=0; } }
// 6. 판의 흐름
function lawFlow(){ if(LAW.st!==state||LAW.run!==RUN){ LAW.st=state; LAW.run=RUN; LAW.stT=T; } else if((state==='respawn'||state==='reshell')&&T-LAW.stT>6){ LAW.stT=T; lawBreak('endless','player',state); if(LAW.fix) lawReturn(); }
  if(stage.bossWin&&!stage.cleared&&!MECH.ending){ if(LAW.winRun!==RUN){ LAW.winRun=RUN; LAW.winT=T; } else if(T-LAW.winT>40){ LAW.winT=T; lawBreak('endless','win',''); if(LAW.fix) clearStage(); } } }
step=(function(_s){ return function(dt){ const r=_s.apply(this,arguments); if(!LV||titleOn||stage.cleared) return r; const f=focus(); lawFlow(); lawFoes(dt,f); lawBoss(dt); lawPlace(dt,f); lawStand(dt); return r; }; })(step);
// 이 판에서 어긴 것(LAW.now)은 플레이 기록에 함께 남는다(playlog.js). 사람이 하다가 겪은 일을 짐작이 아니라 기록으로 알 수 있다
loadLevel=(function(_l){ return function(){ const r=_l.apply(this,arguments); LAW.now.length=0; Object.assign(LAW,{st:'',run:-1,stT:0,in:0,winRun:-1}); return r; }; })(loadLevel);
