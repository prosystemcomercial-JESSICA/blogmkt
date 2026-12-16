# Gera o animacao.html de um Reels da Cidade em Miniatura no roteiro-padrão (Z.padrao) a partir de um dicionário.
# Uso: from gera_cidade import gera; gera(pasta, dict)
import json, pathlib
def gera(pasta, c):
    telas = sorted({n for _, n in c["telas"]})
    scripts = "".join(f'<script src="../_motor/obj/{n}.js"></script>' for n in telas)
    tl = ", ".join(f"[{'0' if l == 0 else f'L({l})'}, '{n}']" for l, n in c["telas"])
    cont = []
    for op in c.get("cont_ops", []):
        if op[0] == "sobe": cont.append(f"Z.sobe({op[1]}, {op[2]}, w({op[3]}, '{op[4]}') - .1, .9, 4);")
        else: cont.append(f"Z.troca(L({op[1]}) + .05, {json.dumps(op[2], ensure_ascii=False)}, {json.dumps(op[3], ensure_ascii=False)});")
    extra = c.get("extra", "")
    html = f'''<!DOCTYPE html>
<!-- Intenção: {c["intencao"]}
     Estilo: Cidade em Miniatura (ref. @lucassena, DedXqrUxsBU), motor _motor/cidade.js, roteiro-padrão (Z.padrao).
     Telas reais no notebook: {", ".join(telas)}. Contadores ilustrativos. -->
<html lang="pt-BR"><head><meta charset="utf-8"><title>Reels: cidade em miniatura, {c["titulo"]}</title>
<link rel="stylesheet" href="../_motor/kit.css"><link rel="stylesheet" href="../_motor/cidade.css">
</head><body>
<script src="tempos.js"></script><script src="../_motor/gsap.min.js"></script><script src="../_motor/kit.js"></script>
<script>var exports = {{}};</script><script src="../_motor/three.cjs.js"></script>
{scripts}
<script src="../_motor/cidade.js"></script>
<script>
const {{ w, linha: L }} = K;
const Z = cidade({{ ramo: '{c["ramo"]}', placa: '{c["placa"]}', abas: {json.dumps(c["abas"], ensure_ascii=False)}, ini: () => [L(2), L(3), L(4)],
  cont: {json.dumps(c["cont"], ensure_ascii=False)}, ultima: 4, multidao: 36, semente: {c.get("semente", 11)},{(" cartaz: " + json.dumps(c["cartaz"], ensure_ascii=False) + ",") if c.get("cartaz") else ""}
  telas: [{tl}] }});
{extra}
K.inicia(() => {{
  Z.padrao({{ clientes: {c.get("clientes", 6)}, zoom: {json.dumps(c.get("zoom", []))}, cta: {json.dumps(c["cta"], ensure_ascii=False)},
    notas: {json.dumps(c["notas"], ensure_ascii=False)},
    cont: () => {{ {" ".join(cont)} }} }});
  Z.quadro();
}});
</script></body></html>
'''
    pathlib.Path(pasta, "animacao.html").write_text(html, encoding="utf-8")
