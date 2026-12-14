// get_assets_gestante.js — fundos para o reel de estabilidade da gestante
// 2 candidatos por cena (7 cenas). Tema respeitoso: gestante, trabalho, documentos, justiça.
const https = require('https');
const fs    = require('fs');
const path  = require('path');

function loadEnv() {
  return fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split('\n').reduce((acc, line) => {
    const [k, ...v] = line.split('='); if (k && v.length) acc[k.trim()] = v.join('=').trim(); return acc;
  }, {});
}
const KEY  = loadEnv().PEXELS_API_KEY;
const CAND = path.join(__dirname, 'candidates_gest');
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
async function cand(query, prefix, count = 2) {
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
  await cand('pregnant woman worried sad thinking home',        's1'); // gancho
  await cand('pregnant woman working office professional',      's2'); // estabilidade/trabalho
  await cand('pregnant belly hands closeup mother',             's3'); // período
  await cand('business meeting office documents serious',       's4'); // empresa/RH
  await cand('pregnant woman reading documents paper home',     's5'); // direitos
  await cand('person organizing documents folder paperwork',    's6'); // o que fazer
  await cand('lawyer law office scales justice statue',         's7'); // assinatura
  console.log('\n✅ Candidatos em candidates_gest/');
}
main().catch(e => { console.error('❌', e.message); process.exit(1); });
