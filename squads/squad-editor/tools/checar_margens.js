// Confere uma animação HTML antes do render: zona segura e tamanho mínimo de texto (docs/regras-producao-reels.md).
// Uso: node tools/checar_margens.js <animacao.html> [duracao_s] [--zona reels|story|ads]
// A animação precisa expor a timeline GSAP como `tl`. Decoração que pode vazar leva a classe `deco`;
// texto de tela de sistema (textura) leva `data-textura`.
const puppeteer = require('puppeteer');
const path = require('path');

const ZONAS = {
  reels: { x0: 120, x1: 940, y0: 220, y1: 1440 },
  story: { x0: 120, x1: 960, y0: 250, y1: 1500 },
  ads:   { x0: 65,  x1: 1015, y0: 269, y1: 1248 },
};
const MIN_FONT = 45;

const args = process.argv.slice(2);
const html = args.find(a => a.endsWith('.html'));
const dur = parseFloat(args.find(a => /^\d+(\.\d+)?$/.test(a)) || '0');
const zi = args.indexOf('--zona');
const zona = ZONAS[zi >= 0 ? args[zi + 1] : 'reels'];
if (!html || !zona) { console.log('Uso: node tools/checar_margens.js <animacao.html> [duracao_s] [--zona reels|story|ads]'); process.exit(2); }

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920 });
  await page.goto('file:///' + path.resolve(html).replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => typeof tl !== 'undefined' && !!tl, { timeout: 20000 });
  const total = dur || await page.evaluate(() => (typeof tl !== 'undefined' ? tl.duration() : 0));
  if (!(total > 0)) throw new Error('Timeline `tl` vazia: nada foi conferido.');
  await page.evaluate(() => { if (typeof tl !== 'undefined') tl.pause(); gsap.globalTimeline.pause(); });

  const falhas = new Map();
  for (let t = 0; t <= total; t += 0.25) {
    const achados = await page.evaluate((t, z, MIN) => {
      if (typeof tl !== 'undefined') tl.time(t);
      gsap.globalTimeline.time(t);
      const out = [];
      const visivel = el => {
        let o = 1;
        for (let e = el; e && e !== document.body; e = e.parentElement) {
          const cs = getComputedStyle(e);
          if (cs.display === 'none' || cs.visibility === 'hidden') return false;
          o *= parseFloat(cs.opacity);
        }
        return o > 0.15;
      };
      for (const el of document.body.querySelectorAll('*')) {
        if (el.closest('.deco, script, style, #blur-overlay')) continue;
        const temTexto = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
        if (!temTexto && !el.hasAttribute('data-check')) continue;
        if (!visivel(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        const nome = el.id ? '#' + el.id : (el.textContent.trim().slice(0, 30) || el.tagName);
        const fora = [];
        if (r.left < z.x0 - 1) fora.push(`esquerda ${Math.round(r.left)}`);
        if (r.right > z.x1 + 1) fora.push(`direita ${Math.round(r.right)}`);
        if (r.top < z.y0 - 1) fora.push(`topo ${Math.round(r.top)}`);
        if (r.bottom > z.y1 + 1) fora.push(`base ${Math.round(r.bottom)}`);
        if (fora.length) out.push({ nome, tipo: 'fora da zona', det: fora.join(', ') });
        if (temTexto && !el.closest('[data-textura]')) {
          const fs = parseFloat(getComputedStyle(el).fontSize);
          const escala = el.offsetWidth ? r.width / el.offsetWidth : 1;
          const efetivo = Math.round(fs * escala);
          if (efetivo < MIN) out.push({ nome, tipo: 'texto pequeno', det: `${efetivo}px` });
        }
      }
      return out;
    }, t, zona, MIN_FONT);
    for (const a of achados) {
      const k = a.nome + '|' + a.tipo;
      if (!falhas.has(k)) falhas.set(k, { ...a, t: t.toFixed(2) });
    }
  }
  await browser.close();

  if (!falhas.size) { console.log(`OK: nada fora da zona nem abaixo de ${MIN_FONT}px em ${total.toFixed(1)}s.`); return; }
  console.log(`${falhas.size} problema(s):`);
  for (const f of falhas.values()) console.log(`  ${f.t}s  ${f.tipo.padEnd(14)} ${f.nome}  (${f.det})`);
  process.exit(1);
})().catch(e => { console.error(e); process.exit(2); });
