# Regras de produção de Reels na squad de vídeo

**Data:** 14/12/2026
**Pedido da Jessica:** aplicar o guia de produção de Reels à squad como regra de produção; pesquisar motion graphics
(dinamismo, fotos de banco, efeitos sonoros com narração); usar as cores e elementos do design system; publicar um
guia de uso.

## O que mudou

| Arquivo | Mudança |
|---|---|
| `squads/squad-editor/docs/regras-producao-reels.md` | Novo. Regras obrigatórias: zona segura, texto (eixo, régua de 24 px, mínimo 45 px), ritmo, motion, cor e elementos do caderno, fotos, som, exportação, checklist e reprovações |
| `squads/squad-editor/tools/checar_margens.js` | Novo. Mede texto e objetos a cada 0,25 s e reprova o que sai da zona segura ou fica abaixo de 45 px. No v3, achou 51 problemas |
| `squads/squad-editor/brand/prosystem.brand.md` | Refeito com os tokens do caderno. `#0A1628`/`#00D4FF`, grade, neon e emoji proibidos |
| `squads/squad-editor/squad.yaml` | `production_rules`, `design_system` e o passo obrigatório `step-c1-check`; fotos começam pelo banco local |
| `squads/squad-editor/agents/*.agent.md` | Cada agente abre com a regra obrigatória que lhe cabe |
| `squads/squad-editor/daphne.js` | Áudio em 48 kHz estéreo, normalizado a −14 LUFS |
| `docs/prosystem-video-style.md`, `docs/engenharia-reversa-referencias.md` | Aviso: são estudo das referências; as regras prevalecem |

## Guias publicados (Claude, privados)

- Produção de Reels: https://claude.ai/artifact/L6yUZXxLAVjL9vhq7hq7pf
- Motion da ProSystem (cores, elementos, fotos, som, storyboard v4): https://claude.ai/artifact/Ssbdw6tYRdY86aKHZLJY72

## Pontos de atenção

- O roteiro do vídeo de validade diz "600 farmácias"; o caderno só confirma "+600 clientes". A cena 4 precisa de nova
  narração antes do v4.
- A tela real usada no storyboard ("Venda impossibilitada") tem nome de remédio e fabricante; no guia eles foram
  cobertos. No vídeo, cobrir também.
- Níveis e durações de efeitos sonoros vêm de uma referência só; confirmar medindo o MP4 final.

## Próximo passo

Produzir o v4 do vídeo de validade pelo storyboard do guia de motion, passar no `checar_margens.js` e renderizar com
o "pode" da Jessica.
