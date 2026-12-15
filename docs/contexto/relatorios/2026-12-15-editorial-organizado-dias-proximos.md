# Editorial organizado: dias mais próximos cheios, 3 por dia por ramo (15/12/2026)

## Pedido
A Jessica pediu para organizar o editorial programado no Orbit: "dia que é padaria, ser só padaria", com 3 posts por dia
(estático, carrossel e Reels), e um dia tinha 2 Reels. O que já foi produzido deve preencher os dias mais próximos a
partir de 16/12, e no fim ela quer a lista do que falta.

## Feito
- **Duplicatas no Orbit:** 12 peças da Criação estavam no calendário às 12h, ao lado das cópias que estão na agenda
  (gestão de padaria repetida, por exemplo). Saiu só a data repetida (`DELETE /calendario/{id}`). As peças continuam
  aprovadas na Criação.
- **Carrosséis de farmácia:** a agenda ainda tinha as versões reprovadas, com foto de botica. Entraram as versões novas
  aprovadas (f29d53eb, 37f77982 e 2d16abbf), em `instagram/midia/carrossel-farmacia-{rentabilidade,descontos,metas}-v2-*.jpg`.
  As legendas são as mesmas.
- **4 Reels aprovados no Orbit** ainda não estavam na agenda: fardo, nota em etapas, preço cobre o custo e lote.
  Entraram com `importar-orbit.py --trazer-aprovados`. O fardo estava em 24/12 junto com outro Reels, e era esse o dia
  com 2 Reels.
- **`instagram/reorganizar-ramos.js`:** a regra mudou de "dia do ramo mais próximo" para "**primeiro** dia livre do
  ramo a partir de 16/12".
  - As datas fixas continuam no dia (escala 6x1 em 16/12, Natal, Ano Novo, Dia de Reis, Dia do Farmacêutico e
    Janeiro Roxo).
  - A nova tabela `JANELA` segura os posts que falam de data. Exemplos: Natal só até 23/12; "passadas as festas" só a
    partir de 02/01; "movimento menor de janeiro" só a partir de 04/01; Carnaval só a partir de 23/01.
  - Post geral só entra no domingo. Por isso o `suporte-troca-de-sistema-v1` saiu de 28/01 (quinta) para 07/02.
- No fim, 32 posts mudaram de data, a `agenda.json` foi gravada e o Orbit foi atualizado com `importar-orbit.py --enviar`
  (208 posts, 0 erros).

## Verificado
- O calendário do Orbit (`/producao/editorial`), consultado depois das mudanças, mostra:
  - nenhum dia com 2 Reels;
  - nenhum horário repetido;
  - nenhuma peça "pronto" duplicada;
  - a grade igual à `agenda.json`.
- As asserções do script passaram: nenhum post fora do ramo do dia, exceto datas fixas, e nenhuma vaga com duas peças.
- De 16/12 a 19/12 e de 21/12 a 23/12, todos os dias têm os 3 posts.
- **Não verificado:** a publicação em si. Quem publica continua sendo o `publicar.mjs` (GitHub Actions).

## Decisões e porquês
- **Furtos e perdas (3b6f4310) e FEFO (c2e3da12):** estão aprovados na Criação, mas a foto mostra a fachada da
  farmácia **CVS** (marca de terceiros). Não entraram na agenda e saíram do calendário. Precisam de foto nova antes.
- A escala 6x1 (geral, "a partir de hoje") fica em 16/12, que é dia de farmácia. O Natal e o Ano Novo (gerais) caem
  em sextas de farmácia. São datas fixas.
- Os Reels ainda não aprovados não entraram na agenda (só o que ela aprova vai ao ar): palavra-conferência,
  quarta da fralda e preço 2027.

## Pendente (Jessica decide)
- **Aprovar ou não** os 3 Reels pendentes. Ao aprovar, o `--trazer-aprovados` põe cada um na primeira vaga livre do
  ramo: farmácia em 15/01 e 18/01, padaria em 12/01. A "quarta da fralda" pode cair numa sexta: conferir o texto.
- **Trocar a foto CVS** do carrossel de furtos e do de FEFO.
- **Produzir o que falta até 31/01:**
  - carrossel: farmácia 15, padaria 16, domingo 7;
  - Reels: farmácia 8, padaria 8, domingo 4;
  - estático: farmácia 5, padaria 6.
  - O carrossel acaba primeiro: o de farmácia está coberto só até 23/12 e o de padaria até 22/12, além de 02/01. A
    lista dia a dia está em `instagram/grade-ramos.json`, com as vagas `null`.

## Próxima sessão
1. Rodar `node instagram/reorganizar-ramos.js` para ver as vagas; sem `--gravar`, só simula.
2. Produzir primeiro os carrosséis de 24/12 em diante, alternando V2, V3 e V4 e sem foto de farmácia antiga.
3. Depois de cada aprovação no Orbit, rodar `importar-orbit.py --trazer-aprovados`. Se quiser compactar de novo,
   rodar `reorganizar-ramos.js --gravar` seguido de `importar-orbit.py --enviar`.
4. Skills: `motion-prosystem` (Reels) e o conector orbit (carrosséis e estáticos).
