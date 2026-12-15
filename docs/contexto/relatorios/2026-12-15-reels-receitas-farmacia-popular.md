# Reels: receitas do Farmácia Popular (15/12/2026)

## Pedido
"Vamos fazer mais um vídeo para farmácias: pesquise um caso real que uma farmácia passa, cruze com uma solução da ProSystem."

## Feito
- Caso real: Portaria GM/MS nº 12.091/2026 do Farmácia Popular, com guarda de 5 anos (preferencialmente digital) e multas até 20%. Solução cruzada: Scanner de receitas do Farmácia Popular do ProSystem. Fontes em `briefing.md`.
- Pasta `outputs/criativos/reels/12-estilos/13-receitas-farmacia-popular/`: roteiro, voz (Thalita), narração, `animacao.html` (motor dos 12 Reels), áudio mixado, prancha, briefing com legenda, primeiro comentário e texto alternativo.
- Tela real copiada para `_motor/obj/receitas-scanner.png`.

## Verificado
- `montar.js`: 33,9 s, 34 efeitos, áudio −14,3 LUFS (pico −1,7), `checar_margens` sem problema.
- Prancha de quadros conferida: as trocas de cena sem quadro branco e a CTA integrada.
- Render com o "pode" da Jessica: `video.mp4` com 1080×1920, 30 fps, AAC 48 kHz estéreo, 33,9 s e 14 MB. Conferi 3 quadros (início, meio e fim); o último não é preto.
- No Orbit da ProSystem, fila "Para aprovar": peça `reels-farmacia-popular-receitas` (id 524c8b5a), data sugerida 21/01/2027 às 19h. Fila em `instagram/para-aprovar-reels-13.json`; mídia em `instagram/midia/reels-farmacia-popular-receitas.*` (d3a0d4a).
- Não verificado: o texto integral da portaria (os números vêm do CFF e do ICTQ) e a reprodução no celular.

## Decisões e porquês
- Tema escolhido por não repetir os Reels de farmácia que já existem (SNCR, uso contínuo, falta de produto, CBS, validade) e por ter tela real recortada.
- Voz Thalita: os 12 anteriores são Antonio, e dois seguidos não podem repetir.
- Na transição, a cena que sai fica parada e desfoca: deslizar vazava a zona segura e sumir deixava um quadro branco.
- O vídeo não promete busca, nuvem nem vínculo com a venda, porque o artigo da universidade não confirma.

## Pendente
- A Jessica aprova ou pede ajuste no Orbit. Aprovado, vai para `instagram/agenda.json`. Ajuste: refazer e reenviar com `importar-orbit.py --para-aprovar para-aprovar-reels-13.json --enviar`.

## Próxima sessão
Veja a decisão da Jessica no Orbit e leve para a agenda ou ajuste. Skills: `motion-prosystem` e `watch-video` para conferir o resultado.

## Revisão: estilo Cidade em Miniatura (mesmo dia)
- **Pedido:** "Não saiu como a inspiração." A Jessica pediu o estilo Cidade em Miniatura (@lucassena, DedXqrUxsBU), com bonequinhos 3D fazendo o que a narração diz.
- **Feito:**
  - Reels 14 em `outputs/criativos/reels/12-estilos/14-cidade-miniatura-receitas/`, com roteiro novo e voz da Thalita.
  - Cena 3D em Three.js 0.169: cidade clara, farmácia azul tipo casa de boneca, multidão nas calçadas, clientes, atendente, caixas, fiscais, scanner e notebook com a tela real. A posição de cada bonequinho sai do tempo da timeline, então o render quadro a quadro é exato.
  - Novos no `_motor`: `three.cjs.js` (com `three-LICENSE.txt`) e `obj/receitas-scanner.js` (tela em base64).
- **Por que assim:** em `file://` o navegador bloqueia módulo ES e textura de imagem local, por isso o three.js entra como script comum e a tela entra embutida.
- **Verificado:** `checar_margens` OK; áudio −14,3 LUFS; MP4 com 1080×1920, 30 fps, AAC 48 kHz estéreo e 34,3 s; 6 quadros do MP4 conferidos.
- **Orbit:** a mesma peça (`reels-farmacia-popular-receitas`) volta para "Para aprovar" com o vídeo novo. O Reels 13 fica na pasta só como histórico.
- **Pendente:** a aprovação da Jessica no Orbit.

## Correção de pronúncia (mesmo dia)
- A Jessica apontou que "A fiscalização volta" (≈22 s) saiu em outra língua. Pelo Whisper local (modelo small), a voz Thalita (multilíngue) tinha dito algo como "A física lhe saca o volta".
- A frase virou "Meses depois, a fiscalização volta.". Depois de gerar a narração de novo, as 8 frases foram transcritas uma a uma: todas em português, e "fiscalização" correto nas três vezes.
- Novo render: 35,3 s; margens OK; −14,4 LUFS. No Orbit, a mesma peça foi atualizada com `instagram/midia/reels-farmacia-popular-receitas-cidade-v2.*`.
- Cuidado para a próxima vez: a voz multilíngue pode trocar de idioma numa frase curta. Confira a narração com o Whisper (`whisper` com o modelo small já está instalado) antes do render.
