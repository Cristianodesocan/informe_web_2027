# -*- coding: utf-8 -*-
"""Saca los datos de las 26 fichas del Suplemento «Grandes tenedores».

Uso: python3 suplemento_fichas.py "Libreto Grandes Tenedores.pdf" suplemento-fichas.json

Las fichas (págs. 2 a 27) comparten plantilla: número, nombre, grupo, patrimonio
monetario, inmuebles, viviendas, salario, equivalencia en SMI y trayectoria. Se
leen de la capa de texto del PDF (no hay OCR), así que las cifras son las que
puso quien maquetó. La trayectoria separa fechas y cargo (negrita) de la
institución (cursiva). Después de generarlo, conviene repasar el JSON contra las
páginas: lo que se corrija a mano se conserva si no se vuelve a ejecutar.
"""
import json, re, sys
import pymupdf

PRIMERA, ULTIMA = 2, 27
LINEA = 295          # eje x de la línea de tiempo: a su izquierda y a su derecha van las entradas
COL_DCHA = 190       # a partir de aquí empieza la columna de la trayectoria


def palabras(p):
    vistas = []
    for w in p.get_text("words", sort=False):
        if any(k[4] == w[4] and abs(k[0] - w[0]) < 3 and abs(k[1] - w[1]) < 3 for k in vistas):
            continue
        vistas.append(w)
    return vistas


def trozos(p):
    """Spans de texto sin las copias que Canva superpone."""
    vistos = []
    for b in p.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            for s in l["spans"]:
                t = s["text"].strip()
                if not t:
                    continue
                x, y = s["bbox"][0], s["bbox"][1]
                if any(v["t"] == t and abs(v["x"] - x) < 3 and abs(v["y"] - y) < 3 for v in vistos):
                    continue
                vistos.append({"t": t, "x": x, "y": y, "negrita": "Bold" in s["font"] or bool(s["flags"] & 16),
                               "cursiva": "Italic" in s["font"] or bool(s["flags"] & 2)})
    return vistos


def es_fecha(t):
    return bool(re.match(r"\d{4}", t)) or t.startswith(("Sin fecha", "Actualidad", "específica"))


def fechas(tokens):
    salida = ""
    for t in tokens:
        t = re.sub(r"\s*-\s*", "-", t.strip())
        if not salida:
            salida = t
        elif salida.endswith("-"):
            salida += t
        elif t.startswith("específica"):
            salida += " " + t
        else:
            salida += ", " + t
    return salida


def trayectoria(p):
    ts = [t for t in trozos(p) if t["x"] >= COL_DCHA and 290 <= t["y"] < 545 and t["t"] != "Trayectoria"
          and not re.fullmatch(r"\d{1,2}", t["t"])]
    entradas = [{"y": t["y"], "lado": t["x"] >= LINEA, "ts": []}
                for t in sorted(ts, key=lambda t: t["y"]) if es_fecha(t["t"]) and t["negrita"]]
    # «2019-» y «Actualidad» en dos trozos: la segunda no abre entrada
    limpias = []
    for e in entradas:
        if limpias and abs(e["y"] - limpias[-1]["y"]) < 14 and e["lado"] == limpias[-1]["lado"]:
            continue
        limpias.append(e)
    entradas = limpias
    for t in sorted(ts, key=lambda t: (t["y"], t["x"])):
        lado = t["x"] >= LINEA
        cand = [e for e in entradas if e["lado"] == lado and e["y"] <= t["y"] + 2] or \
               [e for e in entradas if e["y"] <= t["y"] + 2] or entradas[:1]
        max(cand, key=lambda e: e["y"])["ts"].append(t)
    salida, pendientes = [], []
    for e in sorted(entradas, key=lambda e: e["y"]):
        # negrita y cursiva a la vez: nota suelta («No consta más experiencia profesional.»)
        nota = " ".join(t["t"] for t in e["ts"] if t["negrita"] and t["cursiva"])
        notas = [nota] if nota else []
        f = [t["t"] for t in e["ts"] if t["negrita"] and es_fecha(t["t"]) and not t["cursiva"]]
        cargo = " ".join(t["t"] for t in e["ts"] if t["negrita"] and not t["cursiva"] and not es_fecha(t["t"]))
        lugar = " ".join(t["t"] for t in e["ts"] if t["cursiva"] and not t["negrita"])
        if not cargo and not lugar:
            pendientes += f
            continue
        salida.append({"fechas": fechas(pendientes + f), "cargo": cargo, "lugar": lugar})
        pendientes = []
        for nota in notas:
            salida.append({"fechas": "", "cargo": "", "lugar": "", "nota": nota})
    return salida


def ficha(p, n):
    ws = palabras(p)
    izq = [w for w in ws if w[0] < COL_DCHA]
    num = next(w[4] for w in ws if w[1] < 60 and re.fullmatch(r"\d+", w[4]))
    grupo = " ".join(w[4] for w in sorted(ws, key=lambda w: w[0]) if 55 < w[1] < 75 and w[0] > 100)
    grupo = grupo.replace("GRUPO PARLAMENTARIO:", "").strip()
    nombre = " ".join(w[4] for w in sorted(
        (w for w in izq if 30 < w[1] < 210 and w[4] not in ("Nº", "GRUPO", "PARLAMENTARIO:") and not re.fullmatch(r"\d+", w[4])),
        key=lambda w: (round(w[1] / 8), w[0])))
    euros = [w for w in izq if w[4].endswith("€")]
    numeros = sorted((w for w in izq if 270 < w[1] < 345 and re.fullmatch(r"\d+", w[4])), key=lambda w: w[0])
    equivale = " ".join(w[4] for w in sorted((w for w in izq if 480 < w[1] < 545), key=lambda w: (round(w[1] / 8), w[0])))
    return {"pagina": n, "num": num, "nombre": nombre, "grupo": grupo,
            "patrimonio": min(euros, key=lambda w: w[1])[4], "salario": max(euros, key=lambda w: w[1])[4],
            "inmuebles": numeros[0][4], "viviendas": numeros[1][4], "equivale": equivale,
            "trayectoria": trayectoria(p)}


if __name__ == "__main__":
    d = pymupdf.open(sys.argv[1])
    fichas = [ficha(d[n - 1], n) for n in range(PRIMERA, ULTIMA + 1)]
    json.dump(fichas, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for f in fichas:
        print(f"p{f['pagina']} Nº{f['num']} {f['nombre']} | {f['grupo']} | {f['patrimonio']} | "
              f"{f['inmuebles']} inm. {f['viviendas']} viv. | {f['salario']} | {f['equivale']}")
        for t in f["trayectoria"]:
            print("    ·", t.get("nota") or f"{t['fechas']} | {t['cargo']} | {t['lugar']}")
