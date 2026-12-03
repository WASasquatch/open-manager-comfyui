[English](../PACK-AUTHORS.md) · [Français](../fr/PACK-AUTHORS.md) · [Español](../es/PACK-AUTHORS.md) · [日本語](../ja/PACK-AUTHORS.md) · **中文**

# 面向节点包作者

在 `pyproject.toml` 中声明 `[tool.open_manager]` 表，每位 Open Manager 用户都能看到它。每个字段都是可选的。没有该表的节点包不受影响。

| 字段 | 为你提供 |
| --- | --- |
| `capabilities` | 你的节点包做什么，作为你页面上的独立面板 |
| `release_note` | 显示在版本列表上方的你自己的话，而不是对更新日志的猜测 |
| `incompatible` | 指定软件包和版本；用户在安装前会收到警告 |
| `source` | 指定 GitHub，面板就会推荐从 GitHub 安装，而不是注册表副本 |
| `themes` | 随附带有渐变、图标、背景和标尺的色彩主题 |
| `example_workflows` | 可从你的页面加载，带缩略图 |
| `gallery` | 来自你的仓库或其他位置的截图 |
| `docs`, `funding` | 你页面标题栏中的按钮 |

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

| 省略时 | 回退到 |
| --- | --- |
| `example_workflows` | `workflows/`、`workflow/`、`examples/`、`example/`、`example_workflows/` |
| `docs`, `funding` | `[project.urls]` |
| 已安装节点包的字段 | 磁盘上的副本，然后是仓库 |

工作流缩略图无需声明。位于工作流旁边并以其命名的图像会自动与之配对，遵循
[ComfyUI 的工作流模板约定](https://docs.comfy.org/custom-nodes/workflow_templates)：
`workflows/hdr.json` 会使用 `workflows/hdr.webp`、`.png`、`.jpg`、`.jpeg` 或 `.gif`，像 `hdr-1.png` 这样带编号的变体也算。没有缩略图的工作流显示为普通行。

<a id="optional-requirements"></a>
## 可选依赖

可选依赖无需字段。Open Manager 从 Python 项目已在使用的文件中读取它们，并在你的节点包安装后提供每个组，可逐个安装或一起安装，也可从你页面上的 *Optional*（可选）标签页再次安装。选择组后，会像安装节点包时一样，在安装任何内容之前显示它们将改变什么，并按与 `requirements.txt` 相同的规则安装：安装策略、为保护 ComfyUI 而跳过的软件包，以及用户的替换。当更新使用户选择的组不再完整时，会再次提供该组，并已勾选。`requirements.txt` 仍是基础安装。

| 声明方式 | 组名 |
| --- | --- |
| `requirements/<group>.txt` | 文件名 |
| `requirements.txt` 旁边的 `requirements-<group>.txt` 或 `requirements_<group>.txt` | `requirements` 之后的部分 |
| `pyproject.toml` 中的 `[project.optional-dependencies]` | extra 名称 |

| | |
| --- | --- |
| 描述 | 文件开头注释的第一段，或 extra 名称旁边的注释 |
| 软件包说明 | 软件包后面的注释，按 pip 的读取方式 |
| 组中的 `-r` 行 | 只要仍在你的节点包内就会跟随 |
| 同名的文件和 extra | 文件就是该组；若文件开头没有注释，则采用 extra 的注释 |
| 不提供 | `requirements.txt` 包含的文件、其他组包含的文件，`dev`、`test`、`docs`、`lint` 之类，以及 `base`、`common`、`core` 之类 |
| 聚合组 | 只有 `-r` 行的文件，或只由其他组构成的组（`all` 常常如此），不会提供：*All*（全部）已涵盖它 |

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
## 能力

你对自己节点包所做之事的说明，使用固定词汇，以便两个节点包以相同方式描述自己。

`filesystem` `network` `subprocess` `binaries` `environment` `dynamic_code` `packages`
`models` `credentials` `telemetry` `compilation` `hardware`

| | |
|---|---|
| 列表之外的词 | 被拒绝，并在你的页面上注明为无法识别 |
| 大小写和连字符 | 可容忍。`Dynamic-Code` 解析为 `dynamic_code` |
| 不声明任何内容 | 没有面板 |
| 不能替代 | 归档检查，它读取的是包里实际有什么 |

<a id="themes"></a>
## 主题

ComfyUI 色彩主题加上可选的 `extras` 块：按节点类别或类设置渐变或纯色标题栏、标题图标、节点主体背后的图像、半透明主体、图背景、阴影颜色、选中光晕和连线样式。对于 OM Nodes，token、命名部件和作用域 CSS 可重新设置节点每个部分的样式。节点包随附主题。已安装节点包的主题会添加到主题选择器，节点包页面也提供它们。

```toml
[tool.open_manager]
themes = ["themes/my-theme/my-theme.json"]
```

完整参考见 [THEMES.md](THEMES.md)。示例见
[`open_manager/themes/`](https://github.com/WASasquatch/open-manager-comfyui/tree/main/open_manager/themes/)。
