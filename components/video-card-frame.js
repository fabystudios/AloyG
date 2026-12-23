/**
 * <video-card-frame> — Web Component
 * Tarjeta de video enmarcada con una imagen decorativa (marco tipo pergamino
 * dorado por defecto) que se superpone al video. El marco es 100% reemplazable
 * por prop, y el "hueco" donde se ve el video también es configurable por si
 * el nuevo marco tiene proporciones distintas.
 *
 * ATRIBUTOS:
 *   titulo        — texto del título
 *   video         — URL del video. Acepta mp4 o YouTube (watch?v=, youtu.be,
 *                   shorts, embed, live; entiende ?t=90 / ?t=1m30s).
 *   video-mobile  — (opcional) video para pantallas <= 767px (ej: un short).
 *                   Si no se pasa, mobile usa el mismo `video` de desktop.
 *   frame         — URL de la imagen del marco (default: "./frame.png")
 *   badge         — texto del badge superior (default: "Premium")
 *   poster        — imagen poster del video (opcional). Con YouTube, si no se
 *                   pasa, se usa la miniatura del video.
 *   poster-mobile — (opcional) poster para mobile. Si no se pasa, usa `poster`.
 *   video-vertical — (opcional, sin valor) fuerza el modo vertical 9:16 para un
 *                   video de YouTube cuya URL no es /shorts/.
 *   captions      — (opcional) captions="on" permite los subtítulos de YouTube.
 *                   Por defecto se ocultan siempre.
 *   frame-ratio   — proporción ancho/alto de la imagen de marco, ej "695/1266"
 *                   (default calculado para frame.png)
 *   inset-top     — % desde arriba donde empieza el hueco del video (default 20.6)
 *   inset-right   — % desde la derecha (default 16.7)
 *   inset-bottom  — % desde abajo (default 22.75)
 *   inset-left    — % desde la izquierda (default 16.55)
 *
 * RENDIMIENTO:
 *   - Con `poster`: el video NO se descarga hasta que el usuario toca play.
 *   - Sin `poster`: se carga solo metadata (primer frame) al entrar en pantalla.
 *   - Un solo video a la vez: al dar play, las demás tarjetas se pausan.
 *   - Al cambiar `video`, se aborta y libera la descarga anterior.
 *   - YouTube: no se carga ni la API ni el iframe hasta que el usuario toca
 *     play; mientras tanto se muestra la miniatura. También suena uno solo a
 *     la vez (mp4 y YouTube se pausan entre sí).
 *   - Si desktop y mobile usan la misma fuente, al cruzar el breakpoint no se
 *     recarga nada.
 *
 * USO:
 *   <script src="video-card-frame.js"></script>
 *   <video-card-frame
 *     titulo="Mi Película"
 *     video="./27.mp4"
 *     frame="./frame.png"
 *   ></video-card-frame>
 *
 *   YouTube en desktop + short de YouTube en mobile:
 *   <video-card-frame
 *     video="https://www.youtube.com/watch?v=XXXXXXXXXXX"
 *     video-mobile="https://www.youtube.com/shorts/YYYYYYYYYYY"
 *   ></video-card-frame>
 *
 *   Un solo video para los dos (no hace falta `video-mobile`), y también vale
 *   mezclar: mp4 en desktop y YouTube en mobile, o al revés.
 *
 *   Con un marco distinto (otras proporciones), ajustá los insets:
 *   <video-card-frame
 *     video="./clip.mp4"
 *     frame="./otro-marco.png"
 *     frame-ratio="800/1400"
 *     inset-top="18" inset-right="14" inset-bottom="20" inset-left="14"
 *   ></video-card-frame>
 */

(() => {
const _tpl = document.createElement('template');
_tpl.innerHTML = `
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Raleway:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  [hidden] { display: none !important; }

  :host {
    display: block;
    width: 100%;
    --frame-ratio: 695 / 1266;
    --inset-top: 20.6%;
    --inset-right: 16.7%;
    --inset-bottom: 22.75%;
    --inset-left: 16.55%;
  }

  @media (max-width: 767px) {
    :host([hide-mobile]) {
      display: none !important;
    }
  }

  /* ─── Card shell ─────────────────────────────────────────────────── */
  .card {
    width: min(280px, 92vw);
    margin-left: auto;
    margin-right: auto;
    position: relative;
    aspect-ratio: var(--frame-ratio);
    animation: cardEntrance 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
    filter: drop-shadow(0 10px 34px rgba(0, 0, 0, 0.45));
    transition: transform 0.35s ease, filter 0.35s ease;
  }

  @keyframes cardEntrance {
    from { opacity: 0; transform: translateY(30px) scale(0.94); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }

  .card:hover {
    transform: translateY(-4px);
    filter: drop-shadow(0 16px 46px rgba(0, 0, 0, 0.55)) drop-shadow(0 0 22px rgba(197, 162, 39, 0.25));
  }

  /* ─── Hueco del video, recortado según los insets del marco ─────── */
  .video-wrap {
    position: absolute;
    top: var(--inset-top);
    right: var(--inset-right);
    bottom: var(--inset-bottom);
    left: var(--inset-left);
    overflow: hidden;
    background: #0f0a1e;
    border-radius: 4px;
    z-index: 1;
    container-type: size;   /* habilita cqw/cqh para dimensionar el iframe de YouTube */
  }

  video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
  }

  .card:hover video,
  .card:hover .poster-layer { transform: scale(1.04); }

  /* ─── YouTube ─────────────────────────────────────────────────────
     El player de YouTube es 16:9 y no tiene object-fit. Para que "cubra"
     el hueco (como object-fit: cover) se agranda el iframe hasta que el
     video interno llene el hueco, recortando lo que sobra.
     --cr = proporción del contenido: 16/9 normal, 9/16 para shorts
     (el short viene centrado dentro del player 16:9, con barras laterales). */
  .yt-host {
    position: absolute;
    top: 50%; left: 50%;
    height: 100%;
    aspect-ratio: 16 / 9;
    transform: translate(-50%, -50%);
    pointer-events: none;           /* los controles son los de la tarjeta */
    --cr: 1.7778;
    transition: transform 0.5s ease;
  }
  .yt-host.is-vertical { --cr: 0.5625; }

  @supports (width: 1cqw) {
    .yt-host {
      --h: max(100cqh, calc(100cqw / var(--cr)));
      height: var(--h);
      width: calc(var(--h) * 1.7778);
    }
  }

  .yt-host iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }

  .card:hover .yt-host { transform: translate(-50%, -50%) scale(1.04); }

  /* Poster / miniatura mientras el iframe de YouTube todavía no existe */
  .poster-layer {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: 1;
    transition: transform 0.5s ease;
  }

  .overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(0, 0, 0, 0) 45%,
      rgba(8, 4, 20, 0.55) 78%,
      rgba(8, 4, 20, 0.82) 100%
    );
    z-index: 2;
  }

  /* ─── Marco (imagen), siempre encima, no bloquea clicks ─────────── */
  .frame-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: fill;
    pointer-events: none;
    z-index: 4;
    user-select: none;
    -webkit-user-drag: none;
  }

  /* ─── Botón Play / Pause ─────────────────────────────────────────── */
  .play-btn {
    position: absolute;
    width: 15%; height: auto;
    aspect-ratio: 1;
    max-width: 56px;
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
                background 0.25s ease, border-color 0.25s, box-shadow 0.25s;
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    box-shadow: 0 0 18px rgba(197, 162, 39, 0.3), inset 0 1px 0 rgba(255, 245, 192, 0.3);
    animation: pulsePlay 2.5s ease-in-out infinite;
  }

  .play-btn.is-playing {
    top: auto; left: auto;
    bottom: 6%; right: 6%;
    transform: none;
    width: 9%;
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

  .play-btn.is-loading {
    opacity: 0.6;
    cursor: progress;
    animation: none;
  }

  .play-icon {
    width: 0; height: 0;
    border-style: solid;
    border-width: 8px 0 8px 14px;
    border-color: transparent transparent transparent rgba(245, 208, 107, 0.95);
    margin-left: 3px;
    filter: drop-shadow(0 0 4px rgba(245, 208, 107, 0.7));
  }

  .pause-icon { display: flex; gap: 3px; }
  .pause-bar {
    width: 3px; height: 11px;
    background: rgba(245, 208, 107, 0.95);
    border-radius: 2px;
    filter: drop-shadow(0 0 3px rgba(245, 208, 107, 0.7));
  }

  /* ─── Info (título, badge, meta) dentro del hueco, pie del video ──── */
  .info {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    padding: 0.85rem 0.9rem 0.75rem;
    z-index: 5;
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: rgba(197, 162, 39, 0.18);
    border: 1px solid rgba(245, 208, 107, 0.45);
    border-radius: 20px;
    padding: 2px 8px;
    font-family: 'Raleway', sans-serif;
    font-size: 9px;
    font-weight: 500;
    letter-spacing: 1.6px;
    text-transform: uppercase;
    color: rgba(245, 208, 107, 0.9);
    margin-bottom: 0.4rem;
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
    font-size: 0.92rem;
    font-weight: 600;
    color: #f5d06b;
    letter-spacing: 0.03em;
    line-height: 1.25;
    text-shadow: 0 0 20px rgba(197, 162, 39, 0.5), 0 1px 0 rgba(0, 0, 0, 0.8);
  }

  .gold-line {
    height: 1px;
    margin: 0.45rem 0 0.4rem;
    background: linear-gradient(to right, rgba(197, 162, 39, 0.9), rgba(245, 208, 107, 0.4), transparent);
  }

  .meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .meta-time {
    font-family: 'Raleway', sans-serif;
    font-size: 10px;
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
</style>

<div class="card">
  <div class="video-wrap">
    <video id="vid" src="" playsinline></video>
    <div class="yt-host" id="ytHost" hidden></div>
    <img class="poster-layer" id="posterEl" alt="" hidden />
    <div class="overlay"></div>
    <div class="info">
      <div class="badge"><span class="badge-dot"></span><span id="badgeEl">Premium</span></div>
      <div class="titulo" id="titleEl">Título</div>
      <div class="gold-line"></div>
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

  <button class="play-btn" id="playBtn" aria-label="Reproducir / Pausar">
    <span class="play-icon" id="playIcon"></span>
  </button>

  <img class="frame-img" id="frameImg" alt="" loading="lazy" decoding="async" />
</div>
`;

// Mismo breakpoint que `hide-mobile`
const _MOBILE_QUERY = '(max-width: 767px)';

/* ─── Helpers de YouTube ─────────────────────────────────────────────── */

// "90" | "1m30s" | "1h2m3s"  →  segundos
function _parseStart(v) {
  if (!v) return 0;
  if (/^\d+$/.test(v)) return parseInt(v, 10);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(v);
  if (!m) return 0;
  return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
}

// Si la URL es de YouTube devuelve { id, vertical, start }; si no, null (→ mp4).
// Soporta: watch?v=ID, youtu.be/ID, /shorts/ID, /embed/ID, /live/ID.
function _parseYouTube(input) {
  if (!input) return null;
  let u;
  try { u = new URL(input, location.href); } catch (_) { return null; }

  const host = u.hostname.replace(/^(www\.|m\.|music\.)/, '');
  let id = '';
  let vertical = false;

  if (host === 'youtu.be') {
    id = u.pathname.slice(1).split('/')[0];
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const parts = u.pathname.split('/').filter(Boolean);
    if (parts[0] === 'watch') {
      id = u.searchParams.get('v') || '';
    } else if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) {
      id = parts[1] || '';
      vertical = parts[0] === 'shorts';
    }
  } else {
    return null;
  }

  if (!/^[\w-]{11}$/.test(id)) return null;
  return {
    id,
    vertical,
    start: _parseStart(u.searchParams.get('t') || u.searchParams.get('start')),
  };
}

class VideoCardFrame extends HTMLElement {
  static get observedAttributes() {
    return [
      'titulo', 'video', 'video-mobile', 'badge', 'poster', 'poster-mobile', 'frame',
      'frame-ratio', 'inset-top', 'inset-right', 'inset-bottom', 'inset-left'
    ];
  }

  // Tarjeta que está reproduciendo ahora (compartida por todas las instancias)
  static _current = null;

  // Promesa compartida: la API de YouTube se carga una sola vez por página
  static _ytApi = null;

  static _loadYouTubeAPI() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (!VideoCardFrame._ytApi) {
      VideoCardFrame._ytApi = new Promise((resolve, reject) => {
        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          if (typeof prev === 'function') prev();
          resolve(window.YT);
        };
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.async = true;
        s.onerror = () => {
          VideoCardFrame._ytApi = null;
          window.onYouTubeIframeAPIReady = prev;
          reject(new Error('No se pudo cargar la API de YouTube'));
        };
        document.head.appendChild(s);
      });
    }
    return VideoCardFrame._ytApi;
  }

  connectedCallback() {
    // Si el elemento se mueve en el DOM, connectedCallback corre de nuevo:
    // no hay que volver a crear el shadow root.
    if (!this._shadow) {
      this._shadow = this.attachShadow({ mode: 'open' });
      this._shadow.appendChild(_tpl.content.cloneNode(true));

      this._card     = this._shadow.querySelector('.card');
      this._vid      = this._shadow.getElementById('vid');
      this._ytHost   = this._shadow.getElementById('ytHost');
      this._posterEl = this._shadow.getElementById('posterEl');
      this._btn      = this._shadow.getElementById('playBtn');
      this._icon     = this._shadow.getElementById('playIcon');
      this._titleEl  = this._shadow.getElementById('titleEl');
      this._timeEl   = this._shadow.getElementById('timeEl');
      this._dots     = this._shadow.querySelectorAll('.meta-dot');
      this._frameEl  = this._shadow.getElementById('frameImg');
      this._badgeEl  = this._shadow.getElementById('badgeEl');
      this._playing  = false;

      // Fuente actual: 'html5' (mp4) o 'youtube'
      this._mode = 'html5';
      this._yt = null;              // { id, vertical, start } si la fuente es YouTube
      this._ytPlayer = null;
      this._ytPending = false;      // cargando API / player
      this._ytToken = 0;            // invalida cargas viejas al cambiar de fuente
      this._ytTimer = null;
      this._thumbFallbackDone = false;

      // Desktop / mobile
      this._mq = window.matchMedia(_MOBILE_QUERY);
      this._onViewport = () => this._refreshSource();

      this._titleEl.textContent = this.getAttribute('titulo') || 'Sin título';
      this._badgeEl.textContent = this.getAttribute('badge') || 'Premium';

      // Marco: por defecto ./frame.png, reemplazable por prop
      this._frameEl.src = this.getAttribute('frame') || './frame.png';

      this._applyGeometry();

      this._vid.removeAttribute('src');
      this._vid.preload = 'none';

      this._btn.addEventListener('click', () => this._toggle());
      this._vid.addEventListener('timeupdate', () => this._updateTime());
      // El estado de la UI sigue SIEMPRE al estado real del <video>,
      // así también se actualiza cuando otra tarjeta nos pausa.
      this._vid.addEventListener('play',  () => this._onPlay());
      this._vid.addEventListener('pause', () => this._onPause());
      this._vid.addEventListener('ended', () => this._onPause());

      // Miniatura de YouTube: si no existe maxresdefault, YouTube devuelve un
      // placeholder diminuto (o 404) → caemos a la de menor resolución.
      this._posterEl.addEventListener('load', () => {
        if (this._posterEl.naturalWidth <= 120) this._thumbFallback();
      });
      this._posterEl.addEventListener('error', () => this._thumbFallback());

      // Precalienta la API de YouTube cuando el usuario se acerca al botón,
      // así el play responde rápido (y en mobile conserva el gesto del usuario).
      const warm = () => {
        if (this._mode === 'youtube') VideoCardFrame._loadYouTubeAPI().catch(() => {});
      };
      this._btn.addEventListener('pointerenter', warm, { passive: true });
      this._btn.addEventListener('touchstart', warm, { passive: true });
    }

    this._watchViewport();
    this._prepareSource();
    this._initDotAnim();
  }

  disconnectedCallback() {
    clearInterval(this._dotInterval);
    if (!this._shadow) return;
    this._disconnectObserver();
    this._unwatchViewport();
    if (this._mode === 'youtube') {
      // Mover/quitar el host recarga el iframe y corta la conexión con la API:
      // se destruye el player y, al reconectar, vuelve a mostrarse el poster.
      this._releaseYouTube();
      this._setUIPlaying(false);
    } else if (!this._vid.paused) {
      this._vid.pause();
    }
    if (VideoCardFrame._current === this) VideoCardFrame._current = null;
  }

  _applyGeometry() {
    const ratio  = this.getAttribute('frame-ratio');
    const top    = this.getAttribute('inset-top');
    const right  = this.getAttribute('inset-right');
    const bottom = this.getAttribute('inset-bottom');
    const left   = this.getAttribute('inset-left');

    if (ratio)  this._card.style.setProperty('--frame-ratio', ratio.replace(':', '/'));
    if (top)    this._card.style.setProperty('--inset-top', `${top}%`);
    if (right)  this._card.style.setProperty('--inset-right', `${right}%`);
    if (bottom) this._card.style.setProperty('--inset-bottom', `${bottom}%`);
    if (left)   this._card.style.setProperty('--inset-left', `${left}%`);
  }

  /* ─── Desktop / mobile ───────────────────────────────────────────── */

  _watchViewport() {
    if (this._mq.addEventListener) this._mq.addEventListener('change', this._onViewport);
    else this._mq.addListener(this._onViewport);          // Safari < 14
  }

  _unwatchViewport() {
    if (this._mq.removeEventListener) this._mq.removeEventListener('change', this._onViewport);
    else this._mq.removeListener(this._onViewport);
  }

  // En mobile usa `video-mobile` si existe; si no, el mismo `video` de desktop.
  _resolveSource() {
    const desktop = this.getAttribute('video') || '';
    const mobile  = this.getAttribute('video-mobile') || '';
    return (this._mq.matches && mobile) ? mobile : desktop;
  }

  _resolvePoster() {
    const desktop = this.getAttribute('poster') || '';
    const mobile  = this.getAttribute('poster-mobile') || '';
    return (this._mq.matches && mobile) ? mobile : desktop;
  }

  // Se llama al cruzar el breakpoint o al cambiar video / video-mobile.
  // Si la fuente efectiva es la misma, NO se recarga nada (no se corta la reproducción).
  _refreshSource() {
    if (this._resolveSource() === this._src) {
      this._applyPoster();
      return;
    }
    this._releaseVideo();
    this._prepareSource();
  }

  /* ─── Carga de video ─────────────────────────────────────────────── */

  // Decide cómo y cuándo se descarga el video. NO descarga nada si hay poster
  // (y con YouTube tampoco: el iframe recién se crea al tocar play).
  _prepareSource() {
    this._disconnectObserver();
    this._src = this._resolveSource();
    this._posterSrc = this._resolvePoster();
    this._yt = _parseYouTube(this._src);
    if (this._yt && this.hasAttribute('video-vertical')) this._yt.vertical = true;

    if (this._yt) {
      this._enterYouTube();
      return;
    }

    this._leaveYouTube();
    if (this._posterSrc) this._vid.poster = this._posterSrc;
    else this._vid.removeAttribute('poster');

    if (!this._src) return;

    // Ya cargado (ej: elemento movido en el DOM): no hacer nada más.
    if (this._vid.getAttribute('src') === this._src) return;

    if (this._posterSrc) {
      // Hay poster: no se toca la red hasta que el usuario presione play.
      this._vid.preload = 'none';
      return;
    }

    // Sin poster: necesitamos el primer frame, pero solo metadata y
    // únicamente cuando la tarjeta es visible.
    this._vid.preload = 'metadata';
    if ('IntersectionObserver' in window) {
      this._observer = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) {
          this._disconnectObserver();
          this._loadSource();
        }
      }, { threshold: 0.2 });
      this._observer.observe(this);
    } else {
      this._loadSource();
    }
  }

  _loadSource() {
    if (!this._src || this._vid.getAttribute('src') === this._src) return;
    this._vid.src = this._src;
  }

  // Aborta la descarga actual y libera el video anterior (mp4 o YouTube).
  _releaseVideo() {
    this._disconnectObserver();
    this._releaseYouTube();
    this._vid.pause();
    this._vid.removeAttribute('src');
    this._vid.load();               // fuerza al navegador a soltar el recurso
    this._timeEl.textContent = '0:00';
    this._setUIPlaying(false);
    if (VideoCardFrame._current === this) VideoCardFrame._current = null;
  }

  _disconnectObserver() {
    if (this._observer) { this._observer.disconnect(); this._observer = null; }
  }

  _applyPoster() {
    this._posterSrc = this._resolvePoster();
    if (this._mode === 'youtube') { this._setYouTubePoster(); return; }
    if (this._posterSrc) this._vid.poster = this._posterSrc;
    else this._vid.removeAttribute('poster');
  }

  attributeChangedCallback(name, _old, val) {
    if (!this._shadow) return;
    if (name === 'titulo') this._titleEl.textContent = val || 'Sin título';
    if (name === 'video' || name === 'video-mobile') this._refreshSource();
    if (name === 'badge')  this._badgeEl.textContent = val || 'Premium';
    if (name === 'poster' || name === 'poster-mobile') {
      this._applyPoster();
      // Si todavía no se descargó nada, re-evaluar la estrategia de carga.
      if (this._mode === 'html5' && !this._vid.getAttribute('src')) this._prepareSource();
    }
    if (name === 'frame')  this._frameEl.src = val || './frame.png';
    if (['frame-ratio', 'inset-top', 'inset-right', 'inset-bottom', 'inset-left'].includes(name)) {
      this._applyGeometry();
    }
  }

  /* ─── YouTube ────────────────────────────────────────────────────── */

  _enterYouTube() {
    this._mode = 'youtube';
    this._vid.hidden = true;
    this._ytHost.hidden = false;
    this._ytHost.classList.toggle('is-vertical', !!this._yt.vertical);
    this._timeEl.textContent = '0:00';
    this._setUIPlaying(false);
    this._setYouTubePoster();
    this._posterEl.hidden = false;
  }

  _leaveYouTube() {
    this._mode = 'html5';
    this._vid.hidden = false;
    this._ytHost.hidden = true;
    this._posterEl.hidden = true;
    this._posterEl.removeAttribute('src');
  }

  // Poster explícito, o la miniatura del video de YouTube
  _setYouTubePoster() {
    if (!this._yt) return;
    this._thumbFallbackDone = false;
    this._posterEl.src = this._posterSrc ||
      `https://i.ytimg.com/vi/${this._yt.id}/maxresdefault.jpg`;
  }

  _thumbFallback() {
    if (!this._yt || this._posterSrc || this._thumbFallbackDone) return;
    this._thumbFallbackDone = true;
    this._posterEl.src = `https://i.ytimg.com/vi/${this._yt.id}/mqdefault.jpg`;
  }

  _startYouTube() {
    const yt = this._yt;
    if (!yt || this._ytPending) return;

    const token = ++this._ytToken;
    this._ytPending = true;
    this._btn.classList.add('is-loading');

    const create = (YT) => {
      // La fuente cambió o el elemento se quitó mientras se cargaba la API
      if (token !== this._ytToken || !this.isConnected) return;

      const vars = {
        autoplay: 1,
        controls: 0,          // los controles son los de la tarjeta
        rel: 0,
        modestbranding: 1,
        playsinline: 1,       // iOS: reproducir dentro de la tarjeta, no a pantalla completa
        fs: 0,
        disablekb: 1,
        iv_load_policy: 3,
        cc_load_policy: this._captionsOn() ? 1 : 0,   // subtítulos
      };
      if (yt.start) vars.start = yt.start;
      if (/^https?:$/.test(location.protocol)) vars.origin = location.origin;

      // El iframe se crea acá (y no con YT.Player(div)) para poder darle allow="autoplay":
      // sin ese permiso Chrome puede bloquear el audio de un video incrustado.
      const ifr = document.createElement('iframe');
      ifr.src = `https://www.youtube-nocookie.com/embed/${yt.id}?enablejsapi=1&${new URLSearchParams(vars)}`;
      ifr.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      ifr.referrerPolicy = 'strict-origin-when-cross-origin';
      ifr.title = this.getAttribute('titulo') || 'YouTube';
      ifr.setAttribute('allowfullscreen', '');
      this._ytHost.appendChild(ifr);
      try {
        this._ytPlayer = new YT.Player(ifr, {
          events: {
            onReady: (e) => this._onYouTubeReady(e),
            onStateChange: (e) => this._onYouTubeState(e),
            onAutoplayBlocked: () => this._onYouTubeLoaded(),
            onError: (e) => this._onYouTubeError(e),
          },
        });
      } catch (err) {
        console.warn('[video-card-frame] No se pudo crear el player de YouTube', err);
        this._releaseYouTube();
      }
    };

    // Si la API ya está cargada se crea el player en el mismo gesto del usuario
    if (window.YT && window.YT.Player) {
      create(window.YT);
    } else {
      VideoCardFrame._loadYouTubeAPI().then(create).catch(() => {
        if (token === this._ytToken) this._releaseYouTube();
      });
    }
  }

  _toggleYouTube() {
    if (this._ytPending) return;
    const p = this._ytPlayer;
    if (!p) { this._startYouTube(); return; }
    const S = window.YT.PlayerState;
    const st = p.getPlayerState();
    if (st === S.PLAYING || st === S.BUFFERING) p.pauseVideo();
    else p.playVideo();
  }

  _captionsOn() {
    return (this.getAttribute('captions') || '').trim().toLowerCase() === 'on';
  }

  // YouTube activa los subtítulos según la cuenta/idioma del visitante: se descargan
  // los módulos de subtítulos del player (al estar listo y al empezar a reproducir).
  _hideYouTubeCaptions(p) {
    if (this._captionsOn() || !p) return;
    try { p.unloadModule('captions'); p.unloadModule('cc'); } catch (_) {}
  }

  _onYouTubeLoaded() {
    this._ytPending = false;
    this._btn.classList.remove('is-loading');
  }

  _onYouTubeReady(e) {
    this._onYouTubeLoaded();
    this._hideYouTubeCaptions(e.target);
    try { e.target.playVideo(); } catch (_) {}
  }

  _onYouTubeState(e) {
    const S = window.YT.PlayerState;
    if (e.data === S.PLAYING) {
      this._posterEl.hidden = true;
      this._hideYouTubeCaptions(e.target);
      this._startYouTubeTimer();
      this._onPlay();
    } else if (e.data === S.PAUSED) {
      this._stopYouTubeTimer();
      this._onPause();
    } else if (e.data === S.ENDED) {
      // Vuelve al poster (evita las sugerencias de fin de video de YouTube)
      this._stopYouTubeTimer();
      try { e.target.stopVideo(); } catch (_) {}
      this._posterEl.hidden = false;
      this._renderTime(0, 0);
      this._onPause();
    }
  }

  // Ej: 101 / 150 = el dueño del video no permite incrustarlo
  _onYouTubeError(e) {
    console.warn(`[video-card-frame] YouTube devolvió el error ${e && e.data} para "${this._src}"`);
    this._releaseYouTube();
    this._setUIPlaying(false);
    this._posterEl.hidden = false;
  }

  // YouTube no emite "timeupdate": se consulta el tiempo mientras reproduce.
  _startYouTubeTimer() {
    this._stopYouTubeTimer();
    this._ytTimer = setInterval(() => {
      const p = this._ytPlayer;
      if (p && p.getCurrentTime) this._renderTime(p.getCurrentTime(), p.getDuration());
    }, 250);
  }

  _stopYouTubeTimer() {
    clearInterval(this._ytTimer);
    this._ytTimer = null;
  }

  _releaseYouTube() {
    this._stopYouTubeTimer();
    this._ytToken++;
    this._ytPending = false;
    this._btn.classList.remove('is-loading');
    if (this._ytPlayer) {
      try { this._ytPlayer.destroy(); } catch (_) {}
      this._ytPlayer = null;
    }
    this._ytHost.textContent = '';
  }

  /* ─── Reproducción ───────────────────────────────────────────────── */

  _toggle() {
    if (this._mode === 'youtube') { this._toggleYouTube(); return; }
    if (this._vid.paused) {
      this._loadSource();
      this._vid.preload = 'auto';   // ahora sí, el usuario quiere verlo
      this._vid.poster = '';
      this._vid.play().catch(() => {});
    } else {
      this._vid.pause();
    }
  }

  _pauseMedia() {
    if (this._mode === 'youtube') {
      try { if (this._ytPlayer) this._ytPlayer.pauseVideo(); } catch (_) {}
    } else {
      this._vid.pause();
    }
  }

  _onPlay() {
    // Un solo video a la vez (mp4 o YouTube)
    const prev = VideoCardFrame._current;
    if (prev && prev !== this) prev._pauseMedia();
    VideoCardFrame._current = this;
    this._setUIPlaying(true);
  }

  _onPause() {
    if (VideoCardFrame._current === this) VideoCardFrame._current = null;
    this._setUIPlaying(false);
    if (this._mode === 'html5' && this._posterSrc) this._vid.poster = this._posterSrc;
  }

  _setUIPlaying(on) {
    this._playing = on;
    this._btn.classList.toggle('is-playing', on);
    this._btn.style.animation = on ? 'none' : '';
    if (on) {
      this._icon.className = 'pause-icon';
      this._icon.innerHTML = '<div class="pause-bar"></div><div class="pause-bar"></div>';
    } else {
      this._icon.className = 'play-icon';
      this._icon.innerHTML = '';
    }
  }

  _updateTime() {
    this._renderTime(this._vid.currentTime, this._vid.duration);
  }

  _renderTime(t, duration) {
    t = t || 0;
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60).toString().padStart(2, '0');
    this._timeEl.textContent = `${m}:${s}`;
    if (duration) {
      const pct = t / duration;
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
}

if (!customElements.get('video-card-frame')) {
  customElements.define('video-card-frame', VideoCardFrame);
}
})();
