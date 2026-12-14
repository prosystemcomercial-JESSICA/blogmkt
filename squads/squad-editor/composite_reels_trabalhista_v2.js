// composite_reels_trabalhista_v2.js
// v2: mais tempo de leitura por cena + logo original na cena 5 (injetada como base64)
// Mesmos vídeos, mesmos textos da v1 — apenas timing e a logo mudam.

const { execSync, spawnSync } = require('child_process');
const path = require('path');
const fs   = require('fs');

const BASE   = __dirname;
const ASSETS = path.join(BASE, 'assets');
const OUTPUT = path.join(BASE, 'output');
if (!fs.existsSync(OUTPUT)) fs.mkdirSync(OUTPUT);

function ffbin() {
  try {
    const r = spawnSync('where', ['ffmpeg'], { encoding: 'utf8' });
    const p = r.stdout?.split('\n')[0]?.trim();
    if (p && fs.existsSync(p)) return p;
  } catch {}
  return require('@ffmpeg-installer/ffmpeg').path;
}
const FF = ffbin();

function run(cmd, label) {
  console.log(`\n▶ ${label}`);
  execSync(cmd, { stdio: 'inherit', cwd: BASE });
}

// Durações por cena (v2 — mais respiro). Soma = 24s. Limite do clip s4 = 6.4s.
const CLIPS = [
  { file: path.join(ASSETS, 'bg_trab_s1_jogo.mp4'),     dur: 4 },
  { file: path.join(ASSETS, 'bg_trab_s2_trabalho.mp4'), dur: 5 },
  { file: path.join(ASSETS, 'bg_trab_s3_salario.mp4'),  dur: 5 },
  { file: path.join(ASSETS, 'bg_trab_s4_acordo.mp4'),   dur: 6 },
  { file: path.join(ASSETS, 'bg_trab_s5_justica.mp4'),  dur: 4 },
];
const TOTAL_DUR = CLIPS.reduce((s, c) => s + c.dur, 0); // 24s

const TEMPLATE_HTML  = path.join(BASE, 'animacoes', 'anim_reels_trabalhista_v2.html');
const FINAL_HTML     = path.join(BASE, 'animacoes', 'anim_reels_trabalhista_v2_render.html');
const LOGO_PNG       = path.join(BASE, 'logo', 'logo_400.png');
const PEXELS_BG      = path.join(BASE, 'pexels_bg_24s.mp4');
const TEXT_MOTION    = path.join(BASE, 'anim_reels_trabalhista_v2_render.mp4');
const FINAL_OUTPUT   = path.join(OUTPUT, 'reels_trabalhista_v2.mp4');

function buildHtmlWithLogo() {
  console.log('\n━━━ ETAPA 0: Injetando logo original (base64) no HTML ━━━');
  const b64  = fs.readFileSync(LOGO_PNG).toString('base64');
  const data = `data:image/png;base64,${b64}`;
  let html   = fs.readFileSync(TEMPLATE_HTML, 'utf8');
  html = html.replace('__LOGO_DATA__', data);
  fs.writeFileSync(FINAL_HTML, html, 'utf8');
  console.log(`  ✓ Logo embutida (${Math.round(b64.length / 1024)} KB base64) → ${path.basename(FINAL_HTML)}`);
}

async function main() {
  console.log('🎬 Composite Pipeline v2 — Reels Trabalhista');
  console.log(`📐 1080×1920 | ⏱ ${TOTAL_DUR}s (mais tempo de leitura) | 🏷 logo original\n`);

  buildHtmlWithLogo();

  // ── ETAPA 1: FUNDO PEXELS (idêntico à v1, só durações maiores) ──
  console.log('\n━━━ ETAPA 1: Preparando fundo Pexels ━━━');
  const inputs  = CLIPS.map(c => `-i "${c.file}"`).join(' ');
  const filters = CLIPS.map((c, i) =>
    `[${i}:v]trim=duration=${c.dur},setpts=PTS-STARTPTS,` +
    `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920[v${i}]`
  ).join(';');
  const concat  = CLIPS.map((_, i) => `[v${i}]`).join('') +
                  `concat=n=${CLIPS.length}:v=1:a=0,eq=brightness=-0.30,format=yuv420p[bg]`;
  run(
    `"${FF}" -y ${inputs} -filter_complex "${filters};${concat}" ` +
    `-map "[bg]" -c:v libx264 -crf 20 -pix_fmt yuv420p -vsync vfr "${PEXELS_BG}"`,
    'Concatando + escalando + escurecendo clips Pexels'
  );

  // ── ETAPA 2: MOTION HTML → MP4 ──
  console.log('\n━━━ ETAPA 2: Renderizando animação HTML (v2) ━━━');
  run(
    `node "${path.join(BASE, 'daphne.js')}" "animacoes/anim_reels_trabalhista_v2_render.html" ${TOTAL_DUR}`,
    'Puppeteer CDP Screencast → texto motion'
  );

  // ── ETAPA 3: COMPOSIÇÃO COLORKEY + OVERLAY (idêntico à v1) ──
  console.log('\n━━━ ETAPA 3: Composição final (colorkey + overlay) ━━━');
  run(
    `"${FF}" -y -i "${PEXELS_BG}" -i "${TEXT_MOTION}" ` +
    `-filter_complex "` +
      `[0:v]format=yuv420p[bg];` +
      `[1:v]colorkey=0x000000:0.12:0.05,format=yuva420p[txt];` +
      `[bg][txt]overlay=0:0:format=auto,format=yuv420p[v]"` +
    ` -map "[v]" -c:v libx264 -crf 18 -pix_fmt yuv420p "${FINAL_OUTPUT}"`,
    'Colorkey + overlay → MP4 final'
  );

  // ── LIMPEZA ──
  console.log('\n🧹 Limpando arquivos temporários...');
  [PEXELS_BG, TEXT_MOTION, FINAL_HTML].forEach(f => {
    if (fs.existsSync(f)) { fs.unlinkSync(f); console.log(`  ✓ removido: ${path.basename(f)}`); }
  });
  const framesDir = path.join(BASE, 'frames');
  if (fs.existsSync(framesDir)) { fs.rmSync(framesDir, { recursive: true }); console.log('  ✓ pasta frames/ removida'); }

  console.log(`\n✅ Reel v2 finalizado!`);
  console.log(`📁 Output: output/reels_trabalhista_v2.mp4`);
}

main().catch(err => { console.error('\n❌ Erro:', err.message); process.exit(1); });
