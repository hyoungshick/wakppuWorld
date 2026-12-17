const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1', OUT=process.env.QA_OUT||require('os').tmpdir();
const seed0=+(process.argv[2]||1), only=process.argv[3]?process.argv[3].split(','):null;
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; let cur='load';
  pg.on('pageerror',e=>errs.push(cur+' | PAGEERR '+e.message.slice(0,200)));
  pg.on('console',m=>{ if(m.type()==='error'){ const t=m.text(); if(!/Failed to load resource|net::ERR|CORS|AudioContext|autoplay/.test(t)) errs.push(cur+' | console '+t.slice(0,200)); } });
  await pg.goto(GAME); await pg.waitForTimeout(800);
  let ids=await pg.evaluate(()=>Object.keys(LEVELS)); if(only) ids=ids.filter(i=>only.includes(i));
  for(const id of ids){ cur=id;
    const r=await pg.evaluate(({id,seed0})=>{ let seed=seed0*7919+id.length*31+id.charCodeAt(1)*131+id.charCodeAt(id.length-1); const R=()=>{ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; };
      const out=[], bad=(m)=>{ if(out.length<12) out.push(m); };
      window.__qaDirectBoss=1; try{ __g.startLevel(id); }catch(e){ return ['startLevel '+e.message]; }
      let respT=0, trapT=0, lastX=0, holdLeft=0, n=0;
      const safe=(tag,fn)=>{ try{ fn(); }catch(e){ bad(tag+': '+e.message+' @'+((e.stack||'').split('\n')[1]||'').trim().slice(0,90)); } };
      for(let i=0;i<2000;i++){
        if(state==='trapped'){ trapT++; if(trapT>30) safe('breakOut',()=>breakOut()); }
        if(stage.cleared||titleOn){ if(i>600&&R()<0.01){ safe('restart',()=>__g.startLevel(id)); } }
        const playing=(state==='shell'||state==='flesh')&&!stage.cleared&&!paused;
        if(playing){ const f=focus();
          if(!press&&R()<0.05){ safe('hold',()=>{ __g.hold(f.x+(R()-0.4)*520); if(R()<0.5) pressStart(); }); holdLeft=3+(R()*80|0); }
          if(press){ holdLeft--; if(holdLeft<=0) safe('up',()=>{ if(press) __g.up(); }); }
          const a=R();
          if(a<0.004) safe('skill',()=>{ if(typeof useSkill==='function') useSkill(); });
          else if(a<0.006) safe('burst',()=>{ if(state==='shell'&&LV.burst) startSelfBurst(); });
          else if(a<0.0075) safe('spring',()=>document.getElementById('bSpring').onclick());
          else if(a<0.009) safe('pit',()=>fallPit());
          else if(a<0.0105&&LV.exit) safe('tp',()=>{ const x=LV.start+(LV.exit-LV.start)*R()*0.99; if(!(typeof sightPit==='function'&&sightPit(x))) toShell(x,1+(R()*6|0)); });
          else if(a<0.0115) safe('pause',()=>{ setPause(true); render(1/60); setPause(false); });
          else if(a<0.0125) safe('comp',()=>{ const cs=Object.keys(COMPS); setComp(cs[(R()*cs.length)|0]); });
          else if(a<0.0135) safe('blur',()=>{ window.dispatchEvent(new Event('blur')); if(paused) setPause(false); });
          else if(a<0.0145) safe('ptr',()=>{ cv.dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,clientX:R()*844,clientY:R()*390,pointerType:'touch'})); for(let k=0;k<6;k++) step(STEP); cv.dispatchEvent(new PointerEvent(R()<0.8?'pointerup':'pointercancel',{pointerId:9,clientX:R()*844,clientY:R()*390,pointerType:'touch'})); });
        }
        safe('step',()=>__g.step(1/60)); if(i%5===0) safe("render",()=>render(1/60));
        if(state==='respawn'){ respT++; if(respT===400) bad('stuck in respawn 6s+ at '+(ball.x|0)); } else respT=0;
        if(state==='reshell'){ n++; if(n===600) bad('stuck in reshell'); } else n=0;
        const f=focus(); if(![f.x,f.y,cam.x,cam.y,cam.z,ball.vx,ball.vy].every(isFinite)) { bad('NaN f/cam at i='+i+' state '+state); break; }
        if(playing&&(f.x<-200||f.x>LEN+200)) bad('out of bounds x '+(f.x|0));
        if(playing&&f.y>(MECH.pitY||1600)+3000) bad('fell far below y '+(f.y|0));
        if(cam.z<0.2||cam.z>2.5) bad('cam.z '+cam.z.toFixed(2));
      }
      return [...new Set(out)]; },{id,seed0});
    if(r.length) for(const e of r) errs.push(id+' | '+e);
  }
  console.log('seed',seed0,'errors',errs.length); for(const e of [...new Set(errs)].slice(0,60)) console.log(e);
  await b.close(); })();
