[English](../PACKS.md) · [Français](../fr/PACKS.md) · **Español** · [日本語](../ja/PACKS.md) · [中文](../zh/PACKS.md)

# Paquetes

[![Tutorial de instalación de paquetes, en YouTube](../video-install.jpg)](https://youtu.be/W7xUrkimnPs)

| | |
| --- | --- |
| Cada versión | Incluidas las marcadas, retenidas y prohibidas |
| Tus propios repositorios | Por URL o `owner/repo`, guardados en `user/` |
| Cualquier referencia | Rama, etiqueta o commit |
| Cada carpeta `custom_nodes` | Los paquetes de cada ruta `custom_nodes` que añade `extra_model_paths.yaml` se listan y se gestionan donde están; las instalaciones nuevas van a la primera de ComfyUI |
| Licencias | Por paquete, ordenables |
| Enlaces | Cada paquete, en cada lista, enlaza a su página del registro y a su repositorio |
| Carpetas y etiquetas | Los paquetes instalados se agrupan en carpetas propias y se etiquetan, desde el menú de un paquete; `#tag` en la búsqueda lista los paquetes de una etiqueta |
| Temas | Degradados, iconos, fondos. [THEMES.md](THEMES.md) |
| Sincronización rápida | El registro entero en segundos |

<a id="before-you-install"></a>
## Antes de instalar

| | |
| --- | --- |
| Se muestra primero | Hallazgos, cambios de dependencias, nodos nuevos, compatibilidad con el hardware |
| Contenido nombrado | Binarios, pickles, wheels, bytecode |
| Escaneado | Con una clave de VirusTotal. [Claves de acceso](CONFIG.md#access-keys) |

Los hallazgos cambian el texto de la confirmación. Una prohibición del registro bloquea Install
(instalar) hasta que *Instalar versiones que el registro ha prohibido* esté activado. Un paquete que
pide una versión mayor de ComfyUI superior a la tuya, como el `>=1.0.0` que traen las plantillas de
pyproject, no se marca como incompatible.

<a id="trust"></a>
### Confianza

| | |
|---|---|
| Se pregunta | Antes de instalar un paquete desde GitHub, cargar un flujo de trabajo desde un paquete, o descargar un modelo. También las instalaciones del registro, con *Preguntar antes de instalar un paquete del registro de un autor no confiable* activado |
| Se responde | Una vez por autor, o cada vez |
| Se recuerda en | `user/open_manager/trusted_authors.json` |
| Nunca | Oculta un hallazgo |

<a id="requirements"></a>
## Requisitos

`torch`, `torchaudio`, `torchsde` y `torchvision` nunca se instalan desde los requisitos de un
paquete: llevan la compilación con la que se configuró tu ComfyUI. La comprobación previa a una
instalación lee el `requirements.txt` que la instalación entrega a pip. La política de instalación
protege los paquetes que usan ComfyUI, un paquete instalado u otro paquete de nodos: la opción
predeterminada los deja como están, y las opciones de actualizar y degradar les permiten moverse en
un sentido. Un paquete que solo usa el propio paquete de nodos cambia según lo pida con cualquier
opción. Todo lo retenido se nombra en la comprobación y en los problemas de la instalación, junto
con lo que lo usa.

Un requisito cuya versión en PyPI es el stub de wheel de NVIDIA se instala desde el índice que
nombra el stub, `pypi.nvidia.com` o `pypi.ngc.nvidia.com`; un stub que nombra cualquier otro índice
no se sigue. Una instalación que tiene que sustituir un archivo que el ComfyUI en ejecución mantiene
abierto, como ocurre con un `.dll` cargado en Windows, se puede dejar en cola para el siguiente
arranque, donde se ejecuta antes de que se cargue ningún paquete.

Para sustituir un paquete, asígnalo en `user/open_manager/pip_overrides.json`:

```json
{ "opencv-python": "opencv-python-headless>=4.9" }
```

<a id="optional-requirements"></a>
### Requisitos opcionales

Cada grupo que ofrece un paquete, o todos ellos, después de instalarlo o desde su página, con la
misma comprobación de dependencias que una instalación. Una actualización que deja incompleto un
grupo elegido lo vuelve a ofrecer. Los grupos opcionales siguen las mismas reglas que
`requirements.txt`. Los grupos elegidos para cada paquete se guardan en
`user/open_manager/optional_requirements.json` y se olvidan cuando se elimina el paquete. Cómo los
declara un paquete: [PACK-AUTHORS.md](PACK-AUTHORS.md#optional-requirements).

<a id="workflows-and-packs"></a>
## Flujos de trabajo y paquetes

| | |
| --- | --- |
| Huecos en el flujo de trabajo | Nodos que faltan, y qué paquete ganó un nombre duplicado |
| Fallos de importación | El error de cada paquete fallido del registro de ComfyUI, con su traza a un clic |
| Paquetes del flujo de trabajo | Cada paquete que usa el flujo de trabajo abierto, con los ids de nodo para copiar |
| Node Audit | Cada flujo de trabajo guardado, leído para ver los paquetes y nodos que usa y con qué frecuencia, los paquetes de los que vienen los nodos que faltan, y los paquetes que ninguno usa, para seleccionarlos y desactivarlos o desinstalarlos. Un [programa](DESKTOP.md#programs) del menú Start (Inicio) |

<a id="your-github-list"></a>
## Tu lista de GitHub

| | |
|---|---|
| Añadir | Por URL o como `owner/repo` |
| Se comporta como | Un paquete del registro: se instala, se actualiza, se desinstala |
| Se escribe en | `user/open_manager/github_sources.json`, fuera del paquete, así que sobrevive a una desinstalación |
| Quitar de la lista | Lo quita de la lista y lo desinstala en un solo paso |
