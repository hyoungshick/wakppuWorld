// 범용 자동 조작: 굴리기, 장애물 앞에서 쏘기, 낮은 틈과 높은 벽 앞에서 껍질 터뜨리기, 끈적한 벽에서 뛰기
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1', OUT=process.env.QA_OUT||require('os').tmpdir();
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
  await pg.goto(GAME); if(process.env.COMP) await pg.evaluate(c=>{ window.__comp=c; },process.env.COMP);   /* COMP=torr 처럼 친구를 골라 잰다 */ await pg.waitForTimeout(500);
  const ids=process.argv[2]?process.argv[2].split(','):await pg.evaluate(()=>__g.ORDER.flat().filter(i=>i[0]==='s'));
  const TIER={perfect:{react:0,aim:0,miss:0},skilled:{react:0.2,aim:0.08,miss:0.03},casual:{react:0.3,aim:0.15,miss:0.07},novice:{react:0.42,aim:0.25,miss:0.12}};
  const tiers=(process.argv[3]||'perfect,skilled,casual,novice').split(','), runs=+(process.argv[4]||2), outf=process.argv[5]||require('path').join(OUT,'hm_out.jsonl');
  const done=new Set(); try{ for(const l of require('fs').readFileSync(outf,'utf8').split('\n')) if(l){ const d=JSON.parse(l); done.add(d.id+'|'+d.tier+'|'+d.run); } }catch(_){ }
  const RUNS={perfect:1,skilled:2,casual:2,novice:2};
  for(const id of ids) for(const tier of tiers) for(let run=0;run<(RUNS[tier]||runs);run++){ if(done.has(id+'|'+tier+'|'+run)) continue; const skill=2, P=TIER[tier];
    const r=await pg.evaluate(([id,skill,P])=>{ const g=window.__g; beatNow=()=>T/BEAT; window._dx=[]; window.__fly=null; window.__yh=[]; window.__pin=null; window.__pinS=null; window.__flyH=900; if(window.__comp){ PROG.comps=COMP_ORDER.slice(); PROG.sel=window.__comp; } g.startLevel(id); if(id==='s11'||id==='tut') g.breakOut(); const L=g.LV;
      const body=()=>g.state==='shell'?g.ball:(g.drops[0]||g.ball);
      let home=null,stuckN=0,back=0,retreat=0,pend=-1,chg=55,hurts=0,t=0,cd=0,mode='roll',mt=0,lastX=0,lastT=0,resp=0,prev='',stuck=[],maxX=0,bursts=0,wj=0;
      const lim=120*60*7;
      for(;t<lim&&!g.stage.cleared;t++){ const f=body(); maxX=Math.max(maxX,f.x);
        if(g.state==='shell'||g.state==='flesh'){
          const q=g.drops[0];
          if(g.state==='flesh'&&q&&q.stick){ if(mode!=='wall'){ if(g.press) g.up(); mode='wall'; mt=0; g.hold(f.x); } else { mt++; if(mt>40){ g.up(); mode='roll'; cd=10; wj++; } } }
          else if(mode==='wall'){ mode='roll'; }
          if(mode==='roll'){
            // 앞의 낮은 틈이나 높은 벽: 껍질이면 터뜨린다
            if(g.state==='shell'&&L.burst&&cd<=0){ for(const k of g.rocks){ const dx=k.x-f.x; if(dx<-10||dx>230) continue; const top=k.y, bot=k.y+k.h, gy=g.gY(k.x);
                const low=!!k.low; if(k.pan||k.gate) continue; const tall=!k.key&&!k.bgate&&!k.gate&&!k.pan&&!k.candle&&top<gy-200&&bot>gy-20&&k.h<1400; const stick=g.MECH.sticky.includes(k);
                const tight=low&&(dx>30||k.house&&dx>-40)&&(g.gY(k.x)-(k.y+k.h))<f.r*2+4; if(tight||(tall&&(stick||g.MECH.sticky.some(s=>Math.abs(s.x-k.x)<80)))){ if(g.press) g.up(); g.burstShell(false); bursts++; cd=60; break; } } }
            const sc=g.MECH.scales.find(q=>!q.open&&q.gate.x>f.x-40&&q.gate.x-f.x<420&&q.x<f.x);
            if(sc&&back<=0){ back=1; } if(back>0&&sc){ const dx=sc.x-f.x; if(!g.press) g.hold(f.x+Math.sign(dx)*150); g.press.wx=f.x+Math.sign(dx)*(Math.abs(dx)<40?0:150); if(Math.abs(dx)<30&&Math.abs(f.vx)<80){ back++; } if(back>240) back=0; g.step(1/120); continue; }
            if(g.state==='flesh'&&home==null&&stuckN>=1){ const blk=g.waxes.some(o=>o.alive&&!o.float&&(o.type==='thick'||o.thr>=300)&&o.x-f.x>0&&o.x-f.x<300); if(blk){ const sp=springs.filter(s=>s.x<f.x-40).map(s=>s.x).pop(); if(sp!=null) home=sp; } }
            if(home!=null){ if(g.state!=='flesh'){ home=null; } else { const dx=home-f.x; if(!g.press) g.hold(f.x+Math.sign(dx)*150); g.press.wx=f.x+Math.sign(dx)*150; g.step(1/120); continue; } }
            if(retreat>0){ retreat--; if(!g.press) g.hold(f.x-150); g.press.wx=f.x-150; g.step(1/120); continue; }
            if(!g.press) g.hold(f.x+150); g.press.wx=f.x+150;
            let ob=null; for(const o of g.waxes){ if(!o.alive||o.type==='plate'||o.boss)continue; const dx=o.x-f.x; if(dx>60&&dx<(skill===2?420:300)&&(!ob||dx<ob.x-f.x))ob=o; }
            let wallAhead=g.gY(f.x+130)<g.gY(f.x)-55||g.gY(f.x+200)<g.gY(f.x)-70; for(const k of g.rocks){ const dx=k.x-f.x; if(dx>20&&dx<200&&k.y<f.y&&k.y>f.y-420&&!k.low&&k.h<1400) wallAhead=true; }
            const want=cd<=0&&f.gT<0.05&&((ob)||wallAhead||(t-lastT>120*2.5&&Math.abs(f.x-lastX)<60));
            if(want&&pend<0){ if(Math.random()<P.miss){ cd=90; } else pend=t+Math.round(P.react*120); }
            if(pend>=0&&t>=pend){ pend=-1; mode='charge'; mt=0; chg=Math.round((skill===2?55:48)*(1+(Math.random()*2-1)*P.aim)); g.up(); g.hold(f.x+(ob&&ob.float?70:(wallAhead?150:110))*(1+(Math.random()*2-1)*P.aim*0.5)); }
          } else if(mode==='charge'){ mt++; if(mt>chg){ g.up(); mode='roll'; cd=70; } }
          if(cd>0)cd--;
          if(t-lastT>120*3){ if(Math.abs(f.x-lastX)<60){ stuck.push(Math.round(f.x)); stuckN++; if(g.rocks.some(k=>k.x-f.x>-10&&k.x-f.x<160&&k.y<f.y-120&&!k.low&&k.h<1400)) retreat=110; } if(Math.abs(f.x-lastX)>=60) stuckN=0; lastX=f.x; lastT=t; }
        } else if(g.press) g.up();
        g.step(1/120);
        { const ff=body(); if(!window.__fly&&(g.state==='shell'||g.state==='flesh')&&(ff.y<g.gY(ff.x)-(window.__flyH||2200)||!isFinite(ff.y))) window.__fly={t:Math.round(t/120),x:Math.round(ff.x),y:Math.round(ff.y),gy:Math.round(g.gY(ff.x)),vx:Math.round(ff.vx||0),vy:Math.round(ff.vy||0),st:g.state,on:ff.on,gT:ff.gT,cling:!!ff.cling,sk:SK.act&&SK.act.kind,it:Object.keys(ITEM.act).join('+'),la:g.MECH.launchers.some(L=>L.body),key:(g.MECH.keys||[]).length,dash:ff.dashed,comp:COMPID,cap:g.MECH.captured?g.MECH.captured.ph:'',rocks:g.rocks.filter(k=>Math.abs(k.x-ff.x)<400).map(k=>[Math.round(k.x),Math.round(k.y),k.w,Math.round(k.h),Object.keys(k).filter(q=>k[q]===true).join('/')]).slice(0,6),hist:(window.__yh||[]).slice(-12)}; { const P=window.__pin=window.__pin||{n:0,y:0}; if((g.state==='shell')&&!ff.on&&Math.abs(ff.vy)>5&&Math.abs(ff.y-P.y)<0.5){ P.n++; } else P.n=0; P.y=ff.y; if(P.n===60&&!window.__pinS) window.__pinS={t:Math.round(t/120),x:Math.round(ff.x),y:Math.round(ff.y),vx:Math.round(ff.vx),vy:Math.round(ff.vy),gy:Math.round(g.gY(ff.x)),waxes:g.waxes.filter(o=>o.alive&&Math.hypot(o.x-ff.x,o.y-ff.y)<260).map(o=>[o.type,o.kind||'',Math.round(o.x-ff.x),Math.round(o.y-ff.y),o.r||o.w]),marbles:(g.MECH.marbles||[]).filter(m=>Math.hypot(m.x-ff.x,m.y-ff.y)<200).length,rocks:g.rocks.filter(k=>Math.abs(k.x+k.w/2-ff.x)<k.w/2+120&&Math.abs(k.y-ff.y)<200).map(k=>[Math.round(k.x),Math.round(k.y),k.w,Math.round(k.h),Object.keys(k).filter(q=>k[q]===true).join('/')]),press:!!g.press,launchT:ff.launchT,inv:ff.inv,frz:ff.frz,sk:SK.act&&SK.act.kind,it:Object.keys(ITEM.act).join('+'),comp:COMPID,chase:!!(g.MECH.chase&&g.MECH.chase.active),cap:!!g.MECH.captured,res:g.state}; }
        if(t%30===0){ (window.__yh=window.__yh||[]).push([Math.round(t/120*10)/10,Math.round(ff.x),Math.round(ff.y),Math.round(ff.vy||0),g.state]); if(window.__yh.length>40) window.__yh.shift(); } }
        if(g.state==='respawn'&&prev!=='respawn'){ resp++; (window._dx=window._dx||[]).push(Math.round(f.x)); } prev=g.state; }
      return {pin:window.__pinS||null,fly:window.__fly||null,causes:(window.__dl||[]).slice(-12),deaths:(window._dx||[]).slice(-12),hurts:BPLOG.hurtsAll||0,len:L.len,st:g.state+(g.drops[0]&&g.drops[0].stick?'+stick':'')+' sz'+curSize()+' mode:'+mode+' y'+Math.round(focus().y)+' gy'+Math.round(gY(focus().x))+' wg'+WG.meter,id,skill,cleared:g.stage.cleared,sec:Math.round(t/120),x:Math.round(body().x),maxX:Math.round(maxX),exit:L.exit,resp,bursts,wj,hidden:g.stage.hidden,size:g.stage.maxSize,broken:g.stats.broken,stuck:[...new Set(stuck)].slice(0,10)};
    },[id,skill,P]); r.tier=tier; r.run=run; require('fs').appendFileSync(outf,JSON.stringify(r)+'\n');
    console.log(JSON.stringify(r)); }
  console.log('ERR',errs.slice(0,5)); await b.close(); })();
