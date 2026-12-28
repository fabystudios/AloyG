# `<portal-galeria>`

Galería con forma de portal de iglesia. La foto elegida está en la puerta y las demás son los vidrios del arco. Al cambiar de foto, la puerta se abre en dos hojas. Cada vidrio visto queda encendido.

Vanilla JS, Shadow DOM, sin dependencias. Se carga sola desde `js/carga-componentes.js`.

## Uso mínimo

```html
<portal-galeria
  titulo="Fiesta patronal"
  base-path="./actividades/patronal/"
  fotos="1-18.jpg">
</portal-galeria>
```

El orden de `fotos` es la ubicación: la primera va abajo a la izquierda y se sigue el arco hacia la derecha (en desktop, primero el arco interior y después el exterior). La cantidad es libre: los vidrios se reparten solos.

## Atributos

Si un texto no se pasa, no aparece nada.

| Atributo | Qué hace | Si no se pasa |
|---|---|---|
| `titulo`, `subtitulo`, `texto` | Textos de la publicación | no se muestran |
| `imagen`, `imagen-alt` | Imagen alusiva junto al título | sin imagen |
| `imagen-ancho`, `imagen-ancho-mobile` | Ancho de esa imagen | `190px` / `120px` |
| `emblema` | Remate del arco: `cruz`, `estrella`, `no` o la ruta de una imagen | `cruz` |
| `puerta` | Imagen de la puerta cerrada (vertical, las dos hojas en un solo archivo) | puerta de madera dibujada |
| `tema` | `noche`, `vino`, `olivo`, `alba` (claro) | `noche` |
| `base-path` | Carpeta de las fotos | |
| `fotos` | Lista, rangos o JSON (ver abajo) | |
| `miniaturas` | Subcarpeta con las fotos chicas en `.webp` y el mismo nombre | usa las fotos grandes |
| `epigrafes` | JSON `{"3.jpg":"La Anunciación"}` | sin epígrafe |
| `focos` | JSON `{"3.jpg":"50% 25%"}`: qué parte de la foto no debe recortarse (horizontal, vertical) | `50% 35%` |
| `completas` | Fotos que se muestran enteras, sin recorte (afiches): `"0.webp, 21.webp"` | |
| `segundos` | Segundos por foto; `0` apaga el pase automático | `5` |
| `chispas` | `off` quita las chispas al abrir | encendidas |
| `alto` | Alto máximo en px del portal en desktop | según la pantalla |
| `boton-texto`, `boton-link` | Enlace opcional debajo de los controles | no se muestra |

### Formas de escribir `fotos`

```html
fotos="1-20.jpg"
fotos="0.webp, 1-20.jpg, 21.webp"
fotos='["a.jpg", {"src":"b.jpg","titulo":"La procesión","foco":"40% 20%","completa":false}]'
```

## Colores y medidas propias

```css
portal-galeria { --cielo1:#16286b; --cielo2:#2f52ad; --oro:#f1c65f; --pg-ancho:1240px; --pg-margen:32px; }
```

También: `--plomo` (juntas), `--piedra` y `--piedra2` (escalones), `--tinta` y `--tinta2` (textos), `--pg-titulo` y `--pg-texto` (tipografías).

## Miniaturas

Son opcionales, pero hacen que la página cargue mucho más rápido. Con ImageMagick, desde la carpeta de fotos:

```
mkdir mini
magick mogrify -path mini -format webp -resize 320x -quality 74 *.jpg *.webp
```

Si falta una miniatura, se usa la foto grande.

## Comportamiento

- Las fotos apaisadas se recorren de lado a lado dentro de la puerta. Al tocarla se ven enteras.
- El pase automático se detiene con el mouse encima, fuera de pantalla y con la foto ampliada. El borde del vidrio activo marca el tiempo.
- Se maneja con toque, deslizando, con mouse o con las flechas del teclado. `Esc` cierra la foto ampliada.
- Respeta la opción "reducir movimiento" del dispositivo.
- Desde código: `ver(n)`, `siguiente()`, `anterior()`.
