/**
 * <video-card-gold> — Web Component
 * Glassmorfismo moderno con bordes dorados y efectos premium.
 * Se centra solo y se adapta a cualquier pantalla sin parámetro de modo.
 *
 * ATRIBUTOS:
 *   titulo  — texto del título (si falta, no se muestra)
 *   badge   — texto del badge (si falta, no se muestra)
 *   fecha   — texto de la fecha (ej. "26 de Diciembre"). Solo se ve dentro de un <video-deck-gold> que
 *             la habilite con fechas="on": se dibuja debajo de la carta, en una placa dorada.
 *   video   — URL del video (mp4 recomendado)
 *   poster  — imagen de portada. Si se define, el video NO se descarga
 *             hasta que el usuario presiona play.
 *
 *   base-path — carpeta de los archivos (ej. "./asantos/"). Normalmente se pone una sola vez en el
 *             <video-deck-gold>, y vale para video, poster, video-desktop y poster-desktop de todas
 *             sus cartas. Puesto en una carta, vale solo para ella y le gana al del mazo.
 *             Se antepone solo a nombres sueltos ("27dic.mp4", "img/27dic.webp"). Quedan como están
 *             los links (http, https, YouTube) y las rutas que empiezan con ./ ../ o /
 *
 * RENDIMIENTO:
 *   - Con poster: cero descarga de video hasta el primer play.
 *   - Sin poster: se carga solo la metadata (primer frame) cuando la tarjeta es visible.
 *   - Un solo video a la vez: al dar play, las demás tarjetas se pausan.
 *   - Al cambiar el atributo `video` se libera lo descargado del anterior.
 *
 *   expandable      — (opcional) al tocar la tarjeta se despega, se centra y crece sobre
 *                     un fondo glass con una ✕ para cerrar, y reproduce. Al terminar el
 *                     video, o al tocar el fondo / la ✕ / Esc, vuelve a su lugar.
 *                     Dentro de <video-deck-gold> se ignora (el mazo trae su propio efecto).
 *   expanded-width  — ancho máximo (px) de la tarjeta expandida. Default: 440.
 *   close-on-end    — "false" para que NO vuelva sola al terminar el video.
 *   close-position  — dónde va la ✕: top-right (default) | top-left.
 *
 * VIDEO DE YOUTUBE EN `video`: además de un mp4, `video` acepta un link de YouTube (incluidos los Shorts:
 *   video="https://www.youtube.com/shorts/XXXXXXXXXXX"). Al dar play se monta el reproductor de YouTube
 *   dentro de la tarjeta (con sus controles); al terminar vuelve el poster con su botón de play. Pasa siempre
 *   `poster` (sin él se intenta usar la miniatura de YouTube). Dentro de un mazo funciona igual.
 *
 * VERSIÓN APAISADA (solo desktop, >= 769px):
 *   video-desktop   — video apaisado: un mp4/webm, o un link de YouTube (watch, youtu.be, shorts,
 *                     embed o live). Al abrir la tarjeta ampliada (en <video-deck-gold> o con
 *                     `expandable`), en desktop el modal se hace apaisado y reproduce ESTE video.
 *                     Con YouTube se usa el reproductor de YouTube dentro del modal (sus propios
 *                     controles), y se carga recién al elegir la carta; al terminar el video el
 *                     modal vuelve solo, igual que con un mp4.
 *   poster-desktop  — (opcional) imagen del video apaisado; si falta se usa `poster`.
 *   desktop-ratio   — (opcional) proporción del video apaisado. Default: 16/9.
 *   expanded-width-desktop — (opcional) ancho máximo (px) del modal apaisado. Default: 1100.
 *   Sin `video-desktop` todo queda exactamente como antes. En mobile se ignora.
 *   Si la tarjeta está en reposo (mazo cerrado, o sin `expandable`) siempre se ve vertical.
 *
 * VARIABLE CSS:
 *   --vcg-w — ancho de la tarjeta (por defecto 260px). Ej: video-card-gold { --vcg-w: 300px }
 *
 * API / EVENTOS:
 *   el.play() · el.pause() · el.playing · el.expand() · el.collapse() · el.expanded
 *   eventos: vcg-play, vcg-pause, vcg-ended, vcg-expand, vcg-collapse (burbujean)
 *
 * USO (una sola línea, funciona en desktop y mobile):
 *   <script src="video-card-gold.js"></script>
 *   <video-card-gold titulo="Mi Película" video="./mi-video.mp4"></video-card-gold>
 */

(() => {
const _tpl = document.createElement('template');
_tpl.innerHTML = `
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Raleway:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  [hidden] { display: none !important; }

  /* El host ocupa todo el ancho disponible */
  :host {
    display: block;
    width: 100%;
  }

  /* Ocultar en mobile si tiene atributo hide-mobile */
  @media (max-width: 767px) {
    :host([hide-mobile]) {
      display: none !important;
    }
  }

  :host([expandable]) .card { cursor: pointer; }

  /* ─── Versión apaisada (modal en desktop) ────────────────────────── */
  .card[data-landscape] .info { padding: 1.5rem 2rem; }
  .card[data-landscape] .titulo { font-size: 1.7rem; }
  .card[data-landscape] .badge { font-size: 12px; padding: 4px 14px; margin-bottom: 0.7rem; }
  .card[data-landscape] .meta-time { font-size: 13px; }
  /* Con YouTube el reproductor trae sus controles: el botón de la tarjeta no debe taparlos */
  .card[data-yt] .play-btn { display: none; }
  .card[data-landscape] .overlay {
    background: linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(8,4,20,0.65) 85%, rgba(8,4,20,0.9) 100%);
  }

  /* ─── Card shell ─────────────────────────────────────────────────── */
  .card {
    /* Ancho: máximo 260px (configurable con --vcg-w) pero nunca más del 95% del viewport */
    width: min(var(--vcg-w, 260px), 95vw);
    /* Centrado automático sin importar el contenedor */
    margin-left: auto;
    margin-right: auto;

    position: relative;
    border-radius: 20px;
    overflow: hidden;
    background: rgba(15, 10, 30, 0.55);
    backdrop-filter: blur(22px) saturate(1.4);
    -webkit-backdrop-filter: blur(22px) saturate(1.4);
    box-shadow:
      0 0 0 1.5px rgba(197, 162, 39, 0.6),
      0 0 0 3px rgba(197, 162, 39, 0.12),
      0 8px 40px rgba(0, 0, 0, 0.55),
      inset 0 1px 0 rgba(245, 208, 107, 0.25),
      inset 0 -1px 0 rgba(197, 162, 39, 0.1);
    animation: cardEntrance 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
    transition: box-shadow 0.35s ease, transform 0.35s ease;
  }

  @keyframes cardEntrance {
    from { opacity: 0; transform: translateY(30px) scale(0.94); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  .card:hover {
    box-shadow:
      0 0 0 1.5px rgba(245, 208, 107, 0.9),
      0 0 0 3px rgba(197, 162, 39, 0.25),
      0 0 40px rgba(197, 162, 39, 0.2),
      0 16px 60px rgba(0, 0, 0, 0.6),
      inset 0 1px 0 rgba(245, 208, 107, 0.4),
      inset 0 -1px 0 rgba(197, 162, 39, 0.15);
    transform: translateY(-4px);
  }

  /* Reflejo glass interno */
  .card::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 20px;
    background: linear-gradient(135deg,
      rgba(245, 208, 107, 0.12) 0%,
      transparent 40%,
      transparent 60%,
      rgba(197, 162, 39, 0.06) 100%);
    pointer-events: none;
    z-index: 3;
  }

  /* ─── Esquinas doradas decorativas ───────────────────────────────── */
  .gold-corner {
    position: absolute;
    width: 40px;
    height: 40px;
    pointer-events: none;
    z-index: 4;
  }
  .gc-tl { top: 0; left: 0; }
  .gc-tr { top: 0; right: 0; transform: scaleX(-1); }
  .gc-bl { bottom: 0; left: 0; transform: scaleY(-1); }
  .gc-br { bottom: 0; right: 0; transform: scale(-1, -1); }

  /* ─── Video ──────────────────────────────────────────────────────── */
  .video-wrap {
    position: relative;
    width: 100%;
    /* Ratio 9:16 nativo — no requiere altura fija */
    aspect-ratio: 9 / 16;
    overflow: hidden;
  }

  video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
  }

  .card:hover video { transform: scale(1.03); }

  .overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(0, 0, 0, 0) 40%,
      rgba(8, 4, 20, 0.7) 75%,
      rgba(8, 4, 20, 0.92) 100%
    );
    z-index: 2;
  }

  /* ─── Botón Play / Pause ─────────────────────────────────────────── */
  .play-btn {
    position: absolute;
    width: 56px; height: 56px;
    border-radius: 50%;
    border: 2px solid rgba(245, 208, 107, 0.85);
    background: rgba(15, 10, 30, 0.55);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
    transition: top 0.4s cubic-bezier(0.22,1,0.36,1),
                left 0.4s cubic-bezier(0.22,1,0.36,1),
                bottom 0.4s cubic-bezier(0.22,1,0.36,1),
                right 0.4s cubic-bezier(0.22,1,0.36,1),
                transform 0.4s cubic-bezier(0.22,1,0.36,1),
                width 0.4s cubic-bezier(0.22,1,0.36,1),
                height 0.4s cubic-bezier(0.22,1,0.36,1),
                background 0.25s ease, border-color 0.25s, box-shadow 0.25s;
    /* Estado inicial: centrado (play) */
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    box-shadow: 0 0 18px rgba(197, 162, 39, 0.3), inset 0 1px 0 rgba(255, 245, 192, 0.3);
    animation: pulsePlay 2.5s ease-in-out infinite;
  }

  /* Cuando está en modo pausa: esquina inferior derecha, más pequeño */
  .play-btn.is-playing {
    top: auto; left: auto;
    bottom: 1.15rem; right: 1.2rem;
    transform: none;
    width: 32px; height: 32px;
    animation: none;
    box-shadow: 0 0 10px rgba(197, 162, 39, 0.25);
  }

  @keyframes pulsePlay {
    0%, 100% { box-shadow: 0 0 18px rgba(197, 162, 39, 0.3), inset 0 1px 0 rgba(255, 245, 192, 0.3); }
    50%       { box-shadow: 0 0 32px rgba(197, 162, 39, 0.55), 0 0 60px rgba(197, 162, 39, 0.15), inset 0 1px 0 rgba(255, 245, 192, 0.4); }
  }

  .play-btn:hover {
    background: rgba(197, 162, 39, 0.22);
    border-color: rgba(245, 208, 107, 1);
    box-shadow: 0 0 40px rgba(197, 162, 39, 0.6), 0 0 80px rgba(197, 162, 39, 0.2);
  }

  .play-btn:not(.is-playing):hover {
    transform: translate(-50%, -50%) scale(1.12);
    animation: none;
  }

  .play-btn.is-playing:hover {
    transform: scale(1.12);
  }

  .play-icon {
    width: 0; height: 0;
    border-style: solid;
    border-width: 10px 0 10px 18px;
    border-color: transparent transparent transparent rgba(245, 208, 107, 0.95);
    margin-left: 4px;
    filter: drop-shadow(0 0 4px rgba(245, 208, 107, 0.7));
  }

  .pause-icon { display: flex; gap: 3px; }
  .pause-bar {
    width: 3px; height: 12px;
    background: rgba(245, 208, 107, 0.95);
    border-radius: 2px;
    filter: drop-shadow(0 0 3px rgba(245, 208, 107, 0.7));
  }

  /* ─── Placa dorada con la fecha (la enciende el mazo con data-fecha="on" | "off") ─── */
  .placa {
    display: none;
    position: absolute;
    top: calc(100% + var(--vcg-fecha-gap, 14px));
    left: 50%;
    transform: translateX(-50%);
    width: max-content;
    max-width: 96%;
    height: 34px;
    align-items: center;
    padding: 0 24px;
    border-radius: 9px;
    overflow: hidden;
    background: linear-gradient(180deg, #fff3bd 0%, #f0cd68 22%, #d9ab3a 52%, #b98a22 80%, #dcb24a 100%);
    box-shadow:
      0 0 0 1px #7d5a10,
      0 5px 12px rgba(0, 0, 0, 0.5),
      inset 0 1px 0 rgba(255, 255, 255, 0.85),
      inset 0 -2px 2px rgba(96, 64, 6, 0.55),
      inset 0 0 0 3px rgba(255, 238, 170, 0.35),
      inset 0 0 0 4px rgba(112, 78, 12, 0.4);
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.25s ease, visibility 0.25s;
  }
  :host([data-fecha]) .placa:not([hidden]) { display: flex; }
  :host([data-fecha="on"]) .placa { opacity: 1; visibility: visible; }
  /* remaches de los costados */
  .placa::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 12px 50%, #fff6cf 0 1px, #8a6414 2.2px, transparent 3px),
      radial-gradient(circle at calc(100% - 12px) 50%, #fff6cf 0 1px, #8a6414 2.2px, transparent 3px);
  }
  /* brillo suave que la cruza cada tanto */
  .placa::after {
    content: '';
    position: absolute;
    top: 0; bottom: 0; left: 0;
    width: 40%;
    background: linear-gradient(105deg, transparent, rgba(255, 255, 255, 0.6), transparent);
    transform: translateX(-120%);
    animation: placaBrillo 6s ease-in-out infinite;
  }
  @keyframes placaBrillo { 0%, 65% { transform: translateX(-120%); } 100% { transform: translateX(280%); } }
  .placa-txt {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: 'Cinzel', serif;
    font-size: 14px;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: 0.03em;
    color: #3d2704;
    text-shadow: 0 1px 0 rgba(255, 246, 205, 0.75);
  }
  @media (prefers-reduced-motion: reduce) { .placa::after { animation: none; } }

  /* ─── Info (título, badge, meta) ─────────────────────────────────── */
  .info {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    padding: 1.1rem 1.2rem;
    z-index: 5;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: rgba(197, 162, 39, 0.18);
    border: 1px solid rgba(245, 208, 107, 0.45);
    border-radius: 20px;
    padding: 3px 10px;
    font-family: 'Raleway', sans-serif;
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: rgba(245, 208, 107, 0.9);
    margin-bottom: 0.5rem;
  }

  .badge-dot {
    width: 5px; height: 5px;
    border-radius: 50%;
    background: rgba(245, 208, 107, 0.9);
    animation: dotPulse 1.5s ease-in-out infinite;
  }

  @keyframes dotPulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.4; transform: scale(0.6); }
  }

  .titulo {
    font-family: 'Cinzel', serif;
    font-size: 1.05rem;
    font-weight: 600;
    color: #f5d06b;
    letter-spacing: 0.04em;
    line-height: 1.3;
    text-shadow: 0 0 20px rgba(197, 162, 39, 0.5), 0 1px 0 rgba(0, 0, 0, 0.8);
  }

  .gold-line {
    height: 1px;
    margin: 0.55rem 0 0.5rem;
    background: linear-gradient(to right, rgba(197, 162, 39, 0.9), rgba(245, 208, 107, 0.4), transparent);
  }

  .meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .meta-time {
    font-family: 'Raleway', sans-serif;
    font-size: 11px;
    font-weight: 300;
    color: rgba(197, 162, 39, 0.65);
    letter-spacing: 1px;
  }

  .meta-dots { display: flex; gap: 4px; }
  .meta-dot {
    width: 4px; height: 4px;
    border-radius: 50%;
    background: rgba(197, 162, 39, 0.45);
    transition: background 0.3s;
  }
  .meta-dot.active { background: rgba(245, 208, 107, 0.9); }

  /* ─── Shimmer sweep ──────────────────────────────────────────────── */
  .shimmer-bar {
    position: absolute;
    top: 0; left: -100%;
    width: 60%; height: 100%;
    background: linear-gradient(105deg,
      transparent 30%,
      rgba(245, 208, 107, 0.07) 50%,
      transparent 70%);
    pointer-events: none;
    z-index: 6;
    animation: shimmerMove 5s ease-in-out infinite 1s;
  }

  @keyframes shimmerMove {
    0%   { left: -60%; }
    50%  { left: 120%; }
    100% { left: 120%; }
  }
</style>

<div class="card">
  <div class="shimmer-bar"></div>

  <!-- Esquinas decorativas -->
  <svg class="gold-corner gc-tl" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gc-grad" x1="0" y1="0" x2="20" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f5d06b"/>
        <stop offset="100%" stop-color="rgba(197,162,39,0.3)"/>
      </linearGradient>
    </defs>
    <path d="M2 20 L2 4 Q2 2 4 2 L20 2" stroke="url(#gc-grad)" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M2 20 L2 4 Q2 2 4 2 L20 2" stroke="rgba(245,208,107,0.3)" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="2" cy="2" r="2" fill="rgba(245,208,107,0.7)"/>
  </svg>
  <svg class="gold-corner gc-tr" viewBox="0 0 40 40" fill="none">
    <path d="M2 20 L2 4 Q2 2 4 2 L20 2" stroke="#f5d06b" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M2 20 L2 4 Q2 2 4 2 L20 2" stroke="rgba(245,208,107,0.25)" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="2" cy="2" r="2" fill="rgba(245,208,107,0.6)"/>
  </svg>
  <svg class="gold-corner gc-bl" viewBox="0 0 40 40" fill="none">
    <path d="M2 20 L2 4 Q2 2 4 2 L20 2" stroke="#f5d06b" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <circle cx="2" cy="2" r="2" fill="rgba(245,208,107,0.6)"/>
  </svg>
  <svg class="gold-corner gc-br" viewBox="0 0 40 40" fill="none">
    <path d="M2 20 L2 4 Q2 2 4 2 L20 2" stroke="#f5d06b" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <circle cx="2" cy="2" r="2" fill="rgba(245,208,107,0.6)"/>
  </svg>

  <!-- Video -->
  <div class="video-wrap">
    <video id="vid" playsinline preload="none"></video>
    <div class="overlay"></div>
    <button class="play-btn" id="playBtn" aria-label="Reproducir / Pausar">
      <span class="play-icon" id="playIcon"></span>
    </button>
  </div>

  <!-- Info -->
  <div class="info">
    <div class="badge" id="badgeWrap" hidden><span class="badge-dot"></span><span id="badgeEl"></span></div>
    <div class="titulo" id="titleEl" hidden></div>
    <div class="gold-line" id="lineEl" hidden></div>
    <div class="meta">
      <span class="meta-time" id="timeEl">0:00</span>
      <div class="meta-dots">
        <div class="meta-dot active"></div>
        <div class="meta-dot"></div>
        <div class="meta-dot"></div>
      </div>
    </div>
  </div>
</div>

<!-- Fecha: fuera de .card, que recorta lo que sobresale -->
<div class="placa" id="placaEl" hidden><span class="placa-txt" id="fechaEl"></span></div>
`;

// Registro de tarjetas para garantizar "un solo video a la vez"
const _instances = new Set();

/** Devuelve el id de YouTube de un link (watch, youtu.be, shorts, embed, live) o '' si no es YouTube. */
function ytId(url) {
  const u = String(url || '').trim();
  if (!u) return '';
  let m = u.match(/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?youtu\.be\/([\w-]{11})(?:[?&#\/]|$)/i);
  if (m) return m[1];
  m = u.match(/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?youtube(?:-nocookie)?\.com\/(?:embed|shorts|live|v)\/([\w-]{11})(?:[?&#\/]|$)/i);
  if (m) return m[1];
  m = u.match(/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?youtube\.com\/watch\?(?:[^#]*&)?v=([\w-]{11})(?:[&#]|$)/i);
  if (m) return m[1];
  return '';
}

// Capas del modo `expandable` (siempre por encima de la página)
const Z_BACKDROP = 2147482990, Z_CARD = 2147482995, Z_CLOSE = 2147483000;

class VideoCardGold extends HTMLElement {
  static get observedAttributes() { return ['titulo', 'video', 'badge', 'poster', 'fecha', 'base-path']; }

  connectedCallback() {
    if (!this._shadow) {
      this._shadow = this.attachShadow({ mode: 'open' });
      this._shadow.appendChild(_tpl.content.cloneNode(true));

      const $ = id => this._shadow.getElementById(id);
      this._vid       = $('vid');
      this._btn       = $('playBtn');
      this._icon      = $('playIcon');
      this._titleEl   = $('titleEl');
      this._badgeEl   = $('badgeEl');
      this._badgeWrap = $('badgeWrap');
      this._lineEl    = $('lineEl');
      this._placaEl   = $('placaEl');
      this._fechaEl   = $('fechaEl');
      this._timeEl    = $('timeEl');
      this._dots      = this._shadow.querySelectorAll('.meta-dot');
      this._playing   = false;

      this._btn.addEventListener('click', () => this._toggle());

      // Modo `expandable`: con la tarjeta en reposo, un toque la expande en vez de dar play directo
      this._xKey  = e => { if (e.key === 'Escape') this.collapse(); };
      this._xPrev = e => e.preventDefault();
      this._xResize = () => { if (this._expanded) { this._pause(); this._emit('vcg-collapse'); this._cleanupExpand(); } };
      this.addEventListener('click', e => {
        if (!this.hasAttribute('expandable') || this._expanded || this._inDeck()) return;
        e.preventDefault();
        e.stopPropagation();
        this.expand();
      }, true);
      this._vid.addEventListener('timeupdate', () => this._updateTime());
      this._vid.addEventListener('ended', () => this._onEnded());
      // Recién cuando el video realmente reproduce se quita el poster
      this._vid.addEventListener('playing', () => { this._vid.poster = ''; });
    }

    this._applyTexts();
    this._posterSrc = this._url('poster');
    this._vid.poster = this._posterSrc;
    this._setupVideo();
    this._initDotAnim();
    _instances.add(this);
  }

  attributeChangedCallback(name) {
    if (!this._shadow) return;
    if (name === 'base-path') this.refreshPaths();
    if (name === 'titulo' || name === 'badge') this._applyTexts();
    if (name === 'fecha') { this._applyTexts(); this._emit('vcg-fecha'); }   // el mazo reacomoda el espacio
    if (name === 'video') this._setupVideo();
    if (name === 'poster') {
      this._posterSrc = this._url('poster');
      if (!this._playing) this._vid.poster = this._posterSrc;
      // Si todavía no se descargó nada, la política de carga puede cambiar
      if (!this._vid.getAttribute('src')) this._setupVideo();
    }
  }

  /** Lee una ruta (video, poster, video-desktop, poster-desktop) y, si es un nombre suelto,
      le antepone el `base-path` de la carta o del mazo. Links y rutas con ./ ../ / quedan igual. */
  _url(name) {
    const v = (this.getAttribute(name) || '').trim();
    if (!v || /^(\.{0,2}\/|[a-z][a-z\d+.-]*:|#)/i.test(v) || ytId(v)) return v;
    const own = this.closest('[base-path]');
    const base = own ? own.getAttribute('base-path').trim() : '';
    return base ? base.replace(/\/*$/, '/') + v : v;
  }

  /** Vuelve a resolver las rutas (la llama el mazo si cambia su base-path). */
  refreshPaths() {
    if (!this._shadow || this._ls || this._expanded) return;
    this._posterSrc = this._url('poster');
    this._vid.poster = this._posterSrc;
    this._setupVideo();
  }

  /* ─── Título / badge: si no vienen, no se muestra nada ─────────────── */
  _applyTexts() {
    const titulo = (this.getAttribute('titulo') || '').trim();
    const badge  = (this.getAttribute('badge')  || '').trim();
    this._titleEl.textContent = titulo;
    this._titleEl.hidden = !titulo;
    this._badgeEl.textContent = badge;
    this._badgeWrap.hidden = !badge;
    const fecha = (this.getAttribute('fecha') || '').trim();
    this._fechaEl.textContent = fecha;
    this._placaEl.hidden = !fecha;
    // La línea dorada solo tiene sentido si hay algo arriba
    this._lineEl.hidden = !titulo && !badge;
  }

  /* ─── Carga del video ──────────────────────────────────────────────── */
  _setupVideo() {
    this._ytStop();                               // por si había un reproductor de YouTube montado
    this._releaseVideo();
    const raw = this._url('video');
    this._ytId = ytId(raw);                       // link de YouTube (watch, youtu.be, Shorts...): reproductor de YouTube
    this._src = this._ytId ? '' : raw;
    if (this._ytId) {
      if (!this._posterSrc) this._ytPoster();     // sin poster: miniatura de YouTube (conviene pasar siempre poster)
      return;
    }
    if (!this._src) return;

    // Con poster: no se toca la red hasta que el usuario da play
    if (this._posterSrc) return;

    // Sin poster: cargar solo metadata (primer frame) cuando sea visible
    if ('IntersectionObserver' in window) {
      this._io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) {
          this._io.disconnect();
          this._io = null;
          this._attachSrc('metadata');
        }
      }, { threshold: 0.2 });
      this._io.observe(this._vid);
    } else {
      this._attachSrc('metadata');
    }
  }

  _attachSrc(preload) {
    if (!this._src || this._vid.getAttribute('src')) return;
    this._vid.preload = preload;
    this._vid.src = this._src;
  }

  /** Libera lo descargado: corta la descarga y vacía el buffer del video. */
  _releaseVideo() {
    if (this._io) { this._io.disconnect(); this._io = null; }
    this._vid.pause();
    if (this._vid.getAttribute('src')) {
      this._vid.removeAttribute('src');
      this._vid.load();
    }
    this._vid.preload = 'none';
    this._timeEl.textContent = '0:00';
    this._setUI(false);
  }

  /* ─── Play / Pausa ─────────────────────────────────────────────────── */
  _toggle() { this._playing ? this._pause() : this._play(); }

  _play() {
    if (this._ytId) { this._ytPlay(); return; }     // modal apaisado con video de YouTube
    if (!this._src) return;
    // Un solo video a la vez
    _instances.forEach(other => { if (other !== this) other._pause(); });

    this._attachSrc('auto');
    this._setUI(true);
    this._emit('vcg-play');
    this._vid.play().catch(err => {
      if (err && err.name === 'AbortError') return;
      this._setUI(false);
    });
  }

  _pause() {
    if (!this._playing) return;
    if (this._ytId) this._ytCmd('pauseVideo'); else this._vid.pause();
    this._setUI(false);
    this._emit('vcg-pause');
  }

  _setUI(playing) {
    this._playing = playing;
    this._btn.classList.toggle('is-playing', playing);
    this._btn.style.animation = playing ? 'none' : '';
    if (playing) {
      this._icon.className = 'pause-icon';
      this._icon.innerHTML = '<div class="pause-bar"></div><div class="pause-bar"></div>';
    } else {
      this._icon.className = 'play-icon';
      this._icon.innerHTML = '';
      if (this._posterSrc) this._vid.poster = this._posterSrc;
    }
  }

  _onEnded() {
    this._setUI(false);
    this._emit('vcg-ended');
    if (this._expanded && this.getAttribute('close-on-end') !== 'false') {
      clearTimeout(this._xEndT);
      this._xEndT = setTimeout(() => this.collapse(), 700);
    }
  }

  /* ─── API pública (la usa <video-deck-gold>, también sirve sola) ───── */
  play()  { this._play(); }
  pause() { this._pause(); }
  get playing() { return !!this._playing; }

  /* ─── Expandir (modal con efecto) ────────────────────────────────────
     La tarjeta se pasa a position:fixed en el mismo lugar (dejando un hueco para que la
     página no se mueva), se lleva al centro con transform, y el fondo glass + la ✕ se
     agregan al <body> (fuera de la tarjeta, que queda con transform). */
  get expanded() { return !!this._expanded; }

  _inDeck() { return !!(this.parentElement && this.parentElement.localName === 'video-deck-gold'); }

  expand() {
    if (this._expanded || this._inDeck() || !this.isConnected) return;
    this._cleanupExpand();                         // por si quedaba una vuelta a medio terminar

    const card = this._shadow.querySelector('.card');
    const hr = this.getBoundingClientRect();
    const cr = card.getBoundingClientRect();

    // Hueco que ocupa el lugar de la tarjeta
    const ph = document.createElement('div');
    ph.style.cssText = `display:block;visibility:hidden;pointer-events:none;flex:none;` +
                       `width:${hr.width}px;height:${hr.height}px;margin:${getComputedStyle(this).margin};`;
    this.before(ph);
    this._ph = ph;
    this._saved = this.style.cssText;              // para devolver exactamente los estilos del autor

    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const maxW = Math.min(vw * 0.94, parseFloat(this.getAttribute('expanded-width')) || 440);
    const maxH = vh - 112;                         // deja lugar a la ✕ arriba y respiro abajo
    const sc = Math.min(maxW / cr.width, maxH / cr.height);
    const dx = vw / 2 - (cr.left + cr.width / 2);
    const dy = vh / 2 - (cr.top + cr.height / 2);

    const st = this.style;
    const land = this.hasLandscape;
    st.position = 'fixed';
    st.left = cr.left + 'px';
    st.top = hr.top + 'px';
    st.width = cr.width + 'px';
    st.margin = '0';
    st.zIndex = String(Z_CARD);
    st.transformOrigin = `50% ${cr.top + cr.height / 2 - hr.top}px`;
    st.transition = 'none';
    st.transform = 'none';
    if (land) st.setProperty('--vcg-w', '100%');   // el ancho de la carta sigue al del host
    this._rest = { left: cr.left, top: hr.top, width: cr.width, h: cr.height };

    // Fondo glass + botón cerrar (estilos en línea: no dependen de ninguna hoja externa)
    const bd = document.createElement('div');
    bd.style.cssText =
      `position:fixed;inset:0;z-index:${Z_BACKDROP};opacity:0;touch-action:none;transition:opacity .45s ease;` +
      'background:radial-gradient(ellipse at 50% 48%,rgba(197,162,39,.26),transparent 60%),rgba(8,4,20,.68);' +
      '-webkit-backdrop-filter:blur(16px) saturate(1.3);backdrop-filter:blur(16px) saturate(1.3);';
    const x = document.createElement('button');
    x.type = 'button';
    x.setAttribute('aria-label', 'Cerrar');
    const side = this.getAttribute('close-position') === 'top-left' ? 'left' : 'right';
    x.style.cssText =
      `position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);${side}:calc(env(safe-area-inset-${side},0px) + 12px);` +
      `z-index:${Z_CLOSE};` +
      'width:44px;height:44px;display:grid;place-items:center;padding:0;border-radius:50%;' +
      'border:2px solid rgba(245,208,107,.85);background:rgba(15,10,30,.55);cursor:pointer;' +
      '-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);' +
      'box-shadow:0 0 18px rgba(197,162,39,.3),inset 0 1px 0 rgba(255,245,192,.3);' +
      'opacity:0;transform:scale(.8);transition:opacity .3s ease .15s,transform .3s ease .15s;';
    x.innerHTML = '<svg viewBox="0 0 16 16" width="17" height="17" fill="none" aria-hidden="true" ' +
      'style="filter:drop-shadow(0 0 3px rgba(245,208,107,.7))">' +
      '<path d="M3 3 L13 13 M13 3 L3 13" stroke="#f5d06b" stroke-width="2" stroke-linecap="round"/></svg>';
    bd.addEventListener('click', () => this.collapse());
    x.addEventListener('click', () => this.collapse());
    document.body.append(bd, x);
    this._ui = { bd, x };

    if (land) this._lsStart(cr.height);            // cambia a video + poster apaisados
    void this.offsetHeight;                        // registra el estado de reposo para que haya transición
    if (land) {
      // Modal apaisado: se anima caja (left/top/width) y alto, en vez de escalar
      const ratio = this.landscapeRatio;
      const maxWl = Math.min(vw * 0.92, parseFloat(this.getAttribute('expanded-width-desktop')) || 1100);
      const lw = Math.min(maxWl, maxH * ratio);
      const lh = lw / ratio;
      const E = 'cubic-bezier(.22,1.15,.36,1)';
      st.transition = `left .62s ${E}, top .62s ${E}, width .62s ${E}`;
      st.left = (vw - lw) / 2 + 'px';
      st.top = ((vh - lh) / 2 - (cr.top - hr.top)) + 'px';
      st.width = lw + 'px';
      this._lsGo(lh);
    } else {
      st.transition = 'transform .62s cubic-bezier(.22,1.15,.36,1)';
      st.transform = `translate(${dx}px, ${dy}px) scale(${sc})`;
    }
    bd.style.opacity = '1';
    x.style.opacity = '1';
    x.style.transform = 'none';

    this._expanded = true;
    document.addEventListener('keydown', this._xKey);
    document.addEventListener('wheel', this._xPrev, { passive: false });      // sin scroll de fondo
    document.addEventListener('touchmove', this._xPrev, { passive: false });
    window.addEventListener('resize', this._xResize);

    this._play();
    this._emit('vcg-expand');
  }

  collapse() {
    if (!this._expanded) return;
    this._expanded = false;
    clearTimeout(this._xEndT);
    this._pause();

    document.removeEventListener('keydown', this._xKey);
    document.removeEventListener('wheel', this._xPrev);
    document.removeEventListener('touchmove', this._xPrev);
    window.removeEventListener('resize', this._xResize);

    const { bd, x } = this._ui;
    bd.style.opacity = '0'; bd.style.pointerEvents = 'none';
    x.style.transition = 'opacity .2s ease'; x.style.opacity = '0'; x.style.pointerEvents = 'none';

    // Vuelve a su lugar con transición y recién entonces se reincorpora a la página
    if (this._ls && this._rest) {
      const R = this._rest;
      this.style.left = R.left + 'px';
      this.style.top = R.top + 'px';
      this.style.width = R.width + 'px';
      this._lsBack(R.h);
    }
    this.style.transform = 'none';
    const onEnd = e => {
      if (e.composedPath()[0] === this && (e.propertyName === 'transform' || e.propertyName === 'width')) this._cleanupExpand();
    };
    this._col = { onEnd, timer: setTimeout(() => this._cleanupExpand(), 900) };
    this.addEventListener('transitionend', onEnd);
    this._emit('vcg-collapse');
  }

  /** Deja todo como estaba antes de expandir (idempotente). */
  _cleanupExpand() {
    clearTimeout(this._xEndT);
    document.removeEventListener('keydown', this._xKey);
    document.removeEventListener('wheel', this._xPrev);
    document.removeEventListener('touchmove', this._xPrev);
    window.removeEventListener('resize', this._xResize);
    if (this._col) {
      clearTimeout(this._col.timer);
      this.removeEventListener('transitionend', this._col.onEnd);
      this._col = null;
    }
    this._lsEnd();
    if (this._ph || this._ui) this.style.cssText = this._saved || '';
    if (this._ph) { this._ph.remove(); this._ph = null; }
    if (this._ui) { this._ui.bd.remove(); this._ui.x.remove(); this._ui = null; }
    this._expanded = false;
  }

  /* ─── Versión apaisada (la usan <video-deck-gold> y el modo `expandable`) ───
     En desktop, si hay `video-desktop`, la tarjeta ampliada cambia de fuente (video y poster)
     y de proporción. Al volver, recupera el video vertical. */
  get hasLandscape() {
    return !!this._url('video-desktop') &&
           window.matchMedia('(min-width: 769px)').matches;
  }
  get landscapeActive() { return !!this._ls; }
  /** Proporción ancho/alto del video apaisado (default 16/9). */
  get landscapeRatio() {
    const m = (this.getAttribute('desktop-ratio') || '16/9').split('/');
    const r = parseFloat(m[0]) / (parseFloat(m[1]) || 1);
    return r > 0 && isFinite(r) ? r : 16 / 9;
  }
  get _wrap() { return this._shadow.querySelector('.video-wrap'); }

  /* ─── YouTube (solo dentro del modal apaisado) ───────────────────────
     Se monta un iframe de youtube-nocookie encima del video; el estado (reproduciendo / pausa /
     terminó) llega por postMessage, así se puede cerrar el modal al terminar. */
  _ytCmd(func) {
    try {
      this._ytFrame.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func, args: '' }), 'https://www.youtube-nocookie.com');
    } catch (_) {}
  }

  /** Miniatura 16:9 de YouTube como poster del modal apaisado (maxres, o mqdefault si no existe). */
  _ytPoster() {
    const id = this._ytId;
    const fallback = () => {
      if (this._ytId === id) { this._posterSrc = this._url('poster'); this._vid.poster = this._posterSrc; }
    };
    const use = u => { if (this._ytId === id) { this._posterSrc = u; this._vid.poster = u; } };
    const tryMq = () => {
      const m = new Image();
      m.onload = () => use(m.src);
      m.onerror = fallback;
      m.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
    };
    const img = new Image();
    img.onload = () => (img.naturalWidth > 200 ? use(img.src) : tryMq());   // YouTube devuelve 120x90 si no hay maxres
    img.onerror = tryMq;
    img.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
  }

  _ytPlay() {
    _instances.forEach(other => { if (other !== this) other._pause(); });   // un solo video a la vez
    if (this._ytFrame) {                                                    // ya montado: reanudar
      this._ytCmd('playVideo');
      this._setUI(true);
      this._emit('vcg-play');
      return;
    }
    const f = document.createElement('iframe');
    const q = new URLSearchParams({
      autoplay: '1', playsinline: '1', rel: '0', modestbranding: '1', iv_load_policy: '3', enablejsapi: '1'
    });
    if (/^https?:/.test(location.origin)) q.set('origin', location.origin);
    f.src = `https://www.youtube-nocookie.com/embed/${this._ytId}?${q}`;
    f.title = this.getAttribute('titulo') || 'Video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.setAttribute('allowfullscreen', '');
    // Invisible hasta que empieza a reproducir: mientras carga se ve el poster apaisado
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;z-index:6;background:transparent;' +
                      'opacity:0;pointer-events:none;transition:opacity .45s ease;';
    this._wrap.appendChild(f);
    this._ytFrame = f;
    this._shadow.querySelector('.card').setAttribute('data-yt', '');

    const listen = () => {
      try {
        f.contentWindow.postMessage(
          JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube-nocookie.com');
      } catch (_) {}
    };
    const reveal = () => {
      clearTimeout(this._ytRevealT);
      f.style.opacity = '1';
      f.style.pointerEvents = 'auto';
    };
    // Plan B: si el navegador bloquea el autoplay, igual se muestra el reproductor (con su botón de play)
    f.addEventListener('load', () => { listen(); setTimeout(listen, 600); this._ytRevealT = setTimeout(reveal, 3500); });

    this._ytMsg = e => {
      if (e.source !== f.contentWindow) return;
      let d = e.data;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch (_) { return; } }
      if (!d) return;
      const st = d.event === 'onStateChange' ? d.info
               : (d.event === 'infoDelivery' && d.info && typeof d.info.playerState === 'number') ? d.info.playerState
               : undefined;
      if (st === 1 || st === 2 || st === 0) reveal();                       // ya está listo: se muestra
      if (st === 1 && !this._playing) this._setUI(true);                    // reproduciendo
      else if (st === 2 && this._playing) this._setUI(false);               // pausa
      else if (st === 0) {                                                  // terminó
        this._setUI(false);
        this._onEnded();
        if (!this._ls) this._ytStop();          // en la tarjeta vertical vuelve el poster con su botón de play
      }
    };
    window.addEventListener('message', this._ytMsg);
    this._setUI(true);
    this._emit('vcg-play');
  }

  _ytStop() {
    clearTimeout(this._ytRevealT);
    if (this._ytMsg) { window.removeEventListener('message', this._ytMsg); this._ytMsg = null; }
    if (this._ytFrame) { this._ytFrame.remove(); this._ytFrame = null; }
    if (this._shadow) this._shadow.querySelector('.card').removeAttribute('data-yt');
    if (this._playing) this._setUI(false);
  }

  _lsStart(fromH) {
    if (this._ls) return;
    this._ls = true;
    this._lsRestored = false;
    this._pause();
    this._releaseVideo();
    const raw = this._url('video-desktop');
    this._ytId = ytId(raw);                       // si es YouTube no se usa el <video>
    this._src = this._ytId ? '' : raw;
    this._posterSrc = this._url('poster-desktop') || this._url('poster');
    this._vid.poster = this._posterSrc;
    if (this._ytId && !this.getAttribute('poster-desktop')) {
      // Sin poster-desktop: se usa la miniatura apaisada del video de YouTube (si no carga, el poster normal)
      this._vid.poster = '';
      this._ytPoster();
    }
    this._shadow.querySelector('.card').setAttribute('data-landscape', '');
    const w = this._wrap;                         // fija la altura actual para poder animarla
    w.style.transition = 'none';
    w.style.height = fromH + 'px';
    void w.offsetHeight;
  }
  _lsGo(h, instant) {
    const w = this._wrap;
    w.style.transition = instant ? 'none' : 'height .62s cubic-bezier(.22,1.15,.36,1)';
    w.style.height = h + 'px';
  }
  /** Vuelve al video y poster verticales (el de los atributos video / poster). */
  _lsRestorePortrait() {
    this._ytStop();
    this._shadow.querySelector('.card').removeAttribute('data-landscape');
    this._posterSrc = this._url('poster');
    this._vid.poster = this._posterSrc;
    this._setupVideo();                           // recalcula la fuente vertical (mp4 o YouTube) y su política de carga
    this._lsRestored = true;
  }
  _lsBack(h) {
    if (!this._ls) return;
    this._pause();
    this._lsRestorePortrait();
    this._lsGo(h);
  }
  _lsEnd() {
    if (!this._ls) return;
    this._ls = false;
    if (!this._lsRestored) { this._pause(); this._lsRestorePortrait(); }   // cerró sin animar (ej. al cambiar el tamaño)
    this._lsRestored = false;
    const w = this._wrap;
    w.style.transition = '';
    w.style.height = '';
  }

  /** Eventos que burbujean: vcg-play, vcg-pause, vcg-ended, vcg-expand, vcg-collapse */
  _emit(name) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
  }

  _updateTime() {
    const t = this._vid.currentTime || 0;
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60).toString().padStart(2, '0');
    this._timeEl.textContent = `${m}:${s}`;
    if (this._vid.duration) {
      const pct = t / this._vid.duration;
      const idx = pct < 0.33 ? 0 : pct < 0.66 ? 1 : 2;
      this._dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }
  }

  _initDotAnim() {
    clearInterval(this._dotInterval);
    let i = 0;
    this._dotInterval = setInterval(() => {
      if (this._playing) return;
      this._dots.forEach((d, j) => d.classList.toggle('active', j === i));
      i = (i + 1) % 3;
    }, 900);
  }

  disconnectedCallback() {
    clearInterval(this._dotInterval);
    if (this._io) { this._io.disconnect(); this._io = null; }
    this._pause();
    this._ytStop();
    this._cleanupExpand();
    _instances.delete(this);
  }
}

if (!customElements.get('video-card-gold')) {
  customElements.define('video-card-gold', VideoCardGold);
}
})();
