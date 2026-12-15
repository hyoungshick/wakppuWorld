// Copy the web game into ./www for the Capacitor Android build and the GitHub Pages site.
// Raw Gemini deliveries in audio/inbox stay out of both.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const www = path.join(root, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });
for (const f of ['index.html', 'world.js', 'setpieces.js', 'stages.js', 'comps.js', 'crumble.js', 'foes.js', 'play.js', 'tutorial.js', 'art.js', 'narr.js', 'book.js', 'waxkinds.js', 'ghost.js', 'village.js', 'polish.js', 'worldmap.js', 'look.js', 'gamepad.js', 'storytone.js','speed.js','trueend.js','chars.js','monsters.js','bossrun.js','bossparts.js','playlog.js','assist.js','worldtune.js','friends.js','intro.js','msgui.js','feel.js','bonus.js','life.js','stage11.js','stage12.js','pits.js','lines.js','powerups.js','rules.js','chasefx.js','texts.js','padctl.js','finale.js','bounce.js','bossui.js','musiclayer.js','chasecam.js', 'danger.js', 'finish.js', 'langpick.js', 'manifest.webmanifest', 'privacy.html']) {
  if (fs.existsSync(path.join(root, f))) fs.copyFileSync(path.join(root, f), path.join(www, f));
}
for (const dir of ['icons', 'audio']) {
  const src = path.join(root, dir);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(www, dir), { recursive: true, filter: s => !s.includes(path.join('audio', 'inbox')) });
}
console.log('Copied web game into ./www');
