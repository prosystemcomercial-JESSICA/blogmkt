// composite_reels_trabalhista.js
// Pipeline 2 etapas (padrão squad-editor para Pexels + Puppeteer):
//   Etapa 1: Prepara fundo Pexels (concat 5 clips + escurece)
//   Etapa 2: Roda daphne.js → texto em motion sobre preto
//   Etapa 3: Screen blend → composição final em MP4

const { execSync, spawnSync } = require('child_process');
const path = require('path');
const fs   = require('fs');

const BASE   = __dirname;
const ASSETS = path.join(BASE, 'assets');
const OUTPUT = path.join(BASE, 'output');
if (!fs.existsSync(OUTPUT)) fs.mkdirSync(OUTPUT);

// Usa ffmpeg global do sistema (mesmo padrão do daphne.js)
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
  console.log(`  $ ${cmd.slice(0, 120)}...`);
  execSync(cmd, { stdio: 'inherit', cwd: BASE });
}

// Clips e durações de cada cena (deve somar 18s)
const CLIPS = [
  { file: path.join(ASSETS, 'bg_trab_s1_jogo.mp4'),     dur: 3 },
  { file: path.join(ASSETS, 'bg_trab_s2_trabalho.mp4'), dur: 4 },
  { file: path.join(ASSETS, 'bg_trab_s3_salario.mp4'),  dur: 4 },
  { file: path.join(ASSETS, 'bg_trab_s4_acordo.mp4'),   dur: 4 },
  { file: path.join(ASSETS, 'bg_trab_s5_justica.mp4'),  dur: 3 },
];
const TOTAL_DUR = CLIPS.reduce((s, c) => s + c.dur, 0); // 18s

const PEXELS_BG      = path.join(BASE, 'pexels_bg_18s.mp4');
const TEXT_MOTION    = path.join(BASE, 'anim_reels_trabalhista.mp4');
const FINAL_OUTPUT   = path.join(OUTPUT, 'reels_trabalhista_v1.mp4');

async function main() {
  console.log('🎬 Composite Pipeline — Reels Trabalhista');
  console.log(`📐 Formato: 1080×1920 | ⏱ Duração: ${TOTAL_DUR}s\n`);

  // ── ETAPA 1: FUNDO PEXELS ─────────────────────────────
  console.log('━━━ ETAPA 1: Preparando fundo Pexels ━━━');

  const inputs  = CLIPS.map(c => `-i "${c.file}"`).join(' ');
  const filters = CLIPS.map((c, i) =>
    `[${i}:v]trim=duration=${c.dur},setpts=PTS-STARTPTS,` +
    `scale=1080:1920:force_original_aspect_ratio=increase,` +
    `crop=1080:1920[v${i}]`
  ).join(';');
  const concat  = CLIPS.map((_, i) => `[v${i}]`).join('') +
                  `concat=n=${CLIPS.length}:v=1:a=0,` +
                  // Escurece para o texto se destacar (eq brightness) + format explícito (corrige magenta)
                  `eq=brightness=-0.30,format=yuv420p[bg]`;

  run(
    `"${FF}" -y ${inputs} -filter_complex "${filters};${concat}" ` +
    `-map "[bg]" -c:v libx264 -crf 20 -pix_fmt yuv420p -vsync vfr "${PEXELS_BG}"`,
    'Concatando + escalando + escurecendo clips Pexels'
  );

  // ── ETAPA 2: MOTION HTML → MP4 ───────────────────────
  console.log('\n━━━ ETAPA 2: Renderizando animação HTML ━━━');
  run(
    `node "${path.join(BASE, 'daphne.js')}" ` +
    `"animacoes/anim_reels_trabalhista.html" ${TOTAL_DUR}`,
    'Puppeteer CDP Screencast → anim_reels_trabalhista.mp4'
  );

  // ── ETAPA 3: COMPOSIÇÃO COLORKEY + OVERLAY ───────────
  console.log('\n━━━ ETAPA 3: Composição final (colorkey + overlay) ━━━');
  // colorkey remove o preto puro do texto motion → texto fica transparente onde é preto
  // overlay sobrepõe o texto OPACO (branco/dourado nítido) sobre o fundo Pexels
  run(
    `"${FF}" -y -i "${PEXELS_BG}" -i "${TEXT_MOTION}" ` +
    `-filter_complex "` +
      `[0:v]format=yuv420p[bg];` +
      `[1:v]colorkey=0x000000:0.12:0.05,format=yuva420p[txt];` +
      `[bg][txt]overlay=0:0:format=auto,format=yuv420p[v]"` +
    ` -map "[v]" -c:v libx264 -crf 18 -pix_fmt yuv420p "${FINAL_OUTPUT}"`,
    'Colorkey + overlay: texto motion nítido sobre fundo Pexels → MP4 final'
  );

  // ── LIMPEZA ───────────────────────────────────────────
  console.log('\n🧹 Limpando arquivos temporários...');
  [PEXELS_BG, TEXT_MOTION].forEach(f => {
    if (fs.existsSync(f)) { fs.unlinkSync(f); console.log(`  ✓ removido: ${path.basename(f)}`); }
  });
  const framesDir = path.join(BASE, 'frames');
  if (fs.existsSync(framesDir)) { fs.rmSync(framesDir, { recursive: true }); console.log('  ✓ pasta frames/ removida'); }

  console.log(`\n✅ Reel finalizado!`);
  console.log(`📁 Output: output/reels_trabalhista_v1.mp4`);
  console.log('\nPróximo passo: revisar o MP4 e aprovar ou refazer.');
}

main().catch(err => {
  console.error('\n❌ Erro no pipeline:', err.message);
  process.exit(1);
});
