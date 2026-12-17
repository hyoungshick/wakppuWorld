const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1', OUT=process.env.QA_OUT||require('os').tmpdir();
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390},hasTouch:true}); const errs=[]; pg.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,160)));
  pg.on('console',m=>{ if(m.type()==='error'&&!/Failed to load|net::ERR|CORS/.test(m.text())) errs.push('console '+m.text().slice(0,160)); });
  await pg.goto(GAME); await pg.waitForTimeout(700);
  const st=async tag=>{ const s=await pg.evaluate(()=>({lv:LV&&LV.id,state,titleOn,paused,cleared:stage.cleared,x:ball.x|0,res:RES.on,nf:!document.getElementById('nfriend').hidden,map:(document.getElementById('map')||{}).hidden===false,ui:!uiEl.hidden,tip:!!document.querySelector('body>div[style*="100px"]'),resp:GSX.resp,sel:PROG.sel})); console.log(tag,JSON.stringify(s)); return s; };
  // 1) normal stage clear → result → next
  await pg.evaluate(()=>{ __g.startLevel('s12'); }); await pg.waitForTimeout(400);
  await pg.evaluate(()=>{ if(state==='trapped') breakOut(); toShell(LV.exit-400,2); ball.vx=500; }); await pg.waitForTimeout(1200); await st('near goal');
  await pg.evaluate(()=>{ toShell(LV.exit-150,2); ball.vx=600; }); await pg.waitForTimeout(3500); await st('after clear');
  await pg.screenshot({path:require('path').join(OUT,'flow_result.png')});
  await pg.mouse.click(422,200); await pg.waitForTimeout(1500); await pg.mouse.click(422,200); await pg.waitForTimeout(800); await st('result taps');
  const next=await pg.evaluate(()=>{ const b=document.getElementById('bNext'); if(b&&b.getClientRects().length){ b.click(); return true; } return false; }); await pg.waitForTimeout(1500); await st('next('+next+')');
  // 2) death → tap skip → respawn; pause → spring; restart
  await pg.evaluate(()=>{ __g.startLevel('s21'); }); await pg.waitForTimeout(300); await pg.evaluate(()=>{ if(state==='trapped') breakOut(); toShell(3000,2); }); await pg.waitForTimeout(600);
  await pg.evaluate(()=>{ window.DEATH_NEXT='hit'; fallPit(); }); await pg.waitForTimeout(350); await pg.mouse.click(300,200); const t0=Date.now(); await pg.waitForFunction(()=>state==='shell',{timeout:4000}).catch(()=>{}); console.log('skip→shell ms',Date.now()-t0); await st('after skip');
  await pg.click('#bPause'); await pg.waitForTimeout(300); await st('paused'); await pg.click('#bSpring'); await pg.waitForTimeout(500); await st('spring');
  await pg.click('#bPause'); await pg.waitForTimeout(200); await pg.click('#bRestart'); await pg.waitForTimeout(600); await st('restart');
  // 3) boss defeat → result → new friend dialog (fresh progress for comps)
  await pg.evaluate(()=>{ PROG.comps=['wakppu']; PROG.sel='wakppu'; window.__qaDirectBoss=1; __g.startLevel('b1'); }); await pg.waitForTimeout(500);
  await pg.evaluate(()=>{ const B=MECH.boss; if(typeof bossDefeat==='function') bossDefeat(B,'sparkle'); }); 
  for(let i=0;i<10;i++){ await pg.waitForTimeout(900); const s=await st('boss+'+(i+1)); if(s.nf) break; if(s.res&&i%2) await pg.mouse.click(422,60); }
  await pg.screenshot({path:require('path').join(OUT,'flow_nf.png')});
  await pg.evaluate(()=>{ const k=document.querySelector('#nfriend .keep'); if(k) k.click(); }); await pg.waitForTimeout(300); await st('kept');
  console.log('ERRS',errs.length,errs.slice(0,8)); await b.close(); })();
