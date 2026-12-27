// 심지 폭탄: 언제나 플레이어 쪽으로만 움직이고, 가까이 와서만 터지고, 물러서면 피할 수 있는지 확인한다
const {chromium}=(()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:844,height:390}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1');await p.waitForTimeout(600);
  
const r=await p.evaluate(()=>{const g=window.__g,out={};
 const flat=()=>{ // 넓고 평평한 자리 찾기
  for(let x=600;x<g.LV.len-1500;x+=60){let ok=true;for(let d=-700;d<=700;d+=35)if(Math.abs(gY(x+d)-gY(x))>50){ok=false;break;}if(ok&&!g.rocks.some(k=>k.x<x+700&&k.x+k.w>x-700))return x;}return null;};
 const one=(sc)=>{let id=null,X=null;for(const i of ['s31','s32','s33','s34','s41','s42','s43','s51','s11']){g.startLevel(i);X=flat();if(X!=null){id=i;break;}}
  if(X==null)return {none:1};
  for(const o of waxes.slice())if(Math.abs(o.x-X)<1500){o.alive=false;o.nodraw=true;}
  g.MECH.chutes.length=0;g.MECH.marbles.length=0;const f=focus();const B=bomber(X+sc.bx);B.y=gY(B.x)-B.r;g.ball.x=X;g.ball.y=gY(X)-g.ball.r;if(sc.gold){ let v=500; for(;v<1600;v+=20){ g.ball.vx=v; g.ball.vy=0; if(attackPow(g.ball)>CHARGE*1.08) break; } sc.v=v; } g.ball.vx=sc.v;g.ball.inv=0;if(sc.wall)rocks.push({x:X+180,y:gY(X)-300,w:60,h:320});
  let away=0,toward=0,t=0,boomAt=null,px=B.x,hp0=JSON.stringify([g.state,g.ball.hp]);let hurt=false,late=0;const hs=hurtShell;hurtShell=function(){if(!hurt)late=t;hurt=true;return hs.apply(this,arguments)};
  let react=false;
  for(;t<120*9&&B.alive;t++){const fx=focus().x;const lit=B.phs!=='walk'&&B.phs!=='crouch';
    if(sc.mode==='roll'){g.ball.vx=sc.v;} else if(sc.mode==='stop'){ if(B.phs==='leap'||react){react=true;g.ball.vx*=0.95;} else g.ball.vx=sc.v;} else if(sc.mode==='back'){ if(B.phs==='leap'||react){react=true;g.ball.vx=Math.max(-420,g.ball.vx-1400/120);} else g.ball.vx=sc.v;} else if(sc.mode==='hop'){ if(B.phs==='leap'&&!react){react=true;g.ball.vy=-820;g.ball.on=false;g.ball.launchT=0.5;} if(!react)g.ball.vx=sc.v;}
    g.step(1/120);if(B.phs==='leap'&&!B._l)B._l=t;const d=B.x-px;if(B.alive&&B.phs!=='fly'&&Math.abs(d)>0.01){if(Math.sign(d)===Math.sign(fx-px))toward+=Math.abs(d);else away+=Math.abs(d);}px=B.x;}
  hurtShell=hs;return {id,v:sc.v,linger:hurt?t-late:0,away:Math.round(away),toward:Math.round(toward),leapAt:B._l&&+(B._l/120).toFixed(1),sec:+(t/120).toFixed(1),alive:B.alive,phs:B.phs,gap:Math.round(Math.abs(B.x-focus().x)),hurt};};
 for(const [n,sc] of Object.entries({stand:{bx:380,v:0,mode:'roll'},roll200:{bx:600,v:200,mode:'roll'},roll330:{bx:600,v:330,mode:'roll'},roll330stop:{bx:600,v:330,mode:'stop'},roll330back:{bx:600,v:330,mode:'back'},roll260back:{bx:600,v:260,mode:'back'},runaway:{bx:300,v:-300,mode:'roll'},jumpwait:{bx:-450,v:0,mode:'roll'},wall:{bx:420,v:0,mode:'roll',wall:1},roll620back:{bx:600,v:620,mode:'back'},roll620hop:{bx:600,v:620,mode:'hop'},gold:{bx:600,v:0,gold:1,mode:'roll'}})){try{out[n]=one(sc);}catch(e){out[n]=e.message}}
 return out;});for(const k in r)console.log(k,JSON.stringify(r[k]));const bad=[]; for(const k in r){ const q=r[k]; if(typeof q!=='object'||q.none){ bad.push(k+' did not run'); continue; } if(q.away>8) bad.push(k+' moved away '+q.away); }
 for(const k of ['stand','roll200','roll330','runaway']) if(!r[k].hurt) bad.push(k+' never reached the player'); for(const k in r) if(r[k].linger>4) bad.push(k+' hit the player but blew up '+r[k].linger+' ticks later');
 for(const k of ['roll330back','roll260back','roll620back','roll620hop','gold','wall']) if(r[k].hurt) bad.push(k+' should be avoidable');
 console.log(bad.length?'BOMBER FAIL: '+bad.join('; '):'BOMBER OK'); if(bad.length) process.exitCode=1; await b.close()})();
