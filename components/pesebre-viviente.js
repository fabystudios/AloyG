/*! <pesebre-viviente> — álbum de fotos que cuenta la historia del Pesebre Viviente, escena por escena.
 *  Vanilla JS, Shadow DOM, sin dependencias. No toca ningún estilo del sitio.
 *
 *  La línea de tiempo es el pueblo de Belén: cada casita es una escena, se le prende la luz cuando la
 *  historia pasa por ahí y la estrella viaja de casa en casa.
 *
 *  ATRIBUTOS
 *    titulo          Título grande. Si no se pasa, no se muestra.
 *    subtitulo       Bajada. Si no se pasa, no se muestra.
 *    base-path       Carpeta de las fotos grandes (las que se ven en el zoom).
 *    base-path-chica Carpeta de las mismas fotos en versión liviana (las del carrusel). Opcional.
 *    adornos         Carpeta de los adornos (oveja, burro, vaca, campanas…). Default ./pesebre/adornos/
 *    segundos        Tiempo de cada foto en automático. Default 5. Con 0 no avanza solo.
 *    fondo           Imagen de fondo para desktop (opcional; sin esto, el cielo se dibuja solo).
 *    fondo-mobile    Ídem mobile. Si falta, usa la de desktop.
 *    escenas         JSON: [{ "titulo":"", "texto":"", "cita":"", "fx":"", "casa":"", "fotos":["a.webp"] }]
 *                      fx   = efecto al entrar: "plumas" | "estrellas" | "fiesta" (vacío = ninguno)
 *                      casa = dibujo en el pueblo: "pesebre" | "iglesia" (vacío = casita)
 */
(function () {
  'use strict';
  if (customElements.get('pesebre-viviente')) return;

  var CSS = `
  :host{display:block;position:relative;width:95vw;max-width:1500px;margin:18px 0 34px!important;left:50%;transform:translateX(-50%);
    --oro:#ffd36b;--crema:#fff3d6;--noche:#060b26;--H:clamp(330px,51vh,600px);
    font-family:Poppins,'Segoe UI',sans-serif;color:var(--crema);-webkit-tap-highlight-color:transparent}
  :host([hidden]){display:none}
  *{box-sizing:border-box}
  button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
  button:focus-visible{outline:3px solid #fff;outline-offset:3px;border-radius:8px}
  img{display:block;-webkit-user-drag:none;user-select:none}

  .caja{position:relative;overflow:hidden;border-radius:26px;isolation:isolate;
    background:radial-gradient(90% 46% at 50% 84%,#f0a44b 0,#a4577066 38%,transparent 72%),
      linear-gradient(#060b26,#0e1d57 46%,#28489a 78%,#4a5fa8);
    box-shadow:0 0 0 2px #7d5514,0 0 0 5px #f4cd72,0 0 0 7px #8a5f18,0 18px 44px rgba(10,14,50,.5)}
  .fondo{position:absolute;inset:0;z-index:-3;background:center/cover no-repeat}
  canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .cielo{z-index:-2}.magia{z-index:30}

  /* adornos que cuelgan */
  .cuelga{position:absolute;top:-4px;z-index:6;transform-origin:50% 0;animation:hamaca 5s ease-in-out infinite}
  .cuelga::before{content:"";display:block;width:1.5px;height:var(--l);margin:auto;background:linear-gradient(#f4cd72,#c98f2c)}
  .cuelga img{width:var(--w);margin-top:-3px;filter:drop-shadow(0 6px 7px #0008)}
  .cuelga.toque{animation:sacude 1.3s ease-out}
  @keyframes hamaca{0%,100%{transform:rotate(-2.6deg)}50%{transform:rotate(2.6deg)}}
  @keyframes sacude{0%{transform:rotate(0)}15%{transform:rotate(20deg)}35%{transform:rotate(-16deg)}55%{transform:rotate(10deg)}75%{transform:rotate(-5deg)}100%{transform:rotate(0)}}

  header{text-align:center;padding:20px 24% 12px;position:relative;z-index:5}
  h2{margin:0;font:400 clamp(34px,4.6vw,68px)/1 'Berkshire Swash','Playfair Display',Georgia,serif;color:#ffe39a;text-wrap:balance;
    text-shadow:0 1px 0 #d99a35,0 2px 0 #b9791f,0 3px 0 #8f5a12,0 6px 14px #000a,0 0 34px #ffb84755}
  header p{margin:10px 0 0;font-size:clamp(14px,1.25vw,18px);font-weight:500}

  /* carrusel */
  .escenario{position:relative;height:var(--H);margin:14px 0 0;perspective:1500px;touch-action:pan-y;z-index:3}
  .rayos{position:absolute;left:50%;top:50%;width:calc(var(--H)*2.3);height:calc(var(--H)*2.3);margin:calc(var(--H)*-1.15);border-radius:50%;pointer-events:none;
    background:repeating-conic-gradient(#ffd98a00 0 7deg,#ffd98a40 10deg 11deg,#ffd98a00 15deg 20deg);
    -webkit-mask:radial-gradient(#000 20%,transparent 66%);mask:radial-gradient(#000 20%,transparent 66%);animation:gira 90s linear infinite}
  @keyframes gira{to{transform:rotate(360deg)}}
  .foto{position:absolute;left:50%;top:50%;border-radius:12px;background:#17255f;
    transition:transform .85s cubic-bezier(.22,.8,.25,1),opacity .6s,filter .6s;filter:brightness(.55) saturate(.85);
    box-shadow:0 0 0 3px #a8782a,0 16px 30px #0009}
  .foto img{width:100%;height:100%;object-fit:cover;border-radius:inherit}
  .foto.on{filter:none;cursor:zoom-in;box-shadow:0 0 0 3px #7d5514,0 0 0 9px #f1c563,0 0 0 11px #fff0b8,0 0 0 14px #8a5f18,0 0 60px 12px #ffc65a66,0 24px 44px #000b}
  .foto::before,.foto::after{content:"";position:absolute;background:center/contain no-repeat;opacity:0;transform:scale(.3);transition:opacity .4s .35s,transform .5s .35s cubic-bezier(.3,1.8,.5,1);pointer-events:none;filter:drop-shadow(0 4px 5px #0009)}
  .foto::before{background-image:var(--acebo);width:118px;height:60px;left:-34px;top:-32px;rotate:-14deg}
  .foto::after{background-image:var(--mono);width:84px;height:65px;right:-28px;top:-28px;rotate:12deg}
  .foto.on::before,.foto.on::after{opacity:1;transform:none}

  /* relato */
  .relato{text-align:center;min-height:98px;padding:30px 20px 0;position:relative;z-index:4;max-width:760px;margin:auto}
  .relato h3{margin:0;font:400 clamp(23px,2.1vw,32px)/1.15 'Berkshire Swash','Playfair Display',Georgia,serif;color:var(--oro);text-shadow:0 2px 6px #000b}
  .relato p{margin:5px 0 0;font-size:clamp(14.5px,1.15vw,17px);line-height:1.45;font-weight:500;text-shadow:0 1px 5px #000c,0 0 12px #0a1440}
  .relato cite{font-style:normal;color:#ffe3a3;white-space:nowrap}
  .entra{animation:entra .6s both}
  @keyframes entra{from{opacity:0;transform:translateY(8px)}}

  /* Belén */
  .belen{position:relative;width:min(62%,860px);margin:50px auto 0;display:flex;align-items:flex-end;z-index:3}
  .casa{flex:1 1 0;min-width:0;height:62px;display:flex;align-items:flex-end;justify-content:center}
  .casa svg{width:100%;height:100%;overflow:visible;transition:transform .35s cubic-bezier(.3,1.8,.5,1);transform-origin:50% 100%}
  .casa:hover svg{transform:scale(1.12)}
  .muro{fill:#101a45;stroke:#33468f;stroke-width:1}
  .luz{fill:#273874;transition:fill .5s}
  .casa.v .luz{fill:#ffcf5e}.casa.v .muro{stroke:#e0a548}
  .casa.on .luz{fill:#fff2b0;filter:drop-shadow(0 0 5px #ffd35c)}
  .estrella{position:absolute;bottom:58px;left:0;width:60px;margin-left:-30px;transition:left 1.3s cubic-bezier(.5,0,.2,1);filter:drop-shadow(0 0 10px #ffd769);z-index:2}
  .estrella svg{display:block;width:100%;overflow:visible;animation:late 2.4s ease-in-out infinite}
  @keyframes late{50%{transform:scale(1.16) rotate(6deg)}}

  /* pradera */
  .pradera{position:relative;height:66px;z-index:4;margin-top:-3px}
  .pradera>svg{position:absolute;left:0;bottom:0;width:100%;height:86px;z-index:-1}
  .mandos{position:absolute;left:50%;bottom:11px;transform:translateX(-50%);display:flex;gap:12px}
  .mandos button,.zoom .z{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;color:#5a3403;
    background:linear-gradient(145deg,#fff0bd,#f0b94b 60%,#c98a22);box-shadow:inset 1px 1px 2px #fff,inset -2px -3px 5px #8a550f88,0 4px 9px #0007;transition:transform .15s}
  .mandos button:active,.zoom .z:active{transform:scale(.9)}
  .mandos svg,.zoom .z svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
  .bicho{position:absolute;bottom:8px;width:var(--w);transform-origin:50% 100%}
  .bicho img{width:100%;filter:drop-shadow(0 7px 6px #0008)}
  .bicho.salta img{animation:salta .8s}
  @keyframes salta{0%,100%{transform:none}20%{transform:scale(1.1,.86)}48%{transform:translateY(-42px) scale(.95,1.07) rotate(-5deg)}80%{transform:scale(1.07,.92)}}
  .bicho span{position:absolute;bottom:102%;left:50%;transform:translateX(-50%) scale(0);transform-origin:50% 100%;background:#fff;color:#8e1414;
    font:400 19px/1 'Berkshire Swash',Georgia,serif;padding:9px 13px;border-radius:16px;white-space:nowrap;transition:transform .25s cubic-bezier(.3,1.8,.5,1);pointer-events:none}
  .bicho.salta span{transform:translateX(-50%) scale(1)}

  /* con imagen de fondo: textos sobre vidrio oscuro y pueblo en tonos de adobe */
  .con-fondo .fondo::after{content:"";position:absolute;inset:0;background:linear-gradient(#050a2466,transparent 24%,transparent 70%,#1a0b02d9 93%)}
  .con-fondo .rayos{opacity:.5}
  .con-fondo header p{display:inline-block;padding:5px 18px;border-radius:99px;background:#081036d9;box-shadow:0 0 0 1px #f4cd7299}
  .con-fondo .relato{min-height:112px;padding-top:26px;width:fit-content;max-width:min(92%,760px)}
  .con-fondo .entra{padding:10px 26px 13px;border-radius:18px;background:#0a1238d9;box-shadow:0 0 0 1px #f4cd7299,0 8px 22px #0008}
  .con-fondo .belen{margin-top:54px}
  .con-fondo .pradera>svg{display:none}
  .con-fondo .muro{fill:#4a2a10;stroke:#a8743a}.con-fondo .luz{fill:#22120a}
  .con-fondo .casa.v .muro{fill:#8a5a2b;stroke:#f0bd6a}
  .con-fondo .casa.v .luz{fill:#ffd35f}.con-fondo .casa.on .luz{fill:#fff4bd}
  .con-fondo .estrella{filter:drop-shadow(0 0 3px #3a1c00) drop-shadow(0 0 12px #ffe08a)}

  /* zoom */
  dialog.zoom{border:0;padding:0;margin:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;background:none;color:var(--crema);overflow:hidden}
  dialog.zoom::backdrop{background:#040818f0}
  .zoom img{position:absolute;inset:16px 0 84px;margin:auto;max-width:min(94vw,1500px);max-height:calc(100% - 104px);border-radius:8px;box-shadow:0 0 0 3px #f1c563,0 0 60px #ffc65a40}
  .zoom p{position:absolute;left:84px;right:84px;bottom:20px;margin:0;text-align:center;font:400 clamp(19px,2vw,27px)/1.2 'Berkshire Swash',Georgia,serif;color:var(--oro)}
  .zoom .z{position:absolute;bottom:16px}.zoom .a{left:18px}.zoom .s{right:18px}.zoom .x{top:16px;right:18px;bottom:auto;z-index:2}

  @media(max-width:768px){
    :host{--H:min(106vw,60vh);margin-top:12px!important}
    .caja{border-radius:20px}
    header{padding:84px 14px 6px}
    .cuelga::before{height:calc(var(--l)*.35)}.cuelga img{width:calc(var(--w)*.72)}
    h2{font-size:clamp(35px,11vw,50px)}
    .escenario{margin-top:16px}
    .solo-d{display:none}
    .foto::before{width:88px;height:45px;left:-15px;top:-22px}.foto::after{width:62px;height:48px;right:-13px;top:-20px}
    .relato{min-height:122px;padding-top:28px}
    .belen{width:94%;margin-top:40px}.casa{height:46px}
    .estrella{width:44px;margin-left:-22px;bottom:44px}
    .pradera{height:92px}.pradera>svg{height:104px}
    .bicho{--w:60px!important}
    .mandos{gap:9px;bottom:14px}
    .con-fondo .relato{min-height:138px;padding:24px 0 0}.con-fondo .entra{padding:9px 14px 11px}.con-fondo .belen{margin-top:38px}
  }
  @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition-duration:.01s!important}}
  `;

  var CASA = '<svg viewBox="0 0 60 62" preserveAspectRatio="xMidYMax meet">';
  var DIBUJO = {
    casa0: CASA + '<path class="muro" d="M4 62V28h36v10h16v24z"/><path class="muro" d="M2 24h40v5H2z"/><path class="luz" d="M12 37h8v10h-8zM26 37h8v10h-8zM44 46h7v16h-7z"/></svg>',
    casa1: CASA + '<path class="muro" d="M8 62V30a22 20 0 0 1 44 0v32z"/><path class="luz" d="M24 62V48a6 6 0 0 1 12 0v14zM17 32h7v8h-7zM36 32h7v8h-7z"/></svg>',
    casa2: CASA + '<path class="muro" d="M6 62V36h22V16h26v46z"/><path class="muro" d="M26 12h30v5H26z"/><path class="luz" d="M36 24h8v11h-8zM13 45h9v17h-9zM36 44h8v10h-8z"/></svg>',
    pesebre: CASA + '<path class="muro" d="M8 62V34h5v28zM47 62V34h5v28z"/><path class="muro" style="fill:#6b4310;stroke:#d59b3d" d="M30 10 62 36l-5 5-27-21L3 41l-5-5z"/><path class="luz" d="M18 48h24l-5 9H23z"/><circle class="luz" cx="30" cy="42" r="5"/></svg>',
    iglesia: CASA + '<path class="muro" d="M8 62V26L30 8l22 18v36z"/><path class="luz" d="M29 -4h2v4h4v2h-4v6h-2V2h-4V0h4zM23 62V50a7 7 0 0 1 14 0v12z"/><circle class="luz" cx="30" cy="30" r="7"/></svg>'
  };
  var ESTRELLA = '<svg viewBox="-50 -50 100 100"><path fill="#ffc83d" d="M0-48 7-17 24-24 17-7 40 0 17 7 24 24 7 17 0 48-7 17-24 24-17 7-40 0-17-7-24-24-7-17z"/><path fill="#fff6cf" d="M0-26 5-5 20 0 5 5 0 26-5 5-20 0-5-5z"/></svg>';
  var I = {
    izq: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', der: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    pausa: '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>', play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5.5v13l10-6.500z"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var azar = function (a, b) { return a + Math.random() * (b - a); };

  class PesebreViviente extends HTMLElement {
    connectedCallback() {
      if (this._listo) { this._ver && this._io.observe(this); return; }
      this._listo = true;
      var esto = this, at = function (n, d) { var v = esto.getAttribute(n); return v == null ? d : v; };
      try { this.esc = JSON.parse(at('escenas', '[]')); }
      catch (e) { console.warn('[pesebre-viviente] el JSON de "escenas" tiene un error:', e.message); this.esc = []; }
      this.fotos = [];
      this.esc.forEach(function (s, i) { (s.fotos || []).forEach(function (f, k) { esto.fotos.push({ f: f, e: i, k: k, ar: .75 }); }); });
      if (!this.fotos.length) return;

      if (!document.getElementById('pv-fuente')) {
        var l = document.createElement('link'); l.id = 'pv-fuente'; l.rel = 'stylesheet';
        l.href = 'https://fonts.googleapis.com/css2?family=Berkshire+Swash&display=swap'; document.head.appendChild(l);
      }
      this._img = !!(this.getAttribute('fondo') || this.getAttribute('fondo-mobile'));   // con imagen no se dibujan estrellas encima
      this.base = at('base-path', ''); this.chica = at('base-path-chica', this.base);
      var ad = at('adornos', './pesebre/adornos/');
      this.seg = parseFloat(at('segundos', '5')) || 0;
      this.quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
      this.auto = this.seg > 0 && !this.quieto;
      this.i = 0;
      var abs = function (u) { return new URL(u, document.baseURI).href; };
      var fd = at('fondo', ''), fm = at('fondo-mobile', fd);
      var cuelga = function (img, pos, l, w, d, ex) {
        return '<button class="cuelga ' + (ex || '') + '" data-c="' + img + '" aria-label="' + (img === 'campanas' ? 'Tocar las campanas' : 'Mover el adorno') + '" style="' + pos + ';--l:' + l + 'px;--w:' + w + 'px;animation-delay:' + d + 's"><img src="' + ad + img + '.webp" alt="" loading="lazy"></button>';
      };
      var bicho = function (img, pos, w, dice, nombre, ex) {
        return '<button class="bicho ' + (ex || '') + '" aria-label="' + nombre + '" style="' + pos + ';--w:' + w + 'px"><span aria-hidden="true">' + dice + '</span><img src="' + ad + img + '.webp" alt="" loading="lazy"></button>';
      };

      this.attachShadow({ mode: 'open' }).innerHTML = '<style>' + CSS +
        '.foto{--acebo:url("' + abs(ad + 'acebo.webp') + '");--mono:url("' + abs(ad + 'mono.webp') + '")}' +
        (fd ? '.fondo{background-image:url("' + abs(fd) + '")}' : '') +
        (fm ? '@media(max-width:768px){.fondo{background-image:url("' + abs(fm) + '")}}' : '') + '</style>' +
        '<section class="caja' + (fd || fm ? ' con-fondo' : '') + '" aria-label="' + esc(at('titulo', 'Pesebre Viviente')) + '"><div class="fondo"></div><canvas class="cielo"></canvas>' +
        cuelga('bola-roja', 'left:4%', 74, 62, -1, 'solo-d') + cuelga('campanas', 'left:10%', 22, 86, -2.2) + cuelga('bola-dorada', 'left:18%', 56, 50, -3.1, 'solo-d') +
        cuelga('bola-dorada', 'right:19%', 30, 52, -.4, 'solo-d') + cuelga('campanas', 'right:10%', 48, 80, -1.7, 'solo-d') + cuelga('bola-roja', 'right:4.500%', 18, 60, -2.8) +
        '<header>' + (at('titulo') ? '<h2>' + esc(at('titulo')) + '</h2>' : '') + (at('subtitulo') ? '<p>' + esc(at('subtitulo')) + '</p>' : '') + '</header>' +
        '<div class="escenario"><div class="rayos"></div>' + this.fotos.map(function (p) {
          var s = esto.esc[p.e]; return '<div class="foto"><img alt="' + esc((s.titulo || 'Pesebre Viviente') + ', foto ' + (p.k + 1)) + '" decoding="async"></div>';
        }).join('') + '</div><div class="relato"></div>' +
        '<nav class="belen" aria-label="Escenas de la historia"><div class="estrella">' + ESTRELLA + '</div>' +
        this.esc.map(function (s, n) { return '<button class="casa" title="' + esc(s.titulo) + '" aria-label="' + esc(s.titulo) + '">' + (DIBUJO[s.casa] || DIBUJO['casa' + n % 3]) + '</button>'; }).join('') + '</nav>' +
        '<div class="pradera"><svg viewBox="0 0 1000 108" preserveAspectRatio="none"><path fill="#16305a" d="M0 40Q160 0 340 30T700 34 1000 18V108H0z"/><path fill="#1d4a3c" d="M0 62Q220 26 480 56T1000 46V108H0z"/><path fill="#143529" d="M0 88Q300 62 560 84T1000 78V108H0z"/></svg>' +
        bicho('oveja', 'left:3.500%', 104, '¡Beee!', 'Oveja') + bicho('burro', 'left:12%', 116, '¡Iii-aaah!', 'Burro', 'solo-d') + bicho('vaca', 'right:4%', 128, '¡Muuu!', 'Vaca') +
        '<div class="mandos"><button class="ant" aria-label="Foto anterior">' + I.izq + '</button><button class="pau"></button><button class="sig" aria-label="Foto siguiente">' + I.der + '</button></div></div>' +
        '<canvas class="magia"></canvas></section>' +
        '<dialog class="zoom" aria-label="Foto ampliada"><img alt=""><p></p><button class="z x" aria-label="Cerrar">' + I.x + '</button><button class="z a" aria-label="Foto anterior">' + I.izq + '</button><button class="z s" aria-label="Foto siguiente">' + I.der + '</button></dialog>';

      var $ = function (q) { return esto.shadowRoot.querySelector(q); }, $$ = function (q) { return Array.from(esto.shadowRoot.querySelectorAll(q)); };
      this.$ = $; this.el = $$('.foto'); this.casas = $$('.casa'); this.caja = $('.caja'); this.zoom = $('.zoom');
      this.el.forEach(function (d, n) {
        var im = d.firstChild;
        im.onload = function () { esto.fotos[n].ar = im.naturalWidth / im.naturalHeight; esto.ubicar(); };
        d.onclick = function () { if (esto._arrastro) return; n === esto.i ? esto.abrir() : esto.ir(n, 1); };
      });
      this.casas.forEach(function (c, n) { c.onclick = function () { esto.ir(esto.fotos.findIndex(function (p) { return p.e === n; }), 1); }; });
      $('.ant').onclick = function () { esto.ir(esto.i - 1, 1); }; $('.sig').onclick = function () { esto.ir(esto.i + 1, 1); };
      $('.pau').onclick = function () { esto.auto = !esto.auto; if (esto.auto && !esto.seg) esto.seg = 5; esto.boton(); esto.reloj(); };
      this.boton();
      $$('.cuelga').forEach(function (b) {
        b.onclick = function () {
          b.classList.remove('toque'); void b.offsetWidth; b.classList.add('toque'); esto.chispas(b.querySelector('img'), 'oro', 16);
          if (b.dataset.c === 'campanas') esto.campanas();
        };
        b.onanimationend = function () { b.classList.remove('toque'); };
      });
      $$('.bicho').forEach(function (b) {
        b.onclick = function () { b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); esto.chispas(b, 'oro', 14); clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('salta'); }, 1300); };
      });
      this.deslizar($('.escenario')); this.deslizar(this.zoom);
      $('.z.x').onclick = function () { esto.zoom.close(); };
      $('.z.a').onclick = function () { esto.ir(esto.i - 1, 1); }; $('.z.s').onclick = function () { esto.ir(esto.i + 1, 1); };
      this.zoom.onclick = function (e) { if (e.target === esto.zoom && !esto._arrastro) esto.zoom.close(); };
      this.zoom.onclose = function () { esto.zoom.querySelector('img').removeAttribute('src'); esto.reloj(); };
      this.zoom.onkeydown = function (e) { if (e.key === 'ArrowLeft') esto.ir(esto.i - 1, 1); if (e.key === 'ArrowRight') esto.ir(esto.i + 1, 1); };

      this.P = []; this.preparar();
      this._ro = new ResizeObserver(function () { esto.medir(); }); this._ro.observe(this.caja);
      this._ver = false;
      // Nada se descarga ni se anima hasta que la sección está cerca de la pantalla
      this._cerca = new IntersectionObserver(function (es) {
        if (!es.some(function (e) { return e.isIntersecting; })) return;
        esto._cerca.disconnect(); esto._cargar = true; esto.mostrar();
      }, { rootMargin: '700px' }); this._cerca.observe(this);
      this._io = new IntersectionObserver(function (es) {
        esto._ver = es[es.length - 1].isIntersecting; esto.reloj(); if (esto._ver) esto.animar();
      }, { threshold: .15 }); this._io.observe(this);
      this.mostrar();
    }
    disconnectedCallback() { this._ver = false; clearTimeout(this._t); this._io && this._io.disconnect(); }

    boton() { var b = this.$('.pau'); b.innerHTML = this.auto ? I.pausa : I.play; b.setAttribute('aria-label', this.auto ? 'Pausar' : 'Reproducir'); }
    reloj() {
      clearTimeout(this._t); var esto = this;
      if (this.auto && this._ver && !this.zoom.open) this._t = setTimeout(function () { if (!document.hidden) esto.ir(esto.i + 1); else esto.reloj(); }, this.seg * 1000);
    }
    ir(n, mano) {
      var N = this.fotos.length, antes = this.fotos[this.i].e; this.i = (n + N) % N; this.mostrar();
      var e = this.fotos[this.i].e; if (e !== antes) this.efecto(this.esc[e].fx);
      if (this.zoom.open) this.verGrande();
      this.reloj();
    }
    mostrar() {
      var esto = this, N = this.fotos.length, p = this.fotos[this.i], s = this.esc[p.e];
      if (this._cargar) for (var d = -3; d <= 3; d++) {
        var n = (this.i + d + N * 3) % N, im = this.el[n].firstChild; if (!im.src) im.src = this.chica + this.fotos[n].f;
      }
      if (this._e !== p.e) {
        this._e = p.e;
        this.$('.relato').innerHTML = '<div class="entra"><h3>' + esc(s.titulo) + '</h3>' + (s.texto || s.cita ? '<p>' + esc(s.texto) + (s.cita ? ' <cite>(' + esc(s.cita) + ')</cite>' : '') + '</p>' : '') + '</div>';
        this.casas.forEach(function (c, k) { c.classList.toggle('v', k <= p.e); c.classList.toggle('on', k === p.e); k === p.e ? c.setAttribute('aria-current', 'step') : c.removeAttribute('aria-current'); });
        this.$('.estrella').style.left = (p.e + .5) / this.esc.length * 100 + '%';
      }
      this.ubicar();
    }
    ubicar() {
      var W = this._W, H = this._H; if (!W) return;
      var esto = this, N = this.fotos.length, movil = innerWidth <= 768, maxW = W * (movil ? .86 : .52), E = [1, .78, .6, .46];
      var tam = this.fotos.map(function (f) { var w = H * f.ar, h = H; if (w > maxW) { w = maxW; h = w / f.ar; } return [w, h]; });
      var pos = {}; [-1, 1].forEach(function (lado) {
        var borde = tam[esto.i][0] / 2;
        for (var d = 1; d <= 3; d++) { var n = (esto.i + lado * d + N * 3) % N, w = tam[n][0] * E[d]; if (pos[n] || n === esto.i) continue; pos[n] = [lado * (borde + w * .5 - (movil ? 6 : 26)), d, lado]; borde += w * .8; }
      });
      this.el.forEach(function (el, n) {
        var p = n === esto.i ? [0, 0, 0] : pos[n], st = el.style;
        st.width = tam[n][0] + 'px'; st.height = tam[n][1] + 'px';
        el.classList.toggle('on', n === esto.i); el.setAttribute('aria-hidden', n !== esto.i);
        if (!p) { st.opacity = 0; st.pointerEvents = 'none'; st.zIndex = 0; st.transform = 'translate(-50%,-50%) scale(.3)'; return; }
        st.opacity = p[1] === 3 ? .55 : 1; st.pointerEvents = ''; st.zIndex = 9 - p[1];
        st.transform = 'translate(-50%,-50%) translateX(' + p[0].toFixed(1) + 'px) rotateY(' + (-p[2] * 24) + 'deg) scale(' + E[p[1]] + ')';
      });
    }
    deslizar(z) {
      var esto = this, x = null, y;
      z.addEventListener('pointerdown', function (e) { x = e.clientX; y = e.clientY; esto._arrastro = false; });
      z.addEventListener('pointerup', function (e) {
        if (x === null) return; var dx = e.clientX - x; x = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - y)) { esto._arrastro = true; esto.ir(esto.i + (dx < 0 ? 1 : -1), 1); setTimeout(function () { esto._arrastro = false; }, 60); }
      });
      z.addEventListener('pointercancel', function () { x = null; });
      z.addEventListener('dragstart', function (e) { e.preventDefault(); });
      z.style.touchAction = 'pan-y';
    }
    abrir() { clearTimeout(this._t); this.verGrande(); this.zoom.showModal(); }
    verGrande() {
      var p = this.fotos[this.i], im = this.zoom.querySelector('img'), g = new Image(), u = this.base + p.f, esto = this;
      im.src = this.chica + p.f; im.alt = this.el[this.i].firstChild.alt; this.zoom.querySelector('p').textContent = this.esc[p.e].titulo || '';
      g.onload = function () { if (esto.fotos[esto.i] === p && esto.zoom.open) im.src = u; }; g.src = u;
    }

    /* ── efectos ── */
    efecto(fx) {
      if (!fx || !this._ver || this.quieto || this.zoom.open) return;
      var W = this._cw, H = this._ch, i, my = this._my;
      if (fx === 'plumas') for (i = 0; i < 34; i++) this.P.push({ t: 'pluma', x: azar(0, W), y: azar(-H * .5, 0), vx: 0, vy: azar(42, 80), g: 0, r: azar(9, 17), a: azar(0, 6), va: azar(-1, 1), v: 9, f: azar(0, 6) });
      if (fx === 'estrellas') for (i = 0; i < 60; i++) this.P.push({ t: 'est', x: azar(0, W), y: azar(-H * .4, 0), vx: azar(-14, 14), vy: azar(70, 160), g: 20, r: azar(4, 11), a: 0, va: azar(-3, 3), v: 5, c: '#ffe08a' });
      if (fx === 'fiesta') for (i = 0; i < 110; i++) { var a = azar(0, 6.283), q = azar(120, 520); this.P.push({ t: i % 3 ? 'papel' : 'est', x: W / 2, y: my, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 160, g: 260, r: azar(5, 10), a: a, va: azar(-7, 7), v: azar(2, 3.8), c: ['#ffd35c', '#ff6b5e', '#ffffff', '#7fd0ff', '#69c987'][i % 5] }); }
      this.animar();
    }
    chispas(el, _, n) {
      if (this.quieto) return; var r = el.getBoundingClientRect(), c = this.caja.getBoundingClientRect();
      for (var i = 0; i < n; i++) { var a = azar(0, 6.283), q = azar(50, 190); this.P.push({ t: 'est', x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, g: 160, r: azar(3, 8), a: a, va: 3, v: azar(.7, 1.3), c: '#ffe08a' }); }
      this.animar();
    }
    campanas() {
      try {
        var A = this._au || (this._au = new (window.AudioContext || window.webkitAudioContext)()); A.resume();
        [1318, 1046, 1175, 784].forEach(function (f, k) {
          [1, 2.76, 5.4].forEach(function (m, j) {
            var o = A.createOscillator(), g = A.createGain(), t = A.currentTime + k * .24; o.frequency.value = f * m;
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09 / (j * 2 + 1), t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + 1.7 / (j + 1));
            o.connect(g).connect(A.destination); o.start(t); o.stop(t + 1.8);
          });
        });
      } catch (e) { /* sin sonido */ }
    }
    preparar() { this.S = []; for (var i = 0; i < 130; i++) this.S.push([Math.random(), Math.pow(Math.random(), 1.5) * .8, azar(.5, 1.9), azar(0, 6), azar(.6, 2.2)]); this.D = []; for (i = 0; i < 34; i++) this.D.push([Math.random(), Math.random(), azar(1.2, 3.4), azar(0, 6)]); }
    medir() {
      var esto = this, w = this.caja.clientWidth, h = this.caja.clientHeight, k = Math.min(devicePixelRatio || 1, 1.5), z = this.$('.escenario');
      this._W = z.clientWidth; this._H = z.clientHeight; this._my = z.offsetTop + this._H / 2;
      if (w !== this._cw || h !== this._ch) { this._cw = w; this._ch = h; ['.cielo', '.magia'].forEach(function (q) { var c = esto.$(q); c.width = w * k; c.height = h * k; c.getContext('2d').setTransform(k, 0, 0, k, 0, 0); }); this.dibujar(0, 0); }
      this.ubicar();
    }
    animar() {
      if (this._raf || this.quieto) return; var esto = this, ult = performance.now();
      var paso = function (t) {
        if (!esto._ver) { esto._raf = 0; return; }
        esto._raf = requestAnimationFrame(paso); if (t - ult < 30) return;       // ~30 fps, como el resto del sitio
        var dt = Math.min(.06, (t - ult) / 1000); ult = t; if (!esto.zoom.open) esto.dibujar(t / 1000, dt);
      }; this._raf = requestAnimationFrame(paso);
    }
    dibujar(t, dt) {
      var W = this._cw, H = this._ch, c = this.$('.cielo').getContext('2d'), m = this.$('.magia').getContext('2d'); if (!W) return;
      c.clearRect(0, 0, W, H); m.clearRect(0, 0, W, H);
      if (!this._img) this.S.forEach(function (s) { c.globalAlpha = .35 + .6 * Math.abs(Math.sin(t * s[4] + s[3])); c.fillStyle = '#fff'; c.beginPath(); c.arc(s[0] * W, s[1] * H, s[2], 0, 7); c.fill(); });
      var f = (t % 9) / 1.3;                                                     // estrella fugaz cada 9 s
      if (f < 1 && t) { var q = Math.floor(t / 9), x0 = ((q * .37) % .6 + .05) * W, x = x0 + f * W * .34, y = H * .05 + f * H * .16, g = c.createLinearGradient(x, y, x - 130, y - 48); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); c.globalAlpha = Math.sin(f * 3.14); c.strokeStyle = g; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 130, y - 48); c.stroke(); }
      c.globalAlpha = 1;
      m.fillStyle = '#ffdf91';
      this.D.forEach(function (d) { var y = (1 - ((t * .018 + d[1]) % 1)) * H, x = d[0] * W + Math.sin(t * .5 + d[3]) * 26; m.globalAlpha = .15 + .5 * Math.abs(Math.sin(t * 1.3 + d[3])); estrella(m, x, y, d[2] * 1.7, 0); });
      this.P = this.P.filter(function (p) {
        p.v -= dt; if (p.v <= 0 || p.y > H + 30) return false;
        p.vy += p.g * dt; p.a += p.va * dt; p.x += p.vx * dt; p.y += p.vy * dt; m.globalAlpha = Math.min(1, p.v * 1.6);
        if (p.t === 'est') { m.fillStyle = p.c; estrella(m, p.x, p.y, p.r, p.a); return true; }
        m.save();
        if (p.t === 'pluma') {
          m.translate(p.x + Math.sin(t * 1.6 + p.f) * 34, p.y); m.rotate(Math.sin(t * 1.6 + p.f + 1.2) * .9 + 1.2); m.fillStyle = '#fff'; m.beginPath(); m.moveTo(-p.r, 0); m.quadraticCurveTo(-p.r * .1, -p.r * .72, p.r, 0); m.quadraticCurveTo(-p.r * .1, p.r * .5, -p.r, 0); m.fill(); m.strokeStyle = '#b9c8ea'; m.lineWidth = 1; m.beginPath(); m.moveTo(-p.r * 1.35, 0); m.lineTo(p.r * .7, 0); m.stroke();
        } else { m.translate(p.x, p.y); m.rotate(p.a); m.scale(1, Math.cos(p.a * 2)); m.fillStyle = p.c; m.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .66); }
        m.restore(); return true;
      });
      m.globalAlpha = 1;
    }
  }
  function estrella(c, x, y, r, a) { c.beginPath(); for (var i = 0; i < 8; i++) { var q = i % 2 ? r * .3 : r, b = a + i * Math.PI / 4; c.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } c.fill(); }

  customElements.define('pesebre-viviente', PesebreViviente);
})();
