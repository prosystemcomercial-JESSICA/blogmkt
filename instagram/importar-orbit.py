# Copia a agenda do Instagram (agenda.json) para o calendário do Orbit, SÓ na conta da ProSystem.
# Não publica nada: com `publicacao_pelo_orbit` desligado na conta, os agendados entram como "planejado".
# Quem publica continua sendo o publicar.mjs (GitHub Actions). Rodar de novo atualiza, não duplica.
#   python instagram/importar-orbit.py           mostra o que mandaria (não envia)
#   python instagram/importar-orbit.py --enviar  envia
#   --para-aprovar [fila.json]   em vez da agenda, manda instagram/para-aprovar.json (ou o .json indicado) para a fila "Para aprovar"
# Login: %USERPROFILE%\.orbit\prosystem.env (ORBIT_EMAIL, ORBIT_SENHA). Nunca imprimir a senha.
import json, sys, pathlib, urllib.request, urllib.parse

API = "https://api.orbit.advogadaleticiabarros.com.br"
RAW = "https://raw.githubusercontent.com/prosystemcomercial-JESSICA/blogmkt/main/"
AQUI = pathlib.Path(__file__).resolve().parent
ENVIAR = "--enviar" in sys.argv


def pedir(metodo, caminho, corpo=None, token=None):
    req = urllib.request.Request(API + caminho, method=metodo, data=json.dumps(corpo).encode() if corpo is not None else None,
                                 headers={"Content-Type": "application/json", "User-Agent": "blogmkt-importar/1.0",
                                          **({"Authorization": f"Bearer {token}"} if token else {})})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.loads(r.read().decode())


def area(pid):
    return "Farmácia" if "farmacia" in pid else "Padaria" if "padaria" in pid else ""


def peca(x):
    arquivos = (x.get("imagens") or []) + (x.get("midias") or [])
    url = lambda a: RAW + urllib.parse.quote(a)
    videos = [url(a) for a in arquivos if a.lower().endswith(".mp4")]
    imagens = [url(a) for a in arquivos if not a.lower().endswith(".mp4")]
    tipo = {"carrossel": "carrossel", "stories": "stories", "reels": "reels"}.get(
        x["tipo"], "frase" if x["id"].startswith("frase-") else "estatico")
    legenda = "\n\n".join(p for p in (x.get("legenda", ""), x.get("tags", "")) if p)
    titulo = (x.get("legenda") or "").split("\n")[0].strip()[:200] or x["id"]
    situacao = "publicado" if x["status"] == "publicado" else "agendado"
    return {
        "origem_id": x["id"], "tipo": tipo, "titulo": titulo, "situacao": situacao,
        "data": x["quando"][:10], "hora": x["quando"][11:16],  # horário de Brasília, como na agenda
        "legenda": legenda, "imagens": imagens, "video": videos[0] if videos else None,
        "capa": url(x["capa"]) if x.get("capa") else None, "area": area(x["id"]),
        "link_publicado": x.get("link"), "media_id": x.get("media_id"),
        "publicacao_manual": x["status"] == "manual", "de": "blogmkt: instagram/agenda.json",
    }


def para_aprovar(x):
    url = lambda a: RAW + urllib.parse.quote(a)
    return {**x, "situacao": "para_aprovar", "video": url(x["video"]), "capa": url(x["capa"]), "imagens": []}


agenda = json.loads((AQUI / "agenda.json").read_text(encoding="utf-8"))
fora = [x["id"] for x in agenda if x["status"] not in ("publicado", "agendado", "manual")]
pecas = [peca(x) for x in agenda if x["status"] in ("publicado", "agendado", "manual")]
if "--para-aprovar" in sys.argv:
    arq = next((a for a in sys.argv[1:] if a.endswith(".json")), "para-aprovar.json")  # outra fila: passe o nome do .json
    fora, pecas = [], [para_aprovar(x) for x in json.loads((AQUI / arq).read_text(encoding="utf-8"))]
assert all(p["imagens"] or p["video"] for p in pecas), "post sem mídia"
print(f"{len(pecas)} posts; fora da importação: {fora or 'nenhum'}")

if not ENVIAR:
    print(json.dumps(pecas[0], ensure_ascii=False, indent=1))
    sys.exit(0)

cred = {}
for linha in (pathlib.Path.home() / ".orbit" / "prosystem.env").read_text(encoding="utf-8").splitlines():
    if "=" in linha and not linha.lstrip().startswith("#"):
        k, v = linha.split("=", 1)
        cred[k.strip()] = v.strip().strip('"')
token = pedir("POST", "/auth/login", {"email": cred["ORBIT_EMAIL"], "password": cred["ORBIT_SENHA"]})["access_token"]
marca = pedir("GET", "/criacao/guia", token=token)["marca"]["nome"]
if marca != "ProSystem Sistemas":  # regra da Jessica: nunca gravar em outro cliente
    sys.exit(f"PAREI: o login é do cliente '{marca}', não da ProSystem.")
print("Conta conferida:", marca)

erros = 0
for i in range(0, len(pecas), 50):
    for r in pedir("POST", "/producao/importar", pecas[i:i + 50], token=token):
        if "--para-aprovar" in sys.argv:
            print(r)
        if r.get("erro"):
            erros += 1
            print("ERRO", r["origem_id"], r["erro"])
print(f"Enviados {len(pecas)}, com erro {erros}.")
