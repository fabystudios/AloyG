/*! Tema Navidad — PRECARGA y cambio temprano del logo y del título (opcional, recomendado)
 *
 *  Para qué: js/tema-navidad.js va con "defer", o sea que espera a que se lea TODA la página antes de
 *  cambiar el logo y el título; recién ahí el navegador empieza a bajar las imágenes navideñas. Mientras
 *  tanto se ve el logo y el texto de siempre y después "saltan". Este archivo (muy chico) lo evita:
 *
 *    1) En el <head> pide las imágenes YA, en paralelo con el resto de la página (precarga).
 *    2) Justo después del navbar cambia el logo y el título en cuanto existen, sin esperar al final.
 *
 *  Uso: el MISMO <script> va DOS veces, sin "defer" y sin "async":
 *
 *    <head>
 *      <script> window.TEMA_NAVIDAD = { ... }; </script>
 *      <script src="js/tema-navidad-precarga.js"></script>      ← (1) en el head, DESPUÉS de la configuración
 *      ...
 *      <script src="js/tema-navidad.js" defer></script>
 *    </head>
 *    <body>
 *      ... <nav> ... <a class="navbar-brand">…</a> ... </nav>
 *      <script src="js/tema-navidad-precarga.js"></script>      ← (2) justo después del navbar
 *
 *  El script se da cuenta solo de dónde está (en el head todavía no existe <body>).
 *  No hace nada si el <html> no tiene la clase tema-navidad. Lee la misma configuración (window.TEMA_NAVIDAD)
 *  que js/tema-navidad.js. Si una imagen falla, js/tema-navidad.js lo detecta y vuelve a la original.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var CFG = window.TEMA_NAVIDAD || {};

  /* Activación por fechas (la misma regla que en js/tema-navidad.js): así el tema está desde el primer pintado */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var auto = root.getAttribute('data-navidad-auto');
  if (auto !== null) {
    var parts = (auto || '12-08/01-06').split('/');
    if (parts.length === 2) {
      var now = new Date();
      var ymd = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
      var md = ymd.slice(5), on;
      if (parts[0].length === 10) on = ymd >= parts[0] && ymd <= parts[1];
      else if (parts[0] <= parts[1]) on = md >= parts[0] && md <= parts[1];
      else on = md >= parts[0] || md <= parts[1];
      root.classList.toggle('tema-navidad', on);
    }
  }
  if (!root.classList.contains('tema-navidad')) return;

  var LOGO = CFG.logo || './logos/logo-navidad.png';
  var TITULO = CFG.titulo || './logos/titulo-cristal.webp';
  var wantTitle = root.classList.contains('titulo-imagen');

  /* (1) EN EL HEAD: todavía no hay <body> → pedir las imágenes ya */
  if (!document.body) {
    var pre = function (href, prio) {
      if (!href) return;
      var l = document.createElement('link');
      l.rel = 'preload';
      l.as = 'image';
      l.href = href;
      if (/\.webp(\?|#|$)/i.test(href)) l.type = 'image/webp';
      l.setAttribute('fetchpriority', prio);
      document.head.appendChild(l);
    };
    pre(LOGO, 'high');
    if (wantTitle) pre(TITULO, 'high');
    pre(CFG.footerLogo, 'low');         // están más abajo en la página: no compiten con lo de arriba
    pre(CFG.botonFlotante, 'low');
    return;
  }

  /* (2) DESPUÉS DEL NAVBAR: cambiar logo y título en cuanto la imagen navideña esté LISTA.
     Importante: no se asigna la imagen hasta que terminó de cargar. Si se asignara antes, ese lugar quedaría
     vacío (sin logo, sin título) mientras baja; así, hasta ese momento se sigue viendo lo de siempre y el cambio
     es instantáneo. Si la imagen falla, no se toca nada. */
  function listo(src, ok, fallo) {
    var p = new Image(), hecho = false;
    function fin(bien) { if (hecho) return; hecho = true; if (bien) ok(src); else if (fallo) fallo(); }
    p.onload = function () { fin(true); };
    p.onerror = function () { fin(false); };
    p.src = src;
    if (p.complete) fin(p.naturalWidth > 0);          // ya estaba en caché (la precarga del head la dejó lista)
  }

  var img = document.querySelector('.navbar-brand img.logo');
  if (img && !img.hasAttribute('data-logo-original')) {
    var original = img.getAttribute('src') || '';
    listo(LOGO, function () {
      if (img.hasAttribute('data-logo-original')) return;           // js/tema-navidad.js ya lo cambió
      img.setAttribute('data-logo-original', original);
      img.setAttribute('fetchpriority', 'high');
      img.src = LOGO;
    }, function () {
      console.warn('[tema-navidad] no se pudo cargar el logo navideño (' + LOGO + '): se mantiene el original. Revisá la ruta.');
    });
  }

  var texto = document.querySelector('.navbar-brand .linea1');
  if (wantTitle && texto && !texto.parentNode.querySelector('img.tn-titulo')) {
    var mostrar = function (src) {
      if (texto.parentNode.querySelector('img.tn-titulo')) return;  // ya existe (la creó js/tema-navidad.js)
      var im = document.createElement('img');
      im.className = 'tn-titulo';
      im.alt = '';                                                  // el texto original sigue disponible para lectores de pantalla
      im.decoding = 'async';
      im.setAttribute('fetchpriority', 'high');
      im.src = src;
      texto.parentNode.insertBefore(im, texto);
      texto.classList.add('tn-titulo-oculto');
    };
    var avisoTitulo = function () {
      console.warn('[tema-navidad] no se pudo cargar la imagen del título (' + TITULO + '): se mantiene el texto. Revisá la ruta.');
    };
    listo(TITULO, mostrar, function () {
      var png = TITULO.replace(/\.webp(\?.*)?$/i, '.png');          // respaldo: el mismo nombre en .png
      if (png !== TITULO) listo(png, mostrar, avisoTitulo); else avisoTitulo();
    });
  }
})();
