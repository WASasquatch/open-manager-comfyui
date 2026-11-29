[English](../INSTALL.md) · [Français](../fr/INSTALL.md) · [Español](../es/INSTALL.md) · [日本語](../ja/INSTALL.md) · **中文**

# 安装 Open Manager

在你自己的机器上有两种方式，另有一个
[在 Vast.ai 上租用 GPU 的模板](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager)，已预装 Open Manager。除自定义节点方式外，其他方式都会提供 ComfyUI 的 **管理扩展功能**（Extensions）按钮：ComfyUI 在启动时、任何自定义节点加载之前，若在其自身的 Python 中找到管理器软件包，就会绘制该按钮。

| | 作为管理器 | 作为自定义节点 | [在 Vast.ai 上](#on-vastai) |
| --- | --- | --- | --- |
| 安装方式 | pip，安装到 ComfyUI 所用的 Python 中 | `git clone` 到 `custom_nodes`，或通过 ComfyUI-Manager 或 Comfy Registry | 无需安装：已包含在模板的镜像中 |
| 打开方式 | **管理扩展功能**，以及 **Discovery**（发现）侧边栏标签页 | **Discovery** 侧边栏标签页 | **管理扩展功能**，以及 **Discovery** 侧边栏标签页 |
| ComfyUI-Manager | 被取代。`custom_nodes` 中的 `ComfyUI-Manager` 文件夹会被跳过 | 保持原样 | 已移除，且不会再装入 |
| 启动参数 | `--enable-manager` | 无 | 由镜像设置 |

<a id="as-the-manager"></a>
## 作为管理器

**Windows 便携版。** 在 `ComfyUI_windows_portable` 文件夹（包含
`python_embeded` 和 `run_nvidia_gpu.bat` 的文件夹）中运行：

```bat
python_embeded\python.exe -m pip uninstall -y comfyui-manager
python_embeded\python.exe -m pip install comfyui-open-manager
```

然后用文本编辑器打开 `run_nvidia_gpu.bat`（或 `run_cpu.bat`），在以 `.\python_embeded\python.exe -s ComfyUI\main.py` 开头的那一行末尾、已有参数之后添加 `--enable-manager`：

```bat
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
```

保存后，用该文件启动 ComfyUI。包含开关和密钥的完整启动文件见
[启动文件](CONFIG.md#launch-files)。

**venv、conda 或手动安装。** 在激活 ComfyUI 所用环境的情况下：

```sh
python -m pip uninstall -y comfyui-manager
python -m pip install comfyui-open-manager
python main.py --enable-manager
```

使用 uv 时，执行 `uv pip uninstall comfyui-manager` 和 `uv pip install comfyui-open-manager`。之后节点包的依赖项也会通过 uv 安装。

**检查。** 启动时控制台显示 `[Open Manager] enabled in place of ComfyUI-Manager`，且
**管理扩展功能** 会打开 Open Manager。

| 如果 | 那么 |
| --- | --- |
| 控制台显示 `the comfyui-manager package must be installed first` | 安装进了另一个 Python。用该消息打印出的确切 `python.exe` 路径重新运行。不要运行它建议的 `manager_requirements.txt` 命令：那会改为安装官方 ComfyUI-Manager |
| pip 回答 `Requirement already satisfied`，且该消息仍在 | 在安装命令中添加 `--force-reinstall --no-deps` |
| 打开的是官方管理器 | 两个软件包都拥有 `comfyui_manager`，而它被重新安装了。在便携版上 Open Manager 仍会加载；在其他环境中，请卸载它并重新安装 Open Manager |
| 之前安装留下的 Open Manager 文件夹仍在 `custom_nodes` 中 | 删除它，只让一份副本运行 |

<a id="as-a-custom-node"></a>
## 作为自定义节点

```sh
cd ComfyUI/custom_nodes
git clone https://github.com/WASasquatch/open-manager-comfyui.git
```

重启 ComfyUI，并打开侧边栏中的 **Discovery** 标签页。控制台显示
`routes registered below /open_manager/v1/api`。

<a id="on-vastai"></a>
## 在 Vast.ai 上

适用于在租用 GPU 上运行的 ComfyUI。该模板运行 Vast 自己的 ComfyUI 镜像，以 Open Manager 作为其管理器，并开启桌面模式、文件浏览器和资源监视器。无需安装，也无需命令行：

1. 在 Vast.ai 上打开 [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager)
   模板，或者对于使用 CUDA 13.2 驱动的机器，打开
   [ComfyUI with Open Manager CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013)。
2. 选择 GPU 和磁盘大小，然后租用。
3. 在实例上单击 **Open**，然后单击 **ComfyUI**。

每次 ComfyUI 启动时，Open Manager 都会将自身更新到最新版本。密钥、开关、存储卷及其他内容：[VASTAI.md](../../VASTAI.zh.md)。

<a id="updating-and-logs"></a>
## 更新和日志

| | |
| --- | --- |
| 作为管理器 | `python -m pip install --upgrade comfyui-open-manager`，在便携版上用 `python_embeded\python.exe` 代替 `python` |
| 作为自定义节点 | 在其文件夹中执行 `git pull` |
| 从 Open Manager | **Open Manager Settings**（Open Manager 设置）将此副本与 GitHub 上的 `pyproject.toml` 比较，然后更新并重启：作为管理器时用 pip，作为克隆时用 `git pull`，作为其他任何自定义节点时用 GitHub 归档，仅在解压完成后才替换。需要保持安装和 GitHub 开启 |
| 日志 | `--enable-manager` 会写入 `user/comfyui.log`，轮换为 `comfyui.prev.log` 和 `comfyui.prev2.log`。`OPEN_MANAGER_NO_LOG=1` 则不改动它 |

<a id="where-it-opens"></a>
## 打开位置

| 界面 | 入口 |
|---|---|
| 当前界面 | 侧边栏标签页 |
| 旧版菜单（`Settings -> Comfy -> Use new menu -> Disabled`） | 该菜单上的 **Open Manager** 按钮 |
| 取代管理器时 | 另外还有顶部菜单的 **管理扩展功能** 按钮 |

**管理扩展功能** 跟随 ComfyUI：在现代界面上打开面板，在 `--enable-manager-legacy-ui` 下打开经典的目标菜单。可在 *扩展按钮打开的内容* 中覆盖此行为。两者都包含所有目标，侧边栏标签页不受影响。

ComfyUI 自己的管理器链接（如缺失节点面板中的链接）也会打开同一位置。开启 *使用 ComfyUI 的自定义节点管理器*，可让它们以及 **管理扩展功能** 改为打开 ComfyUI 的自定义节点管理器。它发起的每次安装仍由 Open Manager 执行。ComfyUI 为缺失节点显示的 **安装** 按钮也是如此，无论如何设置。
