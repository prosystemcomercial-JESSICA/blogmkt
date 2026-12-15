# Copia a agenda do Instagram (agenda.json) para o calendário do Orbit, SÓ na conta da ProSystem.
# Não publica nada: com `publicacao_pelo_orbit` desligado na conta, os agendados entram como "planejado".
# Quem publica continua sendo o publicar.mjs (GitHub Actions). Rodar de novo atualiza, não duplica.
#   python instagram/importar-orbit.py           mostra o que mandaria (não envia)
#   python instagram/importar-orbit.py --enviar  envia
#   --para-aprovar [fila.json]   em vez da agenda, manda instagram/para-aprovar.json (ou o .json indicado) para a fila "Para aprovar"
#                                e guarda em orbit-ids.json o id que o Orbit deu a cada peça
#   --trazer-aprovados           o que a Jessica aprovou no Orbit (das filas para-aprovar*.json) entra na agenda.json,
#                                no dia do ramo certo (Seg/Qua/Sex Farmácia, Ter/Qui/Sáb Padaria, Dom geral; pedido de 15/12/2026)
# Login: %USERPROFILE%\.orbit\prosystem.env ou as variáveis ORBIT_EMAIL e ORBIT_SENHA. Nunca imprimir a senha.
import json, os, sys, pathlib, urllib.request, urllib.parse
from datetime import date, datetime, timedelta, timezone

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
    return {**x, "situacao": "para_aprovar", "video": url(x["video"]) if x.get("video") else None,
            "capa": url(x["capa"]) if x.get("capa") else None, "imagens": [url(a) for a in x.get("imagens", [])]}


HORA = {"estatico": "12:30", "frase": "12:30", "carrossel": "18:00", "reels": "19:30"}
VAGA = {"estatico": "imagem", "frase": "imagem", "carrossel": "carrossel", "reels": "reels"}


def ramo_do_dia(d, grade):
    if d in grade:  # grade-ramos.json guarda as exceções (datas fixas que mudam o ramo do dia)
        return grade[d]["ramo"]
    return ["farmacia", "padaria", "farmacia", "padaria", "farmacia", "padaria", "geral"][date.fromisoformat(d).weekday()]


def dia_do_ramo(quer, ramo, vaga, agenda, grade, hoje):
    """O dia pedido, se for do ramo e a vaga estiver livre; senão o dia livre mais próximo do ramo (empate: o mais cedo)."""
    ocupados = {x["quando"][:10] for x in agenda if x["tipo"] == vaga and x["status"] != "erro"}
    base = date.fromisoformat(quer)
    for aceita in (lambda d: ramo_do_dia(d, grade) == ramo, lambda d: ramo == "geral"):
        for k in range(120):
            for d in (base - timedelta(days=k), base + timedelta(days=k)):
                d = d.isoformat()
                if d > hoje and d not in ocupados and aceita(d):
                    return d
    raise SystemExit(f"Sem vaga de {vaga} para {ramo} perto de {quer}.")


assert ramo_do_dia("2026-12-15", {}) == "padaria" and ramo_do_dia("2026-12-20", {}) == "geral"
assert dia_do_ramo("2026-12-20", "padaria", "reels", [], {}, "2026-12-15") == "2026-12-19"
assert dia_do_ramo("2026-12-19", "padaria", "reels", [{"quando": "2026-12-19T19:30", "tipo": "reels", "status": "agendado"}], {}, "2026-12-15") == "2026-12-17"


agenda = json.loads((AQUI / "agenda.json").read_text(encoding="utf-8"))
TRAZER = "--trazer-aprovados" in sys.argv
fora = [x["id"] for x in agenda if x["status"] not in ("publicado", "agendado", "manual")]
pecas = [peca(x) for x in agenda if x["status"] in ("publicado", "agendado", "manual")]
if "--para-aprovar" in sys.argv:
    arq = next((a for a in sys.argv[1:] if a.endswith(".json")), "para-aprovar.json")  # outra fila: passe o nome do .json
    fora, pecas = [], [para_aprovar(x) for x in json.loads((AQUI / arq).read_text(encoding="utf-8"))]
assert all(p["imagens"] or p["video"] for p in pecas), "post sem mídia"
if not TRAZER:
    print(f"{len(pecas)} posts; fora da importação: {fora or 'nenhum'}")

if not ENVIAR and not TRAZER:
    print(json.dumps(pecas[0], ensure_ascii=False, indent=1))
    sys.exit(0)

cred = {k: os.environ[k] for k in ("ORBIT_EMAIL", "ORBIT_SENHA") if os.environ.get(k)}
arq_cred = pathlib.Path.home() / ".orbit" / "prosystem.env"
if len(cred) < 2 and arq_cred.exists():
    for linha in arq_cred.read_text(encoding="utf-8").splitlines():
        if "=" in linha and not linha.lstrip().startswith("#"):
            k, v = linha.split("=", 1)
            cred[k.strip()] = v.strip().strip('"')
token = pedir("POST", "/auth/login", {"email": cred["ORBIT_EMAIL"], "password": cred["ORBIT_SENHA"]})["access_token"]
marca = pedir("GET", "/criacao/guia", token=token)["marca"]["nome"]
if marca != "ProSystem Sistemas":  # regra da Jessica: nunca gravar em outro cliente
    sys.exit(f"PAREI: o login é do cliente '{marca}', não da ProSystem.")
print("Conta conferida:", marca)
IDS = AQUI / "orbit-ids.json"
ids = json.loads(IDS.read_text(encoding="utf-8")) if IDS.exists() else {}

if TRAZER:
    filas = {x["origem_id"]: x for f in sorted(AQUI.glob("para-aprovar*.json"))
             for x in json.loads(f.read_text(encoding="utf-8"))}
    da_peca = {v: k for k, v in ids.items() if k in filas}
    na_agenda = {x["id"] for x in agenda}
    grade = json.loads((AQUI / "grade-ramos.json").read_text(encoding="utf-8"))
    hoje = datetime.now(timezone(timedelta(hours=-3))).date().isoformat()
    dias = pedir("GET", f"/producao/editorial?inicio={hoje}&dias=92", token=token)["dias"]
    novos = []
    for p in (p for d in dias for p in d["posts"]):
        oid = da_peca.get(p.get("piece_id"))
        if not oid or oid in na_agenda:
            continue
        x = filas[oid]
        tipo = x.get("tipo", "reels")
        ramo = {"Farmácia": "farmacia", "Padaria": "padaria"}.get(x.get("area", ""), "geral")
        dia = dia_do_ramo(p["data"], ramo, VAGA.get(tipo, tipo), agenda, grade, hoje)
        quando = f"{dia}T{HORA.get(tipo, p['hora'])}:00-03:00"
        arquivos = [x["video"]] if x.get("video") else x.get("imagens", [])
        faltam = [a for a in arquivos + ([x["capa"]] if x.get("capa") else []) if not (AQUI.parent / a).exists()]
        if faltam:
            print("PULEI", oid, "faltam arquivos:", faltam)
            continue
        item = {"id": oid, "quando": quando, "tipo": VAGA.get(tipo, tipo),
                "nota": f"Aprovado no Orbit; entrou na agenda em {hoje} (dia de {ramo}).",
                "imagens": arquivos, **({"capa": x["capa"]} if x.get("capa") else {}),
                "legenda": x["legenda"], "status": "agendado"}
        agenda.append(item)
        na_agenda.add(oid)
        novos.append(item)
        print(f"NA AGENDA {quando[:16]} {ramo:8} {oid}" + ("" if dia == p["data"] else f" (no Orbit estava em {p['data']})"))
    if not novos:
        print("Nada novo aprovado no Orbit.")
        sys.exit(0)
    (AQUI / "agenda.json").write_text(json.dumps(agenda, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    pecas = [peca(x) for x in novos]  # devolve ao Orbit a data final, para o calendário bater com a agenda

erros = 0
for i in range(0, len(pecas), 50):
    for r in pedir("POST", "/producao/importar", pecas[i:i + 50], token=token):
        if "--para-aprovar" in sys.argv:
            print(r)
            if r.get("id"):
                ids[r["origem_id"]] = r["id"]
        if r.get("erro"):
            erros += 1
            print("ERRO", r["origem_id"], r["erro"])
if "--para-aprovar" in sys.argv:
    IDS.write_text(json.dumps(ids, ensure_ascii=False, indent=1, sort_keys=True) + "\n", encoding="utf-8")
print(f"Enviados {len(pecas)}, com erro {erros}.")
