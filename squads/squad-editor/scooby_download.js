// SCOOBY — busca e baixa áudios para o pipeline de vídeo
//
// Fontes em ordem de prioridade:
//   1. Freesound.org API (SFX reais, HQ 128kbps, sem watermark, Creative Commons)
//   2. Envato AudioJungle preview (BGM — preview MP3 de boa qualidade)
//   3. Pexels API vídeo → extrair áudio (fallback BGM)
//   4. FFmpeg síntese lavfi (fallback garantido)
//
// Uso: node scooby_download.js [audio_map.json]

const { execSync } = require('child_process');
const fs   = require('fs');
const path = require('path');

// ─── .env parser ──────────────────────────────────────────────────────────────
function loadEnv() {
  const envPath = path.resolve(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) throw new Error('.env não encontrado: ' + envPath);
  const env = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^([^#=\s][^=]*)=(.*)$/);
    if (m) env[m[1].trim()] = m[2].trim();
  }
  return env;
}

// ─── Download genérico ────────────────────────────────────────────────────────
async function downloadFile(url, destPath, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  fs.writeFileSync(destPath, Buffer.from(await res.arrayBuffer()));
}

// ─── FREESOUND: busca e baixa preview HQ (128kbps, sem watermark) ─────────────
const FREESOUND_QUERIES = {
  woosh_long:       'whoosh sweep transition',
  woosh_transition: 'whoosh transition short swish',
  woosh_slide:      'swoosh short',
  slide_up:         'whoosh swoosh up rise',
  impact_soft:      'blip pop ui short',
  impact_check:     'chime short',
  impact_logo:      'impact hit bass logo',
  pop_tag:          'pop click ui button',
  notif_ping:       'ping bell notification digital',
  shine_sweep:      'shimmer short',
  pulse_glow:       'hum drone ambient soft low',
  bgm_tech_loop:    'upbeat corporate marketing background music loop',
  keyboard_tap:     'keyboard button press single click computer',
  mouse_click:      'mouse click single computer clean'
};

// Duração máxima customizada por tipo (substitui o default de 4s)
const FREESOUND_DURATIONS = {
  keyboard_tap: 1.0,
  mouse_click:  0.60
};

async function searchFreesound(sfxType, clientId, durationMax = 4) {
  const query   = FREESOUND_QUERIES[sfxType] || sfxType.replace(/_/g, ' ');
  const isBGM   = sfxType === 'bgm_tech_loop';
  const maxDur  = FREESOUND_DURATIONS[sfxType] || durationMax;
  const filter  = isBGM ? 'duration:[30 TO 180]' : `duration:[0.1 TO ${maxDur}]`;
  const url     = `https://freesound.org/apiv2/search/text/?query=${encodeURIComponent(query)}&filter=${encodeURIComponent(filter)}&fields=id,name,previews,duration&sort=downloads_desc&page_size=8&token=${clientId}`;

  const res  = await fetch(url);
  if (!res.ok) throw new Error(`Freesound search HTTP ${res.status}`);
  const data = await res.json();

  for (const sound of data.results || []) {
    const previewUrl = sound.previews?.['preview-hq-mp3'];
    if (!previewUrl) continue;
    return { name: sound.name, url: previewUrl, duration: sound.duration };
  }
  return null;
}

async function downloadFromFreesound(sfxType, destPath, clientId, skipTrim = false) {
  const result = await searchFreesound(sfxType, clientId);
  if (!result) throw new Error('Nenhum resultado no Freesound');
  await downloadFile(result.url, destPath);
  console.log(`  [Freesound] ${path.basename(destPath)} ← "${result.name}" (${result.duration.toFixed(1)}s)`);
  if (!skipTrim) trimToOnset(destPath);
}

// ─── ENVATO: busca no AudioJungle e baixa o preview MP3 ───────────────────────
// Mapa de tipo → query de busca otimizada para AudioJungle
const ENVATO_QUERIES = {
  woosh_long:       'quick whoosh sweep short instant',
  woosh_transition: 'whoosh transition instant short snap',
  woosh_slide:      'slide swipe quick short instant',
  slide_up:         'rise swish short quick upward',
  impact_soft:      'pop hit short instant click',
  impact_check:     'success ding short instant positive',
  impact_logo:      'bass hit punch short instant',
  pop_tag:          'small pop click instant ui tiny',
  notif_ping:       'notification ping short instant bell',
  shine_sweep:      'sparkle shimmer short instant brief',
  pulse_glow:       'soft glow pulse short instant',
  bgm_tech_loop:    'upbeat corporate marketing background music loop'
};

async function searchEnvato(sfxType, envatoToken, durationMax = 2.5) {
  const query = ENVATO_QUERIES[sfxType] || sfxType.replace(/_/g, ' ');
  const url = `https://api.envato.com/v1/discovery/search/search/item?term=${encodeURIComponent(query)}&site=audiojungle.net&page_size=10`;

  const res = await fetch(url, { headers: { Authorization: `Bearer ${envatoToken}` } });
  if (!res.ok) throw new Error(`Envato search HTTP ${res.status}`);

  const data = await res.json();
  const items = data.matches || [];

  for (const item of items) {
    const preview = item.previews?.icon_with_audio_preview;
    if (!preview?.mp3_preview_download_url) continue;

    const sec = (preview.length?.hours || 0) * 3600
              + (preview.length?.minutes || 0) * 60
              + (preview.length?.seconds || 0);

    if (sfxType !== 'bgm_tech_loop' && sec > durationMax) continue;

    // Tenta download completo licenciado primeiro (purchase:download scope)
    let downloadUrl = null;
    try {
      const dlRes = await fetch(
        `https://api.envato.com/v3/market/buyer/download?item_id=${item.id}&shorten_url=true`,
        { headers: { Authorization: `Bearer ${envatoToken}` } }
      );
      if (dlRes.ok) {
        const dlData = await dlRes.json();
        downloadUrl = dlData.download_url || dlData.url || null;
        if (downloadUrl) console.log(`  [Envato] download completo disponível para "${item.name}"`);
      }
    } catch {}

    return {
      name: item.name,
      url:  downloadUrl || preview.mp3_preview_download_url,
      sec,
      full: !!downloadUrl
    };
  }
  return null;
}

// Encontra o pico de amplitude do arquivo e recorta para começar 50ms antes dele.
// Garante onset imediato — funciona para risers, sweeps e qualquer som com buildup.
function trimToOnset(filePath) {
  const ffmpegBin = require('@ffmpeg-installer/ffmpeg').path;
  try {
    // Dump como PCM f32le mono 44100Hz para analisar no Node.js
    const raw = execSync(
      `"${ffmpegBin}" -i "${filePath}" -f f32le -ar 44100 -ac 1 pipe:1`,
      { stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 20 * 1024 * 1024 }
    );
    const sampleRate = 44100;
    const samples    = raw.length / 4;
    let peakIdx = 0, peakVal = 0;
    for (let i = 0; i < samples; i++) {
      const v = Math.abs(raw.readFloatLE(i * 4));
      if (v > peakVal) { peakVal = v; peakIdx = i; }
    }
    const peakTime  = peakIdx / sampleRate;
    const startTime = Math.max(0, peakTime - 0.05); // 50ms antes do pico
    if (startTime < 0.005) return; // pico já nos primeiros 5ms, sem corte necessário

    const tmp = filePath.replace('.mp3', '_onset.mp3');
    execSync(
      `"${ffmpegBin}" -y -ss ${startTime.toFixed(3)} -i "${filePath}" "${tmp}"`,
      { stdio: 'pipe' }
    );
    fs.renameSync(tmp, filePath);
    console.log(`  [Onset] pico em ${peakTime.toFixed(2)}s → cortado para ${startTime.toFixed(2)}s`);
  } catch {
    // se falhar, mantém o arquivo original
  }
}

async function downloadFromEnvato(sfxType, destPath, envatoToken) {
  const result = await searchEnvato(sfxType, envatoToken);
  if (!result) throw new Error('Nenhum resultado adequado no Envato');

  await downloadFile(result.url, destPath);
  const tag = result.full ? 'FULL' : 'preview';
  console.log(`  [Envato/${tag}] ${path.basename(destPath)} ← "${result.name}" (${result.sec}s)`);
  trimToOnset(destPath);
}

// ─── PEXELS: vídeo → extrai áudio como BGM ────────────────────────────────────
async function downloadBGMFromPexels(destPath, pexelsKey) {
  const ffmpegBin = require('@ffmpeg-installer/ffmpeg').path;
  const queries = ['lofi chill background music', 'corporate ambient technology music'];

  for (const q of queries) {
    console.log(`  [Pexels] Buscando: "${q}"`);
    let data;
    try {
      const res = await fetch(
        `https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&per_page=5&orientation=landscape`,
        { headers: { Authorization: pexelsKey } }
      );
      if (!res.ok) continue;
      data = await res.json();
    } catch { continue; }

    for (const video of data.videos || []) {
      const file = (video.video_files || [])
        .sort((a, b) => (a.width || 0) - (b.width || 0))
        .find(f => f.file_type === 'video/mp4' && f.link);
      if (!file) continue;

      const tmpVideo = destPath.replace('.mp3', '_tmp.mp4');
      try {
        console.log(`  [Pexels] Baixando vídeo ${video.id}...`);
        await downloadFile(file.link, tmpVideo, { Authorization: pexelsKey });
        execSync(
          `"${ffmpegBin}" -y -i "${tmpVideo}" -vn -acodec libmp3lame -ar 44100 -ab 192k "${destPath}"`,
          { stdio: 'pipe' }
        );
        fs.unlinkSync(tmpVideo);
        console.log(`  [Pexels] BGM salva: ${path.basename(destPath)}`);
        return true;
      } catch (e) {
        if (fs.existsSync(tmpVideo)) fs.unlinkSync(tmpVideo);
      }
    }
  }
  return false;
}

// ─── FALLBACK: síntese FFmpeg lavfi ──────────────────────────────────────────
// min(t,D)/D → (t+D-abs(t-D))/(2*D) para evitar vírgula dentro de função
// que o FFmpeg 2018 confunde com separador de canal em aevalsrc
function synthesizeSFX(sfxType, destPath) {
  const ffmpegBin = require('@ffmpeg-installer/ffmpeg').path;
  const q = destPath.replace(/\\/g, '/');

  const recipes = {
    // Descending digital swoosh — cinematic 2025, stack of falling freq sweeps
    woosh_long:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.55*sin(2*PI*(3200*exp(-3.5*t)+120)*t)*exp(-2.2*t)+0.30*sin(2*PI*(5500*exp(-4.5*t)+200)*t)*exp(-1.8*t)+0.18*sin(2*PI*(8000*exp(-5.5*t)+300)*t)*exp(-1.5*t):s=44100:c=stereo:d=1.0" -af "afade=t=in:st=0:d=0.02,afade=t=out:st=0.75:d=0.25,volume=3.2" "${q}"`,
    // Short digital transition sweep
    woosh_transition:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.52*sin(2*PI*(2800*exp(-5.0*t)+100)*t)*exp(-3.5*t)+0.28*sin(2*PI*(4800*exp(-6.0*t)+200)*t)*exp(-3.0*t):s=44100:c=stereo:d=0.55" -af "afade=t=in:st=0:d=0.01,afade=t=out:st=0.35:d=0.18,volume=3.2" "${q}"`,
    // Short lateral swipe — clean digital
    woosh_slide:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.42*sin(2*PI*(2000*exp(-6.5*t)+150)*t)*exp(-5.0*t)+0.20*sin(2*PI*(3500*exp(-7.5*t)+250)*t)*exp(-4.5*t):s=44100:c=stereo:d=0.32" -af "afade=t=out:st=0.20:d=0.10,volume=3.5" "${q}"`,
    // Rising reveal — ascending electronic sweep
    slide_up:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.55*sin(2*PI*(200+5000*t)*t)*exp(-3.5*t)+0.22*sin(2*PI*(400+10000*t)*t)*exp(-5.0*t):s=44100:c=stereo:d=0.40" -af "afade=t=in:st=0:d=0.01,afade=t=out:st=0.28:d=0.12,volume=3.8" "${q}"`,
    // Soft thud — low-freq punch, modern
    impact_soft:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.55*sin(2*PI*100*t)*exp(-20*t)+0.40*sin(2*PI*80*t)*exp(-15*t)+0.08*sin(2*PI*700*t)*exp(-80*t):s=44100:c=stereo:d=0.25" -af "volume=4.0" "${q}"`,
    // Modern confirm — rising pitch sweep (UI success tone)
    impact_check:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.65*sin(2*PI*(700+3000*t)*t)*exp(-12*t)+0.30*sin(2*PI*(1100+5000*t)*t)*exp(-18*t):s=44100:c=stereo:d=0.42" -af "afade=t=in:st=0:d=0.005,afade=t=out:st=0.30:d=0.12,volume=4.2" "${q}"`,
    // Sub-bass hit — 808-style, heavy punch, modern
    impact_logo:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.80*sin(2*PI*45*t)*exp(-8*t)+0.60*sin(2*PI*60*t)*exp(-11*t)+0.35*sin(2*PI*90*t)*exp(-16*t)+0.10*sin(2*PI*1200*t)*exp(-90*t):s=44100:c=stereo:d=0.45" -af "volume=5.0" "${q}"`,
    // Modern crisp digital pop — fast transient
    pop_tag:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.75*sin(2*PI*1500*t)*exp(-65*t)+0.45*sin(2*PI*750*t)*exp(-45*t)+0.20*sin(2*PI*3000*t)*exp(-100*t):s=44100:c=stereo:d=0.12" -af "volume=4.5" "${q}"`,
    // Modern clean notification ping — pure sine, fast decay
    notif_ping:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.72*sin(2*PI*1200*t)*exp(-24*t)+0.28*sin(2*PI*1800*t)*exp(-32*t):s=44100:c=stereo:d=0.28" -af "volume=4.2" "${q}"`,
    // High-freq shimmer cascade — modern sparkle
    shine_sweep:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.14*sin(2*PI*5000*t)*exp(-9*t)+0.11*sin(2*PI*6000*t)*exp(-11*t)+0.09*sin(2*PI*7000*t)*exp(-13*t)+0.06*sin(2*PI*8000*t)*exp(-16*t):s=44100:c=stereo:d=0.50" -af "afade=t=in:st=0:d=0.03,afade=t=out:st=0.35:d=0.15,volume=4.5" "${q}"`,
    // Low ambient pulse
    pulse_glow:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=(0.08*sin(2*PI*80*t)+0.05*sin(2*PI*160*t))*exp(-5*t):s=44100:c=stereo:d=0.45" -af "afade=t=in:st=0:d=0.10,afade=t=out:st=0.30:d=0.15,volume=2.8" "${q}"`,
    // Chiclet keyboard tap (unchanged — already accurate)
    keyboard_tap:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.22*sin(2*PI*1100*t)*exp(-100*t)+0.14*sin(2*PI*550*t)*exp(-70*t)+0.06*sin(2*PI*2200*t)*exp(-160*t)+0.04*sin(2*PI*180*t)*exp(-50*t):s=44100:c=stereo:d=0.09" -af "volume=3.0" "${q}"`,
    // Mouse click — precise transient (unchanged)
    mouse_click:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.26*sin(2*PI*900*t)*exp(-70*t)+0.16*sin(2*PI*450*t)*exp(-45*t)+0.05*sin(2*PI*1800*t)*exp(-120*t):s=44100:c=stereo:d=0.10" -af "volume=2.8" "${q}"`,
    // BGM: detuned pad with chorus effect — more modern ambient
    bgm_tech_loop:
      `"${ffmpegBin}" -y -f lavfi -i "aevalsrc=0.07*sin(2*PI*220*t*(1+0.002*sin(2*PI*0.5*t)))+0.06*sin(2*PI*220.4*t*(1+0.002*sin(2*PI*0.5*t)))+0.05*sin(2*PI*440*t)+0.04*sin(2*PI*440.8*t)+0.035*sin(2*PI*110*t)+0.025*sin(2*PI*330*t)+0.015*sin(2*PI*165*t):s=44100:c=stereo:d=32" -af "afade=t=in:st=0:d=2,volume=1.5" "${q}"`
  };

  const cmd = recipes[sfxType];
  if (!cmd) throw new Error(`Tipo desconhecido para síntese: ${sfxType}`);
  execSync(cmd, { stdio: 'pipe' });
  console.log(`  [Synth] ${path.basename(destPath)}`);
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
async function main() {
  const env = loadEnv();
  const PEXELS_KEY       = env.IMAGE_API_KEY;
  const ENVATO_TOKEN     = env.ENVATO_TOKEN;
  const FREESOUND_ID     = env.FREESOUND_CLIENT_SECRET; // Client Secret = API key no Freesound
  const hasEnvato        = !!ENVATO_TOKEN;
  const hasFreesound     = !!FREESOUND_ID;

  if (!hasFreesound) console.warn('[Scooby] FREESOUND_CLIENT_ID ausente — SFX usarão síntese.');

  const audioDir = path.resolve(__dirname, 'audio');
  if (!fs.existsSync(audioDir)) fs.mkdirSync(audioDir, { recursive: true });

  const mapFile = process.argv[2]
    ? path.resolve(__dirname, process.argv[2])
    : path.resolve(__dirname, 'scooby_audio_map_anim_03.json');

  const audioMap = JSON.parse(fs.readFileSync(mapFile, 'utf8'));

  // Coleta todos os arquivos únicos necessários
  const filesMap = {};
  if (audioMap.bgm?.file) filesMap['bgm_tech_loop'] = { destPath: path.resolve(__dirname, audioMap.bgm.file), isBGM: true };
  for (const sfx of audioMap.sfx || []) {
    const key = path.basename(sfx.file, '.mp3');
    if (!filesMap[key]) filesMap[key] = { destPath: path.resolve(__dirname, sfx.file), isBGM: false };
  }

  const total = Object.keys(filesMap).length;
  console.log(`\nScooby — ${total} arquivos necessários\n`);

  for (const [sfxType, { destPath, isBGM }] of Object.entries(filesMap)) {
    if (fs.existsSync(destPath)) {
      console.log(`[OK] Já existe: ${path.basename(destPath)}`);
      continue;
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });

    // ── BGM ──
    if (isBGM) {
      let ok = false;

      // BGM: tenta Freesound primeiro
      if (hasFreesound) {
        try {
          await downloadFromFreesound(sfxType, destPath, FREESOUND_ID, true); // BGM: não trimmar
          ok = true;
        } catch (e) {
          console.warn(`  [Freesound] BGM falhou: ${e.message} — tentando Envato...`);
        }
      }

      // Fallback BGM: Envato preview
      if (!ok && hasEnvato) {
        try {
          await downloadFromEnvato(sfxType, destPath, ENVATO_TOKEN);
          ok = true;
        } catch (e) {
          console.warn(`  [Envato] BGM falhou: ${e.message} — tentando Pexels...`);
        }
      }

      // Fallback: Pexels vídeo
      if (!ok && PEXELS_KEY) {
        try { ok = await downloadBGMFromPexels(destPath, PEXELS_KEY); } catch {}
      }

      // Fallback final: síntese
      if (!ok) {
        console.log('  [Fallback] Sintetizando BGM...');
        synthesizeSFX(sfxType, destPath);
      }
      continue;
    }

    // ── SFX: Freesound → Envato preview → síntese ──
    if (hasFreesound) {
      try {
        await downloadFromFreesound(sfxType, destPath, FREESOUND_ID);
        continue;
      } catch (e) {
        console.warn(`  [Freesound] ${sfxType} falhou: ${e.message} — tentando Envato...`);
      }
    }

    if (hasEnvato) {
      try {
        await downloadFromEnvato(sfxType, destPath, ENVATO_TOKEN);
        continue;
      } catch (e) {
        console.warn(`  [Envato] ${sfxType} falhou: ${e.message} — sintetizando...`);
      }
    }

    try {
      synthesizeSFX(sfxType, destPath);
    } catch (e) {
      console.error(`  [Erro] ${sfxType}: ${e.message}`);
    }
  }

  console.log('\nScooby — pronto!');
  console.log('Pasta:', audioDir);
}

main().catch(err => { console.error('Erro:', err.message); process.exit(1); });
