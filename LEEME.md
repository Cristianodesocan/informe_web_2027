# Informe de Presupuestos 2027 en la web · «HOLA? CANARIAS»

Proyecto completo para publicar en odesocan.org el informe final de 112
páginas y su complemento, el Suplemento «Grandes tenedores». Lleva:

- un visor hojeable del informe con la estética del informe;
- debajo, una portada animada y un lector del suplemento;
- los dos PDF de descarga, ligeros y con texto en el que se puede buscar.

Fuentes:

- **El informe**, construido el 15/12/2026 sobre
  `INFORME PRESUPUESTOS 2027.pdf` (Canva, 112 páginas, 380 MB).
- **El suplemento**, añadido el 16/12/2026 sobre
  `Libreto Grandes Tenedores.pdf` (Canva, 32 páginas verticales, 23 MB).

Las reglas de Divi que se aplican son las de `md/bloque-publicaciones-divi.md`
(apartados 9, 12 y 15), una nota interna del espacio de trabajo de la web.
La decisión de modelo y su comparación con las alternativas están en
`docs/decision-modelo-visor.md`, que se escribió para el borrador de 61
páginas: este archivo lo sustituye en todo lo demás.

---

## 1. Qué se publica

**El visor del informe** (primer módulo Código de ancho completo). Pasa las
112 páginas maquetadas como imágenes ligeras, dentro de una interfaz que sigue
la estética del informe: cabecera negra con la caja roja «HOLA? CANARIAS»,
escenario negro como la portada, sumario de tickets de compra y filtro «¿Qué
buscas?». Incluye:

- **Sumario «¿Qué hay dentro?»**: cada consejería es un ticket con su
  «¿Cuánto hay?», su «¿Cumple?», el «Quién es» y la página de la que sale
  cada cifra.
- **El plátano del sumario (pág. 3) se puede pulsar.** Cada capítulo lleva a
  su página real, lo que salva el desfase de los números impresos (ver §5).
- **«¿Qué buscas?»**: 14 temas transversales que marcan sus páginas en la
  tira de miniaturas y las listan con la frase donde aparece el tema.
- **Buscador** en el texto de las 112 páginas, sin importar tildes ni
  mayúsculas.
- **Leer en texto**, **Ampliar** (lupa), **Pantalla completa**, **enlace a
  cada página** (`#hc27-p27` abre el visor en la pág. 27) y **«Seguir donde
  lo dejaste»**.
- Si el módulo llega cortado, a los 15 segundos aparece un aviso con el
  enlace al PDF.
- **En el móvil en vertical, las páginas van en scroll vertical.** Las 112
  páginas se ponen una debajo de otra, a todo el ancho, para bajar con el
  dedo como en una revista digital:
  - van dentro de un marco del alto de la pantalla, así que el suplemento
    sigue quedando debajo;
  - cada capítulo lleva su rótulo («06 · Sanidad»);
  - la barra inferior dice por qué página y capítulo se va;
  - al tocar una página se abre ampliada;
  - solo se descargan las páginas cercanas a las que se están viendo.

  Siguen funcionando el sumario, el buscador, los temas (atenúan las páginas
  que no tratan el tema), el plátano pulsable y los enlaces a cada página. Al
  girar el móvil en horizontal vuelve el visor de página a página, en la misma
  página, y al revés. Es el mismo módulo: no hay nada más que pegar.

**El Suplemento «Grandes tenedores»** (segundo módulo Código de ancho
completo, justo debajo). Tiene dos partes:

- **Portada animada con el scroll**, en rojo y a todo el ancho:
  - Al bajar por la página, «GRANDES» y «TENEDORES» entran desde los lados.
  - Detrás suben el subtítulo y la descripción.
  - La portada del libreto se endereza mientras sube.
  - Aparecen, una tras otra, las dos cifras del suplemento: el 37 % de la
    pág. 30 y los 26 diputados y diputadas de la pág. 31. Cada una lleva a
    su página.
  - Bajo la descripción va la fuente de los datos de las fichas: las
    declaraciones de bienes de 2023 del Parlamento de Canarias. Se repite en
    la nota del panel «Leer en texto».
  - Se estampa el sello «Son bromas, no mentiras».

  Cada elemento se anima según su propia posición en la pantalla, sin fijar
  nada con `position: sticky`, así que funciona aunque Divi recorte el
  desbordamiento de la página. Con «reducir movimiento» o sin JavaScript,
  todo se ve quieto desde el principio.
- **Lector del libreto**:
  - **En escritorio**, a doble página, como un libreto abierto con su
    pliegue: la portada sola a la derecha, las fichas de dos en dos, el
    simulador (págs. 28-29) entero y la contraportada sola a la izquierda.
  - **En móvil o en vertical**, a una página cada vez, a todo el ancho.
  - **Las páginas se pasan como en papel.** La hoja se dobla desde la
    esquina, enseña el dorso por el pliegue y deja ver la página de debajo,
    con sombra en el doblez y bajo la hoja:
    - **Con el ratón o el dedo**, se agarra y se arrastra. Si se suelta pasada
      la mitad, o con un golpe rápido, termina de pasar; si no, vuelve a su
      sitio.
    - **En escritorio**, la esquina se levanta un poco al acercar el ratón,
      como invitación a pasarla.
    - **En móvil**, el dorso es el reverso del papel, con la página en espejo
      transparentándose.
    - **Flechas, teclado y miniaturas** usan el mismo movimiento.
    - **Sin librerías**: es geometría propia (pliegue, reflejo y recortes),
      para cumplir la regla de Divi de no usar `<` ni `&` en el script.
    - **Con «reducir movimiento»** activado, la página cambia sin animación y
      el gesto de deslizar sigue funcionando.
  - **Sin filtros ni buscador**, porque es corto. Mantiene flechas,
    teclado, deslizamiento, miniaturas, **Leer en texto**, **Ampliar** (la
    lupa abre las dos páginas), **Pantalla completa**, **PDF** y **enlace a
    cada página** (`#hc27s-p12`).
  - La barra inferior dice qué ficha se está viendo («Nº 11 · Jose Alberto
    Díaz-Estébanez / Nº 12 · Javier Pérez Llamas»).

  El texto de las fichas sale de la capa de texto del PDF del suplemento,
  no de un OCR, y cada página tiene un texto alternativo con sus datos: nombre,
  grupo, patrimonio, inmuebles, viviendas y salario.

**Los PDF de descarga**:

- **El del informe** (20,5 MB). El PDF de Canva son imágenes a 300 ppp sin
  texto. Este lleva las páginas a 1.600 px y, debajo, el texto del
  reconocimiento de caracteres en su sitio: se puede buscar, copiar y leer
  con lector de pantalla. Va marcado en español y con los metadatos de
  ODESOCAN.
- **El del suplemento** (2,5 MB, antes 23 MB), recomprimido con su texto
  original.

## 2. Carpetas

| Carpeta | Qué hay |
|---|---|
| `1-subir-a-wordpress/` | **Los 435 archivos de materiales** (unos 54 MB). Del informe, 112 páginas × 3 tamaños (`hc27-…`), su texto (`hc27-texto.txt`) y su PDF. Del suplemento, 32 páginas × 3 tamaños (`hc27s-…`) y su PDF. La web los carga desde GitHub (§3); solo hay que subirlos a WordPress si se decide alojarlos allí |
| `2-pegar-en-divi/` | **Los dos módulos**: `DIVI_informe_presupuestos_2027_visor.html` (81 KB) y `DIVI_suplemento_grandes_tenedores.html` (82 KB) |
| `2-pegar-en-divi/plan-b/` | Por si Divi corta alguno de los dos (§4) |
| `index.html` | Página autónoma con los dos módulos y un pie con los PDF, para verla en GitHub Pages o en local. La genera `construir.py` |
| `3-vista-previa/` | Los dos módulos, uno debajo del otro, en una página que imita los estilos de Divi |
| `construir/` | Todo lo necesario para rehacerlo (§6) |
| `erratas-detectadas.md` | Erratas e incoherencias de los dos PDF |

**El Escritorio está en iCloud.** macOS puede dejar parte de estos archivos
solo en la nube. Antes de subirlos a ningún sitio, haz clic derecho en
`1-subir-a-wordpress` y elige «Descargar ahora», para que estén todos en el
Mac.

Para ver la vista previa hace falta un servidor local, porque el visor carga
el texto con `fetch` y el navegador no lo permite desde un archivo. Desde la
carpeta del proyecto:

```bash
python3 -m http.server 8727
```

Y abrir `http://127.0.0.1:8727/` (la página autónoma, `index.html`) o
`http://127.0.0.1:8727/3-vista-previa/vista-previa-visor-2027.html` (la
prueba con los estilos de Divi).

## 3. Publicarlo

1. **Los materiales ya están publicados.** Los dos módulos cargan sus
   imágenes, el texto y los PDF desde el repositorio público de GitHub a
   través de jsDelivr, una red de distribución gratuita. No hay que subir
   nada a WordPress.
   - **jsDelivr no sirve paquetes de más de 50 MB**, y el repositorio entero
     ocupa unos 57 MB. Con el repositorio entero, jsDelivr responde «403
     Package size exceeded» a una parte de los archivos y salen páginas en
     blanco: es lo que pasó con la etiqueta `v1.0.0`, que ya no se usa.
   - Por eso los materiales van en **dos etiquetas que solo los contienen a
     ellos**, cada una por debajo del límite:
     - `cdn-materiales-v1.1`, con las 432 imágenes y `hc27-texto.txt` (32 MB):
       `https://cdn.jsdelivr.net/gh/Cristianodesocan/informe_web_2027@cdn-materiales-v1.1/`;
     - `cdn-pdf-v1.1`, con los dos PDF (23 MB):
       `https://cdn.jsdelivr.net/gh/Cristianodesocan/informe_web_2027@cdn-pdf-v1.1/`.
   - **Las etiquetas no cambian**, así que la web no cambia aunque se toque la
     rama `main`.
   - **El repositorio tiene que seguir siendo público.** Si se hace privado o
     se borra, la web se queda sin imágenes ni PDF.
   - **jsDelivr tampoco sirve archivos de más de 20 MB.** El PDF del informe
     pesa 20,5 MB (19,5 MiB) y entra justo: si crece, hay que aligerarlo.
   - Para **cambiar los materiales**: se regeneran (§6) y se suben a `main`.
     Después se ejecuta `python3 construir/publicar_cdn.py 1.2 --subir`, que
     crea y sube las dos etiquetas nuevas y dice qué poner en
     `BASE_PRODUCCION` y `BASE_PDF_PRODUCCION` de `construir/contenido.py`.
     Por último se reconstruye y se vuelven a pegar los dos módulos.
   - Para **comprobar que jsDelivr sirve todo**, cada archivo tiene que
     responder 200. Por ejemplo, para la página 4 del suplemento:
     `curl -sI https://cdn.jsdelivr.net/gh/Cristianodesocan/informe_web_2027@cdn-materiales-v1.1/hc27s-p04.webp | head -1`.
2. **Si se prefiere alojarlos en odesocan.org**, se sube
   `1-subir-a-wordpress/` entero a Medios > Añadir nuevo, o por FTP a
   `/wp-content/uploads/hola-canarias-2027/`. Después se pone esa carpeta en
   `BASE_PRODUCCION` y en `BASE_PDF_PRODUCCION`, se reconstruye y se vuelven
   a pegar los módulos.
   - El PDF del informe pesa 20,5 MB: comprueba antes el «Tamaño máximo de
     archivo» que indica Medios.
   - Si WordPress renombra algún archivo (`hc27-p01-1.webp`), hay que
     borrarlo y volver a subirlo: los lectores buscan los nombres exactos.
3. **La página en Divi**: una sección de **ancho completo** con dos módulos
   **«Código de ancho completo»** seguidos:
   - el visor del informe arriba;
   - el suplemento debajo.

   Si van en la misma sección, quedan pegados, que es lo que se busca.
   Ninguno de los dos debe llevar animación de entrada (Diseño > Animación:
   ninguna), porque el suplemento ya trae la suya.
4. **Copiar cada módulo en UTF-8.** Con `pbcopy` a secas se rompen las tildes
   (§15). Desde la carpeta del proyecto, primero el visor:

   ```bash
   env __CF_USER_TEXT_ENCODING="0x$(printf %x $(id -u)):0x08000100:0x08000100" pbcopy < "2-pegar-en-divi/DIVI_informe_presupuestos_2027_visor.html"
   ```

   Se pega en el primer módulo. Después, el suplemento:

   ```bash
   env __CF_USER_TEXT_ENCODING="0x$(printf %x $(id -u)):0x08000100:0x08000100" pbcopy < "2-pegar-en-divi/DIVI_suplemento_grandes_tenedores.html"
   ```

   Se pega en el segundo módulo.
5. **Comprobar después de guardar**, cambiando `SLUG` por el de la página.

   ```bash
   curl -s "https://odesocan.org/SLUG/?v=$(date +%s)" | grep -c -e "ODC-HC27-FIN" -e "ODC-HC27S-FIN"
   ```

   Tiene que salir `2`: los dos módulos han llegado enteros.

   ```bash
   curl -s "https://odesocan.org/SLUG/?v=$(date +%s)" | grep -c "√"
   ```

   Tiene que salir `0`: las tildes están bien.

## 4. Plan B, si Divi corta un módulo

Los dos módulos pesan el doble que cualquier bloque publicado hasta ahora (el
mayor tenía 36 KB). Si el `curl` del paso 5 da menos de `2`, vuelve a pegar
el que falte una vez. Si se corta otra vez, usa su plan B.

**El visor**:

1. `plan-b/visor_1_modulo.html` va en el módulo (solo el HTML, 19 KB).
2. `plan-b/visor_2_integracion.html` va en Divi > Opciones del tema >
   Integración:
   - lo de encima de la marca CORTE, en «Añadir código al head»;
   - lo de debajo, en «Añadir código al body».

**El suplemento**:

1. `plan-b/suplemento_1_modulo.html` va en el módulo (8 KB).
2. `plan-b/suplemento_2_integracion.html` va en el mismo sitio de
   Integración, repartido igual por su marca CORTE.

Ese código se carga en todo el sitio, pero cada script no hace nada donde no
está su bloque (`#odc-hc27` o `#odc-hc27s`).

## 5. Lo que conviene corregir en los PDF

**Informe**:

- **El sumario del plátano (pág. 3) cita páginas equivocadas a partir de
  Educación.** Por ejemplo, Sector Primario «Pág. 63» empieza en la 70 y
  Cumplimiento «Pág. 102» está en la 109. En el visor está resuelto con las
  zonas pulsables, pero el PDF descargable sigue así. La tabla completa está en
  `erratas-detectadas.md`.
- **62 erratas e incoherencias impresas** encontradas al transcribir, como
  «67,8,4M» (pág. 54), «18.1000 estudiantes» (pág. 91), «limozna» (pág. 67) o
  «26,4 años» frente a «24,4 años» (pág. 23). Están todas en
  `erratas-detectadas.md`, con la página. El texto del visor («Leer en
  texto» y el buscador) las copia tal cual, para que coincida con el PDF.
- **El QR de la página 8 no lleva a ninguna web**: contiene el texto
  «1123124afslasfasf,as». Si es parte de la broma, bien. Si no, hay que
  cambiarlo.

**Suplemento**:

- **El PDF no cita la fuente de los datos** de las fichas. ODESOCAN ha
  confirmado que son las declaraciones de bienes de 2023 del Parlamento de
  Canarias, y así figura en la web. Conviene añadirla también al libreto,
  para que la lleve quien descargue el PDF.
- **Varias erratas en los nombres y cargos**, como «Barret0» con un cero o
  «Jose» y «Martin» sin tilde. La lista está en `erratas-detectadas.md`. En el
  texto de la web se ha corregido solo el cero de «Barreto»; lo demás se
  copia tal cual.

## 6. Rehacerlo cuando cambie un PDF

Todo se rehace con un solo script. Necesita:

- Python 3 con `pymupdf` y `Pillow`;
- `node`, para comprobar el JavaScript;
- Ghostscript (`gs`), para el PDF del suplemento;
- las herramientas de Xcode (`swiftc`), solo para el OCR.

**Informe**:

```bash
python3 "construir/construir.py" --pdf "/ruta/al/INFORME PRESUPUESTOS 2027.pdf" --imagenes --pdf-ligero
```

**Suplemento**:

```bash
python3 "construir/construir.py" --suplemento "/ruta/a/Libreto Grandes Tenedores.pdf" --fichas
```

- `--imagenes` rehace las 336 imágenes del informe y `--pdf-ligero`, su PDF.
- `--suplemento` rehace las 96 imágenes del suplemento y su PDF.
- `--fichas` vuelve a sacar del PDF los datos de las 26 fichas a
  `construir/suplemento-fichas.json`. Si se habían corregido a mano, se
  pierden.
- Sin opciones, solo rehace los módulos, el texto y la vista previa. Basta
  si se ha tocado alguno de estos archivos:
  - `contenido.py`;
  - `contenido_suplemento.py`;
  - `texto-revisado.json`;
  - `suplemento-fichas.json`.
- `--ocr` vuelve a pasar el reconocimiento de caracteres del informe
  (Vision, de macOS) y deja el resultado en `construir/ocr/`.
- **El texto del informe no sale del OCR directamente**: está en
  `construir/texto-revisado.json`, revisado página a página contra la imagen.
  Si cambian páginas, hay que corregir esas páginas a mano en ese archivo. Un
  bloque es `["tipo", "texto"]`, con estos tipos:
  - `h`: titular;
  - `s`: subtítulo;
  - `p`: párrafo;
  - `d`: dato destacado;
  - `l`: fila de lista o ticket;
  - `n`: nota.
- Si cambia el número de páginas o dónde empieza un capítulo del informe,
  antes hay que tocar `TOTAL_PAGINAS`, `CAPITULOS` y `ZONAS` en
  `contenido.py`. Las cifras de los tickets también están copiadas allí, cada
  una con su página de origen.
- La portada animada del suplemento se edita en `PORTADA` de
  `contenido_suplemento.py`:
  - título;
  - subtítulo;
  - descripción;
  - las dos cifras, con su página;
  - el sello.

Después de reconstruir, hay que volver a subir lo que haya cambiado en
`1-subir-a-wordpress/` y volver a pegar el módulo que haya cambiado.

## 7. Qué está comprobado y qué no

Comprobado en local, dentro de una página que imita los estilos hostiles de
Divi, a 1.440 × 900 y en móvil (375 × 812).

**Visor del informe**:

- arranca y las 13 zonas del plátano llevan a su página;
- en móvil vertical (375 × 812), el scroll vertical cabe en una pantalla,
  con la barra inferior en una línea:
  - al bajar, la barra dice la página y el capítulo;
  - solo se cargan las páginas cercanas;
  - el plátano salta a la página 19, enseñando su rótulo de capítulo;
  - tocar una página abre la lupa;
  - el tema «Vivienda» marca 17 páginas;
  - al girar a horizontal y volver, se conserva la página;
- funcionan los tickets del sumario, el buscador («antidepresivos»: 6 veces
  en 3 páginas), los temas y el panel de texto con titulares, datos y listas;
- un enlace a una página (`#hc27-p30`) abre el visor en ella y lo deja a la
  vista bajo la cabecera fija.

**Suplemento**:

- la portada se anima por partes al bajar: primero el título y la portada
  del libreto, luego el texto, luego las cifras y el sello;
- en escritorio va a doble página: portada sola a la derecha, simulador
  28-29 entero, contraportada sola a la izquierda;
- en móvil va a una página, de 359 × 511 px;
- el pase de página dobla la hoja en los dos sentidos, con las flechas y
  arrastrando. Un arrastre lento y corto devuelve la hoja a su sitio, y uno
  rápido la pasa. La esquina se asoma con el ratón y se recoge al apartarlo.
  Tras pases seguidos no queda ninguna capa colgando;
- funcionan la lupa a doble página, «Leer en texto», las miniaturas, el
  teclado (Inicio y Fin), los enlaces de las cifras a las págs. 30 y 31 y el
  enlace directo `#hc27s-p29`.

**Los dos**:

- no hay desbordes horizontales, ni imágenes rotas, ni errores en la consola;
- cada uno responde solo a su propio teclado y a sus propios enlaces;
- los archivos para Divi tienen el JavaScript sin `<` ni `&` y la marca de
  cierre una sola vez;
- el PDF ligero del informe tiene 112 páginas, se puede buscar y va marcado
  en español.

Sin probar, porque no se puede desde aquí:

- **El guardado en el Divi de producción**, con módulos de 81 y 82 KB. Para
  eso está el plan B.
- **La fluidez del pase de página en móviles modestos.** Cada fotograma
  recalcula recortes y sombras; en un ordenador va suelto, pero hay que
  probarlo en un Android de gama baja.
- **iPhone y Android de verdad.** Solo se ha probado con emulación.
- **La capa de accesibilidad de EqualWeb** encima de los dos módulos.
- **Google Fonts.** Las fuentes Anton, Playfair Display y Public Sans se
  cargan de Google, como en los demás bloques.
- **jsDelivr.** Las imágenes, el texto y los PDF se sirven desde jsDelivr,
  así que ese servicio recibe la dirección IP de quien visita la página, igual
  que Google con las fuentes. Si se quiere evitar, hay que alojarlos en
  odesocan.org (§3, paso 2).

Pendiente de revisión humana:

- **La descripción de la portada del suplemento**: es un borrador.

Fuera de este proyecto:

- **El explorador de los 76 indicadores**, por decisión de ODESOCAN. Los
  tickets de las págs. 11 a 16 sí están transcritos en el texto del visor.
- **El informe en texto debajo del visor**, retirado por decisión de
  ODESOCAN. Sin él, los buscadores apenas ven el contenido del informe: las
  páginas son imágenes y el texto del visor se carga aparte. Si más adelante
  se quiere recuperar para buscadores o lectores de pantalla, se puede
  generar otra vez desde `construir/texto-revisado.json`.
- **La estadística de lectura**, que requiere decidir antes la herramienta y
  el consentimiento.
