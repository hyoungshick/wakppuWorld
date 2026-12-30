// 구덩이와 저울 문의 공정함: 날개는 구덩이 위에서 끌려 내려가지 않고, 저울 문은 뛰어서 넘고, 가시는 갇힌 자리에 없다
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{ window.requestAnimationFrame=()=>0; }); await pg.goto(GAME); await pg.waitForTimeout(400);
  const r=await pg.evaluate(()=>{ const bad=[], cnt={wing:0,gate:0,spike:0}; titleOn=false; const run=s=>{ for(let i=0;i<s*120;i++){ cam.x=focus().x; cam.y=focus().y; if(press){ press.fixed=false; press.sx=W/2+170*S*cam.z; press.sy=40; } step(1/120); } }; const clear=(a,c)=>{ for(const w of waxes) if(w.x>a&&w.x<c){ w.alive=false; } for(let i=FOES.length-1;i>=0;i--) if(!FOES[i].alive) FOES.splice(i,1); JETS.length=0; };
    for(const id of ['s21','s22','s23','s24']){ __g.startLevel(id); const P=PITS.map(p=>[p.a,p.b]);
      for(const o of FOES) if(o.alive&&spikyTop(o)){ cnt.spike++; if(penned(o.x)) bad.push(id+' spike in a pen at '+(o.x|0)); }
      P.forEach(([a,c],i)=>{ if(MECH.chase&&a<MECH.chase.x1) return;
        // 날개가 구덩이 한가운데서 끝나도 건너간다
        __g.startLevel(id); MECH.chase=null;   /* 추격은 이 자리에 오기 전에 이미 끝나 있다 */ clear(a-900,c+900); run(0.1); ball.x=a-120; ball.y=groundLine(a+30)-240; ball.vx=300; ball.vy=0; ITEM.act.wing=0.6; __g.hold(ball.x+170); let ok=false; for(let k=0;k<480&&!ok&&state==='shell';k++){ run(1/120); ok=ball.x>c+10; } cnt.wing++; if(!ok) bad.push(id+' wing falls into pit '+i+' '+state+' '+(DEATH.cause||'')+' '+(ball.x-a|0)+'/'+(c-a|0)); });
      const G=MECH.scales.map(s=>s.gate.x); G.forEach((gx,i)=>{ for(const hold of [0.35,0.6,1.1]){ __g.startLevel(id); const g=MECH.scales[i].gate; clear(gx-700,gx+500); run(0.2); ball.x=gx-150; ball.y=gY(gx-150)-ball.r-4; ball.vx=ball.vy=0; run(0.3); let ok=false; for(let k=0;k<6&&!ok;k++){ __g.hold(ball.x+170); run(hold); __g.up(); for(let q=0;q<130&&!ok;q++){ run(1/120); ok=ball.x>gx+g.w+10; } } cnt.gate++; if(!ok) bad.push(id+' gate '+i+' hold '+hold+' not cleared, at '+(ball.x-gx|0)); } }); }
    return {bad,cnt}; });
  for(const e of errs) r.bad.push('ERR '+e); console.log(r.bad.length?r.bad.join('\n')+'\nPITFAIR FAIL '+r.bad.length:'PITFAIR OK '+JSON.stringify(r.cnt)); if(r.bad.length) process.exitCode=1; await b.close(); })();
