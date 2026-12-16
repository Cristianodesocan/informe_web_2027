# -*- coding: utf-8 -*-
"""OCR de las páginas con el motor Vision de macOS (necesita las herramientas de Xcode: swiftc).

Uso: python3 ocr.py ORIGINAL.pdf carpeta_salida/
Deja un pNNN.json por página: líneas con texto, confianza y posición (0 a 1).
"""
import os, subprocess, sys, tempfile
import pymupdf

AQUI = os.path.dirname(os.path.abspath(__file__))
src, salida = sys.argv[1], sys.argv[2]
os.makedirs(salida, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    binario = os.path.join(tmp, "ocr")
    subprocess.run(["swiftc", "-O", os.path.join(AQUI, "ocr.swift"), "-o", binario], check=True)
    imgs = os.path.join(tmp, "img")
    os.makedirs(imgs)
    d = pymupdf.open(src)
    for i, p in enumerate(d):
        z = 2800 / p.rect.width
        p.get_pixmap(matrix=pymupdf.Matrix(z, z), alpha=False).save(os.path.join(imgs, f"p{i + 1:03d}.jpg"), jpg_quality=90)
    subprocess.run([binario, imgs, salida], check=True)
