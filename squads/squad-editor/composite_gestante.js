// composite_gestante.js — padrão v2, 7 cenas, 33s (pedido: pelo menos 30s)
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
function run(cmd, label) { console.log(`\n▶ ${label}`); execSync(cmd, { stdio: 'inherit', cwd: BASE }); }

// 7 cenas: s1=5 s2=5 s3=5 s4=4 s5=6 s6=4 s7=4 → 33s
const CLIPS = [
  { file: path.join(ASSETS, 'bg_gest_s1_preocupada.mp4'), dur: 5 },
  { file: path.join(ASSETS, 'bg_gest_s2_trabalho.mp4'),   dur: 5 },
  { file: path.join(ASSETS, 'bg_gest_s3_barriga.mp4'),    dur: 5 },
  { file: path.join(ASSETS, 'bg_gest_s4_empresa.mp4'),    dur: 4 },
  { file: path.join(ASSETS, 'bg_gest_s5_direitos.mp4'),   dur: 6 },
  { file: path.join(ASSETS, 'bg_gest_s6_documentos.mp4'), dur: 4 },
  { file: path.join(ASSETS, 'bg_gest_s7_justica.mp4'),    dur: 4 },
];
const TOTAL_DUR = CLIPS.reduce((s, c) => s + c.dur, 0);

const TEMPLATE_HTML = path.join(BASE, 'animacoes', 'anim_reels_gestante.html');
const FINAL_HTML    = path.join(BASE, 'animacoes', 'anim_reels_gestante_render.html');
const LOGO_PNG      = path.join(BASE, 'logo', 'logo_400.png');
const PEXELS_BG     = path.join(BASE, 'pexels_bg_gest.mp4');
const TEXT_MOTION   = path.join(BASE, 'anim_reels_gestante_render.mp4');
const FINAL_OUTPUT  = path.join(OUTPUT, 'reels_gestante_v1.mp4');

function buildHtmlWithLogo() {
  console.log('\n━━━ ETAPA 0: Injetando logo (base64) ━━━');
  const b64 = fs.readFileSync(LOGO_PNG).toString('base64');
  let html  = fs.readFileSync(TEMPLATE_HTML, 'utf8');
  html = html.replace('__LOGO_DATA__', `data:image/png;base64,${b64}`);
  fs.writeFileSync(FINAL_HTML, html, 'utf8');
  console.log(`  ✓ Logo embutida (${Math.round(b64.length / 1024)} KB)`);
}

async function main() {
  console.log(`🎬 Composite — Gestante | 1080×1920 | ${TOTAL_DUR}s | 7 cenas\n`);
  buildHtmlWithLogo();

  console.log('\n━━━ ETAPA 1: Fundo Pexels ━━━');
  const inputs  = CLIPS.map(c => `-i "${c.file}"`).join(' ');
  const filters = CLIPS.map((c, i) =>
    `[${i}:v]trim=duration=${c.dur},setpts=PTS-STARTPTS,` +
    `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920[v${i}]`).join(';');
  const concat  = CLIPS.map((_, i) => `[v${i}]`).join('') +
                  `concat=n=${CLIPS.length}:v=1:a=0,eq=brightness=-0.30,format=yuv420p[bg]`;
  run(`"${FF}" -y ${inputs} -filter_complex "${filters};${concat}" ` +
      `-map "[bg]" -c:v libx264 -crf 20 -pix_fmt yuv420p -vsync vfr "${PEXELS_BG}"`,
      'Concat + escala + escurece (7 clips)');

  console.log('\n━━━ ETAPA 2: Motion HTML → MP4 ━━━');
  run(`node "${path.join(BASE, 'daphne.js')}" "animacoes/anim_reels_gestante_render.html" ${TOTAL_DUR}`,
      'Puppeteer → texto motion');

  console.log('\n━━━ ETAPA 3: Composição (colorkey + overlay) ━━━');
  run(`"${FF}" -y -i "${PEXELS_BG}" -i "${TEXT_MOTION}" ` +
      `-filter_complex "[0:v]format=yuv420p[bg];` +
      `[1:v]colorkey=0x000000:0.12:0.05,format=yuva420p[txt];` +
      `[bg][txt]overlay=0:0:format=auto,format=yuv420p[v]" ` +
      `-map "[v]" -c:v libx264 -crf 18 -pix_fmt yuv420p "${FINAL_OUTPUT}"`,
      'Colorkey + overlay → MP4 final');

  console.log('\n🧹 Limpando temporários...');
  [PEXELS_BG, TEXT_MOTION, FINAL_HTML].forEach(f => { if (fs.existsSync(f)) { fs.unlinkSync(f); console.log(`  ✓ ${path.basename(f)}`); } });
  const fr = path.join(BASE, 'frames'); if (fs.existsSync(fr)) { fs.rmSync(fr, { recursive: true }); }

  console.log(`\n✅ Reel da gestante finalizado!`);
  console.log(`📁 output/reels_gestante_v1.mp4 (${TOTAL_DUR}s)`);
}
main().catch(e => { console.error('\n❌', e.message); process.exit(1); });
