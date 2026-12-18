# 18/12/2026 — graphify neste projeto (Marketing ProSystem)

## Pedido
"É aqui que estou fazendo o graphify de todos os meus projetos?" e depois "continue".

## Feito
- Resposta: não. Cada projeto tem o seu grafo, e o painel "Mapa do Código" (`C:\Users\prosy\graphify-painel`) junta
  todos. Este projeto ainda não tinha grafo.
- Aplicada a receita de projeto novo do `C:\Users\prosy\CLAUDE.md`:
  - `.graphifyignore` criado (ignora `node_modules`, `.agents`, `.claude`, `.codex`, `_expxagents`, `banco imagens`,
    `outputs`, `assets`, `reports`);
  - `.graphifyignore` e `graphify-out/` excluídos em `.git/info/exclude`; a linha `merge=graphify` foi para
    `.git/info/attributes` (o graphify tinha criado um `.gitattributes` na raiz, que foi apagado);
  - `graphify extract . --code-only`, `graphify cluster-only . --no-label` e `graphify hook install` (gatilhos
    post-commit e post-checkout).
- Painel: projeto incluído na lista `PROJETOS` de `C:\Users\prosy\graphify-painel\gerar_dados.py` (id `mkt-prosystem`)
  e dados gerados de novo.
- `C:\Users\prosy\CLAUDE.md`: projeto acrescentado à lista de projetos com grafo.

## Verificado
- Grafo gerado: 687 nós, 772 ligações, 83 módulos (170 arquivos de código).
- `gerar_dados.py` rodou sem erro para os 9 projetos.
- `git status` limpo depois da troca (nada do graphify entra no git).
- Não verificado: o painel aberto no navegador mostrando o projeto novo.

## Decisões e porquês
- 60 arquivos JSON não viraram nós (aviso do graphify): são dados, não código; nada a fazer.
- `reports/` e `outputs/` ficaram fora do grafo por serem saídas geradas.

## Pendente
- Nada. A Jessica pode abrir o atalho "Mapa do Código" para conferir.

## Próxima sessão
- Para entender o código deste projeto, comece por `graphify query "pergunta"` (skill `graphify`).
