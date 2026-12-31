// Copy the web game into ./www for the Capacitor Android build and the GitHub Pages site.
// Raw Gemini deliveries in audio/inbox stay out of both.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const www = path.join(root, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });
for (const f of ['index.html', 'store.js', 'world.js', 'setpieces.js', 'twists.js','ridemap.js', 'longer.js', 'stages.js', 'comps.js', 'crumble.js', 'foes.js', 'play.js', 'tutorial.js', 'art.js', 'narr.js', 'book.js', 'waxkinds.js', 'village.js', 'polish.js', 'worldmap.js', 'look.js', 'gamepad.js', 'storytone.js','speed.js','trueend.js','chars.js','monsters.js','bossrun.js','bossparts.js','playlog.js','assist.js','worldtune.js','friends.js','intro.js','msgui.js','feel.js','bonus.js','life.js','stage11.js','stage12.js','pits.js','lines.js','powerups.js','rules.js','chasefx.js','texts.js','padctl.js','bounce.js','bossui.js','musiclayer.js','chasecam.js', 'danger.js', 'finish.js', 'death.js', 'sticker.js', 'timelimit.js', 'sight.js', 'retry.js', 'tidy.js', 'langpick.js', 'power.js', 'bossflow.js', 'fx.js', 'quality.js', 'glow.js', 'clash.js', 'practice.js', 'scenery.js', 'sound.js', 'meadow.js', 'overcoat.js', 'springs.js', 'beat.js', 'goo.js', 'link.js', 'tension.js', 'joy.js', 'learn.js', 'hero.js', 'charm.js', 'jelly.js', 'smooth.js', 'guard.js', 'timewarn.js','fxsheet.js','hurry.js','kin.js','relay.js','lure.js','showoff.js','bossrig.js','kingart.js','kingboss.js','kingfilm.js','harmony.js','thrill.js','burp.js','edge.js','skate.js','itemart.js','surprise.js','herolook.js','rides.js','turn.js','sit.js','suck.js','reach.js','leap.js','tiers.js', 'fly.js', 'feverball.js', 'breath.js', 'bossaim.js', 'spill.js','party.js','stars.js', 'stakes.js','journey.js','endtour.js','laws.js','core.js', 'manifest.webmanifest', 'privacy.html']) {
  if (fs.existsSync(path.join(root, f))) fs.copyFileSync(path.join(root, f), path.join(www, f));
}
for (const dir of ['icons', 'audio', 'vfx']) {
  const src = path.join(root, dir);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(www, dir), { recursive: true, filter: s => !s.includes(path.join('audio', 'inbox')) });
}
// 새 버전이 바로 보이게: 스크립트 주소에 빌드 번호를 붙이고, 열 때마다 version.json을 확인해 낡은 페이지면 한 번 새로 연다
{
  let id = String(Date.now());
  try { id = require('child_process').execSync('git rev-parse --short HEAD', { cwd: root }).toString().trim() + '-' + id.slice(-6); } catch (_) {}
  const ip = path.join(www, 'index.html');
  let html = fs.readFileSync(ip, 'utf8');
  html = html.replace(/<script src="([^"?]+\.js)"><\/script>/g, (m, f) => `<script src="${f}?v=${id}"></script>`);
  const guard = `<script>window.BUILD='${id}';addEventListener('pointerdown',function(){window.__touched=1;},true);addEventListener('keydown',function(){window.__touched=1;},true);(function(){try{if(location.protocol.indexOf('http')!==0)return;fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){if(!j||!j.v||j.v===window.BUILD)return;var k='wk.reload.'+j.v;if(sessionStorage.getItem(k))return;if(window.__touched)return;sessionStorage.setItem(k,'1');var u=new URL(location.href);u.searchParams.set('v',j.v);location.replace(u.toString());}).catch(function(){});}catch(e){}})();</script>`;
  html = html.replace('<head>', '<head>\n' + guard + '\n<meta http-equiv="Cache-Control" content="no-cache">');
  fs.writeFileSync(ip, html);
  fs.writeFileSync(path.join(www, 'version.json'), JSON.stringify({ v: id }));
  console.log('build', id);
}
console.log('Copied web game into ./www');
