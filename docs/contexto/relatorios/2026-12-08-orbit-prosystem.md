# 08/12/2026: ProSystem no Orbit (marca, logotipo, modelos e plano da agenda)

## Pedido
Colocar a ProSystem no Orbit, só na conta da ProSystem (login de `%USERPROFILE%\.orbit\prosystem.env`), sem misturar com a Letícia ou a Rafa:
1. conferir o cliente com `orbit_ver_marca`;
2. montar a marca a partir do caderno, mostrar à Jessica **antes** de gravar e subir o logotipo;
3. criar os modelos de arte e mostrar as prévias;
4. explicar como passar `instagram/agenda.json` para o Orbit, **sem** desligar o `publicar.mjs` e sem aprovar nada.

## Feito
- **Cliente:** o conector respondeu "ProSystem Sistemas" (slug `prosystem`, nicho software, `ativo: false`).
- **Marca:** já estava no Orbit com voz, proibições, áreas, cores, fonte, regras e verificações, todas iguais ao caderno. Nada foi gravado. A proposta do que falta está em "Pendente".
- **Imagens enviadas** (`orbit_enviar_imagem`):
  - `assets/logo prosystem sem fundo.png` → `.../media/2d720027-3253-4760-a899-8f40c8053729.png`
  - `Logos/logo-light.png` (sobre azul e laranja) → `.../media/eda1332c-c9c3-431c-95ac-ddcfd1668398.png`
  - `Logos/logo-dark.png` (sobre branco) → `.../media/6ad29663-07d9-4592-b191-82f8c2ad8190.png`
- **Modelos gravados na conta** (`orbit_salvar_modelo`). O código-fonte de cada um está em `orbit/modelos/`, com o `.html` (Jinja) e o `.json` (definição). Todos têm o campo `segmento` (`farmacia` ou `padaria`), que troca o azul pelo laranja:
  - `ps-carrossel-v2`: Carrossel V2, foto em destaque, 6 páginas;
  - `ps-carrossel-v3`: Carrossel V3, impacto, 6 páginas;
  - `ps-frase`: frase de impacto;
  - `ps-foto-painel`: foto com painel;
  - `ps-foto-cartao`: foto em cartão.

## Verificado
- Cada modelo foi desenhado no computador com o mesmo motor do Orbit (Jinja em caixa de areia mais Chromium), em farmácia e em padaria, e comparado com os modelos V2 e V3 do caderno (`assets/Modelos/`).
- Corrigido no teste: o título da "Foto em cartão" quebrava por causa do flex no h1.
- As prévias devolvidas pelo Orbit para os 5 modelos saíram corretas. Elas usam as fotos genéricas do Orbit; nas peças entram as fotos escolhidas.
- A cópia local da agenda estava 10 commits atrás. No GitHub (`origin/main`), a agenda tem 95 publicados, 67 agendados (de 08/12 a 01/04/2027) e 10 manuais, sem nada vencido. As últimas execuções do workflow Instagram estão com sucesso.
- Importação no Orbit (lido no código `mktecosystem/apps/api/app/services/importacao.py`):
  - `POST /producao/importar` aceita até 50 peças por vez;
  - uma peça "agendado" só fica "pronto" (o Orbit publica) se `canais.publicacao_pelo_orbit` for verdadeiro; senão fica "planejado".
- **Não verificado:**
  - a importação em si, que não foi feita;
  - o Orbit baixar as imagens do `raw.githubusercontent`.

## Decisões e porquês
- **Um modelo por tipo, com o campo `segmento`,** em vez de dois modelos (farmácia e padaria): menos modelos para manter, e a regra de cor fica no próprio desenho.
- **Logotipos claro e escuro fixos no HTML,** em vez de `marca.logo`: o Orbit usa o endereço da web sem recortar, e o arquivo "sem fundo" tem muita margem (1920×1080).
- **Site `prosystemnet.com.br` nos carrosséis,** igual aos modelos aprovados. A escolha do endereço continua em aberto no `decisoes.md`.
- **Fora desta rodada:** V4 de instrução, Depoimento, Meme e Homenagem. Estão aguardando aprovação ou têm pendência no caderno.

## Continuação: agenda importada no Orbit (mesmo dia)
- A Jessica pediu ("pode publicar, coloque apenas no usuário da ProSystem"). Entendi como **importar**, não ligar a publicação pelo Orbit.
- O script `instagram/importar-orbit.py` lê o `agenda.json` e chama `/producao/importar` com o login de `prosystem.env`. Ele para se a conta não for "ProSystem Sistemas"; sem `--enviar`, só mostra o que mandaria.
- Antes de enviar, conferi:
  - `orbit_ver_marca`: ProSystem, `ativo: false`, sem `publicacao_pelo_orbit`;
  - um link raw do GitHub respondeu 200.
- **Resultado:** 172 enviados e 0 erros. O editorial do Orbit mostra **95 publicados e 77 planejados** (67 agendados mais 10 manuais) e nenhum como "pronto", então o Orbit não publica.
- O `publicar.mjs` continua publicando. Quando ele postar, o Orbit não fica sabendo sozinho: rode o script de novo para atualizar.

## Continuação: sites e LPs no Orbit (mesmo dia)
- A Jessica pediu "coloque os sites e lps da Prosystem dentro do orbit, encontre todas". As fontes foram o sitemap do site (`page-sitemap.xml`) e as buscas no repositório; cada página foi aberta e respondeu 200, sem noindex.
- Gravado com `orbit_salvar_marca`:
  - `ctas`: site, contato, LP de farmácia, LP de padaria, link da bio, ebook e blog;
  - `canais.site_paginas`: 18 páginas com o título de cada uma;
  - `canais.base_conhecimento`: universidade.prosystemnet.com.
- O retorno confirmou que voz, cores e regras continuam como estavam.
- Ficaram fora 4 páginas de "obrigado" (pós-formulário) e a política de privacidade.

## Pendente
- **Jessica dizer se as LPs antigas (`lp-padaria`, `prosystemlpv2`, ERP, dashboard) e `oficina-mecanica` ainda valem**: estão no ar e indexadas.
- **Jessica aprovar a gravação da marca** (`orbit_salvar_marca`). Proposta:
  - `identidade_visual.marca.logo`: o endereço do "sem fundo";
  - cores `padaria_tinta #2B1408` e `azul_profundo`, já presentes;
  - `ctas.whatsapp` = link wa.me do site (`<REMOVIDO>` aqui, está em `site/linknabio`);
  - `canais.instagram` = `@prosystemoficial`.
- **Jessica decidir o dia da troca.** Nesse dia: desligar o workflow do Instagram, rodar o importador, ligar `publicacao_pelo_orbit` e ativar a conta, tudo junto.

## Próxima sessão
Se a Jessica aprovar a marca: `orbit_ver_marca` e depois `orbit_salvar_marca` com a proposta acima. Para a agenda, escrever um script que leia `agenda.json` e chame `/producao/importar` com o login da ProSystem, com `publicacao_pelo_orbit` ainda desligado. Skills: nenhuma específica; leia o caderno de marca antes de mexer nos modelos.
