// 울타리와 굴뚝: 바짝 붙어 선 껍질과 말랑한 몸이 어떤 길이로 누르든 다섯 번 안에 넘어간다
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{ window.requestAnimationFrame=()=>0; }); await pg.goto(GAME); await pg.waitForTimeout(400);
  const r=await pg.evaluate(()=>{ const bad=[]; let n=0; titleOn=false;
    __g.startLevel('s12'); const N=rocks.filter(q=>q.fence).length;
    for(let fi=0;fi<N;fi++) for(const flesh of [0,1]) for(const hold of [0.3,0.6,1.2]){ __g.startLevel('s12'); const F=rocks.filter(q=>q.fence)[fi];
      const near=waxes.filter(w=>w.alive&&!w.float&&w.type!=='plate'&&w.type!=='soldier'&&Math.abs(w.y-F.y)<120&&Math.abs(w.x-F.x-F.w/2)-(w.w+F.w)/2<90); if(near.length&&!flesh&&hold===0.3) bad.push('wax too close to '+fi+': '+near.map(w=>w.type+' '+(w.x-F.x|0))); for(const w of waxes) if(w.type==='soldier'&&Math.abs(w.x-F.x)<400) w.alive=false;
      const run=s=>{ for(let i=0;i<s*120;i++){ cam.x=focus().x; if(press){ press.fixed=false; press.sx=W/2+170*S*cam.z; } step(1/120); } };
      run(0.5); toShell(F.x-60,20); ball.x=F.x-ball.r-3; ball.y=F.y+10; ball.vx=ball.vy=0; run(0.2); if(flesh) burstShell(true,F.x,F.y);   /* 맞아서 깨진 껍질은 둘레의 왁스를 부숴 주지 않는다 */ run(0.5); let ok=false;
      for(let k=0;k<5&&!ok;k++){ __g.hold(focus().x+170); run(hold); __g.up(); for(let i=0;i<120&&!ok;i++){ run(1/120); ok=focus().x>F.x+F.w+10; } }
      n++; if(!ok) bad.push((F.w===42?'fence ':'chimney ')+fi+(flesh?' soft':' shell')+' hold '+hold+' stuck at '+(focus().x-F.x|0)); }
    return {bad,n}; });
  for(const e of errs) r.bad.push('ERR '+e); console.log(r.bad.length?r.bad.join('\n')+'\nFENCE FAIL '+r.bad.length:'FENCE OK '+r.n+' jumps'); if(r.bad.length) process.exitCode=1; await b.close(); })();
