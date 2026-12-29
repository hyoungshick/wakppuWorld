// 판을 처음 시작했을 때와, 한참 놀다가 같은 판을 다시 시작했을 때의 전역 상태를 비교한다.
// 다르면 이전 판의 상태가 남은 것이다(재시작, 지도, 타이틀을 거쳐도 같아야 한다).
// 저장 기록, 설정, 입력 장치 정보처럼 원래 판을 넘어 남는 값은 KEEP에 적는다.
const { chromium } = (()=>{ try{ return require('playwright'); }catch(_){ return require('/opt/npm-tools/node_modules/playwright'); } })();
const path=require('path'), fs=require('fs');
const ROOT=path.resolve(__dirname,'../../..'), GAME='file://'+path.join(ROOT,'index.html')+'?unlock=1';
// 최상위 let/const/var 이름을 모은다
function topNames(){
  const files=fs.readdirSync(ROOT).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(ROOT,f),'utf8'));
  const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8'); for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) files.push(m[1]);
  const names=new Set();
  for(const src of files) for(const m of src.matchAll(/^(?:let|const|var)\s+([^;=]+?)\s*(?:=|;)/gm)){
    // let a=1, b=2 처럼 한 줄에 여럿을 선언한 경우까지 이름만 뽑는다
    const line=src.slice(m.index, src.indexOf('\n',m.index)); const decl=line.replace(/^(let|const|var)\s+/,'');
    let depth=0, cur='', parts=[]; for(const ch of decl){ if('([{'.includes(ch)) depth++; else if(')]}'.includes(ch)) depth--; if(ch===','&&depth===0){ parts.push(cur); cur=''; } else cur+=ch; if(ch===';'&&depth===0) break; } parts.push(cur);
    for(const p of parts){ const n=p.trim().match(/^([A-Za-z_$][\w$]*)/); if(n) names.add(n[1]); }
  }
  return [...names];
}
// 판을 넘어 남는 것이 맞는 값: 저장 기록, 설정, 언어, 오디오 장치, 입력 장치, 캐시, 상수 표, 게임 시계
// titleSrc는 비동기 로딩 후 세션 내내 유지되며 mixBgm으로만 음량을 바꾸는 타이틀 음악이다.
const KEEP=new Set(('PROG STORE storeFill smpTry smpTimer LANG LANG_SAVED sndOn vibOn NARR AC master mus bgm titleSrc SMP LAZY MANI smpLoad VOICES DEV GP AIM GPFLY T last acc RUN W H S DPR SA cam '+
  'PLOG_CUR PLOG_KEY BPLOG GSX BEST best ghost GHOST LIFE MAPW capGeneration goalTok noteTimer capTimer persistentNote SCR RUNQ hud INTRO BOOK RES TL '+
  'COMPS ARTW AW stats frameN DMG COMPID SKIN SK lastSay lastAny talk fxLast PULSE ART ARTC LA WM WIN1 LEVELS GLC HART QL SPC SMO ROLL FAULT LAW ENDC _ha SCALE HARM').split(' '));
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const names=topNames();
  const stages=(process.argv[2]||'s12,s23,s34,b2,s44').replace('all','s11,s12,s13,s14,b1,s21,s22,s23,s24,b2,s31,s32,s33,s34,b3,s41,s42,s43,s44,b4,s51,s52,s53,s54,b5').split(',');
  const snap=async(pg,id,mode)=>pg.evaluate(([names,KEEP,id,mode])=>{
    // 같은 난수열로 시작한다
    let seed=12345; Math.random=()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; };
    window.__qaDirectBoss=1; T=50; startLevel(id);
    const seen=new WeakSet();
    const ser=(v,d)=>{ if(v===null||v===undefined) return v; const t=typeof v; if(t==='function') return undefined; if(t==='number'){ if(!isFinite(v)) return String(v); return Math.round(v*1000)/1000; } if(t!=='object') return v;
      if(v instanceof Node||v instanceof Window||(typeof AudioNode!=='undefined'&&v instanceof AudioNode)||(typeof AudioBuffer!=='undefined'&&v instanceof AudioBuffer)||v instanceof CanvasRenderingContext2D) return '#obj';
      if(seen.has(v)) return '#ref'; seen.add(v); if(d>3) return '#deep';
      if(Array.isArray(v)) return v.length>40?{len:v.length,head:v.slice(0,8).map(x=>ser(x,d+1))}:v.map(x=>ser(x,d+1));
      if(v instanceof Map||v instanceof Set) return {size:v.size}; const o={}; for(const k of Object.keys(v).slice(0,80)){ const s=ser(v[k],d+1); if(s!==undefined) o[k]=s; } return o; };
    const out={}; for(const n of names){ if(KEEP.includes(n)) continue; let v; try{ v=(0,eval)(n); }catch(_){ continue; } if(typeof v==='function') continue; const s=ser(v,0); if(s!==undefined) out[n]=s; }
    return out; },[names,[...KEEP],id,mode]);
  const diff=(a,b,p,out)=>{ if(JSON.stringify(a)===JSON.stringify(b)) return; if(a&&b&&typeof a==='object'&&typeof b==='object'){ for(const k of new Set([...Object.keys(a),...Object.keys(b)])) diff(a[k],b[k],p+'.'+k,out); return; } const J=v=>String(JSON.stringify(v)).slice(0,80); out.push(p+': '+J(a)+' -> '+J(b)); };
  const bad=[];
  for(const id of stages){
    const p1=await b.newPage(); await p1.goto(GAME); await p1.waitForTimeout(500); const fresh=await snap(p1,id); await p1.close();
    const p2=await b.newPage(); await p2.goto(GAME); await p2.waitForTimeout(500);
    // 이전 판에서 이것저것 해 본다: 다른 판 놀기, 아이템, 일시정지, 쓰러짐, 클리어, 지도와 타이틀 오가기
    await p2.evaluate(async id=>{ window.__qaDirectBoss=1; const other=id==='s12'?'s23':'s12';
      const run=(n)=>{ for(let i=0;i<n;i++) step(1/120); };
      startLevel(other); run(240); try{ giveItem(ball.x,ball.y,'wing'); giveItem(ball.x,ball.y,'giant'); }catch(_){ } run(240);
      setPause(true); setPause(false); try{ deathStart('fall'); }catch(_){ } run(400);
      startLevel(id); run(600); try{ hurtShell(1,ball.x,ball.y); }catch(_){ } run(200); clearStage(); run(300);
      openMap(1); toTitle(); startLevel(other); run(300);
    },id);
    const again=await snap(p2,id); await p2.close();
    const out=[]; diff(fresh,again,id,out); if(out.length) bad.push(...out);
  }
  console.log(bad.length?bad.join('\n'):'');
  console.log('FRESH '+(bad.length?'DIFF '+bad.length:'OK'));
  await b.close();
})();
