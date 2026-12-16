# -*- coding: utf-8 -*-
"""
Contenido editorial del visor HOLA? CANARIAS 2027.

Es el archivo que hay que tocar cuando cambie el informe: capítulos, tickets
de cada consejería, temas transversales, zonas pulsables y descripciones de
las páginas que son sobre todo imagen. Las cifras de los tickets están
copiadas del propio informe y cada una lleva la página de la que sale
(«fuente»). El texto de cada página está en texto-revisado.json.

Después de editarlo: python3 construir.py
"""

TOTAL_PAGINAS = 112

# Desde dónde cargan los dos módulos de Divi sus imágenes y su texto, y desde
# dónde se descargan los PDF. Se sirven desde el repositorio público de GitHub a
# través de jsDelivr, que no sirve paquetes de más de 50 MB. Por eso los
# materiales van en dos etiquetas aparte, sin el resto del repositorio:
# imágenes y texto en una, los dos PDF en otra. Las crea publicar_cdn.py.
# Las etiquetas no cambian, así que la web no cambia aunque se toque main.
# Si cambian los materiales de «1-subir-a-wordpress/»: commit, después
# python3 publicar_cdn.py 1.2 --subir, se cambian estas dos líneas por lo que
# diga el script y se reconstruye.
# Si algún día se suben a WordPress, las dos llevan su carpeta, por ejemplo
# "https://odesocan.org/wp-content/uploads/2026/12/".
BASE_PRODUCCION = "https://cdn.jsdelivr.net/gh/Cristianodesocan/informe_web_2027@cdn-materiales-v1.1/"
BASE_PDF_PRODUCCION = "https://cdn.jsdelivr.net/gh/Cristianodesocan/informe_web_2027@cdn-pdf-v1.1/"

PDF = "hc27-informe-presupuestos-2027.pdf"
TEXTO = "hc27-texto.txt"

# Secciones en orden. «ini» es la primera página del PDF de 112 páginas: la
# ficha «Quién es» en las consejerías. El sumario impreso (pág. 3) cita otras
# páginas a partir de Educación; el visor usa estas.
# Las que llevan «ticket» salen como ticket de compra en el sumario y con su
# cifra en la barra inferior mientras se leen sus páginas.
CAPITULOS = [
    {"ini": 1, "num": "", "t": "Portada"},
    {"ini": 2, "num": "", "t": "Sumario"},
    {"ini": 4, "num": "01", "t": "Un presupuesto con asiento canario"},
    {"ini": 8, "num": "02", "t": "Metodología"},
    {"ini": 17, "num": "03", "t": "Presupuesto total",
     "cupon": {"etq": "Cupón válido por", "cifra": "39,3 %", "txt": "Sanidad. Le siguen Educación (20,2 %) y las transferencias a otras administraciones públicas (8,4 %)", "fuente": 17}},
    {"ini": 19, "num": "04", "t": "Vivienda", "papel": "rosa", "quien": "Pablo Rodríguez Valido",
     "ticket": {"cifra": "249 M€", "txt": "para el ICAVI en 2027, un 26,1 % más que en 2026",
                "cumple": "53 meses sin terminar una vivienda protegida", "fuente": 21}},
    {"ini": 25, "num": "05", "t": "Transición Ecológica", "papel": "gris", "quien": "Mariano Hernández Zapata",
     "ticket": {"cifra": "311 M€", "txt": "de caída en el presupuesto del área por el fin de los fondos europeos",
                "cumple": "715 millones sin ejecutar en 2024 y 2025", "fuente": 26}},
    {"ini": 29, "num": "06", "t": "Sanidad", "papel": "gris", "quien": "Esther Monzón Monzón",
     "ticket": {"cifra": "4.929 M€", "txt": "386 millones más que en 2026",
                "cumple": "162 días de espera para la primera cita con especialista", "fuente": 30}},
    {"ini": 37, "num": "07", "t": "Educación", "papel": "arena", "quien": "Hipólito (Poli) Suárez Nuez",
     "ticket": {"cifra": "2.532,9 M€", "txt": "218 millones más que en 2026",
                "cumple": "15,9 % de abandono temprano en 2025", "fuente": 38}},
    {"ini": 43, "num": "08", "t": "Bienestar Social", "papel": "gris", "quien": "Candelaria Delgado Toledo",
     "ticket": {"cifra": "1.035 M€", "txt": "197,3 millones más que en 2026",
                "cumple": "41,1 % de la infancia y adolescencia en riesgo de pobreza o exclusión", "fuente": 44}},
    {"ini": 70, "num": "09", "t": "Sector Primario", "papel": "arena", "quien": "Narvay Quintero Castañeda",
     "ticket": {"cifra": "154,7 M€", "txt": "1,4 millones menos que en 2026, el más bajo desde 2015",
                "cumple": "Solo vendemos 12 € por cada 100 € que compramos en alimentos", "fuente": 71}},
    {"ini": 79, "num": "10", "t": "Turismo y Empleo", "papel": "gris", "quien": "Jessica de León Verdugo",
     "ticket": {"cifra": "205,4 M€", "txt": "57,1 millones menos que en 2026",
                "cumple": "2.173,80 € de salario medio bruto, el segundo más bajo del Estado", "fuente": 80}},
    {"ini": 87, "num": "11", "t": "Universidades y Ciencia", "papel": "arena", "quien": "Migdalia Machín Tavío",
     "ticket": {"cifra": "438 M€", "txt": "13,6 millones más que en 2026",
                "cumple": "Becas congeladas en 11,06 millones desde 2024", "fuente": 88}},
    {"ini": 95, "num": "12", "t": "Presidencia", "papel": "gris", "quien": "Fernando Clavijo Batlle",
     "ticket": {"cifra": "226,9 M€", "txt": "un 620 % más que en 2023",
                "cumple": "19,4 millones para la asistencia técnica y política al presidente, un 22,4 % más que en 2026", "fuente": 97}},
    {"ini": 109, "num": "13", "t": "Cumplimiento y qué sí se ha hecho"},
    {"ini": 110, "num": "", "t": "Caso Acento"},
    {"ini": 111, "num": "", "t": "Contraportada"},
]

# Zonas pulsables sobre las páginas: (página, capítulo, x, y, ancho, alto), con
# las medidas en fracción de la página (0 a 1, desde arriba a la izquierda).
# Las del plátano del sumario llevan a la página real de cada capítulo.
ZONAS = [
    (3, "01", 0.208, 0.210, 0.213, 0.088),
    (3, "02", 0.421, 0.252, 0.139, 0.063),
    (3, "03", 0.762, 0.193, 0.139, 0.084),
    (3, "04", 0.772, 0.325, 0.109, 0.064),
    (3, "05", 0.749, 0.448, 0.130, 0.084),
    (3, "06", 0.711, 0.611, 0.113, 0.059),
    (3, "07", 0.613, 0.739, 0.128, 0.059),
    (3, "08", 0.459, 0.725, 0.117, 0.087),
    (3, "09", 0.274, 0.728, 0.161, 0.062),
    (3, "10", 0.191, 0.630, 0.118, 0.087),
    (3, "11", 0.111, 0.532, 0.162, 0.084),
    (3, "12", 0.083, 0.443, 0.143, 0.059),
    (3, "13", 0.066, 0.302, 0.164, 0.104),
]

# Temas transversales: una página entra en un tema si su texto (sin tildes y
# en minúsculas) contiene alguna de estas palabras o raíces. El visor usa las
# mismas palabras para enseñar la frase donde aparece el tema. «mas» añade
# páginas a mano; «menos» quita falsos positivos.
TEMAS = [
    ("vivienda", "Vivienda", ["vivienda", "alquiler", "desahucio", "icavi"], [], []),
    ("sanidad", "Sanidad", ["sanidad", "sanitari", "hospital", "lista de espera", "listas de espera", "atencion primaria"], [], []),
    ("salud-mental", "Salud mental", ["salud mental", "antidepresiv", "psicofarmac", "ansiolitic", "trastorno"], [], []),
    ("dependencia", "Dependencia", ["dependencia", "saad", " pia "], [], []),
    ("discapacidad", "Discapacidad", ["discapacidad"], [], []),
    ("infancia", "Infancia y familias", ["infancia", "menores", "adolescen", "familias"], [], []),
    ("igualdad", "Igualdad y violencia machista", ["igualdad", "violencia", "genero", "mujeres"], [], []),
    ("educacion", "Educación", ["educacion", "abandono temprano", "alumnado", "escuela"], [], []),
    ("empleo", "Empleo y salarios", ["empleo", "salari", "paro", "desemple", "trabajo"], [], []),
    ("pobreza", "Pobreza y exclusión", ["pobreza", "exclusion", "vulnerab"], [], []),
    ("sin-ejecutar", "Dinero sin ejecutar", ["sin ejecutar", "no ejecut", "ejecucion", "ejecutad"], [], []),
    ("privatizacion", "Privatización", ["privatiz", "privad", "concertad", "concierto", "externaliz", "tercer sector"], [], []),
    ("quien-es", "Fichas «Quién es»", ["quien es"], [], []),
    ("indicadores", "Indicadores y método", ["indicador", "metodolog"], [11, 12, 13, 14, 15, 16], []),
]
# El sumario ilustrado nombra todos los capítulos: no cuenta para ningún tema.
PAGINAS_SIN_TEMA = [2, 3]

# Descripción de las páginas cuyo contenido está, sobre todo, en una imagen.
# Se usa como texto alternativo y en «Leer en texto».
DESCRIPCIONES = {
    1: "Portada. HOLA? CANARIAS, edición presupuestos 2027: «El Gobierno invita. Tú pagas. El presupuesto electoral, partida a partida», con el presidente del Gobierno de Canarias de brazos cruzados sobre fondo negro.",
    3: "Sumario ilustrado: un plátano con el sello del Gobierno de Canarias del que salen los trece capítulos del informe. En el visor, cada capítulo del plátano se puede pulsar para ir a su página.",
    4: "El presidente del Gobierno de Canarias preside una reunión del Consejo de Gobierno, con la frase «Un presupuesto con asiento canario».",
    11: "Comparar y cruzar. Tickets de compra con los indicadores de presupuesto: gasto e ingreso por secciones, programas, capítulos, entes y proyectos, y destino a entidades privadas, fundaciones y tercer sector, y a la administración autonómica.",
    13: "Tickets de indicadores de Sanidad y Educación: listas de espera, personal de atención primaria y especializada, privatización sanitaria, morbilidad en salud mental, consumo de psicofármacos, suicidio, abandono temprano, nivel educativo de la población joven, escolarización temprana y juventud que ni estudia ni trabaja.",
    14: "Tickets de indicadores de Educación y Bienestar Social: gasto público en educación, transferencia indirecta a la educación privada, listas de espera y prestaciones de dependencia, participación laboral y discapacidad, pobreza infantil, protección de menores, dificultades de los hogares, llamadas al 016, brechas salarial y de pensiones y monomarentalidad.",
    15: "Tickets de indicadores de Bienestar Social, Empleo y Turismo y Transición Ecológica: brecha salarial por nacionalidad, protección internacional, delitos de odio, desigualdad de ingresos, jornada laboral, empleo turístico, temporalidad, parcialidad, llegada de turistas, peso del turismo, oferta alojativa, calidad del aire y generación renovable.",
    16: "Tickets de indicadores de Sector Primario, Universidades y Ciencia y Presidencia, y el aviso «Métodos de ahorro y gestión eficiente no compatibles con:» junto a los logotipos de organizaciones empresariales.",
    96: "Fotografía a página completa del presidente del Gobierno de Canarias, reflejado en una cristalera.",
    101: "Los imprescindibles en la mochila de Clavijo: el presidente se cuelga una mochila al hombro.",
    109: "Un gato blanco y negro se asoma junto al texto.",
    112: "Contraportada roja con los logotipos de Odesocan y de HOLA? CANARIAS.",
}
