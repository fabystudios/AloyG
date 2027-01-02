/*! Sección Misas: convierte cada horario en chapas y calcula la próxima misa.
 *  Los horarios los sigue escribiendo el panel (panel-menu.html, solapa Horarios) en [data-dias] y [data-hora].
 *  Entiende: "Lunes a Viernes", "Sábados", "Sábados y Domingos", "Martes, Jueves", "Todos los días", "3° Sábado del mes".
 *  Si algún día está escrito de otra forma, "Próxima misa" se oculta: mejor no mostrarla que mostrarla mal.
 */
(function () {
  'use strict';
  var sec = document.querySelector('#misas.mt');
  if (!sec) return;

  var DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'],
      NOMBRES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
      ORD = { primer: 1, primero: 1, segundo: 2, tercer: 3, tercero: 3, cuarto: 4, ultimo: -1 };
  var llano = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); };
  var dia = function (s) { s = s.trim(); var i = DIAS.indexOf(s); return i >= 0 ? i : DIAS.indexOf(s.replace(/s$/, '')); };

  // "11:00 hs y 19:00 hs" → ['11:00','19:00'];  null si hay algo más escrito
  function horas(t) {
    var hs = t.match(/\d{1,2}[:.]\d{2}/g);
    if (!hs || llano(t).replace(/\d{1,2}[:.]\d{2}/g, '').replace(/\b(hs?|y)\b|[.,·\s-]/g, '')) return null;
    return hs.map(function (h) { h = h.replace('.', ':'); return h.length < 5 ? '0' + h : h; });
  }

  // → { dias:[0..6], orden:n|0 }  o null si no se entiende
  function cuando(t) {
    t = llano(t).replace(/^(los|el|de)\s+/, '');
    if (/^todos los dias$/.test(t)) return { dias: [0, 1, 2, 3, 4, 5, 6], orden: 0 };
    var m = t.match(/^(?:(\d)\s*(?:°|º|er|do|ro|to)?|([a-z]+))\s+([a-z]+)\s+(?:de cada|del|de)\s+mes$/);
    if (m) { var o = m[1] ? +m[1] : ORD[m[2]], d = dia(m[3]); return o && o < 6 && d >= 0 ? { dias: [d], orden: o } : null; }
    m = t.match(/^([a-z]+) a ([a-z]+)$/);
    if (m) {
      var a = dia(m[1]), b = dia(m[2]), r = [];
      if (a < 0 || b < 0) return null;
      for (var i = a; ; i = (i + 1) % 7) { r.push(i); if (i === b) break; }
      return { dias: r, orden: 0 };
    }
    var l = t.split(/\s*,\s*|\s+y\s+/).map(dia);
    return l.every(function (x) { return x >= 0; }) ? { dias: l, orden: 0 } : null;
  }

  function chapas() {
    sec.querySelectorAll('.mt-tablero').forEach(function (b) { var n = 0; b.querySelectorAll('[data-fila]').forEach(function (f) {
      var t = f.querySelector('[data-hora]').textContent.trim(), caja = f.querySelector('.mt-chapas'), hs = horas(t);
      if (caja.dataset.de === t) { n += caja.querySelectorAll('.mt-chapa').length; return; }
      caja.dataset.de = t;
      f.classList.toggle('con-chapas', !!hs);
      caja.innerHTML = hs ? hs.map(function (h) {
        return '<span class="mt-una">' + h.split('').map(function (c) {
          return c === ':' ? '<span class="mt-dos">:</span>' : '<span class="mt-chapa" style="--n:' + (n++) + '">' + c + '</span>';
        }).join('') + '</span>';
      }).join('') : '';
    }); });
  }

  var caja = sec.querySelector('.mt-proxima');
  function proxima() {
    var ahora = new Date(Date.now() - 108e5), mejor = null, todo = true;   // hora de Argentina (UTC-3), leída con getUTC*
    sec.querySelectorAll('.mt-tablero').forEach(function (t) {
      if (t.closest('[hidden]')) return;
      t.querySelectorAll('[data-fila]').forEach(function (f) {
        var c = cuando(f.querySelector('[data-dias]').textContent), hs = horas(f.querySelector('[data-hora]').textContent);
        if (!c || !hs) { todo = false; return; }
        for (var k = 0; k < 64; k++) {
          var d = new Date(Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), ahora.getUTCDate() + k)), dd = d.getUTCDate();
          if (c.dias.indexOf(d.getUTCDay()) < 0) continue;
          if (c.orden > 0 && Math.ceil(dd / 7) !== c.orden) continue;
          if (c.orden < 0 && new Date(+d + 7 * 864e5).getUTCMonth() === d.getUTCMonth()) continue;
          var hallada = false;
          hs.forEach(function (h) {
            var ms = +d + (+h.slice(0, 2) * 60 + +h.slice(3)) * 6e4;
            if (ms > +ahora) { hallada = true; if (!mejor || ms < mejor.ms) mejor = { ms: ms, k: k, dia: d.getUTCDay(), h: h, lugar: t.querySelector('h3').textContent.trim() }; }
          });
          if (hallada) break;
        }
      });
    });
    caja.hidden = !todo || !mejor;
    if (caja.hidden) return;
    var min = Math.ceil((mejor.ms - ahora) / 6e4), p = function (s, x) { var e = caja.querySelector(s); if (e.textContent !== x) e.textContent = x; };
    p('.mt-cuando', (mejor.k === 0 ? 'Hoy' : mejor.k === 1 ? 'Mañana' : mejor.k < 7 ? 'El ' + NOMBRES[mejor.dia] : 'El ' + new Date(mejor.ms).getUTCDate() + '/' + (new Date(mejor.ms).getUTCMonth() + 1)) + ' a las ' + mejor.h);
    p('.mt-donde', mejor.lugar + (min <= 120 ? ' · empieza en ' + (min >= 60 ? Math.floor(min / 60) + ' h' + (min % 60 ? ' ' + min % 60 + ' min' : '') : min + ' min') : ''));
  }

  function todo() { chapas(); proxima(); }
  todo();
  setInterval(proxima, 30000);

  // El panel reescribe los horarios cuando llegan sus datos: se vuelven a armar las chapas
  var tab = sec.querySelector('[data-misas-de]'), otras = sec.querySelector('[data-misas-otras]'), turno = 0;
  var ojo = new MutationObserver(function () { clearTimeout(turno); turno = setTimeout(todo, 30); });
  [tab, otras].forEach(function (c) { if (c) ojo.observe(c, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); });

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    sec.querySelectorAll('[data-misas-de],[data-misas-otras]').forEach(function (b) {
      b.classList.add('mt-espera');
      new IntersectionObserver(function (e, io) {
        if (!e[0].isIntersecting) return;
        io.disconnect(); b.classList.remove('mt-espera'); b.classList.add('mt-cuelga');
      }, { rootMargin: '0px 0px -25% 0px' }).observe(b);
    });
  }
})();
