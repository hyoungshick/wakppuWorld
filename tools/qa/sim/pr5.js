const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1', OUT=process.env.QA_OUT||require('os').tmpdir();
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(GAME); await pg.waitForTimeout(500);
  const setup=async()=>{ await pg.evaluate(()=>{ __g.startLevel('s12'); }); await pg.waitForTimeout(2600); await pg.evaluate(()=>{ setComp('sparkle'); toShell(focus().x,1); }); await pg.waitForTimeout(500);
    await pg.evaluate(()=>{ ball.vy=-1300; ball.vx=250; }); await pg.waitForTimeout(250); };
  const out={};
  // 1. 몸 탭 → 껍질 깨기
  await setup(); let p=await pg.evaluate(()=>w2s(ball.x,ball.y)); await pg.mouse.move(p[0],p[1]); await pg.mouse.down(); await pg.waitForTimeout(60); await pg.mouse.up(); await pg.waitForTimeout(900);
  out.bodyTap=await pg.evaluate(()=>({state:__g.state,dashed:!!ball.dashed}));
  // 2. 몸 밖 탭 → 이중 점프
  await setup(); p=await pg.evaluate(()=>w2s(ball.x+220,ball.y)); const vy0=await pg.evaluate(()=>ball.vy); await pg.mouse.move(p[0],p[1]); await pg.mouse.down(); const r2=await pg.evaluate(()=>({dashed:!!ball.dashed,vy:Math.round(ball.vy)})); await pg.mouse.up(); await pg.waitForTimeout(400);
  out.awayTap=Object.assign(r2,{state:await pg.evaluate(()=>__g.state)});
  // 3. 한글 입력 상태 X 키(key 'ㅌ', code KeyX) → 껍질 깨기
  await pg.evaluate(()=>{ __g.startLevel('s12'); }); await pg.waitForTimeout(2600); await pg.evaluate(()=>{ setComp('wakppu'); toShell(focus().x,1); }); await pg.waitForTimeout(400);
  await pg.evaluate(()=>{ dispatchEvent(new KeyboardEvent('keydown',{key:'ㅌ',code:'KeyX',bubbles:true})); }); await pg.waitForTimeout(150); await pg.evaluate(()=>{ dispatchEvent(new KeyboardEvent('keyup',{key:'ㅌ',code:'KeyX',bubbles:true})); }); await pg.waitForTimeout(900);
  out.koreanX=await pg.evaluate(()=>__g.state);
  // 4. 스페이스와 Z를 같이 누르고 하나씩 떼기 → 마지막 키를 뗄 때 발사
  await pg.evaluate(()=>{ __g.startLevel('s12'); }); await pg.waitForTimeout(2600); await pg.evaluate(()=>{ setComp('wakppu'); toShell(focus().x,1); }); await pg.waitForTimeout(400);
  await pg.keyboard.down('Space'); await pg.keyboard.down('z'); await pg.waitForTimeout(500); await pg.keyboard.up('Space'); await pg.waitForTimeout(100); const mid=await pg.evaluate(()=>({press:!!press,vy:Math.round(ball.vy)})); await pg.keyboard.up('z'); await pg.waitForTimeout(80); const end=await pg.evaluate(()=>({press:!!press,vy:Math.round(ball.vy),on:ball.on}));
  out.twoKeys={afterSpaceUp:mid,afterZUp:end};
  console.log(JSON.stringify(out,null,1),errs); await b.close(); })();
