# Projeto blogmkt — Marketing ProSystem

Repositório: https://github.com/prosystemcomercial-JESSICA/blogmkt (branch `main`)
Pasta local: `C:\Users\prosy\Desktop\PROJETOS\AUTOMAÇÃO MKT PROSYSTEM`

## Regra obrigatória: commit e push a cada alteração

Toda alteração feita neste projeto, sem exceção, termina com `git commit` e `git push` para `origin main`,
logo depois de concluída e verificada. Isso vale também para mudanças feitas no servidor do site:
o código correspondente (plugin, scripts, conteúdo) é atualizado aqui e enviado no mesmo momento.

Antes de cada commit:
- Rodar `git status` e revisar o que entra.
- Nunca versionar chaves, tokens ou senhas. `.claude/settings.json` e `.claude/settings.local.json`
  ficam fora do git porque guardam chaves de acesso (Vercel, Meta).
- Mensagens de commit em português, descrevendo o que mudou.

## Estrutura

- `blog/` — artigos do blog em HTML (prévia local) e recursos.
  - `blog/_gerador/` — gerador dos artigos (`gerar.py`, conteúdo em `artigos/*.py`).
  - `blog/_gerador/wp/prosystem-blog/` — plugin WordPress "ProSystem Blog" instalado no site.
  - `blog/_gerador/wp/*.php` — scripts WP-CLI de importação, capas e correção de links.
  - `blog/_gerador/wp_pacote.py` — monta o pacote de publicação (CSS com escopo, manifesto, capas).
- `squads/` — squads do ExpxAgents (blog, design, campanhas).
- `banco imagens/` — banco de imagens de padaria e farmácia.
- `outputs/` — saídas de campanhas e criativos.
- `docs/design/caderno-de-marca/project/` — design system e caderno de marca: leia `README.md`, `tipos-de-posts.md`,
  `producao.md` e `decisoes.md` antes de criar qualquer peça. Publicado em https://claude.ai/artifact/BB4fyaWHTFrY3ZX3J1yPuk.

## Vídeo e motion

- Qualquer pedido de motion, animação ou vídeo animado começa pela skill `motion-prosystem`.
  Ela escolhe a skill certa (`motion-broll`, `hyperframes`, `explainer-*`, `video-use`, `clipify`, `shorts`)
  e aplica o caderno de marca na animação.
- Se a Jessica mandar um vídeo (arquivo, anexo, Downloads ou link), assista primeiro com `watch-video`.
- As skills ficam em `~/.claude/skills`, fora do git.

## Site (prosystemnet.com)

- WordPress na Hostinger, tema Hello Elementor + Elementor Pro, Yoast SEO.
- Blog em `https://prosystemnet.com/blog/`; posts em `/blog/<slug>/`.
- Acesso por SSH com WP-CLI (chave local `~/.ssh/hostinger_prosystem`).
- O visual do blog vem do plugin `prosystem-blog` (opção `psb_visual` = 3 liga o visual atual).

## Orbit (sistema de marketing da Jessica), conta própria da ProSystem
- Neste projeto o conector `orbit` entra **só** com o login da ProSystem (`%USERPROFILE%\.orbit\prosystem.env`, fora do
  git). Tudo o que ele lê e grava é da conta da ProSystem no Orbit. **Nunca misturar** com a Dra. Letícia ou a Rafaela
  Diniz (regra da Jessica, 02/12/2026).
- Subir a marca: `orbit_ver_marca`, depois `orbit_salvar_marca` com voz, cores, fontes, áreas e regras tirados de
  `docs/design/caderno-de-marca/project/` (só dado confirmado; mostrar à Jessica antes de gravar). Logotipo:
  `orbit_enviar_imagem` (`assets/logo prosystem sem fundo.png`) e o endereço em `identidade_visual.marca.logo`.
- A conta está "em preparação" (robôs e publicação desligados). A publicação antiga (`instagram/publicar.mjs`) continua
  valendo até a Jessica aprovar o Orbit da ProSystem.

## Inspirações de vídeo (rotina diária, 14/12/2026)
- A Jessica manda inspirações **todo dia**. Cada link ou vídeo de referência entra no Orbit, tela **Inspirações**, na
  conta da ProSystem, sem ela precisar pedir:
  1. assistir (`watch-video` ou `instagram-reel-extractor`); original em `C:\Users\prosy\Documents\referencias-reels\videos`
     (fora do git: conteúdo de terceiros). Se o Instagram pedir login, use o login do navegador da Jessica:
     `yt-dlp --cookies-from-browser edge` (depois `chrome`), autorizado por ela para todos os links (15/12/2026). Se a
     permissão do Claude Code bloquear, avise a Jessica, sem tentar contornar;
  2. ver `orbit_listar_inspiracoes` e dar um nome próprio que não repita;
  3. cortar a prévia: 12 s, sem som, 360 px de largura, MP4 de até 900 KB;
  4. gravar com `orbit_salvar_inspiracao` (resumo, 3 a 5 traços, adaptação ao caderno de marca e cuidado).
- O Orbit é a fonte do catálogo. `squads/squad-editor/docs/estilos-reels.md` guarda só os 12 primeiros.
