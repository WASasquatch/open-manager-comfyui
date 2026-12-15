[English](../THEMES.md) · [Français](../fr/THEMES.md) · **Español** · [日本語](../ja/THEMES.md) · [中文](../zh/THEMES.md)

# Referencia de temas

Un tema es una paleta de colores de ComfyUI con un bloque `extras` opcional. ComfyUI lee `colors`
e ignora `extras`; Open Manager lee ambos. Copia uno de los seis de
[`open_manager/themes/`](../../open_manager/themes/) y cambia el id.

Declara los temas en el `pyproject.toml` de tu paquete. Los temas de un paquete instalado se
añaden al selector de temas cuando carga ComfyUI; la página del paquete los lista con un botón
Add.

```toml
[tool.open_manager]
themes = ["themes/my-theme/my-theme.json"]
```

Se admiten subdirectorios. Un tema se añade una sola vez: si lo quitas del selector, sigue quitado
hasta que pulses Add. Un tema añadido se vuelve a leer del paquete instalado al cargar, así que
subir `version` actualiza la copia.

---

<a id="file"></a>
## Archivo

```jsonc
{
  "id": "my_theme",        // unique, the key it is stored under
  "name": "My Theme",      // shown in the theme picker and on the pack page
  "version": 1,            // raise to publish a change
  "light_theme": true,     // light palettes must set this
  "colors": { },           // ComfyUI's palette, see below
  "extras": { }            // Open Manager's, everything after that
}
```

<a id="colors"></a>
### colors

Paleta estándar de ComfyUI. Las claves que Open Manager también lee:

| clave | grupo | se usa para |
| --- | --- | --- |
| `NODE_DEFAULT_COLOR` | `litegraph_base` | respaldo de la cabecera, y el token de cabecera de Nodes 2.0 |
| `NODE_DEFAULT_BGCOLOR` | `litegraph_base` | relleno del cuerpo, lavado del cuerpo, token de cuerpo de Nodes 2.0 |
| `NODE_TITLE_COLOR` | `litegraph_base` | tinta del título, y la insignia de tiempo de ejecución que dibujan algunos paquetes |
| `CLEAR_BACKGROUND_COLOR` | `litegraph_base` | color del lienzo, y el velo del fondo |
| `BACKGROUND_IMAGE` | `litegraph_base` | la cuadrícula de puntos |

**Paletas claras:** ComfyUI suma 50 a la luminosidad HSL de cada color de nodo que dibuja. Indica
los valores de `color` unos 50 puntos más oscuros de lo que quieres. Las `stops` de los degradados
**no** se aclaran: indícalas en su valor final.

**Colores de la interfaz:** desde el frontend 1.58, una paleta puede llevar un grupo `theme` en
`colors`, que colorea los paneles, diálogos, botones y campos propios de ComfyUI. Sus claves son
`background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`,
`muted-foreground`, `accent`, `destructive`, `border`, `input`, `ring`, `node`,
`node-foreground`, `node-header`, `node-border`, `warning` y `shadow-color`. Las que se omiten se
derivan del resto de la paleta. `secondary` se deriva de `NODE_DEFAULT_COLOR`; *Las paletas
personalizadas mantienen los botones legibles* de Open Manager lo sustituye por un tono de
`comfy-menu-bg` salvo que el tema lo indique. Los frontends anteriores ignoran el grupo.

```jsonc
"colors": {
  "theme": { "primary": "#e35d12", "secondary": "#22182c", "border": "#45305a" }
}
```

---

<a id="extras"></a>
## extras

Todos los campos son opcionales. Las claves desconocidas se descartan, los números se comprueban
por rango, y nada se anima salvo los estilos de enlace en movimiento, que siguen el *Movimiento de
enlaces* del usuario.

```jsonc
"extras": {
  "shape":      { "radius": 10, "titleHeight": 28, "slotHeight": 20 },
  "links":      { "mode": "spline", "border": false, "style": "chain" },
  "shadow":     "#04160c",
  "nodeOpacity": 0.95,

  "categories": { "loaders": "#352864",
                  "sampling": { "color": "#4d3979",
                                "gradient": { "angle": 12,
                                              "stops": [[0, "#6b4fa8"], [1, "#2e1f52"]] } } },
  "nodes":      { "KSampler": "#6b4fa8",
                  "VAEDecode": { "color": "#71639a", "title": "Decode" } },

  "body":       { "image": "pack:themes/my-theme/grain.png",
                  "fit": "tile", "opacity": 0.9, "blend": "screen" },
  "icon":       { "image": "pack:themes/my-theme/logo.svg", "size": 16,
                  "node_class_prefix": ["WAS", "Image "] },
  "canvas":     { "image": "pack:themes/my-theme/backdrop.png",
                  "fit": "cover", "position": "center",
                  "opacity": 0.9, "tileAlpha": "flat",
                  "grid": "pack:themes/my-theme/ruler.svg" },
  "glow":       { "selected": "#f2ff59", "blur": 16, "replaceShadow": true },
  "monitor":    { "bar": "#ff2a2a", "hot": "#ffe14d", "track": "#2a0505" }
}
```

<a id="fields"></a>
### Campos

| campo | tipo | admite | predeterminado |
| --- | --- | --- | --- |
| `shape.radius` | número | de 0 a 120 | el de ComfyUI |
| `shape.titleHeight` | número | de 0 a 120 | el de ComfyUI |
| `shape.slotHeight` | número | de 0 a 120 | el de ComfyUI |
| `links.mode` | cadena | `straight`, `linear`, `spline` | el Modo de renderizado de enlace del usuario |
| `links.border` | booleano | | el de ComfyUI |
| `links.style` | cadena | `solid`, `energy`, `dashes`, `chain`, `rust`, `pipes`, `cord`, `rope`, `beads`, `arc` | `solid`. Se usa mientras el *Estilo de enlace* del usuario es *Del tema* |
| `shadow` | color | cualquier color CSS, o `none` | el de ComfyUI |
| `nodeOpacity` | número | de 0 a 1 | 1, sólido |
| `categories` | objeto | cadena de color, o una regla | |
| `nodes` | objeto | cadena de color, o una regla | |
| `body` | faceta | ver abajo, o `none` | |
| `icon` | faceta | ver abajo, o `none` | |
| `canvas` | objeto | ver abajo | |
| `glow.selected` | color | obligatorio, o el bloque se descarta | |
| `glow.blur` | número | de 0 a 40 | 12 |
| `glow.replaceShadow` | booleano | true quita la sombra mientras está iluminado | false |
| `monitor.bar` | color | cualquier color CSS | el color principal del tema. Las barras del monitor de recursos de la barra superior |
| `monitor.cpu`, `.ram`, `.vram`, `.load`, `.power` | color | cualquier color CSS | `monitor.bar` |
| `monitor.hot` | color | cualquier color CSS | rojo. Una barra `RAM` o `VRAM` al 90 % o más |
| `monitor.track` | color | cualquier color CSS | el color de los campos. La parte vacía de una barra |

<a id="rules-in-categories-and-nodes"></a>
### Reglas, en `categories` y `nodes`

Un valor es una cadena de color o `{ color, gradient, shadow, body, icon }`. Una regla de `nodes`
admite además `title`, que cambia la etiqueta de la clase, limitado a 60 caracteres.

`gradient` es `{ angle, stops }`. `angle` está en grados, cualquier número, ajustado al rango de 0 a
359. `stops` son de 2 a 8 entradas `[offset, colour]` con un offset de 0 a 1, ordenadas
automáticamente. Con menos de 2 stops válidas, el degradado se descarta.

**La coincidencia de categorías** se hace sobre la ruta de categoría completa en minúsculas, la más
larga primero, así que `was suite/image/masking` gana a `was suite/image`. Una categoría bajo
`model/` también coincide con el segmento de debajo, así que `model/loaders` coincide con `loaders`.

**Precedencia:** un color que el usuario puso en el nodo, luego una regla de `nodes`, luego una
regla de `categories`, luego el nivel superior de `extras`. Cada faceta se resuelve por separado,
así que una categoría puede aportar el cuerpo mientras el nivel superior aporta el icono.

<a id="facets-for-body-and-icon"></a>
### Facetas, para `body` e `icon`

| campo | ranura | admite |
| --- | --- | --- |
| `image` | ambas | ver Imágenes |
| `fit` | body | `tile` o `cover` |
| `opacity` | body | de 0 a 1 |
| `blend` | body | `source-over`, `multiply`, `screen`, `overlay`, `soft-light` |
| `glyph` | icon | 1 o 2 caracteres |
| `color` | icon | solo el color del glifo, no la imagen |
| `size` | icon | de 4 a 64 |
| `node_class_prefix` | icon | cadena o array, hasta 8 |

Una faceta puede ser la cadena `"none"` para desactivar la función en esa regla, o una cadena de
imagen sola como forma abreviada de `{ "image": ... }`.

`node_class_prefix` coincide con el principio del nombre de clase del nodo, sin distinguir
mayúsculas. **Un espacio final cuenta:** `"Image "` coincide con `Image Blank` y no con
`ImageScale`, mientras que `"Image"` coincide con ambos. Coincide con nombres de clase, no con la
pertenencia a un paquete, así que un prefijo que otro paquete también usa coincidirá también con
los suyos. Usa el prefijo más estrecho que compartan tus clases.

<a id="canvas"></a>
### canvas

| campo | admite | predeterminado |
| --- | --- | --- |
| `image` | ver Imágenes | |
| `fit` | `cover` o `tile` | `cover` |
| `position` | `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`, `bottom right` | `center` |
| `opacity` | de 0 a 1, atenúa hacia el color del lienzo | 1 |
| `grid` | `false` oculta la regla, o una referencia de imagen la sustituye | el `BACKGROUND_IMAGE` de la paleta |
| `tileAlpha` | `flat` evita que la cuadrícula se desvanezca con el zoom | se desvanece |

El fondo se aplica al elemento del lienzo, así que lo compone el navegador y redibujar el grafo no
cuesta nada extra. `CLEAR_BACKGROUND_COLOR` se sustituye mientras el tema está activo y se
restaura después.

**Un fondo y una regla son capas separadas y funcionan juntas.** El fondo se sitúa detrás del
lienzo; la regla se repite en mosaico sobre él. `grid` admite una imagen para que puedas incluir tu
propia regla como archivo, algo que `BACKGROUND_IMAGE` no puede hacer porque esa clave solo admite
un data URI en línea.

---

<a id="images"></a>
## Imágenes

Nombra un archivo. Dos esquemas lo resuelven:

| esquema | lee de |
| --- | --- |
| `pack:name.png`, `pack:sub/dir/name.png` | el directorio de tu paquete instalado |
| `theme:name.png`, `theme:sub/dir/name.png` | `user/open_manager/themes/` |

`pack:` se reescribe al paquete del que vino cuando se añade el tema. Un URI `data:` también
funciona, si prefieres no incluir un archivo.

| límite | valor |
| --- | --- |
| segmentos de ruta | 6 |
| caracteres de segmento | `A-Z a-z 0-9 . _ -` |
| extensiones | `png` `jpg` `jpeg` `webp` `gif` `svg` |
| tamaño de archivo | 1MB |
| imágenes distintas por tema | 8 |
| presupuesto de URI `data:` | 192kB en total, 96kB por body o canvas, 24kB por icon |
| píxeles | 2048 para una imagen de body o icon. El fondo no tiene límite, lo compone el navegador |

Los recursos se sirven con `X-Content-Type-Options: nosniff` y una CSP de aislamiento. Las imágenes
se cuentan por separado, así que nombrar un archivo en sesenta categorías cuesta una de las ocho.

---

<a id="users-can-turn-it-off"></a>
## Los usuarios pueden desactivarlo

En **Configuración > Open Manager > Tema**:

| ajuste | efecto |
| --- | --- |
| Imágenes del tema detrás del cuerpo de los nodos | desactivado, no pinta imágenes en el cuerpo |
| Intensidad de la imagen de fondo del nodo | multiplica el `body.opacity` que pediste |
| Iconos del tema en los títulos de nodo | desactivado, restaura el punto simple |
| Brillo de selección | desactivado, restaura el contorno de ComfyUI |
| Fondo del grafo del tema | desactivado, restaura el color de lienzo y la cuadrícula de puntos de la paleta |
| Opacidad del cuerpo del nodo | la opacidad en sí, absoluta. 1 es sólido |
| Usar la opacidad del cuerpo del nodo del tema | desactivado por defecto. Activado, 1 cede a tu `nodeOpacity` |

Diseña para el estado activado. Ninguno de estos escribe en tu archivo.

---

<a id="nodes-20"></a>
## Nodes 2.0

- `shape.radius` y `shape.titleHeight` se ignoran. `shape.slotHeight` sigue aplicándose.
  [OM Nodes](OM-NODES.md) también usa `shape.radius`.
- El icono se sitúa entre el botón de contraer y el título. Un icono de imagen se dibuja a 16
  píxeles como máximo.

---

<a id="om-nodes"></a>
## OM Nodes

[OM Nodes](OM-NODES.md) toma sus colores y tamaños de la paleta, como los nodos clásicos.
`extras.om` le da más estilo, desde un token hasta cada parte de un nodo.

```jsonc
"extras": {
  "om": {
    "tokens": { "widget-bg": "#1b1d22", "widget-radius": 4, "title-size": 13, "accent": "#7aa2f7" },
    "images": { "grain": "pack:themes/my-theme/grain.png" },
    "css": [
      "%header { background-image: var(--omn-image-grain); }",
      "%node[data-om-type='KSampler'] %title { letter-spacing: 0.04em; }",
      "%selected %frame { outline: 1px solid var(--omn-accent); }",
      "%field:hover %label { color: var(--omn-widget-value); }"
    ]
  },
  "categories": { "sampling": { "om": { "tokens": { "widget-outline": "#6b4fa8" } } } },
  "nodes": { "KSampler": { "om": { "tokens": { "title-weight": 600 } } } }
}
```

Una regla de `categories` o `nodes` admite `om.tokens` para los nodos con los que coincide, todos
los tokens excepto `header` y `body`; colorea esos con el `color` y el `body` propios de la regla.
Una regla de `nodes` gana a una categoría, y la categoría más larga a una más corta.

<a id="tokens"></a>
### Tokens

Cada token es una variable CSS, `--omn-<name>`, utilizable en tu CSS. Las longitudes son números,
en píxeles.

| token | admite | predeterminado |
| --- | --- | --- |
| `node-radius` | de 0 a 24 | `ROUND_RADIUS`, o `shape.radius` |
| `widget-radius` | de 0 a 20 | la mitad de la altura del widget |
| `widget-height` | de 14 a 40 | `NODE_WIDGET_HEIGHT` |
| `widget-gap` | de 0 a 12 | 4 |
| `widget-inset` | de 0 a 40 | 15, el espacio a cada lado de cada widget |
| `widget-pad` | de 8 a 40 | 20, el margen de la etiqueta y el ancho de − y de + |
| `slot-height` | de 14 a 40 | `NODE_SLOT_HEIGHT` |
| `title-size` | de 8 a 28 | `NODE_TEXT_SIZE` |
| `text-size` | de 8 a 20 | `NODE_SUBTEXT_SIZE` |
| `title-weight` | de 100 a 900, `normal`, `bold` | 400 |
| `font` | una lista de familias tipográficas | `NODE_FONT` |
| `dot-size` | de 4 a 16 | 8 |
| `thumb-size` | de 16 a 96 | 32, las miniaturas bajo una imagen mostrada |
| `outline-width` | de 0 a 6 | 2, el contorno de selección |
| `outline-gap` | de 0 a 8 | 2 |
| `shadow-x`, `shadow-y` | de -20 a 20 | 2 |
| `shadow-blur` | de 0 a 40 | 3 |
| `shadow-color` | color | `DEFAULT_SHADOW_COLOR` |
| `title-ink` | color | `NODE_TITLE_COLOR` |
| `title-ink-selected` | color | `NODE_SELECTED_TITLE_COLOR` |
| `slot-ink` | color | `NODE_TEXT_COLOR` |
| `box` | color | el color del título, para la flecha de contraer |
| `header` | color | `NODE_DEFAULT_COLOR` |
| `body` | color | `NODE_DEFAULT_BGCOLOR` |
| `widget-bg` | color | `WIDGET_BGCOLOR` |
| `widget-bg-hover` | color | `widget-bg`, aclarado |
| `widget-outline` | color | `WIDGET_OUTLINE_COLOR` |
| `widget-outline-advanced` | color | `WIDGET_ADVANCED_OUTLINE_COLOR` |
| `widget-label` | color | `WIDGET_SECONDARY_TEXT_COLOR` |
| `widget-value` | color | `WIDGET_TEXT_COLOR` |
| `widget-disabled` | color | `WIDGET_DISABLED_TEXT_COLOR` |
| `accent` | color | el color primario de ComfyUI, para el foco y los rellenos |
| `selection` | color | `NODE_BOX_OUTLINE_COLOR` |
| `running` | color | `#0f0`, el contorno de ejecución |
| `progress` | color | `green`, la barra a lo largo de la parte superior del cuerpo |
| `progress-height` | de 1 a 8 | 3 |
| `drop` | color | `dodgerblue`, un nodo sobre el que se puede soltar un archivo arrastrado |
| `error` | color | `NODE_ERROR_COLOUR` |

La altura de la barra de título es siempre `NODE_TITLE_HEIGHT`, para que los enlaces y las
posiciones guardadas queden donde los pone LiteGraph.

<a id="named-images"></a>
### Imágenes con nombre

`images` nombra hasta 8 imágenes, leídas como cualquier otra imagen de tema y contadas contra los
mismos límites. Cada una se convierte en `--omn-image-<name>`, que contiene `url(...)`. Los nombres
son letras minúsculas, dígitos y guiones, y empiezan por una letra.

<a id="css"></a>
### CSS

`css` es una cadena, o una lista de cadenas unidas en orden. Nombra las partes de un nodo con `%`:

| parte | es |
| --- | --- |
| `%node` | el nodo entero |
| `%selected`, `%running`, `%collapsed`, `%bypassed`, `%muted`, `%errored` | el nodo entero, en ese estado |
| `%frame` | el fondo y la forma del nodo |
| `%header`, `%title`, `%collapse` | la barra de título, su texto, la flecha de contraer |
| `%body` | todo lo que hay bajo la barra de título |
| `%slot`, `%input`, `%output` | filas de ranuras |
| `%slot-label`, `%dot` | el nombre de una ranura y su punto |
| `%widgets`, `%widget` | el área de widgets, una fila de widget |
| `%field`, `%label`, `%value` | un widget con etiqueta, su nombre, su control |
| `%stepper` | los botones − y + |
| `%textarea` | un cuadro de texto |
| `%badges` | las insignias de ID de nodo y de origen sobre el título |
| `%tabs` | los iconos de entradas avanzadas, Entrar en subgrafo y error |
| `%outline` | el contorno de selección y de ejecución |
| `%resize` | los tiradores de las esquinas |
| `%thumbs`, `%thumb` | la tira de miniaturas bajo una imagen mostrada, una miniatura. La de la imagen mostrada lleva `aria-current='true'` |
| `%image-nav` | las flechas de anterior y siguiente sobre una imagen mostrada, `data-om-nav='prev'` y `'next'` |

Cada nodo lleva `data-om-type`, su clase, y `data-om-category`, su ruta de categoría, así que
`%node[data-om-type='KSampler']` y `%node[data-om-category^='loaders']` seleccionan por nodo.

| regla | |
| --- | --- |
| Ámbito | Cada selector debe empezar por una parte. Las reglas se aplican solo dentro de los nodos, mientras OM Nodes está activado y tu tema está activo |
| Imágenes | `url()` se rechaza. Usa `var(--omn-image-<name>)` |
| Rechazado | `@import`, `@font-face`, `@keyframes`, `animation`, `transition`, `position: fixed` y `sticky` |
| Permitido | `@media` y `@supports` alrededor de reglas, `:hover`, `:focus-within`, `:has()`, `!important` |
| Tamaño | 48.000 caracteres, 600 reglas |

Un selector o una declaración que incumple una de estas se descarta y el resto se carga. Cada regla
se compara con cada nodo en pantalla: termina cada selector en una parte o una clase, no en `*` ni
en una etiqueta sola.

---

<a id="guarantees"></a>
## Garantías

| | |
| --- | --- |
| No se guarda nada | El color de cabecera, de título y de texto se aplican para el dibujo y se deshacen después, así que nunca entran en un flujo de trabajo guardado |
| Acotado al tema | Los `extras` se aplican solo mientras tu tema está activo, y la geometría se restaura cuando el usuario cambia de tema |
| Ajustes intactos | Un tema nunca escribe `Comfy.LinkRenderMode` ni la opacidad de los nodos |
| Limitado | Claves desconocidas descartadas, números comprobados por rango, ninguna animación salvo los estilos de enlace en movimiento |
| Sin ajuste | Los colores, los degradados, `shape`, el dibujo de enlaces, `shadow` y `tileAlpha` se aplican siempre que el tema está activo. `links.style` se aplica mientras *Estilo de enlace* es *Del tema* |
