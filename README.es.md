<div align="center">

<img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/open-manager-banner.png" alt="Open Manager para ComfyUI">

# Open Manager para ComfyUI

**Un gestor para todo el espacio de trabajo de ComfyUI, no solo para sus nodos.**<br>
Paquetes, modelos, descargas, memoria, salidas y tus propios archivos · nada añadido a tu grafo · nada instalado al cargar

![Open Manager](https://img.shields.io/badge/Open-Manager-yellow) ![ComfyUI](https://img.shields.io/badge/ComfyUI-Custom_Node-blue) [![PyPI](https://img.shields.io/pypi/v/comfyui-open-manager?label=PyPI&color=yellow)](https://pypi.org/project/comfyui-open-manager/) ![License](https://img.shields.io/badge/License-MIT-green) [![Security: SkillsLLM](https://skillsllm.com/security-check/badge.svg?owner=WASasquatch&repo=open-manager-comfyui)](https://skillsllm.com/security-check/np9Y21IG35Fk) [![Discord](https://img.shields.io/badge/Discord-Open_Nodes-5865F2?logo=discord&logoColor=white)](https://discord.gg/y7FRDaNNun) [![Donate](https://img.shields.io/badge/Donate-PayPal-blue.svg)](https://paypal.me/ThompsonJordan?country.x=US&locale.x=en_US)

[English](README.md) · [Français](README.fr.md) · **Español** · [日本語](README.ja.md) · [中文](README.zh.md)

<a id="join-open-nodes-on-discord-for-help-release-news-and-node-development"></a>
### Únete a [Open Nodes en Discord](https://discord.gg/y7FRDaNNun) para obtener ayuda, novedades de cada versión y desarrollo de nodos.

**[Instalación](#install)** · **[Qué incluye](#whats-inside)** · **[Paquetes](docs/es/PACKS.md)** · **[Configuración](docs/es/CONFIG.md)** · **[Parches de calidad de vida](docs/es/QOL-PATCHES.md)** · **[Para autores de paquetes](docs/es/PACK-AUTHORS.md)** · **[Vast.ai](VASTAI.es.md)**

<a href="https://youtu.be/swET9-F8gXs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-tour.jpg" width="800" alt="Open Manager para ComfyUI: un recorrido rápido, en YouTube"></a>

</div>

---

<table>
<tr>
<td width="50%"><a href="docs/es/PACKS.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/packs.jpg" alt="Descubrimiento de nodos: cada paquete, leído primero"></a></td>
<td width="50%"><a href="docs/es/PACKS.md#workflows-and-packs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/audit.jpg" alt="Node Audit: lo que usan tus flujos de trabajo"></a></td>
</tr>
<tr>
<td><a href="docs/es/MODELS.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/models.jpg" alt="Modelos: cada modelo, cada unidad"></a></td>
<td><a href="docs/es/MONITOR.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/memory.jpg" alt="Monitor de recursos: la memoria de un vistazo"></a></td>
</tr>
<tr>
<td><a href="docs/es/DESKTOP.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/desktop.jpg" alt="Modo escritorio: un escritorio dentro de ComfyUI"></a></td>
<td><a href="docs/es/OM-NODES.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/omnodes.jpg" alt="OM Nodes: Nodes 2.0 a tamaño clásico"></a></td>
</tr>
</table>

<table>
<tr>
<td width="33%"><a href="https://youtu.be/W7xUrkimnPs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-install.jpg" alt="Tutorial de instalación de paquetes, en YouTube"></a><br><sub><b>Video:</b> instalar paquetes</sub></td>
<td width="33%"><a href="https://youtu.be/KkJso4RbeNw"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-desktop.jpg" alt="Tutorial del Modo escritorio, en YouTube"></a><br><sub><b>Video:</b> Modo escritorio</sub></td>
<td width="33%"><a href="https://youtu.be/LCK0tPYyV8s"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-programs.jpg" alt="Tutorial de programas, en YouTube"></a><br><sub><b>Video:</b> programas</sub></td>
</tr>
</table>

---

<div align="center">

<a id="whats-inside"></a>
## Qué incluye

<table>
<tr>
<td width="50%" valign="top">

**📦 Paquetes**<br>
El Comfy Registry y tus propios repositorios de GitHub. Cada versión, cualquier rama, etiqueta o commit, y cada carpeta `custom_nodes` que uses.<br>
<sub>[Paquetes](docs/es/PACKS.md)</sub>

</td>
<td width="50%" valign="top">

**🔍 Lee una instalación antes de que se ejecute**<br>
Hallazgos, cambios de dependencias, nodos nuevos y compatibilidad con el hardware, y los binarios, pickles y wheels que contiene.<br>
<sub>[Antes de instalar](docs/es/PACKS.md#before-you-install)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🧱 Requisitos que mantienen ComfyUI funcionando**<br>
Torch nunca viene de un paquete. Los paquetes que usan ComfyUI y otros paquetes de nodos se quedan como están. Grupos opcionales a petición.<br>
<sub>[Requisitos](docs/es/PACKS.md#requirements)</sub>

</td>
<td valign="top">

**🧭 Huecos en los flujos de trabajo y Node Audit**<br>
Nodos que faltan, nombres duplicados, fallos de importación con sus trazas, y los paquetes que ningún flujo de trabajo guardado usa.<br>
<sub>[Flujos de trabajo y paquetes](docs/es/PACKS.md#workflows-and-packs)</sub>

</td>
</tr>
<tr>
<td valign="top">

**⬇️ Gestor de descargas**<br>
Obtiene los modelos que necesita un flujo de trabajo. Reanuda, verifica, elige la unidad.<br>
<sub>Activado · [docs/DOWNLOADS.md](docs/es/DOWNLOADS.md)</sub>

</td>
<td valign="top">

**🗂️ Biblioteca de modelos**<br>
Cada carpeta de modelos registrada: duplicados, archivos sin referencias, almacenamiento, y una lista de modelos de la que descargar.<br>
<sub>Activado · [docs/MODELS.md](docs/es/MODELS.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**📈 Monitor de recursos**<br>
CPU, RAM, VRAM, carga de la GPU, potencia y temperaturas en la barra de control de ComfyUI, con un panel Memoria detrás.<br>
<sub>Tira desactivada, botón Memoria activado · [docs/MONITOR.md](docs/es/MONITOR.md)</sub>

</td>
<td valign="top">

**🖥️ Modo escritorio**<br>
Archivos, notas, salidas y programas en una pestaña propia, servidos por el propio servidor de ComfyUI.<br>
<sub>Desactivado · [docs/DESKTOP.md](docs/es/DESKTOP.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🔲 OM Nodes**<br>
Nodes 2.0 con los tamaños y la disposición clásicos de los nodos, activado desde el menú de ComfyUI.<br>
<sub>Desactivado · [docs/OM-NODES.md](docs/es/OM-NODES.md)</sub>

</td>
<td valign="top">

**🩹 Parches de calidad de vida**<br>
Correcciones y añadidos a la propia interfaz de ComfyUI, cada uno con su propio interruptor. Un parche se retira cuando ComfyUI lo corrige.<br>
<sub>[docs/QOL-PATCHES.md](docs/es/QOL-PATCHES.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🪢 Enlaces y bridas**<br>
Diez estilos de enlace, de conductos de energía a cuerda, trazados de placa de circuito y de física, enlaces atados en cintas, y nodos Get/Set convertidos en enlaces.<br>
<sub>[docs/LINKS.md](docs/es/LINKS.md)</sub>

</td>
<td valign="top">

**🎨 Temas**<br>
Cabeceras con degradado, iconos de título, fondos e imágenes detrás del cuerpo de los nodos. Los paquetes los incluyen.<br>
<sub>[docs/THEMES.md](docs/es/THEMES.md)</sub>

</td>
</tr>
</table>

---

<a id="why-open-manager"></a>
## Por qué Open Manager

<table>
<tr>
<td width="50%" valign="top">

<a id="-nothing-in-your-graph"></a>
### 🪶 Nada en tu grafo
Ningún nodo añadido, nada instalado ni compilado al cargar. La tira del monitor y el Modo escritorio empiezan desactivados.

</td>
<td width="50%" valign="top">

<a id="-locked-down-for-hosting"></a>
### 🛡️ Cerrado para alojamiento
Un interruptor por cada uno cierra las instalaciones, GitHub, las descargas y los reinicios. El Modo escritorio y el explorador de archivos siguen ocultos hasta que la máquina los abre.
[docs/CONFIG.md](docs/es/CONFIG.md#server-switches)

</td>
</tr>
<tr>
<td valign="top">

<a id="-keys-stay-in-the-environment"></a>
### 🔑 Las claves se quedan en el entorno
Las claves de acceso se leen de variables de entorno y nunca se guardan. **Access keys** (claves de acceso) muestra qué variable define cada una.
[docs/CONFIG.md](docs/es/CONFIG.md#access-keys)

</td>
<td valign="top">

<a id="-built-for-remote-comfyui"></a>
### ☁️ Pensado para ComfyUI remoto
El Modo escritorio se ejecuta en el propio servidor de ComfyUI: sin segundo puerto, sin segundo inicio de sesión. Una plantilla de Vast.ai lo trae activado.
[VASTAI.md](VASTAI.es.md)

</td>
</tr>
<tr>
<td valign="top">

<a id="-every-manager-link-one-place"></a>
### 🔁 Todos los enlaces del gestor, en un solo lugar
**Extensiones**, los enlaces de nodos faltantes de ComfyUI y sus botones **Instalar** pasan todos por Open Manager.
[docs/INSTALL.md](docs/es/INSTALL.md#where-it-opens)

</td>
<td valign="top">

<a id="-packs-speak-to-their-users"></a>
### 🧩 Los paquetes hablan a sus usuarios
Una tabla `[tool.open_manager]` en `pyproject.toml` añade capacidades, notas de versión, temas, flujos de trabajo y una galería a la página de un paquete.
[docs/PACK-AUTHORS.md](docs/es/PACK-AUTHORS.md)

</td>
</tr>
</table>

---

<a id="install"></a>
## Instalación

</div>

**Windows portable**, en la carpeta `ComfyUI_windows_portable`:

```bat
python_embeded\python.exe -m pip uninstall -y comfyui-manager
python_embeded\python.exe -m pip install comfyui-open-manager
```

Luego añade `--enable-manager` al final de la línea de inicio en `run_nvidia_gpu.bat`:

```bat
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
```

**venv, conda o una instalación manual**, con el entorno de ComfyUI activo:

```sh
python -m pip uninstall -y comfyui-manager
python -m pip install comfyui-open-manager
python main.py --enable-manager
```

**Como nodo personalizado**, junto a ComfyUI-Manager:

```sh
cd ComfyUI/custom_nodes
git clone https://github.com/WASasquatch/open-manager-comfyui.git
```

**En una GPU alquilada**: la plantilla [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager) en Vast.ai, o [su versión para CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013) para un controlador CUDA 13.2. [VASTAI.md](VASTAI.es.md)

<div align="center">

Comprobaciones de inicio, uv, actualizaciones y registros: **[docs/INSTALL.md](docs/es/INSTALL.md)**.<br>
Interruptores, archivos de inicio y claves de acceso: **[docs/CONFIG.md](docs/es/CONFIG.md)**.<br>
Inglés, francés, español, japonés y chino: **[docs/LANGUAGES.md](docs/es/LANGUAGES.md)**.

<sub>**Open Manager** no está afiliado a ComfyUI-Manager ni al Comfy Registry.</sub>

---

**[Discord](https://discord.gg/y7FRDaNNun)** · **[Donar](https://paypal.me/ThompsonJordan?country.x=US&locale.x=en_US)** · **[Licencia: MIT](LICENSE)**

<a href="https://github.com/WASasquatch/open-manager-comfyui/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=WASasquatch/open-manager-comfyui" />
</a>

<sub>La marca de GitHub que aparece en los enlaces a github.com es `mark-github` de [Octicons](https://github.com/primer/octicons), con licencia MIT, Copyright (c) GitHub Inc. Solo se usa en enlaces que van a GitHub.</sub>

</div>
