/*! Estadísticas de visitas (Google Analytics 4) + aviso de privacidad. Vanilla JS, sin dependencias.
 *
 *  Uso: una línea en el <head> de cada página que se quiera medir:
 *      <script src="js/estadisticas.js?v=1" defer></script>
 *
 *  - Si cambia la cuenta de Analytics, se cambia solo ID.
 *  - Solo mide en el sitio publicado: no cuenta localhost ni pruebas.
 *  - Sin publicidad: las señales de anuncios de Google quedan apagadas.
 *  - Clics del menú: se registran como  menu_avisos_con_punto / menu_avisos_sin_punto , etc.
 *    Llevan el dato en el nombre para verlos en Analytics (Informes → Eventos) sin configurar nada.
 *  - El aviso sale una sola vez. Se vuelve a abrir desde "Privacidad", en el pie de página.
 */
(function () {
  'use strict';

  var ID = 'G-GX6KWD2LR7';
  var DOMINIOS = ['sanluisgonzaga.ar', 'www.sanluisgonzaga.ar'];
  var CLAVE = 'estadisticas';                 // "si" = aviso leído · "no" = no quiere que lo midan

  function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) { /* modo privado */ } }

  var publicado = DOMINIOS.indexOf(location.hostname) !== -1;
  var cargado = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function medir() {
    window['ga-disable-' + ID] = false;
    if (cargado || !publicado) return;
    cargado = true;
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  function noMedir() {
    window['ga-disable-' + ID] = true;
    // Borra las cookies que Analytics haya dejado
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(n)) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  // En captura, para mirar el punto rojo antes de que badges-menu.js lo apague
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-badge]');
    if (!a || !cargado || leer() === 'no') return;
    var p = a.querySelector('.badge-dot');
    var con = !!p && !p.classList.contains('hidden');
    gtag('event', 'menu_' + a.dataset.badge.replace(/\W/g, '_') + (con ? '_con_punto' : '_sin_punto'));
  }, true);

  function mostrarAviso(porPedido) {
    if (document.getElementById('aviso-privacidad')) return;
    var caja = document.createElement('div');
    caja.id = 'aviso-privacidad';
    // Shadow DOM: ni el sitio le cambia el estilo al aviso, ni el aviso al sitio
    var r = caja.attachShadow({ mode: 'open' });
    r.innerHTML =
      '<style>' +
      'section{position:fixed;left:12px;right:12px;bottom:12px;z-index:5000;max-width:560px;margin:0 auto;box-sizing:border-box;' +
      'padding:14px 16px;border-radius:14px;background:#0b2f6b;color:#fff;border:1px solid #d9b65a;box-shadow:0 8px 26px rgba(0,0,0,.35);' +
      'font:400 14px/1.45 Poppins,Arial,sans-serif;text-align:left}' +
      'p{margin:0 0 10px}div{display:flex;flex-wrap:wrap;gap:8px}' +
      'button{font:inherit;font-weight:500;min-height:42px;padding:6px 16px;border-radius:10px;border:1px solid #fff;background:transparent;color:#fff;cursor:pointer}' +
      'button.si{background:#fff;color:#0b2f6b}button:focus-visible{outline:3px solid #f2b632;outline-offset:2px}' +
      '</style>' +
      '<section role="region" aria-label="Aviso de privacidad">' +
      '<p>Usamos cookies de Google Analytics para saber cuántas personas visitan el sitio y qué secciones les sirven. No las usamos para publicidad.</p>' +
      '<div><button class="si" type="button">Entendido</button><button class="no" type="button">No medir mis visitas</button></div>' +
      '</section>';
    r.querySelector('.si').onclick = function () { guardar('si'); caja.remove(); medir(); };
    r.querySelector('.no').onclick = function () { guardar('no'); caja.remove(); noMedir(); };
    document.body.appendChild(caja);
    if (porPedido) r.querySelector('.si').focus();
  }

  function enlacePie() {
    var pie = document.querySelector('.footer-copyright');
    if (!pie) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Privacidad';
    b.style.cssText = 'background:none;border:0;padding:4px 6px;font:inherit;color:inherit;text-decoration:underline;cursor:pointer';
    b.onclick = function () { mostrarAviso(true); };
    pie.appendChild(document.createTextNode(' '));
    pie.appendChild(b);
  }

  if (leer() === 'no') noMedir(); else medir();

  function iniciar() { enlacePie(); if (!leer()) mostrarAviso(false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
