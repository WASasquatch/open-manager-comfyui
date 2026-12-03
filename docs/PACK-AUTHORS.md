**English** · [Français](fr/PACK-AUTHORS.md) · [Español](es/PACK-AUTHORS.md) · [日本語](ja/PACK-AUTHORS.md) · [中文](zh/PACK-AUTHORS.md)

# For pack authors

Declare a `[tool.open_manager]` table in `pyproject.toml` and every Open Manager user sees it.
Every field is optional. Packs without the table are unaffected.

| Field | Gives you |
| --- | --- |
| `capabilities` | What your pack does, as its own panel on your page |
| `release_note` | Your words above the version list, not a changelog guess |
| `incompatible` | Name a package and version; users are warned before installing |
| `source` | Say GitHub and the panel recommends it over the registry copy |
| `themes` | Ship colour palettes with gradients, icons, backdrops and rulers |
| `example_workflows` | Loadable from your page, with thumbnails |
| `gallery` | Screenshots from your repo or elsewhere |
| `docs`, `funding` | Buttons in your page header |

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

| Left out | Falls back to |
| --- | --- |
| `example_workflows` | `workflows/`, `workflow/`, `examples/`, `example/`, `example_workflows/` |
| `docs`, `funding` | `[project.urls]` |
| An installed pack's fields | The copy on disk, then the repository |

Workflow thumbnails are not declared. An image beside a workflow and named for it is paired
with it automatically, following
[ComfyUI's workflow templates convention](https://docs.comfy.org/custom-nodes/workflow_templates):
`workflows/hdr.json` picks up `workflows/hdr.webp`, `.png`, `.jpg`, `.jpeg` or `.gif`, and a
numbered variant such as `hdr-1.png` counts too. Workflows without one show as a plain row.

## Optional requirements

Optional dependencies need no field. Open Manager reads them from the files Python projects
already use and offers each group once your pack installs, one at a time or all together, and
again from the *Optional* tab on your page. Choosing groups shows what they would change before
anything installs, as a pack install does, and they install under the same rules as
`requirements.txt`: the install policy, the packages held back to protect ComfyUI, and the
user's substitutions. When an update leaves a group the user chose short, it is offered again,
ticked. `requirements.txt` stays the base install.

| Declared as | Group name |
| --- | --- |
| `requirements/<group>.txt` | The file name |
| `requirements-<group>.txt` or `requirements_<group>.txt` beside `requirements.txt` | The part after `requirements` |
| `[project.optional-dependencies]` in `pyproject.toml` | The extra |

| | |
| --- | --- |
| Description | The first paragraph of the comment a file opens with, or the comment beside an extra's name |
| Package notes | A comment after a package, as pip reads one |
| `-r` lines in a group | Followed while they stay inside your pack |
| A file and an extra of one name | The file is the group, and takes the extra's comment when it opens with none |
| Not offered | Files `requirements.txt` includes, files another group includes, `dev`, `test`, `docs`, `lint` and the like, and `base`, `common`, `core` and the like |
| Aggregates | A file of only `-r` lines, or a group made only of others, as `all` often is, is not offered: *All* covers it |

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

## Capabilities

Your own account of what your pack does, in fixed words so that two packs describe themselves
the same way.

`filesystem` `network` `subprocess` `binaries` `environment` `dynamic_code` `packages`
`models` `credentials` `telemetry` `compilation` `hardware`

| | |
|---|---|
| Outside the list | Refused, and named on your page as unrecognised |
| Case and hyphens | Forgiven. `Dynamic-Code` resolves to `dynamic_code` |
| Declaring nothing | No panel |
| Not a substitute for | The archive inspection, which reads what is actually in the box |

## Themes

A ComfyUI colour palette plus an optional `extras` block: gradient or flat headers per node
category or class, a title icon, an image behind node bodies, see-through bodies, a graph
backdrop, shadow colours, a selection glow and a link style. For OM Nodes, tokens, named parts and scoped CSS
restyle every part of a node. Packs ship them. An installed
pack's themes are added to the theme picker; the pack page offers them too.

```toml
[tool.open_manager]
themes = ["themes/my-theme/my-theme.json"]
```

Full reference in [THEMES.md](THEMES.md). Examples in
[`open_manager/themes/`](https://github.com/WASasquatch/open-manager-comfyui/tree/main/open_manager/themes/).
