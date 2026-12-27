// 2 보스 싸움터 양끝: 입구 벽이 없는 지금 구조에서 드나들 수 있는지 누르기만으로 확인한다
//  들어오기  보스가 그쪽 끝에 버티고 있어도 밖에서 굴러 들어와 싸움터 안에 설 수 있다
//  나가기    껍질을 잃은 말랑이가 싸움터 안쪽에서 바깥 샘까지 가서 껍질을 되찾는다(벽을 없앤 이유)
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{ window.__qaDirectBoss=1; window.requestAnimationFrame=()=>0; }); await pg.goto(GAME); await pg.waitForTimeout(500);
  const r=await pg.evaluate(()=>{ const out={}, LIM=120*12;
    const boss=side=>{ __g.startLevel('b2'); const B=MECH.boss; for(const a of B.arms) a.alive=false; const park=()=>{ B.ph='open'; B.t=0; B.o.x=B.lim()[side==='L'?0:1]; RAGE.t0=T; }; park(); return park; };
    for(const side of ['L','R']){ const d=side==='L'?1:-1;
      { const park=boss(side); toShell(side==='L'?300:4600,8); let t=0, ok=false; for(;t<LIM;t++){ park(); if(state==='shell') ball.inv=9; const f=focus(); if(f.x>700&&f.x<2960){ ok=true; break; } if(!press) __g.hold(f.x+d*170); else press.wx=f.x+d*170; __g.step(1/120); } if(press) press=null; out[side+' in']={ok,sec:+(t/120).toFixed(1),x:focus().x|0}; }
      { const park=boss(side), sp=springs.slice().sort((p,q)=>(p.x-q.x)*d)[0]; toShell(side==='L'?760:2900,8); for(let i=0;i<30;i++){ park(); __g.step(1/120); } for(let i=0;i<8&&state==='shell';i++){ ball.inv=0; hurtShell(d,ball.x,ball.y); __g.step(1/120); } let t=0, was=state, ok=false; for(;t<LIM;t++){ park(); for(const q of drops||[]) q.inv=9; if(state==='shell'&&was!=='shell'){ ok=true; break; } const f=focus(), wx=f.x+clamp(sp.x-f.x,-170,170); if(!press) __g.hold(wx); else { press.wx=wx; if(press.hold>0.7) __g.up(); }   /* 오르막은 누르고만 있으면 못 넘는다. 사람처럼 떼면서 뛴다 */ __g.step(1/120); } if(press) press=null; out[side+' out']={ok,was,sec:+(t/120).toFixed(1),x:focus().x|0,spring:sp.x|0}; } }
    return out; });
  for(const k in r) console.log(k,JSON.stringify(r[k])); const bad=Object.keys(r).filter(k=>!r[k].ok); if(errs.length) bad.push('errors '+errs.join('; '));
  console.log(bad.length?'B2GATE FAIL: '+bad.join(', '):'B2GATE OK'); if(bad.length) process.exitCode=1; await b.close(); })();
