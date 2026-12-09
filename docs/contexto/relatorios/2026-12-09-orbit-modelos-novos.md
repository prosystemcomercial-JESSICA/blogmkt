# Orbit da ProSystem: 10 modelos novos (09/12/2026)

## Pedido
"Preciso colocar mais modelos para a produção, lá dentro do Orbit no usuário ProSystem, pegue todos os modelos disponíveis, incluindo carrossel, stories, depoimentos do Google."

## Feito
A conta já tinha 5 modelos (`ps-carrossel-v2`, `ps-carrossel-v3`, `ps-frase`, `ps-foto-painel`, `ps-foto-cartao`). Entraram os tipos do caderno de marca (`docs/design/caderno-de-marca/project/tipos-de-posts.md`) que ainda faltavam, cada um copiado do gerador aprovado:

| Modelo | Origem | Formato |
|---|---|---|
| `ps-depoimento-google` | `outputs/criativos/depoimentos/gerar.js` (depoimentos v2) | feed, fundo forte ou branco |
| `ps-prova-social` | mesmo gerador (prova social) | feed; com `nome` vira trecho de avaliação com estrelas |
| `ps-carrossel-depoimento` | carrossel da Tatiana v3 | 6 páginas (Antes, Hoje, Suporte, citação, chamada) |
| `ps-carrossel-v4` | `outputs/criativos/modelos/instrucao/gerar.js` | 6 páginas de instrução |
| `ps-homenagem` | layout `homenagem` de `outputs/criativos/nov-dez/gerar.js` | feed |
| `ps-estatico-produto` | componente EstaticoProduto do caderno | feed, produto em cartão à direita |
| `ps-meme` | componente Meme do caderno | feed |
| `ps-story-artigo` | `outputs/criativos/nov-dez/stories/gerar-stories.js` | 1080×1920, fundo branco, forte ou foto |
| `ps-story-destaque` | `outputs/criativos/destaques/gerar-destaques.js` | 1080×1920 |
| `ps-story-depoimento` | destaque Depoimentos | 1080×1920 |

Arquivos em `orbit/modelos/` (`.html` e `.json` de cada um). As definições ficam em `orbit/modelos/_definicoes_novas.py`, que também gera os `.json`.

## Verificado
- `python orbit/modelos/_definicoes_novas.py` monta os 10 modelos com o exemplo (Jinja), sem erro, e os exemplos cabem nos limites.
- `orbit_salvar_modelo` gravou os 10 e devolveu as prévias. Todas foram conferidas a olho. Dois ajustes depois da primeira prévia: o título do estático com produto encostava no cartão, e o "Hoje" do carrossel de depoimento encostava no losango.
- A prévia usa a foto genérica do Orbit. Não foi testado com foto real de farmácia ou padaria, nem com o segmento padaria nos carrosséis.

## Decisões e porquês
- Estrelas sempre brancas (ou na cor da marca no fundo branco), nunca amarelas, como manda o gerador dos depoimentos.
- No estático com produto, a imagem do produto virou foto em cartão inclinado. O caderno usa produto recortado, e o Orbit trabalha com foto.
- No carrossel de depoimento, a página 5 usa foto. O mockup do original é feito pela Jessica, e o caderno proíbe repetir tela.
- Homenagem na padaria: degradê laranja escuro, porque padaria não leva azul.

## Pendente (decide a Jessica)
- O V4 e os stories de destaque continuam "aguardando aprovação" no caderno; os modelos dizem isso na descrição.
- No meme, a origem das imagens segue em aberto no caderno.
- Os depoimentos só podem usar avaliações reais e autorizadas. Os autorizados estão em `outputs/criativos/depoimentos/legendas.md`.
- Em 09/12 o disco C: encheu (0 bytes livres) e o cache do npm foi limpo, liberando cerca de 7,9 GB. O disco continua quase cheio.

## Próxima sessão
Use `orbit_guia` para ver os 15 estilos e faça uma peça de teste com foto real, de preferência um depoimento ou um story de padaria, com `orbit_criar_peca`. Só aprove quando a Jessica pedir.
