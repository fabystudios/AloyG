/**
 * <video-deck-gold> — Mazo de tarjetas de video (usa <video-card-gold>)
 *
 * Presenta varios <video-card-gold> juntos y, al elegir uno, ese video se despega,
 * se centra y crece sobre un fondo glass (desenfoque + halo dorado) y reproduce.
 * Al terminar el video, o al tocar el fondo / la ✕ / Esc, vuelve a su lugar.
 *
 * Requiere video-card-gold.js (versión con play()/pause() y eventos vcg-*).
 *
 * USO:
 *   <script src="video-card-gold.js"></script>
 *   <script src="video-deck-gold.js"></script>
 *
 *   <video-deck-gold mode="fan">
 *     <video-card-gold titulo="Uno"  video="./1.mp4" poster="./1.jpg"></video-card-gold>
 *     <video-card-gold titulo="Dos"  video="./2.mp4" poster="./2.jpg"></video-card-gold>
 *     <video-card-gold titulo="Tres" video="./3.mp4" poster="./3.jpg"></video-card-gold>
 *   </video-deck-gold>
 *
 * MODOS (atributo `mode`, en minúsculas):
 *   fan       (default) abanico. Se adapta a la cantidad: pocas cartas = más abierto.
 *   stack     pila prolija. Desliza la de arriba hacia un costado para pasarla al fondo;
 *             tócala para abrirla. Muy compacta: ideal para mobile.
 *   carousel  carrusel horizontal con snap: la del centro grande, las de los lados más
 *             chicas. Un toque en una lateral la centra; un toque en la central la abre.
 *   wallet    cascada vertical: la primera completa y de las demás asoma la franja
 *             inferior con su título y badge (como las tarjetas de la billetera).
 *   grid      grilla de columnas (2 por defecto).
 *
 * ATRIBUTOS (todos opcionales):
 *   base-path       — carpeta de los archivos (ej. base-path="./asantos/"): evita repetirla en cada video,
 *                     poster, video-desktop y poster-desktop de las cartas, y en sticker y background
 *                     (con sus variantes -mobile / -desktop) del mazo. Se antepone solo a nombres
 *                     sueltos (video="27dic_mob.mp4"); los links (YouTube, https) y las rutas que
 *                     empiezan con ./ ../ o / quedan como están, igual que url(...) y los degradados.
 *   mode            — fan | stack | carousel | wallet | grid
 *   width           — ancho de todo el mazo y de su fondo (ej. width="95vw"). Queda centrado aunque sea
 *                     más ancho que su contenedor. Sin esto ocupa el ancho de su contenedor.
 *   card-width      — ancho de cada carta. Default: 260px (máx. 60vw en mobile).
 *   spread          — (fan) apertura del abanico. 1 = default, 1.3 más abierto, 0.7 más cerrado.
 *                     Si el abanico no entra en el ancho de su contenedor, se cierra solo.
 *   front           — (fan) qué carta queda al frente: first | last | un número (1 = la primera) |
 *                     center (default: la del medio). Las demás se acomodan alrededor, en su orden.
 *                     (carousel) carta con la que arranca centrada: las anteriores quedan a la izquierda.
 *                     Sin el atributo arranca en la primera.
 *                     (En `stack` la que queda arriba ya es la primera del HTML; en `wallet`, también.)
 *   peek            — (wallet) px visibles de cada carta de atrás. Default: 72.
 *   columns         — (grid) cantidad de columnas (máximo por fila), 1 a 4. Default: 2.
 *   balance         — (grid) reparte las cartas en filas parejas: con columns="4" y 6 cartas
 *                     quedan 3 + 3 (sin balance serían 4 + 2); con 5 quedan 3 + 2; con 8, 4 + 4.
 *   last-row        — (grid) "center" (default) centra la última fila si queda incompleta;
 *                     "start" la deja pegada a la izquierda.
 *   expanded-width  — ancho máximo (px) de la carta abierta. Default: 440.
 *   close-on-end    — "false" para que la carta NO vuelva sola al terminar el video.
 *   close-position  — dónde va la ✕ (círculo dorado): top-right (default) | top-left.
 *   expanded-width-desktop — ancho máximo (px) del modal apaisado en desktop. Default: 1100.
 *
 * CONTROLES (opcional, solo en mode="carousel"):
 *   controls        — "on" agrega debajo de las cartas dos medallas doradas (anterior / siguiente) y, entre
 *                     ellas, un rosario con una cuenta por carta: la cruz marca la que está al centro y
 *                     tocando una cuenta se va directo a esa carta. "off" o sin el atributo: no hay controles.
 *                     Se sigue pudiendo deslizar con el dedo.
 *
 * FECHAS (opcional):
 *   fechas          — "on" muestra la `fecha` de cada <video-card-gold> debajo de la carta, en una placa
 *                     dorada; "off" o sin el atributo, no se muestra nada y todo queda igual.
 *                     Una carta sin `fecha` no lleva placa. Según el modo:
 *                       carousel / grid  una placa por carta
 *                       fan              solo la carta del frente
 *                       stack            solo la de arriba (cambia al deslizar)
 *                       wallet           no se muestran (abajo de cada carta asoma la siguiente)
 *                     Mientras una carta está abierta, su placa se oculta.
 *
 * FONDO (opcional):
 *   background          — imagen de fondo del mazo (ruta, url(...) o un degradado CSS), detrás de las cartas,
 *                         sea cual sea el modo. Sin esto no hay fondo. Se precarga y aparece con un fundido.
 *   background-fit      — cover (default) | contain
 *   background-position — center (default) | top | bottom | "50% 30%" ...
 *   background-dim      — 0 a 1: velo oscuro sobre el fondo para que las cartas resalten. Default: 0.
 *   background-radius   — bordes redondeados del fondo. Default: 20px (0 para esquinas rectas).
 *
 * STICKER (opcional): una imagen con efecto (ej. el título "Santos de la semana") sobre el mazo.
 *   sticker             — imagen (PNG/WebP/SVG con transparencia). Sin esto no hay sticker.
 *   sticker-alt         — texto alternativo (accesibilidad). Vacío = decorativo.
 *   sticker-position    — top-left (default) | top | top-right | left | right | bottom-left | bottom | bottom-right
 *   sticker-offset-x/y  — desplazamiento desde ese borde: positivo = hacia adentro, negativo = sobresale
 *                         del mazo (ej. -14px). Un número solo se toma como px.
 *   sticker-width       — ancho (px, %, etc.). Default: min(180px, 40%).
 *   sticker-rotate      — giro en grados (ej. -6).
 *   sticker-layer       — front (default: sobre las cartas) | back (detrás de las cartas, sobre el fondo)
 *   sticker-effect      — uno de movimiento: float (default) | swing | pulse | none; y/o de brillo:
 *                         shine (franja de luz) | sparkle (destellos). Se combinan con espacio:
 *                         "float sparkle", "swing shine sparkle". Con prefers-reduced-motion no se mueve.
 *   El sticker no recibe toques: las cartas de abajo siguen funcionando.
 *
 * DISTINTO EN MOBILE Y EN DESKTOP:
 *   mode, width, card-width, spread, front, peek, columns, balance, last-row, fechas, controls, y todos los de fondo y de sticker aceptan una variante por pantalla con el
 *   sufijo -mobile (< 769px) o -desktop (>= 769px). Si no se indica nada, vale el atributo general
 *   y queda igual en los dos. Ejemplos:
 *     <video-deck-gold mode="fan">                                   igual en mobile y desktop
 *     <video-deck-gold mode="fan" mode-desktop="grid" columns-desktop="4" balance-desktop>
 *                                         mobile: abanico · desktop: grilla de hasta 4 por fila, pareja
 *     <video-deck-gold spread-mobile="0.8" spread-desktop="1.3">     abanico más cerrado en mobile
 *     <video-deck-gold background-desktop="./fondo-desk.webp" background-mobile="./fondo-mob.webp">
 *   Al cruzar el punto de corte (ej. girar el celular), el mazo cambia de estilo solo.
 *
 * VIDEO APAISADO EN DESKTOP:
 *   El mazo se ve igual (cartas verticales). Si una <video-card-gold> trae `video-desktop`
 *   (y opcional `poster-desktop`), al elegirla en desktop (>= 769px) el modal se hace apaisado
 *   y reproduce ese video; en mobile, o sin la prop, se sigue viendo la carta vertical.
 *
 *   Si la carta trae `poster-desktop` pero NO `video-desktop`, en desktop se abre el video vertical y esa
 *   imagen ocupa toda la pantalla detrás, con un velo oscuro. Se baja recién al abrir la carta.
 *
 * API:
 *   deck.open(index) · deck.close() · deck.isOpen
 *   eventos: deck-open, deck-close  (detail.index)
 *
 * RENDIMIENTO:
 *   Pasa `poster` en cada carta: ningún video se descarga hasta que se elige.
 *   Solo la carta abierta reproduce (video-card-gold ya pausa las demás).
 *
 * NOTA: la carta abierta usa position:fixed. Si algún contenedor padre tiene
 * transform / filter / perspective, el navegador lo toma como referencia y la
 * carta quedaría mal centrada; en ese caso mueve el <video-deck-gold> fuera de él.
 */

(() => {
const MODES = ['fan', 'stack', 'carousel', 'wallet', 'grid'];
const VARS = ['x', 'y', 'r', 's', 'o', 'z', 'gc'].map(v => '--vdg-' + v);

/* Fondo glass + botón ✕, montados en <body>: no dependen de ningún contenedor de la página
   (transform / overflow / z-index) y quedan siempre por encima. */
const Z_BACKDROP = 2147482990, Z_CARD = 2147482995, Z_CLOSE = 2147483000;
function buildLayer(onClose, pos, image) {
  const left = pos === 'top-left';
  const side = left ? 'left' : 'right';
  const bd = document.createElement('div');
  bd.style.cssText =
    `position:fixed;inset:0;z-index:${Z_BACKDROP};opacity:0;touch-action:none;transition:opacity .45s ease;` +
    'background:radial-gradient(ellipse at 50% 48%,rgba(197,162,39,.26),transparent 60%),rgba(8,4,20,.68);' +
    '-webkit-backdrop-filter:blur(16px) saturate(1.3);backdrop-filter:blur(16px) saturate(1.3);';
  if (image) {
    // Imagen de fondo + velo: aparece con un fundido cuando ya cargó; si falla, queda el fondo glass
    const pic = document.createElement('div');
    pic.style.cssText = 'position:absolute;inset:0;opacity:0;transition:opacity .6s ease;pointer-events:none;';
    const im = new Image();
    im.onload = () => {
      pic.style.background =
        'radial-gradient(ellipse at 50% 50%,rgba(8,4,20,.72),rgba(8,4,20,.5) 75%),' +
        `url("${im.src.replace(/"/g, '%22')}") center / cover no-repeat`;
      pic.style.opacity = '1';
    };
    im.onerror = () => console.warn('[video-deck-gold] No se pudo cargar poster-desktop (revisa la ruta):', image);
    im.src = image;
    bd.appendChild(pic);
  }
  const x = document.createElement('button');
  x.type = 'button';
  x.setAttribute('aria-label', 'Cerrar');
  x.style.cssText =
    `position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);${side}:calc(env(safe-area-inset-${side},0px) + 12px);` +
    `z-index:${Z_CLOSE};width:44px;height:44px;display:grid;place-items:center;padding:0;border-radius:50%;` +
    'border:2px solid rgba(245,208,107,.85);background:rgba(15,10,30,.55);cursor:pointer;' +
    '-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);-webkit-tap-highlight-color:transparent;' +
    'box-shadow:0 0 18px rgba(197,162,39,.3),inset 0 1px 0 rgba(255,245,192,.3);' +
    'opacity:0;transform:scale(.8);transition:opacity .3s ease .15s,transform .3s ease .15s;';
  x.innerHTML = '<svg viewBox="0 0 16 16" width="17" height="17" fill="none" aria-hidden="true" ' +
    'style="filter:drop-shadow(0 0 3px rgba(245,208,107,.7))">' +
    '<path d="M3 3 L13 13 M13 3 L3 13" stroke="#f5d06b" stroke-width="2" stroke-linecap="round"/></svg>';
  bd.addEventListener('click', onClose);
  x.addEventListener('click', onClose);
  document.body.append(bd, x);
  void bd.offsetHeight;                       // registra el estado inicial para que haya transición
  return {
    show() { bd.style.opacity = '1'; x.style.opacity = '1'; x.style.transform = 'none'; },
    hide() {
      bd.style.opacity = '0'; bd.style.pointerEvents = 'none';
      x.style.transition = 'opacity .2s ease'; x.style.opacity = '0'; x.style.pointerEvents = 'none';
    },
    remove() { bd.remove(); x.remove(); }
  };
}

/* Medalla de los controles: cruz arriba, canto de cuentitas y flecha dorada */
const medal = (cls, label, arrow) => `
    <button type="button" class="medal ${cls}" aria-label="${label}">
      <span class="rays"></span><span class="disc"></span>
      <svg viewBox="0 0 60 60" fill="none" aria-hidden="true">
        <circle cx="30" cy="30" r="25" stroke="#6b4b0c" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0 4.9"/>
        <path d="M30 -12 V3 M25 -7 H35" stroke="#6b4b0c" stroke-width="5.4" stroke-linecap="round"/>
        <path d="M30 -12 V3 M25 -7 H35" stroke="#ffe89a" stroke-width="3" stroke-linecap="round"/>
        <path d="${arrow}" stroke="#2a0509" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${arrow}" stroke="#ffe89a" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>`;

const _tpl = document.createElement('template');
_tpl.innerHTML = `
<style>
  *, *::before, *::after { box-sizing: border-box; }

  :host {
    display: block;
    position: relative;                              /* referencia de la capa de fondo (.bg); no cambia el layout */
    width: 100%;
    max-width: 100%;
  }
  /* Marco interno: aire para el abanico, la elevación en hover y las sombras. Vive dentro del
     componente, así el fondo siempre encierra a las cartas aunque la página toque el padding del host. */
  .frame { padding: 28px 0 36px; }
  :host([data-mode="carousel"]) .frame { padding: 0; }
  :host([data-mode="grid"]) .frame { padding: 12px 0 24px; }

  /* Fechas (atributo fechas="on"): lugar para la placa dorada debajo de las cartas */
  :host([data-fechas]) .frame { padding-bottom: 78px; }
  :host([data-fechas][data-mode="carousel"]) .frame { padding-bottom: 0; }
  :host([data-fechas][data-mode="carousel"]) .stage { padding-bottom: 78px; }
  :host([data-fechas][data-mode="grid"]) .frame { padding-bottom: 66px; }
  :host([data-fechas][data-mode="grid"]) .stage { row-gap: 66px; }

  /* ─── Controles del carrusel (atributo controls="on"): medallas + rosario ─────────── */
  .nav { display: none; }
  :host([data-controls]) .nav {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: min(100%, 460px);
    margin: 0 auto;
    padding: 12px 10px 20px;
  }
  :host([data-controls][data-mode="carousel"]) .stage { padding-bottom: 28px; }
  :host([data-controls][data-fechas][data-mode="carousel"]) .stage { padding-bottom: 62px; }
  .nav button {
    appearance: none;
    -webkit-appearance: none;
    border: 0;
    margin: 0;
    padding: 0;
    background: none;
    color: inherit;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }
  .nav button:focus-visible { outline: 3px solid #fff3bd; outline-offset: 3px; }

  /* Medalla: canto de oro, esmalte granate y crucecita arriba, como las medallas de los santos */
  .nav .medal {
    position: relative;
    z-index: 2;
    flex: 0 0 auto;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    transition: transform 0.18s ease, opacity 0.3s ease, filter 0.3s ease;
  }
  .medal svg { position: relative; display: block; width: 100%; height: 100%; overflow: visible; }
  .medal .disc {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background:
      radial-gradient(circle at 36% 28%, rgba(255, 190, 170, 0.5), transparent 34%) center / 40px 40px no-repeat,
      radial-gradient(circle, #8f1f2c 0, #5c0f1b 19px, #3a0710 20px, transparent 20.8px),
      conic-gradient(from 210deg, #fff3bd, #d9ab3a 16%, #8a6414 32%, #f0cd68 48%, #fff6cf 60%, #b98a22 76%, #f0cd68 90%, #fff3bd);
    box-shadow:
      0 0 0 1px #6b4b0c,
      0 6px 14px rgba(0, 0, 0, 0.55),
      inset 0 1px 1px rgba(255, 255, 255, 0.8),
      inset 0 -2px 3px rgba(80, 50, 0, 0.6);
  }
  /* aureola: rayos de luz detrás de la medalla */
  .medal .rays {
    position: absolute;
    inset: -13px;
    border-radius: 50%;
    background: repeating-conic-gradient(rgba(255, 228, 140, 0.9) 0 4deg, transparent 4deg 15deg);
    -webkit-mask: radial-gradient(circle, #000 32px, transparent 43px);
            mask: radial-gradient(circle, #000 32px, transparent 43px);
    animation: vdg-rays 3.6s ease-in-out infinite;
  }
  @keyframes vdg-rays { 0%, 100% { opacity: 0.45; transform: rotate(0deg); } 50% { opacity: 1; transform: rotate(7.5deg); } }
  .nav .medal:active { transform: scale(0.9); }
  @media (hover: hover) { .nav .medal:not(:disabled):hover { transform: scale(1.07); } }
  .nav .medal:disabled { cursor: default; filter: saturate(0.35) brightness(0.72); }
  .nav .medal:disabled .rays { display: none; }

  /* Rosario: una cuenta por carta */
  .beads {
    position: relative;
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 40px;
    margin: 0 -10px;
    padding: 0 18px;
    background: linear-gradient(180deg, rgba(50, 14, 14, 0.86), rgba(22, 6, 10, 0.9));
    box-shadow:
      0 0 0 1.5px rgba(217, 171, 58, 0.9),
      0 5px 14px rgba(0, 0, 0, 0.45),
      inset 0 1px 0 rgba(255, 238, 170, 0.3);
  }
  .nav .bead {
    position: relative;
    flex: 1 1 0;
    min-width: 0;
    max-width: 34px;
    height: 40px;
    display: grid;
    place-items: center;
  }
  .bead::before {                                     /* cadenita entre cuentas */
    content: '';
    position: absolute;
    top: 50%; left: -50%;
    width: 100%;
    height: 0;
    border-top: 2px dotted rgba(240, 205, 104, 0.75);
    margin-top: -1px;
    pointer-events: none;
  }
  .bead:first-child::before { display: none; }
  .bead i {
    position: relative;
    display: block;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: radial-gradient(circle at 34% 28%, #ffd9a8 0, #a9582a 32%, #54230c 78%);
    box-shadow: 0 0 0 1px rgba(240, 205, 104, 0.55), 0 2px 3px rgba(0, 0, 0, 0.6);
    transition: transform 0.25s ease;
  }
  .bead svg {
    position: absolute;
    left: 50%; top: 50%;
    width: 22px; height: 28px;
    margin: -14px 0 0 -11px;
    opacity: 0;
    transform: scale(0.3);
    transition: opacity 0.25s ease, transform 0.35s cubic-bezier(0.22, 1.4, 0.36, 1);
    filter: drop-shadow(0 0 5px rgba(255, 226, 130, 0.95));
  }
  .bead[aria-current] i { transform: scale(0); }
  .bead[aria-current] svg { opacity: 1; transform: none; }

  /* Fondo opcional (atributo background): ocupa todo el mazo y queda detrás de las cartas */
  .bg {
    position: absolute;
    inset: 0;
    border-radius: 20px;
    overflow: hidden;
    pointer-events: none;
    background-repeat: no-repeat;
    background-size: cover;
    background-position: center;
    opacity: 0;
    transition: opacity 0.6s ease;
  }
  .bg::after {                                       /* velo oscuro opcional (background-dim) para que las cartas resalten */
    content: '';
    position: absolute;
    inset: 0;
    background: rgba(8, 4, 20, var(--vdg-bg-dim, 0));
  }
  :host([data-bg]) .bg { opacity: 1; }

  /* ─── Sticker opcional (atributo sticker): imagen con efecto, sobre el mazo ───────── */
  .sticker {
    position: absolute;
    width: var(--vdg-st-w, min(180px, 40%));
    z-index: auto;                                   /* "back": entre el fondo y las cartas */
    pointer-events: none;                            /* nunca tapa los toques a las cartas */
    opacity: 0;
    transition: opacity 0.5s ease;
  }
  .sticker[data-front] { z-index: 3; }               /* "front" (default): sobre las cartas */
  :host([data-sticker]) .sticker { opacity: 1; }
  .st-motion { position: relative; transform-origin: 50% 50%; }
  .st-img {
    display: block;
    width: 100%;
    height: auto;
    filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.35));
    user-select: none;
    -webkit-user-drag: none;
  }
  /* movimiento (uno): float | swing | pulse */
  .sticker[data-motion="float"] .st-motion { animation: vdg-float 3.8s ease-in-out infinite; }
  .sticker[data-motion="swing"] .st-motion { transform-origin: 50% 0; animation: vdg-swing 3.4s ease-in-out infinite; }
  .sticker[data-motion="pulse"] .st-motion { animation: vdg-pulse 2.6s ease-in-out infinite; }
  @keyframes vdg-float { 0%, 100% { transform: translateY(0) rotate(-1.2deg); } 50% { transform: translateY(-9px) rotate(1.2deg); } }
  @keyframes vdg-swing { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
  @keyframes vdg-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }
  /* brillo: una franja de luz que cruza solo los píxeles opacos del sticker (shine) */
  .st-shine {
    display: none;
    position: absolute;
    inset: 0;
    -webkit-mask: var(--vdg-st-img) center / contain no-repeat;
            mask: var(--vdg-st-img) center / contain no-repeat;
    background: linear-gradient(105deg, transparent 42%, rgba(255, 255, 255, 0.85) 50%, transparent 58%) no-repeat;
    background-size: 260% 100%;
    background-position: 140% 0;
  }
  .sticker[data-shine] .st-shine { display: block; animation: vdg-shine 3.6s ease-in-out infinite; }
  @keyframes vdg-shine { 0% { background-position: 140% 0; } 45%, 100% { background-position: -60% 0; } }
  /* destellos: estrellitas que titilan alrededor (sparkle) */
  .st-spark {
    display: none;
    position: absolute;
    width: 14px;
    height: 14px;
    opacity: 0;
    background: radial-gradient(circle, #fff 0 20%, rgba(255, 232, 160, 0.95) 34%, rgba(245, 208, 107, 0) 66%);
    clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
  }
  .sticker[data-sparkle] .st-spark { display: block; animation: vdg-twinkle 2.4s ease-in-out infinite; }
  @keyframes vdg-twinkle { 0%, 100% { opacity: 0; transform: scale(0.2) rotate(0deg); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  .st-spark.s1 { left: 6%;  top: 12%;    animation-delay: 0s; }
  .st-spark.s2 { right: 4%; top: 28%;    animation-delay: 0.7s; }
  .st-spark.s3 { left: 60%; bottom: 4%;  animation-delay: 1.3s; }
  .st-spark.s4 { left: 16%; bottom: 18%; animation-delay: 1.9s; width: 10px; height: 10px; }
  .st-spark.s5 { left: 46%; top: -4%;    animation-delay: 0.35s; width: 11px; height: 11px; }

  /* Escenario: reserva el alto de UNA carta (9:16). Las demás se apilan encima. */
  .stage {
    --vdg-cw: min(260px, 60vw);
    position: relative;
    width: var(--vdg-cw);
    aspect-ratio: 9 / 16;
    margin: 0 auto var(--vdg-extra, 0px);
  }

  :host([data-mode="carousel"]) .stage {
    width: 100%;
    aspect-ratio: auto;
    margin: 0;
    display: flex;
    gap: 14px;
    overflow-x: auto;
    overflow-y: hidden;
    padding: 40px calc(50% - var(--vdg-cw) / 2) 48px;
    scroll-snap-type: x mandatory;
    overscroll-behavior-x: contain;
    scrollbar-width: none;
  }
  :host([data-mode="carousel"]) .stage::-webkit-scrollbar { display: none; }

  :host([data-mode="grid"]) .stage {
    width: min(100%, calc(var(--cols, 2) * var(--vdg-cw) + (var(--cols, 2) - 1) * 14px + 24px));
    aspect-ratio: auto;
    margin: 0 auto;
    display: grid;
    /* el doble de columnas (cada carta ocupa 2): permite centrar la última fila incompleta */
    grid-template-columns: repeat(var(--cols2, 4), minmax(0, 1fr));
    gap: 14px;
    padding: 0 12px;
  }

  /* ─── Cartas en reposo ───────────────────────────────────────────── */
  ::slotted(video-card-gold) {
    --vcg-w: 100%;
    position: absolute;
    left: 0; top: 0;
    width: 100%;
    z-index: var(--vdg-z, 1);
    transform: translate(var(--vdg-x, 0%), var(--vdg-y, 0%)) rotate(var(--vdg-r, 0deg)) scale(var(--vdg-s, 1));
    translate: 0 0;
    transform-origin: 50% 50%;
    /* leve rebote al abrir; más suave al volver */
    transition: transform 0.62s cubic-bezier(0.22, 1.15, 0.36, 1),
                translate 0.3s ease, rotate 0.3s ease, opacity 0.3s ease;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  :host([data-mode="stack"]) ::slotted(video-card-gold) {
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
  }
  :host([data-mode="grid"]) ::slotted(video-card-gold),
  :host([data-mode="grid"]) ::slotted(.vdg-ph) {
    grid-column: var(--vdg-gc, span 2);
  }
  :host([data-mode="grid"]) ::slotted(video-card-gold) {
    position: relative;
    transform: none;
    z-index: auto;
  }
  :host([data-mode="carousel"]) ::slotted(video-card-gold) {
    position: relative;
    width: var(--vdg-cw);
    flex: 0 0 auto;
    scroll-snap-align: center;
    z-index: auto;
    transform: scale(var(--vdg-s, 1));
    opacity: var(--vdg-o, 1);
  }
  /* en el carrusel el tamaño sigue al scroll: sin transición salvo al abrir/cerrar */
  :host([data-mode="carousel"]:not([data-anim])) ::slotted(video-card-gold) {
    transition: translate 0.3s ease;
  }

  /* Hueco que deja la carta abierta en carrusel y grilla (para que nada se mueva) */
  ::slotted(.vdg-ph) {
    display: block;
    visibility: hidden;
    pointer-events: none;
    width: 100%;
    aspect-ratio: 9 / 16;
  }
  :host([data-mode="carousel"]) ::slotted(.vdg-ph) {
    width: var(--vdg-cw);
    flex: 0 0 auto;
    scroll-snap-align: center;
  }

  @media (hover: hover) {
    :host(:not([data-open])) ::slotted(video-card-gold:hover) { translate: 0 -10px; }
  }

  @media (prefers-reduced-motion: reduce) {
    ::slotted(video-card-gold) { transition-duration: 0.01ms !important; transition-delay: 0s !important; }
    .sticker *, .st-motion, .medal .rays { animation: none !important; }
    .nav * { transition: none !important; }
  }
</style>

<div class="bg"></div>
<div class="sticker">
  <div class="st-motion">
    <img class="st-img" alt="" draggable="false">
    <span class="st-shine"></span>
    <span class="st-spark s1"></span><span class="st-spark s2"></span><span class="st-spark s3"></span>
    <span class="st-spark s4"></span><span class="st-spark s5"></span>
  </div>
</div>
<div class="frame">
  <div class="stage"><slot></slot></div>
  <div class="nav" role="group" aria-label="Elegir carta">
    ${medal('prev', 'Carta anterior', 'M35 20 L25 30 L35 40')}
    <div class="beads"></div>
    ${medal('next', 'Carta siguiente', 'M25 20 L35 30 L25 40')}
  </div>
</div>
`;

class VideoDeckGold extends HTMLElement {
  static get observedAttributes() {
    const base = ['width', 'card-width', 'spread', 'front', 'mode', 'peek', 'columns', 'balance', 'last-row', 'fechas', 'controls',
                  'background', 'background-fit', 'background-position', 'background-dim', 'background-radius',
                  'sticker', 'sticker-alt', 'sticker-position', 'sticker-offset-x', 'sticker-offset-y',
                  'sticker-width', 'sticker-rotate', 'sticker-effect', 'sticker-layer'];
    return ['expanded-width', 'base-path', ...base, ...base.map(a => a + '-mobile'), ...base.map(a => a + '-desktop')];
  }

  constructor() {
    super();
    this._cur = null;        // carta abierta
    this._ret = null;        // carta que está volviendo a su lugar
    this._ph = null;         // hueco de la carta abierta (carrusel / grilla)
    this._endT = 0;
    this._raf = 0;
    this._order = [];        // orden de la pila (la primera es la de arriba)
    this._drag = null;
    this._suppress = false;
    this._lastMode = null;
    this._bgRaw = null;
    this._stRaw = null;
    this._onClick  = this._onClick.bind(this);
    this._onEnded  = this._onEnded.bind(this);
    this._idx = 0;           // carrusel: carta del centro
    this._navTo = null;      // carrusel: carta a la que se está yendo
    this._navT = 0;
    this._shown = [];
    this._moved    = false;                        // carrusel: el visitante ya lo movió
    this._onTouchStage = () => { this._moved = true; };
    this._onFecha  = () => this._layout();
    this._onResize = this._onResize.bind(this);
    this._onScroll = this._onScroll.bind(this);
    this._onDown   = this._onDown.bind(this);
    this._onMove   = this._onMove.bind(this);
    this._onUp     = this._onUp.bind(this);
    this._onKey    = e => { if (e.key === 'Escape') this.close(); };
    this._prevent  = e => e.preventDefault();
  }

  get _isDesktop() { return window.matchMedia('(min-width: 769px)').matches; }

  /** Lee un atributo con variante por pantalla: `<nombre>-desktop` (>= 769px) o `<nombre>-mobile`
      (< 769px); si esa variante no está, vale el atributo general (igual para los dos). */
  _attr(name) {
    const v = this.getAttribute(name + (this._isDesktop ? '-desktop' : '-mobile'));
    return v !== null ? v : this.getAttribute(name);
  }

  /** Igual que _attr, pero para rutas: a un nombre suelto le antepone el `base-path`.
      Links, rutas con ./ ../ /, url(...), degradados y "none" quedan igual. */
  _attrUrl(name) {
    const v = (this._attr(name) || '').trim();
    const base = (this.getAttribute('base-path') || '').trim();
    if (!v || !base || /^(\.{0,2}\/|[a-z][a-z\d+.-]*:|none$|url\(|[a-z-]*gradient\()/i.test(v)) return v;
    return base.replace(/\/*$/, '/') + v;
  }

  get _mode() {
    const m = (this._attr('mode') || 'fan').trim().toLowerCase();
    return MODES.includes(m) ? m : 'fan';
  }
  get _flow() { const m = this._mode; return m === 'carousel' || m === 'grid'; }

  connectedCallback() {
    if (!this._shadow) {
      this._shadow = this.attachShadow({ mode: 'open' });
      this._shadow.appendChild(_tpl.content.cloneNode(true));
      this._stage = this._shadow.querySelector('.stage');
      this._bg = this._shadow.querySelector('.bg');
      this._st = this._shadow.querySelector('.sticker');
      this._stImg = this._shadow.querySelector('.st-img');
      this._beads = this._shadow.querySelector('.beads');
      this._prev = this._shadow.querySelector('.prev');
      this._next = this._shadow.querySelector('.next');
      this._prev.addEventListener('click', () => this._step(-1));
      this._next.addEventListener('click', () => this._step(1));
      this._beads.addEventListener('click', e => {
        const b = e.target.closest('.bead');
        if (b) this._goTo([...this._beads.children].indexOf(b));
      });
      this._shadow.querySelector('slot').addEventListener('slotchange', () => this._layout());
      this._stage.addEventListener('scroll', this._onScroll, { passive: true });
      ['pointerdown', 'touchstart', 'wheel', 'keydown', 'click'].forEach(t =>
        this._stage.addEventListener(t, this._onTouchStage, { passive: true, capture: true }));
    }
    // Captura: con el mazo cerrado, tocar una carta la abre en vez de dar play directo
    this.addEventListener('click', this._onClick, true);
    this.addEventListener('vcg-ended', this._onEnded);
    this.addEventListener('vcg-fecha', this._onFecha);
    this.addEventListener('pointerdown', this._onDown);
    this.addEventListener('pointermove', this._onMove);
    this.addEventListener('pointerup', this._onUp);
    this.addEventListener('pointercancel', this._onUp);
    window.addEventListener('resize', this._onResize);
    this._applyWidth();
    this._layout();
    requestAnimationFrame(() => this._layout());
  }

  disconnectedCallback() {
    this.removeEventListener('click', this._onClick, true);
    this.removeEventListener('vcg-ended', this._onEnded);
    this.removeEventListener('vcg-fecha', this._onFecha);
    this.removeEventListener('pointerdown', this._onDown);
    this.removeEventListener('pointermove', this._onMove);
    this.removeEventListener('pointerup', this._onUp);
    this.removeEventListener('pointercancel', this._onUp);
    window.removeEventListener('resize', this._onResize);
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    this._close(false);
  }

  attributeChangedCallback(name) {
    if (!this._shadow) return;
    if (name === 'base-path') {
      this._close(false);
      this._cards().forEach(c => { if (typeof c.refreshPaths === 'function') c.refreshPaths(); });
      this._layout();
      return;
    }
    if (name.startsWith('mode')) this._close(false);
    if (name.startsWith('card-width')) this._applyWidth();
    if (name.startsWith('front')) this._moved = false;
    if (name !== 'expanded-width') this._layout();
    if (this._cur) this._place(this._cur, true);
  }

  /* ─── API pública ──────────────────────────────────────────────────── */
  get isOpen() { return !!this._cur; }
  open(index = 0) { this._open(this._cards()[index]); }
  close() { this._close(true); }

  /* ─── Disposición ──────────────────────────────────────────────────── */
  _cards() {
    return Array.from(this.children).filter(el => el.localName === 'video-card-gold');
  }

  /** Fondo opcional por pantalla (background / -mobile / -desktop). Acepta la ruta de una imagen,
      url(...) o un degradado CSS. La imagen se precarga: aparece con un fundido recién cuando ya cargó. */
  _applyBackground() {
    const bg = this._bg;
    const attr = (n, d) => { const v = this._attr(n); return v !== null && String(v).trim() !== '' ? String(v).trim() : d; };
    bg.style.backgroundSize = attr('background-fit', 'cover');
    bg.style.backgroundPosition = attr('background-position', 'center');
    bg.style.borderRadius = attr('background-radius', '');          // vacío = 20px (CSS)
    const dim = parseFloat(this._attr('background-dim'));
    bg.style.setProperty('--vdg-bg-dim', String(isFinite(dim) ? Math.min(1, Math.max(0, dim)) : 0));

    const raw = this._attrUrl('background');
    if (raw === this._bgRaw) return;                                 // la imagen no cambió
    this._bgRaw = raw;
    if (!raw || raw.toLowerCase() === 'none') {
      bg.style.backgroundImage = '';
      this.removeAttribute('data-bg');
      return;
    }
    if (/^(repeating-)?(linear|radial|conic)-gradient\(/i.test(raw)) {
      bg.style.backgroundImage = raw;
      this.setAttribute('data-bg', '');
      return;
    }
    const css = /^url\(/i.test(raw) ? raw : `url("${raw.replace(/"/g, '%22')}")`;
    const m = css.match(/^url\((["']?)(.*)\1\)$/i);
    this.removeAttribute('data-bg');                                 // al cambiar de pantalla: fundido de salida y entrada
    const img = new Image();
    img.onload = () => {
      if (this._bgRaw !== raw) return;
      bg.style.backgroundImage = css;
      this.setAttribute('data-bg', '');
    };
    img.onerror = () => {
      if (this._bgRaw === raw) console.warn('[video-deck-gold] No se pudo cargar el fondo (revisa la ruta):', m ? m[2] : raw);
    };
    img.src = m ? m[2] : raw;
  }

  /** Sticker opcional por pantalla: imagen (PNG/WebP con transparencia) con posición, offsets, tamaño,
      giro, capa y efecto. Se precarga y aparece con un fundido. No recibe toques. */
  _applySticker() {
    const el = this._st;
    const attr = (n, d) => { const v = this._attr(n); return v !== null && String(v).trim() !== '' ? String(v).trim() : d; };
    const len = v => (/^-?\d+(\.\d+)?$/.test(v) ? v + 'px' : v);            // 12 -> 12px

    // posición: ancla + offsets (positivo = hacia adentro, negativo = sobresale del mazo)
    const pos = attr('sticker-position', 'top-left').toLowerCase();
    const ox = len(attr('sticker-offset-x', '0px')), oy = len(attr('sticker-offset-y', '0px'));
    const vert = pos.includes('top') ? 'top' : pos.includes('bottom') ? 'bottom' : 'mid';
    const horiz = pos.includes('left') ? 'left' : pos.includes('right') ? 'right' : 'center';
    const s = el.style, tf = [];
    s.top = s.bottom = s.left = s.right = '';
    if (vert === 'top') s.top = oy; else if (vert === 'bottom') s.bottom = oy;
    else { s.top = `calc(50% + ${oy})`; tf.push('translateY(-50%)'); }
    if (horiz === 'left') s.left = ox; else if (horiz === 'right') s.right = ox;
    else { s.left = `calc(50% + ${ox})`; tf.push('translateX(-50%)'); }
    const rot = parseFloat(this._attr('sticker-rotate'));
    if (isFinite(rot) && rot) tf.push(`rotate(${rot}deg)`);
    s.transform = tf.join(' ') || 'none';
    const w = attr('sticker-width', '');
    if (w) s.setProperty('--vdg-st-w', len(w)); else s.removeProperty('--vdg-st-w');

    // capa y efectos: movimiento (float | swing | pulse) + brillo (shine) y/o destellos (sparkle)
    el.toggleAttribute('data-front', attr('sticker-layer', 'front').toLowerCase() !== 'back');
    const toks = attr('sticker-effect', 'float').toLowerCase().split(/[\s,]+/).filter(Boolean);
    el.setAttribute('data-motion', toks.find(t => ['float', 'swing', 'pulse'].includes(t)) || 'none');
    el.toggleAttribute('data-shine', toks.includes('shine'));
    el.toggleAttribute('data-sparkle', toks.includes('sparkle'));
    this._stImg.alt = attr('sticker-alt', '');

    // imagen
    const raw = this._attrUrl('sticker');
    if (raw === this._stRaw) return;
    this._stRaw = raw;
    this.removeAttribute('data-sticker');
    if (!raw || raw.toLowerCase() === 'none') { this._stImg.removeAttribute('src'); return; }
    const img = new Image();
    img.onload = () => {
      if (this._stRaw !== raw) return;
      this._stImg.src = raw;
      el.style.setProperty('--vdg-st-img', `url("${raw.replace(/"/g, '%22')}")`);
      this.setAttribute('data-sticker', '');
    };
    img.onerror = () => {
      if (this._stRaw === raw) console.warn('[video-deck-gold] No se pudo cargar el sticker (revisa la ruta):', raw);
    };
    img.src = raw;
  }

  /** Ancho del mazo completo (y de su fondo), por pantalla. Ej.: width="95vw". Queda centrado aunque
      sea más ancho que su contenedor. Sin el atributo no se toca nada. */
  _applyOuterWidth() {
    const w = (this._attr('width') || '').trim();
    const st = this.style;
    if (w) {
      st.width = w;
      st.maxWidth = 'none';
      st.marginInline = `calc(50% - (${w}) / 2)`;      // el % es del contenedor: centra el mazo en él
      this._ownW = true;
    } else if (this._ownW) {
      st.width = ''; st.maxWidth = ''; st.marginInline = '';
      this._ownW = false;
    }
  }

  _applyWidth() {
    const w = (this._attr('card-width') || '').trim();
    if (w) this._stage.style.setProperty('--vdg-cw', `min(${w}, 80vw)`);
    else this._stage.style.removeProperty('--vdg-cw');
  }

  _layout() {
    // Solo cuentan las cartas visibles (ej. una oculta en mobile con display:none no ocupa lugar)
    const all = this._cards();
    const shown = all.filter(c => c.getClientRects().length > 0);
    const cards = shown.length ? shown : all;
    const n = cards.length;
    const mode = this._mode;

    // Si al pasar de mobile a desktop (o al revés) cambia el modo, se cierra lo que esté abierto
    if (this._lastMode !== null && this._lastMode !== mode && this._cur) this._close(false);
    this.setAttribute('data-mode', mode);            // los estilos de cada modo se enganchan en este atributo
    this._applyOuterWidth();
    this._applyWidth();
    this._applyBackground();
    this._applySticker();

    // Al cambiar de modo se limpian las variables del modo anterior
    if (this._lastMode !== mode) {
      cards.forEach(c => VARS.forEach(v => c.style.removeProperty(v)));
      this._lastMode = mode;
      this._moved = false;
    }
    this._order = this._order.filter(c => cards.includes(c));
    cards.forEach(c => { if (!this._order.includes(c)) this._order.push(c); });

    const set = (c, o) => { for (const k in o) c.style.setProperty('--vdg-' + k, o[k]); };
    let extra = 0;                                     // alto extra que reserva el mazo
    let front = null;                                  // carta del frente (abanico / pila): la única con fecha

    if (mode === 'fan') {
      const kMax = (n - 1) / 2;
      // El abanico siempre ocupa el mismo ancho total: con pocas cartas se abre más,
      // con muchas se cierra. `spread` lo escala (1 = default).
      let f = Math.max(0, parseFloat(this._attr('spread')) || 1);
      f = this._fitSpread(n, f);                              // se cierra solo si no entra en el ancho disponible
      const step = n > 1 ? Math.min(40, 20 / kMax) * f : 0;   // % del ancho de la carta
      const rot  = n > 1 ? Math.min(12, 6 / kMax) * f : 0;    // grados
      // la del centro arriba; las de los costados quedan detrás
      const zOf = i => 100 - Math.round(Math.abs(i - kMax) * 20) + (i - kMax > 0 ? 1 : 0);

      // `front`: qué carta queda al frente (first | last | número desde 1 | center = la del medio, default).
      // La elegida pasa al lugar de arriba y las demás se acomodan alrededor sin cambiar su orden.
      let order = cards;
      const fr = (this._attr('front') || '').trim().toLowerCase();
      if (n > 1 && fr && fr !== 'center') {
        const idx = fr === 'first' ? 0 : fr === 'last' ? n - 1 : (parseInt(fr, 10) || 0) - 1;
        if (idx >= 0 && idx < n) {
          let top = 0;
          for (let i = 1; i < n; i++) if (zOf(i) > zOf(top)) top = i;
          const rest = cards.filter((_, i) => i !== idx);
          let r = 0;
          order = cards.map((_, i) => (i === top ? cards[idx] : rest[r++]));
        }
      }

      front = order.reduce((a, c, i) => (zOf(i) > zOf(order.indexOf(a)) ? c : a), order[0]);
      order.forEach((c, i) => {
        const k = i - kMax;
        const t = kMax ? Math.abs(k) / kMax : 0;
        set(c, {
          x: (k * step).toFixed(2) + '%',
          y: (t * t * 3.6 * f).toFixed(2) + '%',
          r: (k * rot).toFixed(2) + 'deg',
          s: '1',
          z: String(zOf(i))
        });
      });
    }

    else if (mode === 'stack') {
      const H = this._stage.getBoundingClientRect().width * 16 / 9;
      extra = Math.round(Math.min(n - 1, 4) * 0.028 * H);
      front = this._order[0];
      this._order.forEach((c, p) => {
        const d = Math.min(p, 4);                      // más allá de 4 de profundidad no se nota
        const sg = p % 2 ? 1 : -1;
        set(c, {
          x: (p ? sg * d * 1.2 : 0).toFixed(2) + '%',
          y: (d * 2.8).toFixed(2) + '%',
          r: (p ? sg * (0.8 + d * 0.7) : 0).toFixed(2) + 'deg',
          s: (1 - d * 0.025).toFixed(3),
          z: String(n - p)
        });
      });
    }

    else if (mode === 'wallet') {
      const peek = Math.min(160, Math.max(40, parseFloat(this._attr('peek')) || 72));
      extra = Math.max(0, n - 1) * peek;
      cards.forEach((c, i) => set(c, { x: '0%', y: (i * peek) + 'px', r: '0deg', s: '1', z: String(n - i) }));
    }

    else if (mode === 'grid') {
      let cols = Math.min(4, Math.max(1, parseInt(this._attr('columns'), 10) || 2));
      const bal = this._attr('balance');
      if (bal !== null && bal !== 'false' && n > cols) {
        // Filas parejas: 6 cartas con columns="4" -> 2 filas de 3 (en vez de 4 + 2)
        const rows = Math.ceil(n / cols);
        cols = Math.ceil(n / rows);
      }
      this._stage.style.setProperty('--cols', String(cols));
      this._stage.style.setProperty('--cols2', String(cols * 2));
      // La última fila incompleta se centra (last-row="start" la deja pegada a la izquierda)
      const rem = n % cols;
      const centerLast = (this._attr('last-row') || 'center').trim().toLowerCase() !== 'start';
      cards.forEach((c, i) => {
        const first = rem && centerLast && i === n - rem;
        c.style.setProperty('--vdg-gc', first ? `${cols - rem + 1} / span 2` : 'span 2');
      });
    }

    this._stage.style.setProperty('--vdg-extra', extra + 'px');
    this._fechaCards = mode === 'wallet' ? [] : mode === 'fan' || mode === 'stack' ? [front] : cards;
    this._syncFechas();
    this._shown = cards;
    this._buildNav(cards, mode);
    if (mode === 'carousel') { this._startCarousel(cards); this._updateCarousel(); }
  }

  /** Fechas: enciende la placa de las cartas que corresponden al modo y reserva su lugar.
      La carta abierta (o volviendo) la tiene apagada: reaparece al llegar a su lugar. */
  _syncFechas() {
    const v = this._attr('fechas');
    const on = v !== null && !['off', 'false', 'no', '0'].includes(v.trim().toLowerCase());
    const list = on ? (this._fechaCards || []).filter(c => c && (c.getAttribute('fecha') || '').trim()) : [];
    const away = this._cur || (this._ret && this._ret.card);
    this.toggleAttribute('data-fechas', list.length > 0);
    this._cards().forEach(c => {
      if (on) c.setAttribute('data-fecha', list.includes(c) && c !== away ? 'on' : 'off');
      else c.removeAttribute('data-fecha');
    });
  }

  /** Abanico: ajusta `spread` para que todo el abanico entre en el ancho disponible
      (el de la columna que lo contiene, nunca más que la pantalla). */
  _fitSpread(n, f0) {
    if (n < 2) return f0;
    const W = this._stage.getBoundingClientRect().width;
    if (!W) return f0;
    const vw = document.documentElement.clientWidth;
    const par = this.parentElement;
    const avail = Math.min(vw, this.clientWidth || vw, (par && par.clientWidth) || vw) - 6;   // 6px de respiro para el borde dorado
    const H = W * 16 / 9;
    const kMax = (n - 1) / 2;
    const half = f => {                                // distancia del centro al borde del abanico
      const th = Math.min(12, 6 / kMax) * f * kMax * Math.PI / 180;
      const off = kMax * Math.min(40, 20 / kMax) * f / 100 * W;
      return (W / 2) * Math.cos(th) + (H / 2) * Math.sin(th) + off;
    };
    if (half(f0) * 2 <= avail) return f0;
    let lo = 0, hi = f0;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (half(mid) * 2 <= avail) lo = mid; else hi = mid;
    }
    return lo;
  }

  /** Controles del carrusel: una cuenta del rosario por carta visible. */
  _buildNav(cards, mode) {
    const v = this._attr('controls');
    const on = mode === 'carousel' && cards.length > 1 && v !== null &&
               !['off', 'false', 'no', '0'].includes(v.trim().toLowerCase());
    this.toggleAttribute('data-controls', on);
    if (!on) return;
    while (this._beads.children.length > cards.length) this._beads.lastChild.remove();
    while (this._beads.children.length < cards.length) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bead';
      b.innerHTML = '<i></i><svg viewBox="0 0 22 28" fill="none" aria-hidden="true">' +
        '<path d="M11 4 V24 M5 10.5 H17" stroke="#6b4b0c" stroke-width="6.4" stroke-linecap="round"/>' +
        '<path d="M11 4 V24 M5 10.5 H17" stroke="#ffe89a" stroke-width="3.8" stroke-linecap="round"/></svg>';
      this._beads.appendChild(b);
    }
    cards.forEach((c, i) => {
      const t = [c.getAttribute('titulo'), c.getAttribute('fecha')].filter(Boolean).join(', ');
      this._beads.children[i].setAttribute('aria-label', `Carta ${i + 1} de ${cards.length}${t ? ': ' + t : ''}`);
    });
  }

  /** Anterior / siguiente. Con toques seguidos avanza desde la carta a la que ya estaba yendo. */
  _step(d) {
    const from = this._navTo !== null && performance.now() - this._navT < 700 ? this._navTo : this._idx;
    this._goTo(from + d);
  }

  _goTo(i) {
    const cards = this._shown || [];
    i = Math.max(0, Math.min(cards.length - 1, i));
    if (!cards[i] || this._cur) return;
    this._finishReturn();                              // por si una carta todavía estaba volviendo
    this._moved = true;
    this._navTo = i;
    this._navT = performance.now();
    this._markNav(i);
    const sr = this._stage.getBoundingClientRect(), r = cards[i].getBoundingClientRect();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._stage.scrollTo({
      left: this._stage.scrollLeft + (r.left + r.width / 2) - (sr.left + sr.width / 2),
      behavior: calm ? 'auto' : 'smooth'
    });
  }

  _markNav(i) {
    [...this._beads.children].forEach((b, k) => {
      if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    this._prev.disabled = i <= 0;
    this._next.disabled = i >= this._beads.children.length - 1;
  }

  /** Carrusel: arranca centrado en la carta de `front`. Deja de intervenir apenas el visitante lo mueve. */
  _startCarousel(cards) {
    const fr = (this._attr('front') || '').trim().toLowerCase();
    if (!fr || this._moved || this._cur || this._ret) return;
    const n = cards.length;
    const i = fr === 'first' ? 0 : fr === 'last' ? n - 1 : fr === 'center' ? (n - 1) >> 1 : (parseInt(fr, 10) || 0) - 1;
    if (!cards[i]) return;
    const sr = this._stage.getBoundingClientRect(), r = cards[i].getBoundingClientRect();
    if (!sr.width || !r.width) return;
    this._stage.scrollLeft += (r.left + r.width / 2) - (sr.left + sr.width / 2);
  }

  /** Carrusel: la carta más cercana al centro es la más grande y opaca. */
  _updateCarousel() {
    if (this._mode !== 'carousel') return;
    const sr = this._stage.getBoundingClientRect();
    const cx = sr.left + sr.width / 2;
    let best = Infinity;
    this._cards().forEach(c => {
      const r = (c === this._cur && this._ph) ? this._ph.getBoundingClientRect() : c.getBoundingClientRect();
      const w = (c.offsetWidth || r.width) + 14;
      const dist = Math.abs(r.left + r.width / 2 - cx);
      const t = Math.min(1, dist / w);
      const k = this._shown.indexOf(c);
      if (k >= 0 && dist < best) { best = dist; this._idx = k; }
      c.style.setProperty('--vdg-s', (1 - t * 0.16).toFixed(3));
      c.style.setProperty('--vdg-o', (1 - t * 0.45).toFixed(3));
    });
    // Mientras viaja a una carta elegida, el rosario ya la marca; después sigue al dedo
    if (this._navTo !== null && (this._idx === this._navTo || performance.now() - this._navT > 700)) this._navTo = null;
    if (this.hasAttribute('data-controls')) this._markNav(this._navTo !== null ? this._navTo : this._idx);
  }

  _onScroll() {
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => { this._raf = 0; this._updateCarousel(); });
  }

  /* ─── Interacción ──────────────────────────────────────────────────── */
  _onClick(e) {
    if (this._suppress) { e.preventDefault(); e.stopPropagation(); return; }   // click que sigue a un swipe
    const card = e.target && e.target.closest ? e.target.closest('video-card-gold') : null;
    if (!card || card.parentElement !== this) return;
    if (this._cur) return;            // abierta: el click llega al play/pausa de la carta
    e.preventDefault();
    e.stopPropagation();              // no dejar que el botón interno haga toggle

    if (this._mode === 'carousel') {
      // Una lateral primero se centra; la central se abre
      const sr = this._stage.getBoundingClientRect();
      const r = card.getBoundingClientRect();
      const dx = (r.left + r.width / 2) - (sr.left + sr.width / 2);
      if (Math.abs(dx) > 10) { this._stage.scrollBy({ left: dx, behavior: 'smooth' }); return; }
    }
    this._open(card);
  }

  /* Pila: deslizar la carta de arriba la manda al fondo */
  _onDown(e) {
    if (this._mode !== 'stack' || this._cur) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const card = e.target && e.target.closest ? e.target.closest('video-card-gold') : null;
    if (!card || card.parentElement !== this || card !== this._order[0]) return;
    this._drag = { card, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, moved: false };
  }

  _onMove(e) {
    const d = this._drag;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { this._drag = null; return; }  // era scroll vertical
      if (Math.abs(dx) < 8) return;
      d.moved = true;
      try { d.card.setPointerCapture(e.pointerId); } catch (_) {}
      d.card.style.transition = 'none';
    }
    d.dx = dx;
    d.card.style.translate = `${dx}px 0px`;
    d.card.style.rotate = `${dx / 18}deg`;
  }

  _onUp(e) {
    const d = this._drag;
    if (!d || e.pointerId !== d.id) return;
    this._drag = null;
    if (!d.moved) return;                               // fue un toque: lo resuelve el click
    this._suppress = true;
    setTimeout(() => { this._suppress = false; }, 60);

    const card = d.card;
    const w = card.offsetWidth;
    card.style.transition = '';
    if (e.type !== 'pointercancel' && Math.abs(d.dx) > Math.max(60, w * 0.22)) {
      const sg = d.dx > 0 ? 1 : -1;
      card.style.transition = 'translate .25s ease, rotate .25s ease, opacity .25s ease';
      card.style.translate = `${sg * w * 1.15}px 0px`;
      card.style.rotate = `${sg * 14}deg`;
      card.style.opacity = '0';
      setTimeout(() => {
        card.style.transition = 'none';
        card.style.translate = '';
        card.style.rotate = '';
        card.style.opacity = '';
        if (this._order[0] === card) this._order.push(this._order.shift());
        this._layout();                                 // las demás avanzan; ésta queda al fondo
        void card.offsetHeight;
        card.style.transition = '';
      }, 260);
    } else {
      card.style.translate = '';
      card.style.rotate = '';
    }
  }

  _onEnded(e) {
    if (!this._cur || e.target !== this._cur) return;
    if (this.getAttribute('close-on-end') === 'false') return;
    clearTimeout(this._endT);
    this._endT = setTimeout(() => this._close(true), 700);
  }

  _onResize() {
    this._layout();
    if (this._cur) this._place(this._cur, true);
  }

  /* ─── Abrir / cerrar ───────────────────────────────────────────────── */
  _open(card) {
    if (!card || this._cur === card) return;
    this._finishReturn();
    if (this._cur) this._close(false);

    this._cur = card;
    this._land = !!card.hasLandscape;              // desktop + la carta trae `video-desktop`
    this.setAttribute('data-anim', '');
    this._place(card, false);
    this.setAttribute('data-open', '');
    this._syncFechas();                            // la placa de la carta abierta se desvanece
    // Desktop: `poster-desktop` sin `video-desktop` va de fondo, con velo, detrás del video vertical
    const pd = this._isDesktop && !this._land ? (card._url ? card._url('poster-desktop') : card.getAttribute('poster-desktop') || '') : '';
    this._layer = buildLayer(() => this.close(), this.getAttribute('close-position'), pd);
    this._layer.show();

    document.addEventListener('keydown', this._onKey);
    // Bloquea el scroll de la página mientras hay una carta abierta
    document.addEventListener('wheel', this._prevent, { passive: false });
    document.addEventListener('touchmove', this._prevent, { passive: false });

    if (typeof card.play === 'function') card.play();
    this.dispatchEvent(new CustomEvent('deck-open', {
      bubbles: true, composed: true, detail: { index: this._cards().indexOf(card) }
    }));
  }

  /** Deja la carta en position:fixed sobre el rect dado (su lugar en el mazo). */
  _fix(card, r) {
    const st = card.style;
    st.position = 'fixed';
    st.left = r.left + 'px';
    st.top = r.top + 'px';
    st.width = r.width + 'px';
    st.margin = '0';
    st.zIndex = String(Z_CARD);
    st.translate = 'none';
    st.opacity = '1';
  }

  /** Despega la carta y la lleva al centro, ampliada. */
  _place(card, instant) {
    const st = card.style;
    if (instant) st.transition = 'none';

    let r;
    if (this._flow) {
      if (!this._ph) {
        // Primera vez: medir su caja real (sin transform), dejar un hueco y despegarla
        const cs = getComputedStyle(card);
        const prevT = cs.transform;
        st.transition = 'none';
        st.transform = 'none';
        st.translate = 'none';
        r = card.getBoundingClientRect();
        const ph = document.createElement('div');
        ph.className = 'vdg-ph';
        const gc = card.style.getPropertyValue('--vdg-gc');
        if (gc) ph.style.setProperty('--vdg-gc', gc);       // mismo lugar en la grilla
        card.before(ph);
        this._ph = ph;
        this._fix(card, r);
        st.transform = prevT;                          // sigue viéndose igual que en reposo
        void card.offsetHeight;
        if (!instant) st.transition = '';
      } else {
        r = this._ph.getBoundingClientRect();
        this._fix(card, r);
      }
    } else {
      r = this._stage.getBoundingClientRect();         // abanico / pila / wallet: todas nacen en el escenario
      this._fix(card, r);
    }

    const first = !card.landscapeActive;
    const h = first ? card.offsetHeight : (this._restH || card.offsetHeight);   // alto vertical de reposo
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;

    if (this._land) {
      // Modal apaisado: se anima la caja (left/top/width) y el alto del video, sin escalar
      if (first) { this._restH = h; card._lsStart(h); }
      const ratio = card.landscapeRatio;
      const maxWl = Math.min(vw * 0.92, parseFloat(this.getAttribute('expanded-width-desktop')) || 1100);
      const lw = Math.min(maxWl, (vh - 112) * ratio);
      const lh = lw / ratio;
      const E = 'cubic-bezier(0.22, 1.15, 0.36, 1)';
      void card.offsetHeight;
      st.transition = instant ? 'none' : `left .62s ${E}, top .62s ${E}, width .62s ${E}, transform .62s ${E}`;
      st.left = (vw - lw) / 2 + 'px';
      st.top = (vh - lh) / 2 + 'px';
      st.width = lw + 'px';
      st.transform = 'none';
      card._lsGo(lh, instant);
      if (instant) { void card.offsetHeight; st.transition = `left .62s ${E}, top .62s ${E}, width .62s ${E}, transform .62s ${E}`; }
      return;
    }

    const maxCss = parseFloat(this.getAttribute('expanded-width')) || 440;
    const maxW = Math.min(vw * 0.94, maxCss);
    const maxH = vh - 112;                             // deja lugar a la ✕ arriba y respiro abajo
    const s = Math.min(maxW / r.width, maxH / h);
    const dx = vw / 2 - (r.left + r.width / 2);
    const dy = vh / 2 - (r.top + h / 2);
    st.transform = `translate(${dx}px, ${dy}px) scale(${s})`;

    if (instant) { void card.offsetHeight; st.transition = ''; }
  }

  _close(animate) {
    const card = this._cur;
    if (!card) return;
    this._cur = null;
    clearTimeout(this._endT);
    if (typeof card.pause === 'function') card.pause();

    this.removeAttribute('data-open');
    if (this._layer) this._layer.hide();
    document.removeEventListener('keydown', this._onKey);
    document.removeEventListener('wheel', this._prevent);
    document.removeEventListener('touchmove', this._prevent);
    this.dispatchEvent(new CustomEvent('deck-close', {
      bubbles: true, composed: true, detail: { index: this._cards().indexOf(card) }
    }));

    // Quitar los estilos inline hace que la carta vuelva a su transform de reposo (con transición)
    if (card.landscapeActive) {
      // Apaisada: vuelve a la caja de reposo (hueco o escenario) y al alto vertical
      const rr = this._ph ? this._ph.getBoundingClientRect() : this._stage.getBoundingClientRect();
      card.style.left = rr.left + 'px';
      card.style.top = rr.top + 'px';
      card.style.width = rr.width + 'px';
      card._lsBack(this._restH || rr.height);
    }
    card.style.transform = '';
    card.style.translate = '';
    const onEnd = ev => {
      if (ev.composedPath()[0] === card && (ev.propertyName === 'transform' || ev.propertyName === 'width')) this._finishReturn();
    };
    this._ret = { card, onEnd, timer: setTimeout(() => this._finishReturn(), 900) };
    card.addEventListener('transitionend', onEnd);
    if (!animate) this._finishReturn();
  }

  /** Recién cuando terminó de volver se la reincorpora al mazo. */
  _finishReturn() {
    const r = this._ret;
    if (!r) return;
    this._ret = null;
    clearTimeout(r.timer);
    r.card.removeEventListener('transitionend', r.onEnd);
    if (typeof r.card._lsEnd === 'function') r.card._lsEnd();
    this._land = false;
    const s = r.card.style;
    ['position', 'left', 'top', 'width', 'margin', 'zIndex', 'transform', 'translate', 'opacity', 'transition']
      .forEach(p => { s[p] = ''; });
    if (this._ph) { this._ph.remove(); this._ph = null; }
    if (this._layer) { this._layer.remove(); this._layer = null; }
    this.removeAttribute('data-anim');
    this._syncFechas();
    this._updateCarousel();
  }
}

if (!customElements.get('video-deck-gold')) {
  customElements.define('video-deck-gold', VideoDeckGold);
}
})();
