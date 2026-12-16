# -*- coding: utf-8 -*-
"""PDF de descarga ligero y con texto buscable.

Uso: python3 pdf_ligero.py ORIGINAL.pdf carpeta_ocr/ SALIDA.pdf

El PDF de Canva son 112 imágenes a 300 ppp (380 MB) sin texto. Este script
pone cada página a 1.600 px en JPEG y le añade debajo, invisible, el texto
del OCR en su sitio: así el PDF se puede buscar, copiar y leer con lector de
pantalla. También le pone el idioma (es-ES) y los metadatos.
"""
import io, json, os, sys
import pymupdf
from PIL import Image

ANCHO, CALIDAD = 1600, 65
FUENTE = "/System/Library/Fonts/Supplemental/Arial.ttf"

src, ocr, salida = sys.argv[1], sys.argv[2], sys.argv[3]
d = pymupdf.open(src)
nd = pymupdf.open()
medidor = pymupdf.Font(fontfile=FUENTE)
for i, p in enumerate(d):
    W, H = p.rect.width, p.rect.height
    pix = p.get_pixmap(matrix=pymupdf.Matrix(ANCHO / W, ANCHO / W), alpha=False)
    im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    b = io.BytesIO()
    im.save(b, "JPEG", quality=CALIDAD, optimize=True, progressive=True)
    np_ = nd.new_page(width=W, height=H)
    np_.insert_image(np_.rect, stream=b.getvalue())
    np_.insert_font(fontname="F0", fontfile=FUENTE)
    ruta = os.path.join(ocr, f"p{i + 1:03d}.json")
    for l in (json.load(open(ruta, encoding="utf-8")) if os.path.exists(ruta) else []):
        if l["c"] < 0.4 or not l["t"].strip():
            continue
        r = pymupdf.Rect(l["x"] * W, l["y"] * H, (l["x"] + l["w"]) * W, (l["y"] + l["h"]) * H)
        fs = max(r.height * 0.9, 1)
        largo = medidor.text_length(l["t"], fontsize=fs)
        if largo <= 0:
            continue
        pt = pymupdf.Point(r.x0, r.y1 - r.height * 0.18)
        np_.insert_text(pt, l["t"], fontsize=fs, fontname="F0", render_mode=3,
                        morph=(pt, pymupdf.Matrix(r.width / largo, 1)))
nd.set_metadata({"title": "HOLA? CANARIAS · Informe de Presupuestos 2027", "author": "ODESOCAN",
                 "subject": "Análisis de los Presupuestos Generales de la Comunidad Autónoma de Canarias para 2027",
                 "keywords": "presupuestos, Canarias, 2027, derechos sociales, ODESOCAN",
                 "creator": "Canva", "producer": "ODESOCAN (PyMuPDF)"})
nd.xref_set_key(nd.pdf_catalog(), "Lang", "(es-ES)")
nd.subset_fonts()
nd.save(salida, garbage=4, deflate=True)
print(f"{salida}: {nd.page_count} páginas, {os.path.getsize(salida) / 1e6:.1f} MB")
