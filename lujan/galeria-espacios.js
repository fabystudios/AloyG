/* =========================================================
   <galeria-espacios>  –  galería por espacios + visor propio
   Vanilla JS, Shadow DOM, sin librerías.

   USO: cada foto es un <a> dentro del componente.

   <galeria-espacios inicial="9">
     <a href="img/galeria/1a.webp"            foto grande (visor)
        data-espacio="Parque y jardín"        botón/filtro al que pertenece
        data-destacada                        (opcional) sale en la vista inicial
        data-portada>                         (opcional) foto del botón del espacio
       <img src="img/galeria/1a-800.webp"     miniatura (puede ser la misma foto)
            width="1599" height="899"         medidas de la foto GRANDE
            alt="Texto que se ve como epígrafe" loading="lazy">
     </a>
   </galeria-espacios>

   - Los espacios salen solos de data-espacio, en el orden en que aparecen.
   - inicial = cuántas fotos se ven en "Toda la casa" antes de "Ver todas".
   - Colores: --ge-oro, --ge-texto, --ge-fondo-visor (variables CSS).
   - Sin JavaScript los enlaces siguen abriendo cada foto.
   ========================================================= */
(() => {
  if (customElements.get('galeria-espacios')) return;

  const TODAS = 'Toda la casa';
  const GAP = 10;

  const CSS = `
  :host { display:block; --_oro:var(--ge-oro,#f2d676); --_tx:var(--ge-texto,#f6f1dc); color:var(--_tx); }
  * { box-sizing:border-box; }
  button { font:inherit; color:inherit; cursor:pointer; }
  button:focus-visible { outline:3px solid #fff6c8; outline-offset:3px; }

  /* ---- Espacios (filtros con foto) ---- */
  .espacios { display:grid; grid-auto-flow:column; grid-auto-columns:minmax(0,1fr); gap:12px; margin-bottom:22px; }
  .esp { position:relative; height:118px; padding:0; border:0; border-radius:14px; overflow:hidden; background:#0a3a1b; text-align:left;
         box-shadow:0 0 0 1px rgba(243,220,143,.35), 0 8px 16px rgba(0,0,0,.35); transition:box-shadow .2s, transform .2s; }
  .esp img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:transform .5s cubic-bezier(.2,.7,.2,1); }
  .esp::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg,rgba(4,26,12,.05) 20%,rgba(4,26,12,.88) 100%); }
  .esp span { position:absolute; z-index:1; left:12px; right:12px; bottom:10px; font-weight:700; font-size:.95rem; line-height:1.2; color:#fff; text-shadow:0 1px 3px rgba(0,0,0,.8); }
  .esp small { display:block; margin-top:2px; font-weight:400; font-size:.8rem; color:#f3e6b4; }
  .esp:hover img { transform:scale(1.06); }
  .esp[aria-pressed="true"] { box-shadow:0 0 0 3px var(--_oro), 0 10px 20px rgba(0,0,0,.45); }

  /* ---- Mosaico: filas completas, ninguna foto recortada ---- */
  .mosaico { position:relative; }
  .foto { position:absolute; padding:0; border:0; border-radius:10px; overflow:hidden; background:#0a3a1b; animation:entra .45s ease both; }
  .foto img { display:block; width:100%; height:100%; object-fit:cover; transition:transform .6s cubic-bezier(.2,.7,.2,1); }
  .foto span { position:absolute; inset:auto 0 0 0; padding:28px 14px 10px; text-align:left; font-size:.92rem; line-height:1.3; color:#fff;
               background:linear-gradient(transparent,rgba(4,26,12,.85)); opacity:0; transition:opacity .25s; }
  .foto:hover img { transform:scale(1.03); }
  .foto:hover span, .foto:focus-visible span { opacity:1; }
  @keyframes entra { from { opacity:0; } }

  .pie { display:flex; justify-content:center; margin-top:24px; }
  .mas { min-height:48px; padding:.55rem 1.8rem; border-radius:999px; border:1px solid rgba(255,255,255,.28); font-family:'Poppins','Roboto',Arial,sans-serif; font-weight:500; font-size:1rem; letter-spacing:.015em; color:#fff;
         background:linear-gradient(145deg,rgba(255,255,255,.22),rgba(255,255,255,.05) 45%,rgba(2,28,12,.2)); text-shadow:0 1px 1px rgba(2,28,12,.55);
         position:relative; isolation:isolate;
         box-shadow:0 2px 0 #1d6a37, 0 4px 1px #03200d, 0 9px 12px rgba(0,0,0,.45), inset 0 2px 1px rgba(255,255,255,.55), inset 0 -6px 8px -2px rgba(2,28,12,.35), inset 0 8px 12px -4px rgba(255,255,255,.25); transition:background .35s, color .3s, border-color .35s, transform .3s, box-shadow .35s; }
  .mas:hover { color:#0f5226; border-color:rgba(212,175,55,.95); background:linear-gradient(145deg,#fff,#eef7ea 60%,#d3e8cf); text-shadow:none; transform:translateY(-2px);
         box-shadow:0 2px 0 #d9b34a, 0 4px 1px #8a6212, 0 13px 16px rgba(0,0,0,.45), 0 0 14px 1px rgba(242,214,118,.5), inset 0 2px 1px #fff, inset 0 -6px 8px -2px rgba(2,28,12,.18); }
  .mas::after { content:""; position:absolute; z-index:-1; top:3px; left:10px; right:10px; height:42%; border-radius:999px 999px 60% 60% / 999px 999px 40% 40%; background:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.02)); }
  .mas:active { transform:translateY(4px); color:#fff; background:linear-gradient(145deg,#0c4a20,#1a7c38); box-shadow:inset 4px 4px 9px rgba(2,28,12,.6); }
  [hidden] { display:none !important; }

  /* ---- Visor ---- */
  dialog { width:100vw; height:100vh; height:100dvh; max-width:none; max-height:none; margin:0; padding:0; border:0; color:#fff; background:var(--ge-fondo-visor,#04160b); overflow:hidden; }
  dialog[open] { display:grid; grid-template:auto minmax(0,1fr) auto / minmax(0,1fr); animation:entra .2s ease; }
  .barra { display:flex; align-items:center; gap:10px; padding:10px 14px; }
  .barra p { flex:1; min-width:0; margin:0; font-size:1rem; line-height:1.3; }
  .barra p small { display:block; font-size:.85rem; color:#d9cfa3; font-variant-numeric:tabular-nums; }
  .ico { flex:none; display:grid; place-items:center; width:46px; height:46px; padding:0; border-radius:50%; border:1px solid rgba(243,220,143,.55); background:rgba(10,58,27,.85); color:var(--_oro); }
  .ico:hover { background:#146b2f; }
  .ico svg { width:22px; height:22px; fill:none; stroke:currentColor; stroke-width:2.4; stroke-linecap:round; stroke-linejoin:round; }
  .escena { position:relative; min-height:0; }
  .lienzo { height:100%; display:flex; overflow:hidden; touch-action:pan-y pinch-zoom; }
  .lienzo img { margin:auto; max-width:100%; max-height:100%; cursor:zoom-in; user-select:none; -webkit-user-drag:none; }
  .lienzo.zoom { overflow:auto; touch-action:auto; }
  .lienzo.zoom img { flex:none; max-width:none; max-height:none; cursor:zoom-out; }
  .nav { position:absolute; top:50%; translate:0 -50%; z-index:1; }
  .ant { left:14px; } .sig { right:14px; }
  .tira { display:flex; gap:6px; padding:10px 14px; overflow-x:auto; scrollbar-width:thin; scrollbar-color:#8a6212 transparent; }
  .tira button { flex:none; height:58px; padding:0; border:0; border-radius:6px; overflow:hidden; opacity:.5; background:#0a3a1b; transition:opacity .2s; }
  .tira button:first-child { margin-left:auto; } .tira button:last-child { margin-right:auto; }
  .tira img { display:block; height:100%; width:auto; }
  .tira button:hover { opacity:.85; }
  .tira [aria-current="true"] { opacity:1; box-shadow:0 0 0 3px var(--_oro); }
  .tira button:focus-visible { outline-offset:-3px; }

  @media (max-width:768px) {
    .espacios { grid-auto-columns:148px; overflow-x:auto; scroll-snap-type:x proximity; margin-inline:calc(var(--ge-sangria,0px) * -1); padding:4px var(--ge-sangria,4px) 12px; scroll-padding-inline:var(--ge-sangria,4px); scrollbar-width:none; }
    .espacios::-webkit-scrollbar { display:none; }
    .esp { height:104px; scroll-snap-align:start; }
    .tira button { height:46px; }
    .nav { top:auto; bottom:8px; translate:none; }
  }
  @media (hover:none) { .foto span { opacity:1; padding:22px 10px 7px; font-size:.82rem; } }
  @media (prefers-reduced-motion:reduce) { *, *::after { animation:none !important; transition:none !important; } }
  `;

  const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const HTML = `
    <style>${CSS}</style>
    <div class="espacios" role="group" aria-label="Elegir un espacio de la casa"></div>
    <div class="mosaico"></div>
    <div class="pie"><button type="button" class="mas"></button></div>
    <dialog aria-label="Visor de fotos">
      <div class="barra">
        <p aria-live="polite"></p>
        <button type="button" class="ico lupa" aria-label="Ampliar o reducir">${ico('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5M11 8v6M8 11h6')}</button>
        <button type="button" class="ico cerrar" aria-label="Cerrar">${ico('M5 5l14 14M19 5L5 19')}</button>
      </div>
      <div class="escena">
        <button type="button" class="ico nav ant" aria-label="Foto anterior">${ico('M15 4l-8 8 8 8')}</button>
        <div class="lienzo"></div>
        <button type="button" class="ico nav sig" aria-label="Foto siguiente">${ico('M9 4l8 8-8 8')}</button>
      </div>
      <div class="tira"></div>
    </dialog>`;

  /* Reparte las fotos en filas del mismo ancho eligiendo los cortes
     que dejan todas las filas lo más cerca posible de la altura ideal. */
  function filas(ratios, ancho, ideal) {
    const n = ratios.length, costo = [0], corte = [0];
    for (let i = 1; i <= n; i++) {
      costo[i] = Infinity;
      for (let j = i - 1, suma = 0; j >= 0 && i - j <= 6; j--) {
        suma += ratios[j];
        const alto = (ancho - GAP * (i - j - 1)) / suma;
        const c = costo[j] + Math.log(alto / ideal) ** 2;
        if (c < costo[i]) { costo[i] = c; corte[i] = j; }
      }
    }
    const out = [];
    for (let i = n; i > 0; i = corte[i]) out.unshift([corte[i], i]);
    return out;
  }

  class GaleriaEspacios extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) { this._ro.observe(this._mosaico); return; }
      this._fotos = [...this.querySelectorAll('a')].map(a => {
        const img = a.querySelector('img');
        const w = +img.getAttribute('width') || 1600, h = +img.getAttribute('height') || 900;
        return { full: a.getAttribute('href'), mini: img.getAttribute('src'), alt: img.alt, w, h, r: w / h,
                 espacio: a.dataset.espacio || TODAS, destacada: 'destacada' in a.dataset, portada: 'portada' in a.dataset };
      });
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = HTML;
      const $ = s => root.querySelector(s);
      this._mosaico = $('.mosaico'); this._mas = $('.mas'); this._dlg = $('dialog');
      this._lienzo = $('.lienzo'); this._tira = $('.tira'); this._txt = $('.barra p');
      this._espacio = TODAS; this._abierta = false;

      this._armarEspacios($('.espacios'));
      this._mas.onclick = () => { this._abierta = true; this._pintar(); };
      $('.cerrar').onclick = () => this._dlg.close();
      $('.ant').onclick = () => this._ir(this._i - 1);
      $('.sig').onclick = () => this._ir(this._i + 1);
      $('.lupa').onclick = () => this._zoom();
      this._eventosVisor();

      this._ro = new ResizeObserver(() => this._ubicar());
      this._ro.observe(this._mosaico);
      this._pintar();
    }
    disconnectedCallback() { this._ro?.disconnect(); }

    _armarEspacios(cont) {
      const nombres = [...new Set(this._fotos.map(f => f.espacio))].filter(n => n !== TODAS);
      for (const nombre of [TODAS, ...nombres]) {
        const grupo = nombre === TODAS ? this._fotos : this._fotos.filter(f => f.espacio === nombre);
        const tapa = nombre === TODAS ? (grupo.find(f => f.destacada && !f.portada) || grupo[0]) : (grupo.find(f => f.portada) || grupo[0]);
        if (!tapa) continue;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'esp';
        b.setAttribute('aria-pressed', nombre === this._espacio);
        const im = new Image(); im.loading = 'lazy'; im.alt = ''; im.src = tapa.mini;
        const s = document.createElement('span'); s.textContent = nombre;
        const c = document.createElement('small'); c.textContent = grupo.length === 1 ? '1 foto' : `${grupo.length} fotos`;
        s.append(c); b.append(im, s);
        b.onclick = () => {
          this._espacio = nombre; this._abierta = false;
          cont.querySelectorAll('.esp').forEach(x => x.setAttribute('aria-pressed', x === b));
          this._pintar();
        };
        cont.append(b);
      }
    }

    _pintar() {
      let lista = this._fotos, resto = 0;
      if (this._espacio === TODAS) {
        const orden = [...lista.filter(f => f.destacada), ...lista.filter(f => !f.destacada)];
        const max = +this.getAttribute('inicial') || 9;
        lista = this._abierta ? orden : orden.slice(0, max);
        resto = orden.length - lista.length;
        this._serie = orden;                     // el visor recorre todas
      } else {
        lista = this._serie = lista.filter(f => f.espacio === this._espacio);
      }
      this._visibles = lista;
      this._mas.hidden = !resto;
      this._mas.textContent = `Ver las ${this._serie.length} fotos`;
      this._mosaico.replaceChildren(...lista.map((f, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'foto';
        b.style.animationDelay = Math.min(i * 35, 350) + 'ms';
        const im = new Image(); im.loading = 'lazy'; im.decoding = 'async'; im.alt = f.alt;
        const s = document.createElement('span'); s.textContent = f.alt; s.setAttribute('aria-hidden', 'true');
        b.append(im, s);
        b.onclick = () => this._abrir(i);
        return b;
      }));
      this._ancho = 0;
      this._ubicar();
    }

    _ubicar() {
      const W = this._mosaico.clientWidth;
      if (!W || W === this._ancho) return;
      this._ancho = W;
      const L = this._visibles, ideal = W < 700 ? W * .5 : Math.min(290, W * .26);
      let y = 0;
      for (const [a, z] of filas(L.map(f => f.r), W, ideal)) {
        const suma = L.slice(a, z).reduce((s, f) => s + f.r, 0);
        // una foto sola no crece sin límite
        const alto = Math.min((W - GAP * (z - a - 1)) / suma, W < 700 ? W * 1.2 : 460);
        let x = (W - alto * suma - GAP * (z - a - 1)) / 2;
        for (let k = a; k < z; k++) {
          const f = L[k], b = this._mosaico.children[k], w = alto * f.r, im = b.firstChild;
          Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: alto + 'px' });
          im.sizes = Math.ceil(w) + 'px';
          if (f.mini !== f.full) im.srcset = `${f.mini} 800w, ${f.full} ${f.w}w`;
          if (!im.hasAttribute('src')) im.src = f.mini;
          x += w + GAP;
        }
        y += alto + GAP;
      }
      this._mosaico.style.height = Math.max(0, y - GAP) + 'px';
    }

    /* ---------- Visor ---------- */
    _abrir(i) {
      this._tira.replaceChildren(...this._serie.map((f, k) => {
        const b = document.createElement('button');
        b.type = 'button'; b.setAttribute('aria-label', f.alt);
        const im = new Image(); im.loading = 'lazy'; im.alt = ''; im.width = f.w; im.height = f.h; im.src = f.mini;
        b.append(im); b.onclick = () => this._ir(k);
        return b;
      }));
      this._scroll = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      this._dlg.showModal();
      // el botón "atrás" del celular cierra el visor en vez de salir de la página
      history.pushState({ visorGaleria: true }, '');
      this._ir(i);
    }

    _ir(i) {
      const n = this._serie.length;
      this._i = i = (i + n) % n;
      const f = this._serie[i];
      this._lienzo.classList.remove('zoom');
      const im = new Image(f.w, f.h);
      im.alt = f.alt; im.src = f.full; im.draggable = false;
      im.style.cssText = 'width:auto;height:auto;';
      this._lienzo.replaceChildren(im);
      const c = document.createElement('small');
      c.textContent = `${f.espacio} · ${i + 1} de ${n}`;
      this._txt.replaceChildren(f.alt, c);
      [...this._tira.children].forEach((b, k) => b.setAttribute('aria-current', k === i));
      const act = this._tira.children[i];
      this._tira.scrollLeft = act.offsetLeft - (this._tira.clientWidth - act.offsetWidth) / 2;
      for (const d of [1, -1]) new Image().src = this._serie[(i + d + n) % n].full;
    }

    /* Amplía hasta llenar el alto (ideal para las panorámicas en el celular) y se recorre arrastrando */
    _zoom(ev) {
      const L = this._lienzo, im = L.firstChild, f = this._serie[this._i];
      const r = im.getBoundingClientRect();          // medir antes de ampliar
      if (L.classList.toggle('zoom')) {
        const px = ev ? (ev.clientX - r.left) / r.width : .5, py = ev ? (ev.clientY - r.top) / r.height : .5;
        const k = Math.max(L.clientHeight / r.height, 1.8);
        im.style.width = r.width * k + 'px'; im.style.height = r.width * k / f.r + 'px';
        L.scrollLeft = L.scrollWidth * px - L.clientWidth / 2;
        L.scrollTop = L.scrollHeight * py - L.clientHeight / 2;
      } else im.style.cssText = 'width:auto;height:auto;';
    }

    _eventosVisor() {
      const L = this._lienzo;
      let x0 = null, y0, sl, st, movio = false;
      L.addEventListener('pointerdown', e => {
        if (!e.isPrimary) { x0 = null; return; }
        x0 = e.clientX; y0 = e.clientY; sl = L.scrollLeft; st = L.scrollTop; movio = false;
      });
      L.addEventListener('pointermove', e => {
        if (x0 === null || !e.isPrimary) return;
        const dx = e.clientX - x0, dy = e.clientY - y0;
        if (Math.hypot(dx, dy) > 8) movio = true;
        if (L.classList.contains('zoom') && e.pointerType === 'mouse') { L.scrollLeft = sl - dx; L.scrollTop = st - dy; }
      });
      L.addEventListener('pointerup', e => {
        if (x0 === null) return;
        const dx = e.clientX - x0; x0 = null;
        if (!L.classList.contains('zoom') && Math.abs(dx) > 45) this._ir(this._i + (dx < 0 ? 1 : -1));
      });
      L.addEventListener('pointercancel', () => { x0 = null; });
      L.addEventListener('click', e => {
        if (movio) return;
        if (e.target.tagName === 'IMG') this._zoom(e); else this._dlg.close();
      });
      this._dlg.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') this._ir(this._i + 1);
        else if (e.key === 'ArrowLeft') this._ir(this._i - 1);
        else return;
        e.preventDefault();
      });
      this._dlg.addEventListener('close', () => {
        document.documentElement.style.overflow = this._scroll || '';
        if (history.state?.visorGaleria) history.back();
      });
      addEventListener('popstate', () => { if (this._dlg.open) this._dlg.close(); });
    }
  }
  customElements.define('galeria-espacios', GaleriaEspacios);
})();
