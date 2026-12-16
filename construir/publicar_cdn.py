# -*- coding: utf-8 -*-
"""
Publica los materiales de «1-subir-a-wordpress/» para que jsDelivr los sirva.

Por qué hace falta: jsDelivr no sirve un repositorio de GitHub que pase de
50 MB, y este ocupa unos 57 MB. A partir de ese tamaño responde «403 Package
size exceeded» a una parte de los archivos, y en la web salen páginas en blanco.
Este script crea dos etiquetas que solo contienen los materiales, cada una
por debajo del límite:

  cdn-materiales-vX   las imágenes WebP de las dos publicaciones y hc27-texto.txt (unos 32 MB)
  cdn-pdf-vX          los dos PDF de descarga (unos 23 MB)

Las etiquetas apuntan a commits sueltos, fuera de la rama main, que reutilizan
los mismos archivos: el repositorio casi no crece. Una vez subidas no cambian,
así que la web tampoco cambia aunque se toque main.

Uso, desde cualquier carpeta, con los materiales ya confirmados en main:
  python3 publicar_cdn.py 1.1            # crea las dos etiquetas en local y dice qué poner en contenido.py
  python3 publicar_cdn.py 1.1 --subir    # además, las sube a GitHub

Después: se cambian BASE_PRODUCCION y BASE_PDF_PRODUCCION en contenido.py,
se ejecuta construir.py y se vuelven a pegar los dos bloques en Divi.
"""
import argparse
import os
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
CARPETA = "1-subir-a-wordpress"
REPO = "Cristianodesocan/informe_web_2027"
LIMITE_PAQUETE = 45_000_000      # jsDelivr corta en 50 MB: se deja margen
LIMITE_ARCHIVO = 20 * 1024 * 1024  # jsDelivr no sirve archivos de más de 20 MB


def git(*args, entrada=None):
    r = subprocess.run(["git", "-C", RAIZ, *args], input=entrada, capture_output=True, text=True)
    if r.returncode:
        sys.exit("git %s: %s" % (" ".join(args), r.stderr.strip()))
    return r.stdout.strip()


def grupo(nombre):
    if nombre.endswith(".pdf"):
        return "pdf"
    if nombre.endswith(".webp") or nombre == "hc27-texto.txt":
        return "materiales"
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("version", help="por ejemplo 1.1 (crea cdn-materiales-v1.1 y cdn-pdf-v1.1)")
    ap.add_argument("--subir", action="store_true", help="sube las etiquetas a GitHub")
    a = ap.parse_args()

    if git("status", "--porcelain", "--", CARPETA):
        sys.exit("Hay cambios sin confirmar en %s/: haz commit antes de publicar." % CARPETA)

    archivos = {"materiales": [], "pdf": []}
    for linea in git("ls-tree", "-l", "HEAD", CARPETA + "/").splitlines():
        meta, ruta = linea.split("\t", 1)
        modo, tipo, sha, tam = meta.split()
        nombre = ruta.split("/", 1)[1]
        g = grupo(nombre)
        if tipo == "blob" and g:
            archivos[g].append((modo, sha, int(tam), nombre))

    bases = {}
    for g, lista in archivos.items():
        etiqueta = "cdn-%s-v%s" % (g, a.version)
        total = sum(t for _, _, t, _ in lista)
        grandes = [n for _, _, t, n in lista if t > LIMITE_ARCHIVO]
        print("%-24s %3d archivos, %.1f MB" % (etiqueta, len(lista), total / 1e6))
        if not lista:
            sys.exit("No hay archivos para %s." % etiqueta)
        if total > LIMITE_PAQUETE:
            sys.exit("%s pasa de %.0f MB: jsDelivr no lo serviría entero." % (etiqueta, LIMITE_PAQUETE / 1e6))
        if grandes:
            sys.exit("Archivos de más de 20 MB, que jsDelivr no sirve: " + ", ".join(grandes))
        if git("tag", "--list", etiqueta):
            sys.exit("La etiqueta %s ya existe: usa otra versión." % etiqueta)
        arbol = git("mktree", entrada="".join("%s blob %s\t%s\n" % (m, s, n) for m, s, _, n in lista))
        commit = git("commit-tree", arbol, "-m",
                     "Materiales para jsDelivr: %s de %s/ en %s" % (g, CARPETA, git("rev-parse", "--short", "HEAD")))
        git("tag", "-a", etiqueta, commit, "-m", "jsDelivr: %s, versión %s" % (g, a.version))
        bases[g] = "https://cdn.jsdelivr.net/gh/%s@%s/" % (REPO, etiqueta)

    if a.subir:
        git("push", "origin", *("refs/tags/cdn-%s-v%s" % (g, a.version) for g in archivos))
        print("Etiquetas subidas a GitHub.")
    else:
        print("Etiquetas creadas solo en local. Para subirlas: git push origin --tags")
    print("\nEn construir/contenido.py:")
    print('BASE_PRODUCCION = "%s"' % bases["materiales"])
    print('BASE_PDF_PRODUCCION = "%s"' % bases["pdf"])


if __name__ == "__main__":
    main()
