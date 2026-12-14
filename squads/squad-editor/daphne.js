// DAPHNE — converte HTML animado em MP4 via CDP Screencast (alta fidelidade)
// Com suporte a audio map do Scooby (BGM + SFX com timestamps reais)
const puppeteer  = require('puppeteer');
const ffmpeg     = require('fluent-ffmpeg');
const path       = require('path');
const fs         = require('fs');

// Usa ffmpeg global do sistema em vez do bundled (que falha em drives de rede)
function ffbin() {
  try {
    const r = require('child_process').spawnSync('where', ['ffmpeg'], { encoding: 'utf8' });
    const p = r.stdout?.split('\n')[0]?.trim();
    if (p && fs.existsSync(p)) return p;
  } catch {}
  return require('@ffmpeg-installer/ffmpeg').path;
}
ffmpeg.setFfmpegPath(ffbin());

// Uso: node daphne.js <arquivo.html> <duracao_segundos> [audio_map.json]
const INPUT_HTML   = path.resolve(__dirname, process.argv[2] || 'anim_01_botao.html');
const DURATION_SEC = parseFloat(process.argv[3] || '5.5');
const AUDIO_MAP    = process.argv[4] ? path.resolve(__dirname, process.argv[4]) : null;
const OUTPUT_NAME  = path.basename(INPUT_HTML, '.html') + '.mp4';
const OUTPUT_MP4   = path.resolve(__dirname, OUTPUT_NAME);
const FRAMES_DIR   = path.resolve(__dirname, 'frames');
const CONCAT_FILE  = path.resolve(__dirname, 'frames.txt');

const WIDTH  = 1080;
const HEIGHT = 1920;
let AUDIO_OFFSET_MS = 30; // sobrescrito com page load medido em capturarFrames()

async function capturarFrames() {
  if (fs.existsSync(FRAMES_DIR)) fs.rmSync(FRAMES_DIR, { recursive: true });
  fs.mkdirSync(FRAMES_DIR);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', `--window-size=${WIDTH},${HEIGHT}`]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });

  // CDP session para screencast nativo (JPEG, muito mais rápido que PNG)
  const client = await page.createCDPSession();

  // Força viewport exato via CDP — page.setViewport às vezes não é respeitado em headless
  await client.send('Emulation.setDeviceMetricsOverride', {
    width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false
  });
  const frames = []; // { data: base64, timestamp: seconds }

  client.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    frames.push({ data, timestamp: metadata.timestamp });
    // Confirma recebimento para o browser liberar o próximo frame
    await client.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    process.stdout.write(`\r  ${frames.length} frames capturados...`);
  });

  // Inicia screencast antes de navegar
  await client.send('Page.startScreencast', {
    format: 'jpeg',
    quality: 92,
    maxWidth: WIDTH,
    maxHeight: HEIGHT,
    everyNthFrame: 1
  });

  // Usa setContent com HTML lido como UTF-8 — evita problema de encoding do Puppeteer em Windows
  const t_nav = Date.now();
  const htmlContent = fs.readFileSync(INPUT_HTML, 'utf8');
  await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
  const pageLoadMs = Date.now() - t_nav;

  // Aguarda toda a animação rodar
  await new Promise(r => setTimeout(r, (DURATION_SEC + 0.5) * 1000));

  // Calibrar AUDIO_OFFSET_MS APÓS a animação — frames[0] já existe
  // Fórmula: tempo desde frames[0] até run() iniciar
  // = (performance.timeOrigin + _animStartPerf) - frames[0].timestamp * 1000
  // Funciona para páginas com vídeo onde o primeiro frame chega tarde
  try {
    const [perfAtStart, timeOriginMs] = await page.evaluate(() => [
      window._animStartPerf,
      performance.timeOrigin
    ]);
    if (typeof perfAtStart === 'number' && perfAtStart > 0 && frames.length > 0) {
      const firstFrameMs = frames[0].timestamp * 1000;
      const computed = Math.round((timeOriginMs + perfAtStart) - firstFrameMs);
      AUDIO_OFFSET_MS = computed;
      const navOffset = Math.round(timeOriginMs - firstFrameMs);
      console.log(`\nPage load: ${pageLoadMs}ms | nav→frame0: ${navOffset}ms | perfAtStart: ${Math.round(perfAtStart)}ms | AUDIO_OFFSET_MS: ${AUDIO_OFFSET_MS}ms`);
    } else {
      AUDIO_OFFSET_MS = pageLoadMs;
      console.log(`\nPage load medido: ${AUDIO_OFFSET_MS}ms (AUDIO_OFFSET_MS, fallback)`);
    }
  } catch(e) {
    AUDIO_OFFSET_MS = pageLoadMs;
    console.log(`\nPage load medido: ${AUDIO_OFFSET_MS}ms (AUDIO_OFFSET_MS, fallback: ${e.message})`);
  }

  await client.send('Page.stopScreencast');
  await browser.close();

  console.log(`\n${frames.length} frames capturados.`);

  if (frames.length < 2) throw new Error('Frames insuficientes. Verifique o HTML.');

  // Salva frames como JPEG e gera arquivo de concat com duração real de cada frame
  const concatLines = ['ffconcat version 1.0'];

  for (let i = 0; i < frames.length; i++) {
    const framePath = path.join(FRAMES_DIR, `frame_${String(i).padStart(5, '0')}.jpg`);
    fs.writeFileSync(framePath, Buffer.from(frames[i].data, 'base64'));

    // Duração de cada frame baseada no timestamp real do browser
    const next = frames[i + 1];
    const duration = next
      ? (next.timestamp - frames[i].timestamp)
      : (frames[i].timestamp - frames[i - 1].timestamp); // último frame repete duração anterior

    concatLines.push(`file '${framePath.replace(/\\/g, '/')}'`);
    concatLines.push(`duration ${duration.toFixed(6)}`);
  }

  fs.writeFileSync(CONCAT_FILE, concatLines.join('\n'));

  const totalDuration = frames[frames.length - 1].timestamp - frames[0].timestamp;
  console.log(`Duração real capturada: ${totalDuration.toFixed(2)}s`);

  return frames.length;
}

// Lê o audio map do Scooby e filtra apenas arquivos que existem
function carregarAudioMap() {
  if (!AUDIO_MAP || !fs.existsSync(AUDIO_MAP)) return null;

  const map = JSON.parse(fs.readFileSync(AUDIO_MAP, 'utf8'));

  // Resolve caminhos relativos ao diretório do audio map
  const base = path.dirname(AUDIO_MAP);

  const bgm = map.bgm ? {
    ...map.bgm,
    filePath: path.resolve(base, map.bgm.file)
  } : null;

  const sfx = (map.sfx || []).map(s => ({
    ...s,
    filePath: path.resolve(base, s.file)
  })).filter(s => {
    if (!fs.existsSync(s.filePath)) {
      console.warn(`  [Scooby] arquivo ausente (pulado): ${s.file}`);
      return false;
    }
    return true;
  });

  const bgmOk = bgm && fs.existsSync(bgm.filePath);
  if (!bgmOk && bgm) console.warn(`  [Scooby] BGM ausente (pulado): ${bgm.file}`);

  return { bgm: bgmOk ? bgm : null, sfx };
}

function montarVideo(audioMapData) {
  return new Promise((resolve, reject) => {
    const hasBgm = audioMapData?.bgm != null;
    const sfxList = audioMapData?.sfx || [];
    const totalAudioInputs = (hasBgm ? 1 : 0) + sfxList.length;
    const hasAudio = totalAudioInputs > 0;

    if (hasAudio) {
      console.log(`Mixando áudio: ${hasBgm ? 'BGM +' : ''} ${sfxList.length} SFX...`);
    } else {
      console.log('Montando MP4 sem áudio...');
    }

    const cmd = ffmpeg().input(CONCAT_FILE).inputOptions(['-f concat', '-safe 0']);

    if (hasAudio) {
      // BGM: -stream_loop -1 faz o ffmpeg loopar o arquivo na leitura
      // (aloop=loop=-1 não existe nesta versão; normalize/dropout_transition também)
      if (hasBgm) cmd.input(audioMapData.bgm.filePath).inputOptions(['-stream_loop -1']);
      sfxList.forEach(s => cmd.input(s.filePath));

      // Monta filter_complex para mixar tudo com delays corretos
      const filters = [];
      let inputIdx = 1; // 0 = vídeo, 1+ = áudios

      // amix com normalize=1 (padrão antigo) divide o volume por N inputs.
      // Compensamos multiplicando cada volume por N antes de passar ao amix,
      // de modo que: volume_compensado / N = volume_desejado.
      const N = (hasBgm ? 1 : 0) + sfxList.length;

      // BGM: trim na duração do vídeo + volume compensado
      if (hasBgm) {
        const vol = (audioMapData.bgm.volume || 0.3) * N;
        filters.push(`[${inputIdx}:a]atrim=0:${DURATION_SEC},volume=${vol}[bgm]`);
        inputIdx++;
      }

      // SFX: adelay em ms a partir do timestamp + volume compensado
      const sfxLabels = sfxList.map((s, i) => {
        // +50 cancela o -50 embutido na fórmula do Scooby (t = (JS_ms-50)/1000),
        // resultando em áudio exatamente sincronizado com o visual
        const delayMs = Math.max(0, Math.round(s.t * 1000 + 50) + AUDIO_OFFSET_MS);
        const vol = (s.volume || 0.5) * N;
        const label = `sfx${i}`;
        filters.push(`[${inputIdx}:a]adelay=${delayMs}|${delayMs},volume=${vol}[${label}]`);
        inputIdx++;
        return `[${label}]`;
      });

      const allLabels = (hasBgm ? '[bgm]' : '') + sfxLabels.join('');
      const mixCount  = N;
      // normalize=0 não existe em FFmpeg < 5.x; volumes pré-compensados por N para equivalência
      // Padrão ProSystem: −14 LUFS, pico −1,5 dBTP (docs/regras-producao-reels.md)
      filters.push(`${allLabels}amix=inputs=${mixCount},loudnorm=I=-14:TP=-1.5:LRA=11[out]`);

      // Inclui scale/crop de vídeo no mesmo filter_complex para FFmpeg 8+
      // (não usar .size() pois conflita com filter_complex)
      const scaleFilter = `[0:v]scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=increase,crop=${WIDTH}:${HEIGHT}[vscaled]`;
      const fullFilter  = scaleFilter + ';' + filters.join(';');

      cmd
        .videoCodec('libx264')
        .outputOptions([
          `-filter_complex ${fullFilter}`,
          '-map [vscaled]',
          '-map [out]',
          '-pix_fmt yuv420p',
          '-crf 18',
          '-preset fast',
          '-vsync vfr',
          '-acodec aac',
          '-b:a 192k',
          '-ar 48000',
          '-ac 2',
          '-shortest'
        ]);
    } else {
      // Sem áudio: scale+crop via -vf (mais simples que filter_complex)
      cmd
        .videoCodec('libx264')
        .outputOptions([
          `-vf scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=increase,crop=${WIDTH}:${HEIGHT}`,
          '-pix_fmt yuv420p',
          '-crf 18',
          '-preset fast',
          '-vsync vfr'
        ]);
    }

    cmd
      .output(OUTPUT_MP4)
      .on('end',   () => { console.log(`Pronto: ${OUTPUT_MP4}`); resolve(); })
      .on('error', (err, stdout, stderr) => {
        console.error('FFmpeg stderr:', stderr);
        reject(err);
      })
      .run();
  });
}

(async () => {
  try {
    console.log(`Arquivo: ${INPUT_HTML}`);
    if (AUDIO_MAP) console.log(`Audio map: ${AUDIO_MAP}`);

    await capturarFrames();
    const audioMapData = carregarAudioMap();
    await montarVideo(audioMapData);
  } catch (err) {
    console.error('Erro:', err.message);
    process.exit(1);
  }
})();
