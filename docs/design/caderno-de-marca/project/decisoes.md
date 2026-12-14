# Decisões e pendências

## Decidido

| Data | Decisão | Palavras da Jessica ou origem |
|---|---|---|
| 30/10/2026 | Depoimentos do Google autorizados, com nome completo | "esta autorizado, é publico e esta no google" |
| 30/10/2026 | Suporte: das 7h às 22h, inclusive sábado e domingo, humanizado, com especialistas técnicos. Não usar "24 horas" | "das 7 da manha as 22 da noite e atende sabado e domingo, humanizado com especialistas tecnicos de facil acesso" |
| 30/10/2026 | Suporte: o primeiro contato é pelo WhatsApp, e o cliente informa o problema por áudio, texto ou print da tela | "O primeiro passo é entrar em contato atraves do whatsapp", "audio, escrito ou print da tela" |
| 30/10/2026 | Estrelas de avaliação em branco | "faça branco use a criatividade" |
| 30/10/2026 | Padaria com laranja predominante | "Padarias quero o padrão com a cor predominante laranja" |
| 30/10/2026 | Demais segmentos no padrão do feed do Instagram | "os demais quero o mesmo padrão desse feed" |
| 30/10/2026 | O padrão do feed substitui o azul-escuro `#0A2E87` nas peças novas do feed | Consequência da decisão acima |
| 30/10/2026 | Versão no nome de cada peça | "esse criativo como V1 e demais serão v2 v3 v4 v5" |
| 30/10/2026 | Mais fotos nos carrosséis, ligadas ao assunto | "um pouco mais de imagens entre as páginas [...] coisas que fazem sentido com o assunto" |
| 30/10/2026 | Modelos de carrossel escolhidos: V2 e V3 | "Gostei do carrossel V2 e V3" |
| 30/10/2026 | V2 e V3 não se misturam: cada produção usa um modelo | "Não é para mesclar os carrosséis", "vamos usar os dois modelos, em ocasiões diferentes", "uma produção o V2, na outra o V3" |
| 30/10/2026 | Mockup de tela só em notebook e desktop, em balcão ou escritório. Celular e tablet proibidos | "proibido celular, faça apenas em notebook e desktop em balcão etc" |
| 30/10/2026 | Telas reais do Prosystem podem aparecer nas peças, em mockup. Os dados das telas da base são fictícios | "Quero usar os mockups das telas também do Prosystem", "Esses dados que constam nas telas são fictícios" |
| 30/10/2026 | A Jessica faz os mockups de tela; os gerados por código foram reprovados | "separe as telas que eu faço os mockups" |
| 03/11/2026 | Carrossel: capa sem tela do sistema, sempre que possível. Cada tela aparece em um só slide; é melhor um slide sem tela do que repetir | "Tire a imagem do sistema da Capa", "nao repita o mesmo, é melhor deixar sem do que repetir, coloque isso como regra para as demais produções" |
| 03/11/2026 | Homenagem ao cliente (Dia do Farmacêutico) com a foto da pessoa em losango, sem frase solta em fundo branco. Não repetir a mesma pessoa de outras peças | "precisa ser melhor, mais especial", "troque a foto, esta repetindo demais o personagem", "Aprovado" |
| 30/10/2026 | Tipos de post da próxima fase | "carrossel, estático, frases de impacto [...] memes, depoimentos e etc" |
| 05/08/2026 | Hero com Modelo nos anúncios ANI01 a ANI06 | `briefings/farmacia-hero-modelo.md` |
| Maio e junho de 2026 | Sem amarelo, sem texto em inglês, sem cara de IA | Correções feitas ao longo das criações |

## Em aberto

| Assunto | O conflito | Como os modelos estão hoje | Recomendação |
|---|---|---|---|
| Pessoas nas fotos | A regra pede aparência brasileira e farmacêutico em ação. O feed usa modelos posando, vários com aparência europeia | Sem pose. A foto `farmaceutico-conferindo.jpg` mostra um homem mais velho, de pele clara, e precisa de avaliação | Manter a regra atual |
| Tamanho e posição do logo | A regra pede 200px de altura. O feed usa de 30% a 40% da largura, no centro | Centro, 324px de largura | 30% da largura, no centro |
| Tom de laranja | O laranja do site, `#F9A01B`, é próximo do amarelo proibido | `#F88818` | Usar o `#F88818` e ajustar o site depois |
| Memes e marcas | O feed usa cena de série e embalagens de terceiros | Espaço reservado | Só imagem própria ou licenciada, sem marca de terceiros |
| Textura | A V1 das canetas tem textura fina, a pedido. O feed não tem | Estáticos sem textura. **Vídeo: decidido em 14/12/2026**, a Jessica pediu texturas finas (receitas em `squads/squad-editor/docs/regras-producao-reels.md`, seção 5) | Estáticos: seguir o feed |
| Hero com Modelo | Foi aprovado em agosto com azul-escuro. O feed passou a ser o padrão | Fora dos modelos novos | Manter nos anúncios já definidos |
| Endereço do site | `prosystemnet.com.br` redireciona para `prosystemnet.com`. O briefing de agosto usa `.com` | `prosystemnet.com.br` | A confirmar |

## Formato "foto com degradê" (04/11/2026)

A Jessica gostou das postagens do Google (`outputs/criativos/google-nov-jan/`). O formato tem foto cheia no alto e degradê azul (farmácia ou os dois) ou laranja (padaria), que cobre a metade de baixo. Embaixo ficam o título em Montserrat 300/800, a faixa de apoio e a pílula. Os losangos ficam nos cantos.

- **Onde já é usado:**
  - postagens do Google, em 1200×900;
  - stories do Instagram, em 1080×1920, gerados por `outputs/criativos/google-nov-jan/stories.js`.
- **No feed:** passa a ser um formato do feed a partir de fevereiro de 2027, em 1080×1350. As peças de novembro a janeiro já aprovadas não mudam.
- **Regras:**
  - uma foto por peça, sem repetir na mesma semana;
  - rosto e assunto da foto no terço de cima, porque o degradê cobre a metade de baixo;
  - no story, nada nos 250 px do alto nem nos 340 px de baixo.

## Outras pendências

- **Jessica:** revisar os textos de exemplo dos carrosséis.
- **Jessica:** dizer se ainda quer usar a imagem da pasta Downloads na caneta.
- **Comercial:** confirmar os itens do card da V1, em especial "Receita vinculada à venda".
- **Prints de avaliações:** ficam só neste computador, em `banco imagens/depoimentos-google/`. Não precisam ir para o repositório.
- **Fotos:** `conferindo-frasco.jpg` e `farmaceutica-prateleira.jpg` têm rótulo legível em inglês, com medicamento ou fabricante. Antes de usar, confira o recorte em tamanho real.
- **Fotos:** `prateleira-vazia.jpg` é de supermercado. Uma foto própria de farmácia ficaria melhor.

## Por que o feed foi escolhido

A V1 das canetas estava bem resolvida como peça isolada, mas ao lado do feed parecia de outra marca: azul-escuro, logo no canto, tudo em peso 900 e muito texto. O site e o feed compartilham o degradê azul-turquesa, mas o site é mais escuro e usa várias fontes. Para as redes, vale seguir o feed.

O estudo completo está em `docs/design/guia-de-estilos/index.html`.

## Próxima fase

1. Fechar os itens em aberto.
2. Criar os modelos reutilizáveis de cada tipo de post.
3. Pesquisar temas de farmácia e padaria e as dúvidas dos donos.
4. Montar o calendário editorial com tema, formato e segmento.
5. Produzir as peças.
