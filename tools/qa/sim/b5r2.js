const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1', OUT=process.env.QA_OUT||require('os').tmpdir();
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390}}); 
  await pg.goto(GAME); await pg.waitForTimeout(500);
  const r=await pg.evaluate(()=>{ const g=__g; window.__qaDirectBoss=1; const out=[];
    g.startLevel('b5'); for(let i=0;i<120;i++) g.step(1/120); setComp('rainbow'); const o=MECH.boss.rings.find(q=>q.need==='rainbow'); out.push('ring w'+o.w+' h'+o.h+' x'+Math.round(o.x));
    for(const dy of [120,200,260,320]){ g.startLevel('b5'); for(let i=0;i<120;i++) g.step(1/120); setComp('rainbow'); const q=MECH.boss.rings.find(z=>z.need==='rainbow'); toShell(q.x-150,10); ball.x=q.x-150; ball.y=q.y+dy; ball.vy=0; const h0=q.hp; g.burstShell(false); out.push('below '+dy+': hp '+h0+'->'+q.hp+' R '+Math.round((150+ball.size*4)*SKIN.burst)); }
    return out; });
  console.log(r.join('\n')); await b.close(); })();
