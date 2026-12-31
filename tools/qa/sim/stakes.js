// 셋 중 하나, 여기까지 깃발, 빠른 재도전
const {chromium}=(()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const D=process.env.GAMEDIR||require('path').resolve(__dirname,'../../..');
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const p=await b.newPage({viewport:{width:844,height:390}}); const bad=[]; p.on('pageerror',e=>bad.push(e.message)); await p.addInitScript(()=>{ window.requestAnimationFrame=()=>0; }); await p.goto('file://'+D+'/index.html?unlock=1'); await p.waitForTimeout(500);
  const r=await p.evaluate(()=>{ const bad=[], n={}, S=1/120, must=(c,m)=>{ if(!c) bad.push(m); };
    // 셋 중 하나
    n.trio=0; for(const id of ORDER.flat()){ if(!/^s/.test(id)||id==='s11') continue; __g.startLevel(id); const t=waxes.find(o=>o.trio); if(!t){ bad.push(id+' no choice'); continue; } n.trio++; const q=t.trio[(+id[2])%3]; toShell(q.x-600,2); openItemBox(q,300); must(t.trio.every(o=>!o.alive),id+' the other gifts stay'); must(ITEM.fx.length===1&&ITEM.fx[0].k===q.ik,id+' wrong gift given'); }
    // 첫 보스에게 바짝 붙어 있어도 돌진하고, 때릴 틈(어지러움)이 온다
    { window.__qaDirectBoss=1; __g.startLevel('b1'); const B=MECH.boss; for(const q of B.balloons) q.alive=false; let i=0, seen=0; for(;i<120*25&&!seen;i++){ RAGE.t0=T; if(B.ph!=='air'&&B.ph!=='fall'){ ball.x=B.gen.x+95; ball.vx=0; } ball.inv=1; step(S); if(B.ph==='dizzy') seen=T; } must(seen,'first boss never opens up beside you, '+B.ph); window.__qaDirectBoss=0; }
    // 쓰러진 뒤 1.1초 안에 다시 움직인다. 처음 쓰러져도 같다
    __g.startLevel('s12'); toShell(springs.find(s=>!s.rescue).x+900,8); dieOf('pit'); let t=0; while(state==='respawn'&&t<4){ step(S); t+=S; } n.back=+t.toFixed(2); must(t<=1.1,'slow retry '+t.toFixed(2)); must(STAKE.far>0,'no mark of how far');
    __g.startLevel('s12'); must(STAKE.far===0,'last run leaks into the next'); return {bad,n}; }); bad.push(...r.bad); console.log(bad.length?'STAKE FAIL '+bad.length+'\n'+bad.slice(0,12).join('\n'):'STAKE OK '+JSON.stringify(r.n)); if(bad.length) process.exitCode=1; await b.close(); })();
