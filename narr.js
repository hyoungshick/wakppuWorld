// ════════ 내레이션과 자막 (영어, 한국어) ════════
// 줄마다 녹음 파일(nar_<언어>_<해시>.mp3)이 있으면 그것을 틀고, 없으면 기기 음성(앱: 네이티브 TTS, 웹: 브라우저 음성)으로 읽는다.
// 자막과 목소리는 설정에서 따로 켜고 끈다. 목소리가 끝날 때까지 자막을 넘기지 않는다.
'use strict';
Object.assign(I18N.en,{voiceOn:'Narration On',voiceOff:'Narration Off',subsOn:'Subtitles On',subsOff:'Subtitles Off'});
Object.assign(I18N.ko,{voiceOn:'내레이션 켬',voiceOff:'내레이션 끔',subsOn:'자막 켬',subsOff:'자막 끔'});
const NARR={voice:true,subs:true,tok:0,cur:null};
try{ NARR.voice=localStorage.getItem('wakppu.voice')!=='0'; NARR.subs=localStorage.getItem('wakppu.subs')!=='0'; }catch(_){ }
function narrKey(lang,text){ let h=5381; for(let i=0;i<text.length;i++) h=((h<<5)+h+text.charCodeAt(i))|0; return 'nar_'+lang+'_'+(h>>>0).toString(16); }
function nativeTTS(){ try{ const C=window.Capacitor; if(C&&C.isNativePlatform&&C.isNativePlatform()) return (C.Plugins&&C.Plugins.TextToSpeech)||(C.registerPlugin&&C.registerPlugin('TextToSpeech')); }catch(_){ } return null; }
let VOICES=null; function pickVoice(lang){ const ss=window.speechSynthesis; if(!ss) return null; if(!VOICES||!VOICES.length) VOICES=ss.getVoices(); const want=lang==='ko'?'ko':'en';
  const vs=(VOICES||[]).filter(v=>(v.lang||'').toLowerCase().startsWith(want)); const score=v=>(/natural|neural|premium|enhanced/i.test(v.name)?4:0)+(/google/i.test(v.name)?2:0)+(/yuna|sora|samantha|ava|allison|female/i.test(v.name)?1:0)+((v.lang||'').toLowerCase()===(want==='ko'?'ko-kr':'en-us')?1:0);
  vs.sort((a,b)=>score(b)-score(a)); return vs[0]||null; }
try{ if(window.speechSynthesis) speechSynthesis.onvoiceschanged=()=>{ VOICES=speechSynthesis.getVoices(); }; }catch(_){ }
function duck(on){ if(!AC||!mus) return; mus.gain.setTargetAtTime(on?0.26:0.55,AC.currentTime,on?0.15:0.6); }
// 한 줄 읽기: 끝나면 풀리는 약속을 돌려준다. 실패해도 글 길이만큼 기다렸다가 풀린다
function speakLine(text,lang){ stopSpeak(); const tok=++NARR.tok; const est=1200+text.length*(lang==='ko'?110:62);
  return new Promise(res=>{ let done=false; const fin=()=>{ if(done) return; done=true; if(NARR.tok===tok){ NARR.cur=null; duck(false); } res(); }; const guard=setTimeout(fin,est*1.8+1500);
    const ok=()=>{ clearTimeout(guard); fin(); };
    if(!NARR.voice){ setTimeout(ok,est); return; }
    const key=narrKey(lang,text);
    if(AC&&MANI&&MANI.sounds[key]){ ensureS(key).then(it=>{ if(NARR.tok!==tok) return ok(); if(!it) return speakTTS(text,lang,ok,tok); const src=AC.createBufferSource(), g=AC.createGain(); src.buffer=it.bufs[0]; g.gain.value=it.gain??1; src.connect(g).connect(master); duck(true); src.onended=ok; src.start(AC.currentTime+0.05); NARR.cur={stop:()=>{ try{ src.stop(); }catch(_){ } }}; }); return; }
    speakTTS(text,lang,ok,tok); }); }
// 녹음이 없는 줄은 기계 목소리로 읽지 않는다. 자막만 보여 주고 글 길이만큼 기다린다
function speakTTS(text,lang,ok,tok){ setTimeout(ok,900+text.length*(lang==='ko'?75:45)); }
function speakTTSMachine(text,lang,ok,tok){ const N=nativeTTS();
  if(N&&N.speak){ duck(true); NARR.cur={stop:()=>{ try{ N.stop(); }catch(_){ } }}; N.speak({text,lang:lang==='ko'?'ko-KR':'en-US',rate:lang==='ko'?0.95:0.9,pitch:1.05,volume:1,category:'ambient'}).then(ok,ok); return; }
  const ss=window.speechSynthesis; if(!ss){ setTimeout(ok,1200+text.length*80); return; }
  const u=new SpeechSynthesisUtterance(text); u.lang=lang==='ko'?'ko-KR':'en-US'; const v=pickVoice(lang); if(v) u.voice=v; u.rate=lang==='ko'?0.95:0.9; u.pitch=1.08; u.volume=1;
  u.onend=ok; u.onerror=ok; duck(true); NARR.cur={stop:()=>{ try{ ss.cancel(); }catch(_){ } }}; try{ ss.cancel(); ss.speak(u); }catch(_){ ok(); } }
function stopSpeak(){ NARR.tok++; if(NARR.cur){ try{ NARR.cur.stop(); }catch(_){ } NARR.cur=null; } duck(false); }

// ───────── 자막 줄 넘기기: 목소리가 끝나야 다음 줄로
let capGeneration=0, capPaused=false;
capNext=function(cancelVoice=false){
  const generation=++capGeneration;
  clearTimeout(capTimer); capTimer=0; capBusy=false; capPaused=false;
  if(titleOn&&!BOOKON()){ capEl.style.opacity=0; stopSpeak(); return; }
  if(!capQ.length){ capEl.style.opacity=0; if(cancelVoice) stopSpeak(); return; }
  capBusy=true;
  if(paused&&!titleOn){ capPaused=true; return; }
  const line=capQ.shift(); capEl.textContent=line; capEl.style.opacity=NARR.subs?1:0; const t0=performance.now(), lang=LANG;
  speakLine(line,lang).then(()=>{
    if(generation!==capGeneration) return;
    const rest=Math.max(500,(NARR.subs?2400:600)-(performance.now()-t0));
    capTimer=setTimeout(()=>{ if(generation===capGeneration) capNext(); },Math.min(rest,1200));
  });
};
function BOOKON(){ return typeof BOOK!=='undefined'&&BOOK.on; }

// ───────── 설정 버튼 두 개
{ const st=document.getElementById('stog'); const mk=(id,on,k)=>{ const b=document.createElement('button'); b.id=id; b.setAttribute('aria-pressed',on?'true':'false');
    b.innerHTML=(id==='s_bVoice'?'<svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z" fill="#5d554b"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" stroke="#5d554b" stroke-width="2" fill="none" stroke-linecap="round"/><path class="x" d="M3 3l18 18" stroke="#ec6a5c" stroke-width="2.6" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3" fill="none" stroke="#5d554b" stroke-width="2"/><path d="M6 13h5M13 13h5M6 10h3M11 10h7" stroke="#5d554b" stroke-width="2" stroke-linecap="round"/><path class="x" d="M3 3l18 18" stroke="#ec6a5c" stroke-width="2.6" stroke-linecap="round"/></svg>')+'<span></span>';
    st.appendChild(b); return b; };
  const bv=mk('s_bVoice',NARR.voice), bs=mk('s_bSubs',NARR.subs);
  const sync=()=>{ bv.setAttribute('aria-pressed',NARR.voice?'true':'false'); bs.setAttribute('aria-pressed',NARR.subs?'true':'false'); bv.querySelector('span').textContent=tr(NARR.voice?'voiceOn':'voiceOff'); bs.querySelector('span').textContent=tr(NARR.subs?'subsOn':'subsOff'); };
  bv.onclick=()=>{ NARR.voice=!NARR.voice; try{ localStorage.setItem('wakppu.voice',NARR.voice?'1':'0'); }catch(_){ } if(!NARR.voice) stopSpeak(); sync(); };
  bs.onclick=()=>{ NARR.subs=!NARR.subs; try{ localStorage.setItem('wakppu.subs',NARR.subs?'1':'0'); }catch(_){ } sync(); };
  sync(); const _al=applyLang; applyLang=function(){ _al(); sync(); }; }
// 일시정지 중에는 자막도 넘기지 않고, 재개하면 중단한 줄부터 다시 읽는다.
setPause=(function(_sp){ return function(v){
  const was=paused;
  _sp(v);
  if(!was&&paused){
    if(capBusy&&!capPaused){
      ++capGeneration; clearTimeout(capTimer); capTimer=0;
      capQ.unshift(capEl.textContent); capPaused=true;
    }
    stopSpeak();
  } else if(was&&!paused&&capPaused) capNext();
}; })(setPause);

// ───────── 그 자리의 말은 그 자리에서만: 지나간 곳의 안내는 늦게 틀지 않는다
// 게임 안 안내(story)는 말할 자리가 있다. 줄마다 생긴 자리를 적어 두고,
//  - 차례가 왔을 때 주인공이 그 자리를 한참 지나갔으면 그 줄은 건너뛴다
//  - 새 안내가 생겼을 때 지금 읽는 줄이 이미 한참 지난 자리의 것이면 끊고 넘어간다
// 같은 자리에서 이어지는 안내(잡혔다, 구해 줘, 풀려났다)는 순서대로 그대로 읽는다.
// 책, 엔딩처럼 story를 거치지 않는 줄은 자리가 없으므로 그대로 둔다.
const CAPSRC=new Map();
const CAP_PASS=650;   // 이만큼(월드 단위) 지나가면 그 자리의 안내는 늦은 것으로 본다
function capStale(line){ const s=CAPSRC.get(line); if(!s) return false; if(!LV||LV.id!==s.lv) return true; if(titleOn) return false; const f=focus(); return f.x-s.x>CAP_PASS||s.x-f.x>CAP_PASS*2; }
story=(function(_s){ return function(key){ if(!LV||!LV.story||stage.seen[key]||!LV.story[key]) return _s(key);
  const ln=LV.story[key], lines=ln[LANG]||ln.ko||ln, f=focus(); for(const l of lines) CAPSRC.set(l,{x:f.x,lv:LV.id});
  for(let i=capQ.length-1;i>=0;i--) if(capStale(capQ[i])) capQ.splice(i,1);
  const cut=capBusy&&!paused&&capStale(capEl.textContent);
  _s(key); if(cut&&capBusy) capNext(true); }; })(story);
capNext=(function(_c){ return function(cancelVoice){ if(!paused) while(capQ.length&&capStale(capQ[0])) capQ.shift(); return _c.apply(this,arguments); }; })(capNext);
loadLevel=(function(_l){ return function(){ CAPSRC.clear(); return _l.apply(this,arguments); }; })(loadLevel);
// 읽는 중이라도 주인공이 그 자리를 한참 지나가면 그 줄은 거기서 끝낸다(다음 줄도 같은 규칙으로 걸러진다)
step=(function(_s){ return function(dt){ _s(dt); if(!capBusy||paused||titleOn) return; const s=CAPSRC.get(capEl.textContent); if(!s||!LV||s.lv!==LV.id) return;
  if(focus().x-s.x>CAP_PASS*1.4) capNext(true); }; })(step);
