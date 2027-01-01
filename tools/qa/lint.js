// 설계 규칙 검사: 같은 종류의 버그가 되풀이되던 짜임새를 코드에서 바로 막는다. node tools/qa/lint.js
const fs=require('fs'), path=require('path'), ROOT=path.resolve(__dirname,'../..');
const src={}; for(const f of fs.readdirSync(ROOT)) if(f.endsWith('.js')||f==='index.html') src[f]=fs.readFileSync(path.join(ROOT,f),'utf8');
const bad=[], line=(s,i)=>s.slice(0,i).split('\n').length;
function ban(re,allow,why){ for(const f in src){ if(allow.includes(f)) continue; for(const m of src[f].matchAll(re)){ const l=src[f].slice(src[f].lastIndexOf('\n',m.index)+1,m.index); if(/^\s*\/\//.test(l)) continue; bad.push(f+':'+line(src[f],m.index)+' '+m[0].trim()+' → '+why); } } }
// 1. 공격 세기와 쓰러진 까닭을 전역 변수에 직접 쓰면, 도중에 막혔을 때 값이 남아 다음 일에 붙는다
ban(/(?<![\w.])DMG\s*=(?!=)/g,['rules.js'],'withHit(세기,()=>...)를 쓴다');
ban(/(?<![\w.])slowT\s*=(?!=)/g,['core.js','index.html'],'slowMo(초)를 쓴다: 달리는 중에는 시간을 늦추지 않는다');
ban(/DEATH_NEXT\s*=(?!=)/g,['death.js'],'dieOf(까닭)을 쓴다');
// 2. 판마다 땅 높이가 다르다. 고정된 높이와 견주면 높은 판이나 낮은 판에서 어긋난다
ban(/\.y\s*[<>]=?\s*\d{4}/g,[],'fallLine(f)이나 gY(x)와 견준다');
ban(/pitY/g,['world.js','stages.js'],'fallLine(f)을 쓴다');
// 진행은 store.js만 읽고 쓴다. 다른 곳에서 덮어쓰면 다른 탭의 진행이 사라진다
ban(/wakppu\.prog/g,['store.js'],'saveProg()를 쓴다');
// 3. 몬스터와 부딪혔을 때의 승패는 leap.js의 foeMeet 하나로 정한다. 몬스터마다 따로 적은 규칙은 실행되지 않거나 서로 어긋난다
ban(/\bo\.onHit=\(b,h,pw\)/g,['feel.js','index.html','stages.js','leap.js','twists.js','setpieces.js'],'foeMeet(leap.js)에 적는다');
// 4. 함수를 감쌀 때는 받은 인자를 빠짐없이 넘긴다(넘기지 않으면 나중에 인자가 늘었을 때 조용히 사라진다)
const base={}; for(const f in src) for(const m of src[f].matchAll(/^\s*function (\w+)\(([^)]*)\)/gm)) if(!(m[1] in base)) base[m[1]]=m[2].split(',').filter(x=>x.trim()).length;
for(const f in src) for(const m of src[f].matchAll(/(?<![\w.])(\w+)\s*=\s*\(function\((\w+)\)\s*\{\s*return function\(/g)){ const n=m[1], end=src[f].indexOf('})('+n+')',m.index), body=src[f].slice(m.index,end<0?m.index+800:end); if(!base[n]) continue; for(const c of body.matchAll(new RegExp('(?<![\\w.$])'+m[2].replace('$','\\$')+'\\(([^()]*)\\)','g'))) if(c[1].split(',').filter(x=>x.trim()).length<base[n]&&!c[1].includes('...')) bad.push(f+':'+line(src[f],m.index)+' '+n+' 감싸기가 인자를 빠뜨린다 ('+c[0]+')'); }
// 5. 파일이 모두 이름을 함께 쓰므로, 같은 이름의 함수를 두 번 만들면 나중 것이 조용히 덮어쓴다
{ const at={}; for(const f in src) for(const m of src[f].matchAll(/^(?:(?:async )?function|const|let) (\w+)\s*[(=;]/gm)) (at[m[1]]=at[m[1]]||[]).push(f+':'+line(src[f],m.index)); for(const n in at) if(at[n].length>1) bad.push('이름 '+n+'가 여러 번 만들어진다: '+at[n].join(', ')); }
// 6. 브라우저와 앱이 같은 파일을 같은 차례로 싣는다
{ const tags=[...src['index.html'].matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]), sync=fs.readFileSync(path.join(ROOT,'scripts/sync-mobile.js'),'utf8'); for(const t of tags) if(!sync.includes("'"+t+"'")) bad.push('scripts/sync-mobile.js에 '+t+'가 없다(앱에서만 빠진다)'); if(tags[tags.length-1]!=='core.js') bad.push('core.js가 마지막이 아니다'); }
console.log(bad.length?bad.join('\n')+'\nLINT FAIL '+bad.length:'LINT OK'); process.exit(bad.length?1:0);
