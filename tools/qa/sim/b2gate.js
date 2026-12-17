const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1', OUT=process.env.QA_OUT||require('os').tmpdir();
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto(GAME); await pg.waitForTimeout(500);
  const out=[];
  for(const side of ['L','R']){
  const r=await pg.evaluate(async(side)=>{ window.__qaDirectBoss=1; __g.startLevel('b2'); const B=MECH.boss, o=B.o;
    for(const a of B.arms) a.alive=false; B.ph='creep'; B.t=0; o.hp=1;
    const sx=side==='L'?300:3300; toShell(sx,8); ball.inv=99; ball.size=20; ball.r=shellR(20);
    for(let i=0;i<60*6;i++){ ball.x=sx; ball.vx=0; __g.step(1/60); } o.x=side==='L'?B.lim()[0]:B.lim()[1]; B.ph='open'; B.t=0;
    const parked=o.x|0;
    // 벽 꼭대기에서 안쪽으로 넘어간다
    const wx=side==='L'?590:3070, gy=gY(wx); ball.x=wx; ball.y=gy-560-ball.r; ball.vx=side==='L'?260:-260; ball.vy=0; ball.cling=null;
    let minIn=1e9; for(let i=0;i<60*2.5;i++){ __g.step(1/60); }
    return {parked,ballX:ball.x|0,state:state,boss:o.x|0,R:o.r|0}; },side);
  out.push(side+' '+JSON.stringify(r)); }
  await pg.evaluate(()=>{ window.__qaDirectBoss=1; __g.startLevel('b2'); const B=MECH.boss; for(const a of B.arms) a.alive=false; B.ph='creep'; toShell(300,8); });
  for(let i=0;i<20;i++){ await pg.evaluate(()=>{ ball.x=300; ball.vx=0; }); await pg.waitForTimeout(150); }
  await pg.screenshot({path:require('path').join(OUT,'b2gate.png')});
  console.log(out.join('\n'),errs); await b.close(); })();
