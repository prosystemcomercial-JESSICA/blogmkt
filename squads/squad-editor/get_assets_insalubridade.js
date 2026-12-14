// get_assets_insalubridade.js
// Baixa fundos Pexels para o reel de insalubridade. Referências de trabalho insalubre.
// Baixa 3 candidatos por cena para inspeção visual (evitar conteúdo estrangeiro).

const https = require('https');
const fs    = require('fs');
const path  = require('path');

function loadEnv() {
  return fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split('\n').reduce((acc, line) => {
    const [k, ...v] = line.split('='); if (k && v.length) acc[k.trim()] = v.join('=').trim(); return acc;
  }, {});
}
const KEY  = loadEnv().PEXELS_API_KEY;
const CAND = path.join(__dirname, 'candidates_insal');
if (!fs.existsSync(CAND)) fs.mkdirSync(CAND);

function pexelsGet(ep) {
  return new Promise((res, rej) => https.get({ hostname: 'api.pexels.com', path: ep, headers: { Authorization: KEY } },
    r => { let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d))); }).on('error', rej));
}
function dl(url, dest) {
  return new Promise((res, rej) => { const f = fs.createWriteStream(dest);
    https.get(url, r => { if (r.statusCode === 301 || r.statusCode === 302) { f.close(); return dl(r.headers.location, dest).then(res).catch(rej); }
      r.pipe(f); f.on('finish', () => { f.close(); res(); }); }).on('error', e => { fs.unlink(dest, () => {}); rej(e); }); });
}
async function cand(query, prefix, count = 3) {
  console.log(`\n🔍 "${query}"`);
  const data = await pexelsGet(`/videos/search?query=${encodeURIComponent(query)}&per_page=${count}&orientation=portrait`);
  if (!data.videos) { console.log('  ⚠ sem resultados'); return; }
  for (let i = 0; i < Math.min(count, data.videos.length); i++) {
    const v = data.videos[i];
    const mp4 = v.video_files.filter(f => f.file_type === 'video/mp4' && f.width < f.height).sort((a, b) => b.width - a.width)[0];
    if (!mp4) continue;
    console.log(`  ↓ ${prefix}_${i}: ${mp4.width}x${mp4.height} (id ${v.id}, ${v.duration}s)`);
    await dl(mp4.link, path.join(CAND, `${prefix}_${i}.mp4`));
  }
}
async function main() {
  await cand('car mechanic working engine garage grease hands', 's1');  // mecânico
  await cand('factory worker safety helmet protective industrial',  's2');  // EPI/indústria
  await cand('welder welding sparks metal industrial work',         's3');  // soldador
  await cand('cleaning gloves bucket floor janitor worker',         's4');  // limpeza pesada
  await cand('lawyer law office scales justice books',              's5');  // advocacia
  console.log('\n✅ Candidatos baixados em candidates_insal/');
}
main().catch(e => { console.error('❌', e.message); process.exit(1); });
