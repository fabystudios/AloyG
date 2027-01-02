/*! Carga de componentes según uso (vanilla JS, sin dependencias)
 *
 *  Para qué: antes index.html bajaba TODOS los componentes, se usaran o no. Este archivo mira qué
 *  etiquetas hay de verdad en la página y baja solo esos .js. Si comentás un bloque, su componente
 *  deja de bajarse; si lo descomentás, vuelve solo. No hay que tocar los <script>.
 *
 *  Uso: una sola vez en el <head>, SIN "defer" ni "async":
 *      <script src="js/carga-componentes.js"></script>
 *
 *  Componente nuevo: agregar una línea en LISTA →  'mi-etiqueta': './components/mi-archivo.js',
 *  Si un componente crea otro por dentro, se anota en USA.
 *  Los <script> puestos a mano siguen funcionando: si la etiqueta ya está registrada, no se baja de nuevo.
 *
 *  Si se agrega una etiqueta después de cargada la página (por código), llamar a  cargarComponentes().
 */
(function () {
  'use strict';

  var LISTA = {
    'info-parroquia-marquee':  './components/info-parroquia-marquee.js?v=3',
    'anuncios-carousel':       './components/anuncios-carousel.js?v=6',
    'video-card-gold':         './components/video-card-gold.js?v=6',
    'video-deck-gold':         './components/video-deck-gold.js?v=8',
    'showcase-card':           './components/showcase-card.js',
    'video-glass-frame':       './components/video-glass-frame.js',
    'video-frame-navidad':     './components/video-frame-navidad.js?v=2',
    'video-card-frame':        './components/video-card-frame.js?v=2',
    'video-card-frame-tv':     './components/video-card-frame-tv.js',
    'video-frame-tradiciones': './components/video-frame-tradiciones.js?v=2',
    'info-glass-frame':        './components/info-glass-frame.js?v=3',
    'pesebre-viviente':        './components/pesebre-viviente.js?v=2',
    'panel-photo-gallery':     './components/panel-photo-gallery.js?v=2',
    'panel-photo-wall':        './components/panel-photo-wall.js',
    'portal-galeria':          './components/portal-galeria.js',
    'visor-fotos':             './components/visor-fotos.js?v=17',
    'efemerides-card':         './components/efemerides-card.js',
    'glassmorphism-video':     './components/glassmorphism-video.js?v=4',
    'glassmorphism-yt-player': './components/glassmorphism-yt-player.js',
    'cork-mural-carousel':     './components/cork-mural-carousel.js?v=2',
    'diario-parroquial':       './components/diario-parroquial.js?v=2',
    'cartelera-carousel':      './components/cartelera-carousel.js',
    'retro-tv-player':         './components/retro-tv-player.js?v=4',
    'semana-santa-programa':   './components/semana-santa-programa.js',
    'parroquia-nosotros':      './components/parroquia-nosotros.js?v=3',
    'video-gold-special-flot': './components/video-gold-special-flot.js',
    'video-gold-special':      './components/video-gold-special.js?v=3',
    'comunicado-card':         './components/comunicado-card.js',
    'youtube-glass-card':      './components/youtube-glass-card.js',
    'ramos-expo':              './components/ramos-expo.js',
    'noticia-card':            './components/noticia-card.js',
    'video-showcase':          './components/video-showcase.js',
    'video-showcase-yt':       './wc-draft/video-showcase-yt.js',
    'feria-poster':            './components/feria-poster.js',
    'cartel-colgante':         './components/cartel-colgante.js?v=1',
    'catequesis-card':         './components/catequesis-card.js?v=1',
    'colegio-libro':           './components/colegio-libro.js?v=1'
  };
  var USA = { 'showcase-card': ['video-card-gold'] };   // componentes que crean a otros por dentro
  var MODULOS = { 'ramos-expo': 1 };                    // los que van con type="module"

  var vistos = {}, pedidos = {};

  function anotar(tag) {
    if (!LISTA[tag] || vistos[tag]) return;
    vistos[tag] = 1;
    // Se empieza a bajar ya, mientras se lee la página; se ejecuta recién al final (como "defer")
    var l = document.createElement('link');
    l.rel = MODULOS[tag] ? 'modulepreload' : 'preload';
    if (!MODULOS[tag]) l.as = 'script';
    l.href = LISTA[tag];
    document.head.appendChild(l);
    (USA[tag] || []).forEach(anotar);
  }

  function ejecutar() {
    Object.keys(LISTA).forEach(function (tag) {          // en el orden de LISTA
      if (!vistos[tag] || pedidos[tag]) return;
      pedidos[tag] = 1;
      if (window.customElements && customElements.get(tag)) return;
      var s = document.createElement('script');
      if (MODULOS[tag]) s.type = 'module';
      s.async = false;                                   // respeta el orden
      s.onerror = function () { console.warn('[componentes] no se pudo cargar ' + LISTA[tag] + ' (<' + tag + '>)'); };
      s.src = LISTA[tag];
      document.head.appendChild(s);
    });
  }

  window.cargarComponentes = function () {
    Object.keys(LISTA).forEach(function (tag) { if (!vistos[tag] && document.querySelector(tag)) anotar(tag); });
    ejecutar();
  };

  if (document.readyState !== 'loading') { window.cargarComponentes(); return; }

  var mo = new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var ns = ms[i].addedNodes;
      for (var j = 0; j < ns.length; j++) if (ns[j].nodeType === 1 && ns[j].localName.indexOf('-') > 0) anotar(ns[j].localName);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', function () { mo.disconnect(); window.cargarComponentes(); });
})();
