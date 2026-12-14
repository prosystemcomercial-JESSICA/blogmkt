"""
Gera narração em pt-BR usando edge-tts para o squad-editor.

Uso:
  python narrar.py <roteiro.txt> [saida.mp3] [--voz pt-BR-AntonioNeural]

O roteiro.txt tem uma frase por linha (cada linha = uma cena).
Linhas vazias e comentários (#) são ignorados.

Saída:
  - <saida.mp3>        — áudio completo concatenado
  - <saida>_timestamps.json — início/fim de cada frase em segundos
"""
from __future__ import annotations
import asyncio, json, sys, os, subprocess, tempfile, glob

VOICE_DEFAULT = "pt-BR-AntonioNeural"
RATE = "+10%"
PITCH = "+0Hz"


async def gerar_cena(texto: str, path: str, voz: str) -> float:
    import edge_tts
    comm = edge_tts.Communicate(texto, voz, rate=RATE, pitch=PITCH)
    await comm.save(path)
    dur = get_duration(path)
    return dur


def get_duration(path: str) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "quiet", "-show_entries", "format=duration",
         "-of", "csv=p=0", path],
        capture_output=True, text=True
    )
    return float(r.stdout.strip()) if r.stdout.strip() else 0.0


def concat_mp3(parts: list[str], out: str):
    list_file = out + ".list.txt"
    with open(list_file, "w", encoding="utf-8") as f:
        for p in parts:
            f.write(f"file '{p}'\n")
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", list_file,
         "-c", "copy", out],
        capture_output=True
    )
    os.remove(list_file)


async def main():
    roteiro_path = sys.argv[1]
    saida = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else "narration.mp3"
    voz = VOICE_DEFAULT
    for i, a in enumerate(sys.argv):
        if a == "--voz" and i + 1 < len(sys.argv):
            voz = sys.argv[i + 1]

    with open(roteiro_path, "r", encoding="utf-8") as f:
        linhas = [l.strip() for l in f if l.strip() and not l.strip().startswith("#")]

    if not linhas:
        print("Roteiro vazio.")
        sys.exit(1)

    tmpdir = tempfile.mkdtemp(prefix="narrar_")
    parts = []
    timestamps = []
    offset = 0.0

    for i, frase in enumerate(linhas):
        part_path = os.path.join(tmpdir, f"cena_{i:03d}.mp3")
        print(f"[{i+1}/{len(linhas)}] {frase[:60]}...")
        dur = await gerar_cena(frase, part_path, voz)
        timestamps.append({"cena": i + 1, "texto": frase, "inicio": round(offset, 2), "fim": round(offset + dur, 2)})
        offset += dur
        parts.append(part_path)

    concat_mp3(parts, saida)

    ts_path = saida.rsplit(".", 1)[0] + "_timestamps.json"
    with open(ts_path, "w", encoding="utf-8") as f:
        json.dump(timestamps, f, ensure_ascii=False, indent=2)

    for p in parts:
        os.remove(p)
    os.rmdir(tmpdir)

    print(f"\nNarração: {saida} ({offset:.1f}s)")
    print(f"Timestamps: {ts_path}")


if __name__ == "__main__":
    asyncio.run(main())
