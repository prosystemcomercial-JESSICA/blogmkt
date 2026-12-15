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
- Não verificado: o MP4 (não renderizado, a regra é um render só com o "pode" da Jessica) e o texto integral da portaria (os números vêm do CFF e do ICTQ).

## Decisões e porquês
- Tema escolhido por não repetir os Reels de farmácia que já existem (SNCR, uso contínuo, falta de produto, CBS, validade) e por ter tela real recortada.
- Voz Thalita: os 12 anteriores são Antonio, e dois seguidos não podem repetir.
- Na transição, a cena que sai fica parada e desfoca: deslizar vazava a zona segura e sumir deixava um quadro branco.
- O vídeo não promete busca, nuvem nem vínculo com a venda, porque o artigo da universidade não confirma.

## Pendente
- A Jessica aprova o roteiro e a prancha e dá o "pode" para o render (`node _motor/montar.js <pasta> --render`).
- Depois do render, subir na fila Para aprovar do Orbit, como os 12.

## Próxima sessão
Com o "pode", renderize, confira 3 quadros do MP4 e suba no Orbit. Skills: `motion-prosystem` e `watch-video` para conferir o resultado.
