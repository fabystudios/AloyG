/**
 * <section-title> Web Component
 *
 * Encapsula el patrón <section class="section-header"><h2 class="md3-headline">…
 * que se repetía en index.html (Anuncios, RETIROS, MISAS, etc).
 *
 * Hereda los estilos base de .section-header / .md3-headline definidos en
 * style.css (renderiza light-DOM con esas clases), así que el look queda
 * coherente y respeta los media-queries mobile (height/padding/max-width).
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │  ATRIBUTOS DE CONTENIDO                                                  │
 * ├──────────────────┬──────────────────────────────────┬──────────────────-┤
 * │ text             │ string                           │ ""                 │
 * │ icon             │ emoji, material-icon, fa-…       │ ""                 │
 * │ icon-type        │ auto|emoji|material|fa           │ "auto"             │
 * │ icon-mobile      │ on|off  (off = oculta el ícono ≤768px) │ on           │
 * │ theme            │ classic|3d|navidad               │ classic            │
 * │ lights           │ on|off  (luces blancas, solo con tema navidad) │ según <html>   │
 * │ lights-style     │ americano|festones|led|pino       │ americano          │
 * │ snow             │ on|off  (nieve sobre el cartel, tema navidad) │ on         │
 * │ snow-style       │ manto|esquina|esquina-izq|esquinas │ manto (con goterones) │
 * │ roof             │ nieve|paja|pino|none  (qué va sobre el cartel) │ nieve   │
 * │                  │ pino = guirnalda de pino con muérdago; con lights="on" lleva luces blancas titilantes │
 * │ pine-img         │ imagen(es) del muérdago de la guirnalda: "centro.png, resto.png"  │
 * │                  │ (por defecto ./navidad/mistle.png, ./navidad/mistletoe.png · "none" = sin muérdago) │
 * │ roof-width       │ ancho del techo de paja: "33%" (1/3, por defecto), "50%"… │      │
 * │ canes            │ on|off  (bastones dibujados en canvas, tema navidad) │ auto │
 * │ lite             │ on|off  (on = versión liviana)   │ según <html>       │
 * │ shadow           │ ""|"lg"                          │ ""                 │
 * │ extra-style      │ CSS inline extra para el section │ ""                 │
 * │ id               │ string                           │ ""                 │
 * │                                                                         │
 * │  theme="3d" → franja con relieve (neumorfismo/glass) a juego con el     │
 * │  header: bisel, filete dorado, glow, ícono en medallón. Toma sus colores│
 * │  de las variables --n3d-* de css/navbar-3d.css, así que cambia solo     │
 * │  con los temas (Navidad, etc.). Sin el atributo se mantiene el look      │
 * │  clásico. theme="navidad" = 3D en rojo + estrellas chispeando + bastones │
 * │  de caramelo + nieve amontonada arriba (canvas). Se activa solo si el   │
 * │  <html> tiene class="tema-navidad".                                     │
 * │  Luces blancas: lights="on"|"off" en el título, o para todos los que no  │
 * │  lo fijen: <html class="tema-navidad luces-titulos">. Estilo: americano  │
 * │  (cable recto que bordea el cartel, con "persecución" de luz; por        │
 * │  defecto) o festones (curvas bajo la nieve): lights-style="festones" o   │
 * │  <html class="luces-festones">. Estilo "led" = SOLO puntos de luz, sin   │
 * │  cable ni portalámparas (más liviano): lights-style="led", o en todos    │
 * │  los títulos con <html class="luces-titulos-led"> (o luces-led, que vale │
 * │  también para el header).                                                │
 * │  Nieve: snow="on"|"off" en el título, o <html class="sin-nieve-titulos"> │
 * │  Bastones: se dibujan en canvas salvo que uses tus propios PNG           │
 * │  (png-src), que entonces los reemplazan; canes=on|off│
 * │  fuerza una u otra cosa.                                                 │
 * │  Nieve (cont.): para apagarla en todos los que no lo fijen. Con nieve, la│
 * │  luces de arriba queda DEBAJO de ella y la nieve la cubre un poco (como  │
 * │  en el alero de una casa); sin nieve, a 9px del borde, como la base.     │
 * │  RENDIMIENTO — versión liviana (lite): el título conserva nieve, luces, │
 * │  imagen y PNG, pero quietos: se dibuja UNA vez y no gasta más CPU.      │
 * │      <html data-st-animados="2">  → solo los 2 primeros títulos de la   │
 * │      página se animan; el resto va liviano. Sin el atributo, se animan  │
 * │      todos. En un título puntual manda lite="on" | lite="off".          │
 * │  Para activarlo en TODOS los títulos de una vez:                        │
 * │      <html data-st-theme="3d">   (el atributo theme del elemento manda) │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │  IMAGEN DESPUÉS DEL TÍTULO  (img="…")                                    │
 * │   img                 url de la imagen (si falta, no se dibuja nada)    │
 * │   img-alt             texto alternativo                                 │
 * │   img-max-height      CSS (default 80px)                                │
 * │   img-max-width       CSS (default 180px)                               │
 * │   img-max-height-mobile  CSS, solo ≤768px (default 56px)                │
 * │   img-mobile          on|off  (off = oculta la imagen ≤768px)  (on)     │
 * │   img-idle            none|float  → animación continua en reposo        │
 * │   img-effect          none|zigzag|point|wiggle|float|bounce|pulse       │
 * │   img-trigger         click|hover|auto  (default: click si hay efecto)  │
 * │                       click = UNA pasada por toque, se reinicia si se   │
 * │                       vuelve a tocar; hover/auto = en bucle             │
 * │   img-class           clases extra para el <img> (ej. "zig-target")     │
 * │   img-play-class      clase propia que se aplica al tocar (ej. "zigzag")│
 * │                       en lugar del efecto interno; se quita sola        │
 * │                       en animationend                                   │
 * │   ej: <section-title text="Avisos" img="./cartelera/gio-dedo.png"       │
 * │        img-alt="Gio señalando" img-idle="float" img-effect="zigzag">    │
 * │       </section-title>                                                  │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │  EFFECT — acepta varios valores separados por espacio                    │
 * │     ej: effect="stars floating-png glow-pulse"                           │
 * │  Valores:                                                               │
 * │    none, stars, bubbles, confetti, snow, rays,                          │
 * │    glow-pulse, aurora, floating-png, floating-svg,                      │
 * │    comets  = estrellas fugaces                                          │
 * │    gala    = título destacado: luz que recorre el borde, haces de luz,  │
 * │              brillo dorado en las letras, ondas en el ícono, estrellas  │
 * │              fugaces y papelitos al aparecer y al tocarlo. Queda mejor  │
 * │              con theme="3d". No corre en los títulos livianos (lite).   │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │  ATRIBUTOS POR EFECTO                                                    │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │ floating-png:                                                            │
 * │   png-src       url, o VARIAS separadas por coma o | ("a.png, b.png")   │
 * │                 Sin png-src: se usa window.TEMA_NAVIDAD.png (lista global)│
 * │                 en los títulos con effect="floating-png" o, en TODOS, si │
 * │                 el <html> tiene la clase flotantes-titulos.               │
 * │   png-count     1–20 (default 6); se reparten en ronda entre los PNG   │
 * │   png-effect    float(default)|chaos|bounce|fall|sway|spin|pulse|drift|mix│
 * │                 o una lista ("float, chaos"): en ronda por imagen       │
 * │   png-speed     multiplicador de velocidad (default 1)                  │
 * │   png-width     CSS width                                               │
 * │   png-height    CSS height                                              │
 * │   png-size      atajo: width si no hay png-width/height (default 48px)  │
 * │                                                                         │
 * │ floating-svg:                                                            │
 * │   svg-shape     cross|heart|star|circle|triangle|dove (default cross)   │
 * │   svg-color     color CSS (default #ffd700)                             │
 * │   svg-count     1–20 (default 6)                                        │
 * │   svg-size      tamaño CSS (default 28px)                               │
 * │                                                                         │
 * │ glow-pulse:                                                              │
 * │   glow-color    color CSS (default #ffd700)                             │
 * │                                                                         │
 * │ rays:                                                                    │
 * │   rays-color    color CSS (default #ffd700)                             │
 * │   rays-count    nº de rayos (default 8)                                 │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

(function () {
  if (customElements.get('section-title')) return;

  /* ───── estilos (sólo lo que no aporta .section-header) ───── */
  if (!document.querySelector('style[data-section-title]')) {
    const st = document.createElement('style');
    st.setAttribute('data-section-title', '1');
    st.textContent = `
      /* el host: !important para defender contra reglas externas tipo #nosotros
         que pisan display/padding por especificidad de ID. */
      section-title {
        display: block !important;
        padding: 0 !important;
        background: transparent !important;
      }

      section-title .st-fx-layer {
        position: absolute; inset: 0;
        pointer-events: none;
        z-index: 1;
        overflow: hidden;
        border-radius: inherit;
      }
      /* versión liviana: todo quieto (el efecto al tocar la imagen sigue andando) */
      section-title.st-lite .st-png,
      section-title.st-lite .st-svg { animation: none !important; }
      section-title.st-lite .st-img-wrap .st-img:not(.st-play) { animation: none !important; }
      /* fuera de pantalla: animaciones CSS en pausa */
      section-title.st-off .st-fx-layer *,
      section-title.st-off .st-img { animation-play-state: paused !important; }

      section-title .st-fx-layer canvas { width: 100%; height: 100%; display: block; }

      section-title .st-fx-layer .st-png,
      section-title .st-fx-layer .st-svg {
        position: absolute;
        opacity: 0.85;
        will-change: transform;
        filter: drop-shadow(0 4px 12px rgba(0,0,0,0.25));
      }

      /* ── floating-png: varios PNG y varios movimientos (png-effect) ──
         La capa es "contenedor de tamaño": así bounce y drift pueden usar cqw/cqh (el ancho/alto del cartel)
         y adaptarse solos a cualquier pantalla. */
      section-title .st-fx-layer { container-type: size; }
      section-title .st-fx-layer .st-png-wrap {
        position: absolute;
        opacity: 0.85;
        will-change: transform;
        filter: drop-shadow(0 4px 12px rgba(0,0,0,0.25));
      }
      section-title .st-fx-layer .st-png-wrap .st-png-in { display: block; will-change: transform; }

      /* caos: 4 puntos de paso al azar (--x1…--y4, --r1…--r4 los sortea el JS en cada imagen) */
      @keyframes st-png-chaos {
        0%, 100% { transform: translate3d(0,0,0) rotate(0deg); }
        17% { transform: translate3d(var(--x1),var(--y1),0) rotate(var(--r1)); }
        38% { transform: translate3d(var(--x2),var(--y2),0) rotate(var(--r2)); }
        61% { transform: translate3d(var(--x3),var(--y3),0) rotate(var(--r3)); }
        82% { transform: translate3d(var(--x4),var(--y4),0) rotate(var(--r4)); }
      }
      /* rebote tipo protector de pantalla: dos ejes con velocidades distintas */
      @keyframes st-png-bx { from { transform: translate3d(0,0,0); } to { transform: translate3d(calc(100cqw - 100%),0,0); } }
      @keyframes st-png-by { from { transform: translate3d(0,0,0); } to { transform: translate3d(0,calc(100cqh - 100%),0); } }
      /* caída como nieve, con giro y vaivén */
      @keyframes st-png-fall {
        from { transform: translate3d(0,-70px,0) rotate(0deg); }
        50%  { transform: translate3d(var(--sw,0px),70px,0) rotate(calc(var(--rot,180deg) * .5)); }
        to   { transform: translate3d(0,230px,0) rotate(var(--rot,180deg)); }
      }
      @keyframes st-png-sway  { 0%,100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
      @keyframes st-png-spin  { to { transform: rotate(360deg); } }
      @keyframes st-png-pulse { 0%,100% { transform: scale(.85); } 50% { transform: scale(1.15); } }
      @keyframes st-png-drift { from { transform: translate3d(-100%,0,0); } to { transform: translate3d(calc(100cqw + 100%),0,0); } }
      @media (prefers-reduced-motion: reduce) {
        section-title .st-fx-layer .st-png,
        section-title .st-fx-layer .st-png-wrap,
        section-title .st-fx-layer .st-png-wrap .st-png-in { animation: none !important; }
      }

      section-title .st-fx-layer .st-glow-pulse {
        position: absolute; inset: 0;
        border-radius: inherit;
        animation: st-glow-pulse 2.4s ease-in-out infinite;
        mix-blend-mode: screen;
        transform-origin: center;
      }

      section-title .st-fx-layer .st-aurora {
        position: absolute; inset: 0;
        border-radius: inherit;
        background-size: 400% 400%;
        animation: st-aurora-shift 14s ease-in-out infinite;
        mix-blend-mode: overlay;
        opacity: 0.85;
      }

      section-title .md3-headline {
        position: relative;
        z-index: 2;
      }

      /* ═══════════════════════════════════════════════════════════════
         EFECTO "gala"  (effect="gala")  — título destacado
         luz que recorre el borde · haces de luz · brillo dorado sobre las letras ·
         ondas en el medallón del ícono · estrellas fugaces y papelitos (canvas)
         ═══════════════════════════════════════════════════════════════ */
      @property --st-ang { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
      @keyframes st-gala-giro { to { --st-ang: 360deg; } }
      @keyframes st-gala-haz  { 0% { transform: translateX(-60cqw) skewX(-22deg); } 55%, 100% { transform: translateX(130cqw) skewX(-22deg); } }
      @keyframes st-gala-txt  { 0%, 30% { background-position: 130% 0; } 75%, 100% { background-position: -30% 0; } }
      @keyframes st-gala-onda { 0% { transform: scale(1); opacity: .85; } 70%, 100% { transform: scale(2.1); opacity: 0; } }
      @keyframes st-gala-icono {
        0%, 72%, 100% { transform: rotate(0) scale(1); }
        76% { transform: rotate(-14deg) scale(1.14); } 80% { transform: rotate(12deg) scale(1.14); }
        84% { transform: rotate(-9deg) scale(1.1); }   88% { transform: rotate(6deg) scale(1.06); }
      }
      section-title .st-gala-borde {
        position: absolute; inset: 0; border-radius: inherit; padding: 3px;
        background: conic-gradient(from var(--st-ang),
          transparent 0 8%, rgba(255,214,102,.25) 14%, #ffe08a 21%, #fff 24%, transparent 26%,
          transparent 58%, rgba(125,211,252,.25) 64%, #8be3ff 71%, #fff 74%, transparent 76%);
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor;
        mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
        animation: st-gala-giro 7s linear infinite;
      }
      section-title .st-gala-haz {
        position: absolute; top: -10%; left: 0; width: 26cqw; height: 120%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,.20) 45%, rgba(255,232,160,.26) 55%, transparent);
        animation: st-gala-haz 8s ease-in-out infinite;
      }
      section-title .st-gala-haz + .st-gala-haz { width: 11cqw; animation-delay: .7s; opacity: .8; }
      section-title .st-gala-txt { position: relative; display: inline-block; vertical-align: middle; }
      section-title .st-gala-txt::after {
        content: attr(data-t);
        position: absolute; inset: 0;
        text-shadow: none;
        color: transparent; -webkit-text-fill-color: transparent;
        background: linear-gradient(105deg, transparent 38%, #ffd35c 45%, #fff6d0 50%, #ffb938 55%, transparent 62%) 130% 0 / 260% 100% no-repeat;
        -webkit-background-clip: text; background-clip: text;
        animation: st-gala-txt 5s ease-in-out infinite;
        pointer-events: none;
      }
      section-title .st-gala .st-icon-chip { position: relative; }
      section-title .st-gala .st-icon-chip::before,
      section-title .st-gala .st-icon-chip::after {
        content: ""; position: absolute; inset: 0; border-radius: 50%;
        border: 2px solid rgba(255,224,138,.9);
        animation: st-gala-onda 2.8s ease-out infinite;
        pointer-events: none;
      }
      section-title .st-gala .st-icon-chip::after { animation-delay: 1.4s; border-color: rgba(139,227,255,.9); }
      section-title .st-gala .st-icon-chip > i { display: inline-block; animation: st-gala-icono 5s ease-in-out infinite; }
      section-title.st-off .st-gala *,
      section-title.st-off .st-gala *::before,
      section-title.st-off .st-gala *::after { animation-play-state: paused !important; }
      @media (max-width: 384px) {          /* celulares angostos: que ícono, texto e imagen entren en una línea */
        section-title > section.section-header.st-gala { padding: .5rem .6rem !important; }
        section-title > section.section-header.st-gala .md3-headline { font-size: 1rem !important; letter-spacing: .2px !important; }
      }
      @media (prefers-reduced-motion: reduce) {
        section-title .st-gala-borde, section-title .st-gala-haz, section-title .st-gala-txt::after,
        section-title .st-gala .st-icon-chip::before, section-title .st-gala .st-icon-chip::after,
        section-title .st-gala .st-icon-chip > i { animation: none !important; }
        section-title .st-gala-haz { display: none; }
      }


      /* Restaurar centrado del .section-header — el "reacomodamiento gral" lo
         dejó en display:block produciendo padding asimétrico.
         width:100% defiende contra reglas legacy como #nosotros { display:flex; }
         que hacían que el flex container colapsara a content-width. */
      section-title > section.section-header {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 100% !important;
      }

      /* Refuerzo mobile: contrarresta inline styles que pisan el padding base */
      @media (max-width: 768px) {
        section-title > section.section-header {
          padding: 1rem 1.5rem !important;
          height: 70px !important;
          max-width: 95% !important;
          border-radius: 18px !important;
        }
        section-title > section.section-header .md3-headline {
          font-size: 1.2rem !important;
          letter-spacing: 0.3px !important;
        }
        /* icon-mobile="off" → oculta el ícono cuando viewport ≤ 768px */
        section-title .st-icon-hide-mobile { display: none !important; }
      }


      /* ═══════════════════════════════════════════════════════════════
         ÍCONO EN "CHIP": en el tema clásico es transparente (display:contents),
         así que el layout es idéntico al de antes.
         ═══════════════════════════════════════════════════════════════ */
      section-title .st-icon-chip { display: contents; }

      /* ═══════════════════════════════════════════════════════════════
         TEMA 3D  (theme="3d")  — a juego con el header (css/navbar-3d.css)
         Los colores salen de las variables --n3d-*; si no existen se usan los
         valores azules por defecto. Con el tema Navidad se vuelve rojo solo.
         ═══════════════════════════════════════════════════════════════ */
      section-title .section-header.st-3d {
        --_s1: var(--n3d-s1, #4096ee);
        --_s2: var(--n3d-s2, #1e7ad8);
        --_s3: var(--n3d-s3, #1565c0);
        --_s4: var(--n3d-s4, #0d47a1);
        --_sh: var(--n3d-sombra, 0, 20, 70);
        --_luz: var(--n3d-luz, 120, 185, 255);
        --_g1: var(--n3d-glow-1, 66, 165, 245);
        --_g2: var(--n3d-glow-2, 100, 181, 246);
        --_gold: var(--n3d-dorado, 212, 175, 55);

        /* losa: luz arriba, profundidad abajo */
        background:
          linear-gradient(180deg, rgba(255,255,255,.20) 0%, rgba(255,255,255,0) 46%, rgba(0,0,0,.12) 100%),
          linear-gradient(180deg, var(--_s1) 0%, var(--_s2) 14%, var(--_s3) 55%, var(--_s4) 100%);
        border: 1px solid rgba(255,255,255,.22);
        border-radius: 22px;
        /* !important: .shadow-lg de Bootstrap también lo trae */
        box-shadow:
          0 14px 24px -10px rgba(var(--_sh), .55),
          0 28px 44px -22px rgba(var(--_sh), .45),
          0 0 18px 2px rgba(var(--_g1), .38),
          inset 0 1px 0 rgba(255,255,255,.5),
          inset 0 -3px 6px rgba(var(--_sh), .45),
          inset 0 14px 22px rgba(255,255,255,.07) !important;
        transition: transform .3s ease, box-shadow .3s ease;
      }
      section-title .section-header.st-3d:hover {
        box-shadow:
          0 18px 28px -10px rgba(var(--_sh), .6),
          0 32px 48px -22px rgba(var(--_sh), .5),
          0 0 30px 6px rgba(var(--_g2), .65),
          inset 0 1px 0 rgba(255,255,255,.65),
          inset 0 -3px 6px rgba(var(--_sh), .45),
          inset 0 14px 22px rgba(255,255,255,.10) !important;
      }

      /* destello que cruza al pasar el mouse: blanco y dorado */
      section-title .section-header.st-3d::before {
        background: linear-gradient(120deg, transparent 0%,
          rgba(var(--_gold), .22) 45%, rgba(255,255,255,.55) 50%,
          rgba(var(--_gold), .22) 55%, transparent 100%);
        pointer-events: none;
        z-index: 1;
      }

      /* filete dorado ahusado en el borde inferior (el mismo del header) */
      section-title .section-header.st-3d::after {
        content: "";
        position: absolute;
        left: 8%; right: 8%; bottom: 0;
        height: var(--n3d-filete, 3px);
        border-radius: 50% 50% 0 0 / 100% 100% 0 0;
        background:
          linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,0) 60%),
          linear-gradient(90deg, transparent, #b8902a 20%, #f3dc8f 50%, #b8902a 80%, transparent);
        box-shadow: 0 0 6px rgba(255,214,102,.4);
        pointer-events: none;
        z-index: 3;
      }

      /* título grabado en la losa */
      section-title .section-header.st-3d .md3-headline {
        letter-spacing: 1.2px;
        text-shadow:
          0 1px 0 rgba(var(--_sh), .65),
          0 2px 3px rgba(var(--_sh), .6),
          0 0 18px rgba(var(--_g1), .35);
      }

      /* ícono: medallón con relieve y aro dorado */
      section-title .section-header.st-3d .st-icon-chip {
        display: inline-flex; align-items: center; justify-content: center;
        flex: 0 0 auto;
        width: 2.1em; height: 2.1em;
        font-size: .82em;
        margin-right: .7em;
        vertical-align: middle;
        line-height: 1;
        text-transform: none;
        border-radius: 50%;
        background: linear-gradient(145deg, rgba(255,255,255,.28), rgba(255,255,255,.06) 45%, rgba(var(--_sh), .28));
        border: 1px solid rgba(var(--_gold), .75);
        box-shadow:
          3px 4px 8px rgba(var(--_sh), .5),
          -2px -2px 6px rgba(var(--_luz), .32),
          inset 0 1px 0 rgba(255,255,255,.45),
          inset 0 -2px 4px rgba(var(--_sh), .28);
        text-shadow: 0 1px 2px rgba(var(--_sh), .6);
        transition: transform .3s ease;
      }
      section-title .section-header.st-3d .st-icon-chip > i {
        margin: 0 !important;
        font-size: 1.05em !important;
        vertical-align: middle !important;
      }
      section-title .section-header.st-3d:hover .st-icon-chip { transform: translateY(-1px) scale(1.06); }

      @media (max-width: 768px) {
        section-title .section-header.st-3d { border-radius: 18px !important; }
        section-title .section-header.st-3d .st-icon-chip { font-size: .72em; margin-right: .55em; }
      }


      /* ═══════════════════════════════════════════════════════════════
         TEMA NAVIDAD  (theme="navidad"  ·  o <html class="tema-navidad">)
         = tema 3D en ROJO + estrellas chispeando + bastones + nieve arriba
         ═══════════════════════════════════════════════════════════════ */
      section-title.st-xmas-host { position: relative; }

      section-title .section-header.st-3d.st-xmas {
        --_s1: #ee5a4f; --_s2: #d32f2f; --_s3: #b71c1c; --_s4: #8e1414;
        --_sh: 70, 5, 8;
        --_luz: 255, 140, 135;
        --_g1: 255, 82, 82;
        --_g2: 255, 138, 128;
      }

      /* interior del cartel: estrellas y bastones (detrás del título) */
      section-title .st-xmas-inner {
        position: absolute; inset: 0;
        pointer-events: none;
        z-index: 1;
        overflow: hidden;
        border-radius: inherit;
      }
      section-title .st-xmas-inner canvas { display: block; width: 100%; height: 100%; }

      /* nieve: fuera del cartel (que recorta con overflow:hidden), apoyada sobre su borde superior */
      section-title .st-snow-cap {
        position: absolute;
        z-index: 6;
        pointer-events: none;
        display: block;
        transition: transform .3s ease;
      }
      /* acompaña al cartel cuando se eleva 2px en hover */
      section-title:has(.section-header:hover) .st-snow-cap { transform: translateY(-2px); }


      /* ═══════════════════════════════════════════════════════════════
         IMAGEN DESPUÉS DEL TÍTULO  (atributo img="…")
         · reposo (img-idle): animación continua, ej. flotar
         · efecto (img-effect): una sola pasada al tocar/clic (se reinicia si se vuelve a
           tocar), o en bucle con img-trigger="auto" / mientras hay hover
         ═══════════════════════════════════════════════════════════════ */
      section-title .st-img-wrap {
        position: relative;
        z-index: 3;
        overflow: visible;                 /* la imagen puede salirse de su caja al animarse */
        display: inline-block;
        vertical-align: middle;
        margin-left: .6em;
        line-height: 0;                    /* sin hueco bajo la imagen */
        text-transform: none;
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
      }
      section-title .st-img-wrap[data-trigger="click"] { cursor: pointer; }
      section-title .st-img-wrap:focus-visible {
        outline: 2px solid rgba(255,255,255,.85);
        outline-offset: 3px;
        border-radius: 8px;
      }
      section-title .st-img-wrap .st-img {
        display: block;
        width: auto; height: auto;
        max-width: var(--st-img-mw, 180px);
        max-height: var(--st-img-mh, 80px);
        object-fit: contain;
        will-change: transform;
        transform-origin: 50% 90%;         /* pivote en la "panza": parece colgar y flotar */
        user-select: none;
        -webkit-user-drag: none;
      }
      /* con tema 3D / Navidad la imagen gana profundidad */
      section-title .section-header.st-3d .st-img { filter: drop-shadow(0 4px 6px rgba(var(--_sh), .5)); }

      /* cada efecto define su versión en bucle (--st-anim) y de una pasada (--st-anim-once) */
      section-title .st-img-wrap[data-fx="zigzag"] { --st-anim: st-img-zigzag .9s ease-in-out infinite; --st-anim-once: st-img-zigzag .9s ease-in-out 1; }
      section-title .st-img-wrap[data-fx="point"]  { --st-anim: st-img-point 1.2s ease-in-out infinite;  --st-anim-once: st-img-point 1.2s ease-in-out 1; }
      section-title .st-img-wrap[data-fx="wiggle"] { --st-anim: st-img-wiggle .9s ease-in-out infinite;  --st-anim-once: st-img-wiggle .9s ease-in-out 1; }
      section-title .st-img-wrap[data-fx="float"]  { --st-anim: st-img-float 2.6s ease-in-out infinite;  --st-anim-once: st-img-float 1.6s ease-in-out 1; }
      section-title .st-img-wrap[data-fx="bounce"] { --st-anim: st-img-bounce 1.4s ease-in-out infinite; --st-anim-once: st-img-bounce 1.4s ease-in-out 1; }
      section-title .st-img-wrap[data-fx="pulse"]  { --st-anim: st-img-pulse 1.4s ease-in-out infinite;  --st-anim-once: st-img-pulse .8s ease-in-out 1; }

      /* orden importa (misma especificidad): reposo → bucle por disparador → una pasada (gana) */
      section-title .st-img-wrap[data-idle="float"] .st-img { animation: st-img-idle-float 3.4s ease-in-out infinite; }
      section-title .st-img-wrap[data-trigger="auto"] .st-img,
      section-title .st-img-wrap[data-trigger="hover"]:hover .st-img { animation: var(--st-anim, none); }
      section-title .st-img-wrap .st-img.st-play { animation: var(--st-anim-once, none); }

      @keyframes st-img-idle-float { 0%,100% { transform: translateY(0) rotate(-1.5deg); }
                                     50% { transform: translateY(-5px) rotate(1.5deg); } }
      @keyframes st-img-zigzag { 0% { transform: translate(0,0) rotate(0); }
                                 12% { transform: translate(-8px,-4px) rotate(-9deg); }
                                 28% { transform: translate(8px,0) rotate(9deg); }
                                 44% { transform: translate(-6px,-3px) rotate(-6deg); }
                                 60% { transform: translate(6px,0) rotate(6deg); }
                                 76% { transform: translate(-3px,-1px) rotate(-3deg); }
                                 100% { transform: translate(0,0) rotate(0); } }
      @keyframes st-img-point  { 0%,100% { transform: translateX(0); }
                                 20% { transform: translateX(-9px); } 40% { transform: translateX(0); }
                                 60% { transform: translateX(-9px); } 80% { transform: translateX(0); } }
      @keyframes st-img-wiggle { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-9deg); } 75% { transform: rotate(9deg); } }
      @keyframes st-img-float  { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
      @keyframes st-img-bounce { 0%,100% { transform: translateY(0) scale(1,1); }
                                 30% { transform: translateY(-11px) scale(.96,1.05); }
                                 50% { transform: translateY(0) scale(1.06,.94); }
                                 65% { transform: translateY(-4px) scale(1,1); } }
      @keyframes st-img-pulse  { 0%,100% { transform: scale(1); } 50% { transform: scale(1.09); } }

      @media (prefers-reduced-motion: reduce) {
        section-title .st-img-wrap .st-img { animation: none !important; }
      }
      @media (max-width: 768px) {
        section-title .st-img-wrap { margin-left: .4em; }
        section-title .st-img-wrap .st-img {
          max-width: min(var(--st-img-mw, 180px), 38vw);
          max-height: var(--st-img-mhm, 56px);
        }
        /* img-mobile="off" → oculta la imagen cuando viewport ≤ 768px */
        section-title .st-img-wrap.st-img-hide-mobile { display: none !important; }
      }

      @keyframes st-png-float {
        0%   { transform: translate3d(0, 0, 0) rotate(0deg); }
        50%  { transform: translate3d(8px, -10px, 0) rotate(6deg); }
        100% { transform: translate3d(0, 0, 0) rotate(0deg); }
      }

      @keyframes st-glow-pulse {
        0%, 100% { opacity: 0.25; transform: scale(0.94); }
        50%      { opacity: 0.85; transform: scale(1.02); }
      }

      @keyframes st-aurora-shift {
        0%   { background-position:   0% 50%; }
        50%  { background-position: 100% 50%; }
        100% { background-position:   0% 50%; }
      }
    `;
    document.head.appendChild(st);
  }

  /* ───── SVG shapes ───── */
  const SVG_SHAPES = {
    cross:    'M11 2h2v8h8v2h-8v10h-2V12H3v-2h8z',
    heart:    'M12 21s-7-4.5-7-10a4 4 0 017-2.8A4 4 0 0119 11c0 5.5-7 10-7 10z',
    star:     'M12 2l2.5 7.5H22l-6 4.5 2.3 7.5L12 17l-6.3 4.5L8 14l-6-4.5h7.5z',
    circle:   'M12 2a10 10 0 110 20 10 10 0 010-20z',
    triangle: 'M12 2 L22 22 L2 22 Z',
    dove:     'M2 13 C2 8 7 6 11 7 C13 7.5 14 8.5 15 10 L20 7 L18.5 11 L21 14 L17 13.5 C15 17 9 18 5 15 C3.5 14 2.5 13.5 2 13 Z',
  };

  /* ───── paleta común ───── */
  const PARTICLE_COLORS = ['#fffbe9','#ffd700','#00e5ff','#ff80ab','#b388ff','#fff','#ffe082','#80d8ff','#ffb300','#ff4081'];
  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  /* ───────── lista canónica de efectos ───────── */
  const CANVAS_EFFECTS = ['stars', 'bubbles', 'popping-bubbles', 'confetti', 'snow', 'rays', 'fairy-dust', 'comets'];

  /* paleta pastel suave específica para fairy-dust (rosita, lavanda, dorado pálido, celeste) */
  const FAIRY_COLORS = ['#ffd1ec','#c9b9ff','#a0e9ff','#fff6c2','#d4a3ff','#9ffff6','#ffb1e1','#ffe5a0'];
  const DOM_EFFECTS    = ['floating-png', 'floating-svg', 'glow-pulse', 'aurora'];
  const TEXT_EFFECTS   = ['text-glow'];
  const ALL_EFFECTS    = ['gala', ...CANVAS_EFFECTS, ...DOM_EFFECTS, ...TEXT_EFFECTS];


  /* ═══════════════════════════════════════════════════════════════
     MOTOR NAVIDAD (compartido por todos los títulos)
     · un solo requestAnimationFrame para todos
     · solo se dibuja lo que está en pantalla (IntersectionObserver)
     · "reducir movimiento": un cuadro estático, sin animar
     ═══════════════════════════════════════════════════════════════ */
  // Configuración global opcional (la misma que usa js/tema-navidad.js). Se lee al dibujar cada título, así que
  // el <script> con window.TEMA_NAVIDAD tiene que ir ANTES de cargar este componente (conviene en el <head>).
  const TN = () => (window.TEMA_NAVIDAD || {});
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const XMAS = new Set();
  const XMAS_STAR_COLORS = ['255,250,235', '255,226,140', '255,205,210', '255,240,200', '255,255,255'];
  let xmasRaf = 0, xmasLast = 0, xmasT = 0;

  const xmasReduce = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const xmasIO = ('IntersectionObserver' in window)
    ? new IntersectionObserver(entries => {
        entries.forEach(e => XMAS.forEach(st => { if (st.host === e.target) st.visible = e.isIntersecting; }));
      })
    : null;

  // Pausa las animaciones CSS de los títulos que no están en pantalla
  const offIO = ('IntersectionObserver' in window)
    ? new IntersectionObserver(entries => {
        entries.forEach(e => e.target.classList.toggle('st-off', !e.isIntersecting));
      }, { rootMargin: '100px 0px' })
    : null;

  function xmasLoop(ts) {
    xmasRaf = requestAnimationFrame(xmasLoop);
    if (ts - xmasLast < 30) return;                    // ~30 cuadros/s: se ve igual y cuesta la mitad
    const dt = Math.min((ts - xmasLast) / 1000, 0.1);
    xmasLast = ts;
    xmasT += dt;
    XMAS.forEach(st => { if (st.visible) xmasDraw(st, dt); });
  }
  function xmasEnsureLoop() {
    if (xmasRaf || !XMAS.size || xmasReduce()) return;
    xmasLast = performance.now();
    xmasRaf = requestAnimationFrame(xmasLoop);
  }
  function xmasMaybeStopLoop() {
    if (!XMAS.size && xmasRaf) { cancelAnimationFrame(xmasRaf); xmasRaf = 0; }
  }

  /* ───── destellos ───── */
  function xmasSpark(c, x, y, r, a, col) {            // estrella de 4 puntas con halo
    const g = c.createRadialGradient(x, y, 0, x, y, r * 2.4);
    g.addColorStop(0, 'rgba(' + col + ',' + (a * 0.55).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r * 2.4, 0, TAU); c.fill();
    const k = r * 1.8, q = r * 0.18;
    c.fillStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
    c.beginPath();
    c.moveTo(x, y - k);
    c.quadraticCurveTo(x + q, y - q, x + k, y);
    c.quadraticCurveTo(x + q, y + q, x, y + k);
    c.quadraticCurveTo(x - q, y + q, x - k, y);
    c.quadraticCurveTo(x - q, y - q, x, y - k);
    c.fill();
  }

  function xmasStar5(c, x, y, r, rot, a, col) {        // estrellita de 5 puntas con halo
    const g = c.createRadialGradient(x, y, 0, x, y, r * 2.6);
    g.addColorStop(0, 'rgba(' + col + ',' + (a * 0.45).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r * 2.6, 0, TAU); c.fill();
    c.fillStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = rot - Math.PI / 2 + i * Math.PI / 5;
      const rad = (i % 2 === 0) ? r : r * 0.42;
      const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  }

  /* ───── luces blancas: dos estilos ─────
       "americano" → cable RECTO que recorre los bordes del cartel (como las luces que bordean
                     techos y paredes de las casas americanas); bombillas parejas y un brillo que
                     "corre" alrededor (efecto persecución)
       "festones"  → cable en curvas que cuelga del borde superior, debajo de la nieve
     Costo mínimo: UN sprite de brillo compartido (drawImage, sin gradientes por cuadro ni
     shadowBlur); portalámparas y vidrio se dibujan por lotes. */
  // Sprite al tamaño EXACTO en píxeles de dispositivo (22 px CSS × dpr): cada drawImage es una copia
  // 1:1 (escalarlo en cada bombilla era ~5× más caro).
  let xmasGlowSprite = null, xmasGlowDpr = 0;
  function xmasGlow(dpr) {
    if (xmasGlowSprite && xmasGlowDpr === dpr) return xmasGlowSprite;
    xmasGlowDpr = dpr;
    const sz = Math.round(22 * dpr), cv = document.createElement('canvas');
    cv.width = cv.height = sz;
    const x = cv.getContext('2d');
    const g = x.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, sz / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.16, 'rgba(255,250,232,.85)');
    g.addColorStop(0.4, 'rgba(255,240,200,.28)');
    g.addColorStop(1, 'rgba(255,235,190,0)');
    x.fillStyle = g; x.fillRect(0, 0, sz, sz);
    xmasGlowSprite = cv;
    return cv;
  }

  // Estilo festones
  function xmasMakeGarland(x1, x2, yTop, nSwags, spacing, sagMax) {
    const g = { kind: 'swag', shape: 'hang', swags: [], bulbs: [] }, span = (x2 - x1) / nSwags;
    let n = 0;
    for (let i = 0; i < nSwags; i++) {
      const a = x1 + i * span, b = a + span, sag = clamp(span * 0.09, 6, sagMax);
      g.swags.push({ a, b, y: yTop, sag });
      const m = Math.max(3, Math.round(span / spacing));
      for (let j = 1; j < m; j++) {
        const u = j / m;
        g.bulbs.push({ x: a + span * u, y: yTop + 4 * sag * u * (1 - u), ph: rand(0, TAU), sp: rand(1.1, 2.6), i: n++ });
      }
    }
    return g;
  }

  // Estilo americano: marco rectangular de esquinas redondeadas con bombillas EQUIDISTANTES.
  // Las bombillas se reparten a pasos iguales de longitud de arco por TODO el perímetro (rectas y
  // esquinas), con una bombilla centrada arriba y otra abajo: el espaciado es idéntico en los cuatro
  // lados y la fila de arriba queda igual que la de la base.
  // wireless=true → versión LED SIN cable: solo puntos de luz sobre el mismo recorrido
  function xmasMakeFrame(x, y, w, h, r, spacing, wireless) {
    const g = { kind: 'frame', shape: wireless ? 'dot' : 'round', wireless: !!wireless, wire: { x, y, w, h, r }, bulbs: [] };
    const Q = Math.PI / 2, ar = r * Q;
    // tramos en sentido horario desde el inicio del lado superior
    const segs = [
      { t: 'L', x0: x + r,     y0: y,         x1: x + w - r, y1: y,         len: w - 2 * r },
      { t: 'A', cx: x + w - r, cy: y + r,     a0: -Q,         len: ar },
      { t: 'L', x0: x + w,     y0: y + r,     x1: x + w,     y1: y + h - r, len: h - 2 * r },
      { t: 'A', cx: x + w - r, cy: y + h - r, a0: 0,          len: ar },
      { t: 'L', x0: x + w - r, y0: y + h,     x1: x + r,     y1: y + h,     len: w - 2 * r },
      { t: 'A', cx: x + r,     cy: y + h - r, a0: Q,          len: ar },
      { t: 'L', x0: x,         y0: y + h - r, x1: x,         y1: y + r,     len: h - 2 * r },
      { t: 'A', cx: x + r,     cy: y + r,     a0: 2 * Q,      len: ar }
    ];
    let P = 0; segs.forEach(sg => { sg.s0 = P; P += sg.len; });
    const N = Math.max(8, 2 * Math.round(P / (2 * spacing)));   // par: simetría arriba/abajo
    const step = P / N, start = (w - 2 * r) / 2;                // una bombilla en el centro del lado superior
    for (let k = 0; k < N; k++) {
      const s = (start + k * step) % P;
      const sg = segs.find(q => s >= q.s0 && s < q.s0 + q.len) || segs[0];
      const u = (s - sg.s0) / sg.len;
      let bx, by;
      if (sg.t === 'L') { bx = sg.x0 + (sg.x1 - sg.x0) * u; by = sg.y0 + (sg.y1 - sg.y0) * u; }
      else { const a = sg.a0 + u * Q; bx = sg.cx + Math.cos(a) * r; by = sg.cy + Math.sin(a) * r; }
      g.bulbs.push({ x: bx, y: by, ph: rand(0, 1), sp: 1, i: k });
    }
    return g;
  }

  // Resplandor cálido que tiñe la nieve que cubre las bombillas (se estampa con 'source-atop' para
  // que solo afecte a los píxeles de nieve y no a la cara roja del cartel)
  let xmasWarmSprite = null, xmasWarmDpr = 0;
  function xmasWarm(dpr) {
    if (xmasWarmSprite && xmasWarmDpr === dpr) return xmasWarmSprite;
    xmasWarmDpr = dpr;
    const sz = Math.round(26 * dpr), cv = document.createElement('canvas');
    cv.width = cv.height = sz;
    const x = cv.getContext('2d');
    const g = x.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, sz / 2);
    g.addColorStop(0, 'rgba(255,226,150,.8)');
    g.addColorStop(0.45, 'rgba(255,216,130,.35)');
    g.addColorStop(1, 'rgba(255,210,120,0)');
    x.fillStyle = g; x.fillRect(0, 0, sz, sz);
    xmasWarmSprite = cv;
    return cv;
  }

  function xmasBulbAlpha(g, b) {
    if (g.kind === 'swag') return 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(xmasT * b.sp + b.ph), 2.2);
    return 0.16 + 0.84 * Math.pow(0.5 + 0.5 * Math.sin(xmasT * 2.4 - b.i * 0.75 + b.ph * 0.5), 2.6);
  }

  function xmasDrawGarland(c, g, dpr) {
    if (g.pine) {                                          // ramita de pino con luces titilantes
      c.drawImage(g.pine, 0, 0, g.pine.width / dpr, g.pine.height / dpr);
      xmasDrawTwinkle(c, g.bulbs, dpr);
      return;
    }
    if (g.wireless) {                                      // LED sin cable: punto apagado tenue + resplandor
      c.fillStyle = 'rgba(255,244,214,.3)';
      c.beginPath();
      for (let i = 0; i < g.bulbs.length; i++) { const b = g.bulbs[i]; c.moveTo(b.x + 2, b.y); c.arc(b.x, b.y, 2, 0, TAU); }
      c.fill();
      const gl = xmasGlow(dpr);
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < g.bulbs.length; i++) {
        const b = g.bulbs[i], a = xmasBulbAlpha(g, b);
        if (a < 0.1) continue;
        c.globalAlpha = a;
        c.drawImage(gl, b.x - 11, b.y - 11, 22, 22);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      return;
    }
    c.strokeStyle = 'rgba(22,48,28,.95)'; c.lineWidth = 1.3; c.lineCap = 'round';
    if (g.kind === 'swag') {                               // cable en festones
      for (let i = 0; i < g.swags.length; i++) {
        const s = g.swags[i];
        c.beginPath(); c.moveTo(s.a, s.y); c.quadraticCurveTo((s.a + s.b) / 2, s.y + 2 * s.sag, s.b, s.y); c.stroke();
      }
    } else {                                               // cable recto rodeando el cartel
      const w = g.wire, r = w.r, R = w.x + w.w, B = w.y + w.h;
      c.beginPath();
      c.moveTo(w.x + r, w.y);
      c.lineTo(R - r, w.y); c.arcTo(R, w.y, R, w.y + r, r);
      c.lineTo(R, B - r);   c.arcTo(R, B, R - r, B, r);
      c.lineTo(w.x + r, B); c.arcTo(w.x, B, w.x, B - r, r);
      c.lineTo(w.x, w.y + r); c.arcTo(w.x, w.y, w.x + r, w.y, r);
      c.closePath(); c.stroke();
    }
    const round = g.shape === 'round';
    c.fillStyle = '#1d3a24';                               // portalámparas (un solo relleno)
    c.beginPath();
    for (let i = 0; i < g.bulbs.length; i++) {
      const b = g.bulbs[i];
      if (round) { c.moveTo(b.x + 3.6, b.y); c.arc(b.x, b.y, 3.6, 0, TAU); } else c.rect(b.x - 1.2, b.y, 2.4, 3);
    }
    c.fill();
    c.fillStyle = 'rgba(255,246,220,.32)';                 // vidrio apagado (un solo relleno)
    c.beginPath();
    for (let i = 0; i < g.bulbs.length; i++) {
      const b = g.bulbs[i];
      if (round) { c.moveTo(b.x + 2.5, b.y); c.arc(b.x, b.y, 2.5, 0, TAU); }
      else { c.moveTo(b.x + 2.2, b.y + 5.5); c.ellipse(b.x, b.y + 5.5, 2.2, 3, 0, 0, TAU); }
    }
    c.fill();
    const glow = xmasGlow(dpr), dy = round ? 0 : 5.5;      // resplandor (el centro del sprite = filamento encendido)
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < g.bulbs.length; i++) {
      const b = g.bulbs[i], a = xmasBulbAlpha(g, b);
      if (a < 0.1) continue;
      c.globalAlpha = a;
      c.drawImage(glow, b.x - 11, b.y + dy - 11, 22, 22);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  function xmasBuildLights(st) {
    st.garland = null;
    if (!st.lights || !st.W) return;
    const W = st.W, H = st.H;
    if (st.lightsStyle === 'festones') {
      st.garland = xmasMakeGarland(16, W - 16, 5, clamp(Math.round(W / 150), 3, 9), W < 520 ? 20 : 26, 12);
    } else {
      // Márgenes parejos de ~9px por los cuatro lados. Con nieve, la fila de arriba se apoya DEBAJO de
      // ella, a la altura de sus goterones (~70% de su profundidad): la nieve la cubre un poco, como en
      // el alero de una casa, y las bombillas asoman donde el goterón es corto. Sin nieve, a 9px del
      // borde, igual que la fila de la base.
      const m = 9, pino = st.lightsStyle === 'pino', top = st.roof === 'pino' ? 7 : st.snowOn ? Math.max(6, Math.round(st.snowDown * 0.7)) : m;
      st.garland = xmasMakeFrame(m, top, W - 2 * m, H - top - m, 12, W < 520 ? 30 : 34, st.lightsStyle === 'led');
      // la guirnalda de pino ya trae sus luces: el marco no repite la fila de arriba
      if (st.roof === 'pino') st.garland.bulbs = st.garland.bulbs.filter(b => b.y > top + 6);
      if (pino) {
        st.garland.pine = xmasPineFrameSprite(W, H, st.garland.wire, st.dpr);
        st.garland.bulbs.forEach(b => { b.ph = rand(0, TAU); b.sp = rand(1.8, 4); });
      }
    }
  }

  function xmasNewStar(st, anywhere) {
    const k = Math.random();
    return {
      x: rand(8, Math.max(9, st.W - 8)),
      y: rand(6, Math.max(7, st.H - 6)),
      kind: k < 0.52 ? 'spark' : k < 0.82 ? 'star' : 'dot',
      r: k < 0.52 ? rand(2.4, 4.6) : k < 0.82 ? rand(2.4, 4.2) : rand(0.7, 1.6),
      rot: rand(-0.4, 0.4),
      life: anywhere ? Math.random() : 0,          // 0 → nace, 0.5 → brilla al máximo, 1 → se apaga
      speed: rand(0.2, 0.55),                      // ciclos por segundo (2–5 s por destello)
      col: pick(XMAS_STAR_COLORS)
    };
  }

  /* ───── bastón de caramelo (se dibuja UNA vez en un sprite) ───── */
  function xmasCaneSprite(h, dpr) {
    const w = h * 0.16;                 // grosor del bastón
    const r = h * 0.22;                 // radio del gancho
    const pad = 7;                      // margen para sombra
    const cw = Math.ceil(w + r * 2 + pad * 2), ch = Math.ceil(h + pad * 2);
    const mk = () => {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(cw * dpr); cv.height = Math.ceil(ch * dpr);
      const x = cv.getContext('2d'); x.scale(dpr, dpr);
      x.lineCap = 'round'; x.lineJoin = 'round';
      return [cv, x];
    };
    const path = (x) => {               // forma de "J": tallo recto + gancho
      const sx = pad + w / 2, top = pad + w / 2 + r;
      x.beginPath();
      x.moveTo(sx, pad + h - w / 2);
      x.lineTo(sx, top);
      x.arc(sx + r, top, r, Math.PI, TAU, false);
      x.lineTo(sx + 2 * r, top + r * 0.55);
    };

    // B: tubo blanco con rayas rojas diagonales (source-atop = solo dentro del tubo) + brillo y sombreado
    const [B, bx] = mk();
    path(bx); bx.lineWidth = w; bx.strokeStyle = '#ffffff'; bx.stroke();
    bx.globalCompositeOperation = 'source-atop';
    bx.fillStyle = '#d32f2f';
    const sp = w * 1.25, sw = w * 0.62, span = Math.hypot(cw, ch);
    bx.save(); bx.translate(cw / 2, ch / 2); bx.rotate(-Math.PI / 4);
    for (let k = -span; k < span; k += sp) bx.fillRect(k, -span, sw, span * 2);
    bx.restore();
    bx.save(); bx.translate(-w * 0.2, -w * 0.2);
    path(bx); bx.lineWidth = w * 0.32; bx.strokeStyle = 'rgba(255,255,255,.5)'; bx.stroke();
    bx.restore();
    bx.save(); bx.translate(w * 0.22, w * 0.22);
    path(bx); bx.lineWidth = w * 0.3; bx.strokeStyle = 'rgba(90,0,0,.28)'; bx.stroke();
    bx.restore();
    bx.globalCompositeOperation = 'source-over';

    // A: contorno oscuro + sombra proyectada + el tubo
    const [A, ax] = mk();
    ax.save();
    ax.shadowColor = 'rgba(50,0,0,.5)'; ax.shadowBlur = 5; ax.shadowOffsetY = 3;
    path(ax); ax.lineWidth = w + 2.4; ax.strokeStyle = 'rgba(120,12,12,.85)'; ax.stroke();
    ax.restore();
    ax.drawImage(B, 0, 0, cw, ch);
    return { c: A, w: cw, h: ch, ax: pad + w / 2, ay: pad + h, hook: w + r * 2 };
  }

  /* ───── nieve amontonada sobre el borde superior del cartel (sprite estático) ─────
     mode: 'manto' (todo el borde, con goterones) · 'izq' / 'der' (un montón en esa esquina) · 'ambas'
     Nada es periódico (para que no parezca un toldo):
       · montones = campanas de Gauss con posición, ancho y alto al azar
       · borde inferior = lóbulos de ancho y profundidad irregulares (los goterones)
     Dos capas para dar profundidad: atrás una montaña más alta y azulada, delante el manto blanco
     con grumos esponjosos. En modo esquina el montón es más alto junto a la esquina y se va
     afinando hacia el centro del cartel. */
  function xmasSnowSprite(W, up, down, dpr, mode) {
    const H = up + down;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr);
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const y0 = up;                                          // y0 = borde superior del cartel
    const sc = Math.max(0.65, up / 26);                     // escala (en mobile todo más chico)
    const regions = [];

    // dir: 0 = manto simétrico · -1 = esquina izquierda · +1 = esquina derecha
    function region(x0, x1, dir) {
      const span = x1 - x0;
      // ventana de altura: 0 en los extremos (manto) o grueso junto a la esquina y afinándose hacia adentro
      const win = t => {
        if (dir === 0) return Math.pow(Math.sin(Math.PI * t), 0.45);
        const u = dir < 0 ? t : 1 - t;                      // u = 0 en la esquina
        return Math.pow(Math.min(1, u * 9), 0.5) * Math.pow(1 - u, 0.85);
      };
      const makePile = (bigMax) => {
        const bumps = [];
        const nBig = dir === 0 ? 1 + (Math.random() < 0.7 ? 1 : 0) + (span > 700 && Math.random() < 0.6 ? 1 : 0) : 2;
        for (let i = 0; i < nBig; i++) {
          const u = dir === 0 ? rand(0.1, 0.9) : rand(0.02, 0.32);       // en esquina: cerca de la esquina
          bumps.push({ c: dir > 0 ? 1 - u : u, w: rand(34, 110) / span, h: rand(0.75, 1) * bigMax });
        }
        const nSmall = Math.max(3, Math.round(span / 55));
        for (let i = 0; i < nSmall; i++) bumps.push({ c: rand(0.02, 0.98), w: rand(12, 46) / span, h: rand(0.12, 0.42) * bigMax });
        const boost = dir === 0 ? 1 : 1.35;                 // el montón de esquina es un poco más alto
        return t => {
          let m = 0;
          for (let i = 0; i < bumps.length; i++) { const b = bumps[i], d = (t - b.c) / b.w; m += b.h * Math.exp(-d * d); }
          return (1.5 + (up - 3) * (1 - Math.exp(-m * 1.3)) * boost) * win(t);
        };
      };
      const topAt = makePile(0.85);                         // manto de adelante
      const backAt = makePile(1.25);                        // montaña de atrás (más alta)

      const lobes = [];                                     // goterones irregulares
      for (let px = x0; px < x1;) {
        const b = Math.min(x1, px + rand(7, 30));
        const t = ((px + b) / 2 - x0) / span;
        const wn = dir === 0 ? Math.pow(Math.sin(Math.PI * t), 0.6) : Math.pow(win(t), 1.2);
        const deep = Math.random() < 0.42;
        lobes.push({ a: px, b, d: (deep ? rand(down * 0.5, down) : rand(0.8, down * 0.28)) * wn });
        px = b;
      }

      // capa de atrás (azulada)
      x.beginPath();
      x.moveTo(x0, y0 + 1);
      for (let px = x0; px <= x1; px += 2) x.lineTo(px, y0 - backAt((px - x0) / span));
      x.lineTo(x1, y0 + 1);
      x.closePath();
      const gb = x.createLinearGradient(0, 0, 0, y0);
      gb.addColorStop(0, '#f4f8ff'); gb.addColorStop(1, '#b6cae8');
      x.save();                                             // sombra azulada hacia afuera: da contorno sobre fondos claros
      x.shadowColor = 'rgba(60,90,150,.45)'; x.shadowBlur = 5; x.shadowOffsetY = 1;
      x.fillStyle = gb; x.fill();
      x.restore();
      x.beginPath();                                        // filete azulado en la cresta de la montaña
      for (let px = x0; px <= x1; px += 2) { const yy = y0 - backAt((px - x0) / span); if (px === x0) x.moveTo(px, yy); else x.lineTo(px, yy); }
      x.strokeStyle = 'rgba(140,165,210,.55)'; x.lineWidth = 1; x.stroke();

      // manto de adelante
      x.beginPath();
      x.moveTo(x0, y0);
      for (let px = x0; px <= x1; px += 2) x.lineTo(px, y0 - topAt((px - x0) / span));
      x.lineTo(x1, y0 + 1.2);
      for (let i = lobes.length - 1; i >= 0; i--) {
        const L = lobes[i];
        x.lineTo(L.b, y0 + 1.2);
        x.quadraticCurveTo((L.a + L.b) / 2, y0 + 1.2 + L.d * 1.9, L.a, y0 + 1.2);
      }
      x.closePath();
      x.save();                                             // sombra suave sobre la cara roja + relleno
      x.shadowColor = 'rgba(30,50,110,.5)'; x.shadowBlur = 6; x.shadowOffsetY = 3;
      const g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#f1f6ff'); g.addColorStop(1, '#bcd0ee');
      x.fillStyle = g; x.fill();
      x.restore();
      x.beginPath();                                        // filete azulado en la cresta del manto
      for (let px = x0; px <= x1; px += 2) { const yy = y0 - topAt((px - x0) / span); if (px === x0) x.moveTo(px, yy); else x.lineTo(px, yy); }
      x.strokeStyle = 'rgba(150,175,215,.5)'; x.lineWidth = 1; x.stroke();

      // grumos esponjosos sobre ambas capas (en esquina, más densos junto a la esquina)
      const lumps = Math.round(span / 30);
      for (let i = 0; i < lumps; i++) {
        let t = rand(0.04, 0.96);
        if (dir !== 0) { const u = Math.pow(Math.random(), 1.6) * 0.95; t = dir < 0 ? u : 1 - u; }
        const px = x0 + t * span;
        const useBack = Math.random() < 0.4;
        const r = rand(3.5, 8) * sc;
        const py = y0 - (useBack ? backAt(t) : topAt(t)) + r * 0.35;
        const lg = x.createRadialGradient(px - r * 0.3, py - r * 0.35, r * 0.1, px, py, r);
        lg.addColorStop(0, '#ffffff'); lg.addColorStop(1, useBack ? 'rgba(206,222,247,.95)' : 'rgba(224,235,252,.92)');
        x.fillStyle = lg;
        x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill();
      }
      regions.push({ x0, span, topAt: backAt });
    }

    if (mode === 'manto') {
      region(5, W - 5, 0);
    } else {
      const small = W < 520;
      const cw = () => clamp(W * (small ? 0.4 : 0.22), small ? 90 : 120, small ? 170 : 300) * rand(0.9, 1.1);
      if (mode === 'izq' || mode === 'ambas') region(5, 5 + cw(), -1);
      if (mode === 'der' || mode === 'ambas') { const c = cw(); region(W - 5 - c, W - 5, 1); }
    }
    return { c: cv, regions, y0 };
  }

  /* ───── techito de paja estilo pesebre (alternativa a la nieve, mismo canvas "cap") ─────
     Un alero de paja apoyado sobre el borde superior del cartel, en forma de TRAPECIO:
       · centrado y de ancho = 1/3 del cartel (roof-width="33%" por defecto)
       · base abajo (con flecos de paja) y laterales a 45° respecto de la base: por cada px que sube,
         el costado se corre un px hacia adentro
       · cientos de pajas en tres pasadas (oscuras, medias, claras) que se abren hacia afuera
       · dos ataduras de soga que cruzan el alero
       · cumbrera y costados reforzados con un haz de paja, con pelusas que asoman
     Se dibuja una sola vez (sprite estático), igual que la nieve. */
  function xmasRoofSprite(W, up, down, dpr, frac) {
    const H = up + down;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr);
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const y0 = up, bottom = y0 + 2;
    const h = Math.round(up * 0.95);                         // altura del techo sobre el borde del cartel
    const topY = y0 - h;
    const ins = bottom - topY;                               // 45°: lo que se corre hacia adentro = lo que sube
    const B = Math.max(h * 4, Math.min(W - 6, (W - 6) * frac));   // largo de la base
    const bx0 = (W - B) / 2, bx1 = bx0 + B, mid = W / 2;     // base centrada
    const tx0 = bx0 + ins, tx1 = bx1 - ins;                  // extremos de la cumbrera
    const sc = Math.max(0.7, up / 26);
    const hAt = px => Math.max(0, Math.min(h, Math.min(px - bx0, bx1 - px) - 2));   // altura del techo en esa x

    const outline = () => { x.moveTo(bx0, bottom); x.lineTo(tx0, topY); x.lineTo(tx1, topY); x.lineTo(bx1, bottom); };

    // 1) masa del techo con degradado y sombra sobre la cara del cartel
    x.beginPath(); outline(); x.closePath();
    x.save();
    x.shadowColor = 'rgba(70,40,0,.5)'; x.shadowBlur = 6; x.shadowOffsetY = 3;
    const g = x.createLinearGradient(0, topY, 0, bottom);
    g.addColorStop(0, '#f0d58a'); g.addColorStop(0.5, '#cf9f45'); g.addColorStop(1, '#a07230');
    x.fillStyle = g; x.fill();
    x.restore();

    // 2) pajas recortadas al trapecio, en tres pasadas
    x.save();
    x.beginPath(); outline(); x.closePath(); x.clip();
    const straw = (n, colors, lw, a, lmin, lmax) => {
      x.lineWidth = lw; x.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const px = rand(bx0, bx1);
        const sy = rand(y0 - hAt(px), bottom - 3);
        const ang = rand(-0.2, 0.2) + (px - mid) / B * 0.8;         // se abren hacia afuera, siguiendo la pendiente
        const len = rand(lmin, lmax) * sc;
        x.globalAlpha = a * rand(0.7, 1);
        x.strokeStyle = colors[(Math.random() * colors.length) | 0];
        x.beginPath(); x.moveTo(px, sy); x.lineTo(px + Math.sin(ang) * len, sy + Math.cos(ang) * len); x.stroke();
      }
      x.globalAlpha = 1;
    };
    straw(Math.round(B / 1.6), ['#8f6428', '#7a5420'], 1.1, 0.5, 7, 15);
    straw(Math.round(B / 1.2), ['#c9973f', '#b8862f', '#d6a94c'], 1.3, 0.9, 8, 17);
    straw(Math.round(B / 2.0), ['#f3dc96', '#e8c76f', '#fae9b0'], 1.1, 0.85, 7, 14);
    // ataduras de soga (dos tiras onduladas que cruzan el alero)
    x.strokeStyle = 'rgba(95,62,22,.6)'; x.lineWidth = 1.6; x.lineCap = 'butt';
    [0.38, 0.72].forEach(f => {
      const yy0 = topY * (1 - f) + bottom * f;
      x.beginPath();
      for (let px = bx0; px <= bx1; px += 3) {
        const yy = yy0 + Math.sin(px * 0.35) * 0.9;
        if (px === bx0) x.moveTo(px, yy); else x.lineTo(px, yy);
      }
      x.stroke();
    });
    x.restore();

    // 3) cumbrera y costados: haz de paja con borde redondeado, y pelusas que asoman hacia afuera
    x.lineCap = 'round'; x.lineJoin = 'round';
    const bundle = (lw, col) => { x.beginPath(); outline(); x.lineWidth = lw; x.strokeStyle = col; x.stroke(); };
    bundle(6.2, 'rgba(110,72,24,.5)');
    bundle(4.2, '#e2bd62');
    bundle(1.4, 'rgba(255,242,190,.85)');
    x.lineWidth = 1.1;
    const edges = [[bx0, bottom, tx0, topY, -0.7071, -0.7071], [tx0, topY, tx1, topY, 0, -1], [tx1, topY, bx1, bottom, 0.7071, -0.7071]];
    edges.forEach(([ax, ay, bx_, by_, nx, ny]) => {
      const len = Math.hypot(bx_ - ax, by_ - ay);
      for (let i = 0; i < Math.round(len / 6); i++) {
        const t = Math.random(), px = ax + (bx_ - ax) * t, py = ay + (by_ - ay) * t, l = rand(2, 5) * sc;
        x.strokeStyle = Math.random() < 0.5 ? '#e8c76f' : '#c9973f';
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + nx * l + rand(-1.2, 1.2), py + ny * l); x.stroke();
      }
    });

    // 4) flecos: pajas sueltas que cuelgan de la base sobre la cara del cartel (largos irregulares)
    const cols = ['#e8c76f', '#d6a94c', '#c9973f', '#f3dc96'];
    for (let px = bx0 + 2; px <= bx1 - 2; px += rand(0.9, 1.6)) {
      const long = Math.random() < 0.18;
      const L = long ? rand(down * 0.6, down) : rand(2, down * 0.45);
      const dx = rand(-1.6, 1.6);
      x.lineWidth = 1.3;
      x.strokeStyle = 'rgba(70,40,0,.28)';                    // sombrita
      x.beginPath(); x.moveTo(px + 1, bottom - 1); x.lineTo(px + 1 + dx, bottom + L + 1.5); x.stroke();
      x.strokeStyle = cols[(Math.random() * cols.length) | 0];
      x.beginPath(); x.moveTo(px, bottom - 1); x.lineTo(px + dx, bottom + L); x.stroke();
    }
    return { c: cv, regions: [{ x0: tx0, span: Math.max(1, tx1 - tx0), topAt: () => h }], y0 };
  }

  /* ───── guirnalda de pino con muérdago (roof="pino") y marco de ramita (lights-style="pino") ─────
     Las agujas se dibujan UNA vez en un sprite; por cuadro solo se pintan las luces. */
  const PINE_PASSES = [
    { cols: ['#0a2f18', '#0e3b1f'], len: 1.0, w: 1.7 },      // fondo oscuro
    { cols: ['#155029', '#1c6433'], len: 0.95, w: 1.4 },     // medias
    { cols: ['#2b7d41', '#3c9350', '#5cab62'], len: 0.8, w: 1.1 }   // puntas claras
  ];
  // pts = puntos {x, y} separados ~1px a lo largo del recorrido; half = largo de las agujas
  function xmasPineRope(x, pts, half) {
    const n = pts.length;
    const dir = i => {
      const a = pts[Math.max(0, i - 2)], b = pts[Math.min(n - 1, i + 2)];
      return Math.atan2(b.y - a.y, b.x - a.x);
    };
    x.save();
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.save();                                              // alma de la rama, con sombra sobre el cartel
    x.shadowColor = 'rgba(40,0,0,.55)'; x.shadowBlur = half * 0.7; x.shadowOffsetY = half * 0.3;
    x.strokeStyle = '#0d361c'; x.lineWidth = half * 0.9;
    x.beginPath(); pts.forEach((p, i) => { if (i) x.lineTo(p.x, p.y); else x.moveTo(p.x, p.y); }); x.stroke();
    x.restore();
    PINE_PASSES.forEach((ps, k) => {
      const lw = ps.w * clamp(half / 11, 0.65, 1.1);
      for (let i = 0; i < n; i += rand(0.7, 1.5)) {
        const j = i | 0, p = pts[j], side = Math.random() < 0.5 ? -1 : 1;
        const a = dir(j) + side * rand(0.35, 1.25);        // agujas abiertas hacia adelante
        const l = half * ps.len * rand(0.65, 1.1), o = rand(-0.22, 0.22) * half;
        const sx = p.x, sy = p.y + o;
        x.strokeStyle = pick(ps.cols); x.lineWidth = lw;
        x.beginPath(); x.moveTo(sx, sy);
        x.quadraticCurveTo(sx + Math.cos(a) * l * 0.55, sy + Math.sin(a) * l * 0.55,
                           sx + Math.cos(a - side * 0.25) * l, sy + Math.sin(a - side * 0.25) * l);
        x.stroke();
      }
    });
    x.restore();
  }

  const xmasImgs = new Map();                              // una sola descarga por imagen
  function xmasImg(src, cb) {
    let im = xmasImgs.get(src);
    if (!im) { im = new Image(); im.src = src; xmasImgs.set(src, im); }
    if (im.complete && im.naturalWidth) cb(im);
    else im.addEventListener('load', () => cb(im), { once: true });
  }

  // imgs[0] = adorno del centro, imgs[1…] = los demás. onReady avisa cuando se sumó un adorno.
  function xmasPineSprite(W, up, down, dpr, imgs, onReady) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(W * dpr); cv.height = Math.ceil((up + down) * dpr);
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const small = up < 30, y0 = up, half = small ? 8.5 : 12;
    const x0 = small ? 9 : 14, x1 = W - x0;
    const nS = Math.max(2, 2 * Math.round(W / (small ? 260 : 380)));   // par: siempre hay un adorno en el centro
    const span = (x1 - x0) / nS, hi = small ? 5 : 8, sag = small ? 7 : 12;
    const yAt = px => { const u = ((px - x0) / span) % 1; return y0 - hi + 4 * sag * u * (1 - u); };
    const pts = [];
    for (let px = x0; px <= x1; px += 1) pts.push({ x: px, y: yAt(px) });
    xmasPineRope(x, pts, half);

    const knots = [];
    for (let i = 0; i <= nS; i++) knots.push({ x: x0 + i * span, y: y0 - hi, c: i === nS / 2, e: i === 0 ? -1 : i === nS ? 1 : 0 });

    // luces repartidas por la guirnalda, en zigzag para que se mezclen con las agujas
    const bulbs = [], m = Math.max(4, Math.round(span / (small ? 17 : 21)));
    for (let i = 0; i < nS; i++) for (let j = 1; j < m; j++) {
      const px = x0 + (i + j / m) * span;
      bulbs.push({ x: px, y: yAt(px) + (j % 2 ? -1 : 1) * half * rand(0.2, 0.5), ph: rand(0, TAU), sp: rand(1.8, 4) });
    }

    if (imgs.length) knots.forEach((k, i) => {
      xmasImg(k.c ? imgs[0] : imgs[1 + i % Math.max(1, imgs.length - 1)] || imgs[0], im => {
        const h = k.c ? (small ? 27 : 38) : (small ? 21 : 30), w = h * im.naturalWidth / im.naturalHeight;
        const cx = clamp(k.x, w / 2 + 1, W - w / 2 - 1);
        x.save();
        x.imageSmoothingQuality = 'high';
        x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 4 * dpr; x.shadowOffsetY = 1.5 * dpr;
        x.translate(cx, k.y + 1); x.rotate(k.c ? 0 : k.e ? k.e * 0.2 : (i % 2 ? 0.12 : -0.12));
        x.drawImage(im, -w / 2, -h / 2, w, h);
        x.restore();
        onReady();
      });
    });
    return { c: cv, regions: [{ x0, span: x1 - x0, topAt: () => hi + half * 0.6 }], y0, bulbs };
  }

  // ramita fina que sigue el marco de luces
  function xmasPineFrameSprite(W, H, w, dpr) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr);
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const pts = [], r = w.r, Q = Math.PI / 2, R = w.x + w.w, B = w.y + w.h;
    const line = (ax, ay, bx, by) => {
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i < n; i++) pts.push({ x: ax + (bx - ax) * i / n, y: ay + (by - ay) * i / n });
    };
    const arc = (cx, cy, a) => { const n = Math.round(r * Q); for (let i = 0; i < n; i++) pts.push({ x: cx + Math.cos(a + Q * i / n) * r, y: cy + Math.sin(a + Q * i / n) * r }); };
    line(w.x + r, w.y, R - r, w.y); arc(R - r, w.y + r, -Q);
    line(R, w.y + r, R, B - r);     arc(R - r, B - r, 0);
    line(R - r, B, w.x + r, B);     arc(w.x + r, B - r, Q);
    line(w.x, B - r, w.x, w.y + r); arc(w.x + r, w.y + r, 2 * Q);
    xmasPineRope(x, pts, 5.5);
    return cv;
  }

  // luces blancas que titilan cada una a su ritmo
  function xmasDrawTwinkle(c, bulbs, dpr) {
    const gl = xmasGlow(dpr);
    c.fillStyle = 'rgba(255,248,226,.75)';
    c.beginPath();
    for (let i = 0; i < bulbs.length; i++) { const b = bulbs[i]; c.moveTo(b.x + 1.7, b.y); c.arc(b.x, b.y, 1.7, 0, TAU); }
    c.fill();
    for (let i = 0; i < bulbs.length; i++) {
      const b = bulbs[i], a = Math.pow(0.5 + 0.5 * Math.sin(xmasT * b.sp + b.ph), 1.6);
      if (a < 0.06) continue;
      c.globalAlpha = a;
      c.drawImage(gl, b.x - 11, b.y - 11, 22, 22);
    }
    c.globalAlpha = 1;
  }

  /* ───── medidas / sprites (al montar y cada vez que cambia el tamaño) ───── */
  function xmasResize(st) {
    const sec = st.section, host = st.host;
    const W = sec.offsetWidth, H = sec.offsetHeight;
    if (!W || !H) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const h2w = st.h2 ? st.h2.offsetWidth : 0;
    const key = W + 'x' + H + 'x' + h2w + 'x' + dpr + (st.snowOn ? 's' + st.roof + st.snowStyle + (st.roof === 'paja' ? st.roofFrac.toFixed(2) : '') : 'n');

    const small = W < 520 || H < 80;
    const pino = st.roof === 'pino';
    const up = pino ? (small ? 24 : 34) : small ? 18 : 26, down = pino ? (small ? 18 : 26) : small ? 8 : 12;

    // nieve: canvas a nivel del host, apoyado sobre el borde superior del cartel
    // (la posición se actualiza siempre; es barato)
    if (st.snowOn && st.cap) {
      const hr = host.getBoundingClientRect(), sr = sec.getBoundingClientRect();
      st.cap.style.left = (sr.left - hr.left) + 'px';
      st.cap.style.top = (sr.top - hr.top - up) + 'px';
    }

    if (st.key === key) return;          // mismo tamaño: no se vuelve a sortear nada (la nieve no "salta")
    st.key = key;
    st.W = W; st.H = H; st.dpr = dpr;
    st.snowDown = st.snowOn ? down : 0;

    // interior: estrellas + luces + bastones flotantes
    st.canvas.width = Math.round(W * dpr);
    st.canvas.height = Math.round(H * dpr);
    st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = clamp(Math.round(W * H / 2600), 8, 34);
    st.stars = [];
    for (let i = 0; i < n; i++) st.stars.push(xmasNewStar(st, true));

    xmasBuildLights(st);

    // bastones chicos que flotan en el sitio libre a cada lado del título
    // (no se arman si el título usa sus propios PNG: ver _canesWanted)
    st.canes = [];
    st.cane = null;
    const caneH = clamp(H * 0.5, 24, 40);
    if (st.canesOn) st.cane = xmasCaneSprite(caneH, dpr);
    const free = (W - h2w) / 2;
    const hook = st.cane ? st.cane.hook : 0;
    const per = !st.canesOn ? 0 : free - 16 >= hook * 2.6 ? 2 : free - 16 >= hook + 4 ? 1 : 0;   // por lado
    [-1, 1].forEach(side => {
      const zl = side < 0 ? 8 : W - free + 8;
      const zr = side < 0 ? free - 8 : W - 8;
      for (let k = 0; k < per; k++) {
        const slot = (zr - zl) / per;
        st.canes.push({
          x: zl + slot * (k + 0.5) + rand(-0.12, 0.12) * slot,
          y: H / 2 + rand(-0.1, 0.1) * H,
          ax: rand(3, 6), ay: rand(3.5, 6.5),          // amplitud del vaivén (px)
          sx: rand(0.35, 0.7), sy: rand(0.5, 0.9),     // velocidades
          rot0: rand(-0.5, 0.5), ra: rand(0.12, 0.3), sr: rand(0.4, 0.8),
          ph: rand(0, TAU), flip: Math.random() < 0.5 ? 1 : -1
        });
      }
    });

    st.snow = null;
    st.glints = [];
    if (st.snowOn && st.cap) {
      st.capH = up + down;
      st.capUp = up;
      st.cap.style.width = W + 'px';
      st.cap.style.height = st.capH + 'px';
      st.cap.width = Math.round(W * dpr);
      st.cap.height = Math.round(st.capH * dpr);
      st.capCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.snow = pino ? xmasPineSprite(W, up, down, dpr, st.pineImgs, () => { if (st.still || xmasReduce()) xmasDraw(st, 0); })
        : st.roof === 'paja' ? xmasRoofSprite(W, up, down, dpr, st.roofFrac) : xmasSnowSprite(W, up, down, dpr, st.snowStyle);
      const ng = clamp(Math.round(W / 150), 3, 9);
      for (let i = 0; i < ng; i++) {
        const rg = st.snow.regions[(Math.random() * st.snow.regions.length) | 0];
        const t = rand(0.06, 0.94);
        st.glints.push({
          x: rg.x0 + t * rg.span,
          y: st.snow.y0 - rg.topAt(t) * rand(0.25, 0.9),
          r: rand(1.5, 2.8), s: rand(0.8, 2.0), p: rand(0, TAU)
        });
      }
    }
    xmasDraw(st, 0);
  }

  /* ───── un cuadro ───── */
  function xmasDraw(st, dt) {
    if (!st.W) return;
    const c = st.ctx, W = st.W, H = st.H;
    c.clearRect(0, 0, W, H);

    // estrellas chispeando: nacen, brillan y se apagan; después reaparecen en otro lugar
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < st.stars.length; i++) {
      let s = st.stars[i];
      s.life += s.speed * dt;
      if (s.life >= 1) s = st.stars[i] = xmasNewStar(st, false);
      const a = Math.pow(Math.sin(Math.PI * s.life), 2);
      if (a < 0.03) continue;
      if (s.kind === 'spark') xmasSpark(c, s.x, s.y, s.r * (0.6 + 0.4 * a), a * 0.95, s.col);
      else if (s.kind === 'star') xmasStar5(c, s.x, s.y, s.r * (0.7 + 0.3 * a), s.rot, a * 0.95, s.col);
      else { c.fillStyle = 'rgba(' + s.col + ',' + (a * 0.8).toFixed(3) + ')'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, TAU); c.fill(); }
    }
    c.globalCompositeOperation = 'source-over';

    // guirnalda de luces blancas titilando
    if (st.garland) xmasDrawGarland(c, st.garland, st.dpr);

    // bastones de caramelo: flotan con vaivén y giro suave (detrás del título)
    for (let i = 0; i < st.canes.length; i++) {
      const b = st.canes[i], sp = st.cane;
      const px = b.x + Math.sin(xmasT * b.sx + b.ph) * b.ax;
      const py = b.y + Math.cos(xmasT * b.sy + b.ph * 1.3) * b.ay;
      const rot = b.rot0 + Math.sin(xmasT * b.sr + b.ph) * b.ra;
      c.save(); c.translate(px, py); c.rotate(rot); c.scale(b.flip, 1);
      c.drawImage(sp.c, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
      c.restore();
    }

    // nieve + destellos dorados sobre ella (solo si la nieve está activada)
    if (st.snowOn && st.cap && st.snow) {
      const k = st.capCtx;
      k.clearRect(0, 0, W, st.capH);
      k.drawImage(st.snow.c, 0, 0, W, st.capH);
      for (let i = 0; i < st.glints.length; i++) {
        const g = st.glints[i];
        const a = Math.pow(Math.max(0, Math.sin(xmasT * g.s + g.p)), 6);
        if (a > 0.05) xmasSpark(k, g.x, g.y, g.r, a * 0.9, st.roof !== 'nieve' ? '255,246,215' : '255,200,80');
      }
      if (st.snow.bulbs && st.lights) xmasDrawTwinkle(k, st.snow.bulbs, st.dpr);
      if (st.garland && st.roof !== 'pino') {             // la nieve se ilumina donde cubre las bombillas
        const gl = st.garland, wm = xmasWarm(st.dpr), lim = st.snowDown + 4, dy = gl.shape === 'hang' ? 5.5 : 0;
        k.globalCompositeOperation = 'source-atop';
        for (let i = 0; i < gl.bulbs.length; i++) {
          const b = gl.bulbs[i];
          if (b.y > lim) continue;
          const a = xmasBulbAlpha(gl, b);
          if (a < 0.1) continue;
          k.globalAlpha = a * 0.6;
          k.drawImage(wm, b.x - 13, b.y + dy + st.capUp - 13, 26, 26);
        }
        k.globalAlpha = 1;
        k.globalCompositeOperation = 'source-over';
      }
    }
  }

  class SectionTitle extends HTMLElement {
    static get observedAttributes() {
      return ['text', 'icon', 'icon-type', 'icon-mobile', 'effect',
              'img', 'img-alt', 'img-max-height', 'img-max-width', 'img-max-height-mobile',
              'img-mobile', 'img-effect', 'img-trigger', 'img-idle', 'img-class', 'img-play-class', 'lights', 'lights-style', 'snow', 'snow-style', 'roof', 'roof-width', 'pine-img', 'canes',
              'png-src', 'png-count', 'png-size', 'png-width', 'png-height', 'png-effect', 'png-speed',
              'svg-shape', 'svg-color', 'svg-count', 'svg-size',
              'glow-color', 'rays-color', 'rays-count',
              'text-glow-color', 'text-glow-accent',
              'shadow', 'extra-style', 'id', 'theme', 'lite'];
    }

    connectedCallback()    { this._rafs = []; this._ros = []; this._render(); }
    disconnectedCallback() { this._stopAll(); if (offIO) offIO.unobserve(this); }
    attributeChangedCallback() { if (this.isConnected) this._render(); }

    _stopAll() {
      this._stopXmas();
      if (this._rafs) for (const id of this._rafs) cancelAnimationFrame(id);
      if (this._ros)  for (const ro of this._ros)  ro.disconnect();
      this._rafs = []; this._ros = [];
    }

    /* ───── VERSIÓN LIVIANA ─────
       lite="on"|"off" en el título manda; si no está, <html data-st-animados="N"> deja animados
       solo los N primeros títulos de la página. Sin ninguno de los dos, todo se anima como siempre. */
    _liteWanted() {
      if (this.hasAttribute('lite')) {
        return !['off', 'no', 'false', '0'].includes(this.getAttribute('lite').trim().toLowerCase());
      }
      const n = parseInt(document.documentElement.getAttribute('data-st-animados'), 10);
      if (!isFinite(n)) return false;
      return Array.prototype.indexOf.call(document.querySelectorAll('section-title'), this) >= n;
    }

    _get(k, fb) { return this.hasAttribute(k) ? this.getAttribute(k) : fb; }

    /* ───── TEMAS ─────
       Prioridad: atributo theme del elemento  >  <html data-st-theme>  >
       (<html class="tema-navidad"> → "navidad")  >  "classic" (look original). */
    _resolveTheme() {
      const own = this.getAttribute('theme');
      if (own) return own;
      const de = document.documentElement;
      return de.getAttribute('data-st-theme')
          || (de.classList.contains('tema-navidad') ? 'navidad' : 'classic');
    }

    _applyTheme() {
      const sec = this._section;
      if (!sec || !this.isConnected) return;
      const t = this._resolveTheme();
      sec.classList.toggle('st-3d', t === '3d' || t === 'navidad');
      sec.classList.toggle('st-xmas', t === 'navidad');
      if (t === 'navidad') { this._startXmas(sec); this._syncOptions(); } else this._stopXmas();
    }

    /* ───── NAVIDAD: estrellas chispeando + bastones (canvas dentro del cartel)
       y nieve amontonada sobre el borde superior (canvas fuera, a nivel del host) ───── */
    _startXmas(section) {
      if (this._xmas && this._xmas.section === section) return;
      this._stopXmas();

      const inner = document.createElement('div');
      inner.className = 'st-xmas-inner';
      const canvas = document.createElement('canvas');
      inner.appendChild(canvas);
      section.insertBefore(inner, section.firstChild);

      this.classList.add('st-xmas-host');

      const st = {
        host: this, section, h2: section.querySelector('.md3-headline'),
        inner, canvas, ctx: canvas.getContext('2d'),
        cap: null, capCtx: null, roof: this._roofKind(), roofFrac: this._roofWidth(), pineImgs: this._pineImgs(), snowOn: this._roofKind() !== 'none', snowStyle: this._snowStyle(), snowDown: 0, snow: null,
        canesOn: this._canesWanted(),
        visible: true, still: !!this._lite, W: 0, H: 0, stars: [], glints: [],
        lights: this._lightsWanted(), lightsStyle: this._lightsStyle(), garland: null
      };
      if (st.snowOn) this._addSnowCanvas(st);
      this._xmas = st;
      const boot = () => {
        xmasResize(st);
        if ('ResizeObserver' in window) {
          st.ro = new ResizeObserver(() => xmasResize(st));
          st.ro.observe(section);
          if (st.h2) st.ro.observe(st.h2);
        }
      };
      if (st.still) {                          // liviano: un solo dibujo, recién cuando el título está por verse
        if ('IntersectionObserver' in window) {
          st.bootIO = new IntersectionObserver(es => {
            if (!es.some(e => e.isIntersecting)) return;
            st.bootIO.disconnect(); st.bootIO = null;
            boot();
          }, { rootMargin: '600px 0px' });
          st.bootIO.observe(section);
        } else boot();
        return;
      }
      boot();
      XMAS.add(st);
      if (xmasIO) xmasIO.observe(this);
      if (xmasReduce()) xmasDraw(st, 0); else xmasEnsureLoop();
    }

    /* ───── IMAGEN DESPUÉS DEL TÍTULO ─────
       Equivale a  <div class="zig-wrap" onclick="toggleZig(event)"><img class="zig-target">  :
         · img-idle="float"   → la imagen flota siempre (como .zig-target con gioFloat)
         · img-effect="zigzag"→ al tocar/clic corre UNA pasada y vuelve al reposo; si se toca de
           nuevo en pleno efecto se reinicia (igual que toggleZig: quitar clase, reflow, agregar clase,
           quitarla en animationend)
       Un solo "click" cubre mouse, toque y teclado (sin ontouchstart: no se dispara dos veces).
       Para reutilizar tu CSS propio: img-class="zig-target" img-play-class="zigzag". */
    _buildImage(h2) {
      const src = this._get('img', '');
      if (!src) return;

      const KNOWN = ['none', 'zigzag', 'point', 'wiggle', 'float', 'bounce', 'pulse'];
      let fx = (this._get('img-effect', 'none') || 'none').trim();
      if (fx === 'zig') fx = 'zigzag';                        // alias
      if (!KNOWN.includes(fx)) fx = 'none';

      const customPlay = (this._get('img-play-class', '') || '').trim();   // clase propia para el efecto
      const hasEffect = fx !== 'none' || !!customPlay;
      const trigRaw = (this._get('img-trigger', hasEffect ? 'click' : 'none') || 'click').trim();
      const trigger = !hasEffect ? 'none' : (['click', 'hover', 'auto'].includes(trigRaw) ? trigRaw : 'click');
      const idle = (this._get('img-idle', 'none') || 'none').trim() === 'float' ? 'float' : 'none';

      const wrap = document.createElement('span');
      wrap.className = 'st-img-wrap' + (this._get('img-mobile', 'on') === 'off' ? ' st-img-hide-mobile' : '');
      wrap.dataset.fx = fx;
      wrap.dataset.trigger = trigger;
      wrap.dataset.idle = idle;
      wrap.style.setProperty('--st-img-mw', this._get('img-max-width', '180px'));
      wrap.style.setProperty('--st-img-mh', this._get('img-max-height', '80px'));
      wrap.style.setProperty('--st-img-mhm', this._get('img-max-height-mobile', '56px'));

      const img = document.createElement('img');
      img.className = 'st-img' + ((this._get('img-class', '') || '').trim() ? ' ' + this._get('img-class', '').trim() : '');
      img.src = src;
      img.alt = this._get('img-alt', '');
      img.draggable = false;
      img.decoding = 'async';
      img.loading = 'lazy';
      wrap.appendChild(img);

      if (trigger === 'click') {
        const playClass = customPlay || 'st-play';
        const play = () => {
          img.classList.remove(playClass);      // reinicia la animación si ya estaba corriendo
          void img.offsetWidth;                 // fuerza reflow
          img.classList.add(playClass);
        };
        img.addEventListener('animationend', e => {
          if (e.target === img && img.classList.contains(playClass)) img.classList.remove(playClass);
        });
        wrap.setAttribute('role', 'button');
        wrap.setAttribute('tabindex', '0');
        wrap.addEventListener('click', play);
        wrap.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); }
        });
      }
      h2.appendChild(wrap);
    }

    /* ───── INTERRUPTORES (por título y globales) ─────
       NIEVE   snow="on"|"off" en el título manda; si no está, <html class="sin-nieve-titulos">
               la apaga en todos. Por defecto está encendida.
       LUCES   lights="on"|"off" manda; si no está, rige <html class="luces-titulos">.
               También se acepta lights="americano"|"festones" (enciende y fija el estilo).
       ESTILO  lights-style="americano"|"festones" manda; si no está, <html class="luces-festones">
               da festones y, sin esa clase, el estilo es americano (cable recto).
               Sinónimos: festones = swag/curvas/guirnalda · americano = american/recto/line.
       Todo esto solo se dibuja con el tema Navidad activo. */
    /* QUÉ VA SOBRE EL CARTEL ("techo")
       roof="nieve" | "paja" | "pino" | "none" en el título manda (sinónimos: paja = techo/pesebre/thatch · none = off/no).
       Si no está: snow-style="paja" también vale; luego <html class="techo-paja-titulos"> pone paja en todos;
       luego snow="off" o <html class="sin-nieve-titulos"> la apagan; y por defecto hay nieve. */
    _roofKind() {
      const n = v => (v || '').trim().toLowerCase();
      const r = n(this.getAttribute('roof'));
      if (['paja', 'techo', 'pesebre', 'thatch', 'straw'].includes(r)) return 'paja';
      if (['pino', 'guirnalda', 'muerdago', 'muérdago', 'pine', 'garland'].includes(r)) return 'pino';
      if (['nieve', 'snow'].includes(r)) return 'nieve';
      if (['none', 'off', 'no', 'ninguno', 'false', '0'].includes(r)) return 'none';
      if (['paja', 'techo', 'pesebre', 'thatch'].includes(n(this.getAttribute('snow-style')))) return 'paja';
      const sn = n(this.getAttribute('snow'));
      if (['off', 'no', 'false', '0'].includes(sn)) return 'none';
      if (['on', 'si', 'sí', 'true', '1'].includes(sn)) return 'nieve';
      const cl = document.documentElement.classList;
      if (cl.contains('techo-paja-titulos')) return 'paja';
      return cl.contains('sin-nieve-titulos') ? 'none' : 'nieve';
    }
    // ancho del techo de paja como fracción del cartel: roof-width="33%" (por defecto 1/3); acepta "40%", "0.4" o "40"
    _roofWidth() {
      const raw = (this.getAttribute('roof-width') || '').trim();
      let v = parseFloat(raw);
      if (!isFinite(v)) return 1 / 3;
      if (raw.includes('%') || v > 1) v = v / 100;
      return clamp(v, 0.15, 1);
    }
    // imágenes del muérdago de la guirnalda: la primera va al centro, las demás se reparten
    _pineImgs() {
      const v = (this.getAttribute('pine-img') || './navidad/mistle.png, ./navidad/mistletoe.png').trim();
      return ['none', 'off', 'no'].includes(v.toLowerCase()) ? [] : v.split(',').map(t => t.trim()).filter(Boolean);
    }
    _snowWanted() {
      const a = (this.getAttribute('snow') || '').trim().toLowerCase();
      if (a === 'off' || a === 'no' || a === 'false' || a === '0') return false;
      if (a === 'on' || a === 'si' || a === 'sí' || a === 'true' || a === '1') return true;
      return !document.documentElement.classList.contains('sin-nieve-titulos');
    }
    /* BASTONES del canvas: por defecto se dibujan. No se dibujan si usás tus propios PNG, es decir,
       cuando hay png-src (los PNG flotan en lugar de los dibujados).
       canes="on"|"off" fuerza una u otra cosa (con "on" se dibujan los dos). */
    /* PNG FLOTANTES: de dónde salen las imágenes.
       1) png-src del propio título (manda siempre)
       2) si no tiene: la lista global window.TEMA_NAVIDAD.png ('a.png, b.png' o un array), usada por los
          títulos con effect="floating-png" o por TODOS si el <html> tiene la clase flotantes-titulos.
       Los valores por defecto de cantidad, movimiento, tamaño y velocidad también pueden venir de
       window.TEMA_NAVIDAD (pngCount, pngEffect, pngWidth, pngSpeed); el atributo del título gana. */
    _pngSrc() {
      const own = (this.getAttribute('png-src') || '').trim();
      if (own) return own;
      const g = TN().png;
      const list = (Array.isArray(g) ? g.join(',') : (g ? String(g) : '')).trim();
      if (!list) return '';
      const eff = (this.getAttribute('effect') || '').split(/\s+/);
      return (eff.includes('floating-png') || document.documentElement.classList.contains('flotantes-titulos')) ? list : '';
    }
    _canesWanted() {
      const a = (this.getAttribute('canes') || '').trim().toLowerCase();
      if (a === 'off' || a === 'no' || a === 'false' || a === '0') return false;
      if (a === 'on' || a === 'si' || a === 'sí' || a === 'true' || a === '1') return true;
      return !this._pngSrc();
    }
    /* ESTILO DE NIEVE  snow-style="manto" (por defecto: todo el borde, con goterones)
                       · "esquina" / "esquina-der" (montón en la esquina derecha) · "esquina-izq" · "esquinas" (las dos) */
    _snowStyle() {
      const v = (this.getAttribute('snow-style') || '').trim().toLowerCase();
      if (['esquina', 'esquina-der', 'derecha', 'corner', 'corner-right'].includes(v)) return 'der';
      if (['esquina-izq', 'izquierda', 'corner-left'].includes(v)) return 'izq';
      if (['esquinas', 'ambas', 'corners'].includes(v)) return 'ambas';
      return 'manto';
    }
    _styleOf(v) {
      v = (v || '').trim().toLowerCase();
      if (['festones', 'feston', 'festón', 'swag', 'curvas', 'guirnalda', 'garland'].includes(v)) return 'festones';
      if (['americano', 'americanas', 'american', 'recto', 'line', 'linea', 'línea'].includes(v)) return 'americano';
      if (['led', 'sin-cable', 'sincable', 'sin cable', 'puntos', 'dots', 'americano-led', 'led-sin-cable'].includes(v)) return 'led';
      if (['pino', 'rama', 'ramita', 'pine'].includes(v)) return 'pino';
      return null;
    }
    _lightsWanted() {
      const a = (this.getAttribute('lights') || '').trim().toLowerCase();
      if (a === 'off' || a === 'no' || a === 'false' || a === '0') return false;
      if (a === 'on' || a === 'si' || a === 'sí' || a === 'true' || a === '1' || this._styleOf(a)) return true;
      return document.documentElement.classList.contains('luces-titulos');
    }
    _lightsStyle() {
      const cl = document.documentElement.classList;
      return this._styleOf(this.getAttribute('lights-style'))
          || this._styleOf(this.getAttribute('lights'))
          || (cl.contains('luces-titulos-led') || cl.contains('luces-led') ? 'led'
              : cl.contains('luces-festones') ? 'festones' : 'americano');
    }

    _addSnowCanvas(st) {
      const cap = document.createElement('canvas');
      cap.className = 'st-snow-cap';
      cap.setAttribute('aria-hidden', 'true');
      this.appendChild(cap);
      st.cap = cap;
      st.capCtx = cap.getContext('2d');
    }
    _removeSnowCanvas(st) {
      if (st.cap && st.cap.parentNode) st.cap.parentNode.removeChild(st.cap);
      st.cap = null; st.capCtx = null; st.snow = null; st.glints = [];
    }

    // Aplica en vivo los cambios de nieve / luces / estilo sin reconstruir el título
    _syncOptions() {
      const st = this._xmas;
      if (!st) return;
      const roof = this._roofKind(), sstyle = this._snowStyle(), snow = roof !== 'none';
      if (roof !== st.roof || sstyle !== st.snowStyle) {
        const hadCap = !!st.cap;
        st.roof = roof;
        st.snowOn = snow;
        st.snowStyle = sstyle;
        if (snow && !hadCap) this._addSnowCanvas(st);
        else if (!snow && hadCap) this._removeSnowCanvas(st);
        st.key = null;                       // fuerza rehacer medidas, luces (dependen de la nieve) y sprites
        xmasResize(st);
        return;
      }
      const want = this._lightsWanted(), style = this._lightsStyle();
      if (want === st.lights && style === st.lightsStyle) return;
      st.lights = want;
      st.lightsStyle = style;
      xmasBuildLights(st);
      if (st.still || xmasReduce()) xmasDraw(st, 0);
    }

    _stopXmas() {
      const st = this._xmas;
      if (!st) return;
      XMAS.delete(st);
      if (xmasIO) xmasIO.unobserve(this);
      if (st.ro) st.ro.disconnect();
      if (st.bootIO) st.bootIO.disconnect();
      if (st.inner.parentNode) st.inner.parentNode.removeChild(st.inner);
      if (st.cap && st.cap.parentNode) st.cap.parentNode.removeChild(st.cap);
      this.classList.remove('st-xmas-host');
      this._xmas = null;
      xmasMaybeStopLoop();
    }

    _detectIconType(icon) {
      if (!icon) return 'none';
      const t = this._get('icon-type', 'auto');
      if (t !== 'auto') return t;
      if (/^[a-z][a-z0-9_]*$/.test(icon)) return 'material';
      if (/^fa-/.test(icon) || /^fas?\s/.test(icon)) return 'fa';
      return 'emoji';
    }

    _render() {
      this._stopAll();
      const lite = this._lite = this._liteWanted();
      this.classList.toggle('st-lite', lite);
      if (offIO && !lite) offIO.observe(this);
      else if (offIO) { offIO.unobserve(this); this.classList.remove('st-off'); }

      const text       = this._get('text', '');
      const icon       = this._get('icon', '');
      const iconType   = this._detectIconType(icon);
      const effectRaw  = this._get('effect', 'none');
      const shadow     = this._get('shadow', '');
      const extraStyle = this._get('extra-style', '');
      const idAttr     = this._get('id', '');

      let effects = effectRaw.split(/\s+/).map(s => s.trim()).filter(Boolean)
                               .filter(e => ALL_EFFECTS.includes(e));
      // png-src por sí solo ya activa floating-png (no hace falta escribirlo en effect)
      if (this._pngSrc() && !effects.includes('floating-png')) effects.push('floating-png');
      // liviano: solo quedan los PNG/SVG (quietos) y el resplandor del texto
      if (lite) effects = effects.filter(e => ['floating-png', 'floating-svg', 'text-glow'].includes(e));
      if (effects.includes('gala') && !effects.includes('comets')) effects.push('comets');   // gala trae sus estrellas fugaces
      const hasEffect = (e) => effects.includes(e);
      const anyEffect = effects.length > 0;

      this.innerHTML = '';

      const section = document.createElement('section');
      section.className = 'section-header' + (shadow === 'lg' ? ' shadow-lg' : '') + (hasEffect('gala') ? ' st-gala' : '');
      if (idAttr) section.id = idAttr;
      section.style.cssText = `position: relative; ${extraStyle}`;


      let fxLayer = null;
      if (anyEffect) {
        fxLayer = document.createElement('div');
        fxLayer.className = 'st-fx-layer';
        section.appendChild(fxLayer);
      }

      // título
      const h2 = document.createElement('h2');
      h2.className = 'md3-headline';
      h2.style.color = 'white';

      // text-glow: resplandor color sobre el texto + ícono (recupera el look
      // azulado original de AVISOS). Parametrizable via text-glow-color
      // (color principal del halo) y text-glow-accent (línea inferior dorada).
      if (hasEffect('text-glow')) {
        const glowColor  = this._get('text-glow-color',  '#00e5ff');
        const accentColor= this._get('text-glow-accent', '#ffd700');
        const textShadow = `0 2px 8px rgba(0,0,0,0.65),`
                         + ` 0 4px 16px rgba(255,255,255,0.5),`
                         + ` 0 1px 0 ${accentColor},`
                         + ` 0 0 24px ${glowColor}`;
        h2.style.textShadow    = textShadow;
        h2.style.fontWeight    = '700';
        h2.style.letterSpacing = '1.5px';
        h2.dataset.textGlowColor  = glowColor;
        h2.dataset.textGlowAccent = accentColor;
      }

      const iconMobile  = this._get('icon-mobile', 'on');
      const hideOnMobile = iconMobile === 'off';

      // Contenedor del ícono ("chip"): invisible en el tema clásico y medallón en el 3D.
      // Un ícono vacío (" ") no genera chip y se comporta como siempre.
      let iconHost = h2;
      if (icon && icon.trim()) {
        iconHost = document.createElement('span');
        iconHost.className = 'st-icon-chip' + (hideOnMobile ? ' st-icon-hide-mobile' : '');
        h2.appendChild(iconHost);
      }

      if (icon) {
        if (iconType === 'material') {
          const i = document.createElement('i');
          i.className = 'material-icons align-middle';
          if (hideOnMobile) i.classList.add('st-icon-hide-mobile');
          i.style.cssText = 'font-size: 1.4em; vertical-align: middle; margin-right: 0.3em;';
          i.textContent = icon;
          if (hasEffect('text-glow')) {
            i.style.color = '#fff';
            i.style.textShadow = `0 0 12px #fff, 0 0 24px ${h2.dataset.textGlowColor}`;
          }
          iconHost.appendChild(i);
        } else if (iconType === 'fa') {
          const i = document.createElement('i');
          i.className = icon.startsWith('fa-') ? `fas ${icon}` : icon;
          if (hideOnMobile) i.classList.add('st-icon-hide-mobile');
          i.style.cssText = 'margin-right: 0.4em;';
          if (hasEffect('text-glow')) {
            i.style.color = '#fff';
            i.style.textShadow = `0 0 12px #fff, 0 0 24px ${h2.dataset.textGlowColor}`;
          }
          iconHost.appendChild(i);
        } else {
          // emoji o texto: envolvemos en span para poder ocultarlo en mobile
          if (hideOnMobile) {
            const sp = document.createElement('span');
            sp.className = 'st-icon-hide-mobile';
            sp.textContent = icon + ' ';
            iconHost.appendChild(sp);
          } else {
            iconHost.appendChild(document.createTextNode(icon + ' '));
          }
        }
      }
      if (hasEffect('gala')) {
        const sp = document.createElement('span');
        sp.className = 'st-gala-txt';
        sp.dataset.t = text;
        sp.textContent = text;
        h2.appendChild(sp);
      } else h2.appendChild(document.createTextNode(text));
      this._buildImage(h2);
      section.appendChild(h2);

      this.appendChild(section);
      this._section = section;
      this._applyTheme();

      // ── efectos DOM ── (no necesitan medidas)
      if (hasEffect('gala')) {
        for (const c of ['st-gala-haz', 'st-gala-haz', 'st-gala-borde']) {
          const d = document.createElement('div');
          d.className = c;
          fxLayer.appendChild(d);
        }
      }
      if (hasEffect('aurora'))       this._startAurora(fxLayer);
      if (hasEffect('glow-pulse'))   this._startGlowPulse(fxLayer);
      if (hasEffect('floating-png')) this._startFloatingPng(fxLayer);
      if (hasEffect('floating-svg')) this._startFloatingSvg(fxLayer);

      // ── efectos canvas ──
      // Antes usábamos requestAnimationFrame para esperar el primer layout, pero
      // rAF no se dispara en tabs en background ni en algunos contextos
      // headless, lo que dejaba el canvas sin crear. La sección ya está en el
      // DOM por appendChild, así que offsetWidth fuerza el layout sync y
      // podemos arrancar el canvas directo.
      const canvasFx = effects.filter(e => CANVAS_EFFECTS.includes(e));
      if (canvasFx.length) {
        this._startCanvasFx(fxLayer, section, canvasFx);
      }
    }

    /* ═══════════════════════════════════════════════════════════════
       EFECTOS CANVAS (stars, bubbles, confetti, snow, rays)
       Comparten un solo canvas + un solo loop.
       ═══════════════════════════════════════════════════════════════ */
    _startCanvasFx(fxLayer, container, canvasFx) {
      if (!fxLayer) return;
      const canvas = document.createElement('canvas');
      fxLayer.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let W = 0, H = 0;

      const resize = () => {
        W = container.offsetWidth;
        H = container.offsetHeight;
        canvas.width  = Math.max(1, W * dpr);
        canvas.height = Math.max(1, H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();

      const FACTORIES = {
        stars: () => ({
          type: 'stars',
          x: rand(0, W), y: rand(0, H * 0.7) + 10,
          r: rand(W < 600 ? 0.5 : 0.8, W < 600 ? 1.0 : 1.5),
          twinkle: rand(0, Math.PI * 2),
          color: pick(PARTICLE_COLORS),
          z: rand(0.7, W < 600 ? 1.9 : 2.4),
        }),
        bubbles: () => ({
          type: 'bubbles',
          x: rand(0, W), y: H + rand(5, 30),
          r: rand(3, 9),
          vy: -rand(0.3, 0.9), vx: rand(-0.4, 0.4),
          color: pick(PARTICLE_COLORS),
        }),
        'popping-bubbles': () => ({
          type: 'popping-bubbles',
          x: rand(0, W), y: H + rand(5, 30),
          r: rand(4, 11),
          vy: -rand(0.4, 1.0), vx: rand(-0.4, 0.4),
          color: pick(PARTICLE_COLORS),
          // estado: 0 = subiendo, 1 = explotando, 2 = muerta
          phase: 0,
          popAt: rand(H * 0.15, H * 0.55),   // altura donde explota
          popProgress: 0,
        }),
        'fairy-dust': () => ({
          type: 'fairy-dust',
          x: rand(W * 0.05, W * 0.95),
          y: rand(H * 0.1, H * 0.85),
          r: rand(2.5, 5.5),
          life: 0,
          lifeSpeed: rand(0.006, 0.014),  // qué tan rápido completa el ciclo nacer-brillar-explotar
          rot: rand(0, Math.PI),
          color: pick(FAIRY_COLORS),
          dustEmitted: false,
        }),
        confetti: () => ({
          type: 'confetti',
          x: rand(0, W), y: -rand(5, 30),
          r: rand(3, 6),
          vy: rand(0.6, 2), vx: rand(-1.2, 1.2),
          rot: rand(0, Math.PI * 2), rotV: rand(-0.12, 0.12),
          color: pick(PARTICLE_COLORS),
        }),
        snow: () => ({
          type: 'snow',
          x: rand(0, W), y: -rand(5, 30),
          r: rand(1.2, 3.2),
          vy: rand(0.3, 0.9), vx: rand(-0.3, 0.3),
          sway: rand(0, Math.PI * 2),
          color: '#fff',
        }),
      };

      const COUNTS = {
        stars:             () => W < 600 ? 14 : W < 900 ? 24 : 36,
        bubbles:           () => W < 600 ? 8  : 14,
        'popping-bubbles': () => W < 600 ? 6  : 12,
        confetti:          () => W < 600 ? 16 : 28,
        snow:              () => W < 600 ? 12 : 22,
        'fairy-dust':      () => W < 600 ? 5  : 10,
      };

      const sparks = [];
      const fairyDust = []; // estela del efecto fairy-dust

      const DRAWERS = {
        stars: (p) => {
          ctx.save();
          ctx.globalAlpha = 0.7 + 0.3 * Math.sin(p.twinkle);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * p.z, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 12 * p.z;
          ctx.fill();
          ctx.restore();
          p.twinkle += 0.04 + Math.random() * 0.01;
          if (Math.random() < 0.01) {
            sparks.push({
              x: p.x, y: p.y,
              vx: (Math.random() - 0.5) * 2.2,
              vy: -Math.random() * 2.2 - 0.5,
              alpha: 1, r: Math.random() * 1.5 + 0.7,
              color: pick(PARTICLE_COLORS),
            });
          }
        },
        bubbles: (p) => {
          ctx.save();
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
          p.y += p.vy; p.x += p.vx;
          if (p.y + p.r < 0) Object.assign(p, FACTORIES.bubbles());
        },
        'popping-bubbles': (p) => {
          if (p.phase === 0) {
            // Fase 1: subiendo como burbuja normal
            ctx.save();
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1.8;
            ctx.stroke();
            // brillo interior leve
            ctx.globalAlpha = 0.18;
            ctx.fillStyle = p.color;
            ctx.fill();
            // reflejo blanco arriba-izquierda
            ctx.globalAlpha = 0.7;
            ctx.beginPath();
            ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.22, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.restore();
            p.y += p.vy; p.x += p.vx;
            if (p.y <= p.popAt) p.phase = 1;
            if (p.y + p.r < 0) Object.assign(p, FACTORIES['popping-bubbles']());
          } else if (p.phase === 1) {
            // Fase 2: EXPLOSIÓN — anillo que se expande y pierde alpha + chispas
            p.popProgress += 0.07;
            const expand = 1 + p.popProgress * 2.5;
            const alpha = Math.max(0, 1 - p.popProgress);
            ctx.save();
            ctx.globalAlpha = alpha * 0.9;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * expand, 0, Math.PI * 2);
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 2;
            ctx.stroke();
            // gotitas/sparks radiales en el primer frame del pop
            if (p.popProgress < 0.2) {
              for (let k = 0; k < 6; k++) {
                const a = (k / 6) * Math.PI * 2;
                const d = p.r * (1 + p.popProgress * 4);
                ctx.beginPath();
                ctx.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 1.5, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.globalAlpha = alpha;
                ctx.fill();
              }
            }
            ctx.restore();
            if (p.popProgress >= 1) {
              // Reset: nueva burbuja desde abajo
              Object.assign(p, FACTORIES['popping-bubbles']());
            }
          }
        },
        confetti: (p) => {
          ctx.save();
          ctx.globalAlpha = 0.85;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
          ctx.restore();
          p.y += p.vy; p.x += p.vx; p.rot += p.rotV;
          if (p.y > H + 20) Object.assign(p, FACTORIES.confetti());
        },
        snow: (p) => {
          ctx.save();
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowColor = '#fff';
          ctx.shadowBlur = 4;
          ctx.fill();
          ctx.restore();
          p.sway += 0.02;
          p.y += p.vy; p.x += p.vx + Math.sin(p.sway) * 0.5;
          if (p.y > H + 10) Object.assign(p, FACTORIES.snow());
        },
        'fairy-dust': (p) => {
          p.life += p.lifeSpeed;
          if (p.life >= 1) {
            Object.assign(p, FACTORIES['fairy-dust']());
            return;
          }
          // bell curve: 0 → 1 → 0 sobre el ciclo de vida (sin(life·π))
          const bell  = Math.sin(p.life * Math.PI);
          const scale = 0.35 + 1.15 * bell;       // pulsa de chiquito a grande
          const alpha = Math.pow(bell, 0.7);       // visible la mayor parte del ciclo
          const r     = p.r * scale;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 18 * scale;
          ctx.lineCap = 'round';
          // cruz de 4 puntas (largo > grueso = aspecto de destello)
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, -r * 2.5); ctx.lineTo(0, r * 2.5);
          ctx.moveTo(-r * 2.5, 0); ctx.lineTo(r * 2.5, 0);
          ctx.stroke();
          // diagonales más cortitas y finas (efecto destello extra)
          ctx.globalAlpha = alpha * 0.55;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(-r * 1.2, -r * 1.2); ctx.lineTo(r * 1.2, r * 1.2);
          ctx.moveTo(-r * 1.2,  r * 1.2); ctx.lineTo(r * 1.2,-r * 1.2);
          ctx.stroke();
          // centro blanco súper brillante
          ctx.globalAlpha = alpha * 0.95;
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = '#fff';
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.restore();

          // En el pico de brillo: ESTALLA y emite polvo de hadas (estela)
          if (!p.dustEmitted && p.life >= 0.45 && p.life <= 0.55) {
            p.dustEmitted = true;
            const burst = 8;
            for (let k = 0; k < burst; k++) {
              const a = rand(0, Math.PI * 2);
              const v = rand(0.3, 1.1);
              fairyDust.push({
                x: p.x, y: p.y,
                vx: Math.cos(a) * v,
                vy: Math.sin(a) * v - 0.25, // leve impulso hacia arriba (flota)
                alpha: 0.95,
                r: rand(0.7, 1.8),
                color: p.color,
                fade: rand(0.008, 0.018),
              });
            }
          }
        },
      };

      const particleFx = canvasFx.filter(e => FACTORIES[e]);
      let particles = [];
      const initParticles = () => {
        particles = [];
        for (const fx of particleFx) {
          const n = COUNTS[fx]();
          for (let i = 0; i < n; i++) particles.push(FACTORIES[fx]());
        }
      };
      initParticles();

      const ro = new ResizeObserver(() => { resize(); initParticles(); });
      ro.observe(container);
      this._ros.push(ro);

      /* ── rays state ── */
      const hasRays = canvasFx.includes('rays');
      const raysColor  = this._get('rays-color', '#ffd700');
      const raysCount  = Math.min(20, Math.max(2, parseInt(this._get('rays-count', '8'))));
      const raysState  = { angle: 0 };

      const drawRays = () => {
        if (!hasRays) return;
        const cx = W * 0.5, cy = H * 0.5;
        const len = Math.hypot(W, H);
        const spread = 0.04;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < raysCount; i++) {
          const a = raysState.angle + (i / raysCount) * Math.PI * 2;
          const x2 = cx + Math.cos(a) * len;
          const y2 = cy + Math.sin(a) * len;
          const grad = ctx.createLinearGradient(cx, cy, x2, y2);
          grad.addColorStop(0, raysColor);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.globalAlpha = 0.30;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a - spread) * len, cy + Math.sin(a - spread) * len);
          ctx.lineTo(cx + Math.cos(a + spread) * len, cy + Math.sin(a + spread) * len);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        raysState.angle += 0.0025;
      };

      /* ── estrellas fugaces (comets) y papelitos (gala) ── */
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const hasComets = canvasFx.includes('comets') && !calm;
      const comets = [], papers = [];
      let nextComet = 40;                                    // en cuadros
      const drawComets = () => {
        if (hasComets && --nextComet <= 0) {
          nextComet = rand(70, 170);
          const dir = Math.random() < 0.5 ? 1 : -1, v = rand(5, 8) * (W < 600 ? 0.6 : 1);
          comets.push({ x: dir > 0 ? -20 : W + 20, y: rand(4, H * 0.45), vx: v * dir, vy: rand(0.15, 0.45),
                        len: rand(70, 130) * (W < 600 ? 0.6 : 1), c: pick(['255,224,138', '139,227,255', '255,255,255']) });
        }
        for (let i = comets.length - 1; i >= 0; i--) {
          const c = comets[i], d = Math.sign(c.vx);
          const tx = c.x - d * c.len, ty = c.y - c.vy * c.len / Math.abs(c.vx);
          const g = ctx.createLinearGradient(c.x, c.y, tx, ty);
          g.addColorStop(0, `rgba(${c.c},.95)`); g.addColorStop(1, `rgba(${c.c},0)`);
          ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.save();
          ctx.shadowColor = `rgb(${c.c})`; ctx.shadowBlur = 14; ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(c.x, c.y, 2.6, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          if (Math.random() < 0.35 && fairyDust.length < 80) fairyDust.push({ x: c.x, y: c.y, vx: rand(-.3, .3), vy: rand(-.2, .3), alpha: .9, r: rand(.6, 1.5), color: `rgb(${c.c})`, fade: rand(.015, .03) });
          c.x += c.vx; c.y += c.vy;
          if (c.x < -c.len - 30 || c.x > W + c.len + 30) comets.splice(i, 1);
        }
        for (let i = papers.length - 1; i >= 0; i--) {
          const p = papers[i];
          ctx.save();
          ctx.globalAlpha = Math.min(1, p.life / 25);
          ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.flip));   // giran como papel
          ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2);
          ctx.restore();
          p.vx *= .97; p.vy = p.vy * .97 + .07; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.flip += .16;
          if (--p.life <= 0 || p.y > H + 12) papers.splice(i, 1);
        }
      };
      const burst = (x) => {
        if (calm || papers.length > 90) return;
        const n = W < 600 ? 26 : 46;
        for (let i = 0; i < n; i++) papers.push({
          x, y: H * .75, vx: rand(-1, 1) * (W < 600 ? 5 : 10), vy: -rand(1.2, 4), r: rand(2.5, 4.5),
          rot: rand(0, 6.3), vr: rand(-.15, .15), flip: rand(0, 6.3), life: rand(80, 150),
          c: pick(['#ffd35c', '#ffffff', '#8be3ff', '#ff8fb1', '#b9f6ca', '#ffb938']) });
      };
      if (container.classList.contains('st-gala')) {
        container.addEventListener('click', e => burst(e.clientX - container.getBoundingClientRect().left));
        if ('IntersectionObserver' in window) {              // la primera vez que se ve entero
          const io = new IntersectionObserver(es => {
            if (!es.some(e => e.isIntersecting)) return;
            io.disconnect(); burst(W / 2);
          }, { threshold: 0.9 });
          io.observe(container);
          this._ros.push(io);
        }
      }

      const drawFrame = () => {
        ctx.clearRect(0, 0, W, H);
        drawRays();
        drawComets();
        for (const p of particles) {
          const fn = DRAWERS[p.type];
          if (fn) fn(p);
        }
        // sparks de stars
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          ctx.save();
          ctx.globalAlpha = s.alpha;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.shadowColor = '#fff';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.restore();
          s.x += s.vx; s.y += s.vy; s.vy += 0.045;
          s.alpha -= (s.r > 2 || s.alpha > 1) ? 0.012 : 0.018;
          if (s.alpha <= 0) sparks.splice(i, 1);
        }
        // polvo de hadas (estela de fairy-dust) — flota lento, gravedad muy leve
        for (let i = fairyDust.length - 1; i >= 0; i--) {
          const d = fairyDust[i];
          ctx.save();
          ctx.globalAlpha = d.alpha;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fillStyle = d.color;
          ctx.shadowColor = d.color;
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.restore();
          d.x += d.vx;
          d.y += d.vy;
          d.vy += 0.005;   // gravedad mucho más suave que sparks (mágico, no físico)
          d.alpha -= d.fade;
          if (d.alpha <= 0) fairyDust.splice(i, 1);
        }
      };
      // El bucle corre solo mientras el título está en pantalla
      let rafId = 0, fxIO = null;
      const loop = () => {
        if (!this.isConnected) { rafId = 0; ro.disconnect(); return; }
        drawFrame();
        rafId = requestAnimationFrame(loop);
      };
      const startLoop = () => { if (!rafId) rafId = requestAnimationFrame(loop); };
      const stopLoop  = () => { cancelAnimationFrame(rafId); rafId = 0; };
      // Paint inicial síncrono para que el canvas no quede en blanco si rAF
      // no dispara enseguida (tabs en background, contexto headless).
      drawFrame();
      if ('IntersectionObserver' in window) {
        fxIO = new IntersectionObserver(es => { es[es.length - 1].isIntersecting ? startLoop() : stopLoop(); });
        fxIO.observe(container);
      } else startLoop();
      this._ros.push({ disconnect() { stopLoop(); if (fxIO) fxIO.disconnect(); } });
    }

    /* ═══════════════════════════════════════════════════════════════
       EFECTOS DOM
       ═══════════════════════════════════════════════════════════════ */

    /* PNGs flotando — uno o VARIOS PNG y distintos movimientos.
         png-src     una URL o varias separadas por coma o "|"  ("a.png, b.png, c.png")
         png-count   cantidad total (1–20; por defecto 6, o más si hay más PNG); se reparten en
                     ronda: con 3 PNG y 6 imágenes salen 2 de cada uno
         png-effect  float (por defecto) · chaos · bounce · fall · sway · spin · pulse · drift · mix
                     Puede ser una lista ("float, chaos, fall"): se asigna en ronda a cada imagen.
                     "mix" = un movimiento al azar para cada imagen.
         png-speed   multiplicador de velocidad (1 = normal, 2 = el doble, 0.5 = la mitad)    */
    _startFloatingPng(fxLayer) {
      const raw = this._pngSrc();
      if (!raw) return;
      // las URL "data:" llevan comas: se toman enteras
      const srcs = raw.startsWith('data:') ? [raw] : raw.split(/[,|]/).map(x => x.trim()).filter(Boolean);
      if (!srcs.length) return;

      const lite   = this._lite;
      let count    = Math.min(20, Math.max(1, parseInt(this._get('png-count', String(TN().pngCount || Math.max(6, srcs.length)))) || 6));
      if (lite) count = Math.min(count, 4);              // quietos y a los costados del título: con 4 alcanza
      const pW     = this._get('png-width',  TN().pngWidth  || '');
      const pH     = this._get('png-height', TN().pngHeight || '');
      const pSize  = this._get('png-size',   TN().pngSize   || '');
      const widthCss  = pW || (!pH ? (pSize || '48px') : 'auto');
      const heightCss = pH || 'auto';

      const EFFECTS = ['float', 'chaos', 'bounce', 'fall', 'sway', 'spin', 'pulse', 'drift'];
      const effTokens = (this._get('png-effect', TN().pngEffect || 'float') || 'float').toLowerCase().split(/[\s,|]+/).filter(Boolean);
      const mix = effTokens.includes('mix');
      let effList = effTokens.filter(e => EFFECTS.includes(e));
      if (!effList.length) effList = ['float'];
      const speed = Math.max(0.2, parseFloat(this._get('png-speed', String(TN().pngSpeed || 1))) || 1);

      const W = fxLayer.offsetWidth || 600, H = fxLayer.offsetHeight || 90;
      const r1 = (a, b) => a + Math.random() * (b - a);

      for (let i = 0; i < count; i++) {
        const src = srcs[i % srcs.length];
        const fx  = lite ? 'float' : mix ? EFFECTS[(Math.random() * EFFECTS.length) | 0] : effList[i % effList.length];
        const opacity = (0.5 + Math.random() * 0.5).toFixed(2);

        if (fx === 'bounce') {
          // dos capas: la de afuera recorre el ancho y la de adentro el alto → rebote tipo protector de pantalla
          const wrap = document.createElement('span');
          wrap.className = 'st-png-wrap';
          wrap.style.left = '0';
          wrap.style.top = '0';
          wrap.style.opacity = opacity;
          wrap.style.width = widthCss;
          wrap.style.animation = `st-png-bx ${(r1(9, 16) / speed).toFixed(2)}s linear ${(-r1(0, 14)).toFixed(2)}s infinite alternate`;
          const img = document.createElement('img');
          img.className = 'st-png-in';
          img.loading = 'lazy'; img.decoding = 'async';
          img.src = src; img.alt = '';
          img.style.width  = widthCss === 'auto' ? 'auto' : '100%';
          img.style.height = heightCss;
          img.style.animation = `st-png-by ${(r1(6, 11) / speed).toFixed(2)}s linear ${(-r1(0, 10)).toFixed(2)}s infinite alternate`;
          wrap.appendChild(img);
          fxLayer.appendChild(wrap);
          continue;
        }

        const img = document.createElement('img');
        img.className = 'st-png';
        img.loading = 'lazy'; img.decoding = 'async';
        img.src = src;
        img.alt = '';
        img.style.width  = widthCss;
        img.style.height = heightCss;
        img.style.opacity = opacity;
        img.style.left = (Math.random() * 90) + '%';
        img.style.top  = (Math.random() * 70 + 5) + '%';
        if (lite) {                                      // izquierda / derecha, sin quedar detrás del texto
          const k = i >> 1;
          img.style.left = (i % 2 ? 88 - k * 10 : 4 + k * 10) + r1(-1.5, 1.5) + '%';
          img.style.top  = r1(12, 40) + '%';
          fxLayer.appendChild(img);
          continue;
        }
        const d = s => (s / speed).toFixed(2);
        const dl = m => (-Math.random() * m).toFixed(2);

        if (fx === 'chaos') {
          const ax = Math.max(40, W * 0.16), ay = Math.max(14, H * 0.42);
          for (let k = 1; k <= 4; k++) {
            img.style.setProperty('--x' + k, r1(-ax, ax).toFixed(0) + 'px');
            img.style.setProperty('--y' + k, r1(-ay, ay).toFixed(0) + 'px');
            img.style.setProperty('--r' + k, r1(-40, 40).toFixed(0) + 'deg');
          }
          img.style.animation = `st-png-chaos ${d(r1(6, 12))}s cubic-bezier(.45,-.25,.5,1.25) ${dl(6)}s infinite`;
        } else if (fx === 'fall') {
          img.style.top = '0';
          img.style.setProperty('--sw', r1(-30, 30).toFixed(0) + 'px');
          img.style.setProperty('--rot', r1(-200, 200).toFixed(0) + 'deg');
          img.style.animation = `st-png-fall ${d(r1(5, 10))}s linear ${dl(8)}s infinite`;
        } else if (fx === 'sway') {
          img.style.transformOrigin = '50% 0';
          img.style.animation = `st-png-sway ${d(r1(2.2, 4.2))}s ease-in-out ${dl(3)}s infinite`;
        } else if (fx === 'spin') {
          img.style.animation = `st-png-spin ${d(r1(7, 15))}s linear ${dl(8)}s infinite`;
        } else if (fx === 'pulse') {
          img.style.animation = `st-png-pulse ${d(r1(1.6, 3.2))}s ease-in-out ${dl(2)}s infinite`;
        } else if (fx === 'drift') {
          img.style.left = '0';
          img.style.animation = `st-png-drift ${d(r1(16, 30))}s linear ${dl(20)}s infinite`;
        } else {                                                // float (el de siempre)
          img.style.animation = `st-png-float ${d(r1(3, 7))}s ease-in-out ${dl(4)}s infinite`;
        }
        fxLayer.appendChild(img);
      }
    }

    /* SVGs flotando (formas pre-armadas) */
    _startFloatingSvg(fxLayer) {
      const shape = this._get('svg-shape', 'cross');
      const path  = SVG_SHAPES[shape] || SVG_SHAPES.cross;
      const color = this._get('svg-color', '#ffd700');
      const count = Math.min(20, Math.max(1, parseInt(this._get('svg-count', '6'))));
      const size  = this._get('svg-size', '28px');
      const NS    = 'http://www.w3.org/2000/svg';

      for (let i = 0; i < count; i++) {
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', size);
        svg.setAttribute('height', size);
        svg.classList.add('st-svg');
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', path);
        p.setAttribute('fill', color);
        svg.appendChild(p);
        svg.style.left = (Math.random() * 90) + '%';
        svg.style.top  = (Math.random() * 70 + 5) + '%';
        const dur   = (3 + Math.random() * 4).toFixed(2);
        const delay = (-Math.random() * 4).toFixed(2);
        svg.style.animation = `st-png-float ${dur}s ease-in-out ${delay}s infinite`;
        svg.style.opacity   = (0.5 + Math.random() * 0.5).toFixed(2);
        fxLayer.appendChild(svg);
      }
    }

    /* Halo pulsante — usamos un radial-gradient ancho con mix-blend-mode: screen
       en lugar de inset box-shadow. Mucho más visible porque ilumina toda la
       superficie del header en vez de solo los bordes. */
    _startGlowPulse(fxLayer) {
      const div = document.createElement('div');
      div.className = 'st-glow-pulse';
      const c = this._get('glow-color', '#ffd700');
      div.style.backgroundImage = `radial-gradient(ellipse at center, ${c} 0%, ${c} 25%, transparent 75%)`;
      fxLayer.appendChild(div);
    }

    /* Aurora: gradiente animado.
       OJO: usar backgroundImage (no background) para no resetear background-size:
       el shorthand "background:" pisa el "background-size: 400% 400%" del CSS
       y deja la capa estática. */
    _startAurora(fxLayer) {
      const div = document.createElement('div');
      div.className = 'st-aurora';
      div.style.backgroundImage = `linear-gradient(120deg,
        rgba(0,229,255,0.45),
        rgba(179,136,255,0.55),
        rgba(255,128,171,0.45),
        rgba(255,215,0,0.45),
        rgba(0,229,255,0.45))`;
      fxLayer.appendChild(div);
    }
  }

  customElements.define('section-title', SectionTitle);

  // Cambios en <html> (data-st-theme o la clase tema-navidad): se re-evalúa el tema de cada título
  // SIN reconstruirlos.
  let lastFlotantes = document.documentElement.classList.contains('flotantes-titulos');
  new MutationObserver(() => {
    const flot = document.documentElement.classList.contains('flotantes-titulos');
    const redraw = flot !== lastFlotantes;                 // cambió el interruptor de PNG flotantes globales
    lastFlotantes = flot;
    document.querySelectorAll('section-title').forEach(el => {
      if (redraw && el._render) el._render(); else if (el._applyTheme) el._applyTheme();
    });
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-st-theme', 'class'] });
})();
