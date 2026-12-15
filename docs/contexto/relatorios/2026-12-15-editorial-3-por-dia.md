# Editorial da ProSystem: 3 posts por dia, um ramo por dia (15/12/2026)

## Pedido
A Jessica pediu 3 postagens por dia (1 estático, 1 carrossel e 1 Reels), a partir de hoje, e "dia de Padaria é dia de Padaria, de Farmácia é de Farmácia".

## Decisões dela
- Seg/Qua/Sex = Farmácia; Ter/Qui/Sáb = Padaria; Domingo = assunto geral.
- Estático às 12h30, carrossel às 18h e Reels às 19h30. Os stories continuam como estão.
- Sem a pausa de 23/12 a 02/01.
- Estáticos já aprovados mudam para o dia do seu ramo. Datas fixas ficam no dia, e o dia passa a ser do ramo da peça.

## O que foi feito
- `instagram/reorganizar-ramos.js` redistribui a agenda (simula sem `--gravar`) e gera `instagram/grade-ramos.json` com a grade de 15/12 a 31/01.
- 25 posts trocaram de data em `instagram/agenda.json`. Cada um tem uma nota "Remanejado em 15/12/2026".
- Datas fixas: 15/12 (ponto), 16/12 (escala 6x1, "a partir de hoje"), Natal, Ano Novo, Dia de Reis (06/01, que vira dia de Padaria), 19/01 (carrossel de atenção farmacêutica, porque a capa diz "Amanhã é o Dia do Farmacêutico"; 19/01 vira dia de Farmácia), 20/01 e Janeiro Roxo (31/01).
- Nas legendas dos posts movidos foram procuradas palavras que dependem da data. "Hoje" e "ontem" seguem válidos nas novas datas.
- O calendário do Orbit foi sincronizado com `importar-orbit.py --enviar`: 172 posts, nenhum erro.

## Vagas vazias de 15/12 a 31/01
- Estático: 13 dias (quase todos no fim de ano, que antes era pausa).
- Carrossel: 45 dias (só 3 programados).
- Reels: 47 dias (só 1 programado).
- Estoque que pode cobrir parte, todo **aguardando aprovação**:
  - 15 Reels na fila do Orbit, mais o Reels 14 em produção;
  - 7 carrosséis de 04/11: balanço com a loja aberta, WhatsApp da padaria, orçamento pelo WhatsApp, farmácia no supermercado, lei do mercado, perda de vendas e recarga.

## Próximo passo
A aprovação da Jessica para o carrossel e o Reels de hoje (dia de Padaria). Depois, encaixar o estoque aprovado e produzir o que falta, semana a semana.

## Complemento: fila "Para aprovar" do Orbit
Os 15 Reels da fila (`para-aprovar.json`, `para-aprovar-12-estilos.json`, `para-aprovar-reels-13.json`) passaram para a vaga de Reels livre mais próxima do seu ramo, às 19h30, e foram reenviados ao Orbit. As 15 peças foram atualizadas, nenhuma duplicada.
No Orbit (Criação) também existe o carrossel "Perdas não identificadas e furtos" (Farmácia), aprovado lá, mas fora da agenda do publicar.mjs.

## Complemento: aprovados no Orbit entram sozinhos na agenda
- `python instagram/importar-orbit.py --trazer-aprovados --enviar` lê no Orbit (`/producao/editorial`) as peças das filas `para-aprovar*.json` que a Jessica aprovou, e as põe em `agenda.json` no dia do ramo certo e no horário do tipo (estático 12h30, carrossel 18h, Reels 19h30). Se o dia for de outro ramo ou a vaga já estiver ocupada, vai para a vaga livre mais próxima do mesmo ramo. Depois devolve a data final ao Orbit.
- O vínculo entre a peça do projeto e a do Orbit fica em `instagram/orbit-ids.json`, gravado a cada `--para-aprovar --enviar`.
- Como saber que foi aprovado: reenviar a fila apaga o agendamento das peças sem decisão, e peça reprovada não tem agendamento. Peça da fila com agendamento no Orbit = aprovada.
- Primeira rodada: o Reels "o limite da gaveta" (sangria, Farmácia), aprovado no Orbit, entrou em 16/12 às 19h30.
- Automático: passo "Trazer aprovados do Orbit" em `.github/workflows/instagram.yml`, a cada 15 min, antes de publicar. Os segredos `ORBIT_EMAIL` e `ORBIT_SENHA` foram cadastrados em 15/12, com a conta dona `prosystemcomercial-JESSICA` (depois a conta ativa voltou a ser `alcancelegalmkt-collab`). O disparo da VPS só aciona o workflow quando há post na hora, então os aprovados entram na agenda na próxima publicação do dia (10h, 12h30, 17h, 18h ou 19h30). Peça aprovada depois da última publicação do dia entra no dia seguinte.
- `para_aprovar()` agora aceita também carrossel (lista `imagens`), além de vídeo.
