// Renderiza quadro a quadro pela timeline `tl` (não perde quadro em desfoque e 3D, ao contrário do screencast do daphne.js).
// Uso: node tools/render_quadros.js <animacao.html> <saida.mp4> [mapa_audio.json]
//      node tools/render_quadros.js <animacao.html> --prancha <saida.jpg> [passo_s]
// mapa_audio.json: { "voz": "a.mp3", "sfx": [{ "file": "b.ogg", "t": 1.2, "db": -14, "dur": 0.6 }] }, caminhos relativos ao mapa.
const puppeteer = require('puppeteer');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const FPS = 30;
const [html, a2, a3, a4] = process.argv.slice(2);
const prancha = a2 === '--prancha';
const saida = prancha ? a3 : a2;
if (!html || !saida) { console.log('Uso: node tools/render_quadros.js <animacao.html> <saida.mp4> [mapa_audio.json]'); process.exit(2); }

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920 });
  await page.goto('file:///' + path.resolve(html).replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitForFunction(() => typeof tl !== 'undefined' && tl, { timeout: 20000 });
  const dur = await page.evaluate(() => tl.duration());
  const passo = prancha ? parseFloat(a4 || '0.5') : 1 / FPS;
  const total = Math.floor(dur / passo);

  let args;
  if (prancha) {
    args = ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', `scale=240:-1,tile=8x${Math.ceil(total / 8)}`, '-frames:v', '1', saida];
  } else {
    args = ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-'];
    const video = ['-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-t', String(total / FPS)];
    if (a3) {
      const mapa = JSON.parse(fs.readFileSync(a3, 'utf8')), base = path.dirname(path.resolve(a3));
      const faixas = [{ file: mapa.voz, t: 0, db: 0 }, ...(mapa.sfx || [])];
      faixas.forEach(f => args.push('-i', path.resolve(base, f.file)));
      const fmt = 'aformat=sample_rates=48000:channel_layouts=stereo';
      const f = faixas.map((x, i) => `[${i + 1}:a]${fmt}${x.dur ? `,atrim=0:${x.dur},afade=t=out:st=${x.dur * 0.7}:d=${x.dur * 0.3}` : ''},volume=${x.db}dB,adelay=${Math.round(x.t * 1000)}:all=1[a${i}]`);
      f.push(faixas.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${faixas.length}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,apad,${fmt}[a]`);
      args.push('-filter_complex', f.join(';'), '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k');
    }
    args.push(...video, saida);
  }
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok, erro) => { ff.on('error', erro); ff.on('close', c => c ? erro(new Error('ffmpeg saiu com ' + c)) : ok()); });
  for (let i = 0; i < total; i++) {
    await page.evaluate(t => tl.time(t), i * passo);
    const img = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await fim;
  await browser.close();
  console.log(`${saida}: ${total} quadros, ${dur.toFixed(2)}s`);
})().catch(e => { console.error(e); process.exit(1); });
