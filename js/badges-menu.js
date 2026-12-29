/*! Puntos rojos ("hay novedades") del menú principal. Vanilla JS, sin dependencias.
 *
 *  Se manejan desde  panel-menu.html  (ingreso con Google, solo administradores).
 *  El panel guarda en Firestore, documento  config/badges :
 *      { secciones: { avisos: { activo: true, version: "n1798...", hasta: "2027-01-06" }, ... } }
 *
 *  En el menú, cada opción que puede tener punto lleva  data-badge="clave".
 *  Para sumar una opción nueva alcanza con ponerle ese atributo: el punto se crea solo
 *  y la opción aparece sola en el panel.
 *
 *  Cada visitante guarda en su navegador (localStorage "<clave>_visto") la última versión que vio.
 *  Si la versión publicada es otra, ve el punto; al hacer clic en la opción, se apaga para él.
 *
 *  data-version es solo un respaldo: se usa en las secciones que nunca se tocaron desde el panel.
 *  Si Firestore no responde, se usa la última configuración que recibió ese navegador.
 */
(function () {
  'use strict';

  var URL_CONFIG = 'https://firestore.googleapis.com/v1/projects/aloy-726/databases/(default)/documents/config/badges';
  var CACHE = 'badges_config';
  var ESPERA_MS = 5000;

  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* modo privado */ } }

  function hoy() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  // Firestore REST devuelve cada valor con su tipo: { stringValue: "x" }, { mapValue: { fields: … } }
  function simple(v) {
    if (!v) return null;
    if (v.mapValue) {
      var o = {}, f = v.mapValue.fields || {};
      Object.keys(f).forEach(function (k) { o[k] = simple(f[k]); });
      return o;
    }
    if ('stringValue' in v) return v.stringValue;
    if ('booleanValue' in v) return v.booleanValue;
    return null;
  }

  function pedirConfig() {
    var corte = new AbortController();
    var reloj = setTimeout(function () { corte.abort(); }, ESPERA_MS);
    return fetch(URL_CONFIG, { cache: 'no-store', signal: corte.signal })
      .then(function (r) {
        if (r.status === 404) return {};                 // todavía no se usó el panel
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json().then(function (doc) { return simple((doc.fields || {}).secciones) || {}; });
      })
      .then(function (cfg) { guardar(CACHE, JSON.stringify(cfg)); return cfg; })
      .catch(function (e) {
        console.warn('[badges] sin conexión con el panel, uso lo último guardado:', e.message);
        try { return JSON.parse(leer(CACHE)) || {}; } catch (x) { return {}; }
      })
      .then(function (cfg) { clearTimeout(reloj); return cfg; });
  }

  // Versión que hay que mostrar para una opción, o null si no lleva punto
  function versionVigente(link, cfg) {
    var s = cfg[link.dataset.badge];
    var base = link.dataset.version || null;
    if (!s) return base;
    if (!s.activo || (s.hasta && s.hasta < hoy())) return null;
    return s.version || base;
  }

  function iniciar() {
    var links = [].slice.call(document.querySelectorAll('[data-badge]'));
    var hamburguesa = document.getElementById('badge-hamburguesa');
    var config = null;

    function punto(link) {
      var p = link.querySelector('.badge-dot');
      if (!p) {
        p = document.createElement('span');
        p.className = 'badge-dot hidden';
        p.setAttribute('aria-hidden', 'true');
        link.classList.add('position-relative');
        link.appendChild(p);
      }
      return p;
    }

    function pintar() {
      var alguno = false;
      links.forEach(function (link) {
        var v = versionVigente(link, config);
        var ver = !!v && leer(link.dataset.badge + '_visto') !== v;
        punto(link).classList.toggle('hidden', !ver);
        alguno = alguno || ver;
      });
      if (hamburguesa) hamburguesa.classList.toggle('hidden', !alguno);
    }

    links.forEach(function (link) {
      link.addEventListener('click', function () {
        if (!config) return;
        var v = versionVigente(link, config);
        if (v) guardar(link.dataset.badge + '_visto', v);
        pintar();
      });
    });

    pedirConfig().then(function (cfg) { config = cfg; pintar(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
