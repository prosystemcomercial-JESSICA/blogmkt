// Grade editorial por ramo (pedido da Jessica, 15/12/2026): 3 posts por dia, todos do mesmo ramo.
// Seg/Qua/Sex = Farmácia; Ter/Qui/Sáb = Padaria; Domingo = geral. Estático 12h30, carrossel 18h, Reels 19h30.
// Encher os dias mais próximos (15/12/2026): cada post "agendado" vai para o PRIMEIRO dia livre do seu ramo a partir
// de INICIO, na ordem em que já estava. Datas fixas não saem do dia; posts que falam de data respeitam JANELA.
// Post geral só entra no domingo. Uso: node instagram/reorganizar-ramos.js [--gravar]
const fs = require('fs');
const path = require('path');
const ARQ = path.join(__dirname, 'agenda.json');
const agenda = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
const INICIO = '2026-12-16', FIM = '2027-02-28';
const HORA = { imagem: '12:30', carrossel: '18:00', reels: '19:30' };
const VAGA = { imagem: 'estatico', carrossel: 'carrossel', reels: 'reels' };

// Datas fixas: o dia fica com o ramo da peça (null = mantém o ramo do dia da semana).
const FIXAS = {
  'frase-escala-hoje-v2': ['2026-12-16', null],
  'natal-v5': ['2026-12-25', null],
  'ano-novo-v3': ['2027-01-01', null],
  'padaria-dia-de-reis-v1': ['2027-01-06', 'padaria'],
  'carrossel-farmacia-atencao-farmaceutica-v2': ['2027-01-19', 'farmacia'], // capa diz "Amanhã é o Dia do Farmacêutico"
  'farmacia-dia-do-farmaceutico-v2': ['2027-01-20', null],
  'frase-janeiro-roxo-v2': ['2027-01-31', null],
};
// [não antes de, até]: tirado da legenda ("hoje", Natal, "passadas as festas", "em janeiro"...).
const JANELA = {
  'padaria-lucro-panetone-v1': [null, '2026-12-23'],
  'padaria-horario-festas-v1': [null, '2026-12-22'], // "publique hoje e repita na véspera"
  'farmacia-sangria-natal-v1': [null, '2026-12-23'],
  'reels-padaria-encomendas': [null, '2026-12-23'],
  'fim-de-ano-3-numeros-v1': [null, '2026-12-24'], // "tire esses números antes das festas"
  'reels-farmacia-sangria': [null, '2026-12-31'],
  'reels-farmacia-validade-v4': [null, '2026-12-31'], // "dezembro é um bom mês"
  'reels-3-numeros-2026': [null, '2026-12-31'],
  'estatico-padaria-vende-muito-lucra-pouco': [null, '2026-12-31'], // "antes de virar o ano"
  'frase-padaria-sobra-v1': ['2026-12-26', null], // "passado o Natal"
  'padaria-preco-2027-v1': ['2027-01-02', null], // "a CBS começou a valer agora em janeiro"
  'padaria-simples-nota-v2': ['2027-01-02', null], // "desde 1º de janeiro"
  'frase-padaria-cadastro-v1': ['2027-01-04', null], // "movimento menor de janeiro"
  'frase-padaria-contagem-v1': ['2027-01-04', null],
  'padaria-login-ferias-v1': ['2027-01-04', null],
  'carrossel-padaria-lucro-por-produto-v2': ['2027-01-02', null], // "passado o fim de ano"
  'reels-padaria-sobra-de-pao': ['2027-01-02', null], // "passadas as festas"
  'frase-padaria-registro-sobras-v2': ['2027-01-02', null],
  'frase-janeiro-branco-v1': ['2027-01-03', null],
  'reels-avisos-whatsapp': ['2027-01-10', null], // não repetir o estático do mesmo assunto (03/01)
  'padaria-carnaval-producao-v1': ['2027-01-23', null], // Carnaval 2027: 6 a 9/02
};
const ramoDoPost = (p) => /padaria/.test(p.id) ? 'padaria' : /farmacia/.test(p.id) ? 'farmacia' : 'geral';
const ramoDaSemana = (d) => ['geral', 'farmacia', 'padaria', 'farmacia', 'padaria', 'farmacia', 'padaria'][new Date(d + 'T12:00:00-03:00').getDay()];
const somaDias = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);

const dias = {};
for (let d = INICIO; d <= FIM; d = somaDias(d, 1)) dias[d] = { ramo: ramoDaSemana(d), estatico: null, carrossel: null, reels: null };
for (const [, [d, r]] of Object.entries(FIXAS)) if (r) dias[d].ramo = r;

const mover = agenda.filter((p) => p.status === 'agendado' && p.tipo !== 'stories' && p.quando.slice(0, 10) >= INICIO)
  .sort((a, b) => (a.id in FIXAS ? 0 : 1) - (b.id in FIXAS ? 0 : 1) || a.quando.localeCompare(b.quando));

const mudancas = [];
for (const p of mover) {
  const antes = p.quando.slice(0, 10), vaga = VAGA[p.tipo], ramo = ramoDoPost(p);
  const [desde, ate] = JANELA[p.id] || [];
  let alvo = FIXAS[p.id]?.[0];
  for (let d = desde && desde > INICIO ? desde : INICIO; !alvo && d <= FIM; d = somaDias(d, 1))
    if (dias[d].ramo === ramo && !dias[d][vaga]) alvo = d;
  if (!alvo) throw new Error(`Sem vaga para ${p.id}`);
  if (ate && alvo > ate) throw new Error(`${p.id} cairia em ${alvo}, depois do limite ${ate}`);
  if (dias[alvo][vaga]) throw new Error(`Vaga ocupada em ${alvo}: ${p.id}`);
  dias[alvo][vaga] = p.id;
  const quando = `${alvo}T${HORA[p.tipo]}:00-03:00`;
  if (quando !== p.quando) { mudancas.push(`${antes} -> ${alvo} ${HORA[p.tipo]}  ${p.tipo.padEnd(9)} ${p.id}`); p.quando = quando; p.nota = `${p.nota || ''} Remanejado em 15/12/2026 para o dia de ${dias[alvo].ramo} mais próximo (grade 3 por dia).`.trim(); }
}

// Conferência: nenhum post fora do ramo do dia, exceto as datas fixas; nenhum dia com dois posts na mesma vaga.
for (const [d, v] of Object.entries(dias)) for (const vaga of ['estatico', 'carrossel', 'reels']) {
  const id = v[vaga]; if (!id) continue;
  console.assert(ramoDoPost({ id }) === v.ramo || id in FIXAS, `Ramo trocado em ${d}: ${id}`);
}
const porVaga = {};
for (const p of agenda) if (p.status === 'agendado' && p.tipo !== 'stories' && p.quando >= INICIO) {
  const k = p.quando.slice(0, 10) + VAGA[p.tipo];
  console.assert(!porVaga[k], `Duas peças na mesma vaga: ${porVaga[k]} e ${p.id}`); porVaga[k] = p.id;
}

console.log(mudancas.join('\n') || 'Nada a mudar.');
console.log(`\n${mudancas.length} posts mudam de data.`);
fs.writeFileSync(path.join(__dirname, 'grade-ramos.json'), JSON.stringify(dias, null, 2) + '\n');
if (process.argv.includes('--gravar')) {
  fs.writeFileSync(ARQ, JSON.stringify(agenda, null, 2) + '\n');
  console.log('agenda.json gravada.');
}
