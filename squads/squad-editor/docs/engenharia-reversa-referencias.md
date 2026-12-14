# Engenharia Reversa — Vídeos de Referência Instagram

> **Atenção:** este guia é material de estudo das referências. As cores `#0A1628`/`#00D4FF`, grade e neon citados aqui **não valem** para peças da ProSystem. Em qualquer conflito, siga `docs/regras-producao-reels.md` e o caderno de marca.


Análise frame a frame de 2 vídeos de referência (14/12/2026).

## Ref 1: squad.com (DgAQSKPMtDp) — ~37s, 1080×1920

### Técnicas Visuais

| Técnica | Como funciona | CSS/GSAP equivalente |
|---|---|---|
| **Dual-mode (dark ↔ light)** | Alterna fundo escuro (preto/verde) e claro (mint/branco) entre cenas | `background: linear-gradient(...)` com timeline de cor |
| **Glassmorphism 3D** | Cards com borda translúcida, blur no fundo, sombra suave | `backdrop-filter: blur(12px); background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15)` |
| **Motion blur nas transições** | 5-10 frames de blur entre cenas (não é fade simples) | CSS `filter: blur()` animado de 0→20px→0 no GSAP |
| **Partículas flutuantes** | Pontos luminosos flutuando no fundo escuro | Divs absolutas com `animation: float` e `box-shadow` glow |
| **Esfera 3D com glow** | Esfera metálica/vidro com brilho interno verde | `radial-gradient` + `box-shadow: 0 0 60px` + `border-radius: 50%` |
| **Texto neon com glow** | Palavras-chave com brilho externo suave | `text-shadow: 0 0 20px rgba(0,255,170,0.6), 0 0 40px rgba(0,255,170,0.3)` |
| **Pills/badges de texto** | Labels em cápsulas arredondadas (fundo escuro, texto verde) | `background: #111; border-radius: 24px; padding: 8px 20px` |
| **Lista progressiva** | Linhas aparecem uma a uma com stagger | GSAP `stagger: 0.4` + `fromTo({ opacity: 0, y: 30 })` |
| **Relógio animado** | Ponteiro girando + "24h por dia" | SVG circle com `stroke-dashoffset` animado |
| **Grid de ícones que cresce** | Cards de pessoa se multiplicam (8→12→15) | GSAP stagger com `scale: 0→1` em grid CSS |
| **Alerta vermelho** | Sinos vermelhos piscando = perigo | `background: radial-gradient(circle, rgba(255,0,0,0.6)...)` pulsando |
| **Card com borda neon** | "100% para sua empresa" em glass card com borda brilhante | `border: 1px solid rgba(0,255,170,0.5); box-shadow: inset 0 0 30px...` |
| **CTA com texto glow** | "Diagnóstico gratuito" + botão com borda arredondada | `border: 1px solid rgba(0,255,170,0.4); border-radius: 40px` |

### Hierarquia Tipográfica
- **Contexto**: peso 300, tamanho médio, branco ~80% opacidade
- **Destaque**: peso 800, tamanho grande, branco 100% ou cor neon
- **Ênfase máxima**: peso 800+, neon glow, tamanho ~2× o contexto

### Ritmo de Cortes
- 2-3 segundos por beat
- Transições com blur (não corte seco)
- Alternância dark↔light a cada 2-3 cenas

---

## Ref 2: olliv_art (DeUXMGUJmB_) — ~40s, 720×1280

### Técnicas Visuais

| Técnica | Como funciona | CSS/GSAP equivalente |
|---|---|---|
| **Grid de fundo** | Linhas sutis formando grade (claro e escuro) | `background-image: linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px)` repetido X e Y |
| **Linha desenhada animada** | Curva neon lime (#CCFF00) que se desenha na tela | SVG `path` com `stroke-dasharray` + `stroke-dashoffset` animado |
| **Fotos reais integradas** | Despertador real, cérebro 3D — compostos sobre o grid | `<img>` com `filter: drop-shadow()` sobre o fundo |
| **Highlight com cor sólida** | "criativos ruins?" com fundo #CCFF00 sólido atrás do texto | `background: #CCFF00; color: #000; display: inline; padding: 4px 12px` |
| **Mock de post Instagram** | UI completa do Instagram (avatar, curtidas, CTA) como elemento | Div estilizada com sombra e borda |
| **Card cascade com blur** | Posts girando/voando com motion blur pesado | GSAP `rotation` + CSS `filter: blur(8px)` durante o movimento |
| **Timer radial** | "00:33" com progress circle neon animado | SVG `circle` com `stroke-dashoffset` decrescente |
| **Texto orbitando** | "SAIBA MAIS" girando ao redor do CTA | CSS `@keyframes orbit { to { transform: rotate(360deg) } }` em path circular |
| **Tipografia extrema** | "seu" em 16px light, "criativos ruins?" em 48px+ bold com highlight | Variação de peso 300↔900 no mesmo frame |

---

## O que faltava no nosso vídeo v1

| Problema | Referências fazem | Nosso v1 fazia |
|---|---|---|
| Fundo monótono | Alterna dark↔light a cada 2-3 cenas | Azul escuro fixo o tempo todo |
| Elementos planos | Glass cards, esferas 3D, partículas | Retângulos simples, barras coloridas |
| Transições secas | Motion blur de 5-10 frames entre cenas | Fade in/out básico |
| Sem imagens reais | Fotos compostas (relógio, cérebro, WhatsApp icon) | Só vetores/formas CSS |
| Tipografia uniforme | Contraste extremo thin↔ultra-bold no MESMO frame | Pesos parecidos em tudo |
| Sem partículas | Pontos luminosos flutuando nos fundos escuros | Fundo limpo demais |
| Sem elementos circulares | Relógios, progress circles, órbitas de texto | Só retângulos |
| Glow fraco | text-shadow + box-shadow multicamada | Glow simples de 1 camada |
| Sem SFX | Whoosh, impact, ambient — sincronizados | Só narração TTS |
| CTA fraco | Texto orbitando + glow pulsante | Pill estática simples |

---

## Adaptação ProSystem (azul/ciano no lugar do verde)

| Referência | ProSystem Farmácia | ProSystem Padaria |
|---|---|---|
| Verde-escuro (#0d3d0d) | Azul-profundo (#0A1628) | Marrom-escuro (#1a0e08) |
| Verde-neon (#00FF7F) | Ciano (#00D4FF) | Laranja (#F97316) |
| Verde-limão (#CCFF00) | Ciano-claro (#7DF9FF) | Laranja-vivo (#EA580C) |
| Fundo claro mint | Fundo claro azul-gelo (#E8F4FD) | Fundo claro creme (#FFF7ED) |
| Alerta vermelho | Mesmo vermelho (#FF3333) | Mesmo vermelho (#FF3333) |
