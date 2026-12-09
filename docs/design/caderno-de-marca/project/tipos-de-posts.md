# Tipos de posts

Cada tipo tem um exemplo ao vivo em Componentes. Os textos dos exemplos só mostram o formato e ainda não foram revisados.

| Tipo | Quando usar | Estrutura | Situação |
|---|---|---|---|
| Carrossel V2: foto em destaque | Conteúdo educativo em sequência | 6 páginas, foto grande em todas | Modelo escolhido |
| Carrossel V3: impacto | Conteúdo educativo em sequência, com capa provocativa | 6 páginas, título gigante, foto cheia e losango | Modelo escolhido |
| Carrossel V4: instrução | Ensinar o dono a corrigir um erro comum, em passos, com voz de especialista | 6 páginas, foto cheia escurecida, tarja com o público, as desculpas entre aspas e "Eu pararia aqui." | Proposta de 04/11/2026, aguardando aprovação. Exemplos em `outputs/criativos/modelos/instrucao/` |
| Estático com produto | Notícia e tendência | Título, faixa, pílula e produto em destaque | Exemplo |
| Foto com painel | Dor do dia a dia | Foto em tom azul e painel central | Exemplo |
| Frase de impacto | Compartilhamento e marcação | Só tipografia sobre branco, com losangos nos cantos | Exemplo |
| Meme | Humor do setor | Texto, imagem em cartão e desfecho | Exemplo. **Em aberto:** origem das imagens |
| Depoimento | Prova social | Citação em cartão branco, nome e cidade | Peças com clientes reais e autorizados em `outputs/criativos/depoimentos/` |
| Homenagem | Data comemorativa de quem é cliente (Dia do Farmacêutico) | Degradê escuro da marca, foto da pessoa em ação dentro de um losango grande com contorno ciano, pílula laranja com a data na ponta de baixo, título, agradecimento e assinatura "ProSystem Sistemas". Sem CTA de venda | Aprovado em 03/11/2026 (`farmacia-dia-do-farmaceutico-v2`, layout `homenagem` em `outputs/criativos/nov-dez/gerar.js`). Use foto que ainda não apareça em outras peças |
| Padaria com foto | Dor e conteúdo de padaria | Título, foto em cartão e pílula branca | Exemplo |
| Story de destaque | Destaques fixos do perfil (Quem somos, Segmentos, Ferramentas, Integrações, Suporte, Depoimentos, Contato) | 1080×1920, logo no alto (262px), selo com o nome do destaque, título fino+extrabold, foto em cartão, losango ou tela real, faixa. Abertura de cada destaque também em MP4 de 8 s. Capas 1080×1080 com o losango de vidro no degradê azul. Mesmas zonas seguras do story de artigo | v1 em `outputs/criativos/destaques/` (04/11/2026), aguardando aprovação. Ícones das capas em aberto |
| Story de artigo | Divulgar artigo novo do blog com a figurinha de link | 1080×1920, selo "Novo artigo no blog", título, apoio e pílula "Toque no link e leia ↓". Nada nos 250px do alto nem nos 340px de baixo; a faixa de 1300 a 1580px fica livre para a figurinha | Primeiros em `outputs/criativos/nov-dez/stories/` (03/11/2026), aguardando aprovação |
| Mito ou verdade | Desmentir uma crença do dono | Fundo branco, tarja MITO com a frase entre aspas e faixa na cor do segmento com a VERDADE | Proposta de 09/12/2026 no Orbit (`ps-mito-verdade`), aguardando aprovação |
| Número em destaque | Dado do setor ou prova confirmada | Número gigante, frase fina+extrabold, faixa com a pergunta e fonte no pé. Sem fonte, não use | Proposta de 09/12/2026 (`ps-numero`), aguardando aprovação |
| Checklist | Lista para o dono conferir e salvar | Fundo branco, título, 3 ou 4 itens com número em losango no degradê, pílula "Salve para conferir depois" | Proposta de 09/12/2026 (`ps-checklist`), aguardando aprovação |
| Comparativo | Sem controle × com o Prosystem | Metade de cima com foto em preto e branco escurecida e a dor; metade de baixo no degradê com o ganho; pílula | Proposta de 09/12/2026 (`ps-comparativo`), aguardando aprovação |
| Capa de reels | Capa do vídeo | 1080×1920, foto cheia, degradê do segmento subindo do pé, logo e título no recorte 4:5 do perfil | Proposta de 09/12/2026 (`ps-capa-reels`), aguardando aprovação |
| Story de dica | Dica rápida com enquete ou caixinha | 1080×1920, selo "Dica rápida", título, faixa e pílula; 1300 a 1580px livre para a figurinha | Proposta de 09/12/2026 (`ps-story-dica`), aguardando aprovação |

A Jessica pediu "carrossel, estático, frases de impacto que chamam atenção, memes, depoimentos e etc". Outros tipos entram aqui quando forem criados e aprovados.

## Carrosséis: como usar os modelos

- **Cada produção usa um único modelo.** "Uma produção o V2, na outra o V3."
- **Nunca misture páginas ou layouts de V2 e V3 no mesmo carrossel.**
- Defina o modelo no início da produção e mantenha da capa à última página.
- A **V1 tipográfica não é usada nas produções.** Fica só como referência.

Sequência de 6 páginas, comum aos dois modelos: capa, 3 páginas de conteúdo, solução e chamada final.

### V2: foto em destaque

| Página | Layout |
|---|---|
| 1. Capa | Foto em tela cheia, título no pé da foto sobre o degradê da cor do segmento, apoio curto e pílula "Arraste para o lado →" |
| 2 a 4. Conteúdo | Foto no alto com cantos de baixo arredondados, número em selo de losango, título e faixa de apoio sobre branco |
| 5. Solução | Foto em tela cheia e painel com a cor do segmento na parte de baixo |
| 6. Chamada | Foto no alto, fundo em degradê, pergunta, provas, pílula "Fale com um especialista" e site |

### V3: impacto

| Página | Layout |
|---|---|
| 1. Capa | Fundo em degradê, título gigante e foto em cartão inclinado, com pílula "Arraste para o lado →" |
| 2 e 4. Conteúdo | Foto em tela cheia sob a cor do segmento, com número grande, título e apoio em branco |
| 3. Conteúdo | Fundo branco, foto dentro de um losango, número grande, título e faixa de apoio |
| 5. Solução | Fundo em degradê, foto em cartão inclinado, título e apoio |
| 6. Chamada | Fundo em degradê, pergunta, provas, pílula, site e duas fotos em cartões inclinados |

### V4: instrução (proposta de 04/11/2026)

Adaptação do post de instrução do @rotaconsultoria (https://www.instagram.com/p/DfGsQ09AD2c/), que a Jessica mandou como referência: "é de instrução, adeque para que possamos criar o conteúdo assim". É um modelo próprio, que também não se mistura com V2 e V3. Gerador: `outputs/criativos/modelos/instrucao/gerar.js`.

**Voz:** especialista falando direto com o dono, em primeira pessoa. A capa chama o público ("Dono de farmácia...") e manda olhar para um problema. A página 2 mostra a cena de sempre, com as desculpas de quem erra entre aspas, e fecha com o veredito "Eu pararia aqui.". Depois vêm 3 passos práticos, que servem mesmo sem sistema, e só a última página apresenta o Prosystem.

| Página | Layout |
|---|---|
| 1. Capa | Foto cheia, tarja com o público em caixa alta, título fino com o final em extrabold itálico destacado e pílula "Arraste para o lado →" |
| 2. Cena | Frase da situação, 3 desculpas em tarjas e "Eu pararia aqui." em caixa alta |
| 3 a 5. Passos | Tarja "Passo 1, 2, 3", título fino e extrabold e faixa de apoio |
| 6. Solução e chamada | O que o Prosystem faz, faixa com as funções, provas, pílula "Fale com um especialista" e site |

**O que mudou em relação à referência:**
- **Tarjas:** a referência usa amarelo, que é proibido. Na farmácia, a tarja é laranja `#F88818` com texto `azul-noite`. Na padaria, é branca com texto laranja-queimado.
- **Fonte:** só Montserrat, no lugar da fonte condensada.
- **Fundo:** o degradê do segmento escurece a foto da metade para baixo, e o texto fica sempre na parte escura. Losangos em contorno nos cantos e logo no alto.
- **Fotos:** sem marca de remédio e sem texto em inglês. A referência mostra caixas de Dorflex e placas em inglês, com cara de imagem gerada.
- **Blocos de texto:** a página 2 tem mais de 3 blocos (frase, desculpas e veredito). É uma exceção do modelo, porque a lista de desculpas é o que dá o tom.
- **Funções:** a página 6 só cita funções do mapa de funções.

## Modelo fora do padrão do feed: Hero com Modelo

Layout aprovado em 05/08/2026 para os anúncios ANI01 a ANI06 da Campanha 1 (Farmácia, Meta Ads), com azul-escuro `#0A2E87`. A especificação está em `squads/@squad-design/criativos-estaticos/briefings/farmacia-hero-modelo.md`.

**Em aberto:** continua nos anúncios ou também migra para o padrão do feed?

## Referência histórica

A peça `canetas-emagrecedoras-v1` é a V1 do estático sobre canetas emagrecedoras. Segue o padrão azul-escuro de agosto e fica guardada como referência. Não confunda com a V1 dos carrosséis.
