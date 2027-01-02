/*! <colegio-libro> — presentación en forma de libro que se abre al llegar (vanilla JS, Shadow DOM)
 *
 *  <colegio-libro escudo="./img/escudo-opt.webp" foto="./img/colegio-opt.webp" foto-alt="..." foco="100% 0"
 *                 tapa="Colegio San Francisco de Asís" lema="La Parroquia educando...">
 *    <h2 slot="titulo">…</h2>  <h3 slot="subtitulo">…</h3>
 *    <p>…</p>  <ul><li>…</li></ul>
 *    <a slot="accion" href="...">Visitar el sitio</a>
 *  </colegio-libro>
 *
 *  animacion="off" → el libro aparece ya abierto. También si el visitante pidió menos movimiento.
 */
(function () {
  'use strict';
  if (customElements.get('colegio-libro')) return;

  var CSS = `
  :host{--bordo:#8f3336;--bordo-2:#5a1a1f;--oro:#d4af37;--papel:#fffaf0;--tinta:#3a2224;
    display:block;max-width:1120px;margin-inline:auto!important;font-family:Poppins,Arial,sans-serif;color:var(--tinta);text-align:left;container-type:inline-size}
  :host([hidden]){display:none}
  *{box-sizing:border-box}
  .escena{perspective:2200px;padding:6px 0 46px}
  .libro{position:relative;display:grid;grid-template-columns:1fr 1fr;transform-style:preserve-3d;transition:transform 1.5s cubic-bezier(.45,.05,.25,1)}
  .libro::after{content:"";position:absolute;z-index:-1;left:3%;right:3%;bottom:-16px;height:34px;border-radius:50%;background:rgba(60,15,20,.45);filter:blur(16px);transition:left 1.5s cubic-bezier(.45,.05,.25,1)}
  /* cada mitad = tapa dura (borde bordó) + papel */
  .mitad{position:relative;min-width:0;background:linear-gradient(145deg,var(--bordo),var(--bordo-2));box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
  .izq,.dorso{padding:12px 0 12px 12px;border-radius:14px 0 0 14px}
  .der{padding:12px 12px 12px 0;border-radius:0 14px 14px 0}
  .hoja{height:100%;padding:34px 34px 30px;background:var(--papel);display:flex;flex-direction:column}
  .izq .hoja,.dorso .hoja{border-radius:6px 0 0 6px;justify-content:center;gap:24px;
    background:linear-gradient(to left,rgba(90,50,30,.34),rgba(90,50,30,.08) 7%,transparent 18%),var(--papel);
    box-shadow:-2px 0 0 #e9dcc3,-4px 0 0 #fffaf0,-5px 0 0 #dccaa9}
  .der .hoja{border-radius:0 6px 6px 0;justify-content:center;gap:14px;
    background:linear-gradient(to right,rgba(90,50,30,.34),rgba(90,50,30,.08) 7%,transparent 18%),var(--papel);
    box-shadow:2px 0 0 #e9dcc3,4px 0 0 #fffaf0,5px 0 0 #dccaa9}
  .lamina{aspect-ratio:4/3;overflow:hidden;border:6px solid #fff;outline:1px solid #d9c49a;box-shadow:0 8px 18px rgba(70,35,20,.28)}
  .lamina img{display:block;width:100%;height:100%;object-fit:cover;transform:scale(1.05);transform-origin:100% 0}
  .lema{margin:0;text-align:center;font:600 clamp(1.15rem,2.2cqw,1.45rem)/1.4 "Playfair Display",Georgia,serif;color:var(--bordo);text-wrap:balance}
  .escudo{display:block;width:66px;height:auto}
  ::slotted([slot="titulo"]){margin:0!important;color:var(--bordo)!important;text-align:left!important;text-transform:none!important;
    font:600 clamp(1.8rem,3.5cqw,2.45rem)/1.15 "Playfair Display",Georgia,serif!important;text-wrap:balance}
  ::slotted([slot="subtitulo"]){margin:0!important;color:var(--tinta)!important;text-align:left!important;text-transform:none!important;font:600 1.12rem/1.35 Poppins,Arial,sans-serif!important}
  ::slotted(p){margin:0!important;color:var(--tinta)!important;font-size:1rem!important;line-height:1.6!important}
  ::slotted(ul){margin:0!important;padding:0 0 0 1.2em!important;list-style:disc!important;color:var(--tinta)!important;line-height:1.9!important}
  ::slotted([slot="accion"]){align-self:flex-start;display:inline-flex!important;align-items:center;justify-content:center;min-height:50px;margin-top:6px!important;padding:12px 28px!important;
    border-radius:999px;background:linear-gradient(180deg,#a8474a,#7d272c)!important;color:#fff!important;font-weight:600!important;font-size:1rem!important;text-decoration:none!important;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 16px -4px rgba(90,26,31,.6);transition:filter .2s}
  ::slotted([slot="accion"]:hover){filter:brightness(1.15)}
  ::slotted([slot="accion"]:focus-visible){outline:3px solid var(--oro)!important;outline-offset:3px}
  .senalador{position:absolute;right:54px;bottom:-34px;width:26px;height:48px;background:linear-gradient(90deg,#b8901f,#f0d074 45%,#c59d2c);
    clip-path:polygon(0 0,100% 0,100% 100%,50% 76%,0 100%)}

  /* la tapa que gira: frente = tapa bordó, dorso = página izquierda */
  .tapa{position:absolute;z-index:3;top:0;bottom:0;left:50%;width:50%;transform-origin:0 50%;transform-style:preserve-3d;transition:transform 1.5s cubic-bezier(.45,.05,.25,1);display:none;cursor:pointer}
  .frente,.dorso{position:absolute;inset:0;-webkit-backface-visibility:hidden;backface-visibility:hidden}
  .dorso{transform:rotateY(180deg)}
  .frente{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:40px;border-radius:4px 14px 14px 4px;text-align:center;
    background:linear-gradient(90deg,rgba(0,0,0,.38),rgba(255,255,255,.12) 4%,rgba(0,0,0,.16) 7%,transparent 12%),linear-gradient(145deg,var(--bordo),var(--bordo-2))}
  .frente::before{content:"";position:absolute;inset:18px 18px 18px 40px;border:2px solid var(--oro);border-radius:6px;opacity:.85}
  .frente img{width:min(36%,150px);height:auto;filter:drop-shadow(0 6px 10px rgba(0,0,0,.4))}
  .frente span{max-width:12em;font:600 clamp(1.6rem,3.6cqw,2.4rem)/1.2 "Playfair Display",Georgia,serif;color:#f6dd94;text-wrap:balance}
  .cerrado .tapa,.abriendo .tapa{display:block}
  .cerrado .izq,.abriendo .izq{visibility:hidden}
  .cerrado.libro{transform:translateX(-25%)}
  .cerrado.libro::after{left:53%}
  .abriendo .tapa{transform:rotateY(-180deg)}

  @container (max-width:760px){
    .libro{grid-template-columns:1fr}
    .mitad{background:var(--bordo)}
    .izq{padding:10px 10px 0;border-radius:14px 14px 0 0}
    .der{padding:0 10px 10px;border-radius:0 0 14px 14px}
    .izq .hoja{padding:18px 18px 22px;border-radius:6px 6px 0 0;background:var(--papel);box-shadow:none;gap:18px}
    .der .hoja{padding:4px 22px 28px;border-radius:0 0 6px 6px;background:var(--papel);box-shadow:none}
    .lema{padding-bottom:20px;border-bottom:1px solid #d9c49a}
    .cerrado .izq,.abriendo .izq{visibility:visible}
    .cerrado.libro{transform:none}.cerrado.libro::after{left:3%}
    .tapa{left:0;width:100%;transition:transform 1.3s cubic-bezier(.45,.05,.25,1),opacity .4s ease .75s}
    .abriendo .tapa{transform:rotateY(-115deg);opacity:0}
    .dorso{display:none}
    .frente{justify-content:flex-start;padding-top:84px}
    ::slotted([slot="accion"]){align-self:stretch}
  }
  @media print{.tapa{display:none!important}.izq{visibility:visible!important}.libro{transform:none!important}}`;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  customElements.define('colegio-libro', class extends HTMLElement {
    constructor() { super(); this.attachShadow({ mode: 'open' }); }
    connectedCallback() {
      if (this._listo) return;
      this._listo = true;
      var g = this.getAttribute.bind(this), escudo = g('escudo'), foto = g('foto'), lema = g('lema'), tapa = g('tapa');
      var hoja = function (alt) {
        return '<div class="hoja">' + (foto ? '<div class="lamina"><img decoding="async" loading="lazy" src="' + esc(foto) + '" alt="' + esc(alt) + '" style="object-position:' + esc(g('foco') || 'center') + '"></div>' : '') +
          (lema ? '<p class="lema">' + esc(lema) + '</p>' : '') + '</div>';
      };
      var img = function (c) { return escudo ? '<img' + c + ' decoding="async" loading="lazy" src="' + esc(escudo) + '" alt="">' : ''; };
      this.shadowRoot.innerHTML = '<style>' + CSS + '</style><div class="escena"><div class="libro">' +
        '<div class="mitad izq">' + hoja(g('foto-alt') || '') + '</div>' +
        '<div class="mitad der"><span class="senalador"></span><div class="hoja">' + img(' class="escudo"') +
        '<slot name="titulo"></slot><slot name="subtitulo"></slot><slot></slot><slot name="accion"></slot></div></div>' +
        '<div class="tapa" aria-hidden="true"><div class="frente">' + img('') + (tapa ? '<span>' + esc(tapa) + '</span>' : '') + '</div>' +
        '<div class="mitad dorso">' + hoja('') + '</div></div></div></div>';

      var libro = this.shadowRoot.querySelector('.libro');
      if (g('animacion') === 'off' || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      libro.classList.add('cerrado');
      var io, abierto = false, abrir = function () {
        if (abierto) return;
        abierto = true; io.disconnect();
        libro.classList.add('abriendo'); libro.classList.remove('cerrado');
        setTimeout(function () { libro.classList.remove('abriendo'); }, 1600);   // queda la página plana, nítida
      };
      // Se abre cuando el libro ya entró bien en pantalla; un toque en la tapa o llegar con el teclado también lo abre
      io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) setTimeout(abrir, 350); }, { rootMargin: '0px 0px -45% 0px' });
      io.observe(libro);
      this.shadowRoot.querySelector('.tapa').addEventListener('click', abrir);
      this.addEventListener('focusin', abrir);
    }
  });
})();
