// 4월드의 길: 언 땅 앞에서 누르고만 있어도 멈추지 않고, 골짜기의 발사대는 건너편까지 보내 주고, 도움 발판은 승강기를 막지 않는다
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{ window.requestAnimationFrame=()=>0; }); await pg.goto(GAME); await pg.waitForTimeout(400);
  const r=await pg.evaluate(()=>{ const bad=[], cnt={cold:0,fly:0,lift:0}; titleOn=false;
    const run=s=>{ for(let i=0;i<s*120;i++){ cam.x=focus().x; cam.y=focus().y; if(press){ press.fixed=false; press.sx=W/2+170*S*cam.z; } step(1/120); } };
    const clear=()=>{ for(const w of waxes) w.alive=false; FOES.length=0; RIDES.length=0; JETS.length=0; MECH.chase=null; DASH.length=0; capQ=[]; };
    for(const id of ['s41','s42','s43','s44']){ __g.startLevel(id); const Z=MECH.zones.filter(z=>z.type==='cold').map(z=>z.x0), n=PLATS.filter(k=>k.call).length;
      for(const x0 of Z){ __g.startLevel(id); clear(); let x=x0-150; while(PITS.some(p=>x>p.a-30&&x<p.b+30)) x+=20; if(x>x0-40) continue; ball.x=x; ball.y=gY(x)-ball.r-2; ball.vx=ball.vy=0; cam.x=x; cam.y=ball.y; __g.hold(x+170); let ok=false; for(let k=0;k<50&&!ok;k++){ run(0.1); ok=ball.x>x0+60; } cnt.cold++; if(!ok) bad.push(id+' stops before frozen ground at '+(x0|0)+' (ball '+(ball.x|0)+')'); }
      // 도움 발판을 청해도 승강기 위에는 놓이지 않는다
      if(n){ __g.startLevel(id); PITS.forEach(p=>{ if(!PLATS.some(k=>k.call&&k.x<p.b&&k.x+k.w>p.a)) return; cnt.lift++; mercyBridge(p,2,true); if(PLATS.some(k=>k.mercy&&k.x<p.b&&k.x+k.w>p.a)) bad.push(id+' helper plate over a lift'); }); } }
    // 발사대 골짜기: 첫 발사대에 닿기만 하면 건너편 땅에 내린다
    __g.startLevel('s42'); const C=[]; for(const p of PITS) if(p.b-p.a>800&&MECH.launchers.some(q=>q.x<p.a&&p.a-q.x<220)) C.push([p.a,p.b]);
    for(const [a,c] of C) for(let k=0;k<6;k++){ __g.startLevel('s42'); capQ=[]; for(const w of waxes) if(w.type==='soldier') w.alive=false; FOES.length=0; RIDES.length=0; const L=MECH.launchers.filter(q=>q.x<a&&a-q.x<220)[0]; ball.x=L.x-40-k*4; ball.y=L.y; ball.vx=300+k*150; ball.vy=0; let ok=false; for(let i=0;i<70&&!ok&&state==='shell';i++){ run(0.1); ok=ball.x>c+10&&ball.y<gY(c+60)+20; } cnt.fly++; if(!ok) bad.push('s42 launchers do not reach over the canyon at '+(a|0)+' (ball '+(ball.x|0)+' of '+(c|0)+', '+state+')'); }
    return {bad,cnt}; });
  for(const e of errs) r.bad.push('ERR '+e); console.log(r.bad.length?r.bad.join('\n')+'\nCOLDWAY FAIL '+r.bad.length:'COLDWAY OK '+JSON.stringify(r.cnt)); if(r.bad.length) process.exitCode=1; await b.close(); })();
