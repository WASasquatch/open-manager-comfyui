[English](../PACK-AUTHORS.md) · [Français](../fr/PACK-AUTHORS.md) · **Español** · [日本語](../ja/PACK-AUTHORS.md) · [中文](../zh/PACK-AUTHORS.md)

# Para autores de paquetes

Declara una tabla `[tool.open_manager]` en `pyproject.toml` y todos los usuarios de Open Manager la verán.
Todos los campos son opcionales. Los paquetes sin la tabla no se ven afectados.

| Campo | Te da |
| --- | --- |
| `capabilities` | Lo que hace tu paquete de nodos, como un panel propio en tu página |
| `release_note` | Tus palabras encima de la lista de versiones, no una suposición a partir del registro de cambios |
| `incompatible` | Nombra un paquete y una versión; se avisa a los usuarios antes de instalar |
| `source` | Indica GitHub y el panel lo recomienda frente a la copia del registro |
| `themes` | Distribuye paletas de colores con degradados, iconos, fondos y reglas |
| `example_workflows` | Se pueden cargar desde tu página, con miniaturas |
| `gallery` | Capturas de pantalla de tu repositorio o de otro sitio |
| `docs`, `funding` | Botones en la cabecera de tu página |

```toml
[tool.open_manager]
incompatible = ["numpy>=2.0"]                   # declare known conflicts with other packages
source = "github"                               # prefer installing from the repository
branch = "main"                                 # named in the GitHub recommendation
docs = "https://example.com/docs"               # documentation URL
funding = "https://ko-fi.com/you"               # funding URL
release_note = "1.4.0 needs config regen."      # shown above the version list, 600 chars
capabilities = [                                # what your pack does, its own page panel
  "filesystem", "network", "subprocess",        #   from a fixed list, see below
]
example_workflows = ["workflows/*.json"]        # a path, a glob, or a directory
themes = ["themes/my-theme.json"]               # list themes to offer
gallery = [                                     # shown off on the pack page, up to 24, `png`,
                                                # `jpg`, `jpeg`, `gif`, `webp`, `avif`, and
                                                # `mp4`, `webm`, `mov`, `m4v` for clips
  "docs/*.png",                                 #   a path or glob in your repository
  "https://cdn.example.com/after.webp",         #   or a file hosted anywhere
]
```

| Si se omite | Recurre a |
| --- | --- |
| `example_workflows` | `workflows/`, `workflow/`, `examples/`, `example/`, `example_workflows/` |
| `docs`, `funding` | `[project.urls]` |
| Los campos de un paquete instalado | La copia en disco, y después el repositorio |

Las miniaturas de los flujos de trabajo no se declaran. Una imagen junto a un flujo de trabajo y con su nombre se empareja
con él automáticamente, siguiendo
[la convención de plantillas de flujos de trabajo de ComfyUI](https://docs.comfy.org/custom-nodes/workflow_templates):
`workflows/hdr.json` toma `workflows/hdr.webp`, `.png`, `.jpg`, `.jpeg` o `.gif`, y una
variante numerada como `hdr-1.png` también cuenta. Los flujos de trabajo sin miniatura se muestran como una fila simple.

<a id="optional-requirements"></a>
## Requisitos opcionales

Las dependencias opcionales no necesitan ningún campo. Open Manager las lee de los archivos que los proyectos de Python
ya usan y ofrece cada grupo una vez que se instala tu paquete de nodos, de uno en uno o todos juntos, y
de nuevo desde la pestaña *Optional* (Opcional) de tu página. Elegir grupos muestra lo que cambiarían antes de
que se instale nada, como hace la instalación de un paquete de nodos, y se instalan con las mismas reglas que
`requirements.txt`: la política de instalación, los paquetes retenidos para proteger ComfyUI, y las
sustituciones del usuario. Cuando una actualización deja incompleto un grupo que el usuario eligió, se vuelve a ofrecer,
marcado. `requirements.txt` sigue siendo la instalación base.

| Declarado como | Nombre del grupo |
| --- | --- |
| `requirements/<group>.txt` | El nombre del archivo |
| `requirements-<group>.txt` o `requirements_<group>.txt` junto a `requirements.txt` | La parte que sigue a `requirements` |
| `[project.optional-dependencies]` en `pyproject.toml` | El extra |

| | |
| --- | --- |
| Descripción | El primer párrafo del comentario con el que empieza un archivo, o el comentario junto al nombre de un extra |
| Notas de paquete | Un comentario después de un paquete, tal como lo lee pip |
| Líneas `-r` en un grupo | Se siguen mientras permanezcan dentro de tu paquete de nodos |
| Un archivo y un extra con el mismo nombre | El archivo es el grupo, y toma el comentario del extra cuando no empieza con ninguno |
| No se ofrecen | Los archivos que incluye `requirements.txt`, los archivos que incluye otro grupo, `dev`, `test`, `docs`, `lint` y similares, y `base`, `common`, `core` y similares |
| Agregados | Un archivo solo de líneas `-r`, o un grupo formado solo por otros, como suele ser `all`, no se ofrece: *All* (Todos) lo cubre |

```toml
[project.optional-dependencies]
llm = ["llama-index-core>=0.14", "httpx"]   # the LLM nodes
pdf = ["xhtml2pdf"]                         # .pdf on Save DOC
all = ["my-pack[llm,pdf]"]                  # covered by All, not offered
```

```text
# requirements/llm.txt
# The LLM nodes, on llama-index.
llama-index-core>=0.14   # documents, indexes and chat
httpx                    # the web tools agents call
```

<a id="capabilities"></a>
## Capacidades

Tu propia descripción de lo que hace tu paquete, en palabras fijas para que dos paquetes se describan
de la misma manera.

`filesystem` `network` `subprocess` `binaries` `environment` `dynamic_code` `packages`
`models` `credentials` `telemetry` `compilation` `hardware`

| | |
|---|---|
| Fuera de la lista | Rechazada, y nombrada en tu página como no reconocida |
| Mayúsculas y guiones | Se toleran. `Dynamic-Code` se resuelve como `dynamic_code` |
| No declarar nada | Sin panel |
| No sustituye a | La inspección del archivo comprimido, que lee lo que realmente hay en la caja |

<a id="themes"></a>
## Temas

Una paleta de colores de ComfyUI más un bloque `extras` opcional: cabeceras con degradado o planas por categoría
o clase de nodo, un icono de título, una imagen detrás del cuerpo de los nodos, cuerpos translúcidos, un fondo
del grafo, colores de sombra, un brillo de selección y un estilo de enlace. Para OM Nodes, los tokens, las partes con nombre y el CSS con ámbito
cambian el estilo de cada parte de un nodo. Los paquetes los distribuyen. Los temas de un paquete instalado se añaden al selector de temas; la página del paquete también los ofrece.

```toml
[tool.open_manager]
themes = ["themes/my-theme/my-theme.json"]
```

Referencia completa en [THEMES.md](THEMES.md). Ejemplos en
[`open_manager/themes/`](https://github.com/WASasquatch/open-manager-comfyui/tree/main/open_manager/themes/).
