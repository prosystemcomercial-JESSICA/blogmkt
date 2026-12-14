# Envio dos Reels da validade e da CBS para aprovação no Orbit (14/12/2026)

## 1. Pedido
"Pode mandar para o orbit, para que eu possa aprovar e agendar por la, os dois." A Jessica confirmou que o ProSystem avisa antes do vencimento e que o vídeo da validade vai ao ar em dezembro.

## 2. Feito
- MP4 e capas em `instagram/midia/` (`reels-farmacia-validade-v4`, `reels-farmacia-cbs-2027-v1`). Commit `bc699cd`.
- `instagram/para-aprovar.json` (legendas, comentários, datas sugeridas) e modo `--para-aprovar` em `instagram/importar-orbit.py`.
- `render_quadros.js`: reabre o navegador a cada 250 quadros e quando um quadro falha; cor convertida para bt709, faixa de TV.
- Orbit, conta ProSystem Sistemas, situação "rascunho" (fila "Para aprovar"):

| Peça | id | Data sugerida |
|---|---|---|
| Validade | `5815df3e-4eeb-4735-938d-704283212257` | 18/12/2026, 19h |
| CBS 2027 | `6d622743-6a93-49d7-b525-9422de895fc4` | 22/12/2026, 19h |

## 3. Verificado
- CBS: 34,2 s, 1026 quadros. Validade: 24,4 s, 732 quadros. 1080×1920, 30 fps, H.264 `yuv420p`, som perto de −14,5 LUFS.
- Os quatro endereços públicos respondem 200 e são idênticos aos arquivos locais.
- Leitura de volta pela API do Orbit: vídeo, capa, legenda, comentário, data e hora gravados nas duas peças.
- O vídeo da validade carrega no Chrome a partir do endereço público.
- **Não verificado:** som de ouvido; a tela do Orbit aberta com o login da Jessica; a conversão de cor dentro do `render_quadros.js` em um render novo (nos dois MP4 ela foi aplicada à parte, com os mesmos parâmetros).

## 4. Decisões e porquês
- As capas são quadros da animação com o texto completo, porque no vídeo as letras ainda estão entrando naquele ponto.
- O vídeo fica no GitHub porque o envio de mídia do Orbit só aceita imagem.
- Nada foi aprovado nem agendado em nome da Jessica.

## 5. Pendente
- Jessica: aprovar as duas peças no Orbit.
- **Aprovar no Orbit não publica**: a conta está em preparação, com a publicação desligada. Quem publica é `instagram/publicar.mjs`, pela `agenda.json`. Depois da aprovação, incluir as duas lá com a data que ela escolher.
- Contador: confirmar 10,4% e 4,16% antes de 22/12 (a redução depende da regra de preço da CMED, art. 133, § 2º).

## 6. Próxima sessão
Ler as peças no Orbit (`GET /content`). Se aprovadas, incluir na `agenda.json` (tipo `reels`, vídeo, capa, `quando`, legenda, tags) e fazer commit e push. Skill: `relatorio-final`.
