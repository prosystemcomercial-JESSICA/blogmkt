// Fotografa quadros soltos: node _motor/quadro.js <pasta> <saida.jpg> t1 t2 ... (lado a lado, 540 px cada)
const puppeteer = require(require.resolve('puppeteer', { paths: [require('path').resolve(__dirname, '../../../../../squads/squad-editor/tools')] }));
const path = require('path'), { execFileSync } = require('child_process'), fs = require('fs'), os = require('os');
const [pasta, saida, ...ts] = process.argv.slice(2);
(async () => {
  const b = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] }), p = await b.newPage();
  await p.setViewport({ width: 1080, height: 1920 });
  await p.goto('file:///' + path.resolve(pasta, 'animacao.html').replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await p.waitForFunction(() => window.PRONTO);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'q')), arqs = [];
  for (const t of ts) { await p.evaluate(t => { tl.time(+t); }, t); const f = path.join(tmp, t + '.png'); await p.screenshot({ path: f }); arqs.push(f); }
  await b.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...arqs.flatMap(f => ['-i', f]), '-filter_complex', arqs.map((_, i) => `[${i}]scale=540:-1[v${i}]`).join(';') + ';' + arqs.map((_, i) => `[v${i}]`).join('') + (arqs.length > 1 ? `hstack=${arqs.length}` : 'null'), saida]);
})();
