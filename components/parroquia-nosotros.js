/*! <parroquia-nosotros> — pared de retratos de la familia parroquial (vanilla JS, Shadow DOM)
 *
 *  <parroquia-nosotros titulo="Nuestra Parroquia"
 *      header-src="pintura.webp" header-alt="..." badge="texto de la plaquita"
 *      gif-src="retrato.mp4" gif-poster="retrato.webp" gif-caption="Padre Marcelo Cerniato" gif-rol="Párroco">
 *    <p slot="lead">…</p> <p slot="desc">…</p> <p slot="quote">…</p> <p slot="outro">…</p>
 *  </parroquia-nosotros>
 *
 *  - La luz del cuadro se enciende al llegar a la sección.
 *  - El retrato (mp4/webm o imagen) se reproduce una vez, sin sonido, y queda en su último cuadro. Un toque lo repite.
 *    Con gif-loop se repite sin parar.
 *  - Lo que no se pasa, no se muestra.
 */
(function () {
  'use strict';
  if (customElements.get('parroquia-nosotros')) return;

  /* Los !important de :host son necesarios: el sitio tiene un "* { margin:0; padding:0 }" que si no los borra */
  var CSS = `
  :host{--verde:#1f4a40;--verde-2:#0f2a25;--crema:#fdf6e3;--oro:#ffdf8f;display:block!important;padding:44px 16px!important;background:linear-gradient(180deg,#d9e8df,#f4faf6);font-family:Poppins,Arial,sans-serif;color:var(--crema)}
  :host([hidden]){display:none!important}
  *{box-sizing:border-box;margin:0;padding:0}
  .pared{position:relative;max-width:1120px;margin:0 auto;padding:64px 44px 44px;border:2px solid #d4af37;border-radius:22px;overflow:hidden;text-align:left;
    display:grid;grid-template-columns:minmax(0,1fr) 270px;grid-template-areas:"cuadro retrato" "intro retrato" "historia cita";gap:34px 44px;align-items:start;
    background:repeating-linear-gradient(90deg,rgba(255,255,255,.028) 0 34px,transparent 34px 68px),linear-gradient(170deg,var(--verde),var(--verde-2) 85%);
    box-shadow:0 22px 38px -18px rgba(8,35,28,.8),0 4px 10px rgba(8,35,28,.22)}

  /* marco dorado tallado */
  .marco{position:relative;padding:15px;border-radius:4px;background:
      linear-gradient(135deg,#fff0b3 0%,#d9a928 18%,#8a6210 40%,#e9c65a 58%,#9c7116 80%,#f6dd8c 100%);
    box-shadow:0 20px 28px -8px rgba(0,0,0,.65),0 3px 6px rgba(0,0,0,.5),inset 0 0 0 2px rgba(255,246,205,.6),inset 0 0 0 7px rgba(95,62,8,.4),inset 0 0 0 9px rgba(255,236,170,.5)}
  .marco img,.marco video{display:block;width:100%;object-fit:cover;box-shadow:0 0 0 2px #3d2805;transition:filter 1.5s ease .35s}

  .cuadro{grid-area:cuadro;position:relative}
  .cuadro .marco img{height:auto}
  /* lámpara de galería y su luz */
  .lampara{position:absolute;z-index:2;left:50%;top:-34px;width:190px;height:34px;transform:translateX(-50%)}
  .luz{position:absolute;z-index:1;left:-9%;right:-9%;top:-26px;bottom:-60px;pointer-events:none;opacity:1;transition:opacity 1.5s ease .35s;mix-blend-mode:soft-light;
    background:radial-gradient(56% 92% at 50% 0,rgba(255,236,180,1),rgba(255,225,150,.5) 50%,transparent 78%);
    -webkit-mask:linear-gradient(transparent 8px,#000 90px);mask:linear-gradient(transparent 8px,#000 90px)}
  .foco{transition:fill 1.2s ease .35s}
  .apagada .luz{opacity:0}
  .apagada .marco img{filter:brightness(.42) saturate(.7)}
  .apagada .foco{fill:#7d7350}
  .plaquita{display:table;position:relative;z-index:2;margin:14px auto 0;padding:5px 16px;border-radius:3px;background:linear-gradient(180deg,#f3d987,#c4982e);color:#2b1d02;font-size:.9rem;font-weight:600;text-align:center;
    box-shadow:0 2px 4px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,248,215,.7)}

  .intro{grid-area:intro}
  h2{margin:0 0 14px;color:var(--oro);font:600 clamp(2rem,4vw,2.9rem)/1.12 "Playfair Display",Georgia,serif;text-wrap:balance}
  .lead{font-size:1.15rem;line-height:1.65;color:#fff;text-wrap:pretty}

  .retrato{grid-area:retrato;position:relative;display:block;width:100%;border:0;background:none;color:inherit;font:inherit;text-align:center}
  button.retrato{cursor:pointer}
  button.retrato:focus-visible{outline:3px solid #fff;outline-offset:6px;border-radius:4px}
  .retrato .marco{display:block}
  .retrato .marco img,.retrato .marco video{aspect-ratio:3/4.3;height:auto;object-position:50% 0}
  .nombre{display:block;margin-top:16px;font-size:1.15rem;font-weight:600;line-height:1.3;color:#fff}
  .rol{display:block;color:var(--oro);font-size:1rem}

  .historia{grid-area:historia;padding-top:30px;border-top:1px solid rgba(255,223,143,.45)}
  .historia p{font-size:1.05rem;line-height:1.75;color:var(--crema);text-wrap:pretty}
  .historia p + p{margin-top:16px}
  .cita{grid-area:cita;padding-top:30px;border-top:1px solid rgba(255,223,143,.45);color:var(--oro);font:600 1.6rem/1.35 "Playfair Display",Georgia,serif;text-wrap:balance}

  @media (max-width:900px){
    .pared{grid-template-columns:minmax(0,1fr) 210px;padding-inline:28px;gap:28px}
    .cita{font-size:1.3rem}
  }
  @media (max-width:768px){
    :host{padding:36px 12px!important}
    .pared{display:flex;flex-direction:column;align-items:stretch;padding:54px 18px 30px;gap:26px}
    .marco{padding:10px}
    .cuadro .marco img{aspect-ratio:3/2;object-position:12% 50%}
    .lampara{width:140px;top:-26px;height:26px}
    .cita{order:3;text-align:center;font-size:1.5rem}
    .historia{order:4}
    .retrato{width:min(74%,260px);margin:0 auto;order:2}
  }
  @media (prefers-reduced-motion:reduce){.luz,.foco,.marco img{transition:none}}`;

  var LAMPARA = '<svg class="lampara" viewBox="0 0 190 34" aria-hidden="true"><defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#d3a22c"/><stop offset="1" stop-color="#7c560c"/></linearGradient></defs>' +
    '<path d="M95 34V18" stroke="#a87c1c" stroke-width="5"/><rect x="8" y="5" width="174" height="14" rx="7" fill="url(#b)"/><rect class="foco" x="18" y="17" width="154" height="4" rx="2" fill="#fff6d0"/></svg>';

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  customElements.define('parroquia-nosotros', class extends HTMLElement {
    connectedCallback() { if (!this._listo) setTimeout(this._armar.bind(this), 0); }   // espera a que se lean los textos de adentro

    _armar() {
      if (this._listo || !this.isConnected) return;
      this._listo = true;
      var el = this, g = function (a) { return el.getAttribute(a) || ''; },
          texto = function (n) { var e = el.querySelector('[slot="' + n + '"]'); return e ? e.innerHTML.trim() : ''; },
          p = function (n, c) { var t = texto(n); return t ? '<p' + (c ? ' class="' + c + '"' : '') + '>' + t + '</p>' : ''; };
      var src = g('gif-src'), esVideo = /\.(mp4|webm)(\?|$)/i.test(src), titulo = g('titulo') || g('title'), nombre = g('gif-caption'), rol = g('gif-rol'),
          cuadro = g('header-src'), cita = texto('quote'), historia = p('desc') + p('outro');
      var etiqueta = esVideo ? 'button' : 'figure';

      this.attachShadow({ mode: 'open' }).innerHTML = '<style>' + CSS + '</style><div class="pared">' +
        (cuadro ? '<div class="cuadro">' + LAMPARA + '<div class="marco"><img loading="lazy" decoding="async" src="' + esc(cuadro) + '" alt="' + esc(g('header-alt') || titulo) + '"></div><div class="luz"></div>' +
          (g('badge') ? '<span class="plaquita">' + esc(g('badge')) + '</span>' : '') + '</div>' : '') +
        '<div class="intro">' + (titulo ? '<h2>' + esc(titulo) + '</h2>' : '') + p('lead', 'lead') + '</div>' +
        (src ? '<' + etiqueta + ' class="retrato"' + (esVideo ? ' type="button" aria-label="' + esc('Ver de nuevo el retrato' + (nombre ? ' de ' + nombre : '')) + '"' : '') + '><span class="marco">' +
          (esVideo ? '<video data-src="' + esc(src) + '"' + (g('gif-poster') ? ' poster="' + esc(g('gif-poster')) + '"' : '') + (this.hasAttribute('gif-loop') ? ' loop' : '') + ' muted playsinline preload="none"></video>'
            : '<img loading="lazy" decoding="async" src="' + esc(src) + '" alt="' + esc(nombre) + '">') + '</span>' +
          (nombre ? '<span class="nombre">' + esc(nombre) + '</span>' : '') + (rol ? '<span class="rol">' + esc(rol) + '</span>' : '') + '</' + etiqueta + '>' : '') +
        (historia ? '<div class="historia">' + historia + '</div>' : '') +
        (cita ? '<blockquote class="cita">' + cita + '</blockquote>' : '') + '</div>';

      var hayIO = 'IntersectionObserver' in window, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
      var caja = this.shadowRoot.querySelector('.cuadro');
      if (caja && hayIO && !quieto) {
        caja.classList.add('apagada');
        new IntersectionObserver(function (e, io) {
          if (!e[0].isIntersecting) return;
          io.disconnect(); caja.classList.remove('apagada');
        }, { rootMargin: '0px 0px -40% 0px' }).observe(caja);
      }

      var v = this.shadowRoot.querySelector('video');
      if (!v) return;
      var correr = function () {
        if (!v.getAttribute('src')) v.src = v.dataset.src;    // se baja recién cuando está en pantalla
        v.muted = true; v.play().catch(function () {});
      };
      this.shadowRoot.querySelector('.retrato').addEventListener('click', function () { if (v.src) v.currentTime = 0; correr(); });
      if (quieto) return;
      if (!hayIO) { correr(); return; }
      new IntersectionObserver(function (es) {
        if (!es[es.length - 1].isIntersecting) v.pause(); else if (!v.ended) correr();
      }, { threshold: .4 }).observe(v);
    }
  });
})();
