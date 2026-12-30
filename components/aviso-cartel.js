/*! <aviso-cartel> — Cartel al pie de la pantalla con un mensaje y el botón "Entendido".
 *  Vanilla JS, Shadow DOM, sin dependencias.
 *
 *  Uso:
 *    <script src="components/aviso-cartel.js?v=1" defer></script>
 *    <aviso-cartel mensaje="El domingo la misa de 11 será en el patio."></aviso-cartel>
 *
 *  Atributos:
 *    mensaje   Texto del cartel. Vacío o ausente: no se muestra nada.
 *    hasta     Opcional, AAAA-MM-DD. Último día en que se muestra. Ej: hasta="2027-01-06"
 *    siempre   Opcional, sin valor. Lo muestra en cada visita, aunque ya hayan tocado "Entendido".
 *
 *  Cada persona lo ve hasta que toca "Entendido". Si cambia el mensaje, vuelve a salirles a todos.
 *
 *  Desde JavaScript:
 *    document.querySelector('aviso-cartel').setAttribute('mensaje', 'Texto nuevo');
 */
(function () {
  'use strict';
  if (customElements.get('aviso-cartel')) return;

  var CLAVE = 'aviso_cartel_leido';
  function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) { /* modo privado */ } }
  function hoy() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  class AvisoCartel extends HTMLElement {
    static get observedAttributes() { return ['mensaje', 'hasta', 'siempre']; }

    constructor() {
      super();
      var r = this.attachShadow({ mode: 'open' });
      r.innerHTML =
        '<style>' +
        'section{position:fixed;left:12px;right:12px;bottom:12px;z-index:5000;max-width:560px;margin:0 auto;box-sizing:border-box;' +
        'padding:14px 16px;border-radius:14px;background:#0b2f6b;color:#fff;border:1px solid #d9b65a;box-shadow:0 8px 26px rgba(0,0,0,.35);' +
        'font:400 15px/1.45 Poppins,Arial,sans-serif;text-align:left}' +
        '[hidden]{display:none}p{margin:0 0 12px;white-space:pre-line;overflow-wrap:anywhere}' +
        'button{font:inherit;font-weight:500;min-height:44px;padding:6px 20px;border-radius:10px;border:1px solid #fff;background:#fff;color:#0b2f6b;cursor:pointer}' +
        'button:focus-visible{outline:3px solid #f2b632;outline-offset:2px}' +
        '</style>' +
        '<section role="region" aria-label="Aviso" hidden><p></p><button type="button">Entendido</button></section>';
      this._caja = r.querySelector('section');
      this._texto = r.querySelector('p');
      r.querySelector('button').onclick = () => {
        guardar(this._mensaje());
        this._caja.hidden = true;
      };
    }

    connectedCallback() { this._pintar(); }
    attributeChangedCallback() { if (this.isConnected) this._pintar(); }

    _mensaje() { return (this.getAttribute('mensaje') || '').trim(); }

    _pintar() {
      var m = this._mensaje(), hasta = this.getAttribute('hasta');
      var ver = !!m && !(hasta && hasta < hoy()) && (this.hasAttribute('siempre') || leer() !== m);
      this._texto.textContent = m;      // como texto, no como HTML
      this._caja.hidden = !ver;
    }
  }
  customElements.define('aviso-cartel', AvisoCartel);
})();
