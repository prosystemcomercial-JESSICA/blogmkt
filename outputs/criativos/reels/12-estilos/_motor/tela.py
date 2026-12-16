"""Prepara uma tela real do sistema para os Reels: python _motor/tela.py <origem> <nome> [--corta x0,y0,x1,y1] [--borra x0,y0,x1,y1 ...] [--largura N] [--js]
Grava _motor/obj/<nome>.png (recorte, nomes/marcas desfocados, ampliada para nitidez) e, com --js, _motor/obj/<nome>.js
(window.TELAS[nome] = data URL), que o 3D usa: textura de arquivo não abre em file://.
As coordenadas são da imagem de origem (antes do recorte)."""
import base64, io, pathlib, sys
from PIL import Image, ImageFilter

a = sys.argv[1:]
src, nome = pathlib.Path(a[0]), a[1]
op = lambda k: [a[i + 1] for i, x in enumerate(a) if x == k]
caixa = lambda s: tuple(int(v) for v in s.split(","))
im = Image.open(src).convert("RGB")
for b in op("--borra"):
    r = im.crop(caixa(b)); im.paste(r.filter(ImageFilter.GaussianBlur(max(4, r.height // 6))), caixa(b)[:2])
if op("--corta"):
    im = im.crop(caixa(op("--corta")[0]))
alvo = int(op("--largura")[0]) if op("--largura") else 1600
if im.width < alvo:
    im = im.resize((alvo, round(im.height * alvo / im.width)), Image.LANCZOS)
obj = pathlib.Path(__file__).parent / "obj"
png = obj / f"{nome}.png"
if png.exists() and "--forca" not in a:  # outros Reels usam os PNGs do obj: não sobrescrever sem pedir
    print(f"{png.name} já existe: mantido (use --forca para trocar)")
else:
    im.save(png, optimize=True)
if "--js" in a:
    W = 1600; H = round(W / 1.3125)  # proporção da tela do notebook 3D: encaixa sem esticar
    k = min(W / im.width, H / im.height); fit = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    fundo = Image.new("RGB", (W, H), (236, 239, 243)); fundo.paste(fit, ((W - fit.width) // 2, (H - fit.height) // 2))
    buf = io.BytesIO(); fundo.save(buf, "JPEG", quality=88)
    (obj / f"{nome}.js").write_text(f'window.TELAS=window.TELAS||{{}};TELAS["{nome}"]="data:image/jpeg;base64,{base64.b64encode(buf.getvalue()).decode()}";\n', encoding="utf-8")
print(nome, im.size)
