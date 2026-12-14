// 1-1 스테이지를 세 가지 자동 조작(굴리기만, 장애물 앞에서 쏘기, 자주 쏘기)으로 처음부터 출구까지 달려 본다.
// 사용: node tools/stage11.js [횟수]   (크롬 경로는 CHROME 환경 변수로 바꿀 수 있다)
const path = require('path');
const { chromium } = require('playwright');
(async()=>{
  const opt = { args: ['--no-sandbox'] }; if (process.env.CHROME) opt.executablePath = process.env.CHROME;
  const b = await chromium.launch(opt);
  const pg = await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1});
  const errs=[]; pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); pg.on('pageerror',e=>errs.push('PAGEERR '+e.message));
  await pg.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '#s11'); await pg.waitForTimeout(300);
  await pg.mouse.click(400,300); await pg.waitForTimeout(200);
  const runs=+process.argv[2]||3;
  for(let k=0;k<runs;k++){
    const r = await pg.evaluate((seed)=>{
      const g=window.__g; g.loadLevel('s11'); g.breakOut();
      const body=()=>g.state==='shell'?g.ball:(g.drops[0]||g.ball);
      let t=0, cd=0, mode='roll', mt=0, lastX=0, lastT=0, cracks=0, lc=0, resp=0, prev='', log=[], stuck=[], bad=0;
      const skill=seed%3; // 0: 굴리기만, 1: 장애물 앞에서 쏘기, 2: 자주 쏘기
      for(;t<120*60*6&&!g.stage.cleared;t++){
        const f=body(); if(!(f.x===f.x))bad++;
        if(g.state==='shell'||g.state==='flesh'){
          if(mode==='roll'){
            if(!g.press) g.hold(f.x+150); g.press.wx=f.x+150;
            let ob=null; for(const o of g.waxes){ if(!o.alive||o.type==='plate')continue; const dx=o.x-f.x; if(dx>60&&dx<(skill===2?420:300)&&(!ob||dx<ob.x-f.x))ob=o; }
            if(cd<=0&&f.gT<0.05&&((skill>=1&&ob)||(t-lastT>120*3&&Math.abs(f.x-lastX)<60))){ mode='charge'; mt=0; g.up(); g.hold(f.x+(ob&&ob.float?70:110)); }
          } else { mt++; if(mt>(skill===2?55:48)){ g.up(); mode='roll'; cd=70; } }
          if(cd>0)cd--;
          if(t-lastT>120*3){ if(Math.abs(f.x-lastX)<60) stuck.push(Math.round(f.x)); lastX=f.x; lastT=t; }
        } else if(g.press) g.up();
        g.step(1/120);
        if(g.state==='shell'){ if(g.ball.cracks>lc)cracks++; lc=g.ball.cracks; } else lc=0;
        if(g.state==='respawn'&&prev!=='respawn'){resp++; log.push('resp@'+Math.round(f.x));} prev=g.state;
      }
      return {skill,cleared:g.stage.cleared,sec:Math.round(t/120),x:Math.round(body().x),size:g.stage.maxSize,hidden:g.stage.hidden,friends:g.stats.friends,broken:g.stats.broken,cracks,resp,bad,stuck:stuck.slice(0,12),log:log.slice(0,8)};
    },k);
    console.log(JSON.stringify(r));
  }
  console.log('ERR',errs); await b.close();
})();
