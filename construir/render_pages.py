# -*- coding: utf-8 -*-
"""Pasa cada página de un PDF a WebP en tres tamaños (grande, medio y miniatura).

Uso: python3 render_pages.py ORIGINAL.pdf carpeta_salida [prefijo] [ancho_grande,ancho_medio,ancho_mini]

  informe:     python3 render_pages.py INFORME.pdf ../1-subir-a-wordpress hc27 2000,1000,320
  suplemento:  python3 render_pages.py Libreto.pdf ../1-subir-a-wordpress hc27s 1500,800,240

Deja prefijo-pNN.webp, prefijo-pNN-m.webp y prefijo-pNN-t.webp.
"""
import os, sys
import pymupdf as fitz
from PIL import Image

src, outdir = sys.argv[1], sys.argv[2]
prefijo = sys.argv[3] if len(sys.argv) > 3 else "hc27"
anchos = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else "2000,1000,320").split(",")]
CALIDAD = {"": 74, "m": 72, "t": 62}
os.makedirs(outdir, exist_ok=True)
d = fitz.open(src)
tot = {"": 0, "m": 0, "t": 0}
for i, p in enumerate(d):
    n = f"{i + 1:02d}"
    zoom = anchos[0] / p.rect.width
    pix = p.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    alto = round(anchos[0] * p.rect.height / p.rect.width)
    im = im.resize((anchos[0], alto), Image.LANCZOS)
    for tipo, ancho in zip(("", "m", "t"), anchos):
        img = im if ancho == anchos[0] else im.resize((ancho, round(ancho * alto / anchos[0])), Image.LANCZOS)
        nombre = f"{prefijo}-p{n}{'-' + tipo if tipo else ''}.webp"
        ruta = os.path.join(outdir, nombre)
        img.save(ruta, "WEBP", quality=CALIDAD[tipo], method=6)
        tot[tipo] += os.path.getsize(ruta)
print(prefijo, d.page_count, "páginas:", {k or "grande": round(v / 1e6, 2) for k, v in tot.items()}, "MB", im.size)
