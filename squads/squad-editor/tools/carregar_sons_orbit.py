"""Carrega a biblioteca de vozes e efeitos da ProSystem no Orbit (tela Vozes e efeitos). Pode rodar de novo: atualiza.
Efeitos: sfx/biblioteca.json (só os liberados para a marca, todos CC0). Vozes: amostras de outputs/criativos/reels/amostras-voz.
Uso: python squads/squad-editor/tools/carregar_sons_orbit.py"""
import asyncio, json, os
from pathlib import Path

os.environ["ORBIT_CREDENCIAIS"] = str(Path.home() / ".orbit" / "prosystem.env")
from orbit_mcp.cliente import OrbitCliente

RAIZ = Path(__file__).resolve().parents[3]
SFX = RAIZ / "squads" / "squad-editor" / "sfx"
AMOSTRAS = RAIZ / "outputs" / "criativos" / "reels" / "amostras-voz"
VOZES = [("antonio", "Antonio", "AntonioNeural", "Voz masculina. Padrão dos Reels já prontos e 1ª do rodízio."),
         ("thalita", "Thalita", "ThalitaMultilingualNeural", "Voz feminina, a mais natural. 2ª do rodízio."),
         ("francisca", "Francisca", "FranciscaNeural", "Voz feminina. 3ª do rodízio.")]


async def main():
    c = OrbitCliente.do_ambiente()
    conta = (await c.marca())["cliente"]
    assert "prosystem" in conta["slug"].lower(), f"login de outra conta: {conta['slug']}"
    for codigo, nome, arquivo, uso in VOZES:
        await c.salvar_som(codigo, {"tipo": "voz", "nome": nome, "categoria": "Voz", "quando_usar": uso,
                                    "credito": f"edge-tts, pt-BR-{arquivo}, ritmo +10%", "licenca": "", "fonte": ""},
                           str(AMOSTRAS / f"{arquivo}.mp3"))
    for e in json.loads((SFX / "biblioteca.json").read_text(encoding="utf-8")):
        await c.salvar_som(e["codigo"], {k: v for k, v in e.items() if k != "codigo"}, str(SFX / e["codigo"]))
    lista = await c.sons()
    print(conta["nome"], len(lista), "sons;", sum(s["tem_audio"] for s in lista), "com áudio")

asyncio.run(main())
