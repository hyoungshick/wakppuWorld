// 울림 검사: 월드마다 효과음에 얹히는 공간감이 원래 소리보다 13dB 이상 작고 꼬리가 0.25초 넘게 늘어지지 않는지,
// 울림은 큰 소리(room)에만 걸리고 구르기, 발소리, 목소리가 쓰는 sfx에는 걸리지 않는지 잰다.  사용법: node tools/qa/sim/reverb.js
const http = require('http'), fs = require('fs'), path = require('path'); const R = path.join(__dirname, '..', '..', '..');
let pw; try { pw = require('playwright'); } catch (_) { pw = require('/opt/npm-tools/node_modules/playwright'); }
const T = { '.html': 'text/html', '.js': 'text/javascript' };
const s = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
s.listen(0, async () => {
  const b = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }); const bad = [];
  try {
    const p = await b.newPage(); p.on('pageerror', e => bad.push('error ' + e.message));
    await p.goto('http://localhost:' + s.address().port + '/index.html?unlock=1'); await p.waitForTimeout(1200); await p.mouse.click(300, 200); await p.waitForTimeout(600);
    bad.push(...await p.evaluate(async () => {
      audioInit(); const out = [], m = await (await fetch('audio/manifest.json')).json();
      startLevel('s31'); const base = sfx; let small, big, nest; sndAt(cam.x, () => { small = sfx; }); sndAt(cam.x, () => { big = sfx; sndAt(cam.x, () => { nest = sfx; }); }, true);
      if (sfx !== base) out.push('sndAt did not restore the bus'); if (SPC.room.includes(small)) out.push('small sounds go to the room'); if (!SPC.room.includes(big) || !SPC.room.includes(nest)) out.push('big sounds miss the room');
      const render = async (buf, w, wet) => { const o = new OfflineAudioContext(2, AC.sampleRate * 4, AC.sampleRate), q = o.createBufferSource(); q.buffer = buf; 
        if (wet) { const f = o.createBiquadFilter(), c = o.createConvolver(), g = o.createGain(); f.type = 'highpass'; f.frequency.value = 260; c.buffer = roomIR(w); g.gain.value = ROOM[w][1]; q.connect(f).connect(c).connect(g).connect(o.destination); } else q.connect(o.destination);
        q.start(); return (await o.startRendering()).getChannelData(0); };
      const E = a => a.reduce((q, v) => q + v * v, 0), W = 480;
      const end = a => { const e = []; for (let i = 0; i + W < a.length; i += W) e.push(E(a.subarray(i, i + W))); const pk = Math.max(...e); let l = 0; e.forEach((q, i) => { if (q > pk * 1e-3) l = i; }); return l * W / AC.sampleRate; };
      for (const k of ['fx_pop', 'fx_crack0', 'fx_burst']) { if (!m.sounds[k]) { out.push('missing ' + k); continue; }
        const buf = await AC.decodeAudioData(await (await fetch('audio/' + m.sounds[k].files[0])).arrayBuffer());
        for (const w in ROOM) { const d = await render(buf, w, 0), x = await render(buf, w, 1), db = 10 * Math.log10(E(x) / E(d)), tail = end(d.map((v, i) => v + x[i])) - end(d);
          if (db > -13) out.push(k + ' world ' + w + ' room ' + db.toFixed(1) + ' dB'); if (tail > 0.25) out.push(k + ' world ' + w + ' tail ' + tail.toFixed(2) + ' s'); } }
      return out; }));
  } catch (e) { bad.push(String(e)); }
  await b.close(); s.close(); console.log(bad.length ? 'REVERB FAIL ' + bad.join(' | ') : 'REVERB OK');
});
