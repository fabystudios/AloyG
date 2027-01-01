/*! Actividades con vitrales — <semana-parroquial> y <actividad-vitral>
 *  Vanilla JS, Shadow DOM, sin dependencias. Las ventanas se dibujan en SVG: no hacen falta imágenes extra.
 *
 *  Uso:  <script src="./components/actividades-vitral.js" defer></script>
 *
 *  ── CÓMO SE ESCRIBEN LOS HORARIOS (atributo "cuando") ──────────────────────────────────────────────
 *     "mar 16:00"                                     un día, solo hora de inicio
 *     "jue 08:00-18:00"                               con hora de fin: muestra "Ahora" mientras dura
 *     "lun-vie 18:00; sab 17:00; dom 11:00, 19:00"    varios, separados con punto y coma
 *     Días: lun mar mie jue vie sab dom.  Todo se calcula en hora argentina.
 *     "sab#3 16:00"                                   una vez por mes: el TERCER sábado (#1 primero, #2 segundo…)
 *     En pausa (vacaciones): pausa="Receso de verano" en la tarjeta y data-pausa en la semana. Con vuelve="2027-03-06"
 *     (data-vuelve en la semana) termina sola ese día. Lo que tenga data-en-pausa se ve solo mientras dura.
 *
 *  ── DATOS DEL PANEL ─────────────────────────────────────────────────────────────────────────────────
 *     <semana-parroquial panel> toma los datos que se publican en panel-menu.html:
 *       config/actividades      días, pausas, próxima fecha, días especiales y adoradores (solapa Actividades)
 *       config/info_parroquia   horarios de misa (solapa Horarios): reemplazan a los <li data-misa>
 *     Se aplican por id: la actividad "feria" del panel es <actividad-vitral id="feria"> y el <li data-href="#feria">.
 *     Lo escrito en el HTML es el respaldo: vale si el panel nunca se usó, o si no hay conexión ni copia guardada.
 *
 *  ── <semana-parroquial> ── los próximos 7 días, una ventana por día; la de hoy está encendida.
 *     <semana-parroquial>
 *       <ul>
 *         <li data-cuando="jue 08:00-18:00" data-href="#adoracion">Adoración Eucarística</li>
 *         <li data-fecha="2027-01-03T19:00" data-href="#afligidos">Misa por los enfermos</li>
 *       </ul>
 *     </semana-parroquial>
 *     data-lugar="…" (opcional) aparece debajo del nombre. Lo que tiene data-fecha sale solo ese día.
 *
 *  ── <actividad-vitral> ── tarjeta grande con ventana
 *     cuando / fecha   horario semanal, o una fecha única "2027-01-03T19:00". Al pasar la fecha, la tarjeta
 *                      dice sola "Próxima fecha a confirmar" (no queda un aviso viejo publicado).
 *     imagen, imagen-alt
 *     ajuste           foto (llena la ventana, por defecto) | medallon (logo con fondo transparente)
 *                      | disco (logo sobre un círculo blanco)
 *     foco             encuadre de la foto: "centro" (por defecto) | "arriba" | "izquierda" | "derecha"
 *     tema             oro | rubi | esmeralda | cielo   (colores de los vidrios)
 *     lado             izq (por defecto) | der          (dónde va la ventana en desktop)
 *     video            opcional: agrega el botón de play; se descarga recién al tocarlo
 *     agenda           texto para Google Calendar: agrega el botón "Agendar"
 *     lugar            dirección que se muestra junto al horario
 *     Contenido:  <h3 slot="titulo">  ·  <p> sueltos  ·  <a slot="accion">  ·  cualquier cosa con slot="extra"
 */
(function () {
  'use strict';
  if (customElements.get('actividad-vitral')) return;

  /* ───────────────────────────── Horarios ───────────────────────────── */
  var DIAS = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'];
  var NOMBRE = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  var DIA_MS = 864e5;

  // "Reloj de pared" argentino guardado como si fuera UTC: así se suman días sin líos de zona horaria
  function ahora() { return new Date(Date.now() - 3 * 36e5); }
  function inicioDia(d) { return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
  function minutos(h) { var p = h.split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function hhmm(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
  function sinTilde(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }

  // → [{ dias:[4], desde:480, hasta:1080|null }]
  function leerCuando(txt) {
    var out = [];
    (txt || '').split(';').forEach(function (tramo) {
      var m = /^\s*([^\d\s#]+)(?:#([1-5]))?\s+(.+)$/.exec(sinTilde(tramo));
      if (!m) return;
      var r = m[1].split('-').map(function (d) { return DIAS.indexOf(d.slice(0, 3)); });
      if (r.indexOf(-1) > -1) { console.warn('[actividades-vitral] día mal escrito: "' + tramo + '"'); return; }
      var dias = [r[0]];
      if (r.length > 1) for (var d = r[0]; d !== r[1];) { d = (d + 1) % 7; dias.push(d); }
      m[3].split(',').forEach(function (h) {
        var p = h.trim().split('-');
        out.push({ dias: dias, nro: +m[2] || 0, desde: minutos(p[0]), hasta: p[1] ? minutos(p[1]) : null });
      });
    });
    return out;
  }
  function leerFecha(txt) {
    var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)$/.exec((txt || '').trim());
    return m ? { dia: Date.UTC(+m[1], m[2] - 1, +m[3]), desde: minutos(m[4]), hasta: null } : null;
  }
  function leerDia(txt) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(txt || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) : 0; }
  // En pausa ese día: sin fecha de vuelta dura hasta que la saquen; con fecha, ese día ya vuelve
  function enPausa(pausa, vuelve, dia) { return !!pausa && !(vuelve && dia >= vuelve); }

  // Todas las misas se ven igual: "Misa" y debajo el lugar, con su dirección si la tiene.
  // "Misas Parroquia San Luis Gonzaga" → "Parroquia San Luis Gonzaga" · "Misa Capilla …" → "Capilla …"
  function lugarMisa(titulo, dir) {
    var l = String(titulo || '').trim().replace(/^misas?\b\s*(?:(?:de|en)\s+(?:la\s+|el\s+)?)?/i, '') || 'Parroquia San Luis Gonzaga';
    l = l.charAt(0).toUpperCase() + l.slice(1);
    return dir ? l + ', ' + dir.charAt(0).toLowerCase() + dir.slice(1) : l;
  }

  // Días especiales (feriados): { medianoche: { misa: 'igual' | 'sin' | 'otro', misas: [{ desde, t, lugar }], suspende, nota } }
  // En el panel cada misa lleva su lugar: misas: [{ hora, lugar, dir }]. Lo cargado antes de eso trae solo horas: ["11:00"]
  var ESPECIAL = {};
  function ponerEspeciales(lista) {
    ESPECIAL = {};
    (lista || []).forEach(function (e) {
      var d = leerDia(e.fecha);
      if (d) ESPECIAL[d] = { misa: e.misa || 'igual', misas: (e.misas || (e.horas || []).map(function (h) { return { hora: h }; })).map(function (m) {
        return { desde: minutos(m.hora), t: 'Misa', lugar: m.lugar ? lugarMisa(m.lugar, m.dir) : '' };
      }), suspende: !!e.suspende, nota: e.nota || '' };
    });
  }

  // Todo lo que cae en un día (dia = medianoche)
  function delDia(reglas, fecha, dia) {
    if (fecha) return fecha.dia === dia ? [fecha] : [];
    var d = new Date(dia), s = d.getUTCDay(), nro = Math.ceil(d.getUTCDate() / 7);
    return reglas.filter(function (r) { return r.dias.indexOf(s) > -1 && (!r.nro || r.nro === nro); }).sort(function (a, b) { return a.desde - b.desde; });
  }
  // La que está en curso o la próxima
  function proxima(reglas, fecha) {
    var n = ahora(), hoy = inicioDia(n), min = n.getUTCHours() * 60 + n.getUTCMinutes();
    var tope = fecha ? Math.max(0, (fecha.dia - hoy) / DIA_MS) : (reglas.some(function (r) { return r.nro; }) ? 98 : 28);
    for (var i = fecha ? tope : 0; i <= tope; i++) {
      if (!fecha && (ESPECIAL[hoy + i * DIA_MS] || {}).suspende) continue;
      var ev = delDia(reglas, fecha, hoy + i * DIA_MS);
      for (var j = 0; j < ev.length; j++) {
        var e = ev[j];
        if (i === 0 && e.hasta && min >= e.desde && min < e.hasta) return { en: 0, ahora: true, dia: hoy, ev: e };
        if (i > 0 || min < e.desde) return { en: i, ahora: false, dia: hoy + i * DIA_MS, ev: e };
      }
    }
    return null;
  }
  function textoEstado(p, esFecha) {
    if (!p) return esFecha ? 'Próxima fecha a confirmar' : '';
    if (p.ahora) return 'Ahora, hasta las ' + hhmm(p.ev.hasta);
    if (p.en === 0) return 'Hoy a las ' + hhmm(p.ev.desde);
    if (p.en === 1) return 'Mañana a las ' + hhmm(p.ev.desde);
    return 'Faltan ' + p.en + ' días';
  }
  function textoHorario(reglas, fecha) {
    if (fecha) {
      var f = new Date(fecha.dia);
      return NOMBRE[f.getUTCDay()] + ' ' + f.getUTCDate() + ' de ' + MES[f.getUTCMonth()] + ', ' + hhmm(fecha.desde) + ' hs';
    }
    return reglas.map(function (r) {
      var a = NOMBRE[r.dias[0]], b = NOMBRE[r.dias[r.dias.length - 1]];
      var plural = function (d) { return /s$/.test(d) ? d : d + 's'; };
      if (r.nro) return ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto'][r.nro - 1] + ' ' + a.toLowerCase() + ' de cada mes' + (r.hasta ? ', de ' + hhmm(r.desde) + ' a ' + hhmm(r.hasta) : ', ' + hhmm(r.desde)) + ' hs';
      return (r.dias.length > 1 ? a + ' a ' + b.toLowerCase() : plural(a)) +
        (r.hasta ? ' de ' + hhmm(r.desde) + ' a ' + hhmm(r.hasta) : ' desde las ' + hhmm(r.desde)) + ' hs';
    }).join(' · ');
  }
  function enlaceAgenda(texto, lugar, reglas, fecha) {
    var p = proxima(reglas, fecha);
    if (!p) return '';
    var d = new Date(p.dia).toISOString().slice(0, 10).replace(/-/g, '');
    var f = function (m) { return d + 'T' + hhmm(m).replace(':', '') + '00'; };
    var q = { action: 'TEMPLATE', text: texto, dates: f(p.ev.desde) + '/' + f(p.ev.hasta || Math.min(p.ev.desde + 60, 1439)), ctz: 'America/Argentina/Buenos_Aires', location: lugar || '' };
    if (!fecha) q.recur = 'RRULE:FREQ=' + (p.ev.nro ? 'MONTHLY;BYDAY=' + p.ev.nro : 'WEEKLY;BYDAY=') + p.ev.dias.map(function (x) { return BYDAY[x]; }).join(',');
    return 'https://calendar.google.com/calendar/render?' + new URLSearchParams(q);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ───────────────────────────── Vitrales ───────────────────────────── */
  var TEMAS = {
    oro:       { v: ['#f6b93b', '#ffd873', '#e8892b', '#c8452f', '#2f6fd0', '#fff0bd'], a: '#f6b93b', b: '#e8602b' },
    rubi:      { v: ['#d5283c', '#f0563f', '#1f58c7', '#4b8df0', '#ffc94d', '#8f1637'], a: '#e23a49', b: '#2f6fe0' },
    esmeralda: { v: ['#1f9d63', '#6cc66a', '#f2c64b', '#157a78', '#3f8fe0', '#c9e58a'], a: '#35b977', b: '#e9c24a' },
    cielo:     { v: ['#3b86ea', '#8cc4ff', '#22b0c9', '#5a56d6', '#ffd873', '#dff0ff'], a: '#4f9bff', b: '#8a6cf0' }
  };
  function azar(semilla) { return function () { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; }; }

  // Arco ojival de 400×560: dos arcos de círculo que se cruzan en (200,0). "m" lo achica parejo hacia adentro.
  var CY = 230, R = 232.25;
  function arco(m) {
    var r = R - m, y = CY - Math.sqrt(r * r - (200 - R) * (200 - R));
    return 'M' + m + ' ' + (560 - m) + 'V' + CY + 'A' + r + ' ' + r + ' 0 0 1 200 ' + y.toFixed(1) +
      'A' + r + ' ' + r + ' 0 0 1 ' + (400 - m) + ' ' + CY + 'V' + (560 - m) + 'Z';
  }
  function puntos(m, n) {        // n tramos por lado, de abajo a la izquierda hasta la punta
    var r = R - m, ang = Math.acos((R - 200) / r), alto = 560 - m - CY, largo = alto + r * ang, out = [];
    for (var i = 0; i <= n; i++) {
      var s = largo * i / n;
      if (s <= alto) out.push([m, 560 - m - s]);
      else { var a = (s - alto) / r; out.push([R - r * Math.cos(a), CY - r * Math.sin(a)]); }
    }
    return out;
  }
  function poli(ps, color, op, i) {
    return '<polygon class="v" style="--i:' + i + '" fill="' + color + '" fill-opacity="' + op.toFixed(2) + '" points="' +
      ps.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>';
  }
  // Guarda de vidrios que acompaña al arco
  function guarda(cols, rnd, ancho) {
    var n = 11, a = puntos(8, n), b = puntos(ancho, n), s = '';
    for (var i = 0; i < n; i++) {
      var c = cols[Math.floor(rnd() * cols.length)], o = .82 + rnd() * .18;
      var q = [a[i], a[i + 1], b[i + 1], b[i]];
      s += poli(q, c, o, i) + poli(q.map(function (p) { return [400 - p[0], p[1]]; }), cols[(cols.indexOf(c) + (i % 3 ? 0 : 1)) % cols.length], o, i);
    }
    for (var k = 0; k < 6; k++) {
      var x0 = ancho + (400 - 2 * ancho) * k / 6, x1 = ancho + (400 - 2 * ancho) * (k + 1) / 6;
      s += poli([[x0, 552], [x1, 552], [x1, 560 - ancho], [x0, 560 - ancho]], cols[(k * 2 + 1) % cols.length], .9, k);
    }
    return s;
  }
  // Rosetón: anillos de vidrios alrededor de un centro
  function roseton(cols, rnd, cx, cy, radios, n) {
    var s = '';
    for (var a = 0; a < radios.length - 1; a++) for (var k = 0; k < n; k++) {
      var g = (a % 2) * .5, t0 = (k + g) / n * 2 * Math.PI, t1 = (k + 1 + g) / n * 2 * Math.PI, tm = (t0 + t1) / 2;
      var P = function (r, t) { return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
      s += poli([P(radios[a], t0), P(radios[a], t1), P(radios[a + 1], t1), P(radios[a + 1] * 1.06, tm), P(radios[a + 1], t0)],
        cols[(k % 2 ? a + 1 : a + 3 + Math.floor(rnd() * 2)) % cols.length], .72 + rnd() * .28, a * 3 + k % 4);
    }
    return s;
  }
  var serie = 0;

  function ventanaGrande(o) {
    var id = 'vt' + (++serie), t = TEMAS[o.tema] || TEMAS.oro, rnd = azar(o.tema.length * 7919 + 13);
    var foto = o.ajuste === 'foto', m = foto ? 38 : 34, dentro;
    var img = function (x, y, w, h, modo) { return '<image class="img" data-href="' + esc(o.imagen) + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" preserveAspectRatio="' + modo + '"/>'; };
    if (foto) dentro = '<rect width="400" height="560" fill="#10235a"/>' + img(m, 0, 400 - 2 * m, 560 - m, ({ arriba: 'xMidYMin', izquierda: 'xMinYMid', derecha: 'xMaxYMid' }[o.foco] || 'xMidYMid') + ' slice');
    else dentro = '<g stroke="#120d08" stroke-width="4.5" stroke-linejoin="round">' + roseton(t.v, rnd, 200, 290, [118, 168, 226, 300, 420], 14) + '</g>' +
      '<circle cx="200" cy="290" r="136" fill="#120d08"/><circle cx="200" cy="290" r="131" fill="' + (o.ajuste === 'disco' ? '#fff' : '#0e2050') + '"/>' +
      (o.ajuste === 'disco' ? '<g clip-path="url(#' + id + 'd)">' + img(98, 188, 204, 204, 'xMidYMid meet') + '</g>' : img(72, 162, 256, 256, 'xMidYMid meet'));
    return '<svg class="ventana" viewBox="-14 -20 428 594" role="img" aria-label="' + esc(o.alt) + '">' +
      '<defs><clipPath id="' + id + 'd"><circle cx="200" cy="290" r="131"/></clipPath><clipPath id="' + id + 'a"><path d="' + arco(m) + '"/></clipPath>' +
      '<linearGradient id="' + id + 'o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".3" stop-color="#d4af37"/><stop offset=".62" stop-color="#8a6a17"/><stop offset="1" stop-color="#f1d67a"/></linearGradient>' +
      '<linearGradient id="' + id + 's" x1="0" y1="0" x2="1" y2=".55"><stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".46" stop-color="#fff" stop-opacity=".34"/><stop offset=".56" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + arco(0) + '" fill="#120d08"/>' +
      '<g class="luz-int"><g clip-path="url(#' + id + 'a)">' + dentro + '</g>' +
      '<g stroke="#120d08" stroke-width="4.5" stroke-linejoin="round">' + guarda(t.v, rnd, m) + '</g></g>' +
      '<g clip-path="url(#' + id + 'a)"><rect class="barrido" x="-400" y="-60" width="1200" height="700" fill="url(#' + id + 's)"/></g>' +
      '<path d="' + arco(m) + '" fill="none" stroke="url(#' + id + 'o)" stroke-width="3"/>' +
      '<path d="' + arco(0) + '" fill="none" stroke="url(#' + id + 'o)" stroke-width="11" stroke-linejoin="round"/></svg>';
  }

  function ventanaChica(n) {
    var id = 'vc' + (++serie), nombres = ['oro', 'cielo', 'rubi', 'esmeralda'], t = TEMAS[nombres[n % 4]], rnd = azar(n * 331 + 17);
    return '<svg viewBox="-14 -20 428 594" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + arco(12) + '"/></clipPath></defs>' +
      '<path d="' + arco(0) + '" fill="#060f2b"/><g class="vidrios" clip-path="url(#' + id + ')" stroke="#060f2b" stroke-width="10" stroke-linejoin="round">' +
      roseton(t.v, rnd, 200, 250, [0, 74, 160, 290, 440], 8) + '</g><path class="marco" d="' + arco(0) + '" fill="none" stroke-width="16" stroke-linejoin="round"/></svg>';
  }

  /* ─────────────────────── <semana-parroquial> ─────────────────────── */
  var CSS_SEMANA =
    ':host{display:block;font-family:Poppins,Arial,sans-serif;color:#fff}*{box-sizing:border-box}' +
    '.dias{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:clamp(4px,1.6vw,22px);max-width:900px;margin:0 auto}' +
    'button{font:inherit;color:inherit;background:none;border:0;padding:0 0 10px;cursor:pointer;display:block;min-width:0;border-radius:12px;position:relative;-webkit-tap-highlight-color:transparent}' +
    'button:focus-visible{outline:3px solid #ffd873;outline-offset:4px}' +
    'svg{display:block;width:100%;height:auto;overflow:visible;transition:transform .35s cubic-bezier(.2,.9,.3,1.2)}' +
    '.vidrios{filter:brightness(.42) saturate(.65);transition:filter .5s}' +
    '.marco{stroke:#6d7fae;transition:stroke .4s}' +
    'button:hover .vidrios{filter:brightness(.72) saturate(.9)}' +
    '[aria-selected=true] .vidrios{filter:brightness(1.12) saturate(1.15)}' +
    '[aria-selected=true] .marco{stroke:#ffd873}[aria-selected=true] svg{transform:translateY(-6px)}' +
    '[aria-selected=true]::before{content:"";position:absolute;inset:-14% -34% 18%;z-index:-1;border-radius:50%;background:radial-gradient(closest-side,rgba(255,205,96,.6),rgba(255,190,80,0));pointer-events:none}' +
    'button{z-index:0}' +
    '.n{display:block;margin-top:10px;font-size:clamp(.75rem,2.4vw,1rem);font-weight:600;line-height:1.2}' +
    '.f{display:block;font-size:clamp(.75rem,2vw,.875rem);color:#c3d3f5}' +
    '[aria-selected=true] .n{color:#ffd873}' +
    '.panel{max-width:760px;margin:clamp(14px,3vw,26px) auto 0;min-height:11.5rem;text-align:left}' +
    '.panel h2{margin:0 0 6px;font:400 clamp(1.4rem,4vw,1.9rem)/1.2 Marcellus,Georgia,serif;color:#ffe9ae;text-align:center}' +
    '.nota{margin:0 0 8px;text-align:center;font-weight:600;color:#ffd873}.panel ul{list-style:none;margin:0;padding:0}' +
    '.panel li{border-top:1px solid rgba(255,216,115,.24)}.panel li:first-child{border-top:0}' +
    '.fila{display:grid;grid-template-columns:7.6em 1fr auto;gap:12px;align-items:center;padding:11px 8px;min-height:48px;color:#fff;text-decoration:none;border-radius:8px}' +
    'a.fila:hover{background:rgba(255,255,255,.08)}a.fila:focus-visible{outline:3px solid #ffd873}' +
    '.h{font-weight:600;color:#ffd873;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.l{display:block;font-size:.875rem;color:#c3d3f5}' +
    '.e{font-size:.8rem;font-weight:600;white-space:nowrap;color:#071a45;background:#ffd873;border-radius:99px;padding:3px 11px}' +
    '.paso .h,.paso .t{opacity:.6}.vacio{text-align:center;color:#c3d3f5;margin:14px 0}' +
    '@media(max-width:480px){.fila{grid-template-columns:auto 1fr;gap:3px 12px;padding:10px 4px}.e{grid-column:2;justify-self:start}}' +
    '@media(prefers-reduced-motion:no-preference){.panel li{animation:sube .4s both;animation-delay:calc(var(--k)*60ms)}@keyframes sube{from{opacity:0;transform:translateY(8px)}}}' +
    '@media(prefers-reduced-motion:reduce){*{transition:none!important}}';

  class SemanaParroquial extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      var yo = this, r = this.attachShadow({ mode: 'open' });
      r.innerHTML = '<style>' + CSS_SEMANA + '</style><div class="dias" role="tablist" aria-label="Próximos siete días"></div><div class="panel" role="tabpanel" id="p" tabindex="-1"></div>';
      this._sel = 0;
      r.querySelector('.dias').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) yo._elegir(+b.dataset.i); });
      r.querySelector('.dias').addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault(); yo._elegir((yo._sel + d + 7) % 7);
        r.querySelectorAll('button')[yo._sel].focus();
      });
      this.refrescar();
      this._reloj = setInterval(function () {      // cambia sola a la medianoche y al empezar cada actividad
        if (inicioDia(ahora()) !== yo._hoy) { yo._sel = 0; yo._pintar(); } else yo._panel(true);
      }, 60000);
    }
    disconnectedCallback() { clearInterval(this._reloj); }
    refrescar() {                                  // vuelve a leer los <li>
      this._ev = [].map.call(this.querySelectorAll('li'), function (li) {
        var d = li.dataset;
        return { t: li.textContent.trim(), href: d.href, lugar: d.lugar, misa: 'misa' in d, pausa: 'pausa' in d, vuelve: leerDia(d.vuelve), reglas: leerCuando(d.cuando), fecha: leerFecha(d.fecha) };
      });
      if (this.shadowRoot) this._pintar();
    }
    _pintar() {
      var hoy = this._hoy = inicioDia(ahora()), s = '';
      for (var i = 0; i < 7; i++) {
        var d = new Date(hoy + i * DIA_MS);
        s += '<button role="tab" type="button" data-i="' + i + '" aria-controls="p" aria-label="' + NOMBRE[d.getUTCDay()] + ' ' + d.getUTCDate() + ' de ' + MES[d.getUTCMonth()] + '">' +
          ventanaChica(d.getUTCDay()) + '<span class="n">' + (i ? NOMBRE[d.getUTCDay()].slice(0, 3) : 'Hoy') + '</span><span class="f">' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1) + '</span></button>';
      }
      this.shadowRoot.querySelector('.dias').innerHTML = s;
      this._elegir(this._sel);
    }
    _elegir(i) {
      this._sel = i;
      this.shadowRoot.querySelectorAll('button').forEach(function (b, k) { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      this._panel();
    }
    _panel(siCambia) {
      var n = ahora(), min = n.getUTCHours() * 60 + n.getUTCMinutes(), i = this._sel, dia = this._hoy + i * DIA_MS, d = new Date(dia), filas = [];
      var esp = ESPECIAL[dia] || { misa: 'igual' };
      this._ev.forEach(function (e) {
        if (enPausa(e.pausa, e.vuelve, dia) || (e.misa && esp.misa !== 'igual') || (esp.suspende && !e.misa && !e.fecha)) return;
        delDia(e.reglas, e.fecha, dia).forEach(function (x) { filas.push({ e: e, x: x }); });
      });
      if (esp.misa === 'otro') esp.misas.forEach(function (m) { filas.push({ e: { t: m.t, lugar: m.lugar, href: '#horas' }, x: { desde: m.desde, hasta: null } }); });
      filas.sort(function (a, b) { return a.x.desde - b.x.desde; });
      var html = '<h2>' + NOMBRE[d.getUTCDay()] + ' ' + d.getUTCDate() + ' de ' + MES[d.getUTCMonth()] + '</h2>' + (esp.nota ? '<p class="nota">' + esc(esp.nota) + '</p>' : '');
      if (esp.misa === 'sin') html += '<p class="nota">Este día no hay misa.</p>';
      html += filas.length ? '<ul>' + filas.map(function (f, k) {
        var x = f.x, vivo = i === 0 && x.hasta && min >= x.desde && min < x.hasta, ya = i === 0 && !vivo && min >= x.desde;
        var tag = f.e.href ? 'a href="' + esc(f.e.href) + '"' : 'div';
        return '<li style="--k:' + k + '"><' + tag + ' class="fila' + (ya ? ' paso' : '') + '"><span class="h">' + hhmm(x.desde) + (x.hasta ? ' a ' + hhmm(x.hasta) : '') + '</span>' +
          '<span class="t">' + esc(f.e.t) + (f.e.lugar ? '<span class="l">' + esc(f.e.lugar) + '</span>' : '') + '</span>' + (vivo ? '<span class="e">Ahora</span>' : '') + '</' + tag.split(' ')[0] + '></li>';
      }).join('') + '</ul>' : (esp.misa === 'sin' ? '' : '<p class="vacio">No hay actividades fijas para este día.</p>');
      if (siCambia && html === this._html) return;
      this._html = html;
      this.shadowRoot.querySelector('.panel').innerHTML = html;
    }
  }

  /* ─────────────────────── <actividad-vitral> ─────────────────────── */
  var CSS_CARD =
    ':host{display:block;max-width:1120px;margin-inline:auto;scroll-margin-top:24px;font-family:Poppins,Arial,sans-serif}*{box-sizing:border-box}' +
    '.card{position:relative;isolation:isolate;overflow:hidden;border-radius:26px;color:#fff;background:linear-gradient(150deg,#12306f 0%,#0a1f50 46%,#071538 100%);' +
      'box-shadow:0 26px 50px -22px rgba(4,16,52,.75),inset 0 1px 0 rgba(255,255,255,.18),inset 0 0 0 1px rgba(212,175,55,.45);' +
      'display:grid;grid-template-columns:minmax(250px,36%) 1fr;gap:clamp(22px,4vw,60px);align-items:center;padding:clamp(20px,3.4vw,46px)}' +
    '.der{grid-template-columns:1fr minmax(250px,36%)}.der .marco{order:2}' +
    /* la luz de colores que el vitral tira sobre la tarjeta */
    '.luz{position:absolute;inset:0;z-index:-1;pointer-events:none;transition:opacity .8s;opacity:.55;' +
      'background:radial-gradient(38% 60% at 46% 72%,color-mix(in srgb,var(--a) 62%,transparent),transparent 72%),radial-gradient(34% 46% at 70% 96%,color-mix(in srgb,var(--b) 58%,transparent),transparent 74%),radial-gradient(26% 40% at 16% 30%,color-mix(in srgb,var(--a) 40%,transparent),transparent 76%)}' +
    '.der .luz{transform:scaleX(-1)}.hoy .luz{opacity:1}' +
    '.marco{position:relative;max-width:360px;width:100%;margin:0 auto}' +
    '.ventana{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 18px 22px rgba(0,0,0,.5))}' +
    '.hoy .ventana{filter:drop-shadow(0 0 26px color-mix(in srgb,var(--a) 75%,transparent))}' +
    '.play{position:absolute;left:50%;bottom:13%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:9px;min-height:48px;padding:0 22px 0 16px;border-radius:99px;border:1px solid #fff3c4;background:rgba(7,21,56,.86);color:#fff;font:600 1rem Poppins,Arial,sans-serif;white-space:nowrap;cursor:pointer;transition:background .2s,color .2s}' +
    '.play:hover{background:#ffd873;color:#071538}.play svg{width:20px;height:20px;fill:currentColor}' +
    '.estado{display:inline-flex;align-items:center;gap:9px;margin:0 0 14px;padding:6px 15px;border-radius:99px;font-weight:600;font-size:.95rem;background:rgba(255,255,255,.13);color:#fff}' +
    '.estado:empty{display:none}.hoy .estado{background:#ffd873;color:#071538}' +
    '.vivo .estado::before{content:"";width:10px;height:10px;border-radius:50%;background:#c9182b}' +
    '::slotted([slot=titulo]){margin:0 0 10px!important;font:400 clamp(1.75rem,4vw,2.7rem)/1.12 Marcellus,Georgia,serif!important;color:#fff!important;text-wrap:balance;letter-spacing:0!important;text-transform:none!important;text-align:left!important}' +
    '.dato{display:grid;grid-template-columns:22px 1fr;gap:10px;align-items:start;margin:0 0 6px;font-size:1.06rem;font-weight:600;color:#ffe6a0;line-height:1.4}' +
    '.dato svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.txt{margin:16px 0 0;max-width:56ch;line-height:1.65;font-size:1.02rem;color:#e4ecff}::slotted(p){margin:0 0 .7em!important;font-size:1.05rem!important;line-height:1.6!important}' +
    '.acc{display:flex;flex-wrap:wrap;gap:12px;margin-top:20px}' +
    '.btn,::slotted(a[slot=accion]){display:inline-flex!important;align-items:center;justify-content:center;gap:9px;min-height:48px;padding:10px 22px!important;border-radius:12px;font:600 1rem/1.2 Poppins,Arial,sans-serif!important;text-decoration:none!important;transition:transform .2s,background .2s,color .2s}' +
    '::slotted(a[slot=accion]){background:linear-gradient(180deg,#ffe28c,#e7b530);color:#071538!important;box-shadow:0 6px 16px -6px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.7)}' +
    '.btn{border:1px solid rgba(255,230,160,.6);color:#fff}.btn:hover{background:rgba(255,255,255,.14)}' +
    '.btn:active,::slotted(a[slot=accion]:active){transform:translateY(1px)}::slotted(a[slot=accion]:hover){transform:translateY(-2px)}' +
    '.btn[hidden]{display:none!important}.btn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    ':focus-visible,::slotted(a:focus-visible){outline:3px solid #fff!important;outline-offset:3px}' +
    'dialog{border:0;padding:0;background:#000;border-radius:16px;max-width:min(94vw,1000px);max-height:90dvh;overflow:hidden;box-shadow:0 30px 80px #000}' +
    'dialog::backdrop{background:rgba(3,9,28,.88)}video{display:block;max-width:100%;max-height:90dvh;margin:auto}' +
    '.cerrar{position:absolute;z-index:2;top:10px;right:10px;width:48px;height:48px;border-radius:50%;border:1px solid #fff;background:rgba(7,21,56,.85);color:#fff;font:400 26px/1 Arial;cursor:pointer}' +
    '@media(max-width:768px){.card,.der{grid-template-columns:1fr;gap:20px;padding:22px 18px 24px;border-radius:22px}.der .marco{order:0}.marco{max-width:min(72vw,280px)}' +
      '.estado{margin-top:2px}.acc>*,::slotted(a[slot=accion]){flex:1 1 100%}}' +
    '@media(prefers-reduced-motion:no-preference){' +
      '.entra .v{animation:prende .7s both;animation-delay:calc(var(--i)*55ms)}@keyframes prende{from{opacity:.12}}' +
      '.barrido{transform:translateX(-520px)}.entra .barrido{animation:barre 2.4s .5s ease-out both}.marco:hover .barrido{animation:barre2 1.5s ease-out}' +
      '@keyframes barre{from{transform:translateX(-520px)}to{transform:translateX(620px)}}@keyframes barre2{from{transform:translateX(-520px)}to{transform:translateX(620px)}}' +
      '.vivo .estado::before{animation:late 1.6s infinite}@keyframes late{50%{opacity:.25}}}' +
    '@media(prefers-reduced-motion:reduce){.barrido{display:none}*{transition:none!important}}';
  var ICO = {
    reloj: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
    lugar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg>',
    agenda: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4M12 13v4M10 15h4"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12.500-7.500z"/></svg>'
  };

  class ActividadVitral extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      var yo = this, r = this.attachShadow({ mode: 'open' }), at = function (n, d) { return yo.getAttribute(n) || d || ''; };
      var tema = TEMAS[at('tema')] ? at('tema') : 'oro', t = TEMAS[tema];
      r.innerHTML = '<style>' + CSS_CARD + '</style><article class="card' + (at('lado') === 'der' ? ' der' : '') + '" style="--a:' + t.a + ';--b:' + t.b + '"><div class="luz"></div>' +
        '<div class="marco">' + ventanaGrande({ tema: tema, ajuste: at('ajuste', 'foto'), imagen: at('imagen'), alt: at('imagen-alt'), foco: at('foco') }) +
        (at('video') ? '<button class="play" type="button">' + ICO.play + 'Ver video</button>' : '') + '</div>' +
        '<div><p class="estado"></p><slot name="titulo"></slot>' +
        '<p class="dato horario">' + ICO.reloj + '<span></span></p>' +
        '<p class="dato donde">' + ICO.lugar + '<span></span></p>' +
        '<div class="txt"><slot></slot></div><div class="acc"><slot name="accion"></slot>' +
        (at('agenda') ? '<a class="btn agenda" target="_blank" rel="noopener">' + ICO.agenda + 'Agendar</a>' : '') + '</div><slot name="extra"></slot></div></article>' +
        (at('video') ? '<dialog aria-label="Video"><button class="cerrar" type="button" aria-label="Cerrar video">×</button><video controls playsinline preload="none"></video></dialog>' : '');
      this.refrescar(); this._reloj = setInterval(function () { yo._estado(); }, 60000);

      // La imagen se pide al acercarse; los vidrios se encienden al entrar en pantalla
      var im = r.querySelector('.img'), card = r.querySelector('.card');
      var pedir = function () { if (im && !im.getAttribute('href')) im.setAttribute('href', im.dataset.href); };
      if (!('IntersectionObserver' in window)) pedir();
      else {
        var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { pedir(); io.disconnect(); } }, { rootMargin: '600px' });
        var io2 = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { card.classList.add('entra'); io2.disconnect(); } }, { threshold: .25 });
        io.observe(this); io2.observe(r.querySelector('.marco'));
      }
      var dlg = r.querySelector('dialog');
      if (dlg) {
        var v = dlg.querySelector('video');
        r.querySelector('.play').onclick = function () { if (!v.src) v.src = at('video'); dlg.showModal(); v.play().catch(function () {}); };
        r.querySelector('.cerrar').onclick = function () { dlg.close(); };
        dlg.onclick = function (e) { if (e.target === dlg) dlg.close(); };
        dlg.addEventListener('close', function () { v.pause(); });
      }
    }
    disconnectedCallback() { clearInterval(this._reloj); }
    refrescar() {                                  // vuelve a leer cuando, fecha, pausa y vuelve
      this._reglas = leerCuando(this.getAttribute('cuando')); this._fecha = leerFecha(this.getAttribute('fecha'));
      this._vuelve = leerDia(this.getAttribute('vuelve'));
      if (this.shadowRoot) this._estado();
    }
    _estado() {
      var r = this.shadowRoot, unica = this.hasAttribute('fecha'), pausa = this.getAttribute('pausa'), c = r.querySelector('.card');
      if (!enPausa(pausa, this._vuelve, inicioDia(ahora()))) pausa = '';
      var p = pausa ? null : proxima(this._reglas, this._fecha), v = new Date(this._vuelve);
      var txt = pausa ? pausa + (this._vuelve ? ', vuelve el ' + v.getUTCDate() + ' de ' + MES[v.getUTCMonth()] : '') : textoEstado(p, unica), e = r.querySelector('.estado');
      if (e.textContent !== txt) e.textContent = txt;
      c.classList.toggle('hoy', !!p && p.en === 0); c.classList.toggle('vivo', !!p && p.ahora);
      var h = r.querySelector('.horario'), ht = unica && !p ? '' : textoHorario(this._reglas, this._fecha);
      h.style.display = ht ? '' : 'none'; h.querySelector('span').textContent = ht;
      var l = this.getAttribute('lugar') || '', dl = r.querySelector('.donde');
      dl.style.display = l ? '' : 'none'; dl.querySelector('span').textContent = l;
      this.querySelectorAll('[data-en-pausa]').forEach(function (x) { x.hidden = !pausa; });
      var a = r.querySelector('.agenda');
      if (a) { var u = pausa ? '' : enlaceAgenda(this.getAttribute('agenda'), this.getAttribute('lugar'), this._reglas, this._fecha); a.hidden = !u; if (u) a.href = u; }
    }
  }

  /* ───────────────────────── Datos del panel ───────────────────────── */
  // "Lunes a Viernes", "Sábados y domingos", "3° Sábado del mes", "Todos los días" → "lun-vie", … · '' si no se entiende
  // Se lee de izquierda a derecha, así valen también "Lunes a viernes y domingos" y "1° y 3° sábado del mes"
  function entenderDias(txt) {
    var s = sinTilde(txt || ''), D = '\\b(?:lun(?:es)?|mar(?:tes)?|mie(?:rcoles)?|jue(?:ves)?|vie(?:rnes)?|sab(?:ados?)?|dom(?:ingos?)?)\\b';
    if (/ultim|except|salvo|menos/.test(s)) return [];        // no se puede representar: mejor avisar que publicar mal
    if (/todos los dias|diari/.test(s)) return ['lun-dom'];
    var ORD = ['primer', 'segund', 'tercer', 'cuart', 'quint'], out = [], juntando = [], vale = [], m;
    var re = new RegExp('([1-5])\\s*(?:°|º|er|ro|do|to)|\\b(primer|segund|tercer|cuart|quint)|(' + D + ')(?:\\s*(?:a|al|hasta|-)\\s*(' + D + '))?', 'g');
    while ((m = re.exec(s))) {
      if (m[1] || m[2]) { juntando.push(m[1] || ORD.indexOf(m[2]) + 1); continue; }
      if (juntando.length) { vale = juntando; juntando = []; }
      var d = m[3].slice(0, 3);
      if (m[4]) out.push(d + '-' + m[4].slice(0, 3));
      else if (vale.length) vale.forEach(function (n) { out.push(d + '#' + n); });
      else out.push(d);
    }
    return out;
  }
  // "11:00 hs y 19:00 hs" → "11:00, 19:00" · "de 10 a 12" → "10:00-12:00"
  function entenderHoras(txt) {
    var una = function (t) { var m = /(\d{1,2})(?:[:.](\d\d))?/.exec(t); return m && +m[1] < 24 && +(m[2] || 0) < 60 ? hhmm(+m[1] * 60 + +(m[2] || 0)) : ''; };
    return sinTilde(txt || '').split(/,|;|\/|\by\b/).map(function (t) {
      var p = t.split(/\ba\b|-|hasta/).map(una).filter(Boolean);
      return p.length > 1 && p[1] > p[0] ? p[0] + '-' + p[1] : p[0] || '';
    }).filter(Boolean);
  }
  // Horarios de la solapa Horarios → lo que va en la semana, más lo que no se pudo entender
  function misasDe(info) {
    var out = { items: [], dudas: [] };
    ((info && info.misas) || []).forEach(function (m) {
      var tramos = [];
      (m.horarios || []).forEach(function (h) {
        var d = entenderDias(h.dias), t = entenderHoras(h.hora);
        if (!d.length || !t.length) return out.dudas.push(h.dias + ' ' + h.hora);
        d.forEach(function (x) { tramos.push(x + ' ' + t.join(', ')); });
      });
      if (tramos.length) out.items.push({ t: 'Misa', lugar: lugarMisa(m.titulo, m.direccion), cuando: tramos.join('; ') });
    });
    return out;
  }
  function cuandoDe(reglas) {
    return (reglas || []).map(function (x) { return DIAS[x.dia] + (x.nro ? '#' + x.nro : '') + ' ' + x.desde + (x.hasta ? '-' + x.hasta : ''); }).join('; ');
  }
  function poner(el, n, v) { if (v || v === 0) el.setAttribute(n, v); else el.removeAttribute(n); }

  function aplicar(semana, act, info) {
    var ul = semana.querySelector('ul');
    var misas = misasDe(info).items;
    if (misas.length) {
      semana.querySelectorAll('li[data-misa]').forEach(function (li) { li.remove(); });
      misas.reverse().forEach(function (m) {
        var li = document.createElement('li');
        li.textContent = m.t; li.dataset.misa = ''; li.dataset.cuando = m.cuando; li.dataset.href = '#horas';
        if (m.lugar) li.dataset.lugar = m.lugar;
        ul.prepend(li);
      });
    }
    if (act) {
      Object.keys(act.actividades || {}).forEach(function (id) {
        var a = act.actividades[id], c = document.getElementById(id), li = [].filter.call(ul.children, function (x) { return x.dataset.href === '#' + id; })[0];
        var pausa = a.pausa ? a.pausa.texto || 'En pausa' : '', vuelve = a.pausa ? a.pausa.vuelve : '';
        [[c, ''], [li, 'data-']].forEach(function (par) {
          var el = par[0], p = par[1];
          if (!el) return;
          if ('fecha' in a) el.setAttribute(p + 'fecha', a.fecha || ''); else poner(el, p + 'cuando', cuandoDe(a.reglas));
          if ('lugar' in a) poner(el, p + 'lugar', a.lugar);      // lo guardado antes de tener lugar no lo toca
          poner(el, p + 'pausa', pausa); poner(el, p + 'vuelve', vuelve);
        });
      });
      ponerEspeciales(act.especiales);
      var tabla = document.querySelector('table.turnos'), ad = act.adoradores;
      if (tabla && ad && ad.turnos) {
        tabla.innerHTML = '<thead><tr><th>Horario</th><th>' + esc(ad.titulo || 'Adoradores') + '</th></tr></thead><tbody>' +
          ad.turnos.map(function (x) { return '<tr><td>' + esc(x.desde) + ' – ' + esc(x.hasta) + '</td><td>' + (x.nombres ? esc(x.nombres) : '<em>Turno disponible</em>') + '</td></tr>'; }).join('') + '</tbody>';
        tabla.closest('details').hidden = !ad.turnos.length;
      }
    }
    [semana].concat([].slice.call(document.querySelectorAll('actividad-vitral'))).forEach(function (e) { if (e.refrescar) e.refrescar(); });
  }

  function pedir(doc) {
    var corte = new AbortController(), reloj = setTimeout(function () { corte.abort(); }, 8000);
    return fetch('https://firestore.googleapis.com/v1/projects/aloy-726/databases/(default)/documents/config/' + doc, { cache: 'no-store', signal: corte.signal })
      .then(function (r) {
        if (r.status === 404) return null;                 // esa solapa todavía no se usó
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json().then(function (d) { return (d.fields && d.fields.json && d.fields.json.stringValue) || null; });
      }).finally(function () { clearTimeout(reloj); });
  }
  function conectar(semana) {
    var COPIA = 'actividades_copia', viejo = '';
    var usar = function (txt) {
      try { var c = JSON.parse(txt); aplicar(semana, c.act && JSON.parse(c.act), c.info && JSON.parse(c.info)); viejo = txt; }
      catch (e) { console.warn('[actividades-vitral] datos del panel ilegibles, queda lo escrito en la página:', e.message); }
    };
    try { var guardado = localStorage.getItem(COPIA); if (guardado) usar(guardado); } catch (e) { /* modo privado */ }
    var previo = {}; try { previo = JSON.parse(viejo || '{}'); } catch (e) { /* sin copia */ }
    // Si uno de los dos falla, se conserva lo último que se supo de ese
    var leer = function (doc, antes) { return pedir(doc).catch(function (e) { console.warn('[actividades-vitral] ' + doc + ' sin conexión:', e.message); return antes || null; }); };
    Promise.all([leer('actividades', previo.act), leer('info_parroquia', previo.info)]).then(function (x) {
      var txt = JSON.stringify({ act: x[0], info: x[1] });
      if (txt === viejo || (!x[0] && !x[1])) return;
      usar(txt);
      try { localStorage.setItem(COPIA, txt); } catch (e) { /* modo privado */ }
    });
  }

  // Lo usa panel-menu.html
  window.ActividadesVitral = { leerCuando: leerCuando, cuandoDe: cuandoDe, misasDe: misasDe, especiales: ponerEspeciales, hhmm: hhmm };

  var principal = document.querySelector('semana-parroquial[panel]');
  if (principal) conectar(principal);
  customElements.define('semana-parroquial', SemanaParroquial);
  customElements.define('actividad-vitral', ActividadVitral);
})();
