# ProSystem Sistemas — Configuração de Marca para Vídeos

Leia antes de qualquer produção. Prevalece sobre defaults genéricos dos agentes.
Fonte da verdade de cor, fonte, foto e elementos: o caderno de marca, `docs/design/caderno-de-marca/project/`
(`README.md`, `tokens.json`, `decisoes.md`). Regras de vídeo: `docs/regras-producao-reels.md` desta squad.

## Empresa

- **Nome:** ProSystem Sistemas
- **O que faz:** ERP para farmácias, drogarias e padarias
- **Público:** dono de farmácia, dono de padaria, gestor de varejo
- **Tom:** direto, fala com o dono sobre o dinheiro dele. Sem floreio, sem tom de coach.
- **Assinatura:** "ProSystem Sistemas"
- **Provas confirmadas:** "+600 clientes", "+16 anos de experiência", suporte humanizado das 7h às 22h (inclusive
  sábado e domingo). Nunca "24 horas". Não inventar número, cliente ou depoimento.

## Duas identidades por segmento

| Segmento | Cor dominante | Degradê | Laranja |
|---|---|---|---|
| Farmácia, drogaria, manipulação e demais | Azul até ciano | `degrade-azul` | Só na pílula, `laranja-atencao` |
| Padaria | Laranja | `degrade-laranja` | É a cor da peça. Nunca azul |

## Paleta — farmácia e demais (tokens do caderno)

| Token | Hex | Uso no vídeo |
|---|---|---|
| azul-profundo | `#2E6DB4` | Atrás de texto branco pequeno; título sobre branco |
| azul-marca | `#417ABC` | Atrás de texto médio |
| azul-vivo | `#3898D8` | Atrás de título |
| ciano | `#38C8F8` | Destaque, fim do degradê, losangos. Não recebe texto branco: usar azul-noite |
| azul-noite | `#081330` | Texto sobre branco e ciano; fundo de ênfase (no máximo 1 cena por vídeo) |
| laranja-atencao | `#F88818` | Só pílula do CTA, texto azul-noite |
| branco | `#FFFFFF` | Fundo claro; texto sobre azul |

`degrade-azul`: `linear-gradient(155deg,#2E6DB4 0%,#417ABC 48%,#3898D8 78%,#38C8F8 100%)`. Texto na parte escura
(alto e esquerda).

## Paleta — padaria

| Token | Hex | Uso |
|---|---|---|
| laranja-queimado | `#C2410C` | Atrás de texto branco pequeno |
| laranja-forte | `#EA580C` | Atrás de título |
| padaria-laranja-feed | `#F88818` | Só fundo e forma |
| padaria-tinta | `#2B1408` | Texto sobre branco e laranja claro; ênfase |

`degrade-laranja`: `linear-gradient(155deg,#B83C0A 0%,#D9500B 50%,#F07A12 85%,#F88818 100%)`.

## Proibido

- `#0A1628` e `#00D4FF` (cores das referências usadas nos vídeos-teste, fora do caderno)
- Amarelo e âmbar; verde-limão
- Grade quadriculada, neon, partículas genéricas. Textura forte ou animada (textura fina parada é permitida: ver a
  seção 5 de `docs/regras-producao-reels.md`)
- Emoji; ícones desenhados sem aprovação
- Celular e tablet em qualquer imagem
- Tela do sistema desenhada por código: só tela real de `banco imagens/telas-para-mockup/`

## Tipografia

- Só Montserrat. Peso 300 conduz, 800 marca a palavra que importa, na mesma frase.
- Tamanhos de vídeo em `docs/regras-producao-reels.md` (mínimo 45 px no arquivo 1080×1920).

## Elementos (raios do caderno)

- **Losango**: `raio-losango` 46 px, contorno fino ou degradê, entra pelos cantos, longe de texto e logo.
- **Faixa**: `raio-faixa` 22 px, azul-profundo ou laranja-queimado.
- **Pílula**: `raio-pilula` 99 px.
- **Cartão de foto inclinado**: `raio-cartao` 34 px. **Painel**: `raio-painel` 30 px.

## Logo

- `logo-light.png` sobre azul, laranja e foto escurecida; `logo-dark.png` sobre branco.
- Arquivos em `docs/design/caderno-de-marca/project/assets/Logos/`. Nunca redesenhar.
- No vídeo: só no encerramento, centralizado.

## Fotos

- Primeiro `banco imagens/farma/` ou `banco imagens/padaria/`; depois Pexels com crédito em `CREDITOS.md`.
- Ligadas ao assunto da frase; brasileiros; sem texto em inglês; sem marca de terceiros; sem cara de IA.

## Voz para narração (edge-tts)

- Padrão `pt-BR-AntonioNeural`; alternativa `pt-BR-FranciscaNeural`. Rate `+10%`, pitch natural.
- Fala de consultor, não de vendedor. Frases curtas, afirmativas.
