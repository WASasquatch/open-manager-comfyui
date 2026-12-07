[English](../DESKTOP.md) · [Français](../fr/DESKTOP.md) · **Español** · [日本語](../ja/DESKTOP.md) · [中文](../zh/DESKTOP.md)

# Modo escritorio

Un escritorio en una pestaña propia, junto a tus flujos de trabajo. Ventanas, una barra de tareas,
un menú Start (Inicio), archivos, notas y programas. Desactivado por defecto: inicia ComfyUI con
`OPEN_MANAGER_ENABLE_DESKTOP=1`, luego **Configuración → Open Manager → Escritorio → Modo escritorio**.

[![Tutorial del Modo escritorio, en YouTube](../video-desktop.jpg)](https://youtu.be/KkJso4RbeNw)

![El escritorio](../desktop.png)

Pensado para un ComfyUI al que accedes por la red: Vast.ai, RunPod, un equipo de la LAN. Archivos,
notas y salidas sin una segunda herramienta, un segundo puerto ni un segundo inicio de sesión. En
Vast.ai, [VASTAI.md](../../VASTAI.es.md) tiene una imagen con todo esto activado.

---

<a id="the-tab"></a>
## La pestaña

| | |
|---|---|
| Dónde | A la izquierda de la tira de pestañas de flujo de trabajo |
| Qué cubre | El grafo, que no se sustituye: una ejecución se sigue encolando mientras el escritorio está visible |
| Al arrancar | Se abre cuando no hay nada que restaurar y no hay ningún flujo de trabajo abierto |
| Al volver | Este navegador recuerda si se estaba mostrando, y qué ventanas estaban abiertas |
| Salir | Haz clic en cualquier pestaña de flujo de trabajo, o pulsa Escape |
| Directamente | `#desktop` en la URL |

Activar el Modo escritorio activa la barra de tareas.

<a id="the-desktop"></a>
## El escritorio

| | |
|---|---|
| Iconos | Doble clic para abrir, arrastrar para organizar, clic derecho para el menú |
| Teclado | Las flechas mueven, Home y End saltan, Enter abre, F2 renombra, Delete envía a la papelera |
| Clic derecho | Nota nueva, carpeta nueva, acceso directo a un flujo de trabajo nuevo, Papelera, organizar iconos, configuración, salir |
| Fondo | Una imagen de tu directorio de fondos de escritorio, dibujada en modo cubrir, contener, centrar o mosaico |
| Barra de tareas | Las ventanas abiertas a lo largo de la parte inferior, con un botón Start a la izquierda. Ocupa el borde inferior y se queda por encima de todas las ventanas; lo que ComfyUI acopla en la parte inferior, como el feed de imágenes de pysssss, se sitúa encima de ella |

<a id="what-is-on-it"></a>
## Qué contiene

| Icono | Abre | Aparece |
|---|---|---|
| Node Discovery (Descubrimiento de nodos) | El gestor de paquetes | en el escritorio |
| Memory (Memoria) | Lo que está cargado | en el escritorio |
| Download Manager (Gestor de descargas) | La cola de descargas | en el escritorio |
| Gallery (Galería) | Las imágenes y los videos que ha creado esta instalación | en el escritorio |
| Trash (Papelera) | Lo que has eliminado, hasta que la vacíes | en el escritorio |
| Model Library (Biblioteca de modelos) | Lo que hay en disco | con **Open Manager → Biblioteca → Panel de la Biblioteca de modelos** |
| Documents (Documentos) | Tus propias notas y carpetas | con `OPEN_MANAGER_ENABLE_FILES=1` y **Open Manager → Escritorio → Explorador de archivos de ComfyUI** |
| Folders (Carpetas) | Cada directorio que registra ComfyUI | menú Start, mismo interruptor |
| Notepad (Bloc de notas) | Una nota en blanco | menú Start |
| Desktop Settings (Configuración del escritorio) | Fondo, iconos, ventanas, barra de tareas, programas | menú Start |
| Manage Programs (Gestionar programas) | Lo que está instalado y lo que declara | menú Start |

Lo que guardes en tu carpeta Desktop se une a ellos: notas, carpetas y accesos directos a flujos
de trabajo. Cualquier elemento del menú Start se puede fijar en el escritorio, y cualquier
elemento del escritorio se puede volver a quitar.

<a id="programs"></a>
## Programas

[![Tutorial de programas, en YouTube](../video-programs.jpg)](https://youtu.be/LCK0tPYyV8s)

En el menú Start, y en el escritorio cuando el programa lo pide. El Modo escritorio no es
necesario: el menú Start viene con la barra de tareas, así que los programas se abren sobre el
grafo con solo **Configuración → Open Manager → Ventanas → Barra de tareas en la parte inferior**
activado.

| Programa | Hace | Dónde |
|---|---|---|
| Gallery (Galería) | Explora las imágenes y los videos que ha creado esta instalación | escritorio, menú Start |
| Nodes (Nodos) | Busca cada tipo de nodo registrado, muestra la vista previa de uno, lo arrastra o lo añade al grafo | menú Start, ComfyUI, Alt+Q, barra lateral |
| Workflows | Los workflows guardados como lista, iconos o detalles, con carpetas, miniaturas y arrastrar y soltar | menú Start, ComfyUI, barra lateral |
| Outputs (Salidas) | Lo que ha creado este ComfyUI, lo más reciente primero | menú Start, ComfyUI |
| Timer (Temporizador) | Cuánto tarda cada nodo, en vivo, ejecución por ejecución, flujo de trabajo por flujo de trabajo | menú Start |
| Templates (Plantillas) | Las plantillas de flujo de trabajo de ComfyUI, en una ventana | menú Start, ComfyUI |
| ComfyUI Settings (Configuración de ComfyUI) | Cada ajuste de ComfyUI, en una ventana que puedes dejar abierta | menú Start, ComfyUI |
| Console (Consola) | La salida de consola de ComfyUI, en vivo, en color | menú Start, ComfyUI |
| Scratch (Borrador) | Un bloc para notas cortas | menú Start |
| Registry Report (Informe del registro) | Lo que dice el Comfy Registry sobre una versión de un paquete, en palabras sencillas | menú Start, o un clic en la etiqueta de estado o el resumen de una versión |
| Node Audit (Auditoría de nodos) | Qué paquetes y nodos usan tus flujos de trabajo y con qué frecuencia, qué falta, y los paquetes que ninguno usa, para desactivarlos o desinstalarlos | menú Start |
| Attack of the Nodes | Un juego | menú Start, Games (Juegos) |
| Image Viewer (Visor de imágenes) | Zoom, ajustar, girar, recortar, guardar | lo abre lo que lo necesita |
| Video Player (Reproductor de video) | Video y audio | lo abre lo que lo necesita |

Los programas son directorios en `open_manager/web/programs/`, cada uno con un `manifest.json` y
un `program.mjs`. **Manage Programs** los busca por nombre, autor o palabra clave, y da a cada uno
una página: id, autor, versión, si abre una ventana o varias, dónde aparece, y qué declara. La
declaración es del propio autor y no se verifica. Un programa desactivado ahí no se carga en
absoluto.

Cada programa del menú Start o del escritorio tiene un comando, **Open Manager: open** seguido de su
nombre, para asignarle teclas en **Configuración → Asignación de Teclas**. El `keys` de un
manifiesto, como `"Alt+Q"`, es su atajo predeterminado, que se muestra a su lado en el menú Start;
necesita Ctrl o Alt, y se omite cuando la combinación ya está ocupada.

**Nodes** se abre con la búsqueda enfocada, y el atajo lo vuelve a mostrar con la búsqueda
seleccionada. Los resultados colocan primero los nombres exactos, luego los nombres que empiezan
por lo escrito. Core, Partner y Custom (núcleo, socio y personalizado) filtran por origen. Las
flechas o un clic seleccionan un nodo y despliegan su vista previa: el nodo tal como lo dibuja el
grafo, con sus ranuras nombradas y coloreadas por tipo, sus widgets en sus valores predeterminados,
y su descripción. Doble clic, Enter o **Add to graph** (añadir al grafo) pone el nodo en el centro
de la vista del grafo, lo selecciona y minimiza Nodes; al arrastrarlo, cae donde lo sueltes. Escape
cierra la vista previa, luego borra la búsqueda. La estrella de la vista previa, o un clic derecho
en un nodo, lo marca como favorito; **Folder and tags** (carpeta y etiquetas) lo archiva en una
carpeta de favoritos y lo etiqueta. Los favoritos, cada carpeta y cada etiqueta aparecen junto a
las categorías, y `#tag` en la búsqueda filtra por una etiqueta. Las categorías forman un árbol: la flecha junto a una abre sus
subcategorías, y elegir una categoría lista todos los nodos que contiene. Haz clic derecho en una carpeta
para renombrarla o eliminarla. Las carpetas son los propios favoritos de ComfyUI, compartidos con
su Biblioteca de nodos.

Nodes también es una pestaña de la barra lateral, junto a Discovery (Descubrimiento), en
**Open Manager → Interfaz → Nodos en la barra lateral**. Ahí, añadir un nodo deja la pestaña
abierta. Donde Nodes es estrecho, en la barra lateral o en una ventana pequeña, las categorías,
los favoritos y las etiquetas se pliegan en un botón junto a los filtros de origen.

**Workflows** muestra los workflows guardados de tres formas. **Lista** es el árbol de
carpetas, con los favoritos arriba. **Iconos** muestra una carpeta cada vez, con su ruta encima
para volver atrás y un control de tamaño debajo. **Detalles** es el mismo árbol, con columnas de nombre, fecha de
modificación y tamaño para ordenar. La búsqueda encuentra workflows en todas las carpetas. En
Lista, un clic abre un workflow; en Iconos y Detalles, un clic selecciona y un doble clic abre.
Ctrl y Mayús seleccionan varios. F2 renombra, Supr elimina, Intro abre y Retroceso sube una
carpeta en Iconos.

Arrastre workflows y carpetas sobre una carpeta, o sobre una carpeta de la ruta, para moverlos.
Clic derecho en un workflow para Abrir, Renombrar, Duplicar, Mover a, favoritos, su miniatura y
Eliminar, en una carpeta para Nueva carpeta dentro, Renombrar, Mover a y Eliminar, y en un
espacio vacío para **Nueva carpeta**. Los cambios de nombre y los movimientos pasan por ComfyUI,
así que las pestañas abiertas y los favoritos los siguen. Los favoritos son los marcadores de
workflows de ComfyUI.

**Nuevo workflow**, en una carpeta o en un espacio vacío, crea ahí un workflow vacío y lo abre
con su nombre listo para escribir. **Carpeta y etiquetas** en un workflow elige su carpeta y sus
etiquetas. Las etiquetas aparecen en cada workflow y en una fila bajo la búsqueda; haga clic en
una para ver solo los workflows que la llevan, o escriba `#etiqueta` en la búsqueda. Las
etiquetas siguen los cambios de nombre, movimientos y eliminaciones, y se sugieren a partir de
las dadas a paquetes y nodos.

La miniatura de un workflow es una imagen que usted elige: clic derecho en un nodo que muestra
una imagen en un workflow guardado y **Usar la imagen como miniatura del workflow**, o
**Miniatura desde un archivo de imagen** en Workflows. Las miniaturas se guardan en
`user/<user>/workflow-thumbnails/`, junto a los workflows y no dentro, y siguen los cambios de
nombre, movimientos y eliminaciones, también los hechos en la pestaña Workflows de ComfyUI. Un
workflow sin miniatura muestra un dibujo de su propio grafo.

Workflows es una pestaña de la barra lateral junto a la de ComfyUI, en **Open Manager →
Interface → Workflows en la barra lateral**. **Workflows sustituye la pestaña Workflows de
ComfyUI** la pone en lugar de la pestaña de ComfyUI y le da la tecla W.

Para abrirlo con una tecla propia, asigne **Toggle Workflow Manager Sidebar**, o **Open Manager:
open Workflows** para una ventana, en **Configuración → Asignación de Teclas**.

**Registry Report** se abre desde la etiqueta de estado o el resumen de cualquier versión en la
página de un paquete, el chip de instalado de su cabecera, la etiqueta de estado de su diálogo de
instalación, la etiqueta de marcado, prohibido o pendiente en la lista Installed (Instalados), o
desde el menú Start. Ahí, **Installed** lista cada paquete de cada carpeta `custom_nodes` e informa
sobre la versión instalada, y el cuadro acepta un id del registro, un nombre de pyproject, un nombre
de carpeta o un repositorio de GitHub como `owner/repo` o como URL. Lee la ficha propia del
registro para la versión: un veredicto de una línea, cada nota de revisor y del registro de la
primera a la última con su categoría en palabras sencillas, y el escaneo automático agrupado por lo
que significa cada coincidencia, con el archivo, la línea y el código de alrededor de cada
coincidencia. **Raw** (sin procesar) muestra la ficha tal como la envió el registro.

**Node Audit** lee cada flujo de trabajo guardado, de cada usuario de ComfyUI, y los flujos de
trabajo abiertos en pestañas, cambios sin guardar incluidos. Los nodos dentro de subgrafos y de
nodos de grupo cuentan; un flujo de trabajo guardado en formato API también cuenta. Las fichas de
la parte superior llevan a sus pestañas.

| Pestaña | Muestra |
|---|---|
| Packs (Paquetes) | Cada paquete instalado: cuántos de sus nodos usan los flujos de trabajo, en cuántos flujos de trabajo, cuántos están colocados, y cuándo se guardó el más reciente de esos flujos de trabajo. Una fila se abre en sus nodos, cada uno con los flujos de trabajo en los que está, y los nodos que ningún flujo de trabajo usa |
| Nodes (Nodos) | Cada tipo de nodo que contienen los flujos de trabajo, por el paquete del que viene, con los del núcleo y los que faltan en sus propios filtros |
| Missing (Faltantes) | Tipos de nodo no instalados, agrupados por el paquete que los flujos de trabajo o la lista de nodos de la comunidad nombran para ellos: no instalado, desactivado, falló al cargar, o más reciente que este ComfyUI. **Open to install** (abrir para instalar) abre la página del paquete |
| Workflows (Flujos de trabajo) | Cada flujo de trabajo con su número de nodos, paquetes y faltantes. Una fila se abre en sus paquetes y nodos que faltan, y **Open** (abrir) carga uno de los tuyos; uno en formato API se abre como una pestaña nueva |
| Remove (Quitar) | Los paquetes instalados que ningún flujo de trabajo usa, en tres listas: paquetes cuyos nodos no aparecen en ninguno, paquetes desactivados o que fallan al cargar a los que no se asoció ningún flujo de trabajo, y paquetes que no registran nodos |

Cada lista de **Remove** tiene su propio **Select all** (seleccionar todo). **Switch off**
(desactivar) renombra los paquetes elegidos para que terminen en `.disabled`; **Uninstall**
(desinstalar) los elimina, indicando primero cuáles son clones de git. Ambos actúan solo sobre los
paquetes que siguen en la lista, así que uno que la comparación vincula a un flujo de trabajo sale
de la selección. Ambos procesan un paquete cada vez, informan de los que fallen y ofrecen el
reinicio. Open Manager nunca aparece en la lista. La fila propia de un paquete en **Packs** tiene
los mismos dos botones, e indica primero cuántos flujos de trabajo lo usan. Un paquete que solo
cambia la interfaz no registra nodos, así que su uso no puede aparecer en un flujo de trabajo.

**Video Player** reproduce lo que abre y se detiene al final. **Loop** (bucle) o **Play next**
(reproducir siguiente) continúa en su lugar, uno cada vez, y se recuerda. Las flechas izquierda y
derecha cambian de archivo, salvo en la barra de búsqueda, donde avanzan o retroceden cinco
segundos. Space reproduce y pausa; doble clic pasa a pantalla completa.

**Timer** mide cada nodo en el servidor mientras se ejecuta, incluidas las ejecuciones encoladas
desde otro lugar, y conserva las últimas 48 ejecuciones. Cada pestaña de flujo de trabajo que se ha
ejecutado tiene una pestaña, y debajo un chip por cada una de sus ejecuciones, numeradas #1, #2 y
siguientes. Las barras crecen mientras se ejecuta un nodo y se reescalan respecto al nodo más
lento. Ordena por orden del flujo de trabajo, más largo o más corto. Timer sigue el flujo de
trabajo abierto en el grafo, mostrando su última ejecución, hasta que eliges una ejecución o una
pestaña; **Follow** (seguir) vuelve a seguirlo.

Para comparar, haz Shift+clic o Ctrl+clic en ejecuciones: dos ejecuciones de un flujo de trabajo,
o ejecuciones de varios, ya que la comparación se mantiene mientras cambias de pestaña de flujo de
trabajo para añadir más. Shift+clic en una pestaña de flujo de trabajo añade o quita su última
ejecución. Una comparación muestra una barra por ejecución en cada nodo con la diferencia respecto
a la primera elegida, y añade un orden por mayor diferencia. Hacer clic en un nodo lo encuadra en
el grafo, cambiando a la pestaña de flujo de trabajo que lo ejecutó cuando está abierta.

**Console** empieza con las últimas 300 escrituras que conserva ComfyUI y sigue desde ahí,
conservando hasta 10.000 líneas. Las barras de progreso se actualizan en su sitio, como en un
terminal. Desplazarse hacia arriba fija la vista; la flecha vuelve a la última línea. **Find**
(buscar) filtra las líneas que coinciden, Ctrl+F salta a ella, y Escape la borra. **Wrap** (ajustar
líneas) y **Times** (horas) se recuerdan. **Copy** (copiar) toma la selección, o cada línea
mostrada; **Save** (guardar) escribe cada línea en un archivo `.log`. Una línea discontinua marca
un reinicio del servidor.

<a id="files-and-notes"></a>
## Archivos y notas

| Grupo | Contiene |
|---|---|
| HOME | Desktop y Documents, los tuyos, en `user/open_manager/docs/` |
| COMFYUI | `input`, `output`, `temp`, `workflows` |
| MODELS | Cada carpeta de modelos registrada, cada ruta listada por separado |

| | |
|---|---|
| Leer | En el escritorio, siempre. En las ventanas Folders y Documents, con el explorador de archivos de ComfyUI activado |
| Renombrar, mover, eliminar, carpeta nueva | En el escritorio, siempre. En las ventanas Folders y Documents, desactivado por defecto: `OPEN_MANAGER_FILE_WRITES=1` |
| Exportar | Uno de tus propios archivos, o una de tus propias carpetas como zip |
| Papelera | Tus propios elementos van a la papelera y se pueden restaurar. Todo lo demás se elimina directamente |
| Marcas de carpeta | Una carpeta del escritorio admite un icono y un color propios. Las demás carpetas también, con `OPEN_MANAGER_FILE_WRITES=1` |
| Flujos de trabajo | Doble clic en un acceso directo para cargarlo. Arrastra una imagen desde Gallery a la tira de pestañas de flujo de trabajo para cargar el grafo que contiene |

Las notas son archivos Markdown sin formato. Notepad tiene una pestaña Editor y una pestaña View
(vista), y guarda en cualquier lugar del árbol. Una imagen pegada en una nota se guarda en
`user/open_manager/docs/.media/`. Las notas y carpetas del escritorio funcionan tanto si el
explorador de archivos de ComfyUI está activado como si no.

<a id="windows"></a>
## Ventanas

Cada panel de Open Manager se abre como una ventana, o centrado en la página. Un ajuste para cada
uno, en **Configuración → Open Manager → Ventanas**. Ocultar la barra de tareas, la etiqueta Start,
y los tamaños de iconos y etiquetas están en **Configuración → Open Manager → Escritorio**.

| | Predeterminado |
|---|---|
| Gestor de paquetes, páginas de paquete, descargas, biblioteca y memoria como ventanas | activado |
| Barra de tareas, y un botón de minimizar | desactivado |
| Ocultar la barra de tareas hasta que el puntero se acerque, o llegue al mismo borde cuando hay algo acoplado bajo el grafo | desactivado |
| Agrupar las ventanas del mismo tipo | desactivado |
| Escribir Inicio en el botón Inicio | desactivado |
| Un icono en el título de cada ventana | activado |
| Tamaño de ventana predeterminado | grande |
| Ventanas Aero | desactivado, con un 55 % de opacidad, un 18 % de oscurecimiento y desenfoque 12 |
| Desenfocar ventanas inactivas | desactivado, en 3 |
| Sombra | activado |
| Texto del título, texto del contenido, altura de la cabecera | 15, 13, 44 |
| Tamaño de icono, tamaño de etiqueta | 44, 12 |

La imagen de arriba tiene las ventanas Aero activadas.

<a id="desktop-settings"></a>
## Configuración del escritorio

Una ventana, con una vista previa en vivo del escritorio en la parte superior.

| Sección | Define |
|---|---|
| Wallpaper (Fondo) | La imagen, cómo llena, dónde se sitúa, y una subida |
| Icons (Iconos) | Tamaño de icono, tamaño de etiqueta |
| Windows (Ventanas) | Color, Aero, desenfoque, sombra, tamaños de texto, tamaño predeterminado |
| Taskbar (Barra de tareas) | Mostrarla, agruparla, ocultarla, rotular el botón Start |
| Files (Archivos) | El explorador de archivos de ComfyUI |
| Programs (Programas) | Una ventana cada vez, y el acceso a Manage Programs |

<a id="storage"></a>
## Almacenamiento

Lo que creas y cómo lo organizaste se guarda en el directorio `user/` de ComfyUI, así que sigue a
la máquina y no al navegador.

| Qué | Dónde |
|---|---|
| Notas, carpetas y accesos directos | `user/open_manager/docs/` |
| Fondos de escritorio | `user/open_manager/wallpapers/` |
| Iconos y colores de carpeta | `user/open_manager/marks/`, `user/open_manager/marks.json` |
| Disposición de iconos, fijados, programas desactivados | `user/open_manager/desktop.json` |
| Lo que guarda un programa, como Scratch | `user/open_manager/programs/` |
| Qué ventanas estaban abiertas la última vez | el almacenamiento propio del navegador |

<a id="turning-it-off"></a>
## Desactivarlo

| Interruptor | Efecto |
|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP=1` | Ofrece el Modo escritorio. Sin él, el ajuste no hace nada. Las ventanas no se ven afectadas |
| `OPEN_MANAGER_ENABLE_FILES=1` | Ofrece las ventanas Folders y Documents, y abrir una carpeta en el escritorio. Sin él, el ajuste no hace nada. Las notas no se ven afectadas |
| `OPEN_MANAGER_FILE_WRITES=1` | Permite renombrar, mover, copiar, eliminar, crear carpetas y marcas de carpeta en las ventanas Folders y Documents, guardar desde Image Viewer, y editar archivos de texto fuera de tus propias carpetas |

Variables de entorno en la máquina que ejecuta ComfyUI, leídas cuando arranca. Un interruptor
prevalece sobre el ajuste que controla. `0`, u omitirlo, lo mantiene desactivado. Dónde van:
[Archivos de inicio](CONFIG.md#launch-files).

<a id="related"></a>
## Relacionado

- [MODELS.md](MODELS.md): lo que hay en disco.
- [DOWNLOADS.md](DOWNLOADS.md): obtener modelos.
- [MONITOR.md](MONITOR.md): lo que está cargado ahora mismo.
- [THEMES.md](THEMES.md): escribir un tema.
