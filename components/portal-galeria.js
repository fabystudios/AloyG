/*! <portal-galeria> — Galería de fotos con forma de portal de iglesia (vanilla JS + Shadow DOM, sin dependencias)
 *
 *  La foto elegida está en la puerta; las demás son los vidrios del arco que la rodea.
 *  Al cambiar de foto, la puerta se abre en dos hojas y deja ver la siguiente.
 *  Cada vidrio visto queda encendido, hasta completar el vitral.
 *
 *  Uso mínimo:
 *    <portal-galeria titulo="Mi título" base-path="./carpeta/" fotos="1-20.jpg"></portal-galeria>
 *  Todas las opciones: components/portal-galeria.README.md
 */
(function () {
  'use strict';
  if (!window.customElements || customElements.get('portal-galeria')) return;

  var FUENTES = 'https://fonts.googleapis.com/css2?family=Asap:wght@400;500;600&family=Grenze+Gotisch:wght@500;600&display=swap';
  var QUIETO = window.matchMedia('(prefers-reduced-motion: reduce)');
  var TINTES = ['#6fb7ea', '#e0a93a', '#a8324f', '#6f9a4e', '#3f63c4', '#d9774a'];

  var ESTRELLA = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><path fill="#ffe9a8" d="M0-49 6-14 22-22 14-6 40 0 14 6 22 22 6 14 0 49-6 14-22 22-14 6-40 0-14-6-22-22-6-14Z"/><path fill="#d99a26" d="M0-49 0 0 6-14ZM22-22 0 0 14-6ZM40 0 0 0 14 6ZM22 22 0 0 6 14ZM0 49 0 0-6 14ZM-22 22 0 0-14 6ZM-40 0 0 0-14-6ZM-22-22 0 0-6-14Z"/></svg>';
  var CRUZ = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><path fill="#ffe9a8" d="M-7-46H7V-19H30V-5H7V46H-7V-5H-30V-19H-7Z"/><path fill="#d99a26" d="M0-46H7V-19H30V-12H0ZM0-5H7V46H0ZM-30-12H-7V-5H-30Z"/></svg>';
  var ICO = {
    prev: '<path d="M15 5 8 12l7 7"/>', next: '<path d="m9 5 7 7-7 7"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', pausa: '<path d="M8 5v14M16 5v14"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M10.5 8v5M8 10.5h5"/>', cerrar: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  function ico(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[n] + '</svg>'; }
  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  var CSS = `
  :host{display:block;width:min(95vw,var(--pg-ancho,1240px));max-width:100%;margin:var(--pg-margen,clamp(20px,3vw,40px)) auto!important;
    --cielo1:#16286b;--cielo2:#2f52ad;--plomo:#0f1b4a;--piedra:#3f60b4;--piedra2:#263f8a;--oro:#f1c65f;--tinta:#fff6df;--tinta2:#cfdcff;--luz:255,226,150;--banda:255,255,255;
    --pg-titulo:'Grenze Gotisch','Playfair Display',Georgia,serif;--pg-texto:'Asap','Roboto',system-ui,sans-serif}
  :host([hidden]){display:none}
  :host([tema=vino]){--cielo1:#5c1230;--cielo2:#a02c4c;--plomo:#380a1e;--piedra:#b04a64;--piedra2:#7a1f3c;--tinta2:#ffd9dc}
  :host([tema=olivo]){--cielo1:#21432f;--cielo2:#4d7c4f;--plomo:#132a1d;--piedra:#6a9766;--piedra2:#355f40;--tinta2:#dcefd2}
  :host([tema=alba]){--cielo1:#a9d6f5;--cielo2:#e4f3fd;--plomo:#23478a;--piedra:#ffffff;--piedra2:#bcdcf2;--oro:#c98a14;--oro-t:#7a4d00;--tinta:#1b3a7a;--tinta2:#34558f;--luz:255,205,110}
  *{box-sizing:border-box}
  button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .card{position:relative;isolation:isolate;overflow:hidden;border-radius:28px;color:var(--tinta);font-family:var(--pg-texto);
    background:linear-gradient(180deg,var(--cielo1),var(--cielo2));display:grid;grid-template-columns:minmax(260px,340px) minmax(0,1fr);
    grid-template-rows:auto auto;align-content:center;column-gap:clamp(16px,3vw,48px);padding:0 clamp(20px,3vw,48px)}
  .texto{grid-column:1;grid-row:1;align-self:end;position:relative;z-index:2;padding-top:32px}
  .mando{grid-column:1;grid-row:2;align-self:start;position:relative;z-index:2;padding:22px 0 32px}
  .escena{grid-column:2;grid-row:1/3;position:relative;display:flex;justify-content:center;min-width:0}
  .alusiva{display:block;height:auto;max-width:100%;margin:0 0 14px;filter:drop-shadow(0 14px 18px rgba(0,0,0,.35))}
  h2{font:600 clamp(2.8rem,5vw,4.7rem)/.88 var(--pg-titulo);margin:0;letter-spacing:-.005em;text-wrap:balance;text-shadow:0 2px 0 var(--plomo),0 10px 22px rgba(0,0,0,.28)}
  :host([tema=alba]) h2{text-shadow:0 2px 0 #fff}
  .sub{margin:14px 0 0;font-size:1.12rem;font-weight:600;line-height:1.35;color:var(--oro-t,var(--oro))}
  .txt{margin:10px 0 0;font-size:1rem;line-height:1.55;color:var(--tinta2);max-width:38ch}

  /* Portal */
  .portal{position:relative;flex:none;touch-action:pan-y}
  .portal>*{position:absolute}
  .banda{left:50%;bottom:0;transform:translateX(-50%);border-radius:9999px 9999px 0 0;z-index:-1;
    background:rgba(var(--banda),.042);box-shadow:inset 0 2px 0 rgba(255,255,255,.1),0 -10px 26px rgba(0,0,0,.1);pointer-events:none}
  .placa,.trazos{left:0;top:0;overflow:visible;pointer-events:none}
  .placa{filter:drop-shadow(0 18px 26px rgba(0,0,0,.42))}
  .placa path{fill:var(--plomo)}
  .vidrio{overflow:hidden;background:var(--c)}
  .vidrio img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s cubic-bezier(.2,.8,.2,1);user-select:none;-webkit-user-drag:none}
  .vidrio::after{content:"";position:absolute;inset:0;background:linear-gradient(150deg,rgba(255,255,255,.45),transparent 45%),var(--c);mix-blend-mode:multiply;opacity:.56;transition:opacity .7s}
  .vidrio.visto::after{opacity:0}
  .vidrio.sin-foto::after{opacity:1}
  .trazos path{fill:none;stroke:var(--oro);stroke-opacity:.5;stroke-width:1.2;stroke-linejoin:round;transition:stroke-opacity .3s}
  .trazos .on{stroke-opacity:.45;stroke-width:4}
  .trazos .reloj{stroke:#fff3cf;stroke-opacity:1;stroke-width:4;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:0}
  .trazos .foco{stroke:#fff;stroke-opacity:1;stroke-width:5}
  .brillo{inset:0;pointer-events:none;mix-blend-mode:soft-light;opacity:0;transition:opacity .4s;background:radial-gradient(circle 240px at var(--mx,50%) var(--my,30%),#fff,transparent 72%)}
  @media (hover:hover){.vidrio:hover::after{opacity:0}.vidrio:hover img{transform:scale(1.09)}.portal:hover .brillo{opacity:1}}

  /* Puerta */
  .puerta{overflow:hidden;background:rgb(var(--luz));cursor:zoom-in}
  .puerta.cerrada{cursor:pointer}
  .cuadro{position:absolute;inset:0;overflow:hidden}
  .cuadro img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;user-select:none;-webkit-user-drag:none}
  .cuadro .velado{filter:blur(16px) brightness(.62);transform:scale(1.15)}
  .cuadro .entera{inset:auto;border-radius:4px;box-shadow:0 8px 22px rgba(0,0,0,.45)}
  .cuadro .paneo{width:auto;max-width:none;right:auto;animation:paneo var(--dur,9s) ease-in-out infinite alternate}
  @keyframes paneo{from{transform:translateX(0)}to{transform:translateX(var(--corre))}}
  .hoja{position:absolute;top:0;bottom:0;width:50.2%;overflow:hidden;backface-visibility:hidden}
  .hoja>.cuadro{inset:0 auto 0 auto;width:199.2%}
  .hoja.i{left:0;transform-origin:0 50%}.hoja.i>.cuadro{left:0}
  .hoja.d{right:0;transform-origin:100% 50%}.hoja.d>.cuadro{right:0}
  .hoja::after{content:"";position:absolute;inset:0;pointer-events:none}
  .hoja.i::after{background:linear-gradient(90deg,rgba(0,0,0,.45),transparent 70%);border-right:2px solid rgba(var(--luz),.9)}
  .hoja.d::after{background:linear-gradient(270deg,rgba(0,0,0,.45),transparent 70%);border-left:2px solid rgba(var(--luz),.9)}
  .madera{position:absolute;inset:0;width:100%;height:100%}
  .marco{pointer-events:none;overflow:visible;left:0;top:0}
  .marco path{fill:none}
  .gradas{left:50%;transform:translateX(-50%);pointer-events:none}
  .gradas i{display:block;margin:0 auto;height:15px;background:linear-gradient(180deg,var(--piedra) 0 5px,var(--piedra2) 5px);border-radius:3px 3px 0 0}
  .derrame{pointer-events:none;background:linear-gradient(180deg,rgba(var(--luz),.85),rgba(var(--luz),0));clip-path:polygon(18% 0,82% 0,100% 100%,0 100%);mix-blend-mode:screen;opacity:0;transition:opacity 1s}
  .abierta .derrame{opacity:.75}
  .emblema{left:50%;transform:translateX(-50%);pointer-events:none;filter:drop-shadow(0 0 14px rgba(var(--luz),.85))}
  .emblema svg,.emblema img{display:block;width:100%;height:100%;object-fit:contain}
  .chispa{width:7px;height:7px;border-radius:50%;background:#ffe9a8;box-shadow:0 0 10px 2px rgba(var(--luz),.9);pointer-events:none}

  /* Mando */
  .epi{min-height:2.3em;margin:0;font:600 1.4rem/1.2 var(--pg-texto);display:flex;align-items:flex-end;text-wrap:balance}
  .cuenta{margin:4px 0 16px;color:var(--tinta2);font-size:.98rem;font-variant-numeric:tabular-nums}
  .botones{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
  .tacha{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;color:#4a2c00;flex:none;
    background:radial-gradient(circle at 34% 26%,#fff6d3 0 8%,#f7d57c 32%,#d79a2b 72%,#a86c12);
    box-shadow:inset 0 -4px 7px rgba(90,48,0,.45),inset 0 2px 3px rgba(255,255,255,.75),0 7px 0 -2px #6d430a,0 13px 16px rgba(0,0,0,.38);transition:transform .14s,box-shadow .14s}
  .tacha:active{transform:translateY(4px);box-shadow:inset 0 -3px 6px rgba(90,48,0,.45),inset 0 2px 3px rgba(255,255,255,.7),0 3px 0 -2px #6d430a,0 6px 9px rgba(0,0,0,.38)}
  .tacha svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
  .tacha.chica{width:44px;height:44px}.tacha.chica svg{width:21px;height:21px}
  button:focus,.lienzo:focus{outline:none}
  .tacha:focus-visible,.cta:focus-visible{outline:3px solid #fff;outline-offset:4px}
  :host([tema=alba]) .tacha:focus-visible{outline-color:#1b3a7a}
  .cta{display:inline-block;margin-top:22px;color:var(--oro-t,var(--oro));font-weight:600;text-underline-offset:5px;text-decoration-thickness:2px}

  /* Celular y contenedores angostos */
  .angosta{grid-template-columns:minmax(0,1fr);grid-template-rows:auto;padding:0 12px;border-radius:22px;text-align:center}
  .angosta .texto,.angosta .escena,.angosta .mando{grid-column:1;grid-row:auto}
  .angosta .texto{padding:24px 6px 0}
  .angosta .alusiva{margin:0 auto 8px}
  .angosta h2{font-size:clamp(2.6rem,12.5vw,4rem)}
  .angosta .sub{margin-top:10px;font-size:1.02rem}
  .angosta .txt{margin:8px auto 0;font-size:.98rem}
  .angosta .mando{padding:14px 0 26px}
  .angosta .epi{min-height:0;justify-content:center;font-size:1.3rem}
  .angosta .cuenta{margin-bottom:12px}
  .angosta .botones{justify-content:center}

  /* Foto ampliada */
  dialog{border:0;padding:0;margin:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;background:var(--plomo);color:#fff6df;overflow:hidden;font-family:var(--pg-texto)}
  dialog[open]{display:grid;grid-template-rows:minmax(0,1fr) auto}
  dialog::backdrop{background:#000}
  .fondo-amp{position:absolute;inset:-40px;width:calc(100% + 80px);height:calc(100% + 80px);object-fit:cover;filter:blur(34px) brightness(.42) saturate(1.2)}
  .lienzo{position:relative;min-height:0;display:grid;place-items:center;padding:14px;touch-action:pan-y pinch-zoom}
  .lienzo img{max-width:100%;max-height:100%;min-height:0;object-fit:contain;border-radius:6px;box-shadow:0 20px 60px rgba(0,0,0,.55);cursor:zoom-in;user-select:none;-webkit-user-drag:none}
  .lienzo.grande{overflow:auto;display:block;touch-action:auto}
  .lienzo.grande img{max-width:none;max-height:none;width:min(170vw,1400px);margin:0 auto;display:block;cursor:zoom-out;border-radius:0}
  .pie{position:relative;display:flex;align-items:center;justify-content:center;gap:16px;padding:8px 14px max(18px,env(safe-area-inset-bottom))}
  .pie p{margin:0;flex:0 1 340px;text-align:center;line-height:1.25}
  .pie b{display:block;font:600 1.15rem/1.25 var(--pg-texto)}
  .pie span{font-size:.92rem;opacity:.85}
  .cerrar{position:absolute;top:14px;right:14px;z-index:2}
  .zoom{position:absolute;top:14px;right:70px;z-index:2}
  @media (max-width:480px){.pie{gap:10px}.pie b{font-size:1.05rem}}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
  `;

  /* JSON tolerante: admite comas colgantes */
  function json(t) { return JSON.parse(t.replace(/,\s*([\]}])/g, '$1')); }

  class PortalGaleria extends HTMLElement {
    static get observedAttributes() {
      return ['titulo', 'subtitulo', 'texto', 'base-path', 'fotos', 'epigrafes', 'completas', 'focos', 'miniaturas', 'segundos',
        'imagen', 'imagen-ancho', 'imagen-ancho-mobile', 'emblema', 'puerta', 'boton-texto', 'boton-link', 'chispas', 'alto'];
    }
    constructor() { super(); this.attachShadow({ mode: 'open' }); this._turno = 0; }

    connectedCallback() {
      if (!document.querySelector('link[data-portal-galeria]')) {
        var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FUENTES; l.setAttribute('data-portal-galeria', ''); document.head.appendChild(l);
      }
      this._pedir();
      this._alVer = () => this._reloj();
      document.addEventListener('visibilitychange', this._alVer);
      this._alGirar = () => this._medir();
      window.addEventListener('resize', this._alGirar);
    }
    disconnectedCallback() {
      this._parar(); clearTimeout(this._tAbrir); this._turno++;
      if (this._ro) this._ro.disconnect();
      if (this._io) this._io.disconnect();
      if (this._amp && this._amp.open) this._amp.close();
      document.removeEventListener('visibilitychange', this._alVer);
      window.removeEventListener('resize', this._alGirar);
    }
    attributeChangedCallback(n, a, b) { if (a !== b && this._lista) this._pedir(); }
    _pedir() {
      if (this._pend) return; this._pend = true;
      Promise.resolve().then(() => { this._pend = false; if (this.isConnected) this._armar(); });
    }
    _at(n) { return (this.getAttribute(n) || '').trim(); }

    /* "0.webp, 1-20.jpg, 21.webp"  o  ["a.jpg", {"src":"b.jpg","titulo":"…","foco":"50% 30%","completa":true}] */
    _leerFotos() {
      var t = this._at('fotos'), salida = [], mapa = (n) => {
        var v = this._at(n); if (!v) return {};
        try { return json(v); } catch (e) { console.warn('[portal-galeria] ' + n + ' no es un JSON válido: ' + e.message); return {}; }
      };
      if (!t) return salida;
      if (t[0] === '[') {
        try { salida = json(t).map(function (f) { return typeof f === 'string' ? { src: f } : Object.assign({}, f); }); }
        catch (e) { console.warn('[portal-galeria] fotos no es un JSON válido: ' + e.message); }
      } else t.split(',').forEach(function (p) {
        p = p.trim(); if (!p) return;
        var m = p.match(/^(\d+)-(\d+)(\.\w+)$/);
        if (!m) { salida.push({ src: p }); return; }
        for (var i = +m[1]; i <= +m[2]; i++) salida.push({ src: i + m[3] });
      });
      var epi = mapa('epigrafes'), foc = mapa('focos'), base = this._at('base-path'), mini = this._at('miniaturas'),
        comp = this._at('completas').split(',').map(function (s) { return s.trim(); });
      if (base && !/\/$/.test(base)) base += '/';
      if (mini && !/\/$/.test(mini)) mini += '/';
      var abs = /^(https?:|data:|blob:|\/|\.\.?\/)/;
      return salida.filter(function (f) { return f.src; }).map(function (f) {
        var n = f.src, url = abs.test(n) ? n : base + n;
        return {
          url: url, titulo: f.titulo || epi[n] || '', foco: f.foco || foc[n] || '50% 35%', completa: f.completa || comp.indexOf(n) >= 0,
          mini: f.mini ? (abs.test(f.mini) ? f.mini : base + f.mini) : (mini && !abs.test(n) ? base + mini + n.replace(/\.\w+$/, '.webp') : url)
        };
      });
    }

    _armar() {
      this._parar(); clearTimeout(this._tAbrir); this._turno++;
      if (this._ro) this._ro.disconnect();
      if (this._io) this._io.disconnect();
      this._lista = true; this._fotos = this._leerFotos(); this._i = 0; this._abierta = false; this._visible = false; this._clave = '';
      var seg = this._at('segundos'); this._seg = seg === '' ? 5 : (parseFloat(seg) || 0);
      this._anda = this._seg > 0 && !QUIETO.matches;

      var R = this.shadowRoot; R.innerHTML = '<style>' + CSS + '</style>';
      var card = this._card = el('section', 'card'), tx = el('div', 'texto');
      var pon = (tag, cls, txt, d) => { if (txt) { var e = el(tag, cls); e.textContent = txt; d.appendChild(e); } };
      if (this._at('imagen')) {
        var im = this._alus = el('img', 'alusiva'); im.src = this._at('imagen'); im.alt = this._at('imagen-alt'); im.loading = 'lazy';
        im.onerror = function () { im.remove(); }; tx.appendChild(im);
      } else this._alus = null;
      pon('h2', '', this._at('titulo'), tx); pon('p', 'sub', this._at('subtitulo'), tx); pon('p', 'txt', this._at('texto'), tx);
      if (this._at('titulo')) card.setAttribute('aria-label', this._at('titulo'));
      card.appendChild(tx);

      var esc = this._esc = el('div', 'escena'), por = this._portal = el('div', 'portal'); esc.appendChild(por); card.appendChild(esc);

      var ma = el('div', 'mando');
      ma.innerHTML = '<p class="epi" aria-live="off"></p><p class="cuenta"></p><div class="botones">' +
        '<button class="tacha" data-a="prev" aria-label="Foto anterior">' + ico('prev') + '</button>' +
        (this._seg > 0 ? '<button class="tacha chica" data-a="play"></button>' : '') +
        '<button class="tacha" data-a="next" aria-label="Foto siguiente">' + ico('next') + '</button>' +
        '<button class="tacha chica" data-a="amp" aria-label="Ver la foto ampliada">' + ico('zoom') + '</button></div>';
      if (this._at('boton-texto') && this._at('boton-link')) {
        var a = el('a', 'cta'); a.textContent = this._at('boton-texto'); a.href = this._at('boton-link');
        if (/^https?:/.test(a.getAttribute('href'))) { a.target = '_blank'; a.rel = 'noopener'; }
        ma.appendChild(a);
      }
      card.appendChild(ma); R.appendChild(card);
      this._epi = ma.querySelector('.epi'); this._cuenta = ma.querySelector('.cuenta'); this._bPlay = ma.querySelector('[data-a=play]');
      ma.addEventListener('click', (e) => {
        var b = e.target.closest('[data-a]'); if (!b) return;
        var q = b.dataset.a;
        if (q === 'prev') this._ir(-1); else if (q === 'next') this._ir(1); else if (q === 'amp') this._ampliar();
        else { this._anda = !this._anda; if (this._anda && !this._abierta) this._abrir(); this._pintar(); this._reloj(); }
      });
      if (!this._fotos.length) { esc.remove(); ma.remove(); return; }
      this._armarAmpliada(R);

      por.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        var r = por.getBoundingClientRect(); por.style.setProperty('--mx', (e.clientX - r.left) + 'px'); por.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      por.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') { this._encima = true; this._reloj(); } });
      por.addEventListener('pointerleave', () => { if (this._encima) { this._encima = false; this._reloj(); } });
      por.addEventListener('keydown', (e) => {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
        e.preventDefault(); var enVidrio = R.activeElement && R.activeElement.classList.contains('vidrio');
        this._ir(d); if (enVidrio) this._vid[this._i].focus();
      });

      this._ro = new ResizeObserver(() => this._medir()); this._ro.observe(this);
      this._medir();
      this._io = new IntersectionObserver((es) => {
        var e = es[es.length - 1]; this._visible = e.isIntersecting && (e.intersectionRatio >= .3 || e.intersectionRect.height > innerHeight * .4);
        if (this._visible && !this._abierta && !this._tAbrir) this._tAbrir = setTimeout(() => { this._tAbrir = 0; this._abrir(); }, 700);
        this._reloj();
      }, { threshold: [0, .15, .3, .5, .75] });
      this._io.observe(por);
    }

    /* ── Geometría: todo sale de r (medio ancho de la puerta) ── */
    _medir() {
      if (!this._portal || !this._fotos.length) return;
      var W0 = this.clientWidth; if (!W0) return;
      var ang = W0 < 769, N = this._fotos.length;
      this._card.classList.toggle('angosta', ang);
      if (this._alus) {
        var w = this._at(ang ? 'imagen-ancho-mobile' : 'imagen-ancho') || (ang ? '120px' : '190px');
        this._alus.style.width = /^\d+$/.test(w) ? w + 'px' : w;
      }
      var emb = this._at('emblema') || 'cruz', hayEmb = emb !== 'no', cabeza = hayEmb ? (ang ? 50 : 58) : 26, gradas = 45;
      var W = this._esc.clientWidth - (ang ? 0 : 8), H = parseFloat(this._at('alto')) || Math.max(560, Math.min(innerHeight * .93, 880));
      var an = ang ? (N > 30 ? 2 : 1) : (N > 34 ? 3 : N > 11 ? 2 : 1);
      var fd = ang ? (an > 1 ? .3 : .37) : .48, fj = ang ? 2.05 : 1.64, g = ang ? 4 : 6, m = ang ? 9 : 13;
      var K = 1 + an * fd, fijo = m + an * g;
      var r = Math.floor((W / 2 - fijo) / K);
      if (!ang) r = Math.min(r, Math.floor((H - cabeza - gradas - fijo) / (K + fj)));
      r = Math.max(60, r);
      var clave = [r, ang, N, W].join(); if (clave === this._clave) return; this._clave = clave;

      var d = r * fd, j = r * fj, RR = Math.ceil(r + m + an * (d + g)), w2 = RR * 2, h2 = Math.ceil(RR + j), cx = RR, cy = RR;
      this._g = { r: r, j: j, w: r * 2, h: r + j };
      var P = this._portal; P.textContent = ''; P.style.width = w2 + 'px'; P.style.height = h2 + 'px';
      P.style.margin = cabeza + 'px 0 ' + gradas + 'px';
      var arco = function (ra) { return 'M' + (cx - ra) + ' ' + (cy + j) + 'V' + cy + 'A' + ra + ' ' + ra + ' 0 0 1 ' + (cx + ra) + ' ' + cy + 'V' + (cy + j) + 'Z'; };

      for (var k = 6; k > 0; k--) {               // arcos concéntricos del fondo, como las arquivoltas
        var b = el('div', 'banda'), ex = RR + k * (ang ? 34 : 62); b.style.width = ex * 2 + 'px'; b.style.height = ex + j + 'px';
        b.style.bottom = -gradas + 'px'; b.style.paddingBottom = gradas + 'px'; P.appendChild(b);
      }
      var gr = el('div', 'gradas'); gr.style.top = h2 + 'px'; gr.style.width = w2 * 1.16 + 'px';
      gr.innerHTML = '<i style="width:88%"></i><i style="width:94%"></i><i></i>'; P.appendChild(gr);
      var de = el('div', 'derrame'); de.style.cssText = 'left:' + (cx - r * 1.5) + 'px;width:' + r * 3 + 'px;top:' + h2 + 'px;height:' + gradas + 'px'; P.appendChild(de);

      var svg = function (cls, dentro) { var t = document.createElement('div'); t.innerHTML = '<svg class="' + cls + '" width="' + w2 + '" height="' + h2 + '" aria-hidden="true">' + dentro + '</svg>'; return t.firstChild; };
      P.appendChild(svg('placa', '<path d="' + arco(RR) + '"/>'));

      // reparto de vidrios por anillo, proporcional a su largo
      var an_ = [], tot = 0, q;
      for (q = 0; q < an; q++) { var ri = r + m + q * (d + g), L = 2 * j + Math.PI * (ri + d / 2); an_.push({ ri: ri, ro: ri + d, L: L }); tot += L; }
      var quedan = N; an_.forEach(function (a, z) { a.n = z === an - 1 ? quedan : Math.round(N * a.L / tot); quedan -= a.n; });
      var formas = [];
      an_.forEach(function (a) {
        var rm = (a.ri + a.ro) / 2, paso = a.L / a.n, la = Math.PI * rm;
        var borde = function (ra, s0, s1) {
          var pts = [], corte = [s0];
          [j, j + la].forEach(function (c) { if (c > s0 && c < s1) corte.push(c); });
          for (var s = s0 + 6; s < s1; s += 6) corte.push(s);
          corte.push(s1); corte.sort(function (x, y) { return x - y; });
          corte.forEach(function (s) {
            if (s <= j) pts.push([cx - ra, cy + j - s]);
            else if (s < j + la) { var t = Math.PI * (1 - (s - j) / la); pts.push([cx + ra * Math.cos(t), cy - ra * Math.sin(t)]); }
            else pts.push([cx + ra, cy + s - j - la]);
          });
          return pts;
        };
        for (var i = 0; i < a.n; i++) {
          var s0 = i * paso, s1 = s0 + paso, hg = function (ra, s) { return (s > j && s < j + la) ? g / 2 * rm / ra : g / 2; };
          formas.push(borde(a.ri, s0 + (i ? hg(a.ri, s0) : 0), s1 - (i < a.n - 1 ? hg(a.ri, s1) : 0))
            .concat(borde(a.ro, s0 + (i ? hg(a.ro, s0) : 0), s1 - (i < a.n - 1 ? hg(a.ro, s1) : 0)).reverse()));
        }
      });
      var trazo = function (p, x, y) { return 'M' + p.map(function (c) { return (c[0] - x).toFixed(1) + ' ' + (c[1] - y).toFixed(1); }).join('L') + 'Z'; };
      this._vistos = this._vistos && this._vistos.length === N ? this._vistos : new Array(N).fill(false);
      this._vid = this._fotos.map((f, i) => {
        var p = formas[i], xs = p.map(function (c) { return c[0]; }), ys = p.map(function (c) { return c[1]; });
        var x = Math.min.apply(0, xs), y = Math.min.apply(0, ys), v = el('button', 'vidrio' + (this._vistos[i] ? ' visto' : '')), im = el('img');
        v.type = 'button'; v.setAttribute('aria-label', 'Foto ' + (i + 1) + (f.titulo ? ': ' + f.titulo : ''));
        v.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + (Math.max.apply(0, xs) - x) + 'px;height:' + (Math.max.apply(0, ys) - y) + 'px;clip-path:path("' + trazo(p, x, y) + '");--c:' + TINTES[(i * 5 + (i / 6 | 0)) % 6];
        im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.draggable = false; im.style.objectPosition = f.foco;
        im.onerror = function () { if (f.mini !== f.url) { f.mini = f.url; im.src = f.url; } else { im.remove(); v.classList.add('sin-foto'); console.warn('[portal-galeria] no se pudo cargar ' + f.url); } };
        im.src = f.mini; v.appendChild(im);
        v.addEventListener('click', () => { this._ver(i, true); });
        v.addEventListener('focus', () => { if (v.matches(':focus-visible')) this._tr[i].classList.add('foco'); });
        v.addEventListener('blur', () => { this._tr[i].classList.remove('foco'); });
        P.appendChild(v); return v;
      });
      var br = el('div', 'brillo'); br.style.clipPath = 'path("' + arco(RR) + '")'; P.appendChild(br);
      var tr = svg('trazos', formas.map(function (p) { return '<path d="' + trazo(p, 0, 0) + '"/>'; }).join('') + '<path class="reloj" pathLength="1" style="display:none"/>');
      P.appendChild(tr); this._tr = [].slice.call(tr.querySelectorAll('path')); this._rel = this._tr.pop();

      // puerta
      var pu = this._pu = el('button', 'puerta' + (this._abierta ? '' : ' cerrada')); pu.type = 'button';
      pu.style.cssText = 'left:' + (cx - r) + 'px;top:' + (cy - r) + 'px;width:' + 2 * r + 'px;height:' + (r + j) + 'px;clip-path:path("M0 ' + (r + j) + 'V' + r + 'A' + r + ' ' + r + ' 0 0 1 ' + 2 * r + ' ' + r + 'V' + (r + j) + 'Z");perspective:' + r * 7 + 'px';
      pu.appendChild(this._abierta ? this._cuadro(this._i) : this._hojaMadera()); P.appendChild(pu);
      this._gesto(pu, (dx) => { if (dx) this._ir(dx); else if (this._abierta) this._ampliar(); else this._abrir(); });
      pu.addEventListener('focus', () => { if (pu.matches(':focus-visible')) this._mc.style.stroke = '#fff'; });
      pu.addEventListener('blur', () => { this._mc.style.stroke = ''; });
      var mr = svg('marco', '<path d="' + arco(r + m / 2 - 1) + '" stroke="var(--oro)" stroke-width="' + (m - 5) + '"/><path d="' + arco(r + m / 2 - 2.5) + '" stroke="#fff3cf" stroke-opacity=".75" stroke-width="1.5"/>');
      this._mc = mr.firstChild; P.appendChild(mr);

      if (hayEmb) {
        var e = el('div', 'emblema'), t = ang ? 62 : 84; e.style.cssText = 'width:' + t + 'px;height:' + t + 'px;top:' + (-t * .62) + 'px';
        if (emb === 'cruz') e.innerHTML = CRUZ; else if (emb === 'estrella') e.innerHTML = ESTRELLA;
        else { var ei = el('img'); ei.src = emb; ei.alt = ''; ei.onerror = function () { e.remove(); }; e.appendChild(ei); }
        P.appendChild(e);
      }
      P.classList.toggle('abierta', this._abierta);
      this._pintar(); this._reloj();
    }

    _hojaMadera() {
      var c = el('div', 'cuadro'), pr = this._at('puerta'), G = this._g, w = G.w, h = G.h, x, s = '';
      if (pr) { var im = el('img'); im.alt = ''; im.src = pr; im.onerror = () => { im.remove(); c.insertAdjacentHTML('beforeend', this._madera(w, h)); }; c.appendChild(im); }
      else c.innerHTML = this._madera(w, h);
      return c;
    }
    _madera(w, h) {
      var s = '', n = 10, a = w / n, i;
      for (i = 0; i < n; i++) s += '<rect x="' + i * a + '" width="' + (a + .5) + '" height="' + h + '" fill="' + ['#6b3324', '#7a3c2a', '#622d20'][i * 2 % 3] + '"/><path d="M' + (i * a + a * .35) + ' 0V' + h + 'M' + (i * a + a * .7) + ' ' + h * .2 + 'V' + h * .8 + '" stroke="#3d1a12" stroke-opacity=".35"/><path d="M' + i * a + ' 0V' + h + '" stroke="#34150e" stroke-width="2"/>';
      [.36, .8].forEach(function (y) {           // herrajes
        [0, 1].forEach(function (lado) {
          var X = function (v) { return lado ? w - v * w : v * w; }, Y = h * y;
          s += '<path d="M' + X(0) + ' ' + Y + 'H' + X(.33) + 'M' + X(.2) + ' ' + Y + 'Q' + X(.26) + ' ' + (Y - h * .05) + ' ' + X(.33) + ' ' + (Y - h * .045) + 'M' + X(.2) + ' ' + Y + 'Q' + X(.26) + ' ' + (Y + h * .05) + ' ' + X(.33) + ' ' + (Y + h * .045) + '" fill="none" stroke="#e2b04a" stroke-width="' + w * .022 + '" stroke-linecap="round"/>';
          [.05, .13].forEach(function (v) { s += '<circle cx="' + X(v) + '" cy="' + Y + '" r="' + w * .008 + '" fill="#5a3208"/>'; });
        });
      });
      s += '<path d="M' + w / 2 + ' 0V' + h + '" stroke="#ffdf94" stroke-width="3"/>';
      [-1, 1].forEach(function (l) { s += '<circle cx="' + (w / 2 + l * w * .065) + '" cy="' + h * .6 + '" r="' + w * .032 + '" fill="none" stroke="#f3cc6c" stroke-width="' + w * .014 + '"/>'; });
      return '<svg class="madera" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">' + s + '</svg>';
    }

    /* Una foto dentro de la puerta: vertical = recorte; apaisada = se recorre de lado a lado; completa = entera sobre fondo velado */
    _cuadro(i) {
      var f = this._fotos[i], G = this._g, c = el('div', 'cuadro'), im = el('img'); im.alt = f.titulo || 'Foto ' + (i + 1); im.draggable = false;
      im.src = f.url; c.appendChild(im);
      var acomodar = () => {
        var nw = im.naturalWidth, nh = im.naturalHeight; if (!nw) return;
        if (f.completa) {
          var fo = el('img', 'velado'); fo.src = f.mini; fo.alt = ''; c.insertBefore(fo, im);
          var w = G.w * .96, pie = G.h * .025, top;
          for (; w > 20; w -= 2) { top = G.h - pie - w * nh / nw; if (top < 0) continue; if (top >= G.r) break; var dy = G.r - top; if (Math.hypot(w / 2, dy) <= G.r - 5) break; }
          im.className = 'entera'; im.style.cssText = 'width:' + w + 'px;height:' + w * nh / nw + 'px;left:' + (G.w - w) / 2 + 'px;top:' + top + 'px';
        } else if (nw / nh > 1.05) {
          var an = G.h * nw / nh; im.className = 'paneo'; im.style.setProperty('--corre', (G.w - an) + 'px'); im.style.setProperty('--dur', Math.max(6, (this._seg || 5) * 1.3) + 's');
          if (QUIETO.matches) im.style.transform = 'translateX(' + (G.w - an) / 2 + 'px)';
        } else im.style.objectPosition = f.foco;
      };
      if (im.complete && im.naturalWidth) acomodar(); else im.addEventListener('load', acomodar, { once: true });
      return c;
    }

    _abrir() { if (this._abierta || !this._fotos.length) return; clearTimeout(this._tAbrir); this._tAbrir = 0; this._ver(this._i); }
    _ir(d) { if (!this._abierta) return this._abrir(); var n = this._fotos.length; this._ver((this._i + d + n) % n, true); }

    _ver(i, usuario) {
      if (this._abierta && i === this._i) return;
      this._parar(); clearTimeout(this._tAbrir); this._tAbrir = 0;
      var turno = ++this._turno, f = this._fotos[i], pre = new Image(), listo = false;
      this._i = i; this._epi.setAttribute('aria-live', usuario ? 'polite' : 'off'); this._abierta = true; this._pintar();
      var sigue = () => {
        if (listo || turno !== this._turno) return; listo = true;
        this._girar(this._cuadro(i)); this._vistos[i] = true; this._vid[i].classList.add('visto');
        this._pu.classList.remove('cerrada'); this._portal.classList.add('abierta');
        this._reloj();
        var sg = this._fotos[(i + 1) % this._fotos.length]; new Image().src = sg.url;     // la próxima ya queda lista
      };
      pre.src = f.url;
      (pre.decode ? pre.decode() : Promise.resolve()).then(sigue, sigue);
      setTimeout(sigue, 4000);
    }

    _girar(nuevo) {
      var pu = this._pu, viejo = pu.firstElementChild;
      [].slice.call(pu.children, 1).forEach(function (h) { h.remove(); });
      if (!viejo || QUIETO.matches || !pu.animate) { pu.textContent = ''; pu.appendChild(nuevo); return; }
      var pan = viejo.querySelector('.paneo'); if (pan) { pan.style.transform = getComputedStyle(pan).transform; pan.style.animation = 'none'; }
      var hojas = ['i', 'd'].map(function (l) { var h = el('div', 'hoja ' + l); h.appendChild(viejo.cloneNode(true)); return h; });
      viejo.remove(); pu.appendChild(nuevo); hojas.forEach(function (h) { pu.appendChild(h); });
      nuevo.animate([{ filter: 'brightness(2.3)', transform: 'scale(1.1)' }, { filter: 'brightness(1)', transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.2,.7,.2,1)' });
      hojas.forEach(function (h, k) {
        h.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(' + (k ? -91 : 91) + 'deg)' }], { duration: 1050, easing: 'cubic-bezier(.55,.05,.25,1)', fill: 'forwards' }).onfinish = function () { h.remove(); };
      });
      if (this._at('chispas') !== 'off') this._chispas();
    }
    _chispas() {
      var P = this._portal, W = P.clientWidth, H = P.clientHeight, G = this._g;
      for (var i = 0; i < 14; i++) (function () {
        var c = el('i', 'chispa'), x = W / 2 + (Math.random() - .5) * G.w * .5, y = H - Math.random() * G.h * .8, dx = (Math.random() - .5) * W * .7;
        c.style.left = x + 'px'; c.style.top = y + 'px'; P.appendChild(c);
        c.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'translate(' + dx * .4 + 'px,' + -G.r * .3 + 'px) scale(1)', opacity: 1, offset: .3 }, { transform: 'translate(' + dx + 'px,' + -G.r * (.6 + Math.random()) + 'px) scale(.1)', opacity: 0 }],
          { duration: 1300 + Math.random() * 1100, delay: 150 + Math.random() * 350, easing: 'ease-out', fill: 'both' }).onfinish = function () { c.remove(); };
      })();
    }

    _pintar() {
      if (!this._tr) return; var i = this._i, f = this._fotos[i], ab = this._abierta;
      this._epi.textContent = ab ? f.titulo : ''; this._cuenta.textContent = ab ? 'Foto ' + (i + 1) + ' de ' + this._fotos.length : this._fotos.length + ' fotos';
      this._epi.style.display = this._fotos.some(function (x) { return x.titulo; }) ? '' : 'none';
      this._tr.forEach(function (t, k) { t.classList.toggle('on', ab && k === i); });
      this._vid.forEach(function (v, k) { v.tabIndex = k === i ? 0 : -1; if (ab && k === i) v.setAttribute('aria-current', 'true'); else v.removeAttribute('aria-current'); });
      this._rel.setAttribute('d', this._tr[i].getAttribute('d')); this._rel.style.display = ab ? '' : 'none';
      this._pu.setAttribute('aria-label', ab ? 'Ampliar foto ' + (i + 1) + (f.titulo ? ': ' + f.titulo : '') : 'Abrir la puerta');
      if (this._bPlay) { this._bPlay.innerHTML = ico(this._anda ? 'pausa' : 'play'); this._bPlay.setAttribute('aria-label', this._anda ? 'Pausar el recorrido' : 'Recorrer las fotos'); }
    }

    /* El contorno del vidrio activo es el reloj del pase automático */
    _parar() { if (this._cron) { this._cron.onfinish = null; this._cron.cancel(); this._cron = null; } }
    _reloj() {
      this._parar();
      if (!this._anda || !this._abierta || !this._visible || this._encima || document.hidden || (this._amp && this._amp.open) || !this._rel || !this._rel.animate || this._fotos.length < 2) return;
      this._cron = this._rel.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: this._seg * 1000 + 1000 });
      this._cron.onfinish = () => { this._cron = null; this._ver((this._i + 1) % this._fotos.length); };
    }

    /* Toque = 0, deslizar = ±1 */
    _gesto(nodo, fn) {
      var x = null, y = 0, corrio = false;
      nodo.addEventListener('pointerdown', function (e) { x = e.clientX; y = e.clientY; corrio = false; });
      nodo.addEventListener('pointerup', function (e) {
        if (x === null) return; var dx = e.clientX - x, dy = e.clientY - y; x = null;
        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) { corrio = true; fn(dx < 0 ? 1 : -1); }
      });
      nodo.addEventListener('pointercancel', function () { x = null; });
      nodo.addEventListener('click', function (e) { if (corrio) { corrio = false; return; } fn(0, e); });
    }

    _armarAmpliada(R) {
      var d = this._amp = el('dialog'); d.setAttribute('aria-label', 'Foto ampliada');
      d.innerHTML = '<img class="fondo-amp" alt=""><div class="lienzo" tabindex="-1" autofocus><img alt=""></div>' +
        '<button class="tacha chica zoom" aria-label="Acercar o alejar">' + ico('zoom') + '</button><button class="tacha chica cerrar" aria-label="Cerrar">' + ico('cerrar') + '</button>' +
        '<div class="pie"><button class="tacha" data-d="-1" aria-label="Foto anterior">' + ico('prev') + '</button><p aria-live="polite"><b></b><span></span></p><button class="tacha" data-d="1" aria-label="Foto siguiente">' + ico('next') + '</button></div>';
      R.appendChild(d);
      var li = d.querySelector('.lienzo'), im = li.firstChild, n = this._fotos.length;
      var zoom = function () { li.classList.toggle('grande'); if (li.classList.contains('grande')) { li.scrollLeft = (li.scrollWidth - li.clientWidth) / 2; li.scrollTop = (li.scrollHeight - li.clientHeight) / 3; } };
      var mostrar = this._ampVer = (i, dir) => {
        var f = this._fotos[i]; this._ia = i; li.classList.remove('grande'); li.scrollTop = li.scrollLeft = 0;
        im.src = f.url; im.alt = f.titulo || 'Foto ' + (i + 1);
        d.querySelector('.fondo-amp').src = f.mini; d.querySelector('b').textContent = f.titulo; d.querySelector('span').textContent = (i + 1) + ' de ' + n;
        if (!QUIETO.matches && im.animate) im.animate([{ opacity: 0, transform: dir ? 'translateX(' + dir * 50 + 'px)' : 'scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
      };
      var mover = (k) => mostrar((this._ia + k + n) % n, k);
      this._gesto(li, (k, e) => { if (k) { if (!li.classList.contains('grande')) mover(k); } else if (e.target === im) zoom(); else if (!li.classList.contains('grande')) d.close(); });
      d.querySelector('.zoom').onclick = zoom; d.querySelector('.cerrar').onclick = function () { d.close(); };
      d.querySelector('.pie').addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (b) mover(+b.dataset.d); });
      d.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') mover(1); else if (e.key === 'ArrowLeft') mover(-1); });
      d.addEventListener('close', () => {
        document.documentElement.style.overflow = this._ovf || '';
        if (this._ia !== this._i) this._ver(this._ia, true); else this._reloj();
        if (this._pu) this._pu.focus({ preventScroll: true });
      });
    }
    _ampliar() {
      var d = this._amp; if (!d || d.open || !d.showModal) return;
      this._ovf = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
      d.showModal(); this._ampVer(this._i, 0); this._parar();
    }

    /* API pública */
    ver(n) { this._ver(Math.max(0, Math.min(this._fotos.length - 1, n - 1)), true); }
    siguiente() { this._ir(1); }
    anterior() { this._ir(-1); }
  }

  customElements.define('portal-galeria', PortalGaleria);
})();
