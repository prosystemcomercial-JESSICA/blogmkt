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
  'reels-farmacia-sangria': ['2026-12-16', null], // Reels de hoje (16/12) não muda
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
  'carrossel-geral-janeiro-fechou': ['2027-01-31', null],
};
const ramoDoPost = (p) => /padaria/.test(p.id) ? 'padaria' : /farmacia/.test(p.id) ? 'farmacia' : 'geral';
const ramoDaSemana = (d) => ['geral', 'farmacia', 'padaria', 'farmacia', 'padaria', 'farmacia', 'padaria'][new Date(d + 'T12:00:00-03:00').getDay()];
const somaDias = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);

const dias = {};
for (let d = INICIO; d <= FIM; d = somaDias(d, 1)) dias[d] = { ramo: ramoDaSemana(d), estatico: null, carrossel: null, reels: null };
for (const [, [d, r]] of Object.entries(FIXAS)) if (r) dias[d].ramo = r;
// Vaga já usada (publicado, erro, manual) ou com horário que já passou não recebe post: o publicador soltaria na hora.
const AGORA = new Date();
const passou = (d, tipo) => new Date(`${d}T${HORA[tipo]}:00-03:00`) <= AGORA;
for (const p of agenda) if (p.status !== 'agendado' && p.tipo !== 'stories' && dias[p.quando.slice(0, 10)]) dias[p.quando.slice(0, 10)][VAGA[p.tipo]] = p.id;

const futuros = agenda.filter((p) => p.status === 'agendado' && p.tipo !== 'stories' && p.quando.slice(0, 10) >= INICIO)
  .sort((a, b) => (a.id in FIXAS ? 0 : 1) - (b.id in FIXAS ? 0 : 1) || a.quando.localeCompare(b.quando));
const mover = futuros.filter((p) => p.tipo !== 'reels');

// Estilo de cada Reels (Inspirações; outputs/criativos/reels/12-estilos/LEIA.md). Regra da Jessica (16/12/2026): o mesmo
// estilo não sai em sequência; só pode repetir em dois Reels seguidos se um for de padaria e o outro de farmácia, e o
// terceiro já é de outro estilo. Reels sem estilo listado conta como estilo único.
const ESTILO = {
  'reels-farmacia-sangria': 'Painel Noturno', 'reels-padaria-relatorios-favoritos': 'Vitrine Flutuante',
  'reels-padaria-ticket-medio': 'Azul Pop', 'reels-suporte-troca-de-sistema': 'Cascata 3D',
  'reels-padaria-encomendas': 'Cursor Guia', 'reels-farmacia-regras-desconto': 'Manual em Fichas',
  'reels-padaria-rentabilidade-produto': 'Névoa de Cor', 'reels-farmacia-metas-funcionarios': 'Conversa Guiada',
  'reels-padaria-comprar-no-olho': 'Frase Digitada', 'reels-3-numeros-2026': 'Especialista com Números',
  'reels-farmacia-uso-continuo': 'Frase Digitada', 'reels-padaria-sobrando-faltando': 'Pôster Editorial',
  'reels-farmacia-nota-em-etapas': 'Etapas na Linha', 'reels-padaria-nota-produto-errado': 'Mesa de Papel',
  'reels-farmacia-sncr-marco-2027': 'Linha do Tempo Viva', 'reels-padaria-fardo-entra-como-um': 'Mesa de Papel',
  'reels-geral-26-funcoes': 'Cascata 3D', 'reels-farmacia-reposicao-semana': 'Conversa Guiada',
  'reels-padaria-preco-custo-operar': 'Névoa de Cor', 'reels-padaria-pix-cartao-dinheiro': 'Vidro e Profundidade',
  'reels-padaria-sobra-de-pao': 'Objetos Metáfora', 'reels-farmacia-falta-de-produto': 'Tipografia Suíça',
  'reels-avisos-whatsapp': 'Clean Apple', 'reels-farmacia-lote-recebe-ao-vende': 'Etapas na Linha',
  'reels-padaria-conta-markup': 'Conta na Tela', 'reels-farmacia-conta-desconto': 'Conta na Tela',
  'reels-farmacia-popular-receitas': 'Cidade em Miniatura', 'reels-farmacia-quarta-da-fralda': 'Cidade em Miniatura',
  'reels-geral-linha-reforma-nota': 'Linha do Tempo Viva', 'reels-farmacia-linha-farmacia-mercado': 'Linha do Tempo Viva',
  'reels-farmacia-palavra-conferencia': 'Uma Palavra por Batida', 'reels-farmacia-cascata-dia-farmacia': 'Cascata 3D',
  'reels-padaria-preco-2027': 'Conta na Tela',
};
const estilo = (id) => ESTILO[id] || (/cidade/.test(id) ? 'Cidade em Miniatura' : id);
const podeSeguir = (antes, id, ramo) => {
  const [a, b] = antes.slice(-2).reverse(); // a = Reels anterior, b = o de antes dele
  if (!a || a.estilo !== estilo(id)) return true;
  return [a.ramo, ramo].sort().join() === 'farmacia,padaria' && (!b || b.estilo !== a.estilo);
};
console.assert(podeSeguir([{ estilo: 'Conta na Tela', ramo: 'padaria' }], 'reels-farmacia-conta-desconto', 'farmacia'));
console.assert(!podeSeguir([{ estilo: 'Conta na Tela', ramo: 'farmacia' }], 'reels-farmacia-conta-desconto', 'farmacia'));
console.assert(!podeSeguir([{ estilo: 'Conta na Tela', ramo: 'farmacia' }, { estilo: 'Conta na Tela', ramo: 'padaria' }], 'reels-farmacia-conta-desconto', 'farmacia'));

// Reels ainda "Para aprovar" no Orbit entram depois dos aprovados, só para a data combinada (gravada na fila).
const FILAS_PENDENTES = ['para-aprovar-reels-jan.json'];
const naAgenda = new Set(agenda.map((p) => p.id));
const filas = Object.fromEntries(FILAS_PENDENTES.map((f) => [f, JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8'))]));
const pendentes = Object.values(filas).flat().filter((x) => (x.tipo || 'reels') === 'reels' && !naAgenda.has(x.origem_id))
  .map((x) => ({ id: x.origem_id, quando: `${x.data}T${x.hora}`, fila: x }));
for (const x of Object.values(filas).flat()) JANELA[x.origem_id] ??= ['2027-01-02', null]; // feitos para janeiro

const mudancas = [];
const reelsAntes = [];
let reelsAprov = futuros.filter((p) => p.tipo === 'reels'), reelsPend = [...pendentes];
for (let d = INICIO; d <= FIM && (reelsAprov.length || reelsPend.length); d = somaDias(d, 1)) {
  const ramo = dias[d].ramo;
  const cabe = (p) => { const [desde, ate] = JANELA[p.id] || []; const r = ramoDoPost(p);
    return (FIXAS[p.id]?.[0] ?? d) === d && r === ramo && !passou(d, 'reels') && (!desde || d >= desde) && podeSeguir(reelsAntes, p.id, r); };
  const vencidos = reelsAprov.filter((p) => (JANELA[p.id] || [])[1] < d);
  if (vencidos.length) throw new Error(`Reels passou do limite: ${vencidos.map((p) => p.id)}`);
  // Entre os que cabem: primeiro o que tem prazo perto; depois o estilo que mais sobra (espalha os repetidos,
  // como a Cidade em Miniatura); empate, a data em que já estava.
  const sobra = {}; for (const x of [...reelsAprov, ...reelsPend]) sobra[estilo(x.id)] = (sobra[estilo(x.id)] || 0) + 1;
  const prazo = (x) => (JANELA[x.id] || [])[1] || '9999';
  const melhor = (lista) => lista.filter(cabe).sort((x, y) => (y.id in FIXAS) - (x.id in FIXAS) || (prazo(x) < somaDias(d, 4) ? 0 : 1) - (prazo(y) < somaDias(d, 4) ? 0 : 1)
    || sobra[estilo(y.id)] - sobra[estilo(x.id)] || x.quando.localeCompare(y.quando))[0];
  let p = melhor(reelsAprov), pend = false;
  if (!p) { p = melhor(reelsPend); pend = !!p; }
  if (!p) continue;
  if (pend) reelsPend = reelsPend.filter((x) => x !== p); else reelsAprov = reelsAprov.filter((x) => x !== p);
  dias[d].reels = p.id;
  reelsAntes.push({ estilo: estilo(p.id), ramo });
  if (pend) { p.fila.data = d; p.fila.hora = HORA.reels; continue; }
  const quando = `${d}T${HORA.reels}:00-03:00`;
  if (quando !== p.quando) { mudancas.push(`${p.quando.slice(0, 10)} -> ${d} 19:30  reels     ${p.id} (${estilo(p.id)})`); p.quando = quando; p.nota = `${p.nota || ''} Remanejado em 16/12/2026: estilo de Reels sem repetir em sequência.`.trim(); }
}
if (process.argv.includes('--reels')) for (const [d, v] of Object.entries(dias)) if (v.reels) console.log(d, v.ramo.padEnd(8), v.reels, '·', estilo(v.reels));
if (reelsAprov.length) throw new Error(`Reels sem vaga: ${reelsAprov.map((p) => p.id)}`);
for (const x of reelsPend) { x.fila.data = null; console.log('Pendente sem vaga (falta Reels de outro estilo):', x.id); }

for (const p of mover) {
  const antes = p.quando.slice(0, 10), vaga = VAGA[p.tipo], ramo = ramoDoPost(p);
  const [desde, ate] = JANELA[p.id] || [];
  let alvo = FIXAS[p.id]?.[0];
  for (let d = desde && desde > INICIO ? desde : INICIO; !alvo && d <= FIM; d = somaDias(d, 1))
    if (dias[d].ramo === ramo && !dias[d][vaga] && !passou(d, p.tipo)) alvo = d;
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
  for (const [f, fila] of Object.entries(filas)) fs.writeFileSync(path.join(__dirname, f), JSON.stringify(fila, null, 1) + '\n');
  console.log('agenda.json e filas de Reels pendentes gravadas.');
}
