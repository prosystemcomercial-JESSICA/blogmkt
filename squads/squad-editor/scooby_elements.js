// SCOOBY ELEMENTS — baixa áudios do Envato Elements via Chrome já logado
//
// Uso:
//   1. Feche o Chrome completamente
//   2. Abra um terminal e rode:
//      "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\Users\DELL\AppData\Local\Google\Chrome\User Data"
//   3. node scooby_elements.js [audio_map.json]

const puppeteer  = require('puppeteer');
const path       = require('path');
const fs         = require('fs');
const { execSync, spawnSync } = require('child_process');

const AUDIO_MAP_FILE = process.argv[2]
  ? path.resolve(__dirname, process.argv[2])
  : path.resolve(__dirname, 'scooby_audio_map_anim_03.json');

// Mapa de tipo de SFX → query de busca no Envato Elements
const ELEMENTS_QUERIES = {
  woosh_long:       'whoosh transition sweep short sfx',
  woosh_transition: 'whoosh swish short transition sfx',
  woosh_slide:      'swipe slide whoosh short sfx',
  slide_up:         'rise swoosh upward short sfx',
  impact_soft:      'soft pop click ui short sfx',
  impact_check:     'success ding notification short sfx',
  impact_logo:      'logo reveal hit bass short sfx',
  pop_tag:          'small pop click button ui sfx',
  notif_ping:       'notification ping bell digital short sfx',
  shine_sweep:      'sparkle shimmer magic short sfx',
  pulse_glow:       'ambient pulse glow soft short sfx',
  bgm_tech_loop:    'ambient minimal background music loop'
};

// Espera um arquivo aparecer em destDir com tamanho estável
async function waitForDownload(destDir, existingFiles, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const current = fs.readdirSync(destDir).filter(f => !f.endsWith('.crdownload') && !f.endsWith('.tmp'));
    const newFiles = current.filter(f => !existingFiles.includes(f));
    if (newFiles.length > 0) {
      const full = path.join(destDir, newFiles[0]);
      // Espera estabilizar tamanho (download completo)
      let sz = -1;
      for (let i = 0; i < 10; i++) {
        await new Promise(r => setTimeout(r, 500));
        const newSz = fs.statSync(full).size;
        if (newSz === sz && newSz > 0) return full;
        sz = newSz;
      }
      return full;
    }
    await new Promise(r => setTimeout(r, 400));
  }
  return null;
}

// Extrai o primeiro MP3 de um ZIP para destPath
function extractMp3FromZip(zipPath, destPath) {
  const tmpDir = zipPath.replace(/\.[^.]+$/, '_extracted');
  fs.mkdirSync(tmpDir, { recursive: true });

  // PowerShell Expand-Archive (nativo no Windows 10+)
  execSync(`powershell -Command "Expand-Archive -Force -Path '${zipPath}' -DestinationPath '${tmpDir}'"`, { stdio: 'pipe' });

  // Procura MP3 recursivamente
  function findMp3(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const found = findMp3(full);
        if (found) return found;
      } else if (entry.name.toLowerCase().endsWith('.mp3')) {
        return full;
      }
    }
    return null;
  }

  // Prefere arquivo maior (arquivo principal, não preview)
  function findBestMp3(dir) {
    const results = [];
    function collect(d) {
      for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, entry.name);
        if (entry.isDirectory()) collect(full);
        else if (entry.name.toLowerCase().endsWith('.mp3')) results.push(full);
      }
    }
    collect(dir);
    if (!results.length) return null;
    return results.sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0];
  }

  const mp3 = findBestMp3(tmpDir);
  if (mp3) {
    fs.copyFileSync(mp3, destPath);
    fs.rmSync(tmpDir, { recursive: true, force: true });
    return true;
  }

  // Se não tem MP3, tenta WAV e converte
  function findWav(dir) {
    const results = [];
    function collect(d) {
      for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, entry.name);
        if (entry.isDirectory()) collect(full);
        else if (entry.name.toLowerCase().endsWith('.wav')) results.push(full);
      }
    }
    collect(dir);
    return results.sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0] || null;
  }

  const wav = findWav(tmpDir);
  if (wav) {
    const ffmpegBin = require('@ffmpeg-installer/ffmpeg').path;
    execSync(`"${ffmpegBin}" -y -i "${wav}" -acodec libmp3lame -ar 44100 -ab 192k "${destPath}"`, { stdio: 'pipe' });
    fs.rmSync(tmpDir, { recursive: true, force: true });
    return true;
  }

  fs.rmSync(tmpDir, { recursive: true, force: true });
  return false;
}

async function downloadAudio(page, client, sfxType, destPath, dlDir) {
  const query = ELEMENTS_QUERIES[sfxType] || sfxType.replace(/_/g, ' ');
  const isBGM = sfxType === 'bgm_tech_loop';
  const category = isBGM ? 'music' : 'sfx';

  console.log(`  Buscando: "${query}" [${category}]`);

  const searchUrl = `https://elements.envato.com/audio/${category}?q=${encodeURIComponent(query)}&sort=trending`;
  await page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 30000 });

  // Pega o primeiro resultado que tenha botão de download
  let itemUrl = null;
  try {
    await page.waitForSelector('a[href*="/audio/"]', { timeout: 10000 });
    itemUrl = await page.evaluate(() => {
      const links = [...document.querySelectorAll('a[href*="/audio/"]')];
      const item = links.find(l => l.href.match(/\/audio\/[^/]+-\w+$/));
      return item ? item.href : null;
    });
  } catch {}

  if (!itemUrl) {
    console.log(`  [Elements] nenhum resultado para "${sfxType}"`);
    return false;
  }

  await page.goto(itemUrl, { waitUntil: 'networkidle2', timeout: 30000 });

  // Clica no botão de download
  let downloaded = false;
  try {
    // Aguarda botão de download principal
    await page.waitForSelector('button[data-testid="download-button"], button[class*="DownloadButton"], [aria-label*="Download"], button[class*="download"]', { timeout: 8000 });

    const existingFiles = fs.readdirSync(dlDir);

    await page.evaluate(() => {
      const btn = document.querySelector('button[data-testid="download-button"]')
        || document.querySelector('button[class*="DownloadButton"]')
        || [...document.querySelectorAll('button')].find(b => /download/i.test(b.textContent));
      if (btn) btn.click();
    });

    // Lida com popup de seleção de projeto, se aparecer
    await new Promise(r => setTimeout(r, 1500));
    await page.evaluate(() => {
      // Se aparecer campo de nome de projeto, preenche com nome genérico
      const input = document.querySelector('input[placeholder*="project"], input[name*="project"]');
      if (input) {
        input.value = 'projeto';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      // Confirma o download
      const confirm = [...document.querySelectorAll('button')].find(b =>
        /confirm|download|baixar|continue/i.test(b.textContent)
      );
      if (confirm) confirm.click();
    });

    const dlFile = await waitForDownload(dlDir, existingFiles, 60000);
    if (dlFile) {
      const ext = path.extname(dlFile).toLowerCase();
      if (ext === '.zip') {
        console.log(`  [Elements] Extraindo ZIP: ${path.basename(dlFile)}`);
        downloaded = extractMp3FromZip(dlFile, destPath);
        fs.unlinkSync(dlFile);
      } else if (ext === '.mp3') {
        fs.renameSync(dlFile, destPath);
        downloaded = true;
      } else if (ext === '.wav') {
        const ffmpegBin = require('@ffmpeg-installer/ffmpeg').path;
        execSync(`"${ffmpegBin}" -y -i "${dlFile}" -acodec libmp3lame -ar 44100 -ab 192k "${destPath}"`, { stdio: 'pipe' });
        fs.unlinkSync(dlFile);
        downloaded = true;
      }
    }
  } catch (e) {
    console.warn(`  [Elements] Erro no download de ${sfxType}: ${e.message}`);
  }

  return downloaded;
}

async function main() {
  // Conecta no Chrome já aberto com --remote-debugging-port=9222
  let browser;
  try {
    browser = await puppeteer.connect({
      browserURL: 'http://localhost:9222',
      defaultViewport: null
    });
    console.log('Conectado ao Chrome existente.\n');
  } catch {
    console.error(`
[Erro] Não foi possível conectar ao Chrome com remote debugging.

Para iniciar o Chrome com a sessão atual:
  1. Feche o Chrome completamente
  2. Execute este comando no terminal:

  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\\Users\\DELL\\AppData\\Local\\Google\\Chrome\\User Data"

  3. Rode este script novamente.
`);
    process.exit(1);
  }

  const audioDir  = path.resolve(__dirname, 'audio');
  const dlDir     = path.resolve(__dirname, 'audio_dl_tmp');
  fs.mkdirSync(audioDir,  { recursive: true });
  fs.mkdirSync(dlDir,     { recursive: true });

  // Lê o audio map para saber quais arquivos são necessários
  const audioMap  = JSON.parse(fs.readFileSync(AUDIO_MAP_FILE, 'utf8'));
  const filesMap  = {};
  if (audioMap.bgm?.file) filesMap['bgm_tech_loop'] = path.resolve(__dirname, audioMap.bgm.file);
  for (const sfx of audioMap.sfx || []) {
    const key = path.basename(sfx.file, '.mp3');
    if (!filesMap[key]) filesMap[key] = path.resolve(__dirname, sfx.file);
  }

  const page = await browser.newPage();

  // Configura pasta de download via CDP
  const client = await page.createCDPSession();
  await client.send('Page.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: dlDir
  });

  console.log(`Scooby Elements — ${Object.keys(filesMap).length} arquivos\n`);

  for (const [sfxType, destPath] of Object.entries(filesMap)) {
    if (fs.existsSync(destPath)) {
      console.log(`[OK] Já existe: ${path.basename(destPath)}`);
      continue;
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });

    const ok = await downloadAudio(page, client, sfxType, destPath, dlDir);
    if (ok) {
      console.log(`[✓] ${path.basename(destPath)}`);
    } else {
      console.log(`[–] ${sfxType} não baixado — Scooby vai sintetizar`);
    }
  }

  // Limpa pasta temporária
  fs.rmSync(dlDir, { recursive: true, force: true });

  await page.close();
  // Não fecha o browser (é o Chrome do usuário)

  console.log('\nScooby Elements — pronto!');
}

main().catch(err => { console.error('Erro:', err.message); process.exit(1); });
