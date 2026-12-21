// 이펙트 한 장짜리 프레임 시트: 장면을 정해진 시계로 돌리며 몇 프레임마다 잘라 한 장에 늘어놓는다.
// 이펙트를 다듬을 때 스크린샷 한두 장 대신 이 시트로 타이밍(터짐, 멈춤, 사그라짐)을 본다.
//   node tools/qa/fxsheet.js [장면...] [--out dir]
// 장면: attack(금빛으로 병정 깨기) crack(느리게 부딪혀 금) shatter(세 번째 금으로 껍질 깨짐) block(왁스 덩이 부수기) coat(샘에서 껍질 입기)
// 결과: <out>/<장면>.png (기본 out은 /tmp/wak-fx). 칸마다 장면 시작부터 지난 시간(초)이 적힌다.
'use strict';
const path=require('path'), fs=require('fs');
let chromium; try{ ({chromium}=require('playwright')); }catch(e){ ({chromium}=require('/opt/npm-tools/node_modules/playwright')); }
const args=process.argv.slice(2), oi=args.indexOf('--out'), OUT=oi>=0?args.splice(oi,2)[1]:'/tmp/wak-fx';
const ALL=['attack','crack','shatter','block','coat'], want=args.length?args:ALL;
fs.mkdirSync(OUT,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../../index.html')+'?unlock=1';

// 장면 준비: 연습 마당(tut)의 물건을 쓴다. 칸은 볼 곳에 고정한다(카메라가 다 따라온 뒤에 출발하므로 화면이 튀지 않는다)
// 장면은 두 부분: 자리 잡기(카메라가 따라와 멈출 때까지 기다린다)와 출발. at은 볼 곳(월드 좌표)
const SETUP={
  attack:{place:`const o=waxes.find(w=>w.alive&&w.type==='soldier'); toShell(o.x-330,6); ball.vx=0; ball.vy=0; return {x:o.x,y:o.y-20};`, go:`ball.vx=1150;`},
  crack:{place:`const o=waxes.find(w=>w.alive&&w.type==='soldier'); toShell(o.x-150,6); ball.vx=0; return {x:o.x-40,y:o.y-20};`, go:`ball.vx=200; ball.inv=0;`},
  shatter:{place:`const o=waxes.find(w=>w.alive&&w.type==='soldier'); toShell(o.x-150,6); ball.vx=0; return {x:o.x-40,y:o.y-20};`, go:`ball.cracks=2; ball.vx=200; ball.inv=0;`},
  block:{place:`const o=waxes.find(w=>w.alive&&w.type==='block'); toShell(o.x-330,6); ball.vx=0; return {x:o.x,y:o.y-10};`, go:`ball.vx=1150;`},
  coat:{place:`const s=springs[0]; for(const q of __g.drops){ q.x=s.x-150; q.vx=0; } return {x:s.x,y:springY(s)-40};`, go:`for(const q of __g.drops){ q.vx=380; }`}};

(async()=>{
  const b=await chromium.launch({args:['--no-sandbox'],executablePath:fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined});
  for(const name of want){
    const pg=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
    // 화면 갱신을 손으로 돌린다: requestAnimationFrame을 줄 세워 두고 원하는 시각으로 한 번씩 부른다
    await pg.addInitScript(()=>{ window.__rq=[]; window.__now=0; window.requestAnimationFrame=cb=>{ window.__rq.push(cb); return 1; };
      window.__adv=ms=>{ window.__now+=ms; const q=window.__rq; window.__rq=[]; for(const cb of q) cb(window.__now); }; });
    await pg.goto(URL); for(let i=0;i<30;i++) await pg.evaluate(()=>__adv(16));
    const c=await pg.evaluate(src=>{ LANG='ko'; applyLang(); PROG.seen.tut=1; startLevel('tut'); breakOut(); for(let i=0;i<30;i++) __adv(16);
      capQ=[]; capNext(true); const at=(new Function(src.place))(); for(let i=0;i<90;i++){ (new Function(src.place.replace(/return.*$/,'')))(); __adv(16); }
      for(let i=0;i<5;i++) __adv(16); (new Function(src.go))(); return at; },SETUP[name]);
    const N=+(process.env.FX_N||24), EVERY=+(process.env.FX_EVERY||2), CW=260, CH=200;   // 칸 24개, 2프레임(1/30초)마다(FX_N, FX_EVERY로 바꿀 수 있다)
    const sheet=await pg.evaluate(({c,N,EVERY,CW,CH})=>{ const cv=document.querySelector('canvas'), cols=6, rows=Math.ceil(N/cols);
      const out=document.createElement('canvas'); out.width=cols*CW; out.height=rows*(CH+18); const o=out.getContext('2d'); o.fillStyle='#fff'; o.fillRect(0,0,out.width,out.height);
      const r=cv.width/cv.clientWidth;
      for(let i=0;i<N;i++){ const sp=w2s(c.x,c.y), sx=Math.max(0,Math.min(cv.width-CW*r,sp[0]*r-CW*r/2)), sy=Math.max(0,Math.min(cv.height-CH*r,sp[1]*r-CH*r/2));
        o.drawImage(cv,sx,sy,CW*r,CH*r,(i%cols)*CW,Math.floor(i/cols)*(CH+18)+18,CW,CH);
        o.fillStyle='#333'; o.font='12px monospace'; o.fillText((i*EVERY/60).toFixed(2)+'s  '+__g.state,(i%cols)*CW+4,Math.floor(i/cols)*(CH+18)+13);
        for(let k=0;k<EVERY;k++) __adv(1000/60); }
      return out.toDataURL('image/png'); },{c,N,EVERY,CW,CH});
    fs.writeFileSync(path.join(OUT,name+'.png'),Buffer.from(sheet.split(',')[1],'base64'));
    console.log(name,'->',path.join(OUT,name+'.png'),errs.length?'errors: '+errs.join(' | '):'');
    await pg.close();
  }
  await b.close();
})();
