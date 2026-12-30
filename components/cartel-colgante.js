/*! <cartel-colgante> — cartel de paño lenci que cuelga con dos cintas de dos clavos (vanilla JS, Shadow DOM)
 *
 *  Se pone JUSTO DEBAJO del elemento del que cuelga (por ejemplo un <section-title>):
 *
 *    <section-title ...></section-title>
 *    <cartel-colgante img="./logos/logo-feliz-opt.webp" alt="Feliz Año Nuevo"></cartel-colgante>
 *
 *  Atributos (todos opcionales salvo img):
 *    img, alt          imagen con fondo transparente y su descripción
 *    ancho             ancho máximo en px (740). En celular nunca pasa del 90% de la pantalla
 *    caida             largo visible de las cintas en px (46)      caida-mobile (30)
 *    agarre-izq        punto del cartel donde se cose la cinta, en % de la imagen ("8.5 15")
 *    agarre-der        idem, derecha ("94 21")
 *    clavo             cuánto se mete el clavo en el panel de arriba, en px (12)
 *    cinta             color de las cintas (#c4161c)
 *    con-clase         solo se muestra si <html> tiene esa clase (ej. "anio-nuevo")
 *    movimiento="off"  quieto        confeti="off"  sin papelitos
 *
 *  Se balancea al aparecer, con alguna brisa suelta y al tocarlo. Fuera de pantalla no consume nada.
 *  Respeta "reducir movimiento" del sistema.
 */
(function () {
  'use strict';
  if (customElements.get('cartel-colgante')) return;

  var NS = 'http://www.w3.org/2000/svg';
  var PAPEL = ['#e5262b', '#f6c445', '#ffffff', '#1d3f8f', '#ffdf80', '#4fb3e8'];

  function par(txt, x, y) {
    var p = String(txt || '').trim().split(/[\s,]+/).map(parseFloat);
    return p.length === 2 && !isNaN(p[0]) && !isNaN(p[1]) ? { x: p[0] / 100, y: p[1] / 100 } : { x: x / 100, y: y / 100 };
  }

  class CartelColgante extends HTMLElement {
    connectedCallback() {
      if (!this.shadowRoot) this._armar();
      this._quieto = this.getAttribute('movimiento') === 'off' ||
        (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      this._ro = new ResizeObserver(() => this._medir());
      this._ro.observe(this);
      this._io = new IntersectionObserver((e) => {
        this._visible = e[e.length - 1].isIntersecting;
        if (this._visible) this._llega(); else this._parar();
      }, { threshold: 0.35 });
      this._io.observe(this._hoja);
      var clase = this.getAttribute('con-clase');
      if (clase) {
        var ver = () => this.toggleAttribute('oculto', !document.documentElement.classList.contains(clase));
        this._mo = new MutationObserver(ver);
        this._mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        ver();
      }
      this._cargar();
    }

    disconnectedCallback() {
      this._parar();
      [this._ro, this._io, this._mo].forEach((o) => o && o.disconnect());
    }

    _num(n, d) { var v = parseFloat(this.getAttribute(n)); return isNaN(v) ? d : v; }

    _armar() {
      var r = this.attachShadow({ mode: 'open' });
      r.innerHTML = `
<style>
  :host { display:block; position:relative; z-index:3; box-sizing:border-box;
          width:min(90vw, var(--cc-ancho, 740px)); max-width:100%;
          margin: calc(-1 * var(--pub-gap, 3rem)) auto var(--pub-gap, 3rem) !important;   /* anula el aire de arriba: arranca en el borde del panel */
          -webkit-tap-highlight-color:transparent; }
  :host([oculto]), :host([hidden]) { display:none !important; }
  .hoja { position:relative; cursor:pointer; will-change:transform; }
  .hoja img { display:block; width:100%; height:auto; user-select:none; -webkit-user-drag:none;
              filter: drop-shadow(0 2px 1px rgba(20,10,10,.35)) drop-shadow(0 12px 12px rgba(10,20,50,.38)); }
  svg { position:absolute; left:0; top:0; width:100%; height:100%; overflow:visible; pointer-events:none; }
  .papel { position:absolute; pointer-events:none; border-radius:1px; }
</style>
<svg class="atras" aria-hidden="true"></svg>
<div class="hoja" part="cartel"><img decoding="async" width="1200" height="402"></div>
<svg class="frente" aria-hidden="true"></svg>`;
      this._hoja = r.querySelector('.hoja');
      this._im = r.querySelector('img');
      this._raiz = r;
      this._x = this._v = this._g = this._w = 0;      // desplazamiento, giro y sus velocidades

      var color = this.getAttribute('cinta') || '#c4161c';
      var hacer = (padre, tag, at) => {
        var n = document.createElementNS(NS, tag);
        for (var k in at) n.setAttribute(k, at[k]);
        padre.appendChild(n); return n;
      };
      var at = r.querySelector('.atras'), fr = r.querySelector('.frente');
      var d = hacer(fr, 'defs', {});
      d.innerHTML = '<radialGradient id="c" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fffbe6"/>' +
        '<stop offset=".35" stop-color="#e9c25a"/><stop offset=".75" stop-color="#a87418"/><stop offset="1" stop-color="#5f3d08"/></radialGradient>';
      this._lados = [0, 1].map(() => {
        var o = {};
        // Lazo: una tira pasa por detrás del clavo y vuelve por delante
        o.sombra = hacer(at, 'path', { fill: 'none', stroke: 'rgba(10,20,50,.28)', 'stroke-linejoin': 'round' });
        o.dorso = hacer(at, 'path', { fill: 'none', stroke: color, 'stroke-linecap': 'round' });
        o.dorso2 = hacer(at, 'path', { fill: 'none', stroke: 'rgba(40,0,0,.38)', 'stroke-linecap': 'round' });
        o.canto = hacer(fr, 'path', { fill: 'none', stroke: 'rgba(70,0,0,.65)', 'stroke-linecap': 'round' });
        o.cinta = hacer(fr, 'path', { fill: 'none', stroke: color, 'stroke-linecap': 'round' });
        o.hilo = hacer(fr, 'path', { fill: 'none', stroke: '#fff3dc', 'stroke-linecap': 'round' });
        // Parche cosido sobre el paño
        o.parche = hacer(fr, 'g', {});
        hacer(o.parche, 'rect', { x: -8, y: -7, width: 16, height: 16, rx: 3.5, fill: color, stroke: 'rgba(70,0,0,.65)', 'stroke-width': 1 });
        hacer(o.parche, 'path', { d: 'M-4.5 -3.5 L4.5 5.5 M4.5 -3.5 L-4.5 5.5', stroke: '#fff3dc', 'stroke-width': 1.6, 'stroke-linecap': 'round' });
        // Clavo
        o.clavo = hacer(fr, 'g', {});
        hacer(o.clavo, 'ellipse', { cx: 1.5, cy: 3.5, rx: 7.5, ry: 6.5, fill: 'rgba(0,0,0,.38)' });
        hacer(o.clavo, 'circle', { r: 7, fill: 'url(#c)', stroke: '#5f3d08', 'stroke-width': .8 });
        hacer(o.clavo, 'ellipse', { cx: -2.2, cy: -2.6, rx: 2.2, ry: 1.4, fill: 'rgba(255,255,255,.85)', transform: 'rotate(-35 -2.2 -2.6)' });
        return o;
      });
      this._hoja.addEventListener('click', () => { this._empujar(1.25); this._papelitos(); });
      this._hoja.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this._empujar(.6); });
      this._im.addEventListener('load', () => this._medir());
    }

    _cargar() {
      this.style.setProperty('--cc-ancho', this._num('ancho', 740) + 'px');
      this._im.alt = this.getAttribute('alt') || '';
      // Recién se baja cuando se va a mostrar: display:none + lazy
      this._im.loading = 'lazy';
      this._im.src = this.getAttribute('img') || '';
    }

    _medir() {
      var W = this.clientWidth;
      if (!W) return;
      var H = this._im.naturalWidth ? W * this._im.naturalHeight / this._im.naturalWidth : W * .335;
      var mob = window.innerWidth < 769, e = this._e = Math.max(.62, Math.min(1, W / 560));
      var caida = mob ? this._num('caida-mobile', 30) : this._num('caida', 46);
      var ag = [par(this.getAttribute('agarre-izq'), 8.5, 15), par(this.getAttribute('agarre-der'), 94, 21)];
      var clavoY = -this._num('clavo', 12) * (mob ? .85 : 1);
      this._W = W; this._H = H;
      // El cartel baja lo suficiente para que ninguna parte tape el panel
      this._top = caida;
      this.style.setProperty('padding', caida + 'px 0 0', 'important');   // !important: la página tiene * { padding:0 }
      this._ag = ag.map((p) => ({ x: p.x * W, y: caida + p.y * H }));
      this._cl = this._ag.map((p, i) => ({ x: p.x + (i ? 5 : -5) * e, y: clavoY }));
      this._largo = (this._ag[0].y + this._ag[1].y) / 2 - clavoY;
      this._lados.forEach((o, i) => {
        o.clavo.setAttribute('transform', 'translate(' + this._cl[i].x + ' ' + this._cl[i].y + ') scale(' + e + ')');
        [['sombra', 9], ['dorso', 8], ['dorso2', 8], ['canto', 10], ['cinta', 8.4], ['hilo', 1.3]].forEach((q) =>
          o[q[0]].setAttribute('stroke-width', q[1] * e));
        o.hilo.setAttribute('stroke-dasharray', 4 * e + ' ' + 3.6 * e);
      });
      this._pintar();
    }

    /* Dibuja el cartel desplazado/girado y estira las cintas hasta donde quedó cada punta */
    _pintar() {
      var x = this._x, g = this._g, e = this._e, y = -(x * x) / (2 * this._largo);   // al hamacarse, sube apenas
      var ox = this._W / 2, oy = this._top, c = Math.cos(g), s = Math.sin(g);
      this._hoja.style.transformOrigin = '50% 0';
      this._hoja.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) rotate(' + g.toFixed(5) + 'rad)';
      this._lados.forEach((o, i) => {
        var a = this._ag[i], n = this._cl[i], dx = a.x - ox, dy = a.y - oy;
        var px = ox + dx * c - dy * s + x, py = oy + dx * s + dy * c + y;
        var top = n.y - 6 * e, r = 5.5 * e;
        // dos ramas que nacen juntas en el parche y abrazan el clavo
        var izq = 'M' + px + ' ' + py + ' C' + (px - 2 * e) + ' ' + (py - (py - n.y) * .4) + ' ' + (n.x - r) + ' ' + (n.y + 14 * e) + ' ' + (n.x - r) + ' ' + n.y;
        var arco = ' Q' + (n.x - r) + ' ' + top + ' ' + n.x + ' ' + top;
        var der = 'M' + px + ' ' + py + ' C' + (px + 2 * e) + ' ' + (py - (py - n.y) * .4) + ' ' + (n.x + r) + ' ' + (n.y + 14 * e) + ' ' + (n.x + r) + ' ' + n.y +
                  ' Q' + (n.x + r) + ' ' + top + ' ' + n.x + ' ' + top;
        o.dorso.setAttribute('d', der); o.dorso2.setAttribute('d', der);
        o.sombra.setAttribute('d', izq); o.sombra.setAttribute('transform', 'translate(4 6)');
        o.canto.setAttribute('d', izq + arco); o.cinta.setAttribute('d', izq + arco); o.hilo.setAttribute('d', izq + arco);
        o.parche.setAttribute('transform', 'translate(' + px + ' ' + py + ') rotate(' + g * 57.3 + ') scale(' + e + ')');
      });
    }

    _empujar(f) {
      if (this._quieto || !this._W) return;
      var k = this._W / 560 * (Math.random() < .5 ? -1 : 1);
      this._v += 62 * f * k;
      this._w += .13 * f * (Math.random() < .5 ? -1 : 1);
      this._andar();
    }

    _andar() {
      if (this._raf || !this._visible) return;
      var antes = performance.now(), paso = (t) => {
        var dt = Math.min(.034, (t - antes) / 1000); antes = t;
        for (var i = 0, h = dt / 2; i < 2; i++) {                       // dos péndulos amortiguados
          this._v += (-11.5 * this._x - .75 * this._v) * h; this._x += this._v * h;
          this._w += (-30 * this._g - 1.1 * this._w) * h;   this._g += this._w * h;
        }
        if (Math.abs(this._x) + Math.abs(this._v) + 90 * (Math.abs(this._g) + Math.abs(this._w)) < .25) {
          this._x = this._v = this._g = this._w = 0; this._raf = 0; this._pintar(); return;
        }
        this._pintar();
        this._raf = requestAnimationFrame(paso);
      };
      this._raf = requestAnimationFrame(paso);
    }

    _parar() {
      cancelAnimationFrame(this._raf); this._raf = 0;
      clearTimeout(this._brisa); this._brisa = 0;
    }

    _llega() {
      this._medir();
      if (this._quieto || !this._W) return;
      if (!this._saludo) { this._saludo = true; this._empujar(1.5); this._papelitos(); }
      else this._andar();
      if (this._brisa) return;
      var soplar = () => { this._brisa = setTimeout(() => { this._empujar(.35 + Math.random() * .3); soplar(); }, 5000 + Math.random() * 4000); };
      soplar();
    }

    _papelitos() {
      if (this._quieto || this.getAttribute('confeti') === 'off' || !this._W) return;
      for (var i = 0; i < 34; i++) {
        var p = document.createElement('i'), t = 5 + Math.random() * 6;
        p.className = 'papel';
        p.style.cssText = 'left:' + (8 + Math.random() * 84) + '%;top:' + (this._top + this._H * (.15 + Math.random() * .4)) + 'px;width:' + t + 'px;height:' + t * .55 +
          'px;background:' + PAPEL[i % PAPEL.length];
        this._raiz.appendChild(p);
        var dx = (Math.random() - .5) * 150, sube = -30 - Math.random() * 60, gi = Math.random() * 900 - 450;
        p.animate([
          { transform: 'translate(0,0) scale(.2)', opacity: 0 },
          { transform: 'translate(' + dx * .6 + 'px,' + sube + 'px) rotate(' + gi * .4 + 'deg)', opacity: 1, offset: .22, easing: 'ease-in' },
          { transform: 'translate(' + dx + 'px,' + (90 + Math.random() * 90) + 'px) rotate(' + gi + 'deg) rotateX(360deg)', opacity: 0 }
        ], { duration: 1700 + Math.random() * 1300, easing: 'ease-out' }).onfinish = function () { this.remove(); }.bind(p);
      }
    }
  }
  customElements.define('cartel-colgante', CartelColgante);
})();
