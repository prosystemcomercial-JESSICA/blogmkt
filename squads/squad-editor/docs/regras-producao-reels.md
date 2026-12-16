# Regras de produção de Reels — ProSystem

Regras obrigatórias para todo vídeo vertical da squad (Reels, Stories, anúncio em Reels). Valem para pessoa e para
agente. **Em conflito com qualquer outro arquivo da squad, este prevalece**, exceto o caderno de marca
(`docs/design/caderno-de-marca/project/`), que manda em cor, fonte, foto e elementos.

Origem: Playbook de Vídeo da squad (dez/2026), pesquisa de mercado sobre zonas seguras, legenda, algoritmo, motion e
som (fontes no guia publicado), caderno de marca e as reprovações da Jessica nos vídeos-teste v1 a v3 (14/12/2026).

Verificação automática: `node tools/checar_margens.js <animacao.html> [duracao]` antes de qualquer render.

Guia para leitura (Claude, privado da Jessica), com tudo destas regras ilustrado: https://claude.ai/artifact/Ssbdw6tYRdY86aKHZLJY72

Estilos de Reels com nome (pedir "faz no estilo X"): `docs/estilos-reels.md` e https://claude.ai/artifact/7X2fKX7u5QJtJ1gxbSFxif

---

## 1. Tela e zonas seguras (1080×1920, 9:16)

| Peça | Tudo que se lê ou se reconhece fica dentro de |
|---|---|
| Reels orgânico | x 120–940, y 220–1440 |
| Anúncio em Reels (Meta) | x 65–1015, y 269–1248 (14% topo, 35% base, 6% laterais); com aviso legal, base livre de 40% |
| Story | x 120–960, y 250–1500 |
| Capa (grade do perfil, recorte 3:4) | y 240–1680, centro; título e rosto também dentro da área do Reels |

- A zona vale **durante o movimento**: zoom, deslize e câmera não levam nada para fora no meio do caminho.
- Decoração pode vazar (losangos, luz). Marque com a classe `deco` para o verificador ignorar.
- O topo de 220 px é do app. A coluna de botões ocupa a direita: por isso 140 px livres à direita.
- Encerramento no centro exato (540 × 960).

## 2. Texto: posição, alinhamento e tamanho

**Alinhamento**
- Um eixo por cena: tudo na margem esquerda (x 120) ou tudo no centro (x 540). Nunca os dois no mesmo bloco.
- Esquerda para frase de 2 linhas ou mais. Centro para 1 a 3 palavras, número, selo e CTA.
- Objetos (cartão, gráfico, pílula, mockup) seguem o mesmo eixo do texto da cena.

**Espaçamento**
- Régua de 24 px: todo espaço entre blocos é 24, 48, 72 ou 96.
- Título → objeto: no mínimo 48 px. Folga de 24 px até a borda da zona segura.
- Entrelinha 1,05–1,15 em título; 1,2–1,3 em frase. Até ~32 caracteres por linha, no máximo 2 linhas por vez.

**Tamanho (px no arquivo 1080×1920)**

| Elemento | Tamanho | Peso |
|---|---|---|
| Palavra de impacto, número | 96–160 | 800 |
| Gancho na tela (3 a 7 palavras, sai em ~2,6 s) | 70–90 | 300 + 800 |
| Frase cinética | 56–72 | 300 + 800 |
| Legenda de fala (até 3 palavras por cartão) | 56–72 | 700–800 |
| Rótulo, pílula, selo | 45–52 | 700 |
| **Mínimo para qualquer texto que precise ser lido** | **45** | |

- Texto de tela do sistema dentro do mockup é textura. A informação que importa é repetida fora dele, ampliada,
  com as mesmas palavras da tela (regra do caderno).
- Assinatura tipográfica: Montserrat 300 conduz, 800 marca a palavra que importa. Uma palavra destacada por frase.
- Texto sobre foto ou vídeo sempre com tratamento (degradê da marca por baixo, sombra ou faixa).
- Nunca texto sobre rosto. Pessoa em quadro: olhos em y ≈ 640, legenda na altura do peito.

## 3. Ritmo e retenção

- Gancho completo no primeiro 1,5 s: texto na tela (3–7 palavras), primeira fala com tensão (5–10 palavras),
  movimento visual e emoção. Nunca "oi gente", contexto ou logo na abertura.
- Algo muda a cada 2 a 3 s; 26 a 32 trocas por minuto. Nenhuma pausa acima de 2 s no motion, exceto CTA e leitura de
  número.
- Um CTA só, no fim. Último quadro com CTA ou assinatura, nunca preto. A CTA segue a seção 3.1.
- Duração de peça de motion de produto: 20 a 35 s.

### 3.1 CTA integrada ao vídeo (regra da Jessica, 14/12/2026)

**A CTA continua a história do vídeo, no mesmo contexto.** Tela genérica só com logo, "Fale com um especialista" e
fundo azul vazio é reprovada. Toda CTA tem:

1. **Pergunta do tema**, ligada à dor do gancho e respondível pelo dono da loja. Ex.: "O seu cadastro está pronto para 2027?".
2. **Objeto do próprio vídeo de volta**, de preferência o da abertura, com um movimento que feche a ideia.
   Ex.: o calendário do "vence hoje" volta e para em "?".
3. **Mesmo mundo visual e mesmo estilo** das cenas: cenário, tipografia e jeito de entrar. A cena anterior se transforma na CTA, sem corte seco.
4. **Uma ação só**: pílula laranja "Fale com um especialista" e, embaixo, "Link na bio". No Reels o endereço do site não
   é clicável, então não é o destino principal.
5. **Narração igual à tela**: pergunta, convite e "O link está na bio". A pílula entra junto com a fala.
6. Logo pequeno no alto (cerca de 500 px). Quem manda na cena é a pergunta.

Teste: tire o logo e mostre só a CTA. Se ela servir para qualquer outro vídeo, está errada.
Exemplos: `outputs/criativos/reels/cbs-xampu-antibiotico/` (aprovado em 14/12/2026) e `outputs/criativos/video-teste/v4/`.

## 4. Motion

1. **Cada frase vira um objeto ligado a ela.** Texto animado sozinho é reprovado.
2. **Objetos reais**: foto do banco, tela real do sistema em mockup, nota de dinheiro, caixa de remédio. Tela do
   sistema **nunca desenhada por código** (reprovado pela Jessica em 30/10/2026): usar
   `banco imagens/telas-para-mockup/<função>/`.
3. **Profundidade**: perspectiva, sombra, primeiro plano desfocado, cartão inclinado com `raio-cartao` (34 px).
4. **Câmera viva**: push-in lento (1,00 → 1,06) em toda cena; entradas com desfoque de movimento.
5. **Física**: antecipação curta antes de entrar, leve passada do ponto (`back.out(1.4–1.8)`) e assentamento. Peso
   da marca é sóbrio: nada de quique exagerado.
6. **Camadas em sequência**: fundo → foto/objeto → texto → detalhe, com 0,08–0,15 s entre elas.
7. **Continuidade**: cada cena nasce da anterior (o objeto vira o próximo, o losango cresce e vira o fundo, a câmera
   atravessa). Corte seco com fundo novo a cada frase é proibido.
8. **Um objeto que evolui** prende mais que um ícone novo por frase.

### 4.1 Cidade em Miniatura: ação presa à fala (regra da Jessica, 16/12/2026)

Modelo aprovado: `outputs/criativos/reels/12-estilos/35-cidade-entregas-farmacia/` ("o troco das entregas"). Todo Reels
neste estilo é produzido assim. A versão só com câmera, notas e a tela no notebook (roteiro-padrão `Z.padrao`) não vale mais
sozinha.

1. **Cada frase tem uma ação 3D na cena, na palavra dita.** Ex.: "nove entregas" faz 9 sacolas surgirem uma a uma no
   tique do contador; "caderno" faz o caderno rabiscado cair no balcão; "troco" faz as moedas caírem.
2. **Objetos do tema, construídos em 3D:** sacola, moeda, nota, cartão, comprovante, caderno, cadeado, moto, gaveta,
   produto. Eles **viajam** entre os personagens e os lugares (da mesa para a mochila, do caixa para a mão), em arco.
3. **Personagens agem:** entram pela porta, vão ao balcão e saem; a atendente encolhe os ombros na dúvida; o motoboy
   segura o troco. Clientes não ficam parados na frente da câmera.
4. **Estado que muda de cor:** pendente em vermelho alerta, resolvido em ciano. O contador do topo acompanha
   (hora, quantidade, "baixadas", "pendente").
5. **Câmera com plano para cada ação:** segue o objeto que anda (a moto), corta com clarão entre rua e loja, fica alta
   o bastante para nenhuma cabeça tapar o balcão. Abertura na rua com movimento, nunca parada.
6. **Ambiente que conta a história:** noite com postes acesos se a fala diz "à noite"; cidade cheia se diz "movimento".
7. A tela real do sistema continua no notebook, com notas apontando o que a fala cita, e a CTA volta para a cidade com o
   objeto do vídeo (seção 3.1).
8. Todo movimento sai do tempo da timeline (render quadro a quadro igual): use `trilha()` do motor, nunca animação solta.


## 5. Cor e elementos da marca no vídeo

Cores sempre do caderno (`tokens.json`). **Não usar** `#0A1628`, `#00D4FF`, grade quadriculada, neon nem partículas
genéricas: eram das referências, não da marca. Texturas finas são permitidas, nas regras abaixo.

**Texturas finas (pedido da Jessica, 14/12/2026)**: textura dá acabamento, mas não pode aparecer como desenho. Quem
assiste no celular deve sentir o fundo "menos chapado", não ver um padrão. O ponto de partida é a V1 das canetas
(`outputs/criativos/farmacia/tendencia/canetas-emagrecedoras-v1.html`).

| Textura | Receita | Onde |
|---|---|---|
| **Grão** | SVG `feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"` + `feColorMatrix saturate 0`, em `mix-blend-mode:overlay`, opacidade .06–.10 | Degradê azul, degradê laranja, azul-noite |
| **Linhas diagonais** | `pattern` 9×9 px girado 45°, risco de 1 px branco com opacidade .03–.05 | Degradê e azul-noite. Eco da diagonal do losango |
| **Losangos finos** | `pattern` de losangos de 60–90 px só com contorno de 1 px, opacidade .04–.06 | Uma cena por vídeo, no máximo; nunca atrás de título |
| **Papel** | o mesmo grão em `multiply`, opacidade .03–.05 | Fundo branco |

- No máximo duas camadas por cena (grão + uma das outras) e sempre atrás de tudo, com a classe `deco`.
- **Textura parada.** Grão que muda a cada quadro estoura o tamanho do arquivo e vira borrão na compressão do
  Instagram. Ela pode acompanhar o empurrão da câmera (1,00 → 1,06), mas nunca tremer.
- Nunca sobre a tela do sistema, sobre a foto (a foto já tem grão) nem dentro da caixa ciano ou da pílula do CTA.
- O contraste do texto é medido com a textura ligada.
- Para conferir, pause o vídeo num quadro e olhe a 100%: a textura tem que aparecer só de perto.

**Rodízio de fundos (farmácia e demais segmentos)** — nunca o mesmo em duas cenas seguidas:

| Fundo | Valor | Quando |
|---|---|---|
| Degradê azul | `degrade-azul` (155°, #2E6DB4 → #417ABC → #3898D8 → #38C8F8) | Gancho, solução, CTA |
| Branco | `#FFFFFF`, título em `azul-profundo`, apoio em `azul-noite` | Pergunta, comparação, dado |
| Foto com degradê | foto cheia no alto, degradê azul cobrindo a metade de baixo | Cena do dia a dia, dor real |
| Azul-noite | `#081330` | Só ênfase: perda, alerta, número dramático (no máximo 1 por vídeo) |

Padaria: mesmo rodízio com `degrade-laranja`, branco, foto com degradê laranja e `padaria-tinta` `#2B1408`. Nunca azul.

**Destaques**
- Palavra destacada: caixa `ciano` `#38C8F8` com texto `azul-noite` (ciano nunca recebe texto branco).
- Perda e perigo: vermelho só em número ou selo de alerta, nunca como fundo.
- `laranja-atencao` `#F88818` só na pílula do CTA, com texto `azul-noite`.
- Proibidos: amarelo, âmbar, emoji, ícone desenhado sem aprovação, celular e tablet.

**Elementos como motion**
- **Losango** (`raio-losango` 46 px, contorno fino ou degradê) é o elemento de movimento da marca: entra pelos cantos,
  gira devagar (±8°), cresce para virar transição de cena, serve de moldura para foto de pessoa.
- **Faixa** (`raio-faixa` 22 px) desliza por baixo do complemento do título.
- **Pílula** (`raio-pilula` 99 px) entra com mola no CTA e nos rótulos.
- **Logo**: `logo-light.png` sobre azul/foto escura, `logo-dark.png` sobre branco, só no encerramento, centralizado.
  Nunca redesenhar.

## 6. Fotos de banco no motion

- Ordem de busca: `banco imagens/farma/` ou `banco imagens/padaria/` → Pexels (crédito em `CREDITOS.md`).
- Regras do caderno: ligada ao assunto da frase, brasileiros, sem texto em inglês (conferir ampliado), sem celular ou
  tablet, sem marca de terceiros, sem cara de IA.
- **Tratamentos permitidos** (um por cena):
  - **Ken Burns**: zoom 1,00 → 1,08 ou deslize lento, nunca parada.
  - **Foto com degradê**: o formato aprovado pela Jessica (04/11/2026); assunto da foto no terço de cima.
  - **Recorte 2.5D**: sujeito recortado (rembg) em camada própria, fundo se movendo mais devagar que o sujeito.
  - **Cartão inclinado**: foto em cartão com `raio-cartao`, sombra e leve rotação, flutuando sobre o fundo.
  - **Losango-máscara**: foto dentro do losango, que cresce até virar a cena inteira.
  - **Tingimento da marca**: foto em preto e branco com camada `degrade-azul` em `multiply` (ou `screen` no claro),
    para foto que destoa da paleta.
- Foto nunca aparece parada e nunca ocupa a cena inteira por mais de 3 s sem texto ou objeto entrando.

## 7. Som

Ordem fixa: **voz > efeitos > música**.

**Vozes (15/12/2026, pedido da Jessica: "gostei dos 3, vamos intercalar"):** Antonio, Thalita e Francisca (edge-tts,
`pt-BR-AntonioNeural`, `pt-BR-ThalitaMultilingualNeural`, `pt-BR-FranciscaNeural`, ritmo +10%), em rodízio dentro
de cada bloco de 15 Reels, nessa ordem; dois Reels seguidos nunca usam a mesma voz. A voz de cada Reel fica em
`voz.txt` na pasta dele (`antonio`, `thalita` ou `francisca`). Sem `voz.txt`, é Antonio. Os Reels já prontos não
mudam. Amostras em `outputs/criativos/reels/amostras-voz/`.

| Camada | Nível | Regra |
|---|---|---|
| Voz | −14 LUFS integrado (±1), pico abaixo de −1,5 dBTP | Conferir os últimos 0,5 s da narração sintética |
| Efeitos | −18 a −12 dB, sempre abaixo da voz | Só em acontecimento visual; nunca em cima de palavra-chave falada |
| Música | ~−12 dB sob os efeitos | Baixa 8–12 dB onde houver voz |

**Onde cada efeito entra** (biblioteca em `sfx/`, CC0):

| Acontecimento | Categoria | Arquivos | Tempo |
|---|---|---|---|
| Troca de cena com movimento | whoosh | `whoosh.ogg` | começa 2 quadros antes do corte, 400–500 ms |
| Objeto/cartão/pílula aparece | pop | `pop.ogg`, `fs-824189-pop-in-sfx.ogg`, `fs-447910-plop.ogg` | no quadro, < 200 ms |
| Objeto assenta no lugar | drop | `kenney-interface-drop-001..003.ogg` | no quadro do assentamento |
| Clique, linha da tela acende | click / tick | `click.ogg`, `fs-467951-ui-button-click.ogg`, `tick.ogg` | no quadro, bem baixo |
| Revelação, número final | impact | `impact.ogg`, `kenney-impact-impactsoft-heavy-000/001.ogg` | no quadro, o efeito mais alto |
| Subida até a revelação | riser | `riser.ogg`, `fs-685256-riser-sound-effect-short-wav.ogg` | **termina** no impacto, 1–3 s |
| Sucesso, alerta resolvido | ding | `kenney-digital-powerup1..3.ogg` | no quadro |

- Família de som consistente: sons limpos de interface. **Proibidos** em peça da ProSystem: `micheal-bay-hit`,
  `dramatic-hit`, `scary-hits-risers`, `lowfrequency-explosion` (exagerados para marca B2B).
- Sem whoosh em todo corte: no máximo um a cada duas trocas.
- Efeito cai **na pausa entre frases ou na sílaba fraca**, não na palavra que o narrador enfatiza.
- Variar os arquivos da mesma categoria para não soar repetido.
- Cada efeito ligado a um evento da timeline GSAP: o tempo vem do código, não do ouvido.

## 8. Exportação

- 1080×1920, 30 fps, H.264 em MP4, `yuv420p`, CRF 18 (ou 8–10 Mbps).
- Áudio AAC **48 kHz estéreo**, 192 kbps, normalizado a −14 LUFS (`loudnorm=I=-14:TP=-1.5:LRA=11`). Mono e 24 kHz são
  reprovados.
- Não julgar a qualidade pela versão 720p que a API devolve. Conferir no celular.
- Um render por vez, só com o "pode" da Jessica.

**Ferramentas (desde o v4, 14/12/2026)**
- `tools/mixar_audio.js <mapa.json> <saida.mp3>`: narração + efeitos, já em 48 kHz estéreo perto de −14 LUFS.
- `tools/render_quadros.js <animacao.html> --prancha <saida.jpg> [passo_s]`: prancha de quadros para conferir antes do render.
- `tools/render_quadros.js <animacao.html> <saida.mp4> [audio.mp3]`: MP4 quadro a quadro, sem perder quadro em desfoque e 3D.
- GSAP e fonte sempre em cópia local ao lado do HTML. Exemplo: `outputs/criativos/video-teste/v4/`.
- Sons vazios na biblioteca (0 byte, não usar): `fs-169867-swoosh`, `fs-127197-fast-simple-chop-5-aif`, `fs393811`.

## 9. Checklist antes de mostrar

- [ ] Intenção e papel do vídeo escritos em uma linha no topo do HTML
- [ ] Gancho completo em 1,5 s; um CTA só; fim sem preto
- [ ] CTA integrada (seção 3.1): pergunta do tema, objeto do vídeo de volta, mesmo cenário e "Link na bio"
- [ ] Objeto importante inteiro em cena, sem ser cortado por faixa ou piso
- [ ] Nome de produto gravado na imagem, não em texto solto por cima da foto (pisca)
- [ ] `tools/checar_margens.js` sem erro (zona segura e tamanho mínimo)
- [ ] Um eixo por cena; espaços na régua de 24 px
- [ ] Cada frase com objeto; nenhuma pausa acima de 2 s
- [ ] Fundos em rodízio, cores do caderno, sem grade quadriculada, neon, emoji, amarelo
- [ ] Textura fina parada, atrás de tudo, só perceptível de perto (seção 5)
- [ ] Tela do sistema real (banco de mockups), nunca desenhada
- [ ] Fotos conferidas (assunto, brasileiros, sem inglês, sem celular)
- [ ] Efeitos em eventos visuais, abaixo da voz, sem sons proibidos
- [ ] Áudio estéreo 48 kHz, −14 LUFS; vídeo 1080×1920 30 fps
- [ ] Assistido no celular, com e sem som

## 10. Reprovações registradas (não repetir)

| Data | Vídeo | Reprovado |
|---|---|---|
| 14/12/2026 | farmácia validade v1 | Qualidade abaixo da referência: texto entrando sozinho, pouco movimento |
| 14/12/2026 | v2 | Pouco dinamismo, alinhamento desorganizado, poucos elementos visuais |
| 14/12/2026 | v3 (revisão pelo guia) | Pílulas em y 1580 (fora da zona); notebook vazando as laterais; texto de tela em 14–16 px; todas as cenas escuras; tela do sistema desenhada por código; cores fora do caderno (#0A1628/#00D4FF), grade e emoji; áudio mono 24 kHz sem efeitos |
| 14/12/2026 | CBS xampu e antibiótico | Faixa azul cortando o carrinho na abertura; nome do xampu piscando no fim |
| 14/12/2026 | CBS e validade v4 | CTA genérica, sem ligação com o assunto do vídeo (virou a seção 3.1) |
