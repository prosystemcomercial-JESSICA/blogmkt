// SCRAPPY EDITOR — edição de vídeo gravado (Caminho 2)
//
// Uso:
//   node scrappy_editor.js --input <pasta_ou_arquivo> [opções]
//
// Opções:
//   --input        <caminho>   Pasta com vídeos ou arquivo único (obrigatório)
//   --legendas                 Adicionar legendas em motion (karaokê por palavra)
//   --cor-destaque <#hex>      Cor da palavra em destaque na legenda (padrão: #AAFF00)
//   --bgm          <arquivo>   Arquivo de áudio para música de fundo (opcional)
//   --bgm-volume   <0-1>       Volume da BGM (padrão: 0.15)
//   --output       <nome.mp4>  Arquivo de saída (padrão: output/video_editado.mp4)
//   --modelo       <nome>      Modelo Whisper: tiny, base, small, medium (padrão: small)
//   --silencio     <segundos>  Threshold de silêncio para corte (padrão: 2.5)
//   --resolucao    <WxH>       Resolução de saída (padrão: 1080x1920)
//   --horizontal               Saída em 1920x1080
//   --transition   <tipo>      Transição: fade, wipeleft, wiperight, none (padrão: fade)
//   --dry-run                  Mostra plano de cortes sem executar
//   --json-out     <arquivo>   Salva análise em JSON

'use strict';

const path    = require('path');
const fs      = require('fs');
const { execSync, spawnSync } = require('child_process');
const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
const { gerarHTMLLegenda } = require('./legenda_motion_template');

// ─────────────────────────────────────────────────────────────────────────────
// ARGUMENTOS
// ─────────────────────────────────────────────────────────────────────────────

function parseArgs(argv) {
  const r = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const key = argv[i].slice(2);
    if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) { r[key] = argv[++i]; }
    else { r[key] = true; }
  }
  return r;
}

const args = parseArgs(process.argv.slice(2));

if (!args.input) {
  console.error('\n[Scrappy] Erro: --input é obrigatório.');
  console.error('Uso: node scrappy_editor.js --input <pasta_ou_arquivo> [--legendas] [--cor-destaque #RRGGBB] [--bgm audio.mp3]\n');
  process.exit(1);
}

const CFG = {
  inputPath:    path.resolve(args.input),
  legendas:     !!args.legendas,
  corDestaque:  args['cor-destaque'] || '#AAFF00',
  bgmFile:      args.bgm ? path.resolve(args.bgm) : null,
  bgmVolume:    parseFloat(args['bgm-volume'] || '0.15'),
  outputFile:   path.resolve(args.output || 'output/video_editado.mp4'),
  modelo:       args.modelo    || 'small',
  silencio:     parseFloat(args.silencio || '2.5'),
  resolucao:    args.horizontal ? '1920x1080' : (args.resolucao || '1080x1920'),
  transition:   args.transition || 'fade',
  dryRun:       !!args['dry-run'],
  jsonOut:      args['json-out'] ? path.resolve(args['json-out']) : null,
};

const [RES_W, RES_H] = CFG.resolucao.split('x').map(Number);
const OUT_DIR  = path.dirname(CFG.outputFile);
const TEMP_DIR = path.join(OUT_DIR, 'temp');
const EXTS_OK  = new Set(['.mp4', '.mov', '.avi', '.mkv', '.webm', '.m4v']);

// ─────────────────────────────────────────────────────────────────────────────
// FFMPEG — detecta o binário correto para cada tarefa
// ─────────────────────────────────────────────────────────────────────────────

const FFMPEG_NPM = ffmpegInstaller.path;

function detectarFFmpegGlobal() {
  try {
    const r = execSync('where ffmpeg', { stdio: 'pipe' }).toString().trim().split('\n')[0].trim();
    return r || null;
  } catch { return null; }
}

const FFMPEG_GLOBAL = detectarFFmpegGlobal();

// Sempre usar ffmpeg global (npm ffmpeg falha com caminhos de Drive compartilhado K:\)
function ffbin(precisaOverlay = false) {
  if (FFMPEG_GLOBAL) return FFMPEG_GLOBAL;
  return FFMPEG_NPM;
}

function ffrun(bin, args, opts = {}) {
  const cmd = `"${bin}" ${args}`;
  try {
    return execSync(cmd, { stdio: 'pipe', timeout: opts.timeout || 300000 }).toString();
  } catch (e) {
    const stderr = e.stderr ? e.stderr.toString().slice(-800) : '';
    throw new Error(`FFmpeg falhou.\nComando: ${cmd.slice(0, 120)}\nStderr: ${stderr}`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// UTILITÁRIOS
// ─────────────────────────────────────────────────────────────────────────────

const log      = msg => console.log(`[Scrappy] ${msg}`);
const logEtapa = (n, t, msg) => console.log(`\n[Scrappy] ── ${n}/${t}: ${msg}`);
const mkdir    = p => fs.mkdirSync(p, { recursive: true });

function formatarTempo(s) {
  const m = Math.floor(s / 60);
  const sec = (s % 60).toFixed(1);
  return m > 0 ? `${m}m${sec}s` : `${sec}s`;
}

function formatarSRT(s) {
  const h  = Math.floor(s / 3600);
  const m  = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const ms = Math.round((s % 1) * 1000);
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')},${String(ms).padStart(3,'0')}`;
}

function duracaoVideo(arquivo) {
  try {
    const out = execSync(
      `ffprobe -v quiet -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${arquivo}"`,
      { stdio: 'pipe' }
    ).toString().trim();
    const d = parseFloat(out);
    if (!isNaN(d)) return d;
  } catch {}
  // fallback: ffmpeg stderr capturado separadamente
  try {
    const r = require('child_process').spawnSync(ffbin(), ['-i', arquivo], { encoding: 'utf8' });
    const txt = (r.stdout || '') + (r.stderr || '');
    const m = txt.match(/Duration:\s*(\d+):(\d+):(\d+\.?\d*)/);
    if (m) return +m[1] * 3600 + +m[2] * 60 + parseFloat(m[3]);
  } catch {}
  throw new Error(`Não foi possível obter duração de: ${arquivo}`);
}

function codecVideo(arquivo) {
  try {
    const r = require('child_process').spawnSync(ffbin(), ['-i', arquivo], { encoding: 'utf8' });
    const txt = (r.stdout || '') + (r.stderr || '');
    const m = txt.match(/Video:\s+(\w+)/);
    return m ? m[1] : 'unknown';
  } catch { return 'unknown'; }
}

function limparTemp() {
  try { fs.rmSync(TEMP_DIR, { recursive: true, force: true }); } catch {}
  log('Pasta temp/ limpa.');
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. COLETAR ARQUIVOS
// ─────────────────────────────────────────────────────────────────────────────

function coletarArquivos(inputPath) {
  const st = fs.statSync(inputPath);
  if (st.isFile()) {
    if (!EXTS_OK.has(path.extname(inputPath).toLowerCase()))
      throw new Error(`Formato não suportado: ${path.extname(inputPath)}. Aceitos: ${[...EXTS_OK].join(', ')}`);
    return [inputPath];
  }
  if (st.isDirectory()) {
    const lista = fs.readdirSync(inputPath)
      .filter(f => EXTS_OK.has(path.extname(f).toLowerCase()))
      .map(f => path.join(inputPath, f))
      .sort();
    if (!lista.length) throw new Error(`Nenhum vídeo encontrado em: ${inputPath}`);
    return lista;
  }
  throw new Error(`Caminho não encontrado: ${inputPath}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. NORMALIZAR — converte para H.264 yuv420p na resolução alvo
// ─────────────────────────────────────────────────────────────────────────────

function normalizar(arquivo, idx) {
  const dest = path.join(TEMP_DIR, `norm_${idx}.mp4`);
  const codec = codecVideo(arquivo);
  const ext   = path.extname(arquivo).toLowerCase();

  if (ext === '.mp4' && codec === 'h264') {
    // Ainda reencoda para garantir yuv420p e resolução uniforme
    // (vídeos de celular frequentemente vêm com yuv420p mas resolução variável)
    log(`  [${idx+1}] Reencoding para padronizar resolução/pixel format...`);
  } else {
    log(`  [${idx+1}] Convertendo ${path.basename(arquivo)} (${codec})...`);
  }

  // scale up para cobrir resolução alvo, depois crop central — sem barras pretas
  ffrun(ffbin(),
    `-y -i "${arquivo}" ` +
    `-vf "scale=${RES_W}:${RES_H}:force_original_aspect_ratio=increase,` +
    `crop=${RES_W}:${RES_H}" ` +
    `-c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p ` +
    `-c:a aac -b:a 192k -ar 44100 ` +
    `-movflags +faststart "${dest}"`,
    { timeout: 180000 }
  );
  return dest;
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. EXTRAIR ÁUDIO PARA WHISPER
// ─────────────────────────────────────────────────────────────────────────────

function extrairAudio(videoNorm, idx) {
  const dest = path.join(TEMP_DIR, `audio_${idx}.wav`);
  ffrun(ffbin(),
    `-y -i "${videoNorm}" -vn -ar 16000 -ac 1 -c:a pcm_s16le "${dest}"`,
    { timeout: 60000 }
  );
  return dest;
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. TRANSCRIÇÃO WHISPER LOCAL
// ─────────────────────────────────────────────────────────────────────────────

function transcrever(audioWav, modelo) {
  log(`  Whisper (${modelo}) — pode demorar alguns minutos...`);

  const script = `
import whisper, json, sys, warnings, os, io
warnings.filterwarnings('ignore')
# Força stdout UTF-8 no Windows (evita cp1252 que corrompe acentos)
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
os.environ['CUDA_VISIBLE_DEVICES'] = ''
model = whisper.load_model('${modelo}')
result = model.transcribe(
    sys.argv[1],
    language='pt',
    word_timestamps=True,
    verbose=False,
    fp16=False
)
out = {
    'text': result['text'],
    'segments': [
        {
            'start': s['start'],
            'end':   s['end'],
            'text':  s['text'].strip(),
            'words': [
                {'word': w['word'], 'start': w['start'], 'end': w['end']}
                for w in s.get('words', [])
            ]
        }
        for s in result.get('segments', [])
    ]
}
print(json.dumps(out, ensure_ascii=False))
`.trim();

  const res = spawnSync('python', ['-c', script, audioWav], {
    encoding: 'utf8',
    timeout: 900000,  // 15 min — modelos grandes em vídeos longos
    maxBuffer: 20 * 1024 * 1024,
  });

  if (res.status !== 0) {
    const err = res.stderr?.trim() || 'sem output de erro';
    throw new Error(`Whisper falhou (exit ${res.status}).\n${err.slice(-600)}\n\nVerifique: pip install openai-whisper`);
  }

  // O stdout pode conter warnings antes do JSON — extrai apenas o JSON
  const stdout = res.stdout || '';
  const jsonStart = stdout.indexOf('{');
  if (jsonStart === -1) throw new Error(`Whisper não retornou JSON.\nOutput: ${stdout.slice(0, 300)}`);

  try {
    return JSON.parse(stdout.slice(jsonStart));
  } catch (e) {
    throw new Error(`JSON do Whisper inválido: ${stdout.slice(jsonStart, jsonStart + 300)}`);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. DETECTAR SILÊNCIOS E CALCULAR INTERVALOS DE FALA
// ─────────────────────────────────────────────────────────────────────────────

function detectarSilencios(audioWav, duracao, threshold) {
  const r = require('child_process').spawnSync(
    ffbin(),
    ['-i', audioWav, '-af', `silencedetect=noise=-35dB:d=${threshold}`, '-f', 'null', '-'],
    { encoding: 'utf8', timeout: 60000 }
  );
  const saida = (r.stdout || '') + (r.stderr || '');

  const silencias = [];
  for (const linha of saida.split('\n')) {
    const ms = linha.match(/silence_start:\s*([\d.]+)/);
    const me = linha.match(/silence_end:\s*([\d.]+)/);
    if (ms) silencias.push({ start: parseFloat(ms[1]), end: null });
    if (me && silencias.length) silencias[silencias.length - 1].end = parseFloat(me[1]);
  }
  // Fecha silêncio que vai até o fim
  for (const s of silencias) if (s.end === null) s.end = duracao;
  return silencias.filter(s => s.end > s.start);
}

function calcularIntervalosFala(silencios, duracao, buffer = 0.12) {
  const intervalos = [];
  let cursor = 0;
  for (const sil of silencios) {
    const fim = sil.start - buffer;
    if (fim - cursor > 0.4) intervalos.push({ start: Math.max(0, cursor), end: fim });
    cursor = sil.end + buffer;
  }
  if (cursor < duracao - 0.4) intervalos.push({ start: cursor, end: duracao });
  return intervalos;
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. CORTAR SEGMENTOS DE FALA
// ─────────────────────────────────────────────────────────────────────────────

function cortarSegmentos(videoNorm, intervalos, prefixo) {
  const segs = [];
  for (let i = 0; i < intervalos.length; i++) {
    const { start, end } = intervalos[i];
    if (end - start < 0.4) continue;
    const dest = path.join(TEMP_DIR, `${prefixo}_seg_${i}.mp4`);
    log(`    t${formatarTempo(start)}→${formatarTempo(end)} (${formatarTempo(end-start)})`);
    ffrun(ffbin(),
      `-y -ss ${start} -to ${end} -i "${videoNorm}" ` +
      `-c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p ` +
      `-c:a aac -b:a 192k "${dest}"`,
      { timeout: 120000 }
    );
    segs.push({ path: dest, origStart: start, origEnd: end });
  }
  return segs;
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. CONCATENAR SEGMENTOS
// ─────────────────────────────────────────────────────────────────────────────

function concatenar(segmentos, tipo) {
  const dest = path.join(TEMP_DIR, 'concatenado.mp4');
  if (segmentos.length === 1) { fs.copyFileSync(segmentos[0].path, dest); return dest; }

  if (tipo === 'none') {
    const txt = path.join(TEMP_DIR, 'concat.txt');
    fs.writeFileSync(txt, segmentos.map(s => `file '${s.path.replace(/\\/g, '/')}'`).join('\n'));
    ffrun(ffbin(), `-y -f concat -safe 0 -i "${txt}" -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k "${dest}"`, { timeout: 600000 });
    return dest;
  }

  // xfade — requer ffmpeg com suporte (disponível no global)
  const XFADE = 0.25;
  const duracoes = segmentos.map(s => duracaoVideo(s.path));
  const inputs = segmentos.map(s => `-i "${s.path}"`).join(' ');

  let filtro = '';
  let vAtual = '[0:v]', aAtual = '[0:a]';
  let offset = duracoes[0] - XFADE;

  for (let i = 1; i < segmentos.length; i++) {
    const vSaida = i === segmentos.length - 1 ? '[vf]' : `[v${i}]`;
    const aSaida = i === segmentos.length - 1 ? '[af]' : `[a${i}]`;
    filtro += `${vAtual}[${i}:v]xfade=transition=${tipo}:duration=${XFADE}:offset=${offset.toFixed(3)}${vSaida};`;
    filtro += `${aAtual}[${i}:a]acrossfade=d=${XFADE}${aSaida};`;
    vAtual = vSaida; aAtual = aSaida;
    offset += duracoes[i] - XFADE;
  }
  filtro = filtro.replace(/;$/, '');

  ffrun(ffbin(true),
    `-y ${inputs} -filter_complex "${filtro}" -map "[vf]" -map "[af]" ` +
    `-c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k "${dest}"`,
    { timeout: 600000 }
  );
  return dest;
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. MAPEAR TIMESTAMPS DA TRANSCRIÇÃO PARA O VÍDEO EDITADO
//
// Após o corte de silêncios, os timestamps originais do Whisper não correspondem
// mais ao vídeo editado. Precisamos remapear: para cada segmento/palavra,
// calculamos a que segundo do vídeo editado aquele momento pertence.
// ─────────────────────────────────────────────────────────────────────────────

function remapearTranscricao(transcricao, intervalos) {
  // Constrói uma tabela de mapeamento:
  // tempo_original → tempo_editado
  // Para cada intervalo de fala, o início do intervalo no original
  // mapeia para o cursor acumulado no editado.

  // Acumula quanto de fala já passou no vídeo editado
  let cursorEditado = 0;
  const mapa = intervalos.map(iv => {
    const entrada = cursorEditado;
    cursorEditado += (iv.end - iv.start);
    return { origStart: iv.start, origEnd: iv.end, editStart: entrada };
  });

  function origParaEditado(tOrig) {
    for (const m of mapa) {
      if (tOrig >= m.origStart && tOrig <= m.origEnd) {
        return m.editStart + (tOrig - m.origStart);
      }
    }
    return null; // fora de qualquer intervalo de fala (era silêncio)
  }

  // Remapeia todos os segmentos e palavras
  const segsMapeados = [];
  for (const seg of (transcricao.segments || [])) {
    const novoStart = origParaEditado(seg.start);
    const novoEnd   = origParaEditado(seg.end);
    if (novoStart === null || novoEnd === null) continue;

    const wordsMapeadas = (seg.words || []).map(w => {
      const ws = origParaEditado(w.start);
      const we = origParaEditado(w.end);
      return { word: w.word, start: ws ?? novoStart, end: we ?? novoEnd };
    }).filter(w => w.start !== null);

    segsMapeados.push({
      start: novoStart,
      end:   novoEnd,
      text:  seg.text,
      words: wordsMapeadas,
    });
  }

  return segsMapeados;
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. GERAR E APLICAR LEGENDA MOTION
//
// Fluxo:
//   a) gerarHTMLLegenda() → HTML com karaokê GSAP
//   b) Dafne renderiza o HTML em MP4 (fundo preto, mesma duração do vídeo)
//   c) FFmpeg overlay: colorkey remove o preto, sobrepõe o texto animado
// ─────────────────────────────────────────────────────────────────────────────

function renderizarLegendaHTML(htmlPath, duracao) {
  const scriptDafne = path.join(__dirname, 'daphne.js');
  const destMP4 = path.join(TEMP_DIR, 'legenda_overlay.mp4');

  log('  Dafne renderizando HTML de legenda...');

  // Dafne resolve o output como: __dirname + basename(html).replace('.html','.mp4')
  // Ou seja, SEMPRE salva na raiz da squad — independente de onde o HTML está.
  // Passamos o htmlPath absoluto para que a Dafne consiga abrir o arquivo,
  // mas o MP4 resultante vai estar em __dirname/legenda_motion.mp4
  const mp4GeradoPorDafne = path.join(__dirname, path.basename(htmlPath).replace(/\.html$/, '.mp4'));

  // Remove MP4 anterior se existir (evita confundir com resultado de run anterior)
  if (fs.existsSync(mp4GeradoPorDafne)) fs.unlinkSync(mp4GeradoPorDafne);

  const res = spawnSync('node', [scriptDafne, htmlPath, String(duracao + 0.5)], {
    cwd: __dirname,
    encoding: 'utf8',
    timeout: 300000,
    maxBuffer: 10 * 1024 * 1024,
  });

  if (res.status !== 0) {
    const errMsg = (res.stderr || res.stdout || '').slice(-600);
    throw new Error(`Dafne falhou ao renderizar legenda:\n${errMsg}`);
  }

  if (!fs.existsSync(mp4GeradoPorDafne)) {
    throw new Error(
      `Dafne não gerou o MP4 esperado.\n` +
      `Esperado em: ${mp4GeradoPorDafne}\n` +
      `stdout: ${(res.stdout || '').slice(-200)}`
    );
  }

  fs.copyFileSync(mp4GeradoPorDafne, destMP4);
  fs.unlinkSync(mp4GeradoPorDafne);
  log(`  Overlay MP4 salvo em temp/`);
  return destMP4;
}

function aplicarOverlayLegenda(videoBase, legendaMP4) {
  const dest = path.join(TEMP_DIR, 'com_legenda.mp4');

  // colorkey remove o verde chroma puro (#00FF00) — preserva o traçado preto do texto
  // similarity: quão parecido com o verde para remover (0.0-1.0)
  // blend: suavidade da borda (0.0 = duro, 0.1 = suave)
  const filtro =
    `[1:v]colorkey=color=0x00FF00:similarity=0.15:blend=0.05[legenda];` +
    `[0:v][legenda]overlay=0:0[v_final]`;

  ffrun(ffbin(true),
    `-y -i "${videoBase}" -i "${legendaMP4}" ` +
    `-filter_complex "${filtro}" ` +
    `-map "[v_final]" -map 0:a ` +
    `-c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p ` +
    `-c:a copy "${dest}"`,
    { timeout: 600000 }
  );

  return dest;
}

// ─────────────────────────────────────────────────────────────────────────────
// 10. ADICIONAR BGM
// ─────────────────────────────────────────────────────────────────────────────

function adicionarBGM(video, bgmFile, volume) {
  if (!fs.existsSync(bgmFile)) {
    log(`  AVISO: BGM não encontrada (${bgmFile}). Ignorando.`);
    return video;
  }
  const dest = path.join(TEMP_DIR, 'com_bgm.mp4');
  const dur  = duracaoVideo(video);

  ffrun(ffbin(),
    `-y -i "${video}" -i "${bgmFile}" ` +
    `-filter_complex ` +
    `"[1:a]volume=${volume},atrim=0:${dur},aloop=loop=-1:size=2000000000,atrim=0:${dur}[bgm];` +
    `[0:a][bgm]amix=inputs=2:duration=first:weights=1 ${volume}[out]" ` +
    `-map 0:v -map "[out]" ` +
    `-c:v copy -c:a aac -b:a 192k -shortest "${dest}"`,
    { timeout: 300000 }
  );
  return dest;
}

// ─────────────────────────────────────────────────────────────────────────────
// DRY RUN — mostra plano sem executar
// ─────────────────────────────────────────────────────────────────────────────

function exibirPlano(arquivos, analises) {
  const linha = '═'.repeat(58);
  console.log(`\n${linha}\n  PLANO DE CORTES (--dry-run)\n${linha}`);
  let totalFala = 0, totalSil = 0;
  for (let i = 0; i < arquivos.length; i++) {
    const a = analises[i];
    const durFala = a.intervalos.reduce((s, x) => s + (x.end - x.start), 0);
    const durSil  = a.silencios.reduce((s, x) => s + (x.end - x.start), 0);
    console.log(`\n  Clipe ${i+1}: ${path.basename(arquivos[i])}`);
    console.log(`  Duração original: ${formatarTempo(a.duracao)}`);
    console.log(`  Após corte:       ${formatarTempo(durFala)} (remove ${formatarTempo(durSil)} de silêncio)`);
    console.log(`  Segmentos de fala: ${a.intervalos.length}`);
    if (a.transcricao?.text) console.log(`  Transcrição: "${a.transcricao.text.trim().slice(0, 80)}..."`);
    totalFala += durFala; totalSil += durSil;
  }
  console.log(`\n${'─'.repeat(58)}`);
  console.log(`  Total fala: ${formatarTempo(totalFala)} | Silêncio removido: ${formatarTempo(totalSil)}`);
  console.log(`${linha}\n`);
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────────────────────

async function main() {
  const SEP = '═'.repeat(58);
  console.log(`\n${SEP}\n  ZUMBA EDITOR\n${SEP}`);

  mkdir(OUT_DIR);
  mkdir(TEMP_DIR);

  // ── 1. Coletar ───────────────────────────────────────────────
  logEtapa(1, 7, 'Coletando arquivos');
  const arquivos = coletarArquivos(CFG.inputPath);
  log(`${arquivos.length} arquivo(s) encontrado(s):`);
  arquivos.forEach((f, i) => log(`  ${i+1}. ${path.basename(f)}`));

  // ── 2. Normalizar ────────────────────────────────────────────
  logEtapa(2, 7, `Normalizando para ${CFG.resolucao} yuv420p`);
  const normalizados = [];
  for (let i = 0; i < arquivos.length; i++) {
    normalizados.push(normalizar(arquivos[i], i));
  }

  // ── 3. Transcrever e analisar ─────────────────────────────────
  logEtapa(3, 7, `Transcrevendo com Whisper (${CFG.modelo})`);
  const analises = [];

  for (let i = 0; i < normalizados.length; i++) {
    log(`Clipe ${i+1}/${normalizados.length}...`);
    const audioWav  = extrairAudio(normalizados[i], i);
    const duracao   = duracaoVideo(normalizados[i]);
    const transcricao = transcrever(audioWav, CFG.modelo);
    const silencios = detectarSilencios(audioWav, duracao, CFG.silencio);
    const intervalos = calcularIntervalosFala(silencios, duracao);

    log(`  → ${silencios.length} silêncio(s) | ${intervalos.length} segmento(s) de fala`);
    log(`  → "${transcricao.text.trim().slice(0, 80)}..."`);

    analises.push({ arquivo: arquivos[i], duracao, transcricao, silencios, intervalos });
  }

  // Salva JSON se pedido
  if (CFG.jsonOut) {
    fs.writeFileSync(CFG.jsonOut, JSON.stringify(
      analises.map((a, i) => ({ indice: i, ...a, normalizadoPath: normalizados[i] })),
      null, 2
    ));
    log(`Análise salva: ${CFG.jsonOut}`);
  }

  if (CFG.dryRun) {
    exibirPlano(arquivos, analises);
    log('--dry-run: nenhum arquivo gerado.');
    return;
  }

  // ── 4. Cortar segmentos ───────────────────────────────────────
  logEtapa(4, 7, 'Cortando silêncios');
  let todosSegmentos = [];
  for (let i = 0; i < normalizados.length; i++) {
    const segs = cortarSegmentos(normalizados[i], analises[i].intervalos, `c${i}`);
    log(`  Clipe ${i+1}: ${segs.length} segmento(s)`);
    todosSegmentos = todosSegmentos.concat(segs);
  }
  if (!todosSegmentos.length) throw new Error('Nenhum segmento de fala detectado. Verifique o áudio do material.');

  // ── 5. Concatenar ─────────────────────────────────────────────
  logEtapa(5, 7, `Concatenando ${todosSegmentos.length} segmento(s) [transição: ${CFG.transition}]`);
  let videoAtual = concatenar(todosSegmentos, CFG.transition);
  const duracaoEditado = duracaoVideo(videoAtual);
  log(`Duração do vídeo editado: ${formatarTempo(duracaoEditado)}`);

  // ── 6. Legenda motion ─────────────────────────────────────────
  if (CFG.legendas) {
    logEtapa(6, 7, `Gerando legenda motion (cor destaque: ${CFG.corDestaque})`);

    // Remapeia as transcrições de todos os clipes para o tempo do vídeo editado
    // Cada clipe usa apenas seus próprios intervalos de corte
    let offsetEditado = 0;
    const segsMapeados = [];

    for (let i = 0; i < analises.length; i++) {
      const a = analises[i];
      const segsClipe = remapearTranscricao(a.transcricao, a.intervalos);

      // Ajusta pelo offset acumulado dos clipes anteriores
      for (const seg of segsClipe) {
        segsMapeados.push({
          ...seg,
          start: seg.start + offsetEditado,
          end:   seg.end + offsetEditado,
          words: seg.words.map(w => ({
            ...w,
            start: w.start + offsetEditado,
            end:   w.end + offsetEditado,
          })),
        });
      }

      // Offset para o próximo clipe = duração da fala deste clipe
      const duracaoFalaClipe = a.intervalos.reduce((s, iv) => s + (iv.end - iv.start), 0);
      offsetEditado += duracaoFalaClipe;
    }

    log(`  ${segsMapeados.length} segmento(s) de legenda mapeados`);

    // Gera o HTML — estilo fixo, só corDestaque é configurável
    const htmlLegenda = gerarHTMLLegenda(segsMapeados, duracaoEditado, {
      corDestaque: CFG.corDestaque,
      largura:     RES_W,
      altura:      RES_H,
    });

    const htmlPath = path.join(TEMP_DIR, 'legenda_motion.html');
    fs.writeFileSync(htmlPath, htmlLegenda, 'utf8');
    log(`  HTML gerado: ${htmlPath}`);

    // Renderiza via Dafne
    const legendaMP4 = renderizarLegendaHTML(htmlPath, duracaoEditado);
    log(`  Overlay MP4: ${legendaMP4}`);

    // Aplica overlay
    log('  Aplicando overlay colorkey...');
    videoAtual = aplicarOverlayLegenda(videoAtual, legendaMP4);
  } else {
    logEtapa(6, 7, 'Legendas não solicitadas — pulando');
  }

  // ── 7. BGM ────────────────────────────────────────────────────
  if (CFG.bgmFile) {
    logEtapa(7, 7, `Adicionando BGM (volume: ${CFG.bgmVolume})`);
    videoAtual = adicionarBGM(videoAtual, CFG.bgmFile, CFG.bgmVolume);
  } else {
    logEtapa(7, 7, 'BGM não solicitada — pulando');
  }

  // ── Output ────────────────────────────────────────────────────
  mkdir(path.dirname(CFG.outputFile));
  fs.copyFileSync(videoAtual, CFG.outputFile);

  const durFinal = duracaoVideo(CFG.outputFile);
  const mbFinal  = (fs.statSync(CFG.outputFile).size / 1024 / 1024).toFixed(1);

  console.log(`\n${SEP}\n  CONCLUÍDO\n${SEP}`);
  console.log(`  Arquivo:  ${CFG.outputFile}`);
  console.log(`  Duração:  ${formatarTempo(durFinal)}`);
  console.log(`  Tamanho:  ${mbFinal} MB`);
  console.log(`${SEP}\n`);

  limparTemp();
}

main().catch(err => {
  console.error(`\n[Scrappy] ERRO: ${err.message}`);
  process.exit(1);
});
