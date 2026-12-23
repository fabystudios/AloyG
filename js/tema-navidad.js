/*! Tema Navidad — adornos en canvas (vanilla JS, sin dependencias)
 *
 *  Qué hace (solo mientras <html> tenga la clase "tema-navidad"):
 *    · Header: polvo de estrellas + bolas, campanas, estrellas y, en los extremos, hojas con frutos rojos
 *      colgando de la tira, balanceándose como péndulos.
 *    · Footer: polvo de estrellas + adornos colgando del borde superior.
 *    · Cambia el logo del navbar por el navideño (y lo restaura al desactivar).
 *
 *  Al quitar la clase se elimina todo (canvas, animación y logo): vuelve el estándar.
 *

 *  Carga rápida (recomendado): js/tema-navidad-precarga.js, un script muy chico que va dos veces (en el <head>
 *  y justo después del navbar) para pedir las imágenes antes y evitar el "salto" del logo y el título.
 *
 *  Configuración opcional (ANTES de cargar este script):
 *    <script>
 *      window.TEMA_NAVIDAD = {
 *        logo:            './logos/logo-navidad.png',      // logo del navbar
 *        titulo:          './logos/titulo-cristal.webp',   // imagen del título (clase titulo-imagen)
 *        footerLogo:      './navidad/footer-logo.png',     // reemplaza al logo de ARRIBA del footer
 *        footerLogoWidth: '260px',                         // (opcional) ancho máximo de ese logo
 *        botonFlotante:   './navidad/boton-arriba.png'     // imagen del botón flotante "ir arriba" (.btn-floating)
 *      };
 *    </script>
 *    Si alguna imagen no carga, vuelve la original y se avisa en la consola (F12).
 *
 *  Interruptor del título (independiente, solo con tema-navidad activo):
 *    <html class="tema-navidad titulo-imagen">  → el texto "San Luis Gonzaga" del header se
 *       reemplaza por la imagen (por defecto ./logos/titulo-cristal.webp, con respaldo .png).
 *       Otra ruta:  window.TEMA_NAVIDAD = { titulo: './logos/mi-titulo.png' }.
 *       Quitar la clase = vuelve el texto. El tamaño se ajusta en css/tema-navidad.css.
 *
 *  Interruptor extra (independiente, solo con tema-navidad activo):
 *    <html class="tema-navidad luces-header">  → luces blancas titilando en el borde inferior del
 *                                               header, en FESTONES (cable en curvas); los adornos
 *                                               cuelgan del cable. Quitar la clase = sin luces.
 *    <html class="tema-navidad luces-header luces-americanas">
 *                                             → mismo interruptor pero en estilo AMERICANO: cable
 *                                               recto y bombillas parejas con "persecución" de luz,
 *                                               como las casas americanas. Quitar luces-americanas
 *                                               = vuelven los festones.
 *    <html class="tema-navidad luces-header luces-header-led">   (o luces-led, que vale también
 *                                               para los títulos) → estilo LED SIN cable: solo
 *                                               puntos de luz alineados, con "persecución"; más
 *                                               liviano. Prioridad: led > americanas > festones.
 *
 *  Opciones (opcionales, ANTES de cargar este script):
 *    <script>window.TEMA_NAVIDAD = { logo: './logos/logo-navidad.png' };</script>
 *
 *  Activación automática por fechas (opcional): agregar al <html>
 *    data-navidad-auto                      → del 8-dic al 6-ene, todos los años
 *    data-navidad-auto="12-08/01-06"        → rango anual MM-DD/MM-DD
 *    data-navidad-auto="2026-12-08/2027-01-06"  → fechas exactas
 *
 *  Cuidado del rendimiento: tope de 2× de resolución, pocas partículas en
 *  pantallas chicas, se dibuja solo lo visible y respeta "reducir movimiento"
 *  (en ese caso dibuja un cuadro estático y no anima).
 */
(function () {
  'use strict';

  var CLS = 'tema-navidad';
  var CFG = window.TEMA_NAVIDAD || {};
  var LOGO = CFG.logo || './logos/logo-navidad.png';
  var FOOTER_LOGO = CFG.footerLogo || '';                      // logo que reemplaza al de arriba del footer (opcional)
  var FOOTER_LOGO_W = CFG.footerLogoWidth || '';
  var FLOAT_BTN = CFG.botonFlotante || '';                      // imagen del botón flotante que lleva arriba (.btn-floating)                // ancho máximo opcional del logo del footer, ej. '240px'
  var TITULO = CFG.titulo || './logos/titulo-cristal.webp';   // imagen que reemplaza el texto del título (clase titulo-imagen)
  var LEN_MAX = 11;                       // largo máximo del hilo de los colgantes (px); bajarlo = hilos más cortos
  var HANG = 56;                          // alto extra bajo la tira para los adornos colgantes (px)
  var TAU = Math.PI * 2;

  var root = document.documentElement;
  var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  var layers = [];
  var active = false, raf = 0, last = 0, T = 0;
  var ro = null, io = null, resizeTimer = 0;

  /* ───────────── utilidades ───────────── */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // Aclara (amt > 0) u oscurece (amt < 0) un color #rrggbb
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((t - r) * p + r);
    g = Math.round((t - g) * p + g);
    b = Math.round((t - b) * p + b);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  /* ───────────── capas (una por contenedor) ───────────── */
  function makeLayer(host, kind) {
    var canvas = document.createElement('canvas');
    canvas.className = 'tn-canvas tn-canvas--' + kind;
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);
    return {
      kind: kind, host: host, canvas: canvas, ctx: canvas.getContext('2d'),
      w: 0, h: 0, barH: 0, dustH: 0, dust: [], items: [], visible: true, lights: false, lightsStyle: 'festones', garland: null
    };
  }

  function sizeLayer(L) {
    var w = L.host.clientWidth;
    var hostH = L.host.clientHeight;
    if (!w || !hostH) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var h = hostH + (L.kind === 'header' ? HANG : 0);

    L.w = w; L.h = h; L.dpr = dpr;
    L.barH = L.kind === 'header' ? hostH : 0;
    L.lights = L.kind === 'header' && root.classList.contains('luces-header');
    L.lightsStyle = headerLightsStyle();
    L.dustH = L.kind === 'header' ? hostH + 14 : hostH;

    L.canvas.style.width = w + 'px';
    L.canvas.style.height = h + 'px';
    L.canvas.width = Math.round(w * dpr);
    L.canvas.height = Math.round(h * dpr);
    L.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    seed(L);
  }

  /* ───────────── polvo de estrellas ───────────── */
  var DUST_COLORS = ['255,250,235', '255,226,140', '255,205,210', '255,255,255'];

  function newDust(L, anywhere) {
    var sparkle = Math.random() < 0.16;
    return {
      x: rnd(0, L.w),
      y: anywhere ? rnd(0, L.dustH) : -6,
      r: sparkle ? rnd(2.6, 5) : rnd(0.6, 2),
      vy: rnd(3, 11),                     // px/s: cae muy despacio
      vx: rnd(-2, 3),
      sw: rnd(0.4, 1.4),                  // frecuencia del vaivén
      sa: rnd(2, 9),                      // amplitud del vaivén (px)
      ph: rnd(0, TAU),
      tw: rnd(1.2, 3.4),                  // velocidad del titilar
      c: pick(DUST_COLORS),
      sp: sparkle
    };
  }

  function stepDust(L, dt) {
    for (var i = 0; i < L.dust.length; i++) {
      var d = L.dust[i];
      d.y += d.vy * dt;
      d.x += d.vx * dt;
      if (d.y > L.dustH + 6 || d.x < -10 || d.x > L.w + 10) L.dust[i] = newDust(L, false);
    }
  }

  function sparkle(c, x, y, r, a, col) {
    // halo suave
    var g = c.createRadialGradient(x, y, 0, x, y, r * 2.2);
    g.addColorStop(0, 'rgba(' + col + ',' + (a * 0.55).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill();
    // estrella de 4 puntas
    var k = r * 1.7, q = r * 0.18;
    c.fillStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
    c.beginPath();
    c.moveTo(x, y - k);
    c.quadraticCurveTo(x + q, y - q, x + k, y);
    c.quadraticCurveTo(x + q, y + q, x, y + k);
    c.quadraticCurveTo(x - q, y + q, x - k, y);
    c.quadraticCurveTo(x - q, y - q, x, y - k);
    c.fill();
  }

  function drawDust(L) {
    var c = L.ctx;
    c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < L.dust.length; i++) {
      var d = L.dust[i];
      var tw = 0.5 + 0.5 * Math.sin(T * d.tw + d.ph);
      var a = (d.sp ? 0.9 : 0.65) * tw;
      if (a < 0.03) continue;
      var x = d.x + Math.sin(T * d.sw + d.ph) * d.sa;
      if (d.sp) {
        sparkle(c, x, d.y, d.r, a, d.c);
      } else {
        c.fillStyle = 'rgba(' + d.c + ',' + a.toFixed(3) + ')';
        c.beginPath(); c.arc(x, d.y, d.r, 0, TAU); c.fill();
      }
    }
    c.globalCompositeOperation = 'source-over';
  }

  /* ───────────── luces blancas: dos estilos ─────────────
       "festones"  → cable en curvas (parábolas) con bombillas que titilan al azar
       "americano" → cable RECTO con bombillas parejas, como las luces de las casas
                     americanas; el brillo corre por la fila (efecto "persecución")
     Costo mínimo: el brillo es UN sprite pequeño compartido (se estampa con drawImage, sin crear
     gradientes por cuadro ni usar shadowBlur); portalámparas y vidrio se dibujan por lotes. */
  // El sprite se crea al tamaño EXACTO en píxeles de dispositivo (22 px CSS × dpr): cada drawImage
  // es una copia 1:1 (escalarlo en cada bombilla era ~5× más caro).
  var glowSprite = null, glowDpr = 0;
  function getGlow(dpr) {
    if (glowSprite && glowDpr === dpr) return glowSprite;
    glowDpr = dpr;
    var sz = Math.round(22 * dpr), cv = document.createElement('canvas');
    cv.width = cv.height = sz;
    var x = cv.getContext('2d');
    var g = x.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, sz / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.16, 'rgba(255,250,232,.85)');
    g.addColorStop(0.4, 'rgba(255,240,200,.28)');
    g.addColorStop(1, 'rgba(255,235,190,0)');
    x.fillStyle = g; x.fillRect(0, 0, sz, sz);
    glowSprite = cv;
    return cv;
  }

  // Estilo "festones": parábolas colgando de anclajes a la altura yTop
  // Estilo de las luces del header según las clases del <html>:
  //   luces-header-led | luces-led → "led" (puntos sin cable) · luces-americanas → "americano" · si no, "festones"
  function headerLightsStyle() {
    var cl = root.classList;
    if (cl.contains('luces-header-led') || cl.contains('luces-led')) return 'led';
    return cl.contains('luces-americanas') ? 'americano' : 'festones';
  }

  function buildGarland(x1, x2, yTop, nSwags, spacing, sagMax) {
    var g = { kind: 'swag', shape: 'hang', swags: [], bulbs: [] }, span = (x2 - x1) / nSwags, i, j, n = 0;
    for (i = 0; i < nSwags; i++) {
      var a = x1 + i * span, b = a + span, sag = clamp(span * 0.09, 6, sagMax);
      g.swags.push({ a: a, b: b, y: yTop, sag: sag });
      var m = Math.max(3, Math.round(span / spacing));
      for (j = 1; j < m; j++) {
        var u = j / m;
        g.bulbs.push({ x: a + span * u, y: yTop + 4 * sag * u * (1 - u), ph: rnd(0, TAU), sp: rnd(1.1, 2.6), i: n++ });
      }
    }
    return g;
  }

  // Estilo "americano": cable recto y bombillas equidistantes colgando hacia abajo
  // wireless=true → versión LED SIN cable: solo puntos de luz alineados (el ojo completa la línea)
  function buildLine(x1, x2, y, spacing, wireless) {
    var g = { kind: 'line', shape: wireless ? 'dot' : 'hang', wireless: !!wireless, wire: { y: y, x1: x1, x2: x2 }, bulbs: [] };
    var n = Math.max(2, Math.round((x2 - x1) / spacing));
    for (var i = 0; i < n; i++) g.bulbs.push({ x: x1 + (i + 0.5) * (x2 - x1) / n, y: wireless ? y + 3 : y, ph: rnd(0, 1), sp: 1, i: i });
    return g;
  }

  // Altura del cable en una x (para colgar los adornos del cable)
  function garlandY(g, x) {
    if (g.kind === 'line') return g.wire.y;
    for (var i = 0; i < g.swags.length; i++) {
      var s = g.swags[i];
      if (x >= s.a && x <= s.b) { var u = (x - s.a) / (s.b - s.a); return s.y + 4 * s.sag * u * (1 - u); }
    }
    return g.swags[0].y;
  }

  function bulbAlpha(g, b) {
    if (g.kind === 'line') return 0.16 + 0.84 * Math.pow(0.5 + 0.5 * Math.sin(T * 2.4 - b.i * 0.75 + b.ph * 0.5), 2.6);
    return 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(T * b.sp + b.ph), 2.2);
  }

  function drawGarland(c, g, dpr) {
    var i, s, b, a;
    if (g.wireless) {                                      // LED sin cable: punto apagado tenue + resplandor
      c.fillStyle = 'rgba(255,244,214,.3)';
      c.beginPath();
      for (i = 0; i < g.bulbs.length; i++) { b = g.bulbs[i]; c.moveTo(b.x + 2, b.y); c.arc(b.x, b.y, 2, 0, TAU); }
      c.fill();
      var gl = getGlow(dpr);
      c.globalCompositeOperation = 'lighter';
      for (i = 0; i < g.bulbs.length; i++) {
        b = g.bulbs[i];
        a = bulbAlpha(g, b);
        if (a < 0.1) continue;
        c.globalAlpha = a;
        c.drawImage(gl, b.x - 11, b.y - 11, 22, 22);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      return;
    }
    c.strokeStyle = 'rgba(22,48,28,.95)'; c.lineWidth = 1.3; c.lineCap = 'round';
    if (g.kind === 'line') {                               // cable recto
      c.beginPath(); c.moveTo(g.wire.x1, g.wire.y); c.lineTo(g.wire.x2, g.wire.y); c.stroke();
    } else {                                               // festones
      for (i = 0; i < g.swags.length; i++) {
        s = g.swags[i];
        c.beginPath(); c.moveTo(s.a, s.y); c.quadraticCurveTo((s.a + s.b) / 2, s.y + 2 * s.sag, s.b, s.y); c.stroke();
      }
    }
    c.fillStyle = '#1d3a24';                               // portalámparas (un solo relleno)
    c.beginPath();
    for (i = 0; i < g.bulbs.length; i++) { b = g.bulbs[i]; c.rect(b.x - 1.2, b.y, 2.4, 3); }
    c.fill();
    c.fillStyle = 'rgba(255,246,220,.32)';                 // vidrio apagado (un solo relleno)
    c.beginPath();
    for (i = 0; i < g.bulbs.length; i++) {
      b = g.bulbs[i];
      c.moveTo(b.x + 2.2, b.y + 5.5);
      c.ellipse(b.x, b.y + 5.5, 2.2, 3, 0, 0, TAU);
    }
    c.fill();
    var glow = getGlow(dpr);                               // resplandor: el centro del sprite hace de filamento encendido
    c.globalCompositeOperation = 'lighter';
    for (i = 0; i < g.bulbs.length; i++) {
      b = g.bulbs[i];
      a = bulbAlpha(g, b);
      if (a < 0.1) continue;
      c.globalAlpha = a;
      c.drawImage(glow, b.x - 11, b.y + 5.5 - 11, 22, 22);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  /* ───────────── adornos ───────────── */
  var BAUBLE_COLORS = ['#d32f2f', '#f2c14e', '#2e7d32', '#e8e1c9', '#b71c1c'];   // rojo, oro, verde, marfil, granate
  var TYPE_CYCLE = ['bauble', 'star', 'bell', 'bauble', 'bell', 'star', 'bauble'];

  function makeItem(x, y0, type, maxLen) {
    var s = type === 'star' ? rnd(9, 12.5) : type === 'bell' ? rnd(8, 10.5) : rnd(8, 11.5);
    var hgt = type === 'bauble' ? s * 2 + 4 : type === 'bell' ? s * 1.5 + 4 : s * 1.95;
    return {
      t: type, x: x, y: y0, s: s,
      len: rnd(3, Math.min(LEN_MAX, Math.max(4, maxLen - hgt - 6))),   // hilo corto
      col: pick(BAUBLE_COLORS),
      amp: rnd(0.07, 0.16), w: rnd(1.0, 1.7), ph: rnd(0, TAU), tw: rnd(1.5, 3)
    };
  }

  function makeMistletoe(x, y0, dir) {
    return { t: 'mistletoe', x: x, y: y0, s: 1.25, len: 0, col: null, amp: 0.035, w: 1.1, ph: dir > 0 ? 0.6 : 2.4, tw: 1 };
  }

  function buildItems(L) {
    var items = [], i, x, w = L.w;

    if (L.kind === 'header') {
      var y0 = L.barH - 2;
      var mx = clamp(w * 0.035, 26, 70);
      var n = clamp(Math.floor(w / 105), 4, 11);
      for (i = 0; i < n; i++) {
        x = (i + 0.5) / n * w + rnd(-0.25, 0.25) * (w / n);
        if (Math.abs(x - mx) < 48 || Math.abs(x - (w - mx)) < 48) continue;   // no pisar el muérdago
        items.push(makeItem(x, L.garland ? garlandY(L.garland, x) : y0, TYPE_CYCLE[i % TYPE_CYCLE.length], HANG - 8));
      }
      items.push(makeMistletoe(mx, y0, 1));
      items.push(makeMistletoe(w - mx, y0, -1));
    } else {
      // Footer: adornos cortos colgando del borde superior, fuera de la zona central del isotipo
      var keep = w < 900 ? 170 : 200;
      var fr = [0.05, 0.12, 0.2, 0.28, 0.72, 0.8, 0.88, 0.95];
      for (i = 0; i < fr.length; i++) {
        x = fr[i] * w;
        if (Math.abs(x - w / 2) < keep || x < 44 || x > w - 44) continue;
        items.push(makeItem(x, 1, TYPE_CYCLE[(i + 1) % TYPE_CYCLE.length], 56));
      }
      items.push(makeMistletoe(Math.min(26, w * 0.05), 1, 1));
      items.push(makeMistletoe(w - Math.min(26, w * 0.05), 1, -1));
    }
    return items;
  }

  function seed(L) {
    var small = L.w < 600;
    var area = L.w * L.dustH;
    var n = Math.round(area / (L.kind === 'header' ? 4200 : 8500) * (small ? 0.7 : 1));
    n = clamp(n, 12, L.kind === 'header' ? 110 : 130);
    L.dust = [];
    for (var i = 0; i < n; i++) L.dust.push(newDust(L, true));
    L.garland = null;
    if (L.kind === 'header' && L.lights) {
      L.garland = L.lightsStyle === 'led'
        ? buildLine(12, L.w - 12, L.barH - 2, L.w < 600 ? 26 : 30, true)
        : L.lightsStyle === 'americano'
        ? buildLine(12, L.w - 12, L.barH - 2, L.w < 600 ? 26 : 30, false)
        : buildGarland(10, L.w - 10, L.barH - 2, clamp(Math.round(L.w / 170), 3, 10), L.w < 600 ? 20 : 26, 13);
    }
    L.items = buildItems(L);
  }

  /* ───── dibujo de cada adorno (origen = punta del hilo, eje +y hacia abajo) ───── */
  function drawBauble(c, r, col) {
    var cy = 3 + r;
    c.fillStyle = '#d4af37';                              // casquillo dorado
    c.fillRect(-2.2, 0, 4.4, 3.4);
    var g = c.createRadialGradient(-r * 0.35, cy - r * 0.35, r * 0.1, 0, cy, r);
    g.addColorStop(0, shade(col, 0.55));
    g.addColorStop(0.5, col);
    g.addColorStop(1, shade(col, -0.45));
    c.fillStyle = g;
    c.beginPath(); c.arc(0, cy, r, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,236,170,.75)';              // franja dorada
    c.lineWidth = 1.1;
    c.beginPath(); c.ellipse(0, cy, r * 0.98, r * 0.38, 0, 0.15, Math.PI - 0.15); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.6)';                 // reflejo
    c.beginPath(); c.ellipse(-r * 0.38, cy - r * 0.4, r * 0.2, r * 0.12, -0.6, 0, TAU); c.fill();
  }

  function drawBell(c, s) {
    c.strokeStyle = '#d4af37'; c.lineWidth = 1.2;         // anilla
    c.beginPath(); c.arc(0, 1.6, 1.6, 0, TAU); c.stroke();
    c.save();
    c.translate(0, 3.2);
    var g = c.createLinearGradient(-s, 0, s, 0);
    g.addColorStop(0, '#8a6a14'); g.addColorStop(0.35, '#f6d77a');
    g.addColorStop(0.62, '#d4af37'); g.addColorStop(1, '#8a6a14');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-s * 0.28, 0);
    c.bezierCurveTo(-s * 0.45, s * 0.1, -s * 0.5, s * 0.7, -s * 0.95, s * 1.05);
    c.lineTo(s * 0.95, s * 1.05);
    c.bezierCurveTo(s * 0.5, s * 0.7, s * 0.45, s * 0.1, s * 0.28, 0);
    c.closePath(); c.fill();
    c.fillStyle = '#9c7a1c';                              // borde inferior
    c.beginPath(); c.ellipse(0, s * 1.05, s * 0.95, s * 0.2, 0, 0, TAU); c.fill();
    c.fillStyle = '#b8902a';                              // badajo
    c.beginPath(); c.arc(0, s * 1.3, s * 0.2, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 0.8;   // brillo
    c.beginPath(); c.moveTo(-s * 0.25, s * 0.2); c.quadraticCurveTo(-s * 0.4, s * 0.6, -s * 0.62, s * 0.9); c.stroke();
    c.fillStyle = '#c62828';                              // moñito
    c.beginPath(); c.moveTo(0, 0.5); c.lineTo(-3.4, -1.6); c.lineTo(-3.4, 2.6); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0, 0.5); c.lineTo(3.4, -1.6); c.lineTo(3.4, 2.6); c.closePath(); c.fill();
    c.restore();
  }

  function drawStar(c, R, it) {
    var cy = R, i, a, rad;
    // halo que titila
    var gl = 0.22 + 0.18 * Math.sin(T * it.tw + it.ph);
    c.globalCompositeOperation = 'lighter';
    var hg = c.createRadialGradient(0, cy, 0, 0, cy, R * 2.3);
    hg.addColorStop(0, 'rgba(255,224,130,' + gl.toFixed(3) + ')');
    hg.addColorStop(1, 'rgba(255,224,130,0)');
    c.fillStyle = hg;
    c.beginPath(); c.arc(0, cy, R * 2.3, 0, TAU); c.fill();
    c.globalCompositeOperation = 'source-over';
    // estrella de 5 puntas
    c.beginPath();
    for (i = 0; i < 10; i++) {
      a = -Math.PI / 2 + i * Math.PI / 5;
      rad = (i % 2 === 0) ? R : R * 0.46;
      var px = Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    var g = c.createRadialGradient(0, cy, 0, 0, cy, R);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.6, '#f2c14e'); g.addColorStop(1, '#b8902a');
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(120,85,10,.6)'; c.lineWidth = 0.6; c.stroke();
  }

  // Hoja alargada y puntiaguda (forma de almendra) con nervadura central
  function leaf(c, rot, len, wid) {
    c.save();
    c.rotate(rot);
    var g = c.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, '#6fb55c'); g.addColorStop(0.55, '#2f7a35'); g.addColorStop(1, '#1f5a28');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(wid * 1.5, len * 0.25, wid * 1.1, len * 0.8, 0, len);
    c.bezierCurveTo(-wid * 1.1, len * 0.8, -wid * 1.5, len * 0.25, 0, 0);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(15,60,25,.55)'; c.lineWidth = 0.7;
    c.beginPath(); c.moveTo(0, 1.5); c.lineTo(0, len * 0.9); c.stroke();
    c.restore();
  }

  // Fruto rojo con brillo
  function berry(c, x, y, r) {
    var g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, '#ff8a80'); g.addColorStop(0.45, '#d32f2f'); g.addColorStop(1, '#7f1010');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.65)';
    c.beginPath(); c.arc(x - r * 0.35, y - r * 0.38, r * 0.25, 0, TAU); c.fill();
  }

  // Adorno de borde: dos hojas y tres frutos rojos, pegados a la tira (origen = el borde)
  function drawMistletoe(c) {
    leaf(c, 0.8, 17, 4.6);        // hoja izquierda
    leaf(c, -0.8, 17, 4.6);       // hoja derecha
    berry(c, -3.4, 3.2, 3.3);
    berry(c, 3.4, 3.2, 3.3);
    berry(c, 0, 6.6, 3.5);
  }

  // Péndulo: el hilo cuelga del ancla y el adorno se orienta siguiendo el hilo
  function drawItem(c, it) {
    var th = it.amp * Math.sin(T * it.w + it.ph);
    var ex = it.x + Math.sin(th) * it.len;
    var ey = it.y + Math.cos(th) * it.len;

    if (it.t !== 'mistletoe') {
      c.strokeStyle = 'rgba(255,236,170,.75)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(it.x, it.y); c.lineTo(ex, ey); c.stroke();
    }
    c.save();
    c.translate(ex, ey);
    c.rotate(-th);
    if (it.t === 'bauble') drawBauble(c, it.s, it.col);
    else if (it.t === 'bell') drawBell(c, it.s);
    else if (it.t === 'star') drawStar(c, it.s, it);
    else { c.scale(it.s, it.s); drawMistletoe(c); }
    c.restore();
  }

  /* ───────────── render / loop ───────────── */
  function render(L) {
    var c = L.ctx;
    c.clearRect(0, 0, L.w, L.h);
    drawDust(L);
    if (L.garland) drawGarland(c, L.garland, L.dpr);
    for (var i = 0; i < L.items.length; i++) drawItem(c, L.items[i]);
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (ts - last < 30) return;                           // ~30 cuadros/s: se ve igual y cuesta la mitad
    var dt = Math.min((ts - last) / 1000, 0.1);
    last = ts;
    T += dt;
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i];
      if (!L.visible) continue;
      stepDust(L, dt);
      render(L);
    }
  }

  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      layers.forEach(sizeLayer);
      if (mqReduce.matches) layers.forEach(render);
    }, 120);
  }

  /* ───────────── logo ───────────── */
  function logoImg() { return document.querySelector('.navbar-brand img.logo'); }

  function swapLogo(on) {
    var img = logoImg();
    if (!img) return;
    if (on) {
      if (!img.hasAttribute('data-logo-original')) img.setAttribute('data-logo-original', img.getAttribute('src'));
      img.addEventListener('error', onLogoError);
      img.setAttribute('fetchpriority', 'high');
      // Si js/tema-navidad-precarga.js ya lo cambió, no se vuelve a asignar (evita recargar); pero si esa
      // imagen ya falló antes de que este script corriera, se detecta acá.
      if (img.getAttribute('src') !== LOGO) img.src = LOGO;
      else if (img.complete && img.naturalWidth === 0) onLogoError();
    } else if (img.hasAttribute('data-logo-original')) {
      img.removeEventListener('error', onLogoError);
      img.src = img.getAttribute('data-logo-original');
      img.removeAttribute('data-logo-original');
    }
  }
  function onLogoError() {                                // si el PNG navideño no existe, vuelve el logo de siempre
    console.warn('[tema-navidad] no se pudo cargar el logo navideño (' + LOGO + '): se mantiene el original. Revisá la ruta o definila con window.TEMA_NAVIDAD = { logo: "..." }.');
    var img = logoImg();
    if (img && img.hasAttribute('data-logo-original')) swapLogo(false);
  }

  /* ───────────── título del header como imagen (interruptor: clase titulo-imagen) ─────────────
     Reemplaza el texto "San Luis Gonzaga" (.linea1) por una imagen. El texto original NO se borra:
     queda oculto de forma accesible (lectores de pantalla y buscadores lo siguen leyendo) y se
     restaura al quitar la clase. Si la imagen falla (ej. archivo .webp ausente) se prueba la misma
     ruta en .png y, si tampoco está, vuelve el texto. */
  var titleOn = false, titleFailed = false;
  function titleText() { return document.querySelector('.navbar-brand .linea1'); }

  // Si la imagen del título falla: primero se prueba el mismo nombre en .png; si tampoco está, vuelve el texto
  function onTitleError() {
    var im = this;
    if (/\.webp(\?.*)?$/i.test(im.getAttribute('src') || '')) { im.src = im.getAttribute('src').replace(/\.webp/i, '.png'); return; }
    titleFailed = true;                                    // no insistir hasta que se vuelva a encender
    console.warn('[tema-navidad] no se pudo cargar la imagen del título (' + TITULO + '): vuelve el texto. Revisá la ruta o definila con window.TEMA_NAVIDAD = { titulo: "..." }.');
    swapTitle(false);
  }

  function swapTitle(on) {
    var t = titleText();
    if (!t) return;
    var box = t.parentNode, im;
    if (on && !titleOn && !titleFailed) {
      im = box.querySelector('img.tn-titulo');             // la puede haber creado js/tema-navidad-precarga.js
      if (!im) {
        im = document.createElement('img');
        im.className = 'tn-titulo';
        im.alt = '';                                       // el texto oculto ya da el nombre accesible
        im.decoding = 'async';
        im.setAttribute('fetchpriority', 'high');
        im.src = TITULO;
        box.insertBefore(im, t);
      }
      im.addEventListener('error', onTitleError);
      t.classList.add('tn-titulo-oculto');
      titleOn = true;
      if (im.complete && im.naturalWidth === 0 && im.getAttribute('src')) onTitleError.call(im);   // ya había fallado
    } else if (!on && titleOn) {
      im = box.querySelector('img.tn-titulo');
      if (im && im.parentNode) im.parentNode.removeChild(im);
      t.classList.remove('tn-titulo-oculto');
      titleOn = false;
    }
  }
  function syncTitle() {
    var want = root.classList.contains('titulo-imagen');
    if (!want) titleFailed = false;
    swapTitle(want);
  }

  /* ───────────── logo de arriba del footer (opcional: window.TEMA_NAVIDAD = { footerLogo: '...' }) ─────────────
     Reemplaza la imagen del enlace .footer-logo-link (el isotipo que está arriba del footer) mientras el
     tema esté activo, y la restaura al desactivarlo. Si no se define footerLogo, no se toca nada. */
  function footerLogoImg() { return document.querySelector('.footer .footer-logo-link img'); }

  function onFooterLogoError() {
    console.warn('[tema-navidad] no se pudo cargar el logo del footer (' + FOOTER_LOGO + '): se mantiene el original. Revisá la ruta.');
    swapFooterLogo(false);
  }

  function swapFooterLogo(on) {
    if (!FOOTER_LOGO) return;
    var img = footerLogoImg();
    if (!img) return;
    if (on) {
      if (!img.hasAttribute('data-footer-logo-original')) {
        img.setAttribute('data-footer-logo-original', img.getAttribute('src') || '');
        img.setAttribute('data-footer-logo-style', img.getAttribute('style') || '');
        if (img.hasAttribute('srcset')) { img.setAttribute('data-footer-logo-srcset', img.getAttribute('srcset')); img.removeAttribute('srcset'); }
      }
      img.addEventListener('error', onFooterLogoError);
      img.src = FOOTER_LOGO;
      if (FOOTER_LOGO_W) img.style.maxWidth = FOOTER_LOGO_W;
    } else if (img.hasAttribute('data-footer-logo-original')) {
      img.removeEventListener('error', onFooterLogoError);
      img.src = img.getAttribute('data-footer-logo-original');
      var st = img.getAttribute('data-footer-logo-style');
      if (st) img.setAttribute('style', st); else img.removeAttribute('style');
      if (img.hasAttribute('data-footer-logo-srcset')) { img.setAttribute('srcset', img.getAttribute('data-footer-logo-srcset')); img.removeAttribute('data-footer-logo-srcset'); }
      img.removeAttribute('data-footer-logo-original');
      img.removeAttribute('data-footer-logo-style');
    }
  }

  /* ───────────── imagen del botón flotante "ir arriba" (opcional: window.TEMA_NAVIDAD = { botonFlotante: '...' }) ─────────────
     Reemplaza la imagen del <a class="btn-floating"> mientras el tema esté activo y la restaura al desactivarlo.
     Solo se cambia la imagen: el círculo, el tamaño, el enlace y el efecto al pasar el mouse siguen siendo los
     del sitio. Si no se define botonFlotante, no se toca nada. */
  function floatBtnImg() { return document.querySelector('.btn-floating img'); }

  function onFloatBtnError() {
    console.warn('[tema-navidad] no se pudo cargar la imagen del botón flotante (' + FLOAT_BTN + '): se mantiene la original. Revisá la ruta.');
    swapFloatBtn(false);
  }

  function swapFloatBtn(on) {
    if (!FLOAT_BTN) return;
    var img = floatBtnImg();
    if (!img) return;
    if (on) {
      if (!img.hasAttribute('data-float-original')) {
        img.setAttribute('data-float-original', img.getAttribute('src') || '');
        if (img.hasAttribute('srcset')) { img.setAttribute('data-float-srcset', img.getAttribute('srcset')); img.removeAttribute('srcset'); }
      }
      img.addEventListener('error', onFloatBtnError);
      img.src = FLOAT_BTN;
    } else if (img.hasAttribute('data-float-original')) {
      img.removeEventListener('error', onFloatBtnError);
      img.src = img.getAttribute('data-float-original');
      if (img.hasAttribute('data-float-srcset')) { img.setAttribute('srcset', img.getAttribute('data-float-srcset')); img.removeAttribute('data-float-srcset'); }
      img.removeAttribute('data-float-original');
    }
  }

  /* ───────────── start / stop ───────────── */
  function start() {
    if (active) return;
    active = true;

    var cab = document.querySelector('.cabecera');
    var ft = document.querySelector('footer.footer, .footer');
    if (cab) layers.push(makeLayer(cab, 'header'));
    if (ft) layers.push(makeLayer(ft, 'footer'));
    layers.forEach(sizeLayer);

    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(onResize);
      layers.forEach(function (L) { ro.observe(L.host); });
    } else {
      window.addEventListener('resize', onResize);
    }
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          layers.forEach(function (L) { if (L.host === e.target) L.visible = e.isIntersecting; });
        });
      });
      layers.forEach(function (L) { io.observe(L.host); });
    }

    var pre = new Image(); pre.src = LOGO;                // precarga para evitar parpadeo
    swapLogo(true);
    swapFooterLogo(true);
    swapFloatBtn(true);
    syncTitle();

    if (mqReduce.matches) {
      T = 1.2;
      layers.forEach(render);                             // cuadro estático
    } else {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  function stop() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(raf);
    clearTimeout(resizeTimer);
    if (ro) { ro.disconnect(); ro = null; }
    if (io) { io.disconnect(); io = null; }
    window.removeEventListener('resize', onResize);
    layers.forEach(function (L) { if (L.canvas.parentNode) L.canvas.parentNode.removeChild(L.canvas); });
    layers = [];
    swapLogo(false);
    swapFooterLogo(false);
    swapFloatBtn(false);
    swapTitle(false);
  }

  // Enciende/apaga la guirnalda del header sin reiniciar nada más
  function refreshLights() {
    layers.forEach(function (L) {
      var want = L.kind === 'header' && root.classList.contains('luces-header');
      var style = headerLightsStyle();
      if (want !== L.lights || style !== L.lightsStyle) {
        L.lights = want;
        L.lightsStyle = style;
        seed(L);
        if (mqReduce.matches) render(L);
      }
    });
  }

  function sync() {
    if (root.classList.contains(CLS)) { if (!active) start(); else { refreshLights(); syncTitle(); } }
    else stop();
  }

  /* ───────────── activación automática por fechas (opcional) ───────────── */
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function autoByDate() {
    var a = root.getAttribute('data-navidad-auto');
    if (a === null) return;
    var parts = (a || '12-08/01-06').split('/');
    if (parts.length !== 2) return;
    var now = new Date();
    var ymd = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    var md = ymd.slice(5);
    var on;
    if (parts[0].length === 10) {                         // fechas exactas
      on = ymd >= parts[0] && ymd <= parts[1];
    } else if (parts[0] <= parts[1]) {                    // rango anual dentro del mismo año
      on = md >= parts[0] && md <= parts[1];
    } else {                                              // rango anual que cruza fin de año
      on = md >= parts[0] || md <= parts[1];
    }
    root.classList.toggle(CLS, on);
  }

  function init() {
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
    autoByDate();
    setInterval(autoByDate, 3600000);                     // por si la página queda abierta al cambiar de día
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
