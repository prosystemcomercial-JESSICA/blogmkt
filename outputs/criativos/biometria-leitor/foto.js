// Fotografa a cena 3D do leitor: node outputs/criativos/biometria-leitor/foto.js <saida.jpg>
const path = require('path');
const puppeteer = require(require.resolve('puppeteer', { paths: [path.resolve(__dirname, '../../../squads/squad-editor/tools')] }));
(async () => {
  const b = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1600, height: 1200 });
  await p.goto('file:///' + path.resolve(__dirname, 'leitor.html').replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await p.waitForFunction(() => window.PRONTO);
  await p.screenshot({ path: path.resolve(process.argv[2]), type: 'jpeg', quality: 92 });
  await b.close();
})();
