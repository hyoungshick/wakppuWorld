// Regression checks for bugs found in review. Run: npm run qa   (needs playwright and Chrome; set CHROME to the browser path)
const path=require('path'); let pw; try{ pw=require('playwright'); }catch(_){ pw=require('/opt/npm-tools/node_modules/playwright'); }
const URL='file://'+path.resolve(__dirname,'../../index.html')+'?unlock=1';
(async()=>{ const b=await pw.chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{ window.__qaDirectBoss=1; window.__qaAlone=1; /* 기록을 지워 가며 잰다. 합치기는 sim/sturdy.js가 본다 */ }); await pg.goto(URL); await pg.waitForTimeout(500);
  const R=await pg.evaluate(()=>{ const out={fail:[]}; const g=__g, F=(m)=>out.fail.push(m); beatNow=()=>T/BEAT;
    const ids=[]; for(const w of ORDER) for(const id of w) ids.push(id);
    // 1. every level loads; soldiers stay near home; hidden friends: three, apart; no squeeze traps
    for(const id of ids){ try{ g.startLevel(id); }catch(e){ F(id+' load '+e.message); continue; } const L=LV;
      const home=waxes.filter(o=>o.type==='soldier'&&!o.boss).map(o=>[o,o.kind==='grunt'||!o.kind?o.x0:o.fx]);
      for(let i=0;i<120*8;i++) g.step(1/120);
      for(const [o,x] of home){ const lim=o.sq?1000:o.kind==='roller'?1400:o.kind==='flyer'?400:o.kind==='bomber'?900:Math.max(o.range||0,o.prange||0)+60; if(Math.abs(o.x-x)>lim) F(id+' '+(o.kind||'soldier')+' drifted '+Math.round(o.x-x)); }
      if(!L.boss){ const hs=waxes.filter(o=>o.type==='cage'&&o.hidden); if(hs.length!==3) F(id+' hidden='+hs.length);
        for(let i=0;i<hs.length;i++) for(let j=i+1;j<hs.length;j++) if(Math.hypot(hs[i].x-hs[j].x,hs[i].y-hs[j].y)<200) F(id+' hidden overlap at '+Math.round(hs[i].x));
        if(new Set(hs.map(o=>o.hi)).size!==hs.length) F(id+' hidden ids'); }
      // squeeze: a walkable gap under a non-low rock that narrows below the largest ball (108) while still open (>8)
      for(const k of rocks){ if(k.low||k.h>1400||k.pan||k.gate||k.key||k.bgate||k.candle||k.teach) continue; let prev=null; for(let x=k.x;x<=k.x+k.w;x+=25){ const gap=gY(x)-(k.y+k.h); if(gap>8&&gap<100&&prev!==null&&prev>=100) { F(id+' squeeze under rock at '+Math.round(x)+' gap '+Math.round(gap)); break; } prev=gap; } } }
      // a wax floating just above a walkable rock top blocks the soft body, which cannot break it there
      for(const k of rocks){ if(k.h>1400||k.w<120||k.pan||k.gate||k.key||k.bgate) continue; for(const o of waxes){ if(o.type==='soldier'||o.type==='plate'||o.x<k.x||o.x>k.x+k.w) continue; const half=o.round?o.r:o.h/2, gap=k.y-(o.y+half); if(gap>6&&gap<125&&k.y<gY(o.x)-60) F(id+' wax blocks rock top at '+Math.round(o.x)+' gap '+Math.round(gap)); } }
    // 2. signature scenes are present
    for(const [id,k] of Object.entries(SIGNATURE)){ if(!(LEVELS[id].M.pieces||[]).some(p=>p.k===k)) F('signature '+k+' missing in '+id); }
    // 3. one rainbow ball gives one fever
    g.startLevel('s12'); for(let i=0;i<60;i++) g.step(1/120); combo=9; comboT=2; fever=1; FV.call={x:ball.x,y:ball.y}; let fires=0, was=false; for(let i=0;i<120*16;i++){ g.step(1/120); if(FV.on&&!was) fires++; was=FV.on; } if(fires!==1) F('fever fired '+fires+' times'); if(combo!==0) F('combo not reset: '+combo);
    // 4. on-beat judgement needs a real launch
    g.startLevel('s12'); for(let i=0;i<120;i++) g.step(1/120); ball.y-=400; ball.gT=1; ball.on=false; const p0=GSX.perfects; T=Math.round(T/BEAT)*BEAT; doRelease({depth:DMAX,wx:ball.x+100,hold:0.5}); if(GSX.perfects!==p0) F('on-beat counted without a launch');
    return out; });
  // 4-1. every stage has its own meadow toy, standing clear of rocks, pits and foes; labels on screen never cover each other
  const toys=await pg.evaluate(()=>{ const out=[], seen=new Set(); for(const w of ORDER) for(const id of w){ if(id[0]==='b') continue; const D=TOYS[id]; if(!D){ out.push('no toy defined for '+id); continue; } if(seen.has(D.t.en+'')) out.push('toy repeated in '+id); seen.add(D.t.en+'');
      __g.startLevel(id); const M=TOY.on; if(!M){ out.push('no meadow in '+id); continue; } if(waxes.some(o=>o.alive&&o.type==='soldier'&&o.x>M.x0&&o.x<M.x1&&!(o.float&&gY(o.x)-o.y>330))) out.push('foe inside the meadow of '+id); if(PITS.some(p=>p.a<M.x1&&p.b>M.x0)) out.push('pit inside the meadow of '+id); }
    TXR.r.length=0; const L=[]; for(let i=0;i<4;i++) L.push(textSpot(W/2+i*8,H*0.5,160,30)); for(let i=0;i<4;i++) for(let j=0;j<i;j++) if(Math.abs(L[i][0]-L[j][0])<159&&Math.abs(L[i][1]-L[j][1])<29) out.push('labels overlap'); TXR.r.length=0; return out; });
  R.fail.push(...toys);
  // 4-2. the outer wax takes the first hit whatever its strength, then three cracks as before; removed springs still give a return point
  const over=await pg.evaluate(()=>{ const out=[], g=__g; g.startLevel('s12'); for(let i=0;i<60;i++) g.step(STEP); if(!ball.over) out.push('no outer wax at the start'); ball.inv=0; DMG=3; hurtShell(1); if(ball.cracks||ball.over||state!=='shell') out.push('outer wax did not take the hit'); ball.inv=0; DMG=1; hurtShell(1); if(ball.cracks!==1) out.push('second hit did not crack');
    for(const id of ['s33','s44']){ g.startLevel(id); if(!RETRY.marks.length) out.push('no return marks in '+id); }
    g.startLevel('s33'); breakOut(); const m=RETRY.marks.find(x=>x>15000); toShell(m-30,6); ball.vx=300; for(let i=0;i<40;i++) g.step(STEP); if(RETRY.cp!==m) out.push('mark did not plant a flag '+RETRY.cp+' '+m); fallPit(); respawn.x=m+400; for(let i=0;i<500&&state!=='shell';i++) g.step(STEP); if(Math.abs(ball.x-m)>300) out.push('did not return to the flag '+Math.round(ball.x)+' '+m); return out; });
  R.fail.push(...over);
  // 4-3. each friend guards the shell in its own way
  const guard=await pg.evaluate(()=>{ const out=[], g=__g, tick=n=>{ for(let i=0;i<n;i++) g.step(STEP); }, set=id=>{ g.startLevel('s12'); setComp(id); toShell(1000,3); ball.vx=0; tick(30); FOES.length=0; for(const o of waxes) if(o.type==='soldier') o.alive=false; };
    const hits=id=>{ set(id); MEND.used=true; ball.over=guardOf().over; let n=0; while(state==='shell'&&n<20){ ball.inv=0; DMG=1; hurtShell(1); n++; } return n; };
    const H=Object.fromEntries(COMP_ORDER.map(id=>[id,hits(id)])); if(!(H.sparkle<H.wakppu&&H.wakppu<H.chewy&&H.chewy<H.torr)) out.push('shell order '+JSON.stringify(H));
    { const bossHits=id=>{ loadLevel('b3'); setComp(id); toShell(1000,3); tick(5); MEND.used=true; ball.over=guardOf().over; let n=0; while(state==='shell'&&n<20){ ball.inv=0; DMG=1; hurtShell(1); n++; } return n; };
      for(const id of COMP_ORDER){ const n=bossHits(id), want=(()=>{ let {over:o,hp}=guardOf(id), c=0, k=0; while(c<hp){ const t=Math.min(2,o); o-=t; let r=2-t; if(!c) r=Math.min(r,hp-1); c+=r; k++; } return k; })(); if(n!==want||n>H[id]) out.push('boss blows on '+id+' '+n+' want '+want); } }
    set('wakppu'); toShell(1700,3); ball.vx=0; tick(20); ball.cracks=1; ball.crk=[mkCrack(0)]; hud.hurtT=T; tick(120*(GUARD.wakppu.heal+1)); if(ball.cracks!==0) out.push('Wakppu crack did not heal '+ball.cracks);
    set('rainbow'); ball.over=0; ball.cracks=1; hud.hurtT=T; ball.x=1500; tick(120*(GUARD.rainbow.regrow+1)); if(!ball.over) out.push('Rainbow outer wax did not grow back');
    set('sparkle'); ball.y-=300; ball.on=false; ball.gT=0.4; ball.inv=0; sparkleDash(ball.x+100); if(!(ball.inv>0.4)) out.push('Sparkle not safe while jumping');
    g.startLevel('s33'); setComp('chewy'); const p=PITS[1]; toShell(p.a-200,3); ball.x=(p.a+p.b)/2; ball.y=p.top+500; ball.on=false; fallPit(); if(state!=='shell') out.push('Chewy did not bounce out'); let ok=false; for(let i=0;i<200;i++){ g.step(STEP); if(ball.on&&ball.x>p.b-20&&ball.y<p.top+60) { ok=true; break; } } if(!ok) out.push('Chewy bounce did not reach the far side '+Math.round(ball.x-p.b)+' '+state);
    ball.x=(p.a+p.b)/2; ball.y=p.top+500; ball.on=false; fallPit(); if(state!=='respawn') out.push('Chewy bounces out again without a rest');
    return out; });
  R.fail.push(...guard);
  // 5. boss: a clear timer from an earlier run must not clear a restarted fight
  const boss=await pg.evaluate(async()=>{ __g.startLevel('b1'); for(let i=0;i<60;i++) __g.step(1/120); bossDefeat(MECH.boss,null); __g.startLevel('b1'); await new Promise(r=>setTimeout(r,2600)); return {cleared:stage.cleared,alive:!MECH.boss.dead}; });
  if(boss.cleared||!boss.alive) R.fail.push('boss restart auto-clear '+JSON.stringify(boss));
  // 6. progress is saved at the moment of clearing
  const sv=await pg.evaluate(()=>{ localStorage.removeItem('wakppu.prog'); for(const k in PROG.st) delete PROG.st[k]; PROG.hid={}; __g.startLevel('s12'); for(let i=0;i<60;i++) __g.step(1/120); stage.hidBits=5; clearStage(); const p=JSON.parse(localStorage.getItem('wakppu.prog')||'{}'); return {st:p.st&&p.st.s12,hid:p.hid&&p.hid.s12,v:villageCount()}; });
  if(!sv.st||!(sv.st.b&1)||sv.hid!==5||sv.v!==2) R.fail.push('save at clear '+JSON.stringify(sv));
  // 7. the 1-1 teaching ledges are low and a short or a long press both clear them
  const led=await pg.evaluate(()=>{ const g=__g, bad=[]; beatNow=()=>T/BEAT; g.startLevel('s11'); const ws=rocks.filter(k=>k.teach).map(k=>({x:k.x,h:Math.round(gB(k.x-12)-k.y)}));
    for(const w of ws){ if(w.h>110) bad.push('ledge '+w.x+' is '+w.h+' high'); for(const hold of [30,110]){ g.startLevel('s11'); g.breakOut(); for(let i=0;i<60;i++) g.step(1/120); toShell(w.x-130,1); for(let i=0;i<90;i++) g.step(1/120);
        g.hold(w.x-50); for(let i=0;i<hold;i++) g.step(1/120); g.up(); let ok=false; for(let i=0;i<300;i++){ g.step(1/120); if(focus().x>w.x+60) ok=true; } if(!ok) bad.push('ledge '+w.x+' not cleared with hold '+hold); } }
    if(ws.length!==2) bad.push('teach ledges='+ws.length); return bad; });
  R.fail.push(...led);
  // 8. dash pads: present in the roll stages, never under wax, a foe or a spring, and they do boost
  const dash=await pg.evaluate(()=>{ const g=__g, bad=[]; beatNow=()=>T/BEAT;
    for(const w of ORDER) for(const id of w){ g.startLevel(id); const chase=id==='s24'||id==='s54'; if(id[0]==='b'||chase){ if(id[0]==='b'&&DASH.length) bad.push(id+' has a dash pad'); continue; } if(!DASH.length) bad.push(id+' has no dash pad');
      for(const p of DASH){ if(waxes.some(o=>o.alive&&!o.float&&o.type!=='plate'&&o.x>p.x&&o.x<p.x+p.w)) bad.push(id+' pad '+Math.round(p.x)+' under wax'); if(springs.some(s=>s.x>p.x-20&&s.x<p.x+p.w+20)) bad.push(id+' pad '+Math.round(p.x)+' on a spring'); } }
    g.startLevel('s12'); const p=DASH.slice().sort((a,b)=>a.x-b.x)[0]; toShell(p.x+60,1); let v=0; for(let i=0;i<120;i++){ g.step(1/120); v=Math.max(v,ball.vx); } if(v<1200) bad.push('dash pad boost only '+Math.round(v)); return bad; });
  R.fail.push(...dash);
  // 8b. after every low gap there is enough wax (or a spring) to put the shell back on
  const lowg=await pg.evaluate(()=>{ const bad=[]; for(const w of ORDER) for(const id of w){ __g.startLevel(id); for(const k of rocks){ if(!k.low) continue; const x=k.x+k.w/2, n=WG.lumps.filter(q=>q.x>x&&q.x<x+760).length; if(n<WG.need&&!springs.some(s=>s.x>x&&s.x<x+760)) bad.push(id+' low gap at '+Math.round(x)+' has only '+n+' wax lumps after it'); } } return bad; });
  R.fail.push(...lowg);
  // 9. text: both languages have every key, every story line exists in both, in-stage Korean stays in the short game tone, and every line has a recording
  const txt=await pg.evaluate(()=>{ const bad=[], lines=[]; for(const k of Object.keys(I18N.en)) if(!(k in I18N.ko)) bad.push('ko lacks '+k); for(const k of Object.keys(I18N.ko)) if(!(k in I18N.en)) bad.push('en lacks '+k);
    for(const id of Object.keys(LEVELS)){ const st=LEVELS[id].story; if(!st){ if(id!=='play'&&!LEVELS[id].run&&!LEVELS[id].bonus) bad.push(id+' has no story lines'); continue; } for(const k of Object.keys(st)){ const v=st[k]; if(!v.en||!v.ko||v.en.length!==v.ko.length) bad.push(id+'.'+k+' languages differ');
        for(const t of v.ko||[]) if(/(니다|세요|어요|아요|해요)[.!?]*$/.test(t)) bad.push(id+'.'+k+' polite ending: '+t); for(const lang of ['en','ko']) for(const t of v[lang]||[]) lines.push(narrKey(lang,t)); } }
    for(const k of Object.keys(BOOKS)) for(const pg of BOOKS[k]) for(const lang of ['en','ko']) lines.push(narrKey(lang,pg[lang]));
    return {bad,lines}; });
  R.fail.push(...txt.bad);
  { const mani=JSON.parse(require('fs').readFileSync(path.resolve(__dirname,'../../audio/manifest.json'),'utf8')).sounds; const miss=[...new Set(txt.lines)].filter(k=>!mani[k]); const fs2=require('fs'), tdir=path.resolve(__dirname,'../../tasks'), open=fs2.readdirSync(tdir).some(f=>/^gemini-voice-\d+\.md$/.test(f)&&/^Status: open/m.test(fs2.readFileSync(path.join(tdir,f),'utf8')));
    if(miss.length&&!open) R.fail.push(miss.length+' narration lines have no recording and no open voice task (run node tools/narration-lines.js)'); else if(miss.length) console.log('note: '+miss.length+' narration lines wait for an open Gemini voice task');
    for(const k of Object.keys(mani)) for(const f of mani[k].files||[]) if(!require('fs').existsSync(path.resolve(__dirname,'../../audio',f))){ R.fail.push('manifest file missing: '+f); break; } }
  // 10. true ending: not at 59 friends, not before the normal ending, exactly once at 60, and the crown stays afterwards
  const te=await pg.evaluate(()=>{ const bad=[]; const all=()=>{ PROG.hidv=2; PROG.hid={}; for(const w of ORDER) for(const id of w) if(id[0]!=='b') PROG.hid[id]=7; };
    all(); PROG.trueEnd=0; PROG.ended=false; if(trueReady()) bad.push('true ending ready before the normal ending');
    PROG.ended=true; PROG.hid.s54=3; if(villageCount()!==59||trueReady()) bad.push('true ending ready at 59 friends');
    PROG.hid.s54=7; if(villageCount()!==60||!trueReady()) bad.push('true ending not ready at 60 friends');
    openMap(); if(!BOOK.on||BOOK.kind!=='true') bad.push('true ending did not start when the map opened'); if(!PROG.trueEnd) bad.push('true ending flag not saved');
    bookEnd(); document.getElementById('endcard').hidden=true; document.getElementById('endcard').classList.remove('true'); if(trueReady()) bad.push('true ending would play twice');
    openMap(); if(BOOK.on) bad.push('true ending replayed on the next map open'); if(BOOKS.true.length!==3) bad.push('true ending shots='+BOOKS.true.length); return bad; });
  R.fail.push(...te);
  // 11. boss run: every boss has a run level, it is long enough, has no hidden friends, and reaching its exit moves on to the boss
  const br=await pg.evaluate(async()=>{ const bad=[]; for(let w=1;w<=5;w++){ const rid='b'+w+'r'; if(!LEVELS[rid]){ bad.push(rid+' missing'); continue; } __g.startLevel(rid); if(LEN<8000) bad.push(rid+' short '+LEN); if(waxes.some(o=>o.hidden&&o.type==='cage')) bad.push(rid+' has hidden friends'); }
    __g.startLevel('b2r'); clearStage(); await new Promise(r=>setTimeout(r,1600)); if(LV.id!=='b2') bad.push('run exit went to '+LV.id); window.__qaDirectBoss=0; openMap(2); startLevel('b2'); if(LV.id!=='b2r') bad.push('map start did not go to the run: '+LV.id); window.__qaDirectBoss=1; return bad; });
  R.fail.push(...br);
  // A previous gate must not jump out of the map or skip a new run of the same stage.
  const gate=await pg.evaluate(async()=>{
    const bad=[];
    __g.startLevel('b2r'); clearStage(); openMap(2);
    await new Promise(r=>setTimeout(r,1500));
    if(!titleOn||LV.id!=='b2r') bad.push('old gate left the map');
    __g.startLevel('b2r'); clearStage(); __g.startLevel('b2r');
    await new Promise(r=>setTimeout(r,1500));
    if(LV.id!=='b2r'||stage.cleared) bad.push('old gate skipped restarted run');
    return bad;
  });
  R.fail.push(...gate);
  // A touch started before the gate cannot burst the shell during the BOSS banner.
  const gateTouch=await pg.evaluate(()=>{
    const bad=[];
    for(let w=1;w<=5;w++){
      const id='b'+w+'r';
      __g.startLevel(id);
      toShell(LV.exit-1,2);
      ball.vx=900; ball.y=gY(ball.x)-ball.r;
      cam.x=ball.x; cam.y=ball.y;
      const [clientX,clientY]=w2s(ball.x,ball.y);
      const touch=type=>cv.dispatchEvent(new PointerEvent(type,{pointerId:11,pointerType:'touch',clientX,clientY}));
      touch('pointerdown');
      if(!press?.shellTap) bad.push(id+' missing shell tap');
      step(STEP);
      if(!stage.cleared||press) bad.push(id+' gate did not cancel touch');
      touch('pointerup');
      if(ball.crumb||state!=='shell') bad.push(id+' shell burst during banner');
    }
    return bad;
  });
  R.fail.push(...gateTouch);
  // Backgrounding during the BOSS banner must not start an unattended fight.
  const gatePause=await pg.evaluate(()=>{
    const bad=[], timer=window.setTimeout;
    for(const hidden of [true,false]){
      const key=hidden?'hidden':'hasFocus', original=Object.getOwnPropertyDescriptor(document,key);
      let enter;
      try{
        __g.startLevel('b2r');
        window.setTimeout=(fn,ms,...args)=>{
          if(ms===1300){ enter=fn; return 0; }
          return timer(fn,ms,...args);
        };
        clearStage();
        window.setTimeout=timer;
        Object.defineProperty(document,key,{configurable:true,value:hidden?true:()=>false});
        if(hidden) document.dispatchEvent(new Event('visibilitychange'));
        else window.dispatchEvent(new Event('blur'));
        enter();
        if(LV.id!=='b2'||!paused||pauseEl.hidden) bad.push('boss running after '+key+' during banner');
      } finally {
        window.setTimeout=timer;
        if(original) Object.defineProperty(document,key,original);
        else delete document[key];
      }
      document.getElementById('bResume').click();
      if(paused||LV.id!=='b2'||!MECH.boss) bad.push('boss resume failed after '+key);
    }
    return bad;
  });
  R.fail.push(...gatePause);
  // The map is still a menu when focus is lost during its closing animation.
  const mapPause=await pg.evaluate(()=>{
    const bad=[], raf=window.requestAnimationFrame;
    for(const key of ['hidden','hasFocus']){
      const original=Object.getOwnPropertyDescriptor(document,key);
      try{
        openMap(1);
        document.querySelector('#mPath [data-id="s12"]').click();
        const frames=[];
        window.requestAnimationFrame=fn=>frames.push(fn);
        document.querySelector('#mCard .go').click();
        window.requestAnimationFrame=raf;
        if(!MAPGO.busy||!titleOn) return ['map transition did not start'];
        Object.defineProperty(document,key,{configurable:true,value:key==='hidden'?true:()=>false});
        if(key==='hidden') document.dispatchEvent(new Event('visibilitychange'));
        else window.dispatchEvent(new Event('blur'));
        for(const fn of frames) fn(performance.now()+1000);
        if(titleOn||LV.id!=='s12'||!paused||pauseEl.hidden) bad.push('stage started unattended after '+key+' on map');
      } finally {
        window.requestAnimationFrame=raf;
        if(original) Object.defineProperty(document,key,original);
        else delete document[key];
      }
      document.getElementById('bResume').click();
      if(paused||titleOn||LV.id!=='s12') bad.push('cannot resume after map '+key);
    }
    return bad;
  });
  R.fail.push(...mapPause);
  // Escape and reopening the map before the next frame must cancel the old stage start.
  const mapReopen=await pg.evaluate(()=>{
    const raf=window.requestAnimationFrame, frames=[];
    try{
      openMap(1);
      document.querySelector('#mPath [data-id="s12"]').click();
      window.requestAnimationFrame=fn=>frames.push(fn);
      document.querySelector('#mCard .go').click();
      if(!MAPGO.busy) return ['missing map transition'];
      window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
      if(gpLayer()?.id!=='title') return ['map cancel did not return to title'];
      openMap(2);
      window.requestAnimationFrame=raf;
      for(const fn of frames) fn(performance.now()+1000);
      if(!titleOn||gpLayer()?.id!=='map'||MAPW!==2||MAPGO.busy)
        return ['cancelled stage started over the reopened map'];
      return [];
    } finally { window.requestAnimationFrame=raf; }
  });
  R.fail.push(...mapReopen);
  // 12. impact: a fast hit breaks a hard block at once, a slow one does not
  const im=await pg.evaluate(()=>{ const bad=[]; const g=__g; g.startLevel('s12'); const o=thick(1500,80,100,2,{thr:950,hard:true}); o.y=gY(1500)-o.h/2;
    toShell(1380,6); ball.y=o.y; ball.vx=600; ball.vy=0; for(let i=0;i<40;i++) g.step(1/120); if(!o.alive) bad.push('hard block broke at 600'); const hp0=o.hp;
    toShell(1380,6); ball.y=o.y; ball.vx=1650; ball.vy=0; for(let i=0;i<30;i++){ ball.vx=Math.max(ball.vx,1600); g.step(1/120); if(!o.alive) break; } if(o.alive) bad.push('hard block survived a 1650 hit (hp '+hp0+'->'+o.hp+')'); return bad; });
  R.fail.push(...im);
  // 13. multi-part bosses: each is built from several parts, can be beaten using only its openings (after a 0.3 s reaction), and every attack is telegraphed at least 0.5 s and every opening lasts at least 1 s
  const bp=await pg.evaluate(()=>{ const bad=[]; const g=__g; beatNow=()=>T/BEAT;
    for(const id of ['b1','b2','b3','b4']){ g.startLevel(id); const B=g.MECH.boss; const parts=waxes.filter(o=>o.boss&&o.alive).length; if(parts<3) bad.push(id+' has only '+parts+' parts');
      const step=n=>{ for(let i=0;i<n;i++) g.step(1/120); }; const shoot=(x,y,vx,vy)=>{ ball.x=x; ball.y=y; ball.vx=vx; ball.vy=vy; ball.launchT=1; ball.on=false; step(40); };
      let t=0, seen={}, cd=0; const ready=(k,open)=>{ if(!open){ delete seen[k]; return false; } if(seen[k]==null) seen[k]=t; return t-seen[k]>=36; };
      for(;t<120*240&&!B.dead;t+=6){ RAGE.t0=T; ball.inv=1; /* 여기서는 틈이 충분한지만 본다. 맞으면서도 이기는지는 sim/bosshand.js */ step(6); cd-=6; if(state==='flesh'){ const sp=(drops[0]||ball).x<1800?300:3300; step(360); t+=360; toShell(sp,12); continue; } if(state!=='shell'||cd>0) continue; let did=false;
        if(id==='b1'){ if(B.ph==='air'){ const p=B.balloons.find(p=>p.alive); if(p&&ready('bl',true)){ shoot(p.x,p.y+p.r+110,0,-1250); did=true; delete seen.bl; } }
          else { const rz=ready('dz',B.ph==='dizzy'), rs=ready('sh',B.ph==='eye'&&B.shield.alive); if(rz){ shoot(B.gen.x-B.side*150,B.gen.y,B.side*900,-60); did=true; delete seen.dz; } else if(rs){ shoot(B.shield.x+B.side*200,B.shield.y,-B.side*1400,-40); did=true; delete seen.sh; } } }
        if(id==='b2'){ const a=B.arms.find(a=>a.alive&&a.st==='stuck'); if(ready('arm',!!a)){ shoot(a.x-170,a.y-20,1100,-80); did=true; delete seen.arm; } if(ready('core',B.ph==='open')){ shoot(B.o.x-150,B.o.y+B.o.r*0.22,1000,-60); did=true; delete seen.core; } }
        if(id==='b3'){ for(const S of B.snakes){ if(S.wait>0) continue; const k=S.segs.find(p=>p.knot&&p.alive&&p.x>350&&p.x<3250); if(k&&ready('kn',true)){ shoot(k.x,k.y-k.r-70,0,800); did=true; delete seen.kn; } if(k) break; } }
        if(id==='b4'){ const w=B.hands.find(p=>p.alive&&(p.st==='stuck'||p.st==='tired'||p.st==='dizzy')); if(ready('hd',!!w)){ shoot(w.x-160,w.y-10,1000,-60); did=true; delete seen.hd; } if(B.bare&&ready('cr',true)){ shoot(B.crown.x,B.crown.y-B.crown.h/2-60,0,900); did=true; delete seen.cr; } }
        if(did) cd=120; }
      if(!B.dead) bad.push(id+' not beaten through its openings in 240 s (left '+B.left()[0]+')');
      const L=g.BPLOG; if(L.tele.length&&Math.min(...L.tele)<0.5) bad.push(id+' telegraph '+Math.min(...L.tele)+' s'); if(L.win.length&&Math.min(...L.win)<1) bad.push(id+' opening '+Math.min(...L.win)+' s'); }
    // 모든 판의 모든 구덩이: 껍질이든 말랑이든 빠지면 3초 안에 낙사로 끝난다(바닥에 산 채로 갇히지 않는다)
    for(const pid of ORDER.flat()){ g.startLevel(pid); const n=PITS.length; for(let k=0;k<n;k++) for(const st of ['shell','flesh']){ g.startLevel(pid); const p=PITS[k]; if(!p) continue; const x=(p.a+p.b)/2; PLATS.length=0; waxes.length=0; JETS.length=0; MECH.chase=null; toShell(x,6); ball.x=x; ball.y=p.low+150; ball.vx=0; ball.vy=300; if(st==='flesh'){ state='flesh'; drops=[mkDrop(x,p.low+150,0,300,1)]; }
        for(let i=0;i<360&&state===st;i++) g.step(1/120); const f=focus(); if(state===st&&f.x>p.a&&f.x<p.b) bad.push(pid+' '+st+' trapped alive in the pit at '+Math.round(x)+' y '+Math.round(f.y)); } }
    g.startLevel('b1'); ball.inv=1; bpSmash(ball,{nx:1,ny:0,d:1}); if(DMG!==1) bad.push('bpSmash leaked DMG='+DMG);
    g.startLevel('b2'); { const B=g.MECH.boss; for(const a of B.arms) a.alive=false; B.ph='creep'; B.t=0.95; B.tl=1; B.combo=0; const _gl=bpGlow; let gk=0; bpGlow=(x,y,r,k)=>{ gk=k; return _gl(x,y,r,k); }; try{ RIG.b2(B); } finally{ bpGlow=_gl; } if(!(gk>0)) bad.push('b2 creep glow not drawn (k='+gk+')'); }
    return bad; });
  R.fail.push(...bp);
  // 14. Controls and recovery. Use the actual collision step and DOM listeners.
  const controls=await pg.evaluate(()=>{
    const bad=[], ticks=n=>{ for(let i=0;i<n;i++) step(STEP); };
    const pointer=(type,id,x,y)=>cv.dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:x,clientY:y,pointerType:'touch'}));
    __g.startLevel('s21');
    const k=MECH.sticky[0], q=mkDrop(k.x-14,k.y+180,0,0,2);
    state='flesh'; drops=[q]; stickTo(q,k,-1);
    const [x,y]=w2s(q.x,q.y);
    pointer('pointerdown',91,x,y); ticks(3); pointer('pointerup',91,x,y);
    if(q.stick||q.vy>=0) bad.push('short tap on stuck drop did not jump');

    __g.startLevel('s21');
    ball.cling={k:MECH.sticky[0],s:-1,t:1}; ball.on=false;
    gpGame({x:-1,y:0},{},1/60);
    __g.startLevel('s12');
    const spawn=ball.x; ticks(1);
    if(ball.cling||Math.abs(ball.x-spawn)>5||GP.off!==140) bad.push('wall or aim carried across levels');
    for(const type of ['pointercancel','lostpointercapture']){
      ball.on=true; ball.gT=0; ball.vx=ball.vy=0;
      pointer('pointerdown',92,30,30);
      if(!press){ bad.push(type+' missing press'); continue; }
      press.moved=true; press.depth=DMAX; press.wx=ball.x+140;
      pointer(type,93,30,30);
      if(!press) bad.push(type+' cancelled another finger');
      pointer(type,92,30,30);
      if(press||ball.vx||ball.vy) bad.push(type+' launched or retained press');
    }
    GP.kb.a=true; gpGame({a:true,x:0,y:0},{a:true},1/60);
    window.dispatchEvent(new Event('blur'));
    if(!paused||press||GP.held||GP.kb.a) bad.push('blur retained input or did not pause');
    setPause(false);

    const device=DEV.last, pad=GP.pad;
    GP.pad={index:42}; DEV.last='pad';
    gpGame({a:true,x:0,y:0},{a:true},1/60);
    if(typeof onPadLost==='function') onPadLost(42);
    if(!paused||press||GP.held||GP.pad) bad.push('pad disconnect retained input or did not pause');
    GP.pad=pad; DEV.last=device; setPause(false);

    __g.startLevel('s12');
    ball.on=true; ball.gT=0; ball.vx=ball.vy=0;
    gpGame({a:true,x:1,y:0},{a:true},1/60);
    if(press) press.depth=DMAX;
    gpGame({a:false,x:-1,y:0},{},1/60);
    if(ball.vx>=0) bad.push('aim ignored direction on release frame');

    for(const off of [-140,140,440]){
      __g.startLevel('s12');
      ball.x=1000; ball.y=gY(ball.x)-365; ball.on=false; ball.gT=0.2; ball.vx=ball.vy=0;
      ticks(68);
      doRelease({wx:ball.x+off,depth:DMAX}); ticks(15);
      if(off===440 ? JB.streak||ball.vy<-500 : JB.streak!==1||ball.vx*off<=0||ball.vy>=0)
        bad.push('incorrect buffered launch at offset '+off);
    }
    __g.startLevel('s34');
    const sp=springs.filter(s=>!s.rescue).sort((a,b)=>b.x-a.x)[0];
    ball.x=sp.x; ticks(1);
    if(lastSp!==sp) bad.push('missed last checkpoint');
    ball.cracks=2;
    const back=()=>document.getElementById('bSpring').onclick();
    back();
    if(ball.x!==sp.x||ball.cracks||!sp.used||GSX.resp!==1) bad.push('wrong spring or heal');
    ball.cracks=2; back();
    if(ball.x!==sp.x||ball.cracks!==2||GSX.resp!==1) bad.push('used spring healed twice');
    __g.startLevel('s11'); breakOut(); back();
    if(ball.x!==Math.min(...springs.filter(s=>!s.rescue).map(s=>s.x))) bad.push('lost first spring rescue');
    return bad;
  });
  R.fail.push(...controls);
  // 15. Sight and retry: predicted landing matches the real one, mid flags shorten the way back, repeat falls come back faster.
  const sight=await pg.evaluate(()=>{
    const bad=[], ticks=n=>{ for(let i=0;i<n;i++) step(STEP); };
    __g.startLevel('s12'); ticks(60); if(state==='trapped') breakOut();
    let x=LV.start+200;
    for(;x<LV.exit-300;x+=150){ if(sightPit(x)) continue; toShell(x,2); ball.y=gY(x)-ball.r-1; ball.vy=0; ticks(50); if(state!=='shell') state='shell'; if(RETRY.cp!=null&&x>RETRY.cp+900) break; }
    const cp=RETRY.cp, base=lastSp?lastSp.x:LV.start;
    if(cp==null||cp<base+1500) bad.push('no mid flag after a long stretch');
    const fall=()=>{ const t0=T; fallPit(); let n=0; while(state==='respawn'&&n++<600) step(STEP); return T-t0; };
    ball.cracks=2; ball.crk=[mkCrack(0,true),mkCrack(1,true)];
    const first=fall(); if(Math.abs(ball.x-cp)>5) bad.push('did not come back at the flag');
    if(ball.cracks!==2||ball.crk.length!==2) bad.push('flag repaired shell damage');
    toShell(x,2); ticks(20); const again=fall();
    if(!(again<first-0.25)) bad.push('repeat fall not faster: '+first.toFixed(2)+' then '+again.toFixed(2));
    // prediction against the real flight on open ground
    FOES.length=0; DASH.length=0; for(const o of waxes) if(o.type==='soldier') o.alive=false; const DBG=[]; let n=0, sum=0;
    for(const off of [-180,80,160,250]){ toShell(cp,2); ticks(160); if(state!=='shell'||!ball.on) continue;
      __g.hold(ball.x+off); ticks(120); const p=predict(); __g.up(); if(!p||!p.land) continue;
      let left=false, land=null; for(let i=0;i<500;i++){ step(STEP); if(state!=='shell') break; if(!ball.on&&ball.gT>0.05) left=true; if(left&&ball.on){ land=ball.x; break; } }
      if(land!=null){ n++; sum+=Math.abs(land-p.land[0]); DBG.push([off,Math.round(land),Math.round(p.land[0])]); } }
    if(!n||sum/n>45) bad.push('predicted landing off by '+(n?(sum/n).toFixed(0):'n/a')+' px '+JSON.stringify([COMPID,cp,DBG]));
    return bad; });
  R.fail.push(...sight);
  // 16. Help after repeated falls also reaches narrow pits (a centred honey plate after the third fall).
  const mercy=await pg.evaluate(()=>{ const bad=[]; let p=null;
    // 좁은 골짜기(얼음 골짜기 장면)가 있는 판을 찾는다
    for(const id of ['s33','s32','s31','s34']){ __g.startLevel(id); p=PITS.find(q=>q.b-q.a<220); if(p) break; }
    if(!p) return ['no narrow pit to test in world 3'];
    for(let i=0;i<60;i++) step(STEP); if(state==='trapped') breakOut();
    const over=()=>PLATS.filter(k=>k.x+k.w>p.a&&k.x<p.b).length, n0=over();
    for(let n=0;n<3;n++){ toShell(p.a-200,2); ball.x=(p.a+p.b)/2; ball.y=p.top+200; fallPit(); let g=0; while(state==='respawn'&&g++<600) step(STEP); }
    if(over()<=n0) bad.push('no help plate over a narrow pit after three falls');
    return bad; });
  R.fail.push(...mercy);
  // 16-2. thrill: bubbles never slow or block, the golden runner can be caught and never stays, no launch skips the stage
  const thrill=await pg.evaluate(()=>{ const bad=[]; let gold=0;
    for(const id of ORDER.flat().filter(i=>i[0]==='s'&&i!=='s11')){ __g.startLevel(id); if(waxes.filter(o=>o.mini).length<10) bad.push(id+' has too few bubbles'); if(THR.at) gold++; } if(gold<10) bad.push('golden runner only in '+gold);
    __g.startLevel('s31'); const m=waxes.find(o=>o.mini&&!o.pin); toShell(m.x-60,6); ball.y=m.y; ball.vx=700; ball.vy=0; ball.inv=9; for(let i=0;i<14&&m.alive;i++) __g.step(1/120); if(m.alive) bad.push('bubble did not pop'); if(ball.vx<520) bad.push('bubble slowed the ball '+Math.round(ball.vx));
    __g.startLevel('s31'); toShell(THR.at+10,6); ball.vx=600; for(let i=0;i<20&&!THR.gold;i++) __g.step(1/120); if(!THR.gold) bad.push('golden runner did not come'); else { for(let i=0;i<120*30&&THR.gold;i++){ ball.inv=9; ball.vx=0; __g.step(1/120); } if(THR.gold) bad.push('golden runner waits forever'); }
    __g.startLevel('s41'); toShell(3000,6); ball.y-=60; ball.on=false; ball.vy=-3600; let top=0; for(let i=0;i<360;i++){ ball.inv=9; __g.step(1/120); top=Math.max(top,gY(ball.x)-ball.y); } if(top>1700) bad.push('a launch still leaves the stage '+Math.round(top)); return bad; });
  R.fail.push(...thrill);
  // 16-3. harmony: every song has a key, effect notes are inside it, they follow the playback rate, and the beat clock keeps up in a boss rage
  const harm=await pg.evaluate(()=>{ const bad=[], pc=f=>((Math.round(12*Math.log2(f/440)+69)%12)+12)%12;
    for(const id in STAGE_MUSIC) if(!TUNE_KEY[STAGE_MUSIC[id]]) bad.push(id+' song has no key'); for(const id of ORDER.flat()) if(LEVELS[id]&&LEVELS[id].music&&!TUNE_KEY[LEVELS[id].music]) bad.push(id+' song has no key');
    for(const k in TUNE_KEY){ harmScale(k,1); const [r,m]=TUNE_KEY[k], ok=(m?[0,3,5,7,10]:[0,2,4,7,9]).map(d=>(d+r)%12); if(SCALE.some(f=>!ok.includes(pc(f)))) bad.push(k+' note outside the key'); if(SCALE.some((f,i)=>i&&f<=SCALE[i-1])||SCALE[0]<380||SCALE[9]>2400) bad.push(k+' scale out of range'); }
    harmScale('bgm_w1',1); const a=SCALE[0]; harmScale('bgm_w1',1.12); if(Math.abs(SCALE[0]/a-1.12)>0.001) bad.push('scale does not follow the rate'); HARM.key=''; return bad; });
  R.fail.push(...harm);
  // 16-4. puffers: at any speed they land the ball on the ledge, the two climbing stages never go quiet, nothing automatic blocks the flight
  const puffs=await pg.evaluate(()=>{ const bad=[]; for(const id of ['s24','s54']){ __g.startLevel(id); const N=PUFFS.length; if(N<9) bad.push(id+' puffers '+N); if(waxes.filter(o=>o.pane).length<18) bad.push(id+' has few chimes');
      if(NOOK.list.some(k=>onPuffWay(k.x-200,k.x+200))) bad.push(id+' nook on a puffer path');
      const xs=[LV.start,...waxes.filter(o=>o.alive).map(o=>o.x),...PUFFS.map(p=>p.x),...PITS.flatMap(p=>[p.a,p.b]),LV.exit].sort((a,b)=>a-b); for(let i=1;i<xs.length;i++) if(xs[i]-xs[i-1]>900) bad.push(id+' empty road at '+Math.round(xs[i-1]));
      for(let i=0;i<N;i++) for(const v of [150,900]){ __g.startLevel(id); MECH.chase=null; const q=PUFFS[i]; springs.length=0; for(const o of waxes) if(!o.mini) o.alive=false; toShell(q.x-90,8); ball.on=true; let k=0; for(let t=0;t<700;t++){ ball.inv=9; if(!q.n) ball.vx=v; __g.step(1/120); if(q.n&&k++>10&&ball.on) break; } if(!q.n) bad.push(id+' puffer '+i+' did not fire'); else if(Math.abs(ball.x-q.land)>260||   /* 높은 데서 내려오면 한 번 통 튀고 멎는다 */ Math.abs(gY(q.land)-ball.y-ball.r)>40) bad.push(id+' puffer '+i+' at '+v+' misses by '+Math.round(ball.x-q.land)); } } return bad; });
  R.fail.push(...puffs);
  // 16-5. skateboard: every friend gets it at top speed, it goes away when slow, never appears in portraits, and it changes nothing about how the ball moves
  const skate=await pg.evaluate(()=>{ const bad=[], keep=COMPID; for(const id of Object.keys(COMPS)){ __g.startLevel('s31'); setComp(id); for(const o of waxes) o.alive=false; toShell(1500,8); for(let i=0;i<90;i++) __g.step(1/120);
      for(let i=0;i<60&&!SKATE.ride;i++){ ball.vx=1400; __g.step(1/120); } if(!SKATE.ride){ bad.push(id+' has no board at top speed'); continue; } if(skateCol()===COMPX[id].ring) bad.push(id+' board has the body colour'); try{ render(1/60); }catch(e){ bad.push(id+' '+e.message); }
      let brake=false, tick=false; for(let i=0;i<50;i++){ ball.vx=750; __g.step(1/120); if(SKATE.tk>0.5) tick=true; } for(let i=0;i<120;i++){ ball.vx=300; __g.step(1/120); if(SKATE.brk>=0) brake=true; } if(!tick) bad.push(id+' never tick-tacks'); if(!brake) bad.push(id+' never brakes'); if(SKATE.ride) bad.push(id+' keeps the board when slow'); }
    const run=on=>{ const f=skateStep, r=Math.random; let q=7; Math.random=()=>{ q=(q*16807)%2147483647; return q/2147483647; }; if(!on) skateStep=()=>{}; T=50; __g.startLevel('s31'); setComp('wakppu'); toShell(1500,8); for(const o of waxes) o.alive=false; for(let i=0;i<240;i++){ if(i<60) ball.vx=1400; __g.step(1/120); } skateStep=f; Math.random=r; return [ball.x,ball.y,ball.vx]; }; const A=run(true), B=run(false); if(A.some((v,i)=>Math.abs(v-B[i])>0.01)) bad.push('board changes the motion '+A.map(Math.round)+' / '+B.map(Math.round)); setComp(keep); return bad; });
  R.fail.push(...skate);
  // 16-6. every item is a drawn character, a boss stays a secret until met, choosing a friend swaps the hero at once, a full press really flattens the body
  const nice=await pg.evaluate(()=>{ const bad=[], keep=COMPID, sel=PROG.sel, seen=Object.assign({},PROG.seen), st=PROG.st; for(const k in ITEMDEF) if(!ITEM_ART[k]) bad.push(k+' has no picture'); else try{ drawItemArt(k,100,100,40); }catch(e){ bad.push(k+' '+e.message); }
    PROG.st={}; PROG.seen={}; if(stageTitle('b2')!=='???') bad.push('boss name leaks'); PROG.seen={met_b2:1}; if(stageTitle('b2')==='???') bad.push('met boss still hidden'); PROG.st=st; PROG.seen=seen;
    __g.startLevel('s31'); setComp('wakppu'); friendTada('torr'); if(COMPID!=='torr') bad.push('friend does not change at once');
    for(const id of Object.keys(COMPS)){ __g.startLevel('s31'); setComp(id); for(const o of waxes) o.alive=false; toShell(900,8); for(let i=0;i<120;i++) __g.step(1/120); __g.hold(ball.x+4); let k=0; for(let i=0;i<110;i++){ __g.step(1/120); k=Math.max(k,JEL.k); } __g.up(); if(k<0.2) bad.push(id+' barely squashes '+k.toFixed(2)); if(k>0.47) bad.push(id+' squashes too flat'); } setComp(keep); PROG.sel=sel; saveProg(); return bad; });
  R.fail.push(...nice);
  // 17. No spot where you can neither break through nor pass: no stacked twins, nothing auto-placed inside rock,
  //     nothing parked in the climbing lane of a sticky wall, and bare jelly opens item drops instead of being blocked by them.
  const lanes=await pg.evaluate(()=>{ const bad=[];
    for(const id of Object.keys(LEVELS)){ if(!/^s\d\d$/.test(id)) continue; __g.startLevel(id);
      const seen={}; for(const w of waxes){ if(!w.alive||w.boss) continue; const k=w.type+'|'+(w.kind||'')+'|'+Math.round(w.x/2)+'|'+Math.round(w.y/2); if(seen[k]) bad.push(id+' twin '+w.type+' at '+(w.x|0)); seen[k]=1; }
      for(const o of waxes){ if(o.mini) continue;   /* 방울은 몸에 닿으면 터져서 막지 않는다 */ if(!o.alive||!(o.type==='ibox'||o.dz)) continue; if(rocks.some(k=>!k.plat&&!k.plank&&o.x>k.x+4&&o.x<k.x+k.w-4&&o.y>k.y+4&&o.y<k.y+k.h-4)) bad.push(id+' '+o.type+' inside rock at '+(o.x|0)); }
      for(const k of MECH.sticky){ for(const s of [-1,1]){ const face=s<0?k.x:k.x+k.w;
          if(rocks.some(q=>q!==k&&!q.plat&&!q.plank&&!q.sticky&&q.h>100&&q.y<k.y+40&&(s<0?(q.x+q.w>face-200&&q.x<face):(q.x<face+200&&q.x+q.w>face)))) continue;
          for(const o of waxes){ if(o.mini) continue;   /* 방울은 몸에 닿으면 터져서 막지 않는다 */ if(!o.alive||o.boss||o.type==='plate') continue; const hw=o.round?o.r:(o.w||0)/2, hh=o.round?o.r:(o.h||0)/2, d=s<0?face-(o.x+hw):(o.x-hw)-face;
            if(d<-10||d>=150||o.y+hh<k.y-170||o.y-hh>k.y+k.h) continue; if(rocks.some(q=>!q.plat&&!q.plank&&o.x>q.x+4&&o.x<q.x+q.w-4&&o.y>q.y+4&&o.y<q.y+q.h-4)) continue;
            bad.push(id+' '+o.type+' in the lane of the sticky wall at '+(k.x|0)); } } } }
    __g.startLevel('s23'); for(let i=0;i<60;i++) step(STEP); if(state==='trapped') breakOut();
    { const sc=MECH.scales[MECH.scales.length-1]; if(sc){ toShell(sc.x,1); for(let i=0;i<120*9;i++){ ball.x=sc.x; ball.vx=0; step(STEP); } if(!sc.open) bad.push('a light body waiting on a scale never opens it (dead end after losing size)'); } }
    const box=waxes.find(o=>o.alive&&o.type==='ibox'); if(box){ toShell(box.x-200,2); state='flesh'; drops=[mkDrop(box.x,box.y,0,0,3)]; for(let i=0;i<10;i++) step(STEP); if(box.alive) bad.push('bare jelly did not open the item drop'); }
    return bad; });
  R.fail.push(...lanes);
  // 18. The wax monster cannot walk on air across a pit, and Cloud Wings held on keys or a pad do not carry the shell off the top of the screen.
  const air=await pg.evaluate(()=>{ const bad=[], ticks=n=>{ for(let i=0;i<n;i++) step(STEP); };
    __g.startLevel('s14'); ticks(60); if(state==='trapped') breakOut(); const c=MECH.chase, P=PITS.filter(p=>p.b<c.x1-300).pop();
    toShell(P.b+300,3); Object.assign(c,{active:true,t:5,intro:9,emerge:1,front:P.a-300,cp:P.a-800,spd:300});
    for(let i=0;i<120*6&&state!=='respawn';i++){ ball.x=P.b+300; ball.vx=0; step(STEP); } if(state==='respawn'||!c.fall) bad.push('wax monster crossed a pit on air');
    __g.startLevel('s23'); ticks(60); if(state==='trapped') breakOut(); toShell(3500,3); ticks(60); ITEM.act.wing=8; __g.hold(ball.x+150); let up=0;
    for(let i=0;i<120*8;i++){ press.wx=ball.x+150; step(STEP); if(!PITS.some(p=>ball.x>p.a-20&&ball.x<p.b+20)) up=Math.max(up,gY(ball.x)-ball.y); } __g.up(); if(up>720) bad.push('held Cloud Wings flew '+(up|0)+' above ground');
    return bad; });
  R.fail.push(...air);
  // 18. Call lift: wait below, carry the rider up, then stay put when boarded from above.
  const lift=await pg.evaluate(()=>{
    const bad=[], ticks=n=>{ for(let i=0;i<n;i++) step(STEP); };
    __g.startLevel('s21');
    const k=PLATS.find(p=>p.call);
    if(!k) return [];   // 승강기 장면은 탈것에 자리를 내주었다. 다시 쓰면 이 검사가 살아난다
    const top=k.y0-k.ay, bottom=k.y0+k.ay;
    const board=x=>{ toShell(x,2); ball.y=k.y-ball.r; ball.vy=0; };
    board(k.x+k.w/2); ticks(20);
    if(k.y<bottom-1||k.y>bottom+14) bad.push('lift moved before boarding delay');   // 밟으면 13까지 눌리는 예비 동작은 괜찮다
    ticks(190);
    if(Math.abs(k.y-top)>1||Math.abs(ball.y+ball.r-top)>5) bad.push('lift did not carry rider up');
    board(k.x+k.w+40); ticks(30);
    board(k.x+k.w-22); ticks(30);
    if(Math.abs(k.y-top)>1) bad.push('lift dropped on reboarding upstairs');
    toShell(LV.start,2); ticks(300);
    if(Math.abs(k.y-bottom)>1) bad.push('empty lift did not return');
    return bad;
  });
  R.fail.push(...lift);
  // A spring on a raised block must restore, heal and respawn on the same surface.
  const raisedSprings=await pg.evaluate(()=>{
    const bad=[], tick=n=>{ for(let i=0;i<n;i++) step(STEP); };
    for(const id of ['s21','s23']){
      startLevel(id);
      const blocks=rocks.filter(k=>!k.sticky&&k.w>=250&&k.h>=150&&k.y+k.h>gY(k.x)-10);
      const sites=springs.filter(s=>blocks.some(k=>s.x>k.x&&s.x<k.x+k.w)).map(s=>s.x);
      if(id==='s21'&&sites.length!==2) bad.push(id+' missing raised springs');
      for(const x of sites){
        const tag=id+' spring '+x;
        const top=blocks.find(k=>x>k.x&&x<k.x+k.w).y;
        const safe=()=>state==='shell'&&Math.abs(ball.x-x)<10&&ball.y+ball.r<=top+2;
        startLevel(id);
        const sp=springs.find(s=>s.x===x);
        state='flesh'; drops=[mkDrop(x,top-dropR(20),0,0,20)];
        tick(1);
        if(state!=='reshell'||!sp.used||Math.abs(focus().y-(top-30))>1) bad.push(tag+' missed recoat or camera');
        tick(60);
        if(!safe()||lastSp!==sp||ball.size!==20) bad.push(tag+' did not recoat on top');
        startLevel(id);
        toShell(x,20); ball.y=top-ball.r; ball.vy=0; ball.cracks=1;
        tick(1);
        if(ball.cracks||lastSp?.x!==x||!lastSp.used) bad.push(tag+' missed repair');
        fallPit();
        for(let i=0;i<220&&state==='respawn';i++) tick(1);
        if(!safe()) bad.push(tag+' automatic return inside rock');
        setPause(true); document.getElementById('bSpring').onclick();
        if(!safe()) bad.push(tag+' manual return inside rock');
        tick(90);
        if(!safe()||ball.cracks) bad.push(tag+' unsafe landing after return');
      }
      for(const s of springs){
        const y=s.y??gY(s.x), r=shellR(20);
        if(rocks.some(k=>k.h>200&&Math.hypot(clamp(s.x,k.x,k.x+k.w)-s.x,clamp(y-r-6,k.y,k.y+k.h)-(y-r-6))<r))
          bad.push(id+' obstructed spring '+s.x);
      }
    }
    return bad;
  });
  R.fail.push(...raisedSprings);
  // Invisible result buttons must not steal the tap that skips the reveal.
  const resultInput=await pg.evaluate(()=>{
    const bad=[], result=document.getElementById('result');
    __g.startLevel('s12');
    clearStage();
    showResult([true,false,false],38);
    const card=document.getElementById('rcard');
    card.classList.add('in');
    card.getAnimations().forEach(a=>a.finish());
    let target;
    for(const id of ['bNext','bAgain','bToTitle']){
      const button=document.getElementById(id), r=button.getBoundingClientRect();
      target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      if(target?.closest('button')||gpButtons(result).includes(button)) bad.push('invisible result action '+id);
    }
    target?.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    document.getElementById('rbtns').getAnimations().forEach(a=>a.finish());
    if(!RES.on||RES.step!==9||LV.id!=='s12'||gpButtons(result).length!==3) bad.push('result tap did not reveal controls');
    hideResult();
    return bad;
  });
  R.fail.push(...resultInput);
  // 19. Overlays own the input even when result or settings buttons still have focus.
  const dialogs=await pg.evaluate(()=>{
    const bad=[], el=id=>document.getElementById(id);
    const nf=el('nfriend'), log=el('plog'), settings=el('settings');
    const menu=(e,x=0)=>{ const l=gpLayer(); if(l) gpMenu(l,{x,y:0},e,1/60); };
    __g.startLevel('b1');
    PROG.comps=PROG.comps.filter(id=>id!=='sparkle');
    const saved=PROG.sel;
    bossDefeat(MECH.boss,'sparkle'); clearStage(); showResult([true,false,false],80);
    __g.finishResult();
    if(nf.hidden) bad.push('skipping results lost the new friend choice');
    if(nf.hidden) showNewFriend('sparkle');
    if(gpLayer()!==nf) bad.push('input went behind new friend prompt');
    else {
      gpFocus(el('bNext')); menu({b:true});
      if(!nf.hidden||PROG.sel!==saved||!RES.on) bad.push('back changed friend or left result');
      showNewFriend('sparkle'); menu({dir:true},1); menu({a:true});
      if(!nf.hidden||PROG.sel!=='sparkle') bad.push('cannot choose new friend with controller');
    }
    showNewFriend('sparkle');
    __g.startLevel('s12');
    if(!nf.hidden) bad.push('friend overlay carried into next level');
    settings.hidden=false; log.hidden=false;
    if(gpLayer()!==log) bad.push('input went behind play log');
    else {
      menu({b:true});
      if(!log.hidden||settings.hidden) bad.push('back did not close only the play log');
      log.hidden=false;
      window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
      if(!log.hidden||settings.hidden||paused) bad.push('Escape leaked through play log');
    }
    log.hidden=true; settings.hidden=true;
    return bad;
  });
  R.fail.push(...dialogs);
  // 20. Save victories at impact. The result animation must not change time, unlocks or logs.
  const progress=await pg.evaluate(()=>{
    const bad=[], ticks=n=>{ for(let i=0;i<n;i++) step(STEP); };
    const entries=id=>plogLoad().filter(row=>row.id===id);
    const saved=()=>JSON.parse(localStorage.getItem('wakppu.prog'));
    __g.startLevel('b1'); delete PROG.st.b1;
    const n=entries('b1').length;
    PLOG_CUR.t0=stage.t0=T-119;
    bossDefeat(MECH.boss,'sparkle');
    if(!(saved().st.b1?.b&1)) bad.push('boss win missing before results');
    ticks(420); clearStage();
    if(stBits('b1')!==7||PROG.st.b1.t!==119) bad.push('boss animation changed fast stamp or time');
    if(entries('b1').length!==n+1||entries('b1').at(-1).sec!==119) bad.push('wrong or duplicate boss log');
    __g.startLevel('b2'); delete PROG.st.b2;
    PLOG_CUR.t0=stage.t0=T-121; stage.noFall=false;
    bossDefeat(MECH.boss,'torr'); openMap(2); __g.startLevel('s12');
    if(saved().st.b2?.b!==1||entries('b2').at(-1)?.ok!==1) bad.push('leaving after victory lost the win');

    toShell(LV.start,12); fallPit(); ticks(200); TL.start=T-TIME_LIMIT.s12; ticks(200);
    if(PLOG_CUR.falls!==2) bad.push('missed pit or timeout in play log');
    const falls=PLOG_CUR.falls;
    burstShell(false); loseFlesh(drops[0]);
    if(PLOG_CUR.falls!==falls+1) bad.push('bare jelly defeat not counted exactly once');
    __g.startLevel('s14'); caught();
    if(PLOG_CUR.falls!==1) bad.push('missed chase defeat');

    // The final charge breaks the shell: the win is saved at that moment, even before the ending film.
    __g.startLevel('b5'); delete PROG.st.b5; PROG.ended=false;
    kingSmash(); ticks(30);
    if(!saved().ended||!(saved().st.b5?.b&1)) bad.push('final victory not persisted');
    ticks(120*20); if(MECH.boss&&!['name','ending'].includes(MECH.boss.phase)&&!stage.cleared) bad.push('name never came back: '+MECH.boss.phase);
    if(BOOK.on){ BOOK.done=null; bookEnd(); }
    openMap(5);
    if(entries('b5').at(-1)?.ok!==1) bad.push('final victory logged as a loss');
    const log=localStorage.getItem(PLOG_KEY);
    localStorage.setItem(PLOG_KEY,'{}');
    if(!Array.isArray(plogLoad())) bad.push('invalid log can block the next win');
    localStorage.setItem(PLOG_KEY,log);
    return bad;
  });
  R.fail.push(...progress);
  // 21. Jump past the rescue target at speed. The next spring must stay out of reach until it breaks.
  const rescue=await pg.evaluate(()=>{
    const bad=[], ticks=n=>{ for(let i=0;i<n;i++) step(STEP); };
    __g.startLevel('s34'); toShell(LV.M.trap+1,5); ticks(235);
    const c=MECH.captured;
    if(c?.ph!=='rescue') return ['rescue did not start'];
    ball.x=c.x-430; ball.y=gY(ball.x)-ball.r; ball.vx=800; ball.vy=-1300; ball.on=false;
    ticks(260);
    if(c.cage.alive&&(focus().x>c.x+600||lastSp?.x>c.x)) bad.push('skipped rescue and reached next spring');
    if(c.cage.alive) shatter(c.cage,c.x,c.cage.y,0,-150);
    ticks(60);
    if(MECH.captured||COMPID!==c.prev||ball.size!==c.keep) bad.push('rescue failed to restore player');
    return bad;
  });
  R.fail.push(...rescue);
  // The cage is part of the capture cutscene until the helper arrives. Neither
  // the captive's own burst nor already-active effects may damage it prematurely.
  const cageLock=await pg.evaluate(()=>{
    const bad=[], tick=n=>{ for(let i=0;i<n;i++) step(STEP); };
    for(const mode of ['pop','giant','shot','fever','carryover','normal']){
      startLevel('s34'); setComp('sparkle',false); toShell(LV.M.trap-5,5);
      if(mode==='giant'||mode==='shot') giveItem(ball.x,ball.y,mode);
      ball.vx=700; ball.vy=0;
      for(let i=0;i<25&&!MECH.captured;i++) tick(1);
      const C=MECH.captured;
      if(!C){ bad.push('no capture: '+mode); continue; }
      if(mode==='normal'){
        const draw=drawWax; let count=0;
        drawWax=function(o){ if(o===C.cage) count++; return draw(o); };
        try{ cam.x=C.x; cam.y=C.cage.y; render(0); }
        finally{ drawWax=draw; }
        if(count!==1) bad.push('capture cage not visible exactly once during cutscene');
      }
      if(mode==='pop') gpGame({x:0,y:0,x2:true},{x2:true},STEP);
      if(mode==='fever'){ combo=20; comboT=2; FV.call={x:ball.x,y:ball.y}; }
      if(mode==='carryover'){
        // Use actual breakable-wax fragments and a live popper shot at the
        // captured hero's cage, immediately before the helper takes over.
        for(let i=0;i<250&&C.ph==='caught'&&C.t+STEP<=1.8;i++) tick(1);
        if(C.ph!=='caught'||C.t+STEP<=1.8){ bad.push('carryover transition setup failed'); continue; }
        const w=block(C.x-240,48,48), n=shards.length;
        shatter(w,w.x,w.y,600,0);
        const sh=shards.slice(n).find(s=>s.chain);
        if(!sh){ bad.push('carryover shard setup failed'); continue; }
        Object.assign(sh,{x:C.x,y:C.cage.y,vx:600,vy:0,rest:false});
        SHOTS.push({x:C.x,y:C.cage.y,vx:600,vy:0,t:0,b:0,n:0});
      }
      let intact=true, reached=false;
      for(let i=0;i<250;i++){
        if(!C.cage.alive||C.cage.hp!==3||C.cage.cr.length) intact=false;
        if(MECH.captured!==C||C.ph!=='caught'){
          reached=MECH.captured===C&&C.ph==='rescue';
          break;
        }
        tick(1);
      }
      if(!intact||!reached||COMPID!==C.helper||waxes.filter(o=>o===C.cage).length!==1){
        bad.push('capture cage damaged or skipped helper: '+mode);
        continue;
      }
      // Once the helper has arrived, normal gameplay collisions must still
      // be able to damage the same cage and complete the rescue.
      if(mode==='normal'){
        toShell(C.x-C.cage.w/2-shellR(10)-30,10);
        Object.assign(ball,{y:C.cage.y,vx:1250,vy:0,on:false,launchT:1});
        for(let i=0;i<20&&C.cage.hp===3;i++) tick(1);
        if(C.cage.hp===3) bad.push('helper cannot damage the released cage');
        if(C.cage.alive) shatter(C.cage,C.x,C.cage.y,0,-150);
        tick(60);
        if(MECH.captured||COMPID!==C.prev||ball.size!==C.keep) bad.push('helper did not restore the captive');
      }
    }
    return bad;
  });
  R.fail.push(...cageLock);
  // Expiry during either capture transition must finish one respawn before changing companions.
  const captureRetry=await pg.evaluate(()=>{
    const bad=[], ticks=n=>{ for(let i=0;i<n;i++) step(STEP); };
    for(const phase of ['caught','freed']){
      startLevel('s34'); setComp('sparkle',false); toShell(LV.M.trap+1,5); ticks(1);
      const c=MECH.captured;
      if(c?.ph!=='caught'){ bad.push('capture retry setup failed'); continue; }
      if(phase==='freed'){
        ticks(234);
        if(c.ph!=='rescue'){ bad.push('capture retry rescue setup failed'); continue; }
        shatter(c.cage,c.x,c.cage.y,0,-150);
      }
      // Isolate the scene transition from incidental pickups near the helper spawn.
      pickups.length=0;
      // Let the real clock expire just before the timed scene transition.
      TL.start=T-TIME_LIMIT.s34+(phase==='caught'?1.65:0.2);
      let sawDeath=false, interrupted=false;
      for(let i=0;i<600;i++){
        ticks(1);
        if(state==='respawn'){
          sawDeath=true;
          if((phase==='caught'&&c.ph!=='caught')||(phase==='freed'&&!MECH.captured)) interrupted=true;
        }
        if(sawDeath&&state==='shell'&&(phase==='caught'?c.ph==='rescue':!MECH.captured)) break;
      }
      if(!sawDeath||interrupted||GSX.resp!==1||PLOG_CUR.falls!==1||state!=='shell'||respawn||tlLeft()<TIME_LIMIT.s34-2)
        bad.push('3-4 '+phase+' interrupted or duplicated timeout respawn');
      const target=phase==='caught'?c.x-650:c.x, size=phase==='caught'?10:c.keep, companion=phase==='caught'?c.helper:c.prev;
      if(Math.abs(ball.x-target)>20||ball.size!==size||COMPID!==companion)
        bad.push('3-4 '+phase+' lost capture transition after timeout');
    }
    return bad;
  });
  R.fail.push(...captureRetry);
  // 22. Exercise cancellation only. Never activate the erase button.
  const resetMenu=await pg.evaluate(()=>{
    const bad=[], el=id=>document.getElementById(id), before=localStorage.getItem('wakppu.prog');
    el('settings').hidden=false;
    el('s_bReset').click();
    const q=el('resetq');
    if(!q||gpLayer()!==q) bad.push('reset dialog lost input to settings');
    else {
      gpMenu(q,{x:0,y:0},{},1/60);
      if(GP.foc!==q.querySelector('.rqno')) bad.push('reset did not default to cancel');
      gpMenu(q,{x:0,y:0},{b:true},1/60);
      if(el('resetq')||el('settings').hidden||localStorage.getItem('wakppu.prog')!==before)
        bad.push('cancel reset changed progress or left settings');
    }
    el('settings').hidden=true;
    return bad;
  });
  R.fail.push(...resetMenu);
  // 23. No per-friend skill, gauge or button. Each friend's always-on power works, and a friend nook offers a route per friend.
  const power=await pg.evaluate(()=>{ const bad=[], g=__g, tick=n=>{ for(let i=0;i<n;i++) g.step(1/120); };
    if(document.getElementById('skill')||typeof useSkill!=='undefined'||Object.values(COMPS).some(c=>c.skill)) bad.push('skill system still present');
    g.startLevel('s12'); setComp('torr'); toShell(2000,1); tick(60); ball.vy=-1300; tick(40); g.hold(ball.x); pressStart(); g.up(); if(!ball.slam||ball.vy<1500) bad.push('torr ground pound did not fire');
    g.startLevel('s12'); setComp('rainbow'); toShell(2000,1); tick(60); ball.vy=-900; ball.on=false; tick(30); g.hold(ball.x+100); pressStart(); g.up(); if(ball.vy>-300) bad.push('rainbow tap does not fly');
    g.startLevel('s12'); setComp('wakppu'); toShell(2000,1); tick(30); ball.over=false; for(let k=0;k<shellMax();k++){ ball.inv=0; hurtShell(1); tick(10); } if(g.state!=='shell'||ball.cracks!==0||!MEND.used) bad.push('lantern mend did not save the shell once');
    const have=g.ORDER.flat().filter(i=>/^s\d\d$/.test(i)&&i!=='s11').filter(id=>{ g.startLevel(id); return NOOK.list.length>0; });
    if(have.length<10) bad.push('friend nooks placed in only '+have.length+' stages');
    for(const id of have){ g.startLevel(id); const n=NOOK.list[0]; if(PITS.some(p=>n.shelf.x+n.shelf.w>p.a-100&&n.up.a<p.b+100)) bad.push(id+' nook over a pit'); if(n.gy>2600) bad.push(id+' nook in a pit'); }
    return bad; });
  R.fail.push(...power);
  // A steering hold must never become a launch, even at landing or item expiry.
  const itemTransitions=await pg.evaluate(()=>{
    const bad=[];
    const give=k=>giveItem(ball.x,ball.y,k);
    for(const last of ['tiny','giant']){
      startLevel('s12');
      const first=last==='tiny'?'giant':'tiny';
      give('magnet'); give(first); give(last);
      if(ITEM.act[first]||!ITEM.act.magnet||shellScale()!==(last==='tiny'?0.55:1.75))
        bad.push('conflicting size effects after '+last);
      stepItems(1); give(last);
      if(ITEM.act[last]!==ITEMDEF[last].t) bad.push('size refresh failed');
    }
    for(const mode of ['ground','landing','expire']){
      startLevel('s12'); toShell(1600,2);
      give('wing');
      const air=mode==='landing';
      Object.assign(ball,{on:!air,gT:air?0.5:0,vx:0,vy:air?180:0});
      JB.airT=air?0.5:0;
      __g.hold(ball.x+120);
      Object.assign(press,{depth:DMAX,hold:1});
      if(predict()) bad.push('launch preview while flying');
      if(mode==='expire') stepItems(ITEMDEF.wing.t+STEP);
      __g.up();
      if(ball.vy!==(air?180:0)||ball.vx||JB.early) bad.push('wing release launched or buffered '+mode);
      if(mode==='expire'){
        __g.hold(ball.x+120); press.depth=DMAX; __g.up();
        if(!REL.fired||ball.vy>=0) bad.push('fresh launch lost after flight');
      }
    }
    return bad;
  });
  R.fail.push(...itemTransitions);
  // 24. The new companion powers must respect damage, input and shell boundaries.
  const powerEdges=await pg.evaluate(()=>{
    const bad=[], g=__g;
    const setup=id=>{ g.startLevel('s12'); setComp(id); toShell(2000,1); ball.inv=0; };
    setup('wakppu');
    ball.cracks=1; giveItem(ball.x,ball.y,'shield'); hurtShell(1);
    if(ball.shield||MEND.used||ball.cracks!==1) bad.push('shield must absorb damage before lantern mend');
    for(const damage of [1,2]){
      setup('wakppu'); ball.cracks=shellMax()-1; withHit(damage,()=>hurtShell(1));
      if(state!=='shell'||ball.cracks||!MEND.used||DMG!==1) bad.push('lantern missed lethal hit of '+damage);
      for(let i=0;i<2;i++){ ball.inv=0; withHit(shellMax(),()=>hurtShell(1)); }   // 금이 없는 껍질은 한 번에 깨지지 않으므로 두 번
      if(state!=='flesh') bad.push('lantern prevented a second break');
    }
    setup('wakppu'); withHit(2,()=>hurtShell(1));
    if(ball.cracks!==shellMax()-1||MEND.used) bad.push('nonlethal hit spent lantern');
    const air=id=>{
      setup(id); Object.assign(ball,{y:gY(ball.x)-480,vy:350,gT:0.5,on:false});
      g.hold(ball.x+100); pressStart(); g.step(STEP);
    };
    air('rainbow');
    if(!(ball.vy<0)) bad.push('flap did not start');
    cancelPress(); g.step(STEP);
    if(ball.vy>500) bad.push('cancel triggered a dive');
    air('rainbow'); setPause(true); setPause(false); g.step(STEP);
    if(ball.vy>500) bad.push('pause triggered a dive');
    air('rainbow'); GP.held=true; gpGame({x:0,y:0},{b:true},STEP); g.step(STEP);
    if(ball.vy>500||press) bad.push('pad cancel triggered a dive');
    air('rainbow'); g.up(); g.step(STEP);
    if(ball.vy>500) bad.push('normal release dives');
    air('rainbow'); cancelPress(); toShell(2000,1); g.step(STEP);
    if(ball.glide||ball.hopT!=null||ball.vy>0) bad.push('new shell inherited the flight');
    air('torr');
    if(!ball.slam) bad.push('slam did not start');
    setComp('sparkle');
    if(ball.slam) bad.push('switched friend kept slam');
    air('torr'); g.startLevel('s12');
    if(ball.slam) bad.push('restart kept slam');
    // Inspect which symbols are actually drawn, including a normal spring.
    const original=drawEmblem;
    try{
      let symbol; drawEmblem=id=>{ symbol=id; };
      setComp('chewy'); drawSpring(springs[0]);
      if(symbol!=='chewy') bad.push('ordinary spring should keep friend');
      // The final boss is won with the press alone: no friend springs, no launchers.
      g.startLevel('b5'); if(springs.some(s=>s.comp)||MECH.launchers.length) bad.push('final boss should not need friend springs or launchers');
      if(springs.length<4) bad.push('final boss needs plain springs');
      springs.length=0; ['sparkle','torr','chewy','rainbow'].forEach((c,i)=>spring(700+i*500,{comp:c})); setComp('wakppu');
      const swaps=springs.filter(s=>s.comp);
      for(const s of swaps){
        setComp('wakppu'); symbol=null; drawSpring(s);
        if(symbol!==s.comp) bad.push('spring '+s.comp+' showed '+symbol);
        toShell(s.x,4); g.step(STEP);
        if(COMPID!==s.comp) bad.push('wrong shell at '+s.comp+' spring');
      }
    } finally { drawEmblem=original; }
    return bad;
  });
  R.fail.push(...powerEdges);
  // 24-2. marbles never hold the player back; the practice path teaches the beat and has a rainbow ball that starts fever
  const beatMarb=await pg.evaluate(()=>{ const out=[], g=__g, bn=beatNow; beatNow=()=>T/BEAT; g.startLevel('s31'); setComp('torr'); toShell(3000,8); for(let i=0;i<60;i++) step(STEP); ball.on=true; ball.vx=400; const v0=ball.vx; for(let i=0;i<40;i++){ MECH.marbles.length=0; marbleMeet({x:ball.x+ball.r+8,y:ball.y,vx:-500,vy:0,r:12},ball); } if(v0-ball.vx>MARB.back+1) out.push('marbles pushed back '+Math.round(v0-ball.vx));
    g.startLevel('tut'); if(!LV.marks.some(m=>m[1]==='beat')||!LV.story.beat) out.push('practice path lost the beat lesson'); if(FBALLS.length!==1) out.push('practice path has no rainbow ball'); else { toShell(FBALLS[0].x-200,5); ball.vx=600; let on=false; for(let i=0;i<360&&!on;i++){ step(STEP); on=FV.on; } if(!on) out.push('rainbow ball did not start fever'); for(let i=0;i<120*16;i++) step(STEP); if(FV.on) out.push('fever does not end'); }
    beatNow=bn; return out; });
  R.fail.push(...beatMarb);
  // 25. Only Torr can open a vault. Area damage must still work on regular hard wax.
  const vault=await pg.evaluate(()=>{
    const bad=[], g=__g;
    const id=ORDER.flat().find(i=>{ if(!/^s\d\d$/.test(i)) return false; g.startLevel(i); return NOOK.list.length; });
    if(!id) return ['no Torr box for damage checks'];
    function box(){
      g.startLevel(id); setComp('sparkle');
      const o=NOOK.list[0].lump;
      toShell(o.x,1); ball.y=o.y;
      return o;
    }
    for(const [name,hit] of [
      ['burst',()=>burstShell(false)],
      ['bounce',o=>jbChain(o.x-10,o.y)],
      ['blast',o=>giveItem(o.x,o.y,'boom')],
      ['bomb',o=>boom(o.x,o.y,100)],
      ['giant',()=>{ ITEM.act.giant=1; stepPowerups(STEP); }],
      ['shot',o=>{ SHOTS.push({x:o.x,y:o.y,vx:0,vy:0,t:0,b:0,n:0}); stepPowerups(STEP); }],
      ['shards',o=>{ shards.push({chain:1,x:o.x,y:o.y,vx:600,vy:0}); stepChain(); }],
      ['rainbow',o=>{ const w=block(o.x+80,48,48,{mat:'rainbow'}); shatter(w,w.x,w.y,0,-100); if(RBQ.includes(o)) bad.push('rainbow targeted vault'); }]
    ]){
      const o=box(); hit(o);
      if(!o.alive||o.hp!==2) bad.push(name+' damaged a Torr box');
    }
    const v=box(); setComp('torr'); ball.vy=1500; ball.slam=true;
    v.onHit(ball,{nx:0,ny:-1,pen:1},1500);
    if(v.alive) bad.push('Torr slam failed to break box');
    const w=block(ball.x+60,48,48,{hard:true,hp:2}); jbChain(w.x-20,w.y);
    if(w.alive) bad.push('regular hard wax lost shockwave damage');
    return bad;
  });
  R.fail.push(...vault);
  // 26. Touch targets are picked on pointerdown, even while the shell is moving.
  const taps=await pg.evaluate(()=>{
    const bad=[], g=__g;
    const pointer=(type,x,y)=>cv.dispatchEvent(new PointerEvent(type,{pointerId:94,clientX:x,clientY:y,pointerType:'touch'}));
    function airborne(id){
      g.startLevel('s12'); setComp(id); toShell(2000,2);
      Object.assign(ball,{y:gY(ball.x)-830,gT:0.4,vy:0});
      cam.x=ball.x; cam.y=ball.y;
      return w2s(ball.x,ball.y);
    }
    for(const id of COMP_ORDER){
      const p=airborne(id);
      pointer('pointerdown',...p); pointer('pointerup',...p);
      // a friend with an air move uses it first, even when the shell itself is tapped; the next tap breaks the shell
      if(id==='sparkle'||id==='torr'||id==='rainbow'){ if(ball.crumb||!(id==='sparkle'?ball.dashed:id==='torr'?ball.slam:ball.hopN>0)) bad.push(id+' air move lost to a tap on the shell'); }
      else if(!ball.crumb||ball.dashed||ball.slam) bad.push(id+' lost a direct shell tap');
      if(id==='sparkle'){ const q=w2s(ball.x,ball.y); pointer('pointerdown',...q); pointer('pointerup',...q); if(!ball.crumb) bad.push('second tap in the air did not break the shell'); }
    }
    for(const id of ['sparkle','torr']){
      const [x,y]=airborne(id);
      pointer('pointerdown',x+160,y);
      if(press||!(id==='sparkle'?ball.dashed:ball.slam)) bad.push(id+' lost off-body ability');
      pointer('pointerup',x+160,y);
    }
    // a tap just after take-off is remembered; landing on a rock gives the jump back; on the ground the shell tap still breaks
    { const p=airborne('sparkle'); ball.gT=0.03; ball.vy=-300; pointer('pointerdown',p[0]+160,p[1]); pointer('pointerup',p[0]+160,p[1]); for(let i=0;i<24;i++) g.step(STEP); if(!ball.dashed) bad.push('early double jump tap was thrown away'); }
    { airborne('sparkle'); ball.dashed=true; rocks.push({x:ball.x-200,y:ball.y+ball.r+4,w:400,h:40}); ball.vx=0; for(let i=0;i<60;i++) g.step(STEP); if(ball.dashed) bad.push('double jump not restored on a rock'); }
    { g.startLevel('s12'); setComp('sparkle'); toShell(2000,2); for(let i=0;i<240;i++) g.step(STEP); cam.x=ball.x; cam.y=ball.y; const p=w2s(ball.x,ball.y); pointer('pointerdown',...p); pointer('pointerup',...p); for(let i=0;i<40;i++) g.step(STEP); if(!ball.crumb&&state==='shell') bad.push('ground shell tap no longer breaks'); }
    for(const direct of [true,false]){
      const [x,y]=airborne('wakppu'), px=direct?x:x+110;
      pointer('pointerdown',px,y);
      ball.x+=110/(S*cam.z);
      pointer('pointerup',px,y);
      if(!!ball.crumb!==direct) bad.push('moving shell reversed tap target '+direct);
    }
    const [x,y]=airborne('wakppu');
    pointer('pointerdown',x,y); pointer('pointercancel',x,y);
    if(press||ball.crumb||ball.dashed) bad.push('cancelled shell tap used an ability');
    pointer('pointerdown',x,y); pointer('pointermove',x+120,y); pointer('pointerup',x+120,y);
    if(ball.crumb||ball.dashed) bad.push('drag from shell was treated as a tap');
    for(const id of ['sparkle','torr','rainbow']){
      const [x,y]=airborne(id); ITEM.act.wing=5; ball.vy=380;
      pointer('pointerdown',x+160,y-80); g.step(STEP);
      if(!press||ball.dashed||ball.slam||ball.glide) bad.push('wing steering lost to '+id);
      pointer('pointerup',x+160,y-80);
      if(ball.vy>800||ball.crumb) bad.push('wing release used '+id+' power');
    }
    return bad;
  });
  R.fail.push(...taps);
  // 26b. 발판 끝과 벽 사이가 몸보다 좁으면 끼인다. 낮은 틈 안에는 속살이 깰 수 없는 것을 두지 않는다.
  R.fail.push(...await pg.evaluate(()=>{
    const bad=[], g=__g;
    for(const id of g.ORDER.flat().filter(i=>i[0]==='s')){
      g.startLevel(id);
      for(const k of rocks.filter(k=>k.oneway)) for(const w of rocks){ if(w.plat||w.h<60||k.y<=w.y+20||k.y>=w.y+w.h) continue; const gap=w.x>k.x?w.x-k.x-k.w:k.x-w.x-w.w; if(gap>-5&&gap<125) bad.push(id+' platform at '+Math.round(k.x)+' leaves a '+Math.round(gap)+' px trap beside a wall'); }
      for(const w of rocks.filter(w=>w.low&&w.house)) for(const o of waxes) if(o.alive&&o.type==='cage'&&o.x>w.x&&o.x<w.x+w.w&&o.y>w.y+w.h-20) bad.push(id+' cage under a low house at '+Math.round(o.x));
    }
    return bad;
  }));
  // 27. Returning to a spring during a launcher wind-up must detach the old shell.
  const launchers=await pg.evaluate(()=>{
    const bad=[], g=__g;
    for(const id of ['s13','s42','s33']){
      g.startLevel(id);
      const l=MECH.launchers[0];
      if(!l){ bad.push(id+' missing launcher'); continue; }
      toShell(l.x,3); ball.y=l.y; g.step(STEP);
      if(l.body!==ball) bad.push(id+' missed boarding');
      setPause(true); document.getElementById('bSpring').onclick();
      const x=ball.x;
      g.step(STEP);
      if(l.body||Math.abs(ball.x-x)>20||Math.abs(x-l.x)<100) bad.push(id+' pulled back after spring return');
      toShell(l.x,3); ball.y=l.y;
      for(let i=0;i<30;i++) g.step(STEP);
      if(l.body||l.cool<=0||ball.vy>=0) bad.push(id+' ordinary launch failed');
    }
    return bad;
  });
  R.fail.push(...launchers);
  // 28. IME changes and overlapping bindings must not lose or hold an action.
  const keys=await pg.evaluate(()=>{
    const bad=[], key=(type,code,key)=>window.dispatchEvent(new KeyboardEvent(type,{key,code,cancelable:true}));
    __g.startLevel('s12');
    key('keydown','KeyX','ㅌ');
    if(!GP.kb.x) bad.push('Korean layout missed shell pop');
    key('keyup','KeyX','x');
    key('keydown','KeyZ','z'); key('keyup','KeyZ','Process');
    if(GP.kb.a) bad.push('key stayed held after IME change');
    key('keydown','Space',' '); key('keydown','KeyZ','z'); key('keyup','KeyZ','z');
    if(!GP.kb.a) bad.push('releasing Z released held Space');
    key('keyup','Space',' ');
    if(GP.kb.a) bad.push('last launch key did not release');
    key('keydown','KeyZ','Process'); key('keydown','Space',' ');
    window.dispatchEvent(new Event('blur'));
    setPause(false);
    key('keydown','Space',' '); key('keyup','Space',' ');
    if(GP.kb.a) bad.push('old input survived blur');
    return bad;
  });
  R.fail.push(...keys);
  // 29. A complete key press between frames must survive exactly one poll.
  const shortKeys=await pg.evaluate(()=>{
    const bad=[], send=(type,key,code)=>window.dispatchEvent(new KeyboardEvent(type,{key,code,cancelable:true}));
    __g.startLevel('s12'); gpRead();
    for(const [key,code,field] of [['x','KeyX','x2'],[' ','Space','a'],['Backspace','Backspace','b'],['ArrowRight','ArrowRight','x']]){
      send('keydown',key,code); send('keyup',key,code);
      if(!gpRead()[field]||gpRead()[field]) bad.push('short key lost or repeated '+code);
    }
    send('keydown','x','KeyX'); send('keyup','x','KeyX');
    window.dispatchEvent(new Event('blur'));
    if(gpRead().x2) bad.push('queued pop survived focus loss');
    setPause(false);
    const el=id=>document.getElementById(id);
    openMap(1);
    const card=el('mCard');
    card.hidden=false;
    send('keydown','Escape','Escape');
    if(!card.hidden||el('map').hidden||paused) bad.push('Escape did not close only the stage card');
    card.hidden=false;
    send('keydown','Backspace','Backspace'); send('keyup','Backspace','Backspace');
    const s=gpRead(); gpMenu(card,s,{b:s.b},1/60);
    if(!card.hidden||el('map').hidden) bad.push('short back did not return to map');
    card.hidden=true;
    return bad;
  });
  R.fail.push(...shortKeys);
  // 탈것: 판마다 하나씩 있고, 아무것도 하지 않아도 내려앉아 앞으로 나아간다. 타는 동안 다치지 않고, 길 위에 적과 상자가 없다
  const rides=await pg.evaluate(()=>{ const bad=[], seen={};
    for(const id of ORDER.flat().filter(i=>/^s/.test(i)&&!['s11','s24','s54'].includes(i))) for(const how of ['idle','mash']){
      startLevel(id); capQ=[]; if(!RIDES.length){ bad.push(id+' has no ride'); break; } const r=RIDES[0], e=RIDES[RIDES.length-1]; if(how==='idle'){ if(seen[r.skin]) bad.push(id+' repeats '+r.skin); seen[r.skin]=1;
        if(FOES.some(o=>o.alive&&o.fx>r.x-500&&o.fx<e.end&&o.kind!=='grunt')) bad.push(id+' foe on the ride'); if(waxes.some(o=>o.type==='ibox'&&o.x>r.x-60&&o.x<e.end)) bad.push(id+' box on the ride'); }
      MECH.chase=null; MECH.events.length=0; for(let i=0;i<20;i++) step(STEP); toShell(r.x-200,6); ball.vx=700; let on=0, f=0; const c0=ball.cracks, lim=1/STEP*40;
      for(;f<lim&&ball.x<e.end-20;f++){ if(RD.on) on++; else if(ball.on&&ball.vx<300) ball.vx=400; if(how==='mash'){ if(f%70===20) __g.hold(ball.x+60); if(f%70===50&&press) __g.up(); } step(STEP); if(state!=='shell') break; }
      if(press) __g.up(); if(!on) bad.push(id+' ride never starts'); if(state!=='shell'||ball.x<e.end-20) bad.push(id+' '+how+' ride does not finish: '+state+' '+Math.round(ball.x-r.x)); if(ball.cracks>c0) bad.push(id+' '+how+' hurt on the ride'); if(!isFinite(ball.x+ball.y+ball.vx)) bad.push(id+' ride NaN'); }
    // 앉아서 타기: 앞판은 몸 다음에 한 번만 그리고, 어떤 크기의 몸도 턱은 난간 위, 엉덩이는 난간 아래에 있다. 미끄럼틀에서 뒤집히지 않는다
    for(const [id,rim] of [['s34',0],['s53',76]]) for(const m of [1,8,20]){ startLevel(id); capQ=[]; MECH.chase=null; MECH.events.length=0; const r=RIDES[0], art=RIDE_ART[r.skin], hb=heroFront, log=[]; toShell(r.x-20,m); ball.vx=300; for(let i=0;i<240&&!(RD.on&&RD.t>1.2);i++) step(STEP); if(!RD.on){ bad.push(id+' seat test: no ride'); continue; }
      RIDE_ART[r.skin]=function(q,fr){ log.push(fr?'front':'back'); return art.apply(this,arguments); }; heroFront=function(){ log.push('body'); return hb.apply(this,arguments); }; try{ cam.x=ball.x; render(1/60); log.length=0; cam.x=ball.x; render(1/60); } finally{ RIDE_ART[r.skin]=art; heroFront=hb; } if(log.join()!=='back,body,front') bad.push(id+' seat order '+log.join());
      const p=railAt(r,RD.s), v=rideFit(), up=(ball.x-p.x)*p.nx+(ball.y-p.y)*p.ny+(r.skin==='sled'?58:97), R0=r.skin==='sled'?29*v*1.06:rim*v; if(!(up-ball.r*0.45>R0-6&&up-ball.r<R0)) bad.push(id+' size '+m+' does not sit in the seat: '+[up,R0,ball.r].map(Math.round)); }
    startLevel('s14'); capQ=[]; MECH.chase=null; MECH.events.length=0; { const r=RIDES[0]; toShell(r.x-20,8); ball.vx=300; let L=0; for(let i=0;i<900&&!(L&&!RD.on);i++){ step(STEP); if(RD.on&&RD.t>0.6){ L=1; if(Math.abs(RB.rot)>1.1){ bad.push('upside down on the slide '+RB.rot.toFixed(2)); break; } } } if(!L) bad.push('slide seat test: no ride'); }
    // 등급: 완벽하면 S, 엉망이면 C, 더 나쁜 등급은 덮어쓰지 않는다
    { startLevel('s21'); capQ=[]; const w=springs.filter(q=>q.x>3000&&q.x<4000)[0]; w.used=true; state='flesh'; drops=[mkDrop(w.x+60,gY(w.x)-40,0,0,5)]; for(let i=0;i<120*9;i++){ drops.forEach(q=>q.inv=1); step(STEP); } if(w.used&&state==='flesh') bad.push('bare hero can be stranded at a dry spring'); }
    for(const id of ['s14','s44']){ startLevel(id); capQ=[]; for(const o of waxes) if(o.type!=='plate') o.alive=false; FOES.length=0; toShell(MECH.chase.x0+40,8); let m=1e9; for(let i=0;i<120*9;i++){ ball.inv=1; ball.vx=700; step(STEP); if(i>120*5&&MECH.chase.active&&!MECH.chase.fall) m=Math.min(m,focus().x-MECH.chase.front); } if(!(m<1500)) bad.push(id+' chaser is left behind '+m); }
    // 몸이 곧 체력: 맞을 때마다 모습이 한 단계씩 바뀌고, 남은 횟수와 모습이 늘 맞는다
    for(const id of COMP_ORDER){ startLevel('s22'); capQ=[]; setComp(id); for(const o of waxes) o.alive=false; FOES.length=0; toShell(9500,9); for(let i=0;i<30;i++) step(STEP); const seen=[tierOf()]; for(let n=0;n<8&&state==='shell';n++){ ball.inv=0; ball.shield=false; MEND.used=true; hurtShell(-1); for(let i=0;i<4;i++) step(STEP); const q=tierOf(); if(state==='shell'){ const left=(ball.over|0)+shellMax()-ball.cracks; if((left===1)!==(q==='half')) bad.push(id+' body does not match its health: '+q+' '+left); } if(seen[seen.length-1]!==q) seen.push(q); } const w=(guardOf().over?'over,':'')+'full,half,bare'; if(seen.join()!==w) bad.push(id+' body stages '+seen.join()); } setComp('wakppu');
    // 누르고 떼는 것만으로 보스의 열린 약점에 닿는다(예전 검사는 공을 약점 옆으로 옮겨 놓고 쳐서 못 닿는 것을 몰랐다). 더 긴 검사는 sim/bosshand.js
    const qd=window.__qaDirectBoss; window.__qaDirectBoss=1; for(const d of [240,450]){ startLevel('b4'); capQ=[]; const B=MECH.boss; for(const p of B.hands) p.alive=false; for(let i=0;i<30;i++) step(STEP); toShell(B.body.x-d,9); for(let i=0;i<60;i++) step(STEP); __g.hold(ball.x+150); for(let i=0;i<45;i++){ step(STEP); if(press) press.wx=ball.x+150; } const h0=B.crown.hp; __g.up(); for(let i=0;i<200&&B.crown.hp===h0;i++){ ball.inv=1; step(STEP); } if(B.crown.hp===h0) bad.push('crown cannot be reached from '+d); } window.__qaDirectBoss=qd;
    startLevel('s12'); if(!chalOK()) bad.push('clean run gets no star'); GSX.resp=1; if(chalOK()) bad.push('fallen run keeps the star'); if(nStamps(7)!==3) bad.push('three stars do not add up');
    { startLevel('s22'); capQ=[]; for(const o of waxes) o.alive=false; FOES.length=0; toShell(1500,8); giveItem(ball.x,ball.y,'giant'); for(let i=0;i<30;i++) step(STEP); ball.inv=0; const c=ball.cracks; hurtShell(-1,ball.x,ball.y); if(ITEM.act.giant||ball.cracks!==c||state!=='shell') bad.push('a hit does not just shrink the big bun'); }
    // 덜어 낸 것이 돌아오지 않게: 선물은 네 가지뿐이고, 별은 셋, 떠 있는 보드에서 톡 쳐도 친구의 공중 기술이 먹지 않는 일이 없다
    for(const id of ORDER.flat()){ if(!/^s/.test(id)) continue; startLevel(id); const B=waxes.filter(o=>o.alive&&o.type==='ibox'); if(B.some(o=>!GIFTS.includes(o.ik))) bad.push(id+' has a retired gift'); if(id!=='s11'&&(B.filter(o=>!o.trio||o===o.trio[0]).length<1||B.filter(o=>!o.trio||o===o.trio[0]).length>6)) bad.push(id+' gifts '+B.length); { const t=B.find(o=>o.trio); if(id!=='s11'&&(!t||new Set(t.trio.map(o=>o.ik)).size!==3)) bad.push(id+' no choice of three gifts'); } if((goalsHTML(id,true).match(/class="gr/g)||[]).length!==3) bad.push(id+' goals are not three'); }
    startLevel('s31'); capQ=[]; setComp('sparkle'); toShell(1500,8); for(const o of waxes) o.alive=false; FOES.length=0; for(let i=0;i<80;i++){ ball.vx=1400; step(STEP); } ball.y-=260; ball.vy=-200; ball.on=false; for(let i=0;i<30;i++) step(STEP); ball.dashed=false; ball.dashCd=0; __g.hold(ball.x+60); pressStart(); if(press) __g.up(); if(!ball.dashed) bad.push('air tap on the board does not reach the double jump'); setComp('wakppu');
    // 피버가 켜지는 까닭은 하나: 무지개 왁뿌볼. 판마다 두 개가 막히지 않은 자리에 있고, 흥이나 연속 격파로는 켜지지 않는다
    for(const id of ORDER.flat()){ startLevel(id); const want=/^s/.test(id)?id==='s11'?1:2:0; if(FBALLS.length!==want) bad.push(id+' rainbow balls '+FBALLS.length); for(const o of FBALLS) if(o.x<LV.start+400||o.x>LV.exit-200||PITS.some(p=>o.x>p.a-60&&o.x<p.b+60)) bad.push(id+' rainbow ball misplaced'); }
    startLevel('s12'); for(let i=0;i<30;i++) step(STEP); combo=60; comboT=3; feverGain(5); for(let i=0;i<60;i++) step(STEP); if(FV.on||FV.wind>0) bad.push('fever starts without the rainbow ball'); { const o=FBALLS[0]; toShell(o.x-160,8); ball.vx=600; let k=0; while(!FV.on&&k++<360) step(STEP); if(!FV.on) bad.push('rainbow ball gives no fever'); const t=FV.t; stats.broken+=3; FV.t-=2; const u=FV.t; step(STEP); if(!(FV.t>u+0.4)) bad.push('breaking wax does not extend fever'); let c=0; while(FV.on&&c++<2400){ if(c%20===0) stats.broken+=2; step(STEP); } if(c*STEP>FV_MAX+0.5) bad.push('fever never ends'); }
    // 막지 않는다: 판마다 뛸 거리(구덩이나 밟을 몬스터)가 있고, 땅에 붙어 길을 막는 바위와 천장, 저울 문은 한 번 뛰면 넘는 높이다
    for(const id of ORDER.flat()){ startLevel(id); if(!/^s\d\d$/.test(id)) continue; const pits=PITS.length+LEAPS.length, foes=waxes.filter(o=>o.alive&&o.type==='soldier'&&!spikyTop(o)).length; if(pits+foes<4) bad.push(id+' has nothing to jump '+pits+'/'+foes); for(const p of LEAPS) for(const [x0,x1] of p.pits) if(!PITS.some(q=>q.a<x1&&q.b>x0)) bad.push(id+' leap has no pit'); for(const p of LEAPS) for(const s of returnSpots()) if(s.x>p.a-100&&s.x<p.b+100) bad.push(id+' return spot by a leap'); for(const g of MECH.scales) if(g.gateH>240) bad.push(id+' scale gate too tall '+g.gateH); for(const o of waxes) if(o.alive&&o.type==='soldier'&&PITS.some(p=>o.x>p.a&&o.x<p.b)&&!onRideWay(o.x-10,o.x+10)&&o.kind!=='flyer') bad.push(id+' monster in a pit'); }
    // 밟기: 위에서 내려앉으면 이기고 튀어 오른다. 옆에서는 빠르면(금빛) 이기고 느리면 다친다. 가시는 밟아도, 빨라도 다친다. 피버면 어디로 부딪혀도 이긴다
    { const meet=(kind,top,fv,slow)=>{ startLevel('s12'); capQ=[]; for(const o of waxes) o.alive=false; FOES.length=0; let fx=2000; while(PITS.some(p=>p.b>fx-500&&p.a<fx+500)||rocks.some(k=>k.x+k.w>fx-400&&k.x<fx+400)||Math.abs(gY(fx-200)-gY(fx+100))>30) fx+=40; springs.length=0; const o=makeFoe(kind,fx); o.range=0; for(let i=0;i<3;i++) step(STEP); if(top){ toShell(o.x,8); ball.y=o.y-150; ball.vy=300; ball.vx=0; } else { toShell(o.x-420,8); for(let i=0;i<60;i++) step(STEP); } ball.on=false; ball.inv=0; ball.over=0; if(fv){ FV.on=true; FV.t=3; } const c=ball.cracks; let up=0; for(let i=0;i<(top?60:240)&&o.alive&&ball.cracks===c;i++){ if(top) ball.x=o.x; else ball.vx=slow?260:1300; step(STEP); } up=ball.vy; const r={dead:!o.alive,hurt:ball.cracks!==c||state!=='shell',up}; FV.on=false; return r; };
      let r=meet('grunt',true); if(!r.dead||r.hurt||r.up>-300) bad.push('stomp fails '+JSON.stringify(r)); for(const k of ['grunt','snail','roller','guard','thrower','cannon']){ r=meet(k,false); if(!r.dead||r.hurt) bad.push('fast ram fails on '+k+' '+JSON.stringify(r)); } r=meet('grunt',false,false,true); if(r.dead||!r.hurt) bad.push('slow side hit does not hurt '+JSON.stringify(r)); r=meet('spiky',false); if(r.dead||!r.hurt) bad.push('spiky can be rammed '+JSON.stringify(r)); r=meet('spiky',true); if(r.dead||!r.hurt) bad.push('spiky can be stomped '+JSON.stringify(r)); r=meet('grunt',false,true); if(!r.dead||r.hurt) bad.push('fever does not break a monster '+JSON.stringify(r)); }
    // 난이도: 표의 모든 줄이 월드 순서로 어려워지고, 실제로 놓인 가시와 구덩이도 앞 월드보다 뒤 월드가 많다(구덩이는 저절로 판 것과 손으로 판 것을 함께 센다)
    { const up=(f,n)=>{ for(let w=2;w<=5;w++) if(!(f(HARD[w])>f(HARD[w-1]))) bad.push('difficulty table '+n+' does not rise at world '+w); }; up(h=>h.pit,'pit'); up(h=>-h.isl,'isl'); up(h=>-h.plate,'plate'); up(h=>-h.jet,'jet'); up(h=>-h.gap,'gap'); up(h=>h.vent,'vent'); up(h=>-h.shot,'shot'); up(h=>h.mob,'mob'); up(h=>h.spike,'spike'); up(h=>h.pace,'pace');
      const V=[0,1,2,3,4,5].map(()=>({sp:0,len:0,lp:0})); for(const id of ORDER.flat()){ if(!/^s\d\d$/.test(id)) continue; startLevel(id); const v=V[LV.world]; v.sp+=waxes.filter(o=>o.alive&&spikyTop(o)).length; v.lp+=PITS.length; v.len+=(LV.exit-LV.start)/1000; } const sp=V.map(v=>v.sp/v.len), lp=V.map(v=>v.lp/v.len); for(let w=2;w<=5;w++) if(!(sp[w]>sp[w-1])) bad.push('spikes do not rise at world '+w+' '+sp.map(x=>x.toFixed(2))); if(!(lp[4]>lp[1]*1.5&&lp[5]>lp[1]*1.3)) bad.push('pits do not rise '+lp.map(x=>x.toFixed(2))); }
    // 긴장감: 1-1만 비고, 1-2부터는 어느 판에나 가시와 탄 쏘는 몬스터가 하나 이상 있다. 한 월드 안에서도 뒤 판의 표가 앞 판보다 어렵다
    for(const id of ORDER.flat()){ if(!/^s\d\d$/.test(id)) continue; startLevel(id); const A=waxes.filter(o=>o.alive&&o.type==='soldier'), sp=A.filter(spikyTop).length, sh=A.filter(o=>SHOOTS[o.kind]).length; if(id==='s11'?sp||sh:!sp||!sh) bad.push(id+' spikes '+sp+' shooters '+sh); if(id[2]>1){ const p=hardAt(id[0]+id[1]+(id[2]-1),+id[1]), q=hard(); if(!(q.spike>p.spike&&q.shot<p.shot&&q.mob>p.mob)) bad.push(id+' is not harder than the stage before'); } }
    // 되돌아가기: 1-1에서 지나친 왼쪽 친구에게 껍질을 입고 굴러서 돌아갈 수 있다. 말랑한 몸으로는 구하지 못한다. 앞으로 갈 때는 빠른 길이 그대로 민다
    { const left=(x,flesh)=>{ PROG.hid={}; startLevel('s11'); breakOut(); capQ=[]; for(let i=0;i<30;i++) step(STEP); if(!flesh) toShell(x,1); const c=waxes.find(o=>o.type==='cage'); let i=0; for(;i<120*10&&c.alive&&state===(flesh?'flesh':'shell');i++){ const f=focus(); if(!press) __g.hold(f.x-110); if(press) press.wx=f.x-110; step(STEP); } if(press) press=null; return !c.alive; }; for(const x of [900,1450,2050]) if(!left(x)) bad.push('s11 cannot roll back to the first friend from '+x); if(left(0,true)) bad.push('soft body frees the first friend');
      startLevel('s12'); const p=DASH[0]; if(p){ toShell(p.x+40,1); ball.y=gY(ball.x)-ball.r; ball.vx=200; for(let i=0;i<20;i++) step(STEP); if(ball.vx<1000) bad.push('dash pad does not push forward '+(ball.vx|0)); } }
    // 몬스터는 순간이동하지 않는다: 어떤 종류든 곁에 서 있을 때 한 걸음(1/120초)에 40 넘게 옮겨 가지 않고, 제풀에 사라지지 않는다(폭탄만 터져 없어진다)
    for(const k of ['grunt','hopper','snail','roller','flyer','stomper','guard','spiky','cannon','thrower','ghost']) for(const off of [-170,0,150]){ startLevel('s12'); capQ=[]; for(const o of waxes) o.alive=false; FOES.length=0; springs.length=0; const o=makeFoe(k,3850); o.dz=false; toShell(3850+off,9); let jump=0, px=o.x, py=o.y; for(let i=0;i<120*9;i++){ ball.inv=9; ball.x=3850+off; ball.vx=0; ball.y=gY(ball.x)-ball.r; step(STEP); if(i>2) jump=Math.max(jump,Math.hypot(o.x-px,o.y-py)); px=o.x; py=o.y; if(!o.alive) break; } if(jump>40) bad.push(k+' teleports '+Math.round(jump)+' (off '+off+')'); }
    // 다섯 친구의 싸우는 법은 같다: 누구든 빠르면 이기고, 느리면 다치고, 밟으면 이긴다. 무지개는 떠 있는 동안 금빛이 되지 않는다
    for(const c0 of COMP_ORDER) for(const [m,v] of [['fast',1300],['slow',240],['top',0]]){ startLevel('s12'); setComp(c0); capQ=[]; for(const o of waxes) o.alive=false; FOES.length=0; springs.length=0; toShell(3650,9); for(let i=0;i<60;i++) step(STEP); const o=makeFoe('grunt',3850); o.range=0; ball.inv=0; ball.over=0; if(m==='top'){ ball.x=o.x; ball.y=o.y-170; ball.vy=200; ball.vx=0; ball.on=false; } let hurt=0; for(let i=0;i<240&&o.alive&&!hurt;i++){ if(m==='top') ball.x=o.x; else ball.vx=v; const c1=ball.cracks; step(STEP); if(ball.cracks>c1||state!=='shell'||o.alive&&ball.inv>0) hurt=1; } if(m==='slow'?!hurt:hurt||o.alive) bad.push(c0+' '+m+' meets a monster differently'); }
    { const fly=(tap,vx)=>{ startLevel('s12'); setComp('rainbow'); capQ=[]; for(const o of waxes) o.alive=false; FOES.length=0; springs.length=0; toShell(3600,9); for(let i=0;i<60;i++) step(STEP); Object.assign(ball,{y:gY(3600)-ball.r-120,vx,vy:-200,on:false,gT:0.3}); const y0=ball.y, x0=ball.x; let top=0,t=0,gold=0; for(;t<1400&&!shellStanding(ball);t++){ if(tap&&t%16===0){ __g.hold(ball.x+(t%32?0:120)); if(press){ if(tap===2) press.shellTap=true; pressStart(); } if(press) __g.up(); } step(STEP); top=Math.max(top,y0-ball.y); if(t>70&&ball.glide&&attackOn()) gold=1; } return {top:top|0,sec:+(t*STEP).toFixed(1),dx:ball.x-x0|0,gold,crumb:!!ball.crumb||state!=='shell'||ball.breakT>=0}; };
      const A=fly(0,600), B1=fly(1,600), C1=fly(2,900); if(B1.top<A.top+120||B1.sec<A.sec+0.7) bad.push('rainbow taps do not fly '+JSON.stringify([A,B1])); if(B1.top>420||B1.sec>3) bad.push('rainbow flies too long '+JSON.stringify(B1)); if(B1.gold||C1.gold) bad.push('rainbow attacks while flying'); if(C1.crumb) bad.push('rapid taps break the rainbow shell'); console.log('rainbow flight',JSON.stringify([A,B1,C1])); setComp('wakppu'); }
    // 최종 보스: 불길은 한 방, 바닥 불은 시간이 갈수록 많이, 마지막 한 방 뒤에는 아무것도 누르지 않아도 어느 친구든 엔딩까지 이어진다
    { const qd=window.__qaDirectBoss; window.__qaDirectBoss=1; startLevel('b5'); setComp('chewy'); capQ=[]; let B=MECH.boss; for(let i=0;i<600&&B.ph!=='idle';i++) step(STEP); const fires=age=>{ RAGE.t0=T-age; B.burn.length=0; B.dir=-1; B.o.x=3300; B.fy=gY(3300); B.go('fire'); toShell(3650,9); let m=0; for(let i=0;i<290;i++){ ball.x=3650; ball.vx=0; ball.inv=1; step(STEP); m=Math.max(m,B.burn.length); } return m; }; const f0=fires(0), f1=fires(125); if(!(f0>=2&&f1>f0+1)) bad.push('floor fire does not grow '+f0+' '+f1); B.burn.length=0; B.dir=1; B.o.x=1600; B.go('fire'); toShell(2000,9); for(let i=0;i<120&&state==='shell';i++) step(STEP); if(state!=='respawn'||DEATH.cause!=='breath') bad.push('fire breath is not deadly '+state);
      for(const c of COMP_ORDER){ startLevel('b5'); setComp(c); capQ=[]; B=MECH.boss; for(let i=0;i<300;i++) step(STEP); toShell(B.o.x-300,9); B.o.hp=0; kingToClash(B); let i=0; for(;i<1200&&B.phase==='clash';i++) step(STEP); if(B.phase!=='wick') bad.push(c+' final blow does not win by itself'); for(i=0;i<120*12&&B.phase==='wick';i++) step(STEP); if(B.phase!=='name') bad.push(c+' victory does not flow into the ending'); } setComp('wakppu'); window.__qaDirectBoss=qd; }
    // 낮은 벽: 보통 몸도 왕찐빵도 뛰면 위로 넘는다
    for(const big of [0,1]){ startLevel('s12'); capQ=[]; for(const o of waxes) if(!o.float) o.alive=false; FOES.length=0; const k=rocks.find(q=>q.low&&!q.house); toShell(k.x-420,9); for(let i=0;i<30;i++) step(STEP); if(big) giveItem(ball.x,ball.y,'giant'); for(let i=0;i<60;i++) step(STEP); let over=0,t=0; for(;t<840&&ball.x<k.x+k.w+ball.r;t++){ if(shellStanding(ball)){ if(!press) __g.hold(ball.x+200); press.wx=ball.x+200; const d=k.x-ball.x-ball.r; if(d<110&&d>8) __g.up(); } ball.inv=1; if(Math.abs(ball.x-k.x)<30&&ball.y<k.y) over=1; step(STEP); } if(press) __g.up(); if(t>=840||!over) bad.push((big?'giant':'normal')+' body cannot jump over a low wall'); }
    // 시간: 쓰러지면 처음부터 다시 센다
    startLevel('s34'); capQ=[]; MECH.chase=null; toShell(LV.start+300,8); T+=TIME_LIMIT.s34-40; const l0=tlLeft(); die0: { fallPit(); for(let i=0;i<600&&state!=='shell'&&state!=='flesh'||i<5;i++) step(STEP); } if(!(l0<100&&tlLeft()>TIME_LIMIT.s34-6)) bad.push('clock is not reset after a fall '+l0+' '+tlLeft());
    // 엄지: 화면 어디를 눌러도 굴러오고, 떼면 뛴다. 조금 일찍 떼어도 착지할 때 뛴다
    for(const sx of [0.6,0.75,0.95]){ startLevel('s12'); capQ=[]; for(const o of waxes) o.alive=false; FOES.length=0; FBALLS.length=0; toShell(1000,8); for(let i=0;i<60;i++) step(STEP); cam.x=1200; cam.z=1; const X=W*sx; press={id:1,sx:X,sy:0,sx0:X,sy0:0,t0:0,hold:0,moved:true,wx:reachWx(s2wx(X)),pwx:0,pv:0,depth:0,mergeT:0,ticked:false,vibT:0}; press.pwx=press.wx; for(let i=0;i<96;i++){ cam.x=ball.x+200; step(STEP); } if(!(ball.vx>120)) bad.push('press at '+sx+' does not pull '+ball.vx); const p=press; press=null; let g=ball.gT; doRelease(p); if(g<0.13&&!REL.fired) bad.push('press at '+sx+' does not launch'); }
    startLevel('s12'); for(const o of waxes) o.alive=false; FOES.length=0; toShell(1000,8); for(let i=0;i<60;i++) step(STEP); ball.y=gY(1000)-ball.r-60; ball.vy=200; ball.on=false; ball.gT=0.5; doRelease({wx:ball.x+100,depth:DMAX*0.8,hold:0.5}); let up=0; for(let i=0;i<60;i++){ step(STEP); up=Math.min(up,ball.vy); } if(up>-350) bad.push('early release is lost '+up);
    return bad; });
  R.fail.push(...rides);
  // 같은 친구가 한 화면에 둘 나오지 않는다: 보스에게서 구한 친구로 바꾼 뒤의 지도, 여정, 결과 화면, 다시 이긴 싸움터
  const twins=await pg.evaluate(()=>{ const bad=[], sel=PROG.sel, comps=PROG.comps.slice(), d=drawHero, bk=stBits; let L=[]; drawHero=function(id){ L.push(id); return d.apply(this,arguments); }; const dup=t=>{ const q=L.filter((c,i)=>L.indexOf(c)!==i); if(q.length) bad.push(t+' shows '+[...new Set(q)]+' twice'); if(!L.length) bad.push(t+' draws no hero'); L=[]; };
    try{ stBits=()=>7; const W1=BOSS_COMP; for(const b of ['b1','b2','b3','b4']){ const id=W1[b], w=+b[1]; PROG.comps=COMP_ORDER.slice(); PROG.sel=id; L=[]; const c=document.createElement('canvas').getContext('2d'), k=ctx; ctx=c; try{ drawHero(id,0,0,20,{}); wmBoss(w,0,0,1,true); } finally{ ctx=k; } dup('map after '+b);
        Object.assign(JN,{t:0.9,a:w*5-1,b:w*5,cv:JN.cv}); JN.cv.width=844; JN.cv.height=390; JN.d=1; L=[]; jnDraw(); dup('journey after '+b);
        startLevel(b); capQ=[]; setComp('wakppu'); toShell(LV.start+100,5); for(let i=0;i<30;i++) step(STEP); bossDefeat(MECH.boss,id); if(!stage.cols.includes(id)) bad.push(b+' freed friend is missing from the party'); setComp(id); RES.cel={t:0,cols:stage.cols.slice()}; L=[]; drawCelebration(1/60); dup('result after '+b);
        startLevel(b); capQ=[]; setComp(id); toShell(LV.start+100,5); for(let i=0;i<30;i++) step(STEP); bossDefeat(MECH.boss,id); const F=friends.concat(MECH.boss.die?MECH.boss.die.held:[]).filter(q=>q.hero); if(!F.length||F.some(q=>q.hero===COMPID)) bad.push(b+' replay frees a twin'); } }
    finally{ drawHero=d; stBits=bk; PROG.sel=sel; PROG.comps=comps; JN.t=0; RES.cel=null; setComp('wakppu'); saveProg(); } return bad; });
  R.fail.push(...twins);
  // 쓰러진 값: 반짝이를 흘리고, 주우면 되찾고, 빈손이면 처음부터. 보스와 1-1에는 쓰지 않는다
  const spill=await pg.evaluate(()=>{ const bad=[], tick=n=>{ for(let i=0;i<n;i++) step(STEP); };
    const fall=m=>{ const P=PITS[0]; toShell(P.a-260,m); tick(60); ball.x=P.a+120; ball.y=gY(P.a-60)+300; ball.vy=300; for(let i=0;i<240&&state!=='respawn';i++) step(STEP); tick(1); };
    startLevel('s34'); capQ=[]; MECH.chase=null; for(const o of waxes) o.alive=false; FOES.length=0; const run=RUN; fall(12); const S=pickups.filter(p=>p.spill); if(S.length!==5||respawn.keep!==7) return ['spill count '+S.length+' keep '+(respawn&&respawn.keep)]; tick(360); if(RUN!==run||ball.size+S.filter(p=>p.alive).length<12||ball.size>10) bad.push('spill respawn '+ball.size); if(S.some(p=>PITS.some(q=>p.x>q.a&&p.x<q.b))) bad.push('spilled sparkle lost or over a pit');
    toShell(S[0].x-60,12-S.filter(p=>p.alive).length); for(let i=0;i<360;i++){ ball.vx=300; step(STEP); } if(ball.size<11) bad.push('spill cannot be recovered: '+ball.size); fall(1); tick(360); if(RUN===run||state!=='shell'&&state!=='flesh'||Math.abs(focus().x-LV.start)>200) bad.push('empty hands do not restart the stage'); if(!MERCY.pit[0]) bad.push('restart forgets the help');
    // 몸의 방향: 달리는 쪽을 보고, 돌아설 때 정면을 지나며, 초상은 정면이다
    startLevel('s12'); for(const o of waxes) o.alive=false; FOES.length=0; toShell(1200,8); tick(80); for(let i=0;i<90;i++){ ball.vx=400; step(STEP); } if(!(YAW.a>0.3)) bad.push('does not face right '+YAW.a); let mid=false; for(let i=0;i<120;i++){ ball.vx=-400; step(STEP); if(Math.abs(YAW.a)<0.12) mid=true; } if(!(YAW.a<-0.3)||!mid) bad.push('turn skips the front view'); const c=ctx; ctx=document.createElement('canvas').getContext('2d'); if(yawNow()!==0) bad.push('portrait is turned'); ctx=c;
    return bad; });
  R.fail.push(...spill);
  // 30. The lower skyline route must still work after either foe strips the shell.
  const skyline=await pg.evaluate(()=>{
    const bad=[]; let count=0;
    for(const id of ORDER.flat().filter(i=>i[0]==='s')){
      __g.startLevel(id);
      for(const scene of LV.M?.scenes||[]){
        if(scene.k!=='skyline') continue;
        count++;
        const inside=o=>o.x>scene.x0&&o.x<scene.x1;
        const walls=waxes.filter(o=>inside(o)&&o.type==='thick').sort((a,b)=>a.x-b.x);
        const wall=walls.at(-1), platforms=PLATS.filter(inside);
        for(const o of walls) for(const p of platforms){
          if(p.x>=o.x+o.w/2||p.x+p.w<=o.x-o.w/2) continue;
          if(o.y-o.h/2-(p.y+p.h)<dropR(20)*2) bad.push(id+' skyline gap too small at '+o.x);
        }
        const end=Math.max(...platforms.map(k=>k.x+k.w));
        if(!wall||!Number.isFinite(end)||wall.x-wall.w/2<end+dropR(20)*2) bad.push(id+' skyline exit blocked');
        for(const [from,to] of [[1930,2280],[2680,3080]]){
          const spring=springs.find(s=>s.rescue&&s.x>scene.x0+from&&s.x<scene.x0+to);
          if(!spring){ bad.push(id+' skyline missing recovery after '+from); continue; }
          const cp=lastSp;
          toShell(spring.x,19); burstShell(true,ball.x,ball.y);
          for(let i=0;i<70;i++) step(STEP);
          if(state!=='shell'||!spring.used||lastSp!==cp) bad.push(id+' wrong skyline recovery after '+from);
        }
      }
    }
    if(count!==1) bad.push('skyline belongs to one stage now, found '+count);   // 나머지 일곱 판은 저마다의 장면(twists.js)을 쓴다
    return bad;
  });
  R.fail.push(...skyline);
  // 31. The bot must advance the entire game, including time-limited items.
  const simulation=await pg.evaluate(()=>{
    const bad=[];
    __g.startLevel('s34');
    if(__g.step!==step) bad.push('QA step differs from gameplay');
    ITEM.act.wing=1;
    for(let i=0;i<180;i++) __g.step(STEP);
    if(ITEM.act.wing) bad.push('wing timer frozen during QA');
    return bad;
  });
  R.fail.push(...simulation);
  // 32. Expiry during a fall must not send the player straight back into respawn.
  const retryClock=await pg.evaluate(()=>{
    const bad=[], ticks=n=>{ for(let i=0;i<n;i++) step(STEP); };
    for(const id of ['s12','s23','s31','s54']){
      startLevel(id);
      toShell(LV.start,5);
      TL.start=T-TIME_LIMIT[id]+0.18;
      fallPit(); ticks(190);
      if(state==='respawn'||PLOG_CUR.falls!==1||DEATH.cause!=='pit') bad.push(id+' duplicate fall at timeout');
      if(tlLeft()>TIME_LIMIT[id]||tlLeft()<TIME_LIMIT[id]-1) bad.push(id+' wrong clock after fall');
    }
    startLevel('s12');
    toShell(LV.start,12); TL.start=T-TIME_LIMIT.s12+12;
    fallPit(); ticks(190);
    if(tlLeft()<TIME_LIMIT.s12-2||PLOG_CUR.falls!==1) bad.push('clock is not reset after an ordinary fall');
    TL.start=T-TIME_LIMIT.s12;
    ticks(1);
    if(state!=='respawn'||DEATH.cause!=='time') bad.push('missed standalone timeout');
    RETRY.skip=true; ticks(100);
    if(state==='respawn'||PLOG_CUR.falls!==2||tlLeft()>TIME_LIMIT.s12||tlLeft()<TIME_LIMIT.s12-1) bad.push('skip changed timeout duration');
    return bad;
  });
  R.fail.push(...retryClock);
  // 32b. 시간이 끝나기 전에 60초, 30초, 10초 경고가 차례로 나오고, 0초에는 '시간 끝' 연출이 뜬다. 다시 시작하면 경고도 처음부터다.
  R.fail.push(...await pg.evaluate(()=>{ const bad=[]; startLevel('s12'); toShell(LV.start,5); const seen=[]; let prev=-1;
    for(const l of [61,31,11]){ TL.start=T-TIME_LIMIT.s12+l; ball.inv=9; for(let i=0;i<(l===11?1150:240);i++){ step(STEP); if(TW.lv!==prev){ prev=TW.lv; seen.push(prev); } } }
    if(seen.join()!=='0,1,2,3') bad.push('time warnings came as '+seen); if(TW.num>2) bad.push('countdown stopped at '+TW.num);
    TL.start=T-TIME_LIMIT.s12; step(STEP); if(TW.end>0.1||DEATH.cause!=='time') bad.push('no time-up scene'); for(let i=0;i<300;i++) step(STEP); if(state==='respawn'||TW.lv!==0) bad.push('warning stayed after retry '+TW.lv);
    startLevel('b1'); toShell(LV.start,5); RAGE.t0=T-RAGE_AT.b1+5; step(STEP); step(STEP); if(!timeUrgency().soft||TW.k>0.05) bad.push('rage clock warned like a loss'); return bad; }));
  // 33. A non-chase death must also give the player space at the spring.
  const chaseReturn=await pg.evaluate(()=>{
    const bad=[];
    for(const id of ['s14','s24','s34','s44','s54']){
      startLevel(id);
      const c=MECH.chase;
      const sp=springs.filter(s=>!s.rescue&&s.x>c.x0+200&&s.x<c.x1).sort((a,b)=>a.x-b.x)[0];
      if(!sp){ bad.push(id+' missing chase spring'); continue; }
      lastSp=sp;
      toShell(sp.x+650,6);
      Object.assign(c,{active:true,cp:sp.x,intro:4,show:0,t:4,spd:340,front:c.kind==='rise'?gY(ball.x)+100:ball.x-290});
      TL.start=T-TIME_LIMIT[id];
      for(let i=0;i<300;i++) step(STEP);
      if(PLOG_CUR.falls!==1||state==='respawn'||DEATH.cause!=='time') bad.push(id+' caught again on respawn');
      if(!c.active||c.done||c.cp!==sp.x) bad.push(id+' lost chase checkpoint');
      const front=c.front;
      for(let i=0;i<90;i++) step(STEP);
      if(c.front===front) bad.push(id+' chase did not resume');
    }
    return bad;
  });
  R.fail.push(...chaseReturn);
  // Chase challenges count actual captures. Crossing the finish must not also kill the player.
  const chaseOutcomes=await pg.evaluate(()=>{
    const bad=[];
    for(const id of ['s14','s24','s34','s44','s54']){
      for(const mode of ['fall','timeout','caught','escape','return']){
        startLevel(id);
        const c=MECH.chase, sp=springs.find(s=>!s.rescue&&s.x>c.x0+200&&s.x<c.x1);
        if(!sp){ bad.push(id+' missing checkpoint'); break; }
        lastSp=sp;
        toShell(mode==='escape'?c.x1+1:sp.x+500,6);
        const rise=c.kind==='rise', near=mode==='caught'||mode==='escape';
        Object.assign(c,{active:true,cp:sp.x,intro:4,show:0,t:4,spd:340,
          front:rise?(near?ball.y-1:mode==='return'?gY(sp.x)+40:ball.y+500):ball.x-(near?1:300)});
        if(mode==='return'){
          setPause(true); document.getElementById('bSpring').onclick();
          for(let i=0;i<60;i++) step(STEP);
          if(state!=='shell'||GSX.caught||PLOG_CUR.falls||c.done||!c.active||c.cp!==sp.x) bad.push(id+' caught after manual return');
          continue;
        }
        if(mode==='escape'){
          stepChase(STEP);
          if(!c.done||state!=='shell'||GSX.caught||PLOG_CUR.falls) bad.push(id+' simultaneous escape and death');
          continue;
        }
        if(mode==='fall') fallPit();
        if(mode==='timeout') TL.start=T-TIME_LIMIT[id];
        if(mode==='caught') stepChase(STEP);
        for(let i=0;i<4;i++) step(STEP);
        if(state!=='respawn'||GSX.resp!==1||PLOG_CUR.falls!==1||GSX.caught!==Number(mode==='caught'))
          bad.push(id+' wrong chase counters '+mode);
      }
    }
    startLevel('s12');
    return bad;
  });
  R.fail.push(...chaseOutcomes);
  // 34. Restart during the grab animation must detach the previous pursuer.
  const grabRestart=await pg.evaluate(()=>{
    const bad=[];
    for(const id of ['s14','s34']){
      startLevel(id);
      MECH.chase.active=true;
      caught();
      if(!DEATH.grab) bad.push(id+' missing grab animation');
      setPause(true);
      document.getElementById('bRestart').onclick();
      for(let i=0;i<60;i++) step(STEP);
      if(DEATH.grab||MECH.chase.grabT!=null||DEATH.show>0) bad.push(id+' stale grab after restart');
    }
    return bad;
  });
  R.fail.push(...grabRestart);
  // 보스의 몸: 만나면 한 번 으름장, 온몸이 늘 유한한 값, 쓰러지면 반드시 사라지고, 지도용 모형은 게임 값을 건드리지 않는다
  const rigLog=await pg.evaluate(()=>{ const bad=[], sv=window.__qaDirectBoss; window.__qaDirectBoss=1;
    for(const id of ['b1','b2','b3','b4']){ startLevel(id); const B=MECH.boss; toShell(1500,10); let met=0; for(let i=0;i<360;i++){ ball.inv=9; step(1/60); ctx.save(); B.draw(); ctx.restore(); if(B.met>0&&B.met<1.3) met++; }
      if(met<20||met>130) bad.push(id+' roar frames '+met); for(const k in B.rig.s) if(!isFinite(B.rig.s[k].x)||Math.abs(B.rig.s[k].x)>5000) bad.push(id+' rig '+k+' '+B.rig.s[k].x);
      const w=+id[1], g=[gY,focus,LEN,T,bpView]; rigShow(w,100,100,1,true); if(g.some((v,i)=>v!==[gY,focus,LEN,T,bpView][i])||RGMOOD) bad.push(id+' doll leaked');
      bossDefeat(B,null); if(!(B.dying>0)) bad.push(id+' no farewell'); for(let i=0;i<120;i++) B.step(1/60); if(B.dying!==0) bad.push(id+' stays after defeat'); }
    window.__qaDirectBoss=sv; return bad; });
  R.fail.push(...rigLog);
  // Invulnerable contacts must not count as hits or reapply the boss jump impulse.
  const damageLog=await pg.evaluate(()=>{
    const bad=[];
    startLevel('b2'); setComp('torr');
    const B=MECH.boss,o=B.o; B.met=9;   // 으름장이 끝난 뒤
    for(const a of B.arms) a.alive=false;
    B.ph='hop'; B.vy=80; o.y=gY(o.x)-420;
    toShell(o.x,2);
    Object.assign(ball,{y:o.y+o.r,inv:0,vx:0,vy:0});
    B.step(STEP);
    if(ball.cracks!==2||ball.vy!==-900) bad.push('first boss landing missed');
    ball.vx=42; ball.vy=-120;
    for(let i=0;i<5;i++) B.step(STEP);
    if(ball.vx!==42||ball.vy!==-120) bad.push('repeated boss knockback');
    if(BPLOG.hurts!==1||BPLOG.hurtsAll!==1) bad.push('boss contact counted repeatedly');
    PLOG_CUR.t0=T-10;
    startLevel('s12');
    const row=plogLoad().at(-1);
    if(row?.id!=='b2'||row.hurts!==1) bad.push('wrong saved boss damage');
    setComp('torr'); toShell(800,2); ball.inv=0;
    boom(ball.x,ball.y,100); boom(ball.x,ball.y,100);
    if(ball.cracks!==2||BPLOG.hurtsAll!==1) bad.push('overlapping explosions counted twice');
    startLevel('s12'); ball.inv=0;
    giveItem(ball.x,ball.y,'shield'); giveItem(ball.x,ball.y,'star');
    hurtShell(1);
    if(!ball.shield||BPLOG.hurtsAll) bad.push('star spent shield on pickup frame');
    for(const size of [1,3]){
      startLevel('s12');
      const q=mkDrop(800,300,0,0,size); drops=[q]; state='flesh';
      q.inv=0.2; hurtFlesh(q,1);
      if(BPLOG.hurtsAll) bad.push('immune jelly counted as hit');
      q.inv=0; giveItem(q.x,q.y,'star'); hurtFlesh(q,1);
      if(state!=='flesh'||q.m!==size||BPLOG.hurtsAll) bad.push('star did not protect jelly '+size);
      stepItems(ITEMDEF.star.t+STEP); q.inv=0; hurtFlesh(q,1);
      if(state!=='respawn'||BPLOG.hurtsAll!==1||PLOG_CUR.falls!==1) bad.push('incorrect hit after star expiry');
    }
    return bad;
  });
  R.fail.push(...damageLog);
  // A projectile already in flight can arrive after the exit, the final hit, or bonus expiry.
  const victoryDamage=await pg.evaluate(()=>{
    const bad=[];
    for(const id of ['s12','b1','x1']){
      for(const form of ['shell','flesh']){
        startLevel(id);
        const x=LV.exit||LV.start+300, y=gY(x)-230;
        if(form==='flesh'){ state='flesh'; drops=[mkDrop(x,y,0,0,1)]; }
        else { toShell(x,2); Object.assign(ball,{y,vy:0,inv:0,shield:true}); }
        shoot(x-90,y,900,0,'blob');
        if(id==='b1') bossDefeat(MECH.boss,null);
        if(id==='x1') BX.t=STEP;
        step(STEP);
        const tag=id+' '+form;
        if(!(stage.cleared||stage.bossWin)||!PROJ.length) bad.push(tag+' missing pending shot at win');
        for(let i=0;i<15;i++) step(STEP);
        if(PROJ.length||state!==form||GSX.resp||BPLOG.hurtsAll||(form==='shell'&&!ball.shield))
          bad.push(tag+' damaged after victory');
      }
    }
    startLevel('s14'); clearStage();
    caught(); fallPit();
    if(state==='respawn'||GSX.resp||GSX.caught) bad.push('late hazard changed victory');
    startLevel('s12');
    state='flesh'; drops=[mkDrop(900,gY(900)-230,0,0,1)];
    shoot(900,drops[0].y,0,0,'blob'); step(STEP);
    if(state!=='respawn'||GSX.resp!==1||BPLOG.hurtsAll!==1) bad.push('victory immunity leaked to next run');
    return bad;
  });
  R.fail.push(...victoryDamage);
  // Hot wax must honor immunity and the one-use bubble coat just like other hits.
  const dripDamage=await pg.evaluate(()=>{
    const bad=[], modes=['normal','inv','star','shield','starShield','win','winShield','expired','expiredShield','shieldTwice','fleshStar','fleshNormal','fleshWin'];
    // Run the actual dripper's projectile emission and collision, both isolated and inside full physics ticks.
    const ids=[]; for(const id of Object.keys(LEVELS)){ startLevel(id); if(MECH.drips.length) ids.push(id); }
    if(ids.length<7) bad.push('dripper stage coverage shrank: '+ids.join(','));
    for(const id of ids) for(const suite of ['collision','physics']) for(const mode of modes){
      startLevel(id); const o=MECH.drips[0]; setComp('chewy'); toShell(o.x+250,5); ball.over=0; ball.overS='shell'; for(const s of springs) s.oc=true;
      const emit=()=>{
        MECH.hot.length=0;
        o.lastB=Math.floor(beatNow()/o.every+o.bph)===1?2:1;
        stepDrips(STEP);
        const h=MECH.hot.find(h=>h.x===o.x);
        // Let the projectile leave its source so it cannot be confused with a direct enemy collision.
        for(let i=0;i<18;i++) stepDrips(STEP);
        return MECH.hot.includes(h)?h:null;
      };
      const tick=()=>{ if(suite==='collision') stepDrips(STEP); else step(STEP); };
      const tag=id+' '+suite+' '+mode;
      let h=emit(); if(!h){ bad.push(tag+' emission failed'); continue; }
      if(mode.startsWith('flesh')){
        ball.x=h.x; ball.y=h.y+14; burstShell(false);
        const q=drops[0]; Object.assign(q,{x:h.x+2,y:h.y+8,inv:0}); const m=q.m;
        if(mode==='fleshStar') giveItem(q.x,q.y,'star');
        if(mode==='fleshWin') clearStage();
        tick();
        if(mode==='fleshNormal'?state!=='respawn':state!=='flesh'||q.m!==m||BPLOG.hurtsAll) bad.push(tag+' wrong jelly damage');
        continue;
      }
      const place=()=>Object.assign(ball,{x:h.x+2,y:h.y+16,vx:0,vy:0});
      place(); ball.inv=0;
      const shield=['shield','starShield','shieldTwice','winShield','expiredShield'].includes(mode);
      if(shield) giveItem(ball.x,ball.y,'shield');
      if(['star','starShield','expired','expiredShield'].includes(mode)) giveItem(ball.x,ball.y,'star');
      if(mode==='inv') ball.inv=.2;
      if(mode.startsWith('win')) clearStage();
      if(mode.startsWith('expired')){ stepItems(ITEMDEF.star.t+STEP); ball.inv=0; }
      const protect=!['normal','expired'].includes(mode), spend=['shield','shieldTwice','expiredShield'].includes(mode);
      tick();
      if(state!=='shell'||ball.cracks!==(protect?0:1)||ball.shield!==(shield&&!spend)||(spend&&ball.inv<.5)||(!spend&&protect&&BPLOG.hurtsAll))
        bad.push(tag+' wrong shell/shield damage: '+state+' shield='+ball.shield+' inv='+ball.inv);
      if(mode==='shieldTwice'&&state==='shell'){
        // A new drop during the post-shield invulnerability cannot hurt the shell; after it ends, one drop costs one crack like any light hit.
        h=emit(); if(!h){ bad.push(tag+' second emission failed'); continue; }
        place(); tick(); if(state!=='shell') bad.push(tag+' melted during shield recovery');
        if(state==='shell'){
          if(!MECH.hot.includes(h)) h=emit();
          if(!h){ bad.push(tag+' third emission failed'); continue; }
          place(); ball.inv=0; tick(); if(state!=='shell'||ball.cracks!==1) bad.push(tag+' unprotected hit did not crack the shell once');
        }
      }
    }
    // Actual stage position, item box pickup, and natural beat-driven projectile travel (no forced contact).
    for(const shield of [false,true]){
      startLevel('s22'); setComp('chewy');
      const o=MECH.drips.find(o=>Math.abs(gY(o.x-80)-gY(o.x+80))<1);
      const box=waxes.find(o=>o.type==='ibox'&&o.alive);
      if(!o||!box){ bad.push('natural drip setup failed'); continue; }
      toShell(o.x,5); Object.assign(ball,{x:o.x,y:gY(o.x)-ball.r-1,vx:0,vy:0,inv:0,gT:0,on:true}); ball.over=0; ball.overS='shell';
      if(shield){ box.ik='shield'; openItemBox(box,0); }
      let emitted=false;
      for(let i=0;i<360;i++){
        step(STEP); if(MECH.hot.some(h=>h.x===o.x)) emitted=true;
        if(state!=='shell'||ball.cracks||(shield&&!ball.shield)) break;
      }
      if(!emitted||(shield?(state!=='shell'||ball.shield||ball.cracks||ball.inv<.5):state!=='shell'||ball.cracks!==1))
        bad.push('natural drip '+(shield?'shield':'unprotected')+' did not react correctly');
    }
    startLevel('s12'); return bad;
  });
  R.fail.push(...dripDamage);
  // 별 껍질로 세진 채 친구 샘에서 교대해도 어느 친구의 힘도 바뀐 채 남지 않는다
  R.fail.push(...await pg.evaluate(()=>{ const bad=[], pw0={}; for(const id in COMPS) pw0[id]=COMPS[id].pw; startLevel('s54'); const s=springs.find(s=>s.comp&&s.comp!==COMPID); ITEM.act.star=5; toShell(s.x-60,2); ball.vx=500; for(let i=0;i<90;i++){ step(STEP); ball.inv=1; } if(COMPID!==s.comp) bad.push('friend spring did not swap'); for(const id in COMPS) if(COMPS[id].pw!==pw0[id]) bad.push('star power stuck on '+id); return bad; }));
  // Boss aim previews must agree with the actual hit at the same point and speed.
  const bossContacts=await pg.evaluate(()=>{
    const bad=[];
    for(const [side,speed,expected,hint] of [[false,700,'guard','whyLow'],[true,80,'weak','whyHard'],[true,700,'ok',null]]){
      startLevel('b2');
      const B=MECH.boss, o=B.o, hp=o.hp, d=ball.r+o.r-1;
      B.ph='open'; for(const arm of B.arms) arm.alive=false;
      Object.assign(ball,{x:o.x-(side?d:0),y:o.y-(side?0:d),vx:side?speed:0,vy:side?0:speed,launchT:0});
      const h=hitTest(ball,o);
      if(partState(o)!=='ok') bad.push('b2 open core lost its target marker');
      const v=hitVerdict(o,ball,h,ball.size,false);
      o.onHit(ball,h);
      if(v!==expected||hp-o.hp!==(expected==='ok'?1:0)) bad.push('b2 preview vs damage '+side+' '+speed);
      if((WHY.list[0]?.k||null)!==hint) bad.push('b2 wrong impact advice '+side+' '+speed);
    }
    startLevel('b3');
    const B=MECH.boss, p=B.segs[0]; B.snakes[0].wait=0;
    Object.assign(ball,{x:p.x,y:p.y-p.r-ball.r+1,vx:0,vy:500});
    const h=hitTest(ball,p);
    if(hitVerdict(p,ball,h,ball.size,false)!=='move') bad.push('b3 safe stomp shown as damage');
    p.onHit(ball,h);
    if(ball.vy>=0) bad.push('b3 stomp did not rebound');
    Object.assign(ball,{x:p.x-ball.r-p.r+1,y:p.y,vx:500,vy:0});
    if(hitVerdict(p,ball,hitTest(ball,p),ball.size,false)!=='hurt') bad.push('b3 dangerous side marked safe');
    return bad;
  });
  R.fail.push(...bossContacts);
  // A victory hides all parts immediately. None may touch the player before results.
  const bossCleanup=await pg.evaluate(()=>{
    const bad=[];
    for(const id of ['b1','b3','b4']){
      startLevel(id); const B=MECH.boss;
      if(id==='b1'){ for(const p of B.balloons) p.alive=false; B.gon.alive=false; B.gen.hp=0; }
      if(id==='b4'){ for(const p of B.hands) p.alive=false; B.crown.hp=0; }
      if(id==='b3'){
        for(const p of B.segs) if(p.knot) p.alive=false;
        const p=B.segs[0]; p.x=1240; p.y=gY(p.x)-80;
        toShell(p.x,5); ball.y=p.y-2;
      }
      bossDefeat(B,null);
      if(waxes.some(o=>o.boss&&o.alive)||bossLeft()[0]!==0) bad.push(id+' live parts after victory');
      if(id==='b3'){
        burstShell(false); const q=drops[0], m=q.m; q.inv=0;
        stepDrops(STEP);
        if(state!=='flesh'||q.m!==m) bad.push('b3 invisible body damaged player after win');
      }
    }
    startLevel('s12');
    return bad;
  });
  R.fail.push(...bossCleanup);
  // A cancel on the first frame and a lost pad during mixed input must never shoot.
  const padCancel=await pg.evaluate(()=>{
    const bad=[], old=Object.getOwnPropertyDescriptor(navigator,'getGamepads'), last=DEV.last;
    let pad;
    try{
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>pad?[pad]:[]});
      for(const mode of ['cancel','event','poll','keyboard']){
        startLevel('s12'); GP.kb={}; GP.taps=null; GP.pad=null;
        ball.gT=0; ball.on=true; ball.vx=ball.vy=0;
        pad={index:42,connected:true,axes:[],buttons:[{pressed:mode!=='keyboard'},{pressed:mode==='cancel'}]};
        if(mode==='keyboard'){ GP.kb.a=true; DEV.last='key'; }
        const s=gpRead(); gpGame(s,{a:s.a,b:s.b},STEP);
        if(mode==='cancel'?(press||GP.held):!press) bad.push(mode+' unexpected aim state');
        if(press) press.depth=DMAX;
        if(mode==='cancel') pad.buttons=[];
        else {
          DEV.last='key'; GP.kb.r=true; pad=null;
          if(mode==='event') onPadLost(42);
        }
        gpGame(gpRead(),{},STEP);
        if(mode==='keyboard'){
          if(paused||!press||!GP.held) bad.push('idle pad loss interrupted keyboard aim');
        } else if(press||GP.held||ball.vx||ball.vy||paused!==(mode!=='cancel')) bad.push(mode+' unsafe release');
        cancelPress(); GP.held=false; setPause(false);
      }
    } finally {
      if(old) Object.defineProperty(navigator,'getGamepads',old); else delete navigator.getGamepads;
      DEV.last=last; GP.kb={}; GP.pad=null; gpRead();
    }
    return bad;
  });
  R.fail.push(...padCancel);
  // Keycap stairs must distinguish genuine release from interrupted input.
  const keycapCancel=await pg.evaluate(()=>{
    const bad=[], tick=n=>{ for(let i=0;i<n;i++) __g.step(STEP); };
    // First isolate the keycap impulse, then run complete physics ticks on all three stages with keycaps.
    for(const suite of ['isolated','s51','s52','s53']) for(const skin of ['shell','flesh']) for(const mode of ['release','cancel','lostpointercapture','pause','blur','padRelease','padCancel','padLost','keyRelease','keyCancel','newPress','foreignCancel','drag','retry']){
      startLevel(suite==='isolated'?'s51':suite); const k=MECH.keys[0]; toShell(k.x,5,k.rock.y);
      if(skin==='flesh') burstShell(false);
      const b=skin==='shell'?ball:drops[0];
      const settle=()=>{ Object.assign(b,{x:k.x,y:k.rock.y-b.r,vx:0,vy:0,on:true,gT:0}); };
      settle(); cam.x=k.x; cam.y=b.y; cam.z=1;
      const [sx,sy]=w2s(k.x,k.rock.y+55);
      const pe=(type,id=5,x=sx)=>cv.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',clientX:x,clientY:sy,bubbles:true}));
      const pad=mode.startsWith('pad'), key=mode.startsWith('key'), held={x:1,y:-1,a:true};
      const ke=(type,k,code)=>window.dispatchEvent(new KeyboardEvent(type,{key:k,code,bubbles:true}));
      if(key){ AIM.tilt=-1; ke('keydown','ArrowUp','ArrowUp'); ke('keydown',' ','Space'); gpGame(gpRead(),{a:true},STEP); }
      else if(pad){ AIM.tilt=-1; gpGame(held,{a:true},STEP); }
      else pe('pointerdown');
      for(let i=0;i<60;i++){ settle(); if(pad) gpGame(held,{},STEP); if(key) gpGame(gpRead(),{},STEP); tick(1); }
      const tag=suite+' '+skin+' '+mode;
      if(!press||k.stepN!==4||state!==skin){ bad.push(tag+' keycap setup failed'); continue; }
      settle();
      if(mode==='release'){ pe('pointerup'); pe('lostpointercapture'); }
      if(mode==='cancel'||mode==='retry'){ pe('pointercancel'); pe('pointerup'); }
      if(mode==='lostpointercapture'){ pe('lostpointercapture'); pe('pointerup'); }
      if(mode==='pause'){ setPause(true); setPause(false); pe('pointerup'); }
      if(mode==='blur'){ window.dispatchEvent(new Event('blur')); setPause(false); pe('pointerup'); }
      if(mode==='padRelease') gpGame({x:1,y:-1,a:false},{},STEP);
      if(mode==='padCancel'){ gpGame(held,{b:true},STEP); gpGame({a:false},{},STEP); }
      if(mode==='padLost'){ GP.pad={index:42}; GP.padA=true; onPadLost(42); setPause(false); gpGame({a:false},{},STEP); }
      if(mode==='keyRelease'){ ke('keyup',' ','Space'); gpGame(gpRead(),{},STEP); ke('keyup','ArrowUp','ArrowUp'); }
      if(mode==='keyCancel'){ ke('keydown','Backspace','Backspace'); gpGame(gpRead(),{b:true},STEP); ke('keyup',' ','Space'); ke('keyup','Backspace','Backspace'); ke('keyup','ArrowUp','ArrowUp'); gpGame(gpRead(),{},STEP); }
      if(mode==='newPress'){ pe('pointercancel'); pe('pointerdown',6,sx+200); }
      if(mode==='foreignCancel'){ pe('pointercancel',6); pe('pointerup'); }
      if(mode==='drag'){ pe('pointermove',5,sx+200); press.wx=s2wx(press.sx); }
      const normal=['release','padRelease','keyRelease','foreignCancel','drag'].includes(mode);
      const vy=b.vy;
      if(suite==='isolated') stepKeys(STEP); else tick(1);
      const wrong=normal?b.vy>=-800:(suite==='isolated'?b.vy!==vy:b.vy<-800);
      if(k.stepN!==0||wrong) bad.push(tag+' keycap '+(normal?'did not launch':'launched on cancellation')+' ('+Math.round(b.vy)+')');
      if(mode==='retry'){ // The very same cap must accept the next intentional release.
        settle(); pe('pointerdown');
        for(let i=0;i<60;i++){ settle(); tick(1); }
        settle(); pe('pointerup'); tick(1);
        if(k.stepN!==0||b.vy>=-800) bad.push(tag+' next release failed');
      }
      cancelPress(); GP.held=false;
    }
    startLevel('s12'); return bad;
  });
  R.fail.push(...keycapCancel);
  // 35. Aim assist must not pull other friends into a box that only Torr can break.
  const vaultApproach=await pg.evaluate(()=>{
    const bad=[];
    for(const id of ['s13','s23']) for(const comp of ['wakppu','torr']){
      startLevel(id); setComp(comp);
      const o=NOOK.list[0]?.lump;
      if(!o){ bad.push(id+' missing vault'); continue; }
      for(const q of waxes) if(q.mini) q.alive=false;   // 길 위의 방울이 조준을 가로채지 않게
      toShell(o.x-175,10);
      Object.assign(ball,{y:Math.min(o.y-20,gY(o.x-175)-ball.r-24),vx:2000,vy:0,launchT:0.6,air:0.4});   // 비탈이면 땅에 닿지 않게 띄운다
      step(STEP);
      if((ball.aim===o)!==(comp==='torr')) bad.push(id+' wrong vault target for '+comp);
      for(let i=0;i<10;i++) step(STEP);
      if(comp==='wakppu'&&(ball.vx < -300||o.hp!==2)) bad.push(id+' vault threw player downhill or lost protection');
      if(comp==='torr'&&o.hp!==1) bad.push(id+' Torr lost impact damage');
    }
    return bad;
  });
  R.fail.push(...vaultApproach);
  // 36. Leaving just before the exit must not advance the level behind the map.
  const leaveAtExit=await pg.evaluate(()=>{
    const bad=[];
    for(const id of ['s12','s23','x2','b2r']){
      startLevel(id); toShell(LV.exit-175,10); ball.vx=1600;
      const x=ball.x;
      setPause(true); document.getElementById('bHome').onclick();
      const save=localStorage.getItem('wakppu.prog');
      for(let i=0;i<90;i++) step(STEP);
      if(!titleOn||stage.cleared||ball.x!==x) bad.push(id+' progressed behind map');
      if(localStorage.getItem('wakppu.prog')!==save||BOSSRUN.b2) bad.push(id+' saved after leaving');
    }
    startLevel('s12'); toShell(LV.exit+10,5);
    const original=clearStage; let calls=0;
    try{
      clearStage=function(){ calls++; return original.apply(this,arguments); };
      for(let i=0;i<180;i++) step(STEP);
    }finally{ clearStage=original; }
    if(!stage.cleared||calls!==1) bad.push('exit processed '+calls+' times');
    return bad;
  });
  R.fail.push(...leaveAtExit);
  // 37. Expired bonus runs must keep the score that was actually saved.
  const bonusScore=await pg.evaluate(()=>{
    const bad=[];
    for(let w=1;w<=5;w++){
      startLevel('x'+w);
      BX.got=8; BX.t=STEP/2; step(STEP);
      const final=BX.got;
      pickups.push({free:true,alive:true,t:0,x:ball.x,y:ball.y,vx:0,vy:0});
      step(STEP);
      if(!stage.cleared||BX.got!==final||JSON.parse(localStorage.getItem('wakppu.prog')).bonus[w]<final)
        bad.push('bonus '+w+' score drifted');
    }
    return bad;
  });
  R.fail.push(...bonusScore);
  // 38. The boss label and stage number must not leak into the next result.
  const resultLabels=await pg.evaluate(()=>{
    const bad=[], label=()=>document.querySelector('#st0 b').textContent;
    for(const id of ['b1','s21','x2']){
      startLevel(id); clearStage(); showResult([true,false,false],12);
      if(label()!==(LV.boss?nm(BOSSNAME[id]):tr('goal'))) bad.push(id+' stale goal label');
      if(id==='x2'&&document.querySelector('#rleft .rname, .rname').textContent!==nm(LV.name))
        bad.push('bonus numbered as 2-0');
      hideResult();
    }
    openMap(2);
    return bad;
  });
  R.fail.push(...resultLabels);
  // One look for the five heroes and the Great Candle everywhere, and the ending tour runs to the end card.
  R.fail.push(...await pg.evaluate(()=>{ const bad=[]; for(const c of COMP_ORDER) for(const sh of [true,false]){ const m=heroArt(c,'happy',sh); if(!m){ bad.push('no picture of '+c); continue; } }
    renderMap(); fillHart(document.body); if([...document.querySelectorAll('#mComps svg circle[r="21"]')].length) bad.push('old hero drawing on the map');
    if(document.querySelectorAll('canvas.hart').length<1) bad.push('hero cards are empty');
    let done=0; playTour(()=>{ done=1; }); { const tok={qa:1}; stingSrc=tok; tourLoad(1); if(stingSrc!==tok) bad.push('credits song stops when the world changes'); stingSrc=null; TOUR.i=-1; } let k=0; const seen=new Set(); while(TOUR.on&&k++<5200){ render(1/30); seen.add(TOUR.i); } if(!done||seen.size!==TOURS.length||TOUR.fw!==TOURFW.length) bad.push('ending tour stopped early '+seen.size+' '+TOUR.t); if(TOUR.on) tourEnd(); titleOn=false; return bad; }));
  // A fast restart can render before the first physics tick of the new level.
  const finaleExit=await pg.evaluate(()=>{
    const bad=[];
    PROG.ended=false; delete PROG.st.b5;
    for(const target of ['s12','b5','x1']){
      startLevel('b5'); const B=MECH.boss; B.o.hp=0; kingToClash(B); for(let k=0;k<200;k++) step(STEP); if(B.phase!=='clash') bad.push('clash did not hold');
      if(target!=='b5'){ setPause(true); document.getElementById('bHome').onclick(); }
      startLevel(target);
      if(!LV.boss){ try{ drawMechScreen(); }catch(e){ bad.push(target+' first frame '+e.message); } }
      if(PROG.ended||stBits('b5')&1) bad.push('exiting before the last charge granted victory');
    }
    startLevel('b5'); kingSmash();
    const p=JSON.parse(localStorage.getItem('wakppu.prog'));
    if(!p.ended||!(p.st.b5?.b&1)) bad.push('ending not saved with the last charge');
    startLevel('s12');
    stop(0.2); shake=15; JUDGE.push({x:0,y:0,t:0,k:'perfectJ'});
    startLevel('s12');
    if(hitstop>0||shake||JUDGE.length) bad.push('previous impact survived restart');
    return bad;
  });
  R.fail.push(...finaleExit);
  // Saved rescues are already home. Only newly rescued friends should fly to the HUD.
  const rewardHUD=await pg.evaluate(()=>{
    const bad=[];
    for(const id of ORDER.flat().filter(id=>id[0]==='s')){
      const old=PROG.hid[id], best=PROG.st[id];
      try{
        delete PROG.st[id]; PROG.hid[id]=5; startLevel(id);
        if(hud.hidShown!==2||stage.hidden!==2) bad.push(id+' missing saved friends on HUD');
        const cage=waxes.find(o=>o.hidden&&o.hi===1);
        if(!cage){ bad.push(id+' missing third friend'); continue; }
        shatter(cage,cage.x,cage.y,0,0);
        drawHUD(1);
        if(hud.hidShown!==3||!hidOK()) bad.push(id+' incomplete rescue display');
      } finally {
        if(old===undefined) delete PROG.hid[id]; else PROG.hid[id]=old;
        if(best!==undefined) PROG.st[id]=best;
      }
    }
    for(const body of ['shell','flesh']) for(const size of [18,19,20]){
      startLevel('s12'); toShell(800,size);
      if(body==='flesh') burstShell(false);
      const b=focus();
      pickups=[];
      for(let i=0;i<5;i++) pickups.push({x:b.x,y:b.y,alive:true,free:true,vx:0,vy:0,t:0});
      stepPickups(STEP);
      if(curSize()!==20||curSize()-hud.pend!==size) bad.push(body+' size dipped at '+size);
      if(hud.flies.filter(f=>f.kind==='glit').length!==5) bad.push('missing pickup feedback');
      drawHUD(0.6);
      if(hud.pend!==0) bad.push('stale size gain');
    }
    startLevel('s12');
    return bad;
  });
  R.fail.push(...rewardHUD);
  // A stamp has a delayed impact. Skipping or leaving the results cancels that impact.
  const lateStamps=await pg.evaluate(async()=>{
    const bad=[], sound=sfxStamp;
    let hits=0;
    try{
      sfxStamp=()=>{ hits++; };
      for(const action of ['skip','leave','normal']){
        startLevel('s12'); showResult([true,false,false],17);
        hits=0; stampAt(0);
        if(action==='skip') finishResult();
        if(action==='leave') startLevel('s13');
        await new Promise(resolve=>setTimeout(resolve,300));
        if(hits!==(action==='normal'?1:0)) bad.push('incorrect stamp sound after '+action);
        hideResult();
      }
    } finally { sfxStamp=sound; }
    return bad;
  });
  R.fail.push(...lateStamps);
  // 키 입력과 메뉴 클릭이 같은 프레임에 발생해도 이전 화면의 동작을 실행하지 않는다.
  const pauseTransitions=await pg.evaluate(()=>{
    const bad=[];
    const key=type=>window.dispatchEvent(new KeyboardEvent(type,{key:'x',code:'KeyX',cancelable:true}));
    startLevel('s12');
    for(const action of ['pause','resume','restart','level']){
      if(action==='resume'||action==='restart') setPause(true);
      key('keydown');
      if(action!=='resume') key('keyup');
      if(action==='pause') setPause(true);
      else if(action==='resume') setPause(false);
      else if(action==='restart') document.getElementById('bRestart').onclick();
      else startLevel('s13');
      if(gpRead().x2) bad.push('stale X across '+action);
      key('keyup');
      if(paused) setPause(false);
    }
    key('keydown'); key('keyup');
    if(!gpRead().x2||gpRead().x2) bad.push('fresh X lost or repeated');
    ball.gT=0; ball.on=true; ball.vx=ball.vy=0; // 공중 특수 동작 대신 지상 조준을 검사한다.
    gpGame({a:true,x:0,y:0},{a:true},STEP);
    if(!press||!GP.held) bad.push('aim setup failed');
    setPause(true);
    if(press||GP.held) bad.push('aim survived pause');
    const real=AC;
    let resumes=0;
    try{
      AC={state:'suspended',resume(){ resumes++; return Promise.resolve(); }};
      audioInit();
      for(const ev of ['pointerup','touchend','click']) window.dispatchEvent(new Event(ev));
      if(resumes) bad.push('audio resumed during pause');
      resumes=0;
      setPause(false);
      if(resumes!==1) bad.push('audio did not resume once');
    } finally { AC=real; setPause(false); }
    return bad;
  });
  R.fail.push(...pauseTransitions);
  // 부활 연출 중에도 Start로 쉬고, 샘 귀환과 연출 생략은 가능한 상태에서만 처리한다.
  const respawnControls=await pg.evaluate(()=>{
    const bad=[], spring=document.getElementById('bSpring');
    for(const simultaneous of [false,true]){
      startLevel('s12'); toShell(LV.start,2);
      stage.st=T-10; stage.sx=ball.x; rescueEl.hidden=false;
      fallPit();
      if(!rescueEl.hidden) bad.push('rescue still visible during fall');
      const s={st:true,a:simultaneous,x:0,y:0};
      gpGame(s,s,STEP);
      if(!paused) bad.push('Start ignored during fall');
      if(RETRY.skip) bad.push('Start+A also skipped fall');
      setPause(true);
      if(spring.disabled!==true) bad.push('spring enabled during fall');
      spring.onclick();
      if(!paused) bad.push('unavailable spring resumed game');
      gpGame({a:true},{a:true},STEP);
      if(RETRY.skip) bad.push('paused input skipped fall');
      setPause(false);
      gpGame({a:true},{a:true},STEP);
      if(!RETRY.skip) bad.push('active skip ignored');
      for(let i=0;i<200&&state==='respawn';i++) step(STEP);
      if(state!=='shell'||!rescueEl.hidden) bad.push('invalid rescue state on return');
      setPause(true);
      if(spring.disabled===true) bad.push('spring unavailable after return');
      spring.onclick();
      if(paused) bad.push('valid spring did not resume game');
    }
    return bad;
  });
  R.fail.push(...respawnControls);
  // Returning to a spring must not restart a wave that is already falling into a gap.
  const waveReturn=await pg.evaluate(()=>{
    const bad=[];
    for(const id of ['s14','s34']) for(const manual of [false,true]){
      __g.startLevel(id);
      const c=MECH.chase, gap=chaseGaps().filter(g=>g.a>c.x0&&g.a<c.x1).sort((a,b)=>a.a-b.a)[0];
      const sp=springs.filter(s=>!s.rescue&&s.x<gap.a).sort((a,b)=>b.x-a.x)[0];
      toShell(sp.x,5); step(STEP);
      toShell(gap.a-100,5);
      ball.x=gap.a+100; ball.y-=200;
      Object.assign(c,{intro:3,emerge:1,front:gap.a-15,spd:500});
      step(STEP);
      const tag=id+(manual?' manual':' respawn');
      if(!c.fall||lastSp!==sp){ bad.push(tag+' missing wave or checkpoint'); continue; }
      if(manual){
        setPause(true); document.getElementById('bSpring').click();
      } else {
        fallPit();
        for(let i=0;i<400&&state==='respawn';i++) step(STEP);
      }
      if(paused||state!=='shell'||Math.abs(ball.x-sp.x)>5) bad.push(tag+' did not return to spring');
      for(let i=0;i<300;i++) step(STEP);
      if(!c.done||!c.gone||GSX.caught) bad.push(tag+' restarted falling wave');
    }
    return bad;
  });
  R.fail.push(...waveReturn);
  // Returning to the prior spring must restore the destructible route ahead of it.
  const bridgeReturn=await pg.evaluate(()=>{
    const bad=[], back=()=>document.getElementById('bSpring').click();
    const tick=n=>{ for(let i=0;i<n;i++) step(STEP); };
    const before=x=>springs.filter(s=>!s.rescue&&s.x<x).sort((a,b)=>b.x-a.x)[0];
    const shellAt=sp=>{ toShell(sp.x,5,springY(sp)); lastSp=sp; };
    for(const id of ['s53']){
      startLevel(id);
      const C=COLL[0], sp=before(C.a);
      shellAt(sp);
      ball.x=C.a+150; ball.y=C.planks[1].y-ball.r-8; ball.vx=200; ball.vy=0; tick(24);
      if(state!=='shell'||!C.active||lastSp!==sp){ bad.push(id+' collapse return setup'); continue; }
      back();
      // Wait at the spring: the previous boulder must not destroy the route offscreen.
      for(let i=0;i<720;i++){
        ball.x=sp.x; ball.y=springY(sp)-ball.r-6; ball.vx=ball.vy=0; tick(1);
      }
      if(state!=='shell'||GSX.resp||C.active||C.done||C.planks.some(k=>k.gone||k.t>=0||!rocks.includes(k)))
        bad.push(id+' collapse bridge destroyed after manual return');
      // The restored bridge must still trigger normally on the next attempt.
      ball.x=C.a+150; ball.y=C.planks[1].y-ball.r-8; ball.vx=200; ball.vy=0; tick(24);
      if(!C.active||C.done||C.drop<=0||C.drop>=BDROP) bad.push(id+' collapse bridge cannot restart');
    }
    for(const id of ['s14','s34']){
      startLevel(id);
      const k=PLANKS.find(k=>!k.coll), sp=before(k.x);
      shellAt(sp); ball.x=k.x+k.w/2; ball.y=k.y-ball.r; ball.vx=ball.vy=0;
      for(let i=0;i<150&&!k.gone&&state==='shell';i++) tick(1);
      if(!k.gone||state!=='shell'||lastSp!==sp){ bad.push(id+' plank return setup'); continue; }
      back();
      if(k.gone||k.t>=0||!rocks.includes(k)||k.y!==k.y0) bad.push(id+' broken plank not restored by manual return');
      // Checkpoints beyond this bridge should not restore planks left behind.
      const next=springs.filter(s=>!s.rescue&&s.x>k.x+k.w).sort((a,b)=>a.x-b.x)[0];
      ball.x=k.x+k.w/2; ball.y=k.y-ball.r; ball.vx=ball.vy=0;
      for(let i=0;i<150&&!k.gone&&state==='shell';i++) tick(1);
      if(!k.gone){ bad.push(id+' restored plank cannot crumble'); continue; }
      shellAt(next); back();
      if(!k.gone||rocks.includes(k)) bad.push(id+' restored plank behind checkpoint');
    }
    return bad;
  });
  R.fail.push(...bridgeReturn);
  // A restart has the same level id but a different run. Replay pending callbacks deterministically.
  const runHints=await pg.evaluate(()=>{
    const bad=[], timers=[];
    const timer=window.setTimeout, goals=showGoals, talk=bubble, voice=say;
    let shown=0, lines=0, laughs=0;
    try{
      window.setTimeout=(fn,ms,...args)=>{
        if([260,500,900].includes(ms)){ timers.push(fn); return 0; }
        return timer(fn,ms,...args);
      };
      showGoals=()=>shown++;
      bubble=(...args)=>{ lines++; talk(...args); };
      say=k=>{ if(k==='hehe') laughs++; };
      for(const mode of ['normal','restart','pause','map','title','clear','item']){
        startLevel('s12');
        crumbleFinal(ball);
        showNote('previous run',6000);
        if(mode==='restart') startLevel('s12');
        if(mode==='pause') setPause(true);
        if(mode==='map') openMap(1);
        if(mode==='title') toTitle();
        if(mode==='item') giveItem(ball.x,ball.y,'wing');
        if(mode==='clear') clearStage();
        if((mode==='restart'||mode==='map'||mode==='title')&&Number(noteEl.style.opacity)!==0) bad.push(mode+' kept previous note');
        shown=lines=laughs=0;
        timers.splice(0).forEach(fn=>fn());
        // 판 안의 늦은 실행은 게임 시계 예약(runLater)으로 옮겼다. 예약을 모두 당겨 실행한다.
        if(typeof RUNQ!=='undefined'){ for(const e of RUNQ.q) e.t=-1; runQueueStep(); }
        const active=mode==='normal'||mode==='restart';
        if(shown!==Number(active||mode==='item')||lines!==Number(active)||laughs!==Number(mode==='normal'||mode==='item'))
          bad.push(mode+' delayed goals/lines/laughs '+[shown,lines,laughs]);
        if(paused) setPause(false);
      }
    } finally {
      window.setTimeout=timer; showGoals=goals; bubble=talk; say=voice;
      startLevel('s12');
    }
    return bad;
  });
  R.fail.push(...runHints);
  // The same number of physics ticks must give the same result at any session age.
  const clockEdges=await pg.evaluate(()=>{
    const bad=[], savedT=T;
    const advance=n=>{ for(let i=0;i<n;i++) T+=STEP; };
    try{
      for(const age of [0,50,200]){
        for(const extra of [-1,0,1]){
          T=age; startLevel('s12');
          delete PROG.par.s12;
          const par=parOf(LV);
          advance(Math.round(par/STEP)+extra);
          clearStage();
          if(!!PROG.par.s12!==(extra<=0)) bad.push('lightning '+age+' tick '+extra);
          T=age; startLevel('b1');
          advance(Math.round(120/STEP)+extra);
          recordBossWin();
          if(stage.bossWin.got[2]!==(extra<0)) bad.push('boss '+age+' tick '+extra);
        }
        T=age; startLevel('s12'); delete PROG.st.s12;
        advance(Math.round(30.5/STEP));
        clearStage();
        if(PROG.st.s12.t!==31||plogLoad().at(-1)?.sec!==31) bad.push('half-second rounding '+age);
        T=age; startLevel('s12');
        advance(Math.round(TIME_LIMIT.s12/STEP)-1);
        if(tlLeft()<=0) bad.push('early timeout '+age);
        step(STEP);
        if(state!=='respawn'||DEATH.cause!=='time') bad.push('late timeout '+age);
      }
      startLevel('x1');
      for(let i=0;i<Math.round(60/STEP)-1;i++) BX.t-=STEP;
      step(STEP);
      if(!stage.cleared||BX.t!==0) bad.push('bonus extra tick');
    } finally { T=savedT; startLevel('s12'); }
    return bad;
  });
  R.fail.push(...clockEdges);
  // Holding B across blur must not dismiss auto-pause. A held Start must not undo its own pause.
  const padBlur=await pg.evaluate(async()=>{
    const bad=[], frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
    const pad={index:0,connected:true,axes:[0,0],buttons:[]};
    const original=Object.getOwnPropertyDescriptor(navigator,'getGamepads');
    try{
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
      for(const button of [1,9]){
        __g.startLevel('s12');
        await frame();
        pad.buttons[button]={pressed:true};
        await frame();
        if(paused!==(button===9)) bad.push('unexpected pause before blur '+button);
        window.dispatchEvent(new Event('blur'));
        await frame();
        if(!paused) bad.push('held pad button resumed on blur '+button);
        pad.buttons[button].pressed=false;
        await frame();
        if(!paused) bad.push('pad release resumed after blur '+button);
        pad.buttons[button].pressed=true;
        await frame();
        if(paused) bad.push('fresh pad press failed to resume '+button);
        pad.buttons[button].pressed=false;
        await frame();
      }
    } finally {
      if(original) Object.defineProperty(navigator,'getGamepads',original);
      else delete navigator.getGamepads;
      GP.pad=null; setPause(false);
    }
    return bad;
  });
  R.fail.push(...padBlur);
  // 39. Start fresh documents in actual script order. Changing just the hash would reuse the page.
  const boot=await b.newPage({viewport:{width:844,height:390}});
  boot.on('pageerror',e=>errs.push(e.message));
  await boot.addInitScript(()=>{
    window.requestAnimationFrame=()=>0;
    if(location.hash==='#recovery'){
      localStorage.removeItem('wakppu.prog.bak'); localStorage.setItem('wakppu.prog',JSON.stringify({
        st:{s11:{b:5,t:40},s12:{b:3,t:'old'},b5:{b:-1,t:145}},
        bonus:{1:12,2:'old'},par:{s12:-1},comps:['sparkle','sparkle'],sel:'torr'
      }));
      return;
    }
    localStorage.removeItem('wakppu.prog.bak'); localStorage.setItem('wakppu.prog',JSON.stringify({st:{s11:{b:5,t:40},b5:{b:3,t:145}},hid:'old',par:true,bonus:'old'}));
  });
  const entries=await pg.evaluate(()=>[
    ...ORDER.flat(),...ORDER.flat().filter(id=>id[0]==='b').map(id=>id+'r'),
    ...ORDER.map((_,i)=>'x'+(i+1)),'play'
  ]);
  for(const id of entries){
    await boot.goto(URL+'&entry='+id+'#'+id);
    const errors=await boot.evaluate(id=>{
      const bad=[];
      if(titleOn||LV.id!==id) return [id+' failed to start from URL'];
      if(/^[sb]/.test(id)&&PLOG_CUR?.id!==id) bad.push(id+' missing play log');
      if(id[0]==='x'&&!BX.on) bad.push(id+' missing bonus timer');
      if(id[0]==='s'&&id!=='s11'&&state!=='shell') bad.push(id+' incomplete level initialization');
      if(id==='s11'&&(!PROG.ended||stBits('b5')!==3||PROG.st.b5.t!==145)) bad.push('interrupted ending not recovered');
      if(id==='s11'&&stage.hidden!==3) bad.push('direct start lost rescued friends');
      if(id==='s12'||id==='x2'){
        stage.hidBits=5; clearStage();
        const p=JSON.parse(localStorage.getItem('wakppu.prog'));
        if(p.st.s11?.b!==5||p.st.s11?.t!==40||!(p.st[id]?.b&1)) bad.push(id+' failed to preserve progress');
        if(id==='s12'&&p.hid.s12!==5) bad.push('hidden friends not persisted');
        if(id==='x2'&&p.bonus[2]!==BX.got) bad.push('bonus score not persisted');
      }
      return bad;
    },id);
    R.fail.push(...errors);
  }
  await boot.goto(URL+'#recovery');
  const records=await boot.evaluate(()=>{
    const bad=[];
    const timers=[], schedule=window.setTimeout, note=showNote;
    let notices=0;
    try{
      window.setTimeout=(fn,ms,...args)=>{
        if(ms===900){ timers.push(fn); return 0; }
        return schedule(fn,ms,...args);
      };
      showNote=(msg,...args)=>{ if(String(msg).includes(tr('parGot'))) notices++; else note(msg,...args); };
      startLevel('s12'); stage.t0=T-15; clearStage();
      startLevel('x2'); BX.got=8; clearStage();
      timers.splice(0).forEach(fn=>fn());
      if(notices) bad.push('late lightning notice after level change');
      const p=JSON.parse(localStorage.getItem('wakppu.prog'));
      if(p.st.s11.b!==5||p.st.s11.t!==40||p.st.b5.t!==145||p.st.b5.b||p.ended) bad.push('stamp recovery');
      if((p.st.s12.b&3)!==3||p.st.s12.t!==15||p.par.s12!==15) bad.push('invalid time blocked new best');
      if(p.bonus[1]!==12||p.bonus[2]!==8) bad.push('invalid bonus blocked new best');
      if(p.comps.join(',')!=='wakppu,sparkle'||p.sel!=='wakppu') bad.push('inconsistent character selection');
      startLevel('s12'); stage.t0=T-25; clearStage();
      timers.splice(0).forEach(fn=>fn());
      if(typeof RUNQ!=='undefined'){ for(const e of RUNQ.q) e.t=-1; runQueueStep(); }   // 판 안의 늦은 알림은 게임 시계 예약으로 옮겼다
      if(notices!==1||PROG.st.s12.t!==15) bad.push('normal lightning notice or faster best lost');
    } finally { window.setTimeout=schedule; showNote=note; }
    return bad;
  });
  R.fail.push(...records);
  await boot.goto(URL+'&language=1');
  // Rapid confirmation while the first-run language picker fades must start only once.
  const languageStart=await boot.evaluate(()=>{
    const bad=[], pending=[], timer=window.setTimeout;
    const original={playBook,startLevel,openMap};
    let starts=0;
    try{
      window.setTimeout=(fn,ms,...args)=>{
        if(ms===380){ pending.push(fn); return 0; }
        return timer(fn,ms,...args);
      };
      playBook=startLevel=openMap=()=>{ starts++; };
      LANG_SAVED=false;
      const start=document.getElementById('bS11');
      start.click();
      const picker=document.getElementById('langpick');
      if(!picker) return ['missing initial language picker'];
      start.click();
      if(document.querySelectorAll('#langpick').length!==1) bad.push('duplicate language picker');
      const [ko,en]=picker.querySelectorAll('button');
      ko.click();
      en.click();
      start.click();
      if(starts) bad.push('title click passed through language picker');
      if(LANG!=='ko'||localStorage.getItem('wakppu.lang')!=='ko') bad.push('second input overwrote language');
      pending.splice(0).forEach(fn=>fn());
      if(starts!==1||document.getElementById('langpick')) bad.push('language confirmation started '+starts+' times');
    } finally {
      window.setTimeout=timer;
      ({playBook,startLevel,openMap}=original);
    }
    return bad;
  });
  R.fail.push(...languageStart);
  // Settings selected before the first game must survive a new document and apply to both menus.
  const prefs=await b.newPage({viewport:{width:844,height:390}});
  prefs.on('pageerror',e=>errs.push(e.message));
  await prefs.addInitScript(()=>{ window.requestAnimationFrame=()=>0; });
  await prefs.goto(URL+'&preferences=1');
  const preferences=await prefs.evaluate(()=>{
    const bad=[], click=id=>document.getElementById(id).click();
    click('bSet');
    click('s_bSnd'); click('s_bVib'); click('bLang1');
    const chosen=LANG;
    if(sndOn||vibOn||master.gain.value!==0) bad.push('settings did not mute sound or haptics');
    click('bSetX'); click('bS11');
    if(document.getElementById('langpick')) bad.push('language already chosen in settings was requested again');
    return {bad,chosen};
  });
  R.fail.push(...preferences.bad);
  await prefs.reload();
  const restored=await prefs.evaluate(chosen=>{
    const bad=[], click=id=>document.getElementById(id).click();
    if(LANG!==chosen||!LANG_SAVED) bad.push('chosen language not restored');
    click('bSet');
    if(sndOn||vibOn||master.gain.value!==0) bad.push('muted sound or haptics reenabled on reload');
    for(const [id,k] of [['bSnd','sndOff'],['bVib','vibOff']]){
      for(const key of [id,'s_'+id]){
        const el=document.getElementById(key);
        if(el.getAttribute('aria-pressed')!=='false'||el.querySelector('span').textContent!==tr(k)) bad.push(key+' not restored');
      }
    }
    click('bSetX'); startLevel('s12'); setPause(true);
    click('bSnd'); click('bVib');
    return bad;
  },preferences.chosen);
  R.fail.push(...restored);
  await prefs.reload();
  R.fail.push(...await prefs.evaluate(()=>{
    const bad=[];
    document.getElementById('bSet').click();
    if(!sndOn||!vibOn||!(master.gain.value>0)) bad.push('reenabled sound or haptics not restored');
    for(const [id,k] of [['bSnd','sndOn'],['bVib','vibOn']]){
      for(const key of [id,'s_'+id]){
        const el=document.getElementById(key);
        if(el.getAttribute('aria-pressed')!=='true'||el.querySelector('span').textContent!==tr(k)) bad.push(key+' not reenabled');
      }
    }
    return bad;
  }));
  await prefs.close();
  // Map controls must remain reachable with a long bonus score and all companions unlocked.
  for(const [width,height] of [[844,390],[640,360],[568,320],[480,320],[390,844],[360,640],[320,568]]){
    const mp=await b.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:true});
    mp.on('pageerror',e=>errs.push(e.message));
    await mp.addInitScript(()=>{ window.__qaMapRAF=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=()=>0; });
    await mp.goto(URL+'&mapTargets=1');
    const layout=await mp.evaluate(()=>{
      const bad=[], label=e=>e.id||e.dataset.w||e.dataset.id||e.dataset.c||e.tagName;
      PROG.comps=[...COMP_ORDER]; PROG.sel='rainbow';
      for(const id of ORDER.flat()) PROG.st[id]={b:7,t:30};
      for(let w=1;w<=5;w++) PROG.bonus[w]=80;
      for(const lang of ['en','ko']){
        LANG=lang;
        for(let w=1;w<=5;w++) for(const comp of COMP_ORDER){
          PROG.sel=comp; openMap(w);
          for(const e of document.querySelectorAll('#map button')){
            if(!e.getClientRects().length) continue;
            const r=e.getBoundingClientRect();
            for(const [dx,dy] of [[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]]){
              const x=r.left+r.width*(.5+dx),y=r.top+r.height*(.5+dy);
              const hit=document.elementFromPoint(x,y)?.closest('button');
              if(hit!==e){ bad.push(lang+' world '+w+' '+comp+' '+label(e)+' hit '+(hit?label(hit):'overlay')); break; }
            }
          }
          for(const labelEl of document.querySelectorAll('#map .nd2 .nm')){
            const r=labelEl.getBoundingClientRect();
            if(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button')!==labelEl.parentElement)
              bad.push(lang+' world '+w+' '+comp+' stage name obscured '+label(labelEl.parentElement));
          }
        }
      }
      LANG='en'; openMap(5);
      return bad;
    });
    const size=width+'x'+height;
    R.fail.push(...layout.map(msg=>'map target '+size+' '+msg));
    // Use actual screen coordinates rather than DOM .click(), which bypasses overlap.
    const tap=async selector=>{ const r=await mp.locator(selector).boundingBox(); await mp.touchscreen.tap(r.x+r.width/2,r.y+r.height/2); };
    await tap('#mTop [data-w="1"]');
    if(!await mp.evaluate(()=>MAPW===1&&titleOn&&!document.getElementById('map').hidden))
      R.fail.push('map world tab activated another control '+size);
    await mp.evaluate(()=>openMap(1));
    await tap('#mPath [data-id="s11"]');
    if(await mp.evaluate(()=>document.getElementById('mCard').hidden))
      R.fail.push('map stage touch did not open card '+size);
    else {
      // A touch on the backdrop over another control should close the card, not activate that control.
      const backdrop=await mp.evaluate(()=>{
        const r=document.getElementById('mBonus').getBoundingClientRect();
        return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===document.getElementById('mCard');
      });
      await tap('#mBonus');
      if(!await mp.evaluate(()=>titleOn&&!document.getElementById('map').hidden))
        R.fail.push('bonus activated behind stage card '+size);
      if(backdrop&&!await mp.evaluate(()=>document.getElementById('mCard').hidden))
        R.fail.push('stage card backdrop did not dismiss '+size);
    }
    await mp.evaluate(()=>openMap(1));
    await tap('#mBonus');
    if(!await mp.evaluate(()=>!titleOn&&LV.id==='x1'))
      R.fail.push('bonus button unreachable '+size);
    await mp.evaluate(()=>openMap(1));
    await tap('#mPath [data-id="s11"]');
    if(!await mp.evaluate(()=>document.getElementById('mCard').hidden)){
      // Let the actual map transition animate; the game loop itself was disabled above.
      await mp.evaluate(()=>{ window.requestAnimationFrame=window.__qaMapRAF; });
      await tap('#mCard .go'); await mp.waitForTimeout(900);
      if(!await mp.evaluate(()=>!titleOn&&LV.id==='s11'&&document.getElementById('map').hidden))
        R.fail.push('map card Play did not start stage '+size);
    }
    await mp.close();
  }
  // Directional input must reach every map control, not only the touch targets.
  // Exhaust the focus graph: from any button, every other button must have a path
  // using the same gpMove() that the keyboard and controller use.
  for(const [width,height] of [[844,390],[640,360],[568,320],[480,320],[390,844],[360,640],[320,568]]){
    const size=width+'x'+height, mp=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
    mp.on('pageerror',e=>errs.push(e.message));
    await mp.addInitScript(()=>{ window.requestAnimationFrame=()=>0; });
    await mp.goto(URL+'&mapNav=1');
    const failures=await mp.evaluate(()=>{
      const bad=[], label=e=>e.id||e.dataset.w||e.dataset.id||e.dataset.c||e.tagName;
      const check=()=>{
        const map=gpLayer(), bs=gpButtons(map);
        const edges=bs.map(button=>[[-1,0],[1,0],[0,-1],[0,1]].map(([dx,dy])=>{
          gpFocus(button); gpMove(map,dx,dy); return bs.indexOf(GP.foc);
        }));
        for(let i=0;i<bs.length;i++){
          const seen=new Set([i]), q=[i];
          while(q.length) for(const j of edges[q.shift()]) if(j>=0&&!seen.has(j)){
            seen.add(j); q.push(j);
          }
          if(seen.size<bs.length) return label(bs[i])+' cannot reach '+bs.filter((_,j)=>!seen.has(j)).map(label).join(',');
        }
        return null;
      };
      PROG.comps=[...COMP_ORDER];
      for(const id of ORDER.flat()) PROG.st[id]={b:7,t:30};
      for(const lang of ['en','ko']) for(const score of [0,80,999999]){
        LANG=lang;
        for(let w=1;w<=5;w++) for(const comp of COMP_ORDER){
          PROG.sel=comp; PROG.bonus[w]=score; openMap(w);
          const problem=check();
          if(problem) bad.push(lang+' world '+w+' '+comp+' score '+score+' '+problem);
        }
      }
      // Also cover the initial, mostly locked map with only the default companion.
      UNLOCK_ALL=false; PROG.st={}; PROG.comps=['wakppu']; PROG.sel='wakppu'; PROG.bonus={};
      for(const lang of ['en','ko']){
        LANG=lang; openMap(1);
        const problem=check(); if(problem) bad.push(lang+' initial map '+problem);
      }
      return bad;
    });
    R.fail.push(...failures.map(msg=>'map directional '+size+' '+msg));
    await mp.close();
  }
  // Reproduce the unreachable short-screen bonus with real key events, then
  // confirm pressing Enter starts that bonus, rather than opening the boss card.
  for(const [width,height,lang,score] of [[640,360,'en',80],[568,320,'en',0],[480,320,'ko',0]]){
    const size=width+'x'+height, page=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
    page.on('pageerror',e=>errs.push(e.message));
    await page.addInitScript(lang=>localStorage.setItem('wakppu.lang',lang),lang);
    await page.goto(URL);
    await page.evaluate(score=>{
      UNLOCK_ALL=false; PROG.comps=[...COMP_ORDER];
      for(const id of ORDER.flat()) PROG.st[id]={b:7,t:30};
      PROG.bonus[4]=score; openMap(4); GP.used=true; gpFocus(document.getElementById('mVil'));
    },score);
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(()=>GP.foc!==document.getElementById('mVil'),null,{timeout:1500}).catch(()=>{});
    if(!await page.evaluate(()=>GP.foc===document.getElementById('mBonus')))
      R.fail.push('directional down from Village missed Bonus '+size);
    else {
      // Wait for the poll loop to observe each released direction before the next press.
      await page.waitForFunction(()=>!GP.prev.x&&!GP.prev.y);
      await page.keyboard.press('ArrowUp');
      await page.waitForFunction(()=>GP.foc===document.getElementById('mVil'),null,{timeout:1500}).catch(()=>{});
      if(!await page.evaluate(()=>GP.foc===document.getElementById('mVil')))
        R.fail.push('directional up from Bonus missed Village '+size);
      await page.waitForFunction(()=>!GP.prev.x&&!GP.prev.y);
      await page.keyboard.press('ArrowDown');
      await page.waitForFunction(()=>GP.foc===document.getElementById('mBonus'),null,{timeout:1500}).catch(()=>{});
      await page.keyboard.press('Enter');
      await page.waitForFunction(()=>!titleOn&&LV.id==='x4',null,{timeout:1500}).catch(()=>{});
      if(!await page.evaluate(()=>!titleOn&&LV.id==='x4'&&document.getElementById('map').hidden))
        R.fail.push('keyboard Bonus did not start '+size);
    }
    await page.close();
  }
  // A touch that dismisses a modal or finishes an animation must not also activate
  // the button revealed beneath that same touch.
  for(const [width,height] of [[844,390],[568,320],[390,844]]){
    const size=width+'x'+height, page=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
    page.on('pageerror',e=>errs.push(e.message));
    await page.addInitScript(()=>{ localStorage.setItem('wakppu.lang','en'); window.requestAnimationFrame=()=>0; });
    const tap=async selector=>{
      const r=await page.locator(selector).boundingBox();
      const x=r.x+r.width/2,y=r.y+r.height/2;
      const hit=await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]);
      await page.touchscreen.tap(x,y); return hit;
    };
    // No unlock/notitle parameter: the real startup logo must consume its skip tap.
    await page.goto(URL.split('?')[0]); await page.waitForTimeout(650);
    if(await tap('#bPlay')!=='hsIntro'||!await page.evaluate(()=>titleOn&&document.getElementById('hsIntro')?.classList.contains('out')))
      R.fail.push('startup logo skip activated Playground '+size);
    await page.goto(URL);
    await tap('#bSet');
    if(!await page.evaluate(()=>!document.getElementById('settings').hidden))
      R.fail.push('settings did not open '+size);
    if(await tap('#bPlay')!=='settings'||!await page.evaluate(()=>titleOn&&document.getElementById('settings').hidden))
      R.fail.push('settings backdrop activated Playground '+size);
    await page.evaluate(()=>{ toTitle(); PROG.seen={}; PROG.st={}; });
    await tap('#bS11');
    if(!await page.evaluate(()=>BOOK.on&&BOOK.kind==='intro'))
      R.fail.push('intro book did not open '+size);
    else {
      await tap('#book .skip');
      // 처음 시작: 시작 이야기를 건너뛰면 연습 마당(tut)으로 간다
      if(!await page.evaluate(()=>!BOOK.on&&!titleOn&&LV.id==='tut'&&!paused))
        R.fail.push('book skip activated Pause '+size);
    }
    await page.evaluate(()=>{ startLevel('s12'); showResult([true,false,false],30); });
    await page.waitForTimeout(60);
    const run=await page.evaluate(()=>RUN);
    await tap('#bAgain'); // Retry is still hidden; this tap should only finish the result.
    if(!await page.evaluate(run=>RES.on&&RES.step===9&&RUN===run&&!document.getElementById('result').hidden,run))
      R.fail.push('result fast-forward activated Retry '+size);
    else {
      await page.waitForTimeout(80); await tap('#bAgain');
      if(!await page.evaluate(run=>!RES.on&&RUN!==run&&LV.id==='s12',run))
        R.fail.push('visible result Retry did not work '+size);
    }
    await page.close();
  }
  // A long play log must not hide the focused action (especially Clear).
  // Keyboard/controller directions must also let the player read the whole table.
  for(const lang of ['en','ko']) for(const [width,height] of [[320,568],[390,844],[568,320],[844,390]]){
    const label=lang+' '+width+'x'+height, page=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
    page.on('pageerror',e=>errs.push(e.message));
    await page.addInitScript(lang=>localStorage.setItem('wakppu.lang',lang),lang);
    await page.goto(URL);
    const rows=await page.evaluate(()=>{
      const ids=Object.keys(LEVELS).filter(id=>/^[sb]\d+r?$/.test(id));
      plogSave(ids.map(id=>({id,ok:1,sec:30,falls:1})));
      document.getElementById('bSet').click(); document.getElementById('s_bPlog').click();
      GP.used=true; return plogLoad().length;
    });
    const snap=()=>page.evaluate(()=>{
      const log=document.getElementById('plog'), tb=log.querySelector('.tb');
      return {
        focus:GP.foc?.className.split(' ')[0], rows:plogLoad().length,
        hidden:log.hidden, settings:!document.getElementById('settings').hidden,
        scroll:tb.scrollTop, max:tb.scrollHeight-tb.clientHeight, clipped:tb.scrollWidth>tb.clientWidth+1,
        blocked:[...log.querySelectorAll('button')].filter(e=>{
          const r=e.getBoundingClientRect();
          return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
            document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==e;
        }).map(e=>e.className.split(' ')[0])
      };
    });
    await page.waitForFunction(()=>GP.foc===document.querySelector('#plog .x'),null,{timeout:2000}).catch(()=>{});
    let q=await snap();
    if(q.focus!=='x'||q.blocked.length||q.clipped) R.fail.push('play log actions or table not visible '+label+' '+JSON.stringify(q));
    const key=async k=>{
      await page.keyboard.press(k);
      await page.waitForTimeout(100);
      await page.waitForFunction(()=>!GP.prev.x&&!GP.prev.y&&!GP.prev.a,null,{timeout:2000}).catch(()=>{});
      return snap();
    };
    q=await key('ArrowLeft');
    if(q.focus!=='cl'||q.blocked.length) R.fail.push('play log Clear focus is hidden '+label);
    q=await key('ArrowRight');
    if(q.focus!=='x') R.fail.push('play log Close focus not reachable '+label);
    q=await key('ArrowDown');
    if(q.rows!==rows||q.focus!=='x'||q.max<=0||q.scroll<=0||q.blocked.length)
      R.fail.push('play log keyboard down cannot read records '+label+' '+JSON.stringify(q));
    q=await key('ArrowUp');
    if(q.scroll!==0||q.rows!==rows||q.focus!=='x') R.fail.push('play log keyboard up cannot return '+label);

    // The actual gamepad polling loop reads these D-pad button states.
    await page.evaluate(()=>{
      window.__logPad={index:42,connected:true,axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.__logPad]});
      window.__logPad.buttons[13].pressed=true;
    });
    await page.waitForFunction(()=>GP.prev.y===1,null,{timeout:2000}).catch(()=>{});
    await page.evaluate(()=>{ window.__logPad.buttons[13].pressed=false; });
    await page.waitForFunction(()=>!GP.prev.y,null,{timeout:2000}).catch(()=>{});
    q=await snap();
    if(q.scroll<=0||q.focus!=='x'||q.blocked.length||q.rows!==rows) R.fail.push('play log D-pad cannot read records '+label);
    await page.evaluate(()=>{ window.__logPad.buttons[12].pressed=true; });
    await page.waitForFunction(()=>GP.prev.y===-1,null,{timeout:2000}).catch(()=>{});
    await page.evaluate(()=>{ window.__logPad.buttons[12].pressed=false; });
    await page.waitForFunction(()=>!GP.prev.y,null,{timeout:2000}).catch(()=>{});
    if((await snap()).scroll!==0) R.fail.push('play log D-pad cannot return '+label);

    // Real touch drag must still scroll the table while keeping the footer available.
    const tb=await page.locator('#plog .tb').boundingBox();
    if(tb.y+tb.height<=height&&tb.height>80){
      const c=await page.context().newCDPSession(page), x=tb.x+tb.width/2;
      const y=tb.y+tb.height-15, dy=Math.min(135,tb.height-30);
      await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(let i=1;i<=8;i++){
        await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-dy*i/8}]});
        await page.waitForTimeout(20);
      }
      await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await page.waitForTimeout(150);
      q=await snap();
      if(q.scroll<=0||q.blocked.length||q.rows!==rows) R.fail.push('play log touch cannot scroll records safely '+label);
      await c.detach();
    } else R.fail.push('play log table does not fit touch view '+label);
    q=await key('Enter');
    if(!q.hidden||!q.settings||q.rows!==rows) R.fail.push('play log Close changed stored records '+label);
    await page.evaluate(()=>document.getElementById('s_bPlog').click());
    await page.waitForFunction(()=>GP.foc===document.querySelector('#plog .x'),null,{timeout:2000}).catch(()=>{});
    // With visible focus, deliberately clearing a record list still works.
    q=await key('ArrowLeft');
    if(q.focus==='cl'&&!q.blocked.length){
      q=await key('Enter');
      if(q.rows||q.hidden||q.blocked.length) R.fail.push('play log explicit Clear failed '+label);
    } else R.fail.push('play log explicit Clear unreachable '+label);
    await page.close();
  }
  // Portrait result actions must fit and remain tappable after rotating the device.
  // Check normal, boss and bonus results, including the changed button count.
  for(const lang of ['en','ko']){
    const page=await b.newPage({viewport:{width:844,height:390},hasTouch:true,reducedMotion:'reduce'});
    page.on('pageerror',e=>errs.push(e.message));
    await page.addInitScript(lang=>{ localStorage.setItem('wakppu.lang',lang); window.__qaDirectBoss=1; window.requestAnimationFrame=()=>0; },lang);
    await page.goto(URL);
    for(const [width,height] of [[320,568],[360,640],[390,844],[320,480],[568,320],[844,390]]){
      for(const [id,action,dst] of [['s12','bNext','s13'],['s12','bAgain','s12'],['s12','bToTitle','map'],['b3','bToTitle','map'],['x1','bAgain','x1'],['b5','bToTitle','map']]){
        // Open at the previous size, rotate while the result is open, then use a real touch.
        await page.evaluate(id=>{ startLevel(id); showResult([true,true,true],256); finishResult(); },id);
        await page.setViewportSize({width,height});
        await page.waitForTimeout(80); // Allow the resize handler to refit the open card.
        const bad=await page.evaluate(()=>{
          const btns=[...document.querySelectorAll('#rbtns button')].filter(e=>e.offsetWidth);
          return btns.filter(e=>{
            const r=e.getBoundingClientRect();
            return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
              document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==e;
          }).map(e=>e.id);
        });
        const label=lang+' '+width+'x'+height+' '+id+' '+action;
        if(bad.length){ R.fail.push('result controls clipped or blocked '+label+': '+bad.join(',')); continue; }
        const r=await page.locator('#'+action).boundingBox();
        const run=await page.evaluate(()=>RUN);
        await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
        if(action==='bNext'&&!await page.evaluate(()=>{ const on=JN.on; jnEnd(); return on; })) R.fail.push('no journey between stages '+label);
        if(!await page.evaluate(([dst,run])=>!RES.on&&(dst==='map'?titleOn&&!document.getElementById('map').hidden:!titleOn&&LV.id===dst&&RUN!==run),[dst,run]))
          R.fail.push('result control did not navigate '+label);
      }
    }
    await page.close();
  }
  // First-seen tips must not steal pointer input from the pause menu on small screens.
  for(const [width,height] of [[568,320],[640,360],[480,320]]){
    const tips=await b.newPage({viewport:{width,height}});
    tips.on('pageerror',e=>errs.push(e.message));
    await tips.addInitScript(()=>{ window.requestAnimationFrame=()=>0; window.__introTest=1; });
    await tips.goto(URL+'&itemTips=1');
    const point=await tips.evaluate(()=>{
      startLevel('s11'); toShell(ball.x,3); PROG.seen={}; INTRO.cool=0; render(1/60);
      const ov=document.getElementById('intro');
      if(!INTRO.on||ov.hidden) return null;
      // Complete the entrance animation (the test controls the render loop).
      ov.classList.add('in'); ov.style.transition='none';
      const r=ov.getBoundingClientRect();
      document.getElementById('bPause').click(); render(1/60);
      const q=document.getElementById('bResume').getBoundingClientRect();
      const l=Math.max(q.left,r.left),t=Math.max(q.top,r.top);
      const rr=Math.min(q.right,r.right),bb=Math.min(q.bottom,r.bottom);
      if(l>=rr||t>=bb) return null;
      return {x:(l+rr)/2,y:(t+bb)/2,hidden:ov.hidden,tip:INTRO.on?.it.k};
    });
    const size=width+'x'+height;
    if(!point||!point.tip) R.fail.push('tip pause overlap setup failed '+size);
    else {
      if(!point.hidden) R.fail.push('item tip visible over pause menu '+size);
      await tips.mouse.click(point.x,point.y);
      const resumed=await tips.evaluate(key=>{
        const bad=[], ov=document.getElementById('intro');
        if(paused){ bad.push('item tip intercepted Resume pointer'); setPause(false); }
        render(1/60);
        if(INTRO.on?.it.k!==key||ov.hidden) bad.push('paused item tip did not resume');
        openMap(1); render(1/60);
        if(INTRO.on||!ov.hidden) bad.push('item tip remained visible on map');
        return bad;
      },point.tip);
      R.fail.push(...resumed.map(msg=>msg+' '+size));
    }
    await tips.close();
  }
  // The first story can finish automatically after the player leaves the window.
  for(const mode of ['active','hidden','blur']){
    await boot.goto(URL+'&intro='+mode);
    const introPause=await boot.evaluate(mode=>{
      PROG.st={}; delete PROG.seen.open; PROG.seen.tut=1; LANG_SAVED=true;   // 연습 마당을 마친 상태: 시작 이야기 뒤 바로 1-1
      document.getElementById('bS11').click();
      if(!BOOK.on||BOOK.kind!=='intro') return ['intro did not start'];
      Object.defineProperty(document,'hidden',{value:mode==='hidden'});
      Object.defineProperty(document,'hasFocus',{value:()=>mode!=='blur'});
      if(mode==='hidden') document.dispatchEvent(new Event('visibilitychange'));
      if(mode==='blur') window.dispatchEvent(new Event('blur'));
      bookPage(BOOK.pages.length);
      if(BOOK.on||titleOn||LV.id!=='s11'||paused!==(mode!=='active')||pauseEl.hidden===paused)
        return ['wrong pause state after intro '+mode];
      if(paused) document.getElementById('bResume').click();
      return paused||LV.id!=='s11'?['cannot resume after intro '+mode]:[];
    },mode);
    R.fail.push(...introPause);
  }
  // Story sequencing is independent of subtitle visibility and of a previous run's audio completion.
  await boot.goto(URL+'&narration=1');
  const narration=await boot.evaluate(async()=>{
    const bad=[], pending=[], voice=speakLine, subs=NARR.subs;
    const line=k=>LV.story[k][LANG][0];
    const flush=async p=>{ p.done(); await Promise.resolve(); await Promise.resolve(); };
    try{
      // Hold or complete actual narration promises in controlled order.
      speakLine=text=>new Promise(done=>pending.push({text,done}));
      NARR.subs=true;
      startLevel('s44'); const old=pending.at(-1);
      startLevel('s44'); const current=pending.at(-1);
      story('exit');
      const timer=capTimer, first=line('start');
      await flush(old);
      if(capTimer!==timer||capEl.textContent!==first||capQ[0]!==line('exit'))
        bad.push('previous run audio completion advanced the restarted story');
      await flush(current);
      capNext();
      if(capEl.textContent!==line('exit')||capEl.style.opacity!=='1') bad.push('current narration did not advance in order');
      NARR.subs=false; pending.length=0;
      // Cross the real 3-4 event and break the cage, with subtitles off and audio still in flight.
      const tick=n=>{ for(let i=0;i<n;i++) step(STEP); };
      startLevel('s34'); toShell(LV.M.trap+1,5); tick(1);
      const C=MECH.captured;
      tick(234);
      if(C?.ph!=='rescue') bad.push('voice-only capture setup failed');
      else { shatter(C.cage,C.x,C.cage.y,0,-150); tick(60); }
      const sequence=[pending[0]?.text,...capQ], want=['caught','rescue','freed'].map(line);
      if(pending.length!==1||want.some((text,i)=>sequence.indexOf(text)<0||(i>0&&sequence.indexOf(text)<=sequence.indexOf(want[i-1]))))
        bad.push('voice-only story was interrupted when the subtitles were hidden');
      if(MECH.captured||COMPID!==C?.prev||ball.size!==C?.keep) bad.push('voice-only rescue did not restore the hero');
      if(pending.length){
        await flush(pending[0]); capNext();
        if(pending.at(-1)?.text!==line('rescue')||capEl.style.opacity!=='0') bad.push('voice-only story did not advance');
      }
      // Pausing during the real capture/rescue narration must hold its sequence, even
      // when the interrupted audio completion arrives late or its timer is already armed.
      for(const visible of [true,false]) for(const finished of [true,false]){
        NARR.subs=visible; pending.length=0;
        startLevel('s34'); toShell(LV.M.trap+1,5); tick(1); tick(234);
        const cage=MECH.captured;
        if(cage?.ph!=='rescue'){ bad.push('pause narration capture setup failed'); continue; }
        shatter(cage.cage,cage.x,cage.cage.y,0,-150); tick(60);
        const original=pending[0], caught=line('caught'), rescue=line('rescue');
        const mode=(visible?'subtitles':'voice-only')+'/'+(finished?'timer':'late audio');
        if(!original||original.text!==caught){ bad.push('pause narration setup '+mode); continue; }
        if(finished) await flush(original);
        setPause(true); setPause(true);
        if(!finished) await flush(original);
        if(finished&&visible) await new Promise(done=>setTimeout(done,1250));
        if(paused!==true||capTimer!==0||!capBusy||capEl.textContent!==caught||pending.length!==1)
          bad.push('paused narration advanced or armed a timer: '+mode);
        setPause(false); setPause(false);
        if(paused||pending.length!==2||pending[1]?.text!==caught||capQ[0]!==rescue||
           capEl.style.opacity!==(visible?'1':'0'))
          bad.push('resume failed to replay interrupted line exactly once: '+mode);
        else {
          await flush(pending[1]); capNext();
          if(pending.at(-1)?.text!==rescue) bad.push('resume skipped rescue instruction: '+mode);
        }
      }
      // Leaving a paused run must discard the held line rather than replay it on the next run.
      NARR.subs=true; pending.length=0; startLevel('s44'); const interrupted=pending.at(-1);
      setPause(true); openMap(1);
      startLevel('s24'); clearStage(); const next=pending.at(-1), before=capTimer;
      await flush(interrupted);
      if(capTimer!==before||pending.at(-1)!==next||capEl.textContent!==line('exit'))
        bad.push('paused narration leaked across map and next stage');
      // Clear the previous line; the one-line exit story must be visible and spoken only once.
      NARR.subs=true; startLevel('s24'); capQ=[]; capNext(); pending.length=0;
      clearStage();
      if(pending.length!==1||pending[0]?.text!==line('exit')||capEl.textContent!==line('exit')||capEl.style.opacity!=='1')
        bad.push('stage clear immediately skipped its exit subtitle');
      // A screen change while audio is in flight invalidates that completion.
      for(const dest of ['map','title','book']){
        startLevel('s44'); story('exit'); const prev=pending.at(-1);
        if(dest==='map') openMap(1);
        else if(dest==='title') toTitle();
        else playBook('intro',()=>{});
        const before=capTimer;
        await flush(prev);
        if(capQ.length||capEl.style.opacity!=='0'||capTimer!==before) bad.push(dest+' retained old caption or callback');
        if(dest==='book') bookEnd();
      }
    } finally {
      capQ=[]; capNext(); stopSpeak(); speakLine=voice; NARR.subs=subs; toTitle();
    }
    return bad;
  });
  R.fail.push(...narration);
  await boot.close();
  // 쫓아오는 촛농 파도는 틈에서 자연스럽게 떨어지고 다시 나타나지 않는다. 구슬 뱀은 땅을 파고 들어가고 뚫고 나온다.
  // 보스전 말랑이는 바닥 부스러기로 껍질이 생기지 않고 빛나는 샘에서만 다시 입는다. 질주 구간의 아이템은 보스 무대로 이어진다.
  {
    const pg2=await b.newPage({viewport:{width:844,height:390}}); pg2.on('pageerror',e=>errs.push(e.message));
    await pg2.addInitScript(()=>{ window.__qaDirectBoss=1; }); await pg2.goto(URL); await pg2.waitForTimeout(500);
    const flow=await pg2.evaluate(async()=>{ const bad=[], g=__g, tick=n=>{ for(let i=0;i<n;i++) g.step(1/120); };
      for(const id of ['s14','s34']){ g.startLevel(id); tick(30); const c=MECH.chase; const G=chaseGaps().filter(G=>G.a>c.x0&&G.a<c.x1).sort((a,b)=>a.a-b.a)[0]; if(!G){ bad.push(id+' chase has no gap'); continue; }
        toShell(G.a-150,5); const y=ball.y; ball.x=G.a+260; c.active=true; c.intro=3; c.emerge=1; c.front=G.a-500; c.spd=500; c.t=5; let fellAt=null;
        for(let i=0;i<120*4;i++){ ball.x=G.a+260; ball.y=y; ball.vx=ball.vy=0; tick(1); if(c.fall&&fellAt==null) fellAt=c.front; }
        if(g.state!=='shell') bad.push(id+' test player died: '+g.state);
        if(fellAt==null||Math.abs(fellAt-G.a)>1) bad.push(id+' wave did not fall at the edge '+fellAt+' vs '+G.a);
        if(!c.done||!c.gone) bad.push(id+' wave still chasing after falling');
        for(let i=0;i<120*5;i++){ ball.x+=5; ball.y=gY(ball.x)-ball.r; ball.vy=0; tick(1); if(!c.gone||!c.done){ bad.push(id+' wave came back'); break; } } }
      // 뱀은 온몸이 땅속으로 들어간 뒤에만 감춰지고, 땅속에서만 다시 나온다. 무대 밖으로 달아나지 않는다.
      for(const px of [300,1900,3300,4500]){ g.startLevel('b3'); const B=MECH.boss, pw=new Map(), py=new Map(); let turns=0;
        for(let i=0;i<120*45;i++){ ball.x=px; ball.vx=0; ball.inv=5; tick(1);
          for(const S of B.snakes){ const w=pw.has(S)?pw.get(S):S.wait, top=Math.max(...S.segs.map(p=>gY(p.x)-p.y+p.r));
            if(S.wait>0&&w<=0){ turns++; if((py.get(S)||0)>12&&S.__n===S.segs.length) bad.push('serpent vanished above ground (player '+px+')'); }
            if(S.wait<=0&&w>0&&top>12) bad.push('serpent popped up above ground (player '+px+')');
            if(S.segs.some(p=>!isFinite(p.x)||!isFinite(p.y)||p.x<120||p.x>3560)) { bad.push('serpent left the arena (player '+px+') '+S.x); i=1e9; break; }
            pw.set(S,S.wait); py.set(S,top); S.__n=S.segs.length; /* 매듭이 깨져 짧아진 순간은 사라진 것이 아니다 */ } }
        if(turns<2) bad.push('serpent burrowed only '+turns+' times (player '+px+')'); }
      g.startLevel('b3'); tick(60); for(const s of springs) s.used=true; burstShell(true,ball.x,ball.y); tick(120);
      if(g.state!=='flesh') bad.push('boss shell did not break: '+g.state);
      // 샘은 보스전에서도 한 번만: 다 쓴 샘은 말랑이가 되어도 다시 켜지지 않고, 쓰지 않은 샘에서는 껍질을 다시 입는다
      else { if(springs.some(s=>!s.used)) bad.push('used boss springs relit for the soft body'); WG.meter=WG.need; tick(5); if(g.state!=='flesh') bad.push('boss shell regrew from floor pieces');
        for(const S of MECH.boss.snakes) S.wait=99; const sp=springs[1]; for(let i=0;i<240&&g.state==='flesh';i++){ for(const q of g.drops) q.x+=(sp.x-q.x)*0.2; tick(1); } tick(60);
        if(g.state==='shell'||g.state==='reshell') bad.push('a used boss spring put the shell back on');
        sp.used=false; for(let i=0;i<240&&g.state==='flesh';i++){ for(const q of g.drops) q.x+=(sp.x-q.x)*0.2; tick(1); } tick(120);
        if(g.state!=='shell') bad.push('did not put the shell back on at an unused spring: '+g.state); if(!sp.used) bad.push('boss spring was not used up'); }
      // Leaving while the boss spring guide is visible must not carry that guide into the next level.
      for(const dst of ['s12','b3','b5']){
        g.startLevel('b3'); toShell(1000,5); burstShell(true,ball.x,ball.y); tick(40);
        if(g.state!=='flesh'){ bad.push('boss spring guide setup failed'); continue; }
        let labels=0; const fillText=ctx.fillText;
        ctx.fillText=function(s,...args){ if(s===tr('bossSpring')) labels++; return fillText.call(this,s,...args); };
        try{
          drawMechScreen();
          if(!labels) bad.push('boss spring guide not visible before transition');
          labels=0;
          setPause(true); document.getElementById('bHome').click();
          drawMechScreen();
          if(labels) bad.push('boss spring guide remained on map');
          labels=0;
          g.startLevel(dst); drawMechScreen();
          if(labels||BSG.k!==0||BSG.s) bad.push('stale boss spring guide after loading '+dst);
        } finally { ctx.fillText=fillText; }
      }
      window.__qaDirectBoss=0; for(const k in BOSSRUN) delete BOSSRUN[k]; g.startLevel('b3'); tick(30); if(LV.id!=='b3r') bad.push('boss did not start with the run: '+LV.id);
      ITEM.act.giant=6; ball.shield=true; clearStage(); await new Promise(r=>setTimeout(r,1600));
      if(LV.id!=='b3'||!(ITEM.act.giant>5)||!ball.shield) bad.push('items did not carry into the boss: '+LV.id+' '+JSON.stringify(ITEM.act)+' '+ball.shield);
      g.startLevel('b3'); if(Object.keys(ITEM.act).length||ball.shield) bad.push('items carried into a retry');
      for(const k in BOSSRUN) delete BOSSRUN[k]; g.startLevel('s34'); tick(30); ITEM.act.star=4; clearStage(); g.startLevel('b3'); if(LV.id!=='b3r'||ITEM.act.star!==4) bad.push('items from 3-4 did not carry into the boss run');
      g.startLevel('s33'); if(ITEM.act.star) bad.push('items carried into an unrelated stage');
      // 보스가 쓰러지는 연출: 바로 사라지지 않고, 구한 동료는 터지는 순간 나온다. 판은 그대로 끝난다
      window.__qaDirectBoss=1; g.startLevel('b3'); tick(120); const nf=friends.length; bossDefeat(MECH.boss,'chewy'); const D=MECH.boss.die;
      if(!D) bad.push('boss defeat has no dying animation'); else { if(friends.length!==nf) bad.push('rescued friend appeared before the boss burst');
        tick(60); if(friends.length!==nf) bad.push('rescued friend appeared too early'); tick(60); if(!D.popped||friends.length!==nf+1) bad.push('boss did not burst or friend missing: '+D.popped+' '+(friends.length-nf)); }
      // 싸우는 도중 새로 생긴 적만 솟아나는 연출을 받는다(판을 만들 때 둔 적은 아니다)
      window.__qaDirectBoss=0; g.startLevel('s21'); tick(30); if(waxes.some(o=>o.bornT!=null)) bad.push('level-built foes got a spawn animation');
      const fz=frost(ball.x+400,{range:0}); if(fz.bornT==null) bad.push('a foe spawned mid-play has no spawn animation'); tick(2);
      // 동료를 바꾸면 색이 스며들지만, 그리는 동안 빌린 색은 곧바로 돌려놓는다(능력치는 새 동료 그대로)
      setComp('wakppu'); setComp('torr',true); if(!(MORPH.t<0.5)) bad.push('companion switch has no color morph'); tick(1);
      if(SKIN!==COMPS.torr) bad.push('companion skin left blended after drawing'); tick(80); if(MORPH.t<0.5) bad.push('companion morph did not finish');
      // 판의 목표 카드가 떠 있는 채로 지도로 가도 카드가 지도 위에 남지 않는다
      showGoals('s21',5000); openMap(1); if(goalEl.classList.contains('in')) bad.push('goal card stayed over the map');
      // 지도에서 판으로: 막이 그 칸으로 닫힌 뒤 판이 시작되고, 막은 곧 걷힌다
      { const n=[...document.querySelectorAll('#mPath .nd2')].find(b=>!b.classList.contains('lk')); n.click(); const go=document.querySelector('#mCard .go'); go.click();
        if(document.getElementById('map').hidden) bad.push('map closed before its transition'); await new Promise(r=>setTimeout(r,900));
        if(!document.getElementById('map').hidden||titleOn) bad.push('map transition did not start the stage'); if([...document.body.children].some(e=>e.style&&e.style.zIndex==='9')) bad.push('map transition overlay left behind'); }
      return bad; });
    R.fail.push(...flow); await pg2.close();
  }
  // Settings is a layout-specific invariant: every action remains entirely
  // on-screen and hittable when the open dialog is resized or rotated.
  for(const lang of ['en','ko']){
    const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
    p.on('pageerror',e=>errs.push(e.message));
    await p.addInitScript(lang=>localStorage.setItem('wakppu.lang',lang),lang);
    await p.goto(URL); await p.locator('#bSet').tap();
    for(const [width,height] of [[320,320],[568,320],[390,844],[320,320]]){
      await p.setViewportSize({width,height}); await p.waitForTimeout(100);
      const bad=await p.evaluate(()=>{
        const box=document.getElementById('settings');
        return gpButtons(box).filter(button=>{
          const r=button.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
          return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||!hit||!button.contains(hit);
        }).map(button=>button.id);
      });
      if(bad.length) R.fail.push('settings resize '+lang+' '+width+'x'+height+' inaccessible: '+bad.join(','));
    }
    if(await p.evaluate(()=>{const r=document.getElementById('bLang1').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;})){
      await p.locator('#bLang1').tap();
      if(!await p.evaluate(lang=>LANG!==lang,lang)) R.fail.push('settings language tap failed after resize '+lang);
      await p.locator('#bSetX').tap();
      if(!await p.evaluate(()=>document.getElementById('settings').hidden)) R.fail.push('settings close failed after resize '+lang);
    }
    await p.close();
  }
  if(errs.length) R.fail.push('page errors: '+errs.slice(0,3).join(' | '));
  console.log(R.fail.length?'FAIL\n'+R.fail.join('\n'):'OK: all checks passed'); await b.close(); process.exit(R.fail.length?1:0); })();
