// add_bgm_v3.js
// v3 = v2 + BGM institucional cinematográfica (sintetizada, 100% livre de direitos)
// Não re-renderiza o vídeo: pega reels_trabalhista_v2.mp4 e adiciona a trilha.

const { execSync, spawnSync } = require('child_process');
const path = require('path');
const fs   = require('fs');

const BASE   = __dirname;
const OUTPUT = path.join(BASE, 'output');
const AUDIO  = path.join(BASE, 'audio');
if (!fs.existsSync(AUDIO)) fs.mkdirSync(AUDIO);

function ffbin() {
  try {
    const r = spawnSync('where', ['ffmpeg'], { encoding: 'utf8' });
    const p = r.stdout?.split('\n')[0]?.trim();
    if (p && fs.existsSync(p)) return p;
  } catch {}
  return require('@ffmpeg-installer/ffmpeg').path;
}
const FF = ffbin();

const VIDEO_IN  = path.join(OUTPUT, 'reels_trabalhista_v2.mp4');
const BGM        = path.join(AUDIO, 'bgm_institucional_24s.mp3');
const VIDEO_OUT = path.join(OUTPUT, 'reels_trabalhista_v3.mp4');
const DUR = 24;

function run(cmd, label) {
  console.log(`\n▶ ${label}`);
  execSync(cmd, { stdio: 'inherit', cwd: BASE });
}

// ── BGM sintetizada: pad cinematográfico em Lá menor (sério/institucional) ──
// Acorde Am: A2=110, A3=220, C4=261.63, E4=329.63, A4=440 + sub A1=55
// LFO lento (0.25Hz) para shimmer suave. Padrão aevalsrc compatível com FFmpeg 2018.
function synthBGM() {
  if (fs.existsSync(BGM)) { console.log(`[OK] BGM já existe: ${path.basename(BGM)}`); return; }
  console.log('\n━━━ ETAPA 1: Sintetizando BGM institucional (Lá menor) ━━━');
  const expr =
    '(0.060*sin(2*PI*55*t)' +
    '+0.085*sin(2*PI*110*t)' +
    '+0.080*sin(2*PI*220*t)' +
    '+0.070*sin(2*PI*261.63*t)' +
    '+0.070*sin(2*PI*329.63*t)' +
    '+0.040*sin(2*PI*440*t))' +
    '*(1+0.06*sin(2*PI*0.25*t))';
  const cmd =
    `"${FF}" -y -f lavfi -i "aevalsrc=${expr}:s=44100:c=stereo:d=${DUR}" ` +
    `-af "afade=t=in:st=0:d=2.5,afade=t=out:st=${DUR - 3}:d=3,volume=2.4" ` +
    `-acodec libmp3lame -ar 44100 -ab 192k "${BGM}"`;
  execSync(cmd, { stdio: 'pipe' });
  console.log(`  ✓ BGM gerada: ${path.basename(BGM)} (${DUR}s, Lá menor, fade in/out)`);
}

function mux() {
  console.log('\n━━━ ETAPA 2: Mixando BGM no vídeo v2 → v3 ━━━');
  // Vídeo sem áudio + BGM. -shortest garante corte em 24s. Vídeo copiado (sem reencode).
  run(
    `"${FF}" -y -i "${VIDEO_IN}" -i "${BGM}" ` +
    `-map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "${VIDEO_OUT}"`,
    'FFmpeg mux: vídeo (copy) + BGM (aac)'
  );
}

function main() {
  console.log('🎵 Add BGM v3 — Reels Trabalhista');
  if (!fs.existsSync(VIDEO_IN)) throw new Error(`v2 não encontrado: ${VIDEO_IN}`);
  synthBGM();
  mux();
  const mb = (fs.statSync(VIDEO_OUT).size / 1024 / 1024).toFixed(1);
  console.log(`\n✅ Reel v3 com música finalizado! (${mb} MB)`);
  console.log(`📁 Output: output/reels_trabalhista_v3.mp4`);
}

main();
