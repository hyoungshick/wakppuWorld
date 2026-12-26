// 범용 자동 조작: 굴리기, 장애물 앞에서 쏘기, 낮은 틈과 높은 벽 앞에서 껍질 터뜨리기, 끈적한 벽에서 뛰기
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
  await pg.addInitScript('window.__log='+(process.env.QA_LOG?1:0)+';window.__comp='+JSON.stringify(process.env.QA_COMP||'wakppu')); const url='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1';
  const seed=Number(process.env.QA_SEED||81435)>>>0;
  // 매 조합을 같은 초기 상태에서 시작한다. 실제 프레임 대신 아래의 120Hz step만 진행한다.
  await pg.addInitScript(initial=>{
    localStorage.clear();
    window.requestAnimationFrame=()=>0;
    let v=initial;
    Math.random=()=>{ v=(Math.imul(v,1664525)+1013904223)>>>0; return v/4294967296; };
  },seed);
  await pg.goto(url);
  let first=true;
  const ids=process.argv[2]?process.argv[2].split(','):await pg.evaluate(()=>__g.ORDER.flat().filter(i=>i[0]==='s'));
  const skills=(process.argv[3]||'1,2').split(',').map(Number);
  for(const id of ids) for(const skill of skills){
    if(!first) await pg.reload();
    first=false;
    const r=await pg.evaluate(([id,skill])=>{ const g=window.__g; beatNow=()=>T/BEAT; PROG.sel=window.__comp; g.startLevel(id); setComp(window.__comp); if(id==='s11') g.breakOut(); const L=g.LV; const H={hit:0,lost:0,heal:0,sp:springs.filter(s=>!s.rescue).length,foe:waxes.filter(o=>o.type==='soldier').length}; { const f=hurtShell; hurtShell=function(){ const c=ball.cracks,s=state,i=ball.inv,o=overN(); const r=f.apply(this,arguments); if(i<=0&&(ball.cracks>c||state!==s||overN()<o)) H.hit++; return r; }; const b=burstShell; burstShell=function(h){ if(h) H.lost++; return b.apply(this,arguments); }; } const sloppy=skill===3;
      const body=()=>g.state==='shell'?g.ball:(g.drops[0]||g.ball);
      let t=0,cd=0,mode='roll',mt=0,lastX=0,lastT=0,resp=0,chainRespawns=[],stuck=[],maxX=0,bursts=0,wj=0;
      const lim=120*60*(+L.len>20000?7:5);
      for(;t<lim&&!g.stage.cleared;t++){ const f=body(); maxX=Math.max(maxX,f.x);
        if(g.state==='shell'||g.state==='flesh'){
          const q=g.drops[0];
          // 저울을 뛰어넘고 닫힌 문에 닿으면 안내대로 뒤로 굴러 저울 위에 머문다.
          const scale=g.MECH.scales.find(s=>!s.open&&f.x>s.x-80&&f.x<s.gate.x);
          if(scale){
            const aim=f.x+Math.max(-150,Math.min(150,scale.x-f.x));
            if(!g.press) g.hold(aim);
            if(g.press) g.press.wx=aim;
            mode='roll'; cd=12;
          } else if(g.state==='flesh'&&q&&q.stick){ if(mode!=='wall'){ if(g.press) g.up(); mode='wall'; mt=0; g.hold(f.x); } else { mt++; if(mt>40){ g.up(); mode='roll'; cd=10; wj++; } } }
          else if(mode==='wall'){ mode='roll'; }
          if(!scale&&mode==='roll'){
            // 앞의 낮은 틈이나 높은 벽: 껍질이면 터뜨린다
            if(g.state==='shell'&&L.burst&&cd<=0){ for(const k of g.rocks){ const dx=k.x-f.x; if(dx<-10||dx>230) continue; const top=k.y, bot=k.y+k.h, gy=g.gY(k.x);
                const low=!!k.low; if(k.pan||k.gate) continue; const tall=!k.key&&!k.bgate&&!k.gate&&!k.pan&&!k.candle&&top<gy-200&&bot>gy-20&&k.h<1400; const stick=g.MECH.sticky.includes(k);
                if((tall&&(stick||g.MECH.sticky.some(s=>Math.abs(s.x-k.x)<80)))){ if(g.press) g.up(); startSelfBurst(); bursts++; cd=60; break; } } }
            if(!g.press) g.hold(f.x+150); if(g.press) g.press.wx=f.x+150;
            let ob=null; for(const o of g.waxes){ if(!o.alive||o.mini||o.type==='plate'||o.boss)continue; const dx=o.x-f.x; if(dx>60&&dx<(sloppy?150:skill===2?420:300)&&(!ob||dx<ob.x-f.x))ob=o; }
            let wallAhead=false; for(const k of g.rocks){ const dx=k.x-f.x; if(dx>20&&dx<200&&k.y<f.y&&k.y>f.y-420&&!k.low&&k.h<1400) wallAhead=true; }
            if(cd<=0&&f.gT<0.05&&((ob)||wallAhead||(t-lastT>120*2.5&&Math.abs(f.x-lastX)<60))){ mode='charge'; mt=0; g.up(); g.hold(f.x+(ob&&ob.float?70:(wallAhead?150:110))); }
          } else if(mode==='charge'){ mt++; if(mt>(sloppy?18+((T*7919)%1)*40:skill===2?55:48)){ g.up(); mode='roll'; cd=70; } }
          if(cd>0)cd--;
          if(t-lastT>120*3){ if(Math.abs(f.x-lastX)<60) stuck.push(Math.round(f.x)); lastX=f.x; lastT=t; }
        } else if(g.press) g.up();
        // 부활이 끝나는 틱에 다시 쓰러지면 상태 문자열은 그대로다. 새 부활 객체로 구분한다.
        const returning=g.state==='respawn'?respawn:null;
        g.step(1/120);
        if(g.state==='respawn'&&respawn!==returning){
          resp++; H.c=H.c||{}; { const k=(typeof DEATH!=='undefined'&&DEATH.cause)||'?'; H.c[k]=(H.c[k]||0)+1; }
          if(window.__log) (H.log=H.log||[]).push([Math.round(respawn.x),Math.round(respawn.to||0),Math.round(t/120),+(MECH.chase&&MECH.chase.mercy||0)]); if(returning) chainRespawns.push({tick:t,x:Math.round(respawn.x),cause:DEATH.cause});
        }
      }
      H.heal=springs.filter(s=>s.used).length; return {H,st:g.state+(g.drops[0]&&g.drops[0].stick?'+stick':'')+' sz'+curSize()+' mode:'+mode+' y'+Math.round(focus().y)+' gy'+Math.round(gY(focus().x))+' wg'+WG.meter,id,skill,cleared:g.stage.cleared,sec:Math.round(t/120),x:Math.round(body().x),maxX:Math.round(maxX),exit:L.exit,resp,chainRespawns,bursts,wj,hidden:g.stage.hidden,size:g.stage.maxSize,broken:g.stats.broken,stuck:[...new Set(stuck)].slice(0,10)};
    },[id,skill]);
    console.log(JSON.stringify({...r,seed}));
    if(!r.cleared||r.chainRespawns.length||errs.length){
      process.exitCode=1;
      console.error('확인 필요',id,'skill',skill,'seed',seed,errs.splice(0,errs.length).slice(0,5));
    }
  }
  await b.close(); })();
