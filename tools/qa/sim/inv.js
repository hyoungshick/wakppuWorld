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
  await pg.addInitScript(()=>{ window.__qaInv={v:[],screens:[],blocked:[],ignoredHits:0}; window.__qaNoLog=1; });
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
      startLevel('s12'); ball.inv=0; hurtShell(1,ball.x,ball.y);
      ball.inv=0; hurtShell(1,ball.x,ball.y);
    });
    await pg.waitForFunction(()=>DANGER.on&&ball.cracks===2);
    await pg.evaluate(dest=>{
      if(dest==='pause') setPause(true);
      else if(dest==='map') openMap(1);
      else if(dest==='title') toTitle();
      else startLevel(dest==='restart'?'s12':'s23');
    },dest);
    await checkRunEffects();
  }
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
    if(n%15===0){ const v=await pg.evaluate(()=>__qaInv.v.length); if(v) break; }
  }
  const res=await pg.evaluate(()=>({bl:Object.entries(__qaInv.blocked.reduce((m,k)=>(m[k]=(m[k]||0)+1,m),{})),v:[...new Set(__qaInv.v)].slice(0,12),screens:__qaInv.screens.length,blocked:__qaInv.blocked.length,ignored:__qaInv.ignoredHits}));
  const pageErr=errs.filter(e=>!/^driver:/.test(e)&&!/CORS|manifest\.json|Failed to fetch/.test(e));
  console.log(JSON.stringify({seed:seed0,actions:n,bl:res.bl,screens:res.screens,blocked:res.blocked,ignoredHits:res.ignored,violations:res.v,errors:[...new Set(pageErr)].slice(0,8)}));
  console.log(res.v.length||pageErr.length?'INV FAIL':'INV OK');
  await b.close();
})();
