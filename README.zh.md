<div align="center">

<img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/open-manager-banner.png" alt="Open Manager for ComfyUI">

# Open Manager for ComfyUI

**管理整个 ComfyUI 工作区的管理器，而不只是管理节点。**<br>
节点包、模型、下载、内存、输出和你自己的文件 · 不向你的图添加任何内容 · 加载时不安装任何东西

![Open Manager](https://img.shields.io/badge/Open-Manager-yellow) ![ComfyUI](https://img.shields.io/badge/ComfyUI-Custom_Node-blue) [![PyPI](https://img.shields.io/pypi/v/comfyui-open-manager?label=PyPI&color=yellow)](https://pypi.org/project/comfyui-open-manager/) ![License](https://img.shields.io/badge/License-MIT-green) [![Security: SkillsLLM](https://skillsllm.com/security-check/badge.svg?owner=WASasquatch&repo=open-manager-comfyui)](https://skillsllm.com/security-check/np9Y21IG35Fk) [![Discord](https://img.shields.io/badge/Discord-Open_Nodes-5865F2?logo=discord&logoColor=white)](https://discord.gg/y7FRDaNNun) [![Donate](https://img.shields.io/badge/Donate-PayPal-blue.svg)](https://paypal.me/ThompsonJordan?country.x=US&locale.x=en_US)

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [日本語](README.ja.md) · **中文**

<a id="join-open-nodes-on-discord-for-help-release-news-and-node-development"></a>
### 加入 [Discord 上的 Open Nodes](https://discord.gg/y7FRDaNNun)，获取帮助、版本发布消息，并参与节点开发。

**[安装](#install)** · **[功能一览](#whats-inside)** · **[节点包](docs/zh/PACKS.md)** · **[配置](docs/zh/CONFIG.md)** · **[体验优化补丁](docs/zh/QOL-PATCHES.md)** · **[面向节点包作者](docs/zh/PACK-AUTHORS.md)** · **[Vast.ai](VASTAI.zh.md)**

<a href="https://youtu.be/swET9-F8gXs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-tour.jpg" width="800" alt="Open Manager for ComfyUI：快速导览（YouTube）"></a>

</div>

---

<table>
<tr>
<td width="50%"><a href="docs/zh/PACKS.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/packs.jpg" alt="节点发现：每个节点包，先审阅再安装"></a></td>
<td width="50%"><a href="docs/zh/PACKS.md#workflows-and-packs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/audit.jpg" alt="Node Audit（节点审计）：你的工作流用了什么"></a></td>
</tr>
<tr>
<td><a href="docs/zh/MODELS.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/models.jpg" alt="模型：每个模型，每块硬盘"></a></td>
<td><a href="docs/zh/MONITOR.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/memory.jpg" alt="资源监视器：内存一目了然"></a></td>
</tr>
<tr>
<td><a href="docs/zh/DESKTOP.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/desktop.jpg" alt="桌面模式：ComfyUI 中的桌面"></a></td>
<td><a href="docs/zh/OM-NODES.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/omnodes.jpg" alt="OM Nodes：经典尺寸的 Nodes 2.0"></a></td>
</tr>
</table>

<table>
<tr>
<td width="33%"><a href="https://youtu.be/W7xUrkimnPs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-install.jpg" alt="安装节点包教程（YouTube）"></a><br><sub><b>视频：</b>安装节点包</sub></td>
<td width="33%"><a href="https://youtu.be/KkJso4RbeNw"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-desktop.jpg" alt="桌面模式教程（YouTube）"></a><br><sub><b>视频：</b>桌面模式</sub></td>
<td width="33%"><a href="https://youtu.be/LCK0tPYyV8s"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-programs.jpg" alt="程序教程（YouTube）"></a><br><sub><b>视频：</b>程序</sub></td>
</tr>
</table>

---

<div align="center">

<a id="whats-inside"></a>
## 功能一览

<table>
<tr>
<td width="50%" valign="top">

**📦 节点包**<br>
Comfy Registry 和你自己的 GitHub 仓库。每个版本、任意分支、标签或提交，以及你使用的每个 `custom_nodes` 文件夹。<br>
<sub>[节点包](docs/zh/PACKS.md)</sub>

</td>
<td width="50%" valign="top">

**🔍 安装运行之前先审阅**<br>
检查结果、依赖项变更、新节点和硬件适配，以及其中的二进制文件、pickle 和 wheel。<br>
<sub>[安装之前](docs/zh/PACKS.md#before-you-install)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🧱 不破坏 ComfyUI 的依赖项处理**<br>
Torch 永远不会来自节点包。ComfyUI 和其他节点包使用的软件包保持原样。可选依赖组按需安装。<br>
<sub>[依赖项](docs/zh/PACKS.md#requirements)</sub>

</td>
<td valign="top">

**🧭 工作流缺口与 Node Audit**<br>
缺失的节点、重名、导入失败及其回溯信息，以及没有任何已保存工作流使用的节点包。<br>
<sub>[工作流与节点包](docs/zh/PACKS.md#workflows-and-packs)</sub>

</td>
</tr>
<tr>
<td valign="top">

**⬇️ 下载管理器**<br>
获取工作流所需的模型。支持续传、校验，并可选择硬盘。<br>
<sub>开启 · [docs/DOWNLOADS.md](docs/zh/DOWNLOADS.md)</sub>

</td>
<td valign="top">

**🗂️ 模型库**<br>
所有已注册的模型文件夹：重复文件、未被引用的文件、存储空间，以及可从中获取模型的模型列表。<br>
<sub>开启 · [docs/MODELS.md](docs/zh/MODELS.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**📈 资源监视器**<br>
在 ComfyUI 的控制栏中显示 CPU、RAM、VRAM、GPU 负载、功耗和温度，点开后是内存面板。<br>
<sub>监视条关闭，内存按钮开启 · [docs/MONITOR.md](docs/zh/MONITOR.md)</sub>

</td>
<td valign="top">

**🖥️ 桌面模式**<br>
文件、笔记、输出和程序位于独立的标签页中，由 ComfyUI 自己的服务器提供。<br>
<sub>关闭 · [docs/DESKTOP.md](docs/zh/DESKTOP.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🔲 OM Nodes**<br>
以经典节点的尺寸和布局显示 Nodes 2.0，从 ComfyUI 菜单切换。<br>
<sub>关闭 · [docs/OM-NODES.md](docs/zh/OM-NODES.md)</sub>

</td>
<td valign="top">

**🩹 体验优化补丁**<br>
对 ComfyUI 自身界面的修复和增强，每项都有独立开关。ComfyUI 修复某个问题后，对应的补丁随即停用。<br>
<sub>[docs/QOL-PATCHES.md](docs/zh/QOL-PATCHES.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🪢 连线与扎带**<br>
十种连线样式（从能量导管到绳索）、电路板和物理路径，扎成一束的连线，以及转换为连线的 Get/Set 节点。<br>
<sub>[docs/LINKS.md](docs/zh/LINKS.md)</sub>

</td>
<td valign="top">

**🎨 主题**<br>
渐变标题栏、标题图标、画布背景，以及节点主体背后的图像。由节点包提供。<br>
<sub>[docs/THEMES.md](docs/zh/THEMES.md)</sub>

</td>
</tr>
</table>

---

<a id="why-open-manager"></a>
## 为什么选择 Open Manager

<table>
<tr>
<td width="50%" valign="top">

<a id="-nothing-in-your-graph"></a>
### 🪶 不改动你的图
不添加节点，加载时不安装、不构建任何东西。监视条和桌面模式默认关闭。

</td>
<td width="50%" valign="top">

<a id="-locked-down-for-hosting"></a>
### 🛡️ 为托管而锁定
安装、GitHub、下载和重启各由一个开关关闭。在机器开放之前，桌面模式和文件浏览器保持隐藏。
[docs/CONFIG.md](docs/zh/CONFIG.md#server-switches)

</td>
</tr>
<tr>
<td valign="top">

<a id="-keys-stay-in-the-environment"></a>
### 🔑 密钥留在环境变量中
访问密钥从环境变量读取，从不保存。**Access keys**（访问密钥）会显示每个密钥由哪个变量设置。
[docs/CONFIG.md](docs/zh/CONFIG.md#access-keys)

</td>
<td valign="top">

<a id="-built-for-remote-comfyui"></a>
### ☁️ 为远程 ComfyUI 而生
桌面模式运行在 ComfyUI 自己的服务器上：无需第二个端口，无需第二次登录。有一个已将其开启的 Vast.ai 模板。
[VASTAI.md](VASTAI.zh.md)

</td>
</tr>
<tr>
<td valign="top">

<a id="-every-manager-link-one-place"></a>
### 🔁 所有管理器链接，汇于一处
**扩展**、ComfyUI 的缺失节点链接及其**安装**按钮都经由 Open Manager 处理。
[docs/INSTALL.md](docs/zh/INSTALL.md#where-it-opens)

</td>
<td valign="top">

<a id="-packs-speak-to-their-users"></a>
### 🧩 节点包直接面向用户
`pyproject.toml` 中的 `[tool.open_manager]` 表可为节点包页面添加能力声明、版本说明、主题、工作流和图库。
[docs/PACK-AUTHORS.md](docs/zh/PACK-AUTHORS.md)

</td>
</tr>
</table>

---

<a id="install"></a>
## 安装

</div>

**Windows 便携版**，在 `ComfyUI_windows_portable` 文件夹中：

```bat
python_embeded\python.exe -m pip uninstall -y comfyui-manager
python_embeded\python.exe -m pip install comfyui-open-manager
```

然后在 `run_nvidia_gpu.bat` 的启动行末尾加上 `--enable-manager`：

```bat
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
```

**venv、conda 或手动安装**，在 ComfyUI 的环境已激活时：

```sh
python -m pip uninstall -y comfyui-manager
python -m pip install comfyui-open-manager
python main.py --enable-manager
```

**作为自定义节点**，与 ComfyUI-Manager 并存：

```sh
cd ComfyUI/custom_nodes
git clone https://github.com/WASasquatch/open-manager-comfyui.git
```

**在租用的 GPU 上**：Vast.ai 上的 [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager) 模板，或适用于 CUDA 13.2 驱动的[其 CUDA 13 版本](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013)。[VASTAI.md](VASTAI.zh.md)

<div align="center">

启动检查、uv、更新和日志：**[docs/INSTALL.md](docs/zh/INSTALL.md)**。<br>
开关、启动文件和访问密钥：**[docs/CONFIG.md](docs/zh/CONFIG.md)**。<br>
英语、法语、西班牙语、日语和中文：**[docs/LANGUAGES.md](docs/zh/LANGUAGES.md)**。

<sub>**Open Manager** 与 ComfyUI-Manager 及 Comfy Registry 均无关联。</sub>

---

**[Discord](https://discord.gg/y7FRDaNNun)** · **[捐赠](https://paypal.me/ThompsonJordan?country.x=US&locale.x=en_US)** · **[许可证：MIT](LICENSE)**

<a href="https://github.com/WASasquatch/open-manager-comfyui/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=WASasquatch/open-manager-comfyui" />
</a>

<sub>指向 github.com 的链接上显示的 GitHub 标志是 [Octicons](https://github.com/primer/octicons) 中的 `mark-github`，采用 MIT 许可证，Copyright (c) GitHub Inc.。它仅用于指向 GitHub 的链接。</sub>

</div>
