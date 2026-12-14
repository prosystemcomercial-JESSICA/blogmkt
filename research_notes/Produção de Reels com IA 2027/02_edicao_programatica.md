# Edição Programática de Vídeo Curto (Reels/Shorts/TikTok)

Referência técnica compilada em 14/12/2026 sobre como automatizar produção de vídeo curto vertical (9:16, 1080x1920) usando ferramentas baseadas em código.

---

## Remotion: Criação Programática de Vídeo com React

### Takeaway

Remotion é o framework mais maduro para gerar vídeos programaticamente com React. Cada frame é o estado visual de um componente React num instante `t`, e o render final produz MP4 via Headless Chrome + FFmpeg. Suporta vertical (9:16) nativamente, aceita props em JSON para gerar variantes em massa, e tem integração com Whisper AI para legendas word-level.

### Cited Findings

- Cada frame é definido como o estado visual de um componente React num timestamp `t`, usando `useCurrentFrame()` para ler o frame atual e `interpolate()` para mapear valores de animação — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)
- `spring()` gera animações com física (damping configurável, ex: 12), produzindo movimentos mais naturais que interpolação linear — [DEV Community / Ryan Cwynar](https://dev.to/ryancwynar/i-built-a-programmatic-video-pipeline-with-remotion-and-you-should-too-jaa)
- Composição vertical: `id="ProductFeature"`, 1080×1920 (9:16), 30 fps, configurável via composition settings — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)
- Props são tipados em TypeScript e passados como JSON payload. Dados podem vir de PostgreSQL, Supabase, CMS headless ou workflows n8n — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)
- Remotion Lambda (AWS) divide o vídeo em chunks paralelos renderizados em funções Lambda e costurados depois. Claim do vendor: vídeo 4K de 3 minutos em menos de 20 segundos (vs ~15 min local) — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)
- Codecs suportados no Lambda: `h264`, `h265`, `vp8`, `vp9`, `gif`, `prores`. AV1 não disponível no Lambda por limitação de tamanho da função — [Remotion Docs](https://www.remotion.dev/docs/lambda/rendermediaonlambda)
- Áudio no Lambda: codecs `mp3`, `aac`, `wav`. Sample rate padrão 48000 Hz — [Remotion Docs](https://www.remotion.dev/docs/lambda/rendermediaonlambda)
- O pacote `@remotion/captions` usa timestamps word-level do Whisper AI para highlight karaokê de cada palavra — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)
- `OffthreadVideo` (Remotion 4) permite embutir clips externos na composição — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)
- LinkedIn cards rendem em ~10 segundos; composições com partículas levam ~2 minutos localmente — [DEV Community / Ryan Cwynar](https://dev.to/ryancwynar/i-built-a-programmatic-video-pipeline-with-remotion-and-you-should-too-jaa)
- Pós-render: pipar pelo FFmpeg com `-crf 28 -preset slow` reduz ~80% do tamanho sem perda visível — [DEV Community / Ryan Cwynar](https://dev.to/ryancwynar/i-built-a-programmatic-video-pipeline-with-remotion-and-you-should-too-jaa)
- Render de 60 segundos em 1080p pode exceder 200MB antes da compressão — [DEV Community / Javid Jamae](https://dev.to/javidjamae/remotion-ffmpeg-micro-programmatic-video-without-the-lambda-bill-3knf)
- Custo estimado de compute na nuvem: $0.03–$0.15 por vídeo (claim do vendor) — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)

### Inferences

- Para a ProSystem, o padrão ideal é: composição React vertical (1080x1920, 30fps) com brand tokens centralizados, props em JSON gerados por script/IA, render local para volume baixo (<50 vídeos/mês) ou Lambda para escala.
- O workflow completo fica: Script/IA gera JSON props → TTS gera áudio → Whisper extrai timestamps → Remotion renderiza com `@remotion/captions` → FFmpeg comprime o output.
- Remotion funciona no Windows com Node.js; o Chrome for Testing é baixado automaticamente pelo Puppeteer interno.

### Gaps

- Não encontrei benchmarks independentes de performance do Lambda (os números são do vendor Pragma Code).
- A documentação de `forceWidth`/`forceHeight` para override de dimensões no Lambda não foi confirmada como atual.
- Não há comparação direta de qualidade entre render local vs Lambda para o mesmo conteúdo.

---

## Pipeline Completa: Script → TTS → Animação → Render → MP4

### Takeaway

A arquitetura de pipeline mais comum combina: (1) LLM para gerar roteiro/storyboard, (2) Edge-TTS ou ElevenLabs para narração, (3) Whisper para timestamps, (4) Remotion ou GSAP+Puppeteer para animação, (5) FFmpeg para encoding final e mixagem de áudio.

### Cited Findings

- Pipeline documentada (Pragma Code Content Factory): webhook trigger → agente IA (Claude 3.7 Sonnet ou Gemini 2.5 Flash) escreve storyboard cronometrado → Edge-TTS ou ElevenLabs gera voiceover → Whisper produz timing word-level → JSON payload vai ao cluster Remotion → MP4 publicado via API — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)
- Automated Video Generator (npm): converte scripts em MP4 usando Remotion + Edge-TTS + APIs de stock footage. Pré-requisitos: Node.js 18+, Python 3.8+, FFmpeg no PATH — [npm / automated-video-generator](https://cdn.jsdelivr.net/npm/automated-video-generator@1.0.0/README.md)
- Pipeline baseada em Kokoro TTS: um único `project.json` serve como source of truth para narração, visuais e metadata, gerando timing file para sincronização — [DEV Community](https://dev.to/ryanboscobenze/ai-powered-shorts-generator-building-automated-karaoke-style-video-pipelines-in-google-colab-480d)
- WhisperX alignment usado para sincronizar palavras → legendas → voiceover em pipeline Colab — [DEV Community](https://dev.to/ryanboscobenze/ai-powered-shorts-generator-building-automated-karaoke-style-video-pipelines-in-google-colab-480d)
- MindStudio workflow: Claude Code + HyperFrames + ElevenLabs para YouTube Shorts totalmente automatizados — [MindStudio Blog](https://mindstudio.ai/blog/ai-video-generation-workflow-claude-code-hyperframes)
- Pipeline Python para YouTube: imagem estática + Ken Burns zoom + overlay RGBA + áudio TTS → FFmpeg combina em MP4 por seção — [DEV Community](https://dev.to/sakshi_bansal_02300624579/how-i-built-a-python-pipeline-that-publishes-youtube-videos-automatically-108-videos-proven-1536)
- n8n workflow: Whisper transcreve → OpenAI TTS narra → FFmpeg queima legendas e monta vídeo final — [n8n Workflows](https://n8n.io/workflows/9197-automate-video-voiceover-and-subtitles-with-whisper-openai-tts-and-ffmpeg/)

### Arquitetura de Referência (Síntese)

```
┌─────────────┐    ┌──────────┐    ┌───────────┐    ┌────────────┐    ┌──────────┐
│ 1. Roteiro  │───→│ 2. TTS   │───→│ 3. Timing │───→│ 4. Render  │───→│ 5. Post  │
│ (LLM/JSON)  │    │(edge-tts)│    │ (Whisper) │    │ (Remotion) │    │ (FFmpeg) │
└─────────────┘    └──────────┘    └───────────┘    └────────────┘    └──────────┘
                        │                │                │                │
                   .mp3/.wav        .json/.srt      frames + audio    final .mp4
                                  word timestamps   composição React   comprimido
```

**Passo a passo:**

1. **Roteiro**: LLM (Claude, GPT) gera JSON com cenas, texto de narração, duração estimada, e instruções visuais.
2. **TTS**: `edge-tts` converte texto em áudio .mp3 com marcadores de tempo (WebVTT).
3. **Timing**: Whisper (ou WhisperX) alinha áudio ao texto gerando timestamps word-level em JSON.
4. **Render**: Remotion monta composição 1080x1920 usando os timestamps para sincronizar animações com áudio. O `@remotion/captions` renderiza legendas karaokê.
5. **Pós-processamento**: FFmpeg comprime (`-crf 23 -preset medium`), mixa música de fundo, e adiciona efeitos (grain, color grading).

### Inferences

- edge-tts já gera WebVTT com timestamps, o que pode dispensar Whisper para legendas simples. Whisper é necessário quando se quer word-level timing ou quando o TTS não fornece marcadores.
- O gargalo de performance é o render (Chrome renderizando frames). Para escalar, Lambda ou containers paralelos resolvem.
- No Windows 11, toda a stack funciona: Node.js, Python, FFmpeg (via winget ou scoop), edge-tts (pip).

### Gaps

- Nenhuma fonte detalha como sincronizar animações por palavra (ex: highlight de cada palavra no ritmo exato da narração) em código completo — apenas menções ao `@remotion/captions`.
- Não encontrei pipeline open-source completa e documentada que vá de script a MP4 vertical com todos os passos.

---

## FFmpeg: Comandos Essenciais para Produção de Reels

### Takeaway

FFmpeg é a ferramenta de encoding e pós-processamento padrão. Os comandos essenciais cobrem: redimensionar para 9:16, encoding H.264 otimizado para social media, mixagem de áudio (voz + música), overlays de texto, concatenação de clips, e efeitos visuais.

### Cited Findings

#### Redimensionar para 9:16 (fit + pad)

```bash
ffmpeg -i input.mp4 \
  -vf "scale=w=1080:h=1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1:1" \
  output.mp4
```
— [DEV Community / 54 FFmpeg Commands](https://dev.to/pinter/54-ffmpeg-commands-for-video-automation-with-explanations-4pbk)

#### Crop de 16:9 para 9:16 (centro)

```bash
ffmpeg -i input.mp4 \
  -vf "crop=ih*9/16:ih,scale=1080:1920" \
  output.mp4
```
— [DEV Community / Crop and Resize](https://dev.to/javidjamae/how-to-crop-and-resize-video-with-ffmpeg-3fb1)

#### Encoding H.264 otimizado para Reels

```bash
ffmpeg -i input.mp4 \
  -c:v libx264 -crf 18 -preset veryslow \
  -pix_fmt yuv420p -tune fastdecode \
  -movflags +faststart \
  -c:a aac -b:a 192k \
  output.mp4
```

- `-crf 18`: alta qualidade (0 = lossless, 23 = default, 28+ = perda visível)
- `-preset veryslow`: menor arquivo (trade-off: encoding mais lento)
- `-pix_fmt yuv420p`: compatibilidade máxima com players
- `-movflags +faststart`: metadata no início para playback rápido em streaming
- `-tune fastdecode`: otimiza para decodificação em dispositivos móveis
— [DEV Community / 54 FFmpeg Commands](https://dev.to/pinter/54-ffmpeg-commands-for-video-automation-with-explanations-4pbk)

#### Mixagem de áudio (voz + música de fundo)

```bash
ffmpeg -i video_com_voz.mp4 -i musica_fundo.mp3 \
  -filter_complex "[1:a]volume=0.15[bg];[0:a][bg]amix=inputs=2:duration=shortest" \
  -shortest -map 0:v -c:v copy -c:a aac -b:a 192k \
  output.mp4
```

- `volume=0.15`: música a 15% do volume original (ajustar conforme necessidade)
- `amix=inputs=2:duration=shortest`: encerra com a trilha mais curta
— [DEV Community / 54 FFmpeg Commands](https://dev.to/pinter/54-ffmpeg-commands-for-video-automation-with-explanations-4pbk)

#### Normalização de loudness (padrão Reels: -16 LUFS)

```bash
ffmpeg -i input.mp4 -af loudnorm=I=-16:LRA=11:TP=-1.5 output.mp4
```
— [The Codex Reel Pipeline](https://readysetdigest.substack.com/p/the-codex-reel-pipeline)

#### Overlay de texto com fade-in

```bash
ffmpeg -i input.mp4 \
  -vf "drawtext=text='Texto aqui':x=(w-text_w)/2:y=h*0.85:fontsize=56:fontcolor=white:fontfile=fonte.ttf:box=1:boxcolor=black@0.5:boxborderw=10:enable='between(t,1,5)'" \
  -c:v libx264 -c:a copy output.mp4
```
— [DEV Community / 54 FFmpeg Commands](https://dev.to/pinter/54-ffmpeg-commands-for-video-automation-with-explanations-4pbk)

#### Legendas SRT queimadas no vídeo

```bash
ffmpeg -i input.mp4 \
  -vf "subtitles=legenda.srt:force_style='FontName=Arial,FontSize=24,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,Outline=2,MarginV=80'" \
  -c:v libx264 -c:a copy output.mp4
```
— [Short Form FFmpeg Cookbook](https://skillsplayground.com/skills/vargHQ-skills-short-form-ffmpeg-cookbook/)

#### Concatenação de clips com crossfade

```bash
ffmpeg -i clip1.mp4 -i clip2.mp4 \
  -filter_complex "[0:v]fade=t=out:st=4.5:d=0.5[v0];[1:v]fade=t=in:st=0:d=0.5[v1];[v0][v1]concat=n=2:v=1:a=0[outv];[0:a][1:a]concat=n=2:v=0:a=1[outa]" \
  -map "[outv]" -map "[outa]" -c:v libx264 -c:a aac output.mp4
```
— [DEV Community / 54 FFmpeg Commands](https://dev.to/pinter/54-ffmpeg-commands-for-video-automation-with-explanations-4pbk)

#### Efeito de grain (filme)

```bash
ffmpeg -i input.mp4 \
  -vf "noise=alls=15:allf=t" \
  -c:v libx264 -crf 20 output.mp4
```
Nota: `alls=15` é intensidade (5-25 para sutil a forte); `allf=t` = grain temporal.

#### Color grading (LUT)

```bash
ffmpeg -i input.mp4 \
  -vf "lut3d=arquivo.cube" \
  -c:v libx264 output.mp4
```

### Inferences

- Para Reels, usar sempre `-pix_fmt yuv420p`, `-movflags +faststart` e CRF entre 18-23.
- A normalização de loudness (-16 LUFS) é essencial para consistência no feed do Instagram.
- Ao concatenar clips de fontes diferentes, normalizar fps, formato de pixel e SAR antes: `fps=30,format=yuv420p,setsar=1`.
- Não usar `-c copy` quando há filtros, mix de áudio ou text overlay — requer re-encoding.

### Gaps

- Não encontrei documentação oficial do Instagram/Meta sobre specs exatas de bitrate e codec aceitos em 2026.
- Efeitos avançados como parallax, zoom cinematic e transições de morphing requerem filter_complex mais elaborados não cobertos aqui.

---

## GSAP + Puppeteer: Captura Frame-by-Frame

### Takeaway

gsap-video-export é a ferramenta mais prática para converter animações GSAP em vídeo. Ela avança o timeline GSAP frame a frame, captura cada frame via Puppeteer, e encoda com FFmpeg. Para produção, o padrão é: criar animação HTML/GSAP → gsap-video-export captura → FFmpeg pós-processa.

### Cited Findings

- **gsap-video-export** avança manualmente pelo timeline GSAP e exporta cada frame, garantindo resultado sem pulos. Default: 60fps, 1920x1080, libx264, CRF 18, yuv420p — [npm / gsap-video-export](https://www.npmjs.com/package/gsap-video-export)
- Suporta captura por seletor CSS (captura apenas um elemento), scale factor para qualidade, e scripts custom executados antes da captura — [gsap-video-export README](https://raw.githubusercontent.com/workeffortwaste/gsap-video-export/main/README.md)
- Modo ESM module retorna `{ file, exportTime, renderTime }`, permitindo integração em pipelines automatizadas — [gsap-video-export README](https://raw.githubusercontent.com/workeffortwaste/gsap-video-export/main/README.md)
- Modo frames-only (`-F`) exporta PNGs numerados sem encoding, útil para pós-processamento custom — [gsap-video-export README](https://raw.githubusercontent.com/workeffortwaste/gsap-video-export/main/README.md)
- Método `timeweb` sobrescreve o handling nativo de tempo do browser para animações que não usam timeline GSAP — [gsap-video-export README](https://raw.githubusercontent.com/workeffortwaste/gsap-video-export/main/README.md)
- **html5-animation-video-renderer** renderiza frame a frame com Puppeteer sem screen capture, usando função seek que mostra cada frame — [npm / html5-animation-video-renderer](https://npmjs.com/package/html5-animation-video-renderer)
- **puppeteer-capture** usa Chrome HeadlessExperimental CDP domain para captura determinística de frames, pipe para FFmpeg — [npm / puppeteer-capture](https://npmjs.com/package/puppeteer-capture)
- **HeyGen HyperFrames** descreve engine de captura seekable: Puppeteer busca timestamp na página → screenshot → FFmpeg encoda. Mais production-oriented — [HeyGen Research](https://www.heygen.com/research/html-to-video)

### Workflow Completo (gsap-video-export)

```bash
# Instalar
npm install -g gsap-video-export

# Capturar animação de uma página local
gsap-video-export http://localhost:3000/animacao.html \
  -v 1080x1920 -f 30 -z 2 \
  -c libx264 -E "-pix_fmt yuv420p -crf 20" \
  -o reels_animacao.mp4

# Capturar apenas um elemento
gsap-video-export http://localhost:3000 \
  -S "#card-animado" -v 1080x1920 -f 30 \
  -o card.mp4

# Modo programático (ESM)
```

```javascript
import { videoExport } from 'gsap-video-export';

const result = await videoExport({
  url: 'http://localhost:3000/animacao.html',
  resolution: '1080x1920',
  fps: 30,
  scale: 2,
  codec: 'libx264',
  outputOptions: '-pix_fmt yuv420p -crf 20',
  output: 'reels.mp4'
});

console.log(`Render: ${result.renderTime}ms, Export: ${result.exportTime}ms`);
```

### Limitações

- Timeline GSAP deve ser acessível do escopo global ou de `let`/`const` em block scope. Timelines em closures privadas não são acessíveis — [gsap-video-export README](https://raw.githubusercontent.com/workeffortwaste/gsap-video-export/main/README.md)
- Vídeos maiores que 1 hora são rejeitados (erro INFINITE), comum com timelines em loop — [gsap-video-export README](https://raw.githubusercontent.com/workeffortwaste/gsap-video-export/main/README.md)
- Upscale de elementos pequenos para resoluções grandes perde qualidade; usar `--scale` para compensar — [gsap-video-export README](https://raw.githubusercontent.com/workeffortwaste/gsap-video-export/main/README.md)

### Inferences

- Para a ProSystem, GSAP+Puppeteer é melhor que Remotion quando: (a) a animação já existe em HTML/CSS/GSAP (ex: landing pages), (b) não quer dependência do ecossistema React, (c) precisa de animações mais complexas com physics e morphing.
- Remotion é melhor quando: (a) precisa de composições data-driven com props, (b) quer legendas sincronizadas com `@remotion/captions`, (c) precisa de render distribuído (Lambda).
- As duas ferramentas podem coexistir: GSAP para animações de cena, Remotion para montagem final.

### Gaps

- Não encontrei benchmarks de performance para gsap-video-export em resoluções altas (1080x1920).
- Sem exemplos de integração áudio + GSAP captura (áudio normalmente é adicionado depois via FFmpeg).

---

## TTS para Português Brasileiro

### Takeaway

edge-tts é a melhor opção gratuita para pt-BR, com vozes neurais FranciscaNeural (feminina) e AntonioNeural (masculino), além de ThalitaNeural. Suporta SSML para controle de prosódia, rate e pitch. Para qualidade premium, ElevenLabs é a referência paga. Alternativas open-source (Coqui XTTS v2, Bark) existem mas têm limitações em pt-BR.

### Cited Findings

#### edge-tts (Microsoft Edge, gratuito)

- Vozes pt-BR disponíveis: `pt-BR-FranciscaNeural` (Feminina), `pt-BR-AntonioNeural` (Masculino) — [FoloToy Wiki / Edge-TTS Voices](https://github.com/FoloToy/folotoy-server-self-hosting/wiki/Edge%E2%80%90TTS%E2%80%90Voices)
- Voz adicional: `pt-BR-ThalitaNeural` e `pt-BR-ThalitaMultilingualNeural` (multilíngue) — [json2video Azure voices](https://json2video.com/ai-voices/azure/languages/portuguese/)
- SSML suportado: `<prosody rate="-10%">`, `<break>`, controle de ênfase, velocidade, pitch e volume — [n8n edge-tts node](https://app.unpkg.com/@andresaya/n8n-nodes-edgetts@1.0.1/files/README.md); [Microsoft SSML Docs](https://learn.microsoft.com/azure/ai-services/speech-service/speech-synthesis-markup-voice)
- Gera WebVTT com timestamps junto com o áudio, útil para legendas — inferido do uso em pipelines
- Francisca foi a primeira voz neural pt-BR da Microsoft (2020). Um report de 2020 no Q&A da Microsoft mencionou problemas com entonação de perguntas na voz AntonioNeural — [Microsoft Q&A](https://learn.microsoft.com/answers/questions/202154/tts-question-intonation.html)

**Uso básico (Python):**

```python
import edge_tts
import asyncio

async def gerar_audio():
    communicate = edge_tts.Communicate(
        text="Olá, bem-vindo ao nosso sistema de gestão!",
        voice="pt-BR-FranciscaNeural",
        rate="+5%",      # velocidade
        pitch="+0Hz",    # tom
        volume="+0%"     # volume
    )
    await communicate.save("narração.mp3")

    # Com legendas WebVTT
    submaker = edge_tts.SubMaker()
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            # salvar audio chunk
            pass
        elif chunk["type"] == "WordBoundary":
            submaker.create_sub(
                (chunk["offset"], chunk["duration"]),
                chunk["text"]
            )
    with open("legenda.vtt", "w") as f:
        f.write(submaker.generate_subs())

asyncio.run(gerar_audio())
```

**Listar vozes:**

```python
import edge_tts, asyncio

async def listar():
    voices = await edge_tts.list_voices()
    for v in sorted(voices, key=lambda x: x["ShortName"]):
        if "pt-BR" in v["ShortName"]:
            print(f"{v['ShortName']} - {v['Gender']}")

asyncio.run(listar())
```

#### ElevenLabs (pago, qualidade premium)

- Referenciado em múltiplas pipelines como opção premium para narração — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory); [MindStudio](https://mindstudio.ai/blog/ai-video-generation-workflow-hyperframes-elevenlabs)
- Suporta clonagem de voz e controle fino de emoção/estilo
- API paga por caractere; tier gratuito limitado

#### Coqui XTTS v2 (open-source)

- Modelo de clonagem de voz zero-shot, suporta 17 idiomas incluindo português — [AI Indigo comparison](https://aiindigo.com/compare/bark-vs-coqui-tts)
- Avaliado em paper brasileiro de 2026 (STIL) mas resultados específicos de pt-BR não disponíveis no snippet — [ACL Anthology](https://aclanthology.org/2026.stil-1.29.pdf)
- Licença: CPML (Coqui Public Model License) — uso não-comercial gratuito, comercial requer licença — [Prompt Quorum](https://www.promptquorum.com/pt/power-local-llm/local-tts-voice-cloning-piper-coqui-xtts)

#### Bark (Suno, open-source)

- Suporta 13+ idiomas, incluindo português brasileiro
- Forte em sons não-verbais (risada, suspiro, música), mas o mais lento de todos os modelos testados — [AI Indigo comparison](https://aiindigo.com/compare/bark-vs-coqui-tts)
- Licença MIT para código e pesos do modelo — [AI Indigo comparison](https://aiindigo.com/compare/bark-vs-coqui-tts)

### Comparativo Rápido

| Engine | Custo | Qualidade pt-BR | Velocidade | SSML | Clonagem |
|--------|-------|-----------------|------------|------|----------|
| edge-tts | Gratuito | Boa (neural) | Rápido | Sim | Não |
| ElevenLabs | Pago | Excelente | Rápido | Parcial | Sim |
| Coqui XTTS v2 | Gratuito* | Razoável | Médio | Não | Sim |
| Bark | Gratuito | Razoável | Lento | Não | Não |
| Amazon Polly | Pago | Boa (Vitória neural) | Rápido | Sim | Não |

*CPML: gratuito para uso não-comercial

### Inferences

- Para a ProSystem, edge-tts com FranciscaNeural é a escolha óbvia: gratuito, qualidade neural, SSML para controle de prosódia, e gera WebVTT integrado.
- Testar especificamente: perguntas (entonação), números e siglas, nomes próprios, e velocidade de fala para Reels (rate +10% a +20% costuma funcionar melhor para conteúdo dinâmico).
- Se a qualidade de edge-tts não for suficiente para algum projeto específico, ElevenLabs é o upgrade direto.

### Gaps

- Não encontrei benchmark independente comparando a qualidade das vozes pt-BR entre edge-tts, Polly e Coqui.
- A lista completa e atualizada de vozes pt-BR no edge-tts deve ser verificada localmente com `edge_tts.list_voices()`.
- Sem informação sobre como edge-tts lida com texto técnico (nomes de software, siglas de gestão como ERP, PDV, NF-e).

---

## Sincronização de Narração com Animação

### Takeaway

A sincronização pode ser feita de duas formas: (1) edge-tts gera WebVTT com timestamps word-level durante a síntese, que alimentam o componente de legendas; (2) Whisper/WhisperX alinha áudio existente ao texto, gerando timestamps retroativamente. A primeira é mais simples; a segunda é necessária quando o áudio vem de gravação real ou TTS sem marcadores.

### Cited Findings

- edge-tts emite eventos `WordBoundary` durante a síntese, contendo offset (ms), duração (ms) e texto de cada palavra. Isso permite gerar SRT/VTT sincronizado sem pós-processamento — inferido da API edge-tts e uso em pipelines
- WhisperX produz alinhamento word-level mais preciso que Whisper padrão, especialmente para sincronização de legendas karaokê — [DEV Community](https://dev.to/ryanboscobenze/ai-powered-shorts-generator-building-automated-karaoke-style-video-pipelines-in-google-colab-480d)
- `@remotion/captions` aceita timestamps word-level e renderiza highlight por palavra em tempo real durante a composição — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)
- Formato de timing (exemplo JSON para Remotion):

```json
{
  "scenes": [
    {
      "text": "Automatize a gestão da sua farmácia",
      "words": [
        { "word": "Automatize", "start": 0.0, "end": 0.52 },
        { "word": "a", "start": 0.52, "end": 0.58 },
        { "word": "gestão", "start": 0.58, "end": 0.95 },
        { "word": "da", "start": 0.95, "end": 1.02 },
        { "word": "sua", "start": 1.02, "end": 1.15 },
        { "word": "farmácia", "start": 1.15, "end": 1.65 }
      ],
      "audio_file": "cena1.mp3",
      "visual": "tela_pdv"
    }
  ]
}
```

### Workflow de Sincronização

```
Texto do roteiro
      │
      ▼
  edge-tts  ──→  .mp3 (áudio)
      │           .vtt (timestamps word-level)
      ▼
  Converter VTT → JSON com offsets em segundos
      │
      ▼
  Remotion composition
      ├── <Audio src="cena.mp3" />
      ├── <CaptionWord /> por palavra, usando offset/duração
      └── <SceneAnimation /> gatilhada pelo tempo do áudio
```

### Inferences

- O jeito mais eficiente é gerar áudio e timestamps juntos com edge-tts, evitando o passo extra do Whisper.
- Para animações por cena (não por palavra), basta dividir o roteiro em segmentos e medir a duração de cada áudio.
- A precisão do WebVTT do edge-tts é suficiente para legendas, mas para efeitos karaokê pixel-perfect, WhisperX pode ser mais preciso.

### Gaps

- Não encontrei documentação completa da API de streaming do edge-tts para extração de WordBoundary events.
- Sem comparativo de precisão entre timestamps do edge-tts vs WhisperX para pt-BR.

---

## Performance e Considerações Práticas

### Takeaway

Render local de Remotion leva segundos a minutos dependendo da complexidade. Os gargalos principais são: render de frames (Chrome), encoding (FFmpeg), e tamanho dos assets. Para Windows 11, toda a stack funciona nativamente.

### Cited Findings

- Composições simples (cards, texto): ~10 segundos. Partículas/animações complexas: ~2 minutos — [DEV Community / Ryan Cwynar](https://dev.to/ryancwynar/i-built-a-programmatic-video-pipeline-with-remotion-and-you-should-too-jaa)
- Output bruto de 60s 1080p pode exceder 200MB; compressão FFmpeg reduz 60-80% — [DEV Community / Javid Jamae](https://dev.to/javidjamae/remotion-ffmpeg-micro-programmatic-video-without-the-lambda-bill-3knf)
- Lambda: claim de <20s para 4K 3min (vendor, não verificado) — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)
- edge-tts é rápido (streaming, sem GPU necessária). Coqui XTTS requer GPU para velocidade aceitável. Bark é o mais lento — [AI Indigo](https://aiindigo.com/compare/bark-vs-coqui-tts)

### Requisitos no Windows 11

| Ferramenta | Instalação | Notas |
|------------|-----------|-------|
| Node.js 18+ | `winget install OpenJS.NodeJS.LTS` | Remotion e gsap-video-export |
| Python 3.8+ | `winget install Python.Python.3.12` | edge-tts, Whisper |
| FFmpeg | `winget install Gyan.FFmpeg` ou `scoop install ffmpeg` | Deve estar no PATH |
| Chrome | Baixado automaticamente pelo Puppeteer | Ou usar `--chrome` para sistema |
| edge-tts | `pip install edge-tts` | Sem dependências pesadas |
| Whisper | `pip install openai-whisper` | Requer torch; GPU opcional |
| Remotion | `npx create-video@latest` | Projeto React |

### Inferences

- Para a ProSystem no Windows 11, a stack completa consome ~2GB de disco (Node, Python, FFmpeg, Chrome) e funciona sem GPU.
- O render local é viável para até ~50 vídeos/mês. Acima disso, considerar Lambda ou containers.
- Manter FFmpeg no PATH é essencial — tanto Remotion quanto gsap-video-export dependem dele.

---

## Exemplos Reais de Pipelines em Produção

### Takeaway

Agências e criadores estão usando pipelines code-based em produção desde 2024, principalmente para conteúdo repetitivo (shorts diários, product demos, social media). Os frameworks mais citados são Remotion, FFmpeg, e HyperFrames.

### Cited Findings

- Pragma Code opera uma "Content Factory" com Remotion que produz vídeos para clientes B2B automaticamente, integrando com CMS e CRM — [Pragma Code](https://www.pragma-code.de/en/blog-remotion-video-automation-content-factory)
- Um dev documenta pipeline pessoal: Remotion para LinkedIn cards e hero videos, com cron job puxando conteúdo de CMS — [DEV Community / Ryan Cwynar](https://dev.to/ryancwynar/i-built-a-programmatic-video-pipeline-with-remotion-and-you-should-too-jaa)
- Pipeline Python gera 108 vídeos YouTube automaticamente: imagem + Ken Burns + TTS + FFmpeg — [DEV Community / Sakshi Bansal](https://dev.to/sakshi_bansal_02300624579/how-i-built-a-python-pipeline-that-publishes-youtube-videos-automatically-108-videos-proven-1536)
- MindStudio documenta workflow Claude Code + HyperFrames + ElevenLabs para YouTube Shorts — [MindStudio Blog](https://mindstudio.ai/blog/ai-video-generation-workflow-claude-code-hyperframes)
- The Codex Reel Pipeline: normaliza clips para 9:16, face-centered crop, loudness a -16 LUFS — [Substack / Codex](https://readysetdigest.substack.com/p/the-codex-reel-pipeline)

### Inferences

- O padrão do mercado em 2026 é: LLM para roteiro + TTS + template de vídeo + encoding automático. Nenhum dos exemplos encontrados usa IA generativa de vídeo (Sora, Runway) no pipeline de produção — todos usam templates programáticos.
- Claude Code é mencionado explicitamente como orquestrador em pelo menos um pipeline documentado (MindStudio + HyperFrames).

---

## Claude Code na Orquestração de Pipelines

### Takeaway

Claude Code pode orquestrar toda a pipeline: gerar roteiros, executar comandos de TTS e FFmpeg, e coordenar o render. As skills de Remotion e HyperFrames instaladas no ambiente da ProSystem já suportam esse fluxo.

### Cited Findings

- Skill listings mostram que Claude Code pode gerar composições Remotion a partir de descrições em linguagem natural — [skills.sh](https://skills.sh/mvanhorn/clawdbot-skill-remotion-server/remotion-server)
- MindStudio documenta workflow onde Claude Code gera o script, invoca HyperFrames para animação, e coordena com ElevenLabs para áudio — [MindStudio Blog](https://mindstudio.ai/blog/ai-video-generation-workflow-claude-code-hyperframes)
- As skills instaladas no ambiente ProSystem incluem: `remotion-*` (11 skills), `hyperframes`, `motion-broll`, `motion-prosystem`, `clipify`, `shorts`, `video-use` — verificado no sistema

### Workflow com Claude Code

1. **Roteiro**: Claude gera JSON com cenas, texto, e instruções visuais
2. **TTS**: Claude executa `edge-tts` via Bash para gerar áudio + timestamps
3. **Template**: Claude escreve/adapta composição Remotion ou página GSAP usando brand tokens do caderno de marca
4. **Render**: Claude executa `npx remotion render` ou `gsap-video-export` via Bash
5. **Post**: Claude executa FFmpeg para compressão, mixing de áudio, e efeitos finais
6. **Entrega**: Claude salva o MP4 final e pode publicar via API

### Inferences

- O valor do Claude Code está na orquestração e na geração de variantes: dado um template aprovado, pode gerar dezenas de variações mudando apenas os props JSON.
- Para a ProSystem, o fluxo mais prático é: template Remotion aprovado pela Jessica → Claude gera props por ramo/campanha → render automático → FFmpeg pós-processa → publicação.

---

## Resumo de Decisões para a ProSystem

| Decisão | Recomendação |
|---------|-------------|
| Framework de vídeo | Remotion (React, props JSON, legendas) |
| Captura de animações existentes | gsap-video-export |
| TTS pt-BR | edge-tts (FranciscaNeural) |
| Timestamps/legendas | edge-tts WordBoundary + fallback Whisper |
| Encoding | FFmpeg: libx264, CRF 20, yuv420p, AAC 192k |
| Resolução | 1080x1920, 30fps |
| Loudness | -16 LUFS (loudnorm) |
| Orquestração | Claude Code + skills instaladas |
| Escala | Local até ~50 vídeos/mês, Lambda depois |
