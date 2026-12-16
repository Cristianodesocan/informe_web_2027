(function () {
  'use strict';
  /* Regla de Divi: en este script no puede aparecer el signo menor que ni el ampersand.
     Por eso las comparaciones se escriben con mayor que y no hay operadores lógicos de ampersand. */
  var root = document.getElementById('odc-hc27s');
  if (!root) { return; }
  if (root.getAttribute('data-arrancado') === 'si') { return; }
  root.setAttribute('data-arrancado', 'si');

  var CFG = /*CONFIG*/;
  var BASE = root.getAttribute('data-base') || '';
  var TOTAL = CFG.total;
  var PRE = CFG.prefijo;
  var ALTO = 2131;

  function uno(sel) { return root.querySelector(sel); }
  function todos(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function crea(etiqueta, clase, texto) {
    var el = document.createElement(etiqueta);
    if (clase) { el.className = clase; }
    if (texto !== undefined) { el.textContent = texto; }
    return el;
  }

  var portada = uno('.hs-portada');
  var escenario = uno('.hs-escenario');
  var hoja = uno('.hs-hoja');
  var cuerpo = uno('.hs-cuerpo');
  var tira = uno('.hs-tira');
  var vivo = uno('[data-vivo]');
  var lupa = document.getElementById('odc-hc27s-lupa');
  var reduceMov = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  var mqDoble = window.matchMedia ? window.matchMedia('(min-width: 56rem) and (orientation: landscape)') : null;

  var doble = true;
  var vistas = [];
  var indice = -1;
  var panelAbierto = false;
  var focoPrevio = null;
  var hueco = null;
  var zoom = 1.6;
  var avisoReloj = null;

  /* ---------- utilidades ---------- */
  function dos(n) { return n > 9 ? String(n) : '0' + n; }
  function url(n, tipo) { return BASE + PRE + '-p' + dos(n) + (tipo ? '-' + tipo : '') + '.webp'; }
  function limita(n) { return Math.max(1, Math.min(TOTAL, n)); }
  function enfoca(el) { if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } } }
  function esMovil() { return window.matchMedia ? window.matchMedia('(max-width: 47.99rem)').matches : false; }
  function vista() { return vistas[indice] || [1]; }
  function altDe(n) {
    return 'Página ' + n + ' de ' + TOTAL + ' del suplemento. ' + (CFG.alt[String(n)] || '') + ' Pulsa «Leer en texto» para leer su contenido.';
  }
  function aviso(texto, ms) {
    var el = uno('.hs-aviso');
    el.textContent = texto;
    el.hidden = false;
    clearTimeout(avisoReloj);
    avisoReloj = setTimeout(function () { el.hidden = true; }, ms || 2600);
  }
  function alLector() {
    if (root.classList.contains('es-inmersivo')) { return; }
    cuerpo.scrollIntoView({ block: 'start', behavior: reduceMov ? 'auto' : 'smooth' });
  }

  /* ---------- vistas: a doble página en escritorio, de una en una en móvil ---------- */
  function calculaVistas() {
    vistas = [];
    var n;
    if (doble) {
      vistas.push([1]);
      for (n = 2; TOTAL - 1 >= n; n += 2) { vistas.push([n, n + 1]); }
      if (TOTAL % 2 === 0) { vistas.push([TOTAL]); }
    } else {
      for (n = 1; TOTAL >= n; n++) { vistas.push([n]); }
    }
  }
  function vistaDe(p) {
    for (var i = 0; vistas.length > i; i++) { if (vistas[i].indexOf(p) !== -1) { return i; } }
    return 0;
  }
  function tipoSegunAncho() {
    var ancho = hoja.getBoundingClientRect().width / (doble ? 2 : 1) * Math.min(window.devicePixelRatio || 1, 2);
    return ancho > 820 ? '' : 'm';
  }

  /* ---------- página quieta ---------- */
  function pinta(alEntrar) {
    var v = vista();
    var tipo = tipoSegunAncho();
    var capa = crea('div', 'hs-vista');
    if (doble) {
      if (v.length === 2) { capa.classList.add('es-par'); } else { capa.classList.add(v[0] === 1 ? 'solo-dcha' : 'solo-izq'); }
    }
    var imgs = v.map(function (p) {
      var img = crea('img');
      img.alt = altDe(p);
      img.decoding = 'async';
      img.draggable = false;
      img.width = 1500;
      img.height = ALTO;
      img.setAttribute('data-p', p);
      img.addEventListener('error', function () {
        aviso('No se ha podido cargar la página ' + p + '. Puedes leer el suplemento en PDF.', 6000);
        if (window.console) { window.console.warn('[ODC-HC27S] No se encuentra ' + img.src + ': revisa data-base.'); }
      });
      img.src = url(p, tipo);
      capa.appendChild(img);
      return img;
    });
    var miIndice = indice;
    hoja.appendChild(capa);
    var hecho = false;
    function entra() {
      if (hecho) { return; }
      hecho = true;
      if (indice !== miIndice) {
        capa.remove();
      } else {
        todos('.hs-hoja .hs-vista').forEach(function (vieja) { if (vieja !== capa) { vieja.remove(); } });
      }
      if (alEntrar) { alEntrar(); }
    }
    var esperas = imgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : Promise.resolve(); });
    Promise.all(esperas).then(entra, entra);
    setTimeout(entra, 2500);
  }

  function precarga(i) {
    if (vistas[i]) { vistas[i].forEach(function (p) { var im = new Image(); im.src = url(p, tipoSegunAncho()); }); }
  }

  /* ---------- pasar la hoja ----------
     Un pase de página es siempre «de la vista f a la vista g» (g la siguiente) y se mide con
     t: 0 es la hoja de la derecha de f sin tocar; 1, la hoja ya pasada, que enseña la vista g.
     Ir hacia atrás es el mismo pase hecho al revés, de 1 a 0.
     La esquina de la hoja (B) se lleva al punto C; el pliegue es la mediatriz de B y C. La parte
     de la hoja que queda al otro lado del pliegue se refleja sobre él y enseña el dorso. */
  var vt = null;
  var DURACION = 820;

  function punto(x, y) { return { x: x, y: y }; }
  function medidas() {
    var r = hoja.getBoundingClientRect();
    var P = doble ? r.width / 2 : r.width;
    return { W: r.width, H: r.height, P: P, lomo: doble ? P : 0, x: r.left, y: r.top };
  }
  function paginasDe(i) {
    var v = vistas[i];
    if (!doble) { return { izq: null, der: v[0] }; }
    if (v.length === 2) { return { izq: v[0], der: v[1] }; }
    return v[0] === 1 ? { izq: null, der: 1 } : { izq: v[0], der: null };
  }
  function limitaPunto(c, m, esquina) {
    var yLomo = esquina === 'arriba' ? 0 : m.H;
    var dx = c.x - m.lomo;
    var dy = c.y - yLomo;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > m.P) { c = punto(m.lomo + dx * m.P / dist, yLomo + dy * m.P / dist); }
    var yOtro = esquina === 'arriba' ? m.H : 0;
    var diagonal = Math.sqrt(m.P * m.P + m.H * m.H);
    dx = c.x - m.lomo;
    dy = c.y - yOtro;
    dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > diagonal) { c = punto(m.lomo + dx * diagonal / dist, yOtro + dy * diagonal / dist); }
    return c;
  }
  function puntoDeT(t, m, esquina) {
    var alza = Math.sin(Math.PI * t) * m.H * 0.18;
    return limitaPunto(punto(m.lomo + m.P - t * 2 * m.P, esquina === 'arriba' ? alza : m.H - alza), m, esquina);
  }
  function tDe(c, m) { return Math.max(0, Math.min(1, (m.lomo + m.P - c.x) / (2 * m.P))); }
  function recorta(pts, M, n) {
    var sal = [];
    for (var i = 0; pts.length > i; i++) {
      var a = pts[i];
      var b = pts[(i + 1) % pts.length];
      var da = (a.x - M.x) * n.x + (a.y - M.y) * n.y;
      var db = (b.x - M.x) * n.x + (b.y - M.y) * n.y;
      if (da >= 0) { sal.push(a); }
      if ((da >= 0) !== (db >= 0)) {
        var k = da / (da - db);
        sal.push(punto(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k));
      }
    }
    return sal;
  }
  function refleja(p, M, n) {
    var s = 2 * ((p.x - M.x) * n.x + (p.y - M.y) * n.y);
    return punto(p.x - s * n.x, p.y - s * n.y);
  }
  function poligono(pts, dx) {
    if (pts.length === 0) { return 'polygon(0px 0px, 0px 0px, 0px 0px)'; }
    return 'polygon(' + pts.map(function (p) { return (p.x - dx).toFixed(1) + 'px ' + p.y.toFixed(1) + 'px'; }).join(', ') + ')';
  }
  function recorte(el, valor) { el.style.clipPath = valor; el.style.webkitClipPath = valor; }
  /* Degradado perpendicular al pliegue, con las paradas medidas en píxeles desde la línea del pliegue */
  function degradado(g, M, cajaX, cajaW, H, paradas) {
    var angulo = Math.atan2(g.x, -g.y) * 180 / Math.PI;
    var largo = Math.abs(cajaW * g.x) + Math.abs(H * g.y);
    var s = largo / 2 + (M.x - (cajaX + cajaW / 2)) * g.x + (M.y - H / 2) * g.y;
    var trozos = ['rgba(0,0,0,0) 0px', 'rgba(0,0,0,0) ' + s.toFixed(1) + 'px'];
    paradas.forEach(function (q) { trozos.push(q[1] + ' ' + (s + q[0]).toFixed(1) + 'px'); });
    return 'linear-gradient(' + angulo.toFixed(2) + 'deg, ' + trozos.join(', ') + ')';
  }

  function imagenVolteo(p, tipo) {
    var im = crea('img');
    im.alt = '';
    im.draggable = false;
    im.src = url(p, tipo);
    return im;
  }
  function trozoHoja(clase, x, ancho, p, tipo) {
    var d = crea('div', clase);
    d.style.left = x + 'px';
    d.style.width = ancho + 'px';
    if (p) { d.appendChild(imagenVolteo(p, tipo)); d.classList.add('con-pag'); }
    return d;
  }

  function creaVolteo(f, g, esquina) {
    var m = medidas();
    var tipo = tipoSegunAncho();
    var pf = paginasDe(f);
    var pg = paginasDe(g);
    var capa = crea('div', 'hs-volteo');
    capa.setAttribute('aria-hidden', 'true');
    var els = {};
    if (doble) {
      capa.appendChild(trozoHoja('hs-vt-fondo', 0, m.P, pf.izq, tipo));
      capa.appendChild(trozoHoja('hs-vt-fondo', m.P, m.P, pg.der, tipo));
      capa.appendChild(crea('div', 'hs-vt-lomo'));
    } else {
      capa.appendChild(trozoHoja('hs-vt-fondo', 0, m.P, pg.der, tipo));
    }
    els.sombra = crea('div', 'hs-vt-sombra');
    els.sombra.style.left = '0px';
    els.sombra.style.width = m.W + 'px';
    capa.appendChild(els.sombra);
    els.frente = trozoHoja('hs-vt-frente', m.lomo, m.P, pf.der, tipo);
    capa.appendChild(els.frente);
    els.caja = crea('div', 'hs-vt-dorso-caja');
    els.dorso = crea('div', 'hs-vt-dorso');
    els.dorso.style.width = m.P + 'px';
    els.dorso.style.height = m.H + 'px';
    if (doble) {
      if (pg.izq) { els.dorso.appendChild(imagenVolteo(pg.izq, tipo)); }
    } else {
      var espejo = imagenVolteo(pf.der, tipo);
      espejo.className = 'hs-vt-espejo';
      els.dorso.appendChild(espejo);
      els.dorso.appendChild(crea('div', 'hs-vt-papel'));
    }
    els.caja.appendChild(els.dorso);
    capa.appendChild(els.caja);
    var ox = Math.min(0, m.lomo - m.P);
    els.brillo = crea('div', 'hs-vt-brillo');
    els.brillo.style.left = ox + 'px';
    els.brillo.style.width = (m.W - ox) + 'px';
    capa.appendChild(els.brillo);
    hoja.appendChild(capa);
    hoja.classList.add('volteando');
    vt = { f: f, g: g, m: m, esquina: esquina, capa: capa, els: els, ox: ox, raf: 0, reloj: 0, c: null, alAcabar: null, asomo: 0, saliendo: false };
    return vt;
  }

  function dibuja(c) {
    var m = vt.m;
    var els = vt.els;
    vt.c = c;
    var B = punto(m.lomo + m.P, vt.esquina === 'arriba' ? 0 : m.H);
    var dx = c.x - B.x;
    var dy = c.y - B.y;
    var largo = Math.sqrt(dx * dx + dy * dy);
    if (1 > largo) {
      recorte(els.frente, 'none');
      recorte(els.dorso, poligono([], 0));
      els.sombra.style.background = 'none';
      els.brillo.style.background = 'none';
      els.caja.style.filter = 'none';
      return;
    }
    var n = punto(dx / largo, dy / largo);
    var M = punto((B.x + c.x) / 2, (B.y + c.y) / 2);
    var hojaPts = [punto(m.lomo, 0), punto(m.lomo + m.P, 0), punto(m.lomo + m.P, m.H), punto(m.lomo, m.H)];
    var queda = recorta(hojaPts, M, n);
    var vuelta = recorta(hojaPts, M, punto(-n.x, -n.y));
    var solapa = vuelta.map(function (p) { return refleja(p, M, n); });
    recorte(els.frente, poligono(queda, m.lomo));
    /* Dorso: se coloca donde quedará al final (a la izquierda del lomo), se refleja sobre el lomo
       y luego sobre el pliegue. Las dos reflexiones juntas son esta matriz. */
    var x0 = m.lomo - m.P;
    var Mn = M.x * n.x + M.y * n.y;
    var a = 2 * n.x * n.x - 1;
    var b = 2 * n.x * n.y;
    var cc = -2 * n.x * n.y;
    var d = 1 - 2 * n.y * n.y;
    var e = 2 * m.lomo * (1 - 2 * n.x * n.x) + 2 * Mn * n.x + a * x0;
    var f = -4 * m.lomo * n.x * n.y + 2 * Mn * n.y + b * x0;
    els.dorso.style.transform = 'matrix(' + [a, b, cc, d, e, f].map(function (v) { return v.toFixed(5); }).join(',') + ')';
    recorte(els.dorso, poligono(vuelta.map(function (p) { return punto(2 * m.lomo - p.x - x0, p.y); }), 0));
    /* Sombras: más intensas a mitad del pase, nulas con la hoja plana */
    var t = tDe(c, m);
    var fuerza = Math.min(1, Math.sin(Math.PI * t) * 2.4 + 0.15);
    var ancho = Math.min(80, largo * 0.32) + 10;
    recorte(els.sombra, poligono(vuelta, 0));
    els.sombra.style.background = degradado(punto(-n.x, -n.y), M, 0, m.W, m.H,
      [[0.5, 'rgba(0,0,0,' + (0.45 * fuerza).toFixed(3) + ')'], [ancho, 'rgba(0,0,0,0)']]);
    recorte(els.brillo, poligono(solapa, vt.ox));
    els.brillo.style.background = degradado(n, M, vt.ox, m.W - vt.ox, m.H,
      [[0.5, 'rgba(0,0,0,' + (0.32 * fuerza).toFixed(3) + ')'], [ancho * 0.55, 'rgba(0,0,0,' + (0.06 * fuerza).toFixed(3) + ')'],
       [ancho * 1.1, 'rgba(255,255,255,' + (0.14 * fuerza).toFixed(3) + ')'], [ancho * 2, 'rgba(255,255,255,0)']]);
    els.caja.style.filter = 'drop-shadow(0 0 ' + (6 + 10 * fuerza).toFixed(1) + 'px rgba(0,0,0,' + (0.38 * fuerza).toFixed(3) + '))';
  }

  function suaviza(p) { return p > 0.5 ? 1 - Math.pow(-2 * p + 2, 3) / 2 : 4 * p * p * p; }

  function animaHasta(tMeta, duracion, alAcabar) {
    var mio = vt;
    var m = vt.m;
    var c0 = vt.c || puntoDeT(tMeta === 1 ? 0 : 1, m, vt.esquina);
    var t0 = tDe(c0, m);
    var base = puntoDeT(t0, m, vt.esquina);
    var desvio = punto(c0.x - base.x, c0.y - base.y);
    var dura = duracion * Math.max(0.35, Math.abs(tMeta - t0));
    var inicio = 0;
    window.cancelAnimationFrame(vt.raf);
    clearTimeout(vt.reloj);
    vt.alAcabar = alAcabar;
    if (alAcabar) { vt.reloj = setTimeout(function () { if (vt === mio) { remata(); } }, dura + 600); }
    function paso(ahora) {
      if (vt !== mio) { return; }
      if (!inicio) { inicio = ahora; }
      var p = Math.min(1, (ahora - inicio) / dura);
      var s = suaviza(p);
      var c = puntoDeT(t0 + (tMeta - t0) * s, m, vt.esquina);
      dibuja(punto(c.x + desvio.x * (1 - s), c.y + desvio.y * (1 - s)));
      if (p >= 1) {
        var fin = vt.alAcabar;
        vt.alAcabar = null;
        clearTimeout(vt.reloj);
        if (fin) { fin(); }
        return;
      }
      vt.raf = window.requestAnimationFrame(paso);
    }
    vt.raf = window.requestAnimationFrame(paso);
  }

  function quitaVolteo() {
    if (!vt) { return; }
    window.cancelAnimationFrame(vt.raf);
    clearTimeout(vt.reloj);
    vt.capa.remove();
    vt = null;
    hoja.classList.remove('volteando');
  }

  /* Termina ya el pase en curso: lo deja en su página final o, si era un asomo, lo quita */
  function remata() {
    if (!vt) { return; }
    window.cancelAnimationFrame(vt.raf);
    clearTimeout(vt.reloj);
    var fin = vt.alAcabar;
    vt.alAcabar = null;
    if (fin) { fin(); } else { quitaVolteo(); }
  }

  /* La página final se pinta quieta debajo y, cuando ya está, se quita el pase */
  function terminaVolteo(final) {
    var mio = vt;
    vt = null;
    window.cancelAnimationFrame(mio.raf);
    clearTimeout(mio.reloj);
    var cambia = indice !== final;
    indice = final;
    pinta(function () {
      mio.capa.remove();
      if (!vt) { hoja.classList.remove('volteando'); }
    });
    if (cambia) { actualiza({}); }
  }

  function esperaImagenes(alListo) {
    var imgs = Array.prototype.slice.call(vt.capa.querySelectorAll('img'));
    var listo = false;
    function sigue() { if (!listo) { listo = true; alListo(); } }
    Promise.all(imgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : Promise.resolve(); })).then(sigue, sigue);
    setTimeout(sigue, 450);
  }

  function volteaSolo(f, g, alReves) {
    creaVolteo(f, g, 'abajo');
    var mio = vt;
    var final = alReves ? f : g;
    dibuja(puntoDeT(alReves ? 1 : 0, vt.m, 'abajo'));
    vt.alAcabar = function () { terminaVolteo(final); };
    esperaImagenes(function () {
      if (vt !== mio) { return; }
      animaHasta(alReves ? 0 : 1, DURACION, function () { terminaVolteo(final); });
    });
  }

  function irA(pagina, opciones) {
    opciones = opciones || {};
    if (vt) { remata(); }
    var i = vistaDe(limita(parseInt(pagina, 10) || 1));
    if (i === indice) { if (!opciones.forzar) { return; } }
    var antes = indice;
    var anima = !(reduceMov || opciones.inicial || opciones.forzar || antes === -1);
    if (anima) { anima = medidas().W > 0; }
    indice = i;
    if (anima) {
      if (i > antes) { volteaSolo(antes, i, false); } else { volteaSolo(i, antes, true); }
    } else {
      pinta();
    }
    actualiza(opciones);
    precarga(i + 1);
    precarga(i - 1);
  }

  function actualiza(opciones) {
    var v = vista();
    var primera = v[0];
    var ultima = v[v.length - 1];
    uno('.hs-folio-n').textContent = v.length === 2 ? 'Págs. ' + primera + '-' + ultima : 'Pág. ' + primera;
    uno('.hs-etiqueta').textContent = v.map(function (p) { return CFG.etiquetas[String(p)] || ''; })
      .filter(function (t, k, a) { return t !== '' ? a.indexOf(t) === k : false; }).join(' / ');
    uno('.hs-progreso span').style.width = (ultima / TOTAL * 100) + '%';
    uno('.hs-ant').disabled = indice === 0;
    uno('.hs-sig').disabled = indice === vistas.length - 1;
    todos('.hs-mini').forEach(function (li) {
      var p = Number(li.getAttribute('data-p'));
      var es = v.indexOf(p) !== -1;
      li.classList.toggle('es-actual', es);
      var bt = li.querySelector('button');
      if (p === primera) { bt.setAttribute('aria-current', 'page'); centraMini(li); } else { bt.removeAttribute('aria-current'); }
    });
    if (!opciones.inicial) {
      if (window.history.replaceState) { window.history.replaceState(null, '', '#' + PRE + '-p' + primera); }
      vivo.textContent = (v.length === 2 ? 'Páginas ' + primera + ' y ' + ultima : 'Página ' + primera) + ' de ' + TOTAL + '. ' + uno('.hs-etiqueta').textContent;
    }
    if (panelAbierto) { pintaTexto(); }
  }

  function centraMini(li) {
    var objetivo = li.offsetLeft - (tira.clientWidth - li.offsetWidth) / 2;
    if (tira.scrollTo) { tira.scrollTo({ left: Math.max(0, objetivo), behavior: reduceMov ? 'auto' : 'smooth' }); } else { tira.scrollLeft = Math.max(0, objetivo); }
  }

  function construyeTira() {
    var frag = document.createDocumentFragment();
    for (var n = 1; TOTAL >= n; n++) {
      var li = crea('li', 'hs-mini');
      li.setAttribute('data-p', n);
      if (n % 2 === 0) { li.classList.add('empieza-par'); }
      var bt = crea('button');
      bt.type = 'button';
      bt.setAttribute('aria-label', 'Página ' + n + (CFG.etiquetas[String(n)] ? ', ' + CFG.etiquetas[String(n)] : ''));
      var im = crea('img');
      im.alt = '';
      im.loading = 'lazy';
      im.decoding = 'async';
      im.width = 240;
      im.height = 341;
      im.src = url(n, 't');
      bt.appendChild(im);
      bt.appendChild(crea('span', 'hs-mini-n', String(n)));
      li.appendChild(bt);
      frag.appendChild(li);
    }
    tira.appendChild(frag);
  }

  /* ---------- texto ---------- */
  var ETIQUETAS = { h: 'h3', s: 'p', p: 'p', d: 'p', l: 'p', n: 'p' };
  function pintaTexto() {
    var caja = uno('.hs-texto-cuerpo');
    var v = vista();
    uno('#hc27s-texto-tit').textContent = v.length === 2 ? 'Págs. ' + v[0] + '-' + v[1] + ' en texto' : 'Pág. ' + v[0] + ' en texto';
    caja.textContent = '';
    v.forEach(function (p) {
      caja.appendChild(crea('p', 'hs-t-pag', 'Página ' + p));
      var d = CFG.desc[String(p)];
      if (d) { caja.appendChild(crea('p', 'hs-desc', 'Imagen: ' + d)); }
      (CFG.textos[p - 1] || []).forEach(function (b) {
        caja.appendChild(crea(ETIQUETAS[b[0]] || 'p', 'hs-t-' + b[0], b[1]));
      });
    });
  }
  function marcaBotones() {
    uno('[data-accion="texto"]').setAttribute('aria-expanded', panelAbierto ? 'true' : 'false');
    cuerpo.classList.toggle('con-panel', panelAbierto);
  }
  function abrePanel() {
    if (panelAbierto) { cierraPanel(); return; }
    focoPrevio = document.activeElement;
    var panel = document.getElementById('hc27s-texto');
    panel.hidden = false;
    panel.scrollTop = 0;
    panelAbierto = true;
    marcaBotones();
    pintaTexto();
    enfoca(panel.querySelector('.hs-cerrar'));
  }
  function cierraPanel(sinFoco) {
    if (!panelAbierto) { return; }
    document.getElementById('hc27s-texto').hidden = true;
    panelAbierto = false;
    marcaBotones();
    if (!sinFoco) { enfoca(focoPrevio || escenario); }
  }

  /* ---------- lupa ---------- */
  function abreLupa(fx, fy) {
    var v = vista();
    var fila = lupa.querySelector('.hs-lupa-fila');
    fila.textContent = '';
    v.forEach(function (p) {
      var img = crea('img');
      img.alt = altDe(p);
      img.width = 1500;
      img.height = ALTO;
      img.src = url(p, '');
      fila.appendChild(img);
    });
    lupa.querySelector('.hs-lupa-tit').textContent = (v.length === 2 ? 'Págs. ' + v[0] + '-' + v[1] : 'Pág. ' + v[0]) + ' ampliada';
    lupa.hidden = false;
    document.documentElement.classList.add('odc-hc27s-bloqueo');
    zoom = 1.6;
    aplicaZoom(fx, fy);
    enfoca(lupa.querySelector('.hs-lupa-marco'));
  }
  function aplicaZoom(fx, fy) {
    var fila = lupa.querySelector('.hs-lupa-fila');
    var marco = lupa.querySelector('.hs-lupa-marco');
    var porPagina = vista().length === 2 ? 0.5 : 0.62;
    fila.style.width = Math.round(zoom * window.innerWidth * porPagina * vista().length) + 'px';
    window.requestAnimationFrame(function () {
      marco.scrollLeft = fila.offsetWidth * fx - marco.clientWidth / 2;
      marco.scrollTop = fila.offsetHeight * fy - marco.clientHeight / 2;
    });
  }
  function cambiaZoom(factor) {
    var fila = lupa.querySelector('.hs-lupa-fila');
    var marco = lupa.querySelector('.hs-lupa-marco');
    var fx = (marco.scrollLeft + marco.clientWidth / 2) / fila.offsetWidth;
    var fy = (marco.scrollTop + marco.clientHeight / 2) / fila.offsetHeight;
    zoom = Math.max(1, Math.min(4, zoom * factor));
    aplicaZoom(fx, fy);
  }
  function cierraLupa() {
    lupa.hidden = true;
    if (!root.classList.contains('es-inmersivo')) { document.documentElement.classList.remove('odc-hc27s-bloqueo'); }
    enfoca(escenario);
  }

  /* ---------- pantalla completa ---------- */
  function inmersivo(activar) {
    if (vt) { remata(); }
    var esta = root.classList.contains('es-inmersivo');
    if (activar === esta) { return; }
    if (activar) {
      hueco = document.createComment('odc-hc27s');
      root.parentNode.insertBefore(hueco, root);
      document.body.appendChild(root);
      root.classList.add('es-inmersivo');
      document.documentElement.classList.add('odc-hc27s-bloqueo');
      if (root.requestFullscreen) { root.requestFullscreen().catch(function () {}); }
    } else {
      root.classList.remove('es-inmersivo');
      if (hueco) { hueco.parentNode.insertBefore(root, hueco); hueco.remove(); hueco = null; }
      if (lupa.hidden) { document.documentElement.classList.remove('odc-hc27s-bloqueo'); }
      if (document.fullscreenElement) { document.exitFullscreen().catch(function () {}); }
      alLector();
    }
    uno('[data-accion="inmersivo"]').setAttribute('aria-pressed', activar ? 'true' : 'false');
    enfoca(escenario);
    setTimeout(function () { irA(vista()[0], { inicial: true, forzar: true }); }, 80);
  }

  function comparte() {
    var enlace = window.location.href.split('#')[0] + '#' + PRE + '-p' + vista()[0];
    var tactil = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;
    if (navigator.share) {
      if (tactil) {
        navigator.share({ title: 'Grandes tenedores · pág. ' + vista()[0], url: enlace }).catch(function () {});
        return;
      }
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(enlace).then(function () { aviso('Enlace a la pág. ' + vista()[0] + ' copiado.'); }, function () { aviso(enlace, 6000); });
    } else {
      aviso(enlace, 6000);
    }
  }

  /* ---------- portada animada con el scroll ---------- */
  /* Cada elemento con data-anima recibe --e: 0 cuando su borde superior está a la altura
     data-desde (fracción de la pantalla, 0,92 por defecto) y 1 cuando ha subido un 38 % más.
     La posición se mide sin transformaciones (offsetTop), para que la animación no se persiga. */
  var relojScroll = null;
  var animados = todos('.hs-portada [data-anima]');
  var posiciones = [];
  function mide() {
    posiciones = animados.map(function (el) {
      var y = 0;
      var nodo = el;
      while (nodo) { if (nodo === portada) { break; } y += nodo.offsetTop; nodo = nodo.offsetParent; }
      return { el: el, y: y, desde: parseFloat(el.getAttribute('data-desde')) || 0.92 };
    });
  }
  function progreso() {
    relojScroll = null;
    var base = portada.getBoundingClientRect().top;
    var alto = window.innerHeight || 1;
    posiciones.forEach(function (a) {
      var v = (alto * a.desde - (base + a.y)) / (alto * 0.38);
      a.el.style.setProperty('--e', Math.max(0, Math.min(1, v)).toFixed(3));
    });
  }
  function pideProgreso() {
    if (relojScroll === null) { relojScroll = window.requestAnimationFrame(progreso); }
  }

  /* ---------- eventos ---------- */
  var acciones = {
    anterior: function () { irA(vista()[0] - 1); },
    siguiente: function () { irA(vista()[vista().length - 1] + 1); },
    texto: function () { abrePanel(); },
    cerrar: function () { cierraPanel(); },
    lupa: function () { abreLupa(0.5, 0.3); },
    inmersivo: function () { inmersivo(!root.classList.contains('es-inmersivo')); },
    compartir: comparte
  };

  root.addEventListener('click', function (e) {
    var enlace = e.target.closest('a[href^="#' + PRE + '-p"]');
    if (enlace) {
      e.preventDefault();
      irA(enlace.getAttribute('href').slice(PRE.length + 3));
      alLector();
      enfoca(escenario);
      return;
    }
    var mini = e.target.closest('.hs-mini');
    if (mini) { irA(mini.getAttribute('data-p')); return; }
    var bt = e.target.closest('[data-accion]');
    if (bt) {
      var fn = acciones[bt.getAttribute('data-accion')];
      if (fn) { e.preventDefault(); fn(bt, e); }
    }
  });

  hoja.addEventListener('dblclick', function (e) {
    var r = hoja.getBoundingClientRect();
    abreLupa((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  });

  root.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.key === 'Escape') {
      if (panelAbierto) { cierraPanel(); e.preventDefault(); return; }
      if (root.classList.contains('es-inmersivo')) { inmersivo(false); e.preventDefault(); }
      return;
    }
    if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable) { return; }
    if (e.altKey || e.ctrlKey || e.metaKey) { return; }
    if (t.closest ? t.closest('.hs-panel, .hs-portada') : null) { return; }
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { acciones.siguiente(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { acciones.anterior(); e.preventDefault(); }
    else if (e.key === 'Home') { irA(1); e.preventDefault(); }
    else if (e.key === 'End') { irA(TOTAL); e.preventDefault(); }
  });

  /* ---------- arrastrar la hoja con el dedo o el ratón ---------- */
  var gesto = null;
  function zonaDe(e, m) {
    var x = e.clientX - m.x;
    var y = e.clientY - m.y;
    var ultima = vistas.length - 1;
    var sentido = doble ? (x > m.P ? 1 : -1) : (x > m.W * 0.4 ? 1 : -1);
    if (sentido === 1) { if (indice === ultima) { sentido = 0; } }
    if (sentido === -1) { if (indice === 0) { sentido = 0; } }
    return { x: x, y: y, sentido: sentido, esquina: y > m.H / 2 ? 'abajo' : 'arriba' };
  }
  function tDelGesto(e) {
    var m = vt.m;
    var dx = e.clientX - gesto.x0;
    return Math.max(0, Math.min(1, gesto.t0 - dx * 1.7 / (2 * m.P)));
  }

  hoja.addEventListener('pointerdown', function (e) {
    if (e.button > 0) { return; }
    var m = medidas();
    if (vt) {
      if (!vt.asomo) { return; }
      if (vt.saliendo) { return; }
      gesto = { id: e.pointerId, x0: e.clientX, y0: e.clientY, sentido: vt.asomo, activo: true, t0: tDe(vt.c, vt.m), pasos: [] };
      window.cancelAnimationFrame(vt.raf);
      vt.asomo = 0;
      hoja.classList.add('arrastrando');
      e.preventDefault();
      return;
    }
    var z = zonaDe(e, m);
    if (z.sentido === 0) { return; }
    gesto = { id: e.pointerId, x0: e.clientX, y0: e.clientY, sentido: z.sentido, activo: false, esquina: z.esquina, t0: z.sentido === 1 ? 0 : 1, pasos: [] };
    if (e.pointerType === 'mouse') { e.preventDefault(); }
  });

  window.addEventListener('pointermove', function (e) {
    if (!gesto) { asoma(e); return; }
    if (e.pointerId !== gesto.id) { return; }
    var dx = e.clientX - gesto.x0;
    var dy = e.clientY - gesto.y0;
    if (!gesto.activo) {
      if (10 > Math.abs(dx)) { return; }
      if (Math.abs(dy) > Math.abs(dx)) { gesto = null; return; }
      if (dx * gesto.sentido > 0) { gesto = null; return; }
      gesto.activo = true;
      hoja.classList.add('arrastrando');
      if (!reduceMov) {
        if (gesto.sentido === 1) { creaVolteo(indice, indice + 1, gesto.esquina); } else { creaVolteo(indice - 1, indice, gesto.esquina); }
      }
    }
    gesto.pasos.push({ x: e.clientX, t: e.timeStamp });
    if (gesto.pasos.length > 6) { gesto.pasos.shift(); }
    if (!vt) { return; }
    var c = puntoDeT(tDelGesto(e), vt.m, vt.esquina);
    dibuja(limitaPunto(punto(c.x, c.y + dy * 0.35), vt.m, vt.esquina));
    if (e.cancelable) { e.preventDefault(); }
  }, { passive: false });

  function sueltaGesto(e) {
    if (!gesto) { return; }
    if (e.pointerId !== gesto.id) { return; }
    var g = gesto;
    gesto = null;
    hoja.classList.remove('arrastrando');
    if (!g.activo) { return; }
    var velocidad = 0;
    if (g.pasos.length > 1) {
      var a = g.pasos[0];
      var b = g.pasos[g.pasos.length - 1];
      velocidad = (b.x - a.x) / Math.max(1, b.t - a.t);
    }
    if (!vt) {
      /* Con «reducir movimiento» no hay pliegue: basta con el gesto */
      if (Math.abs(e.clientX - g.x0) > 50) { if (g.sentido === 1) { acciones.siguiente(); } else { acciones.anterior(); } }
      return;
    }
    var t = tDe(vt.c, vt.m);
    var completa = g.sentido === 1 ? (t > 0.4 ? true : -0.4 > velocidad) : (0.6 > t ? true : velocidad > 0.4);
    var meta = g.sentido === 1 ? (completa ? 1 : 0) : (completa ? 0 : 1);
    var final = meta === 1 ? vt.g : vt.f;
    animaHasta(meta, DURACION * 0.75, function () { terminaVolteo(final); });
  }
  window.addEventListener('pointerup', sueltaGesto);
  window.addEventListener('pointercancel', sueltaGesto);

  /* ---------- con el ratón, la esquina se levanta un poco al acercarse ---------- */
  function asoma(e) {
    if (e.pointerType !== 'mouse') { return; }
    if (reduceMov) { return; }
    var m = medidas();
    var x = e.clientX - m.x;
    var y = e.clientY - m.y;
    var zona = 0;
    var esquina = y > m.H / 2 ? 'abajo' : 'arriba';
    var dentro = x >= 0 ? (m.W >= x ? (y >= 0 ? m.H >= y : false) : false) : false;
    if (dentro) {
      var borde = m.P * 0.17;
      var enEsquina = y > m.H * 0.76 ? true : m.H * 0.24 > y;
      if (enEsquina) {
        if (x > m.W - borde) { if (vistas.length - 1 > indice) { zona = 1; } }
        if (doble) { if (borde > x) { if (indice > 0) { zona = -1; } } }
      }
    }
    hoja.classList.toggle('en-esquina', zona !== 0);
    if (vt) {
      if (!vt.asomo) { return; }
      if (vt.saliendo) { return; }
      if (zona === vt.asomo) { if (esquina === vt.esquina) { return; } }
      var mio = vt;
      vt.saliendo = true;
      animaHasta(vt.asomo === 1 ? 0 : 1, 300, function () { if (vt === mio) { quitaVolteo(); } });
      return;
    }
    if (zona === 0) { return; }
    if (zona === 1) { creaVolteo(indice, indice + 1, esquina); } else { creaVolteo(indice - 1, indice, esquina); }
    vt.asomo = zona;
    dibuja(puntoDeT(zona === 1 ? 0 : 1, vt.m, esquina));
    animaHasta(zona === 1 ? 0.075 : 0.925, 320, null);
  }

  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement) {
      if (root.classList.contains('es-inmersivo')) { inmersivo(false); }
    }
  });

  window.addEventListener('hashchange', function () {
    if (window.location.hash.indexOf('#' + PRE + '-p') === 0) { irA(window.location.hash.slice(PRE.length + 3)); alLector(); }
  });

  function cambiaModo() {
    var nuevo = mqDoble ? mqDoble.matches : true;
    if (nuevo === doble) { return; }
    if (vt) { remata(); }
    var p = vista()[0];
    doble = nuevo;
    root.classList.toggle('es-doble', doble);
    calculaVistas();
    indice = -1;
    irA(p, { inicial: true });
  }
  if (mqDoble) {
    if (mqDoble.addEventListener) { mqDoble.addEventListener('change', cambiaModo); } else if (mqDoble.addListener) { mqDoble.addListener(cambiaModo); }
  }

  /* Lupa: se cuelga del body para que ningún transform de Divi la descoloque */
  document.body.appendChild(lupa);
  lupa.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lupa]');
    if (!b) { return; }
    var que = b.getAttribute('data-lupa');
    if (que === 'cerrar') { cierraLupa(); }
    if (que === 'mas') { cambiaZoom(1.25); }
    if (que === 'menos') { cambiaZoom(0.8); }
  });
  lupa.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { cierraLupa(); e.preventDefault(); return; }
    if (e.key === '+') { cambiaZoom(1.25); }
    if (e.key === '-') { cambiaZoom(0.8); }
    if (e.key === 'Tab') {
      var foc = Array.prototype.slice.call(lupa.querySelectorAll('button, .hs-lupa-marco'));
      var i = foc.indexOf(document.activeElement);
      if (e.shiftKey) {
        if (i === 0 || i === -1) { e.preventDefault(); enfoca(foc[foc.length - 1]); }
      } else if (i === foc.length - 1) { e.preventDefault(); enfoca(foc[0]); }
    }
  });
  var arrastre = null;
  var marcoLupa = lupa.querySelector('.hs-lupa-marco');
  marcoLupa.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') { return; }
    arrastre = { x: e.clientX, y: e.clientY, l: marcoLupa.scrollLeft, t: marcoLupa.scrollTop };
    marcoLupa.style.cursor = 'grabbing';
  });
  window.addEventListener('pointermove', function (e) {
    if (!arrastre) { return; }
    marcoLupa.scrollLeft = arrastre.l - (e.clientX - arrastre.x);
    marcoLupa.scrollTop = arrastre.t - (e.clientY - arrastre.y);
  });
  window.addEventListener('pointerup', function () { arrastre = null; marcoLupa.style.cursor = ''; });

  /* ---------- arranque ---------- */
  var pdf = BASE + (root.getAttribute('data-archivo-pdf') || '');
  todos('[data-pdf]').forEach(function (a) { a.setAttribute('href', pdf); });
  doble = mqDoble ? mqDoble.matches : true;
  root.classList.toggle('es-doble', doble);
  calculaVistas();
  construyeTira();
  hoja.textContent = '';
  todos('.hs-hoja img').forEach(function (i) { i.draggable = false; });
  var inicial = 1;
  var desdeEnlace = window.location.hash.indexOf('#' + PRE + '-p') === 0;
  if (desdeEnlace) { inicial = parseInt(window.location.hash.slice(PRE.length + 3), 10) || 1; }
  irA(inicial, { inicial: true });
  if (desdeEnlace) { setTimeout(function () { cuerpo.scrollIntoView({ block: 'start' }); }, 60); }
  if (!reduceMov) {
    portada.classList.add('con-scroll');
    mide();
    progreso();
    window.addEventListener('scroll', pideProgreso, { passive: true });
    window.addEventListener('resize', function () { mide(); pideProgreso(); });
    window.addEventListener('load', function () { mide(); pideProgreso(); });
  }
  var relojAncho = null;
  window.addEventListener('resize', function () {
    clearTimeout(relojAncho);
    if (vt) { remata(); }
    relojAncho = setTimeout(function () {
      var img = hoja.querySelector('.hs-vista:last-child img');
      var esMedia = img ? img.src.indexOf('-m.webp') !== -1 : false;
      if (esMedia) { if (tipoSegunAncho() === '') { irA(vista()[0], { inicial: true, forzar: true }); } }
    }, 300);
  });
  root.setAttribute('data-estado', 'listo');
})();
