// LEGENDA MOTION TEMPLATE
// Gera HTML com legendas animadas estilo karaokê — palavra atual destacada na cor da marca.
// Renderizado pela Dafne em MP4 com fundo preto, depois sobreposto via FFmpeg colorkey.
//
// ZERO dependências externas — sem CDN, sem GSAP, funciona 100% offline no Puppeteer.
//
// Uso:
//   const { gerarHTMLLegenda } = require('./legenda_motion_template');
//   const html = gerarHTMLLegenda(segmentos, duracaoTotal, opcoes);

'use strict';

// ─────────────────────────────────────────────────────────────────────────────
// ZONAS SEGURAS DO INSTAGRAM REELS — 1080x1920px
//
// Referência visual (tela de 1920px de altura, de cima para baixo):
//
//   0px ─────────────────────────────── topo absoluto
//   ~150px ── zona coberta pela barra de status/notch
//   ~250px ── início da zona de conteúdo segura (superior)
//             [GANCHO / TÍTULO pode ficar aqui — acima do rosto]
//   ...
//   ~1200px ── abaixo da metade do vídeo
//             [LEGENDA DE TRANSCRIÇÃO — centro-inferior]
//   ~1420px ── início da zona de risco inferior
//   ~1520px ── botões de curtida / comentário / compartilhar (lado direito)
//   ~1600px ── foto de perfil + nome do usuário (rodapé do Reels)
//   ~1700px ── descrição da legenda do post
//   1920px ── fundo absoluto
//
// ZONA SEGURA PARA LEGENDA DE TRANSCRIÇÃO:
//   top: 1200px → bottom: 1400px (200px de altura disponível)
//   Centro Y ideal: ~1300px
//   Isso coloca o texto abaixo do rosto e ACIMA dos botões de interação.
//
// ─────────────────────────────────────────────────────────────────────────────

const LAYOUT = {
  // Topo do bloco de legenda em px (Y absoluto na tela de 1920px)
  // 560px do fundo = zona segura validada em produção (acima dos botões do Reels)
  // Para 1920px de altura: 1920 - 560 = 1360px
  POSICAO_Y_TOPO: null, // calculado dinamicamente: altura - 560

  // Altura máxima do bloco de legenda (2 linhas de texto)
  // Garante que não ultrapassa 1450px (inicio da zona de risco dos botões)
  ALTURA_MAX_BLOCO: 180,

  // Palavras por card — 4 palavras cabe confortavelmente em 1-2 linhas
  // sem forçar fonte menor. 5 é o máximo absoluto.
  MAX_PALAVRAS_POR_CARD: 4,

  // Antecipação do destaque em ms — o karaokê parece mais natural quando
  // a palavra destaca ANTES de ser ouvida (80ms ≈ delay de percepção auditiva)
  ANTECIPACAO_DESTAQUE_MS: 80,

  // Fade de entrada/saída em ms
  FADE_IN_MS:  100,
  FADE_OUT_MS: 80,
};

// ─────────────────────────────────────────────────────────────────────────────
// CORREÇÃO GRAMATICAL BÁSICA
// ─────────────────────────────────────────────────────────────────────────────

const CORRECOES = {
  // Conjunções e preposições que nunca devem aparecer maiúsculas no meio da frase
  minusculas: new Set(['de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'nos', 'nas',
    'a', 'o', 'as', 'os', 'e', 'ou', 'para', 'por', 'com', 'sem', 'sob',
    'sobre', 'até', 'após', 'ante', 'entre', 'que', 'se', 'mas', 'pois']),
};

function corrigirPalavra(palavra, ehPrimeira) {
  let w = palavra.trim();
  if (!w) return w;

  // Remove pontuação antes do processamento de capitalização
  const pontuacao = w.match(/[.,!?;:]+$/) ? w.match(/[.,!?;:]+$/)[0] : '';
  const base = w.replace(/[.,!?;:]+$/, '');

  // Primeira palavra do card sempre começa maiúscula
  if (ehPrimeira) {
    return base.charAt(0).toUpperCase() + base.slice(1).toLowerCase() + pontuacao;
  }

  // Palavras no meio: conjunções/preposições ficam minúsculas
  if (CORRECOES.minusculas.has(base.toLowerCase())) {
    return base.toLowerCase() + pontuacao;
  }

  return base + pontuacao;
}

// ─────────────────────────────────────────────────────────────────────────────
// SEGMENTAÇÃO EM CARDS
// ─────────────────────────────────────────────────────────────────────────────

function segmentosParaCards(segmentos, maxPalavras = LAYOUT.MAX_PALAVRAS_POR_CARD) {
  const cards = [];

  for (const seg of segmentos) {
    const words = (seg.words || []).filter(w => w.word && w.word.trim());
    if (!words.length) continue;

    for (let i = 0; i < words.length; i += maxPalavras) {
      const grupo = words.slice(i, i + maxPalavras);
      if (!grupo.length) continue;

      const wordsNormalizadas = grupo.map((w, idx) => ({
        word:  corrigirPalavra(w.word.replace(/^\s+/, ''), idx === 0),
        start: w.start,
        end:   w.end,
      }));

      cards.push({
        start: grupo[0].start,
        end:   grupo[grupo.length - 1].end,
        words: wordsNormalizadas,
      });
    }
  }

  return cards;
}

// ─────────────────────────────────────────────────────────────────────────────
// GERADOR DE HTML
// ─────────────────────────────────────────────────────────────────────────────

function gerarHTMLLegenda(segmentos, duracaoTotal, opcoes = {}) {
  // Resolução configurável (padrão Reels 1080x1920)
  const largura = opcoes.largura || 1080;
  const altura  = opcoes.altura  || 1920;
  const escala  = altura / 1920;

  // ── ESTILO PADRÃO FIXO ──────────────────────────────────────────────────────
  // Fonte: Poppins Bold 700, 56px (embutida como base64 — offline)
  // Posição: 560px do fundo (zona segura Reels — acima dos botões de interação)
  // Largura máxima: 85% da tela (9px de margem lateral)
  // Cor do texto: branco puro com contorno preto 8 direções
  // Cor de destaque: configurável via opcoes.corDestaque (padrão: #AAFF00)
  // ────────────────────────────────────────────────────────────────────────────
  const fontSize       = Math.round(56 * escala);
  const corDestaque    = opcoes.corDestaque || '#AAFF00';
  const corTexto       = '#FFFFFF';
  const maxLargura     = Math.round(largura * 0.85);
  const maxPalavras    = LAYOUT.MAX_PALAVRAS_POR_CARD;
  const posicaoY       = Math.round(560 * escala);
  const alturaMaxBloco = Math.round(LAYOUT.ALTURA_MAX_BLOCO * escala);

  const cards = segmentosParaCards(segmentos, maxPalavras);

  if (!cards.length) {
    // Sem transcrição — HTML mínimo que apenas sinaliza fim para a Dafne
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"></head>` +
      `<body style="background:#000;width:${largura}px;height:${altura}px;overflow:hidden;">` +
      `<script>window._animStartPerf=performance.now();` +
      `setTimeout(function(){document.title='READY';},${Math.ceil(duracaoTotal*1000)+500});` +
      `<\/script></body></html>`;
  }

  const cardsJS = JSON.stringify(cards);

  // lineHeight em px para cálculo de max-height do container
  const lineHeight = Math.round(fontSize * 1.35);

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<style>
  @font-face {
    font-family: 'Poppins';
    font-weight: 700;
    font-style: normal;
    src: url(data:font/woff2;base64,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) format('woff2');
  }
  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

  /* Fundo VERDE CHROMA — removido pelo FFmpeg colorkey; preserva o traçado preto */
  body {
    width: ${largura}px;
    height: ${altura}px;
    overflow: hidden;
    background: #00FF00;
    font-family: 'Poppins', 'Arial Black', Arial, sans-serif;
    position: relative;
  }

  /*
   * Posicionamento:
   * - top = posicaoY (calculado para zona segura do Reels)
   * - left = 50%, translateX(-50%) = centralizado horizontalmente
   * - max-height = 2 linhas — evita overflow se card tiver texto longo
   */
  /*
   * ZONA SEGURA REELS — posicionamento da legenda:
   *   top: ${altura - posicaoY - alturaMaxBloco}px → âncora o TOPO do bloco a (altura - posicaoY - bloco) da borda superior
   *   Equivale a bottom: posicaoY px do fundo, mas funciona corretamente no Puppeteer
   *   porque bottom: não funciona sem height do viewport como referência.
   */
  #legenda-container {
    position: absolute;
    left: 50%;
    top: ${altura - posicaoY - alturaMaxBloco}px;
    transform: translateX(-50%);
    width: ${maxLargura}px;
    max-height: ${alturaMaxBloco}px;
    text-align: center;
    overflow: hidden;
    /* Fade via CSS — zero dependência externa */
    opacity: 0;
    transition:
      opacity ${LAYOUT.FADE_IN_MS}ms ease-out,
      transform ${LAYOUT.FADE_IN_MS}ms ease-out;
    /* Sobe 6px ao entrar — movimento sutil de entrada */
    transform: translateX(-50%) translateY(6px);
  }

  #legenda-container.visivel {
    opacity: 1;
    transform: translateX(-50%) translateY(0px);
  }

  #legenda-container.saindo {
    opacity: 0;
    transition:
      opacity ${LAYOUT.FADE_OUT_MS}ms ease-in;
  }

  .palavra {
    display: inline;
    font-size: ${fontSize}px;
    font-weight: 900;
    color: ${corTexto};
    /*
     * line-height garante que duas linhas não se sobreponham.
     * word-break: break-word evita overflow em palavras muito longas.
     */
    line-height: ${lineHeight}px;
    word-break: break-word;
    /* traçado preto 4px em 8 direções + blur para contraste em qualquer fundo */
    text-shadow:
       4px  4px  0   rgba(0,0,0,1),
      -4px  4px  0   rgba(0,0,0,1),
       4px -4px  0   rgba(0,0,0,1),
      -4px -4px  0   rgba(0,0,0,1),
       4px  0    0   rgba(0,0,0,1),
      -4px  0    0   rgba(0,0,0,1),
       0    4px  0   rgba(0,0,0,1),
       0   -4px  0   rgba(0,0,0,1),
       0    4px 10px rgba(0,0,0,0.8);
    letter-spacing: 0.01em;
  }

  /* Palavra em destaque — cor da marca do usuário */
  .palavra.destaque {
    color: ${corDestaque};
    text-shadow:
       4px  4px  0   rgba(0,0,0,1),
      -4px  4px  0   rgba(0,0,0,1),
       4px -4px  0   rgba(0,0,0,1),
      -4px -4px  0   rgba(0,0,0,1),
       4px  0    0   rgba(0,0,0,1),
      -4px  0    0   rgba(0,0,0,1),
       0    4px  0   rgba(0,0,0,1),
       0   -4px  0   rgba(0,0,0,1),
       0    4px 12px rgba(0,0,0,0.9);
  }

  /* Espaço entre palavras — invisível mas ocupa espaço */
  .espaco {
    display: inline;
    font-size: ${fontSize}px;
    color: transparent;
    line-height: ${lineHeight}px;
  }
</style>
</head>
<body>

<div id="legenda-container">
  <span id="legenda-texto"></span>
</div>

<script>
(function() {
  'use strict';

  window._animStartPerf = performance.now();

  var CARDS      = ${cardsJS};
  var DURACAO_MS = ${Math.ceil(duracaoTotal * 1000)};
  var ANTECIP    = ${LAYOUT.ANTECIPACAO_DESTAQUE_MS};
  var FADE_IN    = ${LAYOUT.FADE_IN_MS};
  var FADE_OUT   = ${LAYOUT.FADE_OUT_MS};

  var container  = document.getElementById('legenda-container');
  var textoEl    = document.getElementById('legenda-texto');
  var cardAtual  = -1;
  var loopDestaque = null;
  var inicioRun  = 0;

  // ── Renderiza as palavras do card no DOM ──────────────────────────────────
  function renderizarCard(card) {
    textoEl.innerHTML = '';
    for (var i = 0; i < card.words.length; i++) {
      var span = document.createElement('span');
      span.className = 'palavra';
      span.id = 'w_' + i;
      span.textContent = card.words[i].word;
      textoEl.appendChild(span);
      if (i < card.words.length - 1) {
        var esp = document.createElement('span');
        esp.className = 'espaco';
        esp.textContent = ' ';
        textoEl.appendChild(esp);
      }
    }
  }

  // ── Atualiza qual palavra está em destaque (loop a 60fps) ─────────────────
  function atualizarDestaque(card) {
    // Subtrai ANTECIP para que o destaque pareça síncrono à fala
    var tempoS = (performance.now() - inicioRun - ANTECIP) / 1000;
    for (var i = 0; i < card.words.length; i++) {
      var el = document.getElementById('w_' + i);
      if (!el) continue;
      var w = card.words[i];
      if (tempoS >= w.start && tempoS < w.end) {
        el.classList.add('destaque');
      } else {
        el.classList.remove('destaque');
      }
    }
  }

  // ── Mostra um card (fade in + loop de destaque) ──────────────────────────
  function mostrarCard(ci) {
    var card = CARDS[ci];
    pararDestaque();
    renderizarCard(card);
    cardAtual = ci;

    // Remove classe saindo se ainda estiver (de transição anterior)
    container.classList.remove('saindo');
    // Força reflow antes de adicionar 'visivel' para a transition funcionar
    void container.offsetWidth;
    container.classList.add('visivel');

    loopDestaque = setInterval(function() {
      atualizarDestaque(card);
    }, 16);
  }

  // ── Esconde o card atual (fade out) ──────────────────────────────────────
  function esconderCard(ci) {
    if (cardAtual !== ci) return;
    pararDestaque();
    container.classList.remove('visivel');
    container.classList.add('saindo');
  }

  function pararDestaque() {
    if (loopDestaque) {
      clearInterval(loopDestaque);
      loopDestaque = null;
    }
    // Remove destaque de todas as palavras
    var els = textoEl.querySelectorAll('.destaque');
    for (var i = 0; i < els.length; i++) els[i].classList.remove('destaque');
  }

  // ── Agenda todos os cards com setTimeout absoluto ────────────────────────
  function agendarCards() {
    inicioRun = performance.now();

    for (var ci = 0; ci < CARDS.length; ci++) {
      (function(idx) {
        var card = CARDS[idx];

        // Entrada: um pouco antes do início para o fade já terminar quando a palavra começa
        var entradaMs = Math.max(0, card.start * 1000 - FADE_IN);
        // Saída: um pouco antes do fim do card
        var saidaMs   = Math.max(entradaMs + FADE_IN + 80, card.end * 1000 - FADE_OUT - 20);

        setTimeout(function() { mostrarCard(idx); }, entradaMs);
        setTimeout(function() { esconderCard(idx); }, saidaMs);
      })(ci);
    }

    // Sinaliza para a Dafne que a animação terminou
    setTimeout(function() {
      pararDestaque();
      document.title = 'READY';
    }, DURACAO_MS + 500);
  }

  // Inicia
  agendarCards();

})();
</script>
</body>
</html>`;
}

module.exports = { gerarHTMLLegenda, segmentosParaCards };
