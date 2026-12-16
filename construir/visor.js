(function () {
  'use strict';
  /* Regla de Divi: en este script no puede aparecer el signo menor que ni el ampersand.
     Por eso las comparaciones se escriben con mayor que y no hay operadores lógicos de ampersand. */
  var root = document.getElementById('odc-hc27');
  if (!root) { return; }
  if (root.getAttribute('data-arrancado') === 'si') { return; }
  root.setAttribute('data-arrancado', 'si');

  var CFG = /*CONFIG*/;
  var BASE = root.getAttribute('data-base') || '';
  var TOTAL = CFG.total;
  var CLAVE = 'odc-hc27-pagina';
  var VERSION = root.getAttribute('data-version') || '1';
  var PROP = 842 / 596;

  function uno(sel) { return root.querySelector(sel); }
  function todos(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function crea(etiqueta, clase, texto) {
    var el = document.createElement(etiqueta);
    if (clase) { el.className = clase; }
    if (texto !== undefined) { el.textContent = texto; }
    return el;
  }

  var hoja = uno('.hc-hoja');
  var escenario = uno('.hc-escenario');
  var cuerpo = uno('.hc-cuerpo');
  var tira = uno('.hc-tira');
  var vivo = uno('[data-vivo]');
  var lupa = document.getElementById('odc-hc27-lupa');
  var reduceMov = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;

  var actual = 0;
  var tipoActual = 'm';
  var textos = null;
  var normas = null;
  var cargaEnCurso = null;
  var temaActivo = '';
  var panelAbierto = '';
  var focoPrevio = null;
  var zoom = 2;
  var avisoReloj = null;
  var hueco = null;
  /* Modo rollo: en el móvil en vertical, las páginas van una debajo de otra */
  var rollo = null;
  var modoRollo = false;
  var pintada = 0;
  var observaCarga = null;
  var observaVista = null;
  var mqRollo = window.matchMedia ? window.matchMedia('(max-width: 47.99rem) and (orientation: portrait)') : null;

  /* ---------- utilidades ---------- */
  function dos(n) { return n > 9 ? String(n) : '0' + n; }
  function url(n, tipo) { return BASE + 'hc27-p' + dos(n) + (tipo ? '-' + tipo : '') + '.webp'; }
  function limita(n) { return Math.max(1, Math.min(TOTAL, n)); }
  function capDe(n) {
    var c = null;
    CFG.caps.forEach(function (k) { if (n >= k.ini) { c = k; } });
    return c;
  }
  function capQueEmpieza(n) {
    var c = null;
    CFG.caps.forEach(function (k) { if (k.ini === n) { c = k; } });
    return c;
  }
  function nombreCap(c) { return c ? (c.num ? c.num + ' · ' : '') + c.t : ''; }
  function altDe(n) {
    var c = capDe(n);
    var d = CFG.desc[String(n)];
    return 'Página ' + n + ' de ' + TOTAL + (c ? ' (' + nombreCap(c) + ')' : '') + (d ? '. ' + d : '. Pulsa «Leer en texto» para leer su contenido.');
  }
  var DIACRITICOS = new RegExp('[' + String.fromCharCode(768) + '-' + String.fromCharCode(879) + ']', 'g');
  function norm(s) { return String(s || '').normalize('NFD').replace(DIACRITICOS, '').toLowerCase(); }
  /* Cada página del texto es una lista de bloques [tipo, texto]: h titular, s subtítulo,
     p párrafo, d dato, l fila de lista o ticket, n nota. */
  function txt(b) { return typeof b === 'string' ? b : b[1]; }
  function tipoDe(b) { return typeof b === 'string' ? 'p' : b[0]; }
  function plano(i) { return (textos[i] || []).map(txt).join(' '); }
  function guarda(n) { try { window.localStorage.setItem(CLAVE, String(n)); } catch (e) { /* modo privado */ } }
  function leida() { try { return parseInt(window.localStorage.getItem(CLAVE), 10) || 0; } catch (e) { return 0; } }
  function enfoca(el) { if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } } }
  function esMovil() { return window.matchMedia ? window.matchMedia('(max-width: 47.99rem)').matches : false; }
  function zonaLectura() { return modoRollo ? rollo : escenario; }
  function vuelveAlEscenario() {
    cierraPanel(true);
    window.requestAnimationFrame(function () { zonaLectura().scrollIntoView({ block: modoRollo ? 'start' : 'center', behavior: reduceMov ? 'auto' : 'smooth' }); });
  }

  function aviso(texto, ms) {
    var el = uno('.hc-aviso');
    el.textContent = texto;
    el.hidden = false;
    clearTimeout(avisoReloj);
    avisoReloj = setTimeout(function () { el.hidden = true; }, ms || 2600);
  }

  /* ---------- página ---------- */
  function tipoSegunAncho() {
    var ancho = hoja.getBoundingClientRect().width * Math.min(window.devicePixelRatio || 1, 2);
    return ancho > 1100 ? '' : 'm';
  }

  function pinta(n, dir) {
    pintada = n;
    var tipo = tipoSegunAncho();
    tipoActual = tipo;
    var img = crea('img', dir === 0 ? '' : (dir > 0 ? 'desde-der' : 'desde-izq'));
    img.alt = altDe(n);
    img.decoding = 'async';
    img.width = 2000;
    img.height = 1414;
    img.addEventListener('error', function () {
      if (actual === n) {
        aviso('No se ha podido cargar la página ' + n + '. Puedes leer el informe en PDF.', 6000);
        if (window.console) { window.console.warn('[ODC-HC27] No se encuentra ' + img.src + ': revisa data-base.'); }
      }
    });
    img.src = url(n, tipo);
    hoja.appendChild(img);
    var hecho = false;
    function entra() {
      if (hecho) { return; }
      hecho = true;
      if (actual !== n) { img.remove(); return; }
      todos('.hc-hoja img').forEach(function (vieja) {
        if (vieja !== img) {
          vieja.className = dir === 0 ? '' : (dir > 0 ? 'hacia-izq' : 'hacia-der');
          vieja.alt = '';
          vieja.setAttribute('aria-hidden', 'true');
          setTimeout(function () { vieja.remove(); }, dir === 0 ? 0 : 340);
        }
      });
      window.requestAnimationFrame(function () { window.requestAnimationFrame(function () { img.className = ''; }); });
    }
    if (img.decode) { img.decode().then(entra, entra); } else { img.onload = entra; }
    setTimeout(entra, 2500);
  }

  function precarga(n) {
    if (n === limita(n)) { var i = new Image(); i.src = url(n, tipoActual); }
  }

  function irA(n, opciones) {
    opciones = opciones || {};
    n = limita(parseInt(n, 10) || 1);
    if (n === actual) {
      if (modoRollo) { if (!opciones.inicial) { if (!opciones.desdeRollo) { llevaRolloA(n, false); } } }
      return;
    }
    var dir = actual === 0 ? 0 : (n > actual ? 1 : -1);
    if (reduceMov) { dir = 0; }
    actual = n;
    if (modoRollo) {
      if (!opciones.desdeRollo) { llevaRolloA(n, opciones.inicial); }
    } else {
      pinta(n, dir);
    }
    actualizaInterfaz(opciones);
    if (!modoRollo) {
      precarga(n + 1);
      precarga(n - 1);
    }
    if (!opciones.inicial) {
      guarda(n);
      uno('.hc-seguir').hidden = true;
    }
  }

  function actualizaInterfaz(opciones) {
    var n = actual;
    var c = capDe(n);
    uno('.hc-folio-n').textContent = dos(n);
    var cap = uno('.hc-cap');
    cap.textContent = '';
    cap.appendChild(crea('b', '', c ? (c.num || '·') : '·'));
    cap.appendChild(document.createTextNode(c ? c.t : ''));
    uno('.hc-progreso span').style.width = (n / TOTAL * 100) + '%';
    uno('.hc-ant').disabled = n === 1;
    uno('.hc-sig').disabled = n === TOTAL;
    var dato = uno('.hc-dato');
    if (c ? c.ticket : false) {
      dato.hidden = false;
      dato.setAttribute('href', '#hc27-p' + c.ticket.fuente);
      dato.setAttribute('data-papel', c.papel || 'gris');
      dato.querySelector('b').textContent = c.ticket.cifra;
      dato.setAttribute('aria-label', '¿Cuánto hay? ' + c.ticket.cifra + ' en ' + c.t + '. Ir a la página ' + c.ticket.fuente);
    } else {
      dato.hidden = true;
    }
    todos('.hc-mini').forEach(function (li) {
      var es = Number(li.getAttribute('data-p')) === n;
      li.classList.toggle('es-actual', es);
      var bt = li.querySelector('button');
      if (es) { bt.setAttribute('aria-current', 'page'); centraMini(li); } else { bt.removeAttribute('aria-current'); }
    });
    if (!opciones.inicial) {
      if (window.history.replaceState) { window.history.replaceState(null, '', '#hc27-p' + n); }
      if (!opciones.desdeRollo) { vivo.textContent = 'Página ' + n + ' de ' + TOTAL + (c ? ', ' + c.t : ''); }
    }
    pintaZonas(n);
    if (panelAbierto === 'texto') { pintaTexto(); }
  }

  var pistaVista = false;
  function creaZonas(n) {
    var zonas = CFG.zonas[String(n)];
    if (!zonas) { return null; }
    var capa = crea('div', 'hc-zonas');
    zonas.forEach(function (z) {
      var a = crea('a', 'hc-zona');
      a.setAttribute('href', '#hc27-p' + z[4]);
      a.setAttribute('aria-label', z[5]);
      a.title = z[5];
      a.style.left = (z[0] * 100) + '%';
      a.style.top = (z[1] * 100) + '%';
      a.style.width = (z[2] * 100) + '%';
      a.style.height = (z[3] * 100) + '%';
      capa.appendChild(a);
    });
    return capa;
  }
  function pintaZonas(n) {
    var vieja = hoja.querySelector('.hc-zonas');
    if (vieja) { vieja.remove(); }
    if (modoRollo) { return; }
    var capa = creaZonas(n);
    if (!capa) { return; }
    hoja.appendChild(capa);
    if (!pistaVista) {
      pistaVista = true;
      aviso('Pulsa un capítulo para ir a su página.', 3500);
    }
  }

  function centraMini(li) {
    var objetivo = li.offsetLeft - (tira.clientWidth - li.offsetWidth) / 2;
    if (tira.scrollTo) { tira.scrollTo({ left: Math.max(0, objetivo), behavior: reduceMov ? 'auto' : 'smooth' }); } else { tira.scrollLeft = Math.max(0, objetivo); }
  }

  function construyeTira() {
    var frag = document.createDocumentFragment();
    for (var n = 1; TOTAL >= n; n++) {
      var li = crea('li', 'hc-mini');
      li.setAttribute('data-p', n);
      var empieza = capQueEmpieza(n);
      if (empieza) {
        li.classList.add('inicia-cap');
        var et = crea('span', 'hc-mini-cap', empieza.num || empieza.t);
        et.setAttribute('aria-hidden', 'true');
        li.appendChild(et);
      }
      var c = capDe(n);
      var bt = crea('button');
      bt.type = 'button';
      bt.setAttribute('aria-label', 'Página ' + n + (c ? ', ' + c.t : ''));
      var im = crea('img');
      im.alt = '';
      im.loading = 'lazy';
      im.decoding = 'async';
      im.width = 320;
      im.height = 226;
      im.src = url(n, 't');
      bt.appendChild(im);
      bt.appendChild(crea('span', 'hc-mini-n', String(n)));
      li.appendChild(bt);
      frag.appendChild(li);
    }
    tira.appendChild(frag);
  }

  /* ---------- rollo vertical para el móvil ---------- */
  /* Si una página no llega (conexión móvil floja), se vuelve a pedir una vez */
  function reintenta(e) {
    var im = e.target;
    if (im.getAttribute('data-reintento')) { return; }
    im.setAttribute('data-reintento', 'si');
    var origen = im.src;
    setTimeout(function () { im.src = origen + (origen.indexOf('?') === -1 ? '?' : '') + 'r=1'; }, 1200);
  }

  function construyeRollo() {
    rollo = crea('div', 'hc-rollo');
    rollo.setAttribute('tabindex', '0');
    rollo.setAttribute('aria-label', 'Páginas del informe, una debajo de otra. Toca una página para ampliarla.');
    var pista = crea('p', 'hc-rollo-pista', 'Desliza hacia abajo para pasar las páginas. Toca una para ampliarla.');
    var ultima = leida();
    if (ultima > 1) {
      var seguir = crea('button', 'hc-rollo-seguir', 'Seguir en la pág. ' + ultima);
      seguir.type = 'button';
      seguir.setAttribute('data-accion', 'seguir');
      pista.appendChild(seguir);
    }
    rollo.appendChild(pista);
    var frag = document.createDocumentFragment();
    for (var n = 1; TOTAL >= n; n++) {
      var empieza = capQueEmpieza(n);
      if (empieza) {
        if (empieza.num) {
          var rotulo = crea('p', 'hc-rollo-cap');
          rotulo.appendChild(crea('b', '', empieza.num));
          rotulo.appendChild(document.createTextNode(empieza.t));
          frag.appendChild(rotulo);
        }
      }
      var fig = crea('figure', 'hc-rollo-pag');
      fig.setAttribute('data-p', n);
      var img = crea('img');
      img.alt = altDe(n);
      img.width = 1000;
      img.height = 707;
      img.decoding = 'async';
      img.draggable = false;
      img.setAttribute('data-src', url(n, 'm'));
      img.addEventListener('error', reintenta);
      fig.appendChild(img);
      var num = crea('span', 'hc-rollo-n', 'Pág. ' + n);
      num.setAttribute('aria-hidden', 'true');
      fig.appendChild(num);
      var zonas = creaZonas(n);
      if (zonas) { fig.appendChild(zonas); }
      frag.appendChild(fig);
    }
    rollo.appendChild(frag);
    escenario.parentNode.insertBefore(rollo, uno('.hc-girar'));
    var figuras = Array.prototype.slice.call(rollo.querySelectorAll('.hc-rollo-pag'));
    function carga(fig) {
      var im = fig.querySelector('img');
      var origen = im.getAttribute('data-src');
      if (origen) { im.src = origen; im.removeAttribute('data-src'); }
    }
    if (window.IntersectionObserver) {
      observaCarga = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) { if (en.isIntersecting) { carga(en.target); observaCarga.unobserve(en.target); } });
      }, { root: rollo, rootMargin: '150% 0px' });
      observaVista = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) {
            var p = Number(en.target.getAttribute('data-p'));
            if (p !== actual) { irA(p, { desdeRollo: true }); }
          }
        });
      }, { root: rollo, rootMargin: '-40% 0px -59% 0px' });
      figuras.forEach(function (f) { observaCarga.observe(f); observaVista.observe(f); });
    } else {
      figuras.forEach(carga);
    }
    if (temaActivo) { marcaTema(CFG.temas[temaActivo]); }
  }

  function llevaRolloA(n, sinAnimar) {
    if (!rollo) { return; }
    var fig = rollo.querySelector('.hc-rollo-pag[data-p="' + n + '"]');
    if (!fig) { return; }
    var ancla = fig.previousElementSibling;
    if (ancla) { if (!ancla.classList.contains('hc-rollo-cap')) { ancla = fig; } } else { ancla = fig; }
    rollo.scrollTo({ top: n === 1 ? 0 : Math.max(0, ancla.offsetTop - 8), behavior: (sinAnimar || reduceMov) ? 'auto' : 'smooth' });
  }

  function cambiaRollo() {
    var quiere = mqRollo ? mqRollo.matches : false;
    if (quiere === modoRollo) { return; }
    modoRollo = quiere;
    root.classList.toggle('es-rollo', modoRollo);
    if (modoRollo) {
      if (!rollo) { construyeRollo(); }
      var hojaZonas = hoja.querySelector('.hc-zonas');
      if (hojaZonas) { hojaZonas.remove(); }
      window.requestAnimationFrame(function () { llevaRolloA(actual || 1, true); });
    } else if (actual) {
      if (pintada !== actual) { pinta(actual, 0); }
      pintaZonas(actual);
    }
  }

  /* ---------- paneles ---------- */
  function marcaBotones() {
    todos('[data-accion="sumario"], [data-accion="buscar"], [data-accion="texto"]').forEach(function (b) {
      b.setAttribute('aria-expanded', b.getAttribute('data-accion') === panelAbierto ? 'true' : 'false');
    });
    cuerpo.classList.toggle('con-panel', panelAbierto !== '');
  }

  function abrePanel(nombre) {
    if (panelAbierto === nombre) { cierraPanel(); return; }
    if (panelAbierto) { document.getElementById('hc27-' + panelAbierto).hidden = true; } else { focoPrevio = document.activeElement; }
    var panel = document.getElementById('hc27-' + nombre);
    panel.hidden = false;
    panel.scrollTop = 0;
    panelAbierto = nombre;
    marcaBotones();
    if (nombre === 'texto') { pintaTexto(); }
    if (nombre === 'buscar') { cargaTextos().catch(function () {}); }
    enfoca(nombre === 'buscar' ? uno('#hc27-q') : panel.querySelector('.hc-cerrar'));
  }

  function cierraPanel(sinFoco) {
    if (!panelAbierto) { return; }
    document.getElementById('hc27-' + panelAbierto).hidden = true;
    panelAbierto = '';
    marcaBotones();
    if (!sinFoco) { enfoca(focoPrevio || escenario); }
  }

  /* ---------- texto, búsqueda y temas ---------- */
  function cargaTextos() {
    if (textos) { return Promise.resolve(textos); }
    if (cargaEnCurso) { return cargaEnCurso; }
    var ctrl = window.AbortController ? new AbortController() : null;
    var plazo = setTimeout(function () { if (ctrl) { ctrl.abort(); } }, 12000);
    var ruta = BASE + (root.getAttribute('data-texto') || 'hc27-texto.txt') + '?v=' + encodeURIComponent(VERSION);
    cargaEnCurso = fetch(ruta, ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { if (!r.ok) { throw new Error('HTTP ' + r.status); } return r.text(); })
      .then(function (t) {
        clearTimeout(plazo);
        textos = JSON.parse(t).paginas;
        normas = textos.map(function (bloques) { return norm(bloques.map(txt).join(' ')); });
        return textos;
      })
      .catch(function (err) {
        clearTimeout(plazo);
        cargaEnCurso = null;
        if (window.console) { window.console.warn('[ODC-HC27] No se pudo cargar el texto: ' + err); }
        throw err;
      });
    return cargaEnCurso;
  }

  function pintaTexto() {
    var caja = uno('.hc-texto-cuerpo');
    var n = actual;
    uno('#hc27-texto-tit').textContent = 'Pág. ' + n + ' en texto';
    caja.textContent = '';
    var d = CFG.desc[String(n)];
    if (d) { caja.appendChild(crea('p', 'hc-desc', 'Descripción de la imagen: ' + d)); }
    var espera = crea('p', '', 'Cargando el texto…');
    caja.appendChild(espera);
    cargaTextos().then(function () {
      if (actual !== n) { return; }
      espera.remove();
      var parrafos = textos[n - 1] || [];
      if (parrafos.length === 0) {
        if (!d) { caja.appendChild(crea('p', '', 'Esta página es sobre todo imagen y no tiene texto que extraer.')); }
        return;
      }
      var etiquetas = { h: 'h3', s: 'p', d: 'p', l: 'p', n: 'p', p: 'p' };
      parrafos.forEach(function (b) {
        var tipo = tipoDe(b);
        caja.appendChild(crea(etiquetas[tipo] || 'p', 'hc-t-' + tipo, txt(b)));
      });
    }, function () {
      espera.textContent = 'No se ha podido cargar el texto. Puedes leer esta página en el PDF.';
    });
  }

  function fragmento(plano, pos, largo) {
    var span = crea('span', 'hc-res-txt');
    var ini = Math.max(0, pos - 70);
    var fin = Math.min(plano.length, pos + largo + 110);
    var corte = plano.indexOf(' ', ini);
    if (ini > 0) { if (corte !== -1) { if (pos > corte) { ini = corte + 1; } } }
    corte = plano.lastIndexOf(' ', fin);
    if (plano.length > fin) { if (corte > pos + largo) { fin = corte; } }
    span.appendChild(document.createTextNode((ini > 0 ? '…' : '') + plano.slice(ini, pos)));
    span.appendChild(crea('mark', '', plano.slice(pos, pos + largo)));
    span.appendChild(document.createTextNode(plano.slice(pos + largo, fin) + (plano.length > fin ? '…' : '')));
    return span;
  }

  function filaResultado(p, extra) {
    var li = crea('li');
    var bt = crea('button', 'hc-res');
    bt.type = 'button';
    bt.setAttribute('data-ir', p);
    var cab = crea('span', 'hc-res-cab');
    cab.appendChild(crea('span', 'hc-res-pag', 'Pág. ' + p));
    var c = capDe(p);
    cab.appendChild(crea('span', 'hc-res-cap', c ? nombreCap(c) : ''));
    bt.appendChild(cab);
    if (extra) { bt.appendChild(extra); }
    li.appendChild(bt);
    return li;
  }

  function estadoBusqueda(texto, conQuitar) {
    var el = uno('.hc-busca-estado');
    el.textContent = texto;
    if (conQuitar) {
      var q = crea('button', '', 'Quitar el tema');
      q.type = 'button';
      q.setAttribute('data-accion', 'quitar-tema');
      el.appendChild(q);
    }
  }

  function busca(consulta) {
    var lista = uno('.hc-resultados');
    var nq = norm(consulta).trim();
    if (temaActivo) { aplicaTema(''); }
    lista.textContent = '';
    if (2 > nq.length) { estadoBusqueda('Escribe al menos dos letras.'); return; }
    estadoBusqueda('Buscando…');
    cargaTextos().then(function () {
      var total = 0;
      var paginas = 0;
      normas.forEach(function (np, i) {
        var pos = np.indexOf(nq);
        if (pos === -1) { return; }
        var veces = 0;
        var k = pos;
        while (k !== -1) { veces++; k = np.indexOf(nq, k + nq.length); }
        total += veces;
        paginas++;
        lista.appendChild(filaResultado(i + 1, fragmento(plano(i), pos, nq.length)));
      });
      if (paginas === 0) {
        estadoBusqueda('«' + consulta.trim() + '» no aparece en el texto del informe.');
      } else {
        estadoBusqueda('«' + consulta.trim() + '»: ' + total + (total === 1 ? ' vez' : ' veces') + ' en ' + paginas + (paginas === 1 ? ' página.' : ' páginas.'));
      }
    }, function () {
      estadoBusqueda('No se ha podido cargar el texto para buscar. Inténtalo de nuevo en un momento.');
    });
  }

  function marcaTema(tema) {
    todos('.hc-mini, .hc-rollo-pag').forEach(function (li) {
      var p = Number(li.getAttribute('data-p'));
      var dentro = tema ? tema.p.indexOf(p) !== -1 : true;
      li.classList.toggle('es-tenue', !dentro);
      li.classList.toggle('es-marcada', tema ? dentro : false);
    });
  }

  function aplicaTema(clave) {
    temaActivo = temaActivo === clave ? '' : clave;
    var tema = temaActivo ? CFG.temas[temaActivo] : null;
    todos('.hc-chip').forEach(function (ch) {
      ch.setAttribute('aria-pressed', ch.getAttribute('data-tema') === temaActivo ? 'true' : 'false');
    });
    marcaTema(tema);
    var lista = uno('.hc-resultados');
    lista.textContent = '';
    if (!tema) { estadoBusqueda('Busca una palabra o elige un tema arriba.'); return; }
    uno('#hc27-q').value = '';
    estadoBusqueda(tema.t + ': ' + tema.p.length + (tema.p.length === 1 ? ' página.' : ' páginas.'), true);
    tema.p.forEach(function (p) { lista.appendChild(filaResultado(p, crea('span', 'hc-res-txt'))); });
    cargaTextos().then(function () {
      todos('.hc-resultados .hc-res').forEach(function (bt) {
        var p = Number(bt.getAttribute('data-ir'));
        var np = normas[p - 1] || '';
        var mejor = -1;
        var largo = 0;
        tema.k.forEach(function (k) {
          var pos = np.indexOf(k);
          if (pos !== -1) { if (mejor === -1 || mejor > pos) { mejor = pos; largo = k.length; } }
        });
        var viejo = bt.querySelector('.hc-res-txt');
        if (mejor !== -1) {
          bt.replaceChild(fragmento(plano(p - 1), mejor, largo), viejo);
        } else {
          var d = CFG.desc[String(p)] || '';
          viejo.textContent = d.length > 160 ? d.slice(0, 160) + '…' : d;
        }
      });
    }, function () {});
  }

  /* ---------- lupa y pantalla completa ---------- */
  function abreLupa(fx, fy) {
    var img = lupa.querySelector('img');
    var marco = lupa.querySelector('.hc-lupa-marco');
    img.src = url(actual, '');
    img.alt = altDe(actual);
    lupa.querySelector('.hc-lupa-tit').textContent = 'Pág. ' + actual + ' ampliada';
    lupa.hidden = false;
    document.documentElement.classList.add('odc-hc27-bloqueo');
    zoom = Math.max(1.6, (window.innerHeight * PROP) / window.innerWidth);
    aplicaZoom(fx, fy);
    enfoca(marco);
  }

  function aplicaZoom(fx, fy) {
    var img = lupa.querySelector('img');
    var marco = lupa.querySelector('.hc-lupa-marco');
    img.style.width = Math.round(zoom * window.innerWidth) + 'px';
    window.requestAnimationFrame(function () {
      marco.scrollLeft = img.offsetWidth * fx - marco.clientWidth / 2;
      marco.scrollTop = img.offsetHeight * fy - marco.clientHeight / 2;
    });
  }

  function cambiaZoom(factor) {
    var img = lupa.querySelector('img');
    var marco = lupa.querySelector('.hc-lupa-marco');
    var fx = (marco.scrollLeft + marco.clientWidth / 2) / img.offsetWidth;
    var fy = (marco.scrollTop + marco.clientHeight / 2) / img.offsetHeight;
    zoom = Math.max(1, Math.min(5, zoom * factor));
    aplicaZoom(fx, fy);
  }

  function cierraLupa() {
    lupa.hidden = true;
    if (!root.classList.contains('es-inmersivo')) { document.documentElement.classList.remove('odc-hc27-bloqueo'); }
    enfoca(zonaLectura());
  }

  function inmersivo(activar) {
    var esta = root.classList.contains('es-inmersivo');
    if (activar === esta) { return; }
    if (activar) {
      hueco = document.createComment('odc-hc27');
      root.parentNode.insertBefore(hueco, root);
      document.body.appendChild(root);
      root.classList.add('es-inmersivo');
      document.documentElement.classList.add('odc-hc27-bloqueo');
      if (root.requestFullscreen) { root.requestFullscreen().catch(function () {}); }
    } else {
      root.classList.remove('es-inmersivo');
      if (hueco) { hueco.parentNode.insertBefore(root, hueco); hueco.remove(); hueco = null; }
      if (lupa.hidden) { document.documentElement.classList.remove('odc-hc27-bloqueo'); }
      if (document.fullscreenElement) { document.exitFullscreen().catch(function () {}); }
    }
    uno('[data-accion="inmersivo"]').setAttribute('aria-pressed', activar ? 'true' : 'false');
    enfoca(zonaLectura());
    setTimeout(mejoraResolucion, 80);
  }

  function mejoraResolucion() {
    if (actual === 0) { return; }
    if (tipoActual === 'm') {
      if (tipoSegunAncho() === '') {
        var imgs = hoja.querySelectorAll('img');
        var img = imgs.length ? imgs[imgs.length - 1] : null;
        if (img) { img.src = url(actual, ''); tipoActual = ''; }
      }
    }
  }

  function comparte() {
    var enlace = window.location.href.split('#')[0] + '#hc27-p' + actual;
    var tactil = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;
    if (navigator.share) {
      if (tactil) {
        navigator.share({ title: 'HOLA? CANARIAS · Presupuestos 2027 · pág. ' + actual, url: enlace }).catch(function () {});
        return;
      }
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(enlace).then(function () { aviso('Enlace a la pág. ' + actual + ' copiado.'); }, function () { aviso(enlace, 6000); });
    } else {
      aviso(enlace, 6000);
    }
  }

  /* ---------- eventos ---------- */
  var acciones = {
    anterior: function () { irA(actual - 1); },
    siguiente: function () { irA(actual + 1); },
    sumario: function () { abrePanel('sumario'); },
    buscar: function () { abrePanel('buscar'); },
    texto: function () { abrePanel('texto'); },
    cerrar: function () { cierraPanel(); },
    lupa: function () { abreLupa(0.5, 0.35); },
    inmersivo: function () { inmersivo(!root.classList.contains('es-inmersivo')); },
    compartir: comparte,
    seguir: function () {
      irA(leida());
      todos('.hc-rollo-seguir').forEach(function (b) { b.hidden = true; });
      enfoca(zonaLectura());
    },
    tema: function (bt) {
      aplicaTema(bt.getAttribute('data-tema'));
      if (temaActivo) { if (panelAbierto !== 'buscar') { abrePanel('buscar'); } }
    },
    'quitar-tema': function () { aplicaTema(''); enfoca(uno('#hc27-q')); }
  };

  function llevaAlVisor() {
    if (root.classList.contains('es-inmersivo')) { return; }
    root.scrollIntoView({ block: 'start', behavior: reduceMov ? 'auto' : 'smooth' });
  }

  document.addEventListener('click', function (e) {
    var enlace = e.target.closest ? e.target.closest('a[href^="#hc27-p"]') : null;
    if (enlace) {
      e.preventDefault();
      var destino = parseInt(enlace.getAttribute('href').slice(7), 10);
      if (root.contains(enlace)) {
        if (esMovil()) { vuelveAlEscenario(); } else if (panelAbierto === 'sumario') { cierraPanel(true); }
      } else {
        cierraPanel(true);
        llevaAlVisor();
      }
      irA(destino);
      enfoca(zonaLectura());
      return;
    }
  });

  root.addEventListener('click', function (e) {
    if (e.target.closest('a[href^="#hc27-p"]')) { return; }
    var ir = e.target.closest('[data-ir]');
    if (ir) {
      if (esMovil()) { vuelveAlEscenario(); }
      irA(ir.getAttribute('data-ir'));
      if (panelAbierto === '') { enfoca(zonaLectura()); }
      return;
    }
    var mini = e.target.closest('.hc-mini');
    if (mini) { irA(mini.getAttribute('data-p')); return; }
    var pagRollo = e.target.closest('.hc-rollo-pag');
    if (pagRollo) {
      var pr = Number(pagRollo.getAttribute('data-p'));
      if (pr !== actual) { irA(pr, { desdeRollo: true }); }
      abreLupa(0.5, 0.35);
      return;
    }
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

  uno('.hc-busca').addEventListener('submit', function (e) {
    e.preventDefault();
    busca(uno('#hc27-q').value);
  });

  root.addEventListener('keydown', function (e) {
    var t = e.target;
    var escribe = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable;
    if (e.key === 'Escape') {
      if (panelAbierto) { cierraPanel(); e.preventDefault(); return; }
      if (root.classList.contains('es-inmersivo')) { inmersivo(false); e.preventDefault(); }
      return;
    }
    if (escribe) { return; }
    if (e.altKey || e.ctrlKey || e.metaKey) { return; }
    var enPanel = t.closest ? t.closest('.hc-panel') : null;
    if (enPanel) { return; }
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { irA(actual + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { irA(actual - 1); e.preventDefault(); }
    else if (e.key === 'Home') { irA(1); e.preventDefault(); }
    else if (e.key === 'End') { irA(TOTAL); e.preventDefault(); }
  });

  var x0 = null;
  var y0 = 0;
  escenario.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') { return; }
    x0 = e.clientX;
    y0 = e.clientY;
  });
  escenario.addEventListener('pointerup', function (e) {
    if (x0 === null) { return; }
    var dx = e.clientX - x0;
    var dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50) {
      if (Math.abs(dx) > Math.abs(dy) * 1.5) { irA(actual + (dx > 0 ? -1 : 1)); }
    }
  });
  escenario.addEventListener('pointercancel', function () { x0 = null; });

  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement) {
      if (root.classList.contains('es-inmersivo')) { inmersivo(false); }
    }
  });

  window.addEventListener('hashchange', function () {
    if (window.location.hash.indexOf('#hc27-p') === 0) { irA(window.location.hash.slice(7)); llevaAlVisor(); }
  });

  var relojAncho = null;
  window.addEventListener('resize', function () {
    clearTimeout(relojAncho);
    relojAncho = setTimeout(mejoraResolucion, 250);
  });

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
      var foc = Array.prototype.slice.call(lupa.querySelectorAll('button, .hc-lupa-marco'));
      var i = foc.indexOf(document.activeElement);
      if (e.shiftKey) {
        if (i === 0 || i === -1) { e.preventDefault(); enfoca(foc[foc.length - 1]); }
      } else if (i === foc.length - 1) { e.preventDefault(); enfoca(foc[0]); }
    }
  });
  var arrastre = null;
  var marcoLupa = lupa.querySelector('.hc-lupa-marco');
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
  var pdf = root.getAttribute('data-archivo-pdf') || '';
  if (pdf) todos('[data-pdf]').forEach(function (a) { a.setAttribute('href', pdf); });
  construyeTira();
  cambiaRollo();
  if (mqRollo) {
    if (mqRollo.addEventListener) { mqRollo.addEventListener('change', cambiaRollo); } else if (mqRollo.addListener) { mqRollo.addListener(cambiaRollo); }
  }
  var inicial = 1;
  var desdeEnlace = window.location.hash.indexOf('#hc27-p') === 0;
  if (desdeEnlace) { inicial = parseInt(window.location.hash.slice(7), 10) || 1; }
  irA(inicial, { inicial: true });
  var anterior = leida();
  if (!desdeEnlace) {
    if (anterior > 1) {
      uno('.hc-seguir-n').textContent = anterior;
      uno('.hc-seguir').hidden = false;
    }
  } else {
    setTimeout(function () { root.scrollIntoView({ block: 'start' }); }, 60);
  }
  root.setAttribute('data-estado', 'listo');
})();
