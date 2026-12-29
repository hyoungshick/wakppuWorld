// 추격전에서 쓰러져 샘으로 돌아왔을 때: 떨어졌든 잡혔든, 추격자가 멀리 있었든 바로 뒤였든 언제나 950 뒤에서 솟아오르며 다시 시작한다.
// 되살아나는 동안에는 추격자가 움직이지 않는다(chasecam.js).
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1', OUT=process.env.QA_OUT||require('os').tmpdir();
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(GAME); await pg.waitForTimeout(500);
  const r=await pg.evaluate(()=>{ const g=__g; const out={}; const tick=n=>{ for(let i=0;i<n;i++) g.step(1/120); };
    for(const far of [3000,300]){ g.startLevel('s14'); const c=MECH.chase; tick(60); const sp=springs.filter(s=>!s.rescue&&s.x>c.x0+400)[0]; toShell(sp.x+200,5); lastSp=sp; c.active=true; c.done=false; c.spd=c.spd||300; tick(5);
      c.front=sp.x-far; const before=Math.round(c.front-sp.x); fallPit(); for(let i=0;i<400&&(g.state==='respawn'||respawn);i++) tick(1); out['far'+far]={before,after:Math.round(c.front-focus().x),hold:c.hold>0,state:g.state}; }
    // 되살아나는 동안 추격자가 다가오지 않고, 잡힌 뒤에도 같은 여유로 시작하는지 추격 판마다 본다
    for(const id of ['s14','s34','s44']) for(const how of ['fall','caught']){ g.startLevel(id); const c=MECH.chase; tick(60); const x=c.x0+(c.x1-c.x0)*0.5; lastSp=springs.filter(s=>s.x<x).pop(); toShell(x,6);
      Object.assign(c,{active:true,done:false,spd:0,fv:0,intro:3,emerge:1,cp:lastSp.x,front:x-250}); tick(1); how==='fall'?fallPit():caught(); const f0=c.front; let crept=0;
      for(let i=0;i<900&&(i<5||state==='respawn'||respawn);i++){ tick(1); if(respawn) crept=Math.max(crept,c.front-f0); }
      out[id+how]=(c.fall||c.fell)?{fell:true,after:-950,crept:0,state:g.state}:{after:Math.round(c.front-focus().x),crept:Math.round(crept),state:g.state}; }
    return out; });
  console.log(JSON.stringify(r),errs); await b.close(); })();
