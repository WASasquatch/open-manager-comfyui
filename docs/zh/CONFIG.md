[English](../CONFIG.md) · [Français](../fr/CONFIG.md) · [Español](../es/CONFIG.md) · [日本語](../ja/CONFIG.md) · **中文**

# 配置 Open Manager

| | |
| --- | --- |
| [设置](#settings) | 用户在界面中更改的一切 |
| [服务器开关](#server-switches) | 机器允许的内容，在 ComfyUI 启动时设置 |
| [启动文件](#launch-files) | 开关和密钥放在哪里 |
| [访问密钥](#access-keys) | Hugging Face、GitHub 和 VirusTotal |
| [网络](#network) | Open Manager 联系的每个主机 |

<a id="settings"></a>
## 设置

位于 `Settings -> Open Manager`，也可从 Open Manager 菜单、开始菜单或 `Open Manager: settings` 命令打开 **Open Manager Settings**（Open Manager 设置）。该窗口按分区列出所有 Open Manager 设置，并提供概览：版本和更新、系统、服务器开关、每个补丁的状态，以及已设置的访问密钥。作为管理器安装时，若官方 ComfyUI-Manager 的软件包或 `ComfyUI-Manager` 文件夹仍在，它还会提供卸载选项，同时保留加载 Open Manager 的文件。

每个面板都可以作为可移动窗口打开，或在页面上居中打开。各有一个设置。

| 组件 | 默认 |
| --- | --- |
| [OM Nodes](OM-NODES.md) | 关闭 |
| [OM Groups](OM-NODES.md#om-groups) | 关闭 |
| [下载管理器](DOWNLOADS.md) | 开启 |
| [模型库](MODELS.md) | 开启 |
| [资源监视器](MONITOR.md) | 监视条关闭，内存按钮开启 |
| [侧边栏中的节点](DESKTOP.md#programs) | 开启 |
| [侧边栏中的工作流](DESKTOP.md#programs) | 开启 |
| [工作流取代 ComfyUI 的工作流标签页](DESKTOP.md#programs) | 关闭 |
| [桌面模式](DESKTOP.md) | 关闭，且需要 `OPEN_MANAGER_ENABLE_DESKTOP=1` |

注册表地址是 `open_manager/registry.py` 中的 `BASE_URL`，离线副本则是 `open_manager/catalog.py` 中的 `BASE`。两者都可以指向镜像或私有索引。

<a id="server-switches"></a>
## 服务器开关

环境变量，在 ComfyUI 启动时读取一次。`1` 开启开关。`0` 或不设置则保持默认。在启动 ComfyUI 的文件中设置，如[启动文件](#launch-files)所示，更改后需重启。

默认开启的功能用 `NO_` 开关关闭：

| 变量 | `=1` | `=0` 或未设置 |
|---|---|---|
| `OPEN_MANAGER_NO_INSTALL` | 无法安装或移除节点包 | 节点包可安装和移除 |
| `OPEN_MANAGER_NO_GITHUB` | 无法添加或安装 GitHub 仓库 | 可以 |
| `OPEN_MANAGER_NO_DOWNLOADS` | 无法获取模型 | 可以 |
| `OPEN_MANAGER_NO_RESTART` | Open Manager 无法重启 ComfyUI | 可以 |
| `OPEN_MANAGER_APPROVED_ONLY` | 只安装注册表列为有效的版本。不允许 GitHub 仓库 | 被标记的版本和 GitHub 仓库也可安装 |

默认关闭的功能用各自的开关开启：

| 变量 | `=1` | `=0` 或未设置 |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP` | 可在设置中开启桌面模式 | 桌面模式被隐藏 |
| `OPEN_MANAGER_ENABLE_FILES` | 可在设置中开启文件浏览器 | 文件浏览器被隐藏 |
| `OPEN_MANAGER_FILE_WRITES` | 文件浏览器可重命名、移动、复制和删除文件，新建文件夹，以及保存文本文件和图片。媒体资产可删除输出文件 | 文件浏览器只读 |
| `OPEN_MANAGER_ALLOW_BANNED` | 注册表已封禁的版本可安装，无论设置如何 | 由设置决定 |
| `OPEN_MANAGER_REPO_DOWNLOADS` | ComfyUI-Manager 模型列表中的整个 Hugging Face 仓库可下载，包括配置文件 | 只下载单个模型文件 |

服务器会拒绝已关闭开关所控制的操作，并注明相应变量。桌面模式和文件浏览器是被隐藏而不是被拒绝，在机器开启它们之前，其设置不起作用。

桌面模式由 ComfyUI 自己的服务器提供：无需第二个端口，无需第二次登录。在 Vast.ai 上，[VASTAI.md](../../VASTAI.zh.md) 提供已开启该功能的镜像。

<a id="launch-files"></a>
<a id="inside-opennodes-ui"></a>
## 在 OpenNodes UI 中

OpenNodes UI 是随附 Open Manager 的 ComfyUI 分支。在那里，更多功能一开始就是开启的：

| | 原版 ComfyUI | OpenNodes UI |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP`、`OPEN_MANAGER_ENABLE_FILES`、`OPEN_MANAGER_FILE_WRITES` | 设为 `1` 之前关闭 | 设为 `0` 之前开启 |
| 桌面模式、任务栏、文件浏览器 | 关闭 | 开启 |
| [OM Nodes](OM-NODES.md) | 关闭 | 开启 |
| [OM Groups](OM-NODES.md#om-groups) | 关闭 | 开启 |

你改过的设置会保留你的选择。

## 启动文件

每个变量都写在启动 ComfyUI 的文件中、运行它的那一行之上。以下示例开启桌面模式和文件浏览器，提供 Hugging Face 密钥，并以 Open Manager 作为管理器启动 ComfyUI。作为自定义节点安装时，请去掉 `--enable-manager`。

**Windows 便携版。** `ComfyUI_windows_portable` 文件夹中的 `run_nvidia_gpu.bat`。`=` 两侧不要有空格。

```bat
@echo off
cd /d "%~dp0"
set OPEN_MANAGER_ENABLE_DESKTOP=1
set OPEN_MANAGER_ENABLE_FILES=1
set HF_TOKEN=hf_xxx
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
pause
```

**Linux 和 macOS。** ComfyUI 文件夹中的 `run.sh`。`venv` 是你的环境所在的文件夹；如果 `python` 已经是 ComfyUI 的 Python，可删除该行。

```sh
#!/usr/bin/env bash
cd "$(dirname "$0")"
source venv/bin/activate
export OPEN_MANAGER_ENABLE_DESKTOP=1
export OPEN_MANAGER_ENABLE_FILES=1
export HF_TOKEN=hf_xxx
python main.py --enable-manager
```

运行一次 `chmod +x run.sh`，然后用 `./run.sh` 启动 ComfyUI。

列表是一个值，以逗号分隔：`set OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com`。这些列表见 [DOWNLOADS.md](DOWNLOADS.md#environment)。

<a id="access-keys"></a>
## 访问密钥

可选。密钥只来自环境变量。Open Manager 菜单中的 **Access keys**（访问密钥）会显示已设置哪些密钥，以及由哪个变量设置。

| 用途 | 变量 | 获取地址 |
|---|---|---|
| 受限和私有模型 | `HF_TOKEN`、`HUGGING_FACE_HUB_TOKEN`、`OPEN_MANAGER_HF_TOKEN` | huggingface.co/settings/tokens |
| 加星标、更高的速率限制 | `GITHUB_TOKEN`、`GH_TOKEN`、`OPEN_MANAGER_GITHUB_TOKEN` | github.com/settings/tokens |
| 扫描安装 | `VIRUS_TOTAL_KEY`、`VIRUSTOTAL_API_KEY`、`OPEN_MANAGER_VIRUSTOTAL_KEY` | virustotal.com/gui/my-apikey |

值就是密钥本身：在 Windows 上为 `set HF_TOKEN=hf_xxx`，在 Linux 和 macOS 上为 `export HF_TOKEN=hf_xxx`，写在启动 ComfyUI 的文件中。参见[启动文件](#launch-files)。

GitHub 令牌可将每小时 60 次匿名调用提升到 5,000 次。没有令牌时，节点包页面仍会显示 README、图库和版本。

加星标需要能读取和更改星标的 GitHub 令牌：将 **Starring** 账号权限设为读写的细粒度令牌，或带 `public_repo` 的经典令牌。没有令牌时，节点包页面只显示其星标数。

<a id="network"></a>
## 网络

Open Manager 实时读取 Comfy Registry。它联系的主机：

| 主机 | 时机 |
|---|---|
| `api.comfy.org` | 浏览和安装 |
| `cdn.comfy.org` | 下载要安装的注册表版本 |
| `codeload.github.com` | 下载要安装的 GitHub 仓库 |
| `raw.githubusercontent.com` | 许可证、README、图像 |
| `api.github.com` | 节点包统计和图库，分支、标签和提交，加星标，许可证查询 |
| `pypi.org` | 检查是否有更新的 Open Manager |
| `www.virustotal.com` | 扫描安装（需要密钥） |
| `huggingface.co`、`github.com` 及其下载主机 | 模型下载。`OPEN_MANAGER_MODEL_HOSTS` 可添加其他主机 |
| 节点包指向的任何位置 | 节点包图标。以绝对 URL 给出的 README 和图库图像，除非关闭了 *读取节点包 README 和仓库元数据* |
