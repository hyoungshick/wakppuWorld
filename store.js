// ════════ 저장: 진행을 읽고 쓰는 곳은 여기 하나뿐이다 ════════
// 예전에는 저장할 때마다 이 탭이 아는 것 전체를 덮어썼고, 실패해도 아무도 몰랐다. 그래서 두 탭으로 하면 한쪽이 사라지고,
// 저장 공간이 차거나 저장된 글이 깨지면 진행이 통째로 사라졌다(2026-12-29).
//  1. 합치기    진행은 늘어나기만 한다(별, 친구, 가장 빠른 시간). 쓰기 전에 저장되어 있는 것과 합친다. 어느 탭이 나중에 쓰든 잃는 것이 없다
//  2. 세 벌     웹 저장소, 그 예비본, 그리고 앱에서는 휴대폰 저장소(WakppuStore, MainActivity.java). 켤 때 읽을 수 있는 것을 모두 합친다
//  3. 다시 쓰기 실패하면 기억해 두었다가 성공할 때까지 다시 쓴다. 자리가 모자라면 플레이 기록부터 줄인다. 진행이 든 벌은 다른 벌이 그것을 다 담고 있을 때만 비운다
//  4. 지우기    처음부터 다시 하면 세대(ep)가 올라간다. 옛 세대의 진행은 어디에 남아 있어도 다시 합쳐지지 않는다
'use strict';
const STORE={key:'wakppu.prog',bak:'wakppu.prog.bak',dirty:false,timer:0,told:false,wait:5000};
const isRec=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function lsGet(k){ try{ return localStorage.getItem(k); }catch(_){ return null; } }
function lsSet(k,v){ try{ localStorage.setItem(k,v); return true; }catch(_){ return false; } }
function lsDel(k){ try{ localStorage.removeItem(k); return true; }catch(_){ return false; } }
function natGet(k){ try{ return window.WakppuStore?WakppuStore.get(k):null; }catch(_){ return null; } }
function natSet(k,v){ try{ return window.WakppuStore?!!WakppuStore.put(k,v):false; }catch(_){ return false; } }
function storeParse(s){ try{ const p=JSON.parse(s||'null'); return isRec(p)?p:null; }catch(_){ return null; } }
// 두 진행을 합친다. a에 b를 더한 새 것을 돌려준다. 고른 친구(sel)처럼 하나뿐인 값은 a를 따른다
const MIN_KEYS={par:1}, BIT_KEYS={hid:1};
function progMerge(a,b){ if(!isRec(a)) return b; if(!isRec(b)) return a; const ea=a.ep||0, eb=b.ep||0; if(ea!==eb) return ea>eb?a:b;
  const out={...b,...a}, num=v=>Number.isFinite(+v)?+v:0, least=(x,y)=>{ x=num(x); y=num(y); return x>0&&y>0?Math.min(x,y):x||y; };
  if(isRec(a.st)||isRec(b.st)){ const st=out.st={}; for(const r of [b.st,a.st]) if(isRec(r)) for(const id in r) if(isRec(r[id])) st[id]=isRec(st[id])?{...st[id],...r[id],b:num(st[id].b)|num(r[id].b),t:least(st[id].t,r[id].t)}:{...r[id]}; }
  if(Array.isArray(a.comps)||Array.isArray(b.comps)) out.comps=[...new Set([...(Array.isArray(b.comps)?b.comps:[]),...(Array.isArray(a.comps)?a.comps:[])])];
  // 낱개 수가 다른 옛 형식(hidv)끼리는 비트로 합칠 수 없으므로 새 형식을 따른다
  const sameHid=(a.hidv||0)===(b.hidv||0); if(!sameHid) out.hid=(a.hidv||0)>(b.hidv||0)?a.hid:b.hid;
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){ if(k==='st'||k==='comps'||k==='hid'&&!sameHid) continue; const x=a[k], y=b[k];
    if(isRec(x)&&isRec(y)){ const m={...y,...x}; for(const i in m) if(i in x&&i in y&&typeof x[i]!=='object') m[i]=BIT_KEYS[k]?num(x[i])|num(y[i]):MIN_KEYS[k]?least(x[i],y[i]):Math.max(num(x[i]),num(y[i])); out[k]=m; }
    else if(k==='ended'||k==='trueEnd'||k==='hidv') out[k]=typeof (x||y)==='number'?Math.max(num(x),num(y)):!!(x||y); }
  return out; }
function storeCopies(){ return [lsGet(STORE.key),lsGet(STORE.bak),natGet(STORE.key)].map(storeParse).filter(Boolean); }
function storeLoad(){ return storeCopies().reduce((a,b)=>progMerge(a,b),null); }
// 저장된 것을 지금의 진행에 합친다. PROG는 여러 파일이 붙들고 있으므로 새로 만들지 않고 속만 바꾼다
// 켤 때와 똑같이 세 벌을 모두 본다. 원본이 깨져 있으면 다른 탭의 진행은 예비본에만 있을 수 있다
function storePull(){ if(window.__qaAlone) return;   /* 기록을 지워 가며 재는 검사에서만 */ const seen=storeLoad(); if(!seen) return; const m=progMerge(PROG,seen); if(m===PROG) return; const fixed=fixProg(m===seen?JSON.parse(JSON.stringify(seen)):m); for(const k in PROG) if(!(k in fixed)) delete PROG[k]; Object.assign(PROG,fixed); }
// 두 벌 가운데 하나에라도 적히면 저장된 것이다. 자리가 모자랄 때만 자리를 만들고, 막힌 저장소에서는 아무것도 지우지 않는다
function saveProg(){ storePull(); const s=JSON.stringify(PROG); let ok=false;
  try{ localStorage.setItem(STORE.key,s); ok=true; } catch(e){ ok=isFull(e)&&storeRoom(s); }
  if(ok) for(const k of [STORE.key,STORE.bak]) if(lsGet(k)!==s) lsSet(k,s);
  const nat=natSet(STORE.key,s); STORE.dirty=!ok&&!nat;
  if(STORE.dirty){ if(!STORE.timer) STORE.timer=setInterval(()=>{ if(STORE.dirty) saveProg(); },STORE.wait); storeTell(); } else if(STORE.timer){ clearInterval(STORE.timer); STORE.timer=0; } return !STORE.dirty; }
// 자리가 모자라다는 오류. 예전 Firefox는 이름이 다르다
const isFull=e=>!!e&&(e.name==='QuotaExceededError'||e.name==='NS_ERROR_DOM_QUOTA_REACHED');
// 자리를 만들어 진행을 적는다. 진행보다 덜 중요한 것부터 내놓고, 그래도 적지 못하면 내놓은 것을 되돌린다
//  1. 플레이 기록을 최근 100개, 20개, 0개로 줄인다
//  2. 두 벌 가운데 다른 한 벌이 다 담고 있는 쪽을 비우고 남은 쪽에 적는다. 혼자만 아는 것이 있는 쪽은 비우지 않는다
function storeRoom(s){ const log='wakppu.playlog', put=()=>lsSet(STORE.key,s), rows=lsGet(log);
  if(rows){ let a=[]; try{ const r=JSON.parse(rows); if(Array.isArray(r)) a=r; }catch(_){ }
    for(const n of [100,20,0]) if((n?a.length>n&&lsSet(log,JSON.stringify(a.slice(-n))):lsDel(log))&&put()) return true; }
  for(const [drop,keep] of [[STORE.bak,STORE.key],[STORE.key,STORE.bak]]){ const old=lsGet(drop); if(old===null||!progHolds(storeParse(lsGet(keep)),storeParse(old))||!lsDel(drop)) continue; if(lsSet(keep,s)) return true; lsSet(drop,old); }
  if(rows) lsSet(log,rows); return false; }
// 진행을 잃을 수 있을 때만 한 번 짧게 알린다
Object.assign(I18N.en,{saveFail:'Could not save. Keep the game open and free up some storage.'}); Object.assign(I18N.ko,{saveFail:'저장하지 못했어. 게임을 끄지 말고 저장 공간을 비워 줘.'});
function storeTell(){ if(STORE.told||typeof showNote!=='function') return; STORE.told=true; setTimeout(()=>{ if(STORE.dirty) showNote(tr('saveFail'),4200); else STORE.told=false; },STORE.wait+500); }
// 처음부터: 새 세대를 어느 한 벌에라도 기록한 뒤에만 나머지 설정을 지운다.
function storeReset(){
  const ep=Math.max(Date.now(),(PROG.ep||0)+1,...storeCopies().map(p=>(Number(p.ep)||0)+1)), p=JSON.stringify({ep});
  const main=lsSet(STORE.key,p), bak=lsSet(STORE.bak,p), nat=natSet(STORE.key,p);
  if(!main&&!bak&&!nat) return false;
  try{ const ks=[]; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.indexOf('wakppu')===0&&k!==STORE.key&&k!==STORE.bak) ks.push(k); } ks.forEach(lsDel); }catch(_){ }
  // 페이지를 떠날 때 실패한 옛 세대의 저장을 다시 시도하지 않는다.
  const fresh=fixProg({ep}); for(const k of Object.keys(PROG)) delete PROG[k]; Object.assign(PROG,fresh);
  STORE.dirty=false; clearInterval(STORE.timer); STORE.timer=0; clearTimeout(storeFill);
  return true;
}
// 다른 탭이 저장하면 바로 받아들인다. 지도가 열려 있으면 다시 그린다
// 거의 동시에 쓰면 상대의 저장이 아직 보이지 않아 덮어쓸 수 있다. 알림을 받았을 때 저장된 것에 내 진행이 빠져 있으면 채워 넣는다(둘이 같아지면 멈춘다)
const canon=v=>Array.isArray(v)?'['+v.map(canon).sort().join()+']':isRec(v)?'{'+Object.keys(v).sort().map(k=>k+':'+canon(v[k])).join()+'}':JSON.stringify(v);
// a가 b의 진행을 모두 담고 있는가. 읽을 수 없는 a는 아무것도 담지 못하고, 읽을 수 없는 b는 담을 것이 없다
function progHolds(a,b){ return !!a&&(!b||canon(progMerge(a,b))===canon(a)); }
function storeLacks(){ return !progHolds(storeParse(lsGet(STORE.key)),PROG); }
let storeFill=0;
addEventListener('storage',e=>{ if((e.key!==STORE.key&&e.key!==STORE.bak)||!e.newValue) return; storePull(); clearTimeout(storeFill); storeFill=setTimeout(()=>{ if(storeLacks()) saveProg(); },60+Math.random()*240); const m=document.getElementById('map'); if(m&&!m.hidden&&typeof renderMap==='function') try{ renderMap(); }catch(_){ } });
for(const ev of ['pagehide','freeze']) addEventListener(ev,()=>{ if(STORE.dirty) saveProg(); },true);
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&STORE.dirty) saveProg(); });
// 브라우저가 자리가 모자랄 때 이 저장을 먼저 지우지 않게 한다(묻는 창을 띄우는 브라우저에서는 하지 않는다)
try{ if(navigator.storage&&navigator.storage.persist&&!/firefox/i.test(navigator.userAgent)) navigator.storage.persist().catch(()=>{}); }catch(_){ }
