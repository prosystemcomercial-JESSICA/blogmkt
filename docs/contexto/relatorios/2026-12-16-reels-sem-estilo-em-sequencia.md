# Reels sem o mesmo estilo em sequência (16/12/2026)

## Pedido
A Jessica pediu: "Não poste o mesmo estilo de Reels em sequência, a não ser que seja um de padaria e um de farmácia.
2, um de cada, pode; depois pule e coloque outros estilos. Reorganize dessa forma."

## Feito
- **Regra no `instagram/reorganizar-ramos.js`:**
  - a tabela `ESTILO` dá o estilo de cada Reels (de `outputs/criativos/reels/12-estilos/LEIA.md`); Reels sem estilo
    listado conta como estilo único;
  - a função `podeSeguir` só deixa repetir o estilo em dois Reels seguidos se um for de padaria e o outro de farmácia,
    e o terceiro tem de ser de outro estilo. Domingo (geral) não forma par;
  - na escolha do Reels do dia vale, em ordem: data fixa, prazo próximo (`JANELA`), o estilo que mais sobra (para
    espalhar a Cidade em Miniatura) e, por fim, a data em que o Reels já estava.
- **Correção de segurança:** o script não usa mais vaga já publicada nem horário que já passou. Sem isso, o estático
  da sangria teria ido para hoje, 16/12, às 12h30, e o publicador o soltaria na hora. O erro foi pego antes do push.
- **Reels de hoje fixo:** `reels-farmacia-sangria` continua em 16/12.
- **Aprovados hoje no Orbit entraram na agenda:** foram 61 itens (13 Reels e o editorial de janeiro), trazidos com
  `importar-orbit.py --trazer-aprovados`. A conferência cega estava em 18/12 junto com outro Reels.
- **Datas combinadas dos Reels pendentes:** ficam em `para-aprovar-reels-jan.json` e `para-aprovar-reels-35.json`.
  Os 6 Cidade em Miniatura sem vaga ficaram com data vazia.
- **Calendário do Orbit:** saíram 48 originais da Criação marcados "pronto" às 12h cuja cópia já está na agenda (a
  mesma duplicação de 15/12). As peças continuam aprovadas.

## Verificado
- Conferência independente na `agenda.json`:
  - 41 Reels, 0 violações da regra;
  - nenhum post agendado com horário já passado;
  - nenhuma vaga com duas peças.
- No calendário do Orbit, de 16/12 a 13/02: 0 dias com horário repetido ou peça "pronto" duplicada.
- **Não verificado:** a publicação em si.

## Decisões e porquês
- **Domingo não forma par:** um Reels geral de domingo não pode repetir o estilo do Reels de sábado ou de segunda.
  Segue o pedido ao pé da letra ("um de padaria e um de farmácia").
- **Cidade em Miniatura:** são 18 Reels nesse estilo, 10 aprovados e 8 pendentes. Só cabem intercalados com outros
  estilos. Por isso o último aprovado (ticket médio, geral) fica em 24/01, e de 25 a 30/01 não há Reels.
- **Carrossel "Biometria na farmácia" (c11ae310):** está aprovado na Criação, mas a cópia não está na agenda. Ficou no
  calendário do Orbit, em 02/03, sem mexer.

## Pendente (Jessica)
- **Reels de 25/01 a 30/01** (3 de farmácia, 3 de padaria): precisam de Reels novos em estilos que não sejam Cidade
  em Miniatura. Com eles, os 6 Cidade pendentes ganham vaga (venda perdida, sangria, sem giro, vencimento, ruptura e
  relatórios).
- **Carrossel de farmácia em 29/01.**
- **Aprovar** os Cidade pendentes de entregas (data combinada 01/02) e delivery (02/02).

## Próxima sessão
- A cada Reels novo: `node instagram/reorganizar-ramos.js --reels` (simula e mostra a sequência).
- Depois: `--gravar`, `importar-orbit.py --enviar` e o reenvio das filas pendentes com
  `--para-aprovar <fila> --enviar`.
- Estilo novo: incluir na tabela `ESTILO`.
