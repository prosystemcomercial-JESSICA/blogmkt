# 14/12/2026 — Estilos de Reels com nome e dinamismo para o vídeo v4

## Pedido
A Jessica mandou 12 Reels de referência: "Quero esse dinamismo". Em seguida: "Quero que salve cada estilo de reels
desse, e crie um artefato com os nomes que vamos dar, para pedir as edições no futuro."

## Feito
- Os 12 Reels foram baixados com yt-dlp. Para cada um: duração, cortes de cena (ffmpeg, limiar 0,3) e prancha de quadros a 2 por segundo.
- Os originais, os metadados e as pranchas estão em `C:\Users\prosy\Documents\referencias-reels\` (fora do git: o repositório é
  público e o conteúdo é de terceiros).
- O catálogo com o nome, o link, os traços, a adaptação à ProSystem e os cuidados de cada estilo está em `squads/squad-editor/docs/estilos-reels.md`.
- A página "Estilos de Reels" tem prévia em vídeo de 12 s de cada estilo, filtros e o botão "Copiar pedido":
  https://claude.ai/artifact/7X2fKX7u5QJtJ1gxbSFxif (privada). O fonte e as prévias ficam em
  `C:\Users\prosy\Documents\referencias-reels\pagina\`. A conta do Claude mudou durante a sessão: há uma cópia antiga na conta
  anterior (final `FqUQ2fFiNX8wKdxmqiA8qR`); vale a deste link.
- As regras de produção (`squads/squad-editor/docs/regras-producao-reels.md`) agora apontam para o catálogo.
- O roteiro do v4 foi corrigido em `outputs/criativos/video-teste/roteiro_v4.txt`, com nova narração em `narracao_v4.mp3`:
  - "600 farmácias" passou a "600 clientes", que é a prova confirmada no caderno;
  - o endereço foi escrito para a voz ler certo.
- Vídeo v4 montado em `outputs/criativos/video-teste/v4/animacao_v4.html` (22,1 s, estilo Frase Digitada), com
  trilha de narração e 29 efeitos em `audio_v4.mp3` (mapa em `audio_v4.json`). Prévia com som, privada:
  https://claude.ai/artifact/NjXCGUZY8NDdDErPNDNPH5
- Ferramentas novas em `squads/squad-editor/tools/`: `render_quadros.js` e `mixar_audio.js`.
- `checar_margens.js` corrigido: dizia "OK" quando a animação não tinha carregado.

## Verificado
- v4: `checar_margens.js` sem erro nos 22,1 s; prancha de quadros conferida; áudio em −14,6 LUFS, pico −1,7 dB; botão de
  tocar testado no navegador.
- `render_quadros.js` testado com uma animação mínima de 1 s (1080×1920, 30 fps, áudio 48 kHz estéreo).
- **Não verificado:** o MP4 do v4 (não foi gerado), o som ouvido por uma pessoa e a prévia no celular.
- A página abriu sem erro de script, com os 12 cartões, e foi conferida numa captura a 720 px.
- A narração v4 foi transcrita pelo Whisper e diz "600 clientes" e "ProSystemnet.com".

## Decisões e porquês
- **Dinamismo medido:** as referências quase não têm corte seco (0 a 6 em 30 a 90 s), mas algo muda a cada ~0,5 s.
  - A cena se transforma dentro da mesma câmera.
  - Um objeto evolui (nota, tabela, cartão).
  - O texto entra palavra a palavra.
  - O resumo está no topo do catálogo.
- **Estilos da Automatiza:** quatro estilos são da Automatiza Sistemas, concorrente direta em farmácia, com azul e ciano
  parecidos com os da ProSystem. A regra registrada é usar a técnica, nunca a composição.
- **Um nome por Reel:** cada Reel virou um estilo, sem agrupar, porque os do mesmo autor usam técnicas diferentes.

- **Tela do sistema no v4:** usada a configuração real "Nº de dias de vencimento do lote para prioridade de venda: 30".
  A tela de venda bloqueada foi descartada: mostra marca de remédio e fala de lote já vencido, não de aviso antes.
- **Render quadro a quadro:** o `daphne.js` grava em tempo real e pode perder quadros com desfoque e 3D.

## Pendente
- Jessica confirmar se o ProSystem **avisa** antes do vencimento. A tela encontrada comprova a prioridade de venda do lote, não um aviso.
- Três sons da biblioteca `sfx/` estão com 0 byte (lista nas regras de produção).
- Gerar o MP4 do v4: só com o "pode" da Jessica (regra 8 das regras de produção).
- A Jessica pode renomear qualquer estilo. Se renomear, atualize o catálogo, a página e a memória.

## Próxima sessão
- Com o "pode": `node squads/squad-editor/tools/render_quadros.js outputs/criativos/video-teste/v4/animacao_v4.html <saida.mp4> outputs/criativos/video-teste/v4/audio_v4.mp3`.
- Para outro estilo, abra `squads/squad-editor/docs/estilos-reels.md`.
- Para pedidos de vídeo, use as skills `motion-prosystem` e `instagram-reel-extractor` (esta para referências novas).
