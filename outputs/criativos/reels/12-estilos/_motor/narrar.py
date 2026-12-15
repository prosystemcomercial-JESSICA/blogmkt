"""Narração com o tempo de cada palavra: python _motor/narrar.py <pasta do reels>...
Lê roteiro.txt (uma frase por linha) e grava narracao.mp3 + tempos.js (window.FALA), que o kit.js usa para
fazer cada palavra entrar na tela junto com a voz.
A voz vem de voz.txt na pasta (Antonio, Francisca ou Thalita); sem ele, Antonio, como nos vídeos já feitos."""
import asyncio, json, pathlib, subprocess, sys, tempfile
import edge_tts

PAUSA, RITMO = 0.30, "+10%"
VOZES = {"antonio": "pt-BR-AntonioNeural", "francisca": "pt-BR-FranciscaNeural", "thalita": "pt-BR-ThalitaMultilingualNeural"}

def voz_de(p):
    arq = p / "voz.txt"
    nome = arq.read_text(encoding="utf-8").strip().lower() if arq.exists() else "antonio"
    assert nome in VOZES, f"{arq}: use antonio, francisca ou thalita"
    return VOZES[nome]

async def frase(txt, arq, voz):
    c, pal = edge_tts.Communicate(txt, voz, rate=RITMO, boundary="WordBoundary"), []
    with open(arq, "wb") as f:
        async for x in c.stream():
            if x["type"] == "audio": f.write(x["data"])
            elif x["type"] == "WordBoundary": pal.append([x["text"], x["offset"] / 1e7, (x["offset"] + x["duration"]) / 1e7])
    return pal

async def um(pasta):
    p, t, linhas, entradas = pathlib.Path(pasta), 0.0, [], []
    voz = voz_de(p)
    with tempfile.TemporaryDirectory() as tmp:
        for i, txt in enumerate(l.strip() for l in (p / "roteiro.txt").read_text(encoding="utf-8").splitlines() if l.strip()):
            mp3 = f"{tmp}/{i}.mp3"; pal = await frase(txt, mp3, voz)
            ini, fim = max(0, pal[0][1] - .04), pal[-1][2] + PAUSA  # corta o silêncio que a voz deixa no começo e no fim
            wav = f"{tmp}/{i}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", f"atrim={ini}:{fim},asetpts=N/SR/TB,apad=whole_dur={fim-ini}", "-ar", "48000", wav], check=True)
            linhas.append({"t": round(t, 3), "txt": txt, "p": [[w, round(a - ini + t, 3), round(b - ini + t, 3)] for w, a, b in pal]})
            t += fim - ini; entradas += ["-i", wav]
        n = len(linhas)
        subprocess.run(["ffmpeg", "-v", "error", "-y", *entradas, "-filter_complex", "".join(f"[{i}:a]" for i in range(n)) + f"concat=n={n}:v=0:a=1", "-b:a", "192k", str(p / "narracao.mp3")], check=True)
    (p / "tempos.js").write_text("window.FALA=" + json.dumps(linhas, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(p.name, voz, round(t, 1), "s", [l["t"] for l in linhas])

for d in sys.argv[1:]: asyncio.run(um(d))
