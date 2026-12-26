// 최종 보스 검증: 실제 조작(누르기, 놓기)만으로 끝까지 이긴다. tier별 반응 시간과 조준 오차, 기술을 쓰는 확률이 다르다.
// 사용: node king.js [tiers] [runs]   환경변수 COMP=torr 처럼 친구를 고를 수 있다
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1';
const TIER={skilled:{react:0.2,aim:30,use:0.95},casual:{react:0.34,aim:60,use:0.65},novice:{react:0.55,aim:100,use:0.25},never:{react:0.4,aim:60,use:0}};
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{ window.__qaDirectBoss=1; }); await pg.goto(GAME); await pg.waitForTimeout(500); let ok=0, all=0;
  for(const tier of (process.argv[2]||'skilled,casual,novice').split(',')) for(let r=0;r<+(process.argv[3]||3);r++){
    const res=await pg.evaluate(([P,C])=>{ const g=__g; window.requestAnimationFrame=()=>0; PROG.comps=COMP_ORDER.slice(); PROG.sel=C; g.startLevel('b5'); setComp(C); let B=MECH.boss, t0=T, lost=0, use=true, last='', hold=0, cool=0; window.__dl=[]; const n={}, dt=1/120, rnd1=()=>(Math.random()*2-1)*P.aim; let off=0, hurt0=BPLOG.hurts, flesh=0;
      const run=k=>{ for(let i=0;i<k;i++) g.step(dt); };
      while(T-t0<420){ if(MECH.boss!==B){ lost++; B=MECH.boss; } if(B.phase!=='fight'&&B.phase!=='clash') break;
        if(B.ph!==last){ if(B.ph==='down') n[B.why]=(n[B.why]||0)+1; last=B.ph; if(['chargeW','fireW','aim'].includes(B.ph)) use=Math.random()<P.use; off=rnd1(); }
        const o=B.o, f=focus(), dir=Math.sign(o.x-f.x)||1; let want=null; cool-=6*dt;
        if(state==='flesh'){ flesh+=6*dt; const s=springs.filter(q=>!q.used).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0]; if(s) want=f.x+clamp(s.x-f.x,-150,150); }
        else if(B.phase==='clash'){ want=null; }
        else if((B.ph==='chargeW'&&B.t>0.35+P.react||B.ph==='charge')&&use) want=press?press.wx:o.x+B.dir*(B.ph==='charge'?230:290)+off;
        else if((B.ph==='fireW'&&B.t>0.55+P.react||B.ph==='fire')&&use) want=press?press.wx:ball.x+off*0.5;
        else if((B.ph==='aim'&&B.t>0.4+P.react||B.ph==='drop')&&use) want=o.x+off;
        else if(B.ph==='caught') want=B.t<P.react?(press?press.wx:o.x):null;
        else if(B.ph==='down'&&B.t>P.react){ const gap=Math.abs(o.x-ball.x); if(gap>300) want=ball.x+dir*150; else if(cool<=0||hold){ if(hold>0.3){ want=null; cool=0.7; } else want=ball.x+dir*115; } }
        else if(Math.abs(o.x-f.x)<330) want=clamp(f.x-dir*150,900,3900);
        if(want!=null){ if(!press) g.hold(want); else if(press.fixed) press.wx=want; hold+=6*dt; } else { if(press) g.up(); hold=0; } run(6); }
      if(press) g.up(); return {win:B.phase==='wick',scorch:(window.__dl||[]).filter(q=>q.startsWith('breath')).length,sec:Math.round(T-t0),lost,hp:B.o.hp,hurts:BPLOG.hurts-hurt0,flesh:Math.round(flesh),n}; },[TIER[tier],process.env.COMP||'wakppu']);
    all++; if(res.win) ok++; console.log(tier,JSON.stringify(res)); }
  console.log(errs.length?'ERR '+errs.slice(0,3).join(' | '):'', ok===all&&!errs.length?'KING OK':'KING '+ok+'/'+all); await b.close(); })();
