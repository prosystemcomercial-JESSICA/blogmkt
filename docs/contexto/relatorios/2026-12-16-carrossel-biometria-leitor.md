# Carrossel Biometria: leitor biométrico na capa e sem tablet (16/12/2026)

## Pedido
- "Ajuste o carrossel que está no Orbit sobre Biometria e siga o que pedi para alterar." O pedido estava no Orbit, na
  peça da Programação (status "ajuste"): "Está proibido utilizar tablets e smartphones, nosso sistema só roda em desktop".
- Depois, no chat: "Coloque um leitor biométrico na capa".

## Feito
- Peças no Orbit (conta ProSystem):
  - Criação: `c11ae310-00a3-4ed3-bfdc-e7b6b68ca36d`.
  - Programação: `ec81303b-2f3f-4d9d-9ed2-4e739ec7f208`, data 20/01/2027, 18h.
- Antes, a foto de caixa com tablet (Pexels 30548311) aparecia em 4 das 6 páginas: capa, 4, 5 e 6.
- **Foto nova:** cena 3D com leitor biométrico USB no balcão e computador de mesa com teclado atrás. A tela do
  computador fica apagada, em azul, sem interface inventada.
  - Fonte: `outputs/criativos/biometria-leitor/leitor.html`.
  - Para fotografar: `node outputs/criativos/biometria-leitor/foto.js <saida.jpg>`.
  - Resultado: `leitor-balcao.jpg`, enviado ao Orbit como foto da capa, com foco 50% 70%.
- **Tablet fora das fotos de apoio:** a foto do tablet saiu de `fotos_opcoes` da peça da Criação (PATCH `/content`),
  porque o redesenho a punha na página 2. Depois disso, a peça foi redesenhada.
- **Páginas novas:** `instagram/midia/carrossel-farmacia-biometria-v2-1..6.jpg`.
  - A fila `instagram/para-aprovar-editorial-jan.json` aponta para elas, e o texto alternativo cita o leitor na capa.
  - O reenvio foi feito com `importar-orbit.py --para-aprovar` (arquivo temporário de uma peça, já apagado).
  - Commit: 3647d6e.

## Verificado
- As 6 páginas redesenhadas, olhadas uma a uma: nenhum tablet ou celular. A capa mostra o leitor e o computador.
- A peça `ec81303b` voltou para "rascunho" (fila Para aprovar), com as imagens v2. A data continua 20/01, 18h.
- O endereço público da página 1 v2 responde 200.
- **Não verificado:** como a Jessica vê a peça na tela do Orbit.

## Decisões e porquês
- **Imagem em 3D:** nenhuma foto livre servia.
  - O banco do Orbit (Pexels) só tinha fechadura de porta, celular e catraca.
  - As do Wikimedia estavam borradas ou com etiqueta e marca de terceiros.
  - O Unsplash foi bloqueado pela permissão do Claude Code.
  - Por isso a imagem foi feita com o Three.js do motor dos Reels.
- **Mesma foto em 4 páginas:** o mesmo leitor aparece na capa e nas páginas 4, 5 e 6, como no layout original do
  modelo v3. Os textos não mudaram.

## Pendente (Jessica)
- Aprovar ou pedir outro ajuste no Orbit.
- Se ela tiver foto do leitor biométrico real usado com o ProSystem, a troca é só `orbit_ajustar_peca` com a nova `foto_url`.
- Pôr a regra "sem tablet e celular, só desktop" nas regras de foto da marca no Orbit, para os robôs não escolherem
  "POS em tablet". Isso precisa de confirmação dela antes de gravar.

## Próxima sessão
- Se ela aprovar: `python instagram/importar-orbit.py --trazer-aprovados`.
- Em toda escolha de foto: descartar tablet, celular e caixa touch.
- Skills: nenhuma específica; usar o conector `orbit`.
