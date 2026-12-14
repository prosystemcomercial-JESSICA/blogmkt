# CTA integrada ao vídeo: validade v4 e regra de produção

## 1. Pedido
"pegue o primeiro que produzimos […] e melhore a cta tambem, e coloque como regra em nosso motor de produção, que a CTA tem que fazer e integrar o video com o mesmo contexto."

## 2. Feito
- Vídeo validade v4 (`outputs/criativos/video-teste/v4/`): o fim usa a prateleira e o calendário da abertura. Os dias passam e param em "?" na pergunta "E na sua farmácia, o que vence primeiro?". Depois, "Fale com um especialista" e "Link na bio". Final da narração regravado; o vídeo passou de 22,1 para 24,4 s.
- Regra: seção 3.1, checklist e reprovações em `squads/squad-editor/docs/regras-producao-reels.md`; agentes Salsicha (roteiro), Velma (motion) e Fred (briefing); `docs/estilos-reels.md`. Fora do git: skill `motion-prosystem` e memória.
- Prévia, mesmo link: https://claude.ai/artifact/NjXCGUZY8NDdDErPNDNPH5

## 3. Verificado
- `checar_margens.js`: OK em 24,4 s. Áudio: −14,6 LUFS, pico −1,7 dB. Oito quadros conferidos em tamanho grande.
- **Não verificado:** áudio de ouvido, botão na página publicada. O MP4 foi gerado depois: ver `2026-12-14-envio-orbit-reels.md`.

## 4. Decisões e porquês
- "Link na bio" no lugar do endereço: no Reels o endereço não é clicável.
- Objeto da abertura no fim: fecha a história e emenda bem quando o vídeo repete.

## 5. Pendente
- Os dois MP4 foram gerados em 14/12. Falta a aprovação das peças no Orbit.
- Resolvido: a Jessica confirmou que o ProSystem avisa antes do vencimento. A fala fica.
- Resolvido: o vídeo vai ao ar em dezembro, então o "DEZ" fica.
- Conferir se o link da bio leva ao contato com um especialista.

## 6. Próxima sessão
Continuar por `2026-12-14-envio-orbit-reels.md`. Para gerar o MP4 de novo: `node squads/squad-editor/tools/render_quadros.js <animacao.html> <saida.mp4> <audio.mp3>`, um por vez. Skills: `motion-prosystem`, `relatorio-final`.
