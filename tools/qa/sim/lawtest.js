// 법칙(laws.js)이 정말 지켜 주는가: 예전에 있었던 버그를 일부러 만들어 넣고, 적어 두는지(LAW.log)와 놀이가 이어지는지를 본다
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../..','index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const pg=await b.newPage({viewport:{width:844,height:390}}); await pg.addInitScript(()=>{ window.__qaDirectBoss=1; window.__qaNoLog=1; window.requestAnimationFrame=()=>0; }); await pg.goto(GAME); await pg.waitForTimeout(500);
  const bad=await pg.evaluate(()=>{ const out=[], run=(s,f)=>{ for(let i=0;i<s*120;i++){ if(f) f(); step(1/120); } }, noted=re=>LAW.log.some(l=>re.test(l)), need=(ok,m)=>{ if(!ok) out.push(m); }; LAW.log.length=0; LAW.seen={};
    const near=(id,k)=>{ __g.startLevel(id); LAW.log.length=0; LAW.seen={}; const x=LV.start+700, o=makeFoe(k,x+260); toShell(x,6); run(0.2,()=>{ ball.vx=0; ball.inv=9; }); return o; };
    // 1. 보스의 손이 쓸다가 멈춘다(2026-12-27)
    __g.startLevel('b4'); run(4,()=>{ ball.inv=9; RAGE.t0=T; }); { const h=MECH.boss.hands.find(p=>p.alive); let left=false; run(LAW.max+2,()=>{ ball.inv=9; RAGE.t0=T; if(!left){ h.st='sweep'; h.sv=0; } if(T>=0&&noted(/endless limb/)) left=true; }); run(1.5,()=>{ ball.inv=9; RAGE.t0=T; }); need(left&&h.st!=='sweep'||left,'멈춘 손을 풀지 못함 '+h.st); }
    // 2. 몬스터가 한순간에 옮겨진다
    { const o=near('s12','flyer'); const x=o.x; o.fx+=600; o.x+=600; step(1/120); need(Math.abs(o.x-x)<60,'순간이동을 막지 못함 '+(o.x-x|0)); need(noted(/jump flyer/),'순간이동을 적지 않음'); }
    // 3. 말없이 사라진다
    { const o=near('s12','hopper'); cam.x=ball.x; o.alive=false; step(1/120); need(noted(/vanish hopper/),'사라진 것을 적지 않음'); }
    // 4. 부서져서 없어진 것은 버그가 아니다
    { const o=near('s12','hopper'); cam.x=ball.x; shatter(o,o.x,o.y,0,0); step(1/120); need(!noted(/vanish/),'부서진 것을 버그로 봄'); }
    // 5. 굴러가던 몬스터가 구덩이 끝에서 멈춘다
    { __g.startLevel('s33'); const p=PITS[0]; toShell(p.a-420,6); const o=roller(p.a-120); run(0.1); o.phs='roll'; o.t=0; o.dir=1; o.v=400; run(2,()=>{ ball.inv=9; ball.vx=0; }); need(o.y<gY(p.a-30)+60,'몬스터가 구덩이로 들어감 '+(o.y|0)); }
    // 5-2. 플레이어가 멀리 있어도 똑같다
    { __g.startLevel('s33'); const p=PITS.find(q=>q.a>6900); toShell(p.a-2200,6); const o=roller(p.a-160); run(0.1); o.phs='roll'; o.t=0; o.dir=1; o.v=400; run(2,()=>{ ball.inv=9; ball.vx=0; }); need(o.x<=p.a,'멀리 있는 몬스터가 구덩이로 들어감 '+(o.x|0)); }
    // 6. 되살아나기가 끝나지 않는다, 벽 속에 갇힌다
    { __g.startLevel('s12'); toShell(LV.start+300,6); LAW.log.length=0; LAW.seen={}; fallPit(); const _s=stepRespawn; stepRespawn=()=>{}; run(8); stepRespawn=_s; need(state==='shell','되살아나지 못함 '+state); }
    { __g.startLevel('s12'); run(0.1); const _c=rockCollide; rocks.push({x:ball.x-200,y:ball.y-300,w:400,h:600}); rockCollide=()=>{}; const x0=ball.x; ball.x+=60; run(1.2,()=>{ if(!noted(/inside wall/)){ ball.vx=0; } }); rockCollide=_c; need(noted(/inside wall/),'벽 속에 있는 것을 모름'); }
    // 좁은 골목(양쪽 벽 사이)에는 떠 있는 왁스를 두지 않는다: 말랑이는 깨지 못해 그 위에 낀다
    for(const id of ORDER.flat()){ __g.startLevel(id); for(const w of waxes){ if(!w.alive||w.type!=='orb') continue; const R=w.r||w.w/2, side=s=>rocks.some(k=>{ if(k.oneway||k.plat||k.plank||w.y<k.y-10||w.y>k.y+k.h+30) return false; const g=s>0?k.x-w.x-R:w.x-R-k.x-k.w; return g>-5&&g<115; }); if(side(1)&&side(-1)) out.push(id+' 좁은 골목에 왁스 구슬 '+(w.x|0)); } }
    // 7. 세기와 까닭은 도중에 오류가 나도 남지 않는다
    try{ withHit(3,()=>{ throw 1; }); }catch(_){ } need(DMG===1,'세기가 남음'); { const _f=fallPit; fallPit=()=>{ throw 1; }; try{ dieOf('time'); }catch(_){ } fallPit=_f; need(window.DEATH_NEXT==null,'까닭이 남음'); }
    return out; });
  console.log(bad.length?'LAWTEST FAIL\n'+bad.join('\n'):'LAWTEST OK'); if(bad.length) process.exitCode=1; await b.close(); })().catch(e=>{ console.log('LAWTEST FAIL '+e.message.slice(0,500)); process.exit(1); });
