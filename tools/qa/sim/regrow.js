// 맞아서 껍질이 깨졌을 때: 둘레에 내 껍질 조각이 떨어지고, 붙이면 금 간 껍질을 다시 입고, 막 깨진 몸은 몬스터를 지나가고, 조금 일찍 떼어도 뛴다
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{ window.requestAnimationFrame=()=>0; window.__qaDirectBoss=1; }); await pg.goto(GAME); await pg.waitForTimeout(400);
  const r=await pg.evaluate(()=>{ const bad=[], tick=n=>{ for(let i=0;i<n;i++) step(1/120); }; let spots=0; beatNow=()=>T/BEAT; PROG.comps=COMP_ORDER.slice();
    const crack=(id,x)=>{ __g.startLevel(id); if(id==='s11') __g.breakOut(); setComp('wakppu'); toShell(x,6); tick(2); ball.inv=0; ball.over=0; MEND.used=true; ball.cracks=shellMax()-1; hurtShell(-1,ball.x+20,ball.y); };
    const own=()=>WG.lumps.filter(L=>L.own&&L.alive);
    for(const id of ORDER.flat()){ if(id[0]!=='s') continue; __g.startLevel(id); const xs=waxes.filter(o=>o.alive&&o.type==='soldier'&&Math.abs(o.y-gY(o.x))<140).map(o=>o.x); for(let i=0;i<xs.length;i+=Math.ceil(xs.length/5)){ crack(id,xs[i]-70); if(state!=='flesh') continue; spots++; const L=own(); if(L.length<4) bad.push(id+' only '+L.length+' pieces at '+(xs[i]|0)); if(L.some(q=>pitAt(q.tx))) bad.push(id+' piece in a pit at '+(xs[i]|0)); } }
    // 넷을 붙이면 금 간 껍질로 돌아오고 남은 조각은 사라진다
    const x=__g.startLevel('s21')||LV.start+300; for(const o of waxes) o.alive=false; crack('s21',x); for(const o of waxes) o.alive=false; tick(70); const n0=own().length; for(let i=0;i<4&&state==='flesh';i++){ const L=own()[0], q=drops[0]; q.x=L.x; q.y=L.y; q.vx=q.vy=0; tick(1); }
    if(state!=='shell'||ball.cracks!==1||own().length) bad.push('four pieces did not make a cracked shell: '+[n0,state,ball.cracks,own().length]); tick(5); if(overN()) bad.push('patched shell got the outer coat');
    // 스스로 터뜨리거나 보스 판에서 깨지면 조각이 나오지 않는다
    __g.startLevel('s21'); toShell(x,6); tick(2); burstShell(false); if(own().length) bad.push('own pieces after a self burst'); crack('b1',LV.start+300); if(own().length) bad.push('own pieces in a boss fight');
    // 막 깨진 몸은 몬스터를 지나간다
    crack('s21',x); for(const o of waxes) o.alive=false; { const o=makeFoe('grunt',drops[0].x+60)||waxes[waxes.length-1], q=drops[0]; o.alive=true; q.y=o.y; q.x=o.x-20; q.vx=300; q.vy=0; q.inv=1; const v=q.vx; tick(1); if(q.vx<v*0.5) bad.push('blinking soft body was knocked back '+q.vx); }
    // 닿기 0.1초 전에 떼어도 뛴다
    crack('s21',x); for(const o of waxes) o.alive=false; { const q=drops[0]; tick(200); q.y=gY(q.x)-q.r-60; q.vy=300; q.on=false; q.gT=0.3; __g.hold(q.x+100); press.depth=DMAX*0.8; __g.up(); let up=0; for(let i=0;i<40;i++){ tick(1); up=Math.min(up,drops[0].vy); } if(up>-250) bad.push('early release was dropped for the soft body '+up); }
    return {bad,spots}; });
  for(const e of errs) r.bad.push('ERR '+e); console.log(r.bad.length?r.bad.join('\n')+'\nREGROW FAIL '+r.bad.length:'REGROW OK '+r.spots+' spots'); if(r.bad.length) process.exitCode=1; await b.close(); })();
