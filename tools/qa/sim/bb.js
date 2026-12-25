// 보스 검증: 틈이 열린 뒤 반응 시간만큼 기다렸다가 그 틈을 노린다. 틈 밖의 공격은 하지 않는다
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const GAME='file://'+require('path').resolve(__dirname,'../../../index.html')+'?unlock=1', OUT=process.env.QA_OUT||require('os').tmpdir();
const tiers=(process.argv[2]||'skilled,casual,novice').split(','), runs=+(process.argv[3]||3);
const TIER={perfect:{react:0,aim:0,cd:0.6,walk:900},skilled:{react:0.2,aim:0.08,cd:0.9,walk:520},casual:{react:0.3,aim:0.15,cd:1.2,walk:420},novice:{react:0.42,aim:0.25,cd:1.6,walk:320}};
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
  await pg.addInitScript(()=>{ window.__qaDirectBoss=1; }); await pg.goto(GAME); if(process.env.COMP) await pg.evaluate(c=>{ window.__comp=c; },process.env.COMP);   /* COMP=torr 처럼 친구를 골라 잰다 */ await pg.waitForTimeout(400);
  const out=[];
  for(const tier of tiers) for(const id of (process.argv[4]||'b1,b2,b3,b4').split(',')) for(let r=0;r<runs;r++){
    const res=await pg.evaluate(([id,P])=>{ const g=__g; beatNow=()=>T/BEAT; if(window.__comp){ PROG.comps=COMP_ORDER.slice(); PROG.sel=window.__comp; } g.startLevel(id); const B=g.MECH.boss; const step=n=>{ for(let i=0;i<n;i++){ g.step(1/120); const f=g.state==='shell'?g.ball:g.drops[0]; if(f) cam.x+=(f.x-cam.x)*0.05; } };
      const jit=v=>v*(1+(Math.random()*2-1)*P.aim);
      // 공을 목표 옆에 두고 쏜다(실제로는 굴러가서 쏘는 동작). 성공 여부는 게임 판정에 맡긴다
      const shoot=(x,y,vx,vy)=>{ if(g.state!=='shell') return; g.ball.x=x; g.ball.y=y; g.ball.vx=jit(vx); g.ball.vy=jit(vy); g.ball.launchT=1; g.ball.on=false; for(let i=0;i<40;i++) g.step(1/120); };
      let t=0, seen={}, tries=0; const lim=120*240; const ready=(key,open)=>{ if(!open){ delete seen[key]; return false; } if(seen[key]==null) seen[key]=t; return t-seen[key]>=P.react*120; };
      let cdT=0, deaths=0; for(;t<lim&&!B.dead;t+=6){ step(6); cdT-=6;
        // 맞아서 말랑이가 되면 가장 가까운 샘까지 걸어가 다시 껍질을 쓴다(걸린 시간만큼 흘려보낸다)
        if(g.state==='flesh'){ deaths++; const q=g.drops[0]||{x:1800}; const sp=q.x<1800?300:3300; const n=Math.round(Math.abs(q.x-sp)/P.walk*120)+120; step(n); t+=n; if(!B.dead) g.toShell(sp,12); continue; }
        if(g.state!=='shell'||cdT>0) continue; const f=g.ball; let did=false;
        if(id==='b1'){ if(B.ph==='air'){ for(const p of B.balloons){ if(!p.alive) continue; if(ready('bl',true)){ shoot(p.x+(Math.random()-0.5)*20,p.y+p.r+110,0,-1250); did=true; delete seen.bl; } break; } }
          else { const rz=ready('dz',B.ph==='dizzy'), rs=ready('sh',B.ph==='eye'&&B.shield.alive);
            if(rz){ shoot(B.gen.x-B.side*150,B.gen.y,B.side*900,-60); did=true; delete seen.dz; }
            else if(rs){ shoot(B.shield.x+B.side*200,B.shield.y,-B.side*1400,-40); did=true; delete seen.sh; } } }
        if(id==='b2'){ const a=B.arms.find(a=>a.alive&&a.st==='stuck'); if(ready('arm',!!a)){ shoot(a.x-170,a.y-20,1100,-80); did=true; delete seen.arm; }
          const o=B.o; if(ready('core',B.ph==='open')){ shoot(o.x-150,o.y+o.r*0.22,1000,-60); did=true; delete seen.core; } }
        if(id==='b3'){ for(const S of B.snakes){ if(S.wait>0) continue; const k=S.segs.find(p=>p.knot&&p.alive&&p.y<gY(p.x)&&p.x>350&&p.x<3250); if(k&&ready('kn',true)){ shoot(k.x,k.y-k.r-70,0,800); did=true; delete seen.kn; } if(k) break; } }
        if(id==='b4'){ const w=B.hands.find(p=>p.alive&&(p.st==='stuck'||p.st==='tired'||p.st==='dizzy')); if(ready('hd',!!w)){ shoot(w.x-160,w.y-10,1000,-60); did=true; delete seen.hd; }
          if(B.bare&&ready('cr',true)){ const c=B.crown; shoot(c.x,c.y-c.h/2-60,0,900); did=true; delete seen.cr; } }
        if(did){ tries++; cdT=P.cd*120; } }
      return {id,dead:!!B.dead,sec:Math.round(t/120),tries,deaths,hurts:g.BPLOG.hurts,hits:g.BPLOG.hits,tele:Math.min(...g.BPLOG.tele),win:Math.min(...g.BPLOG.win),nt:g.BPLOG.tele.length,nw:g.BPLOG.win.length};
    },[id,TIER[tier]]); res.tier=tier; out.push(res); console.log(JSON.stringify(res)); }
  console.log('ERR',JSON.stringify(errs.slice(0,5))); require('fs').writeFileSync(require('path').join(OUT,'bb_out.json'),JSON.stringify(out)); await b.close(); })();
