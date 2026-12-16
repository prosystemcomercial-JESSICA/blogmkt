# Reels de Compras e Precificação: os 10 Reels (15/12/2026)

## Pedido
A Jessica pediu mais 10 Reels, produzidos em blocos de 3 e enviados ao Orbit. A ordem foi: "dia a dia da farmácia ou padaria, problemas a resolver, solução alguma ferramenta do Prosystem", com ganchos fortes e boa retenção. Ela mandou 6 estilos: Conversa Guiada, Etapas na Linha, Cidade em Miniatura, Pôster Editorial, Frase Digitada e Mesa de Papel. Mandou também duas playlists da Universidade ProSystem, uma de Precificação (1 vídeo) e outra de Compras (6 vídeos). Durante a produção acrescentou: "Para os efeitos sonoros use o nosso banco" (o banco de sons do Orbit).

## Feito
- **Bloco 1 (farmácia), commit e7eeaa2**:
  - 19 Conversa Guiada: reposição pelo que vendeu na semana.
  - 20 Etapas na Linha: nota de compra em quatro etapas (recebe, confere às cegas, lança o XML, precifica).
  - 21 Cidade em Miniatura: tabloide "quarta da fralda".
- **Bloco 2 (padaria), commit 472d44d**:
  - 22 Pôster Editorial: vendas semestrais, com estoque sobrando ou faltando.
  - 23 Frase Digitada: sugestão de compra (tem 1, o máximo é 7, sugere 6; mais o preço de cada fornecedor em até 12 meses).
  - 24 Mesa de Papel: nota que entra no produto errado (vínculo de código de barras, referência e dicionário).
- As pastas ficam em `outputs/criativos/reels/12-estilos/19-…` a `24-…`. A tabela está no `LEIA.md` da mesma pasta.
- A fila é `instagram/para-aprovar-compras.json`. Os vídeos e as capas estão em `instagram/midia/reels-farmacia-*` e `reels-padaria-*` (os nomes estão na fila).
- Motor:
  - `_motor/montar.js` agora aceita qualquer código do banco de sons do Orbit em `som('<código>', t)`, com os arquivos de `squads/squad-editor/sfx`. Um código que não existe no banco para a montagem com erro.
  - `_motor/kit.js`: a pílula da CTA entra com escala .85 em vez de .5, porque o texto aparecia abaixo de 45 px na checagem.
- Telas reais: quadros das videoaulas em `_motor/obj/compras-*.png`, com fornecedores, chave de NF-e, marcas e nomes de remédio desfocados. Fotos da Pexels (caixa, etiqueta, lupa e três padeiros em preto e branco), com créditos em `_motor/obj/CREDITOS.md`.

- **Bloco 3 (os 4 restantes, estilos mandados pela Jessica depois)**:
  - 25 Etapas na Linha (farmácia, 13/01, Antonio): o lote do recebe ao vende, com o lote no XML, a confirmação na conferência, a validade no estoque e o lote pedido na venda, com bloqueio do vencido. Telas da base de conhecimento "Lote e validade na venda".
  - 26 Uma Palavra por Batida (farmácia, 18/12, Thalita): "a nota diz 10, chegaram 8", sobre a conferência cega. Não houve filmagem: a pessoa é a farmacêutica recortada de foto da Pexels. O monitor antigo também vem da Pexels (8875611).
  - 27 Mesa de Papel (padaria, 24/12, Francisca): o fardo de 12 que entra como 1, explicado pela quantidade vezes a quantidade por embalagem no XML.
  - 28 Névoa de Cor (padaria, 02/01, Antonio): o preço cobre o custo de operar a loja? Mostra o custo operacional em porcentagem e a fórmula de preço.
- **Correção**: `compras-xml-itens.png` e `compras-xml-preco.png` mostravam nomes de remédio e de fabricante sem desfoque, contra a regra "cobrir marcas". As duas telas foram desfocadas, o Reels 20 foi renderizado de novo e a peça foi atualizada no Orbit (mesmo id).
- `kit.js`: o "Link na bio" entra só com opacidade, sem subir. Subindo, ele passava da base da zona segura durante a entrada.

- **Ajuste do 26 (pedido da Jessica: "não uma pessoa de fato", com produto ou equipamento)**: a farmacêutica foi trocada por objetos do recebimento. São 10 caixas de entrega em pirâmide; 2 saem voando e o lugar fica tracejado em laranja. Entram também a nota virada com o olho riscado, o leitor de código de barras bipando a etiqueta (Pexels 34708254, marca desfocada) e uma fila de caixas com uma vaga na divergência. A peça foi reenviada ao Orbit com o mesmo id (c8851b29).

- **Ajuste da fala do 26 (16/12)**: a Thalita pronunciava "Bateu, check azul" como "batiu checa azul". A linha passou a ser "Contou certo, fica azul. Contou errado, vira divergência.", e as palavras na tela agora são certo, azul, errado e divergência. A nova fala foi conferida com o Whisper. Narração refeita, vídeo renderizado de novo e peça reenviada ao Orbit (c8851b29).

## Verificado
- Os 6 vídeos passaram no `checar_margens` sem nenhum problema. O áudio ficou entre −14,2 e −14,7 LUFS. Os quadros de cada vídeo foram conferidos por imagem antes do render.
- Envio ao Orbit (conta ProSystem Sistemas): 6 peças "criadas", com 0 erros. Ids:
  - bf67eb88 (reposição)
  - 6ec1abc4 (nota em etapas)
  - 6a5dda99 (quarta da fralda)
  - 1594ce2c (sobrando ou faltando)
  - 67a62329 (comprar no olho)
  - 1853bd28 (produto errado)
- Não verificado: a aparência das peças no painel do Orbit e a reprodução no Instagram.

## Decisões e porquês
- Bloco 1 em farmácia e bloco 2 em padaria, para preencher as datas livres de Reels (19h30) no rodízio de ramos:
  - farmácia: 01/01, 06/01 (quarta-feira, para a "quarta da fralda") e 08/01;
  - padaria: 26/12, 29/12 e 31/12.
- Nos Reels de padaria, o destaque é laranja (caderno de marca) e não ciano. Isso vale também para o círculo do Pôster Editorial.
- As telas do sistema vêm da versão Farma Plus. Nos Reels de padaria, as descrições de produto e os campos de remédio foram desfocados.
- Contadores da cidade em miniatura marcados como "ilustrativo". Números das telas (1/7/6, 3 e 1, 1 e 28) são os exemplos das próprias videoaulas.
- Vozes no rodízio: Antonio no 19 e no 22, Thalita no 20 e no 23, Francisca no 21 e no 24.

- Bloco 3: os 4 vídeos passaram no `checar_margens` sem problema; quadros conferidos por imagem. Orbit: 4 peças "criadas" (c8851b29 palavra, 3f26df1f fardo, 9caa7ee6 preço, d6bd3d8e lote), 0 erros. A peça 6a5dda99 (quarta da fralda) também saiu como "atualizada" sem mudança de conteúdo (não verificado por quê).

## Pendente
- O 26 está para 18/12, daqui a 3 dias: precisa ser aprovado logo, ou a data muda no Orbit.
- Aprovação das 6 peças no Orbit, pela Jessica.
- O Reels 20 ficou para 01/01, que é feriado. A Jessica pode mudar a data no Orbit.

## Próxima sessão
Ler este relatório e o `LEIA.md` dos 12 estilos. Ao receber os estilos dos 4 Reels restantes, seguir o mesmo caminho: roteiro, depois `narrar.py`, `animacao.html`, `montar.js` com `--render`, a fila e o `importar-orbit.py --para-aprovar … --enviar`. Os temas que ainda não foram usados nas playlists são entrada de nota pelo XML (já aparece em parte no 20) e conferência em bloco. Skills: `motion-prosystem`, `watch-video` para as referências e `relatorio-final`.

## Atualização 16/12: fala do Reels 20 (nota em etapas)
- **Pedido:** a Jessica autorizou ("sim") trocar também no Reels 20 a fala com "check".
- **Feito:** linha 4 do `20-etapas-recebimento/roteiro.txt` virou "Contou certo, fica azul. Contou errado, vira divergência."; marcas da animação em `w(3,'azul')` e `w(3,'contou',2)`; narração (Thalita, voz.txt) refeita e vídeo renderizado (33,7 s). Nas legendas dos Reels 20 e 26 em `instagram/para-aprovar-compras.json`, "Bateu... check azul" virou "Contou certo, fica azul". O alt continua com "check azul" porque descreve o ícone.
- **Verificado:** margens OK; −14,2 LUFS; o Whisper transcreveu "Contou certo, fica azul, contou errado, vira divergência."; reenvio ao Orbit com 0 erro.
- **Observação:** o computador estava muito lento (dezenas de processos node de outras sessões abertos desde as 11h): a mixagem levou 12 min.
