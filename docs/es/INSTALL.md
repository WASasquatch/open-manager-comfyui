[English](../INSTALL.md) · [Français](../fr/INSTALL.md) · **Español** · [日本語](../ja/INSTALL.md) · [中文](../zh/INSTALL.md)

# Instalar Open Manager

Dos formas en tu propia máquina, y una
[plantilla para alquilar una GPU en Vast.ai](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager)
con Open Manager ya instalado. Todas menos la de nodo personalizado te dan el botón **Extensiones** de ComfyUI: ComfyUI lo dibuja cuando encuentra un paquete de gestor en
su propio Python al iniciarse, antes de que se cargue ningún nodo personalizado.

| | Como gestor | Como nodo personalizado | [En Vast.ai](#on-vastai) |
| --- | --- | --- | --- |
| Se instala con | pip, en el Python con el que se ejecuta ComfyUI | `git clone` en `custom_nodes`, o desde ComfyUI-Manager o el Comfy Registry | Nada: está en la imagen de la plantilla |
| Se abre desde | **Extensiones**, y la pestaña **Discovery** (Descubrimiento) de la barra lateral | La pestaña **Discovery** de la barra lateral | **Extensiones**, y la pestaña **Discovery** de la barra lateral |
| ComfyUI-Manager | Reemplazado. Una carpeta `ComfyUI-Manager` en `custom_nodes` se omite | Se deja como está | Eliminado, y se mantiene fuera |
| Opción de inicio | `--enable-manager` | Ninguna | La define la imagen |

<a id="as-the-manager"></a>
## Como gestor

**Versión portable de Windows.** En la carpeta `ComfyUI_windows_portable`, la que contiene
`python_embeded` y `run_nvidia_gpu.bat`, ejecuta:

```bat
python_embeded\python.exe -m pip uninstall -y comfyui-manager
python_embeded\python.exe -m pip install comfyui-open-manager
```

Después abre `run_nvidia_gpu.bat` (o `run_cpu.bat`) en un editor de texto y añade `--enable-manager` al
final de la línea que empieza por `.\python_embeded\python.exe -s ComfyUI\main.py`, después de las
opciones que ya tiene:

```bat
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
```

Guárdalo, e inicia ComfyUI con ese archivo. Un archivo de inicio completo, con interruptores y claves, está en
[Archivos de inicio](CONFIG.md#launch-files).

**venv, conda o una instalación manual.** Con el entorno en el que se ejecuta ComfyUI activado:

```sh
python -m pip uninstall -y comfyui-manager
python -m pip install comfyui-open-manager
python main.py --enable-manager
```

Con uv, `uv pip uninstall comfyui-manager` y `uv pip install comfyui-open-manager`. Los requisitos de los
paquetes también se instalan entonces con uv.

**Comprobación.** Al iniciar, la consola muestra `[Open Manager] enabled in place of ComfyUI-Manager`, y
**Extensiones** abre Open Manager.

| Si | Entonces |
| --- | --- |
| La consola dice `the comfyui-manager package must be installed first` | La instalación fue a otro Python. Ejecútala de nuevo con la ruta exacta de `python.exe` que imprime ese mensaje. No ejecutes el comando de `manager_requirements.txt` que sugiere: ese instala el ComfyUI-Manager oficial en su lugar |
| pip responde `Requirement already satisfied` y ese mensaje sigue apareciendo | Añade `--force-reinstall --no-deps` al comando de instalación |
| Se abre el gestor oficial | Los dos paquetes son dueños de `comfyui_manager`, y se volvió a instalar. En una versión portable Open Manager se sigue cargando; en otros casos desinstálalo e instala Open Manager de nuevo |
| Todavía queda una carpeta de Open Manager en `custom_nodes` de una instalación anterior | Elimínala, para que se ejecute una sola copia |

<a id="as-a-custom-node"></a>
## Como nodo personalizado

```sh
cd ComfyUI/custom_nodes
git clone https://github.com/WASasquatch/open-manager-comfyui.git
```

Reinicia ComfyUI y abre la pestaña **Discovery** de la barra lateral. La consola muestra
`routes registered below /open_manager/v1/api`.

<a id="on-vastai"></a>
## En Vast.ai

Para ComfyUI en una GPU alquilada. La plantilla ejecuta la propia imagen de ComfyUI de Vast con Open Manager como su
gestor, y Desktop Mode (Modo escritorio), el explorador de archivos y el monitor de recursos activados. Sin instalación y
sin línea de comandos:

1. Abre la plantilla [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager)
   en Vast.ai, o
   [ComfyUI with Open Manager CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013)
   para máquinas con un controlador CUDA 13.2.
2. Elige una GPU y un tamaño de disco, y alquílala.
3. Haz clic en **Open** en la instancia, y después en **ComfyUI**.

Open Manager se actualiza a su versión más reciente cada vez que arranca ComfyUI. Claves, interruptores,
volúmenes y lo demás: [VASTAI.md](../../VASTAI.es.md).

<a id="updating-and-logs"></a>
## Actualizaciones y registros

| | |
| --- | --- |
| Como gestor | `python -m pip install --upgrade comfyui-open-manager`, con `python_embeded\python.exe` en lugar de `python` en una versión portable |
| Como nodo personalizado | `git pull` en su carpeta |
| Desde Open Manager | **Open Manager Settings** (Configuración de Open Manager) compara esta copia con `pyproject.toml` en GitHub, y después actualiza y reinicia: con pip como gestor, con `git pull` como clon, con el archivo comprimido de GitHub como cualquier otro nodo personalizado, que solo se sustituye una vez descomprimido. Requiere que las instalaciones y GitHub sigan activados |
| Registro | `--enable-manager` escribe `user/comfyui.log`, que rota a `comfyui.prev.log` y `comfyui.prev2.log`. `OPEN_MANAGER_NO_LOG=1` lo deja intacto |

<a id="where-it-opens"></a>
## Dónde se abre

| Interfaz | Acceso |
|---|---|
| Actual | Una pestaña de la barra lateral |
| Menú antiguo (`Settings -> Comfy -> Use new menu -> Disabled`) | Un botón **Open Manager** en ese menú |
| Donde reemplaza al gestor | También el botón **Extensiones** del menú superior |

**Extensiones** sigue a ComfyUI: el panel en la interfaz moderna, el menú clásico de
destinos con `--enable-manager-legacy-ui`. Puedes cambiarlo en *Qué abre el botón
Extensiones*. Los dos llevan a todos los destinos, y la pestaña de la barra lateral no se ve afectada.

Los enlaces al gestor propios de ComfyUI, como el del panel de nodos faltantes, abren el mismo sitio. Activa
*Usar el Administrador de nodos personalizados de ComfyUI* para que ellos, y **Extensiones**, abran el Administrador de nodos personalizados de ComfyUI
en su lugar. Cada instalación que inicia la sigue realizando Open Manager. También los botones **Instalar**
que ComfyUI muestra para los nodos faltantes, sea cual sea la opción.
