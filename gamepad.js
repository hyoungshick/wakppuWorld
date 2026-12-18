// ════════ 게임패드와 키보드: 메뉴부터 엔딩까지 손가락 없이 ════════
// 게임: 왼쪽 스틱(방향키)으로 누를 자리를 옮기고, A(스페이스)를 누르고 있으면 땅이 꺼지고 떼면 쏜다. X(X 키) 껍질 깨기, START(Esc) 쉬기
// 메뉴: 방향으로 고르고 A(엔터)로 누르고 B(Esc)로 돌아간다
'use strict';
Object.assign(I18N.en,{padTip:'A: press and launch · Stick: aim · X: pop shell'});
Object.assign(I18N.ko,{padTip:'A: 누르고 쏘기 · 스틱: 누를 자리 · X: 껍질 깨기'});
const GP={off:140,prev:{},foc:null,kb:{},taps:null,keys:new Map(),last:0,used:false,rep:0,tipped:false,held:false,padA:false};
{ const st=document.createElement('style'); st.textContent=`.gpf{outline:4px solid #ffb84d!important;outline-offset:3px;border-radius:14px}
#gptip{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9;background:rgba(60,48,66,.86);color:#fff;border-radius:14px;padding:8px 14px;font:700 13px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;pointer-events:none;transition:opacity .5s;white-space:nowrap}`; document.head.appendChild(st); }
const KMAP={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',' ':'a',Enter:'a',z:'a',Z:'a',x:'x',X:'x',c:'y',C:'y',p:'st',P:'st',Backspace:'b'};
// 한글 입력 중에는 key가 자모나 Process일 수 있다. 뗄 때는 처음 누른 물리 키를 따라간다.
const KCODE={KeyZ:'a',KeyX:'x',KeyP:'st',Space:'a',Enter:'a',NumpadEnter:'a'};
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey) return;
  if(e.target&&(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)) return;
  const k=KMAP[e.key]||KCODE[e.code];
  if(!k) return;
  e.preventDefault();
  if(e.repeat) return;
  GP.keys.set(e.code||e.key.toLowerCase(),k);
  // 한 프레임 사이에 눌렀다 뗀 키도 다음 입력 처리에서 한 번 읽는다.
  if(!GP.kb[k]) (GP.taps||(GP.taps={}))[k]=true;
  GP.kb[k]=true; GP.used=true;
});
addEventListener('keyup',e=>{
  const id=e.code||e.key.toLowerCase(), k=GP.keys.get(id);
  if(!k) return;
  GP.keys.delete(id);
  // 스페이스, Z, Enter 중 하나만 떼도 나머지 키로 계속 누르고 있을 수 있다.
  GP.kb[k]=Array.from(GP.keys.values()).includes(k);
});
function gpRead(){ const s={x:0,y:0,a:false,b:false,x2:false,y2:false,st:false}; let pad=null; try{ for(const p of (navigator.getGamepads?navigator.getGamepads():[])) if(p&&p.connected){ pad=p; break; } }catch(_){ }
  // 연결 해제 이벤트보다 폴링이 빠른 프레임에도 버튼을 뗀 것으로 처리하지 않는다.
  if(GP.pad&&(!pad||GP.pad.index!==pad.index)&&typeof onPadLost==='function') onPadLost(GP.pad.index);
  if(pad){ const B=i=>!!(pad.buttons[i]&&pad.buttons[i].pressed), ax=pad.axes[0]||0, ay=pad.axes[1]||0; s.x=Math.abs(ax)>0.25?ax:0; s.y=Math.abs(ay)>0.4?ay:0; if(B(14)) s.x=-1; if(B(15)) s.x=1; if(B(12)) s.y=-1; if(B(13)) s.y=1;
    s.a=B(0); s.b=B(1); s.x2=B(2); s.y2=B(3)||B(5)||B(7); s.st=B(9); if(s.a||s.b||s.x2||s.y2||s.st||s.x||s.y) GP.used=true; GP.pad=pad; }
  GP.padA=s.a; // 키보드 입력을 합치기 전에 패드의 실제 누름을 기억한다.
  const k=GP.taps?{...GP.kb,...GP.taps}:GP.kb;
  GP.taps=null;
  if(k.l) s.x=-1; if(k.r) s.x=1; if(k.u) s.y=-1; if(k.d) s.y=1; if(k.a) s.a=true; if(k.x) s.x2=true; if(k.y) s.y2=true; if(k.st){ s.st=true; } if(k.b) s.b=true; return s; }
function gpVisible(el){ return el&&!el.hidden&&el.offsetParent!==null; }
function gpLayer(){ const ids=['resetq','langpick','hsIntro','nfriend','plog','book','mCard','village','settings','result','endcard','pause','map','title']; for(const id of ids){ const el=document.getElementById(id); if(!el||el.hidden) continue; if(id==='pause'&&!paused) continue; if(id==='hsIntro'&&getComputedStyle(el).display==='none') continue; if(el.offsetParent===null&&getComputedStyle(el).position!=='fixed') continue; if(getComputedStyle(el).display==='none'||getComputedStyle(el).visibility==='hidden') continue; return el; } return null; }
function gpButtons(L){ return [...L.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden'); }
function gpFocus(el){ if(GP.foc) GP.foc.classList.remove('gpf'); GP.foc=el; if(el) el.classList.add('gpf'); }
function gpMove(L,dx,dy){
  // 좁은 화면에서 두 선택 버튼이 위아래로 접혀도 같은 방향키를 쓸 수 있다.
  if(L.id==='nfriend'){ gpFocus(L.querySelector((dx||dy)>0?'.go':'.keep')); return; }
  // Keep the action focus visible while vertical directions scroll the log table.
  if(L.id==='plog'&&dy){ const tb=L.querySelector('.tb'); tb.scrollTop+=dy*Math.max(24,Math.floor(tb.clientHeight*.75)); return; }
  const bs=gpButtons(L); if(!bs.length) return; if(!GP.foc||!bs.includes(GP.foc)){ gpFocus(L.querySelector('.go,.tplay,#bNext,.nd2.cur')&&bs.includes(L.querySelector('.go,.tplay,#bNext,.nd2.cur'))?L.querySelector('.go,.tplay,#bNext,.nd2.cur'):bs[0]); return; }
  // Keep the right-hand map column reachable even when a wide bonus label
  // shifts its center away from the village and boss buttons.
  if(L.id==='map'&&dy){
    const next=GP.foc.id==='mVil'&&dy>0?'#mBonus':
      GP.foc.id==='mBonus'?(dy<0?'#mVil':'#mPath .boss'):null;
    const target=next&&bs.find(b=>b.matches(next));
    if(target){ gpFocus(target); return; }
  }
  const r0=GP.foc.getBoundingClientRect(), cx=r0.left+r0.width/2, cy=r0.top+r0.height/2; let best=null, bs2=1e9; for(const b of bs){ if(b===GP.foc) continue; const r=b.getBoundingClientRect(), x=r.left+r.width/2-cx, y=r.top+r.height/2-cy, along=x*dx+y*dy, perp=Math.abs(x*dy)+Math.abs(y*dx); if(along<8) continue; const sc=along+perp*2.2; if(sc<bs2){ bs2=sc; best=b; } } if(best) gpFocus(best); }
function gpClick(el){ if(!el) return; const r=el.getBoundingClientRect(), o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:77,pointerType:'mouse'}; el.dispatchEvent(new PointerEvent('pointerdown',o)); el.dispatchEvent(new PointerEvent('pointerup',o)); el.click(); }
function gpTip(){ if(GP.tipped) return; GP.tipped=true; const d=document.createElement('div'); d.id='gptip'; d.textContent=tr('padTip'); document.body.appendChild(d); setTimeout(()=>{ d.style.opacity=0; setTimeout(()=>d.remove(),600); },5200); }
function gpGame(s,E,dt){ if(GP.foc) gpFocus(null); if(E.st){ setPause(true); return; } if(state==='respawn') return; const f=focus();
  if(s.x){ GP.off=clamp(GP.off+s.x*460*dt,-320,320); GP.last=T; }
  if(E.a){ audioInit(); gpTip(); if(state==='trapped'){ startTrapBreak(); return; } if(!press){ __g.hold(f.x+GP.off); pressStart(); GP.held=true; } }
  if(GP.held&&press&&press.fixed){ if(s.a) press.wx=f.x+GP.off; else { const p=press; press=null; pressStop(); GP.held=false; const dn=doRelease(p); if(dn>0.12){ sndPong(dn); vib(Math.round(6+dn*14)); if(dn>0.45) stats.launched=true; } } } else if(!s.a) GP.held=false;
  if(E.x2){ if(state==='shell'){ if(LV.burst) startSelfBurst(); else { ball.sq=0.9; sndSquish(0.7); setFace('happy',0.7); } } else if(state==='trapped') startTrapBreak(); }
}
const GP_CANCEL={resetq:'.rqno',nfriend:'.keep',plog:'.x'};
function gpDismissOverlay(L){
  if(!L) return false;
  const id=L.id, close=GP_CANCEL[id];
  if(close) L.querySelector(close).click();
  else if(id==='mCard') L.hidden=true;
  else if(id==='village') closeVillage();
  else if(id==='settings') document.getElementById('bSetX').click();
  else if(id==='pause') setPause(false);
  else if(id==='map') document.getElementById('mBack').click();
  else if(id==='book') bookEnd();
  else return false;
  GP.taps=null;
  gpFocus(null);
  return true;
}
function gpMenu(L,s,E,dt){ if(GP.held&&press&&press.fixed){ press=null; pressStop(); GP.held=false; }
  const id=L.id;
  if(E.b||(E.st&&id==='pause')){ gpDismissOverlay(L); return; }
  if(GP_CANCEL[id]){
    // 뒤 화면의 버튼을 누르지 않도록 현재 창의 안전한 선택지부터 시작한다.
    if(!GP.foc||!L.contains(GP.foc)){
      gpFocus(L.querySelector(GP_CANCEL[id]));
      if(id==='resetq') return; // 창을 연 입력으로 바로 초기화를 선택하지 않는다.
    }
  }
  const dir=s.x||s.y; if(dir){ GP.rep-=dt; if(E.dir||GP.rep<=0){ GP.rep=E.dir?0.34:0.16; gpMove(L,Math.abs(s.x)>Math.abs(s.y)?Math.sign(s.x):0,Math.abs(s.x)>Math.abs(s.y)?0:Math.sign(s.y)); } }
  if(E.a){ audioInit(); if(id==='hsIntro'){ gpClick(L); return; } if(id==='book'){ if(GP.foc&&GP.foc.classList.contains('skip')&&gpVisible(GP.foc)) bookEnd(); else bookPage(BOOK.i+1); return; } if(id==='result'&&RES.on&&RES.step<9){ finishResult(); return; }
    const bs=gpButtons(L); if(!GP.foc||!bs.includes(GP.foc)){ gpMove(L,1,0); if(id==='title'||id==='mCard') gpClick(GP.foc); return; } gpClick(GP.foc); }
}
{ let lt=performance.now(); (function loop(now){ const dt=Math.min(0.05,(now-lt)/1000); lt=now; try{ const s=gpRead(), P=GP.prev, E={a:s.a&&!P.a,b:s.b&&!P.b,x2:s.x2&&!P.x2,y2:s.y2&&!P.y2,st:s.st&&!P.st,dir:(!!(s.x||s.y))&&!(P.x||P.y)}; GP.prev=s;
      if(GP.used){ const L=gpLayer(); if(L) gpMenu(L,s,E,dt); else gpGame(s,E,dt); } }catch(_){ } requestAnimationFrame(loop); })(lt); }
// 누를 자리 표시
{ const _mf=drawMechFront; drawMechFront=function(x0,x1){ _mf(x0,x1); if(!GP.used||!isPadOrKey()||titleOn||stage.cleared||state==='respawn'||state==='trapped') return; const f=focus(), x=f.x+GP.off, y=gY(x), on=GP.held; ctx.save(); ctx.strokeStyle=on?'rgba(240,160,60,.95)':'rgba(255,255,255,.9)'; ctx.lineWidth=3; ctx.setLineDash(on?[]:[6,6]); ctx.beginPath(); ctx.ellipse(x,y+3,26,8,0,0,TAU); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle=on?'rgba(240,160,60,.95)':'rgba(120,100,90,.75)'; ctx.beginPath(); ctx.moveTo(x-8,y-26+Math.sin(T*6)*3); ctx.lineTo(x+8,y-26+Math.sin(T*6)*3); ctx.lineTo(x,y-12+Math.sin(T*6)*3); ctx.fill(); ctx.restore(); }; }
// 진동은 패드로도
vib=(function(_v){ return function(p){ _v(p); try{ if(GP.used&&GP.pad&&GP.pad.vibrationActuator&&vibOn!==false){ const ms=Array.isArray(p)?p.reduce((a,b)=>a+b,0):(p||10); GP.pad.vibrationActuator.playEffect('dual-rumble',{duration:Math.min(300,ms*2),strongMagnitude:Math.min(1,ms/40),weakMagnitude:0.5}); } }catch(_){ } }; })(vib);
