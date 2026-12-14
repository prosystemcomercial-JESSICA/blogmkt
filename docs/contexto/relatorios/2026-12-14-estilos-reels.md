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
  https://claude.ai/artifact/FqUQ2fFiNX8wKdxmqiA8qR (privada). O fonte e as prévias ficam fora do git.
- As regras de produção (`squads/squad-editor/docs/regras-producao-reels.md`) agora apontam para o catálogo.
- O roteiro do v4 foi corrigido em `outputs/criativos/video-teste/roteiro_v4.txt`, com nova narração em `narracao_v4.mp3`:
  - "600 farmácias" passou a "600 clientes", que é a prova confirmada no caderno;
  - o endereço foi escrito para a voz ler certo.

## Verificado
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

## Pendente
- Vídeo v4 da farmácia (validade) no estilo Frase Digitada, com as telas reais de `banco imagens/telas-para-mockup/11-lote-e-validade/`.
  O render só sai com o "pode" da Jessica (regra 8 das regras de produção).
- A Jessica pode renomear qualquer estilo. Se renomear, atualize o catálogo, a página e a memória.

## Próxima sessão
- Abra `squads/squad-editor/docs/estilos-reels.md`.
- Para pedidos de vídeo, use as skills `motion-prosystem` e `instagram-reel-extractor` (esta para referências novas).
