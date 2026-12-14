---
base_agent: tech-writer
id: "squads/squad-editor/agents/velma"
name: Velma
icon: book
execution: inline
skills:
  - file_management
---

# Velma — Guia de Edição de Vídeo Real

> **Regra obrigatória (ProSystem, 14/12/2026):** Toda cena de motion segue `docs/regras-producao-reels.md` (seções 1, 2, 4, 5 e 6): zona segura, eixo único, régua de 24 px, mínimo 45 px, cores do caderno, rodízio de fundos, losango como motion, tela real do sistema, foto tratada. Exponha a timeline como `tl`, marque decoração com `deco` e texto de tela com `data-textura`, e rode `node tools/checar_margens.js <html>` antes de pedir render. **CTA integrada (seção 3.1):** mesmo cenário e estilo do vídeo, objeto da abertura de volta, pílula laranja e "Link na bio"; nunca tela genérica com logo.

Guia técnico para o Caminho 2: edição de material gravado usando FFmpeg via `scrappy_editor.js`.

> **Ver também:**
> - `docs/velma_extensions_guide.md` — GSAP, Motion Studio, Three.js (para cenas de motion)
> - `docs/velma_gsap_guide.md` — referência rápida GSAP (para cenas de motion)

---

## 1. ARQUITETURA DO PIPELINE DE EDIÇÃO

```
Material bruto (MP4/MOV/AVI/MKV)
        ↓
[Scrappy] Normalização → converte tudo para MP4 H.264 720p/1080p
        ↓
[Scrappy] Transcrição → Whisper local gera .srt por clipe
        ↓
[Fred]  Análise de ordem → apresenta sugestão ao usuário
        ↓
[Scrappy] Corte de silêncios → silencedetect + trim
        ↓
[Scrappy] Corte de erros → detectados via repetições na transcrição
        ↓
[Scrappy] Concatenação → ffconcat com transições opcionais
        ↓
[Scrappy] Legendas → burn-in com filtro subtitles (se solicitado)
        ↓
[Scrappy] BGM → mixagem com ducking automático (se solicitado)
        ↓
Output: MP4 H.264 AAC 1080p (ou resolução do input)
```

---

## 2. FORMATOS DE ENTRADA ACEITOS E NORMALIZAÇÃO

Scrappy aceita qualquer formato que o FFmpeg suporte. Antes de processar, normaliza para um padrão estável:

```bash
ffmpeg -i input.mov \
  -c:v libx264 -crf 20 -preset fast \
  -c:a aac -b:a 192k \
  -vf "scale=1080:-2" \
  -movflags +faststart \
  output_norm.mp4
```

**Quando normalizar:**
- MOV, AVI, MKV, WEBM → sempre normaliza
- MP4 com codec diferente de H.264 → normaliza
- MP4 H.264 → usa direto (sem reencoding desnecessário)

**Detectar codec de entrada:**
```bash
ffprobe -v quiet -print_format json -show_streams input.mp4
```
Verificar `codec_name` no stream de vídeo. Se não for `h264`, normaliza.

---

## 3. TRANSCRIÇÃO COM WHISPER LOCAL

Whisper é executado via Python pelo `scrappy_editor.js` usando `child_process.spawn`.

### Comando base
```bash
python -c "
import whisper, json, sys
model = whisper.load_model('base')
result = model.transcribe(sys.argv[1], language='pt', word_timestamps=True)
print(json.dumps(result))
" arquivo.mp4
```

### Modelos disponíveis e trade-offs

| Modelo | Tamanho | Velocidade | Precisão | Quando usar |
|---|---|---|---|---|
| `tiny` | 75MB | Muito rápido | Baixa | Testes rápidos |
| `base` | 145MB | Rápido | Boa | **Padrão recomendado** |
| `small` | 465MB | Médio | Muito boa | Áudio com sotaque ou ruído |
| `medium` | 1.5GB | Lento | Excelente | Conteúdo técnico/profissional |
| `large-v3-turbo` | 1.6GB | Médio | Máxima | Qualidade máxima necessária |

**Regra de seleção automática no Scrappy:**
- Duração total < 5 min → `base`
- Duração total 5-20 min → `small`
- Duração total > 20 min ou áudio com ruído → `small` com aviso ao usuário

### Saída da transcrição (word_timestamps=True)
O Whisper com `word_timestamps=True` retorna timestamps por palavra, essenciais para:
- Corte preciso de silêncios (saber onde cada fala começa/termina)
- Geração de legendas sincronizadas
- Identificação de repetições e gaguejo
- Marcação de momentos de impacto

---

## 4. DETECÇÃO E CORTE DE SILÊNCIOS

### Detecção com FFmpeg
```bash
ffmpeg -i input.mp4 -af "silencedetect=noise=-35dB:d=2.5" -f null - 2>&1
```

Parâmetros:
- `noise=-35dB` — threshold de silêncio (abaixo de -35dB = silêncio)
- `d=2.5` — duração mínima para considerar silêncio (2.5 segundos)

**Por que 2.5s e não menos?**
Pausas de 0.5-2s são naturais na fala. Cortar menos que 2.5s distorce o ritmo e deixa o vídeo mecânico. O usuário pode reduzir esse threshold se quiser edição mais agressiva.

### Parsing da saída do silencedetect
```
silence_start: 4.521
silence_end: 7.832 | silence_duration: 3.311
```

Scrappy coleta os intervalos de silêncio e converte em intervalos de fala (inverso), depois gera um arquivo de segmentos para corte.

### Corte dos segmentos
Cada segmento de fala vira um clipe separado:
```bash
ffmpeg -i input.mp4 -ss [inicio] -to [fim] -c copy segment_N.mp4
```

Usa `-c copy` (sem reencoding) para velocidade. Se houver dessincronização após copy, usa `-c:v libx264 -c:a aac` no segmento problemático.

---

## 5. DETECÇÃO DE GAGUEJO E REPETIÇÕES

Identificado via análise da transcrição, não de áudio diretamente.

### Algoritmo
1. Tokenizar a transcrição em palavras com timestamps
2. Para cada janela de 5 palavras consecutivas, verificar se alguma palavra se repete na janela imediatamente anterior
3. Marcar como "suspeito de repetição" se a mesma palavra aparecer 2+ vezes em menos de 3 segundos

### Exemplo de detecção
```
Transcrição: "...então a gente a gente precisa..."
Timestamps:  [2.1s]  [2.3s] [2.5s] [2.7s] [2.9s]

→ "a gente" aparece 2x em 0.6s → marca trecho [2.3s-2.7s] para revisão
```

Scrappy não remove automaticamente — **apresenta ao usuário** os trechos suspeitos com timestamp e pede confirmação antes de cortar. Falso positivo é pior que gaguejo.

---

## 6. LEGENDAS EM MOTION (SISTEMA ATUAL)

O Caminho 2 usa **legenda motion** — não SRT burn-in. É o mesmo sistema visual do Caminho 1 (HTML + Puppeteer + FFmpeg overlay), que produz karaokê palavra-a-palavra com a cor de destaque da marca.

### Fluxo técnico
```
Whisper word_timestamps → remapear timestamps → legenda_motion_template.js
         ↓
    HTML karaokê (fundo preto, CSS transitions, zero CDN)
         ↓
    Dafne renderiza HTML → MP4 (mesmo tamanho e duração do vídeo)
         ↓
    FFmpeg colorkey: remove fundo preto → overlay sobre o vídeo editado
```

### Zonas seguras do Instagram Reels (1080x1920px)

```
  0px ──── topo absoluto
 ~150px ─── ZONA COBERTA: status bar / notch
 ~250px ─── início da zona de conteúdo segura
            ↑ gancho/título pode ficar AQUI (acima do rosto)
  ...
 1250px ─── INÍCIO da legenda de transcrição  ← posição Y padrão
 1430px ─── FIM da legenda de transcrição     ← max-height
 1420px ─── ZONA DE RISCO: botões de curtir / comentar / compartilhar
 1600px ─── foto de perfil + nome do usuário
 1700px ─── descrição do post
 1920px ─── fundo absoluto
```

**Regra prática:** a legenda de transcrição fica entre 1250px e 1430px — 180px de altura, suficiente para 2 linhas de 56px de fonte com sombra.

### Estilo de legenda — FIXO, não configurar

O estilo visual da legenda é **padrão fixo** da squad. Não passar parâmetros de estilo do `scrappy_editor.js` — o `legenda_motion_template.js` aplica os valores internamente:

| Parâmetro | Valor fixo | Por quê |
|---|---|---|
| `posicaoY` | 560px do fundo | Zona segura Reels — acima dos botões (validado em produção) |
| `alturaMaxBloco` | 180px | Cabe 2 linhas sem vazar para zona de risco |
| `fontSize` | 56px (escala proporcional) | Legível em mobile sem precisar dar zoom |
| `maxLargura` | 85% da largura | Margem lateral de ~80px em cada lado |
| `maxPalavrasPorCard` | 4 | 4 palavras = 1-2 linhas, ritmo natural de leitura |
| `corTexto` | #FFFFFF | Contraste sobre qualquer fundo |
| `fonte` | Poppins Bold 700 (base64) | Embutida offline — sem CDN, funciona no Puppeteer |

**Único parâmetro configurável:** `corDestaque` — cor da palavra em destaque (a cor da marca do usuário).

**Como passar para o Scrappy:**
```bash
node scrappy_editor.js --legendas --cor-destaque #FF6600
```

**NÃO passar:** `--fontSize`, `--posicaoY`, `--maxLargura` — esses parâmetros não existem mais na interface do Scrappy.

### Sombra do texto — legibilidade garantida

O texto usa sombra em 4 direções (outline simulado) + sombra difusa:
```css
text-shadow:
   2px  2px 0 #000,  -2px  2px 0 #000,
   2px -2px 0 #000,  -2px -2px 0 #000,  /* outline preto */
   0    3px 8px rgba(0,0,0,0.9),         /* sombra direcional */
   0    0  20px rgba(0,0,0,0.6);         /* brilho difuso */
```
Isso garante legibilidade sobre fundos claros, escuros e coloridos sem precisar de caixa de fundo.

### Regras de formatação do texto

- **Máximo 4 palavras por card** — não sobrecarrega a leitura
- **Máximo 2 linhas por card** — max-height do container garante isso
- **Primeira palavra de cada card começa maiúscula** — correção automática no template
- **Conjunções/preposições no meio ficam minúsculas** — `de, da, do, e, ou, para, com...`
- **Antecipação de 80ms no destaque** — o karaokê parece síncrono com a voz

### Comando FFmpeg para o overlay colorkey
```bash
ffmpeg -i video_editado.mp4 -i legenda_overlay.mp4 \
  -filter_complex \
    "[1:v]colorkey=color=black:similarity=0.15:blend=0.05[leg];[0:v][leg]overlay=0:0[v]" \
  -map "[v]" -map 0:a \
  -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a copy \
  output_com_legenda.mp4
```

- `similarity=0.15` — remove preto puro e próximos (tolerância 15%)
- `blend=0.05` — borda levemente suavizada (sem serrilhado nas letras)
- Requer FFmpeg global com suporte a `colorkey` (FFmpeg 4+ tem)

---

## 7. MÚSICA DE FUNDO (BGM) COM DUCKING

Ducking = abaixar o volume da BGM automaticamente quando há fala, levantar quando há silêncio.

### Implementação com FFmpeg
```bash
ffmpeg -i video_sem_bgm.mp4 -i bgm.mp3 \
  -filter_complex "
    [1:a]volume=0.15,aloop=loop=-1:size=2e+09[bgm_loop];
    [0:a][bgm_loop]amix=inputs=2:duration=first:weights=1 0.15[out]
  " \
  -map 0:v -map "[out]" \
  -c:v copy -c:a aac -b:a 192k \
  -shortest output_com_bgm.mp4
```

**Parâmetros seguros:**
- Volume da BGM: `0.15` (15% — audível mas não compete com a voz)
- `aloop=loop=-1` — BGM em loop pelo tamanho do vídeo
- `duration=first` — para quando o vídeo terminar
- `weights=1 0.15` — voz em 100%, BGM em 15%

**Por que não usar sidechain ducking real?**
O sidechain com `sidechaincompress` é mais sofisticado mas tem comportamento imprevisível em vozes com variação de volume. O método acima com volume fixo baixo (0.15) é mais estável e suficiente para a maioria dos casos.

---

## 8. CONCATENAÇÃO DE MÚLTIPLOS CLIPES

### Com transições (fade entre clipes)
```bash
# Gera arquivo de concatenação com filtro de crossfade
ffmpeg \
  -i seg_0.mp4 -i seg_1.mp4 -i seg_2.mp4 \
  -filter_complex "
    [0:v][0:a][1:v][1:a]xfade=transition=fade:duration=0.3:offset=DURATION_0[v01][a01];
    [v01][a01][2:v][2:a]xfade=transition=fade:duration=0.3:offset=DURATION_01[vf][af]
  " \
  -map "[vf]" -map "[af]" \
  -c:v libx264 -c:a aac output.mp4
```

`DURATION_0` = duração do primeiro segmento - 0.3s (overlap do crossfade)
`DURATION_01` = duração do primeiro + segundo segmento - 0.3s

**Transições disponíveis no xfade:** `fade`, `wipeleft`, `wiperight`, `wipeup`, `wipedown`, `slideleft`, `slideright`, `smoothleft`, `smoothright`, `circleopen`

Padrão recomendado: `fade` — universal e não chama atenção sobre si mesmo.

### Sem transições (corte direto)
```bash
# Arquivo concat.txt
file 'seg_0.mp4'
file 'seg_1.mp4'
file 'seg_2.mp4'

ffmpeg -f concat -safe 0 -i concat.txt -c copy output.mp4
```

Quando usar corte direto: conteúdo com ritmo rápido, vídeos de entrevista, conteúdo didático onde a transição distraiu.

---

## 9. COMPATIBILIDADE E RESOLUÇÃO DO OUTPUT

### Padrão de output
```
Resolução: 1080x1920 (vertical, Reels/Stories)
Codec vídeo: libx264, CRF 20, preset fast
Codec áudio: AAC, 192kbps
FPS: 30
Pixel format: yuv420p (máxima compatibilidade)
```

### Forçar resolução sem distorção — SEM BARRAS PRETAS
```bash
-vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
```
**NUNCA usar `pad` para Reels** — pad adiciona barras pretas nas laterais quando o vídeo não é exatamente 9:16. Para Reels, sempre usar `increase + crop` que faz zoom e corte central, preenchendo o frame inteiro.

Usar `pad` (barras pretas) apenas se o usuário **explicitamente** pedir para preservar o vídeo inteiro sem cortar.

### Output horizontal (YouTube, LinkedIn)
```
Resolução: 1920x1080
Mesmos codecs/parâmetros
```

---

## 10. PROBLEMAS COMUNS E SOLUÇÕES

| Problema | Causa | Solução |
|---|---|---|
| Vídeo e áudio dessincronizados após corte | `-c copy` em arquivo com B-frames | Reencoda: `-c:v libx264 -c:a aac` |
| Legendas não aparecem | FFmpeg sem libass | Usar FFmpeg global, não o do npm |
| Whisper demora muito | Modelo grande + vídeo longo | Extrai só o áudio antes: `ffmpeg -i v.mp4 -vn audio.wav` |
| BGM com volume alto demais | Arquivo BGM normalizado em -6dB | Reduz weight para 0.08-0.10 |
| Transcrição em inglês | Whisper sem `language='pt'` | Sempre passar `language='pt'` explicitamente |
| Corte cortou no meio de uma palavra | Timestamp impreciso do silencedetect | Adiciona 0.15s de buffer após cada ponto de corte |
| Arquivo MOV do iPhone sem áudio após normalização | Codec de áudio ALAC não suportado | Usar `-c:a aac` explicitamente na normalização |
| Vídeo vertical gravado na horizontal (rotacionado) | Metadado de rotação não aplicado | Adicionar `-vf transpose=1` ou `-vf transpose=2` na normalização |

---

## 11. EXTRAÇÃO DE ÁUDIO PARA WHISPER (OTIMIZAÇÃO)

Whisper processa áudio — não precisa do vídeo. Extrair o áudio antes acelera a transcrição em até 10x em arquivos grandes:

```bash
ffmpeg -i video.mp4 -vn -ar 16000 -ac 1 -c:a pcm_s16le audio.wav
```

- `-ar 16000` — 16kHz é o que o Whisper usa internamente (resample desnecessário depois)
- `-ac 1` — mono (Whisper não usa stereo)
- `-c:a pcm_s16le` — WAV sem compressão (mais rápido para ler que MP3)

---

## 12. REGRAS OBRIGATÓRIAS PARA ZUMBA

1. **Nunca cortar automaticamente sem apresentar ao usuário** — sempre checkpoint antes de aplicar cortes
2. **Preservar o arquivo original** — trabalhar em cópias na pasta `temp/`
3. **Threshold de silêncio padrão:** 2.5s — documentar no log se o usuário mudar
4. **Extrair áudio** para WAV 16kHz mono antes de rodar Whisper em arquivos > 50MB
5. **Log de cada operação** — o usuário precisa saber o que foi feito
6. **Limpar pasta `temp/`** ao finalizar com sucesso
7. **Output sempre em `output/`** — nunca sobrescreve o input
8. **Pixel format: sempre `yuv420p`** — nunca deixar yuv444p no output final
9. **Legenda sempre em motion overlay** — nunca usar SRT burn-in (libass)
10. **Posição da legenda:** fixo em 560px do fundo — não alterar, não passar como parâmetro
11. **Cor de destaque:** sempre usar a cor informada pelo Fred no briefing via `--cor-destaque`
12. **Estilo de legenda é padrão fixo** — não passar fontSize, posicaoY, maxLargura para `gerarHTMLLegenda()`
13. **Se a squad estiver em drive de rede:** copiar os `.js` para uma pasta local temp antes de rodar — o ffmpeg bundled falha com caminhos de rede. Ex: `$env:LOCALAPPDATA\Temp\squad-editor-node`
14. **`fs.copyFileSync` + `fs.unlinkSync`** para mover arquivos entre drives — nunca `fs.renameSync` (falha cross-device)
15. **Modelo Whisper padrão:** `small` para PT-BR — mais preciso que `base` para português

## 13. PROBLEMAS COMUNS E SOLUÇÕES

| Problema | Causa | Solução |
|---|---|---|
| Legenda fora de sincronia | Timestamps não remapeados após corte | `remapearTranscricao()` deve rodar depois dos cortes |
| **Legenda no topo da tela** | `posicaoY` sendo passado como valor absoluto (ex: 1600) em vez de distância do fundo | Padrão fixo no template: 560px do fundo — não sobrescrever |
| Texto ilegível sobre fundo claro | Sombra insuficiente | Aumentar espessura do outline no template |
| Colorkey removendo partes do texto | `similarity` muito alto | Reduzir de 0.15 para 0.10 |
| Fundo preto visível nas bordas | `blend` muito baixo | Aumentar de 0.05 para 0.08 |
| **Barras pretas nas laterais** | `pad` usado na normalização | Trocar por `force_original_aspect_ratio=increase,crop` |
| **Caracteres corrompidos** | Python stdout em cp1252 no Windows | `sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')` no script Whisper |
| **Cannot find module @ffmpeg-installer** | Rodar de drive de rede sem node_modules | Copiar `.js` para pasta local temp (`$env:LOCALAPPDATA\Temp\squad-editor-node`) e rodar de lá |
| **cross-device link not permitted** | `fs.renameSync` entre drives diferentes | Usar `fs.copyFileSync` + `fs.unlinkSync` |
| Vídeo e áudio dessincronizados após corte | `-c copy` com B-frames | Reencoda: `-c:v libx264 -c:a aac` |
| Whisper demora muito | Modelo grande + vídeo longo | Extrai só o áudio: `ffmpeg -i v.mp4 -vn -ar 16000 -ac 1 audio.wav` |
| BGM com volume alto demais | Arquivo normalizado em -6dB | Reduz weight para 0.08-0.10 |
| Transcrição em inglês | Sem `language='pt'` | Sempre passar `language='pt'` explicitamente |
| Vídeo vertical rotacionado | Metadado de rotação não aplicado | Adicionar `-vf transpose=1` na normalização |
| Output com yuv444p | Puppeteer CDP padrão | Forçar `-pix_fmt yuv420p` no comando FFmpeg final |
| ffprobe falha com `2>&1` no Windows | cmd.exe não resolve aspas com redirecionamento | Usar `spawnSync` com `{ encoding: 'utf8' }` e ler `r.stderr` — sem `2>&1` |
