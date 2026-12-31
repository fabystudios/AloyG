/*! <aviso-cartel> — Cartel con un mensaje y el botón "Entendido". Vanilla JS, Shadow DOM, sin dependencias.
 *
 *  1) Manejado desde panel-menu.html (solapa Cartel):
 *       <script src="components/aviso-cartel.js?v=4" defer></script>
 *       <aviso-cartel panel imagen="img/aloy-retrato.webp"></aviso-cartel>
 *     Lee Firestore, documento config/cartel:
 *       { activo, titulo, mensaje, imagen, posicion, desde, hasta, version }
 *     imagen: vacía = la del atributo · "no" = sin imagen · data:image/… = la que se subió desde el panel
 *
 *  2) Escrito a mano en la página:
 *       <aviso-cartel mensaje="El domingo la misa de 11 será en el patio." posicion="centro"></aviso-cartel>
 *
 *  Atributos:
 *    panel      Toma todo de Firestore. Si el panel nunca se usó, valen los demás atributos.
 *    titulo     Opcional, va destacado arriba del mensaje.
 *    imagen     Opcional, foto redonda. Se descarga solo si el cartel se muestra.
 *    mensaje    Texto. Vacío o ausente: no se muestra nada.
 *    posicion   abajo (por defecto) | arriba | centro | abajo-izquierda | abajo-derecha
 *               En celular las dos esquinas ocupan el ancho, como "abajo".
 *    desde / hasta   AAAA-MM-DD, primer y último día en que se muestra. Los dos son opcionales.
 *    siempre    Lo muestra en cada visita, aunque ya hayan tocado "Entendido".
 *
 *  Cada persona lo ve hasta que toca "Entendido". Si cambia el mensaje, vuelve a salirles a todos.
 */
(function () {
  'use strict';
  if (customElements.get('aviso-cartel')) return;

  var URL_CONFIG = 'https://firestore.googleapis.com/v1/projects/aloy-726/databases/(default)/documents/config/cartel';
  var CLAVE = 'aviso_cartel_leido';
  var POSICIONES = ['abajo', 'arriba', 'centro', 'abajo-izquierda', 'abajo-derecha'];

  function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) { /* modo privado */ } }
  function hoy() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  // null = el panel nunca se usó. Si no hay conexión, no se muestra nada: la página sigue igual.
  function pedir() {
    var corte = new AbortController(), reloj = setTimeout(function () { corte.abort(); }, 6000);
    return fetch(URL_CONFIG, { cache: 'no-store', signal: corte.signal }).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json().then(function (doc) {
        var f = doc.fields || {}, o = {};
        Object.keys(f).forEach(function (k) { o[k] = 'booleanValue' in f[k] ? f[k].booleanValue : f[k].stringValue; });
        return o;
      });
    }).catch(function (e) {
      console.warn('[aviso-cartel] no se pudo leer el cartel:', e.message);
      return {};
    }).then(function (o) { clearTimeout(reloj); return o; });
  }

  class AvisoCartel extends HTMLElement {
    static get observedAttributes() { return ['mensaje', 'titulo', 'imagen', 'posicion', 'desde', 'hasta', 'siempre']; }

    constructor() {
      super();
      var r = this.attachShadow({ mode: 'open' });
      r.innerHTML =
        '<style>' +
        '[hidden]{display:none!important}*{box-sizing:border-box}' +
        '#fondo{position:fixed;inset:0;z-index:5000;display:flex;padding:12px;pointer-events:none;align-items:flex-end;justify-content:center}' +
        '#fondo[data-pos=arriba]{align-items:flex-start;padding-top:var(--arriba,12px)}' +
        '#fondo[data-pos=centro]{align-items:center;padding:20px;pointer-events:auto;background:rgba(6,18,44,.66)}' +
        // Franja (arriba, abajo y esquinas): azul con filete dorado
        'section{pointer-events:auto;width:100%;max-width:680px;max-height:100%;overflow:auto;display:grid;grid-template-columns:auto 1fr;gap:6px 14px;align-items:center;' +
        'padding:16px;border-radius:20px;background:linear-gradient(160deg,#1259b0,#0a2f70 70%);color:#fff;border:2px solid #f0bd45;box-shadow:0 14px 36px rgba(4,18,52,.45);' +
        'font:400 15px/1.5 Poppins,Arial,sans-serif;text-align:left;animation:entra .38s cubic-bezier(.2,.8,.3,1)}' +
        'img{width:60px;height:60px;border-radius:50%;object-fit:cover;border:3px solid #f0bd45;display:block;align-self:start}' +
        '#cuerpo{grid-column:2;min-width:0}img[hidden]+#cuerpo{grid-column:1/-1}' +
        'h2{margin:0 0 2px;font-size:18px;font-weight:600;line-height:1.25;text-wrap:balance;overflow-wrap:anywhere}' +
        'p{margin:0;white-space:pre-line;overflow-wrap:anywhere}' +
        'button{grid-column:1/-1;justify-self:stretch;margin-top:8px;font:600 15px/1.2 Poppins,Arial,sans-serif;min-height:46px;padding:8px 24px;border-radius:12px;border:0;background:#f5b92e;color:#0a2f70;cursor:pointer}' +
        'button:hover{background:#ffcb52}button:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 7px #0a2f70}' +
        // Centro: tarjeta blanca con cabecera azul en arco y la imagen montada sobre el borde
        '[data-pos=centro] section{position:relative;display:block;max-width:420px;padding:36px 28px 28px;background:#fff;color:#1c2b47;border:0;border-radius:26px;text-align:center;font-size:17px;box-shadow:0 24px 70px rgba(3,12,36,.55)}' +
        '[data-pos=centro] section.con-img{padding-top:152px}' +
        '[data-pos=centro] section.con-img::before{content:"";position:absolute;left:-12%;right:-12%;top:-72px;height:172px;border-radius:0 0 50% 50%/0 0 46% 46%;background:linear-gradient(160deg,#1a6bc9,#0a2f70);border-bottom:5px solid #f0bd45}' +
        '[data-pos=centro] section{overflow:hidden auto}' +
        '[data-pos=centro] img{position:absolute;top:24px;left:50%;margin-left:-57px;width:114px;height:114px;border-width:5px;background:#fff}' +
        '[data-pos=centro] h2{font-size:25px;line-height:1.2;color:#0a3f8f;margin-bottom:8px}' +
        '[data-pos=centro] button{margin-top:24px;width:100%;min-height:52px;font-size:17px}' +
        '[data-pos=centro] button:focus-visible{outline-color:#0a3f8f;box-shadow:none}' +
        '@media(min-width:769px){#fondo[data-pos|=abajo]{padding:20px}' +
        '#fondo[data-pos=abajo] section,#fondo[data-pos=arriba] section{grid-template-columns:auto 1fr auto;padding:16px 20px}' +
        '#fondo[data-pos=abajo] button,#fondo[data-pos=arriba] button{grid-column:3;margin:0 0 0 8px}' +
        '#fondo[data-pos=abajo] img[hidden]+#cuerpo,#fondo[data-pos=arriba] img[hidden]+#cuerpo{grid-column:1/3}' +
        '#fondo[data-pos=abajo-izquierda]{justify-content:flex-start}#fondo[data-pos=abajo-derecha]{justify-content:flex-end}' +
        '[data-pos=abajo-izquierda] section,[data-pos=abajo-derecha] section{max-width:370px}}' +
        '@keyframes entra{from{opacity:0;transform:translateY(18px) scale(.98)}}' +
        '@media(prefers-reduced-motion:reduce){section{animation:none}}' +
        '</style>' +
        '<div id="fondo" hidden><section role="region" aria-label="Aviso"><img alt="" hidden><div id="cuerpo"><h2 id="titulo"></h2><p id="texto"></p></div><button type="button">Entendido</button></section></div>';
      this._fondo = r.querySelector('#fondo');
      this._texto = r.querySelector('p');
      this._boton = r.querySelector('button');
      this._titulo = r.querySelector('h2');
      this._img = r.querySelector('img');
      this._img.onerror = () => this._foto(false);
      this._boton.onclick = () => this._cerrar();
      r.addEventListener('keydown', e => { if (e.key === 'Escape') this._cerrar(); });
    }

    connectedCallback() {
      if (!this.hasAttribute('panel')) return this._pintar();
      pedir().then(o => { this._remoto = o; this._pintar(); });
    }
    attributeChangedCallback() {
      if (this.isConnected && (!this.hasAttribute('panel') || this._remoto === null)) this._pintar();
    }

    // Muestra un cartel de prueba, sin mirar fechas ni recordar el "Entendido". Lo usa el panel.
    probar(datos) { this._leido = null; this._mostrar(datos); }

    _cerrar() {
      if (this._leido) guardar(this._leido);
      this._fondo.hidden = true;
      if (this._volver && this._volver.focus) this._volver.focus();
      this._volver = null;
    }

    _pintar() {
      var a = n => this.getAttribute(n), o = this._remoto || { activo: true, titulo: a('titulo'), mensaje: a('mensaje'), posicion: a('posicion'), desde: a('desde'), hasta: a('hasta') };
      var m = (o.mensaje || '').trim(), h = hoy();
      this._leido = m + (o.version ? '|' + o.version : '');
      var ver = o.activo && m && !(o.desde && h < o.desde) && !(o.hasta && h > o.hasta) && (this.hasAttribute('siempre') || leer() !== this._leido);
      if (ver) this._mostrar(o); else this._fondo.hidden = true;
    }

    _foto(si) {
      this._img.hidden = !si;
      this._fondo.firstChild.classList.toggle('con-img', si);
    }

    _mostrar(datos) {
      var posicion = datos.posicion, titulo = (datos.titulo || '').trim(), imagen = datos.imagen;
      if (imagen === 'no') imagen = '';
      else if (!/^data:image\/(webp|jpeg|png);base64,/.test(imagen || '')) imagen = this.getAttribute('imagen');
      var pos = POSICIONES.indexOf(posicion) < 0 ? 'abajo' : posicion, sec = this._fondo.firstChild;
      this._texto.textContent = datos.mensaje.trim();      // como texto, no como HTML
      this._titulo.textContent = titulo; this._titulo.hidden = !titulo;
      this._foto(!!imagen);
      if (imagen) this._img.src = imagen;                  // recién acá se descarga
      this._fondo.dataset.pos = pos;
      // Arriba: debajo del menú si está a la vista, para no taparlo
      var nav = document.querySelector('nav.navbar'), y = nav ? nav.getBoundingClientRect().bottom : 0;
      this._fondo.style.setProperty('--arriba', (y > 0 && y < innerHeight * .4 ? y + 10 : 12) + 'px');
      this._fondo.hidden = false;
      // En el centro tapa la página: es un diálogo y el teclado va al botón
      sec.setAttribute('role', pos === 'centro' ? 'alertdialog' : 'region');
      if (pos === 'centro') {
        sec.setAttribute('aria-modal', 'true'); sec.setAttribute('aria-describedby', 'cuerpo');
        this._volver = document.activeElement; this._boton.focus({ preventScroll: true });
      } else { sec.removeAttribute('aria-modal'); sec.removeAttribute('aria-describedby'); }
    }
  }
  customElements.define('aviso-cartel', AvisoCartel);
})();
