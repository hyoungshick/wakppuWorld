// 이어 밟기: 줄지어 선 머리는 이어 밟히고, 겨눈 뜀은 옆의 왁스에 끌려가지 않고, 밟고 튄 몸은 구덩이에 빠지지 않는다. 소리가 없는 기기에서도 멈추지 않는다
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.addInitScript(()=>{ window.requestAnimationFrame=()=>0; window.AudioContext=undefined; window.webkitAudioContext=undefined; }); await pg.goto(GAME); await pg.waitForTimeout(400);
  const r=await pg.evaluate(()=>{ const bad=[], cnt={hop:0,chain:0,pit:0}; titleOn=false; let hits=0; const sf=stompFoe; stompFoe=function(){ hits++; return sf.apply(this,arguments); };
    try{ qt(); }catch(e){ bad.push('qt without sound: '+e.message); }
    const X=5200, set=()=>{ __g.startLevel('s31'); capQ=[]; for(const w of waxes) w.alive=false; FOES.length=0; PITS.length=0; RIDES.length=0; JETS.length=0; rocks.length=0; MECH.zones.length=0; MECH.chutes.length=0; MECH.marbles.length=0; springs.length=0; DASH.length=0; for(let i=0;i<N;i++) base[i]=700; };
    const grunt=x=>{ const o=makeFoe('grunt',x); o.range=0; return o; }, put=(x,v)=>{ ball.x=x; ball.y=gY(x)-ball.r-1; ball.vx=v; ball.vy=0; cam.x=x; cam.y=ball.y; }, fly=s=>{ for(let i=0;i<s*120;i++){ cam.x=focus().x; step(1/120); } };
    // 뜀 하나: 머리 위로 떨어지는가. 옆에 떠 있는 왁스가 있어도 그대로다
    for(const v of [900,1300,1700]) for(const near of [0,1]){ const d=v*0.42; set(); const o=grunt(X); if(near) orb(X+120,200,30); put(X-d,v); const k=[498,-900], m=BEATM[beatGrade(0.8)]*kickMul(ball), a=ledgeAssist(ball,ball.x+170,k,0.8); ball.vx+=a[0]*m; ball.vy=Math.min(ball.vy,0)+a[1]*m; ball.on=false; ball.gT=0.2; ball.launchT=1.5; hits=0; fly(1.1); cnt.hop++; if(!hits) bad.push('hop v'+v+' near'+near+' misses, passed at '+(ball.x-X|0)); }
    // 줄지어 선 다섯
    for(const v of [700,1100]){ set(); for(let i=0;i<5;i++) grunt(X+i*470); put(X-v*0.25,v); ball.y=gY(X)-230; ball.vy=300; ball.on=false; hits=0; fly(4.2); cnt.chain++; if(hits<4) bad.push('chain v'+v+' only '+hits); }
    // 밟고 튄 몸과 구덩이
    for(const v of [700,1000,1300]) for(const w of [220,300]){ set(); grunt(X); const a=X+150, c=a+w; for(let i=Math.ceil(a/DX);i<=c/DX;i++) base[i]=2200; PITS.push({a,b:c,top:700,low:700}); put(X-v*0.25,v); ball.y=700-230; ball.vy=300; ball.on=false; hits=0; fly(1.5); cnt.pit++; if(state!=='shell'||ball.y>900) bad.push('bounce v'+v+' falls into a '+w+' pit'); }
    return {bad,cnt}; });
  for(const e of errs) r.bad.push('ERR '+e); console.log(r.bad.length?r.bad.join('\n')+'\nSTOMPON FAIL '+r.bad.length:'STOMPON OK '+JSON.stringify(r.cnt)); if(r.bad.length) process.exitCode=1; await b.close(); })();
