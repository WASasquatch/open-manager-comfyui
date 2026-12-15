[English](../MONITOR.md) · [Français](../fr/MONITOR.md) · **Español** · [日本語](../ja/MONITOR.md) · [中文](../zh/MONITOR.md)

# Monitor de recursos

Una lectura compacta de CPU, RAM, VRAM y GPU, y un panel Memory (Memoria) detrás de ella. No se añade
ningún nodo para llegar a nada de esto.

![Panel Memory](../monitor-panel.png)

Un botón **Memory** (Memoria) se sitúa junto a Downloads (Descargas) y Models (Modelos) y abre el panel, esté o no
activada la tira.

La tira en sí está desactivada por defecto. Actívala en **Open Manager → Monitor**; aparece en la
barra de control flotante de ComfyUI. Hacer clic en ella abre el mismo panel.

<a id="the-strip"></a>
## La tira

`CPU 17% · RAM 49% · VRAM 91% · LOAD 98% · PWR 312W · GPU 46°`

Por defecto, una proporción de un total se dibuja como una barra de izquierda a derecha, y una temperatura como una columna,
como un termómetro. `LOAD` es el uso de la tarjeta y `PWR` su consumo en vatios, con la
barra llena como proporción del límite de potencia de la tarjeta; ninguna se pone en rojo con el uso completo,
como sí lo hacen `VRAM` o `RAM` llenas. Una máquina con cuatro tarjetas obtiene cuatro de cada una, etiquetadas `VRAM:0`,
`LOAD:0`, `PWR:0`, `GPU:0` y así sucesivamente. Una sola tarjeta se nombra sin índice. Una temperatura
del procesador se etiqueta con los ocho primeros caracteres del nombre de su sensor, y un índice
donde dos se leerían igual.

Las barras toman el color principal del tema. Un tema puede fijar los suyos, por medidor,
con `extras.monitor` ([referencia de temas](THEMES.md)).

Con las temperaturas dibujadas como `sliver` (filete), no hay termómetros. Cada temperatura se
convierte en una línea fina al pie de una barra, o a lo largo del borde derecho de una columna. La
línea tiene su propio color: verde, luego un amarillo más oscuro por encima de 70 °C y un rojo más
oscuro por encima de 84 °C. El sensor de procesador más caliente recorre `CPU`, y la temperatura de
cada tarjeta recorre su `LOAD`, o su `VRAM` donde `LOAD` no se muestra. Una temperatura del
procesador conserva su termómetro mientras `CPU` está oculto.

Las tarjetas se numeran como las numera `nvidia-smi`, y las lecturas de cada tarjeta se le asocian por
su UUID, y después por su dirección PCI, así que `--cuda-device` y `--default-device` no las renumeran ni las
intercambian. Las tarjetas que NVML ve y que `--cuda-device` oculta a ComfyUI también se listan, solo a partir de NVML,
y su texto al pasar el cursor lo indica. El panel Memory sigue la tarjeta en la que se ejecuta ComfyUI y lista las
demás al pie de cada gráfica de GPU.

Seis estilos, en *Cómo se dibuja la tira del monitor de recursos*:

| Estilo | |
|---|---|
| `mixed` | El predeterminado: barras para las proporciones, columnas para las temperaturas |
| `horizontal` | Todo como barra |
| `vertical` | Todo como columna, cada nombre escrito en el lateral de la suya |
| `…-compact` | Lo mismo, con el texto en la barra o, en el vertical, sin ninguna cifra |

Un nombre vertical está girado y se sitúa junto a la pista, nunca encima. `vertical-compact` deja
la cifra para cuando se pasa el cursor y es el estilo más estrecho. Al pasar el cursor sobre cada lectura se muestra su nombre y
sus cifras.

Una columna en cualquiera de los dos estilos verticales ocupa toda la altura de la tira.

<a id="the-memory-panel"></a>
## El panel Memory

- **Gráficas en vivo** de CPU, memoria del sistema, carga de la GPU, potencia de la GPU y memoria gráfica, en una escala fija
  de cero a cien para poder compararlas a simple vista. La potencia de la GPU se dibuja como proporción del
  límite de potencia de la tarjeta, con los vatios al lado; la carga y la potencia de la GPU aparecen donde NVML las
  informa. Cuatro minutos de historial, que se conservan incluso con el panel cerrado. Cada gráfica marca su
  pico en ese intervalo, y al pasar el cursor sobre una se lee el valor en ese punto. Pliega cualquier gráfica
  con su barra de cabecera.
- **Rows o Cards** (Filas o Tarjetas): el interruptor a la derecha de la barra de herramientas. *Rows* apila las gráficas a todo lo
  ancho; *Cards* las coloca una junto a otra en una cuadrícula que se ajusta a la ventana, con Models held a todo
  lo ancho. Arrastra una cabecera para reordenar en cualquiera de los dos modos. La disposición y el orden se recuerdan.
- **Models held** (Modelos retenidos): lo que retiene ComfyUI, cuánto de cada uno reside en la tarjeta y cuánto
  está descargado fuera de ella. *Recent* o *Size* (Recientes o Tamaño), a la derecha de su cabecera, muestra primero
  los modelos en uso y luego por último uso, o los más grandes primero, y se recuerda.
- **Block maps** (Mapas de bloques): para un modelo cuyos pesos se transmiten, un cuadrado por tramo del modelo en el
  orden en que está escrito, coloreado según dónde está ese tramo en ese momento: en la tarjeta, con el color de la
  memoria gráfica; en la memoria del host, con el color de la memoria del sistema; y las páginas aún no asignadas, dibujadas
  tenues. Un cuadrado brilla mientras la ejecución lo usa y late en una onda continua mientras cambia de
  lugar. Al pasar el cursor sobre un cuadrado se nombran sus páginas y dónde están. Las cifras avanzan en páginas
  enteras, así que quedan ligeramente desviadas de la cifra en bytes que tienen encima; la leyenda indica cuál es cuál.

<a id="giving-memory-back"></a>
## Liberar memoria

Dos botones en una tira bajo la cabecera del panel.

| Botón | Libera |
|---|---|
| Clear VRAM (Liberar VRAM) | Todos los modelos que retiene ComfyUI |
| Clear RAM (Liberar RAM) | Los resultados en caché de la última ejecución, y los modelos que retienen |

Los dos preguntan primero, cada vez:

> Clear VRAM? (¿Liberar VRAM?)
> This clears VRAM regardless of what is using it. (Esto libera la VRAM sea lo que sea lo que la esté usando.)

Si se está ejecutando un prompt, la confirmación lo indica.

**Unload** (Descargar) en un solo modelo hace lo mismo para ese modelo y sus clones, y pregunta de la misma
manera, nombrando el modelo, lo que libera y la única protección que sí existe:

> Unload SDXL? (¿Descargar SDXL?)
> This unloads SDXL regardless of what is holding it. (Esto descarga SDXL sea lo que sea lo que lo esté reteniendo.)

Se rechaza mientras se ejecuta un prompt.

<a id="the-light"></a>
## La luz

Un punto en la cabecera del panel, a la izquierda del título. Al pasar el cursor indica por qué; al hacer clic se lista lo que significa cada color.

| | Significa |
|---|---|
| Gris | Inactivo. Indica si todavía hay algo retenido. |
| Verde | Trabajando: la tarjeta consume potencia y avanza con ella. |
| Verde azulado | *Streaming weights* (transmitiendo pesos): el modelo es más grande que la tarjeta, y los pesos se obtienen a medida que se necesitan. |
| Ámbar, fijo | *Potential memory stall* (posible bloqueo de memoria) o *Potential GPU hang* (posible cuelgue de la GPU): memoria casi llena y nada avanza. Puede ser solo un paso lento. |
| Ámbar, latiendo | *Memory stalled* (memoria bloqueada): nada se ha movido en cuarenta y cinco segundos con la memoria llena. |
| Naranja, latiendo | *Possible GPU hang* (posible cuelgue de la GPU): ocupada, memoria llena, no llega nada y nada avanza. |
| Rosa, latiendo | *Streaming thrash* (transmisión en bucle): los pesos se vuelven a obtener tan rápido como se descartan. |
| Rojo | La última ejecución se quedó sin memoria, en los últimos dos minutos. |
| Hueco | *Not reporting* (sin datos): no ha llegado ninguna lectura. |

Una tarjeta en calma no es una tarjeta bloqueada: puede estar esperando al disco, a un nodo que se ejecuta en el
procesador o a un modelo que se está moviendo. La calma solo se considera sospechosa con la memoria casi
llena, y bloqueada solo tras cuarenta y cinco segundos sin movimiento.

<a id="when-it-samples"></a>
## Cuándo muestrea

El servidor solo muestrea mientras se muestra la tira o el panel Memory, y se detiene poco después de que
no se muestre ninguno de los dos.

<a id="what-can-be-read-and-what-cannot"></a>
## Qué se puede leer, y qué no

| Lectura | Fuente | Disponibilidad |
|---|---|---|
| Carga de CPU, por núcleo | `psutil` | Una dependencia de ComfyUI; las lecturas ausentes se omiten, no se ponen a cero |
| Memoria del sistema | El propio `model_management` de ComfyUI | Siempre |
| VRAM, por dispositivo | El propio `model_management` de ComfyUI | Siempre |
| Temperatura, uso (`LOAD`) y consumo (`PWR`) de la GPU | NVML de NVIDIA, donde está instalado | Se omiten por completo cuando no lo está |
| Temperatura de la CPU | `psutil.sensors_temperatures` | Solo Linux. Windows no expone esa lectura a Python, así que allí no aparece |

Una cifra que no se puede tomar se omite en lugar de mostrarse como cero, que se leería como
"inactivo" en lugar de "desconocido".

<a id="settings"></a>
## Configuración

En **Open Manager → Monitor**.

| Ajuste | Predeterminado | Qué hace |
|---|---|---|
| Tira del monitor de recursos | **desactivado** | Desactivado, no se muestrea nada salvo que se muestre el panel Memory. |
| Dónde se sitúa la tira del monitor de recursos | `control` | `control` es la barra de control flotante de ComfyUI, junto a los controles de la cola y cualquier otro monitor que ya esté ahí. `topbar` es la tira de pestañas de flujo de trabajo, delante del botón de cuenta. Recurre a la tira de pestañas donde una versión no tiene barra de control. |
| Segundos entre lecturas del monitor | 2 | Limitado de 1 a 10. El panel Memory pide una por segundo mientras está abierto. |
| Mostrar CPU en la tira del monitor | activado | |
| Mostrar RAM en la tira del monitor | activado | |
| Mostrar VRAM en la tira del monitor | activado | |
| Mostrar la carga de la GPU en la tira del monitor | activado | `LOAD`, donde NVML la informa. |
| Mostrar la potencia de la GPU en la tira del monitor | activado | `PWR`, donde NVML la informa. |
| Mostrar temperaturas en la tira del monitor | activado | Las temperaturas, donde la plataforma informa alguna. |
| Cómo se dibujan las temperaturas en la tira del monitor | `thermometer` (termómetro) | `thermometer` da a cada temperatura su propia columna. `sliver` (filete) la dibuja como una línea a lo largo de la barra a la que pertenece. |
| Cómo se dibuja la tira del monitor de recursos | `mixed` | Uno de los seis estilos anteriores. |
| Mostrar el botón Memoria, que abre este panel | activado | Independiente de la tira. |
| Barra de progreso de ejecución sobre la cabecera | desactivado | Una tira en la parte superior de la ventana mientras se ejecuta un prompt: el progreso del grafo, y el propio del nodo en ejecución. |

Compartidos con todas las ventanas, en **Open Manager → Ventanas**:

| Ajuste | Predeterminado | Qué hace |
|---|---|---|
| Panel de memoria como ventana | activado | Desactivado, se abre centrado y se cierra al hacer clic fuera o con Escape. |
| Tamaño de ventana predeterminado | `large` | `compact`, `standard` o `large`. Escala el tamaño predeterminado propio de cada ventana, así que se mantienen sus tamaños relativos. Una ventana que has redimensionado conserva el tamaño que le diste. |
| Altura de la cabecera | 44 | De 24 a 80. |
| Tamaño del texto del título | 15 | De 10 a 28. La barra de título y los encabezados de sección, independiente de la altura de la cabecera. |
| Tamaño del texto del contenido | 13 | De 10 a 22. El texto del cuerpo dentro de las ventanas. |
| Sombra | activado | La sombra que separa una ventana del grafo que tiene detrás. |
| Las ventanas se pueden arrastrar | activado | Desactivado, una ventana siempre se abre en el centro y no se puede mover. En una pantalla demasiado pequeña para moverla, una ventana se centra en cualquier caso. |

Y en **Open Manager → Interfaz**:

| Ajuste | Predeterminado | Qué hace |
|---|---|---|
| Dónde se sitúan los botones Descargas, Modelos y Memoria | `topbar` | `topbar` pone Downloads, Models y Memory en la tira de pestañas de flujo de trabajo con sus nombres. `control` los pone en la barra de control flotante como iconos, con el nombre al pasar el cursor. |

<a id="related"></a>
## Relacionado

- [MODELS.md](MODELS.md): lo que hay en disco, frente a lo que está cargado.
- [DOWNLOADS.md](DOWNLOADS.md): descargar modelos, y dónde se guardan.
- [DESKTOP.md](DESKTOP.md): archivos, notas, salidas y programas, en una pestaña propia.
