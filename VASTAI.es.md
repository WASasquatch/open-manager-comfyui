[English](VASTAI.md) · [Français](VASTAI.fr.md) · **Español** · [日本語](VASTAI.ja.md) · [中文](VASTAI.zh.md)

# Open Manager en Vast.ai

Una imagen de ComfyUI para [Vast.ai](https://vast.ai) con Open Manager como gestor. Es la propia
imagen de ComfyUI de Vast, `vastai/comfy`, con tres cambios:

| | Imagen de ComfyUI de Vast | Esta imagen |
|---|---|---|
| Gestor | ComfyUI-Manager | Open Manager, desde PyPI, actualizado a su versión más reciente cada vez que arranca ComfyUI |
| ComfyUI-Manager | Instalado | Eliminado, y se mantiene fuera: consulta [Mantener fuera ComfyUI-Manager](#keeping-comfyui-manager-out) |
| Extras de Open Manager | | Activados: el Modo escritorio, el explorador de archivos con escritura, la tira del monitor de recursos, repositorios completos de Hugging Face desde la lista de modelos |

Todo lo demás es de Vast: el Instance Portal, Jupyter, Syncthing, el envoltorio de la API,
los scripts de aprovisionamiento, y ComfyUI en `/workspace/ComfyUI`.

---

<a id="the-image"></a>
## La imagen

`ghcr.io/wasasquatch/open-manager-vastai`

| Etiqueta | Qué es |
|---|---|
| `latest` | La versión más reciente de ComfyUI que Vast ha compilado, para CUDA 12.9. Funciona con cualquier controlador NVIDIA desde CUDA 12 |
| `latest-cuda-12.9` | La misma |
| `latest-cuda-13.2` | La versión más reciente, para CUDA 13.2. Requiere un controlador CUDA 13, 580 o posterior |
| `v0.44.0-cuda-12.9-py312` | Una versión de ComfyUI, aquí la 0.44.0. Open Manager se sigue actualizando cuando arranca ComfyUI |
| `v0.44.0-cuda-12.9-py312-om0.7.0` | La misma, nombrando el Open Manager con el que se compiló |

Usa `latest` salvo que quieras un ComfyUI concreto. Las demás versiones siguen el mismo patrón
una vez compiladas.

<a id="making-the-template"></a>
## Crear la plantilla

Una plantilla es lo que eliges en Vast al alquilar una máquina. Hay dos publicadas, iguales salvo
por CUDA:

| Plantilla | Imagen | Alquila máquinas con |
|---|---|---|
| [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager) | `latest` | Un controlador para CUDA 12.9 o posterior |
| [ComfyUI with Open Manager CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013) | `latest-cuda-13.2` | Un controlador para CUDA 13.2 o posterior |

Abre una y ve a [Iniciar una instancia](#starting-an-instance). Crea la tuya solo para
cambiarla.

**Forma rápida.** En [cloud.vast.ai/templates](https://cloud.vast.ai/templates), busca la propia
plantilla **ComfyUI** de Vast y haz clic en su icono de lápiz. Luego:

1. Cámbiale el nombre, y pon **Image Path:Tag** en `ghcr.io/wasasquatch/open-manager-vastai:latest`,
   o `ghcr.io/wasasquatch/open-manager-vastai:latest-cuda-13.2`.
2. En **Extra Filters**, quita `arm64`: esta imagen es solo para máquinas x86. La plantilla de Vast
   pide un controlador CUDA 13.2: mantenlo para `latest-cuda-13.2`, y con `latest` cambia
   `13.2` por `12.9` para admitir más máquinas.
3. Sube **Container disk size** de los 32 GB de Vast a 100 GB: el disco no se puede cambiar después
   de crear una instancia, y los modelos de video son grandes.
4. Guárdala con **Create**, que la pone en **My Templates**.

Todo lo demás queda como lo dejó Vast. [`vastai/README.md`](vastai/README.md) está escrito para la
pestaña **ReadMe** de la plantilla.

**Desde una plantilla en blanco.** **+ New** en la misma página, luego:

| Campo | Valor |
|---|---|
| Image Path:Tag | `ghcr.io/wasasquatch/open-manager-vastai:latest`, o `:latest-cuda-13.2` |
| Launch mode | **Jupyter-python notebook + SSH** |
| On-start Script | `entrypoint.sh` |
| Extra Filters | `cpu_arch=amd64 compute_cap>=750 cuda_max_good>=12.9`, con `cuda_max_good>=13.2` para `latest-cuda-13.2` |
| Ports | `1111`, `8080`, `8188`, `8288`, `8384` |
| Disk Space | 100 GB. No se puede cambiar después de crear una instancia, y un modelo de video con su codificador de texto ocupa 30 GB o más |

Variables de entorno, una fila cada una:

| Variable | Valor |
|---|---|
| `COMFYUI_ARGS` | `--disable-auto-launch --disable-xformers --port 18188 --enable-cors-header --enable-manager` |
| `PORTAL_CONFIG` | `localhost:1111:11111:/:Instance Portal\|localhost:8188:18188:/:ComfyUI\|localhost:8288:18288:/docs:API Wrapper\|localhost:8080:18080:/:Jupyter\|localhost:8080:8080:/terminals/1:Jupyter Terminal\|localhost:8384:18384:/:Syncthing` |
| `COMFYUI_API_BASE` | `http://localhost:18188` |
| `OPEN_BUTTON_PORT` | `1111` |
| `OPEN_BUTTON_TOKEN` | `1` |
| `JUPYTER_DIR` | `/` |
| `DATA_DIRECTORY` | `/workspace/` |

`PORTAL_CONFIG` es una sola línea, con `|` entre las entradas y sin espacios alrededor.
`--enable-manager` se añade a `COMFYUI_ARGS` al arrancar si falta, así que una plantilla que
lo omite sigue ejecutando Open Manager.

El On-start Script es lo que arranca ComfyUI: en los modos de lanzamiento Jupyter y SSH, Vast
sustituye el comando de inicio propio de la imagen, y `entrypoint.sh` lo vuelve a ejecutar.

**Compartirla.** Una plantilla guardada como **Public** aparece en la búsqueda de plantillas de
Vast. Una privada la puede usar igualmente cualquiera a quien le envíes su enlace. No pongas
claves en una plantilla que compartas: consulta [Claves](#keys).

<a id="starting-an-instance"></a>
## Iniciar una instancia

1. Elige la plantilla, luego una máquina. Cualquier tarjeta NVIDIA con 8 GB o más ejecuta ComfyUI;
   lo que cargues decide cuánto necesitas.
2. Define el tamaño del disco, y **Rent**.
3. Cuando la instancia muestre **Open**, haz clic en él. Ese es el Instance Portal. Su botón
   **ComfyUI** abre ComfyUI.

El primer arranque descarga la imagen y copia ComfyUI en `/workspace`, lo que tarda unos
minutos. Para instalar paquetes o modelos en el primer arranque, pon en `PROVISIONING_SCRIPT` la
dirección de un script, como con la propia plantilla de Vast; ComfyUI arranca cuando ha terminado.

En ComfyUI:

| | Dónde |
|---|---|
| Open Manager | **Extensiones** en el menú superior, o la pestaña **Discovery** (Descubrimiento) de la barra lateral |
| Modo escritorio | La pestaña con icono a la izquierda de las pestañas de flujo de trabajo. `#desktop` al final de la dirección abre directamente en él |
| Archivos | **Folders** (Carpetas) y **Documents** (Documentos) en el escritorio y en su menú Start (Inicio). Renombrar, mover, copiar, eliminar, carpetas nuevas, y guardar archivos de texto e imágenes, todo funciona |
| Monitor de recursos | CPU, RAM, VRAM y temperaturas en la barra de control de ComfyUI. Haz clic en él para abrir el panel Memoria |

Las guías: [Modo escritorio](docs/es/DESKTOP.md), [Gestor de descargas](docs/es/DOWNLOADS.md),
[Biblioteca de modelos](docs/es/MODELS.md), [Monitor de recursos](docs/es/MONITOR.md).

<a id="keys"></a>
## Claves

Pon las claves en tu cuenta de Vast, no en la plantilla: la sección **Environment Variables** de
[cloud.vast.ai/account](https://cloud.vast.ai/account/). Se definen en cada instancia que alquiles,
sea cual sea su plantilla, y una plantilla que compartas nunca las lleva.

| Para | Variable |
|---|---|
| Modelos de Hugging Face restringidos y privados | `HF_TOKEN` |
| Dar estrellas, y un límite de tasa de GitHub más alto | `GITHUB_TOKEN` |
| Escanear una instalación | `VIRUS_TOTAL_KEY` |

**Access keys** (claves de acceso) en el menú de Open Manager muestra cuáles están definidas. Los
otros nombres a los que responde cada una están en la [guía de configuración](docs/es/CONFIG.md#access-keys).

<a id="changing-a-switch"></a>
## Cambiar un interruptor

La imagen define estos, que Open Manager lee cuando arranca ComfyUI:

| Variable | Valor | Efecto |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP` | `1` | El Modo escritorio se puede activar |
| `OPEN_MANAGER_ENABLE_FILES` | `1` | El explorador de archivos se puede activar |
| `OPEN_MANAGER_FILE_WRITES` | `1` | El explorador de archivos modifica archivos, y Recursos multimedia puede eliminar salidas |
| `OPEN_MANAGER_REPO_DOWNLOADS` | `1` | Los repositorios completos de Hugging Face de la lista de modelos se descargan, configuraciones incluidas |

Todos los demás interruptores de la [guía de configuración](docs/es/CONFIG.md#server-switches) están en su valor predeterminado. Para cambiar uno:

| Para | Haz |
|---|---|
| Cada instancia nueva creada desde la plantilla | Añade la variable a la plantilla |
| La instancia en la que estás | Añade una línea como `OPEN_MANAGER_FILE_WRITES=0` a `/workspace/.env`, luego ejecuta `supervisorctl restart comfyui` en el terminal de Jupyter |

Para obtener modelos de más hosts, como Civitai, define
`OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com`. Las reglas de descarga están en
[DOWNLOADS.md](docs/es/DOWNLOADS.md#environment).

El Modo escritorio, el explorador de archivos, la barra de tareas y la tira del monitor también son
ajustes, en **Configuración → Open Manager**. La imagen los activa en una instalación nueva;
desactívalos ahí.

<a id="restarts-updates-and-logs"></a>
## Reinicios, actualizaciones y registros

| | |
|---|---|
| Reinicio | Los botones de reinicio de Open Manager funcionan como en cualquier otro sitio, y también `supervisorctl restart comfyui` en el terminal de Jupyter |
| Actualizaciones de Open Manager | Cada arranque instala el Open Manager más reciente de PyPI, si lo hay, y lo indica en el registro. Sin conexión con PyPI, ComfyUI arranca con la versión que tiene |
| Actualizaciones de ComfyUI | Llegan con una instancia nueva desde una etiqueta más reciente. En un volumen, el ComfyUI que ya está ahí es el que se ejecuta |
| Registros | La página de registros del Instance Portal, `supervisorctl tail -f comfyui`, o `/workspace/ComfyUI/user/comfyui.log` |

<a id="volumes"></a>
## Volúmenes

ComfyUI se copia en `/workspace` la primera vez que arranca una instancia, salvo que
`/workspace/ComfyUI` ya exista. En un volumen que ya contiene un ComfyUI, como uno de la propia
plantilla de Vast, ese ComfyUI se ejecuta tal como está:

| | |
|---|---|
| Su `custom_nodes/ComfyUI-Manager` | Se omite al cargar. Puedes eliminarlo |
| El Modo escritorio, el explorador de archivos, la barra de tareas y la tira del monitor | Desactivados hasta que los actives en **Configuración → Open Manager**. Los interruptores de arriba ya están abiertos |

<a id="keeping-comfyui-manager-out"></a>
## Mantener fuera ComfyUI-Manager

| Vía de vuelta | Qué lo impide |
|---|---|
| pip o uv instalando `comfyui-manager`, como pide el `manager_requirements.txt` de ComfyUI | `PIP_CONSTRAINT` y `UV_CONSTRAINT` apuntan a `/opt/open-manager/constraints.txt`, que no permite ninguna versión. La instalación falla y nombra `comfyui-manager<0` |
| Instalado de todos modos, por ejemplo con la restricción sin definir | Cada arranque lo desinstala y reinstala Open Manager |
| Una carpeta `ComfyUI-Manager` en `custom_nodes` | Se omite al cargar. El registro dice `Blocked by policy` |
| Una plantilla sin `--enable-manager` | Se añade al arrancar |

Un paquete cuyos requisitos incluyen `comfyui-manager` falla en la instalación de sus requisitos
por el mismo motivo. Para usar ComfyUI-Manager, usa la propia plantilla de ComfyUI de Vast.

<a id="security"></a>
## Seguridad

La dirección de ComfyUI que abre el Instance Portal lleva el token de acceso de la instancia.
Cualquiera que la tenga puede hacer lo mismo que tú, y con esta imagen eso incluye eliminar
archivos, instalar paquetes y reiniciar ComfyUI. Envíala solo a personas a las que confiarías la
máquina.

---

<a id="building-the-image"></a>
## Compilar la imagen

Para los mantenedores. Los archivos están en [`vastai/`](vastai/):

| Archivo | Hace |
|---|---|
| `Dockerfile` | Instala Open Manager desde PyPI sobre `vastai/comfy`, elimina ComfyUI-Manager, y comprueba al compilar que ComfyUI arranca con Open Manager como gestor |
| `open-manager/keep.py` | Se ejecuta antes de cada arranque: elimina ComfyUI-Manager, repara o actualiza Open Manager |
| `open-manager/launch.sh` | Lo carga el `comfyui.sh` de Vast antes de que arranque ComfyUI: ejecuta `keep.py`, añade `--enable-manager`, y deja los reinicios de Open Manager a supervisor |
| `open-manager/constraints.txt` | La restricción para pip y uv |
| `comfy.settings.json` | Los ajustes con los que empieza una instalación nueva |

[`.github/workflows/vastai_image.yml`](.github/workflows/vastai_image.yml) compila las dos variantes
de CUDA para amd64 y las sube al GitHub Container Registry. Se ejecuta cada día, después de cada
publicación en PyPI, y desde **Actions → Vast.ai image → Run workflow**, donde se puede nombrar una
versión de ComfyUI como `v0.44.0`. Un par de ComfyUI y Open Manager ya publicado se omite salvo
que se marque **rebuild**. Las dos variantes reciben la misma versión de Open Manager: tras una
publicación en PyPI, la recién publicada, una vez que PyPI la lista, y la compilación falla si la
imagen acaba con cualquier otra.

El primer envío crea el paquete como privado. Hazlo público una vez, en **Package settings →
Change visibility** del paquete, o Vast no podrá descargarlo.

Una compilación local:

```sh
docker build --build-arg BASE_IMAGE=vastai/comfy:v0.44.0-cuda-12.9-py312 -t open-manager-vastai vastai
```
