// 내레이션 목록 만들기: 게임에 실제로 들어 있는 문장을 모아 narration/lines.json을 쓰고,
// 아직 녹음이 없는 줄만 narration/todo.json에 따로 쓴다.  사용법: node tools/narration-lines.js
let pw; try{ pw=require('playwright'); }catch(_){ pw=require('/opt/npm-tools/node_modules/playwright'); } const { chromium }=pw;
const fs=require('fs'), path=require('path'); const root=path.join(__dirname,'..');
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const pg=await b.newPage(); await pg.goto('file://'+root+'/index.html?unlock=1'); await pg.waitForTimeout(700);
  const out=await pg.evaluate(()=>{ const L=[]; const add=(where,lang,text)=>{ if(!text) return; const key=narrKey(lang,text); if(!L.some(x=>x.key===key)) L.push({key,lang,where,text}); };
    for(const k of ['intro','outro','open','end']) BOOKS[k].forEach((p,i)=>{ add('book.'+k+'.'+i,'en',p.en); add('book.'+k+'.'+i,'ko',p.ko); });
    for(const id of Object.keys(LEVELS)){ const st=LEVELS[id].story; if(!st) continue; for(const k of Object.keys(st)){ const v=st[k]; for(const lang of ['en','ko']) (v[lang]||[]).forEach((t,i)=>add(id+'.'+k+'.'+i,lang,t)); } }
    return L; });
  await b.close();
  const mani=JSON.parse(fs.readFileSync(path.join(root,'audio/manifest.json'),'utf8')); const have=k=>!!(mani.sounds||mani)[k];
  const todo=out.filter(x=>!have(x.key));
  fs.writeFileSync(path.join(root,'narration/lines.json'),JSON.stringify(out,null,1)+'\n');
  fs.writeFileSync(path.join(root,'narration/todo.json'),JSON.stringify(todo,null,1)+'\n');
  const used=new Set(out.map(x=>x.key)), stale=Object.keys(mani.sounds||mani).filter(k=>k.startsWith('nar_')&&!used.has(k));
  console.log('lines',out.length,'todo',todo.length,'(en',todo.filter(x=>x.lang==='en').length,'ko',todo.filter(x=>x.lang==='ko').length+')','stale',stale.length);
  if(process.argv[2]==='--prune'){ const S=mani.sounds||mani; for(const k of stale){ for(const f of (S[k].files||[])) try{ fs.unlinkSync(path.join(root,'audio',f)); }catch(_){ } delete S[k]; }
    fs.writeFileSync(path.join(root,'audio/manifest.json'),JSON.stringify(mani,null,1)+'\n'); console.log('pruned',stale.length); }
})();
