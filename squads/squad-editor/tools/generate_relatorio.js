const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.goto('file:///' + path.resolve(__dirname, 'squad_relatorio.html').replace(/\\/g, '/'), {
    waitUntil: 'networkidle0'
  });
  await new Promise(r => setTimeout(r, 3000)); // aguarda fontes
  await page.pdf({
    path: path.resolve(__dirname, 'squad_video_relatorio.pdf'),
    format: 'A4',
    printBackground: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' }
  });
  await browser.close();
  console.log('PDF gerado: squad_video_relatorio.pdf');
})();
