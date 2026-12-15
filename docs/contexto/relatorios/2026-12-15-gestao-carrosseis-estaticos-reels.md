# Gestão e Indicadores: 6 carrosséis, 3 estáticos e 4 Reels na fila Para aprovar (15/12/2026)

**Pedido da Jessica:**
- Usar a playlist "Universidade Prosystem · Gestão e Indicadores" (dados fictícios).
- Montar pelo menos 6 carrosséis, 3 estáticos e 4 Reels.
- Os 4 Reels em estilos diferentes, escolhidos na biblioteca de Inspirações do Orbit.
- Pôr tudo para aprovação no Orbit.

## Fonte
São 4 vídeos da playlist:
- Relatórios favoritos (`N_b84ndWU9I`)
- Rentabilidade da empresa (`7mFPENkPFT8`)
- Análise de descontos (`B8mqsNELuIA`)
- Metas de funcionários (`x4UVAl4kf3o`)

As telas foram tiradas desses vídeos e ampliadas 2x. Ficam em `banco imagens/telas-para-mockup/27-gestao-universidade/`, com uma cópia em `_motor/obj/`:
- os nomes de drogaria e de fabricante foram desfocados;
- a análise por produto (marcas de leite) e a consulta de rentabilidade (nomes de medicamentos) ficaram de fora.

## Peças (fila `instagram/para-aprovar-gestao.json`)
| Tipo | Ramo | Tema | Data sugerida | Origem |
|---|---|---|---|---|
| Carrossel V3 | Farmácia | Produto vendendo muito e dando prejuízo | 18/12 18h | Orbit b1363843 |
| Carrossel V3 | Farmácia | Quanto o desconto custou | 21/12 18h | Orbit 4b211213 |
| Carrossel V3 | Farmácia | Quanto falta para a meta | 23/12 18h | Orbit 3cd08c3a |
| Carrossel V3 | Padaria | Pão mais vendido dá lucro? | 17/12 18h | Orbit 7bcc5109 |
| Carrossel V3 | Padaria | Meta só na sua cabeça | 19/12 18h | Orbit e9b8d1da |
| Carrossel V3 | Padaria | Desconto comendo o lucro | 22/12 18h | Orbit 43749623 |
| Estático (foto-painel) | Farmácia | Desconto sem controle | 23/12 12h30 | Orbit 7a32d639 |
| Estático (foto-cartão) | Padaria | Relatórios a um clique | 24/12 12h30 | Orbit f51f9773 |
| Estático (foto-painel) | Padaria | Vende muito, lucra pouco | 26/12 12h30 | Orbit 15b6215d |
| Reels, Manual em Fichas | Farmácia | 4 regras do desconto (Francisca) | 23/12 19h30 | `12-estilos/15-fichas-descontos` |
| Reels, Conversa Guiada | Farmácia | Metas de funcionários (Antonio) | 25/12 19h30 | `12-estilos/16-conversa-metas` |
| Reels, Vitrine Flutuante | Padaria | Relatórios favoritos (Thalita) | 17/12 19h30 | `12-estilos/17-vitrine-relatorios` |
| Reels, Névoa de Cor | Padaria | Rentabilidade por produto (Francisca) | 22/12 19h30 | `12-estilos/18-nevoa-rentabilidade` |

- As datas caem em vagas livres do ramo certo. Ao aprovar, o `--trazer-aprovados` confirma a vaga e muda o dia se ela já tiver sido ocupada.
- As mídias ficam em `instagram/midia/`.
- Os Reels passaram no `checar_margens`. Fica só o aviso conhecido da pílula do CTA, medido no meio da entrada.
- O Reels 18 não usa tela do sistema: a consulta de rentabilidade mostra medicamentos. A lista de produtos de padaria do vídeo é ilustrativa.

## Pontos para a Jessica
- **Status no Orbit:** 6 das 9 peças da Criação aparecem como "aprovado" (as 3 de padaria em carrossel e os 3 estáticos). Eu não usei o aprovar. A aprovação que leva à agenda é a da fila Para aprovar.
- **Rascunhos para reprovar:** os rascunhos 6c36355b e 64a64595 foram substituídos e podem ser reprovados.
- **Versão de padaria:** falta a Jessica confirmar se relatórios favoritos, rentabilidade, análise de descontos e metas também existem na versão de padaria. Os vídeos mostram o Farma Plus.
