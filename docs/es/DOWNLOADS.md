[English](../DOWNLOADS.md) · [Français](../fr/DOWNLOADS.md) · **Español** · [日本語](../ja/DOWNLOADS.md) · [中文](../zh/DOWNLOADS.md)

# Download Manager (Gestor de descargas)

Descarga los modelos que necesita un flujo de trabajo, desde una URL que pegas o desde el propio flujo de trabajo.

![Download Manager](../download-manager.png)

[![Tutorial de instalación de paquetes, en YouTube](../video-install.jpg)](https://youtu.be/W7xUrkimnPs)

Ábrelo desde el botón **Downloads** (Descargas) a la derecha de la tira de pestañas de flujo de trabajo, desde el menú de Open
Manager o desde la paleta de comandos.

<a id="what-it-does"></a>
## Qué hace

- **Add by URL** (Añadir por URL): pega un enlace; el nombre, la carpeta y la cuenta se leen de él antes de descargar
  nada.
- **Add from a workflow** (Añadir desde un flujo de trabajo): lista los modelos que declara un flujo de trabajo, incluidos los que están dentro de
  subgrafos, y los archivos multimedia de ejemplo que sus nodos de carga toman de una plantilla oficial. Los archivos
  que ya están en disco aparecen atenuados pero siguen siendo seleccionables, para poder reemplazar uno dañado.
- **Archivos multimedia de plantillas**: van a `temp`, que ComfyUI vacía al reiniciarse, con los nodos
  apuntando a `name [temp]`; o a `input` con *Conservar los archivos multimedia de plantillas en input* activado, en
  **Parches de calidad de vida**.
- **Reanuda**: una transferencia continúa desde donde se detuvo en lugar de empezar de nuevo, y
  sobrevive a un reinicio.
- **Verifica**: a cada descarga se le calcula el hash a medida que llega y se comprueba con el hash que declaró el host
  o el flujo de trabajo.
- **Elige dónde se guarda**: donde una carpeta tiene varias rutas registradas, eliges cuál.
- **Comprueba que hay espacio**: cada archivo se mide en su host antes de encolar nada, y se
  suma a lo que ya está encolado para esa unidad. Donde el total no cabe, se te pregunta
  si encolar de todos modos.

<a id="tabs"></a>
## Pestañas

| | Contiene |
|---|---|
| Transfers › Downloading (Transferencias › Descargando) | encoladas y en curso |
| Transfers › Suspended (Transferencias › Suspendidas) | pausadas, fallidas o canceladas, todas reanudables |
| Transfers › Finished (Transferencias › Terminadas) | transferencias que se completaron |
| Downloaded › On Disk (Descargadas › En disco) | el archivo sigue ahí |
| Downloaded › Archive (Descargadas › Archivo) | descargadas antes, eliminadas desde entonces, a un clic de volver a descargarlas |

Todas las pestañas se listan siempre, contengan algo o no.

<a id="what-it-supports"></a>
## Qué admite

<a id="out-of-the-box"></a>
### De serie

**Hosts.** Hugging Face y GitHub, más los hosts de almacenamiento a los que cada uno redirige sus bytes. Cada
salto se comprueba, así que una redirección que salga de este conjunto termina la descarga.

```
huggingface.co            github.com
hf.co                     raw.githubusercontent.com
cdn-lfs.huggingface.co    objects.githubusercontent.com
cdn-lfs-us-1.huggingface.co   release-assets.githubusercontent.com
cdn-lfs-eu-1.huggingface.co
transfer.xethub.hf.co
```

**Formatos de modelo**, en cualquiera de las carpetas de modelos registradas de ComfyUI:

```
.safetensors   .sft   .gguf
```

**Formatos multimedia**, en la carpeta `input` de ComfyUI, desde donde el grafo los lee:

```
images   .png .jpg .jpeg .webp .gif .bmp .tif .tiff .avif
video    .mp4 .webm .mov .mkv .m4v .avi
audio    .mp3 .wav .flac .ogg .oga .opus .m4a .aac
```

**Modelos restringidos y privados.** Define `HF_TOKEN` antes de que arranque ComfyUI. Consigue uno en
huggingface.co/settings/tokens.

```bat
set HF_TOKEN=hf_xxx
```

```sh
export HF_TOKEN=hf_xxx
```

Solo se envía a `huggingface.co` y `hf.co`. La CDN a la que se redirige una descarga no recibe nada.

**Enlaces a páginas de Hugging Face.** Un enlace `/blob/` se reescribe a `/resolve/`, así que descarga el
archivo en lugar de la página.

<a id="what-it-will-not-do-unless-you-say-so"></a>
### Lo que no hará salvo que lo indiques

| No admitido por defecto | Cómo habilitarlo | Lo que asumes |
|---|---|---|
| Cualquier otro host | `OPEN_MANAGER_MODEL_HOSTS`, se suma a la lista anterior | Lo que sirva ese host |
| Pesos basados en pickle: `.ckpt` `.pt` `.pth` `.bin` | `OPEN_MANAGER_MODEL_FORMATS`, **reemplaza** la lista de modelos | Ejecutan código cuando se carga un modelo |
| Otros contenedores multimedia | `OPEN_MANAGER_MEDIA_FORMATS`, **reemplaza** la lista multimedia | Lo que los lea |
| Repositorios enteros de Hugging Face, desde la pestaña Discover de la Model Library (Biblioteca de modelos) | `OPEN_MANAGER_REPO_DOWNLOADS=1` | Sus archivos de configuración y de tokenizador `.json`, `.txt` y `.model`. Los pesos siguen necesitando un formato permitido; el código, las imágenes y el resto se omiten |

Las dos variables de formato reemplazan en lugar de ampliar, así que nombra todos los formatos que quieras, incluidos los
seguros que conservas.

<a id="what-it-will-not-do-at-all"></a>
### Lo que no hará en ningún caso

- **http sin cifrar.** Cada salto debe ser https, y no hay ningún ajuste para ello.
- **`.svg`.** Es un documento que puede llevar scripts, no un formato de imagen.
- **Plataformas de video.** No se extrae contenido multimedia de una página; una URL debe apuntar a un archivo.
- **Rutas que escribes.** Una descarga se guarda en una carpeta que registra ComfyUI, con un nombre de archivo simple, en
  una subcarpeta simple solo donde la lista de modelos de ComfyUI-Manager nombra una.
  Se comprueban tanto la URL como el nombre con el que la guardas, así que un enlace permitido no se puede escribir
  con una extensión arbitraria.

Se te pregunta una vez por cuenta antes de la primera descarga desde ella. La respuesta se guarda aparte
de la confianza en paquetes.

<a id="settings"></a>
## Configuración

En **Open Manager → Descargas**.

| Ajuste | Predeterminado | Qué hace |
|---|---|---|
| Mostrar el botón del Gestor de descargas | activado | El botón Downloads. Desactivado, el panel se abre desde el menú de Open Manager o desde la paleta de comandos. |
| Dónde se guardan las descargas nuevas | `default` | `default` usa la primera ruta propia de ComfyUI, respetando `is_default` en `extra_model_paths.yaml`. `most-free` elige la ruta registrada con más espacio. En cualquier caso, la ubicación se muestra antes de que empiece la descarga. |
| Modelos descargados a la vez, en paralelo | 2 | Transferencias en paralelo, limitado de 1 a 8. |
| Añadir y obtener URL de modelos desde el menú de un nodo | activado | Haz clic derecho en un nodo para descargar los modelos que nombra, o añádele una URL para que un grafo compartido lleve sus pesos. |

Ajustes relacionados:

| Ajuste | En | Hace |
|---|---|---|
| Recordar autores de confianza, o preguntar cada vez | Interfaz | `author` pregunta una vez por cuenta, `action` pregunta cada vez |
| Gestor de descargas como ventana | Ventanas | Desactivado, se abre centrado y se cierra al hacer clic fuera |

<a id="environment"></a>
## Entorno

Se lee una vez al iniciar, así que hay que reiniciar ComfyUI después de cambiar una variable.

| Variable | Efecto |
|---|---|
| `OPEN_MANAGER_MODEL_HOSTS` | Hosts que se permiten **además de** la lista integrada, separados por comas. |
| `OPEN_MANAGER_MODEL_FORMATS` | Extensiones de modelo que se permiten **en lugar del** conjunto seguro. |
| `OPEN_MANAGER_MEDIA_FORMATS` | Extensiones multimedia que se permiten **en lugar del** conjunto integrado. |
| `OPEN_MANAGER_REPO_DOWNLOADS` | `1` descarga los repositorios enteros de Hugging Face que nombra la lista de modelos. |
| `HF_TOKEN` | Token de Hugging Face. También lee `HUGGING_FACE_HUB_TOKEN` y `OPEN_MANAGER_HF_TOKEN`. Se lee en cada solicitud, no al iniciar. |


Cada lista es un solo valor, separado por comas, sin espacios alrededor de `=`. Los hosts son nombres sin más, sin
`https://`. En el archivo que inicia ComfyUI, encima de la línea que lo ejecuta; los archivos completos están en
[Archivos de inicio](CONFIG.md#launch-files).

```bat
set OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com
set OPEN_MANAGER_MODEL_FORMATS=.safetensors,.sft,.gguf,.ckpt
```

```sh
export OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com
export OPEN_MANAGER_MODEL_FORMATS=.safetensors,.sft,.gguf,.ckpt
```

<a id="related"></a>
## Relacionado

- [MODELS.md](MODELS.md): lo que ya hay en disco, y lo que está dos veces.
- [MONITOR.md](MONITOR.md): lo que está cargado en memoria ahora mismo.
- [DESKTOP.md](DESKTOP.md): archivos, notas, salidas y programas, en una pestaña propia.
