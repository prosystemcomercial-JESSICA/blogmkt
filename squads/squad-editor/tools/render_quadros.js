// Renderiza quadro a quadro pela timeline `tl` (não perde quadro em desfoque e 3D, ao contrário do screencast do daphne.js).
// Uso: node tools/render_quadros.js <animacao.html> <saida.mp4> [audio_de_mixar_audio.mp3]
//      node tools/render_quadros.js <animacao.html> --prancha <saida.jpg> [passo_s]
const puppeteer = require('puppeteer');
const { spawn } = require('child_process');
const path = require('path');
const FPS = 30;
const [html, a2, a3, a4] = process.argv.slice(2);
const prancha = a2 === '--prancha';
const saida = prancha ? a3 : a2;
if (!html || !saida) { console.log('Uso: node tools/render_quadros.js <animacao.html> <saida.mp4> [audio.mp3]'); process.exit(2); }

(async () => {
  let browser, page;
  const abre = async () => {
    if (browser) await browser.close().catch(() => {});
    browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
    page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920 });
    await page.goto('file:///' + path.resolve(html).replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
    await page.waitForFunction(() => typeof tl !== 'undefined' && !!tl, { timeout: 20000 });
  };
  await abre();
  const dur = await page.evaluate(() => tl.duration());
  const passo = prancha ? parseFloat(a4 || '0.5') : 1 / FPS;
  const total = Math.floor(dur / passo);

  let args;
  if (prancha) {
    args = ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', `scale=240:-1,tile=8x${Math.ceil(total / 8)}`, '-frames:v', '1', saida];
  } else {
    args = ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-'];
    // JPEG vem em faixa cheia (bt601); o Instagram espera bt709 em faixa de TV, senão o azul muda de tom
    const cor = ['-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
    const video = [...cor, '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-t', String(total / FPS)];
    if (a3) args.push('-i', a3, '-map', '0:v', '-map', '1:a', '-af', 'apad', '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '192k');
    args.push(...video, saida);
  }
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const fim = new Promise((ok, erro) => { ff.on('error', erro); ff.on('close', c => c ? erro(new Error('ffmpeg saiu com ' + c)) : ok()); });
  for (let i = 0; i < total; i++) {
    if (i && i % 250 === 0) await abre(); // o navegador cai em vídeo longo se ficar aberto o tempo todo
    const foto = async () => {
      await page.evaluate(t => { tl.time(t); }, i * passo); // sem retornar tl: a timeline tem .then e travaria
      return page.screenshot({ type: 'jpeg', quality: 95 });
    };
    const img = await foto().catch(async e => { console.error(`quadro ${i}: ${e.message}; reabrindo`); await abre(); return foto(); });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await fim;
  await browser.close();
  console.log(`${saida}: ${total} quadros, ${dur.toFixed(2)}s`);
})().catch(e => { console.error(e); process.exit(1); });
