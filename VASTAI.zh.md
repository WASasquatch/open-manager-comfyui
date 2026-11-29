[English](VASTAI.md) · [Français](VASTAI.fr.md) · [Español](VASTAI.es.md) · [日本語](VASTAI.ja.md) · **中文**

# 在 Vast.ai 上使用 Open Manager

一个适用于 [Vast.ai](https://vast.ai) 的 ComfyUI 镜像，以 Open Manager 作为其管理器。它就是 Vast 自己的 ComfyUI 镜像 `vastai/comfy`，只做了三处改动：

| | Vast 的 ComfyUI 镜像 | 本镜像 |
|---|---|---|
| 管理器 | ComfyUI-Manager | Open Manager，来自 PyPI，每次 ComfyUI 启动时更新到其最新版本 |
| ComfyUI-Manager | 已安装 | 已移除，并被阻止回归：见[阻止 ComfyUI-Manager 回归](#keeping-comfyui-manager-out) |
| Open Manager 的附加功能 | | 已开启：桌面模式、可写入的文件浏览器、资源监视条、从模型列表下载整个 Hugging Face 仓库 |

其余一切都是 Vast 的：Instance Portal、Jupyter、Syncthing、API Wrapper、配置（provisioning）脚本，以及位于 `/workspace/ComfyUI` 的 ComfyUI。

---

<a id="the-image"></a>
## 镜像

`ghcr.io/wasasquatch/open-manager-vastai`

| 标签 | 说明 |
|---|---|
| `latest` | Vast 已构建的最新 ComfyUI 版本，适用于 CUDA 12.9。可在 CUDA 12 及以上的任何 NVIDIA 驱动上运行 |
| `latest-cuda-12.9` | 同上 |
| `latest-cuda-13.2` | 最新版本，适用于 CUDA 13.2。需要 CUDA 13 驱动（580 或更高版本） |
| `v0.44.0-cuda-12.9-py312` | 某一个 ComfyUI 版本，此处为 0.44.0。ComfyUI 启动时 Open Manager 仍会更新 |
| `v0.44.0-cuda-12.9-py312-om0.7.0` | 同上，并注明构建时所用的 Open Manager 版本 |

除非你需要特定的 ComfyUI 版本，否则使用 `latest`。其他版本构建完成后遵循相同的命名规则。

<a id="making-the-template"></a>
## 制作模板

模板是你在 Vast 上租用机器时选择的东西。已发布两个模板，除 CUDA 外完全相同：

| 模板 | 镜像 | 租用的机器 |
|---|---|---|
| [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager) | `latest` | 驱动支持 CUDA 12.9 或更高版本 |
| [ComfyUI with Open Manager CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013) | `latest-cuda-13.2` | 驱动支持 CUDA 13.2 或更高版本 |

打开其中一个，然后转到[启动实例](#starting-an-instance)。只有想修改它时才需要自己制作。

**快速方法。** 在 [cloud.vast.ai/templates](https://cloud.vast.ai/templates) 上找到 Vast 自己的 **ComfyUI** 模板，点击其铅笔图标。然后：

1. 重命名它，并将 **Image Path:Tag** 设为 `ghcr.io/wasasquatch/open-manager-vastai:latest` 或 `ghcr.io/wasasquatch/open-manager-vastai:latest-cuda-13.2`。
2. 在 **Extra Filters** 中移除 `arm64`：本镜像仅适用于 x86 机器。Vast 的模板要求 CUDA 13.2 驱动：使用 `latest-cuda-13.2` 时保留它，使用 `latest` 时将 `13.2` 改为 `12.9`，以允许更多机器。
3. 将 **Container disk size** 从 Vast 的 32 GB 提高到 100 GB：实例创建后无法更改磁盘，而视频模型很大。
4. 用 **Create** 保存，它会出现在 **My Templates** 中。

其他一切保持 Vast 的设置。[`vastai/README.md`](vastai/README.md) 是为模板的 **ReadMe** 标签页编写的。

**从空白模板开始。** 在同一页面上点击 **+ New**，然后：

| 字段 | 值 |
|---|---|
| Image Path:Tag | `ghcr.io/wasasquatch/open-manager-vastai:latest`，或 `:latest-cuda-13.2` |
| Launch mode | **Jupyter-python notebook + SSH** |
| On-start Script | `entrypoint.sh` |
| Extra Filters | `cpu_arch=amd64 compute_cap>=750 cuda_max_good>=12.9`，`latest-cuda-13.2` 则用 `cuda_max_good>=13.2` |
| Ports | `1111`、`8080`、`8188`、`8288`、`8384` |
| Disk Space | 100 GB。实例创建后无法更改，而一个视频模型连同其文本编码器就要占用 30 GB 或更多 |

环境变量，每个一行：

| 变量 | 值 |
|---|---|
| `COMFYUI_ARGS` | `--disable-auto-launch --disable-xformers --port 18188 --enable-cors-header --enable-manager` |
| `PORTAL_CONFIG` | `localhost:1111:11111:/:Instance Portal\|localhost:8188:18188:/:ComfyUI\|localhost:8288:18288:/docs:API Wrapper\|localhost:8080:18080:/:Jupyter\|localhost:8080:8080:/terminals/1:Jupyter Terminal\|localhost:8384:18384:/:Syncthing` |
| `COMFYUI_API_BASE` | `http://localhost:18188` |
| `OPEN_BUTTON_PORT` | `1111` |
| `OPEN_BUTTON_TOKEN` | `1` |
| `JUPYTER_DIR` | `/` |
| `DATA_DIRECTORY` | `/workspace/` |

`PORTAL_CONFIG` 为一行，条目之间用 `|` 分隔，两侧不加空格。如果 `COMFYUI_ARGS` 中缺少 `--enable-manager`，启动时会自动添加，因此省略它的模板仍会运行 Open Manager。

On-start Script 负责启动 ComfyUI：在 Jupyter 和 SSH 启动模式下，Vast 会替换镜像自己的启动命令，而 `entrypoint.sh` 会再次运行它。

**分享模板。** 保存为 **Public** 的模板会出现在 Vast 的模板搜索中。私有模板仍可被你发送了链接的任何人使用。不要在你分享的模板中放入密钥：见[密钥](#keys)。

<a id="starting-an-instance"></a>
## 启动实例

1. 选择模板，然后选择机器。任何 8 GB 或以上的 NVIDIA 显卡都能运行 ComfyUI；你需要多少取决于你加载的内容。
2. 设置磁盘大小，然后点击 **Rent**。
3. 实例显示 **Open** 后，点击它。那就是 Instance Portal。其中的 **ComfyUI** 按钮会打开 ComfyUI。

首次启动会下载镜像并将 ComfyUI 复制到 `/workspace`，需要几分钟。要在首次启动时安装节点包或模型，像使用 Vast 自己的模板一样，将 `PROVISIONING_SCRIPT` 设为某个脚本的地址；脚本运行完成后 ComfyUI 才会启动。

在 ComfyUI 中：

| | 位置 |
|---|---|
| Open Manager | 顶部菜单中的**扩展**，或侧边栏中的 **Discovery**（发现）标签页 |
| 桌面模式 | 工作流标签页左侧的图标标签页。在地址末尾加上 `#desktop` 可直接打开它 |
| 文件 | 桌面上及其开始菜单中的 **Folders**（文件夹）和 **Documents**（文档）。重命名、移动、复制、删除、新建文件夹，以及保存文本文件和图片都可用 |
| 资源监视器 | ComfyUI 控制栏中的 CPU、RAM、VRAM 和温度。点击它可打开内存面板 |

指南：[桌面模式](docs/zh/DESKTOP.md)、[下载管理器](docs/zh/DOWNLOADS.md)、[模型库](docs/zh/MODELS.md)、[资源监视器](docs/zh/MONITOR.md)。

<a id="keys"></a>
## 密钥

把密钥放在你的 Vast 账户中，而不是模板中：[cloud.vast.ai/account](https://cloud.vast.ai/account/) 的 **Environment Variables** 部分。无论使用哪个模板，它们都会设置在你租用的每个实例上，而你分享的模板永远不会携带它们。

| 用途 | 变量 |
|---|---|
| 受限和私有的 Hugging Face 模型 | `HF_TOKEN` |
| 加星标，以及更高的 GitHub 速率限制 | `GITHUB_TOKEN` |
| 扫描安装 | `VIRUS_TOTAL_KEY` |

Open Manager 菜单中的 **Access keys**（访问密钥）会显示哪些已设置。每个密钥还认可的其他变量名见[配置指南](docs/zh/CONFIG.md#access-keys)。

<a id="changing-a-switch"></a>
## 更改开关

镜像设置了以下变量，Open Manager 会在 ComfyUI 启动时读取它们：

| 变量 | 值 | 效果 |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP` | `1` | 可开启桌面模式 |
| `OPEN_MANAGER_ENABLE_FILES` | `1` | 可开启文件浏览器 |
| `OPEN_MANAGER_FILE_WRITES` | `1` | 文件浏览器可更改文件，媒体资产可删除输出 |
| `OPEN_MANAGER_REPO_DOWNLOADS` | `1` | 模型列表中的整个 Hugging Face 仓库可下载，包括配置文件 |

[配置指南](docs/zh/CONFIG.md#server-switches)中的其他所有开关都保持默认值。要更改某个开关：

| 范围 | 操作 |
|---|---|
| 从该模板创建的每个新实例 | 将该变量添加到模板 |
| 你当前所在的实例 | 在 `/workspace/.env` 中添加一行，例如 `OPEN_MANAGER_FILE_WRITES=0`，然后在 Jupyter 终端中运行 `supervisorctl restart comfyui` |

要从更多主机（如 Civitai）获取模型，请设置 `OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com`。下载规则见 [DOWNLOADS.md](docs/zh/DOWNLOADS.md#environment)。

桌面模式、文件浏览器、任务栏和监视条也是设置项，位于**设置 → Open Manager** 下。镜像会在新安装中将它们开启；可在那里将其关闭。

<a id="restarts-updates-and-logs"></a>
## 重启、更新和日志

| | |
|---|---|
| 重启 | Open Manager 的重启按钮与在其他地方一样可用，Jupyter 终端中的 `supervisorctl restart comfyui` 也可以 |
| Open Manager 更新 | 每次启动都会安装 PyPI 上最新的 Open Manager（如果有），并在日志中注明。无法连接 PyPI 时，ComfyUI 以现有版本启动 |
| ComfyUI 更新 | 通过从较新的标签创建新实例获得。在卷上，运行的是卷中已有的 ComfyUI |
| 日志 | Instance Portal 的日志页面、`supervisorctl tail -f comfyui`，或 `/workspace/ComfyUI/user/comfyui.log` |

<a id="volumes"></a>
## 卷

实例首次启动时，ComfyUI 会被复制到 `/workspace`，除非 `/workspace/ComfyUI` 已经存在。在已有 ComfyUI 的卷上（例如来自 Vast 自己模板的卷），该 ComfyUI 按原样运行：

| | |
|---|---|
| 其中的 `custom_nodes/ComfyUI-Manager` | 加载时跳过。你可以删除它 |
| 桌面模式、文件浏览器、任务栏和监视条 | 在你于**设置 → Open Manager** 下将其开启之前保持关闭。上面的开关已经打开 |

<a id="keeping-comfyui-manager-out"></a>
## 阻止 ComfyUI-Manager 回归

| 回归途径 | 阻止方式 |
|---|---|
| pip 或 uv 按 ComfyUI 的 `manager_requirements.txt` 要求安装 `comfyui-manager` | `PIP_CONSTRAINT` 和 `UV_CONSTRAINT` 指向 `/opt/open-manager/constraints.txt`，该文件不允许其任何版本。安装会失败并注明 `comfyui-manager<0` |
| 仍被安装，例如在未设置约束时 | 每次启动都会将其卸载并重新安装 Open Manager |
| `custom_nodes` 中的 `ComfyUI-Manager` 文件夹 | 加载时跳过。日志显示 `Blocked by policy` |
| 没有 `--enable-manager` 的模板 | 启动时自动添加 |

依赖项中列有 `comfyui-manager` 的节点包，会因同样的原因导致其依赖项安装失败。如需 ComfyUI-Manager 本身，请使用 Vast 自己的 ComfyUI 模板。

<a id="security"></a>
## 安全

Instance Portal 打开的 ComfyUI 地址带有该实例的访问令牌。任何拥有它的人都能做你能做的事，在本镜像中这包括删除文件、安装节点包和重启 ComfyUI。只把它发给你愿意托付这台机器的人。

---

<a id="building-the-image"></a>
## 构建镜像

供维护者使用。文件位于 [`vastai/`](vastai/)：

| 文件 | 作用 |
|---|---|
| `Dockerfile` | 在 `vastai/comfy` 上从 PyPI 安装 Open Manager，移除 ComfyUI-Manager，并在构建时检查 ComfyUI 是否以 Open Manager 作为其管理器启动 |
| `open-manager/keep.py` | 每次启动前运行：移除 ComfyUI-Manager，修复或更新 Open Manager |
| `open-manager/launch.sh` | 在 ComfyUI 启动前由 Vast 的 `comfyui.sh` 以 source 方式载入：运行 `keep.py`，添加 `--enable-manager`，并将 Open Manager 的重启交给 supervisor |
| `open-manager/constraints.txt` | pip 和 uv 的约束文件 |
| `comfy.settings.json` | 新安装的初始设置 |

[`.github/workflows/vastai_image.yml`](.github/workflows/vastai_image.yml) 为 amd64 构建两个 CUDA 变体，并推送到 GitHub Container Registry。它每天运行一次，每次 PyPI 发布后也会运行，还可从 **Actions → Vast.ai image → Run workflow** 运行，在那里可以指定 ComfyUI 版本，例如 `v0.44.0`。已发布过的 ComfyUI 与 Open Manager 组合会被跳过，除非勾选了 **rebuild**。两个变体使用相同的 Open Manager 版本：PyPI 发布后，即刚发布的那个版本（在 PyPI 列出它之后），如果镜像最终包含任何其他版本，构建就会失败。

首次推送会将包创建为私有。需要在包的 **Package settings → Change visibility** 中将其设为公开一次，否则 Vast 无法拉取它。

本地构建：

```sh
docker build --build-arg BASE_IMAGE=vastai/comfy:v0.44.0-cuda-12.9-py312 -t open-manager-vastai vastai
```
