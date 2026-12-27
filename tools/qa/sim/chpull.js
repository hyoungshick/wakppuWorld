// 추격전에서 떨어져 샘으로 돌아왔을 때: 추격자가 멀리 있었든 바로 뒤였든 950 이상 떨어져서 다시 시작한다.
// 복귀하는 동안에도 추격자는 화면 끝까지 따라붙으므로(chasecam.js) 멀리 있던 추격자가 다가와 있는 것은 정상이다.
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1', OUT=process.env.QA_OUT||require('os').tmpdir();
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(GAME); await pg.waitForTimeout(500);
  const r=await pg.evaluate(()=>{ const g=__g; const out={}; const tick=n=>{ for(let i=0;i<n;i++) g.step(1/120); };
    for(const far of [3000,300]){ g.startLevel('s14'); const c=MECH.chase; tick(60); const sp=springs.filter(s=>!s.rescue&&s.x>c.x0+400)[0]; toShell(sp.x+200,5); lastSp=sp; c.active=true; c.done=false; c.spd=c.spd||300; tick(5);
      c.front=sp.x-far; const before=Math.round(c.front-sp.x); fallPit(); for(let i=0;i<400&&(g.state==='respawn'||respawn);i++) tick(1); out['far'+far]={before,after:Math.round(c.front-focus().x),hold:c.hold>0,state:g.state}; }
    return out; });
  console.log(JSON.stringify(r),errs); await b.close(); })();
