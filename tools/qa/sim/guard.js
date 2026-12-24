// 게임이 서지 않는가: 지형 끝을 넘은 구슬, 일부러 깬 값, 그리다 난 오류 뒤에도 프레임이 돌고 값이 멀쩡한지 본다
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const path=require('path'), GAME='file://'+path.resolve(__dirname,'../../../index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}), p=await b.newPage({viewport:{width:480,height:240}});
  await p.addInitScript(()=>{ window.__rq=[]; window.__now=0; window.requestAnimationFrame=cb=>{ window.__rq.push(cb); return 1; }; window.__adv=ms=>{ window.__now+=ms; const q=window.__rq; window.__rq=[]; for(const cb of q) cb(window.__now); }; });
  await p.goto(GAME); const bad=await p.evaluate(()=>{ const out=[], ok=()=>[ball.x,ball.y,ball.vx,ball.vy,cam.x,cam.y,cam.z].every(Number.isFinite), run=n=>{ for(let i=0;i<n;i++) __adv(16.7); };
    for(const id of ['s31','s32','s33','s34']){ startLevel(id); run(20); toShell((N-1)*DX-700,16); for(let i=0;i<14;i++) marble((N-1)*DX-300+i*22,gY((N-1)*DX-60)-40-i*9,900+i*60,-100); run(150); if(!ok()) out.push(id+' 지형 끝 구슬 뒤 값이 깨짐'); if(FAULT.fixed||FAULT.n) out.push(id+' 고침 '+FAULT.fixed+' 오류 '+FAULT.n+' (애초에 깨지지 않아야 한다)'); FAULT.fixed=FAULT.n=0; }
    startLevel('s33'); run(30); for(const f of [()=>{ball.vx=NaN;},()=>{cam.x=NaN;},()=>{ marble(ball.x,ball.y,NaN,NaN); },()=>{ parts.push({x:NaN,y:0,vx:0,vy:0,life:1,max:1,col:'#fff',size:3}); }]){ f(); run(40); if(!ok()) out.push('되살리지 못함 '+f); }
    const _d=drawBall; let n=0; drawBall=function(){ if(n++<3) throw new Error('시험'); return _d.apply(this,arguments); }; const t0=T; run(30); drawBall=_d; if(!(T>t0+0.2)) out.push('그리기 오류 뒤에 멈춤'); { const k=__rq.filter(f=>f===frame).length; if(k!==1) out.push('프레임 예약 '+k); }; return out; });
  await b.close(); console.log(bad.length?'GUARD FAIL\n'+bad.join('\n'):'GUARD OK'); process.exit(bad.length?1:0); })();
