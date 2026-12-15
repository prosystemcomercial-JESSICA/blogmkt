# 12 Reels, um por estilo da tela Inspirações

Pedido da Jessica em 14/12/2026: uma pauta diferente para cada um dos 12 estilos, tirada de posts e carrosséis que já existem, com a CTA integrada (seção 3.1 das regras de Reels). Todos foram para a fila "Para aprovar" do Orbit (conta ProSystem).

| # | Estilo | Pauta | Post de origem | Data sugerida |
|---|---|---|---|---|
| 01 | Especialista com Números | três números de 2026 | fim-de-ano-3-numeros-v1 | 27/12 |
| 02 | Linha do Tempo Viva | SNCR até 3/3/2027 | carrossel-farmacia-sncr-v2 | 06/01 |
| 03 | Frase Digitada | cliente de uso contínuo | carrossel-farmacia-uso-continuo-v3 | 29/12 |
| 04 | Conta na Tela | preço 2027 (padaria) | padaria-preco-2027-v1 | 04/01 |
| 05 | Cascata 3D | trocar de sistema | suporte-troca-de-sistema-v1 | 19/01 |
| 06 | Painel Noturno | sangria | farmacia-sangria-natal-v1 | 16/12 |
| 07 | Cursor Guia | encomendas (padaria) | padaria-encomendas-natal-v2 | 20/12 |
| 08 | Azul Pop (em laranja) | ticket médio (padaria) | padaria-ticket-medio-v1 | 17/01 |
| 09 | Tipografia Suíça | falta de produto | frase-farmacia-falta-de-produto-v1 + perda de vendas | 12/01 |
| 10 | Vidro e Profundidade | Pix, cartão e dinheiro (padaria) | padaria-pix-caixa-v1 | 08/01 |
| 11 | Clean Apple | avisos no WhatsApp | avisos-whatsapp-config-v1 | 10/01 |
| 12 | Objetos Metáfora | sobra de pão | frase-padaria-sobra-v1 | 14/01 |

Gestão e Indicadores (15/12, playlist da Universidade ProSystem; fila `instagram/para-aprovar-gestao.json`):

| Pasta | Estilo (Inspirações) | Tema | Data sugerida |
|---|---|---|---|
| 15 | Manual em Fichas | 4 regras do desconto (farmácia) | 23/12 |
| 16 | Conversa Guiada | metas de funcionários (farmácia) | 25/12 |
| 17 | Vitrine Flutuante | relatórios favoritos (padaria) | 17/12 |
| 18 | Névoa de Cor | rentabilidade por produto (padaria) | 22/12 |

Compras e Precificação (15/12, playlists da Universidade ProSystem; fila `instagram/para-aprovar-compras.json`; efeitos do banco de sons do Orbit):

| Pasta | Estilo (Inspirações) | Tema | Data sugerida |
|---|---|---|---|
| 19 | Conversa Guiada | sugestão de compra por reposição (farmácia) | 08/01 |
| 20 | Etapas na Linha | nota de compra: recebe, confere, lança, precifica (farmácia) | 01/01 |
| 21 | Cidade em Miniatura | tabloide "quarta da fralda" (farmácia) | 06/01 |
| 22 | Pôster Editorial | vendas semestrais: sobrando ou faltando (padaria) | 29/12 |
| 23 | Frase Digitada | sugestão de compra: tem 1, máximo 7, sugere 6 (padaria) | 26/12 |
| 24 | Mesa de Papel | nota que entra no produto errado: vínculo (padaria) | 31/12 |
| 25 | Etapas na Linha | lote do recebe ao vende (farmácia) | 13/01 |
| 26 | Uma Palavra por Batida | a nota diz 10, chegaram 8: conferência cega (farmácia; pessoa é recorte de foto, sem filmagem) | 18/12 |
| 27 | Mesa de Papel | fardo de 12 que entra como 1: quantidade por embalagem (padaria) | 24/12 |
| 28 | Névoa de Cor | o preço cobre o custo de operar a padaria? (precificação) | 02/01 |

## Como refazer um vídeo
- `python _motor/narrar.py <pasta>`: narração e tempos de cada palavra, a partir do `roteiro.txt`.
- Efeito sonoro: `som('<código>', t)` aceita qualquer código do banco do Orbit (`orbit_listar_sons`, arquivos em `squads/squad-editor/sfx`).
- `node _motor/montar.js <pasta>`: efeitos, mixagem (−14 LUFS), checagem de margens e prancha. Com `--render`, gera o `video.mp4`.
- `node _motor/quadro.js <pasta> saida.jpg 3.5 12`: quadros soltos para conferir.
- Fotos e recortes: créditos em `_motor/obj/CREDITOS.md`. Telas: só as reais do sistema.
- Legendas, alt e comentário: `instagram/para-aprovar-12-estilos.json` (importar com `python instagram/importar-orbit.py --para-aprovar para-aprovar-12-estilos.json --enviar`).
