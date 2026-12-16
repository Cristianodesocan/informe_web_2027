# -*- coding: utf-8 -*-
"""
Contenido del Suplemento «Grandes tenedores» (32 páginas verticales).

Va en un segundo módulo de Divi, debajo del visor del informe: una portada
animada con el scroll (título, descripción y dos cifras) y un lector que se
hojea a doble página en escritorio y a una página en móvil.

Los datos de las 26 fichas (págs. 2 a 27) están en suplemento-fichas.json,
sacados de la capa de texto del PDF con suplemento_fichas.py. Aquí va lo
demás: textos de la portada web, secciones, texto de las páginas que no son
fichas y descripciones de las imágenes.
"""

TOTAL_PAGINAS = 32
PREFIJO = "hc27s"
PDF = "hc27s-grandes-tenedores.pdf"
FICHAS = "suplemento-fichas.json"

# Portada animada de la web. La descripción es un borrador de ODESOCAN pendiente
# de revisión; las cifras están copiadas de las páginas 30 y 31 del suplemento.
# La fuente de los datos de las fichas (declaraciones de bienes de 2023) la confirmó ODESOCAN el 16/12/2026.
PORTADA = {
    "ante": "Suplemento · Edición presupuestos 2027",
    "titulo": ["Grandes", "tenedores"],
    "subtitulo": "El patrimonio inmobiliario de quienes hacen las leyes",
    "descripcion": ("Este suplemento acompaña a la edición especial «Presupuestos 2027» de HOLA? CANARIAS "
                    "y reúne las fichas de 26 diputados y diputadas del Parlamento de Canarias, ordenadas "
                    "de más a menos viviendas, con su patrimonio monetario, su número de inmuebles y de "
                    "viviendas, su salario anual y su trayectoria profesional y política."),
    "cifras": [
        {"cifra": "37 %", "txt": "De los 70 parlamentarios en activo, el 37 % presentan conflicto de intereses en materia de vivienda.", "pag": 30},
        {"cifra": "26", "txt": "diputados y diputadas deberían ausentarse en votaciones relacionadas con vivienda. Actualmente, no lo hacen.", "pag": 31},
    ],
    "fuente": "Fuente de los datos de las fichas: declaraciones de bienes de 2023 del Parlamento de Canarias.",
    "sello": "Son bromas, no mentiras.",
    "boton": "Hojear el suplemento",
}

# Secciones, para la barra inferior del lector y el texto alternativo
SECCIONES = [
    (1, "Portada"),
    (2, "Las fichas"),
    (28, "Simulador: conflicto de intereses"),
    (30, "Conflicto de intereses"),
    (32, "Contraportada"),
]

# Texto de las páginas que no son fichas, copiado del PDF.
# Bloques [tipo, texto]: h titular, s subtítulo, p párrafo, d dato, l fila, n nota.
TEXTOS = {
    1: [["s", "Suplemento incluido con la edición especial “Presupuestos 2027”."],
        ["h", "Grandes tenedores"],
        ["s", "El patrimonio inmobiliario de quienes hacen las leyes"]],
    28: [["h", "Simulador"], ["s", "Conflicto de intereses"]],
    29: [],
    30: [["d", "37 %"],
         ["p", "De los 70 parlamentarios en activo, el 37% presentan conflicto de intereses en materia de vivienda."]],
    31: [["s", "Actualmente,"],
         ["d", "26 diputados y diputadas deberían ausentarse en votaciones relacionadas con vivienda."],
         ["s", "no lo hacen."]],
    32: [["h", "Son bromas, no mentiras."],
         ["n", "*Suplemento no autorizado por el Gobierno de Canarias."]],
}

# Descripción de las páginas que son sobre todo imagen (texto alternativo y «Leer en texto»).
# El de las fichas se compone solo a partir de sus datos.
DESCRIPCIONES = {
    1: "Portada del suplemento «Grandes tenedores. El patrimonio inmobiliario de quienes hacen las leyes», con un tenedor clavado en una casa de juguete sobre fondo rojo.",
    28: "Simulador «Conflicto de intereses», a doble página: el hemiciclo del Parlamento de Canarias con las caras de sus miembros sobre los colores de cada grupo parlamentario; unas caras aparecen en color y otras atenuadas.",
    29: "Segunda mitad del simulador «Conflicto de intereses», que empieza en la página 28.",
    32: "Contraportada roja con el logotipo de Odesocan y el lema «Son bromas, no mentiras».",
}

# Correcciones de nombres que en la capa de texto del PDF están mal escritos
NOMBRES = {"BARRET0": "BARRETO"}
