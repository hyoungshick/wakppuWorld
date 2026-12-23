// 불변 조건 검사: 실제 터치, 키, 화면 전환, 창 가림을 무작위로 섞어 돌리며 매 프레임 규칙을 확인한다.
// 규칙(core.js의 __qaInv): 쉬는 중 누르기 없음, 클리어 뒤 피해 없음, 이전 판 예약 없음, 올바른 상태 값, 공 좌표 정상, 페이지 오류 없음.
// 사용법: node tools/qa/sim/inv.js [seed] [초]
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1';
const seed0=+(process.argv[2]||1), secs=+(process.argv[3]||60);
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true}); const pg=await ctx.newPage();
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{ window.__qaInv={v:[],screens:[],blocked:[],ignoredHits:0}; window.__qaNoLog=1; localStorage.setItem('wakppu.lang','en'); });
  await pg.goto(GAME); await pg.waitForTimeout(700);
  let s=seed0; const R=()=>{ s=(s*16807)%2147483647; return (s-1)/2147483646; }, pick=a=>a[Math.floor(R()*a.length)];
  const ids=await pg.evaluate(()=>ORDER.flat());
  // A run's presentation must agree with its logical state, even when physics
  // is not stepping (pause, menus) or a restart replaces the run in place.
  const checkRunEffects=()=>pg.evaluate(()=>{
    if((!DANGER.on||currentScreen()!=='play')&&(DANGER.on||+DANGER.el.style.opacity!==0))
      __qaInv.v.push('stale run effect: danger '+currentScreen());
  });
  // Guarantee these transitions are exercised with the effect active before
  // fuzzing arbitrary combinations; a random run may never take two hits.
  for(const dest of ['pause','map','title','restart','next']){
    await pg.evaluate(()=>{
      startLevel('s12');
      ball.over=0; ball.cracks=shellMax()-2; ball.inv=0; hurtShell(1,ball.x,ball.y);
    });
    await pg.waitForFunction(()=>DANGER.on&&ball.cracks===shellMax()-1);
    await pg.evaluate(dest=>{
      if(dest==='pause') setPause(true);
      else if(dest==='map') openMap(1);
      else if(dest==='title') toTitle();
      else startLevel(dest==='restart'?'s12':'s23');
    },dest);
    await checkRunEffects();
  }
  // All modal input belongs to the current top layer. Non-modal gameplay
  // hints must not start a new input generation or cancel a held launch.
  const checkScreenState=async()=>pg.evaluate(()=>{
    const layer=gpLayer(), screen=currentScreen();
    if(layer&&screen!==layer.id) __qaInv.v.push('screen/layer mismatch: '+screen+'/'+layer.id);
    if(SCR.cur!==screen) __qaInv.v.push('screen transition not observed: '+SCR.cur+'/'+screen);
    if(GP.foc&&(!layer||!layer.contains(GP.foc))) __qaInv.v.push('focus belongs to a previous screen: '+screen+'/'+(GP.foc.id||GP.foc.className));
  });
  const pauseForFrame=()=>pg.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const key=async k=>{ await pg.keyboard.press(k); await pauseForFrame(); };
  const seedLog=()=>pg.evaluate(()=>plogSave([{id:'s12',ok:1,sec:43,falls:0}]));
  await pg.evaluate(()=>toTitle());
  await seedLog();
  await pg.locator('#bSet').tap(); await pauseForFrame(); await checkScreenState();
  await pg.locator('#s_bPlog').tap(); await pauseForFrame(); await checkScreenState();
  await key('ArrowRight'); await key('ArrowLeft');
  if(!await pg.evaluate(()=>GP.foc?.matches('#plog .cl'))) __qaInv.v.push('test did not reach destructive action');
  await pg.locator('#plog .x').tap(); await pauseForFrame(); await checkScreenState();
  await pg.locator('#s_bPlog').tap(); await pauseForFrame(); await checkScreenState();
  await key('Enter');
  if(!await pg.evaluate(()=>plogLoad().length===1&&gpLayer()?.id==='settings'))
    await pg.evaluate(()=>__qaInv.v.push('reopened dialog accepted previous destructive focus'));

  // Press in one visit to an overlay, cancel, reopen by another input device,
  // then release the old mouse. Both pointerup and its following click are stale.
  if(await pg.evaluate(()=>!document.getElementById('plog').hidden)) await pg.locator('#plog .x').tap();
  await seedLog(); await pg.locator('#s_bPlog').tap(); await pauseForFrame();
  const r=await pg.locator('#plog .cl').boundingBox();
  await pg.mouse.move(r.x+r.width/2,r.y+r.height/2); await pg.mouse.down();
  await key('Escape');
  await key('ArrowRight');
  // Work out a route through the real directional focus graph; only real
  // key events below perform menu actions.
  const route=await pg.evaluate(()=>{
    const L=gpLayer(), from=GP.foc, q=[[from,[]]], seen=new Set([from]);
    const dirs=[['ArrowLeft',-1,0],['ArrowRight',1,0],['ArrowUp',0,-1],['ArrowDown',0,1]];
    while(q.length){ const [e,path]=q.shift();
      if(e?.id==='s_bPlog'){ gpFocus(from); return path; }
      for(const [k,x,y] of dirs){ gpFocus(e); gpMove(L,x,y); const next=GP.foc;
        if(next&&!seen.has(next)){ seen.add(next); q.push([next,path.concat(k)]); } }
    } gpFocus(from); return null;
  });
  if(!route) throw Error('invariant setup: cannot reach play log');
  for(const k of route) await key(k);
  await key('Enter'); await pg.waitForFunction(()=>gpLayer()?.id==='plog'); await checkScreenState();
  await pg.mouse.up(); await pauseForFrame();
  await pg.evaluate(()=>{
    if(plogLoad().length!==1||gpLayer()?.id!=='plog')
      __qaInv.v.push('stale pointer click acted in reopened dialog: '+plogLoad().length+'/'+gpLayer()?.id);
  });
  if(await pg.evaluate(()=>!document.getElementById('plog').hidden)) await pg.locator('#plog .x').tap();
  await pg.locator('#bSetX').tap();
  // Start with a fresh document for the gameplay input contract, independent
  // of DOM focus left by the destructive-dialog interaction above.
  const prior=await pg.evaluate(()=>__qaInv);
  await pg.reload(); await pg.waitForTimeout(700);
  await pg.evaluate(q=>{ Object.assign(__qaInv,q); },prior);

  await pg.evaluate(()=>{
    window.__introTest=1; startLevel('s12'); INTRO.cool=3;
    const p=ITEMS.flatMap(it=>it.f()).find(p=>p.x>300&&p.x<LEN-300);
    if(!p) throw Error('invariant setup: no nearby tip object');
    ball.x=p.x-240; ball.y=p.y; ball.vx=ball.vy=0;
  });
  await pg.keyboard.down('Space');
  await pg.waitForFunction(()=>GP.held&&press&&press.fixed);
  await pg.evaluate(()=>{ INTRO.cool=0; });
  await pg.waitForFunction(()=>INTRO.on);
  await pauseForFrame();
  if(!await pg.evaluate(()=>GP.held&&press&&currentScreen()==='play'))
    await pg.evaluate(()=>__qaInv.v.push('non-modal hint interrupted live input'));
  await pg.keyboard.up('Space');
  await pg.evaluate(()=>{ window.__introTest=0; introHide(); startLevel('s23'); });

  // A physical release can occur while the window is unfocused. The next
  // non-repeated keydown must supersede that old generation, not strand A.
  const cdp=await ctx.newCDPSession(pg);
  const pressA=()=>cdp.send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,autoRepeat:false});
  await pressA(); await pg.waitForFunction(()=>GP.held&&press);
  await pg.evaluate(()=>dispatchEvent(new Event('blur')));
  await pg.waitForFunction(()=>paused);
  await pg.evaluate(()=>setPause(false)); await pauseForFrame();
  await pressA(); await pg.waitForFunction(()=>GP.held&&press);
  await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
  await pauseForFrame();
  if(await pg.evaluate(()=>GP.held||press||GP.kb.a)) await pg.evaluate(()=>__qaInv.v.push('fresh key release lost after focus loss'));
  await cdp.detach();

  // Rebuilding the same modal (world selection) invalidates its old buttons,
  // even though the screen ID hasn't changed.
  await pg.evaluate(()=>openMap(1)); await pauseForFrame(); await key('ArrowRight');
  if(!await pg.evaluate(()=>GP.foc&&gpLayer()?.contains(GP.foc))) throw Error('invariant setup: no map focus');
  await pg.locator('#mTop button[data-w="2"]').tap(); await pauseForFrame();
  await checkScreenState();
  await pg.evaluate(()=>startLevel('s23'));

  const t0=Date.now(); let n=0;
  const visibleButtons=()=>pg.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>{ const r=e.getBoundingClientRect(); return r.width>4&&r.height>4&&r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&getComputedStyle(e).visibility!=='hidden'; }).map(e=>{ const r=e.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2,e.id||e.className||e.textContent.slice(0,10)]; }));
  while(Date.now()-t0<secs*1000){ n++;
    const a=R();
    try{
      if(a<0.08){ const id=pick(ids); await pg.evaluate(id=>{ window.__qaDirectBoss=1; startLevel(id); },id); }
      else if(a<0.11) await pg.evaluate(()=>openMap(1+Math.floor(Math.random()*5)));
      else if(a<0.13) await pg.evaluate(()=>toTitle());
      else if(a<0.16) await pg.evaluate(()=>{ dispatchEvent(new Event('blur')); });
      else if(a<0.30){ const bs=await visibleButtons(); if(bs.length){ const [x,y]=pick(bs); await pg.mouse.click(x,y); } }
      else if(a<0.42){ await pg.keyboard.press(pick(['Escape','p','Space','ArrowLeft','ArrowRight','Enter','x'])); }
      else if(a<0.75){ // 누르고 끌다가 놓기(중간에 화면이 바뀔 수 있다)
        const x=200+R()*450, y=180+R()*180; await pg.mouse.move(x,y); await pg.mouse.down(); await pg.waitForTimeout(80+R()*400);
        if(R()<0.15) await pg.evaluate(()=>{ if(!titleOn) setPause(true); });
        if(R()<0.1){ const bs=await visibleButtons(); if(bs.length){ const [bx,by]=pick(bs); await pg.mouse.move(bx,by); } }
        await pg.mouse.move(x+(R()-0.5)*60,y+R()*60); await pg.mouse.up(); }
      else if(a<0.9){ const x=100+R()*640, y=60+R()*300; await pg.touchscreen.tap(x,y); }
      else await pg.waitForTimeout(300+R()*700);
    }catch(e){ errs.push('driver: '+e.message.split('\n')[0]); }
    await checkRunEffects();
    // Let the normal animation-frame screen detector and gamepad poll settle.
    await pg.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
    await checkScreenState();
    if(n%15===0){ const v=await pg.evaluate(()=>__qaInv.v.length); if(v) break; }
  }
  const res=await pg.evaluate(()=>({bl:Object.entries(__qaInv.blocked.reduce((m,k)=>(m[k]=(m[k]||0)+1,m),{})),v:[...new Set(__qaInv.v)].slice(0,12),screens:__qaInv.screens.length,blocked:__qaInv.blocked.length,ignored:__qaInv.ignoredHits}));
  const pageErr=errs.filter(e=>!/^driver:/.test(e)&&!/CORS|manifest\.json|Failed to fetch/.test(e));
  console.log(JSON.stringify({seed:seed0,actions:n,bl:res.bl,screens:res.screens,blocked:res.blocked,ignoredHits:res.ignored,violations:res.v,errors:[...new Set(pageErr)].slice(0,8)}));
  console.log(res.v.length||pageErr.length?'INV FAIL':'INV OK');
  await b.close();
})();
