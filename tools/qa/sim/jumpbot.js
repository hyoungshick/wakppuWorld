// SKILL=1 이면 친구의 공중 재주도 쓴다: 구덩이에 빠질 것 같거나 가시 위로 떨어질 때 톡(반짝이, 무지개), 몬스터 바로 위에서 내려찍기(또르)
// 뛰는 봇: 앞을 누르고 구르다가, 구덩이와 몬스터와 턱 앞에서 뗀다. 공을 옮기지 않는다
// node jumpbot.js [판들] [솜씨: good,late,mash] [친구]   솜씨 late는 반응이 늦고 가끔 놓친다. mash는 앞을 보지 않고 아무 때나 뗀다
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,process.env.GAMEDIR||'../../..','index.html')+'?unlock=1';
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}); const pg=await b.newPage({viewport:{width:844,height:390}}); pg.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));
  await pg.addInitScript(()=>{ window.requestAnimationFrame=()=>0; }); await pg.goto(GAME); await pg.waitForTimeout(400); let bad=0;
  const ids=process.argv[2]?process.argv[2].split(','):await pg.evaluate(()=>ORDER.flat().filter(i=>i[0]==='s'));
  for(const id of ids) for(const sk of (process.argv[3]||'good').split(',')){ const o=await pg.evaluate(([id,sk,comp,seed,SK])=>{ let z=seed*7919+77; Math.random=()=>(z=(z*16807)%2147483647)/2147483647; beatNow=()=>T/BEAT; PROG.comps=COMP_ORDER.slice(); PROG.sel=comp; titleOn=false; __g.startLevel(id); setComp(comp); capQ=[]; if(id==='s11') __g.breakOut(); __stomp=0; if(!window.__sf){ window.__sf=1; const f=stompFoe; stompFoe=function(){ __stomp++; return f.apply(this,arguments); }; }
      window.__tap=0; const PW=[]; let t=0, die={}, was=state, stuck=0, lx=0, lt=0, hits0=0, jumps=0, taps=0, wait=0, back=0, maxX=0, where=[]; GSX.hurt=0; const lim=120*240, R=()=>Math.random();
      for(;t<lim&&!stage.cleared;t++){ step(1/120); const f=focus(); if(state==='shell'&&t%12===0) PW.push(attackPow(ball)|0); maxX=Math.max(maxX,f.x); if(state!==was){ if(state==='respawn'){ const c=DEATH.cause||'?'; die[c]=(die[c]||0)+1; where.push(Math.round((f.x-LV.start)/(LV.exit-LV.start)*100)); } was=state; }
        if(state==='trapped'&&trap.t<0) startTrapBreak(); if(state!=='shell'&&state!=='flesh'){ if(press) press=null; continue; } if(RD.on){ if(t%60===0){ if(press) __g.up(); else __g.hold(f.x+150); } continue; }
        if(t-lt>360){ if(Math.abs(f.x-lx)<70) stuck++; else stuck=0; lx=f.x; lt=t; if(stuck>=3){ back=150; stuck=0; } } if(back>0){ back--; if(!press) __g.hold(f.x-160); else press.wx=f.x-160; continue; }
        if(SK&&state==='shell'&&!shellStanding(ball)&&ball.gT>0.12&&!ball.cling&&t>=(window.__tap||0)){ const b=ball, vx=b.vx, land=h=>{ const D=b.vy*b.vy+4000*(h-b.r-b.y); return D<0?null:b.x+vx*(-b.vy+Math.sqrt(D))/2000; }; let go=false; const lag=sk==='late'?0.75:1;
          if(comp==='sparkle'||comp==='rainbow') go=PITS.some(p=>{ if(p.b-p.a>1000||onRideWay(p.a,p.b)||b.x>p.b+10||b.x<p.a-260||vx<0) return false; const x=land(p.top); return (x==null?b.x<p.b-10:x>p.a-10&&x<p.b+22)&&(b.vy>0||comp==='rainbow'&&b.hopT!=null&&b.vy>-250); })||b.vy>60&&waxes.some(o=>{ if(!o.alive||o.type!=='soldier'||!spikyTop(o)) return false; const x=land(o.y); return x!=null&&Math.abs(x-o.x)<80; });
          else if(comp==='torr'&&SK>1) go=waxes.some(o=>o.alive&&o.type==='soldier'&&!spikyTop(o)&&Math.abs(o.x-b.x)<28&&o.y>b.y+150)&&!PITS.some(p=>b.x>p.a-30&&b.x<p.b+30);
          if(go&&R()<lag){ press=null; window.__tap=t+18; __g.hold(b.x+130); if(press) pressStart(); if(press) __g.up(); taps++; continue; } if(go) window.__tap=t+12; }
        if(!press){ if(wait>0){ wait--; continue; } __g.hold(f.x+170); continue; } press.wx=f.x+170; const v=Math.max(120,f.vx||0), on=f.gT<0.05||f.rockT===T; if(!on||press.hold<0.16) continue;
        let go=false; if(sk==='mash') go=R()<1/45; else { const lag=sk==='late'?0.1:0.03, miss=sk==='late'&&R()<0.02;
          for(const p of PITS){ const d=p.a-f.x; if(d>-10&&d<60+v*lag+(sk==='late'?R()*50:0)) go=true; }
          for(const o of waxes){ if(!o.alive||o.type!=='soldier'||Math.abs(o.y-f.y)>260) continue; const d=o.x-f.x; if(spikyTop(o)?d>40&&d<150+v*0.1:d>150&&d<170+v*0.32) go=true; }
          for(const k of rocks){ if(k.plat||k.plank||k.pan||k.y>f.y+10) continue; const d=k.x-f.x, h=gY(k.x)-k.y; if(d>30&&d<120+v*0.12&&h>50&&h<330&&k.y+k.h>f.y-60) go=true; }
          for(const o of waxes) if(o.alive&&(o.type==='thick'||o.vault||o.type==='cage'&&!o.float)&&o.x-f.x>0&&o.x-f.x<120&&v<260) go=true; if(miss) go=false; if(stuck&&press.hold>0.5) go=true; }
        if(go){ __g.up(); jumps++; wait=sk==='mash'?6+R()*20:4; } }
      if(press) press=null; return {ok:stage.cleared,sec:Math.round(t/120),hits:GSX.hurt,die,where:where.join(),stomp:__stomp,jumps,taps,at:Math.round((maxX-LV.start)/(LV.exit-LV.start)*100),leaps:LEAPS.map(p=>p.kind).join('/'),pits:PITS.length,foes:FOES.length,pw:PW.sort((a,b)=>a-b)&&[.1,.25,.5,.75,.9].map(q=>PW[PW.length*q|0]).join('/')}; },[id,sk,process.argv[4]||'wakppu',+(process.env.QA_SEED||1),+(process.env.SKILL||0)]);
    if(!o.ok) bad++; console.log([id,sk,o.ok?'통과':'못감 '+o.at+'%',o.sec+'초','다침 '+o.hits,'쓰러짐 '+JSON.stringify(o.die)+(o.where?'@'+o.where:''),'밟음 '+o.stomp,'뜀 '+o.jumps,'톡 '+o.taps,'구덩이 '+o.pits,'힘 '+o.pw,o.leaps].join(' | ')); }
  console.log(bad?'JUMP STUCK '+bad:'JUMP OK'); await b.close(); })();
