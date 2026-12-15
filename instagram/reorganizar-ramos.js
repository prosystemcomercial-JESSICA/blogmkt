// Grade editorial por ramo (pedido da Jessica, 15/12/2026): 3 posts por dia, todos do mesmo ramo.
// Seg/Qua/Sex = Farmácia; Ter/Qui/Sáb = Padaria; Domingo = geral. Estático 12h30, carrossel 18h, Reels 19h30.
// Move cada post "agendado" para o dia livre mais próximo do seu ramo; datas fixas não saem do dia.
// Uso: node instagram/reorganizar-ramos.js [--gravar]
const fs = require('fs');
const path = require('path');
const ARQ = path.join(__dirname, 'agenda.json');
const agenda = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
const INICIO = '2026-12-15', FIM = '2027-01-31';
const HORA = { imagem: '12:30', carrossel: '18:00', reels: '19:30' };
const VAGA = { imagem: 'estatico', carrossel: 'carrossel', reels: 'reels' };

// Datas fixas: o dia fica com o ramo da peça (null = mantém o ramo do dia da semana).
const FIXAS = {
  'padaria-ponto-equipe-v1': ['2026-12-15', null],
  'frase-escala-hoje-v2': ['2026-12-16', null],
  'natal-v5': ['2026-12-25', null],
  'ano-novo-v3': ['2027-01-01', null],
  'padaria-dia-de-reis-v1': ['2027-01-06', 'padaria'],
  'carrossel-farmacia-atencao-farmaceutica-v2': ['2027-01-19', 'farmacia'], // capa diz "Amanhã é o Dia do Farmacêutico"
  'farmacia-dia-do-farmaceutico-v2': ['2027-01-20', null],
  'frase-janeiro-roxo-v2': ['2027-01-31', null],
};
const ramoDoPost = (p) => /padaria/.test(p.id) ? 'padaria' : /farmacia/.test(p.id) ? 'farmacia' : 'geral';
const ramoDaSemana = (d) => ['geral', 'farmacia', 'padaria', 'farmacia', 'padaria', 'farmacia', 'padaria'][new Date(d + 'T12:00:00-03:00').getDay()];
const somaDias = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);

const dias = {};
for (let d = INICIO; d <= FIM; d = somaDias(d, 1)) dias[d] = { ramo: ramoDaSemana(d), estatico: null, carrossel: null, reels: null };
for (const [id, [d, r]] of Object.entries(FIXAS)) if (r) dias[d].ramo = r;

const mover = agenda.filter((p) => p.status === 'agendado' && p.tipo !== 'stories' && p.quando.slice(0, 10) >= INICIO)
  .sort((a, b) => (a.id in FIXAS ? 0 : 1) - (b.id in FIXAS ? 0 : 1) || a.quando.localeCompare(b.quando));

const mudancas = [];
for (const p of mover) {
  const antes = p.quando.slice(0, 10), vaga = VAGA[p.tipo], ramo = ramoDoPost(p);
  let alvo = FIXAS[p.id]?.[0];
  // Procura o dia livre mais próximo do ramo (empate: o mais cedo). Post geral que não cabe no domingo vai a qualquer dia livre.
  for (const aceita of [(d) => dias[d].ramo === ramo, (d) => ramo === 'geral']) {
    for (let k = 0; !alvo && k < 60; k++)
      for (const d of [somaDias(antes, -k), somaDias(antes, k)])
        if (!alvo && dias[d] && !dias[d][vaga] && aceita(d)) alvo = d;
    if (alvo) break;
  }
  if (!alvo) throw new Error(`Sem vaga para ${p.id}`);
  if (dias[alvo][vaga]) throw new Error(`Vaga ocupada em ${alvo}: ${p.id}`);
  dias[alvo][vaga] = p.id;
  const quando = `${alvo}T${HORA[p.tipo]}:00-03:00`;
  if (quando !== p.quando) { mudancas.push(`${antes} -> ${alvo} ${HORA[p.tipo]}  ${p.tipo.padEnd(9)} ${p.id}`); p.quando = quando; p.nota = `${p.nota || ''} Remanejado em 15/12/2026 para o dia de ${dias[alvo].ramo} (grade 3 por dia).`.trim(); }
}

// Conferência: nenhum post fora do ramo do dia, exceto os gerais.
for (const [d, v] of Object.entries(dias)) for (const vaga of ['estatico', 'carrossel', 'reels']) {
  const id = v[vaga]; if (!id) continue;
  const r = ramoDoPost({ id });
  console.assert(r === 'geral' || r === v.ramo || id in FIXAS, `Ramo trocado em ${d}: ${id}`);
}

console.log(mudancas.join('\n') || 'Nada a mudar.');
console.log(`\n${mudancas.length} posts mudam de data.`);
fs.writeFileSync(path.join(__dirname, 'grade-ramos.json'), JSON.stringify(dias, null, 2) + '\n');
if (process.argv.includes('--gravar')) {
  fs.writeFileSync(ARQ, JSON.stringify(agenda, null, 2) + '\n');
  console.log('agenda.json gravada.');
}
