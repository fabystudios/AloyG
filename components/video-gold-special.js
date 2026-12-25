/**
 * <video-gold-special> — Web Component — Variante "Special"
 *
 * ATRIBUTOS:
 *   titulo         — texto del título principal. Si no se pasa, no se muestra.
 *   video-desktop  — URL de YouTube (youtu.be/... o youtube.com/watch?v=...)
 *   video-mobile   — URL del archivo mp4 vertical
 *                    Alcanza con pasar UNO de los dos videos: el dispositivo que no tiene el suyo
 *                    reproduce el del otro.
 *                    · Desktop sin video-desktop, con poster-desktop → card apaisada con ese poster;
 *                      al dar play se ve el video mobile entero, centrado sobre el poster desenfocado.
 *                    · Desktop sin video-desktop ni poster-desktop → card vertical con el video
 *                      mobile y su poster.
 *                    · Mobile sin video-mobile: lo mismo a la inversa.
 *   ancho-desktop  — ancho en desktop. Default: "80vw"
 *   badge          — texto de la píldora inferior.       Si no se pasa, no se muestra.
 *   etiqueta       — texto del badge superior centrado.  Si no se pasa, no se muestra.
 *   titulo-mobile · titulo-desktop · badge-mobile · badge-desktop · etiqueta-mobile · etiqueta-desktop
 *                  — versión por dispositivo. Si se pasa, manda SOLO en ese dispositivo (aunque
 *                    exista el general); si no se pasa, ese dispositivo usa el general.
 *                    Vacío ("") = no se muestra en ese dispositivo.
 *                    Ej: titulo="Hola" titulo-desktop=""   → "Hola" solo en mobile
 *                        badge-mobile="Nuevo"              → badge solo en mobile
 *                        titulo="Hola" titulo-desktop="Bienvenidos" → texto distinto en desktop
 *   poster-mobile  — imagen de portada para el video mobile (opcional).
 *                    Con poster: no se descarga NADA del video hasta el play.
 *                    Sin poster: se descargan solo los metadatos y se muestra el
 *                    primer frame del mp4 (el resto se baja recién al hacer play).
 *   poster-desktop — imagen de portada para desktop (opcional). Funciona con mp4 y
 *                    con YouTube (en YouTube el iframe se carga recién al hacer play).
 *                    Sin poster: mp4 → primer frame por metadatos;
 *                    YouTube → thumbnail oficial del video.
 *   sombra-mobile  — intensidad del sombreado oscuro sobre la parte baja del video, en mobile.
 *   sombra-desktop — ídem para desktop. Se configuran por separado.
 *                    Porcentaje: 100 = el actual (default si no se pasa), 50 = a la mitad,
 *                    0 = sin sombra, 150 = más oscuro y más alto. Rango 0–200. Ej: "60" o "60%".
 *
 * MODAL (opcional, estilo <video-deck-gold>): al dar play la card se despega de su
 * lugar, se centra y crece sobre un fondo glass (desenfoque + halo dorado) y reproduce.
 * Se cierra y vuelve a su lugar al terminar el video, al tocar el fondo / la ✕ / Esc.
 *   modal-desktop  — activa el modal en desktop. Con el atributo (o "on") se activa;
 *                    sin él (o con "off" / "false") reproduce en su lugar, como siempre.
 *   modal-mobile   — ídem para mobile. Se configuran por separado.
 *   expanded-width — ancho máximo (px) de la card abierta. Default: se ajusta a la pantalla.
 *   close-on-end   — "false" para que NO vuelva sola al terminar el video (queda en loop).
 *                    (Con YouTube no aplica: no hay forma de saber cuándo termina sin su API.)
 *   close-position — dónde va la ✕ (círculo dorado): top-right (default) | top-left.
 *   Eventos: modal-open, modal-close.
 *   NOTA: la card abierta usa position:fixed. Si algún contenedor padre tiene
 *   transform / filter / perspective, el navegador lo toma como referencia y la card
 *   quedaría mal centrada; en ese caso mové el componente fuera de ese contenedor.
 *
 * USO:
 *   <script src="video-gold-special.js"></script>
 *   <video-gold-special
 *     titulo="Gran Estreno"
 *     video-desktop="https://youtu.be/dQw4w9WgXcQ"
 *     video-mobile="./vertical.mp4"
 *     ancho-desktop="860px"
 *     badge="Exclusivo"
 *     etiqueta="Edición Limitada"
 *     logo="./mi-logo.png">
 *   </video-gold-special>
 */

/* ── Helpers ────────────────────────────────────────────────────────────── */

function extractYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /youtu\.be\/([^?&#]+)/,
    /[?&]v=([^&#]+)/,
    /youtube\.com\/embed\/([^?&#]+)/,
    /youtube\.com\/shorts\/([^?&#]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

function isMobile() {
  return window.matchMedia('(max-width: 768px)').matches;
}

/* ── Modal: fondo glass + botón ✕ ───────────────────────────────────────────
   Se montan en <body>: no dependen de ningún contenedor de la página
   (transform / overflow / z-index) y quedan siempre por encima. */
const _VGS_Z_BACKDROP = 2147482990, _VGS_Z_CARD = 2147482995, _VGS_Z_CLOSE = 2147483000;

function _vgsBuildLayer(onClose, pos) {
  const side = pos === 'top-left' ? 'left' : 'right';
  const bd = document.createElement('div');
  bd.style.cssText =
    `position:fixed;inset:0;z-index:${_VGS_Z_BACKDROP};opacity:0;touch-action:none;transition:opacity .45s ease;` +
    'background:radial-gradient(ellipse at 50% 48%,rgba(197,162,39,.26),transparent 60%),rgba(8,4,20,.68);' +
    '-webkit-backdrop-filter:blur(16px) saturate(1.3);backdrop-filter:blur(16px) saturate(1.3);';
  const x = document.createElement('button');
  x.type = 'button';
  x.setAttribute('aria-label', 'Cerrar');
  x.style.cssText =
    `position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);${side}:calc(env(safe-area-inset-${side},0px) + 12px);` +
    `z-index:${_VGS_Z_CLOSE};width:44px;height:44px;display:grid;place-items:center;padding:0;border-radius:50%;` +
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

/* ── Template ───────────────────────────────────────────────────────────── */

const _tplSpecial = document.createElement('template');
_tplSpecial.innerHTML = `
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Raleway:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :host { display: block; width: 100%; }

  /* Los elementos opcionales (etiqueta, badge, título) se ocultan con [hidden] */
  [hidden] { display: none !important; }

  /* Hueco que deja la card cuando se abre en modal (para que nada de la página se mueva) */
  .ph {
    margin-left: auto;
    margin-right: auto;
    visibility: hidden;
    pointer-events: none;
  }

  /* ── Outer: borde animado + glow exterior ── */
  .outer-wrap {
    margin-left: auto;
    margin-right: auto;
    width: var(--card-width, min(260px, 95vw));
    border-radius: 24px;
    padding: 3px;
    background: linear-gradient(135deg,
      #f5d06b 0%, #c9a227 25%, #fff5c0 50%, #c9a227 75%, #f5d06b 100%);
    background-size: 300% 300%;
    animation: borderFlow 4s linear infinite, cardEntrance 0.8s cubic-bezier(0.22,1,0.36,1) both;
    box-shadow:
      0 0 0 1px rgba(197,162,39,0.3),
      0 0 30px rgba(197,162,39,0.45),
      0 0 70px rgba(197,162,39,0.2),
      0 0 120px rgba(197,162,39,0.08);
    transition: box-shadow 0.4s ease;
  }

  .outer-wrap:hover {
    box-shadow:
      0 0 0 1px rgba(245,208,107,0.6),
      0 0 50px rgba(197,162,39,0.7),
      0 0 100px rgba(197,162,39,0.35),
      0 0 160px rgba(197,162,39,0.15);
  }

  @keyframes borderFlow {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes cardEntrance {
    from { opacity: 0; transform: translateY(35px) scale(0.93); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  /* ── Card interior ── */
  .card {
    position: relative;
    border-radius: 22px;
    overflow: hidden;
    background: rgba(10, 6, 22, 0.72);
    backdrop-filter: blur(28px) saturate(1.6);
    -webkit-backdrop-filter: blur(28px) saturate(1.6);
    transition: transform 0.35s ease;
  }

  .outer-wrap:hover .card { transform: scale(1.005); }

  .card::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 22px;
    background: linear-gradient(135deg,
      rgba(245,208,107,0.15) 0%,
      transparent 35%,
      transparent 65%,
      rgba(197,162,39,0.08) 100%);
    pointer-events: none;
    z-index: 3;
  }

  /* ── Esquinas ── */
  .gold-corner {
    position: absolute;
    width: 56px; height: 56px;
    pointer-events: none;
    z-index: 5;
  }
  .gc-tl { top: 0; left: 0; }
  .gc-tr { top: 0; right: 0; transform: scaleX(-1); }
  .gc-bl { bottom: 0; left: 0; transform: scaleY(-1); }
  .gc-br { bottom: 0; right: 0; transform: scale(-1,-1); }

  /* ── Badge superior centrado (etiqueta) ── */
  .badge-wrap {
    position: absolute;
    top: var(--badge-top, auto);
    bottom: var(--badge-bottom, auto);
    left: 50%;
    transform: translateX(-50%);
    z-index: 8;
    white-space: nowrap;
  }

  .badge-top {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(10,6,22,0.75);
    border: 1.5px solid rgba(245,208,107,0.7);
    border-radius: 30px;
    padding: 5px 16px;
    font-family: 'Cinzel', serif;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #f5d06b;
    text-shadow: 0 0 12px rgba(197,162,39,0.8);
    backdrop-filter: blur(8px);
    box-shadow: 0 0 16px rgba(197,162,39,0.3), inset 0 1px 0 rgba(255,245,192,0.2);
  }

  .badge-star {
    font-size: 11px;
    animation: starPulse 3s ease-in-out infinite;
    display: inline-block;
    color: #fff5c0;
  }
  @keyframes starPulse {
    0%,100% { transform: scale(1) rotate(0deg); opacity: 1; }
    50%      { transform: scale(1.4) rotate(180deg); opacity: 0.7; }
  }

  /* ── Logo flotante ── */
  .logo-wrap {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 9;
    width: 88px;
    opacity: 1;
    transition: opacity 1.2s ease;
  }

  @media (max-width: 768px) {
    .logo-wrap {
      top: 8px;
      right: 8px;
      width: 54px;
    }
  }

  .logo-wrap.logo-oculto {
    opacity: 0;
    pointer-events: none;
  }

  .logo-img {
    display: block;
    width: 100%;
    height: auto;          /* respeta el ratio original de la imagen */
    object-fit: contain;
    border-radius: 0;      /* sin recorte: la imagen flota libre */
    /* Halo luminoso multicapa */
    filter:
      drop-shadow(0 0 8px rgba(255,255,255,0.6))
      drop-shadow(0 0 18px rgba(197,162,39,0.85))
      drop-shadow(0 0 40px rgba(197,162,39,0.45))
      drop-shadow(0 0 70px rgba(197,162,39,0.2));
    animation:
      logoFloat   5s ease-in-out infinite,
      logoEntrance 1s cubic-bezier(0.22,1,0.36,1) both 0.4s;
    transition: filter 0.4s ease;
  }

  .outer-wrap:hover .logo-img {
    filter:
      drop-shadow(0 0 12px rgba(255,255,255,0.9))
      drop-shadow(0 0 28px rgba(245,208,107,1))
      drop-shadow(0 0 60px rgba(197,162,39,0.7))
      drop-shadow(0 0 100px rgba(197,162,39,0.35));
  }

  /* Flotación suave con leve balanceo */
  @keyframes logoFloat {
    0%   { transform: translateY(0px)   rotate(0deg)    scale(1); }
    25%  { transform: translateY(-7px)  rotate(1deg)    scale(1.01); }
    50%  { transform: translateY(-12px) rotate(0deg)    scale(1.02); }
    75%  { transform: translateY(-6px)  rotate(-1deg)   scale(1.01); }
    100% { transform: translateY(0px)   rotate(0deg)    scale(1); }
  }

  @keyframes logoEntrance {
    from { opacity: 0; transform: translateY(-24px) scale(0.75); }
    to   { opacity: 1; transform: translateY(0)      scale(1); }
  }

  /* Sin anillo — el halo de drop-shadow ya es suficiente para esta imagen */
  .logo-ring { display: none; }

  /* ── Área de video ── */
  .video-wrap {
    position: relative;
    width: 100%;
    overflow: hidden;
  }

  .video-wrap.landscape { aspect-ratio: 16 / 9; }
  .video-wrap.portrait  { aspect-ratio: 9 / 16; }

  iframe, video, .yt-poster {
    display: block;
    width: 100%;
    height: 100%;
    border: none;
    transition: transform 0.5s ease;
  }

  /* El poster (y el primer frame) rellenan el área sin deformarse */
  video, .yt-poster { object-fit: cover; }
  .yt-poster { cursor: pointer; }

  .outer-wrap:hover .video-wrap.portrait video { transform: scale(1.03); }

  /* ── Video prestado del otro dispositivo, presentado con el poster propio ── */
  .video-wrap.mixto video { position: relative; object-fit: contain; }
  .outer-wrap:hover .video-wrap.mixto video { transform: none; }
  .mix-fondo {
    position: absolute;
    inset: -6%;
    background-size: cover;
    background-position: center;
    filter: blur(22px) brightness(0.55);
  }
  .mix-poster {
    position: absolute;
    inset: 0;
    width: 100%; height: 100%;
    object-fit: cover;
    z-index: 1;
    pointer-events: none;
    transition: opacity 0.5s ease;
  }
  .video-wrap.viendo .mix-poster { opacity: 0; }

  .overlay {
    position: absolute;
    inset: 0;
    /* Los defaults son el sombreado original; sombra-mobile / sombra-desktop los modifican */
    background: linear-gradient(
      to bottom,
      rgba(0,0,0,0) var(--ov-start, 45%),
      rgba(6,3,18,var(--ov-a1, 0.65)) var(--ov-mid, 72%),
      rgba(6,3,18,var(--ov-a2, 0.93)) 100%
    );
    z-index: 2;
    pointer-events: none;
  }

  /* ── Botón play/pause ── */
  .play-btn {
    position: absolute;
    width: 64px; height: 64px;
    border-radius: 50%;
    border: 2.5px solid rgba(245,208,107,0.9);
    background: rgba(10,6,22,0.6);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
    transition:
      top 0.4s cubic-bezier(0.22,1,0.36,1),
      left 0.4s cubic-bezier(0.22,1,0.36,1),
      bottom 0.4s cubic-bezier(0.22,1,0.36,1),
      right 0.4s cubic-bezier(0.22,1,0.36,1),
      transform 0.4s cubic-bezier(0.22,1,0.36,1),
      width 0.4s cubic-bezier(0.22,1,0.36,1),
      height 0.4s cubic-bezier(0.22,1,0.36,1),
      background 0.25s, border-color 0.25s, box-shadow 0.25s;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    box-shadow: 0 0 22px rgba(197,162,39,0.35), inset 0 1px 0 rgba(255,245,192,0.3);
    animation: pulsePlay 2.5s ease-in-out infinite;
  }

  .play-btn.is-playing {
    top: auto; left: auto;
    bottom: 1.2rem; right: 1.3rem;
    transform: none;
    width: 34px; height: 34px;
    animation: none;
    box-shadow: 0 0 10px rgba(197,162,39,0.25);
  }

  .play-btn:not(.is-playing):hover {
    transform: translate(-50%,-50%) scale(1.12);
    background: rgba(197,162,39,0.25);
    border-color: #f5d06b;
    box-shadow: 0 0 50px rgba(197,162,39,0.7), 0 0 90px rgba(197,162,39,0.25);
    animation: none;
  }

  .play-btn.is-playing:hover {
    transform: scale(1.15);
    background: rgba(197,162,39,0.22);
  }

  @keyframes pulsePlay {
    0%,100% { box-shadow: 0 0 22px rgba(197,162,39,0.35), inset 0 1px 0 rgba(255,245,192,0.3); }
    50%      { box-shadow: 0 0 40px rgba(197,162,39,0.65), 0 0 70px rgba(197,162,39,0.2); }
  }

  .play-icon {
    width: 0; height: 0;
    border-style: solid;
    border-width: 11px 0 11px 20px;
    border-color: transparent transparent transparent rgba(245,208,107,0.95);
    margin-left: 5px;
    filter: drop-shadow(0 0 5px rgba(245,208,107,0.8));
  }

  .pause-icon { display: flex; gap: 3px; }
  .pause-bar {
    width: 3px; height: 13px;
    background: rgba(245,208,107,0.95);
    border-radius: 2px;
    filter: drop-shadow(0 0 3px rgba(245,208,107,0.7));
  }

  /* ── Info inferior ── */
  .info {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    padding: 1rem 1.3rem 1.1rem;
    z-index: 5;
  }

  .info-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .badge-bottom {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: rgba(197,162,39,0.18);
    border: 1px solid rgba(245,208,107,0.45);
    border-radius: 20px;
    padding: 3px 10px;
    font-family: 'Raleway', sans-serif;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: rgba(245,208,107,0.9);
  }

  .badge-dot {
    width: 5px; height: 5px;
    border-radius: 50%;
    background: rgba(245,208,107,0.9);
    animation: dotPulse 1.5s ease-in-out infinite;
  }
  @keyframes dotPulse {
    0%,100% { opacity:1; transform:scale(1); }
    50%     { opacity:0.4; transform:scale(0.6); }
  }

  .titulo {
    font-family: 'Cinzel', serif;
    font-size: 1.1rem;
    font-weight: 700;
    color: #f5d06b;
    letter-spacing: 0.05em;
    line-height: 1.3;
    text-shadow: 0 0 24px rgba(197,162,39,0.6), 0 1px 0 rgba(0,0,0,0.9);
    flex: 1;
  }

  .gold-line {
    height: 1px;
    margin: 0.5rem 0 0.45rem;
    background: linear-gradient(to right, rgba(197,162,39,1), rgba(245,208,107,0.5), transparent);
  }

  .meta-time {
    margin-left: auto;   /* queda a la derecha aunque no haya badge */
    font-family: 'Raleway', sans-serif;
    font-size: 11px;
    font-weight: 300;
    color: rgba(197,162,39,0.65);
    letter-spacing: 1px;
  }

  /* ── Shimmer sweep ── */
  .shimmer-bar {
    position: absolute;
    top: 0; left: -100%;
    width: 60%; height: 100%;
    background: linear-gradient(105deg,
      transparent 30%, rgba(245,208,107,0.09) 50%, transparent 70%);
    pointer-events: none;
    z-index: 6;
    animation: shimmerMove 5s ease-in-out infinite 1.5s;
  }
  @keyframes shimmerMove {
    0%  { left: -60%; }
    50% { left: 120%; }
    100%{ left: 120%; }
  }

  /* ── Partículas ── */
  .particles {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 4;
    overflow: hidden;
  }
  .particle {
    position: absolute;
    border-radius: 50%;
    background: rgba(245,208,107,0.8);
    animation: floatUp var(--dur,6s) ease-in-out infinite var(--delay,0s);
    opacity: 0;
  }
  @keyframes floatUp {
    0%   { opacity:0; transform: translateY(0) scale(0.5); }
    20%  { opacity:0.8; }
    80%  { opacity:0.3; }
    100% { opacity:0; transform: translateY(-80px) scale(1.5); }
  }
</style>

<div class="ph" id="phEl" hidden></div>
<div class="outer-wrap">
  <div class="card">
    <div class="shimmer-bar"></div>
    <div class="particles" id="particles"></div>

    <!-- Badge superior (etiqueta) -->
    <div class="badge-wrap" id="badgeWrap" hidden>
      <div class="badge-top" id="badgeTop">
        <span class="badge-star">✦</span>
        <span id="etiquetaEl"></span>
        <span class="badge-star">✦</span>
      </div>
    </div>

    <!-- Logo flotante esquina superior derecha -->
    <div class="logo-wrap" id="logoWrap" style="display:none">
      <div class="logo-ring"></div>
      <img class="logo-img" id="logoImg" src="" alt="logo" />
    </div>

    <!-- Esquinas decorativas -->
    <svg class="gold-corner gc-tl" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sg-grad-tl" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fff5c0"/>
          <stop offset="50%" stop-color="#f5d06b"/>
          <stop offset="100%" stop-color="rgba(197,162,39,0.2)"/>
        </linearGradient>
      </defs>
      <path d="M3 30 L3 6 Q3 3 6 3 L30 3" stroke="rgba(245,208,107,0.25)" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M3 30 L3 6 Q3 3 6 3 L30 3" stroke="url(#sg-grad-tl)" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="0" y="0" width="6" height="6" rx="1" fill="#f5d06b" transform="rotate(45 3 3)" opacity="0.9"/>
    </svg>
    <svg class="gold-corner gc-tr" viewBox="0 0 56 56" fill="none">
      <path d="M3 30 L3 6 Q3 3 6 3 L30 3" stroke="rgba(245,208,107,0.25)" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M3 30 L3 6 Q3 3 6 3 L30 3" stroke="#f5d06b" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="0" y="0" width="6" height="6" rx="1" fill="#f5d06b" transform="rotate(45 3 3)" opacity="0.9"/>
    </svg>
    <svg class="gold-corner gc-bl" viewBox="0 0 56 56" fill="none">
      <path d="M3 30 L3 6 Q3 3 6 3 L30 3" stroke="rgba(245,208,107,0.25)" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M3 30 L3 6 Q3 3 6 3 L30 3" stroke="#f5d06b" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="0" y="0" width="6" height="6" rx="1" fill="#f5d06b" transform="rotate(45 3 3)" opacity="0.9"/>
    </svg>
    <svg class="gold-corner gc-br" viewBox="0 0 56 56" fill="none">
      <path d="M3 30 L3 6 Q3 3 6 3 L30 3" stroke="rgba(245,208,107,0.25)" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M3 30 L3 6 Q3 3 6 3 L30 3" stroke="#f5d06b" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="0" y="0" width="6" height="6" rx="1" fill="#f5d06b" transform="rotate(45 3 3)" opacity="0.9"/>
    </svg>

    <!-- Contenedor de video -->
    <div class="video-wrap" id="videoWrap"></div>

    <!-- Info inferior -->
    <div class="info" id="infoEl" hidden>
      <div class="info-row" id="infoRow">
        <div class="badge-bottom" id="badgeBox" hidden>
          <span class="badge-dot"></span>
          <span id="badgeEl"></span>
        </div>
        <span class="meta-time" id="timeEl"></span>
      </div>
      <div class="gold-line" id="goldLine" hidden></div>
      <div class="titulo" id="titleEl" hidden></div>
    </div>
  </div>
</div>
`;

/* ── Clase ──────────────────────────────────────────────────────────────── */

class VideoGoldSpecial extends HTMLElement {
  static get observedAttributes() {
    return [
      'titulo',
      'video-desktop',
      'video-mobile',
      'ancho-desktop',
      'badge',
      'etiqueta',
      'logo',
      'logo-duracion',
      'poster-mobile',
      'poster-desktop',
      'sombra-mobile',
      'sombra-desktop',
      'titulo-mobile',
      'titulo-desktop',
      'badge-mobile',
      'badge-desktop',
      'etiqueta-mobile',
      'etiqueta-desktop'
    ];
  }

  connectedCallback() {
    this._shadow = this.attachShadow({ mode: 'open' });
    this._shadow.appendChild(_tplSpecial.content.cloneNode(true));

    this._titleEl   = this._shadow.getElementById('titleEl');
    this._timeEl    = this._shadow.getElementById('timeEl');
    this._badgeEl   = this._shadow.getElementById('badgeEl');
    this._etiquetaEl= this._shadow.getElementById('etiquetaEl');
    this._badgeWrap = this._shadow.getElementById('badgeWrap');
    this._badgeBox  = this._shadow.getElementById('badgeBox');
    this._infoEl    = this._shadow.getElementById('infoEl');
    this._infoRow   = this._shadow.getElementById('infoRow');
    this._goldLine  = this._shadow.getElementById('goldLine');
    this._logoWrap  = this._shadow.getElementById('logoWrap');
    this._logoImg   = this._shadow.getElementById('logoImg');
    this._videoWrap = this._shadow.getElementById('videoWrap');
    this._outer     = this._shadow.querySelector('.outer-wrap');
    this._phEl      = this._shadow.getElementById('phEl');
    this._playing   = false;

    // Estado del modal
    this._modalOpen = false;
    this._modalRet  = null;     // retorno en curso (card volviendo a su lugar)
    this._mBase     = null;     // rect base de la card al abrir
    this._layer     = null;     // fondo glass + ✕ (en <body>)
    this._endT      = 0;
    this._stopVideo = null;     // pausa el mp4 y restaura el botón (lo define _bindVideo)
    this._onModalKey    = e => { if (e.key === 'Escape') this._closeModal(true); };
    this._onModalResize = () => this._placeModal(true);
    this._prevent       = e => e.preventDefault();

    this._applyStatic();
    this._render();
    this._spawnParticles();

    this._mq = window.matchMedia('(max-width: 768px)');
    this._mqHandler = () => { this._closeModal(false); this._render(); };
    this._mq.addEventListener('change', this._mqHandler);
  }

  disconnectedCallback() {
    this._mq && this._mq.removeEventListener('change', this._mqHandler);
    this._io && this._io.disconnect();
    this._closeModal(false);
  }

  attributeChangedCallback(name, _old, val) {
    if (!this._shadow) return;
    if (/^(titulo|badge|etiqueta)(-mobile|-desktop)?$/.test(name)) { this._syncTexts(); return; }
    if (name === 'logo')     { this._applyLogo(val); return; }
    if (name === 'sombra-mobile' || name === 'sombra-desktop') { this._applyShade(isMobile()); return; }
    this._closeModal(false);
    this._render();
  }

  /* Aplica los atributos que no dependen del breakpoint */
  _applyStatic() {
    this._syncTexts();
    this._applyLogo(this.getAttribute('logo'));
  }

  /**
   * Texto de titulo / badge / etiqueta para el dispositivo actual.
   * Si existe la versión del dispositivo (`titulo-mobile`, `titulo-desktop`) manda ella,
   * aunque esté vacía (vacío = no se muestra en ese dispositivo).
   * Si no existe, se usa la general (`titulo`).
   */
  _textFor(name) {
    const specific = this.getAttribute(`${name}-${isMobile() ? 'mobile' : 'desktop'}`);
    return ((specific !== null ? specific : this.getAttribute(name)) || '').trim();
  }

  /* titulo / badge / etiqueta: si no vienen (o vienen vacíos) el elemento no se muestra */
  _syncTexts() {
    const titulo   = this._textFor('titulo');
    const badge    = this._textFor('badge');
    const etiqueta = this._textFor('etiqueta');

    this._titleEl.textContent    = titulo;
    this._badgeEl.textContent    = badge;
    this._etiquetaEl.textContent = etiqueta;

    this._titleEl.hidden   = !titulo;
    this._badgeBox.hidden  = !badge;
    this._badgeWrap.hidden = !etiqueta;

    this._syncInfo();
  }

  /* Oculta los contenedores del bloque inferior que quedaron vacíos
     (fila badge/tiempo, línea dorada y el bloque entero) */
  _syncInfo() {
    const hasTitle = !this._titleEl.hidden;
    const hasRow   = !this._badgeBox.hidden || !!this._timeEl.textContent;

    this._infoRow.hidden  = !hasRow;
    this._goldLine.hidden = !(hasTitle && hasRow);
    this._infoEl.hidden   = !(hasTitle || hasRow);
  }

  /**
   * Sombreado oscuro sobre la parte baja del video (sombra-mobile / sombra-desktop).
   * Porcentaje: 100 = el actual (también si no se pasa nada), 0 = sin sombra,
   * más de 100 = más oscuro (el degradé además sube y cubre más alto). Rango 0–200.
   */
  _applyShade(mobile) {
    const st  = this._outer.style;
    const raw = this.getAttribute(mobile ? 'sombra-mobile' : 'sombra-desktop');
    const pct = parseFloat(raw);                       // acepta "60" o "60%"
    const vars = ['--ov-start', '--ov-mid', '--ov-a1', '--ov-a2'];
    if (!isFinite(pct)) { vars.forEach(v => st.removeProperty(v)); return; }

    const f     = Math.min(2, Math.max(0, pct / 100));
    const extra = Math.max(0, f - 1);                  // solo al subir de 100 se extiende hacia arriba
    const start = Math.max(0, 45 - 25 * extra);
    const mid   = Math.max(start + 1, 72 - 20 * extra);
    st.setProperty('--ov-start', start.toFixed(1) + '%');
    st.setProperty('--ov-mid',   mid.toFixed(1) + '%');
    st.setProperty('--ov-a1', Math.min(1, 0.65 * f).toFixed(3));
    st.setProperty('--ov-a2', Math.min(1, 0.93 * f).toFixed(3));
  }

  _applyLogo(url) {
    if (url) {
      this._logoImg.src = url;
      this._logoWrap.style.display = 'block';
    } else {
      this._logoWrap.style.display = 'none';
    }
  }

  _render() {
    // Limpieza al cambiar de breakpoint / atributos
    this._io && this._io.disconnect();
    this._playing = false;
    this._stopVideo = null;
    this._logoWrap.classList.remove('logo-oculto');

    const videoDesktop  = this.getAttribute('video-desktop')  || '';
    const videoMobile   = this.getAttribute('video-mobile')   || '';
    const anchoDesktop  = this.getAttribute('ancho-desktop')  || '80vw';
    const posterMobileAttr  = this.getAttribute('poster-mobile');
    const posterDesktopAttr = this.getAttribute('poster-desktop');
    const mobile = isMobile();
    this._applyShade(mobile);
    this._syncTexts();                 // titulo / badge / etiqueta pueden diferir entre mobile y desktop

    // Video y poster propios del dispositivo; si no tiene video, usa el del otro
    const videoPropio  = mobile ? videoMobile : videoDesktop;
    const video        = videoPropio || (mobile ? videoDesktop : videoMobile);
    const prestado     = !videoPropio && !!video;
    const posterPropio = (mobile ? posterMobileAttr : posterDesktopAttr) || '';
    const posterOtro   = (mobile ? posterDesktopAttr : posterMobileAttr) || '';
    const poster       = posterPropio || (prestado ? posterOtro : '');

    // Prestado con poster propio → la card conserva la forma del dispositivo ("mixto").
    // Prestado sin poster propio → la card toma la forma del video que se muestra.
    const mixto    = prestado && !!posterPropio;
    const vertical = prestado && !mixto ? !mobile : mobile;

    // Detectar si el video es YouTube o mp4
    const ytId = extractYouTubeId(video);

    let ancho = mobile ? 'min(260px, 95vw)' : anchoDesktop;
    if (mobile && !vertical) ancho = '92vw';                                    // apaisada en mobile
    if (!mobile && vertical) ancho = `min(${anchoDesktop}, 340px, 45vh)`;       // vertical en desktop: que entre en pantalla
    this._outer.style.setProperty('--card-width', ancho);
    this._outer.style.setProperty('--badge-top',    mobile || vertical ? '14px' : 'auto');
    this._outer.style.setProperty('--badge-bottom', mobile || vertical ? 'auto' : '72px');
    this._videoWrap.className = `video-wrap ${vertical ? 'portrait' : 'landscape'}`;

    if (ytId) {
      // YouTube — "facade": se muestra solo el poster (o el thumbnail oficial)
      // y el iframe se crea recién cuando el usuario hace play.
      this._videoWrap.innerHTML = `
        <img class="yt-poster" id="ytPoster" src="${poster || `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`}" alt="" />
        <div class="overlay"></div>
        <button class="play-btn" id="playBtn" aria-label="Reproducir">
          <span class="play-icon"></span>
        </button>
      `;
      this._timeEl.textContent = '';

      const img = this._shadow.getElementById('ytPoster');
      const btn = this._shadow.getElementById('playBtn');

      // maxresdefault no existe en todos los videos → caer a hqdefault
      if (!poster) {
        const hq = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
        const fallback = () => { if (img.src !== hq) img.src = hq; };
        img.addEventListener('error', fallback, { once: true });
        img.addEventListener('load', () => { if (img.naturalWidth <= 120) fallback(); }, { once: true });
      }

      const cargarIframe = () => {
        if (this._modalEnabled() && !this._modalOpen) this._openModal();
        const embedSrc = `https://www.youtube.com/embed/${ytId}?rel=0&modestbranding=1&color=white&autoplay=1&playsinline=1`;
        this._videoWrap.innerHTML = `
          <iframe src="${embedSrc}" allowfullscreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture">
          </iframe>
          <div class="overlay"></div>
        `;
      };
      btn.addEventListener('click', cargarIframe);
      img.addEventListener('click', cargarIframe);

    } else if (video) {
      // mp4 — con poster: solo la imagen, el video no se descarga hasta el play
      //       sin poster: primer frame del mp4 vía metadatos (preload="metadata")
      // El poster va en una capa propia (no en el atributo poster del <video>):
      // así puede volver a verse al cerrar el modal
      this._videoWrap.classList.toggle('mixto', mixto);
      this._videoWrap.innerHTML = `
        ${mixto ? '<div class="mix-fondo"></div>' : ''}
        <video id="vid" data-src="${video}" loop playsinline></video>
        ${poster ? `<img class="mix-poster" src="${poster}" alt="" />` : ''}
        <div class="overlay"></div>
        <button class="play-btn" id="playBtn" aria-label="Reproducir / Pausar">
          <span class="play-icon" id="playIcon"></span>
        </button>
      `;
      this._timeEl.textContent = '0:00';
      this._bindVideo(mobile || vertical);
      this._setupLazyVideo(!!poster);

      if (mixto) {
        this._videoWrap.querySelector('.mix-fondo').style.backgroundImage = `url("${poster}")`;
      }
      if (poster) {
        // El poster se va recién cuando el video ya tiene imagen; vuelve al cerrar el modal
        const vid = this._shadow.getElementById('vid');
        vid.addEventListener('playing', () => this._videoWrap.classList.add('viendo'));
      }

    } else if (!mobile && posterPropio) {
      // Sin ningún video: mostrar imagen estática
      this._videoWrap.innerHTML = `
        <img src="${posterPropio}" style="width:100%;height:100%;object-fit:cover;display:block;" alt="" />
        <div class="overlay"></div>
      `;
      this._timeEl.textContent = '';

    } else {
      this._videoWrap.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;height:100%;color:rgba(245,208,107,0.5);font-family:'Raleway',sans-serif;font-size:13px;letter-spacing:2px;">
          Sin video configurado
        </div>`;
      this._timeEl.textContent = '';
    }

    // El texto del tiempo cambia según el tipo de video → re-evaluar el bloque inferior
    this._syncInfo();
  }

  /**
   * Con poster  → preload="none": no se descarga nada hasta el play.
   * Sin poster  → preload="metadata": solo metadatos + primer frame.
   * El src se asigna recién cuando la card está cerca del viewport.
   */
  _setupLazyVideo(hasPoster) {
    const vid = this._shadow.getElementById('vid');
    if (!vid) return;
    vid.preload = hasPoster ? 'none' : 'metadata';

    this._io && this._io.disconnect();
    if ('IntersectionObserver' in window) {
      this._io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) {
          this._ensureVideoSrc(vid);
          this._io.disconnect();
        }
      }, { rootMargin: '200px', threshold: 0 });
      this._io.observe(vid);
    } else {
      this._ensureVideoSrc(vid);
    }
  }

  /* Asigna el src una sola vez. "#t=0.001" hace que iOS/Safari pinte el primer frame. */
  _ensureVideoSrc(vid) {
    if (vid.getAttribute('src')) return;
    const src = vid.dataset.src;
    vid.src = src.includes('#') ? src : `${src}#t=0.001`;
  }

  _bindVideo(ocultaLogo) {
    const vid  = this._shadow.getElementById('vid');
    const btn  = this._shadow.getElementById('playBtn');
    const icon = this._shadow.getElementById('playIcon');
    if (!vid || !btn) return;

    const duracion = parseFloat(this.getAttribute('logo-duracion') ?? '4') * 1000;
    let logoTimer = null;

    const ocultarLogo = () => {
      this._logoWrap.classList.add('logo-oculto');
    };

    const mostrarLogo = () => {
      clearTimeout(logoTimer);
      this._logoWrap.classList.remove('logo-oculto');
    };

    const arrancarTimer = () => {
      clearTimeout(logoTimer);
      logoTimer = setTimeout(ocultarLogo, duracion);
    };

    const pausar = () => {
      vid.pause();
      this._playing = false;
      btn.classList.remove('is-playing');
      icon.className = 'play-icon';
      icon.innerHTML = '';
      btn.style.animation = '';
      if (ocultaLogo) mostrarLogo();
    };
    this._stopVideo = pausar;     // lo usa el modal al cerrarse

    btn.addEventListener('click', () => {
      if (this._playing) {
        pausar();
      } else {
        // Modal activado para este dispositivo: la card se despega y se amplía antes de reproducir
        if (this._modalEnabled() && !this._modalOpen) this._openModal();

        // Recién acá se pide el video completo
        this._ensureVideoSrc(vid);
        vid.preload = 'auto';
        vid.play().catch(() => {});
        this._playing = true;
        btn.classList.add('is-playing');
        icon.className = 'pause-icon';
        icon.innerHTML = '<div class="pause-bar"></div><div class="pause-bar"></div>';
        btn.style.animation = 'none';
        if (ocultaLogo) arrancarTimer();
      }
    });

    vid.addEventListener('timeupdate', () => {
      const t = vid.currentTime || 0;
      const m = Math.floor(t / 60);
      const s = Math.floor(t % 60).toString().padStart(2, '0');
      this._timeEl.textContent = `${m}:${s}`;
    });

    vid.addEventListener('ended', () => {
      this._playing = false;
      btn.classList.remove('is-playing');
      icon.className = 'play-icon';
      icon.innerHTML = '';
      btn.style.animation = '';
      if (ocultaLogo) mostrarLogo();

      // En modal: al terminar vuelve a su lugar (el video queda en el primer frame)
      if (this._modalOpen && this._closeOnEnd()) {
        clearTimeout(this._endT);
        this._endT = setTimeout(() => {
          vid.currentTime = 0;
          this._closeModal(true);
        }, 700);
      }
    });
  }

  /* ── Modal (ampliar al dar play) ──────────────────────────────────────────── */

  /** ¿Está activado el modal para el dispositivo actual? (modal-desktop / modal-mobile) */
  _modalEnabled() {
    const attr = isMobile() ? 'modal-mobile' : 'modal-desktop';
    if (!this.hasAttribute(attr)) return false;
    const v = (this.getAttribute(attr) || '').trim().toLowerCase();
    return !['off', 'false', '0', 'no'].includes(v);
  }

  _closeOnEnd() {
    const v = (this.getAttribute('close-on-end') || '').trim().toLowerCase();
    return !['false', 'off', '0', 'no'].includes(v);
  }

  _modalTransition(opening) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'none';
    // leve rebote al abrir; más suave al volver
    const ease = opening ? 'cubic-bezier(0.22,1.15,0.36,1)' : 'cubic-bezier(0.4,0,0.2,1)';
    const t = opening ? '0.62s' : '0.5s';
    return `translate ${t} ${ease}, scale ${t} ${ease}, box-shadow 0.4s ease`;
  }

  /** Despega la card (position:fixed sobre su propio lugar) y la lleva al centro, ampliada. */
  _openModal() {
    if (this._modalOpen) return;
    this._finishModalReturn();

    const el = this._outer, st = el.style;
    const r = el.getBoundingClientRect();
    this._mBase = { left: r.left, top: r.top, width: r.width };

    // Hueco: mantiene el tamaño del componente en la página mientras la card está despegada
    this._phEl.style.width  = r.width + 'px';
    this._phEl.style.height = r.height + 'px';
    this._phEl.hidden = false;

    st.transition = 'none';
    st.position   = 'fixed';
    st.left       = r.left + 'px';
    st.top        = r.top + 'px';
    st.width      = r.width + 'px';
    st.margin     = '0';
    st.zIndex     = String(_VGS_Z_CARD);
    void el.offsetHeight;                              // registra el estado de reposo para que haya transición

    this._modalOpen = true;

    // Para que el video dispare "ended" (con loop nunca termina)
    const vid = this._shadow.getElementById('vid');
    if (vid && this._closeOnEnd()) vid.loop = false;

    st.transition = this._modalTransition(true);
    this._placeModal(false);

    this._layer = _vgsBuildLayer(() => this._closeModal(true), this.getAttribute('close-position'));
    this._layer.show();

    document.addEventListener('keydown', this._onModalKey);
    window.addEventListener('resize', this._onModalResize);
    // Bloquea el scroll de la página mientras hay una card abierta
    document.addEventListener('wheel', this._prevent, { passive: false });
    document.addEventListener('touchmove', this._prevent, { passive: false });

    this.dispatchEvent(new CustomEvent('modal-open', { bubbles: true, composed: true }));
  }

  /** Centra la card y la escala para que entre en pantalla (sin pisar el `transform` de su animación de entrada). */
  _placeModal(instant) {
    const b = this._mBase;
    if (!b || !this._modalOpen) return;
    const el = this._outer, st = el.style;

    const h   = el.offsetHeight;
    const vw  = document.documentElement.clientWidth;
    const vh  = window.innerHeight;
    const cap = parseFloat(this.getAttribute('expanded-width')) || Infinity;
    const maxW = Math.min(vw * 0.94, cap);
    const maxH = Math.max(vh - 112, 120);              // deja lugar a la ✕ arriba y respiro abajo
    const s  = Math.min(maxW / b.width, maxH / h);
    const dx = vw / 2 - (b.left + b.width / 2);
    const dy = vh / 2 - (b.top + h / 2);

    if (instant) st.transition = 'none';
    st.translate = `${dx}px ${dy}px`;
    st.scale     = String(s);
    if (instant) { void el.offsetHeight; st.transition = this._modalTransition(true); }
  }

  _closeModal(animate) {
    if (!this._modalOpen) { this._finishModalReturn(); return; }
    this._modalOpen = false;
    clearTimeout(this._endT);

    // mp4: pausa y restaura el botón de play
    if (this._stopVideo) this._stopVideo();
    this._videoWrap.classList.remove('viendo');        // vuelve a verse el poster propio
    const vid = this._shadow.getElementById('vid');
    if (vid) vid.loop = true;

    if (this._layer) this._layer.hide();
    document.removeEventListener('keydown', this._onModalKey);
    window.removeEventListener('resize', this._onModalResize);
    document.removeEventListener('wheel', this._prevent);
    document.removeEventListener('touchmove', this._prevent);
    this.dispatchEvent(new CustomEvent('modal-close', { bubbles: true, composed: true }));

    // YouTube: volver a la portada (quitar el iframe corta el audio)
    if (this._videoWrap.querySelector('iframe')) this._render();

    // Quitar translate/scale hace que la card vuelva a su lugar (con transición)
    const el = this._outer;
    const instant = !animate || this._modalTransition(false) === 'none';
    el.style.transition = this._modalTransition(false);
    el.style.translate = '';
    el.style.scale = '';

    const onEnd = ev => {
      if (ev.target === el && (ev.propertyName === 'translate' || ev.propertyName === 'scale')) this._finishModalReturn();
    };
    this._modalRet = { onEnd, timer: setTimeout(() => this._finishModalReturn(), 900) };
    el.addEventListener('transitionend', onEnd);
    if (instant) this._finishModalReturn();
  }

  /** Recién cuando terminó de volver se la reincorpora al flujo de la página. */
  _finishModalReturn() {
    const r = this._modalRet;
    if (r) {
      this._modalRet = null;
      clearTimeout(r.timer);
      this._outer.removeEventListener('transitionend', r.onEnd);
    }
    if (this._modalOpen) return;
    const s = this._outer.style;
    ['position', 'left', 'top', 'width', 'margin', 'zIndex', 'translate', 'scale', 'transition']
      .forEach(p => { s[p] = ''; });
    this._phEl.hidden = true;
    if (this._layer) { this._layer.remove(); this._layer = null; }
  }

  _spawnParticles() {
    const container = this._shadow.getElementById('particles');
    if (!container) return;
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.cssText = `
        left: ${Math.random() * 100}%;
        bottom: ${Math.random() * 40}%;
        --dur: ${4 + Math.random() * 5}s;
        --delay: -${Math.random() * 6}s;
        width: ${1 + Math.random() * 2}px;
        height: ${1 + Math.random() * 2}px;
      `;
      container.appendChild(p);
    }
  }
}

customElements.define('video-gold-special', VideoGoldSpecial);
