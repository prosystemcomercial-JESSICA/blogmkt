# Orbit ProSystem: 6 modelos novos e regras de foto (09/12/2026)

## Pedido
1. "Melhorar o contexto de busca de imagens em criação [...] estabeleça regras."
2. "Em produção crie mais modelos seguindo nosso design system e usando nossos elementos da forma correta, fontes,
   cores por nicho etc."

## Feito
- **Modelos novos na conta da ProSystem no Orbit**, todos marcados como proposta:
  - `ps-mito-verdade`
  - `ps-numero`
  - `ps-checklist`
  - `ps-comparativo` (com foto)
  - `ps-capa-reels` (1080×1920, com foto)
  - `ps-story-dica` (1080×1920, faixa de 1300 a 1580px livre para a figurinha)

  Arquivos: `orbit/modelos/ps-*.html|json` e `orbit/modelos/_definicoes_lote2.py`. O `_definicoes_lote2.py` gera os
  .json e confere o Jinja e os limites.
- Todos seguem o caderno de marca:
  - Montserrat 300 com 800;
  - azul na farmácia e laranja na padaria, pelo campo `segmento`;
  - losangos de 46px nos cantos, faixa de 22px e pílula;
  - logotipo claro ou escuro conforme o fundo;
  - nada de amarelo, emoji ou ícone novo.
- Os tipos foram para a tabela de `docs/design/caderno-de-marca/project/tipos-de-posts.md`, como proposta.
- As regras de foto estão no código do Orbit: veja `mktecosystem/docs/contexto/relatorios/2026-12-09-regras-de-foto.md`.

## Verificado
- `python orbit/modelos/_definicoes_lote2.py` montou os 6 sem erro.
- As prévias do Orbit foram conferidas a olho. A capa de reels foi ajustada duas vezes, porque o logotipo branco sumia
  sobre a foto clara: o alto ficou mais escuro e o logotipo ganhou sombra.
- **Não verificado:** a versão de padaria dos modelos de feed (as prévias usam o exemplo de farmácia) e peça real
  feita com eles.

## Decisões
- O exemplo do `ps-numero` usa só prova confirmada (+600 clientes, +16 anos). O campo `fonte` é obrigatório.
- Não criei carrossel novo, porque o caderno diz que só V2, V3 e V4 são usados nas produções.

## Pendente (Jessica)
- Aprovar ou recusar cada um dos 6 modelos.
- Aprovar as `regras_foto` próprias da ProSystem para gravar na conta.
- Autorizar o deploy do Orbit com as regras de foto.

## Próxima sessão
Fazer uma peça de padaria com o `ps-checklist` e outra com o `ps-comparativo` pelo `orbit_criar_peca`, para conferir o
laranja e a foto. Skill sugerida: nenhuma, só o fluxo do conector `orbit`.
