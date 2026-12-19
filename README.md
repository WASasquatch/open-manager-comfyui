<div align="center">

<img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/open-manager-banner.png" alt="Open Manager for ComfyUI">

# Open Manager for ComfyUI

**A manager for the whole ComfyUI workspace, not just its nodes.**<br>
Packs, models, downloads, memory, outputs and your own files · nothing added to your graph · nothing installed at load time

![Open Manager](https://img.shields.io/badge/Open-Manager-yellow) ![ComfyUI](https://img.shields.io/badge/ComfyUI-Custom_Node-blue) [![PyPI](https://img.shields.io/pypi/v/comfyui-open-manager?label=PyPI&color=yellow)](https://pypi.org/project/comfyui-open-manager/) ![License](https://img.shields.io/badge/License-MIT-green) [![Security: SkillsLLM](https://skillsllm.com/security-check/badge.svg?owner=WASasquatch&repo=open-manager-comfyui)](https://skillsllm.com/security-check/np9Y21IG35Fk) [![Discord](https://img.shields.io/badge/Discord-Open_Nodes-5865F2?logo=discord&logoColor=white)](https://discord.gg/y7FRDaNNun) [![Donate](https://img.shields.io/badge/Donate-PayPal-blue.svg)](https://paypal.me/ThompsonJordan?country.x=US&locale.x=en_US)

**English** · [Français](README.fr.md) · [Español](README.es.md) · [日本語](README.ja.md) · [中文](README.zh.md)

### Join [Open Nodes on Discord](https://discord.gg/y7FRDaNNun) for help, release news and node development.

**[Install](#install)** · **[What's inside](#whats-inside)** · **[Packs](docs/PACKS.md)** · **[Configuration](docs/CONFIG.md)** · **[Quality of Life Patches](docs/QOL-PATCHES.md)** · **[For pack authors](docs/PACK-AUTHORS.md)** · **[Vast.ai](VASTAI.md)**

<a href="https://youtu.be/swET9-F8gXs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-tour.jpg" width="800" alt="Open Manager for ComfyUI: a quick tour, on YouTube"></a>

</div>

---

<table>
<tr>
<td width="50%"><a href="docs/PACKS.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/packs.jpg" alt="Node Discovery: every pack, read first"></a></td>
<td width="50%"><a href="docs/PACKS.md#workflows-and-packs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/audit.jpg" alt="Node Audit: what your workflows use"></a></td>
</tr>
<tr>
<td><a href="docs/MODELS.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/models.jpg" alt="Models: every model, every drive"></a></td>
<td><a href="docs/MONITOR.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/memory.jpg" alt="Resource Monitor: memory at a glance"></a></td>
</tr>
<tr>
<td><a href="docs/DESKTOP.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/desktop.jpg" alt="Desktop Mode: a desktop inside ComfyUI"></a></td>
<td><a href="docs/OM-NODES.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/omnodes.jpg" alt="OM Nodes: Nodes 2.0 at classic size"></a></td>
</tr>
</table>

<table>
<tr>
<td width="33%"><a href="https://youtu.be/W7xUrkimnPs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-install.jpg" alt="Installing packs tutorial, on YouTube"></a><br><sub><b>Video:</b> installing packs</sub></td>
<td width="33%"><a href="https://youtu.be/KkJso4RbeNw"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-desktop.jpg" alt="Desktop Mode tutorial, on YouTube"></a><br><sub><b>Video:</b> Desktop Mode</sub></td>
<td width="33%"><a href="https://youtu.be/LCK0tPYyV8s"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-programs.jpg" alt="Programs tutorial, on YouTube"></a><br><sub><b>Video:</b> programs</sub></td>
</tr>
</table>

---

<div align="center">

## What's inside

<table>
<tr>
<td width="50%" valign="top">

**📦 Packs**<br>
The Comfy Registry and your own GitHub repos. Every version, any branch, tag or commit, and each `custom_nodes` folder you use.<br>
<sub>[Packs](docs/PACKS.md)</sub>

</td>
<td width="50%" valign="top">

**🔍 Read an install before it runs**<br>
Findings, dependency changes, new nodes and hardware fit, and the binaries, pickles and wheels inside.<br>
<sub>[Before you install](docs/PACKS.md#before-you-install)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🧱 Requirements that keep ComfyUI working**<br>
Torch never comes from a pack. Packages ComfyUI and other packs use stay as they are. Optional groups on request.<br>
<sub>[Requirements](docs/PACKS.md#requirements)</sub>

</td>
<td valign="top">

**🧭 Workflow gaps and Node Audit**<br>
Missing nodes, duplicate names, import failures with their tracebacks, and the packs no saved workflow uses.<br>
<sub>[Workflows and packs](docs/PACKS.md#workflows-and-packs)</sub>

</td>
</tr>
<tr>
<td valign="top">

**⬇️ Download Manager**<br>
Fetches the models a workflow needs. Resumes, verifies, picks the drive.<br>
<sub>On · [docs/DOWNLOADS.md](docs/DOWNLOADS.md)</sub>

</td>
<td valign="top">

**🗂️ Model Library**<br>
Every registered model folder: duplicates, unreferenced files, storage, and a model list to fetch from.<br>
<sub>On · [docs/MODELS.md](docs/MODELS.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**📈 Resource Monitor**<br>
CPU, RAM, VRAM, GPU load, power and temperatures in ComfyUI's control bar, with a Memory panel behind it.<br>
<sub>Strip off, Memory button on · [docs/MONITOR.md](docs/MONITOR.md)</sub>

</td>
<td valign="top">

**🖥️ Desktop Mode**<br>
Files, notes, outputs and programs on a tab of their own, served by ComfyUI's own server.<br>
<sub>Off · [docs/DESKTOP.md](docs/DESKTOP.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🔲 OM Nodes**<br>
Nodes 2.0 at classic node sizes and layout, switched from the ComfyUI menu.<br>
<sub>Off · [docs/OM-NODES.md](docs/OM-NODES.md)</sub>

</td>
<td valign="top">

**🩹 Quality of Life Patches**<br>
Fixes and additions to ComfyUI's own interface, each with its own switch. A patch stands down once ComfyUI fixes it.<br>
<sub>[docs/QOL-PATCHES.md](docs/QOL-PATCHES.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🪢 Links and zip ties**<br>
Ten link styles from energy conduits to rope, circuit board and physics paths, links tied into ribbons, and Get/Set nodes turned into links.<br>
<sub>[docs/LINKS.md](docs/LINKS.md)</sub>

</td>
<td valign="top">

**🎨 Themes**<br>
Gradient headers, title icons, backdrops and images behind node bodies. Packs ship them.<br>
<sub>[docs/THEMES.md](docs/THEMES.md)</sub>

</td>
</tr>
</table>

---

## Why Open Manager

<table>
<tr>
<td width="50%" valign="top">

### 🪶 Nothing in your graph
No node added, nothing installed or built at load time. The monitor strip and Desktop Mode start off.

</td>
<td width="50%" valign="top">

### 🛡️ Locked down for hosting
One switch each closes installs, GitHub, downloads and restarts. Desktop Mode and the file browser stay hidden until the machine opens them.
[docs/CONFIG.md](docs/CONFIG.md#server-switches)

</td>
</tr>
<tr>
<td valign="top">

### 🔑 Keys stay in the environment
Access keys are read from environment variables, never saved. **Access keys** shows which variable set each.
[docs/CONFIG.md](docs/CONFIG.md#access-keys)

</td>
<td valign="top">

### ☁️ Built for remote ComfyUI
Desktop Mode runs on ComfyUI's own server: no second port, no second login. A Vast.ai template has it switched on.
[VASTAI.md](VASTAI.md)

</td>
</tr>
<tr>
<td valign="top">

### 🔁 Every manager link, one place
**Extensions**, ComfyUI's missing-nodes links and its **Install** buttons all run through Open Manager.
[docs/INSTALL.md](docs/INSTALL.md#where-it-opens)

</td>
<td valign="top">

### 🧩 Packs speak to their users
A `[tool.open_manager]` table in `pyproject.toml` adds capabilities, release notes, themes, workflows and a gallery to a pack's page.
[docs/PACK-AUTHORS.md](docs/PACK-AUTHORS.md)

</td>
</tr>
</table>

---

## Install

</div>

**Windows portable**, in the `ComfyUI_windows_portable` folder:

```bat
python_embeded\python.exe -m pip uninstall -y comfyui-manager
python_embeded\python.exe -m pip install comfyui-open-manager
```

Then add `--enable-manager` to the end of the start line in `run_nvidia_gpu.bat`:

```bat
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
```

**venv, conda or a manual install**, with ComfyUI's environment active:

```sh
python -m pip uninstall -y comfyui-manager
python -m pip install comfyui-open-manager
python main.py --enable-manager
```

**As a custom node**, beside ComfyUI-Manager:

```sh
cd ComfyUI/custom_nodes
git clone https://github.com/WASasquatch/open-manager-comfyui.git
```

**On a rented GPU**: the [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager) template on Vast.ai, or [its CUDA 13 build](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013) for a CUDA 13.2 driver. [VASTAI.md](VASTAI.md)

<div align="center">

Startup checks, uv, updating and logs: **[docs/INSTALL.md](docs/INSTALL.md)**.<br>
Switches, launch files and access keys: **[docs/CONFIG.md](docs/CONFIG.md)**.<br>
English, French, Spanish, Japanese and Chinese: **[docs/LANGUAGES.md](docs/LANGUAGES.md)**.

<sub>**Open Manager** is not affiliated with ComfyUI-Manager or the Comfy Registry.</sub>

---

**[Discord](https://discord.gg/y7FRDaNNun)** · **[Donate](https://paypal.me/ThompsonJordan?country.x=US&locale.x=en_US)** · **[Licence: MIT](LICENSE)**

<a href="https://github.com/WASasquatch/open-manager-comfyui/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=WASasquatch/open-manager-comfyui" />
</a>

<sub>The GitHub mark shown on links to github.com is `mark-github` from [Octicons](https://github.com/primer/octicons), MIT licensed, Copyright (c) GitHub Inc. It is used only for links that go to GitHub.</sub>

</div>
