// get_assets_reels_trabalhista.js
// Downloads Pexels background videos for the "Direito Trabalhista - Jogo Brasil" reel
// Run from local temp if squad is on a network drive:
//   $tmp = "$env:LOCALAPPDATA\Temp\squad-editor-node"
//   Copy-Item ".\get_assets_reels_trabalhista.js",".\\.env" "$tmp\" -Force
//   cd $tmp && node get_assets_reels_trabalhista.js

const https = require('https');
const fs    = require('fs');
const path  = require('path');

// Read .env manually (no dotenv dependency needed)
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) throw new Error('.env not found — add PEXELS_API_KEY');
  return fs.readFileSync(envPath, 'utf8')
    .split('\n')
    .reduce((acc, line) => {
      const [k, ...v] = line.split('=');
      if (k && v.length) acc[k.trim()] = v.join('=').trim();
      return acc;
    }, {});
}

const env    = loadEnv();
const KEY    = env.PEXELS_API_KEY;
const ASSETS = path.join(__dirname, 'assets');
if (!fs.existsSync(ASSETS)) fs.mkdirSync(ASSETS);

function pexelsGet(endpoint) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.pexels.com',
      path: endpoint,
      headers: { Authorization: KEY }
    };
    https.get(options, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest)) { console.log(`  ✓ já existe: ${path.basename(dest)}`); return resolve(); }
    const file = fs.createWriteStream(dest);
    https.get(url, res => {
      if (res.statusCode === 302 || res.statusCode === 301) {
        file.close();
        return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
      }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', err => { fs.unlink(dest, () => {}); reject(err); });
  });
}

function bestVideo(videos, orientation = 'portrait') {
  const filtered = videos.filter(v => v.width < v.height); // portrait only
  const sorted = filtered.sort((a, b) => {
    const qa = (a.width >= 1080 ? 2 : 1);
    const qb = (b.width >= 1080 ? 2 : 1);
    return qb - qa;
  });
  return sorted[0] || videos[0];
}

async function fetchVideo(query, filename) {
  console.log(`\n🔍 Buscando: "${query}"`);
  const data = await pexelsGet(`/videos/search?query=${encodeURIComponent(query)}&per_page=5&orientation=portrait`);
  if (!data.videos || data.videos.length === 0) {
    console.log(`  ⚠ Nenhum vídeo encontrado para "${query}"`);
    return;
  }
  const video = bestVideo(data.videos);
  const files = video.video_files.filter(f => f.file_type === 'video/mp4');
  const best  = files.sort((a, b) => b.width - a.width)[0];
  const dest  = path.join(ASSETS, `${filename}.mp4`);
  console.log(`  ↓ Baixando ${best.width}x${best.height}: ${filename}.mp4`);
  await downloadFile(best.link, dest);
  console.log(`  ✓ Salvo em assets/${filename}.mp4`);
}

async function main() {
  console.log('🎬 Squad Editor — Pexels Asset Download');
  console.log('📁 Projeto: reels_trabalhista\n');

  await fetchVideo('soccer fans watching game crowd stadium',     'bg_trab_s1_jogo');
  await fetchVideo('office worker desk serious professional',     'bg_trab_s2_trabalho');
  await fetchVideo('paycheck salary money payment finance',       'bg_trab_s3_salario');
  await fetchVideo('business meeting handshake agreement office', 'bg_trab_s4_acordo');
  await fetchVideo('scales justice law books gavel courtroom',    'bg_trab_s5_justica');

  console.log('\n✅ Download concluído! Assets salvos em: assets/');
  console.log('Próximo passo: Velma cria o HTML da animação.');
}

main().catch(err => { console.error('❌ Erro:', err.message); process.exit(1); });
