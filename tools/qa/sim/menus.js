const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1', OUT=process.env.QA_OUT||require('os').tmpdir();
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390},hasTouch:true}); const errs=[]; let cur='';
  pg.on('pageerror',e=>errs.push(cur+' PAGEERR '+e.message.slice(0,160))); pg.on('console',m=>{ if(m.type()==='error'&&!/Failed to load|net::ERR|CORS/.test(m.text())) errs.push(cur+' console '+m.text().slice(0,160)); });
  await pg.goto(GAME); await pg.waitForTimeout(900);
  // click every visible button in each layer once (except destructive reset confirm), tracking errors
  const layers=['title','settings','map','mCard','village','pause','result','plog'];
  const clickAll=async(tag,rootSel,skip)=>{ cur=tag; const n=await pg.evaluate(({rootSel,skip})=>{ const root=document.querySelector(rootSel); if(!root) return -1; const bs=[...root.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length&&!(skip||[]).some(s=>b.matches(s))); window.__bs=bs; return bs.length; },{rootSel,skip}); return n; };
  cur='settings'; await pg.evaluate(()=>{ const s=document.getElementById('bSet')||document.querySelector('#title .set,[id*=Set]'); if(s) s.click(); }); await pg.waitForTimeout(400);
  let n=await clickAll('settings','#settings',['#bSetX','.rqyes','#bReset','.rst']); console.log('settings buttons',n);
  for(let i=0;i<n;i++){ cur='settings btn '+i; await pg.evaluate((i)=>{ const b=window.__bs[i]; if(b&&b.isConnected&&b.getClientRects().length&&!/처음부터|Reset|reset/.test(b.textContent)) b.click(); },i); await pg.waitForTimeout(120); }
  await pg.evaluate(()=>{ const q=document.getElementById('resetq'); if(q&&!q.hidden){ const no=q.querySelector('.rqno'); if(no) no.click(); } const x=document.getElementById('bSetX'); if(x) x.click(); }); await pg.waitForTimeout(300);
  cur='map'; await pg.evaluate(()=>{ if(typeof openMap==='function') openMap(); }); await pg.waitForTimeout(500);
  n=await clickAll('map','#map',['#mBack']); console.log('map buttons',n);
  for(let i=0;i<n;i++){ cur='map btn '+i; const info=await pg.evaluate((i)=>{ const b=window.__bs[i]; if(!b||!b.isConnected||!b.getClientRects().length) return 'gone'; const t=(b.id||b.className||'')+':'+b.textContent.trim().slice(0,12); b.click(); return t; },i); await pg.waitForTimeout(150);
    // close cards / leave started levels
    await pg.evaluate(()=>{ const c=document.getElementById('mCard'); if(c&&!c.hidden) c.hidden=true; const v=document.getElementById('village'); if(v&&!v.hidden&&typeof closeVillage==='function') closeVillage(); const p=document.getElementById('plog'); if(p&&!p.hidden){ const x=p.querySelector('.x'); if(x) x.click(); } if(!titleOn&&document.getElementById('map').hidden){ if(typeof openMap==='function') openMap(); } }); await pg.waitForTimeout(100); }
  cur='village'; await pg.evaluate(()=>{ if(typeof openVillage==='function') openVillage(); }); await pg.waitForTimeout(600); await pg.mouse.click(300,250); await pg.waitForTimeout(300); await pg.mouse.click(500,250); await pg.waitForTimeout(300); await pg.evaluate(()=>{ if(typeof closeVillage==='function') closeVillage(); });
  cur='lang'; await pg.evaluate(()=>{ for(const l of ['ko','en','ko']){ if(typeof setLang==='function') setLang(l); else LANG=l; if(typeof renderMap==='function') renderMap(); } });
  cur='book'; for(const k of ['intro','outro']){ await pg.evaluate((k)=>{ playBook(k,()=>{}); },k); for(let i=0;i<6;i++){ await pg.waitForTimeout(350); await pg.evaluate(()=>{ if(BOOK.on) bookPage(BOOK.i+1); }); } }
  cur='ending'; await pg.evaluate(()=>{ window.__qaDirectBoss=1; __g.startLevel('b5'); for(let i=0;i<120;i++) __g.step(1/60); const B=MECH.boss; for(const o of B.rings) o.alive=false; B.phase='wait'; B.t=0; }); await pg.waitForTimeout(3200);
  await pg.evaluate(()=>{ if(typeof startSelfBurst==='function') startSelfBurst(); }); 
  for(let i=0;i<14;i++){ await pg.waitForTimeout(1000); await pg.evaluate(()=>{ for(let k=0;k<240;k++) __g.step(1/60); }); }
  const end=await pg.evaluate(()=>({phase:MECH.boss&&MECH.boss.phase,ending:!!MECH.ending,et:MECH.ending&&MECH.ending.t|0,endcard:!(document.getElementById('endcard')||{hidden:true}).hidden,book:BOOK.on,state})); console.log('ending',JSON.stringify(end)); await pg.screenshot({path:require('path').join(OUT,'ending.png')});
  console.log('ERRS',errs.length); for(const e of [...new Set(errs)].slice(0,12)) console.log(e); await b.close(); })();
