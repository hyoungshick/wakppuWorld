// ════════ 플레이 기록: 사람이 실제로 해 본 난이도를 남긴다 ════════
// 판마다 깼는지, 걸린 시간, 말랑이가 된 횟수(다시 시작), 맞은 횟수를 이 기기에만 저장한다.
// 설정의 '플레이 기록'에서 판별 요약을 보고, 기록을 복사해 개발자에게 보낼 수 있다.
Object.assign(I18N.en,{plog:'Play log',plogNone:'No plays recorded yet.',plogCopy:'Copy',plogCopied:'Copied the play log',plogClear:'Clear',plogClose:'Close',plogHead:['Stage','Tries','Cleared','Falls / try','Time']});
Object.assign(I18N.ko,{plog:'플레이 기록',plogNone:'아직 기록이 없어.',plogCopy:'복사',plogCopied:'플레이 기록을 복사했어',plogClear:'지우기',plogClose:'닫기',plogHead:['판','도전','성공','도전당 넘어짐','시간']});
const PLOG_KEY='wakppu.playlog';
function plogLoad(){
  try{
    const rows=JSON.parse(localStorage.getItem(PLOG_KEY)||'[]');
    return Array.isArray(rows)?rows.filter(r=>r&&typeof r.id==='string'):[];
  }catch(_){ return []; }
}
function plogSave(a){ try{ localStorage.setItem(PLOG_KEY,JSON.stringify(a.slice(-600))); }catch(_){ } }
let PLOG_CUR=null;
function plogEnd(ok){ const c=PLOG_CUR; PLOG_CUR=null; if(!c||window.__qaNoLog) return; const sec=Math.round(tickSeconds(T-c.t0)); if(!ok&&sec<5) return;
  const a=plogLoad(); a.push({id:c.id,ok:ok?1:0,sec,falls:c.falls,hurts:BPLOG.hurtsAll,comp:COMPID,v:1,at:Date.now(),...(typeof LAW!=='undefined'&&LAW.now.length?{law:LAW.now.slice()}:{})}); plogSave(a); }
{ const _ll=loadLevel; loadLevel=function(id){ if(PLOG_CUR&&!PLOG_CUR.done) plogEnd(false); _ll(id); if(LEVELS[id]&&/^[sb]\d+r?$/.test(id)) PLOG_CUR={id,t0:T,falls:0}; }; }
// 낙사, 추격 실패, 시간 초과, 속살 피격은 모두 deathStart에서 한 번만 센다.
function plogFall(){ if(PLOG_CUR) PLOG_CUR.falls++; }
{ const _cs=clearStage; clearStage=function(){ if(PLOG_CUR&&!PLOG_CUR.done){ plogEnd(true); } return _cs.apply(this,arguments); }; }
{ const _om=openMap; openMap=function(){ if(PLOG_CUR&&!PLOG_CUR.done) plogEnd(false); return _om.apply(this,arguments); }; }
function plogName(id){ let m=id.match(/^s(\d)(\d)$/); if(m) return m[1]+'-'+m[2]; m=id.match(/^b(\d)(r?)$/); if(m) return nm(BOSSNAME[id.replace(/r$/,'')])+(m[2]?(LANG==='ko'?' 가는 길':' (run)'):''); return id; }
function plogSummary(a){ const by={}; for(const r of a){ const k=r.id; const s=by[k]||(by[k]={n:0,ok:0,falls:0,sec:0}); s.n++; s.ok+=r.ok; s.falls+=r.falls; if(r.ok) s.sec+=r.sec; } return by; }
{ const css=document.createElement('style'); css.textContent=`
#plog{position:fixed;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;background:rgba(40,28,36,.45)}
#plog[hidden]{display:none}
#plog .box{background:#fffaf2;border-radius:18px;padding:14px 16px;max-width:min(560px,92vw);max-height:84vh;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.2);font:600 13px/1.4 system-ui,sans-serif;color:#5d554b}
#plog .tb{min-height:0;overflow:auto;touch-action:pan-x pan-y}
#plog h3{flex-shrink:0;margin:0 0 8px;font:900 17px/1 'Black Han Sans',system-ui,sans-serif;color:#7a5a3a}
#plog table{border-collapse:collapse;width:100%}#plog td,#plog th{padding:3px 8px;text-align:right;border-bottom:1px solid #f0e4d4}#plog td:first-child,#plog th:first-child{text-align:left}
@media(max-width:360px){#plog td,#plog th{padding-inline:4px;overflow-wrap:anywhere}}
#plog .row{display:flex;flex-shrink:0;gap:8px;justify-content:flex-end;margin-top:10px}#plog button{border:0;border-radius:12px;padding:7px 14px;background:#f6d9a8;color:#5d4a40;font:800 13px/1 system-ui,sans-serif}`; document.head.appendChild(css);
  const ov=document.createElement('div'); ov.id='plog'; ov.hidden=true; ov.innerHTML='<div class="box"><h3></h3><div class="tb"></div><div class="row"><button class="cp"></button><button class="cl"></button><button class="x"></button></div></div>'; document.body.appendChild(ov);
  const render=()=>{ const a=plogLoad(), by=plogSummary(a), H=tr('plogHead'); ov.querySelector('h3').textContent=tr('plog');
    const ord=ORDER.flat(), ids=Object.keys(by).sort((x,y)=>(ord.indexOf(x.replace(/r$/,''))*2+(/r$/.test(x)?0:1))-(ord.indexOf(y.replace(/r$/,''))*2+(/r$/.test(y)?0:1))); ov.querySelector('.tb').innerHTML=ids.length?'<table><tr>'+H.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+ids.map(i=>{ const s=by[i]; return '<tr><td>'+plogName(i)+'</td><td>'+s.n+'</td><td>'+Math.round(100*s.ok/s.n)+'%</td><td>'+(s.falls/s.n).toFixed(1)+'</td><td>'+(s.ok?Math.round(s.sec/s.ok)+'s':'-')+'</td></tr>'; }).join('')+'</table>':'<p>'+tr('plogNone')+'</p>';
    ov.querySelector('.cp').textContent=tr('plogCopy'); ov.querySelector('.cl').textContent=tr('plogClear'); ov.querySelector('.x').textContent=tr('plogClose'); };
  ov.querySelector('.x').onclick=()=>{ ov.hidden=true; };
  ov.querySelector('.cl').onclick=()=>{ plogSave([]); render(); };
  ov.querySelector('.cp').onclick=()=>{ const t=JSON.stringify(plogLoad()); const done=()=>showNote(tr('plogCopied'),1800); if(navigator.clipboard) navigator.clipboard.writeText(t).then(done,()=>{}); else { const x=document.createElement('textarea'); x.value=t; document.body.appendChild(x); x.select(); try{ document.execCommand('copy'); done(); }catch(_){ } x.remove(); } };
  const st=document.getElementById('stog'); const b=document.createElement('button'); b.id='s_bPlog'; b.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 19V9M10 19V5M15 19v-7M20 19v-4" fill="none" stroke="#5d554b" stroke-width="2.4" stroke-linecap="round"/></svg><span></span>'; st.appendChild(b);
  const sync=()=>{ b.querySelector('span').textContent=tr('plog'); }; sync(); const _al=applyLang; applyLang=function(){ _al(); sync(); };
  b.onclick=()=>{ render(); ov.hidden=false; };
  window.__g.plog=()=>plogLoad(); }
