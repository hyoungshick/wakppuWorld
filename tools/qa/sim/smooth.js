// 프레임이 고른가: 여러 화면 간격(60, 90, 144Hz, 느린 동작)에서 한 프레임에 움직인 거리의 흔들림을 재고(5% 이하),
// 그리기 전후로 물리 값이 그대로인지 본다.
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const path=require('path'), GAME='file://'+path.resolve(__dirname,'../../../index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}), p=await b.newPage({viewport:{width:480,height:240}}); let bad=0; p.on('pageerror',e=>{ console.log('ERR',e.message); bad++; });
  await p.addInitScript(()=>{ window.__rq=[]; window.__now=0; window.requestAnimationFrame=cb=>{ window.__rq.push(cb); return 1; }; window.__adv=ms=>{ window.__now+=ms; const q=window.__rq; window.__rq=[]; for(const cb of q) cb(window.__now); }; });
  await p.goto(GAME);
  const R=await p.evaluate(()=>{ for(let i=0;i<10;i++) __adv(16); const out={};
    for(const [nm,ms,slow] of [['60Hz',1000/60,0],['90Hz',1000/90,0],['144Hz',1000/144,0],['slow',1000/60,1]]){ startLevel('s12'); for(let i=0;i<30;i++) __adv(16); for(const o of waxes) o.alive=false; rocks.length=0; toShell(2300,6); for(let i=0;i<40;i++) __adv(16);
      let X=null, last=null; const D=[], _db=drawBall, _st=step; drawBall=function(){ X=ball.x; return _db.apply(this,arguments); }; hitstop=0; step=dt=>{ ball.x+=600*dt; ball.y=gY(ball.x)-ball.r-300; T+=dt; };
      for(let i=0;i<120;i++){ slowT=slow?9:0; const x=Math.sin(i*12.9898)*43758.5453; __adv(ms+((x-Math.floor(x))-0.5)*0.6); if(last!=null&&i>5) D.push(X-last); last=X; } step=_st; drawBall=_db; slowT=0;
      const m=D.reduce((a,v)=>a+v,0)/D.length; out[nm]=+(Math.sqrt(D.reduce((a,v)=>a+(v-m)**2,0)/D.length)/m*100).toFixed(1); }
    let ch=0, mv=0, ms=0; const on=SMO.on, off=SMO.off; let sn; const take=()=>[T,ball.x,ball.y,ball.ang,HERO.ph,JEL.k,...waxes.flatMap(o=>[o.x,o.y]),...d];
    startLevel('s24'); SMO.on=a=>{ sn=take(); const t=performance.now(); on(a); ms+=performance.now()-t; if(sn[1]!==ball.x) mv++; }; SMO.off=()=>{ off(); const n=take(); if(n.length===sn.length&&n.some((v,i)=>v!==sn[i])) ch++; };
    for(let i=0;i<240;i++){ if(i%60===20){ ball.vy=-700; ball.on=false; ball.vx=400; } __adv(1000/90); } SMO.on=on; SMO.off=off; out.moved=mv; out.changed=ch; out.msPerFrame=+(ms/240).toFixed(3); return out; });
  console.log(JSON.stringify(R)); for(const k of ['60Hz','90Hz','144Hz','slow']) if(!(R[k]<5)) bad++; if(R.changed||R.moved<100) bad++;
  await b.close(); console.log(bad?'SMOOTH FAIL':'SMOOTH OK'); process.exit(bad?1:0); })();
