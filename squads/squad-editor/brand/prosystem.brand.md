# ProSystem Sistemas — Configuração de Marca para Vídeos

Este arquivo configura o squad-editor para produzir vídeos na identidade visual da ProSystem.
Leia antes de qualquer produção. Prevalece sobre defaults genéricos dos agentes.

## Empresa

- **Nome:** ProSystem Sistemas
- **O que faz:** ERP para farmácias, drogarias e padarias
- **Público:** dono de farmácia, dono de padaria, gestor de varejo
- **Tom:** direto, fala com o dono sobre o dinheiro dele. Sem floreio, sem tom de coach.
- **Assinatura:** "ProSystem Sistemas"
- **Provas confirmadas:** "+600 clientes", "+16 anos de experiência", suporte humanizado das 7h às 22h (inclusive sábado e domingo). Nunca "24 horas".

## Duas identidades por segmento

| Segmento | Cores | Degradê | Proibição |
|---|---|---|---|
| Farmácia / drogaria | Azul-profundo → ciano | `#0A1628` → `#00D4FF` | Nunca laranja como cor dominante |
| Padaria | Laranja-queimado → laranja | `#C2410C` → `#F97316` | Nunca azul em peça de padaria |

Defina o segmento antes de tudo. Ele determina paleta, fotos e vocabulário.

## Paleta de cores — Farmácia (padrão)

| Token | Hex | Uso |
|---|---|---|
| azul-profundo | `#0A1628` | Fundo escuro, texto pequeno sobre branco |
| azul-marca | `#1A3A5C` | Fundo médio |
| azul-vivo | `#2563EB` | Destaque, título |
| ciano | `#00D4FF` | Acento, glow, elemento decorativo (não recebe texto branco) |
| azul-noite | `#0F172A` | Texto sobre ciano |
| branco | `#FFFFFF` | Texto principal sobre escuro |

## Paleta de cores — Padaria

| Token | Hex | Uso |
|---|---|---|
| laranja-queimado | `#C2410C` | Fundo escuro, texto pequeno |
| laranja-forte | `#EA580C` | Título, destaque |
| padaria-laranja-feed | `#F97316` | Fundo, forma |
| branco | `#FFFFFF` | Texto principal |

## Cores proibidas

- Amarelo e âmbar (`#F59E0B` e similares) — proibidos em qualquer peça
- Verde-limão (tipo `#CCFF00` da olliv_art) — substituir por `ciano` (#00D4FF) na farmácia ou `laranja-forte` (#EA580C) na padaria

## Tipografia

- **Fonte única:** Montserrat (Google Fonts)
- **Assinatura tipográfica:** misturar peso fino (300) e extrabold (800) na mesma frase
  - Exemplo: "A **gestão** da sua **FARMÁCIA**"
  - O 300 conduz, o 800 marca a palavra que importa
- **Tamanhos (base 1080×1920 vertical):**
  - Título/hook: 72–96px, Montserrat 800
  - Complemento: 36–48px, Montserrat 300
  - Destaque (highlight): mesma linha, Montserrat 800 com fundo ciano ou laranja

## Elementos visuais

- **Losangos de cantos redondos:** quadrado girado 45°, contorno fino ou preenchido com degradê. Entram pelos cantos. Manter longe do texto.
- **Faixa:** bloco em azul-profundo ou laranja-queimado para complemento do título
- **Pílula:** chamada pequena arredondada ("Fale com um especialista", "Arraste →")
- **Sem textura de fundo** (fundo limpo, sem grid)
- **Sem emoji** nas artes
- **Sem ícones desenhados** sem aprovação

## Logo

- `logo-light.png` sobre fundo escuro (azul, laranja, foto escurecida)
- `logo-dark.png` sobre fundo branco
- Altura: 200px (aprovada pela Jessica)
- Localização: `docs/design/caderno-de-marca/project/assets/`

## Fotos

- Sempre de brasileiros (fisionomia, cenário)
- Sem texto em inglês na foto
- Sem celular ou tablet na mão
- Sem marca de terceiros visível
- Farmácia: ambiente de farmácia, prateleiras, balcão, manipulação
- Padaria: forno, pães, vitrine, preparo
- Buscar no Pexels com palavras-chave em português

## Voz para narração (edge-tts)

- **Voz padrão:** `pt-BR-AntonioNeural` (masculina, tom firme e profissional)
- **Alternativa:** `pt-BR-FranciscaNeural` (feminina, tom acolhedor)
- **Rate:** `+10%` para ritmo levemente acelerado (dinâmico sem corrido)
- **Pitch:** `+0Hz` (natural)
- O narrador fala como consultor, não como vendedor. Frases curtas, afirmativas.

## Regras de vídeo

1. Formato: 1080×1920 (9:16 vertical, Reels/Stories)
2. Duração: 15–40 segundos (sweet spot: 25–35s)
3. Máximo de 5 cenas por vídeo
4. Máximo de 12 palavras por tela (legibilidade em celular)
5. Hook nos primeiros 2 segundos — visual impactante + frase provocativa
6. CTA no final com pílula arredondada
7. Fundo escuro predominante (azul-profundo ou laranja-queimado)
8. Texto branco como padrão, destaque em ciano ou laranja conforme segmento
