[English](../MODELS.md) · [Français](../fr/MODELS.md) · **Español** · [日本語](../ja/MODELS.md) · [中文](../zh/MODELS.md)

# Model Library (Biblioteca de modelos)

Todo lo que hay en disco, en todas las carpetas de modelos que registra ComfyUI, incluidas las de
otras unidades.

![Model Library](../model-library.png)

Desactivada por defecto. Actívala en **Open Manager → Biblioteca**; aparece un botón **Models** (Modelos) en
la tira de pestañas de flujo de trabajo. También se abre desde el menú de Open Manager y desde la paleta de comandos.

No se lee nada hasta que se abre el panel, y no se calcula ningún hash hasta que lo pides.

<a id="what-it-answers"></a>
## A qué responde

| Pestaña | Responde |
|---|---|
| All (Todo) | Qué hay: cada archivo de modelo, su carpeta, en qué unidad, cuándo cambió por última vez |
| Duplicates (Duplicados) | Qué hay dos veces, y cuánto espacio recuperarías |
| No reference found (Sin referencias) | Lo que ningún flujo de trabajo guardado parece pedir |
| Not downloaded (No descargado) | Lo que pide un flujo de trabajo y no está en disco, y descarga lo que puede |
| Discover (Descubrir) | Lo que ofrece la lista de modelos de ComfyUI-Manager, qué parte ya está aquí, y descarga el resto |
| Storage (Almacenamiento) | Dónde está todo, y cuánto se ha llenado cada unidad |

<a id="duplicates-and-what-a-duplicate-claim-is-worth"></a>
## Duplicados, y lo que vale una afirmación de duplicado

Los duplicados se comprueban a tres niveles de profundidad, y la respuesta siempre indica cuál se usó.

| Profundidad | Lee | Indica |
|---|---|---|
| Names (Nombres) | Nada | Mismo nombre y tamaño. No se ha leído nada. |
| Quick check (Comprobación rápida) | 2 MB por archivo | Mismo nombre, tamaño, y el primer y el último megabyte. |
| Verify fully (Verificar por completo) | Cada byte | Idénticos, con el hash. O bien: mismo nombre, contenido distinto. |

Solo la comprobación completa informa del espacio recuperable. Las dos primeras pueden refutar una coincidencia, nunca
demostrarla.

**Mismo nombre, contenido distinto.** Cuál de los dos se carga depende del orden en que ComfyUI
recorre sus carpetas, así que un flujo de trabajo que nombre ese archivo puede no obtener el que quieres.

<a id="not-downloaded"></a>
## No descargado

Aquí dos preguntas distintas llevan el mismo nombre, y la pestaña las mantiene separadas.

**Lo que se puede descargar.** Donde un flujo de trabajo registró *de dónde* vino un modelo (ComfyUI lo escribe
en el nodo como `properties.models`), la pestaña lo lista con la cuenta de la que vino y
los flujos de trabajo que lo esperan, seleccionables, con un único botón **Download** (Descargar) para el lote. Pasa
por el mismo aviso de confianza, la misma comprobación de espacio libre y la misma cola que cualquier otra descarga.

La confianza se pregunta una vez por cuenta. Rechazar una cuenta no cancela las demás del
lote; los modelos omitidos se cuentan, y se nombran sus cuentas.

**Lo que no.** Un flujo de trabajo que solo nombra un archivo no da ninguna fuente. Esos se listan, y
no se pueden descargar desde aquí.

<a id="discover"></a>
## Descubrir

La lista de modelos de ComfyUI-Manager, leída de su repositorio la primera vez que se abre la pestaña, de nuevo cuando
la copia tiene un día, y con **Update list** (Actualizar lista). Primero las incorporaciones más recientes.

| Mostrar | Lista |
|---|---|
| Available (Disponibles) | No están en disco, y las reglas de descarga los permiten |
| On disk (En disco) | Ya están en una carpeta de modelos |
| Not downloadable (No descargables) | Rechazados por las reglas de descarga, con el motivo |
| All (Todos) | Todo lo que hay en la lista |

Acótala más por tipo, por modelo base o con la caja de filtro.

**Dónde se guarda una entrada.** En la subcarpeta que nombra ComfyUI-Manager, bajo la carpeta registrada a la que
pertenece: `controlnet/SDXL` es una carpeta `SDXL` dentro de la ruta `controlnet` que elija **Dónde se guardan las descargas
nuevas**. Un flujo de trabajo hecho en una instalación que usaba ComfyUI-Manager nombra el
archivo de la misma manera.

**On disk** significa un archivo en ese lugar o, para un nombre de archivo que la lista usa una sola vez, un archivo con ese
nombre en cualquier carpeta de modelos. Se basa en el último recorrido de la biblioteca, así que usa **Rescan** (Volver a escanear) después de mover archivos a
mano.

**Not downloadable** es todo lo que rechaza el Download Manager (Gestor de descargas): formatos pickle, hosts fuera del
conjunto permitido, URL que no nombran ningún archivo, y carpetas que ningún paquete instalado registra. Cada fila nombra la
variable de entorno que lo permitiría, cuando la hay; consulta [DOWNLOADS.md](DOWNLOADS.md).

**Repositorios enteros.** Unas pocas entradas son un repositorio de Hugging Face en lugar de un archivo. Con
`OPEN_MANAGER_REPO_DOWNLOADS=1`, cada uno se lee de Hugging Face al descargarlo y sus archivos se
encolan en una carpeta con el nombre del repositorio: los pesos en un formato permitido, y los archivos de configuración y de tokenizador `.json`,
`.txt` y `.model` que los acompañan. Un repositorio cuyos pesos solo están en
un formato rechazado se rechaza entero.

Las entradas seleccionadas pasan por el mismo aviso de confianza, la misma comprobación de espacio libre y la misma cola que cualquier otra
descarga.

<a id="per-file"></a>
## Por archivo

El menú **Manage** (Gestionar) de cualquier fila ofrece:

- **Hash**: sha256, calculado una vez y recordado junto al tamaño y la fecha de modificación del archivo,
  así que un archivo reemplazado en el mismo sitio se vuelve a calcular en lugar de informarse como lo que era antes.
- **Where it came from** (De dónde vino): la descarga que lo obtuvo, la cuenta de la que vino, el hash
  que se esperaba, y los flujos de trabajo guardados que lo nombran. Un modelo que copiaste a mano lo indica
  en lugar de mostrar un panel vacío.
- **Copy path** (Copiar ruta), **Copy hash** (Copiar hash).
- **Delete file** (Eliminar archivo): un archivo, con confirmación, y solo dentro de una carpeta que registra ComfyUI.

<a id="what-it-will-not-do"></a>
## Lo que no hará

- **Eliminar más de un archivo de modelo a la vez.**
- **Tocar nada fuera de una carpeta de modelos registrada.** Una ruta se resuelve y se comprueba con
  las carpetas que el propio ComfyUI declara, y `custom_nodes`, `input`, `output` y `temp` quedan
  excluidas de la biblioteca por completo.
- **Afirmar que una búsqueda de referencias es exhaustiva.** Lee el JSON de los flujos de trabajo guardados. Un flujo de trabajo guardado en
  forma de API, una forma de widget que no reconoce, o una ruta construida en tiempo de ejecución no aparecerán,
  así que "sin referencias" significa lo que dice y no "sin usar".

La única limpieza que existe es para los archivos `.part` que dejan las descargas que se detuvieron, mostrados en
la pestaña Storage, y solo elimina los archivos parciales que ninguna entrada del Download Manager está
esperando. No se muestra en absoluto cuando no hay ninguno.

<a id="settings"></a>
## Configuración

En **Open Manager → Biblioteca**.

| Ajuste | Predeterminado | Qué hace |
|---|---|---|
| Panel de la Biblioteca de modelos, y el botón Modelos | activado | Toda la función, y el botón Models. |
| Permitir que la Biblioteca de modelos lea el contenido de un archivo | activado | El cálculo de hash y la confirmación completa de duplicados leen un modelo de principio a fin: en una biblioteca grande son cientos de gigabytes. Desactívalo y la biblioteca sigue informando nombres, tamaños, carpetas, duplicados por nombre y lo que nada referencia, y nunca abre un archivo. Un hash ya calculado se sigue mostrando. |
| Mostrar lo que cuesta cargar cada paquete, en la lista Instalados | desactivado | Lee del registro de ComfyUI sus propios tiempos de importación y pone los segundos junto a cada paquete instalado. No se mide ni se ejecuta nada. |

Compartidos con todas las ventanas, en **Open Manager → Ventanas**:

| Ajuste | Predeterminado | Qué hace |
|---|---|---|
| Biblioteca de modelos como ventana | activado | Desactivado, se abre centrada y se cierra al hacer clic fuera o con Escape. |
| Tamaño de ventana predeterminado | `large` | `compact`, `standard` o `large`. Escala el tamaño predeterminado propio de cada ventana, así que se mantienen sus tamaños relativos. Una ventana que has redimensionado conserva el tamaño que le diste. |
| Altura de la cabecera | 44 | De 24 a 80. |
| Tamaño del texto del título | 15 | De 10 a 28. La barra de título y los encabezados de sección, independiente de la altura de la cabecera. |
| Tamaño del texto del contenido | 13 | De 10 a 22. El texto del cuerpo dentro de las ventanas. |
| Sombra | activado | La sombra que separa una ventana del grafo que tiene detrás. |
| Las ventanas se pueden arrastrar | activado | Desactivado, una ventana siempre se abre en el centro y no se puede mover. En una pantalla demasiado pequeña para moverla, una ventana se centra en cualquier caso. |

Y en **Open Manager → Interfaz**:

| Ajuste | Predeterminado | Qué hace |
|---|---|---|
| Dónde se sitúan los botones Descargas, Modelos y Memoria | `topbar` | `topbar` pone Downloads, Models y Memory en la tira de pestañas de flujo de trabajo con sus nombres. `control` los pone en la barra de control flotante como iconos. |

<a id="access-keys"></a>
## Claves de acceso

La biblioteca no necesita ninguna. Descargar un modelo restringido sí: define `HF_TOKEN` antes de que arranque ComfyUI.
Consulta [DOWNLOADS.md](DOWNLOADS.md).

<a id="related"></a>
## Relacionado

- [DOWNLOADS.md](DOWNLOADS.md): descargar los modelos que esto lista, y dónde se guardan.
- [MONITOR.md](MONITOR.md): lo que está cargado en memoria ahora mismo, frente a lo que hay en disco.
- [DESKTOP.md](DESKTOP.md): archivos, notas, salidas y programas, en una pestaña propia.
