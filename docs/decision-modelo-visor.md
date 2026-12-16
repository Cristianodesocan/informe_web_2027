# Visor web del Informe de Presupuestos 2027 · «HOLA? CANARIAS»

> **Aviso (15/12/2026).** Esta nota se escribió para el prototipo hecho con el
> borrador de 61 páginas. El proyecto definitivo, con el informe final de 112
> páginas, está en `visor-informe-presupuestos-2027/`, y su guía es
> `visor-informe-presupuestos-2027/LEEME.md`. Los archivos del prototipo que
> se citan en los apartados 4 a 6 (`recursos-visor-2027/`,
> `Módulos divi/DIVI_informe_presupuestos_2027_visor*.html` y
> `vista-previa-visor-2027.html`) se han movido a la Papelera. De esta nota
> sigue valiendo la decisión de modelo y su comparación (apartado 1).

Qué modelo de presentación se eligió para llevar el informe a odesocan.org, por
qué ese y no otro, qué hay en cada carpeta, cómo se publica en Divi y qué queda
sin probar. Compañero de `bloque-publicaciones-divi.md`, cuyas reglas de Divi
(§9, §12 y §15) se aplican aquí tal cual.

Fecha: 15/12/2026. Construido sobre el PDF `INFORME PRESUPUESTOS 2027.pdf`
exportado de Canva ese mismo día (61 páginas).

---

## 1. La decisión: una revista hojeable propia con capa de datos

Se descartaron el flipbook comercial, el visor PDF.js y la reconstrucción
completa en HTML. Lo que se ha construido es un **visor propio que pasa las
páginas maquetadas como imágenes ligeras**, envuelto en la estética del
informe, con tres capas que un PDF no tiene: los **tickets de cada consejería
con su «¿CUÁNTO HAY?»**, un **filtro por temas transversales** y el **texto de
cada página** para buscar, ampliar o leer con lector de pantalla.

| Modelo | Encaje con el informe | Encaje con Divi | Veredicto |
|---|---|---|---|
| Incrustar el diseño de Canva (iframe) | Fiel, pero con la interfaz de Canva y sin estética HOLA | Muy fácil: un iframe | Solo como solución de emergencia |
| Flipbook comercial (Heyzine, FlowPaper, Publuu) | Interfaz genérica; quitar su marca es de pago | Fácil: un iframe, pero alto fijo y mal móvil | Descartado: no se puede vestir de HOLA |
| Visor PDF.js propio | Fiel y con texto seleccionable | Malo: exige subir archivos `.mjs` que WordPress no acepta y servir un PDF pesado | Descartado |
| **Revista hojeable propia (imágenes + JSON)** | **Fiel a la maqueta y con interfaz HOLA** | **Bueno: HTML+CSS+JS sin dependencias, cumple las reglas del §12** | **Elegido** |
| Experiencia inmersiva rehecha en HTML (tipo informe anual de Adidas) | La más diferencial y la mejor para SEO | Malo: 61 páginas a mano, módulos enormes | Fase 2, solo para piezas concretas |

Por qué gana el modelo elegido, en concreto:

- **El PDF no se puede servir tal cual.** Pesa 131 MB (2,2 MB por página). Las
  imágenes del visor pesan 64 KB por página en la versión normal y 147 KB en
  alta, y solo se descarga la que se mira. El PDF de descarga se ha
  recomprimido a **15 MB** con las mismas 61 páginas.
- **No hay doble página.** El informe es A4 apaisado: dos páginas juntas
  quedarían a 640 px cada una y la letra se haría ilegible. El visor enseña
  una página cada vez, a todo lo que da la pantalla.
- **Cabe en el módulo Código sin romper las reglas del §12.** El JavaScript no
  lleva ni un `<` ni un `&` (lo comprueba el script de construcción), todo
  cuelga de `#odc-hc27`, arranca protegido contra el doble pegado y termina en
  la marca `ODC-HC27-FIN`, que aparece una sola vez.

## 2. Lo que se encontró en el informe (y conviene corregir en el PDF)

- **El sumario ilustrado (pág. 3) cita páginas que no existen en este PDF.**
  Remite a la «Pág. 102» para Cumplimiento y a las 63, 72, 80 y 88 para Sector
  Primario, Turismo, Universidades y Presidencia, que aquí empiezan en las
  51, 53, 55 y 57. El visor no depende de esos números: lleva su propio mapa de
  capítulos (`contenido.py`). Pero el PDF descargable sigue teniendo el sumario
  mal hasta que se corrija en Canva.
- **Las páginas 60 y 61 son provisionales** («CUMPLIMIENTO?» y «QUÉ SÍ SE PODRÍA
  HABER HECHO», sin contenido). En el sumario del visor el capítulo 13 sale
  marcado «En preparación».
- **Los 76 indicadores (págs. 11 a 16) están dentro de imágenes**, no como
  texto. No se pueden buscar ni leer con lector de pantalla. El visor los
  describe en el texto alternativo, pero la solución buena es la fase 2 (§7).
- **Canva duplica cada texto** en capas superpuestas y parte el texto
  justificado en una línea por bloque. La extracción ya deshace las dos cosas,
  aunque en las páginas con varias columnas el orden de lectura puede saltar.
  Por eso el panel de texto avisa de que la referencia es la página maquetada.

## 3. Qué hace el visor

- Cabecera negra con la caja roja «HOLA? CANARIAS» y el antetítulo «Edición
  presupuestos · 2027»; escenario negro, como la portada.
- Paso de página con flechas, teclado (← → Inicio Fin) y deslizamiento en móvil.
  Transición horizontal de 0,3 s, desactivada con «reducir movimiento».
- **Sumario «¿Qué hay dentro?»**: los capítulos 04 a 12 son tickets de compra en
  los papeles del informe (gris, rosa, arena) con su «¿CUÁNTO HAY?», su
  «¿CUMPLE?», el «Quién es» y la página de la que sale cada cifra.
- **Mientras se lee una consejería**, la barra inferior enseña su cifra («¿Cuánto
  hay? 4.929 M€») y lleva a la página donde está.
- **«¿Qué buscas?»**: 14 temas transversales (vivienda, salud mental,
  dependencia, dinero sin ejecutar, privatización, fichas «Quién es»…). Al
  elegir uno, se atenúan las miniaturas que no tratan el tema y se listan las
  páginas con la frase donde aparece.
- **Buscador** en el texto de las 61 páginas, sin tildes ni mayúsculas, con la
  palabra resaltada en cada resultado.
- **Leer en texto**, **Ampliar** (lupa a pantalla completa, con doble clic en la
  página) y **Enlace a esta página** (`#hc27-p27` abre el visor en la pág. 27).
- **Pantalla completa** y recuerdo de la última página leída («Seguir donde lo
  dejaste»), guardado solo en el navegador de quien lee.
- Si el módulo llega cortado, a los 15 s aparece un aviso con el enlace al PDF
  y la portada sigue visible (§12, probado cortando el módulo a propósito).

## 4. Archivos

| Ruta | Qué es |
|---|---|
| `Módulos divi/DIVI_informe_presupuestos_2027_visor.html` | **El módulo que se pega en Divi** (69 KB) |
| `Módulos divi/DIVI_informe_presupuestos_2027_visor_PLAN-B_modulo.html` | Plan B: solo el HTML (18 KB) |
| `Módulos divi/DIVI_informe_presupuestos_2027_visor_PLAN-B_integracion.html` | Plan B: estilo y script para Opciones del tema > Integración |
| `recursos-visor-2027/subir/` | **Los 185 archivos que se suben a WordPress** (29 MB): 61 páginas × 3 tamaños en WebP, el texto y el PDF |
| `recursos-visor-2027/construir/contenido.py` | Capítulos, tickets, temas y descripciones: **lo único que se edita** |
| `recursos-visor-2027/construir/construir.py` | Genera el módulo, la vista previa y el texto, y comprueba las reglas |
| `recursos-visor-2027/construir/plantilla.html`, `visor.js`, `render_pages.py` | Plantilla, lógica e imágenes |
| `vista-previa-visor-2027.html` | Prueba local dentro de una página que imita los estilos de Divi |

## 5. Publicarlo

1. **Subir `recursos-visor-2027/subir/` entero, de una vez**, en Medios >
   Añadir nuevo (arrastrar los 185 archivos). Tienen que caer en la misma
   carpeta del mes. Si se suben en enero, la carpeta será `/2027/01/`.
   - WordPress acepta WebP desde la 5.8 y `.txt` de serie. El PDF pesa 15 MB:
     comprobar el «Tamaño máximo de archivo» que indica Medios.
   - Si existe acceso FTP, es más limpio subirlos a
     `/wp-content/uploads/hola-canarias-2027/`: WordPress no genera miniaturas
     extra ni renombra nada.
2. **Comprobar la dirección.** Abrir `hc27-p01.webp` en Medios y copiar su URL
   sin el nombre del archivo. Si no es `https://odesocan.org/wp-content/uploads/2026/12/`,
   cambiarla en `BASE_PRODUCCION` de `contenido.py` y reconstruir. Si WordPress
   ha renombrado algún archivo (`hc27-p01-1.webp`), hay que borrarlo y volver a
   subirlo: el visor busca los nombres exactos.
3. **Página en Divi**: sección de **ancho completo** con el módulo **«Código de
   ancho completo»**, sin animación de entrada (Diseño > Animación: ninguna).
   En una sección normal también funciona, a 1.193 px.
4. **Copiar el módulo en UTF-8** (§15; con `pbcopy` a secas se rompen las tildes):

   ```bash
   env __CF_USER_TEXT_ENCODING="0x$(printf %x $(id -u)):0x08000100:0x08000100" pbcopy < "Módulos divi/DIVI_informe_presupuestos_2027_visor.html"
   ```

5. **Comprobar después de publicar** (cambiar `SLUG` por el de la página):

   ```bash
   curl -s "https://odesocan.org/SLUG/?v=$(date +%s)" | grep -c "ODC-HC27-FIN"
   ```

   `1` = entero. `0` = cortado: volver a pegarlo o pasar al plan B.

   ```bash
   curl -s "https://odesocan.org/SLUG/?v=$(date +%s)" | grep -c "√"
   ```

   `0` = tildes bien.

**Plan B**, si se corta dos veces: el archivo `_PLAN-B_modulo.html` va al
módulo Código; el `_PLAN-B_integracion.html` se reparte en Divi > Opciones del
tema > Integración (lo de arriba de la marca CORTE en «head», lo de abajo en
«body»). Ese código se carga en todas las páginas del sitio, pero no hace nada
donde no está `#odc-hc27`. Probado en local.

## 6. Actualizarlo cuando cambie el PDF

```bash
python3 "recursos-visor-2027/construir/construir.py" --pdf "/ruta/al/INFORME PRESUPUESTOS 2027.pdf" --imagenes
```

Si cambia el número de páginas o dónde empieza cada capítulo, antes hay que
tocar `TOTAL_PAGINAS` y `CAPITULOS` en `contenido.py`; el script se niega a
construir si el PDF y `contenido.py` no cuentan las mismas páginas. Después se
vuelven a subir las imágenes y el texto, y se vuelve a pegar el módulo. Las
cifras de los tickets están copiadas del informe con su página de origen: si
el informe cambia una cifra, hay que cambiarla también en `contenido.py`.

Recomprimir el PDF de descarga (Ghostscript, unos dos minutos):

```bash
gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.5 -dPDFSETTINGS=/ebook -dNOPAUSE -dQUIET -dBATCH -sOutputFile="recursos-visor-2027/subir/hc27-informe-presupuestos-2027.pdf" "/ruta/al/INFORME PRESUPUESTOS 2027.pdf"
```

## 7. Pendiente y fase 2

Sin probar, porque no se puede desde aquí:

- **El guardado real en el Divi de producción.** El módulo pesa 69 KB, casi el
  doble que el mayor bloque publicado hasta ahora (36 KB). El §12 apunta a que
  el corte lo dispara el contenido y no el tamaño, y este JavaScript no lleva
  ni `<` ni `&`, pero es terreno nuevo: por eso existe el plan B.
- **iPhone y Android de verdad.** Probado con emulación móvil (375 × 812 y
  812 × 375). En iPhone la pantalla completa es la del propio visor, porque
  Safari no deja poner un elemento a pantalla completa.
- **La capa de accesibilidad de EqualWeb** encima del visor.
- **Google Fonts.** Anton, Playfair Display y Public Sans se cargan de Google,
  como en los demás bloques. Si se quiere evitar la transferencia de IP a
  Google, habría que alojarlas en el propio servidor.

Fase 2, por orden de valor:

1. **Explorador de los 76 indicadores** en HTML: los tickets de las págs. 11 a
   16 como fichas buscables (área, qué mide, fuente). Es lo que convierte el
   informe en herramienta de consulta y resuelve su accesibilidad.
2. **Texto revisado a mano** de las páginas principales, publicado también como
   HTML normal debajo del visor: lectura accesible e indexación en buscadores,
   que ahora solo tienen la portada y el sumario.
3. **Zonas activas en las páginas** (el código QR de la pág. 8, las fuentes de
   cada cifra), con coordenadas en `contenido.py`.
4. **Estadística agregada de lectura** (qué capítulos se abren más), si se
   decide con qué herramienta y con qué consentimiento.
