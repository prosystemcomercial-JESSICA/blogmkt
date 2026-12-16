# Resultados do Instagram da ProSystem no Orbit (16/12/2026)

## Pedido
"Quero os resultados do insta da Prosystem no orbit, quero colocar a chave API la e pegar todo o resultado e desempenho."

## Feito
- **Chave:** a do `.env` deste projeto (`IG_TOKEN`, usuário do sistema `prosystem-api`) já tinha `instagram_manage_insights`.
  Não foi preciso gerar outra. Ela só enxerga a Página Prosystem.
- **Trava no Orbit (mktecosystem, commit `3d312c6`, publicado na VPS):** o publicador do Instagram ignora contas com
  `canais.publicacao_pelo_orbit: false`. O arquivo é `apps/api/app/services/instagram_publisher.py`, e há um teste novo em
  `apps/api/tests/test_instagram_publisher.py`.
- **Conta da ProSystem no Orbit:** `canais.publicacao_pelo_orbit = false`, gravado por `PUT /marca`.
- **Conexão:** `POST /integracoes/instagram/token` com a chave. Depois disso, `POST /analise/instagram/atualizar` coletou
  613 posts.
- **Atualização diária:** o job de métricas do Orbit atualiza tudo sozinho todo dia. Os dados aparecem nas telas
  **Desempenho** e **Crescimento** da conta da ProSystem.

## Verificado
- `pytest tests/test_instagram_publisher.py`: 19 passaram, incluindo o teste novo.
- **Deploy da API:** feito na VPS do Orbit (`3d312c6`), e o contêiner `vps-api-1` subiu.
- **Conexão:** `/integracoes` mostra `prosystemoficial` como ativo.
- **`/analise/instagram`:** 2.640 seguidores, +19 em 30 dias, 5.530 contas alcançadas em 30 dias, 23 interagiram,
  60 visitas ao perfil e 2 cliques no link.
- **Formatos:** Reels alcança mais (135 contas típicas por post), mas é só 8% dos posts.
- **Melhores dias:** terça e quinta.
- **Não verificado:** a coleta automática do dia seguinte (job agendado).

## Decisões e porquês
- **Por que a trava veio antes da conexão:** com o Instagram conectado, o Orbit posta todo agendamento "pronto". Aprovar
  na Criação uma peça feita no próprio Orbit (não importada) cria "pronto" mesmo sem a publicação pelo Orbit
  (`services/agenda.py`, `agendar_conteudo_aprovado`). Isso faria post em dobro com o `instagram/publicar.mjs`.
- **Por que a trava só vale com `false` explícito:** a ProSystem não tinha a chave. Uma trava pela ausência da chave
  pararia a publicação da Letícia.
- **Descartado:** um token só de leitura. Ele exigiria a Jessica no Gerenciador de Negócios e deixaria agendamentos
  em "erro".

## Pendente
- **Carrossel de 02/03/2027 12h ("Biometria para liberar operações na farmácia"):** continua "pronto" no calendário
  do Orbit, mas a trava impede o envio. A Jessica decide se fica.
- **Gráfico "Temas" da análise:** usa áreas jurídicas (Trabalhista, Família...), herdadas da Letícia, e não serve para
  a ProSystem. O ajuste por cliente fica no código do Orbit, se a Jessica quiser.
- **Passar a publicação para o Orbit:** só quando a Jessica mandar. Nesse dia, ligar `publicacao_pelo_orbit` e desligar o
  `publicar.mjs` ([[project-orbit-prosystem]] na memória).

## Próxima sessão
Para ler os resultados, use o conector `orbit` com o login da ProSystem ou `GET /analise/instagram`. Para usar os dados
em pauta, considere a skill `research` ou `ads-report`.
