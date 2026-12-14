const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });

  const file = process.argv[2] || 'anim_13_expx_kinetic.html';
  const fileUrl = 'file:///' + path.resolve(__dirname, file).split('\\').join('/');
  await page.goto(fileUrl, { waitUntil: 'networkidle0', timeout: 20000 });

  // Captura em t=7s (S2 completa)
  await new Promise(r => setTimeout(r, 7000));
  await page.screenshot({ path: path.resolve(__dirname, 's2_check.jpg'), type: 'jpeg', quality: 90 });
  console.log('S2 capturada (t=7s)');

  // Captura em t=15s (S4 completa)
  await new Promise(r => setTimeout(r, 8000));
  await page.screenshot({ path: path.resolve(__dirname, 's4_check.jpg'), type: 'jpeg', quality: 90 });
  console.log('S4 capturada (t=15s)');

  // Captura em t=21s (S5 completa)
  await new Promise(r => setTimeout(r, 6000));
  await page.screenshot({ path: path.resolve(__dirname, 's5_check.jpg'), type: 'jpeg', quality: 90 });
  console.log('S5 capturada (t=21s)');

  await browser.close();
})();
