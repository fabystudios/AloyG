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
| `base-path` | Carpeta de las fotos. También se usa para las demás imágenes si se pasa solo el nombre: `esquinas="laurel.webp"` la busca ahí; con una ruta (`./img/laurel.webp`) se usa tal cual | |
| `miniaturas` | Subcarpeta con las fotos chicas en `.webp` y el mismo nombre | usa las fotos grandes |
| `epigrafes` | JSON `{"3.jpg":"La Anunciación"}` (si cambia la extensión de la foto, el texto se encuentra igual) | sin epígrafe |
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
| `marco` | `filete` (fino, metal y vidrio), `oro`, `plata`, `madera`, `negro`, `blanco`, `cristal`, `celeste`, `navidad`, `pelicula`, o cualquier color (`#2b57c4`) y el bisel se calcula solo | sin marco |
| `marco-color` | cambia el metal del marco elegido: `#c9ced6` plateado, `#d98c7a` rosado, etc. | el propio del marco |
| `marco-ancho`, `marco-ancho-mobile` | px | `34` / `18`; `filete`: `14` / `11`; con imagen: `46` / `28` |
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

### Marco hecho con una imagen

**Una imagen con lados y esquinas.** Se corta en 9 partes (3×3): las 4 esquinas quedan fijas, los lados se repiten y el centro se descarta.

```html
marco-imagen="./img/marcos/azulejo.webp"
marco-corte="33.33%"
marco-ancho="48" marco-ancho-mobile="30"
```

**Dos piezas sueltas.** Un tramo que se repite y una esquina; el visor las gira para cada lado.

```html
marco-lado="./img/marcos/laurel-lado.webp"
marco-esquina="./img/marcos/laurel-esquina.webp"
marco-ancho="54" marco-ancho-mobile="34" marco-solape="24"
```

| Atributo | Qué hace | Si no se pasa |
|---|---|---|
| `marco-imagen` | imagen completa del marco | |
| `marco-corte` | cuánto mide la esquina dentro de la imagen: en `%`, o en px sin unidad (`200`) | `33.33%` |
| `marco-modo` | `redondear` (repite sin cortar el dibujo), `repetir`, `estirar` | `redondear` |
| `marco-lado`, `marco-esquina` | las dos piezas (si hay `marco-imagen`, no se usan) | |
| `marco-solape` | px que el marco se mete sobre las fotos; sirve para marcos calados. En celular se achica en proporción | `0` |

Cómo preparar las imágenes:

- **Completa:** cuadrada, 600×600 px, en grilla de 3×3 celdas de 200 px. Los 4 lados llevan el mismo motivo.
- **Lado:** cuadrado o apaisado, dibujado como borde **de arriba** (lo de afuera, arriba). El extremo izquierdo tiene que continuar con el derecho.
- **Esquina:** cuadrada, dibujada como la de **arriba a la izquierda**. Une con el lado por la derecha y por abajo.
- PNG o WebP. Si es calada, con transparencia.

Los cuatro marcos se ven funcionando en `components/visor-fotos-marcos-demo.html`.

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

### Personaje

Una figura que se asoma desde el borde de abajo, sobre las fotos. Entra al aparecer el visor, se balancea y salta cuando se dispara la foto. No bloquea los toques y se oculta con zoom, en la grilla y en pantalla completa.

```html
personaje="./img/fotografo.webp"
personaje-flash="18.9% 37%"
```

| Atributo | Valores | Si no se pasa |
|---|---|---|
| `personaje` | imagen transparente, cortada recta abajo (el corte queda escondido en el borde) | sin personaje |
| `personaje-lugar`, `personaje-lugar-mobile` | `derecha`, `izquierda` | `derecha`; en celular, igual que en computadora |
| `personaje-ancho`, `personaje-ancho-mobile` | px | `250` / `178`. En celular, si pasa de 130, las miniaturas se acomodan a su lado, la placa sigue centrada por encima de él y las flechas van a los costados de la foto |
| `personaje-mueve` | `vaiven`, `asomar` (cada tanto se esconde y vuelve), `quieto` | `vaiven` |
| `personaje-flash` | punto de donde sale la luz al disparar, `"horizontal% vertical%"` | sin luz |
| `personaje-espejar`, `personaje-espejar-mobile` | lo da vuelta para que mire hacia adentro (si tiene texto, queda al revés); `off` lo evita | sin espejar |

### Efectos

| Nombre | Qué hace |
|---|---|
| `diafragma` | la primera vez que aparece, se abre como la lente de una cámara |
| `flash` | destello al llegar a cada foto (como mucho uno por segundo) |
| `revelado` | la foto pasa de sepia claro a color |
| `brillo` | una luz recorre el marco (no aplica a los marcos con imagen) |
| `polvo` | motas de luz que acompañan el movimiento |
| `inclinar` | el cuadro se inclina siguiendo al mouse (solo computadora) |
| `confeti` | al llegar a la última foto |
| `destellos` | estrellitas que titilan sobre el marco y cambian de lugar (con cualquier marco). Cantidad: `destellos="14"`; por defecto `9` |

### Controles

| Atributo | Valores | Si no se pasa |
|---|---|---|
| `controles` | `tachuela`: botones dorados en relieve, casi planos. En celular agrega las flechas a los lados del epígrafe | círculos transparentes; en celular se pasa deslizando |
| `controles-color` | otro color para las tachuelas: `#9fd4ff` | dorado |

### Plaquita del epígrafe

`epigrafe-placa="oro"` pone una placa de bronce debajo del texto, para que se lea sobre cualquier fondo. Valores: `oro`, `plata`, `blanco` o un color claro. Sin el atributo, el texto va blanco con sombra.

El visor reserva el lugar del epígrafe más largo, así ninguno pisa la foto.

### Borde de las fotos

```html
foto-borde="blanco"
```

| Atributo | Valores | Si no se pasa |
|---|---|---|
| `foto-borde` | `blanco`, `oro`, `plata`, un color (`#1c55b8`) o varios separados por coma para un degradé | sin borde |
| `foto-borde-ancho`, `foto-borde-ancho-mobile` | px | `3` / `2` |

Se dibuja sobre el filo de la foto, así que no cambia su tamaño ni el espacio entre ellas. Se oculta al hacer zoom.

### Realce de las fotos

Aviva los colores y mejora la definición por software, al mostrarlas. Los archivos no se modifican y el contenido no cambia: solo luz, color y nitidez. Cada foto se analiza por separado: corrige la dominante azulada, levanta las sombras, sujeta los blancos y cuida la piel.

```html
realce="vivo"
realce-excepto="0.webp, 21.webp"
```

| Atributo | Valores | Si no se pasa |
|---|---|---|
| `realce` | `suave`, `vivo`, `intenso`, o un número de `0` a `100` | sin realce |
| `nitidez` | `0` a `100` | `45` si hay realce |
| `realce-excepto` | fotos que no se tocan (afiches, ilustraciones) | todas se realzan |

Las fotos tienen que estar en el mismo sitio. Si son de otro dominio, o si la página se abre con doble clic en vez de un servidor, se usa un realce más simple por CSS. El botón `descargar` baja el original.

### Letrero detrás del icono

```html
letrero="¡Jesús nació entre nosotros! | Pesebre Viviente 2026"
```

Pasa por detrás de la cámara y de las esquinas, casi apoyado en el marco. Las frases se separan con `|`. Funciona también sin icono.

| Atributo | Valores | Si no se pasa |
|---|---|---|
| `letrero` | una o más frases | sin letrero |
| `letrero-efecto` | `marquesina`, `fijo` (quieto y centrado; usar un texto corto) | `marquesina` |
| `letrero-velocidad` | px por segundo | `55` |
| `letrero-color` | uno o varios colores para el degradé: `"#fff, #ffeeba, #f0c04f"` | azules |
| `letrero-fuente` | otra tipografía ya cargada en la página | Archivo Black |
| `letrero-alto`, `letrero-alto-mobile` | tamaño de la letra en px | según el icono |
| `letrero-ajuste` | px para bajarlo (`4`) o subirlo (`-4`) respecto del marco | `0` |

La marquesina se detiene con el mouse encima y fuera de pantalla.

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

### Ahorro en celulares modestos

`brillo`, `polvo` y `revelado` son los efectos que más trabajan. En celulares y tablets se apagan solos (y además se quitan las sombras de lo que se mueve y quedan 3 destellos) si el equipo informa poca memoria, pocos núcleos o ahorro de datos, o si el visor mide poca fluidez dos veces seguidas. El resto queda igual.

| `ahorro` | Qué hace |
|---|---|
| (sin poner) | automático |
| `mobile` | ahorra siempre en celulares y tablets; en computadora se ve todo |
| `siempre` | ahorra en todos los equipos |
| `no` | nunca ahorra |

### Combinaciones listas

```html
<!-- Navidad -->          marco="navidad" esquinas="./navidad/mistletoe.png" efectos="polvo brillo"
<!-- Fiesta patria -->    marco="celeste" movimiento="cartas" efectos="confeti brillo"
<!-- Álbum de fotos -->   marco="pelicula" marco-ancho="46" icono="camara" efectos="flash revelado"
<!-- Delicado -->         marco="filete" efectos="destellos polvo"
<!-- Sobrio -->           marco="madera"
```

En pantalla completa se ocultan el marco, las esquinas y el icono para darle todo el lugar a la foto. Con "reducir movimiento" activado en el dispositivo, los efectos no se ejecutan.

## Alto

Sin indicar nada, el alto se calcula solo. Para decidirlo:

| Atributo | Se aplica en ventanas de |
|---|---|
| `alto-mobile` | menos de 769 px de ancho |
| `alto-tablet` | 769 a 1024 px |
| `alto-desktop` | 1025 px o más |
| `alto` | las tres, salvo la que tenga su propio valor |

```html
alto-desktop="760" alto-tablet="700" alto-mobile="85vh"
```

- Valores: px (`760`), parte de la pantalla (`85vh`) o `auto`.
- Es el alto **total**: incluye marco, esquinas, icono y letrero. El tamaño de las fotos sale de lo que queda.
- Si es menor que 820 (720 en celular), los adornos se achican en proporción, también los que tengan un ancho indicado.
- Si a las fotos les queda muy poco lugar, se oculta la película de miniaturas.
- Si se pide más alto que la pantalla, se respeta y habrá que desplazarse.

## Medidas

```css
visor-fotos { --vf-ancho:1240px; --vf-alto-max:1100px; --vf-alto-mobile:640px; --vf-radio:24px; --vf-margen:32px; --vf-fuente:'Poppins'; }
```

En computadora el alto se calcula solo para que el conjunto (marco, esquinas e icono incluidos) entre justo en la pantalla. `--vf-alto-max` le pone un tope. Para fijarlo, ver Alto.

## Desde código

`ver(n)`, `siguiente()`, `anterior()`, `todas(true|false)`. Avisa cada cambio con el evento `foto-cambio` (`detail: {numero, total, url}`).

## Notas

- Las miniaturas se piden cuando el visor está por aparecer; las fotos grandes, solo la actual y sus vecinas.
- En iPhone no existe la pantalla completa real: el visor ocupa toda la ventana.
