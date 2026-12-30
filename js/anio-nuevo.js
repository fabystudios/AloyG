/*! Año Nuevo — cambia el título del header por una imagen a partir de una fecha y hora (vanilla JS)
 *
 *  Uso: en el <head>, SIN "defer" ni "async", después de la configuración:
 *
 *    <script>
 *      window.ANIO_NUEVO = {
 *        modo:   'prueba',                      // 'prueba' | 'auto' | 'off'
 *        desde:  '2027-01-01T00:00:00-03:00',   // hora argentina, sin importar dónde esté el visitante
 *        hasta:  '',                            // opcional, mismo formato. Vacío = queda hasta que lo saques
 *        titulo: './logos/logo-slg-2027-opt.webp',
 *        alto: '78px', altoMobile: '62px'       // opcional
 *      };
 *    </script>
 *    <script src="js/anio-nuevo.js"></script>
 *
 *  modo 'prueba': el público no ve nada. Solo se ve agregando  ?ver=2027  a la dirección.
 *  modo 'auto'  : se activa solo en "desde" (aunque la página ya esté abierta) y se apaga en "hasta".
 *  modo 'off'   : apagado.
 *
 *  Para probar (en 'prueba' y en 'auto'):
 *    index.html?ver=2027         → como va a quedar
 *    index.html?ver=medianoche   → simula las 00:00: el cambio ocurre a los 6 segundos
 *
 *  Al activarse pone la clase  anio-nuevo  en <html>; <cartel-colgante con-clase="anio-nuevo"> la escucha.
 *  Si la imagen no carga, queda el texto de siempre.
 */
(function () {
  'use strict';
  var C = window.ANIO_NUEVO || {}, root = document.documentElement;
  var ver = (/[?&]ver=([^&#]*)/.exec(location.search) || [])[1] || '';
  var modo = C.modo || 'prueba';
  var desde = Date.parse(C.desde || '2027-01-01T00:00:00-03:00');
  var hasta = C.hasta ? Date.parse(C.hasta) : Infinity;

  if (modo === 'off') return;
  if (ver === '2027') { desde = 0; hasta = Infinity; }
  else if (ver === 'medianoche') { desde = Date.now() + 6000; hasta = Infinity; }
  else if (modo !== 'auto') return;
  if (isNaN(desde) || isNaN(hasta)) { console.warn('[anio-nuevo] fecha mal escrita en "desde" o "hasta"'); return; }

  // La ruta se resuelve contra la página, no contra este archivo
  var a = document.createElement('a');
  a.href = C.titulo || './logos/logo-slg-2027-opt.webp';
  var IMG = a.href;

  var css = document.createElement('style');
  css.textContent =
    ':root{--an-h:' + (C.alto || '78px') + ';--an-hm:' + (C.altoMobile || '62px') + '}' +
    /* La imagen es el fondo del propio texto: el texto sigue estando para buscadores y lectores de pantalla.
       Los márgenes negativos hacen que la barra no cambie de alto. */
    'html.anio-nuevo-titulo .navbar-brand .linea1{' +
      'display:block!important;box-sizing:border-box;height:var(--an-h);width:calc(var(--an-h)*2.988);max-width:100%;' +
      'margin:calc((24px - var(--an-h))/2) auto!important;padding:0!important;' +
      'font-size:0!important;color:transparent!important;text-shadow:none!important;' +
      'background:url("' + IMG + '") center/contain no-repeat;' +
      'filter:drop-shadow(0 2px 3px rgba(5,20,60,.55))}' +
    'html.anio-nuevo-titulo .navbar-brand .tn-titulo{display:none!important}' +
    /* Escritorio: lo que la imagen tiene de más ancha que el texto (~146px) se toma del aire libre de la izquierda,
       así el menú queda donde estaba. En pantallas de menos de 1340px, además, la imagen es más chica. */
    '@media(min-width:992px) and (max-width:1339px){:root{--an-h:min(' + (C.alto || '78px') + ',56px)}}' +
    '@media(min-width:992px){html.anio-nuevo-titulo .navbar-brand{' +
      'margin-left:calc(-1*max(0px,min(var(--an-h)*2.988 - 146px,(100vw - 960px)/2 - 10px)))!important}}' +
    '@media(min-width:1200px){html.anio-nuevo-titulo .navbar-brand{' +
      'margin-left:calc(-1*max(0px,min(var(--an-h)*2.988 - 146px,(100vw - 1140px)/2 - 10px)))!important}}' +
    '@media(max-width:768px){' +
      'html.anio-nuevo-titulo .navbar-brand{flex:1 1 auto;min-width:0;margin-right:0!important}' +
      'html.anio-nuevo-titulo .navbar-brand .titulo-ppal{flex:1 1 auto;min-width:0;padding:0!important}' +
      'html.anio-nuevo-titulo .navbar-brand .linea1{height:var(--an-hm);width:min(100%,calc(var(--an-hm)*2.988));' +
        'margin-block:calc((44px - var(--an-hm))/2)!important}' +
      'html.anio-nuevo-titulo .navbar-brand .linea2{display:none!important}}' +
    '@media(prefers-reduced-motion:no-preference){' +
      'html.anio-nuevo-vivo .navbar-brand .linea1{animation:an-entra .9s cubic-bezier(.2,1.5,.4,1) both}}' +
    '@keyframes an-entra{from{transform:scale(.3) rotate(-6deg);opacity:0}to{transform:none;opacity:1}}';
  document.head.appendChild(css);

  var activo = null, primera = true, reloj = 0;

  function aplicar(on, enVivo) {
    if (on === activo) return;
    activo = on;
    root.classList.toggle('anio-nuevo', on);
    if (!on) { root.classList.remove('anio-nuevo-titulo', 'anio-nuevo-vivo'); return; }
    var im = new Image();
    im.fetchPriority = 'high';
    im.onload = function () {
      if (!activo) return;
      if (enVivo) root.classList.add('anio-nuevo-vivo');
      root.classList.add('anio-nuevo-titulo');
    };
    im.onerror = function () { console.warn('[anio-nuevo] no se pudo cargar ' + IMG + ': queda el texto de siempre'); };
    im.src = IMG;
  }

  function revisar() {
    clearTimeout(reloj);
    var t = Date.now();
    aplicar(t >= desde && t < hasta, !primera);
    primera = false;
    var prox = t < desde ? desde : (t < hasta ? hasta : Infinity);
    if (prox !== Infinity) reloj = setTimeout(revisar, Math.min(prox - t + 30, 3600000));
  }
  revisar();
  // El celular frena los relojes con la pantalla apagada: se vuelve a mirar la hora al regresar
  document.addEventListener('visibilitychange', function () { if (!document.hidden) revisar(); });
  window.addEventListener('pageshow', revisar);
})();
