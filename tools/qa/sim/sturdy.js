// 고장 속에서도 버티는가: 저장 실패, 연결 끊김, 두 탭 동시 사용을 일부러 일으켜, 게임이 죽지 않고 진행을 잃지 않는지 본다. node sturdy.js
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const http=require('http'), fs=require('fs'), path=require('path'), ROOT=path.resolve(__dirname,process.env.GAMEDIR||'../../..');
const MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,r)=>{ const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0])); fs.readFile(f,(e,b)=>{ if(e){ r.writeHead(404); r.end(); } else { r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'}); r.end(b); } }); });
(async()=>{ await new Promise(k=>srv.listen(0,'127.0.0.1',k)); const URL0='http://127.0.0.1:'+srv.address().port+'/index.html';
  const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const res=[];
  const T=async(name,fn)=>{ const cx=await b.newContext({viewport:{width:844,height:390}}); const errs=[]; cx.on('page',p=>p.on('pageerror',e=>errs.push(e.message))); await cx.route(/googleapis|gstatic|google\.com/,r=>r.abort()); let why; try{ why=await fn(cx,errs); }catch(e){ why='오류 '+e.message.split('\n')[0].slice(0,160); } res.push(!why); console.log((why?'FAIL ':'PASS ')+name+(why?': '+why:'')); await cx.close(); };
  const open=async(cx,init)=>{ const p=await cx.newPage(); if(init) await p.addInitScript(init); await p.goto(URL0); await p.waitForTimeout(700); return p; };
  const win=(p,id)=>p.evaluate(id=>{ __g.startLevel(id); saveBest([true,true,false],50); },id);   // 판을 깼을 때와 같은 저장
  const has=(p,id)=>p.evaluate(id=>stBits(id),id);
  const seed=async cx=>{ const p=await open(cx); for(const id of ['s11','s12','s13']) await win(p,id); return p; };
  await T('초기화 저장을 모두 거부하면 기존 기록과 설정을 보존한다',async cx=>{
    const p=await seed(cx);
    await p.evaluate(()=>{
      localStorage.setItem('wakppu.lang','ko');
      Storage.prototype.setItem=()=>{ throw new DOMException('denied','SecurityError'); };
      document.getElementById('s_bReset').click();
      document.querySelector('#resetq .rqyes').click();
    }).catch(()=>{});
    await p.waitForTimeout(800);
    if(!await p.evaluate(()=>!!document.getElementById('resetq'))) return '실패했는데 다시 시작함';
    const q=await open(cx);
    if(!await has(q,'s13')||await q.evaluate(()=>localStorage.getItem('wakppu.lang'))!=='ko') return '실패한 초기화가 기존 자료를 삭제함';
  });
  await T('부분 초기화 성공 뒤 새 탭과 옛 탭 모두 새 세대를 따른다',async cx=>{
    const p=await seed(cx), old=await open(cx);
    await p.evaluate(()=>{
      localStorage.setItem('wakppu.s11','7');
      const put=Storage.prototype.setItem, del=Storage.prototype.removeItem;
      Storage.prototype.setItem=function(k,v){ if(k===STORE.key) throw new DOMException('denied','SecurityError'); return put.call(this,k,v); };
      Storage.prototype.removeItem=function(k){ if(k==='wakppu.s11') throw new DOMException('denied','SecurityError'); return del.call(this,k); };
      document.getElementById('s_bReset').click();
      document.querySelector('#resetq .rqyes').click();
    }).catch(()=>{});
    try{ await old.waitForFunction(()=>!stBits('s13')&&!stBits('s11'),null,{timeout:15000}); }catch(_){ return '예비본 초기화가 옛 탭에 전달되지 않음'; }
    const q=await open(cx);
    if(await has(q,'s11')||await has(q,'s13')) return '옛 자료가 초기화 뒤 되살아남';
    await win(old,'s14');
    await q.reload(); await q.waitForTimeout(700);
    if(await has(q,'s13')||!await has(q,'s14')) return '초기화 뒤 새 진행이 잘못 합쳐짐';
  });
  await T('원본 손상 뒤 저장에 계속 실패해도 재시작하면 예비본이 남는다',async cx=>{
    const p=await seed(cx);
    await p.evaluate(()=>{
      localStorage.setItem(STORE.key,'{');
      Storage.prototype.setItem=()=>{ throw new DOMException('full','QuotaExceededError'); };
    });
    await win(p,'s14');
    if(!await p.evaluate(()=>STORE.dirty)) return '실패 상태 누락';
    await p.close();
    const q=await open(cx);
    if(!await has(q,'s13')) return '마지막 정상 예비본이 사라짐';
  });
  await T('쓰기 권한 오류가 나도 예비본과 플레이 기록을 지우지 않는다',async cx=>{
    const p=await seed(cx);
    return p.evaluate(()=>{
      const log='wakppu.playlog', bak=localStorage.getItem(STORE.bak);
      localStorage.setItem(log,'[{}]');
      Storage.prototype.setItem=()=>{ throw new DOMException('denied','SecurityError'); };
      if(saveProg()) return '실패를 성공으로 처리함';
      if(!bak||localStorage.getItem(STORE.bak)!==bak||localStorage.getItem(log)!=='[{}]') return '기존 기록 삭제';
    });
  });
  // 저장 공간의 크기를 글자 수로 정한다. 진행을 바로 넣어 가며 한 글자 단위로 가득 찬 때를 만든다
  const small=()=>{ const o=Storage.prototype.setItem; window.__name='QuotaExceededError'; window.__cap=1e9;
    window.__used=()=>{ let n=0; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); n+=k.length+localStorage.getItem(k).length; } return n; };
    Storage.prototype.setItem=function(k,v){ const w=localStorage.getItem(k); if(__used()-(w===null?0:k.length+w.length)+k.length+String(v).length>__cap) throw new DOMException('full',__name); return o.call(this,k,v); };
    window.__add=ids=>{ for(const id of ids) PROG.st[id]={b:7,t:33}; return saveProg(); }; };
  await T('예비본만 뒤처진 채 공간이 차도 다음 진행이 저장된다',async cx=>{ const p=await open(cx,small);
    const r=await p.evaluate(()=>{ __add(['s11']); localStorage.removeItem('wakppu.playlog'); const n=localStorage.getItem(STORE.key).length; __add(['s12']); const d=localStorage.getItem(STORE.key).length-n;
      __cap=__used()+d+5; __add(['s13']); if(localStorage.getItem(STORE.key)===localStorage.getItem(STORE.bak)) return '상황을 만들지 못함'; return __add(['s14'])?'':'저장하지 못함'; }); if(r) return r;
    await p.close(); const q=await open(cx); if(!await has(q,'s14')) return '1-4 기록이 사라짐'; });
  await T('원본이 깨지고 공간이 차도 예비본 자리에 새 진행이 저장된다',async cx=>{ const p=await open(cx,small);
    const r=await p.evaluate(()=>{ __add(['s11','s12']); localStorage.removeItem('wakppu.playlog'); localStorage.setItem(STORE.key,'{'); __cap=__used()+60; return __add(['s13'])?'':'저장하지 못함'; }); if(r) return r;
    await p.close(); const q=await open(cx); if(!await has(q,'s13')||!await has(q,'s12')) return '진행이 사라짐'; });
  await T('원본이 깨진 동안 예비본에만 있던 진행을 덮어쓰지 않는다',async cx=>{ const p=await open(cx,small);
    await p.evaluate(()=>{ __add(['s11']); const o=JSON.parse(localStorage.getItem(STORE.bak)); o.st.s21={b:3,t:40}; localStorage.setItem(STORE.bak,JSON.stringify(o)); localStorage.setItem(STORE.key,'{'); __add(['s12']); });
    await p.close(); const q=await open(cx); if(!await has(q,'s21')) return '예비본의 진행이 사라짐'; });
  for(const [name,log,err] of [['깨진 플레이 기록','broken','QuotaExceededError'],['100개가 안 되는 플레이 기록','few','QuotaExceededError'],['오류 이름이 다른 브라우저의 플레이 기록','few','NS_ERROR_DOM_QUOTA_REACHED']])
    await T(name+'이 자리를 차지해도 진행이 저장된다',async cx=>{ const p=await open(cx,small);
      return p.evaluate(([log,err])=>{ __add(['s11']); localStorage.setItem('wakppu.playlog',log==='broken'?'['+'x'.repeat(5000):JSON.stringify(Array.from({length:90},(_,i)=>({id:'s11',at:i,x:'x'.repeat(50)})))); __cap=__used(); __name=err;
        if(!__add(['s12','s13','s14','s21','s22','s23','s24','s31'])) return '저장하지 못함'; if(log==='few'&&JSON.parse(localStorage.getItem('wakppu.playlog')||'[]').length!==20) return '필요한 만큼만 줄이지 않음'; },[log,err]); });
  await T('끝내 저장하지 못하면 내놓은 플레이 기록과 예비본을 되돌린다',async cx=>{ const p=await open(cx,small);
    return p.evaluate(()=>{ __add(['s11']); localStorage.setItem('wakppu.playlog',JSON.stringify([{id:'s11',ok:1}])); const keys=[STORE.key,STORE.bak,'wakppu.playlog'], before=JSON.stringify(keys.map(k=>localStorage.getItem(k))); const o=Storage.prototype.setItem, old=localStorage.getItem(STORE.key); Storage.prototype.setItem=function(k,v){ if(k.startsWith(STORE.key)&&v!==old) throw new DOMException('full','QuotaExceededError'); return o.call(this,k,v); }; if(__add(['s12'])) return '상황을 만들지 못함'; if(JSON.stringify(keys.map(k=>localStorage.getItem(k)))!==before) return '기록이 달라짐'; }); });
  await T('공간이 꽉 차고 예비본이 뒤처져 있어도 새 진행을 저장한다',async cx=>{
    const p=await seed(cx), old=await p.evaluate(()=>localStorage.getItem(STORE.bak)); for(const id of ['s14','s21']) await win(p,id);
    await p.evaluate(old=>{ localStorage.setItem('wakppu.playlog','[]'); localStorage.setItem(STORE.bak,old); let s='y'.repeat(1<<20), i=0; while(s.length){ try{ for(;;) localStorage.setItem('fill'+i++,s); }catch(_){ } s=s.slice(Math.ceil(s.length/2)); } },old);
    for(const id of ['s22','s23']) await win(p,id); await p.close();
    const q=await open(cx); if(!await has(q,'s23')) return '새 진행이 저장되지 않음';
  });
  await T('저장이 잠깐 실패해도 나중에 저장된다',async cx=>{ const p=await open(cx,()=>{ const o=Storage.prototype.setItem; Storage.prototype.setItem=function(){ if(window.__full) throw new DOMException('x','QuotaExceededError'); return o.apply(this,arguments); }; }); await win(p,'s11'); await p.evaluate(()=>{ window.__full=1; }); await win(p,'s12'); await p.evaluate(()=>{ window.__full=0; }); await p.waitForTimeout(7000); const q=await open(cx); if(!await has(q,'s12')) return '1-2 기록이 사라짐'; });
  await T('저장 공간이 차면 플레이 기록을 줄여서라도 진행을 저장한다',async cx=>{ const p=await open(cx); await p.evaluate(()=>{ localStorage.setItem('wakppu.playlog',JSON.stringify(Array.from({length:600},(_,i)=>({id:'s11',ok:1,sec:i,falls:0,comp:'wakppu',v:1,at:i,law:['x'.repeat(200)]})))); let s='y'.repeat(1<<20); let i=0; try{ for(;;) localStorage.setItem('fill'+i++,s); }catch(_){ } while(s.length>1){ s=s.slice(s.length/2); try{ for(;;) localStorage.setItem('fill'+i++,s); }catch(_){ } } }); for(const id of ['s11','s12','s13','s14','s21','s22']) await win(p,id); const q=await open(cx); if(!await has(q,'s22')) return '진행이 저장되지 않음'; });
  await T('저장 자료가 깨져도 진행이 돌아온다',async cx=>{ let p=await seed(cx); await p.close(); p=await open(cx); await p.close(); p=await cx.newPage(); await p.goto(URL0.replace('index.html','icons/icon-192.png')); await p.evaluate(()=>localStorage.setItem('wakppu.prog',localStorage.getItem('wakppu.prog').slice(0,40))); await p.close(); p=await open(cx); if(!await has(p,'s12')) return '진행이 모두 사라짐'; });
  await T('저장소를 아예 못 써도 게임은 켜진다',async(cx,errs)=>{ const p=await open(cx,()=>{ Object.defineProperty(window,'localStorage',{get(){ throw new DOMException('denied','SecurityError'); }}); }); await win(p,'s11'); if(errs.length) return errs[0]; if(!await has(p,'s11')) return '이번 놀이의 진행도 기억하지 못함'; });
  await T('두 탭에서 함께 해도 둘 다 남는다',async cx=>{ const a=await seed(cx), c=await open(cx); await win(a,'s14'); await win(c,'s21'); await win(a,'s22'); await c.evaluate(()=>{ PROG.comps.push('torr'); saveProg(); }); await a.waitForTimeout(1200); /* 둘이 끝없이 주고받지 않는다 */ const n0=await a.evaluate(()=>{ window.__w=0; const o=Storage.prototype.setItem; Storage.prototype.setItem=function(k){ if(k==='wakppu.prog') __w++; return o.apply(this,arguments); }; PROG.sel='torr'; saveProg(); return 0; }); await a.waitForTimeout(2500); if(await a.evaluate(()=>__w)>3) return '저장을 끝없이 주고받음'; const q=await open(cx); const v=await q.evaluate(()=>['s14','s21','s22'].filter(id=>!stBits(id)).concat(PROG.comps.includes('torr')?[]:['torr'])); if(v.length) return '사라진 것 '+v.join(','); });
  await T('한 탭에서 처음부터를 누르면 다른 탭이 되살리지 않는다',async cx=>{ const a=await seed(cx), c=await open(cx); await a.evaluate(()=>{ document.getElementById('s_bReset').click(); document.querySelector('#resetq .rqyes').click(); }); await a.waitForTimeout(1200); if(await has(a,'s12')) return '지워지지 않음'; await win(c,'s14'); const q=await open(cx); if(await has(q,'s12')) return '지운 진행이 되살아남'; if(!await has(q,'s14')) return '지운 뒤에 깬 것이 없음'; });
  await T('파일 하나를 못 받아도 온전하게 켜진다',async(cx,errs)=>{ let n=0; await cx.route(/\/rules\.js/,r=>n++<1?r.abort():r.continue()); const p=await open(cx); await p.waitForTimeout(5000); const ok=await p.evaluate(()=>typeof withHit==='function'&&typeof LAW==='object'); if(!ok) return 'rules.js가 빠진 채로 켜짐, 오류 '+errs.length+'건'; });
  await T('파일을 끝내 못 받으면 다시 시도할 길을 보여 준다',async cx=>{ await cx.route(/\/rules\.js/,r=>r.abort()); const p=await open(cx); await p.waitForTimeout(12000); if(!await p.evaluate(()=>!!document.querySelector('#netfail:not([hidden])'))) return '아무 안내 없이 망가진 게임이 켜짐'; });
  await T('소리를 못 받았다가 연결되면 소리가 돌아온다',async cx=>{ let down=true; await cx.route(/\/audio\//,r=>down?r.abort():r.continue()); const p=await open(cx); await p.mouse.click(420,300); await p.waitForTimeout(1500); down=false; await p.evaluate(()=>dispatchEvent(new Event('online'))); await p.waitForTimeout(9000); const n=await p.evaluate(()=>Object.keys(SMP).length); if(n<20) return '받은 소리 '+n+'개'; });
  await T('앱은 저장할 때마다 휴대폰에도 바로 적고, 웹 저장이 비어도 거기서 되찾는다',async cx=>{ await cx.exposeFunction('__npPut',(k,v)=>{ nat[k]=v; }); const nat={}; const init=n=>{ window.WakppuStore={get:k=>n[k]||'',put:(k,v)=>{ n[k]=v; __npPut(k,v); return true; }}; }; const p=await cx.newPage(); await p.addInitScript(init,{}); await p.goto(URL0); await p.waitForTimeout(700); await win(p,'s11'); await win(p,'s12'); await p.waitForTimeout(100); await p.evaluate(()=>localStorage.clear()); await p.close(); const q=await cx.newPage(); await q.addInitScript(init,nat); await q.goto(URL0); await q.waitForTimeout(700); if(!await has(q,'s12')) return '되찾지 못함'; });
  const bad=res.filter(x=>!x).length; console.log(bad?'STURDY FAIL '+bad+'/'+res.length:'STURDY OK '+res.length); process.exitCode=bad?1:0; await b.close(); srv.close(); })();
