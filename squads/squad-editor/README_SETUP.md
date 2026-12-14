# Squad Editor de Vídeo — Setup e Uso

Squad universal de edição de vídeo para qualquer empresa, setor ou tema.
Dois caminhos: animação 100% em motion (sem material gravado) ou edição de vídeo real gravado.

---

## Pré-requisitos

### Node.js >= 18
```
node --version
npm --version
```

### Python >= 3.8 + Whisper
```
python --version
pip install openai-whisper
python -c "import whisper; print('OK')"
```

### FFmpeg no PATH
Necessário para overlay de legenda motion (Caminho 2 com `--legendas`):
```
winget install ffmpeg
ffmpeg -version
```

---

## Instalação

> **Atenção:** O npm pode falhar em drives de rede com `TAR_ENTRY_ERROR`.
> Se isso ocorrer, copie a pasta squad-editor para disco local, instale lá e copie o `node_modules` de volta.

```bash
cd squads/squad-editor
npm install
```

---

## Caminho 1 — Vídeo com Texto (motion puro)

Vídeo animado do zero — textos, motion design, música, efeitos. Não precisa de material gravado.

**Fluxo:** Fred → Salsicha (se não tiver roteiro) → Velma → Scooby (áudio) → Dafne (renderiza)

**Comando de renderização (Dafne):**
```bash
node daphne.js animacao.html 10 [audio_map.json]
```

---

## Caminho 2 — Vídeo Editado (edição de material gravado)

Edita material gravado: normaliza, transcreve com Whisper, corta silêncios, legenda motion karaokê, BGM.

**Formatos aceitos:** MP4, MOV, AVI, MKV, WEBM, M4V

### Ver plano de cortes sem executar:
```bash
node scrappy_editor.js --input input/ --dry-run
```

### Edição completa:
```bash
node scrappy_editor.js --input input/ --legendas --cor-destaque "#FF5500" --output output/video.mp4
```

### Com BGM:
```bash
node scrappy_editor.js --input input/ --legendas --cor-destaque "#FF5500" --bgm audio/bgm.mp3 --output output/video.mp4
```

### Todas as opções:

| Parâmetro | Descrição | Padrão |
|---|---|---|
| `--input` | Pasta com vídeos ou arquivo único | obrigatório |
| `--legendas` | Adicionar legendas motion karaokê | não |
| `--cor-destaque` | Cor da palavra em destaque `#RRGGBB` | `#AAFF00` |
| `--bgm` | Arquivo de música de fundo | não |
| `--bgm-volume` | Volume da BGM (0 a 1) | 0.15 |
| `--output` | Caminho do arquivo de saída | `output/video_editado.mp4` |
| `--modelo` | Modelo Whisper: tiny, base, small, medium | `small` |
| `--silencio` | Segundos de silêncio para cortar | 2.5 |
| `--resolucao` | Resolução do output `LxA` | `1080x1920` |
| `--horizontal` | Saída em 1920x1080 (YouTube/LinkedIn) | não |
| `--transition` | Transição: fade, wipeleft, wiperight, none | `fade` |
| `--dry-run` | Mostra plano sem executar | não |
| `--json-out` | Salva análise em JSON | não |

### Modelos Whisper:

| Modelo | Velocidade | Qualidade PT-BR |
|--------|------------|-----------------|
| `tiny` | muito rápido | básica — só para testes |
| `base` | rápido | boa |
| `small` | médio | muito boa ← **padrão recomendado** |
| `medium` | lento | excelente — para conteúdo técnico |

### Como funciona a legenda motion:
1. Whisper transcreve com timestamps por palavra
2. Timestamps remapeados para o vídeo editado (corrigindo deslocamento dos cortes)
3. `legenda_motion_template.js` gera HTML com animação GSAP karaokê
4. Dafne renderiza o HTML em MP4 com fundo preto
5. FFmpeg overlay via `colorkey` remove o preto e sobrepõe o texto no vídeo

---

## Estrutura de pastas

```
squad-editor/
├── squad.yaml                        — definição da squad e pipeline
├── daphne.js                         — renderizador HTML→MP4 via Puppeteer (Dafne)
├── scooby_elements.js                — sincronizador de áudio (Scooby)
├── scooby_download.js                — download de BGM/SFX (Scooby)
├── scrappy_editor.js                 — editor de vídeo real (Scrappy — Caminho 2)
├── legenda_motion_template.js        — gerador de HTML karaokê para legenda motion
├── package.json
├── README_SETUP.md
│
├── agents/                           — prompts dos agentes
│   ├── fred.agent.md                 — Fred (briefing + decisão de caminho)
│   ├── salsicha.agent.md             — Salsicha (copy universal)
│   ├── velma_editing.agent.md        — Velma (guia de edição de vídeo real)
│   ├── velma_gsap.agent.md           — Velma (guia de animação GSAP)
│   └── velma_extensions.agent.md    — Velma (guia de extensões)
│
├── animacoes/                        — animações motion prontas + audio maps
│   ├── anim_01_botao.html
│   ├── ... (27 animações no total)
│   └── scooby_audio_map_*.json
│
├── tools/                            — scripts utilitários (não são agentes)
│   ├── freesound_auth.js
│   ├── generate_relatorio.js
│   ├── get_assets.js
│   ├── multi_preview.js
│   └── preview_shot.js
│
├── assets/                           — imagens e vídeos de stock
├── audio/                            — músicas de fundo e efeitos
├── input/                            — coloque aqui os vídeos a editar
├── output/                           — vídeos gerados
└── _memory/
    └── memories.md                   — observações em produção
```

---

## Troubleshooting

### "Whisper falhou"
```bash
pip install openai-whisper
python -c "import whisper; print('OK')"
```

### Legenda não aparece ou colorkey não funciona
Requer FFmpeg global com suporte a `colorkey`:
```bash
winget install ffmpeg
ffmpeg -version
```

### "FFmpeg falhou" ao concatenar
Vídeos com resoluções diferentes. O Scrappy normaliza automaticamente — se persistir, verifique o codec:
```bash
ffmpeg -i video.mp4 2>&1 | findstr Video
```

### npm falha com TAR_ENTRY_ERROR
Copie a pasta squad-editor para disco local (ex: `C:\temp\squad-editor`), instale lá e copie o `node_modules` de volta.

### Whisper demora muito
Use `--modelo tiny` para testes rápidos, ou `--modelo small` para produção.

---

## Custos

**100% gratuito:** Whisper (local, sem API), FFmpeg, Puppeteer, Node.js, Python.

**Opcional pago:** músicas de fundo licenciadas (qualquer MP3 livre de direitos funciona).

---

## Versão
2.0.0 — 25/06/2026
