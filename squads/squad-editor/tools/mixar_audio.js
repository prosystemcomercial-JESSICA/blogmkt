// Mixa narração + efeitos em estéreo 48 kHz a -14 LUFS (regra 7 de docs/regras-producao-reels.md).
// Uso: node tools/mixar_audio.js <mapa.json> <saida.mp3>
// mapa: { "voz": "a.mp3", "sfx": [{ "file": "b.ogg", "t": 1.2, "pico": -16, "dur": 0.6 }] }; caminhos relativos ao mapa.
// "pico" é o volume final do efeito em dB: cada arquivo é medido antes, porque a biblioteca tem gravações muito desiguais.
const { spawnSync } = require('child_process');
const fs = require('fs'), path = require('path');
const [mapaArq, saida] = process.argv.slice(2);
if (!mapaArq || !saida) { console.log('Uso: node tools/mixar_audio.js <mapa.json> <saida.mp3>'); process.exit(2); }
const ff = args => { const r = spawnSync('ffmpeg', ['-hide_banner', '-y', ...args], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); return r.stderr; };
const mapa = JSON.parse(fs.readFileSync(mapaArq, 'utf8')), base = path.dirname(path.resolve(mapaArq));
const faixas = [{ file: mapa.voz, t: 0 }, ...mapa.sfx].map(f => ({ ...f, file: path.resolve(base, f.file) }));
const fmt = 'aformat=sample_rates=48000:channel_layouts=stereo';
const filtros = faixas.map((f, i) => {
  const corte = f.dur ? `,atrim=0:${f.dur},afade=t=out:st=${f.dur * 0.7}:d=${f.dur * 0.3}` : '';
  const medida = f.pico === undefined ? null : ff(['-i', f.file, '-af', `${fmt}${corte},volumedetect`, '-f', 'null', '-']).match(/max_volume: (-?[\d.]+)/);
  const ganho = medida ? f.pico - parseFloat(medida[1]) : 0;
  return `[${i}:a]${fmt}${corte},volume=${ganho}dB,adelay=${Math.round(f.t * 1000)}:all=1[a${i}]`;
});
filtros.push(faixas.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${faixas.length}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,${fmt}[a]`);
ff([...faixas.flatMap(f => ['-i', f.file]), '-filter_complex', filtros.join(';'), '-map', '[a]', '-b:a', '192k', saida]);
console.log(ff(['-i', saida, '-af', 'ebur128=peak=true', '-f', 'null', '-']).split('Summary:')[1].match(/(I|Peak): +-?[\d.]+ \w+/g).join(' | '));
