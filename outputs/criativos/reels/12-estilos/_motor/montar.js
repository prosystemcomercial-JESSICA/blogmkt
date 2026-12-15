// Fecha um Reels do motor: node _motor/montar.js <pasta> [--render]
// 1. lê window.SFX da animação e grava audio.json; 2. mixa voz + efeitos (mixar_audio.js) em audio.mp3;
// 3. confere zona segura e tamanho de texto (checar_margens.js); 4. prancha de quadros; 5. com --render, o MP4.
const puppeteer = require(require.resolve('puppeteer', { paths: [require('path').resolve(__dirname, '../../../../../squads/squad-editor/tools')] }));
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const T = path.resolve(__dirname, '../../../../../squads/squad-editor/tools');
const pasta = path.resolve(process.argv[2]), html = path.join(pasta, 'animacao.html');
const SONS = { // arquivo(s), volume final em dB, corte em s (regra 7: família limpa de interface)
  whoosh: [['whoosh.ogg'], -17, .5], pop: [['pop.ogg', 'fs-824189-pop-in-sfx.ogg', 'fs-447910-plop.ogg'], -18],
  drop: [['kenney-interface-drop-001.ogg', 'kenney-interface-drop-002.ogg', 'kenney-interface-drop-003.ogg'], -17],
  click: [['click.ogg', 'fs-467951-ui-button-click.ogg'], -20], tick: [['tick.ogg'], -21],
  impact: [['kenney-impact-impactsoft-heavy-000.ogg', 'kenney-impact-impactsoft-heavy-001.ogg'], -14],
  ding: [['kenney-digital-powerup1.ogg', 'kenney-digital-powerup2.ogg', 'kenney-digital-powerup3.ogg'], -18],
  riser: [['fs-685256-riser-sound-effect-short-wav.ogg'], -21, 1.2], tecla: [['fs-467951-ui-button-click.ogg'], -25],
};
(async () => {
  const b = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage(); const erros = [];
  p.on('pageerror', e => erros.push(e.message)); p.on('console', m => m.type() === 'error' && erros.push(m.text()));
  await p.setViewport({ width: 1080, height: 1920 });
  await p.goto('file:///' + html.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await p.waitForFunction(() => window.PRONTO || false, { timeout: 20000 }).catch(() => {});
  const r = await p.evaluate(() => ({ sfx: window.SFX, dur: tl ? tl.duration() : 0 }));
  await b.close();
  if (erros.length || !r.dur) { console.error('ERRO na animação:', erros.join(' | ')); process.exit(1); }
  const uso = {}, sfx = r.sfx.sort((a, c) => a.t - c.t).map(s => {
    // tipo fora da tabela = código do banco de sons do Orbit (orbit_listar_sons), arquivo em squad-editor/sfx
    const [arqs, pico, dur] = SONS[s.tipo] || [[s.tipo.replace(/\.ogg$/, '') + '.ogg'], -18];
    if (!fs.existsSync(path.join(T, '../sfx', arqs[0]))) throw new Error('som fora do banco: ' + s.tipo); uso[s.tipo] = (uso[s.tipo] || 0) + 1;
    const f = arqs[(uso[s.tipo] - 1) % arqs.length];
    return { file: path.relative(pasta, path.join(T, '../sfx', f)).replace(/\\/g, '/'), t: Math.max(0, s.tipo === 'riser' ? s.t - 1.2 : s.t), pico: s.pico ?? pico, ...(dur && { dur }) };
  });
  fs.writeFileSync(path.join(pasta, 'audio.json'), JSON.stringify({ voz: 'narracao.mp3', sfx }, null, 1));
  const run = (...a) => { try { return execFileSync('node', a, { encoding: 'utf8', cwd: pasta }); } catch (e) { return (e.stdout || '') + (e.stderr || ''); } };
  console.log(path.basename(pasta), `${r.dur.toFixed(1)} s, ${sfx.length} efeitos`);
  console.log(' áudio:', run(path.join(T, 'mixar_audio.js'), 'audio.json', 'audio.mp3').trim());
  console.log(' margens:', run(path.join(T, 'checar_margens.js'), 'animacao.html').trim());
  run(path.join(T, 'render_quadros.js'), 'animacao.html', '--prancha', 'prancha.jpg', '0.5');
  if (process.argv.includes('--render')) console.log(run(path.join(T, 'render_quadros.js'), 'animacao.html', 'video.mp4', 'audio.mp3').trim());
})().catch(e => { console.error(e); process.exit(1); });
