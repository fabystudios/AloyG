/*! <catequesis-card> — tarjeta de catequesis (vanilla JS, Shadow DOM)
 *
 *  <catequesis-card tema="cielo" imagen="./img/foto.webp" imagen-alt="..." foco="center"
 *                   dia="Sábados" hora="15 hs">
 *    <h3 slot="titulo">Confirmación y Primera Comunión</h3>
 *    <p>Texto opcional.</p>
 *    <a slot="accion" href="...">Consultar</a>
 *  </catequesis-card>
 *
 *  tema: cielo (azul, default) | madera (nogal) | bordo.   Lo que no se pasa, no se muestra.
 */
(function () {
  'use strict';
  if (customElements.get('catequesis-card')) return;

  var CSS = `
  :host{--a:#1b6fd0;--b:#0b3d91;--sombra:11,45,110;display:block;height:100%;font-family:Poppins,Arial,sans-serif;color:#fff}
  :host([hidden]){display:none}
  :host([tema="madera"]){--a:#7a4a22;--b:#3b2110;--sombra:59,33,16}
  :host([tema="bordo"]){--a:#9a3b3f;--b:#5e1c22;--sombra:94,28,34}
  *{box-sizing:border-box}
  .card{height:100%;display:flex;flex-direction:column;overflow:hidden;border-radius:22px;
    background:linear-gradient(165deg,var(--a),var(--b) 78%);border:2px solid #d4af37;
    box-shadow:0 22px 38px -18px rgba(var(--sombra),.75),0 4px 10px rgba(var(--sombra),.22);
    transition:transform .35s ease,box-shadow .35s ease}
  .foto{aspect-ratio:4/3;overflow:hidden;border-bottom:2px solid #d4af37;background:var(--b)}
  .foto img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .9s cubic-bezier(.2,.7,.2,1)}
  .texto{flex:1;display:flex;flex-direction:column;gap:12px;padding:24px 26px 26px;text-align:left}
  ::slotted([slot="titulo"]){margin:0!important;color:#fff!important;text-align:left!important;text-transform:none!important;
    font:700 clamp(1.35rem,2.3vw,1.75rem)/1.2 Poppins,Arial,sans-serif!important;text-wrap:balance}
  ::slotted(p){margin:0!important;color:#fff!important;font-size:1.05rem!important;line-height:1.5!important}
  .pie{margin-top:auto;padding-top:8px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px}
  .cuando{display:flex;flex-direction:column;line-height:1.1;color:#ffe08a}
  .dia{font-size:1.05rem;font-weight:600}
  .hora{font-size:2.3rem;font-weight:700}
  ::slotted([slot="accion"]){display:inline-flex!important;align-items:center;justify-content:center;min-height:48px;padding:10px 24px!important;
    border-radius:999px;background:#ffd45e!important;color:#2b1a00!important;font-weight:700!important;font-size:1rem!important;text-decoration:none!important;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 6px 14px rgba(0,0,0,.28);transition:background-color .2s}
  ::slotted([slot="accion"]:hover){background:#ffe391!important}
  ::slotted([slot="accion"]:focus-visible){outline:3px solid #fff!important;outline-offset:3px}
  @media (hover:hover){.card:hover{transform:translateY(-6px);box-shadow:0 32px 48px -18px rgba(var(--sombra),.85),0 6px 14px rgba(var(--sombra),.28)}
    .card:hover .foto img{transform:scale(1.05)}}
  @media (max-width:768px){.texto{padding:20px 20px 22px}::slotted([slot="accion"]){width:100%}}
  @media (prefers-reduced-motion:reduce){.card,.foto img{transition:none}.card:hover,.card:hover .foto img{transform:none}}`;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  customElements.define('catequesis-card', class extends HTMLElement {
    static get observedAttributes() { return ['imagen', 'imagen-alt', 'foco', 'dia', 'hora']; }
    constructor() { super(); this.attachShadow({ mode: 'open' }); }
    connectedCallback() { this._render(); }
    attributeChangedCallback() { if (this.isConnected) this._render(); }
    _render() {
      var g = this.getAttribute.bind(this), img = g('imagen'), dia = g('dia'), hora = g('hora');
      this.shadowRoot.innerHTML = '<style>' + CSS + '</style><article class="card">' +
        (img ? '<div class="foto"><img loading="lazy" decoding="async" src="' + esc(img) + '" alt="' + esc(g('imagen-alt') || '') +
          '" style="object-position:' + esc(g('foco') || 'center') + '"></div>' : '') +
        '<div class="texto"><slot name="titulo"></slot><slot></slot><div class="pie">' +
        (dia || hora ? '<div class="cuando">' + (dia ? '<span class="dia">' + esc(dia) + '</span>' : '') +
          (hora ? '<span class="hora">' + esc(hora) + '</span>' : '') + '</div>' : '') +
        '<slot name="accion"></slot></div></div></article>';
    }
  });
})();
