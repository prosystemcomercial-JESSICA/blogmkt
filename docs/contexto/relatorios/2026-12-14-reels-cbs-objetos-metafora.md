# Reels CBS 2027 (xampu e antibiótico), estilo Objetos Metáfora

## 1. Pedido
"Faz no estilo Objetos Metáfora […] Escolha uma pauta importante para 2027 com squade de copy" e "coloque na realidade de farmacias". A Jessica quer validar se o estilo foi entendido.

## 2. Feito
- Pauta: em 2027, xampu e antibiótico pagam CBS diferente, e quem separa um do outro é o cadastro do produto.
- Pasta `outputs/criativos/reels/cbs-xampu-antibiotico/`: `animacao.html`, `audio.mp3` (mapa em `audio.json`), `narracao.mp3`, `roteiro.txt`, `briefing.md` (legenda, texto alternativo, fontes, créditos) e `assets/`.
- Prévia privada com botão de som: https://claude.ai/artifact/NU7kFccisBBLBgyQb9JVzJ
- Ajuste pedido pela Jessica ("a faixa azul está cortando os primeiros elementos"): carrinho recortado de novo, inteiro e com rodas, na frente da faixa e com sombra de contato; borda da faixa com luz e sombra suaves; nota saindo de uma boca de impressora.
- Pesquisa de 30/10 recebeu aviso de que a CBS de 11,3% está desatualizada.

## 3. Verificado
- Alíquotas: 10,5% de referência e 10,4% em 2027 em duas fontes; LC 214, art. 133, 146 e Anexo VIII lidos no Planalto.
- Áudio: −14,5 LUFS, pico −1,7 dB. Animação: 31,2 s.
- Quadros conferidos em prancha e seis em tamanho grande.
- `checar_margens.js` acusa 32 avisos. Pelos quadros e horários, são textos entrando, saindo ou assentando; parados, ficam na zona segura.
- Nenhuma legenda de nov-dez cita 11,3% como texto de post.
- **Não verificado:** o botão de som na página publicada e o MP4, que não foi gerado.

## 4. Decisões e porquês
- Antibiótico, e não remédio de pressão ou diabetes: esses podem ter alíquota zero.
- Aviso do regime regular na tela: no Simples a regra é outra.
- A peça não diz que o ProSystem já emite nota com CBS, porque isso não foi confirmado.
- Luz de janela em faixas diagonais: a primeira versão parecia grade, proibida no caderno.
- Vermelho só na tarja da caixa e no erro.

## 5. Pendente
- Jessica: aprovar o vídeo e dar o "pode" para o MP4.
- Contador: confirmar a condição da CMED (art. 133, §2º) e o texto antes de publicar.
- Reels de validade v4: continua esperando o "pode" e a resposta sobre o aviso antes do vencimento.

## 6. Próxima sessão
Com o "pode": `node squads/squad-editor/tools/render_quadros.js <animacao.html> <saida.mp4> <audio.mp3>`. Skills: `motion-prosystem`, `relatorio-final`.
