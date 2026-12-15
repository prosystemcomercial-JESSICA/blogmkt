# 12 Reels, um por estilo da tela Inspirações (14/12/2026)

## Pedido
"pegue pautas que já temos alguns criativos estáticos e carrosséis e faça um de cada estilo, 12 estilos que temos em inspirações — 12 pautas diferentes, uma para cada estilo, e não se esqueça da CTA que já definimos, e coloque tudo no Orbit para que eu possa aprovar amanhã pela manhã". Depois: "me dê em um artefato ao final para que eu possa ver".

## Feito
- 12 Reels em `outputs/criativos/reels/12-estilos/` (tabela de estilo, pauta, post de origem e data em `LEIA.md` da pasta). Motor comum em `_motor/` (kit.css, kit.js, narrar.py, montar.js, quadro.js); recortes e fotos com créditos em `_motor/obj/CREDITOS.md`.
- Cada vídeo: narração edge-tts (AntonioNeural), palavras sincronizadas com a fala, efeitos mixados a −14 LUFS, CTA integrada da seção 3.1 (pergunta do tema, o objeto do vídeo volta, pílula "Fale com um especialista" e "Link na bio").
- Vídeos finais e capas em `instagram/midia/reels-*.mp4/.jpg`; legendas, primeiro comentário, alt e datas em `instagram/para-aprovar-12-estilos.json`.
- `instagram/importar-orbit.py` aceita outra fila: `--para-aprovar para-aprovar-12-estilos.json`.
- Commit `8381fad` (antes dele, commits automáticos `c699c85` e `9bb049e` já tinham levado a pasta de trabalho). As cópias `video.mp4` das pastas de trabalho saíram do git (ficam no disco; a versionada é a de `instagram/midia`).
- Enviados ao Orbit, conta ProSystem Sistemas, fila "Para aprovar": 12 enviados, 0 erros.
- Página de revisão com os 12 vídeos, legendas e datas: https://claude.ai/artifact/RPK2JEZLQmH11GE2evM8cJ (prévias em 540 px).

## Verificado
- ffprobe: os 12 MP4 em 1080×1920, 30 fps, H.264, AAC 48 kHz; áudio entre −14,3 e −14,7 LUFS, pico −1,7 a −1,8 dBFS.
- Pranchas (quadro a cada 0,5 s) vistas para os 12; quadros do MP4 final conferidos para 01, 05 e 08 a 12; capas vistas em folha de contato.
- `checar_margens.js`: restam só estados de entrada (escala ou desfoque no meio da animação) e um "Link na bio" 6 px abaixo de 1440 no fim do 05 e do 07, por causa do zoom de câmera.
- Os 24 endereços raw do GitHub respondem 200.
- `GET /content` no Orbit: as 12 peças em "rascunho", tipo reels, com `video`, `imagem_capa` e `programacao` (data, 19h).
- Não verificado: áudio ouvido de ponta a ponta (só medido); aparência das peças dentro da tela do Orbit.

## Decisões e porquês
- Pautas tiradas das legendas já aprovadas; as afirmações sobre o sistema repetem só o que está nelas (Plus para painel, avisos e resumo no WhatsApp; motivo da exclusão; aviso e bloqueio da sangria; posologia e alerta de 9 dias; precificação; suporte 7h–22h, +600 clientes, +16 anos).
- SNCR: prazo de 3/3/2027 conferido na prorrogação da Anvisa de 29/10/2026 (Abcfarma, CRF-CE, Sincofarma); nenhuma promessa de integração do ProSystem com o SNCR.
- Valores ilustrativos (croissant, pesos, formas de pagamento, preço da cesta) aparecem marcados "exemplo".
- Azul Pop feito em laranja (padaria não leva azul). Padaria no 04, 07, 08, 10 e 12; farmácia no 02, 03, 06 e 09; 01, 05 e 11 servem aos dois.
- Fila nova em arquivo separado, para não reenviar (e sobrescrever) os Reels da validade e da CBS que já estavam no Orbit.
- Datas sugeridas fogem dos dias em que o feed já trata o mesmo tema.

## Pendente
- Jessica: aprovar ou pedir ajuste de cada um no Orbit. Aprovar no Orbit não publica (conta em preparação).
- Depois da aprovação: incluir os aprovados em `instagram/agenda.json` para o `publicar.mjs` publicar.

## Próxima sessão
Ler as decisões da Jessica no Orbit (`GET /content`, peças com `corpo.importado.origem_id` começando com `reels-`), ajustar o que ela pedir (`node _motor/montar.js <pasta> --render`, copiar para `instagram/midia`, reenviar com `importar-orbit.py --para-aprovar para-aprovar-12-estilos.json --enviar`) e passar os aprovados para `agenda.json`. Skills: `motion-prosystem`, `relatorio-final`.
