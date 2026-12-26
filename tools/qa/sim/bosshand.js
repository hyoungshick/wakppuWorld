// 보스 검증(손으로): 공을 옮기지 않고 누르기와 떼기만으로 싸운다. 약점까지 정말 닿을 수 있는지 잰다
// node bosshand.js [b1,b2,b3,b4] [친구들] [번 수]   한 줄에: 이겼는가, 걸린 시간, 넣은 공격/시도, 맞은 수, 가장 오래 못 때린 시간
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,process.env.GAMEDIR||'../../..','index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const pg=await b.newPage({viewport:{width:844,height:390}}); pg.on('pageerror',e=>console.log('ERR',e.message));
  await pg.addInitScript(()=>{ window.__qaDirectBoss=1; window.requestAnimationFrame=()=>0; }); await pg.goto(GAME); await pg.waitForTimeout(400); let bad=0;
  for(const id of (process.argv[2]||'b1,b2,b3,b4').split(',')) for(const comp of (process.argv[3]||'wakppu,sparkle,torr,chewy').split(',')) for(let r=0;r<+(process.argv[4]||2);r++){
    const o=await pg.evaluate(([id,comp,seed])=>{ let z=seed*7919+77; Math.random=()=>(z=(z*16807)%2147483647)/2147483647; beatNow=()=>T/BEAT; PROG.comps=COMP_ORDER.slice(); PROG.sel=comp; titleOn=false; __g.startLevel(id); setComp(comp); capQ=[]; const B=MECH.boss;
      let t=0, ch=0, cd=0, tries=0, hits=BPLOG.hits, last=0, gap=0, die=0, was=state, n0=BPLOG.hits, react=0, tgt=null; const lim=120*200;
      for(;t<lim&&!B.dead&&!stage.cleared&&LV.id===id;t++){ step(1/120); if(BPLOG.hits!==hits){ gap=Math.max(gap,t-last); last=t; hits=BPLOG.hits; } if(state!==was){ if(state==='respawn') die++; was=state; }
        if(state==='trapped'&&trap.t<0) startTrapBreak(); if(state!=='shell'&&state!=='flesh'){ if(press) press=null; ch=0; continue; } if(t%6) continue; const f=focus(); cd-=6;
        if(state==='flesh'){ const sp=springs.filter(s=>!s.used).sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0], gx=sp?sp.x:300; const wx=f.x+clamp(gx-f.x,-200,200); if(!press) __g.hold(wx); else press.wx=wx; ch=0; continue; }
        const ok=waxes.filter(o=>o.alive&&o.boss&&o.can&&partState(o)==='ok').sort((a,b)=>Math.abs(a.x-f.x)-Math.abs(b.x-f.x))[0]; if(ok!==tgt){ tgt=ok; react=t; } const seen=ok&&t-react>36;
        const danger=waxes.find(o=>o.alive&&o.boss&&(o.harm||o.can&&partState(o)==='hurt')&&Math.abs(o.x-f.x)<260&&Math.abs(o.y-f.y)<260);
        // 땅울림이 다가오면 그 자리에서 뛰어넘는다
        { const w=typeof BWAVE!=='undefined'&&BWAVE.find(w=>!w.hit&&(f.x-w.x)*w.s>0&&Math.abs(f.x-w.x)<w.v*0.62&&Math.abs(f.x-w.x)>50); if(w&&f.gT<0.06){ if(!press) __g.hold(f.x-w.s*95); if(press){ press.wx=f.x-w.s*95; if(Math.abs(f.x-w.x)<w.v*0.27+60&&press.hold>0.12) __g.up(); } ch=0; continue; } }
        if(ch>0){ ch+=6; if(press&&tgt) press.wx=f.x+Math.sign(tgt.x-f.x||1)*150; if(ch>42){ if(press) __g.up(); ch=0; cd=54; } continue; }
        if(seen){ const dx=ok.x-f.x, s=Math.sign(dx)||1; if(Math.abs(dx)<330&&cd<=0&&f.gT<0.06){ if(press) press=null; __g.hold(f.x+s*150); ch=6; tries++; } else { const wx=f.x+s*170; if(!press) __g.hold(wx); else press.wx=wx; } }
        else { const bx=B.o?B.o.x:1800, d=f.x-bx, away=danger?Math.sign(f.x-danger.x)||1:Math.sign(d)||1; const want=danger?f.x+away*200:Math.abs(d)<430?f.x+away*160:Math.abs(d)>640?f.x-Math.sign(d)*160:null; if(id==='b2'&&f.x<760){ const w=f.x+170; if(!press) __g.hold(w); else press.wx=w; if(press.hold>0.5) __g.up(); } else if(want==null||want<700&&want<f.x||want>3200&&want>f.x){ if(press) press=null; } else if(!press) __g.hold(want); else press.wx=want; } }
      if(press) press=null; gap=Math.max(gap,t-last); return [B.dead?'이김':'못 이김',(t/120).toFixed(0)+'초','적중 '+(BPLOG.hits-n0)+'/'+tries,'맞음 '+BPLOG.hurts,'쓰러짐 '+die,'최장 헛손질 '+(gap/120).toFixed(0)+'초',B.left?B.left().join('/'):'',B.bare?'왕관':''].join(' '); },[id,comp,r+1]);
    if(o.startsWith('못')) bad++; console.log(id,comp,o); }
  console.log(bad?'HAND LOSES '+bad:'HAND OK'); await b.close(); })();
