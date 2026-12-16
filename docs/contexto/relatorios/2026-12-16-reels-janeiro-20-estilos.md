# Reels de janeiro: 20 vídeos em 4 estilos na fila Para aprovar (16/12/2026)

## Pedido
A Jessica pediu os Reels que faltavam até 31/01: 8 de farmácia, 8 de padaria e 4 de domingo. A divisão de estilos:
- 2 em Cascata 3D;
- 2 em Conta na Tela;
- 2 em Linha do Tempo Viva;
- o resto em Cidade em Miniatura.

Os temas deviam vir do dia a dia de farmácia e padaria, cruzados com o sistema, com gancho forte nos primeiros 6 segundos. Ela também pediu para seguir o motor de Reels do projeto e subir tudo para a aprovação do Orbit.

## Feito
Pastas 29 a 48 em `outputs/criativos/reels/12-estilos/`. A tabela com o estilo, o tema e a data sugerida de cada uma está no `LEIA.md` da pasta.
- **Cascata 3D:** 29 (26 funções, geral) e 34 (sete tarefas da farmácia).
- **Conta na Tela:** 30 (a conta do desconto, farmácia) e 31 (markup não é margem, padaria).
- **Linha do Tempo Viva:**
  - 32: a nota fiscal até 2033, com IBS e CBS (geral);
  - 33: farmácia dentro do mercado, Lei 15.357.
- **Cidade em Miniatura** (35 a 48):
  - farmácia: entregas, venda perdida, sangria, sem giro e vencimento;
  - padaria: curva ABC, contas a pagar, desconto, fechamento de caixa, delivery, ruptura e relatórios;
  - geral: folga do dono e ticket médio.
- **Vozes:** rodízio Antonio, Thalita e Francisca, sem repetir em seguida na numeração.
- **Duração:** de 20 a 37 s.
- **Motor novo da Cidade em Miniatura** (`_motor/cidade.js` e `_motor/cidade.css`):
  - tirado dos Reels 14 e 21, com paleta de padaria (laranja, sem azul);
  - roteiro-padrão de 7 linhas (`Z.padrao`);
  - cartão que amplia a tela real quando ela é larga e baixa;
  - geração em lote com `_motor/lote_cidade.py` e `_motor/gera_cidade.py`.
- **Telas reais para o notebook 3D:** `_motor/tela.py`. Ela recorta, desfoca e encaixa a tela na proporção do notebook, sem esticar.
  - O "DROGARIA MODELO" foi desfocado nos painéis.
  - Nomes, endereços e cartões foram desfocados nas entregas.
- **Fila de aprovação:**
  - `instagram/para-aprovar-reels-jan.json`, montada por `instagram/fila_reels_jan.py`, com legenda, comentário, alt e capa;
  - vídeos e capas copiados para `instagram/midia/reels-<ramo>-<slug>.*`.
- `quadro.js` agora aceita um quadro só.

## Verificado
- `checar_margens` deu OK em todos: nada fora da zona segura e nenhum texto abaixo de 45 px.
- Áudio entre −14,0 e −14,6 LUFS.
- Pranchas conferidas em todos.
- Quadros dos vídeos finais conferidos por amostra: 35, 36, 41, 43 e 44.

## Decisões e porquês
- **Mapa de funções** (`docs/conteudo-prosystem/mapa-funcoes.csv`):
  - painel e avisos no WhatsApp são só dos planos Plus, e a legenda diz isso;
  - a sangria avisa num valor e bloqueia em outro, e não por horário; o roteiro do 41 foi corrigido;
  - o fechamento de caixa vem de um artigo de 2020, então convém confirmar se a tela é a atual.
- **46:** saiu "receitas do Farmácia Popular", que repetia o Reel 13, já na fila para 21/01. Entrou "o remédio que venceu na prateleira", com o aviso de produtos a vencer da tela real de configuração do WhatsApp.
- **Telas:** a Reforma Tributária (32) não tem tela de IBS/CBS no banco, então a nota leva um selo do logo em vez de tela inventada. Telas Fidelimax (marca de terceiro) ficaram de fora.
- **Contadores da cidade:** são ilustrativos, com a etiqueta "ilustrativo" fixa no canto.
- **Temas próximos de peças que já existem:**
  - 37 e 48 (WhatsApp) ficam perto do "reels-avisos-whatsapp" de 10/01;
  - 38 (venda perdida) fica perto do "reels-farmacia-falta-de-produto" de 08/01.
  - O estilo e o gancho são outros; vale a Jessica olhar na aprovação.

## No Orbit
Os 20 foram criados na fila "Para aprovar" da conta ProSystem Sistemas, sem erro; os ids estão em `instagram/orbit-ids.json`.

## Pendente
- A Jessica aprova ou pede ajuste no Orbit. Aprovado, entra na agenda com `python instagram/importar-orbit.py --trazer-aprovados`.
- Para refazer um Cidade em Miniatura:
  1. edite `_motor/lote_cidade.py`;
  2. rode `python _motor/lote_cidade.py`;
  3. rode `node _motor/montar.js <pasta> --render`;
  4. rode `python instagram/fila_reels_jan.py` e reenvie com `--para-aprovar para-aprovar-reels-jan.json --enviar`.

## Revisão do Reels 35 (mesmo dia): mais ação na Cidade em Miniatura
A Jessica pediu mais detalhes e movimentos, com a ação seguindo a fala, primeiro no "troco das entregas". Para cada frase:
- **"Sexta à noite":** a cidade à noite com postes acesos e a câmera seguindo a moto até a porta.
- **"Ninguém sabe de quem é o troco":** o motoboy entra, as moedas e notas caem no balcão e a atendente encolhe os ombros. As notas "de quem?" e "troco?" aparecem.
- **"Nove entregas":** 9 sacolas surgem na mesa, uma por tique do contador.
- **"Um caderno":** um caderno rabiscado cai no balcão.
- **"Entregador":** a tela real aparece no notebook e as sacolas voam para a mochila do motoboy.
- **"O troco para levar":** o troco sai do caixa para a mão dele.
- **"Na volta":** a moto chega às 22h40. Dentro da loja, os comprovantes saem da mochila para a mesa e ficam azuis com o cartão e com o dinheiro, cada um com o valor.
- **"O caixa só fecha":** um cadeado vermelho trava o caixa.
- **"Entrega pendente":** o último comprovante fica vermelho e pulsa.

Para isso, o contador do motor aceita valor vazio (volta a contar com outro rótulo). Conferi a prancha e 6 quadros do vídeo final. O vídeo foi reenviado ao Orbit pela fila `instagram/para-aprovar-reels-35.json`.

## Regra nova e os outros 7 Cidade em Miniatura refeitos (mesmo dia)
A Jessica aprovou o 35 e pediu o mesmo nos que estavam em aprovação, e que esse virasse o jeito de produzir o estilo.
- **Regra:** seção 4.1 de `squads/squad-editor/docs/regras-producao-reels.md` (ação 3D presa a cada frase, objetos do tema que viajam, personagens que agem, cor de estado + contador, um plano de câmera por ação, telas reais, `trilha()` determinística). Também está na memória do Claude.
- **Motor:** `_motor/cidade.js` ganhou os ajudantes da regra (`trilha`, `segue`, `postes`, `ceu`, `flash`, `mao`, `costas`, `obj.*`, `cor`, `pop`, `some`, `zoom`, `fecha`). `Z.padrao` (roteiro antigo) continua no motor, mas não serve mais para Reels novo deste estilo.
- **Refeitos à mão, cada um com a sua ação:**
  - 38, venda perdida: o vazio vermelho na prateleira, as notas que saem pela porta e os registros que voam para a pilha do motivo e viram barras;
  - 41, sangria: a gaveta enche, a régua com as marcas de aviso e bloqueio, o cadeado e as pilhas que voam para o cofre;
  - 43, remédio parado: a poeira, o dinheiro empilhado na caixa, as etiquetas, a lista que sai pronta, a pilha de excedente e o buraco da ruptura;
  - 44, delivery: o relógio na casa do cliente, as sacolas para a mochila, o troco na mão, a moto que volta, os comprovantes e o cronômetro com o cupom;
  - 46, vencimento: a etiqueta VENCIDO, a lupa, a fila, os avisos que voam, o calendário de 30 dias e os outros avisos;
  - 47, falta de leite: o amanhecer, a geladeira que esvazia, o cliente que atravessa a rua até o mercado, o excedente e a compra na medida;
  - 48, relatórios: o telefone que pula, o dia que vira noite, os relatórios que voam até a mão do dono e a gaveta que fecha.
- **Mantido:** o roteiro, a voz e as legendas são os mesmos. Mudaram só a animação e o texto alternativo (`ALT` em `instagram/fila_reels_jan.py`).
- **Cuidados aprendidos:**
  - no `Z.ator`, o segundo número é a **velocidade**, não a duração;
  - câmera dentro da loja longe da linha da atendente (x .55, z -2.6), ou esconda a atendente no plano;
  - geladeira e prateleira precisam de frente aberta.
- **Verificado:** quadros de cada um conferidos (ajustei câmeras em 38, 41, 43, 44, 46, 47 e 48), margens OK e áudio a -14 LUFS em todos. Os 7 voltaram ao Orbit pela fila `instagram/para-aprovar-reels-cidade-acao.json` (mesmas peças, atualizadas).
- **Não conferido:** os vídeos inteiros e o celular.
- **Lentidão:** a renderização ficou lenta com o OBS e o EMEET Studio abertos. Rode um render de cada vez: dois em paralelo disputam o navegador do puppeteer.
