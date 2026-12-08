[English](../CONFIG.md) · [Français](../fr/CONFIG.md) · **Español** · [日本語](../ja/CONFIG.md) · [中文](../zh/CONFIG.md)

# Configurar Open Manager

| | |
| --- | --- |
| [Configuración](#settings) | Todo lo que un usuario cambia desde la interfaz |
| [Interruptores del servidor](#server-switches) | Lo que permite la máquina, definido cuando arranca ComfyUI |
| [Archivos de inicio](#launch-files) | Dónde van los interruptores y las claves |
| [Claves de acceso](#access-keys) | Hugging Face, GitHub y VirusTotal |
| [Red](#network) | Cada host con el que contacta Open Manager |

<a id="settings"></a>
## Configuración

En `Settings -> Open Manager`, y en **Open Manager Settings** (Configuración de Open Manager) desde el menú de Open Manager,
el menú Start (Inicio) o el comando `Open Manager: settings`. Esa ventana reúne todos los ajustes de Open Manager
por sección, y una vista general: la versión y las actualizaciones, el sistema, los interruptores del servidor,
el estado de cada parche y qué claves de acceso están definidas. Instalado como gestor, también ofrece
desinstalar el ComfyUI-Manager oficial donde todavía estén su paquete o una carpeta `ComfyUI-Manager`,
conservando el archivo que carga Open Manager.

Cada panel se abre como una ventana movible, o centrado en la página. Un ajuste para cada uno.

| Pieza | Predeterminado |
| --- | --- |
| [OM Nodes](OM-NODES.md) | Desactivado |
| [OM Groups](OM-NODES.md#om-groups) | Desactivado |
| [Download Manager (Gestor de descargas)](DOWNLOADS.md) | Activado |
| [Model Library (Biblioteca de modelos)](MODELS.md) | Activado |
| [Monitor de recursos](MONITOR.md) | Tira desactivada, botón Memory (Memoria) activado |
| [Nodos en la barra lateral](DESKTOP.md#programs) | Activado |
| [Workflows en la barra lateral](DESKTOP.md#programs) | Activado |
| [Workflows sustituye la pestaña Workflows de ComfyUI](DESKTOP.md#programs) | Desactivado |
| [Desktop Mode (Modo escritorio)](DESKTOP.md) | Desactivado, y requiere `OPEN_MANAGER_ENABLE_DESKTOP=1` |

La dirección del registro es `BASE_URL` en `open_manager/registry.py`, y `BASE` en
`open_manager/catalog.py` para la copia sin conexión. Las dos pueden apuntar a un espejo o a un índice privado.

<a id="server-switches"></a>
## Interruptores del servidor

Variables de entorno, leídas una vez cuando arranca ComfyUI. `1` activa un interruptor. `0`, u omitirla,
mantiene el valor predeterminado. Defínelas en el archivo que inicia ComfyUI, como en
[Archivos de inicio](#launch-files), y reinicia después de cambiar una.

Lo que viene activado se cierra con un interruptor `NO_`:

| Variable | `=1` | `=0` o sin definir |
|---|---|---|
| `OPEN_MANAGER_NO_INSTALL` | Los paquetes no se pueden instalar ni eliminar | Los paquetes se instalan y se eliminan |
| `OPEN_MANAGER_NO_GITHUB` | Los repositorios de GitHub no se pueden añadir ni instalar | Se puede |
| `OPEN_MANAGER_NO_DOWNLOADS` | Los modelos no se pueden descargar | Se puede |
| `OPEN_MANAGER_NO_RESTART` | Open Manager no puede reiniciar ComfyUI | Puede |
| `OPEN_MANAGER_APPROVED_ONLY` | Solo se instalan las versiones que el registro lista como activas. Ningún repositorio de GitHub | También se instalan las versiones marcadas y los repositorios de GitHub |

Lo que viene desactivado se abre con su propio interruptor:

| Variable | `=1` | `=0` o sin definir |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP` | Desktop Mode se puede activar en la configuración | Desktop Mode está oculto |
| `OPEN_MANAGER_ENABLE_FILES` | El explorador de archivos se puede activar en la configuración | El explorador de archivos está oculto |
| `OPEN_MANAGER_FILE_WRITES` | El explorador de archivos renombra, mueve, copia y elimina archivos, crea carpetas, y guarda archivos de texto e imágenes. Recursos multimedia puede eliminar archivos de salida | El explorador de archivos solo lee |
| `OPEN_MANAGER_ALLOW_BANNED` | Se instalan las versiones que el registro ha prohibido, diga lo que diga el ajuste | Decide el ajuste |
| `OPEN_MANAGER_REPO_DOWNLOADS` | Se descargan los repositorios enteros de Hugging Face de la lista de modelos de ComfyUI-Manager, configuraciones incluidas | Solo se descargan archivos de modelo sueltos |

El servidor rechaza lo que regula un interruptor cerrado y nombra la variable. Desktop Mode y el
explorador de archivos se ocultan en lugar de rechazarse, y sus ajustes no hacen nada hasta que la máquina
los abre.

Desktop Mode lo sirve el propio servidor de ComfyUI: sin segundo puerto, sin segundo inicio de sesión. En Vast.ai,
[VASTAI.md](../../VASTAI.es.md) tiene una imagen con él activado.

<a id="launch-files"></a>
<a id="inside-opennodes-ui"></a>
## Dentro de OpenNodes UI

OpenNodes UI es un fork de ComfyUI que incluye Open Manager. Allí hay más cosas activadas
desde el principio:

| | ComfyUI original | OpenNodes UI |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP`, `OPEN_MANAGER_ENABLE_FILES`, `OPEN_MANAGER_FILE_WRITES` | Desactivados hasta que valen `1` | Activados hasta que valen `0` |
| Desktop Mode, la barra de tareas, el explorador de archivos | Desactivados | Activados |
| [OM Nodes](OM-NODES.md) | Desactivado | Activado |
| [OM Groups](OM-NODES.md#om-groups) | Desactivado | Activado |

Un ajuste que hayas cambiado conserva tu elección.

## Archivos de inicio

Cada variable va en el archivo que inicia ComfyUI, encima de la línea que lo ejecuta. Estos abren
Desktop Mode y el explorador de archivos, dan una clave de Hugging Face, e inician ComfyUI con Open Manager
como su gestor. Como nodo personalizado, omite `--enable-manager`.

**Windows portable.** `run_nvidia_gpu.bat`, en la carpeta `ComfyUI_windows_portable`. Sin espacios
alrededor de `=`.

```bat
@echo off
cd /d "%~dp0"
set OPEN_MANAGER_ENABLE_DESKTOP=1
set OPEN_MANAGER_ENABLE_FILES=1
set HF_TOKEN=hf_xxx
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
pause
```

**Linux y macOS.** `run.sh`, en la carpeta de ComfyUI. `venv` es la carpeta en la que está tu entorno;
quita esa línea si `python` ya es el de ComfyUI.

```sh
#!/usr/bin/env bash
cd "$(dirname "$0")"
source venv/bin/activate
export OPEN_MANAGER_ENABLE_DESKTOP=1
export OPEN_MANAGER_ENABLE_FILES=1
export HF_TOKEN=hf_xxx
python main.py --enable-manager
```

Ejecuta `chmod +x run.sh` una vez, y después inicia ComfyUI con `./run.sh`.

Una lista es un solo valor, separado por comas: `set OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com`.
Las listas están en [DOWNLOADS.md](DOWNLOADS.md#environment).

<a id="access-keys"></a>
## Claves de acceso

Opcionales. Las claves solo vienen de variables de entorno. **Access keys** (Claves de acceso) en el menú de Open Manager
muestra cuáles están definidas y con qué variable.

| Para | Variables | Consigue una en |
|---|---|---|
| Modelos restringidos y privados | `HF_TOKEN`, `HUGGING_FACE_HUB_TOKEN`, `OPEN_MANAGER_HF_TOKEN` | huggingface.co/settings/tokens |
| Dar estrellas, límite de solicitudes más alto | `GITHUB_TOKEN`, `GH_TOKEN`, `OPEN_MANAGER_GITHUB_TOKEN` | github.com/settings/tokens |
| Escanear una instalación | `VIRUS_TOTAL_KEY`, `VIRUSTOTAL_API_KEY`, `OPEN_MANAGER_VIRUSTOTAL_KEY` | virustotal.com/gui/my-apikey |

El valor es la propia clave: `set HF_TOKEN=hf_xxx` en Windows, `export HF_TOKEN=hf_xxx` en Linux
y macOS, en el archivo que inicia ComfyUI. Consulta [Archivos de inicio](#launch-files).

Un token de GitHub eleva las 60 llamadas anónimas por hora a 5.000. Sin uno, las páginas de paquete siguen mostrando
el README, la galería y las versiones.

Dar estrellas requiere un token de GitHub que pueda leer y cambiar estrellas: un token de grano fino con el
permiso de cuenta **Starring** en lectura y escritura, o un token clásico con `public_repo`.
Sin uno, la página de un paquete solo muestra su número de estrellas.

<a id="network"></a>
## Red

Open Manager lee el Comfy Registry en vivo. Con qué contacta:

| Host | Cuándo |
|---|---|
| `api.comfy.org` | Al explorar e instalar |
| `cdn.comfy.org` | Al descargar una versión del registro para instalarla |
| `codeload.github.com` | Al descargar un repositorio de GitHub para instalarlo |
| `raw.githubusercontent.com` | Licencias, README, imágenes |
| `api.github.com` | Estadísticas y galería de paquetes, ramas, etiquetas y commits, estrellas, consulta de licencias |
| `pypi.org` | Al buscar una versión más reciente de Open Manager |
| `www.virustotal.com` | Al escanear una instalación, con una clave |
| `huggingface.co`, `github.com` y sus hosts de descarga | Descargas de modelos. `OPEN_MANAGER_MODEL_HOSTS` añade otros |
| Donde apunte un paquete | Iconos de paquete. Imágenes del README y de la galería dadas como URL absolutas, salvo que *Leer el README y los metadatos del repositorio del paquete* esté desactivado |
