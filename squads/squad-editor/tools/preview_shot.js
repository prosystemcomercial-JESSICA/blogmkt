const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  const target = process.argv[2] || 'anim_01_botao.html';
  const outName = target.replace('.html', '_preview.jpg');
  const filePath = path.resolve(__dirname, target);
  const fileUrl = 'file:///' + filePath.split('\\').join('/');
  await page.goto(fileUrl, { waitUntil: 'networkidle0', timeout: 15000 });
  await new Promise(r => setTimeout(r, 3500));
  await page.screenshot({ path: path.resolve(__dirname, outName), type: 'jpeg', quality: 90 });
  console.log('Screenshot salvo: ' + outName);
  await browser.close();
})();
