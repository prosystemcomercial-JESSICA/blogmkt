# 09/12/2026: chave do Pexels e levantamento das conexões da ProSystem no Orbit

## Pedido
Colocar as chaves na conta da ProSystem no Orbit (começando pelo Pexels), ver o que falta para conectar tudo
(crescimento, dados, site, blog) e entender a falha na verificação do Search Console.

## Feito
- **Pexels:** não havia chave do Pexels em nenhum projeto deste computador, e a emissão de chaves novas está pausada.
  Com autorização da Jessica, a chave que já estava na conta da Dra. Letícia foi copiada para a conta da ProSystem.
  A cópia foi feita dentro do contêiner `vps-api-1`, com `salvar_chave`, que testa a chave no Pexels antes de gravar.
  A chave não passou pela conversa. Copiamos só a chave: nenhum conteúdo da Letícia foi junto.
- **Conferido:** `orbit_buscar_fotos` ("pharmacy counter") trouxe fotos do Pexels pela conta da ProSystem.

## Levantamento (09/12)
| Item | ProSystem | Letícia |
|---|---|---|
| Google Business | conectado | conectado |
| Instagram | não conectado | conectado |
| LinkedIn | não | conectado |
| TikTok | não | conectado |
| Chaves | Pexels; OpenAI pelo servidor | Pexels, TikTok, Bing, LinkedIn |
| Conta ativa | não (`ativo: false`) | sim |

- **Search Console:** a conta Google conectada não tem nenhum site verificado. O código de verificação está no DNS do
  `prosystemnet.com`. A Jessica tentou verificar o `prosystemnet.com.br`, que não tem o código; o DNS dele fica fora
  da Hostinger (o SPF dele aponta para outro provedor).
- **Analytics:** a propriedade "Prosystem" (`properties/255751736`) está ligada, mas teve 0 sessões em 30 dias.
  A home e o blog do `prosystemnet.com` não têm nenhum código do Google (G-, GTM- ou UA-).
- **Perfil do Google:** o site cadastrado é `http://www.prosystemnet.com.br/`, que redireciona (301) para
  `prosystemnet.com/home/`.
- **Bing e outras chaves:** a verificação do Bing no código do Orbit está fixa no site da Letícia (`site_descoberta.py`).
  Uma chave do Bing na conta da ProSystem seria testada contra o site dela.

## Pendente (Jessica)
- Verificar a propriedade `prosystemnet.com` no Search Console e clicar em atualizar no Orbit.
- Mandar o ID de medição (G-...) da propriedade "Prosystem", para pôr o Analytics no site.
- Conectar Instagram (e, se quiser, LinkedIn e TikTok) pela tela de integrações, entrando na conta da ProSystem.
- Decidir sobre Pixabay, NewsData, Google API, Bitly e remove.bg: são chaves gratuitas, criadas por ela nos sites.

## Atualização (09/12, tarde)
- A Jessica pôs um segundo TXT no DNS (`google-site-verification=z9mg...-9x4`, da conta Google dela) e verificou a
  propriedade de domínio `prosystemnet.com` no Search Console.
- O Orbit atualizado já lê `sc-domain:prosystemnet.com`, sem erro de acesso. Os números ainda estão zerados porque a
  propriedade é nova; o Google costuma preencher em 1 a 2 dias.
- Erro novo: o Orbit tentou enviar `https://prosystemnet.com.br/sitemap.xml`, porque o site no Perfil do Google é o .com.br.
  Para corrigir, a Jessica precisa trocar o site do Perfil para `https://prosystemnet.com/`.
- Os dois registros TXT ficam no DNS: apagar qualquer um deles desfaz a verificação.

## Correção (09/12): chave do Pexels removida
- A Jessica definiu que Letícia, ProSystem e Rafaela Diniz são ecossistemas totalmente separados no Orbit, sem
  compartilhar nem chave de API.
- A chave do Pexels copiada da Letícia foi removida da conta da ProSystem (`remover_chave`, no contêiner `vps-api-1`).
  A ProSystem ficou sem nenhuma chave própria; a busca de fotos usa os bancos sem chave (Openverse etc.).
- A ProSystem só volta a ter Pexels quando a Jessica criar uma chave na conta Pexels da própria ProSystem.
- O blog, o aviso ao Bing e o `llms.txt` do Orbit têm o site da Letícia fixo no código (6 arquivos em
  `mktecosystem/apps/api/app`). Isso precisa virar configuração por cliente antes de ligar o blog da ProSystem.
- **Revisto no mesmo dia:** a Jessica autorizou manter a chave do Pexels da Letícia na ProSystem como empréstimo
  temporário, até a ProSystem ter uma chave própria. A chave foi gravada de novo e validada (final VjS9).
  A ProSystem não tem chave própria do Pexels em nenhum arquivo deste computador.
