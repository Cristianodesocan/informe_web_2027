# -*- coding: utf-8 -*-
"""
Construye para Divi el visor HOLA? CANARIAS 2027 y el lector del Suplemento
«Grandes tenedores», que va debajo.

Uso (desde cualquier carpeta):
  python3 construir.py                         # rehace los dos módulos, el texto y la vista previa
  python3 construir.py --pdf INFORME.pdf --imagenes     # además, las 336 imágenes WebP
  python3 construir.py --pdf INFORME.pdf --pdf-ligero   # además, el PDF de descarga (con texto buscable)
  python3 construir.py --pdf INFORME.pdf --ocr          # además, vuelve a pasar el OCR (macOS)
  python3 construir.py --suplemento LIBRETO.pdf          # además, imágenes y PDF del suplemento
  python3 construir.py --suplemento LIBRETO.pdf --fichas # y vuelve a sacar los datos de las fichas

Lee:
  contenido.py           capítulos, tickets, temas, zonas y descripciones
  texto-revisado.json    el texto de cada página (OCR revisado a mano)
  plantilla.html, visor.js
  contenido_suplemento.py, suplemento-fichas.json, plantilla-suplemento.html, suplemento.js

Genera:
  ../1-subir-a-wordpress/hc27-texto.txt                       (se sube con las imágenes)
  ../2-pegar-en-divi/DIVI_informe_presupuestos_2027_visor.html (módulo Código: el visor)
  ../2-pegar-en-divi/DIVI_suplemento_grandes_tenedores.html    (módulo Código: el suplemento)
  ../2-pegar-en-divi/plan-b/                                   (si Divi corta algún módulo)
  ../3-vista-previa/vista-previa-visor-2027.html               (prueba local con CSS hostil de Divi)
  ../index.html                                                (página autónoma con los dos módulos, para GitHub Pages)

Y comprueba las reglas de Divi: ni «<» ni «&» en el JavaScript, marca de cierre
única, sintaxis válida con node --check, ningún «&» suelto en el HTML.
"""
import argparse, html, json, os, re, subprocess, sys, tempfile, unicodedata
from datetime import date

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import contenido as C  # noqa: E402
import contenido_suplemento as S  # noqa: E402

RAIZ = os.path.abspath(os.path.join(AQUI, ".."))
SUBIR = os.path.join(RAIZ, "1-subir-a-wordpress")
DIVI = os.path.join(RAIZ, "2-pegar-en-divi")
PLAN_B = os.path.join(DIVI, "plan-b")
PREVIA = os.path.join(RAIZ, "3-vista-previa", "vista-previa-visor-2027.html")
INDEX = os.path.join(RAIZ, "index.html")
MODULO = os.path.join(DIVI, "DIVI_informe_presupuestos_2027_visor.html")
MODULO_SUP = os.path.join(DIVI, "DIVI_suplemento_grandes_tenedores.html")
REVISADO = os.path.join(AQUI, "texto-revisado.json")
OCR = os.path.join(AQUI, "ocr")
TEXTO = os.path.join(SUBIR, C.TEXTO)
VERSION = date.today().isoformat()


def norm(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower()


def e(s):
    return html.escape(s, quote=True)


def carga_texto():
    if not os.path.exists(REVISADO):
        sys.exit("Falta construir/texto-revisado.json (el texto de cada página).")
    paginas = json.load(open(REVISADO, encoding="utf-8"))["paginas"]
    assert len(paginas) == C.TOTAL_PAGINAS, f"texto-revisado.json tiene {len(paginas)} páginas y contenido.py dice {C.TOTAL_PAGINAS}"
    return paginas


def plano(bloques):
    return " ".join(b[1] for b in bloques)


def capitulo(num):
    for c in C.CAPITULOS:
        if c["num"] == num:
            return c
    raise KeyError(f"No hay capítulo {num} en contenido.py")


def rango(i):
    caps = C.CAPITULOS
    fin = (caps[i + 1]["ini"] - 1) if i + 1 < len(caps) else C.TOTAL_PAGINAS
    return caps[i]["ini"], fin


def pags_txt(ini, fin):
    return f"Pág. {ini}" if fin == ini else f"Págs. {ini}-{fin}"


def config(paginas):
    temas = {}
    for clave, titulo, palabras, mas, menos in C.TEMAS:
        ps = [i + 1 for i, t in enumerate(paginas)
              if i + 1 not in C.PAGINAS_SIN_TEMA and any(k in norm(plano(t)) for k in palabras)]
        ps = sorted((set(ps) | set(mas)) - set(menos))
        temas[clave] = {"t": titulo, "p": ps, "k": palabras}
    caps = []
    for c in C.CAPITULOS:
        k = {"ini": c["ini"], "num": c["num"], "t": c["t"]}
        if "ticket" in c:
            k["ticket"] = {"cifra": c["ticket"]["cifra"], "fuente": c["ticket"]["fuente"]}
            k["papel"] = c.get("papel", "gris")
        caps.append(k)
    zonas = {}
    for pag, num, x, y, w, h in C.ZONAS:
        c = capitulo(num)
        etiqueta = f"Capítulo {num}, {c['t']}: ir a la página {c['ini']}"
        zonas.setdefault(str(pag), []).append([x, y, w, h, c["ini"], etiqueta])
    return {"total": C.TOTAL_PAGINAS, "caps": caps, "temas": temas, "zonas": zonas,
            "desc": {str(k): v for k, v in C.DESCRIPCIONES.items()}}


def temas_html(cfg):
    filas = []
    for clave, _t, _r, _m, _n in C.TEMAS:
        t = cfg["temas"][clave]
        filas.append(
            f'    <button type="button" class="hc-chip" data-accion="tema" data-tema="{clave}" aria-pressed="false">'
            f'{e(t["t"])}<span class="hc-n">{len(t["p"])}</span><span class="hc-sr"> páginas</span></button>')
    return "\n".join(filas)


def sumario_html():
    filas = []
    for i, c in enumerate(C.CAPITULOS):
        if not c["num"]:
            continue
        pags = pags_txt(*rango(i))
        if "ticket" in c:
            tk = c["ticket"]
            filas.append(
                f'        <li><a class="hc-ticket" data-papel="{c.get("papel", "gris")}" href="#hc27-p{c["ini"]}">'
                f'<span class="hc-ticket-cab"><span>Consejería · {c["num"]}</span><span>{pags}</span></span>'
                f'<span class="hc-ticket-tit">{e(c["t"])}</span>'
                f'<span class="hc-ticket-preg">¿Cuánto hay?</span>'
                f'<span class="hc-ticket-cifra">{e(tk["cifra"])}</span>'
                f'<span class="hc-ticket-txt">{e(tk["txt"])}</span>'
                f'<span class="hc-ticket-preg">¿Cumple?</span>'
                f'<span class="hc-ticket-txt">{e(tk["cumple"])}</span>'
                f'<span class="hc-ticket-quien"><span>Quién es:</span> {e(c["quien"])}</span>'
                f'<span class="hc-ticket-fuente">Datos del informe, pág. {tk["fuente"]}</span>'
                f'<span class="hc-ticket-barras" aria-hidden="true"></span></a></li>')
        elif "cupon" in c:
            cu = c["cupon"]
            filas.append(
                f'        <li><a class="hc-ticket" data-papel="gris" href="#hc27-p{c["ini"]}">'
                f'<span class="hc-ticket-cab"><span>Capítulo · {c["num"]}</span><span>{pags}</span></span>'
                f'<span class="hc-ticket-tit">{e(c["t"])}</span>'
                f'<span class="hc-ticket-preg">{e(cu["etq"])}:</span>'
                f'<span class="hc-ticket-cifra">{e(cu["cifra"])}</span>'
                f'<span class="hc-ticket-txt">{e(cu["txt"])}</span>'
                f'<span class="hc-ticket-fuente">Datos del informe, pág. {cu["fuente"]}</span>'
                f'<span class="hc-ticket-barras" aria-hidden="true"></span></a></li>')
        else:
            nota = f'<span class="hc-sum-nota">{e(c["nota"])}</span>' if c.get("nota") else ""
            filas.append(
                f'        <li><a class="hc-sum-fila" href="#hc27-p{c["ini"]}"><span class="hc-bola">{c["num"]}</span>'
                f'<span class="hc-sum-tit">{e(c["t"])}{nota}</span><span class="hc-sum-pag">{pags}</span></a></li>')
    return "\n".join(filas)


def construye(base, cfg, script, base_pdf=None):
    s = open(os.path.join(AQUI, "plantilla.html"), encoding="utf-8").read()
    pdf_mb = os.path.getsize(os.path.join(SUBIR, C.PDF)) / 1e6
    reemplazos = {
        "{{VERSION}}": VERSION, "{{BASE}}": base, "{{TEXTO}}": C.TEXTO, "{{PDF_URL}}": (base_pdf or base) + C.PDF,
        "{{PDF_MB}}": f"{pdf_mb:.0f}", "{{TOTAL}}": str(C.TOTAL_PAGINAS),
        "{{ALT_PORTADA}}": e("Página 1 de %d (Portada). %s" % (C.TOTAL_PAGINAS, C.DESCRIPCIONES[1])),
        "{{TEMAS_HTML}}": temas_html(cfg), "{{SUMARIO_HTML}}": sumario_html(), "{{SCRIPT}}": script,
    }
    for k, v in reemplazos.items():
        s = s.replace(k, v)
    assert "{{" not in s, "queda un marcador sin rellenar en plantilla.html"
    return s


# ---------- suplemento «Grandes tenedores» ----------
SIGLAS = {"PSOE", "PP", "VOX", "ASG", "NC", "AHI"}


def nombre_propio(s):
    for mal, bien in S.NOMBRES.items():
        s = s.replace(mal, bien)
    return " ".join(w if w in SIGLAS else w.title() for w in s.split())


def euros(s):
    return re.sub(r"\s*€$", " €", s)


def cuantos(n, uno, varios):
    return f"{n} {uno if n == '1' else varios}"


def suplemento_datos():
    """Texto por página, etiqueta de la barra y texto alternativo de las 32 páginas."""
    fichas = {f["pagina"]: f for f in json.load(open(os.path.join(AQUI, S.FICHAS), encoding="utf-8"))}
    textos, etiquetas, alt = [], {}, {}
    for n in range(1, S.TOTAL_PAGINAS + 1):
        f = fichas.get(n)
        if f:
            nombre, grupo = nombre_propio(f["nombre"]), nombre_propio(f["grupo"])
            bloques = [["h", f"Nº {f['num']}. {nombre}"], ["s", f"Grupo parlamentario: {grupo}"],
                       ["d", f"Patrimonio monetario: {euros(f['patrimonio'])}"],
                       ["d", f"Nº de inmuebles: {f['inmuebles']}"], ["d", f"Nº de viviendas: {f['viviendas']}"],
                       ["s", "Trayectoria"]]
            for t in f["trayectoria"]:
                if t.get("nota"):
                    bloques.append(["n", t["nota"]])
                else:
                    bloques.append(["l", f"{t['fechas']}: {t['cargo']}" + (f", {t['lugar']}" if t["lugar"] else "")])
            bloques += [["s", "Otros datos de interés"], ["d", f"Salario anual: {euros(f['salario'])}"], ["p", f["equivale"]]]
            textos.append(bloques)
            etiquetas[str(n)] = f"Nº {f['num']} · {nombre}"
            alt[str(n)] = (f"Ficha Nº {f['num']}: {nombre}, grupo parlamentario {grupo}. "
                           f"Patrimonio monetario: {euros(f['patrimonio'])}; "
                           f"{cuantos(f['inmuebles'], 'inmueble', 'inmuebles')} y {cuantos(f['viviendas'], 'vivienda', 'viviendas')}; "
                           f"salario anual: {euros(f['salario'])}.")
        else:
            textos.append(S.TEXTOS.get(n, []))
            seccion = [t for ini, t in S.SECCIONES if n >= ini][-1]
            etiquetas[str(n)] = seccion
            alt[str(n)] = S.DESCRIPCIONES.get(n) or seccion + ". " + " ".join(b[1] for b in S.TEXTOS.get(n, []))
    return textos, etiquetas, alt


def construye_suplemento(base, base_pdf=None):
    textos, etiquetas, alt = suplemento_datos()
    cfg = {"total": S.TOTAL_PAGINAS, "prefijo": S.PREFIJO, "textos": textos, "etiquetas": etiquetas,
           "alt": alt, "desc": {str(k): v for k, v in S.DESCRIPCIONES.items()}}
    cfg_js = json.dumps(cfg, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c").replace("&", "\\u0026")
    js = open(os.path.join(AQUI, "suplemento.js"), encoding="utf-8").read().replace("/*CONFIG*/", cfg_js)
    P = S.PORTADA
    cifras = "\n".join(
        f'          <div class="hs-cifra" data-anima data-desde="1"><b>{e(c["cifra"])}</b><p>{e(c["txt"])}</p>'
        f'<a href="#{S.PREFIJO}-p{c["pag"]}">Ver pág. {c["pag"]}</a></div>' for c in P["cifras"])
    mb = os.path.getsize(os.path.join(SUBIR, S.PDF)) / 1e6
    s = open(os.path.join(AQUI, "plantilla-suplemento.html"), encoding="utf-8").read()
    reemplazos = {
        "{{VERSION}}": VERSION, "{{BASE}}": base, "{{PDF_URL}}": (base_pdf or base) + S.PDF, "{{PDF_MB}}": f"{mb:.1f}".replace(".", ","),
        "{{TOTAL}}": str(S.TOTAL_PAGINAS), "{{ANTE}}": e(P["ante"]), "{{TITULO_1}}": e(P["titulo"][0]),
        "{{TITULO_2}}": e(P["titulo"][1]), "{{SUBTITULO}}": e(P["subtitulo"]), "{{DESCRIPCION}}": e(P["descripcion"]), "{{FUENTE}}": e(P["fuente"]),
        "{{CIFRAS}}": cifras, "{{BOTON}}": e(P["boton"]), "{{SELLO}}": e(P["sello"]),
        "{{ALT_PORTADA}}": e(f"Página 1 de {S.TOTAL_PAGINAS} del suplemento. {alt['1']}"), "{{SCRIPT}}": js,
    }
    for k, v in reemplazos.items():
        s = s.replace(k, v)
    assert "{{" not in s, "queda un marcador sin rellenar en plantilla-suplemento.html"
    return s


# ---------- comprobaciones ----------
def comprueba(doc, nombre, marca, con_js=True):
    errores = []
    scripts = re.findall(r"<script>(.*?)</script>", doc, re.S)
    for i, js in enumerate(scripts):
        if "<" in js:
            errores.append(f"script {i}: lleva '<' (Divi lo corta)")
        if "&" in js:
            errores.append(f"script {i}: lleva '&' (WordPress lo reescribe)")
    if not con_js and scripts:
        errores.append("no debería llevar JavaScript")
    sueltos = re.findall(r"&(?!amp;|lt;|gt;|quot;|#\d+;|#x[0-9a-fA-F]+;)", doc)
    if sueltos:
        errores.append(f"{len(sueltos)} '&' sueltos en el HTML")
    if doc.count(marca) != 1:
        errores.append(f"la marca {marca} no aparece exactamente una vez")
    if "—" in doc:
        errores.append("lleva la raya «—»")
    if con_js:
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as f:
            f.write(scripts[-1])
        r = subprocess.run(["node", "--check", f.name], capture_output=True, text=True)
        os.unlink(f.name)
        if r.returncode != 0:
            errores.append("node --check: " + r.stderr.strip()[:400])
    kb = len(doc.encode("utf-8")) / 1024
    js_kb = len(scripts[-1].encode("utf-8")) / 1024 if scripts else 0
    print(f"{nombre}: {kb:.1f} KB" + (f", JavaScript {js_kb:.1f} KB, {len(scripts)} scripts" if con_js else ", sin JavaScript"))
    for x in errores:
        print("  ERROR:", x)
    return not errores


PAGINA_INDEX = """<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>HOLA? CANARIAS · Informe de Presupuestos 2027 · ODESOCAN</title>
<meta name="description" content="Visor interactivo del Informe de Presupuestos Generales de Canarias 2027 de ODESOCAN y de su Suplemento «Grandes tenedores».">
<meta property="og:type" content="website">
<meta property="og:title" content="HOLA? CANARIAS · Informe de Presupuestos 2027">
<meta property="og:description" content="El Gobierno invita. Tú pagas. El presupuesto electoral, partida a partida. Con el Suplemento «Grandes tenedores».">
<meta property="og:image" content="1-subir-a-wordpress/hc27-p01-m.webp">
<meta name="theme-color" content="#0A0A0A">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23E30613'/%3E%3Ctext x='16' y='24' font-family='Impact,Arial' font-size='22' fill='white' text-anchor='middle'%3E%3F%3C/text%3E%3C/svg%3E">
<style>
/* Página autónoma: los dos módulos de Divi, uno debajo del otro, sin el resto de la web */
html{background:#0A0A0A}
body{margin:0;background:#0A0A0A}
.odc-pagina-pie{padding:2rem 1.25rem 2.5rem;background:#0A0A0A;border-top:4px solid #E30613;color:#ECECEC;font:400 .9375rem/1.6 'Public Sans',Arial,Helvetica,sans-serif;text-align:center}
.odc-pagina-pie p{max-width:52rem;margin:0 auto .5rem}
.odc-pagina-pie b{color:#fff;font-family:'Anton',Impact,'Arial Narrow',sans-serif;font-size:1.25rem;font-weight:400;letter-spacing:.02em;text-transform:uppercase}
.odc-pagina-pie a{color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:.2em}
.odc-pagina-pie a:hover{color:#FF6B73}
.odc-pagina-pie a:focus-visible{outline:3px solid #fff;outline-offset:2px}
</style>
</head>
<body>
<main>
__MODULO__
__SUPLEMENTO__
</main>
<footer class="odc-pagina-pie">
<p><b>ODESOCAN</b> · Observatorio de Derechos Sociales de Canarias</p>
<p>Descarga el <a href="1-subir-a-wordpress/__PDF__">informe completo en PDF</a> y el <a href="1-subir-a-wordpress/__PDF_SUP__">Suplemento «Grandes tenedores» en PDF</a>. Más en <a href="https://odesocan.org">odesocan.org</a>.</p>
</footer>
</body>
</html>
"""


PREVIA_ENVOLTORIO = """<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vista previa · Visor HOLA? CANARIAS 2027 en Divi</title>
<style>
/* Imitación de los estilos de Divi que suelen pisar los bloques (para probar el aislamiento) */
body{margin:0;font-family:'Open Sans',Arial,sans-serif;font-size:14px;line-height:1.7em;color:#666;background:#fff}
a{color:#2ea3f2}
p{padding-bottom:1em}
h1,h2,h3,h4{padding-bottom:10px;color:#333;font-weight:500;line-height:1em}
h2{font-size:26px}
h3{font-size:22px}
h4{font-size:18px}
.entry-content ul,.et-l--post ul,.et_pb_code ul{list-style-type:disc;padding:0 0 23px 1em;line-height:26px}
.entry-content ol,.et_pb_code ol{list-style-type:decimal;list-style-position:inside;padding:0 0 23px 0;line-height:26px}
button{font-size:20px;border:2px solid #2ea3f2;border-radius:3px}
input[type=search]{border:1px solid #bbb;padding:4px;font-size:14px}
img{max-width:100%;height:auto}
#cabecera-falsa{position:sticky;top:0;z-index:99999;height:80px;display:flex;align-items:center;padding:0 40px;background:#fff;box-shadow:0 1px 0 rgba(0,0,0,.1);font:700 18px Arial,sans-serif;color:#0d1b2a}
.et_pb_section{padding:0}
.et_pb_row{width:80%;max-width:1193px;margin:auto;padding:40px 0}
.et_pb_section.ancho-completo .et_pb_row{width:100%;max-width:none;padding:0}
.et_pb_module{margin-bottom:2.75%}
.relleno{max-width:760px;margin:40px auto;padding:0 20px}
</style>
</head>
<body>
<div id="cabecera-falsa">ODESOCAN · cabecera de la web (falsa, fija como la de Divi)</div>
<div id="page-container"><div id="et-main-area"><article class="entry-content">
<div class="et_pb_section ancho-completo"><div class="et_pb_row"><div class="et_pb_module et_pb_code"><div class="et_pb_code_inner">
__MODULO__
</div></div></div></div>
<div class="et_pb_section ancho-completo"><div class="et_pb_row"><div class="et_pb_module et_pb_code"><div class="et_pb_code_inner">
__SUPLEMENTO__
</div></div></div></div>
<div class="relleno"><h2>Texto de la página debajo de los módulos</h2><p>Esto simula el contenido de Divi que sigue. Sirve para comprobar que nada se desborda, que la pantalla completa tapa la cabecera fija y que al salir todo vuelve a su sitio.</p><ul><li>Una lista de Divi con viñetas</li><li>que no debe contagiar al visor</li></ul></div>
</article></div></div>
</body>
</html>
"""


def plan_b(modulo, nombre="visor", raiz="#odc-hc27", rotulo="Visor interactivo para un módulo Código de Divi"):
    """Plan B de md/bloque-publicaciones-divi.md §12: si Divi corta un módulo, se queda solo
    con el HTML y el estilo y el script van a Opciones del tema > Integración."""
    os.makedirs(PLAN_B, exist_ok=True)
    for viejo in os.listdir(PLAN_B):
        if viejo.startswith(nombre + "_") and viejo.endswith(".html"):
            os.remove(os.path.join(PLAN_B, viejo))
    fuentes = re.search(r'<link rel="preconnect".*?display=swap">\n', modulo, re.S).group(0)
    estilo = re.search(r"<style>.*?</style>\n", modulo, re.S).group(0)
    scripts = list(re.finditer(r"<script>\n.*?</script>\n", modulo, re.S))
    principal = scripts[-1].group(0)
    html_solo = modulo.replace(fuentes, "").replace(estilo, "").replace(principal, "")
    html_solo = html_solo.replace(rotulo, f"PLAN B · solo el HTML del {nombre} (el estilo y el script van en Integración)")
    integracion = (
        "<!-- ============================================================\n"
        "     ODESOCAN · HOLA? CANARIAS 2027 · PLAN B, Divi > Opciones del tema > Integración\n"
        f"     Solo si el módulo completo del {nombre} llega cortado. Dos trozos:\n"
        "     1) «Añadir código al head»: desde aquí hasta la marca CORTE.\n"
        "     2) «Añadir código al body»: desde la marca CORTE hasta el final.\n"
        f"     El script no hace nada en las páginas sin {raiz}.\n"
        "     ============================================================ -->\n"
        + fuentes + estilo +
        "<!-- ODC-HC27 CORTE: lo de abajo va en «Añadir código al body» -->\n"
        + principal)
    open(os.path.join(PLAN_B, f"{nombre}_1_modulo.html"), "w", encoding="utf-8").write(html_solo)
    open(os.path.join(PLAN_B, f"{nombre}_2_integracion.html"), "w", encoding="utf-8").write(integracion)
    print(f"Plan B {nombre}: módulo {len(html_solo.encode())/1024:.1f} KB, integración {len(integracion.encode())/1024:.1f} KB")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pdf", help="PDF original del informe (para imágenes, PDF ligero u OCR)")
    ap.add_argument("--imagenes", action="store_true", help="regenerar las imágenes WebP")
    ap.add_argument("--pdf-ligero", action="store_true", help="regenerar el PDF de descarga con texto buscable")
    ap.add_argument("--ocr", action="store_true", help="volver a pasar el OCR (solo macOS)")
    ap.add_argument("--suplemento", help="PDF del suplemento: regenera sus imágenes y su PDF ligero")
    ap.add_argument("--fichas", action="store_true", help="con --suplemento: vuelve a sacar los datos de las fichas")
    a = ap.parse_args()
    if (a.imagenes or a.pdf_ligero or a.ocr) and not a.pdf:
        sys.exit("Indica el PDF original con --pdf")
    if a.ocr:
        subprocess.run([sys.executable, "-I", os.path.join(AQUI, "ocr.py"), a.pdf, OCR], check=True)
        print("OCR hecho. Ojo: texto-revisado.json no cambia solo; revisa las páginas que hayan cambiado.")
    if a.imagenes:
        subprocess.run([sys.executable, "-I", os.path.join(AQUI, "render_pages.py"), a.pdf, SUBIR], check=True)
    if a.pdf_ligero:
        subprocess.run([sys.executable, "-I", os.path.join(AQUI, "pdf_ligero.py"), a.pdf, OCR,
                        os.path.join(SUBIR, C.PDF)], check=True)
    if a.suplemento:
        subprocess.run([sys.executable, "-I", os.path.join(AQUI, "render_pages.py"), a.suplemento, SUBIR,
                        S.PREFIJO, "1500,800,240"], check=True)
        subprocess.run(["gs", "-sDEVICE=pdfwrite", "-dCompatibilityLevel=1.5", "-dPDFSETTINGS=/ebook", "-dNOPAUSE",
                        "-dQUIET", "-dBATCH", "-sOutputFile=" + os.path.join(SUBIR, S.PDF), a.suplemento], check=True)
        if a.fichas:
            subprocess.run([sys.executable, "-I", os.path.join(AQUI, "suplemento_fichas.py"), a.suplemento,
                            os.path.join(AQUI, S.FICHAS)], check=True)
    paginas = carga_texto()
    with open(TEXTO, "w", encoding="utf-8") as f:
        json.dump({"version": VERSION, "paginas": paginas}, f, ensure_ascii=False, separators=(",", ":"))
    cfg = config(paginas)
    js = open(os.path.join(AQUI, "visor.js"), encoding="utf-8").read()
    js = js.replace("/*CONFIG*/", json.dumps(cfg, ensure_ascii=False, separators=(",", ":")))
    modulo = construye(C.BASE_PRODUCCION, cfg, js, C.BASE_PDF_PRODUCCION)
    suplemento = construye_suplemento(C.BASE_PRODUCCION, C.BASE_PDF_PRODUCCION)
    previa = (PREVIA_ENVOLTORIO.replace("__MODULO__", construye("../1-subir-a-wordpress/", cfg, js))
              .replace("__SUPLEMENTO__", construye_suplemento("../1-subir-a-wordpress/")))
    ok = comprueba(modulo, "Módulo visor", "ODC-HC27-FIN")
    ok = comprueba(suplemento, "Módulo suplemento", "ODC-HC27S-FIN") and ok
    ok = comprueba(previa, "Vista previa", "ODC-HC27-FIN") and ok
    ok = comprueba(previa, "Vista previa", "ODC-HC27S-FIN") and ok
    os.makedirs(DIVI, exist_ok=True)
    os.makedirs(os.path.dirname(PREVIA), exist_ok=True)
    open(MODULO, "w", encoding="utf-8").write(modulo)
    open(MODULO_SUP, "w", encoding="utf-8").write(suplemento)
    plan_b(modulo)
    plan_b(suplemento, "suplemento", "#odc-hc27s", "Portada animada y lector del suplemento para un módulo Código de Divi")
    open(PREVIA, "w", encoding="utf-8").write(previa)
    pagina = (PAGINA_INDEX.replace("__MODULO__", construye("1-subir-a-wordpress/", cfg, js))
              .replace("__SUPLEMENTO__", construye_suplemento("1-subir-a-wordpress/"))
              .replace("__PDF__", C.PDF).replace("__PDF_SUP__", S.PDF))
    ok = comprueba(pagina, "index.html", "ODC-HC27-FIN") and ok
    ok = comprueba(pagina, "index.html", "ODC-HC27S-FIN") and ok
    open(INDEX, "w", encoding="utf-8").write(pagina)
    print(f"hc27-texto.txt: {os.path.getsize(TEXTO)/1024:.0f} KB")
    for clave, t in cfg["temas"].items():
        print(f"  tema {clave:14} {len(t['p']):3} págs.")
    print("OK" if ok else "HAY ERRORES: no pegues los módulos")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
