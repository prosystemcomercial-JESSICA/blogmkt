# Mais efeitos sonoros no Orbit da ProSystem (15/12/2026)

Pedido da Jessica: colocar mais efeitos de som, pelo menos 20 a 30 a mais.

## O que mudou
- 68 efeitos novos, todos com licença CC0, sem tirar nenhum dos 38 que já existiam:
  - 48 da biblioteca da skill `sound-effects`: cliques, notificações, transições, digitação, tecnologia e ambiente;
  - 20 novos do Freesound, baixados um a um com a licença CC0 conferida na página de cada som:
    caixa registradora, cha-ching, gaveta e cupom, bipe do leitor de código, pagamento por aproximação,
    impressora de cupom, moedas, contadora de notas, papel, carimbo, sino do forno, notificações, foto da tela e subiu de nível.
- Categorias novas: Loja, Notificação, Tecnologia, Digitação e Ambiente. Transição passou de 1 para 13 efeitos.
- Arquivos em `squads/squad-editor/sfx/`, fichas em `sfx/biblioteca.json`. A carga foi feita com `tools/carregar_sons_orbit.py`.
- Orbit da ProSystem, tela Vozes e efeitos: 109 sons (3 vozes e 106 efeitos), todos com áudio.

## Ficou de fora
- 6 efeitos proibidos pelas regras dos Reels (sons de filme de ação e terror).
- 4 arquivos vazios neste computador.

## Não conferido
- O volume dos sons do Freesound não foi igualado. Na mixagem de cada Reel, a skill `sound-effects` mede o volume.
- Os 20 sons do Freesound são as prévias em alta qualidade (OGG), não o arquivo original, porque o original pede login.
- A tela foi conferida pela API (109 sons com áudio), mas não abri no navegador depois desta carga.
