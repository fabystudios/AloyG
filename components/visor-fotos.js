/*! <visor-fotos> — Visor de galería de imágenes, neutro y reutilizable (vanilla JS + Shadow DOM, sin dependencias)
 *
 *  Tira continua que sigue el dedo, película de miniaturas para recorrer rápido, vista de todas las fotos,
 *  zoom (pellizco, doble toque, Ctrl+rueda), pantalla completa y pase automático.
 *  El fondo toma los colores de la foto que se está viendo.
 *  Opcionales, apagados si no se piden: marco 3D, esquinas, icono con movimiento, efectos y modos de pase.
 *
 *  Uso mínimo:
 *    <visor-fotos base-path="./carpeta/" fotos="1-20.jpg"></visor-fotos>
 *  Todas las opciones: components/visor-fotos.README.md
 */
(function () {
  'use strict';
  if (!window.customElements || customElements.get('visor-fotos')) return;

  var QUIETO = window.matchMedia('(prefers-reduced-motion: reduce)');
  var ICO = {
    prev: '<path d="M15 5 8 12l7 7"/>', next: '<path d="m9 5 7 7-7 7"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>', pausa: '<path d="M8.5 6v12M15.5 6v12"/>',
    todas: '<rect x="4" y="4" width="7" height="9" rx="1.5"/><rect x="14" y="4" width="6" height="5" rx="1.5"/><rect x="4" y="16" width="7" height="4" rx="1.5"/><rect x="14" y="12" width="6" height="8" rx="1.5"/>',
    mas: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M10.5 8v5M8 10.5h5"/>', menos: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8 10.5h5"/>',
    llena: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', chica: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    bajar: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', cerrar: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  function ico(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[n] + '</svg>'; }
  function el(t, c) { var e = document.createElement(t); if (c) e.className = c; return e; }
  function tope(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function json(t) { return JSON.parse(t.replace(/,\s*([\]}])/g, '$1')); }

  var CSS = `
  :host{display:block;width:min(95vw,var(--vf-ancho,1240px));max-width:100%;margin:var(--vf-margen,clamp(20px,3vw,40px)) auto!important}
  :host([hidden]){display:none}
  *{box-sizing:border-box}
  .card{position:relative;isolation:isolate;overflow:hidden;width:100%;height:var(--vf-alto,clamp(320px,calc(100vh - var(--extra,0px) - 14px),var(--vf-alto-max,1100px)));border:0;padding:0;margin:0;border-radius:var(--vf-radio,24px);
    background:#23272e;color:#fff;font-family:var(--vf-fuente,'Inter',system-ui,sans-serif);user-select:none;-webkit-user-select:none}
  .angosta{height:var(--vf-alto-mobile,min(calc(88svh - var(--extra,0px)),650px));border-radius:var(--vf-radio,18px)}
  .card.llena{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border-radius:0;z-index:2147483000}
  .aura{position:absolute;inset:-12%;width:124%;height:124%;object-fit:cover;filter:blur(46px) saturate(1.5) brightness(.62);opacity:0;transition:opacity .9s;z-index:-2;pointer-events:none}
  .aura.on{opacity:1}
  .card::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.34),transparent 22%,transparent 62%,rgba(0,0,0,.5))}

  button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
  button:focus,.escena:focus{outline:none}
  button:focus-visible{outline:3px solid #fff;outline-offset:2px}
  .b{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;flex:none;background:rgba(0,0,0,.36);transition:background .2s,transform .15s}
  .b svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}
  .b:active{transform:scale(.9)}
  .b[aria-pressed=true]{background:#fff;color:#1b1e23}.b[aria-pressed=true] svg{filter:none}
  @media (hover:hover){.b:not([aria-pressed=true]):hover{background:rgba(0,0,0,.62)}}

  .arriba{position:absolute;z-index:4;top:0;left:0;right:0;height:66px;display:flex;align-items:center;gap:8px;padding:0 14px 0 24px}
  .arriba h2{flex:1;min-width:0;margin:0;font-size:1.15rem;font-weight:600;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,.5)}
  .angosta .arriba{gap:6px;padding:0 8px 0 16px;height:58px}.angosta .arriba h2{font-size:1rem}.angosta .b{width:44px;height:44px}

  .escena{position:absolute;inset:0;overflow:hidden;touch-action:pan-y;cursor:grab}
  .escena.arrastra{cursor:grabbing}.ampliada .escena,.llena .escena{touch-action:none}
  .foto{position:absolute;left:50%;top:0;will-change:transform;border-radius:10px;overflow:hidden;background:rgba(255,255,255,.08);box-shadow:0 18px 44px rgba(0,0,0,.38)}
  .foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;-webkit-user-drag:none;pointer-events:none}
  .foto .full{opacity:0;transition:opacity .3s}.foto .full.on{opacity:1}
  .foto .sombra{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none}
  .ampliada .foto.act{overflow:visible;box-shadow:none;background:none;z-index:2}
  .foto .lupa{position:absolute;inset:0;transform-origin:0 0}
  .foto.rota::after{content:"No se pudo cargar esta foto";position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:16px}

  .lado{position:absolute;z-index:3;top:50%;width:56px;height:56px;margin-top:-60px;background:rgba(0,0,0,.34)}
  .lado.i{left:16px}.lado.d{right:16px}.lado[disabled]{opacity:0;pointer-events:none}
  .angosta .lado{display:none}

  .abajo{position:absolute;z-index:4;left:0;right:0;bottom:0;padding-bottom:16px;pointer-events:none}
  .llena .abajo{padding-bottom:max(16px,env(safe-area-inset-bottom))}      /* la franja del sistema solo cuenta en pantalla completa */
  .pie{display:flex;justify-content:center;align-items:center;padding:4px 20px 8px;height:var(--pie,36px)}
  .placa{display:flex;justify-content:center;align-items:baseline;gap:12px;text-shadow:0 1px 3px rgba(0,0,0,.6)}
  .pie b{font-weight:600;font-size:1.05rem;line-height:1.3;text-align:center}
  .pie span{flex:none;font-size:.9rem;opacity:.85;font-variant-numeric:tabular-nums}
  .peli{position:relative;height:60px;overflow:hidden;touch-action:none;cursor:ew-resize;pointer-events:auto;
    -webkit-mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
  .cu{position:absolute;left:50%;top:2px;height:56px;border-radius:5px;overflow:hidden;will-change:transform,width;background:rgba(255,255,255,.16)}
  .cu img{position:absolute;left:50%;top:0;height:100%;transform:translateX(-50%);min-width:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none}
  .tiempo{position:absolute;z-index:5;left:0;bottom:0;height:3px;width:100%;background:#fff;transform-origin:0 0;transform:scaleX(0);pointer-events:none}

  .arriba,.abajo,.lado{transition:opacity .25s}
  .limpia .arriba,.limpia .abajo,.limpia .lado,.ampliada .abajo,.ampliada .lado{opacity:0;pointer-events:none}
  .limpia .arriba *,.limpia .abajo *,.ampliada .abajo *{pointer-events:none}

  .todas{position:absolute;z-index:3;inset:66px 0 0;padding:4px 14px 14px;overflow:auto;overscroll-behavior:contain;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;visibility:hidden;opacity:0;transition:opacity .28s,visibility 0s .28s;--fila:190px}
  .angosta .todas{top:58px;padding:4px 8px 8px;gap:5px;--fila:128px}
  .grilla .todas{visibility:visible;opacity:1;transition:opacity .28s}
  .grilla .escena,.grilla .abajo,.grilla .lado{opacity:0;visibility:hidden;pointer-events:none}
  .escena{transition:opacity .28s}
  .grilla .aura{filter:blur(46px) saturate(1.3) brightness(.4)}
  .todas button{position:relative;overflow:hidden;border-radius:8px;flex:var(--r) 1 calc(var(--r)*var(--fila));aspect-ratio:var(--r);background:rgba(255,255,255,.1)}
  .todas button[aria-current=true]{box-shadow:0 0 0 3px #fff}
  .todas img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .4s}
  .todas i{flex:999 1 0;height:0}
  @media (hover:hover){.todas button:hover img{transform:scale(1.05)}}
  .vuelo{position:absolute;z-index:6;object-fit:cover;border-radius:10px;pointer-events:none;box-shadow:0 18px 44px rgba(0,0,0,.4)}

  .grilla .no-grilla{display:none}

  /* ── Opcionales ── */
  .tapiz{position:absolute;inset:0;z-index:-2;pointer-events:none;overflow:hidden;opacity:0;transition:opacity .6s}
  .tapiz.on{opacity:1}.con-tapiz .aura{display:none}      /* con wallpaper no se ve: no se dibuja */
  .tapiz i{position:absolute;inset:calc(var(--des,0px)*-2);background:center/cover no-repeat;filter:blur(var(--des,0px))}
  .tapiz.repite i{background-size:auto;background-repeat:repeat}
  .tapiz::after{content:"";position:absolute;inset:0;background:#000;opacity:var(--velo,.3)}
  .grilla .tapiz::after{opacity:max(var(--velo,.3),.6)}
  .aire{margin:0 calc(var(--a,0px)*-1);padding:0 var(--a,0px);overflow-x:clip}     /* lo que sobresale no ensancha la página */
  .caja{position:relative}
  .escena{z-index:0;isolation:isolate}
  .ampliada .foto.act{z-index:900!important}
  .polvo{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
  .destello{position:absolute;inset:0;z-index:7;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 42%,#fff 0,rgba(255,255,255,.75) 45%,rgba(255,255,255,.35))}
  .grilla .polvo{display:none}

  /* Marco: bisel exterior, franja y bisel interior, los tres sacados de --m */
  .marco{--m:#d9a637;--b1:calc(var(--w)*.3);--b2:calc(var(--w)*.4);--b3:calc(var(--w)*.3);position:relative;border-radius:calc(var(--w)*.75 + 6px);
    border:var(--b1) solid;border-color:color-mix(in srgb,var(--m),#fff 62%) color-mix(in srgb,var(--m),#000 26%) color-mix(in srgb,var(--m),#000 52%) color-mix(in srgb,var(--m),#fff 34%);
    background:var(--m);box-shadow:0 26px 50px -12px rgba(0,0,0,.5),0 8px 16px rgba(0,0,0,.25),0 0 0 1px color-mix(in srgb,var(--m),#000 60%)}
  .franja{position:relative;padding:var(--b2);border-radius:calc(var(--w)*.45 + 6px);background:var(--f,linear-gradient(135deg,color-mix(in srgb,var(--m),#fff 40%),var(--m) 28%,color-mix(in srgb,var(--m),#000 24%) 52%,var(--m) 74%,color-mix(in srgb,var(--m),#fff 34%)));box-shadow:inset 0 0 0 1px rgba(0,0,0,.22)}
  .bisel{position:relative;border:var(--b3) solid;border-radius:calc(var(--w)*.2 + 6px);overflow:hidden;background:#0d0f12;
    border-color:color-mix(in srgb,var(--mi,var(--m)),#000 55%) color-mix(in srgb,var(--mi,var(--m)),#fff 26%) color-mix(in srgb,var(--mi,var(--m)),#fff 58%) color-mix(in srgb,var(--mi,var(--m)),#000 30%)}
  .marco .card{border-radius:4px}
  .marco .card:not(.llena)::after{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;box-shadow:inset 0 5px 14px rgba(0,0,0,.55),inset 5px 0 12px rgba(0,0,0,.3)}
  .m-plata{--m:#aeb7c2}.m-negro{--m:#30343c}.m-blanco{--m:#e6e4df}
  .m-madera{--m:#80492a;--f:repeating-linear-gradient(93deg,rgba(40,16,4,.34) 0 1px,transparent 1px 5px,rgba(255,200,140,.12) 5px 6px,transparent 6px 13px),linear-gradient(135deg,#a4643c,#70391d 45%,#955632);--mi:#d9a637;border-color:#d9a06c #5d2d15 #36170a #b9774a}
  .m-celeste{--m:#7fbfe8;--f:#7fbfe8;--mi:#d9a637}.m-celeste .franja{box-shadow:inset 0 0 0 calc(var(--b2)*.33) #7fbfe8,inset 0 0 0 calc(var(--b2)*.68) #fff}
  .m-navidad{--m:#d9a637;--f:repeating-linear-gradient(135deg,#c4122e 0 14px,#fff7ee 14px 24px)}
  .m-cristal{border-color:rgba(255,255,255,.95) rgba(120,150,190,.45) rgba(80,110,150,.55) rgba(255,255,255,.75);background:rgba(190,215,240,.55);--f:linear-gradient(135deg,rgba(255,255,255,.85),rgba(170,200,235,.45) 40%,rgba(255,255,255,.65));--mi:#a9c4e2}
  .m-pelicula{--m:#33363d;--f:#15171b;--b1:calc(var(--w)*.18);--b2:calc(var(--w)*.64);--b3:calc(var(--w)*.18)}
  .m-pelicula .franja::before,.m-pelicula .franja::after{content:"";position:absolute;left:var(--b2);right:var(--b2);height:calc(var(--b2)*.52);background:repeating-linear-gradient(90deg,#f3f1ea 0 calc(var(--b2)*.72),transparent calc(var(--b2)*.72) calc(var(--b2)*1.4));border-radius:3px}
  .m-pelicula .franja::before{top:calc(var(--b2)*.24)}.m-pelicula .franja::after{bottom:calc(var(--b2)*.24)}

  /* Filete: fino, de metal y vidrio */
  .m-filete{--m:#d4a017;--b1:0px;border:0;padding:calc(var(--w)*.45);border-radius:calc(var(--w)*.8 + 12px);
    background:linear-gradient(145deg,color-mix(in srgb,var(--m),#fff 64%),var(--m) 22%,color-mix(in srgb,var(--m),#000 44%) 48%,color-mix(in srgb,var(--m),#fff 42%) 74%,color-mix(in srgb,var(--m),#000 12%));
    box-shadow:0 14px 32px rgba(0,0,0,.35),0 2px 4px rgba(0,0,0,.3),inset 0 1px 2px rgba(255,255,255,.85),inset 0 -2px 4px color-mix(in srgb,var(--m),#000 65%)}
  .m-filete .franja{padding:calc(var(--w)*.55 - 1px);border:1px solid rgba(255,255,255,.45);border-radius:calc(var(--w)*.35 + 12px);background:rgba(255,255,255,.16);box-shadow:inset 0 2px 5px rgba(255,255,255,.5),inset 0 -4px 8px rgba(0,0,0,.28)}
  .m-filete .bisel{border:0;border-radius:11px;box-shadow:0 0 0 1.5px color-mix(in srgb,var(--m),#fff 18%),0 0 0 3px rgba(255,255,255,.25)}
  .m-filete .card{border-radius:11px}.m-filete .card:not(.llena)::after{box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
  .marco .card.llena{border-radius:0}

  /* Marco hecho con imágenes: una con lados y esquinas, o dos piezas sueltas */
  .m-imagen{--b1:0px;border:0;border-radius:0;background:none;box-shadow:none;padding:calc(var(--w) - var(--sol,0px))}
  .m-imagen .franja{padding:0;background:none;box-shadow:none}.m-imagen .bisel{border:0;border-radius:3px;box-shadow:0 18px 40px rgba(0,0,0,.35)}
  .m-imagen .card:not(.llena) .arriba{margin:calc(var(--sol,0px)*.6) calc(var(--sol,0px)*.6) 0}
  .pieza{position:absolute;inset:0;z-index:1;pointer-events:none;filter:drop-shadow(0 4px 5px rgba(0,0,0,.38))}
  .pieza.una{border:var(--w) solid transparent}
  .pieza.dos{container-type:size}
  .pieza.dos i{position:absolute;height:var(--w);background-size:auto 100%;background-repeat:round;background-position:0 0}
  .pieza.dos .l0,.pieza.dos .l2{left:var(--w);right:var(--w)}.pieza.dos .l0{top:0}.pieza.dos .l2{bottom:0;transform:rotate(180deg)}
  .pieza.dos .l1,.pieza.dos .l3{width:calc(100cqh - var(--w)*2);top:calc(50% - var(--w)/2)}
  .pieza.dos .l1{left:calc(100% - var(--w)/2 - (100cqh - var(--w)*2)/2);transform:rotate(90deg)}
  .pieza.dos .l3{left:calc(var(--w)/2 - (100cqh - var(--w)*2)/2);transform:rotate(-90deg)}
  .pieza.dos b{position:absolute;width:var(--w);height:var(--w);background:center/100% 100% no-repeat}
  .pieza.dos .e0{left:0;top:0}.pieza.dos .e1{right:0;top:0;transform:rotate(90deg)}.pieza.dos .e2{right:0;bottom:0;transform:rotate(180deg)}.pieza.dos .e3{left:0;bottom:0;transform:rotate(-90deg)}

  /* Destellos: estrellitas que titilan y cambian de lugar sobre el marco */
  .chisp{position:absolute;inset:calc(var(--b1,0px)*-1);z-index:4;pointer-events:none}
  .chisp i{position:absolute;width:var(--t);height:var(--t);margin:calc(var(--t)/-2) 0 0 calc(var(--t)/-2);opacity:0;animation:titila var(--d) ease-in-out var(--r) infinite;filter:drop-shadow(0 0 4px var(--cd,#ffd65a))}
  .chisp i::before{content:"";position:absolute;inset:0;background:radial-gradient(circle,#fff 0 14%,var(--cd,#ffd65a) 46%,color-mix(in srgb,var(--cd,#ffd65a),#a86c00 45%));clip-path:polygon(50% 0,54% 37%,60% 40%,63% 46%,100% 50%,63% 54%,60% 60%,54% 63%,50% 100%,46% 63%,40% 60%,37% 54%,0 50%,37% 46%,40% 40%,46% 37%)}
  @keyframes titila{0%,100%{transform:scale(.2) rotate(0);opacity:0}45%,55%{transform:scale(1) rotate(45deg);opacity:1}}
  .quieto-ef .chisp i{animation-play-state:paused}

  /* Luz que recorre el marco */
  .luz{position:absolute;inset:calc(var(--b1)*-1);border-radius:inherit;padding:var(--w);pointer-events:none;z-index:1;overflow:hidden;
    -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
  .luz i{position:absolute;left:50%;top:50%;width:160%;aspect-ratio:1;margin:-80% 0 0 -80%;background:conic-gradient(transparent 0 40deg,rgba(255,255,255,.8) 62deg,transparent 84deg 220deg,rgba(255,255,255,.7) 242deg,transparent 264deg);animation:giro 7s linear infinite}
  @keyframes giro{to{transform:rotate(1turn)}}

  .esq{position:absolute;z-index:3;height:auto;pointer-events:none;filter:drop-shadow(0 5px 5px rgba(0,0,0,.45))}

  .con-esq .card:not(.llena) .arriba{padding-right:calc(var(--esq)*.44)}
  .icono{position:absolute;z-index:4;left:0;pointer-events:none;will-change:transform}
  .icono>div{transform-origin:50% 100%;filter:drop-shadow(0 6px 6px rgba(0,0,0,.4))}
  .icono svg,.icono img{display:block;width:100%;height:auto;overflow:visible}
  .icono.con-luz>div{filter:none}.icono.con-luz img:not(.disp){filter:drop-shadow(0 6px 6px rgba(0,0,0,.4))}
  .icono .disp{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;opacity:0}
  .icono .foco{position:absolute;width:150%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;opacity:0;background:radial-gradient(circle,#fff 0 7%,rgba(255,244,200,.85) 14%,rgba(255,226,140,.3) 34%,transparent 66%)}
  .realce-css .foto:not(.sin-realce) .lupa,.realce-css .todas img{filter:saturate(1.35) contrast(1.06) brightness(1.1)}
  /* Letrero que pasa por detrás del icono */
  .letrero{position:absolute;z-index:0;left:0;right:0;top:0;margin:0;display:flex;align-items:flex-end;overflow:hidden;white-space:nowrap;
    font:400 var(--lt,56px)/1.15 var(--lf,'Archivo Black','Arial Black',Montserrat,Arial,sans-serif);letter-spacing:.2px;
    -webkit-mask:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent);mask:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)}
  .con-esq .letrero{left:calc(var(--esq)*-.3);right:calc(var(--esq)*-.3);-webkit-mask-image:linear-gradient(90deg,transparent,#000 calc(var(--esq)*.55),#000 calc(100% - var(--esq)*.55),transparent);mask-image:linear-gradient(90deg,transparent,#000 calc(var(--esq)*.55),#000 calc(100% - var(--esq)*.55),transparent)}
  .letrero>span{display:flex;flex:none;will-change:transform;filter:drop-shadow(0 1px 0 #fff) drop-shadow(0 2px 0 var(--lb,#d9a22c)) drop-shadow(0 5px 5px rgba(0,14,54,.3))}
  .letrero.corre>span{animation:corre var(--ld,20s) linear infinite}
  .letrero.quieta{justify-content:center}
  .letrero b{flex:none;font-weight:inherit;padding:.06em .32em .1em;background:var(--lc,linear-gradient(180deg,#4d92e8 8%,#1c55b8 48%,#0d2f7c 94%));-webkit-background-clip:text;background-clip:text;color:transparent}
  .letrero i{flex:none;font-style:normal;font-size:.55em;align-self:center;color:var(--lb,#d9a22c)}
  .letrero:hover>span,.quieto-ef .letrero>span{animation-play-state:paused}
  @keyframes corre{to{transform:translateX(calc(var(--lu,600px)*-1))}}

  .baja .peli{display:none}.baja.tachas.angosta .perso{display:none}
  /* Ahorro: sin sombras en lo que se mueve, menos destellos */
  .leve .letrero>span,.leve .icono>div,.leve .icono img,.leve .perso img,.leve .chisp i,.leve .esq{filter:none!important}
  .leve .chisp i:nth-child(n+4){display:none}
  /* Controles tachuela: dorados y casi planos, con canto y sombra */
  .tachas{--tc:#f0b93a}
  .tachas .b{color:#3d2400;background:linear-gradient(180deg,color-mix(in srgb,var(--tc),#fff 38%),var(--tc) 55%,color-mix(in srgb,var(--tc),#7a4a00 16%));
    box-shadow:inset 0 1px 0 rgba(255,255,255,.8),inset 0 0 0 1.5px color-mix(in srgb,var(--tc),#7a4a00 42%),0 3px 0 color-mix(in srgb,var(--tc),#4a2a00 62%),0 6px 11px rgba(0,0,0,.45);transition:transform .12s,box-shadow .12s,filter .2s}
  .tachas .b svg{stroke-width:2.5;filter:none}
  .tachas .b:active,.tachas .b[aria-pressed=true]{transform:translateY(3px);box-shadow:inset 0 2px 4px rgba(90,48,0,.45),inset 0 0 0 1.5px color-mix(in srgb,var(--tc),#7a4a00 50%),0 1px 3px rgba(0,0,0,.4)}
  .tachas .b[aria-pressed=true]{color:#fff;background:linear-gradient(180deg,color-mix(in srgb,var(--tc),#4a2a00 58%),color-mix(in srgb,var(--tc),#6a3c00 48%))}
  @media (hover:hover){.tachas .b:not([aria-pressed=true]):hover{background:linear-gradient(180deg,color-mix(in srgb,var(--tc),#fff 55%),color-mix(in srgb,var(--tc),#fff 14%));}}
  .tachas .lado svg{width:28px;height:28px;stroke-width:3}
  .tachas:not(.angosta) .arriba .b{width:42px;height:42px}.tachas.angosta .arriba .b{width:40px;height:40px}
  /* en celular las flechas van a los lados del epígrafe, sin tapar la foto */
  .tachas.angosta .lado{display:grid;top:auto;margin:0;width:44px;height:44px;bottom:calc(var(--film,76px) + var(--pie,56px)/2 - 20px);z-index:6}
  .tachas.angosta .lado.i{left:10px}.tachas.angosta .lado.d{right:10px}
  .tachas.angosta .pie{padding:4px 56px 8px}.angosta.con-placa .placa{padding:5px 8px 6px}
  .angosta .placa{flex-wrap:wrap;gap:0 10px}
  .tachas.angosta .pie b{font-size:.88rem;line-height:1.2}.tachas.angosta .pie span{font-size:.8rem;line-height:1.2}
  /* Celular con personaje grande: él ocupa su esquina y roza la placa, que va centrada; la película queda al lado y las flechas a los costados de la foto */
  .perso-grande.angosta:not(.llena):not(.baja) .perso{right:3px}.perso-grande.angosta:not(.llena):not(.baja) .perso.izq{right:auto;left:3px}
  .perso-grande.angosta:not(.llena):not(.baja) .pie{padding:4px 8px 8px}
  .perso-grande.angosta:not(.llena):not(.baja) .peli{margin:var(--fe,0px) calc(var(--pw)*.93) var(--fe,0px) 0}
  .perso-grande.perso-izq.angosta:not(.llena):not(.baja) .peli{margin-right:0;margin-left:calc(var(--pw)*.93)}
  .perso-grande.tachas.angosta:not(.llena):not(.baja) .lado{bottom:auto;top:calc(var(--fy,50%) - 22px)}
  .perso-grande.tachas.angosta:not(.llena):not(.baja) .lado.i{left:4px}.perso-grande.tachas.angosta:not(.llena):not(.baja) .lado.d{right:4px}
  /* Plaquita de bronce para el epígrafe */
  .con-placa .placa{padding:5px 16px 6px;border-radius:7px;color:#3a2200;text-shadow:0 1px 0 rgba(255,255,255,.45);background:linear-gradient(180deg,color-mix(in srgb,var(--pl),#fff 42%),var(--pl) 52%,color-mix(in srgb,var(--pl),#7a4a00 14%));
    box-shadow:inset 0 1px 0 rgba(255,255,255,.8),inset 0 0 0 1.5px color-mix(in srgb,var(--pl),#7a4a00 42%),0 4px 10px rgba(0,0,0,.5)}
  .con-placa .pie span{opacity:1}

  /* Borde de cada foto: se dibuja sobre el filo, no cambia las medidas */
  .con-borde .foto{box-shadow:0 0 0 1px rgba(0,0,0,.45),0 18px 44px rgba(0,0,0,.45)}
  .con-borde .foto::before{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;border-radius:inherit;padding:var(--fb,3px);background:var(--fc,#fff);
    -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
  .con-borde.ampliada .foto::before{display:none}

  /* Personaje que se asoma desde el borde de abajo, sobre las fotos */
  .perso{position:absolute;z-index:5;bottom:0;right:1.5%;width:var(--pw);pointer-events:none;transform:translateY(108%);transition:transform .9s cubic-bezier(.2,1.35,.4,1) .5s}
  .con-esq .perso{right:calc(var(--esq)*.42)}.con-esq .perso.izq{right:auto;left:calc(var(--esq)*.42)}
  .perso.izq{right:auto;left:1.5%}.perso.esta{transform:none}
  .perso .mov{margin-bottom:-4%;transform-origin:50% 100%}
  .perso .vaiven{animation:vaiven 3.4s ease-in-out infinite alternate}@keyframes vaiven{from{transform:rotate(-2.6deg)}to{transform:rotate(2.6deg) translateY(-1%)}}
  .perso .asomar{animation:asoma 13s ease-in-out infinite}@keyframes asoma{0%,62%,100%{transform:none}12%,38%{transform:rotate(-2.4deg)}25%,50%{transform:rotate(2.4deg)}70%,78%{transform:translateY(106%)}88%{transform:translateY(-4%)}}
  .perso .salto{position:relative;transform-origin:50% 100%}
  .perso img{display:block;width:100%;height:auto;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}
  .perso.espejo .salto{scale:-1 1}
  .perso .foco{position:absolute;width:95%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;opacity:0;background:radial-gradient(circle,#fff 0 7%,rgba(255,244,200,.85) 14%,rgba(255,226,140,.3) 34%,transparent 66%)}
  .llena .perso,.grilla .perso,.ampliada .perso{visibility:hidden}
  .con-perso:not(.angosta):not(.llena) .peli{margin:0 calc(var(--pw)*.92)}
  .quieto-ef .mov{animation-play-state:paused!important}
  .flotar{animation:flota 3.2s ease-in-out infinite alternate}@keyframes flota{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-10px) rotate(4deg)}}
  .hamaca{animation:hamaca 2.6s ease-in-out infinite alternate}@keyframes hamaca{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
  .quieto-ef .luz i,.quieto-ef .flotar,.quieto-ef .hamaca{animation-play-state:paused}
  @media (prefers-reduced-motion:reduce){*,*::before{transition:none!important;animation:none!important}}
  `;

  /* Cámara dibujada: la lente se cierra y el flash se enciende en cada disparo */
  var CAMARA = '<svg viewBox="0 0 120 92" aria-hidden="true"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#596170"/><stop offset=".5" stop-color="#333943"/><stop offset="1" stop-color="#1b1e25"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#f4f6f8"/><stop offset="1" stop-color="#9aa3af"/></linearGradient><radialGradient id="c" cx=".36" cy=".3" r=".8"><stop stop-color="#9fd4ff"/><stop offset=".35" stop-color="#3767c9"/><stop offset="1" stop-color="#0b1233"/></radialGradient></defs>' +
    '<rect x="86" y="13" width="17" height="9" rx="3" fill="#d8374a" class="boton"/><path d="M40 20 46 6Q47 3 51 3H69Q73 3 74 6L80 20Z" fill="url(#b)"/><rect x="49" y="7" width="22" height="10" rx="2.5" fill="#fff6cf"/><rect x="49" y="7" width="22" height="10" rx="2.5" fill="#fff" class="foco" opacity="0" style="filter:drop-shadow(0 0 9px #fff) drop-shadow(0 0 18px #ffeaa0)"/>' +
    '<rect x="6" y="18" width="108" height="72" rx="13" fill="url(#b)"/><path d="M6 36H114V74H6Z" fill="url(#a)"/><path d="M6 36H114" stroke="#fff" stroke-opacity=".3"/><circle cx="21" cy="27" r="4" fill="#e9b13f"/>' +
    '<circle cx="60" cy="54" r="32" fill="#14171d"/><circle cx="60" cy="54" r="30" fill="none" stroke="#cfd5dc" stroke-width="3"/><circle cx="60" cy="54" r="23" fill="#242933"/><circle cx="60" cy="54" r="19" fill="url(#c)"/><g class="iris" style="transform-origin:60px 54px"><circle cx="60" cy="54" r="24.5" fill="none" stroke="#0a0c10" stroke-width="13"/></g><circle cx="60" cy="54" r="22" fill="none" stroke="#4b5361" stroke-width="4"/><ellipse cx="52" cy="45" rx="6.5" ry="4" fill="#fff" opacity=".75" transform="rotate(-35 52 45)"/></svg>';
  var MARCOS = ['filete', 'oro', 'plata', 'madera', 'negro', 'blanco', 'celeste', 'navidad', 'pelicula', 'cristal'];
  var EFECTOS = ['diafragma', 'flash', 'revelado', 'brillo', 'polvo', 'inclinar', 'confeti', 'destellos'];


  /* ── Realce por software. Corre en un hilo aparte y no toca el contenido: solo luz, color y nitidez ──
     d: píxeles RGBA · k: intensidad (0 a 1.4) · nit: nitidez (0 a 1) · p: ajustes ya calculados (la foto grande usa los de su miniatura) */
  function realzar(d, w, h, k, nit, p) {
    var n = w * h, i, j, x, y, t = function (v, a, b) { return v < a ? a : v > b ? b : v; };
    if (!p) {
      var H = new Uint32Array(256), H2 = new Uint32Array(256), sat = 0, c = 0, op = 1, paso = Math.max(1, Math.round(n / 60000)), r, g, b, L, mx, mn;
      for (i = 0; i < n; i += paso) { j = i * 4; r = d[j]; g = d[j + 1]; b = d[j + 2]; if (d[j + 3] < 250) op = 0; H[(r * 54 + g * 183 + b * 19) >> 8]++; mx = Math.max(r, g, b); sat += mx ? (mx - Math.min(r, g, b)) / mx : 0; c++; }
      var pct = function (h, q) { var s = 0; for (var z = 0; z < 256; z++) { s += h[z]; if (s >= q * c) return z; } return 255; };
      // dominante de color: se mira en lo claro y poco saturado (telas, paredes)
      var a1 = pct(H, .6), a2 = pct(H, .985), R = 0, G = 0, B = 0, m = 0;
      for (i = 0; i < n; i += paso) { j = i * 4; r = d[j]; g = d[j + 1]; b = d[j + 2]; L = (r * 54 + g * 183 + b * 19) >> 8; mx = Math.max(r, g, b); mn = Math.min(r, g, b); if (L >= a1 && L <= a2 && mx - mn < mx * .2) { R += r; G += g; B += b; m++; } }
      var gan = [1, 1, 1]; if (m > c * .02) { var gr = (R + G + B) / 3, f = .75; gan = [t(1 + (gr * 1.045 / R - 1) * f, .86, 1.2), t(1 + (gr / G - 1) * f, .9, 1.1), t(1 + (gr * .925 / B - 1) * f, .8, 1.12)]; }
      var lo = pct(H, .004) * .8, hi = Math.max(pct(H, .9985), lo + 90), med = t((pct(H, .5) - lo) / (hi - lo), .08, .9); sat /= c;
      p = { gan: gan, lo: Math.min(lo, 40), hi: hi, gam: t(Math.log(.5) / Math.log(med), .72, 1.04), fre: t((.68 - sat) / .25, .25, 1), op: op };
    }
    k *= p.fre;
    var lut = [0, 1, 2].map(function (q) {
      var T = new Uint8ClampedArray(256), g = 1 + (p.gan[q] - 1) * Math.min(1, k), lo = p.lo * Math.min(1, k), hi = 255 + (p.hi - 255) * Math.min(1, k), ga = 1 + (p.gam - 1) * Math.min(1.15, k);
      for (var v = 0; v < 256; v++) { var u = Math.pow(t((v * g - lo) / (hi - lo), 0, 1), ga); u += (u * u * (3 - 2 * u) - u) * .3 * k; T[v] = u * 255; } return T;
    });
    var Y = new Uint8ClampedArray(n);
    for (i = 0, j = 0; i < n; i++, j += 4) { d[j] = lut[0][d[j]]; d[j + 1] = lut[1][d[j + 1]]; d[j + 2] = lut[2][d[j + 2]]; Y[i] = (d[j] * 54 + d[j + 1] * 183 + d[j + 2] * 19) >> 8; }
    // mapa de luz muy suavizado, para dar volumen (contraste local)
    var S = Math.max(4, Math.round(Math.max(w, h) / 48)), mw = Math.ceil(w / S) + 1, mh = Math.ceil(h / S) + 1, M = new Float32Array(mw * mh), C = new Float32Array(mw * mh);
    for (y = 0; y < h; y += 2) for (x = 0; x < w; x += 2) { i = (y / S | 0) * mw + (x / S | 0); M[i] += Y[y * w + x]; C[i]++; }
    for (i = 0; i < M.length; i++) M[i] = C[i] ? M[i] / C[i] : -1;
    for (y = 0; y < mh; y++) for (x = 0; x < mw; x++) { i = y * mw + x; if (M[i] < 0) M[i] = M[(y && M[i - mw] >= 0) ? i - mw : i - 1]; }
    var N = new Float32Array(M.length); for (y = 0; y < mh; y++) for (x = 0; x < mw; x++) { var s = 0, q = 0; for (var v = -1; v < 2; v++) for (var u = -1; u < 2; u++) { var yy = y + v, xx = x + u; if (yy >= 0 && xx >= 0 && yy < mh && xx < mw) { s += M[yy * mw + xx]; q++; } } N[y * mw + x] = s / q; }
    var cla = .2 * k, ni = nit * .62, vib = .78 * k;
    for (y = 0; y < h; y++) {
      var fy = Math.max(0, y / S - .5), y0 = fy | 0, y1 = Math.min(mh - 1, y0 + 1); fy -= y0;
      for (x = 0; x < w; x++) {
        i = y * w + x; j = i * 4; var L0 = Y[i], fx = Math.max(0, x / S - .5), x0 = fx | 0, x1 = Math.min(mw - 1, x0 + 1); fx -= x0;
        var ba = (N[y0 * mw + x0] * (1 - fx) + N[y0 * mw + x1] * fx) * (1 - fy) + (N[y1 * mw + x0] * (1 - fx) + N[y1 * mw + x1] * fx) * fy;
        var os = 1 - ba / 255, lu = 1 + k * (1.05 * os * os * os * (1 - L0 / 330) - .05 * (1 - os) * (1 - os));      // levanta las sombras por zonas y sujeta los claros
        var e = L0 * 4 - Y[y ? i - w : i] - Y[y < h - 1 ? i + w : i] - Y[x ? i - 1 : i] - Y[x < w - 1 ? i + 1 : i], ae = e < 0 ? -e : e;
        e = ae < 6 ? 0 : t(e * ni * .5, -20, 20);                                             // lo muy parejo (piel, cielo) no se afila
        var de = e + t((L0 - ba) * cla, -16, 16) * (1 - Math.abs(L0 - 128) / 150), r1 = d[j] * lu, g1 = d[j + 1] * lu, b1 = d[j + 2] * lu, ma = r1 > g1 ? (r1 > b1 ? r1 : b1) : (g1 > b1 ? g1 : b1), mi = r1 < g1 ? (r1 < b1 ? r1 : b1) : (g1 < b1 ? g1 : b1);
        var sa = ma ? (ma - mi) / ma : 0, bo = 1 + vib * (1 - sa * .75) * Math.min(1, sa * 7);  // los grises quedan grises
        if (r1 > g1 && g1 > b1 && sa > .15 && sa < .62 && r1 > 110) bo = 1 + (bo - 1) * ((g1 - b1) > (r1 - b1) * .58 ? 1.35 : .72);
        L0 *= lu;                     // cuida la piel y dora la paja y la madera clara
        d[j] = L0 + (r1 - L0) * bo + de; d[j + 1] = L0 + (g1 - L0) * bo + de; d[j + 2] = L0 + (b1 - L0) * bo + de;
      }
    }
    return p;
  }
  var OBR = null, PEDIDOS = {}, NUM = 0;
  function obrero() {
    if (OBR !== null) return OBR;
    try {
      OBR = new Worker(URL.createObjectURL(new Blob(['var f=' + realzar + ';onmessage=function(e){var m=e.data,d=new Uint8ClampedArray(m.b),p=f(d,m.w,m.h,m.k,m.n,m.p);postMessage({id:m.id,b:d.buffer,p:p},[d.buffer])}'], { type: 'text/javascript' })));
      OBR.onmessage = function (e) { var f = PEDIDOS[e.data.id]; delete PEDIDOS[e.data.id]; if (f) f(new Uint8ClampedArray(e.data.b), e.data.p); };
      OBR.onerror = function () { OBR = false; Object.keys(PEDIDOS).forEach(function (q) { PEDIDOS[q](null); delete PEDIDOS[q]; }); };
    } catch (e) { OBR = false; } return OBR;
  }
  /* Devuelve una dirección con la foto realzada, o null si el navegador no deja leerla (otro dominio, file://) */
  function fotoRealzada(url, k, nit, p) {
    return new Promise(function (si, no) {
      var im = new Image(); im.onerror = no; im.onload = function () {
        try {
          var c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); var I = x.getImageData(0, 0, w, h);
          var fin = function (d, q) { if (!d) return si(null); x.putImageData(new ImageData(d, w, h), 0, 0); c.toBlob(function (b) { si(b ? { src: URL.createObjectURL(b), p: q } : null); }, q.op ? 'image/jpeg' : 'image/png', .93); };
          var o = obrero(); if (o) { var id = ++NUM; PEDIDOS[id] = fin; o.postMessage({ id: id, b: I.data.buffer, w: w, h: h, k: k, n: nit, p: p }, [I.data.buffer]); } else fin(I.data, realzar(I.data, w, h, k, nit, p));
        } catch (e) { si(null); }
      }; im.src = url;
    });
  }

  class VisorFotos extends HTMLElement {
    static get observedAttributes() { return ['titulo', 'base-path', 'fotos', 'miniaturas', 'epigrafes', 'segundos', 'autoplay', 'descargar', 'vista', 'inicio',
      'epigrafe-placa', 'alto', 'alto-desktop', 'alto-tablet', 'alto-mobile', 'controles', 'controles-color', 'ahorro', 'foto-borde', 'foto-borde-ancho', 'foto-borde-ancho-mobile', 'realce', 'nitidez', 'realce-excepto', 'letrero', 'letrero-efecto', 'letrero-velocidad', 'letrero-color', 'letrero-fuente', 'letrero-alto', 'letrero-alto-mobile', 'letrero-ajuste',
      'marco', 'marco-color', 'marco-imagen', 'marco-corte', 'marco-modo', 'marco-solape', 'marco-lado', 'marco-esquina', 'destellos', 'marco-ancho', 'marco-ancho-mobile', 'esquinas', 'esquinas-ancho', 'esquinas-ancho-mobile', 'icono', 'icono-disparo', 'icono-flash', 'icono-mueve', 'icono-lugar', 'icono-ancho', 'icono-ancho-mobile', 'efectos',
      'personaje', 'personaje-lugar', 'personaje-ancho', 'personaje-ancho-mobile', 'personaje-mueve', 'personaje-flash', 'personaje-espejar', 'personaje-lugar-mobile', 'personaje-espejar-mobile', 'movimiento', 'color-efectos',
      'wallpaper', 'wallpaper-mobile', 'wallpaper-modo', 'wallpaper-velo', 'wallpaper-desenfoque']; }
    constructor() { super(); this.attachShadow({ mode: 'open' }); }

    connectedCallback() {
      this._pedir();
      this._alSalir = () => {
        var on = this.shadowRoot.fullscreenElement === this._card;
        if (!on && this._llena === 'real') this._ponerLlena(false); 
      };
      this._alOcultar = () => { this._reloj(); if (this._lienzo) this._animarPolvo(); };
      document.addEventListener('fullscreenchange', this._alSalir);
      document.addEventListener('visibilitychange', this._alOcultar);
    }
    disconnectedCallback() {
      this._limpiar(); if (this._llena) this._salir();
      document.removeEventListener('fullscreenchange', this._alSalir);
      document.removeEventListener('visibilitychange', this._alOcultar);
    }
    attributeChangedCallback(n, a, b) { if (a !== b && this._armado) this._pedir(); }
    _pedir() { if (this._pend) return; this._pend = true; Promise.resolve().then(() => { this._pend = false; if (this.isConnected) this._armar(); }); }
    _limpiar() {
      cancelAnimationFrame(this._raf); this._raf = 0; cancelAnimationFrame(this._rafP); this._rafP = 0; clearTimeout(this._tRitmo); clearTimeout(this._tToque); clearTimeout(this._tRueda);
      if (this._cron) { this._cron.onfinish = null; this._cron.cancel(); this._cron = null; }
      (this._blobs || []).forEach(function (u) { URL.revokeObjectURL(u); }); this._blobs = []; this._gen = (this._gen || 0) + 1;
      if (this._ro) this._ro.disconnect(); if (this._io) this._io.disconnect();
    }
    /* Un nombre suelto ("laurel.webp") se busca en base-path; una ruta con / se usa tal cual */
    _ruta(u) { var b = this._at('base-path'); return !u || !b || /[\/:]/.test(u) ? u : b + (/\/$/.test(b) ? '' : '/') + u; }
    _at(n) { return (this.getAttribute(n) || '').trim(); }

    /* fotos: "1-20.jpg" · "0.webp, 1-20.jpg" · ["a.jpg", {"src":"b.jpg","titulo":"…"}] */
    _leer() {
      var t = this._at('fotos'), s = [], epi = {}, abs = /^(https?:|data:|blob:|\/|\.\.?\/)/, base = this._at('base-path'), mini = this._at('miniaturas');
      if (base && !/\/$/.test(base)) base += '/'; if (mini && !/\/$/.test(mini)) mini += '/';
      try { if (this._at('epigrafes')) epi = json(this._at('epigrafes')); } catch (e) { console.warn('[visor-fotos] epigrafes no es un JSON válido: ' + e.message); }
      var sinExt = {}; Object.keys(epi).forEach(function (k) { sinExt[k.replace(/\.\w+$/, '')] = epi[k]; });      // "1.webp" también vale para 1.jpg
      if (t[0] === '[') { try { s = json(t).map(function (f) { return typeof f === 'string' ? { src: f } : f; }); } catch (e) { console.warn('[visor-fotos] fotos no es un JSON válido: ' + e.message); } }
      else t.split(',').forEach(function (p) {
        p = p.trim(); if (!p) return; var m = p.match(/^(\d+)-(\d+)(\.\w+)$/);
        if (!m) s.push({ src: p }); else for (var i = +m[1]; i <= +m[2]; i++) s.push({ src: i + m[3] });
      });
      return s.filter(function (f) { return f && f.src; }).map(function (f) {
        var n = f.src, url = abs.test(n) ? n : base + n;
        return { url: url, titulo: f.titulo || epi[n] || sinExt[n.replace(/\.\w+$/, '')] || '', r: .75, nombre: n, mini: f.mini ? (abs.test(f.mini) ? f.mini : base + f.mini) : mini && !abs.test(n) ? base + mini + n.replace(/\.\w+$/, '.webp') : url };
      });
    }

    _armar() {
      this._limpiar(); if (this._llena) this._salir();
      this._armado = true; var F = this._f = this._leer(), n = F.length;
      this._i = tope((parseInt(this._at('inicio'), 10) || 1) - 1, 0, Math.max(0, n - 1)); this._pos = this._i; this._v = 0; this._z = { s: 1, x: 0, y: 0 };
      this._seg = parseFloat(this._at('segundos')) || 4; this._anda = this.hasAttribute('autoplay') && this._at('autoplay') !== 'off' && !QUIETO.matches;
      var R = this.shadowRoot; R.innerHTML = '<style>' + CSS + '</style>'; if (!n) return;
      var B = function (a, t, i, c) { return '<button type="button" class="b ' + (c || '') + '" data-a="' + a + '" aria-label="' + t + '" title="' + t + '">' + ico(i) + '</button>'; };
      var c = this._card = el('section', 'card'); c.setAttribute('aria-label', this._at('titulo') || 'Galería de fotos');
      c.innerHTML = '<img class="aura" alt=""><img class="aura" alt=""><div class="escena" tabindex="0" role="group" aria-label="Fotos. Usá las flechas para pasar"></div>' +
        B('prev', 'Foto anterior', 'prev', 'lado i') + B('next', 'Foto siguiente', 'next', 'lado d') +
        '<div class="todas"></div><div class="arriba"><h2></h2>' + (n > 1 ? B('play', 'Pasar solas', 'play', 'no-grilla') : '') + B('zoom', 'Acercar', 'mas', 'no-grilla') +
        (this.hasAttribute('descargar') && this._at('descargar') !== 'off' ? B('bajar', 'Descargar la foto', 'bajar', 'no-grilla') : '') +
        (n > 1 ? B('todas', 'Ver todas', 'todas') : '') + B('llena', 'Pantalla completa', 'llena') + '</div>' +
        '<div class="abajo"><div class="pie" aria-live="polite"><div class="placa"><b></b><span></span></div></div>' + (n > 1 ? '<div class="peli" aria-hidden="true"></div>' : '') + '</div><div class="tiempo"></div>';
      R.appendChild(this._vestir(c));
      var q = function (s) { return c.querySelector(s); };
      this._esc = q('.escena'); this._peli = q('.peli'); this._todas = q('.todas'); this._auras = c.querySelectorAll('.aura'); this._tiempo = q('.tiempo');
      q('h2').textContent = this._at('titulo');

      this._s = F.map((f, i) => {
        var d = el('div', 'foto'), l = el('div', 'lupa'), m = el('img'), so = el('div', 'sombra'); d._i = i; m.alt = ''; m.decoding = 'async'; m.draggable = false;
        l.appendChild(m); d.appendChild(l); d.appendChild(so); this._esc.appendChild(d);
        var cu = null, ci = null; if (this._peli) { cu = el('div', 'cu'); ci = el('img'); ci.alt = ''; ci.draggable = false; cu.appendChild(ci); this._peli.appendChild(cu); }
        var g = el('button'), gi = el('img'); g.type = 'button'; g.setAttribute('aria-label', 'Ver foto ' + (i + 1) + (f.titulo ? ': ' + f.titulo : '')); gi.alt = ''; g.appendChild(gi); g.style.setProperty('--r', f.r);
        g.onclick = () => this._desdeGrilla(i); this._todas.appendChild(g);
        return { d: d, l: l, m: m, so: so, cu: cu, ci: ci, g: g, gi: gi, full: null };
      });
      this._todas.appendChild(el('i'));

      c.addEventListener('click', (e) => { var b = e.target.closest('[data-a]'); if (b) this._accion(b.dataset.a); });
      c.addEventListener('keydown', (e) => this._tecla(e));
      this._gestos();
      if (this._peli) this._raspar();
      this._ro = new ResizeObserver(() => this._medir()); this._ro.observe(c); this._medir(); this._elegir();
      this._io = new IntersectionObserver((es) => {
        var e = es[es.length - 1]; if (e.isIntersecting && !this._cargo) this._cargar(); this._visible = e.isIntersecting && e.intersectionRatio > .4; this._caja.classList.toggle('quieto-ef', !e.isIntersecting); if (this._visible) this._estreno(); this._reloj(); this._animarPolvo();
      }, { rootMargin: '300px 0px', threshold: [0, .4, .6] });
      this._cargo = false; this._io.observe(c);
      if (this._at('vista') === 'todas') this._grilla(true, true);
    }

    /* ── Opcionales: marco, esquinas, icono y efectos ── */
    _vestir(c) {
      var caja = this._caja = el('div', 'caja'), m = this._at('marco'), ef = this._at('efectos').toLowerCase().split(/[\s,]+/), dentro = c;
      this._ef = {}; EFECTOS.forEach((x) => { this._ef[x] = ef.indexOf(x) >= 0 || ef[0] === 'todos'; });
      var ah = this._at('ahorro'), nv = navigator, tactil = matchMedia('(pointer:coarse)').matches;
      // celular modesto según lo que informa: poca memoria, pocos núcleos o ahorro de datos
      if (ah === 'siempre' || (ah === 'mobile' && (tactil || innerWidth < 769)) || (ah !== 'no' && (this._leve || (tactil && (nv.deviceMemory <= 2 || nv.hardwareConcurrency <= 2 || (nv.connection && nv.connection.saveData)))))) { this._ef.polvo = this._ef.brillo = this._ef.revelado = false; caja.classList.add('leve'); }
      this._vigilar = tactil && ah !== 'no' && (this._ef.polvo || this._ef.brillo);
      this._mov = this._at('movimiento') || 'plano'; this._disparada = this._i; this._estrenada = false; this._marco = null; this._ico = null; this._esq = [];
      var mi = this._ruta(this._at('marco-imagen')), ml = this._ruta(this._at('marco-lado')), me = this._ruta(this._at('marco-esquina')), conIm = this._conIm = !!(mi || ml);
      if (conIm || (m && m !== 'no')) {
        var ma = this._marco = el('div', 'marco'), fr = el('div', 'franja'), bi = this._bisel = el('div', 'bisel');
        if (conIm) {
          var U = function (u) { return 'url("' + u.replace(/"/g, '%22') + '")'; }, pz = el('div', 'pieza ' + (mi ? 'una' : 'dos')); ma.classList.add('m-imagen');
          if (mi) {
            var co = this._at('marco-corte') || '33.33%', mo = { estirar: 'stretch', repetir: 'repeat' }[this._at('marco-modo')] || 'round';
            pz.style.borderImage = U(mi) + ' ' + co.replace(/px/g, '') + ' ' + mo;
          } else {
            for (var z = 0; z < 4; z++) { var la = el('i', 'l' + z); la.style.backgroundImage = U(ml); pz.appendChild(la); if (me) { var eq = el('b', 'e' + z); eq.style.backgroundImage = U(me); pz.appendChild(eq); } }
          }
          [mi || ml, !mi && me].forEach(function (u) { if (u) { var t = new Image(); t.onerror = function () { console.warn('[visor-fotos] no se pudo cargar la imagen del marco ' + u); }; t.src = u; } });
          ma.appendChild(pz);
        } else if (MARCOS.indexOf(m) >= 0) ma.classList.add('m-' + m); else if (window.CSS && window.CSS.supports('color', m)) ma.style.setProperty('--m', m); else console.warn('[visor-fotos] marco "' + m + '" no existe; van: ' + MARCOS.join(', ') + ' o un color');
        bi.appendChild(c); fr.appendChild(bi); ma.appendChild(fr); dentro = ma;
        if (!conIm && this._at('marco-color')) ma.style.setProperty('--m', this._at('marco-color'));
        if (this._ef.destellos) ma.appendChild(this._destellar());
        if (this._ef.brillo && !conIm) { var lu = el('div', 'luz'); lu.appendChild(el('i')); ma.appendChild(lu); }
      }
      caja.appendChild(dentro);
      if (this._at('esquinas')) {
        var L = this._at('esquinas').split(',').map((x) => this._ruta(x.trim()));
        for (var k = 0; k < 4; k++) { var u = L.length === 1 ? L[0] : L[k]; if (!u) continue; var im = el('img', 'esq'); im.alt = ''; im.onerror = function () { this.remove(); }; im.src = u; im._k = k; im._sola = L.length === 1; dentro === c ? caja.appendChild(im) : this._marco.appendChild(im); this._esq.push(im); }
      }
      var ic = this._at('icono');
      if (ic && ic !== 'no') {
        var w = this._ico = el('div', 'icono'), d = el('div'); this._icoMov = this._at('icono-mueve') || 'riel'; if (/^(flotar|hamaca)$/.test(this._icoMov)) { var env = el('div', this._icoMov); env.appendChild(d); w.appendChild(env); } else w.appendChild(d);
        if (ic === 'camara') d.innerHTML = CAMARA; else { var ii = el('img'); ii.alt = ''; ii.src = this._ruta(ic); ii.onload = () => this._vestirMedidas(); ii.onerror = () => { w.remove(); this._ico = null; caja.style.paddingTop = ''; }; d.appendChild(ii); d.style.position = 'relative';
          if (this._at('icono-disparo')) { var i2 = el('img', 'disp'); i2.alt = ''; i2.onerror = function () { i2.remove(); console.warn('[visor-fotos] no se pudo cargar icono-disparo'); }; i2.src = this._ruta(this._at('icono-disparo')); d.appendChild(i2); }
          var fl = this._at('icono-flash').match(/^(-?[\d.]+)%?[\s,]+(-?[\d.]+)%?$/); if (fl) { var lz = el('div', 'foco'); lz.style.left = fl[1] + '%'; lz.style.top = fl[2] + '%'; d.appendChild(lz); w.classList.add('con-luz'); } }
        caja.appendChild(w); this._icoD = d;
      }
      if (this._at('controles') === 'tachuela') { c.classList.add('tachas'); if (this._at('controles-color')) c.style.setProperty('--tc', this._at('controles-color')); }
      var epl = this._at('epigrafe-placa'); if (epl && epl !== 'no') { c.classList.add('con-placa'); c.style.setProperty('--pl', { oro: '#f0b93a', plata: '#c3cad2', blanco: '#f4f1ea' }[epl] || epl); }
      var fb = this._at('foto-borde');
      if (fb && fb !== 'no') {
        c.classList.add('con-borde'); c.style.setProperty('--fc', { blanco: '#fff', oro: 'linear-gradient(145deg,#fff3bd,#e3b23a 28%,#a87412 52%,#f8dc84 76%,#c08a1c)', plata: 'linear-gradient(145deg,#fff,#bcc5cf 30%,#7f8a96 52%,#f3f6f9 76%,#a4aeb9)' }[fb] || (fb.indexOf(',') > 0 && fb.indexOf('(') < 0 ? 'linear-gradient(145deg,' + fb + ')' : fb));
      }
      this._per = null; var pe = this._at('personaje');
      if (pe && pe !== 'no') {
        var po = this._per = el('div', 'perso'), mv = this._at('personaje-mueve') || 'vaiven';
        var pm = el('div', 'mov ' + mv), ps = this._perS = el('div', 'salto'), pi = el('img'); pi.alt = ''; pi.draggable = false;
        pi.onload = () => { this._perOk = true; if (this._estrenada) po.classList.add('esta'); }; pi.onerror = () => { po.remove(); this._per = null; c.classList.remove('con-perso'); console.warn('[visor-fotos] no se pudo cargar el personaje ' + pi.src); };
        this._perOk = false; pi.src = this._ruta(pe); ps.appendChild(pi); pm.appendChild(ps); po.appendChild(pm); c.appendChild(po); c.classList.add('con-perso');
        var pf = this._at('personaje-flash').match(/^(-?[\d.]+)%?[\s,]+(-?[\d.]+)%?$/); if (pf) { var pl = el('div', 'foco'); pl.style.left = pf[1] + '%'; pl.style.top = pf[2] + '%'; ps.appendChild(pl); }
      }
      this._let = null; if (this._at('letrero')) this._armarLetrero(caja);
      if (this._ef.flash) c.appendChild(this._dest = el('div', 'destello'));
      if (this._ef.polvo || this._ef.confeti) { c.appendChild(this._lienzo = el('canvas', 'polvo')); this._motas = []; this._papel = []; } else this._lienzo = null;
      if (this._ef.inclinar && !QUIETO.matches && matchMedia('(hover:hover)').matches) {
        caja.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'touch') return; if (e.buttons || this._z.s > 1 || this._llena) { dentro.style.transform = ''; return; }
          var q = caja.getBoundingClientRect(); dentro.style.transition = 'transform .25s ease-out'; dentro.style.transform = 'perspective(1500px) rotateX(' + ((.5 - (e.clientY - q.top) / q.height) * 5).toFixed(2) + 'deg) rotateY(' + (((e.clientX - q.left) / q.width - .5) * 6).toFixed(2) + 'deg)';
        });
        caja.addEventListener('pointerleave', function () { dentro.style.transition = 'transform .7s ease-out'; dentro.style.transform = ''; });
      }
      this._aire = el('div', 'aire'); this._aire.appendChild(caja); this._vestirMedidas(); return this._aire;
    }
    /* Letrero detrás del icono. Frases separadas con | */
    _armarLetrero(caja) {
      if (!this._at('letrero-fuente') && !document.querySelector('link[data-visor-fotos]')) { var l = el('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap'; l.setAttribute('data-visor-fotos', ''); document.head.appendChild(l); }
      var F = this._frases = this._at('letrero').split('|').map(function (x) { return x.trim(); }).filter(Boolean), h = this._let = el('h2', 'letrero'), co = this._at('letrero-color').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      h.setAttribute('aria-label', F.join('. ')); h.appendChild(el('span')).setAttribute('aria-hidden', 'true');
      if (co.length) h.style.setProperty('--lc', 'linear-gradient(180deg,' + co.concat(co.length < 2 ? co : []).join(',') + ')');
      if (this._at('letrero-fuente')) h.style.setProperty('--lf', this._at('letrero-fuente'));
      caja.insertBefore(h, caja.firstChild); this._letW = 0;
      if (document.fonts && document.fonts.load) document.fonts.load('40px "Archivo Black"').then(() => { this._letW = 0; if (this._let === h) this._llenarLetrero(); }, function () { });
    }
    _llenarLetrero() {
      var h = this._let, W = h.clientWidth, t = h.style.getPropertyValue('--lt'), clave = W + '/' + t; if (!W || this._letW === clave) return; this._letW = clave;
      var s = h.firstChild, corre = this._at('letrero-efecto') !== 'fijo' && !QUIETO.matches, una = (cierre) => { this._frases.forEach((f, k) => { var b = el('b'); b.textContent = f; s.appendChild(b); if (cierre || k < this._frases.length - 1) { var i = el('i'); i.textContent = '★'; s.appendChild(i); } }); };
      s.textContent = ''; h.classList.toggle('corre', corre); h.classList.toggle('quieta', !corre); una(corre); if (!corre) return;
      var u = s.getBoundingClientRect().width || 1, n = Math.ceil(W / u) + 1; for (var k = 1; k < n; k++) una(true);
      h.style.setProperty('--lu', u + 'px'); h.style.setProperty('--ld', u / (parseFloat(this._at('letrero-velocidad')) || 55) + 's');
    }
    /* Cada estrellita elige otro punto del marco cada vez que se apaga */
    _destellar() {
      var c = el('div', 'chisp'), n = tope(parseInt(this._at('destellos'), 10) || 9, 1, 40), col = this._at('color-efectos'); if (col) c.style.setProperty('--cd', col);
      var ubicar = function (i) {
        var l = Math.random() * 4 | 0, p = (2 + Math.random() * 96).toFixed(1) + '%', m = 'calc(var(--w)/2)', f = 'calc(100% - var(--w)/2)';
        i.style.left = l === 0 || l === 2 ? p : l === 1 ? f : m; i.style.top = l === 1 || l === 3 ? p : l === 2 ? f : m; i.style.setProperty('--t', (innerWidth < 769 ? 12 + Math.random() * 8 : 14 + Math.random() * 16).toFixed(0) + 'px');
      };
      for (var k = 0; k < n; k++) { var i = el('i'); i.style.setProperty('--d', (2.4 + Math.random() * 2).toFixed(2) + 's'); i.style.setProperty('--r', (-Math.random() * 4).toFixed(2) + 's'); ubicar(i); i.addEventListener('animationiteration', function () { ubicar(this); }); c.appendChild(i); }
      return c;
    }
    /* Fondo propio dentro del visor. Si la imagen no carga, queda el fondo que toma los colores de la foto */
    _tapizar() {
      if (!this._cargo) return; var c = this._card, t = c.querySelector('.tapiz'), u = c.classList.contains('angosta') && this._at('wallpaper-mobile') || this._at('wallpaper');
      u = this._ruta(u); if (!u) return; if (!t) { t = el('div', 'tapiz'); t.appendChild(el('i')); c.insertBefore(t, this._esc); }
      if (t._u === u) return; t._u = u;
      var v = parseFloat(this._at('wallpaper-velo')); if (v > 1) v /= 100; if (v >= 0) t.style.setProperty('--velo', Math.min(1, v));
      t.style.setProperty('--des', (parseFloat(this._at('wallpaper-desenfoque')) || 0) + 'px'); t.classList.toggle('repite', this._at('wallpaper-modo') === 'repetir');
      var im = new Image(); im.onload = function () { if (t._u === u) { t.firstChild.style.backgroundImage = 'url("' + im.src.replace(/"/g, '%22') + '")'; t.classList.add('on'); setTimeout(function () { if (t._u === u) c.classList.add('con-tapiz'); }, 700); } };
      im.onerror = function () { console.warn('[visor-fotos] no se pudo cargar el wallpaper ' + u); }; im.src = u;
    }
    /* Alto total pedido (marco, esquinas, icono y letrero incluidos) según la ventana: celular < 769, tablet 769 a 1024, escritorio desde 1025 */
    _altoPedido() {
      var w = innerWidth, v = this._at(w < 769 ? 'alto-mobile' : w < 1025 ? 'alto-tablet' : 'alto-desktop') || this._at('alto'), m = v.match(/^([\d.]+)\s*(px|vh|svh|dvh|%)?$/);
      if (!v || v === 'auto') return null; if (!m || !(+m[1] > 0)) { if (this._altoMal !== v) console.warn('[visor-fotos] alto "' + v + '" no se entiende; va en px (640) o en parte de la pantalla (90vh)'); this._altoMal = v; return null; }
      var vh = m[2] && m[2] !== 'px'; return { css: m[1] + (vh ? (m[2] === '%' ? 'vh' : m[2]) : 'px'), px: vh ? innerHeight * m[1] / 100 : +m[1] };
    }
    _vestirMedidas() {
      var hr = this.getBoundingClientRect(); this._aire.style.setProperty('--a', Math.max(0, Math.floor(Math.min(hr.left, document.documentElement.clientWidth - hr.right))) + 'px');
      var A = this.clientWidth || 1240, ang = A < 769, alt = this._altoPedido(), esc = alt ? tope(alt.px / (ang ? 720 : 820), .5, 1) : 1,      // si el alto pedido es chico, los adornos se achican con él
        px = (n, de, mo) => (parseFloat(this._at(n + (ang ? '-mobile' : ''))) || (ang && parseFloat(this._at(n)) * .6) || (ang ? mo : de)) * (/^foto-borde/.test(n) ? 1 : esc);
      var mw = this._marco ? (this._conIm ? px('marco-ancho', 46, 28) : this._at('marco') === 'filete' ? px('marco-ancho', 14, 11) : px('marco-ancho', 34, 18)) : 0, sol = this._conIm ? Math.min(mw, (parseFloat(this._at('marco-solape')) || 0) * (ang ? mw / (parseFloat(this._at('marco-ancho')) || 46) : 1)) : 0, ex = (mw - sol) * 2; if (mw) { this._marco.style.setProperty('--w', mw + 'px'); this._marco.style.setProperty('--sol', sol + 'px'); }
      if (this._per) {
        var dato = (n) => { var k = n + '-mobile'; return this.getAttribute(ang && this.hasAttribute(k) ? k : n); }, es = dato('personaje-espejar');
        this._per.classList.toggle('izq', dato('personaje-lugar') === 'izquierda'); this._per.classList.toggle('espejo', es !== null && es !== 'off' && es !== 'no');
      }
      if (this._card) { var pw = this._per && ang ? Math.min(px('personaje-ancho', 250, 178), A * .55) : 0; this._pw = pw; this._card.classList.toggle('perso-grande', pw > 130); this._card.classList.toggle('perso-izq', !!this._per && this._per.classList.contains('izq')); }
      if (this._card) this._card.style.setProperty('--fb', px('foto-borde-ancho', 3, 2) + 'px');
      if (this._card) this._card.style.setProperty('--pw', Math.min(px('personaje-ancho', 250, 178), ang ? A * .55 : A * .202) + 'px');      // en tablet no tapa el epígrafe
      this._esq.forEach((im) => {
        var w = px('esquinas-ancho', 116, 66), k = im._k, der = k === 1 || k === 2, ab = k > 1, q = -w * .34 + 'px'; this._caja.style.setProperty('--esq', w + 'px'); this._caja.classList.add('con-esq'); im.style.width = w + 'px';
        im.style.left = der ? '' : q; im.style.right = der ? q : ''; im.style.top = ab ? '' : q; im.style.bottom = ab ? q : ''; im.style.transform = (der ? 'scaleX(-1) ' : '') + (im._sola ? 'rotate(' + (ab ? 0 : -28) + 'deg)' : '');
      });
      var arr = this._esq.length ? px('esquinas-ancho', 116, 66) * .34 : 0; if (!ang || alt) ex += arr * 2; else arr = 0;      // las esquinas sobresalen del marco
      if (this._ico) {
        var w = px('icono-ancho', 104, 68), h; this._ico.style.width = w + 'px'; h = this._ico.offsetHeight || w * .77; this._icoW = w;
        var hun = 6 + sol * .5; this._caja.style.paddingTop = Math.max(0, h - hun) + 'px'; this._ico.style.top = '0'; ex += Math.max(0, h - hun - arr); this._moverIcono();
      }
      if (this._let) {
        var zona = this._ico ? parseFloat(this._caja.style.paddingTop) || 0 : px('letrero-alto', 76, 50), lt = Math.round(px('letrero-alto', 0, 0) || zona * (this._ico ? .62 : .72));
        if (!this._ico) { this._caja.style.paddingTop = zona + 'px'; ex += Math.max(0, zona - arr); }
        this._let.style.height = zona + lt * .18 + (parseFloat(this._at('letrero-ajuste')) || 0) + 'px'; this._let.style.setProperty('--lt', lt + 'px'); this._llenarLetrero();
      }
      this._caja.style.setProperty('--extra', ex + 'px');
      ['--vf-alto', '--vf-alto-mobile'].forEach((k) => { if (alt) this._caja.style.setProperty(k, 'max(220px,calc(' + alt.css + ' - ' + ex.toFixed(1) + 'px))'); else this._caja.style.removeProperty(k); });
    }
    /* riel: el icono avanza por el borde de arriba según la foto que se ve */
    _moverIcono() {
      if (!this._ico) return; var W = this._caja.clientWidth, n = this._f.length, m = Math.max(16, W * .05), lib = W - m * 2 - this._icoW, x, g = 0, lu = this._at('icono-lugar');
      if (this._icoMov === 'riel') { x = m + lib * (n > 1 ? tope(this._pos / (n - 1), 0, 1) : .5); g = tope(this._v * 2.4, -13, 13); } else x = lu === 'derecha' ? m + lib : lu === 'centro' ? m + lib / 2 : m;
      this._ico.style.transform = 'translate3d(' + x + 'px,0,0)'; if (this._icoMov === 'riel') this._icoD.style.transform = 'rotate(' + g + 'deg)';
    }
    _estreno() {
      if (this._estrenada) return; this._estrenada = true; if (this._per && this._perOk) this._per.classList.add('esta'); if (QUIETO.matches || !this._card.animate) return;
      if (this._ef.diafragma) {
        var hoja = function (rad, ang) { var p = []; for (var k = 0; k < 8; k++) { var a = (ang + k * 45) * Math.PI / 180; p.push('calc(50% + ' + (rad * Math.cos(a)).toFixed(1) + 'px) calc(50% + ' + (rad * Math.sin(a)).toFixed(1) + 'px)'); } return 'polygon(' + p.join(',') + ')'; };
        var R = Math.hypot(this._W, this._H) / 2 * 1.12;
        this._card.animate([{ clipPath: hoja(0, -80) }, { clipPath: hoja(R * .22, -45), offset: .4, easing: 'cubic-bezier(.6,0,.2,1)' }, { clipPath: hoja(R, 22) }], { duration: 1500, easing: 'ease-out' });
      }
      if (this._vigilar) this._tRitmo = setTimeout(() => this._ritmo(1), 3500);
      setTimeout(() => this._disparo(), this._ef.diafragma ? 750 : 250);
    }
    /* Al llegar a una foto: la cámara dispara, destello y revelado. Como mucho un destello por segundo */
    _disparo() {
      var i = this._i, o = this._s[i]; this._disparada = i; if (QUIETO.matches || !this._card.animate) return;
      var ya = performance.now(), puede = !this._uf || ya - this._uf > 1000;
      if (this._ico) {
        this._ico.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.07,.86)', offset: .22 }, { transform: 'translateY(-7px) scale(.97,1.06)', offset: .55 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
        var ir = this._ico.querySelector('.iris'), fo = this._ico.querySelector('.foco');
        if (ir) ir.animate([{ transform: 'scale(1)' }, { transform: 'scale(.36)', offset: .35 }, { transform: 'scale(1)' }], { duration: 460 });
        var di = this._ico.querySelector('.disp'); if (di && puede) di.animate([{ opacity: 0 }, { opacity: 1, offset: .07 }, { opacity: 1, offset: .82 }, { opacity: 0 }], { duration: 950 });
        if ((fo || di) && puede) this._uf = ya;
        if (fo && puede) fo.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 0 }], { duration: 620 });
      }
      if (this._per) {
        this._perS.animate([{ transform: 'none' }, { transform: 'scale(1.04,.94)', offset: .2 }, { transform: 'translateY(-5%) scale(.98,1.04)', offset: .5 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
        var lf = this._perS.querySelector('.foco'); if (lf && puede) { this._uf = ya; lf.animate([{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 700 }); }
      }
      if (this._ef.flash && puede) { this._uf = ya; this._dest.animate([{ opacity: 0 }, { opacity: .72, offset: .16 }, { opacity: 0 }], { duration: 620, easing: 'ease-out' }); }
      if (this._ef.revelado) o.l.animate([{ filter: 'sepia(.7) saturate(.25) brightness(1.7) contrast(.65)' }, { filter: 'sepia(.35) saturate(.7) brightness(1.2) contrast(.85)', offset: .45 }, { filter: 'none' }], { duration: 1300, easing: 'ease-out' });
      if (this._ef.confeti && i === this._f.length - 1 && i) this._tirarConfeti();
    }
    /* Mide la fluidez real. Si dos veces seguidas anda por debajo de unos 36 cuadros por segundo, apaga brillo y polvo */
    _ritmo(vez) {
      var gen = this._gen, T = [], a = 0, paso = (t) => {
        if (gen !== this._gen || !this.isConnected) return;
        if (!this._visible || document.hidden) { this._tRitmo = setTimeout(() => this._ritmo(vez), 2000); return; }
        if (a) T.push(t - a); a = t; if (T.length < 70) { requestAnimationFrame(paso); return; }
        T.sort(function (x, y) { return x - y; }); if (T[35] < 28) return;
        if (vez < 2) this._tRitmo = setTimeout(() => this._ritmo(2), 3000); else this._aliviar();
      };
      requestAnimationFrame(paso);
    }
    _aliviar() {
      this._leve = true; this._ef.polvo = this._ef.brillo = this._ef.revelado = false; this._caja.classList.add('leve'); this._motas = [];
      var l = this._marco && this._marco.querySelector('.luz'); if (l) { l.style.transition = 'opacity .8s'; l.style.opacity = 0; setTimeout(function () { l.remove(); }, 900); }
    }
    _tirarConfeti() {
      var W = this._W, H = this._H, C = ['#f4c542', '#e0455a', '#4aa3df', '#5bb974', '#ffffff', '#b77be0'];
      for (var k = 0; k < 130; k++) { var l = k % 2 ? 1 : -1; this._papel.push({ x: W / 2 - l * W * .46, y: H * .95, vx: l * (120 + Math.random() * W * .6), vy: -(H * .8 + Math.random() * H * .8), g: Math.random() * 6, vg: 4 + Math.random() * 9, t: 5 + Math.random() * 7, c: C[k % 6] }); }
      this._animarPolvo();
    }
    _animarPolvo() {
      if (!this._lienzo || this._rafP || QUIETO.matches) return; var L = this._lienzo, x = L.getContext('2d'), antes = 0, col = this._at('color-efectos') || '#ffe7ad', bri = null;
      var anda = () => (this._visible || this._llena) && !document.hidden && !this._enGrilla && (this._ef.polvo || this._papel.length) && L.isConnected;
      var paso = (ya) => {
        if (!anda()) { this._rafP = 0; x.clearRect(0, 0, L.width, L.height); return; }
        this._rafP = requestAnimationFrame(paso); var dt = Math.min(.05, (ya - (antes || ya)) / 1000); antes = ya;
        var W = this._W, H = this._H; if (L.width !== W || L.height !== H) { L.width = W; L.height = H; }
        x.clearRect(0, 0, W, H);
        if (this._ef.polvo) {
          if (!bri) { bri = document.createElement('canvas'); bri.width = bri.height = 64; var b = bri.getContext('2d'), gr = b.createRadialGradient(32, 32, 0, 32, 32, 32); b.fillStyle = col; gr.addColorStop(0, '#fff'); gr.addColorStop(.18, b.fillStyle); gr.addColorStop(1, 'rgba(255,255,255,0)'); b.fillStyle = gr; b.beginPath(); b.arc(32, 32, 32, 0, 7); b.fill(); }
          var M = this._motas, n = W < 769 ? 22 : 46; while (M.length < n) M.push({ x: Math.random(), y: Math.random(), p: .25 + Math.random(), f: Math.random() * 7 });
          x.globalCompositeOperation = 'lighter';
          M.forEach((m) => {
            m.y -= dt * .028 * m.p; m.x += dt * (.012 * Math.sin(ya / 1900 + m.f) - tope(this._v, -9, 9) * .035 * m.p);       // las motas acompañan el pase
            if (m.y < -.04) m.y = 1.04; if (m.x < -.04) m.x = 1.04; else if (m.x > 1.04) m.x = -.04;
            var t = 5 + 17 * m.p; x.globalAlpha = (.28 + .5 * Math.abs(Math.sin(ya / 1300 + m.f))) * .85; x.drawImage(bri, m.x * W - t / 2, m.y * H - t / 2, t, t);
          });
          x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
        }
        this._papel = this._papel.filter(function (c) {
          c.vy += 760 * dt; c.vx *= 1 - .9 * dt; c.vy *= 1 - .7 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.g += c.vg * dt;
          x.save(); x.translate(c.x, c.y); x.rotate(c.g * .6); x.scale(1, Math.cos(c.g)); x.fillStyle = c.c; x.fillRect(-c.t / 2, -c.t / 3, c.t, c.t * .66); x.restore(); return c.y < H + 30;
        });
      };
      this._rafP = requestAnimationFrame(paso);
    }

    /* Las miniaturas se piden recién cuando el visor está por aparecer */
    _cargar() {
      this._cargo = true; this._tapizar();
      this._f.forEach((f, i) => {
        var o = this._s[i];
        o.m.onload = () => { if (o.m.naturalWidth) { f.r = o.m.naturalWidth / o.m.naturalHeight; o.g.style.setProperty('--r', f.r); this._pedirMedida(); } };
        o.m.onerror = () => { if (f.mini !== f.url) { f.mini = f.url; [o.m, o.ci, o.gi].forEach(function (x) { if (x) x.src = f.url; }); } else { o.d.classList.add('rota'); console.warn('[visor-fotos] no se pudo cargar ' + f.url); } };
        this._conRealce(f, f.mini).then((u) => [o.m, o.ci, o.gi].forEach(function (x) { if (x) x.src = u; }));
      });
      this._elegir();
    }
    /* realce: suave | vivo | intenso | 0 a 100 */
    _nivel() {
      var v = this._at('realce').toLowerCase(), ni = parseFloat(this._at('nitidez')), k = { suave: .5, vivo: .85, intenso: 1.2, si: .85 }[v]; if (k === undefined) k = Math.min(1.4, (parseFloat(v) || 0) / 100 * 1.2);
      return { k: k, n: ni >= 0 ? Math.min(1, ni / 100) : k ? .45 : 0 };
    }
    _conRealce(f, url) {
      var N = this._nivel(), ex = this._at('realce-excepto').split(',').map(function (x) { return x.trim(); }), gen = this._gen;
      if (!(N.k || N.n) || ex.indexOf(f.nombre) >= 0) return Promise.resolve(url);
      return (url === f.mini || !f._listo ? Promise.resolve() : f._listo).then(() => {
        var pr = fotoRealzada(url, N.k, N.n, f._p).then((r) => { if (gen !== this._gen) { if (r) URL.revokeObjectURL(r.src); return url; } if (!r) { this._card.classList.add('realce-css'); return url; } f._p = r.p; this._blobs.push(r.src); return r.src; }, function () { return url; });
        if (url === f.mini) f._listo = pr; return pr;
      });
    }
    _pedirMedida() { if (this._pm) return; this._pm = requestAnimationFrame(() => { this._pm = 0; this._medir(); }); }

    /* ── Medidas y dibujo: todo depende de _pos (índice con decimales) ── */
    /* Alto que necesita el epígrafe más largo, para que ninguno pise la foto */
    _altoPie() {
      var c = this._card, pie = c.querySelector('.pie'), k = [c.clientWidth, c.className, this._pw].join(); if (this._pieK === k) return this._pieH;
      var x = pie.cloneNode(true), b = x.querySelector('b'), s = x.querySelector('span'), p = x.firstChild, m = 0, n = this._f.length; x.removeAttribute('aria-live'); x.setAttribute('aria-hidden', 'true');
      x.style.cssText = 'position:absolute;left:0;right:0;height:auto;visibility:hidden'; pie.parentNode.appendChild(x); s.textContent = n + ' de ' + n;
      this._f.forEach(function (f) { b.textContent = f.titulo; m = Math.max(m, p.offsetHeight); }); x.remove();
      this._pieK = k; return this._pieH = Math.max(m + 12, c.classList.contains('tachas') && c.classList.contains('angosta') && (!c.classList.contains('perso-grande') || this._llena || c.classList.contains('baja')) ? 54 : 36);
    }
    _medir() {
      this._vestirMedidas(); var c = this._card, W = c.clientWidth, H = c.clientHeight; if (!W || !H) return;
      var ang = (this._llena ? W : this.clientWidth) < 769; if (c.classList.contains('angosta') !== ang) { c.classList.toggle('angosta', ang); H = c.clientHeight; this._tapizar(); }
      var baja = H < 430; c.classList.toggle('baja', baja);      // con poco alto, la película le deja su lugar a la foto
      this._W = W; this._H = H;
      var ar = ang ? 62 : 64, film = (parseFloat(getComputedStyle(c.querySelector('.abajo')).paddingBottom) || 16) + (this._peli && !baja ? 60 : 0), pieH = this._altoPie(), sobra = c.classList.contains('perso-grande') && ang && !baja && !this._llena ? Math.max(0, this._pw * .76 - 24 - film) : 0, ab = (film += sobra) + pieH + 4, bw = W * (ang ? .88 : .82), bh = Math.max(120, H - ar - ab), gap = ang ? 12 : 26, x = 0, antes = 0;
      c.style.setProperty('--fe', sobra / 2 + 'px'); c.style.setProperty('--fy', ar + bh / 2 + 'px'); c.style.setProperty('--film', film + 'px'); c.style.setProperty('--pie', pieH + 'px');
      this._f.forEach((f, i) => {
        var w = Math.min(bw, bh * f.r), h = w / f.r, o = this._s[i], corr = w * .82;
        f.w = w; f.h = h; f.y = ar + (bh - h) / 2;
        if (i) x += antes / 2 + gap + corr / 2; f.x = x; antes = corr;
        o.d.style.width = w + 'px'; o.d.style.height = h + 'px'; o.d.style.marginLeft = -w / 2 + 'px';
      });
      if (this._z.s > 1) this._acercar(1);
      this._dibujar();
    }
    _dibujar() {
      if (!this._W) return; this._moverIcono();
      var F = this._f, n = F.length, p = this._pos, a = tope(Math.floor(p), 0, n - 1), b = Math.min(a + 1, n - 1), t = p - a, i;
      var cx = F[a].x + (F[b].x - F[a].x) * t; if (a === b) cx = F[a].x + (p - a) * (F[a].w + 26); if (p < 0) cx = F[0].x + p * (F[0].w + 26);
      for (i = 0; i < n; i++) {
        var f = F[i], o = this._s[i], d = i - p, k = Math.min(1, Math.abs(d)), s = 1 - .18 * k, x = f.x - cx + tope(d, -1, 1) * f.w * .09;   // la central crece y las vecinas le hacen lugar
        var fuera = Math.abs(x) - f.w / 2 > this._W / 2 + 40;
        var y = f.y, giro = '', osc = .5 * k, z = 0, c1 = tope(d, -1, 1);
        if (this._mov === '3d') { x = d === 0 ? 0 : c1 * (F[a].w * .32 + f.w * .3) + (d - c1) * f.w * .42; s = 1 - .1 * k; giro = ' perspective(1300px) rotateY(' + c1 * -46 + 'deg)'; z = 500 - Math.round(Math.abs(d) * 10); fuera = Math.abs(x) - f.w / 2 > this._W / 2 + 40; osc = .32 * k; }
        else if (this._mov === 'cartas') {
          z = 500 - Math.round(d * 10); if (d < 0) { x = d * (this._W * .5 + f.w * .75); y += d * d * 40; giro = ' rotate(' + d * 17 + 'deg)'; s = 1; osc = 0; fuera = d <= -1; }
          else { x = Math.min(d, 4) * 20; y -= Math.min(d, 4) * 7; giro = ' rotate(' + (i % 2 ? 1 : -1) * (2 + i % 3 * 1.6) * k + 'deg)'; s = 1 - .045 * Math.min(d, 4); osc = .1 * Math.min(d, 4); fuera = d > 4; }
        }
        o.d.style.visibility = fuera ? 'hidden' : ''; if (!fuera) { o.d.style.zIndex = z || ''; o.d.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + s + ')' + giro; o.so.style.opacity = osc; }
      }
      if (!this._peli) return;
      // película: la miniatura activa se abre a su ancho real, las demás quedan angostas
      var an = [], xs = [], q = 0;
      for (i = 0; i < n; i++) { var ab = Math.max(0, 1 - Math.abs(i - p)); an[i] = 30 + (Math.max(42, 56 * F[i].r) - 30) * ab; var se = 4 + 8 * ab; xs[i] = q + se + an[i] / 2; q += an[i] + se * 2 - 0; }
      this._xs = xs; var c0 = this._c0 = xs[a] + (xs[b] - xs[a]) * t;
      for (i = 0; i < n; i++) { var u = this._s[i].cu; u.style.width = an[i] + 'px'; u.style.transform = 'translate3d(' + (xs[i] - c0 - an[i] / 2) + 'px,0,0)'; }
    }

    /* Resorte hacia la foto elegida */
    _soltar() {
      if (QUIETO.matches) { this._pos = this._i; this._v = 0; this._dibujar(); return; }
      if (this._raf) return; var antes = performance.now();
      var paso = (ya) => {
        var dt = Math.min(.08, (ya - antes) / 1000) / 6; antes = ya;
        for (var k = 0; k < 6; k++) { this._v += (-150 * (this._pos - this._i) - 23 * this._v) * dt; this._pos += this._v * dt; }
        if (Math.abs(this._pos - this._i) < .0008 && Math.abs(this._v) < .01) { this._pos = this._i; this._v = 0; this._raf = 0; this._dibujar(); if (this._i !== this._disparada) this._disparo(); return; }
        if (this._i !== this._disparada && Math.abs(this._pos - this._i) < .25) this._disparo();
        this._dibujar(); this._raf = requestAnimationFrame(paso);
      };
      this._raf = requestAnimationFrame(paso);
    }
    _frenar() { cancelAnimationFrame(this._raf); this._raf = 0; }

    _ir(i) {
      i = tope(i, 0, this._f.length - 1); if (this._z.s > 1) this._acercar(1);
      var cambio = i !== this._i; this._i = i; if (cambio) this._elegir(); this._soltar(); this._reloj();
    }
    /* Actualiza lo que depende de la foto elegida (no la mueve) */
    _elegir() {
      var i = this._i, f = this._f[i], n = this._f.length, c = this._card, q = function (s) { return c.querySelector(s); };
      q('.pie b').textContent = f.titulo; q('.pie span').textContent = (i + 1) + ' de ' + n;
      var pr = q('[data-a=prev]'), nx = q('[data-a=next]'); pr.disabled = !i; nx.disabled = i === n - 1;
      this._s.forEach(function (o, k) { o.d.classList.toggle('act', k === i); if (k === i) o.g.setAttribute('aria-current', 'true'); else o.g.removeAttribute('aria-current'); });
      if (this._cargo) {
        clearTimeout(this._tFull); this._tFull = setTimeout(() => { [i, i + 1, i - 1].forEach((k) => this._completa(k)); }, this._rapido ? 180 : 0);
        var A = this._auras, on = this._aOn ? 1 : 0; if (this._auraI !== i) { this._auraI = i; A[1 - on].src = f.mini; A[1 - on].classList.add('on'); A[on].classList.remove('on'); this._aOn = !on; }
      }
      this.dispatchEvent(new CustomEvent('foto-cambio', { detail: { numero: i + 1, total: n, url: f.url }, bubbles: true, composed: true }));
    }
    _completa(k) {
      var f = this._f[k], o = this._s[k]; if (!f || o.full || f.mini === f.url) return;
      var im = o.full = el('img', 'full'); im.alt = f.titulo || 'Foto ' + (k + 1); im.decoding = 'async'; im.draggable = false;
      im.onload = function () { im.classList.add('on'); }; im.onerror = function () { im.remove(); }; o.l.appendChild(im); this._conRealce(f, f.url).then(function (u) { im.src = u; });
    }

    _accion(a) {
      var n = this._f.length;
      if (a === 'prev') this._ir(this._i - 1); else if (a === 'next') this._ir(this._i + 1);
      else if (a === 'play') { this._anda = !this._anda; if (this._anda && this._i === n - 1) this._ir(0); this._reloj(); }
      else if (a === 'zoom') this._acercar(this._z.s > 1 ? 1 : 2.2, null, null, true);
      else if (a === 'todas') this._grilla(!this._enGrilla);
      else if (a === 'llena') { if (this._llena) this._salir(); else this._entrar(); }
      else if (a === 'bajar') { var l = el('a'); l.href = this._f[this._i].url; l.download = l.href.split('/').pop().split('?')[0]; l.click(); }
    }
    _boton(a, i, t, on) { var b = this._card.querySelector('[data-a=' + a + ']'); if (!b) return; if (b._ico !== i) { b._ico = i; b.innerHTML = ico(i); } b.title = t; b.setAttribute('aria-label', t); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }

    _tecla(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key, n = this._f.length, ok = true;
      if (k === 'Escape') { if (this._z.s > 1) this._acercar(1, null, null, true); else if (this._enGrilla) this._grilla(false); else if (this._llena) this._salir(); else ok = false; }
      else if (this._enGrilla) ok = false;
      else if (k === 'ArrowRight') this._ir(this._i + 1); else if (k === 'ArrowLeft') this._ir(this._i - 1);
      else if (k === 'Home') this._ir(0); else if (k === 'End') this._ir(n - 1);
      else if (k === '+' || k === '=') this._acercar(this._z.s * 1.5, null, null, true); else if (k === '-') this._acercar(this._z.s / 1.5, null, null, true);
      else if (k === 'Enter' && this.shadowRoot.activeElement === this._esc) this._entrar();
      else ok = false;
      if (ok) e.preventDefault();
    }

    /* ── Zoom: (px,py) en coordenadas de la tarjeta queda fijo ── */
    _acercar(s, px, py, suave) {
      var z = this._z, f = this._f[this._i], o = this._s[this._i], x0 = this._W / 2 - f.w / 2, y0 = f.y;
      s = tope(s, 1, 6); if (s < 1.04) s = 1; if (px == null) { px = this._W / 2; py = y0 + f.h / 2; }
      var ix = (px - x0 - z.x) / z.s, iy = (py - y0 - z.y) / z.s; z.x = px - x0 - ix * s; z.y = py - y0 - iy * s; z.s = s;
      this._encuadrar(); o.l.style.transition = suave && !QUIETO.matches ? 'transform .32s cubic-bezier(.2,.8,.2,1)' : 'none'; this._lupa();
      var am = s > 1; if (am) { this._completa(this._i); this._frenar(); this._pos = this._i; this._v = 0; this._dibujar(); }
      if (am !== this._card.classList.contains('ampliada')) { this._card.classList.toggle('ampliada', am); this._boton('zoom', am ? 'menos' : 'mas', am ? 'Alejar' : 'Acercar', am); this._reloj(); }
    }
    _encuadrar() {
      var z = this._z, f = this._f[this._i], eje = function (v, lado, caja, ini) { var g = lado * z.s; return g <= caja ? (caja - g) / 2 - ini : tope(v, caja - g - ini, -ini); };
      if (z.s === 1) { z.x = z.y = 0; return; }
      z.x = eje(z.x, f.w, this._W, this._W / 2 - f.w / 2); z.y = eje(z.y, f.h, this._H, f.y);
    }
    _lupa() { var z = this._z; this._s[this._i].l.style.transform = z.s === 1 ? '' : 'translate(' + z.x + 'px,' + z.y + 'px) scale(' + z.s + ')'; }

    /* ── Dedo y mouse sobre las fotos ── */
    _gestos() {
      var E = this._esc, P = new Map(), g = null, pin = null, ult = 0, pto = (e) => { var r = this._card.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      var dos = function () { var a = Array.from(P.values()); return { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }; };
      E.addEventListener('pointerdown', (e) => {
        if (e.button) return; var p = pto(e); P.set(e.pointerId, p); try { E.setPointerCapture(e.pointerId); } catch (_) { }
        if (P.size === 2) { pin = dos(); pin.s = this._z.s; g = null; this._ir2(); return; }
        if (P.size > 2) return;
        var fo = e.target.closest('.foto'); this._frenar();
        g = { x: p.x, y: p.y, lx: p.x, ly: p.y, lt: e.timeStamp, v: 0, pos: this._pos, mov: false, foto: fo ? fo._i : -1, t: e.timeStamp };
        if (this._cron) this._cron.pause();
      });
      E.addEventListener('pointermove', (e) => {
        if (!P.has(e.pointerId)) return; var p = pto(e); P.set(e.pointerId, p);
        if (pin && P.size === 2) { var d = dos(), z = this._z; z.x += d.x - pin.x; z.y += d.y - pin.y; this._acercar(z.s * d.d / (pin.d || 1), d.x, d.y); pin.x = d.x; pin.y = d.y; pin.d = d.d; return; }
        if (!g) return; var dx = p.x - g.x, dy = p.y - g.y;
        if (!g.mov && Math.hypot(dx, dy) > 7) { g.mov = true; E.classList.add('arrastra'); }
        if (!g.mov) return;
        if (this._z.s > 1) { this._z.x += p.x - g.lx; this._z.y += p.y - g.ly; this._encuadrar(); this._s[this._i].l.style.transition = 'none'; this._lupa(); }
        else {
          var f = this._f[this._i], ancho = f.w * .9 + 26, np = g.pos - dx / ancho, m = this._f.length - 1;
          if (np < 0) np *= .3; else if (np > m) np = m + (np - m) * .3;
          var dt = Math.max(1, e.timeStamp - g.lt); g.v = g.v * .4 + (-(p.x - g.lx) / ancho / dt * 1000) * .6; this._pos = np; this._dibujar();
        }
        g.lx = p.x; g.ly = p.y; g.lt = e.timeStamp;
      });
      var fin = (e) => {
        if (!P.has(e.pointerId)) return; P.delete(e.pointerId); E.classList.remove('arrastra');
        if (pin) { if (P.size < 2) pin = null; if (!P.size) this._soltar(); return; }
        var a = g; g = null; if (!a) return;
        if (a.mov) {
          if (this._z.s > 1) return;
          if (e.timeStamp - a.lt > 90) a.v = 0;
          var des = Math.round(this._pos + tope(a.v * .22, -1.2, 1.2)); var av = this._pos - a.pos; if (des === this._i && (Math.abs(a.v) > 1.1 || Math.abs(av) > .16)) des += (Math.abs(a.v) > 1.1 ? a.v : av) > 0 ? 1 : -1;
          this._v = tope(a.v, -9, 9); this._ir(des); return;
        }
        this._soltar(); if (e.type === 'pointercancel' || e.timeStamp - a.t > 500) { this._reloj(); return; }
        if (a.foto >= 0 && a.foto !== this._i) { this._ir(a.foto); return; }
        var p = pto(e);
        if (e.timeStamp - ult < 300) { ult = 0; clearTimeout(this._tToque); this._acercar(this._z.s > 1 ? 1 : 2.5, p.x, p.y, true); return; }
        ult = e.timeStamp; this._tToque = setTimeout(() => {
          if (this._z.s > 1) return; if (this._llena) this._card.classList.toggle('limpia'); else if (a.foto >= 0) this._entrar(); this._reloj();
        }, 300);
      };
      E.addEventListener('pointerup', fin); E.addEventListener('pointercancel', fin);
      E.addEventListener('wheel', (e) => {
        var p = pto(e);
        if (e.ctrlKey || this._z.s > 1 || (this._llena && Math.abs(e.deltaY) > Math.abs(e.deltaX))) { e.preventDefault(); this._acercar(this._z.s * Math.exp(-tope(e.deltaY, -60, 60) * (e.ctrlKey ? .012 : .005)), p.x, p.y); return; }
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;            // la rueda vertical sigue moviendo la página
        e.preventDefault(); this._frenar(); this._pos = tope(this._pos + e.deltaX / 420, -.15, this._f.length - .85); this._v = 0; this._dibujar();
        clearTimeout(this._tRueda); this._tRueda = setTimeout(() => this._ir(Math.round(this._pos)), 110);
      }, { passive: false });
    }
    _ir2() { this._frenar(); this._pos = this._i; this._v = 0; this._dibujar(); }

    /* Arrastrar la película recorre las fotos */
    _raspar() {
      var P = this._peli, g = null;
      P.addEventListener('pointerdown', (e) => { if (e.button) return; var r = P.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2 + this._c0, m = 0; this._xs.forEach((v, k) => { if (Math.abs(v - x) < Math.abs(this._xs[m] - x)) m = k; }); g = { x: e.clientX, pos: this._pos, mov: false, i: m }; this._frenar(); try { P.setPointerCapture(e.pointerId); } catch (_) { } if (this._cron) this._cron.pause(); });
      P.addEventListener('pointermove', (e) => {
        if (!g) return; var dx = e.clientX - g.x; if (!g.mov && Math.abs(dx) < 5) return; g.mov = true; this._rapido = true;
        this._pos = tope(g.pos - dx / 38, 0, this._f.length - 1); this._v = 0; var i = Math.round(this._pos); if (i !== this._i) { this._i = i; this._elegir(); } this._dibujar();
      });
      var fin = (e) => { if (!g) return; var a = g; g = null; this._rapido = false; if (a.mov) this._ir(Math.round(this._pos)); else this._ir(e.type === 'pointerup' ? a.i : this._i); };
      P.addEventListener('pointerup', fin); P.addEventListener('pointercancel', fin);
    }

    /* ── Todas las fotos: la elegida vuela entre las dos vistas ── */
    _grilla(on, seco) {
      if (on === !!this._enGrilla) return; if (this._z.s > 1) this._acercar(1); this._ir2();
      var o = this._s[this._i], c = this._card, desde = (on ? o.d : o.g).getBoundingClientRect(); this._enGrilla = on;
      c.classList.toggle('grilla', on); this._boton('todas', on ? 'cerrar' : 'todas', on ? 'Volver al visor' : 'Ver todas', on);
      if (on) { var t = this._todas, g = o.g; t.scrollTop = g.offsetTop - (t.clientHeight - g.offsetHeight) / 2; }
      if (!seco) this._volar(desde, (on ? o.g : o.d).getBoundingClientRect(), on ? o.g : o.d);
      this._reloj(); this._animarPolvo();
    }
    _desdeGrilla(i) { this._i = i; this._elegir(); this._pos = i; this._v = 0; this._dibujar(); this._grilla(false); this._esc.focus({ preventScroll: true }); }
    _volar(a, b, destino) {
      if (QUIETO.matches || !destino.animate) return;
      var f = this._f[this._i], o = this._s[this._i], v = el('img', 'vuelo'), r = this._card.getBoundingClientRect(), q = function (z) { return { left: z.left - r.left + 'px', top: z.top - r.top + 'px', width: z.width + 'px', height: z.height + 'px' }; };
      v.alt = ''; v.src = o.full && o.full.classList.contains('on') ? o.full.src : o.m.src || f.mini; this._card.appendChild(v); destino.style.opacity = 0;
      v.animate([q(a), q(b)], { duration: 420, easing: 'cubic-bezier(.25,.9,.25,1)', fill: 'forwards' }).onfinish = function () { destino.style.opacity = ''; v.remove(); };
    }

    /* ── Pantalla completa (en iPhone, donde no existe, ocupa toda la ventana) ── */
    _entrar() {
      if (this._llena) return; var c = this._card;
      if (c.requestFullscreen) c.requestFullscreen().then(() => { this._llena = 'real'; this._ponerLlena(true); }, () => this._ventana()); else this._ventana();
    }
    _ventana() {
      this._llena = 'ventana'; this._ovf = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
      if (this._card.showPopover) { this._card.setAttribute('popover', 'manual'); this._card.showPopover(); } this._ponerLlena(true);
    }
    _salir() { if (this._llena === 'real') { if (document.exitFullscreen) document.exitFullscreen().catch(function () { }); } this._ponerLlena(false); }
    _ponerLlena(on) {
      var c = this._card; if (!on) {
        if (this._llena === 'ventana') { document.documentElement.style.overflow = this._ovf || ''; if (c.hasAttribute('popover')) c.removeAttribute('popover'); }
        this._llena = null; c.classList.remove('limpia');
      }
      c.classList.toggle('llena', on); this._boton('llena', on ? 'chica' : 'llena', on ? 'Salir de pantalla completa' : 'Pantalla completa', on);
      if (on) this._esc.focus({ preventScroll: true }); this._medir(); this._animarPolvo();
    }

    /* ── Pase automático ── */
    _reloj() {
      if (this._cron) { this._cron.onfinish = null; this._cron.cancel(); this._cron = null; }
      this._boton('play', this._anda ? 'pausa' : 'play', this._anda ? 'Pausar' : 'Pasar solas', this._anda);
      if (!this._anda || !(this._visible || this._llena) || document.hidden || this._z.s > 1 || this._enGrilla || !this._tiempo.animate) return;
      this._cron = this._tiempo.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: this._seg * 1000 });
      this._cron.onfinish = () => { this._cron = null; this._ir((this._i + 1) % this._f.length); };
    }

    /* API pública */
    ver(n) { this._ir(n - 1); }
    siguiente() { this._ir(this._i + 1); }
    anterior() { this._ir(this._i - 1); }
    todas(on) { this._grilla(on !== false); }
  }
  customElements.define('visor-fotos', VisorFotos);
})();
