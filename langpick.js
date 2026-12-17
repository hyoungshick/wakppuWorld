// ════════ 처음 켰을 때 언어 고르기 ════════
// 기기 언어를 먼저 알아맞혀 그 언어를 강조해 두고, 한 번 고르면 다시 묻지 않는다(설정에서 언제든 바꿀 수 있다)
'use strict';
// 순서: HERSOFT 로고 → 타이틀(Tap to start) → 처음 한 번만 언어 고르기 → 게임
(function(){
  const st=document.createElement('style'); st.textContent=`
#langpick{position:fixed;inset:0;z-index:25;background:rgba(20,14,30,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;transition:opacity .35s;opacity:0}
#langpick.in{opacity:1}
#langpick.out{opacity:0}
#langpick .globe{width:40px;height:40px;opacity:.9}
#langpick .row{display:flex;gap:18px}
#langpick button{min-width:150px;padding:16px 22px;border-radius:20px;border:2px solid #6b5a7e;background:#2a2138;color:#fff4e6;font:800 20px/1.1 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;cursor:pointer;transition:transform .12s,border-color .12s,background .12s}
#langpick button small{display:block;margin-top:7px;font:600 12px/1 system-ui,sans-serif;color:#c6b8d6;letter-spacing:.04em}
#langpick button.on{border-color:#ffb84d;background:#3a2c4e;box-shadow:0 0 0 4px rgba(255,184,77,.25)}
#langpick button:active{transform:scale(.96)}
#title .ttap{position:absolute;left:50%;bottom:calc(18% + env(safe-area-inset-bottom));transform:translateX(-50%);font:900 clamp(15px,3.2vh,21px)/1 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;letter-spacing:.18em;color:#fffaf0;-webkit-text-stroke:5px rgba(120,80,110,.55);paint-order:stroke fill;animation:ttap 1.4s ease-in-out infinite;pointer-events:none;white-space:nowrap}
@keyframes ttap{50%{opacity:.35;transform:translateX(-50%) scale(.96)}}`; document.head.appendChild(st);
  // 타이틀에 'TAP TO START'를 띄우고, 화면 어디를 눌러도 시작한다 (버튼들은 그대로)
  const title=document.getElementById('title'), tap=document.createElement('div'); tap.className='ttap'; tap.textContent='TAP TO START'; title.appendChild(tap);
  title.addEventListener('click',e=>{ if(e.target.closest('button')||title.hidden) return; audioInit&&audioInit(); document.getElementById('bS11').click(); });
  // 소리가 켜지면 타이틀 음악을 시작한다
  title.addEventListener('pointerdown',()=>{ if(audioInit){ audioInit(); setTimeout(()=>{ try{ mixBgm(); }catch(_){ } },0); } },true);
  // 사라지는 동안에도 아래 타이틀로 터치가 전달되지 않게 한다.
  let picking=false;
  function langPick(then){
    if(picking) return;
    picking=true;
    let selected=false;
    const el=document.createElement('div'); el.id='langpick';
    el.innerHTML='<svg class="globe" viewBox="0 0 24 24" fill="none" stroke="#fff4e6" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg><div class="row"><button data-l="ko">한국어<small>Korean</small></button><button data-l="en">English<small>영어</small></button></div>';
    document.body.appendChild(el); requestAnimationFrame(()=>el.classList.add('in'));
    const buttons=el.querySelectorAll('button');
    for(const b of buttons){
      b.classList.toggle('on',b.dataset.l===LANG);
      b.onclick=e=>{
        e.stopPropagation();
        if(selected) return;
        selected=true;
        for(const button of buttons) button.disabled=true;
        if(typeof gpFocus==='function'&&GP.foc&&el.contains(GP.foc)) gpFocus(null);
        LANG=b.dataset.l; LANG_SAVED=true;
        try{ localStorage.setItem('wakppu.lang',LANG); }catch(_){ }
        applyLang();
        el.classList.add('out');
        setTimeout(()=>{ el.remove(); picking=false; if(then) then(); },380);
      };
    }
    if(typeof gpFocus==='function') setTimeout(()=>{
      if(!selected&&GP.used) gpFocus(el.querySelector('button.on'));
    },0);
  }
  window.langPick=langPick;
  const b=document.getElementById('bS11'), go=b.onclick; b.onclick=function(e){
    if(picking) return;
    if(!LANG_SAVED&&!window.__qaSkipTitle){ audioInit&&audioInit(); langPick(()=>go.call(b,e)); return; }
    return go.call(b,e);
  };
})();
