# Informe de Presupuestos 2027 en la web · «HOLA? CANARIAS»

Visor interactivo del **Informe de Presupuestos Generales de Canarias 2027** de
ODESOCAN (Observatorio de Derechos Sociales de Canarias) y de su complemento,
el **Suplemento «Grandes tenedores»**, preparados para publicarse en
odesocan.org con Divi Builder.

## Verlo en el navegador

[`index.html`](index.html) es una página autónoma con los dos módulos, uno
debajo del otro, que carga las imágenes y los PDF del propio repositorio.
En el móvil en vertical, el informe pasa a scroll vertical, con las páginas
una debajo de otra, y el suplemento se lee página a página.
Para verla publicada, se activa GitHub Pages en *Settings > Pages > Build and
deployment*, con «Deploy from a branch», la rama `main` y la carpeta `/
(root)`. Queda en
`https://cristianodesocan.github.io/informe_web_2027/`.

## Bloques para pegar en Divi

| Archivo | Dónde va |
|---|---|
| [`2-pegar-en-divi/DIVI_informe_presupuestos_2027_visor.html`](2-pegar-en-divi/DIVI_informe_presupuestos_2027_visor.html) | Primer módulo **«Código de ancho completo»**: el visor del informe (112 páginas) |
| [`2-pegar-en-divi/DIVI_suplemento_grandes_tenedores.html`](2-pegar-en-divi/DIVI_suplemento_grandes_tenedores.html) | Segundo módulo, justo debajo y en la misma sección: el suplemento (32 páginas) |
| [`2-pegar-en-divi/plan-b/`](2-pegar-en-divi/plan-b/) | Versiones partidas, por si Divi corta algún módulo al guardarlo |

Los módulos cargan las imágenes, el texto y los PDF de
[`1-subir-a-wordpress/`](1-subir-a-wordpress/) desde este mismo repositorio, a
través de jsDelivr. Como jsDelivr no sirve repositorios de más de 50 MB, los
materiales van en dos etiquetas que solo los contienen a ellos:

- `cdn-materiales-v1.1`: las imágenes y el texto (32 MB);
- `cdn-pdf-v1.1`: los dos PDF (23 MB).

Las crea [`construir/publicar_cdn.py`](construir/publicar_cdn.py). No hay que
subir nada a WordPress, pero **el repositorio tiene que seguir siendo
público**. Para alojarlos en odesocan.org, se cambian `BASE_PRODUCCION` y
`BASE_PDF_PRODUCCION` en `construir/contenido.py` y se reconstruye.

Los pasos completos, con las comprobaciones después de publicar y el plan B,
están en **[LEEME.md](LEEME.md)**.

## Qué hay en el repositorio

| Carpeta | Contenido |
|---|---|
| `1-subir-a-wordpress/` | 435 archivos para la biblioteca de medios: las páginas en WebP en tres tamaños (`hc27-…` el informe, `hc27s-…` el suplemento), el texto del informe y los dos PDF de descarga |
| `2-pegar-en-divi/` | Los dos módulos de Divi y su plan B |
| `index.html` | Página autónoma con los dos módulos, para verla en GitHub Pages o en local |
| `3-vista-previa/` | Los dos módulos dentro de una página que imita los estilos de Divi |
| `construir/` | Scripts, plantillas y contenido editorial para rehacerlo todo |
| `docs/` | Nota con la decisión del modelo de presentación |
| `LEEME.md` | Guía de publicación y mantenimiento |
| `erratas-detectadas.md` | Erratas e incoherencias encontradas en los dos PDF |

Para ver la vista previa en local:

```bash
python3 -m http.server 8727
```

Y abrir `http://127.0.0.1:8727/` (la página autónoma) o
`http://127.0.0.1:8727/3-vista-previa/vista-previa-visor-2027.html` (la
prueba con los estilos de Divi).

## Rehacerlo

```bash
python3 construir/construir.py
```

Rehace los dos módulos, el texto, la vista previa e `index.html`, y comprueba las reglas de
Divi: el JavaScript no puede llevar `<` ni `&`, y cada módulo termina en su
marca de cierre (`ODC-HC27-FIN` y `ODC-HC27S-FIN`). Las opciones para
regenerar imágenes, PDF, OCR y fichas a partir de los PDF originales de Canva
están en el LEEME. Los PDF originales no están en el repositorio, por su
tamaño.

## Pendiente de revisión

- La descripción de la portada animada del suplemento es un borrador.
- La lista de `erratas-detectadas.md` hay que comprobarla en Canva antes de
  corregir los PDF.
