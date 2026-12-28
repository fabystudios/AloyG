# `<visor-fotos>`

Visor de galería de imágenes, neutro por defecto, con marco, icono y efectos opcionales. El fondo toma los colores de la foto que se está viendo.

Vanilla JS, Shadow DOM, sin dependencias. Se carga solo desde `js/carga-componentes.js`.

## Uso mínimo

```html
<visor-fotos base-path="./actividades/patronal/" fotos="1-18.jpg"></visor-fotos>
```

## Qué hace

| Acción | Celular | Computadora |
|---|---|---|
| Pasar de foto | deslizar | arrastrar, flechas, touchpad horizontal |
| Recorrer rápido | arrastrar la película de miniaturas | igual |
| Ir a una foto | tocar una miniatura o la foto vecina | igual |
| Acercar | pellizco o doble toque | doble clic, `Ctrl` + rueda, `+` y `-` |
| Pantalla completa | tocar la foto | clic en la foto o `Enter` |
| Dejar solo la foto (en pantalla completa) | tocar la foto | clic |
| Ver todas | botón de grilla | igual |
| Volver | botón | `Esc` |

## Atributos

| Atributo | Qué hace | Si no se pasa |
|---|---|---|
| `fotos` | `"1-20.jpg"`, `"0.webp, 1-20.jpg"` o JSON `[{"src":"a.jpg","titulo":"…"}]` | |
| `base-path` | Carpeta de las fotos | |
| `miniaturas` | Subcarpeta con las fotos chicas en `.webp` y el mismo nombre | usa las fotos grandes |
| `epigrafes` | JSON `{"3.jpg":"La Anunciación"}` | sin epígrafe |
| `titulo` | Título arriba a la izquierda | no se muestra |
| `inicio` | Número de la foto inicial | `1` |
| `vista` | `todas` arranca en la grilla | visor |
| `autoplay` | Empieza pasando solas | apagado (queda el botón) |
| `segundos` | Segundos por foto del pase automático | `4` |
| `descargar` | Agrega un botón para bajar la foto | sin botón |

`fotos`, `base-path`, `miniaturas` y `epigrafes` se escriben igual que en `<portal-galeria>`.

## Marco, efectos e icono (opcionales)

Todo esto está apagado si no se pide. Sin estos atributos queda la versión estándar.

```html
<visor-fotos
  marco="oro"
  esquinas="./navidad/mistletoe.png"
  icono="camara"
  movimiento="3d"
  efectos="diafragma flash revelado brillo polvo inclinar confeti"
  base-path="./carpeta/" fotos="1-18.jpg">
</visor-fotos>
```

| Atributo | Valores | Si no se pasa |
|---|---|---|
| `marco` | `oro`, `plata`, `madera`, `negro`, `blanco`, `cristal`, `celeste`, `navidad`, `pelicula`, o cualquier color (`#2b57c4`) y el bisel se calcula solo | sin marco |
| `marco-ancho`, `marco-ancho-mobile` | px | `34` / `18` |
| `esquinas` | una imagen PNG o WebP para las 4 esquinas, o 4 separadas por coma (arriba izquierda, arriba derecha, abajo derecha, abajo izquierda; se puede dejar alguna vacía). Las de la derecha se espejan | sin adornos |
| `esquinas-ancho`, `esquinas-ancho-mobile` | px | `116` / `66` |
| `icono` | `camara` o la ruta de una imagen | sin icono |
| `icono-disparo` | segunda imagen, que aparece un instante al llegar a cada foto (ver abajo) | la primera solo rebota |
| `icono-flash` | punto de donde sale la luz del flash, `"horizontal% vertical%"` sobre la imagen | sin luz |
| `icono-mueve` | `riel` (avanza por el borde según la foto), `flotar`, `hamaca`, `quieto` | `riel` |
| `icono-lugar` | `izquierda`, `centro`, `derecha` (no aplica a `riel`) | `izquierda` |
| `icono-ancho`, `icono-ancho-mobile` | px | `104` / `68` |
| `movimiento` | `plano`, `3d` (las vecinas giran), `cartas` (mazo del que sale volando la de arriba) | `plano` |
| `efectos` | lista separada por espacios, o `todos` | ninguno |
| `color-efectos` | color del polvo de luz | dorado claro |

### Cámara propia con disparo

```html
icono="./img/camara.webp"
icono-disparo="./img/camara-disparo.webp"
icono-flash="50% 12%"
```

- **Dos imágenes:** `icono` es la cámara en reposo e `icono-disparo` la misma cámara disparando (flash encendido, lente cerrada, botón apretado).
- **Una sola imagen:** alcanza con `icono` e `icono-flash`; el visor dibuja la luz en ese punto.
- Se pueden usar las dos cosas juntas.

Las dos imágenes tienen que medir lo mismo y tener la cámara en el mismo lugar; si no, al disparar salta. PNG o WebP transparente, unos 400 px de ancho, cámara de frente, apoyada en el borde de abajo, sin sombra en el piso. El resplandor del flash no debe cortarse contra el borde: conviene dejar aire arriba en las dos por igual.

### Efectos

| Nombre | Qué hace |
|---|---|
| `diafragma` | la primera vez que aparece, se abre como la lente de una cámara |
| `flash` | destello al llegar a cada foto (como mucho uno por segundo) |
| `revelado` | la foto pasa de sepia claro a color |
| `brillo` | una luz recorre el marco (necesita `marco`) |
| `polvo` | motas de luz que acompañan el movimiento |
| `inclinar` | el cuadro se inclina siguiendo al mouse (solo computadora) |
| `confeti` | al llegar a la última foto |

### Wallpaper

Imagen de fondo dentro del visor, detrás de las fotos. Reemplaza al fondo que toma los colores de la foto y también se ve en pantalla completa.

| Atributo | Valores | Si no se pasa |
|---|---|---|
| `wallpaper` | ruta de la imagen | fondo con los colores de la foto |
| `wallpaper-mobile` | otra imagen para celular | usa la misma |
| `wallpaper-modo` | `cubrir` o `repetir` (texturas chicas) | `cubrir` |
| `wallpaper-velo` | oscurecido, de `0` a `1` | `0.3` |
| `wallpaper-desenfoque` | px | sin desenfoque |

```html
wallpaper="./pesebre/belen_noche_desktop_1920x1200.webp"
wallpaper-mobile="./pesebre/belen_noche_celular_1080x2400.webp"
wallpaper-velo="0.25"
```

### Combinaciones listas

```html
<!-- Navidad -->          marco="navidad" esquinas="./navidad/mistletoe.png" efectos="polvo brillo"
<!-- Fiesta patria -->    marco="celeste" movimiento="cartas" efectos="confeti brillo"
<!-- Álbum de fotos -->   marco="pelicula" marco-ancho="46" icono="camara" efectos="flash revelado"
<!-- Sobrio -->           marco="madera"
```

En pantalla completa se ocultan el marco, las esquinas y el icono para darle todo el lugar a la foto. Con "reducir movimiento" activado en el dispositivo, los efectos no se ejecutan.

## Medidas

```css
visor-fotos { --vf-ancho:1240px; --vf-alto-max:1100px; --vf-alto-mobile:640px; --vf-radio:24px; --vf-margen:32px; --vf-fuente:'Poppins'; }
```

En computadora el alto se calcula solo para que el conjunto (marco, esquinas e icono incluidos) entre justo en la pantalla. `--vf-alto-max` le pone un tope y `--vf-alto` lo fija a mano.

## Desde código

`ver(n)`, `siguiente()`, `anterior()`, `todas(true|false)`. Avisa cada cambio con el evento `foto-cambio` (`detail: {numero, total, url}`).

## Notas

- Las miniaturas se piden cuando el visor está por aparecer; las fotos grandes, solo la actual y sus vecinas.
- En iPhone no existe la pantalla completa real: el visor ocupa toda la ventana.
