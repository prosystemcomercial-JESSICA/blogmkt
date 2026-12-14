# Guia de Estilo de Vídeo — ProSystem (baseado em referências @olliv_art)

> **Atenção:** este guia é material de estudo das referências. As cores `#0A1628`/`#00D4FF`, grade e neon citados aqui **não valem** para peças da ProSystem. Em qualquer conflito, siga `docs/regras-producao-reels.md` e o caderno de marca.


Este guia documenta os padrões de motion design extraídos dos vídeos de referência
e adaptados para a identidade visual da ProSystem.

## Referências analisadas

1. **@olliv_art / DeUXMGUJmB_** (39s) — "Regra dos 3 segundos" / retenção em ads
2. **@olliv_art / Dez4VOqBHZc** (32s) — "Mesma arte todo dia vira paisagem" / cardápio

## Padrões de motion extraídos

### Estrutura narrativa (5 atos em ~30s)

| Ato | Tempo | O que acontece | Adaptação ProSystem |
|---|---|---|---|
| 1. Hook | 0–3s | Elemento visual grande + movimento rápido (ex: círculo expandindo) | Losango ProSystem expandindo + frase provocativa |
| 2. Problema | 3–10s | Kinetic text + dado/gráfico animado | Texto Montserrat 300+800, gráfico com paleta azul/ciano |
| 3. Prova visual | 10–18s | Mockup de celular/Instagram mostrando resultado | Tela do ProSystem (notebook, nunca celular) |
| 4. Solução | 18–28s | Ícones aparecendo + palavras-chave (Prende. Explica. Converte.) | Funcionalidades ProSystem em destaque |
| 5. CTA | 28–35s | Logo + botão com texto rotativo + contagem | Logo ProSystem + pílula "Fale com um especialista" |

### Tipos de motion a usar

1. **Kinetic typography** — texto aparecendo palavra por palavra, com highlight animado
   - Na referência: fundo verde-limão como highlight
   - Na ProSystem: fundo `ciano` (#00D4FF) para farmácia, `laranja-forte` (#EA580C) para padaria
   - Easing: `power2.out` para entrada, `power1.in` para saída

2. **Mockup de dispositivo** — Instagram/app dentro de um celular 3D com borda neon
   - Na referência: moldura verde-limão com glow
   - Na ProSystem: moldura com glow em `ciano` ou `laranja-forte`
   - **Regra ProSystem:** só notebook e desktop. Celular e tablet proibidos em mockups.

3. **Gráficos animados** — linhas de investimento/resultado desenhando-se progressivamente
   - Na referência: grid escuro + linha neon subindo + valor em R$
   - Na ProSystem: grid azul-profundo + linha ciano subindo + dados do setor

4. **Ícones em círculos escuros** — funcionalidades representadas por ícones minimalistas
   - Na referência: círculos pretos com ícone verde-limão (olho, lâmpada, alvo)
   - Na ProSystem: círculos azul-profundo com ícone ciano (ou laranja para padaria)

5. **Cascata de cards** — portfólio/exemplos caindo com rotação 3D
   - Na referência: cards de diferentes artes caindo em diagonal
   - Na ProSystem: telas do sistema ou carrosséis anteriores caindo em cascata

6. **Timer/cronômetro** — retenção ("Você assistiu até aqui")
   - Na referência: relógio circular com borda neon, timestamp 00:33
   - Na ProSystem: mesmo conceito, borda ciano, texto Montserrat

### Fundo e textura

- **Referência:** grid sutil sobre fundo escuro (#1a1a1a), linhas muito finas (#333)
- **ProSystem:** sem grid. Desde 14/12/2026 entram texturas finas paradas (grão, linhas diagonais, losangos finos,
  papel), com as receitas da seção 5 de `regras-producao-reels.md`.

### Transições

| Tipo | Quando usar | GSAP |
|---|---|---|
| Scale up rápido | Hook (0s), entrada de elemento novo | `gsap.from(el, {scale:0, duration:0.4, ease:'back.out(1.7)'})` |
| Fade + slide up | Texto narrativo | `gsap.from(el, {y:60, opacity:0, duration:0.5, ease:'power2.out'})` |
| Corte seco | Troca de cena | Timeline: próxima cena começa imediatamente |
| Zoom out suave | Revelar contexto (mockup) | `gsap.from(el, {scale:1.3, duration:0.8, ease:'power1.out'})` |
| Rotate + fade | Cards em cascata | `gsap.from(el, {rotation:15, opacity:0, stagger:0.1})` |

### Ritmo e timing

- **Troca de cena:** a cada 3–5 segundos (nunca mais de 6s parado)
- **Texto na tela:** mínimo 1.5s, máximo 3s (tempo de leitura)
- **Highlight (texto com fundo colorido):** 0.3s de delay após o texto normal aparecer
- **BGM:** beat trap/lo-fi com kick a cada 2–3s para marcar transições
- **Narração:** sincronizar entrada de texto com o início de cada frase do TTS

### Highlight de texto (padrão)

```css
/* Farmácia */
.highlight {
  background: #00D4FF;
  color: #0A1628;
  padding: 4px 16px;
  font-family: 'Montserrat', sans-serif;
  font-weight: 800;
  display: inline-block;
}

/* Padaria */
.highlight-padaria {
  background: #EA580C;
  color: #FFFFFF;
  padding: 4px 16px;
  font-family: 'Montserrat', sans-serif;
  font-weight: 800;
  display: inline-block;
}
```

### Glow neon (adaptado)

```css
/* Farmácia — glow ciano */
.glow-farmacia {
  box-shadow: 0 0 20px rgba(0, 212, 255, 0.6),
              0 0 40px rgba(0, 212, 255, 0.3);
}

/* Padaria — glow laranja */
.glow-padaria {
  box-shadow: 0 0 20px rgba(234, 88, 12, 0.6),
              0 0 40px rgba(234, 88, 12, 0.3);
}
```

## Checklist pré-renderização

- [ ] Segmento definido (farmácia ou padaria)?
- [ ] Paleta correta aplicada (azul/ciano ou laranja)?
- [ ] Fonte é Montserrat em todos os textos?
- [ ] Mix 300+800 presente no título?
- [ ] Losangos nos cantos (longe do texto)?
- [ ] Sem emoji?
- [ ] Sem amarelo/âmbar?
- [ ] Sem celular/tablet em mockup (só notebook/desktop)?
- [ ] Fotos com brasileiros, sem texto em inglês?
- [ ] Logo com 200px de altura?
- [ ] Duração entre 15–40s?
- [ ] Hook nos 2 primeiros segundos?
- [ ] Máximo 12 palavras por tela?
- [ ] Narração em pt-BR (edge-tts)?
