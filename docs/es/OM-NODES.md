[English](../OM-NODES.md) · [Français](../fr/OM-NODES.md) · **Español** · [日本語](../ja/OM-NODES.md) · [中文](../zh/OM-NODES.md)

# OM Nodes

Nodes 2.0 de ComfyUI, dispuesto con los tamaños clásicos de los nodos. Cada widget, menú y editor es el propio de ComfyUI;
Open Manager cambia cómo se disponen.

![Clásico, Nodes 2.0 y OM Nodes](../om-nodes.png)

Actívalo desde **OM Nodes** en **Nodes 2.0** del menú de ComfyUI, o en
**Open Manager → Nodos**. Activa Nodes 2.0. Desactivarlo vuelve a desactivar Nodes 2.0 si
fue OM Nodes lo que lo activó. Desactivar Nodes 2.0 desactiva OM Nodes.

OM Nodes es un aspecto. [Redimensionar](#resizing), [ajustar al contenido](#fit-to-content) y los
[widgets de número](#number-widgets) funcionan en cada nodo de Nodes 2.0, con OM Nodes activado o no.

<a id="classic-geometry"></a>
## Geometría clásica

| | Clásico | Nodes 2.0 | OM Nodes |
|---|---|---|---|
| Barra de título | 30 | 28 | 30 |
| Fila de ranura | 20 | 20 | 20 |
| Salida de lista | una cuadrícula de nueve cuadrados | un cuadrado | una cuadrícula de nueve cuadrados |
| Fila de widget | 20, separadas 4 | 24, separadas 4 | 20, separadas 4 |
| Widgets de texto y de archivo | 20 | 32 | 20 |
| Etiqueta del widget | dentro del widget | su propia columna | dentro del widget |
| Un valor demasiado largo para su widget | la etiqueta cede, y después el valor se corta | el valor se corta | la etiqueta cede, y después el valor se corta |
| Nodo más estrecho | el mínimo propio del nodo | 225 | el mínimo propio del nodo |
| Entradas avanzadas, Entrar en subgrafo | nada | una pestaña de 44 px bajo el nodo | un icono en la barra de título |
| Insignias de ID de nodo y de fuente | encima del título | una fila dentro del nodo | encima del título |

Un flujo de trabajo creado en clásico se abre con la misma superficie. Nada se superpone que no se superpusiera
antes, y los enlaces llegan a las mismas ranuras.

La altura del título, la altura de las ranuras, la altura de los widgets, el radio de las esquinas y los tamaños de texto siguen los
valores de LiteGraph, así que un tema que los define para el clásico también los define aquí.

<a id="resizing"></a>
## Redimensionar

| | |
|---|---|
| Esquinas | Ancho y alto |
| Bordes izquierdo, derecho e inferior | Una dimensión, con *Redimensionar los nodos desde sus bordes laterales e inferior* activado |
| Varios nodos seleccionados | El mismo cambio para cada uno, con *Redimensionar juntos todos los nodos seleccionados* activado |
| Shift, o ajustar a la cuadrícula | Se ajusta al tamaño de la cuadrícula |
| Tamaño mínimo | El ancho mínimo del nodo, y la altura que necesitan sus filas |
| Cuadros de texto | Un asa bajo cada cuadro define la altura de ese cuadro, con *Arrastrar los cuadros de texto multilínea para dimensionarlos* activado |

Arrastrar a menos de 14 píxeles de pantalla del punto de una ranura inicia un enlace con cualquier zoom, incluso sobre un borde. Cada redimensionado es un solo paso de deshacer.

Un cuadro de texto que has dimensionado conserva su altura cuando el nodo crece; los cuadros que no has dimensionado se reparten
lo que queda. Cuando todos los cuadros de un nodo están dimensionados, el nodo solo crece desde un asa. Haz doble clic en un
asa, o usa **Reset text box heights** (Restablecer alturas de los cuadros de texto) en el menú del nodo, para liberar un cuadro. Las alturas se guardan
en el flujo de trabajo y son las mismas en los nodos clásicos, Nodes 2.0 y OM Nodes. Un nodo abierto con una altura
demasiado baja para sus cuadros dimensionados crece hasta contenerlos.

<a id="fit-to-content"></a>
## Ajustar al contenido

**Fit to content** (Ajustar al contenido) en el menú de un nodo ajusta el nodo, o cada nodo seleccionado, a su ancho mínimo
y la altura que necesitan sus filas. El comando `Open Manager: fit selected nodes to content`
hace lo mismo.

<a id="number-widgets"></a>
## Widgets de número

Arrastrar en cualquier parte de un widget de número, etiqueta incluida, cambia el valor, como en los nodos clásicos.

<a id="images"></a>
## Imágenes

Un nodo con varias imágenes las muestra como una cuadrícula, como hace Nodes 2.0. Al hacer clic en una se muestra
en grande, con una tira de miniaturas debajo en lugar de los puntos de Nodes 2.0.

| | |
|---|---|
| Una miniatura | Muestra esa imagen |
| Las flechas en los bordes izquierdo y derecho de la imagen | La imagen anterior y la siguiente. Se muestran mientras el puntero está sobre la imagen |
| Izquierda y Derecha | La imagen anterior y la siguiente de la galería en la que hiciste clic por última vez, o si no en cada nodo seleccionado |
| El botón de cuadrícula | Vuelve a la cuadrícula |

Un clic en cualquier parte de una galería le da el teclado. Mientras lo tiene, las teclas de flecha pertenecen solo a
la galería: Arriba y Abajo no hacen nada, y los atajos de flecha de otros paquetes, como el salto al nodo más cercano de
Easy-Use, esperan. La última imagen lleva a la primera. Las miniaturas se estrechan a la mitad de su ancho antes de que la tira
se desplace, y la tira mantiene visible la miniatura de la imagen mostrada.

<a id="themes"></a>
## Temas

Los temas dan estilo a OM Nodes mediante `extras.om`: tokens, partes con nombre y CSS con ámbito. Consulta
[OM Nodes en la referencia de temas](THEMES.md#om-nodes).

<a id="comfyui-161-and-later"></a>
## ComfyUI 1.61 y posteriores

Desde el frontend 1.61, ComfyUI dimensiona Nodes 2.0 a partir de valores del tema. OM Nodes ajusta
esos valores a su propia geometría para la paleta que uses y dibuja los nodos como en 1.60, así
que todo lo descrito en esta página también se aplica allí.

El tirador de un cuadro de texto es el de ComfyUI, dibujado como el tirador de OM Nodes cuando
OM Nodes está activado. Las alturas se guardan en el workflow tanto para Open Manager como para
ComfyUI. Un cuadro que contiene un
panel, como un editor de listas, conserva la altura que le des y se desplaza.

<a id="om-groups"></a>
## OM Groups

**OM Groups**, en **Nodes** dentro de los ajustes de Open Manager, cambia el estilo de los grupos
para que encajen con OM Nodes y Nodes 2.0: esquinas redondeadas, una cabecera del color del grupo
que se aclara un 25 % hacia la derecha, y el cuerpo en los mismos colores a media intensidad.
Funciona en el lienzo clásico, Nodes 2.0 y OM Nodes, y mantiene el tamaño de título de cada
grupo. Desactivado por defecto en ComfyUI, activado en OpenNodes UI.

<a id="when-comfyui-changes"></a>
## Cuando ComfyUI cambia

OM Nodes comprueba la disposición de los nodos al iniciarse. Si ComfyUI la ha cambiado, OM Nodes se
retira: Nodes 2.0 conserva su propio aspecto, el interruptor se queda como estaba, y un aviso nombra el cambio.
