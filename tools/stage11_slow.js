// 1-1을 사람에 가까운 서툰 조작(공 앞을 누르고 공이 손가락에 닿으면 떼기, 자주 쉬기)으로 다섯 번 달려 본다.
// 사용: node tools/stage11_slow.js   (크롬 경로는 CHROME 환경 변수로 바꿀 수 있다)
const path = require('path');
const { chromium } = require('playwright');
(async()=>{
  const opt = { args: ['--no-sandbox'] }; if (process.env.CHROME) opt.executablePath = process.env.CHROME;
  const b = await chromium.launch(opt);
  const pg = await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1});
  const errs=[]; pg.on('pageerror',e=>errs.push('PAGEERR '+e.message));
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '#s11'); await pg.waitForTimeout(300);
  for(let k=0;k<5;k++){
    const r = await pg.evaluate((k)=>{
      // 서툰 사람: 공 앞쪽을 누르고 기다리다가, 공이 손가락에 닿거나 지나치면 뗀다. 자주 쉬고, 막히면 샘 버튼을 누른다
      const g=window.__g; g.loadLevel('s11'); g.breakOut();
      const body=()=>g.state==='shell'?g.ball:(g.drops[0]||g.ball);
      let t=0, rest=0, held=0, cracks=0, lc=0, resc=0, marks=[], lastMark=0, stuckAt=[];
      for(;t<120*60*8&&!g.stage.cleared;t++){
        const f=body();
        if(g.state==='shell'||g.state==='flesh'){
          if(g.press){ held++; const d=g.press.wx-f.x; if(d<25||held>120*(1.2+Math.random()*0.02)){ g.up(); rest=20+Math.random()*(60+k*20)|0; } }
          else if(--rest<=0){ g.hold(f.x+70+Math.random()*120); held=0; }
        } else if(g.press) g.up();
        if(!document.getElementById('bRescue').hidden&&Math.random()<0.004){ document.getElementById('bRescue').click(); resc++; stuckAt.push(Math.round(f.x)); }
        g.step(1/120);
        if(g.state==='shell'){ if(g.ball.cracks>lc)cracks++; lc=g.ball.cracks; } else lc=0;
        if(f.x>lastMark+5000){ lastMark+=5000; marks.push(Math.round(t/120)); }
      }
      return {k,cleared:g.stage.cleared,sec:Math.round(t/120),x:Math.round(body().x),hidden:g.stage.hidden,friends:g.stats.friends,cracks,rescue:resc,stuckAt,marks};
    },k);
    console.log(JSON.stringify(r));
  }
  console.log('ERR',errs); await b.close();
})();
