// ════════ 처음 켰을 때 언어 고르기 ════════
// 기기 언어를 먼저 알아맞혀 그 언어를 강조해 두고, 한 번 고르면 다시 묻지 않는다(설정에서 언제든 바꿀 수 있다)
'use strict';
(function(){ let skip=false; try{ const q=new URLSearchParams(location.search); skip=q.has('notitle')||q.has('unlock')||!!location.hash||!!window.__qaSkipTitle; }catch(_){ }
  if(LANG_SAVED||skip) return;
  const st=document.createElement('style'); st.textContent=`
#langpick{position:fixed;inset:0;z-index:25;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;transition:opacity .45s}
#langpick.out{opacity:0;pointer-events:none}
#langpick .globe{width:40px;height:40px;opacity:.9}
#langpick .row{display:flex;gap:18px}
#langpick button{min-width:150px;padding:16px 22px;border-radius:20px;border:2px solid #475569;background:#0f172a;color:#e2e8f0;font:800 20px/1.1 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;cursor:pointer;transition:transform .12s,border-color .12s,background .12s}
#langpick button small{display:block;margin-top:7px;font:600 12px/1 system-ui,sans-serif;color:#94a3b8;letter-spacing:.04em}
#langpick button.on{border-color:#ffb84d;background:#1e293b;box-shadow:0 0 0 4px rgba(255,184,77,.22)}
#langpick button:active{transform:scale(.96)}`; document.head.appendChild(st);
  const el=document.createElement('div'); el.id='langpick';
  el.innerHTML='<svg class="globe" viewBox="0 0 24 24" fill="none" stroke="#e2e8f0" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><div class="row"><button data-l="ko">한국어<small>Korean</small></button><button data-l="en">English<small>영어</small></button></div>';
  document.body.appendChild(el);
  for(const b of el.querySelectorAll('button')){ b.classList.toggle('on',b.dataset.l===LANG);
    b.onclick=()=>{ LANG=b.dataset.l; LANG_SAVED=true; try{ localStorage.setItem('wakppu.lang',LANG); }catch(_){ } applyLang(); el.classList.add('out'); setTimeout(()=>el.remove(),500); }; }
  // 패드나 키보드로 고를 때는 알아맞힌 언어에서 시작한다
  if(typeof gpFocus==='function') setTimeout(()=>{ if(GP.used) gpFocus(el.querySelector('button.on')); },0);
})();
