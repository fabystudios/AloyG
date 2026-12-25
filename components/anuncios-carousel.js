(function () {
  'use strict';

  /* ══════════════════════════════════════════
     FORMATO DE LOS SLIDES (atributo "slides", JSON)
       mob        imagen O video vertical (siempre requerido)
       desk       imagen O video para desktop/landscape (opcional)
       poster     imagen de portada para slides de video (opcional)
       landscape  true → en desktop la tarjeta ocupa todo el ancho
       audio      archivo de audio (mp3, ogg, m4a, wav…) asociado a la imagen
                  (opcional). Solo aplica a slides de imagen; si el slide
                  es video se ignora (el video ya trae su propio sonido).
       title, anchor
     AUDIO:
       · En la tarjeta del carrusel aparece un botón indicador de audio
         (arriba a la izquierda). Al presionarlo suena el audio de ese
         slide sin abrir el visor; presionarlo de nuevo lo pausa.
       · Al ampliar el slide en el visor, el audio empieza a sonar solo
         (si ya estaba sonando ese mismo audio, continúa). Hay un botón
         para pausar/reanudar. Al cambiar de slide o cerrar el visor, se
         corta el audio anterior.
       · Siempre suena un solo audio a la vez. Se pausa al ocultar la
         pestaña y al sacar el slide de la vista del carrusel.
     ICONO (atributo "icono" / "icon"): acepta un emoji o texto (📌) o la
     ruta de una imagen (.png .jpg .webp .svg .gif .avif) o un data:image/…
     Ej.: icono="./img/campana.png". La ruta se usa tal cual (igual que
     "zoom-icon"), sin anteponer base-path. Recomendado: PNG con fondo
     transparente y cuadrado.
     TAMAÑO DEL ICONO: "icono-size" (desktop) e "icono-size-mobile" (móvil,
     opcional). Acepta número (= px) o cualquier unidad CSS: icono-size="72"
     · "4.5rem" · "80px". Si no se da el de móvil, usa ~77% del de desktop.
     Por defecto 2.2rem (desktop) / 1.7rem (móvil).
     SEPARACIÓN ICONO–TÍTULO: "icono-gap" (desktop, def. 1rem) e
     "icono-gap-mobile" (móvil, def. 0.3rem). Acepta negativos (ej. "-8")
     para que se solapen; el texto siempre queda por encima del icono.
     SUBTÍTULO: "subtitulo" y, opcional, "subtitulo-mobile" (hasta 768px).
     Si "subtitulo-mobile" no está, en móvil se usa "subtitulo". Si está
     vacío (subtitulo-mobile=""), en móvil no se muestra subtítulo.
     VISOR AMPLIADO (imágenes):
       · Tocar / hacer clic en la imagen oculta TODOS los controles (queda
         solo la X); otro toque los devuelve.
       · Zoom directo: pellizco o doble toque en el celular; rueda o doble
         clic en la compu (también teclas + - 0). Con zoom, se arrastra.
       · Arriba a la derecha, dos interruptores independientes: flechas del
         carrusel (arranca encendido) y barras de zoom/mover (arranca
         apagado). Las barras de mover solo aparecen si hay zoom.
     TEMAS (atributo "tema"): gala (por defecto) · violeta · dorado · azul ·
     rosa · esmeralda · sereno.
       · "gala": azul de la parroquia con filete dorado, afiches enmarcados
         y completos (la imagen no se recorta: si no llena la tarjeta, el
         resto se cubre con la misma imagen desenfocada). En móvil los
         botones bajan a los costados de los puntos y se asoman los
         afiches vecinos.
       · Los botones anterior/siguiente son tachuelas 3D en todos los temas;
         toman los colores "btn", "btnShadow" y "btnIcon" de cada tema.
     VIDEO: cualquier ruta terminada en .mp4 .m4v .webm u .ogv se
     detecta sola. Recomendado: MP4 H.264 + AAC con "faststart".
       · En las tarjetas se reproduce mudo, en bucle y solo mientras
         está a la vista (se pausa fuera de pantalla, con el visor
         abierto o si el usuario prefiere menos movimiento).
       · En el visor ampliado se reproduce con sonido y controles
         nativos; el zoom/desplazamiento no aplica a los videos.
       · SIN AUTOPLAY en la tarjeta: "autoplay": false en el slide (o el
         atributo "video-autoplay="false"" para todos; el slide manda).
         Con "poster", la tarjeta muestra SOLO esa imagen y NO descarga
         el video: se baja recién al abrir el visor (clic), que arranca
         con sonido y completo. Sin "poster", la tarjeta carga solo el
         metadato (primer frame) y queda quieta.
  ══════════════════════════════════════════ */

  /* ══════════════════════════════════════════
     TEMAS DE COLOR
     Cada tema define las variables CSS que
     pinta todo el componente (título, acentos,
     glow ambiente, botones 3D).
  ══════════════════════════════════════════ */
  const THEME_DEFAULT = 'gala';
  const THEMES = {
    gala: {
      title: ['#ffffff', '#ffeeba', '#f0c04f'],
      accent: ['#ffd978', '#d9a02c'],
      glow: ['rgba(120,190,255,0.30)', 'rgba(255,205,100,0.12)'],
      border: 'rgba(233,196,106,0.55)',
      btn: ['#f3c04a', '#a86a12', '#ffe39a', '#b97a1a', '#d79c30', '#8a540c'],
      btnShadow: '#5a3405',
      btnIcon: '#4a2a02',
      cardGlow: 'rgba(255,212,120,0.42)'
    },
    violeta: {
      title: ['#e0b4ff', '#a5b4fc', '#7dd3fc'],
      accent: ['#c084fc', '#818cf8'],
      glow: ['rgba(130,60,255,0.13)', 'rgba(60,100,255,0.10)'],
      border: 'rgba(150,100,255,0.22)',
      btn: ['#8b5cf6', '#6d28d9', '#a78bfa', '#7c3aed', '#6d28d9', '#5b21b6'],
      btnShadow: '#3b0764',
      cardGlow: 'rgba(140,80,255,0.28)'
    },
    dorado: {
      title: ['#fde68a', '#fbbf24', '#f59e0b'],
      accent: ['#fbbf24', '#f59e0b'],
      glow: ['rgba(245,158,11,0.16)', 'rgba(217,119,6,0.10)'],
      border: 'rgba(245,190,80,0.28)',
      btn: ['#fbbf24', '#b45309', '#fcd34d', '#d97706', '#b45309', '#92400e'],
      btnShadow: '#78350f',
      btnIcon: '#5c2a06',
      cardGlow: 'rgba(245,158,11,0.30)'
    },
    azul: {
      title: ['#bae6fd', '#7dd3fc', '#38bdf8'],
      accent: ['#38bdf8', '#0ea5e9'],
      glow: ['rgba(14,165,233,0.14)', 'rgba(56,189,248,0.10)'],
      border: 'rgba(80,170,255,0.24)',
      btn: ['#38bdf8', '#0369a1', '#7dd3fc', '#0284c7', '#0369a1', '#075985'],
      btnShadow: '#0c4a6e',
      cardGlow: 'rgba(56,189,248,0.28)'
    },
    rosa: {
      title: ['#fbcfe8', '#f9a8d4', '#f472b6'],
      accent: ['#f472b6', '#ec4899'],
      glow: ['rgba(236,72,153,0.14)', 'rgba(244,114,182,0.10)'],
      border: 'rgba(244,140,190,0.26)',
      btn: ['#f472b6', '#be185d', '#fbcfe8', '#db2777', '#be185d', '#9d174d'],
      btnShadow: '#831843',
      cardGlow: 'rgba(244,114,182,0.28)'
    },
    esmeralda: {
      title: ['#bbf7d0', '#6ee7b7', '#34d399'],
      accent: ['#34d399', '#10b981'],
      glow: ['rgba(16,185,129,0.14)', 'rgba(52,211,153,0.10)'],
      border: 'rgba(70,200,150,0.24)',
      btn: ['#34d399', '#047857', '#6ee7b7', '#059669', '#047857', '#065f46'],
      btnShadow: '#064e3b',
      cardGlow: 'rgba(52,211,153,0.28)'
    },
    sereno: {
      title: ['#ffffff', '#e5e7eb', '#cbd5e1'],
      accent: ['#e5e7eb', '#94a3b8'],
      glow: ['rgba(255,255,255,0.10)', 'rgba(148,163,184,0.10)'],
      border: 'rgba(230,230,240,0.22)',
      btn: ['#f1f5f9', '#64748b', '#ffffff', '#475569', '#64748b', '#334155'],
      btnShadow: '#1e293b',
      btnIcon: '#1e293b',
      cardGlow: 'rgba(226,232,240,0.30)'
    }
  };

  /* ══════════════════════════════════════════
     EFECTOS DE PARTÍCULAS
     Se usan tanto en la aparición inicial del
     carrusel como dentro del visor ampliado.
  ══════════════════════════════════════════ */
  const EFFECTS = {
    estrellas: {
      symbols: ['✦', '✧', '·', '✶', '⊹', '˖'],
      colors: ['#fbbf24', '#fde68a', '#fffbeb', '#f59e0b', '#e0c068', '#fff7cc', '#fff'],
      flashSymbols: null
    },
    corazones: {
      symbols: ['♥', '❤', '♡', '✧'],
      colors: ['#f472b6', '#fb7185', '#fda4af', '#f9a8d4', '#fecdd3'],
      flashSymbols: null
    },
    luz: {
      symbols: ['✦', '✧', '·', '✶', '⊹', '˖'],
      colors: ['#fbbf24', '#fde68a', '#fffbeb', '#f59e0b', '#d4a053', '#fff7cc', '#e0c068', '#fff'],
      flashSymbols: ['✝', '✦', '☩', '✧', '⊹']
    },
    ninguno: null
  };

  function injectStyles() {
    if (document.getElementById('anuncios-carousel-css')) return;
    const style = document.createElement('style');
    style.id = 'anuncios-carousel-css';
    style.textContent = `
      anuncios-carousel { display: block; }

      /* ── WRAPPER ── */
      .ac-wrap {
        position: relative;
        background: linear-gradient(135deg, rgba(8,4,28,0.94) 0%, rgba(18,6,48,0.91) 50%, rgba(6,12,40,0.94) 100%);
        backdrop-filter: blur(32px) saturate(180%);
        -webkit-backdrop-filter: blur(32px) saturate(180%);
        border: 1px solid var(--ac-border, rgba(150,100,255,0.22));
        border-radius: 28px;
        padding: 2rem 1.75rem 1.5rem;
        margin: 1.5rem 1rem;
        overflow: hidden;
        box-shadow: 0 32px 72px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.09);
      }

      .ac-glow {
        position: absolute; inset: 0; pointer-events: none; border-radius: 28px;
        background:
          radial-gradient(ellipse at 20% 10%, var(--ac-glow-1, rgba(130,60,255,0.13)) 0%, transparent 55%),
          radial-gradient(ellipse at 78% 88%, var(--ac-glow-2, rgba(60,100,255,0.10)) 0%, transparent 55%);
      }

      /* ── HEADER ── */
      .ac-header { position: relative; z-index: 1; text-align: center; margin-bottom: 1.8rem; }
      .ac-title-row { display: flex; align-items: center; justify-content: center; gap: var(--ac-icon-gap, 1rem); flex-wrap: wrap; }
      .ac-title-pin {
        font-size: var(--ac-icon-size, 2.2rem);
        line-height: 1;
        animation: ac-pin-sway 3s ease-in-out infinite;
        filter: drop-shadow(0 4px 14px rgba(200,140,255,0.85));
        display: inline-flex; align-items: center; justify-content: center;
        flex-shrink: 0;
        position: relative; z-index: 0;
      }
      .ac-title-pin img {
        display: block; height: 1em; width: auto; max-width: none;
        object-fit: contain; pointer-events: none; user-select: none;
      }
      @keyframes ac-pin-sway {
        0%, 100% { transform: rotate(-12deg) translateY(0); }
        50%       { transform: rotate(12deg) translateY(-6px); }
      }
      .ac-title-text { position: relative; z-index: 1; }
      .ac-title-text h2 {
        margin: 0; font-size: clamp(1.45rem, 4.5vw, 2.4rem); font-weight: 900; letter-spacing: -0.5px; line-height: 1.1;
        background: linear-gradient(135deg, var(--ac-title-1,#e0b4ff) 0%, var(--ac-title-2,#a5b4fc) 50%, var(--ac-title-3,#7dd3fc) 100%);
        -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
      }
      .ac-title-text p {
        margin: 0.35rem 0 0; color: rgba(220,220,240,0.55); font-size: 0.78rem; letter-spacing: 1.8px; text-transform: uppercase; font-weight: 500;
      }
      @media (min-width: 769px) { .ac-title-text .ac-sub-mob { display: none !important; } }
      @media (max-width: 768px) { .ac-title-text .ac-sub-desk { display: none !important; } }
      .ac-header-divider {
        width: 64px; height: 3px; border-radius: 2px; margin: 0.9rem auto 0;
        background: linear-gradient(90deg, var(--ac-accent-1,#c084fc), var(--ac-accent-2,#818cf8), transparent);
      }

      /* ── CAROUSEL AREA ── */
      .ac-carousel-area { position: relative; z-index: 1; display: flex; align-items: center; gap: 0.65rem; width: 100%; margin: 0 auto; box-sizing: border-box; }
      .ac-viewport { flex: 1; overflow: hidden; border-radius: 18px; }
      .ac-track { display: flex; will-change: transform; transition: transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94); }
      .ac-slide { flex-shrink: 0; padding: 0 6px; box-sizing: border-box; }

      /* ── CARD ── */
      .ac-card {
        position: relative; border-radius: 16px; overflow: hidden; cursor: pointer; aspect-ratio: 2/3;
        background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.11);
        box-shadow: 0 10px 36px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.1);
        transition: transform 0.35s ease, box-shadow 0.35s ease; outline: none;
      }
      .ac-card:hover, .ac-card:focus-visible {
        transform: translateY(-10px) scale(1.025);
        box-shadow: 0 28px 58px rgba(0,0,0,0.58), 0 0 44px var(--ac-card-glow, rgba(140,80,255,0.28)), inset 0 1px 0 rgba(255,255,255,0.15);
      }
      .ac-card img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.5s ease; user-select: none; pointer-events: none; }
      .ac-card-landscape { aspect-ratio: 16/9 !important; }
      .ac-card:hover img, .ac-card:focus-visible img { transform: scale(1.07); }
      .ac-card-overlay {
        position: absolute; inset: 0; opacity: 0; transition: opacity 0.35s ease; display: flex; align-items: center; justify-content: center;
        background: linear-gradient(to top, rgba(30,10,60,0.78) 0%, rgba(20,10,40,0.32) 38%, transparent 65%);
      }
      .ac-card:hover .ac-card-overlay, .ac-card:focus-visible .ac-card-overlay { opacity: 1; }
      .ac-zoom-icon {
        width: 62px; height: 62px; background: rgba(255,255,255,0.96); border-radius: 50%;
        display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 30px rgba(0,0,0,0.38);
        transform: scale(0.65) translateY(12px); opacity: 0;
        transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s ease;
      }
      .ac-zoom-icon svg { width: 27px; height: 27px; color: #6d28d9; }
      .ac-card:hover .ac-zoom-icon, .ac-card:focus-visible .ac-zoom-icon { transform: scale(1) translateY(0); opacity: 1; }
      .ac-card-caption {
        position: absolute; bottom: 0; left: 0; right: 0;
        background: linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%);
        color: rgba(255,255,255,0.96); font-size: 0.82rem; font-weight: 700; padding: 2rem 0.8rem 0.75rem;
        text-align: center; letter-spacing: 0.4px; text-shadow: 0 1px 4px rgba(0,0,0,0.5);
      }

      /* ── NAV: TACHUELAS 3D ──
         Tres piezas, con la luz siempre desde arriba a la izquierda:
           ::before     aro de metal apoyado en el panel (con su sombra)
           .ac-btn-3d   cabeza abovedada (el volumen lo da el degradado radial)
           ::after      brillo de la luz sobre la cúpula
         Al presionar, la cabeza se hunde dentro del aro. */
      .ac-nav-btn { flex-shrink: 0; width: 58px; height: 58px; background: none; border: none; padding: 0; cursor: pointer; border-radius: 50%; outline: none; position: relative; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
      .ac-nav-btn::before {
        content: ''; position: absolute; inset: 0; border-radius: 50%;
        background: linear-gradient(145deg, var(--ac-btn-3,#a78bfa) 0%, var(--ac-btn-2,#6d28d9) 38%, var(--ac-btn-shadow,#3b0764) 72%, var(--ac-btn-1,#8b5cf6) 100%);
        box-shadow:
          inset 0 1px 1px rgba(255,255,255,0.55), inset 0 -1px 1px rgba(0,0,0,0.45),
          1px 2px 2px rgba(0,0,0,0.55), 5px 9px 14px rgba(0,0,0,0.45), 9px 18px 26px rgba(0,0,0,0.25);
        transition: box-shadow 0.18s ease;
      }
      .ac-btn-3d {
        position: absolute; inset: 9%; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        background: radial-gradient(circle at 36% 28%, var(--ac-btn-3,#a78bfa) 0%, var(--ac-btn-1,#8b5cf6) 34%, var(--ac-btn-2,#6d28d9) 74%, var(--ac-btn-shadow,#3b0764) 104%);
        box-shadow:
          2px 4px 5px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,0,0,0.28),
          inset 2px 2px 3px rgba(255,255,255,0.35), inset -3px -4px 7px rgba(0,0,0,0.32), inset -1px -2px 2px rgba(255,255,255,0.16);
        transition: transform 0.16s cubic-bezier(0.34,1.4,0.64,1), box-shadow 0.16s ease, filter 0.2s ease;
      }
      .ac-btn-3d::after {
        content: ''; position: absolute; left: 15%; top: 6%; width: 56%; height: 36%; border-radius: 50%; pointer-events: none;
        background: radial-gradient(ellipse at 45% 32%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.36) 42%, rgba(255,255,255,0) 72%);
        transform: rotate(-24deg);
      }
      .ac-nav-btn svg { width: 50%; height: 50%; color: var(--ac-btn-icon,#fff); filter: drop-shadow(0 1px 0 var(--ac-btn-icon-edge, rgba(0,0,0,0.55))); position: relative; z-index: 1; }
      .ac-nav-btn:hover .ac-btn-3d { filter: brightness(1.1); transform: scale(1.05); }
      .ac-nav-btn:focus-visible::before { box-shadow: 0 0 0 3px rgba(0,0,0,0.6), 0 0 0 6px var(--ac-accent-1,#c084fc); }
      .ac-nav-btn:active .ac-btn-3d, .ac-nav-btn.ac-nav-off .ac-btn-3d {
        transform: scale(0.93);
        box-shadow:
          0 0 0 1px rgba(0,0,0,0.4), inset 2px 3px 7px rgba(0,0,0,0.45), inset -1px -1px 2px rgba(255,255,255,0.2);
      }
      .ac-nav-btn:active .ac-btn-3d { filter: brightness(0.94); }
      .ac-nav-btn.ac-nav-off { pointer-events: none; }
      .ac-nav-btn.ac-nav-off .ac-btn-3d { filter: saturate(0.45) brightness(0.62); }
      .ac-nav-btn.ac-nav-off::before { filter: saturate(0.45) brightness(0.62); box-shadow: inset 0 1px 1px rgba(255,255,255,0.4), 1px 2px 3px rgba(0,0,0,0.5); }
      .ac-nav-btn.ac-nav-off svg { opacity: 0.55; }

      /* ── DOTS ── */
      .ac-dots { position: relative; z-index: 1; display: flex; justify-content: center; align-items: center; gap: 8px; margin-top: 1.3rem; }
      .ac-dot { width: 7px; height: 7px; border-radius: 4px; border: none; cursor: pointer; padding: 0; background: rgba(255,255,255,0.2); transition: all 0.35s ease; }
      .ac-dot.active {
        width: 26px;
        background: linear-gradient(90deg, var(--ac-accent-1,#c084fc), var(--ac-accent-2,#818cf8));
        box-shadow: 0 2px 10px var(--ac-card-glow, rgba(192,132,252,0.55));
      }

      /* ── LIGHTBOX ── */
      .ac-lightbox { position: fixed; inset: 0; z-index: 10000; opacity: 0; pointer-events: none; transition: opacity 0.3s ease; display: flex; align-items: center; justify-content: center; }
      .ac-lightbox.open { opacity: 1; pointer-events: auto; }
      .ac-lb-backdrop { position: absolute; inset: 0; background: rgba(4,0,18,0.95); backdrop-filter: blur(26px); -webkit-backdrop-filter: blur(26px); }
      .ac-lb-inner { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 100%; padding: 2.4rem 1rem 2rem; box-sizing: border-box; }
      .ac-lb-nav-row { display: flex; align-items: center; justify-content: center; gap: 1rem; width: 100%; max-width: min(1800px, 96vw); }
      .ac-lb-img-wrap { flex: 1; display: flex; align-items: center; justify-content: center; max-width: 90vw; max-height: 88vh; }
      .ac-lb-img { max-width: 100%; max-height: 88vh; object-fit: contain; border-radius: 16px; box-shadow: 0 40px 100px rgba(0,0,0,0.82), 0 0 60px var(--ac-card-glow, rgba(140,80,255,0.14)); transition: opacity 0.22s ease, transform 0.2s ease; display: block; transform-origin: center center; }
      .ac-lb-img.ac-loading { opacity: 0.3; }
      .ac-lb-nav-btn {
        flex-shrink: 0; width: 50px; height: 50px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
        backdrop-filter: blur(10px); border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; color: white;
        transition: background 0.22s, transform 0.22s, box-shadow 0.22s; outline: none;
      }
      .ac-lb-nav-btn:hover, .ac-lb-nav-btn:focus-visible {
        background: var(--ac-card-glow, rgba(140,80,255,0.38)); border-color: var(--ac-accent-1,rgba(160,100,255,0.52)); transform: scale(1.12);
        box-shadow: 0 0 22px var(--ac-card-glow, rgba(140,80,255,0.32));
      }
      .ac-lb-nav-btn svg { width: 22px; height: 22px; }
      .ac-lb-close {
        position: fixed; top: 1.2rem; right: 1.2rem; z-index: 2; width: 50px; height: 50px; background: rgba(210,30,30,0.88);
        border: 2px solid rgba(255,100,100,0.65); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-radius: 50%;
        display: flex; align-items: center; justify-content: center; cursor: pointer; color: white;
        box-shadow: 0 4px 20px rgba(210,30,30,0.55), 0 0 0 4px rgba(210,30,30,0.18);
        transition: background 0.22s, transform 0.25s, border-color 0.22s, box-shadow 0.22s; outline: none;
      }
      .ac-lb-close:hover, .ac-lb-close:focus-visible {
        background: rgba(230,50,50,1); border-color: rgba(255,130,130,0.85);
        box-shadow: 0 6px 28px rgba(220,40,40,0.75), 0 0 0 6px rgba(220,40,40,0.22); transform: scale(1.12) rotate(90deg);
      }
      .ac-lb-close svg { width: 20px; height: 20px; }
      .ac-lb-caption {
        margin-top: 1rem; color: rgba(255,255,255,0.72); font-size: 0.88rem; font-weight: 600; text-align: center; letter-spacing: 0.5px;
        background: rgba(0,0,0,0.45); backdrop-filter: blur(8px); padding: 0.35rem 1.2rem; border-radius: 20px; min-height: 1.5rem;
      }

      /* ── CONTROLES VERTICALES (lightbox): pan + zoom ──
         Reemplazan al <input type="range"> nativo: algunos navegadores/
         webviews ignoran el estilo del "thumb" en orientación vertical
         y muestran su propio control por defecto (por eso no aparecía
         la lupa). Estos son divs con arrastre propio (pointer events),
         así el resultado es idéntico en todos lados. */
      .ac-lb-controls {
        position: fixed; right: 1rem; top: 50%; transform: translateY(-50%); z-index: 12;
        display: flex; align-items: center; gap: 0.6rem;
      }
      .ac-lb-vslider {
        display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
        background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.18);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        border-radius: 999px; padding: 0.8rem 0.5rem; box-shadow: 0 8px 26px rgba(0,0,0,0.4);
        touch-action: none;
      }
      .ac-lb-vslider-btn {
        width: 26px; height: 26px; border-radius: 50%; border: none; cursor: pointer; padding: 0;
        background: rgba(255,255,255,0.14); color: #fff; font-size: 0.8rem; font-weight: 800; line-height: 1;
        display: flex; align-items: center; justify-content: center; transition: background 0.2s ease; flex-shrink: 0;
      }
      .ac-lb-vslider-btn:hover, .ac-lb-vslider-btn:active { background: rgba(255,255,255,0.3); }
      .ac-lb-vslider-track { position: relative; width: 6px; height: 130px; border-radius: 4px; background: rgba(255,255,255,0.22); cursor: pointer; }
      .ac-lb-vslider-fill { position: absolute; left: 0; bottom: 0; width: 100%; border-radius: 4px; background: linear-gradient(180deg, var(--ac-accent-1,#38bdf8), var(--ac-accent-2,#0ea5e9)); pointer-events: none; }
      .ac-lb-vslider-thumb {
        position: absolute; left: 50%; width: 30px; height: 30px; border-radius: 50%;
        background: #fff; transform: translate(-50%, 50%); border: 2px solid rgba(255,255,255,0.92);
        box-shadow: 0 4px 14px rgba(0,0,0,0.5); cursor: grab; touch-action: none;
        display: flex; align-items: center; justify-content: center; color: #334155; font-size: 0.95rem; font-weight: 800;
      }
      .ac-lb-vslider-thumb:active { cursor: grabbing; }
      .ac-lb-vslider-thumb img { width: 68%; height: 68%; object-fit: contain; pointer-events: none; user-select: none; }

      /* ── SLIDER HORIZONTAL (izquierda / derecha) ── */
      .ac-lb-hcontrols { position: fixed; left: 50%; bottom: 1.6rem; transform: translateX(-50%); z-index: 12; }
      .ac-lb-hslider {
        display: flex; align-items: center; gap: 0.55rem;
        background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.18);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        border-radius: 999px; padding: 0.5rem 0.8rem; box-shadow: 0 8px 26px rgba(0,0,0,0.4);
        touch-action: none;
      }
      .ac-lb-hslider-track { position: relative; width: 130px; height: 6px; border-radius: 4px; background: rgba(255,255,255,0.22); cursor: pointer; }
      .ac-lb-hslider-fill { position: absolute; top: 0; height: 100%; border-radius: 4px; background: linear-gradient(90deg, var(--ac-accent-1,#38bdf8), var(--ac-accent-2,#0ea5e9)); pointer-events: none; }
      .ac-lb-hslider-thumb {
        position: absolute; top: 50%; width: 30px; height: 30px; border-radius: 50%;
        background: #fff; transform: translate(-50%, -50%); border: 2px solid rgba(255,255,255,0.92);
        box-shadow: 0 4px 14px rgba(0,0,0,0.5); cursor: grab; touch-action: none;
        display: flex; align-items: center; justify-content: center; color: #334155; font-size: 0.85rem; font-weight: 800;
      }
      .ac-lb-hslider-thumb:active { cursor: grabbing; }

      /* ── IMÁGENES FLOTANTES DE FONDO (lightbox) ── */
      .ac-float-img {
        position: fixed; pointer-events: none; user-select: none; opacity: 0; will-change: transform, opacity;
        animation: ac-float-drift var(--fdur) ease-in-out both;
      }
      @keyframes ac-float-drift {
        0%   { transform: translate(0,0) rotate(0deg); opacity: 0; }
        10%  { opacity: var(--fopa); }
        50%  { transform: translate(var(--fx), var(--fy)) rotate(var(--frot)); }
        90%  { opacity: var(--fopa); }
        100% { transform: translate(var(--fx2), var(--fy2)) rotate(0deg); opacity: 0; }
      }

      /* ── INFO BUTTON (card) ── */
      .ac-card-info {
        position: absolute; top: 8px; right: 8px; z-index: 4; width: 52px; height: 52px; border-radius: 50%; border: none;
        background: transparent; box-shadow: 0 4px 14px rgba(0,0,0,0.38); display: flex; align-items: center; justify-content: center;
        cursor: pointer; text-decoration: none; transition: transform 0.18s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.18s ease; outline: none; padding: 0;
      }
      .ac-info-img { width: 100%; height: 100%; object-fit: contain; border-radius: 50%; display: block; filter: drop-shadow(0 3px 8px rgba(0,0,0,0.45)); background: linear-gradient(145deg, #fcd34d, #f59e0b); }
      .ac-card-info:hover, .ac-card-info:focus-visible { transform: translateY(-4px) scale(1.12); box-shadow: 0 10px 28px rgba(0,0,0,0.45); }
      .ac-card-info:active { transform: translateY(3px) scale(0.95); box-shadow: 0 2px 6px rgba(0,0,0,0.3); }

      /* ── INFO BUTTON (lightbox) ── */
      .ac-lb-info {
        position: fixed; top: 1.2rem; left: 1.2rem; z-index: 2; width: 62px; height: 62px; background: transparent; border: none;
        border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; text-decoration: none;
        box-shadow: 0 6px 22px rgba(0,0,0,0.45); transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.22s ease; outline: none; padding: 0;
      }
      .ac-lb-info img { width: 100%; height: 100%; object-fit: contain; border-radius: 50%; display: block; filter: drop-shadow(0 3px 10px rgba(0,0,0,0.5)); }
      .ac-lb-info:hover, .ac-lb-info:focus-visible { transform: translateY(-4px) scale(1.12); box-shadow: 0 14px 34px rgba(0,0,0,0.55); }
      .ac-lb-info:active { transform: translateY(3px) scale(0.95); box-shadow: 0 2px 8px rgba(0,0,0,0.32); }
      .ac-lb-info-hidden { display: none !important; }

      /* ── MOBILE ── */
      @media (max-width: 768px) {
        .ac-wrap { padding: 1.5rem 0.75rem 1.25rem; margin: 1rem 0.5rem; border-radius: 20px; }
        .ac-header { margin-bottom: 1.4rem; }
        .ac-title-row { gap: var(--ac-icon-gap-m, 0.3rem); }
        .ac-title-pin { font-size: var(--ac-icon-size-m, calc(var(--ac-icon-size, 2.2rem) * 0.77)); }
        .ac-title-text h2 { font-size: 1.45rem; }
        .ac-card { aspect-ratio: 9/16; }
        .ac-nav-btn { width: 46px; height: 46px; }
        .ac-lb-inner { padding: 0; }
        .ac-lb-nav-row { position: relative; width: 100vw; height: 100dvh; max-width: 100vw; gap: 0; align-items: stretch; }
        .ac-lb-img-wrap { position: absolute; inset: 0; max-width: 100vw; max-height: 100dvh; width: 100vw; height: 100dvh; display: flex; align-items: center; justify-content: center; }
        .ac-lb-img { width: 100%; height: 100%; max-width: 100vw; max-height: 100dvh; object-fit: contain; border-radius: 0; }
        .ac-lb-nav-btn { position: absolute; top: 50%; transform: translateY(-50%); z-index: 10; width: 48px; height: 48px; background: rgba(0,0,0,0.52); border: 1px solid rgba(255,255,255,0.28); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); flex-shrink: 0; }
        .ac-lb-nav-btn svg { width: 20px; height: 20px; }
        .ac-lb-prev { left: 14px; }
        .ac-lb-next { right: 14px; }
        .ac-lb-nav-btn:hover, .ac-lb-nav-btn:focus-visible { transform: translateY(-50%) scale(1.1); }
        .ac-lb-caption { position: fixed; bottom: 1.4rem; left: 50%; transform: translateX(-50%); white-space: nowrap; z-index: 10; }
        .ac-lb-controls { top: auto; bottom: 5.4rem; right: 0.5rem; transform: none; gap: 0.4rem; }
        .ac-lb-vslider { padding: 0.6rem 0.4rem; gap: 0.4rem; }
        .ac-lb-vslider-track { height: 90px; }
        .ac-lb-vslider-btn { width: 22px; height: 22px; font-size: 0.7rem; }
        .ac-lb-vslider-thumb { width: 26px; height: 26px; }
        .ac-lb-hcontrols { bottom: 5.4rem; }
        .ac-lb-hslider { padding: 0.4rem 0.6rem; gap: 0.4rem; }
        .ac-lb-hslider-track { width: 92px; }
      }

      /* ── LIGHTBOX DESKTOP: controles no pisan el botón "siguiente" ──
         En desktop el botón siguiente está dentro de .ac-lb-nav-row, que
         mide min(100vw - 2rem, 1800px, 96vw) y va centrada. Los controles
         de pan/zoom son fixed a la derecha y, al estar centrados en
         vertical como el botón, lo tapaban. Se corren hacia adentro:
         margen lateral de la fila + ancho del botón (50px) + aire. */
      @media (min-width: 769px) {
        .ac-lb-controls { right: calc((100vw - min(100vw - 2rem, 1800px, 96vw)) / 2 + 50px + 14px); }
        /* con zoom, la imagen (transform: scale) se pinta ENCIMA de los botones prev/next
           que no estaban posicionados; position + z-index los deja siempre por arriba */
        .ac-lb-nav-btn { position: relative; z-index: 11; }
      }

      /* ── LIGHTBOX EN LANDSCAPE (celular horizontal / pantallas bajas) ──
         Los controles de pan/zoom están fixed a la derecha, centrados en
         vertical: justo donde vive el botón "siguiente". Acá el botón pasa
         a flotar sobre la imagen (como en mobile) y el bloque de controles
         se corre hacia adentro el ancho del botón + márgenes, así nunca
         se pisan sin importar el alto de la pantalla. Va DESPUÉS del
         bloque mobile para ganarle en igualdad de especificidad. */
      @media (orientation: landscape) and (max-height: 600px) {
        .ac-lb-inner { padding: 0; }
        .ac-lb-nav-row { position: relative; width: 100vw; height: 100dvh; max-width: 100vw; gap: 0; align-items: stretch; }
        .ac-lb-img-wrap { position: absolute; inset: 0; width: 100vw; height: 100dvh; max-width: 100vw; max-height: 100dvh; display: flex; align-items: center; justify-content: center; }
        .ac-lb-img { width: 100%; height: 100%; max-width: 100vw; max-height: 100dvh; object-fit: contain; border-radius: 0; }
        .ac-lb-nav-btn { position: absolute; top: 50%; transform: translateY(-50%); z-index: 10; width: 44px; height: 44px; background: rgba(0,0,0,0.52); border: 1px solid rgba(255,255,255,0.28); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
        .ac-lb-nav-btn svg { width: 20px; height: 20px; }
        .ac-lb-prev { left: calc(10px + env(safe-area-inset-left, 0px)); }
        .ac-lb-next { right: calc(10px + env(safe-area-inset-right, 0px)); }
        .ac-lb-nav-btn:hover, .ac-lb-nav-btn:focus-visible { transform: translateY(-50%) scale(1.1); }

        /* controles verticales: centrados, pero corridos para dejar libre el "siguiente" */
        .ac-lb-controls { top: 50%; bottom: auto; transform: translateY(-50%); right: calc(10px + 44px + 10px + env(safe-area-inset-right, 0px)); gap: 0.4rem; }
        .ac-lb-vslider { padding: 0.5rem 0.35rem; gap: 0.35rem; }
        .ac-lb-vslider-track { height: 64px; }
        .ac-lb-vslider-btn { width: 22px; height: 22px; font-size: 0.7rem; }
        .ac-lb-vslider-thumb { width: 26px; height: 26px; }

        /* slider horizontal y leyenda: abajo, compactos */
        .ac-lb-caption { position: fixed; bottom: 0.5rem; left: 50%; transform: translateX(-50%); white-space: nowrap; z-index: 10; margin-top: 0; padding: 0.25rem 0.9rem; font-size: 0.8rem; }
        .ac-lb-hcontrols { bottom: 2.9rem; }
        .ac-lb-hslider { padding: 0.35rem 0.6rem; gap: 0.4rem; }
        .ac-lb-hslider-track { width: 92px; }
        .ac-lb-hslider-thumb { width: 26px; height: 26px; }
      }

      /* ── INTERRUPTORES DEL VISOR ──
         Dos botones chicos e independientes, al lado de la X:
           · flechas → botones anterior / siguiente
           · lupa    → barras de zoom y desplazamiento
         Encendido = color del tema; apagado = tachado y tenue. */
      .ac-lb-switches { position: fixed; top: 1.2rem; right: calc(1.2rem + 50px + 12px); z-index: 13; height: 50px; display: flex; align-items: center; gap: 8px; }
      .ac-lb-ctrl-switch {
        position: relative; width: 44px; height: 44px; padding: 0; margin: 0; border-radius: 50%; display: flex; align-items: center; justify-content: center;
        background: rgba(8,14,34,0.72); border: 1px solid rgba(255,255,255,0.3); color: rgba(255,255,255,0.8);
        cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; transition: background 0.2s ease, color 0.2s ease;
      }
      .ac-lb-ctrl-switch svg { width: 22px; height: 22px; display: block; }
      .ac-lb-ctrl-switch::after { content: ''; position: absolute; left: 9px; right: 9px; top: 50%; height: 2px; margin-top: -1px; border-radius: 2px; background: currentColor; box-shadow: 0 0 0 1.5px rgba(8,14,34,0.9); transform: rotate(-45deg); }
      .ac-lb-ctrl-switch[aria-checked="true"] { background: var(--ac-accent-1,#8c50ff); border-color: rgba(255,255,255,0.65); color: #14213d; }
      .ac-lb-ctrl-switch[aria-checked="true"]::after { display: none; }
      .ac-lb-ctrl-switch:hover { border-color: #fff; }
      .ac-lb-ctrl-switch:focus-visible { box-shadow: 0 0 0 3px #fff; }

      /* fondo oscuro: antes eran blancas translúcidas y sobre un afiche claro no se veían */
      .ac-lb-vslider, .ac-lb-hslider { background: rgba(8,14,34,0.72); }
      .ac-lb-controls, .ac-lb-hcontrols, .ac-lb-nav-btn, .ac-lb-switches, .ac-lb-caption, .ac-lb-info, .ac-lb-audio { transition: opacity 0.22s ease, visibility 0.22s, background 0.22s, transform 0.22s, box-shadow 0.22s; }
      /* interruptor apagado · sin zoom no hay nada que mover · imagen limpia */
      .ac-lb-nav-btn.ac-lb-end,
      .ac-lightbox.ac-lb-nav-off .ac-lb-nav-btn,
      .ac-lightbox.ac-lb-zoom-off .ac-lb-controls,
      .ac-lightbox.ac-lb-zoom-off .ac-lb-hcontrols,
      .ac-lightbox:not(.ac-lb-zoomed) .ac-lb-hcontrols,
      .ac-lightbox.ac-lb-clean :is(.ac-lb-nav-btn, .ac-lb-controls, .ac-lb-hcontrols, .ac-lb-switches, .ac-lb-caption, .ac-lb-info, .ac-lb-audio) { opacity: 0 !important; visibility: hidden; pointer-events: none !important; }
      .ac-lightbox:not(.ac-lb-zoomed) .ac-lb-pan-vslider { display: none; }
      .ac-lb-caption:empty { display: none; }

      /* la imagen recibe los gestos (el navegador no debe interpretarlos) */
      .ac-lightbox:not(.ac-lb-is-video) .ac-lb-img-wrap { touch-action: none; user-select: none; -webkit-user-select: none; }
      .ac-lb-img { cursor: zoom-in; -webkit-user-drag: none; }
      .ac-lb-zoomed .ac-lb-img { cursor: grab; }
      .ac-lb-dragging .ac-lb-img { cursor: grabbing; transition: opacity 0.22s ease; }

      /* ── TACHUELAS DEL VISOR ──
         Misma pieza que los botones del carrusel: el botón es el aro de metal
         y ::before la cabeza abovedada con su brillo. Toman los colores del
         tema; la X usa los suyos (rojo). */
      .ac-lb-close { --ac-btn-1: #e5383b; --ac-btn-2: #a4161a; --ac-btn-3: #ff9a94; --ac-btn-shadow: #5c0a0d; --ac-btn-icon: #fff; --ac-btn-icon-edge: rgba(0,0,0,0.55); }
      .ac-lightbox :is(.ac-lb-nav-btn, .ac-lb-ctrl-switch, .ac-lb-close, .ac-lb-vslider-btn) {
        border: none; backdrop-filter: none; -webkit-backdrop-filter: none; color: var(--ac-btn-icon,#fff);
        background: linear-gradient(145deg, var(--ac-btn-3,#a78bfa) 0%, var(--ac-btn-2,#6d28d9) 38%, var(--ac-btn-shadow,#3b0764) 72%, var(--ac-btn-1,#8b5cf6) 100%);
        box-shadow: inset 0 1px 1px rgba(255,255,255,0.55), inset 0 -1px 1px rgba(0,0,0,0.45), 1px 2px 2px rgba(0,0,0,0.55), 3px 6px 11px rgba(0,0,0,0.5);
      }
      .ac-lightbox .ac-lb-vslider-btn { position: relative; box-shadow: inset 0 1px 1px rgba(255,255,255,0.5), 1px 2px 3px rgba(0,0,0,0.6); }
      .ac-lightbox :is(.ac-lb-nav-btn, .ac-lb-ctrl-switch, .ac-lb-close, .ac-lb-vslider-btn)::before {
        content: ''; position: absolute; inset: 9%; border-radius: 50%; z-index: -1;
        background:
          radial-gradient(ellipse 34% 21% at 40% 23%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.36) 48%, rgba(255,255,255,0) 100%),
          radial-gradient(circle at 36% 28%, var(--ac-btn-3,#a78bfa) 0%, var(--ac-btn-1,#8b5cf6) 34%, var(--ac-btn-2,#6d28d9) 74%, var(--ac-btn-shadow,#3b0764) 104%);
        box-shadow: 1px 3px 4px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,0,0,0.28), inset 2px 2px 3px rgba(255,255,255,0.32), inset -2px -3px 6px rgba(0,0,0,0.32);
        transition: transform 0.16s cubic-bezier(0.34,1.4,0.64,1), box-shadow 0.16s ease, filter 0.2s ease;
      }
      /* contexto propio: la cabeza (z-index -1) queda sobre el aro y debajo del ícono */
      .ac-lightbox :is(.ac-lb-nav-btn, .ac-lb-ctrl-switch, .ac-lb-close, .ac-lb-vslider-btn) { isolation: isolate; }
      .ac-lightbox :is(.ac-lb-nav-btn, .ac-lb-ctrl-switch, .ac-lb-close) svg { filter: drop-shadow(0 1px 0 var(--ac-btn-icon-edge, rgba(0,0,0,0.55))); }
      .ac-lightbox .ac-lb-nav-btn svg { width: 50%; height: 50%; }
      .ac-lightbox .ac-lb-close:is(:hover, :focus-visible) { transform: none; }
      .ac-lightbox :is(.ac-lb-nav-btn, .ac-lb-ctrl-switch, .ac-lb-close, .ac-lb-vslider-btn):hover::before { filter: brightness(1.12); transform: scale(1.04); }
      .ac-lightbox :is(.ac-lb-nav-btn, .ac-lb-ctrl-switch, .ac-lb-close, .ac-lb-vslider-btn):focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
      .ac-lightbox :is(.ac-lb-nav-btn, .ac-lb-ctrl-switch, .ac-lb-close, .ac-lb-vslider-btn):active::before {
        transform: scale(0.92); filter: brightness(0.94);
        box-shadow: 0 0 0 1px rgba(0,0,0,0.4), inset 2px 3px 7px rgba(0,0,0,0.45), inset -1px -1px 2px rgba(255,255,255,0.2);
      }
      /* interruptor apagado: tachuela de acero oscuro, clavada a fondo */
      .ac-lightbox .ac-lb-ctrl-switch[aria-checked="false"] { --ac-btn-1: #55607a; --ac-btn-2: #2b3449; --ac-btn-3: #8c98b3; --ac-btn-shadow: #10172a; color: #fff; --ac-btn-icon-edge: rgba(0,0,0,0.6); }
      .ac-lightbox .ac-lb-ctrl-switch[aria-checked="false"]::before { transform: scale(0.93); box-shadow: 0 0 0 1px rgba(0,0,0,0.4), inset 2px 3px 6px rgba(0,0,0,0.45); }
      .ac-lb-ctrl-switch::after { box-shadow: 0 0 0 1.5px #2b3449; }
      /* perillas de las barras: perla con volumen */
      .ac-lightbox :is(.ac-lb-vslider-thumb, .ac-lb-hslider-thumb) {
        border: none; background: radial-gradient(circle at 36% 28%, #fff 0%, #f1f4fa 42%, #b9c3d6 100%);
        box-shadow: 1px 3px 6px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,0,0,0.25), inset 1px 1px 2px #fff, inset -2px -3px 4px rgba(40,55,90,0.28);
      }

      /* ayuda breve al abrir el visor por primera vez */
      .ac-lb-hint {
        position: fixed; left: 50%; bottom: 1.4rem; transform: translateX(-50%); z-index: 14; pointer-events: none; opacity: 0;
        width: max-content; max-width: 88vw; box-sizing: border-box; padding: 0.6rem 1.1rem; border-radius: 14px; text-align: center;
        background: rgba(8,14,34,0.9); border: 1px solid rgba(255,255,255,0.25); color: #fff; font-size: 0.86rem; line-height: 1.35; font-weight: 600; transition: opacity 0.3s ease;
      }
      .ac-lb-hint.show { opacity: 1; }

      /* ── AUDIO (botón indicador en tarjeta y en visor) ── */
      .ac-audio-btn {
        display: flex; align-items: center; justify-content: center; padding: 0; cursor: pointer; color: #fff; outline: none;
        border: 2px solid rgba(255,255,255,0.6); border-radius: 50%;
        background: linear-gradient(145deg, var(--ac-btn-1,#8b5cf6), var(--ac-btn-2,#6d28d9));
        box-shadow: 0 4px 14px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.32);
        transition: transform 0.18s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.18s ease;
        -webkit-tap-highlight-color: transparent; touch-action: manipulation;
      }
      .ac-audio-btn::after {
        content: ''; position: absolute; inset: -5px; border-radius: 50%; pointer-events: none; opacity: 0;
        border: 2px solid var(--ac-accent-1,#c084fc);
      }
      .ac-audio-btn:hover, .ac-audio-btn:focus-visible { transform: translateY(-3px) scale(1.1); box-shadow: 0 10px 26px rgba(0,0,0,0.5), 0 0 22px var(--ac-card-glow, rgba(140,80,255,0.4)), inset 0 1px 0 rgba(255,255,255,0.38); }
      .ac-audio-btn:active { transform: translateY(2px) scale(0.95); }
      .ac-audio-btn svg { width: 55%; height: 55%; display: block; filter: drop-shadow(0 1px 3px rgba(0,0,0,0.4)); }
      .ac-aud-eq { display: none; align-items: flex-end; gap: 3px; height: 40%; }
      .ac-aud-eq i { display: block; width: 3px; height: 100%; border-radius: 2px; background: #fff; transform-origin: bottom; animation: ac-aud-bar 0.9s ease-in-out infinite; }
      .ac-aud-eq i:nth-child(2) { animation-delay: -0.3s; }
      .ac-aud-eq i:nth-child(3) { animation-delay: -0.6s; }
      .ac-aud-eq i:nth-child(4) { animation-delay: -0.15s; }
      @keyframes ac-aud-bar { 0%, 100% { transform: scaleY(0.25); } 50% { transform: scaleY(1); } }
      @keyframes ac-aud-ring { 0% { transform: scale(0.85); opacity: 0.8; } 100% { transform: scale(1.35); opacity: 0; } }
      .ac-audio-btn.is-playing .ac-aud-speaker { display: none; }
      .ac-audio-btn.is-playing .ac-aud-eq { display: flex; }
      .ac-audio-btn.is-playing::after { animation: ac-aud-ring 1.4s ease-out infinite; }
      .ac-card-audio { position: absolute; top: 8px; left: 8px; z-index: 4; width: 46px; height: 46px; }
      .ac-lb-audio { position: fixed; top: calc(1.2rem + 62px + 10px); left: 1.2rem; z-index: 13; width: 50px; height: 50px; }
      .ac-lb-info.ac-lb-info-hidden ~ .ac-lb-audio { top: 1.2rem; }
      .ac-lb-audio-hidden { display: none !important; }
      @media (prefers-reduced-motion: reduce) {
        .ac-aud-eq i { animation: none; transform: scaleY(0.7); }
        .ac-audio-btn.is-playing::after { animation: none; opacity: 0.6; }
      }

      /* ── VIDEO (mp4 / webm) ── */
      .ac-card video { width: 100%; height: 100%; object-fit: cover; display: block; background: #000; transition: transform 0.5s ease; user-select: none; pointer-events: none; }
      .ac-card:hover video, .ac-card:focus-visible video { transform: scale(1.07); }
      .ac-lb-video { display: none; max-width: 100%; max-height: 88vh; background: #000; border-radius: 16px; box-shadow: 0 40px 100px rgba(0,0,0,0.82); }
      .ac-lightbox.ac-lb-is-video .ac-lb-video { display: block; }
      .ac-lightbox.ac-lb-is-video .ac-lb-img { display: none; }
      /* zoom y desplazamiento no aplican a video */
      .ac-lightbox.ac-lb-is-video .ac-lb-controls,
      .ac-lightbox.ac-lb-is-video .ac-lb-hcontrols,
      .ac-lightbox.ac-lb-is-video .ac-lb-ctrl-switch[data-ctrl="zoom"] { display: none; }
      @media (max-width: 768px), (orientation: landscape) and (max-height: 600px) {
        .ac-lb-video { width: 100%; height: 100%; max-width: 100vw; max-height: 100dvh; object-fit: contain; border-radius: 0; }
        /* deja libre abajo la franja de la leyenda para no tapar los controles nativos */
        .ac-lightbox.ac-lb-is-video .ac-lb-img-wrap { height: calc(100dvh - 3.6rem); }
      }

      /* ══════════════════════════════════════════
         TEMA GALA (por defecto)
      ══════════════════════════════════════════ */
      anuncios-carousel[data-ac-tema="gala"] .ac-wrap {
        background:
          radial-gradient(120% 70% at 50% -12%, #4a9bf0 0%, rgba(41,121,214,0.72) 28%, rgba(18,82,170,0) 66%),
          linear-gradient(180deg, #1259b4 0%, #0d3f8f 46%, #082a66 100%);
        backdrop-filter: none; -webkit-backdrop-filter: none;
        border: 1px solid rgba(214,170,72,0.85);
        padding: 2.1rem 2rem 1.7rem;
        box-shadow: 0 22px 44px -14px rgba(0,20,70,0.55), 0 6px 14px rgba(0,20,70,0.22), inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -10px 30px rgba(0,12,50,0.45);
      }
      /* haces de luz que bajan desde atrás del título */
      anuncios-carousel[data-ac-tema="gala"] .ac-glow {
        background: repeating-conic-gradient(from 0deg at 50% -8%, rgba(255,255,255,0.11) 0deg 3deg, rgba(255,255,255,0) 7deg 11deg, rgba(255,236,180,0.10) 15deg 17deg, rgba(255,255,255,0) 21deg 26deg);
        -webkit-mask-image: radial-gradient(75% 78% at 50% 0%, #000 0%, transparent 100%);
        mask-image: radial-gradient(75% 78% at 50% 0%, #000 0%, transparent 100%);
      }
      /* filete dorado interior, fino, más vivo donde pega la luz */
      anuncios-carousel[data-ac-tema="gala"] .ac-wrap::after {
        content: ''; position: absolute; inset: 9px; border-radius: 20px; padding: 1px; pointer-events: none;
        background: linear-gradient(160deg, #ffe9ae 0%, rgba(233,190,92,0.75) 22%, rgba(233,190,92,0.18) 50%, rgba(233,190,92,0.6) 82%, #ffe3a0 100%);
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;
        mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
      }

      anuncios-carousel[data-ac-tema="gala"] .ac-header { margin-bottom: 1.5rem; }
      anuncios-carousel[data-ac-tema="gala"] .ac-title-pin { filter: drop-shadow(0 0 16px rgba(255,226,150,0.6)) drop-shadow(0 6px 8px rgba(0,16,60,0.5)); }
      anuncios-carousel[data-ac-tema="gala"] .ac-title-text h2 {
        font-size: clamp(1.6rem, 4.6vw, 2.9rem); letter-spacing: 0.2px;
        background-image: linear-gradient(180deg, var(--ac-title-1) 12%, var(--ac-title-2) 48%, var(--ac-title-3) 92%);
        filter: drop-shadow(0 1px 0 #9a6a14) drop-shadow(0 2px 0 #7a4f0a) drop-shadow(0 5px 7px rgba(0,14,54,0.6));
      }
      anuncios-carousel[data-ac-tema="gala"] .ac-title-text p { color: #dcebff; font-size: 0.82rem; font-weight: 600; margin-top: 0.5rem; }
      /* divisor: línea que se afina hacia los costados con un rombo al medio */
      anuncios-carousel[data-ac-tema="gala"] .ac-header-divider {
        position: relative; width: min(340px, 62%); height: 1px; border-radius: 0; margin-top: 1.05rem;
        background: linear-gradient(90deg, transparent, #f0c866 42%, transparent 47%, transparent 53%, #f0c866 58%, transparent);
      }
      anuncios-carousel[data-ac-tema="gala"] .ac-header-divider::after {
        content: ''; position: absolute; left: 50%; top: 50%; width: 8px; height: 8px; margin: -4px 0 0 -4px;
        transform: rotate(45deg); background: linear-gradient(135deg, #fff3cd, #d59b26); box-shadow: 0 0 10px rgba(255,216,120,0.8);
      }

      /* el recorte es solo a los costados: el realce y la sombra del afiche no se cortan */
      anuncios-carousel[data-ac-tema="gala"] .ac-carousel-area { gap: 1rem; }
      anuncios-carousel[data-ac-tema="gala"] .ac-viewport { min-width: 0; overflow: visible; border-radius: 0; clip-path: inset(-26px 0 -46px 0); }
      anuncios-carousel[data-ac-tema="gala"] .ac-slide { padding: 0 9px; }

      /* afiche enmarcado */
      anuncios-carousel[data-ac-tema="gala"] .ac-card {
        border: 3px solid transparent; border-radius: 14px;
        background:
          linear-gradient(#0a2f6e, #0a2f6e) padding-box,
          linear-gradient(145deg, #fff0c2 0%, #dba63a 24%, #94610f 48%, #f6d27c 70%, #a97417 100%) border-box;
        box-shadow: 0 2px 3px rgba(0,12,48,0.5), 0 14px 26px -6px rgba(0,12,48,0.65);
      }
      anuncios-carousel[data-ac-tema="gala"] .ac-card:hover, anuncios-carousel[data-ac-tema="gala"] .ac-card:focus-visible {
        transform: translateY(-8px);
        box-shadow: 0 4px 6px rgba(0,12,48,0.4), 0 28px 38px -10px rgba(0,12,48,0.7), 0 0 30px var(--ac-card-glow);
      }
      anuncios-carousel[data-ac-tema="gala"] .ac-card:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
      anuncios-carousel[data-ac-tema="gala"] .ac-card::before {
        content: ''; position: absolute; inset: -28px; pointer-events: none;
        background: var(--ac-fill, none) center / cover no-repeat; filter: blur(16px) brightness(0.86) saturate(1.15);
      }
      anuncios-carousel[data-ac-tema="gala"] .ac-card img.ac-media { position: relative; object-fit: contain; }
      anuncios-carousel[data-ac-tema="gala"] .ac-card video.ac-media { position: relative; background: #0a2f6e; }
      anuncios-carousel[data-ac-tema="gala"] .ac-card:hover .ac-media, anuncios-carousel[data-ac-tema="gala"] .ac-card:focus-visible .ac-media { transform: none; }
      anuncios-carousel[data-ac-tema="gala"] .ac-card-overlay { background: linear-gradient(to top, rgba(5,28,76,0.6) 0%, rgba(5,28,76,0.12) 60%, transparent 100%); }
      anuncios-carousel[data-ac-tema="gala"] .ac-zoom-icon { border: 2px solid #e6b64c; }
      anuncios-carousel[data-ac-tema="gala"] .ac-zoom-icon svg { color: #0d47a1; }
      anuncios-carousel[data-ac-tema="gala"] .ac-card-caption {
        padding: 0.7rem 0.8rem 0.75rem; font-size: 0.9rem; color: #fff;
        background: linear-gradient(180deg, rgba(16,72,156,0.94), rgba(8,42,102,0.96));
        border-top: 1px solid #e6b64c;
      }

      /* puntos: tachas doradas chiquitas */
      anuncios-carousel[data-ac-tema="gala"] .ac-dots { gap: 7px; margin-top: 1.7rem; flex-wrap: wrap; }
      anuncios-carousel[data-ac-tema="gala"] .ac-dot { width: 9px; height: 9px; border-radius: 5px; background: rgba(4,24,66,0.6); box-shadow: inset 0 1px 2px rgba(0,8,34,0.8), 0 1px 0 rgba(255,255,255,0.22); }
      anuncios-carousel[data-ac-tema="gala"] .ac-dot:hover { background: rgba(255,217,120,0.55); }
      anuncios-carousel[data-ac-tema="gala"] .ac-dot.active {
        width: 28px; background: linear-gradient(180deg, #fff0bf 0%, #eebb48 45%, #b87b1c 100%);
        box-shadow: 0 1px 3px rgba(0,8,34,0.7), 0 0 12px rgba(255,212,120,0.55), inset 0 1px 0 rgba(255,255,255,0.7);
      }

      @media (max-width: 768px) {
        anuncios-carousel[data-ac-tema="gala"] .ac-wrap { padding: 1.6rem 0 1.3rem; }
        anuncios-carousel[data-ac-tema="gala"] .ac-wrap::after { inset: 6px; border-radius: 15px; }
        anuncios-carousel[data-ac-tema="gala"] .ac-header { margin-bottom: 1.2rem; padding: 0 1rem; }
        anuncios-carousel[data-ac-tema="gala"] .ac-title-text h2 { font-size: 1.6rem; }
        anuncios-carousel[data-ac-tema="gala"] .ac-title-text p { font-size: 0.7rem; letter-spacing: 1.2px; margin-top: 0.35rem; }
        /* el afiche ocupa el ancho y se asoman los vecinos; el panel recorta lo que sobra */
        anuncios-carousel[data-ac-tema="gala"] .ac-carousel-area { justify-content: center; gap: 0; }
        anuncios-carousel[data-ac-tema="gala"] .ac-viewport { flex: 0 1 min(76%, 340px); clip-path: none; }
        anuncios-carousel[data-ac-tema="gala"] .ac-slide { padding: 0 7px; }
        /* tachuelas abajo, a los costados de los puntos: al alcance del pulgar */
        anuncios-carousel[data-ac-tema="gala"] .ac-nav-btn { position: absolute; bottom: -74px; width: 52px; height: 52px; z-index: 2; }
        anuncios-carousel[data-ac-tema="gala"] .ac-prev { left: 20px; }
        anuncios-carousel[data-ac-tema="gala"] .ac-next { right: 20px; }
        anuncios-carousel[data-ac-tema="gala"] .ac-dots { min-height: 52px; margin: 22px 84px 0; gap: 5px; align-content: center; pointer-events: none; }
        anuncios-carousel[data-ac-tema="gala"] .ac-dot { width: 7px; height: 7px; pointer-events: auto; }
        anuncios-carousel[data-ac-tema="gala"] .ac-dot.active { width: 20px; }
      }
      @media (prefers-reduced-motion: reduce) {
        anuncios-carousel[data-ac-tema="gala"] .ac-title-pin { animation: none; }
        anuncios-carousel[data-ac-tema="gala"] .ac-card, anuncios-carousel[data-ac-tema="gala"] .ac-card:hover { transition: none; }
      }

      /* ── PARTÍCULAS MÁGICAS ── */
      .ac-particle {
        position: fixed; border-radius: 50%; pointer-events: none; z-index: 10001;
        animation: acParticleRise var(--dur) ease-out forwards; will-change: transform, opacity;
      }
      @keyframes acParticleRise {
        0%   { transform: translate(0,0) scale(0.2); opacity: 0; }
        12%  { opacity: var(--popa, 0.8); }
        50%  { transform: translate(var(--px1), var(--py1)) scale(1); opacity: var(--popa, 0.7); }
        80%  { transform: translate(var(--px2), var(--py2)) scale(var(--ps)); opacity: 0.35; }
        100% { transform: translate(var(--px3), var(--py3)) scale(0); opacity: 0; }
      }
      .ac-star {
        position: fixed; pointer-events: none; z-index: 10001; will-change: transform, opacity; filter: blur(0.3px);
        animation: acStarTwinkle var(--sdur) ease-in-out infinite;
      }
      @keyframes acStarTwinkle {
        0%, 100% { opacity: 0.1; transform: scale(0.5) rotate(0deg); }
        25%      { opacity: var(--sopa, 0.9); transform: scale(1.2) rotate(45deg); }
        50%      { opacity: 0.3; transform: scale(0.7) rotate(90deg); }
        75%      { opacity: var(--sopa, 0.85); transform: scale(1.1) rotate(135deg); }
      }
      .ac-star.pulse { animation: acStarPulse var(--sdur) ease-in-out infinite; }
      @keyframes acStarPulse {
        0%, 100% { opacity: 0.15; transform: scale(0.6); filter: blur(1px); }
        50%      { opacity: var(--sopa, 0.85); transform: scale(1.3); filter: blur(0px); }
      }
      .ac-flash {
        position: fixed; pointer-events: none; z-index: 10002; font-size: 16px;
        animation: acFlash 0.8s ease-out forwards; will-change: transform, opacity; text-shadow: 0 0 8px rgba(255,200,50,0.8);
      }
      @keyframes acFlash {
        0%   { transform: scale(0) rotate(0deg); opacity: 1; }
        40%  { transform: scale(1.3) rotate(120deg); opacity: 1; }
        100% { transform: scale(0) rotate(300deg); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  /* ══════════════════════════════════════════
     WEB COMPONENT
  ══════════════════════════════════════════ */
  class AnunciosCarousel extends HTMLElement {

    static get observedAttributes() {
      return ['tema', 'theme', 'efecto', 'effect', 'titulo', 'title', 'subtitulo', 'subtitle', 'subtitulo-mobile', 'subtitle-mobile', 'icono', 'icon', 'floating-image', 'imagen-flotante', 'zoom-icon', 'icono-zoom', 'icono-size', 'icon-size', 'icono-size-mobile', 'icon-size-mobile', 'icono-gap', 'icono-gap-mobile'];
    }

    connectedCallback() {
      injectStyles();

      this._basePath = this.getAttribute('base-path') || './';
      try { this._slides = JSON.parse(this.getAttribute('slides') || '[]'); }
      catch (e) { this._slides = []; }

      this._visibleDesktop = Math.min(3, Math.max(1, parseInt(this.getAttribute('visible'), 10) || 3));
      this._visibleMobile = Math.max(1, parseInt(this.getAttribute('visible-mobile'), 10) || 1);

      this._current = 0;
      this._lbIndex = 0;
      this._lbOpen = false;
      this._introPlayed = false;

      this._initAudio();

      this._readThemeAndEffect();
      this._applyTheme();
      this._applyIconSize();

      this.innerHTML = this._buildHTML();
      this._applyZoomIcon();
      this._bindEvents();
      this._updateTrack(false);
      this._setupCardFill();
      this._setupCardVideos();
      this._setupIntroObserver();
    }

    attributeChangedCallback(name, oldVal, newVal) {
      if (oldVal === newVal || !this.isConnected) return;
      if (name === 'tema' || name === 'theme') { this._readThemeAndEffect(); this._applyTheme(); }
      if (name === 'efecto' || name === 'effect') { this._readThemeAndEffect(); }
      if (/^(icono|icon)-(size|gap)(-mobile)?$/.test(name)) { this._applyIconSize(); }
      if (name === 'floating-image' || name === 'imagen-flotante') { this._readThemeAndEffect(); }
      if (name === 'zoom-icon' || name === 'icono-zoom') { this._readThemeAndEffect(); this._applyZoomIcon(); }
      if (['titulo', 'title', 'subtitulo', 'subtitle', 'subtitulo-mobile', 'subtitle-mobile', 'icono', 'icon'].includes(name)) {
        this._readThemeAndEffect();
        const h2 = this.querySelector('.ac-title-text h2');
        const pin = this.querySelector('.ac-title-pin');
        if (h2) h2.textContent = this._title;
        if (h2) {
          h2.parentElement.querySelectorAll('p').forEach(p => p.remove());
          h2.insertAdjacentHTML('afterend', this._subtitleHTML());
        }
        if (pin) pin.innerHTML = this._iconHTML();
      }
    }

    _readThemeAndEffect() {
      this._title = this.getAttribute('titulo') || this.getAttribute('title') || 'Anuncios';
      this._subtitle = this.getAttribute('subtitulo') || this.getAttribute('subtitle') || '';
      /* null = no se pasó: en móvil rige el subtítulo general */
      this._subtitleMobile = this.getAttribute('subtitulo-mobile') ?? this.getAttribute('subtitle-mobile');
      this._icon = this.getAttribute('icono') || this.getAttribute('icon') || '📌';
      this._themeName = this.getAttribute('tema') || this.getAttribute('theme') || THEME_DEFAULT;
      this._effectName = this.getAttribute('efecto') || this.getAttribute('effect') || 'estrellas';
      this._floatingImage = this.getAttribute('floating-image') || this.getAttribute('imagen-flotante') || null;
      this._zoomIcon = this.getAttribute('zoom-icon') || this.getAttribute('icono-zoom') || './img/lupa.png';
    }

    /* Tamaño del icono del título. Número → px; si trae unidad se usa tal cual. */
    _applyIconSize() {
      const norm = (v) => {
        v = (v || '').trim();
        if (!v) return null;
        if (/^-?\d+(\.\d+)?$/.test(v)) return v + 'px';
        return /^-?[\d.]+[a-z%]+$/i.test(v) || /^(calc|clamp|min|max)\(/i.test(v) ? v : null;
      };
      const d = norm(this.getAttribute('icono-size') || this.getAttribute('icon-size'));
      const m = norm(this.getAttribute('icono-size-mobile') || this.getAttribute('icon-size-mobile'));
      if (d) this.style.setProperty('--ac-icon-size', d); else this.style.removeProperty('--ac-icon-size');
      if (m) this.style.setProperty('--ac-icon-size-m', m); else this.style.removeProperty('--ac-icon-size-m');
      const g = norm(this.getAttribute('icono-gap'));
      const gm = norm(this.getAttribute('icono-gap-mobile'));
      if (g) this.style.setProperty('--ac-icon-gap', g); else this.style.removeProperty('--ac-icon-gap');
      if (gm) this.style.setProperty('--ac-icon-gap-m', gm); else this.style.removeProperty('--ac-icon-gap-m');
    }

    /* Un solo <p> si no hay subtítulo de móvil; si lo hay, uno por formato
       y el CSS muestra el que corresponde (sirve también al rotar). */
    _subtitleHTML() {
      const p = (txt, cls) => (txt && txt.trim()) ? `<p${cls}>${txt}</p>` : '';
      if (this._subtitleMobile === null) return p(this._subtitle, '');
      return p(this._subtitle, ' class="ac-sub-desk"') + p(this._subtitleMobile, ' class="ac-sub-mob"');
    }

    /* El icono del título puede ser un emoji/texto o una imagen
       (png, jpg, webp, svg, gif, avif, o data:image/...). */
    _iconHTML() {
      const icon = String(this._icon || '').trim();
      const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const isImage = /^data:image\//i.test(icon) || /\.(png|jpe?g|gif|webp|svg|avif|ico)(\?.*)?(#.*)?$/i.test(icon);
      return isImage ? `<img src="${esc(icon)}" alt="" draggable="false">` : esc(icon);
    }

    /* Cambiar tema o efecto por JS, sin tocar atributos */
    setTheme(name) { if (THEMES[name]) { this._themeName = name; this._applyTheme(); } }
    setEffect(name) { if (name in EFFECTS) { this._effectName = name; } }

    _applyTheme() {
      const name = THEMES[this._themeName] ? this._themeName : THEME_DEFAULT;
      const t = THEMES[name];
      this.dataset.acTema = name;                       /* habilita los estilos propios del tema */
      this.style.setProperty('--ac-btn-icon', t.btnIcon || '#ffffff');
      this.style.setProperty('--ac-btn-icon-edge', t.btnIcon ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.55)');
      this.style.setProperty('--ac-title-1', t.title[0]);
      this.style.setProperty('--ac-title-2', t.title[1]);
      this.style.setProperty('--ac-title-3', t.title[2]);
      this.style.setProperty('--ac-accent-1', t.accent[0]);
      this.style.setProperty('--ac-accent-2', t.accent[1]);
      this.style.setProperty('--ac-glow-1', t.glow[0]);
      this.style.setProperty('--ac-glow-2', t.glow[1]);
      this.style.setProperty('--ac-border', t.border);
      this.style.setProperty('--ac-btn-1', t.btn[0]);
      this.style.setProperty('--ac-btn-2', t.btn[1]);
      this.style.setProperty('--ac-btn-3', t.btn[2]);
      this.style.setProperty('--ac-btn-4', t.btn[3]);
      this.style.setProperty('--ac-btn-5', t.btn[4]);
      this.style.setProperty('--ac-btn-6', t.btn[5]);
      this.style.setProperty('--ac-btn-shadow', t.btnShadow);
      this.style.setProperty('--ac-card-glow', t.cardGlow);
    }

    /* El thumb del zoom ahora es un <img> real dentro del div, así que
       si el atributo zoom-icon cambia en caliente basta con actualizar
       su src (ya no depende de una variable CSS ni de pseudo-elementos). */
    _applyZoomIcon() {
      const img = this.querySelector('.ac-lb-zoom-vslider .ac-lb-vslider-thumb img');
      if (img) img.src = this._zoomIcon;
    }

    /* ── MEDIA (imagen o video) ── */
    _isVideoSrc(path) { return /\.(mp4|m4v|webm|ogv)(?:[?#].*)?$/i.test(path || ''); }

    /* ¿La tarjeta de este slide de video queda quieta (sin autoplay)?
       slide.autoplay manda; si no está, rige el atributo video-autoplay. */
    _cardVideoStatic(s) {
      if (s && s.autoplay !== undefined && s.autoplay !== null) {
        return s.autoplay === false || s.autoplay === 'false' || s.autoplay === 0;
      }
      return (this.getAttribute('video-autoplay') || '').toLowerCase() === 'false';
    }

    /* Con autoplay apagado y poster, la tarjeta usa un <img> (cero bytes
       de video); en cualquier otro caso usa <video>. */
    _cardUsesVideo(path, s) {
      if (!this._isVideoSrc(path)) return false;
      return !(this._cardVideoStatic(s) && s && s.poster);
    }

    _mediaHTML(path, s) {
      const bp = this._basePath;
      const alt = (s && s.title) || 'Anuncio';
      if (this._isVideoSrc(path)) {
        if (this._cardVideoStatic(s)) {
          if (s.poster) {
            return `<img class="ac-media" src="${bp}${s.poster}" data-current-src="${path}" alt="${alt}" loading="lazy" />`;
          }
          return `<video class="ac-media" data-src="${bp}${path}#t=0.1" data-current-src="${path}" data-static="1" muted playsinline preload="metadata" disablepictureinpicture aria-label="${alt}"></video>`;
        }
        const poster = s && s.poster ? ` poster="${bp}${s.poster}"` : '';
        return `<video class="ac-media" data-src="${bp}${path}#t=0.1" data-current-src="${path}"${poster} muted loop playsinline preload="metadata" disablepictureinpicture aria-label="${alt}"></video>`;
      }
      return `<img class="ac-media" src="${bp}${path}" data-current-src="${path}" alt="${alt}" loading="lazy" />`;
    }

    /* Cambia el medio de una tarjeta (p. ej. mob → desk). Si el tipo es el
       mismo solo cambia el src; si pasa de imagen a video (o al revés)
       reemplaza el elemento. */
    _setCardMedia(slideEl, path, s) {
      const old = slideEl.querySelector('.ac-media');
      if (!old) return;
      const wantVideo = this._cardUsesVideo(path, s);
      const isVideo = old.tagName === 'VIDEO';
      if (wantVideo === isVideo) {
        old.dataset.currentSrc = path;
        if (isVideo) {
          const url = this._basePath + path + '#t=0.1';
          if (old.getAttribute('src')) { old.src = url; old.load(); }
          else old.dataset.src = url;                      /* se carga al acercarse a la vista */
        }
        else { old.src = this._basePath + (this._isVideoSrc(path) ? s.poster : path); }
        return;
      }
      if (isVideo) {
        old.pause();
        if (this._videoIO) this._videoIO.unobserve(old);
        if (this._videoLoadIO) this._videoLoadIO.unobserve(old);
        if (this._cardVideosVisible) this._cardVideosVisible.delete(old);
      }
      const tpl = document.createElement('template');
      tpl.innerHTML = this._mediaHTML(path, s).trim();
      const neu = tpl.content.firstElementChild;
      old.replaceWith(neu);
      if (neu.tagName === 'VIDEO') this._registerCardVideo(neu);
    }

    /* Tema "gala": la imagen se ve completa y lo que sobra de la tarjeta se
       cubre con ella misma desenfocada. Se asigna recién cuando la imagen ya
       cargó, así no adelanta descargas ("load" no burbujea: va en captura). */
    _setupCardFill() {
      const fill = (el) => {
        const card = el.closest && el.closest('.ac-card');
        if (!card || !el.classList.contains('ac-media')) return;
        if (el.tagName === 'IMG') card.style.setProperty('--ac-fill', `url("${(el.currentSrc || el.src).replace(/"/g, '%22')}")`);
        else card.style.removeProperty('--ac-fill');
      };
      const track = this.querySelector('.ac-track');
      track.addEventListener('load', (e) => fill(e.target), true);
      track.addEventListener('loadedmetadata', (e) => fill(e.target), true);
      track.querySelectorAll('img.ac-media').forEach(i => { if (i.complete && i.naturalWidth) fill(i); });
    }

    /* Los videos de las tarjetas solo corren mientras están a la vista
       (IntersectionObserver respeta el recorte del carrusel), nunca con el
       visor abierto, ni con la pestaña oculta, ni con "reducir movimiento". */
    _setupCardVideos() {
      this._cardVideosVisible = new Set();
      /* CARGA DIFERIDA: ningún video se pide hasta que su tarjeta está por verse; al verse
         una, se preparan también las dos de cada lado para que el paso sea inmediato. */
      if (typeof IntersectionObserver !== 'undefined') {
        this._videoLoadIO = new IntersectionObserver((entries) => {
          entries.forEach(en => { if (en.isIntersecting) this._loadCardVideosAround(en.target); });
        }, { rootMargin: '300px 0px' });
        this.querySelectorAll('.ac-media').forEach(m => this._videoLoadIO.observe(m));
      }
      this._reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (typeof IntersectionObserver !== 'undefined') {
        this._videoIO = new IntersectionObserver((entries) => {
          entries.forEach(en => {
            if (en.isIntersecting) this._cardVideosVisible.add(en.target);
            else this._cardVideosVisible.delete(en.target);
          });
          this._syncCardVideos();
        }, { threshold: 0.5 });
      }
      this.querySelectorAll('video.ac-media').forEach(v => this._registerCardVideo(v));
      this._visHandler = () => {
        this._syncCardVideos();
        if (document.hidden && this._audio && !this._audio.paused) this._audio.pause();
      };
      document.addEventListener('visibilitychange', this._visHandler);
    }

    _loadCardVideo(v) {
      if (v && v.tagName === 'VIDEO' && !v.getAttribute('src') && v.dataset.src) v.src = v.dataset.src;
    }
    _loadCardVideosAround(media) {
      const slide = media.closest('.ac-slide');
      if (!slide) return;
      this._loadCardVideo(media);
      let p = slide, n = slide;
      for (let k = 0; k < 2; k++) {
        p = p && p.previousElementSibling; n = n && n.nextElementSibling;
        if (p) this._loadCardVideo(p.querySelector('.ac-media'));
        if (n) this._loadCardVideo(n.querySelector('.ac-media'));
      }
    }

    _registerCardVideo(v) {
      if (this._videoLoadIO) this._videoLoadIO.observe(v); else this._loadCardVideo(v);
      if (v.dataset.static) return; /* sin autoplay: nunca se reproduce en la tarjeta */
      v.muted = true; v.defaultMuted = true;
      if (this._videoIO) this._videoIO.observe(v);
      else if (this._cardVideosVisible) { this._cardVideosVisible.add(v); this._syncCardVideos(); }
    }

    _syncCardVideos() {
      this.querySelectorAll('video.ac-media').forEach(v => {
        const shouldPlay = !this._lbOpen && !this._reducedMotion && !document.hidden
          && this._cardVideosVisible && this._cardVideosVisible.has(v);
        if (shouldPlay) {
          this._loadCardVideo(v);
          const pr = v.play();
          if (pr && pr.catch) pr.catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }

    /* ── HTML ── */
    _buildHTML() {
      const bp = this._basePath;
      const slides = this._slides;
      const infoIcon = `<img src="${bp}info.png" alt="Información" class="ac-info-img" />`;

      const audioIcons = `<svg class="ac-aud-speaker" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 10v4h4l5 4V6L7 10H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.2 5.8a8.5 8.5 0 0 1 0 12.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="ac-aud-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;

      const slidesHTML = slides.map((s, i) => `
        <div class="ac-slide" data-i="${i}" data-landscape="0">
          <div class="ac-card" role="button" tabindex="0" aria-label="Ver afiche${s.title ? ': ' + s.title : ''}">
            ${this._mediaHTML(s.mob, s)}
            <div class="ac-card-overlay">
              <div class="ac-zoom-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
                </svg>
              </div>
            </div>
            ${s.title ? `<div class="ac-card-caption">${s.title}</div>` : ''}
            ${this._audioSrcFor(i) ? `<button type="button" class="ac-audio-btn ac-card-audio" data-i="${i}" aria-pressed="false"
               aria-label="Reproducir audio${s.title ? ': ' + s.title : ''}" title="Escuchar audio">${audioIcons}</button>` : ''}
            ${s.anchor ? `<a class="ac-card-info" href="${s.anchor}"
               ${s.anchor.startsWith('#') ? '' : 'target="_blank" rel="noopener noreferrer"'}
               aria-label="Más información${s.title ? ' sobre ' + s.title : ''}" title="Más información">${infoIcon}</a>` : ''}
          </div>
        </div>
      `).join('');

      const dotsHTML = slides.map((_, i) => `<button class="ac-dot${i === 0 ? ' active' : ''}" aria-label="Afiche ${i + 1}"></button>`).join('');

      const chevronL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`;
      const chevronR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;
      const closeIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

      return `
        <div class="ac-wrap">
          <div class="ac-glow"></div>
          <div class="ac-header">
            <div class="ac-title-row">
              <span class="ac-title-pin" aria-hidden="true">${this._iconHTML()}</span>
              <div class="ac-title-text">
                <h2>${this._title}</h2>
                ${this._subtitleHTML()}
              </div>
            </div>
            <div class="ac-header-divider"></div>
          </div>

          <div class="ac-carousel-area">
            <button class="ac-nav-btn ac-prev" aria-label="Anterior"><div class="ac-btn-3d">${chevronL}</div></button>
            <div class="ac-viewport"><div class="ac-track">${slidesHTML}</div></div>
            <button class="ac-nav-btn ac-next" aria-label="Siguiente"><div class="ac-btn-3d">${chevronR}</div></button>
          </div>

          <div class="ac-dots">${dotsHTML}</div>
        </div>

        <div class="ac-lightbox ac-lb-zoom-off" role="dialog" aria-modal="true" aria-label="Vista ampliada del afiche">
          <div class="ac-lb-backdrop"></div>
          <button class="ac-lb-close" aria-label="Cerrar">${closeIcon}</button>
          <a class="ac-lb-info ac-lb-info-hidden" href="#" target="_blank" rel="noopener noreferrer" aria-label="Más información">${infoIcon}</a>
          <button type="button" class="ac-audio-btn ac-lb-audio ac-lb-audio-hidden" aria-pressed="false" aria-label="Reproducir audio" title="Audio">${audioIcons}</button>
          <div class="ac-lb-switches">
            <button type="button" class="ac-lb-ctrl-switch" data-ctrl="nav" role="switch" aria-checked="true" aria-label="Flechas anterior y siguiente" title="Mostrar u ocultar las flechas">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="8.5 6 2.5 12 8.5 18"/><polyline points="15.5 6 21.5 12 15.5 18"/></svg>
            </button>
            <button type="button" class="ac-lb-ctrl-switch" data-ctrl="zoom" role="switch" aria-checked="false" aria-label="Barras de zoom y desplazamiento" title="Mostrar u ocultar las barras de zoom">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><line x1="21" y1="21" x2="15.8" y2="15.8"/><line x1="10.5" y1="7.8" x2="10.5" y2="13.2"/><line x1="7.8" y1="10.5" x2="13.2" y2="10.5"/></svg>
            </button>
          </div>
          <div class="ac-lb-hint" role="status"></div>
          <div class="ac-lb-inner">
            <div class="ac-lb-nav-row">
              <button class="ac-lb-nav-btn ac-lb-prev" aria-label="Afiche anterior">${chevronL}</button>
              <div class="ac-lb-img-wrap"><img class="ac-lb-img" src="" alt="" /><video class="ac-lb-video" controls playsinline preload="metadata"></video></div>
              <button class="ac-lb-nav-btn ac-lb-next" aria-label="Afiche siguiente">${chevronR}</button>
            </div>
            <div class="ac-lb-caption"></div>
          </div>
          <div class="ac-lb-controls">
            <div class="ac-lb-vslider ac-lb-pan-vslider" role="group" aria-label="Mover imagen arriba o abajo">
              <button type="button" class="ac-lb-vslider-btn" data-delta="0.18" aria-label="Ver parte de arriba">▲</button>
              <div class="ac-lb-vslider-track">
                <div class="ac-lb-vslider-fill"></div>
                <div class="ac-lb-vslider-thumb" tabindex="0" role="slider" aria-valuemin="-1" aria-valuemax="1" aria-valuenow="0" aria-label="Desplazar imagen">↕</div>
              </div>
              <button type="button" class="ac-lb-vslider-btn" data-delta="-0.18" aria-label="Ver parte de abajo">▼</button>
            </div>
            <div class="ac-lb-vslider ac-lb-zoom-vslider" role="group" aria-label="Zoom de la imagen">
              <button type="button" class="ac-lb-vslider-btn" data-delta="0.25" aria-label="Acercar">+</button>
              <div class="ac-lb-vslider-track">
                <div class="ac-lb-vslider-fill"></div>
                <div class="ac-lb-vslider-thumb" tabindex="0" role="slider" aria-valuemin="1" aria-valuemax="4" aria-valuenow="1" aria-label="Zoom"><img src="${this._zoomIcon}" alt="" /></div>
              </div>
              <button type="button" class="ac-lb-vslider-btn" data-delta="-0.25" aria-label="Alejar">−</button>
            </div>
          </div>
          <div class="ac-lb-hcontrols">
            <div class="ac-lb-hslider" role="group" aria-label="Mover imagen a la izquierda o derecha">
              <button type="button" class="ac-lb-vslider-btn" data-delta="-0.2" aria-label="Ver parte izquierda">◀</button>
              <div class="ac-lb-hslider-track">
                <div class="ac-lb-hslider-fill"></div>
                <div class="ac-lb-hslider-thumb" tabindex="0" role="slider" aria-valuemin="-1" aria-valuemax="1" aria-valuenow="0" aria-label="Desplazar imagen a los lados">↔</div>
              </div>
              <button type="button" class="ac-lb-vslider-btn" data-delta="0.2" aria-label="Ver parte derecha">▶</button>
            </div>
          </div>
        </div>
      `;
    }

    /* ── EVENTS ── */
    _bindEvents() {
      this.querySelector('.ac-prev').addEventListener('click', () => this.prev());
      this.querySelector('.ac-next').addEventListener('click', () => this.next());

      this.querySelectorAll('.ac-card').forEach((card, i) => {
        card.addEventListener('click', () => this.showLightbox(i));
        card.addEventListener('keydown', (e) => {
          if (e.target !== card) return; /* Enter/Espacio sobre el botón de audio o el de info no abren el visor */
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.showLightbox(i); }
        });
      });

      this.querySelectorAll('.ac-card-info').forEach(btn => btn.addEventListener('click', (e) => e.stopPropagation()));

      /* botón de audio de la tarjeta: reproduce/pausa sin abrir el visor */
      this.querySelectorAll('.ac-card-audio').forEach(btn => {
        const i = Number(btn.dataset.i);
        btn.addEventListener('click', (e) => { e.stopPropagation(); this._toggleAudio(i); });
      });
      /* botón de audio del visor: pausa/reanuda el audio del slide abierto */
      const lbAudioBtn = this.querySelector('.ac-lb-audio');
      if (lbAudioBtn) lbAudioBtn.addEventListener('click', (e) => { e.stopPropagation(); this._toggleAudio(this._lbIndex); });

      this.querySelectorAll('.ac-dot').forEach((dot, i) => dot.addEventListener('click', () => this.goTo(i)));

      this.querySelector('.ac-lb-backdrop').addEventListener('click', () => this.closeLightbox());
      const closeBtn = this.querySelector('.ac-lb-close');
      closeBtn.addEventListener('click', () => this.closeLightbox());
      /* en táctil cierra al soltar el dedo, sin esperar el "click", que el navegador
         puede descartar si viene pegado a otro gesto; preventDefault evita el click doble */
      closeBtn.addEventListener('touchend', (e) => {
        const t = e.changedTouches[0], r = closeBtn.getBoundingClientRect();
        if (t.clientX < r.left || t.clientX > r.right || t.clientY < r.top || t.clientY > r.bottom) return;
        e.preventDefault(); e.stopPropagation(); this.closeLightbox();
      });
      this.querySelector('.ac-lb-prev').addEventListener('click', (e) => { e.stopPropagation(); this.lbPrev(); });
      this.querySelector('.ac-lb-next').addEventListener('click', (e) => { e.stopPropagation(); this.lbNext(); });
      this.querySelector('.ac-lightbox').addEventListener('click', () => this.closeLightbox());
      this.querySelector('.ac-lb-nav-row').addEventListener('click', (e) => e.stopPropagation());
      this.querySelector('.ac-lb-caption').addEventListener('click', (e) => e.stopPropagation());

      const controlsWrap = this.querySelector('.ac-lb-controls');
      if (controlsWrap) controlsWrap.addEventListener('click', (e) => e.stopPropagation());
      const switchesWrap = this.querySelector('.ac-lb-switches');
      if (switchesWrap) switchesWrap.addEventListener('click', (e) => e.stopPropagation());
      this.querySelectorAll('.ac-lb-ctrl-switch').forEach(sw => {
        sw.addEventListener('click', (e) => {
          e.stopPropagation();
          this._setLbControls(sw.dataset.ctrl, sw.getAttribute('aria-checked') !== 'true');
        });
      });
      const hControlsWrap = this.querySelector('.ac-lb-hcontrols');
      if (hControlsWrap) hControlsWrap.addEventListener('click', (e) => e.stopPropagation());

      this._lbZoom = 1;
      this._lbPan = 0;
      this._lbPanX = 0;
      const zoomRoot = this.querySelector('.ac-lb-zoom-vslider');
      const panRoot = this.querySelector('.ac-lb-pan-vslider');
      const panXRoot = this.querySelector('.ac-lb-hslider');
      if (zoomRoot) {
        this._zoomVSlider = this._setupVSlider(zoomRoot, {
          min: 1, max: 4, value: 1,
          onChange: (v) => { this._zoomLbAt(v, 0, 0); }
        });
      }
      if (panRoot) {
        this._panVSlider = this._setupVSlider(panRoot, {
          min: -1, max: 1, value: 0,
          onChange: (v) => { this._lbPan = v; this._applyLbTransform(); }
        });
      }
      if (panXRoot) {
        this._panHSlider = this._setupHSlider(panXRoot, {
          min: -1, max: 1, value: 0,
          onChange: (v) => { this._lbPanX = v; this._applyLbTransform(); }
        });
      }

      this._keyHandler = (e) => {
        if (!this._lbOpen) return;
        if (e.key === 'Escape') this.closeLightbox();
        /* con el foco en el video, las flechas buscan dentro del video */
        const onVideo = document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('ac-lb-video');
        if (!onVideo && e.key === 'ArrowLeft') this.lbPrev();
        if (!onVideo && e.key === 'ArrowRight') this.lbNext();
        if (!this._lb().classList.contains('ac-lb-is-video')) {
          if (e.key === '+' || e.key === '=') this._zoomLbAt(this._lbZoom + 0.5, 0, 0);
          if (e.key === '-') this._zoomLbAt(this._lbZoom - 0.5, 0, 0);
          if (e.key === '0') this._zoomLbAt(1, 0, 0);
        }
      };
      document.addEventListener('keydown', this._keyHandler);

      let swipeX = 0;
      const vp = this.querySelector('.ac-viewport');
      vp.addEventListener('touchstart', (e) => { swipeX = e.touches[0].clientX; }, { passive: true });
      vp.addEventListener('touchend', (e) => {
        const d = swipeX - e.changedTouches[0].clientX;
        if (Math.abs(d) > 45) d > 0 ? this.next() : this.prev();
      });

      let lbSwipeX = 0;
      let lbSwipeSkip = false;
      const lbInner = this.querySelector('.ac-lb-inner');
      /* arrastrar sobre el video (barra de progreso, volumen) no cambia de slide */
      lbInner.addEventListener('touchstart', (e) => {
        lbSwipeX = e.touches[0].clientX;
        lbSwipeSkip = !!(e.target.closest && e.target.closest('.ac-lb-video'))
          || e.touches.length > 1 || this._lbZoom > 1; /* pellizcar o mover la imagen ampliada tampoco */
      }, { passive: true });
      lbInner.addEventListener('touchend', (e) => {
        if (lbSwipeSkip) return;
        const d = lbSwipeX - e.changedTouches[0].clientX;
        if (Math.abs(d) > 45) d > 0 ? this.lbNext() : this.lbPrev();
      });

      this._bindLbGestures();

      window.addEventListener('resize', () => {
        if (this._lbOpen) this._applyLbTransform();
        const mi = this._maxIndex();
        if (this._current > mi) this._current = mi;
        this._updateTrack(false);
      });
    }

    /* ── HELPERS ── */
    _isMobile() { return window.innerWidth <= 768; }
    _visibleCount() { return this._isMobile() ? this._visibleMobile : this._visibleDesktop; }
    _maxIndex() { return Math.max(0, this._slides.length - this._visibleCount()); }

    /* El ancho de TODO el widget (título incluido, no solo el viewport)
       es proporcional a la cantidad de slides visibles en desktop:
       3 → ancho total, 2 → 2/3 del ancho, 1 → 1/3 del ancho, centrado.
       Si hay algún slide landscape, en desktop el widget pasa a ocupar
       el 95% del viewport (deja un margen a los costados) sin importar
       el valor de "visible". En mobile siempre ocupa el 100% y el modo
       landscape queda desactivado (se ve el vertical de siempre). */
    _applyCarouselWidth() {
      const wrap = this.querySelector('.ac-wrap');
      if (!wrap) return;
      const hasLandscape = this._slides.some(s => s.landscape);

      if (this._isMobile()) {
        wrap.style.width = '';
        wrap.style.margin = '';
      } else if (hasLandscape) {
        wrap.style.width = '95%';
        wrap.style.margin = '1.5rem auto';
      } else if (this._visibleDesktop >= 3) {
        wrap.style.width = '';
        wrap.style.margin = '';
      } else {
        const pct = (this._visibleDesktop / 3) * 100;
        wrap.style.width = pct + '%';
        wrap.style.margin = '1.5rem auto';
      }
    }

    /* Decide, según el breakpoint actual, si cada slide se muestra en
       su formato landscape (desk) o siempre vertical (mob). En mobile
       jamás se activa el landscape, aunque el slide lo tenga marcado. */
    _applyLandscapeMode() {
      const mobile = this._isMobile();
      this._slides.forEach((s, i) => {
        const el = this.querySelector(`.ac-slide[data-i="${i}"]`);
        if (!el) return;
        const card = el.querySelector('.ac-card');
        const media = el.querySelector('.ac-media');
        const isLs = !!s.landscape && !mobile;

        card.classList.toggle('ac-card-landscape', isLs);
        el.dataset.landscape = isLs ? '1' : '0';

        const desired = isLs ? (s.desk || s.mob) : s.mob;
        if (media && media.dataset.currentSrc !== desired) this._setCardMedia(el, desired, s);
      });
    }

    _updateTrack(animate = true) {
      this._applyCarouselWidth();
      this._applyLandscapeMode();
      const track = this.querySelector('.ac-track');
      const vc = this._visibleCount();
      const sw = 100 / vc;

      const slideEls = Array.from(this.querySelectorAll('.ac-slide'));
      const widths = slideEls.map(s => (s.dataset.landscape === '1' ? 100 : sw));
      slideEls.forEach((s, i) => { s.style.width = widths[i] + '%'; });

      track.style.transition = animate ? 'transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)' : 'none';
      const offset = widths.slice(0, this._current).reduce((a, b) => a + b, 0);
      track.style.transform = `translateX(-${offset}%)`;

      /* si el slide cuyo audio suena desde la tarjeta sale de la vista, se corta */
      if (this._audio && this._audioIdx >= 0 && !this._lbOpen && !this._audio.paused && this._audioIdx < widths.length) {
        const aStart = widths.slice(0, this._audioIdx).reduce((a, b) => a + b, 0);
        const aEnd = aStart + widths[this._audioIdx];
        if (aEnd <= offset + 0.5 || aStart >= offset + 100 - 0.5) this._stopAudio();
      }

      this.querySelectorAll('.ac-dot').forEach((d, i) => d.classList.toggle('active', i === this._current));

      const mi = this._maxIndex();
      const prev = this.querySelector('.ac-prev');
      const next = this.querySelector('.ac-next');
      /* en los extremos la tachuela queda clavada a fondo y sin brillo */
      const off = (btn, isOff) => {
        btn.classList.toggle('ac-nav-off', isOff);
        btn.setAttribute('aria-disabled', isOff ? 'true' : 'false');
      };
      off(prev, this._current === 0);
      off(next, this._current >= mi);
    }

    /* ── AUDIO ASOCIADO A UN SLIDE ──
       Hay un único <audio> compartido por todo el componente, así nunca
       suenan dos a la vez. _audioIdx es el slide cuyo audio está cargado
       (-1 = ninguno). Solo los slides de imagen pueden llevar audio. */
    _initAudio() {
      if (this._audio) { try { this._audio.pause(); } catch (e) {} }
      const a = new Audio();
      a.preload = 'none';
      ['play', 'playing', 'pause', 'ended', 'error'].forEach(ev => a.addEventListener(ev, () => this._syncAudioUI()));
      this._audio = a;
      this._audioIdx = -1;
    }

    _audioSrcFor(i) {
      const s = this._slides[i];
      if (!s || !s.audio) return null;
      if (this._isVideoSrc(s.mob) || (s.desk && this._isVideoSrc(s.desk))) return null;
      return this._basePath + s.audio;
    }

    _startAudio(i) {
      const src = this._audioSrcFor(i);
      if (!src) { this._stopAudio(); return; }
      const a = this._audio;
      a.pause();
      this._audioIdx = i;
      a.src = src;
      this._playAudio();
    }

    _playAudio() {
      const pr = this._audio.play();
      /* si el navegador bloquea la reproducción, el botón queda en "pausado" y el usuario puede tocarlo */
      if (pr && pr.catch) pr.catch(() => this._syncAudioUI());
      this._syncAudioUI();
    }

    _toggleAudio(i) {
      if (!this._audioSrcFor(i)) return;
      const a = this._audio;
      if (this._audioIdx === i) {
        if (!a.paused && !a.ended) { a.pause(); return; }
        if (a.ended) a.currentTime = 0;
        this._playAudio();
      } else {
        this._startAudio(i);
      }
    }

    _stopAudio() {
      const a = this._audio;
      if (!a) return;
      a.pause();
      if (this._audioIdx !== -1) { a.removeAttribute('src'); a.load(); }
      this._audioIdx = -1;
      this._syncAudioUI();
    }

    _syncAudioUI() {
      const a = this._audio;
      const playing = !!a && this._audioIdx >= 0 && !a.paused && !a.ended;
      const apply = (btn, on) => {
        btn.classList.toggle('is-playing', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        const base = btn.getAttribute('data-label') || '';
        btn.setAttribute('aria-label', (on ? 'Pausar audio' : 'Reproducir audio') + base);
      };
      this.querySelectorAll('.ac-card-audio').forEach(btn => {
        if (btn.getAttribute('data-label') === null) {
          const m = /^Reproducir audio(.*)$/.exec(btn.getAttribute('aria-label') || '');
          btn.setAttribute('data-label', m ? m[1] : '');
        }
        apply(btn, playing && Number(btn.dataset.i) === this._audioIdx);
      });
      const lbBtn = this._lb('.ac-lb-audio');
      if (lbBtn) apply(lbBtn, playing && this._audioIdx === this._lbIndex);
    }

    /* ── CAROUSEL API ── */
    prev() { if (this._current > 0) { this._current--; this._updateTrack(); } }
    next() { if (this._current < this._maxIndex()) { this._current++; this._updateTrack(); } }
    goTo(i) { this._current = Math.min(Math.max(0, i), this._maxIndex()); this._updateTrack(); }

    /* ── LIGHTBOX API ── */
    showLightbox(i) {
      this._lbIndex = i;
      this._lbOpen = true;
      const lb = this.querySelector('.ac-lightbox');
      if (lb && lb.parentElement !== document.body) {
        this._lbPlaceholder = document.createComment('ac-lb-placeholder');
        lb.parentElement.insertBefore(this._lbPlaceholder, lb);
        document.body.appendChild(lb);
        this._lbEl = lb;
      }
      /* fuera del componente el visor no hereda los colores del tema: se los copia */
      if (lb) Array.from(this.style).forEach(p => {
        if (p.indexOf('--ac-') === 0) lb.style.setProperty(p, this.style.getPropertyValue(p));
      });
      this._syncCardVideos();
      this._renderLightboxSlide();
      this._lb().classList.add('open');
      this._savedScrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${this._savedScrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflowY = 'scroll';
      this._startAmbientEffect();
    }

    closeLightbox() {
      this._lbOpen = false;
      this._stopAudio();
      this._stopAmbientEffect();
      const lb = this._lbEl || document.querySelector('.ac-lightbox');
      if (this._cancelLbTap) this._cancelLbTap();
      this._hideLbHint();
      if (lb) lb.classList.remove('open', 'ac-lb-clean');
      const lbv = lb && lb.querySelector('.ac-lb-video');
      if (lbv) { lbv.pause(); lbv.removeAttribute('src'); lbv.load(); }
      if (lb && this._lbPlaceholder && this._lbPlaceholder.parentElement) {
        this._lbPlaceholder.parentElement.insertBefore(lb, this._lbPlaceholder);
        this._lbPlaceholder.remove();
        this._lbPlaceholder = null;
      }
      this._lbEl = null;
      const scrollY = this._savedScrollY || 0;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflowY = '';
      window.scrollTo(0, scrollY);
      this._syncCardVideos();
    }

    lbPrev() { if (this._lbIndex > 0) { this._lbIndex--; this._renderLightboxSlide(); } }
    lbNext() { if (this._lbIndex < this._slides.length - 1) { this._lbIndex++; this._renderLightboxSlide(); } }

    /* Switches del lightbox (mobile). which = 'nav' | 'zoom'; on = mostrar.
         nav  → botones anterior / siguiente
         zoom → sliders de zoom y desplazamiento (vertical y horizontal)
       Apagar "zoom" no cambia la ampliación: se sigue moviendo con el dedo.
       El gesto de deslizar el dedo para cambiar de afiche sigue activo. */
    _setLbControls(which, on) {
      const lb = this._lb();
      if (!lb || (which !== 'nav' && which !== 'zoom')) return;
      lb.classList.toggle('ac-lb-' + which + '-off', !on);
      const sw = lb.querySelector('.ac-lb-ctrl-switch[data-ctrl="' + which + '"]');
      if (sw) sw.setAttribute('aria-checked', on ? 'true' : 'false');
    }

    _lb(sel) {
      const lb = this._lbEl || this.querySelector('.ac-lightbox') || document.querySelector('.ac-lightbox');
      return sel ? lb?.querySelector(sel) : lb;
    }

    /* Slider vertical genérico (pan y zoom lo usan). No es un <input>
       nativo: es un track + thumb propios, arrastrables con Pointer
       Events, para que el resultado sea igual en cualquier navegador. */
    _setupVSlider(root, { min, max, value, onChange }) {
      const track = root.querySelector('.ac-lb-vslider-track');
      const fill = root.querySelector('.ac-lb-vslider-fill');
      const thumb = root.querySelector('.ac-lb-vslider-thumb');
      let val = value;

      const render = () => {
        const pct = (val - min) / (max - min);
        fill.style.height = (pct * 100) + '%';
        thumb.style.bottom = (pct * 100) + '%';
        thumb.setAttribute('aria-valuenow', val.toFixed(2));
      };

      const setVal = (v, fire) => {
        val = Math.min(max, Math.max(min, v));
        render();
        if (fire !== false) onChange(val);
      };

      const posToVal = (clientY) => {
        const rect = track.getBoundingClientRect();
        const pct = Math.min(1, Math.max(0, 1 - (clientY - rect.top) / rect.height));
        return min + pct * (max - min);
      };

      let dragging = false;
      const onDown = (e) => {
        dragging = true;
        setVal(posToVal(e.clientY));
        e.preventDefault(); e.stopPropagation();
      };
      const onMove = (e) => { if (dragging) { setVal(posToVal(e.clientY)); e.preventDefault(); } };
      const onUp = () => { dragging = false; };

      thumb.addEventListener('pointerdown', onDown);
      track.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);

      root.querySelectorAll('.ac-lb-vslider-btn').forEach(btn => {
        btn.addEventListener('click', (e) => { e.stopPropagation(); setVal(val + parseFloat(btn.dataset.delta)); });
      });

      render();
      return { setVal: (v) => setVal(v, false) };
    }

    /* Igual que _setupVSlider pero para el eje horizontal (mover la
       imagen a izquierda/derecha una vez zoomeada). */
    _setupHSlider(root, { min, max, value, onChange }) {
      const track = root.querySelector('.ac-lb-hslider-track');
      const fill = root.querySelector('.ac-lb-hslider-fill');
      const thumb = root.querySelector('.ac-lb-hslider-thumb');
      let val = value;

      const render = () => {
        const pct = (val - min) / (max - min) * 100;
        thumb.style.left = pct + '%';
        const left = Math.min(50, pct);
        const width = Math.abs(pct - 50);
        fill.style.left = left + '%';
        fill.style.width = width + '%';
        thumb.setAttribute('aria-valuenow', val.toFixed(2));
      };

      const setVal = (v, fire) => {
        val = Math.min(max, Math.max(min, v));
        render();
        if (fire !== false) onChange(val);
      };

      const posToVal = (clientX) => {
        const rect = track.getBoundingClientRect();
        const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        return min + pct * (max - min);
      };

      let dragging = false;
      const onDown = (e) => {
        dragging = true;
        setVal(posToVal(e.clientX));
        e.preventDefault(); e.stopPropagation();
      };
      const onMove = (e) => { if (dragging) { setVal(posToVal(e.clientX)); e.preventDefault(); } };
      const onUp = () => { dragging = false; };

      thumb.addEventListener('pointerdown', onDown);
      track.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);

      root.querySelectorAll('.ac-lb-vslider-btn').forEach(btn => {
        btn.addEventListener('click', (e) => { e.stopPropagation(); setVal(val + parseFloat(btn.dataset.delta)); });
      });

      render();
      return { setVal: (v) => setVal(v, false) };
    }

    /* Cuánto se puede mover la imagen (px, para cada lado) con ese zoom. Se
       calcula con el tamaño real del afiche dentro del recuadro, sin contar
       las franjas vacías que deja "object-fit: contain". */
    _lbLimits(scale) {
      const img = this._lb('.ac-lb-img'), wrap = this._lb('.ac-lb-img-wrap');
      const bw = img.offsetWidth, bh = img.offsetHeight;
      const nw = img.naturalWidth || bw, nh = img.naturalHeight || bh;
      const k = Math.min(bw / nw, bh / nh) || 1;
      const over = (a, b) => (a - b > 1 ? (a - b) / 2 : 0);   /* menos de 1px es redondeo */
      return { x: over(nw * k * scale, wrap.clientWidth), y: over(nh * k * scale, wrap.clientHeight) };
    }

    /* Aplica zoom + desplazamiento. _lbPan y _lbPanX van de -1 a 1 (de un
       borde al otro), que es lo que muestran las barras. */
    _applyLbTransform() {
      const img = this._lb('.ac-lb-img');
      if (!img) return;
      const scale = this._lbZoom || 1;
      const lim = this._lbLimits(scale);
      this._lb().classList.toggle('ac-lb-zoomed', scale > 1);
      if (scale > 1) this._hideLbHint();
      img.style.transform = scale === 1 ? '' :
        `translate(${-(this._lbPanX || 0) * lim.x}px, ${(this._lbPan || 0) * lim.y}px) scale(${scale})`;
    }

    /* Deja la imagen corrida (tx, ty) px, sin pasarse de los bordes */
    _panLbTo(tx, ty) {
      const lim = this._lbLimits(this._lbZoom);
      const clamp = (v) => Math.min(1, Math.max(-1, v));
      this._lbPanX = lim.x ? clamp(-tx / lim.x) : 0;
      this._lbPan = lim.y ? clamp(ty / lim.y) : 0;
      if (this._panHSlider) this._panHSlider.setVal(this._lbPanX);
      if (this._panVSlider) this._panVSlider.setVal(this._lbPan);
      this._applyLbTransform();
    }

    /* Cambia el zoom dejando quieto el punto (fx, fy), medido desde el
       centro del recuadro: se amplía justo lo que se está señalando. */
    _zoomLbAt(z, fx, fy) {
      const from = this._lbZoom || 1;
      const to = Math.min(4, Math.max(1, z));
      const lim = this._lbLimits(from);
      const tx = -(this._lbPanX || 0) * lim.x, ty = (this._lbPan || 0) * lim.y;
      this._lbZoom = to < 1.02 ? 1 : to;
      if (this._zoomVSlider) this._zoomVSlider.setVal(this._lbZoom);
      const r = this._lbZoom / from;
      this._panLbTo(fx - (fx - tx) * r, fy - (fy - ty) * r);
    }

    /* Gestos sobre la imagen: toque = ocultar/mostrar controles, doble toque
       y pellizco = zoom, arrastre = mover, rueda = zoom. */
    _bindLbGestures() {
      const wrap = this.querySelector('.ac-lb-img-wrap');
      const lb = this.querySelector('.ac-lightbox');
      const pts = new Map();
      let moved = false, last = null, tapTimer = null, tapAt = null;
      const isVideo = () => lb.classList.contains('ac-lb-is-video');
      const rel = (x, y) => { const r = wrap.getBoundingClientRect(); return [x - r.left - r.width / 2, y - r.top - r.height / 2]; };
      const snap = () => {
        const a = [...pts.values()];
        if (!a.length) return null;
        const n = a.length, x = a.reduce((t, p) => t + p.x, 0) / n, y = a.reduce((t, p) => t + p.y, 0) / n;
        return { n, x, y, d: n > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0 };
      };
      this._cancelLbTap = () => { clearTimeout(tapTimer); tapTimer = null; tapAt = null; pts.clear(); lb.classList.remove('ac-lb-dragging'); };

      wrap.addEventListener('dragstart', (e) => e.preventDefault());
      wrap.addEventListener('pointerdown', (e) => {
        if (isVideo() || (e.pointerType === 'mouse' && e.button !== 0)) return;
        if (!pts.size) moved = false;
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
        if (pts.size > 1) moved = true;
        try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
        last = snap();
      });
      wrap.addEventListener('pointermove', (e) => {
        const p = pts.get(e.pointerId);
        if (!p) return;
        p.x = e.clientX; p.y = e.clientY;
        if (Math.hypot(p.x - p.x0, p.y - p.y0) > 8) moved = true;
        if (!moved) return;
        const now = snap();
        if (now.n > 1 && last.d) {
          lb.classList.add('ac-lb-dragging');
          this._zoomLbAt(this._lbZoom * now.d / last.d, ...rel(now.x, now.y));
        }
        if (this._lbZoom > 1) {
          lb.classList.add('ac-lb-dragging');
          const lim = this._lbLimits(this._lbZoom);
          this._panLbTo(-this._lbPanX * lim.x + now.x - last.x, this._lbPan * lim.y + now.y - last.y);
        }
        last = now;
      });
      const up = (e) => {
        if (!pts.delete(e.pointerId)) return;
        last = snap();
        if (pts.size) return;
        lb.classList.remove('ac-lb-dragging');
        if (moved || e.type === 'pointercancel') return;
        if (tapTimer && Math.hypot(e.clientX - tapAt.x, e.clientY - tapAt.y) < 40) {
          clearTimeout(tapTimer); tapTimer = null;                    /* doble toque */
          this._zoomLbAt(this._lbZoom > 1 ? 1 : 2.5, ...rel(e.clientX, e.clientY));
          return;
        }
        clearTimeout(tapTimer);
        tapAt = { x: e.clientX, y: e.clientY };
        tapTimer = setTimeout(() => { tapTimer = null; lb.classList.toggle('ac-lb-clean'); this._hideLbHint(); }, 280);
      };
      wrap.addEventListener('pointerup', up);
      wrap.addEventListener('pointercancel', up);
      wrap.addEventListener('wheel', (e) => {
        if (isVideo()) return;
        e.preventDefault();
        this._zoomLbAt(this._lbZoom * Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0022), ...rel(e.clientX, e.clientY));
      }, { passive: false });
    }

    /* La ayuda se muestra una sola vez por visita, con la primera imagen */
    _showLbHint() {
      const el = this._lb('.ac-lb-hint');
      if (!el || this._lbHintDone) return;
      this._lbHintDone = true;
      const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      el.textContent = touch ? 'Tocá la imagen para ocultar los botones. Pellizcá para ampliar.'
        : 'Clic en la imagen para ocultar los botones. Doble clic o rueda para ampliar.';
      el.classList.add('show');
      this._lbHintTimer = setTimeout(() => this._hideLbHint(), 3600);
    }
    _hideLbHint() {
      clearTimeout(this._lbHintTimer);
      const el = this._lb('.ac-lb-hint');
      if (el) el.classList.remove('show');
    }

    _renderLightboxSlide() {
      const slide = this._slides[this._lbIndex];
      if (!slide) return;
      const src = this._basePath + (this._isMobile() ? slide.mob : (slide.desk || slide.mob));
      const img = this._lb('.ac-lb-img');
      this._lbZoom = 1;
      this._lbPan = 0;
      this._lbPanX = 0;
      if (this._zoomVSlider) this._zoomVSlider.setVal(1);
      if (this._panVSlider) this._panVSlider.setVal(0);
      if (this._panHSlider) this._panHSlider.setVal(0);
      img.style.transform = '';
      this._lb().classList.remove('ac-lb-zoomed');
      if (this._cancelLbTap) this._cancelLbTap();

      /* imagen o video: el visor tiene un <img> y un <video>; se muestra uno */
      const lbVideo = this._lb('.ac-lb-video');
      const isVid = !!lbVideo && this._isVideoSrc(src);
      this._lb().classList.toggle('ac-lb-is-video', isVid);
      if (isVid) { this._lb().classList.remove('ac-lb-clean'); this._hideLbHint(); } else this._showLbHint();
      if (lbVideo) {
        lbVideo.pause();
        if (!isVid) { lbVideo.removeAttribute('src'); lbVideo.removeAttribute('poster'); lbVideo.load(); }
      }
      if (isVid) {
        img.classList.remove('ac-loading');
        img.removeAttribute('src');
        lbVideo.setAttribute('aria-label', slide.title || 'Video');
        if (slide.poster) lbVideo.poster = this._basePath + slide.poster; else lbVideo.removeAttribute('poster');
        lbVideo.src = src;
        lbVideo.load();
        /* con sonido; si el navegador lo bloquea, arranca mudo (hay controles para activarlo) */
        lbVideo.muted = false;
        const pr = lbVideo.play();
        if (pr && pr.catch) pr.catch(() => {
          lbVideo.muted = true;
          const p2 = lbVideo.play();
          if (p2 && p2.catch) p2.catch(() => {});
        });
      } else {
        img.classList.add('ac-loading');
        img.onload = () => img.classList.remove('ac-loading');
        img.onerror = () => {
          if (!this._isMobile() && slide.desk && img.src.indexOf(slide.desk) !== -1) {
            img.src = this._basePath + slide.mob;
          } else { img.classList.remove('ac-loading'); }
        };
        img.src = src;
      }
      img.alt = slide.title || '';
      this._lb('.ac-lb-caption').textContent = slide.title || '';

      /* audio asociado: suena al ampliar (si ya sonaba ese mismo, continúa) */
      const audioSrc = this._audioSrcFor(this._lbIndex);
      const lbAudio = this._lb('.ac-lb-audio');
      if (lbAudio) lbAudio.classList.toggle('ac-lb-audio-hidden', !audioSrc);
      if (!audioSrc) this._stopAudio();
      else if (this._audioIdx === this._lbIndex && this._audio && !this._audio.paused) this._syncAudioUI();
      else this._startAudio(this._lbIndex);

      const lbInfo = this._lb('.ac-lb-info');
      if (lbInfo) {
        if (slide.anchor) {
          lbInfo.href = slide.anchor;
          if (slide.anchor.startsWith('#')) { lbInfo.removeAttribute('target'); lbInfo.removeAttribute('rel'); }
          else { lbInfo.setAttribute('target', '_blank'); lbInfo.setAttribute('rel', 'noopener noreferrer'); }
          lbInfo.classList.remove('ac-lb-info-hidden');
        } else { lbInfo.href = '#'; lbInfo.classList.add('ac-lb-info-hidden'); }
      }

      const n = this._slides.length;
      const prev = this._lb('.ac-lb-prev');
      const next = this._lb('.ac-lb-next');
      /* en los extremos la flecha que no lleva a nada se oculta (conserva su lugar) */
      prev.classList.toggle('ac-lb-end', this._lbIndex === 0);
      next.classList.toggle('ac-lb-end', this._lbIndex >= n - 1);
    }

    /* ══════════════════════════════════════════
       EFECTOS MÁGICOS
       Usan la config del efecto activo (EFFECTS[this._effectName]).
       Se reutilizan tanto para la aparición inicial (una vez,
       al entrar en pantalla) como para el ambiente del visor
       ampliado (continuo, mientras está abierto).
    ══════════════════════════════════════════ */
    _setupIntroObserver() {
      if (this.getAttribute('intro') === 'false') return;
      const wrap = this.querySelector('.ac-wrap');
      if (!wrap || typeof IntersectionObserver === 'undefined') return;
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting && !this._introPlayed) {
            this._introPlayed = true;
            this._playIntroBurst();
            io.disconnect();
          }
        });
      }, { threshold: 0.3 });
      io.observe(wrap);
    }

    _playIntroBurst() {
      const eff = EFFECTS[this._effectName];
      if (!eff) return;
      const rect = this.querySelector('.ac-wrap').getBoundingClientRect();
      // Dos oleadas suaves de partículas subiendo desde el carrusel
      this._spawnParticles(eff, rect, 26, true);
      this._spawnStars(eff, rect, 18, true);
      setTimeout(() => this._spawnParticles(eff, rect, 18, true), 700);
    }

    _startAmbientEffect() {
      this._stopAmbientEffect();
      const eff = EFFECTS[this._effectName];
      if (!eff) return;
      this._magicEls = [];
      const fullRect = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };

      this._spawnParticles(eff, fullRect, window.innerWidth < 600 ? 12 : 22, false);
      this._spawnStars(eff, fullRect, window.innerWidth < 600 ? 22 : 40, false);

      this._particleInterval = setInterval(() => {
        if (!this._lbOpen) return;
        this._spawnParticles(eff, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }, window.innerWidth < 600 ? 12 : 22, false);
      }, 1800);

      this._starInterval = setInterval(() => {
        if (!this._lbOpen) return;
        this._spawnStars(eff, { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }, window.innerWidth < 600 ? 22 : 40, false);
      }, 3000);

      if (this._floatingImage) {
        this._spawnFloatImages(fullRect, window.innerWidth < 600 ? 4 : 7);
        this._floatInterval = setInterval(() => {
          if (!this._lbOpen) return;
          this._spawnFloatImages({ left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }, window.innerWidth < 600 ? 3 : 5);
        }, 6000);
      }
    }

    _stopAmbientEffect() {
      if (this._particleInterval) { clearInterval(this._particleInterval); this._particleInterval = null; }
      if (this._starInterval) { clearInterval(this._starInterval); this._starInterval = null; }
      if (this._floatInterval) { clearInterval(this._floatInterval); this._floatInterval = null; }
      if (this._magicEls) { this._magicEls.forEach(el => el.remove()); this._magicEls = []; }
      document.querySelectorAll('.ac-particle, .ac-star, .ac-flash, .ac-float-img').forEach(el => el.remove());
    }

    /* Imágenes que flotan de fondo dentro del visor ampliado (detrás de
       la foto, sobre el backdrop difuminado). Se insertan como hijas
       del backdrop: al tener este "backdrop-filter", crea su propio
       contexto de apilado y se convierte en el "containing block" de
       los elementos position:fixed que cuelgan de él, así que quedan
       ancladas a toda la pantalla pero siempre detrás de la imagen. */
    _spawnFloatImages(rect, count) {
      if (!this._floatingImage) return;
      const host = this._lb('.ac-lb-backdrop');
      if (!host) return;
      for (let i = 0; i < count; i++) {
        const img = document.createElement('img');
        img.className = 'ac-float-img';
        img.src = this._floatingImage;
        img.alt = '';
        const size = 30 + Math.random() * 110;
        const startX = rect.left + Math.random() * rect.width;
        const startY = rect.top + Math.random() * rect.height;
        const fx = (Math.random() - 0.5) * 220;
        const fy = (Math.random() - 0.5) * 220;
        const fx2 = fx + (Math.random() - 0.5) * 160;
        const fy2 = fy - 40 - Math.random() * 130;
        const frot = (Math.random() - 0.5) * 60;
        const dur = 9 + Math.random() * 10;
        const delay = Math.random() * 3;
        const opa = 0.10 + Math.random() * 0.22;

        img.style.cssText = `
          left:${startX}px; top:${startY}px; width:${size}px; height:${size}px;
          --fx:${fx}px; --fy:${fy}px; --fx2:${fx2}px; --fy2:${fy2}px; --frot:${frot}deg;
          --fdur:${dur}s; --fopa:${opa}; animation-delay:${delay}s;
        `;
        host.appendChild(img);
        if (this._magicEls) this._magicEls.push(img);

        setTimeout(() => {
          img.remove();
          if (this._magicEls) { const idx = this._magicEls.indexOf(img); if (idx > -1) this._magicEls.splice(idx, 1); }
        }, (delay + dur + 0.3) * 1000);
      }
    }

    _spawnParticles(eff, rect, count, isIntro) {
      for (let p = 0; p < count; p++) {
        const particle = document.createElement('div');
        particle.className = 'ac-particle';
        const size = 3 + Math.random() * 8;
        const startX = rect.left + Math.random() * rect.width;
        const startY = rect.top + rect.height * 0.55 + Math.random() * rect.height * 0.45;
        const px1 = (Math.random() - 0.5) * 60;
        const py1 = -40 - Math.random() * 80;
        const px2 = px1 + (Math.random() - 0.5) * 50;
        const py2 = py1 - 60 - Math.random() * 100;
        const px3 = px2 + (Math.random() - 0.5) * 40;
        const py3 = py2 - 30 - Math.random() * 60;
        const dur = 2.5 + Math.random() * 3;
        const delay = Math.random() * (isIntro ? 0.6 : 2);
        const scale = 0.6 + Math.random() * 0.6;
        const opa = 0.5 + Math.random() * 0.4;
        const color = eff.colors[p % eff.colors.length];

        particle.style.cssText = `
          left:${startX}px; top:${startY}px; width:${size}px; height:${size}px;
          background: radial-gradient(circle, ${color}, transparent 70%);
          box-shadow: 0 0 ${size * 2}px ${color}, 0 0 ${size * 4}px rgba(255,200,50,0.2);
          --px1:${px1}px; --py1:${py1}px; --px2:${px2}px; --py2:${py2}px; --px3:${px3}px; --py3:${py3}px;
          --dur:${dur}s; --ps:${scale}; --popa:${opa}; animation-delay:${delay}s;
        `;
        document.body.appendChild(particle);
        if (this._magicEls) this._magicEls.push(particle);

        if (eff.flashSymbols && Math.random() > 0.7) {
          const flashTime = (delay + dur * 0.5) * 1000;
          setTimeout(() => {
            if (!isIntro && !this._lbOpen) return;
            const r = particle.getBoundingClientRect();
            if (r.left > 0 && r.top > 0) this._spawnFlash(eff, r.left, r.top);
          }, flashTime);
        }

        setTimeout(() => {
          particle.remove();
          if (this._magicEls) { const idx = this._magicEls.indexOf(particle); if (idx > -1) this._magicEls.splice(idx, 1); }
        }, (delay + dur + 0.5) * 1000);
      }
    }

    _spawnStars(eff, rect, count, isIntro) {
      for (let i = 0; i < count; i++) {
        const star = document.createElement('div');
        const isPulse = Math.random() > 0.5;
        star.className = 'ac-star' + (isPulse ? ' pulse' : '');
        const size = 2 + Math.random() * 5;
        const x = rect.left + Math.random() * rect.width;
        const y = rect.top + Math.random() * rect.height;
        const dur = 2 + Math.random() * 4;
        const delay = Math.random() * (isIntro ? 1 : 3);
        const opa = 0.4 + Math.random() * 0.5;
        const color = eff.colors[Math.floor(Math.random() * eff.colors.length)];
        const sym = eff.symbols[Math.floor(Math.random() * eff.symbols.length)];

        star.textContent = sym;
        star.style.cssText = `
          left:${x}px; top:${y}px; font-size:${size * 3}px; color:${color};
          text-shadow: 0 0 ${size * 3}px ${color}, 0 0 ${size * 6}px ${color}55;
          --sdur:${dur}s; --sopa:${opa}; animation-delay:${delay}s;
        `;
        document.body.appendChild(star);
        if (this._magicEls) this._magicEls.push(star);

        const lifespan = (delay + dur * 2) * 1000;
        setTimeout(() => {
          star.remove();
          if (this._magicEls) { const idx = this._magicEls.indexOf(star); if (idx > -1) this._magicEls.splice(idx, 1); }
        }, lifespan);
      }
    }

    _spawnFlash(eff, cx, cy) {
      const flash = document.createElement('div');
      flash.className = 'ac-flash';
      flash.textContent = eff.flashSymbols[Math.floor(Math.random() * eff.flashSymbols.length)];
      const color = eff.colors[Math.floor(Math.random() * eff.colors.length)];
      flash.style.cssText = `left:${cx - 8}px; top:${cy - 8}px; color:${color};`;
      document.body.appendChild(flash);
      setTimeout(() => flash.remove(), 900);
    }

    disconnectedCallback() {
      if (this._keyHandler) document.removeEventListener('keydown', this._keyHandler);
      if (this._visHandler) document.removeEventListener('visibilitychange', this._visHandler);
      if (this._videoIO) { this._videoIO.disconnect(); this._videoIO = null; }
      if (this._videoLoadIO) { this._videoLoadIO.disconnect(); this._videoLoadIO = null; }
      this._stopAudio();
      this._stopAmbientEffect();
    }
  }

  customElements.define('anuncios-carousel', AnunciosCarousel);
})();