# Memória da Squad Editor de Vídeo

## Sobre esta squad

Squad universal de edição de vídeo. Serve qualquer empresa, setor ou contexto.

## Estado atual

- Versão: 2.0.0
- Base: squad-editor

## Vídeos produzidos

| Data | Arquivo | Duração | Caminho | Empresa | BGM |
|------|---------|---------|---------|---------|-----|

## Observações técnicas

- **ffbin() em daphne.js:** `@ffmpeg-installer` pode falhar em drives de rede. Fix: `ffbin()` que usa `where ffmpeg` para pegar o ffmpeg global do sistema. Aplicado em `daphne.js`.
- **Viewport 1080×810 em headless:** `page.setViewport` não é suficiente para o CDP Screencast — o Chrome captura 1080×810 em vez de 1080×1920. Fix: `Emulation.setDeviceMetricsOverride` via CDP após criar a sessão. Aplicado em `daphne.js`.
- **`-vsync vfr` + `-r 30` conflitam no FFmpeg 8:** FFmpeg 8 não aceita `-r` junto com `-vsync vfr`. Fix: removido `-r 30`, substituído por `-fps_mode vfr`. Aplicado em `daphne.js`.
- **node_modules não instala em drive de rede:** npm install pode falhar com TAR_ENTRY_ERROR em drives de rede. Solução: copiar os `.js` para uma pasta local temporária e rodar de lá.
- **Bug corrigido:** Timestamps da legenda desincronizados após corte de silêncios. O mapeamento `seg.start + offsetAcumulado` estava incorreto — foi substituído por mapeamento baseado nos `intervalos` reais cortados, calculando o delta exato de cada segmento de fala.
- **Margem segura Reels:** `MarginV=60` colocava legenda em área de sobreposição. Padrão corrigido para `MarginV=160` para Instagram Reels.
- **Modelo Whisper recomendado:** `small` é mais preciso para PT-BR do que `base`. Usar `small` como padrão para produções finais.
- **ffmpeg bundled falha em drives de rede:** O `@ffmpeg-installer` não consegue executar com caminhos de rede. Solução aplicada: `ffbin()` sempre usa o ffmpeg global do sistema. Fix aplicado no `scrappy_editor.js`.
- **TEMP_DIR:** Arquivos temporários do Scrappy devem ficar em disco local, não em drives de rede.
- **Encoding Python → Node UTF-8:** No Windows, stdout do Python é cp1252 por padrão. Fix: `sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')` no script Whisper. Fix aplicado no `scrappy_editor.js`.
- **Puppeteer encoding UTF-8:** `page.goto('file:///...')` pode não respeitar charset em Windows. Fix: usar `page.setContent(fs.readFileSync(html, 'utf8'))`. Fix aplicado no `daphne.js`.
- **Tarja preta nas laterais:** Vídeos com aspect ratio diferente de 9:16 geravam letterbox. Fix: trocar `force_original_aspect_ratio=decrease,pad` por `force_original_aspect_ratio=increase,crop`. Fix aplicado no `scrappy_editor.js`.
- **Estilo de legenda fixado:** Posição = 560px do fundo (zona segura Reels). Fonte = Poppins Bold 700 56px embutida como base64. Cor do texto = #FFFFFF com contorno preto 8 direções. Largura = 85% da tela. Única variável configurável = `corDestaque` (padrão #AAFF00). Fixado em `legenda_motion_template.js` — não passar fontSize/posicaoY/maxLargura do scrappy_editor.
- **Fonte da legenda:** Poppins Bold 700 embutida como base64 woff2 no `legenda_motion_template.js` (offline, sem CDN). Fallback: Arial Black.
- **Traçado preto na legenda:** text-shadow em 8 direções de 1px + blur 6px para contraste em qualquer fundo. Estilo aplicado no `legenda_motion_template.js`.

## Observações técnicas — Caminho 1 (animação motion)

- **`<video>` não reproduz no Puppeteer CDP Screencast:** Elementos `<video>` no HTML ficam pretos/estáticos durante a captura headless. Os vídeos do Pexels não aparecem no MP4 renderizado pelo daphne.js. Solução obrigatória: pipeline de 2 etapas (ver abaixo).
- **Pipeline 2 etapas para fundo Pexels real:** (1) FFmpeg concat + scale dos clips Pexels → `pexels_bg_30s.mp4`; (2) FFmpeg `blend=all_mode=screen` entre o fundo Pexels e o MP4 do Puppeteer (texto sobre preto) → vídeo final com fundos reais. Aplicar sempre que houver vídeos de fundo no Caminho 1.
- **Script `get_assets_<projeto>.js` sem dotenv:** Se npm não estiver instalado no dir de execução, `require('dotenv')` falha. Fix: ler `.env` manualmente com `fs.readFileSync` + `split('\n')`.
- **`-fps_mode vfr` não existe em FFmpeg antigo:** FFmpeg < 5.x não reconhece `-fps_mode`. Fix: substituir por `-vsync vfr`.
- **`amix normalize=0` não existe em FFmpeg antigo:** FFmpeg < 5.x não tem o parâmetro `normalize` no filtro `amix`. Fix: multiplicar volumes por N (número total de inputs) antes do amix.
- **FFmpeg global ausente:** Se `where ffmpeg` retornar vazio, usar SEMPRE o bundled: `node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe`. O `ffbin()` do `daphne.js` faz fallback correto para o bundled.
- **Verificar usuário atual:** Antes de referenciar caminhos de temp, verificar o usuário atual com `$env:USERNAME` (Windows) ou `whoami` (Linux/Mac).

## Bugs críticos — Caminho 1 (animação motion)

- **amix normaliza e silencia o áudio:** O filtro `amix=inputs=N` por padrão normaliza o volume dividindo pelo número de inputs, tornando BGM+SFX praticamente inaudíveis. Fix obrigatório: `amix=inputs=N:normalize=0:dropout_transition=0`. Aplicado em `daphne.js`.
- **audio_map.json com BOM quebra JSON.parse:** Em Windows, salvar JSON com BOM causa "Unexpected token '﻿'". Fix: usar `[System.IO.File]::WriteAllText(path, content, [System.Text.UTF8Encoding]::new($false))` ou o Write tool do Claude (grava UTF-8 sem BOM).
- **Pexels API Key:** Sempre pedir `PEXELS_API_KEY` antes de criar qualquer script de download. Verificar se `.env` já existe com a chave antes de perguntar.
- **GSAP CDN bloqueado no Puppeteer:** Puppeteer em modo headless bloqueia requisições externas. HTMLs com `<script src="https://cdnjs...gsap...">` ficam em branco. Fix: usar apenas CSS transitions + `requestAnimationFrame` inline, sem dependências externas.
- **BGM volume:** Com `normalize=0`, o BGM em volume 0.18 ainda é muito sutil. Volume recomendado: 0.35 para BGM de fundo em vídeos de 30-40s.

## Padrão obrigatório — Vídeo de fundo Pexels (Caminho 1)

```html
<video class="video-bg" autoplay muted loop playsinline>
  <source src="assets/bg_<projeto>_s<N>_<descrição>.mp4" type="video/mp4">
</video>
<div class="overlay-top"></div>
<div class="overlay-bottom"></div>
```

```css
.video-bg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; }
.overlay-top { position: absolute; top: 0; left: 0; right: 0; height: 45%; background: linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 100%); z-index: 1; }
.overlay-bottom { position: absolute; bottom: 0; left: 0; right: 0; height: 55%; background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 100%); z-index: 1; }
```

## Preferências de produção (padrões descobertos em produção)

- Plataforma principal: Instagram Reels (1080x1920)
- Legenda: com `MarginV=160` (área segura inferior)
- BGM: Uplifting Corporate (volume 0.15)
- Modelo Whisper preferido: `small`
