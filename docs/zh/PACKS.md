[English](../PACKS.md) · [Français](../fr/PACKS.md) · [Español](../es/PACKS.md) · [日本語](../ja/PACKS.md) · **中文**

# 节点包

[![安装节点包教程（YouTube）](../video-install.jpg)](https://youtu.be/W7xUrkimnPs)

| | |
| --- | --- |
| 每个版本 | 包括已标记、已暂扣和已封禁的版本 |
| 你自己的仓库 | 通过 URL 或 `owner/repo` 添加，保存在 `user/` 中 |
| 任意引用 | 分支、标签或提交 |
| 每个 `custom_nodes` 文件夹 | `extra_model_paths.yaml` 添加的每个 `custom_nodes` 路径中的节点包都会被列出，并在其所在位置进行管理；新安装会进入 ComfyUI 的第一个路径 |
| 许可证 | 按节点包显示，可排序 |
| 链接 | 每个列表中的每个节点包都链接到其注册表页面和仓库 |
| 文件夹和标签 | 已安装的节点包可从节点包菜单归入你自己的文件夹并添加标签；在搜索中输入 `#tag` 可列出某个标签下的节点包 |
| 主题 | 渐变、图标、画布背景。[THEMES.md](THEMES.md) |
| 快速同步 | 几秒内同步整个注册表 |

<a id="before-you-install"></a>
## 安装之前

| | |
| --- | --- |
| 优先显示 | 检查结果、依赖项变更、新节点、硬件适配 |
| 列出内容 | 二进制文件、pickle、wheel、字节码 |
| 扫描 | 需要 VirusTotal 密钥。[访问密钥](CONFIG.md#access-keys) |

检查结果会改变确认对话框的措辞。注册表封禁会阻止 Install（安装），直到*安装注册表已封禁的版本*开启为止。要求的 ComfyUI 主版本高于你的版本的节点包（例如 pyproject 模板中常带的 `>=1.0.0`）不会被报告为不兼容。

<a id="trust"></a>
### 信任

| | |
|---|---|
| 询问时机 | 从 GitHub 安装节点包、从节点包加载工作流或下载模型之前。开启*安装来自不受信任作者的注册表节点包前询问*时，注册表安装也会询问 |
| 回答方式 | 每位作者一次，或每次都问 |
| 记录位置 | `user/open_manager/trusted_authors.json` |
| 永远不会 | 隐藏检查结果 |

<a id="requirements"></a>
## 依赖项

`torch`、`torchaudio`、`torchsde` 和 `torchvision` 永远不会从节点包的依赖项中安装：它们保持你的 ComfyUI 安装时所用的构建版本。安装前的检查读取安装交给 pip 的 `requirements.txt`。安装策略会保护 ComfyUI、已安装软件包或其他节点包使用的软件包：默认选项让它们保持原样，升级和降级选项则允许它们朝一个方向变动。只有该节点包自己使用的软件包，在任何选择下都按其要求更改。任何被跳过的依赖项都会在检查中和安装的问题中列出，并注明使用它的对象。

PyPI 发布版本为 NVIDIA wheel 存根的依赖项，会从存根指定的索引（`pypi.nvidia.com` 或 `pypi.ngc.nvidia.com`）安装；指定其他任何索引的存根不会被跟随。需要替换正在运行的 ComfyUI 所打开文件（如 Windows 上已加载的 `.dll`）的安装，可以排到下次启动时执行，在任何节点包加载之前运行。

要替换某个软件包，请在 `user/open_manager/pip_overrides.json` 中映射它：

```json
{ "opencv-python": "opencv-python-headless>=4.9" }
```

<a id="optional-requirements"></a>
### 可选依赖项

节点包提供的每个依赖组（或全部依赖组），可在其安装后或从其页面安装，并进行与安装相同的依赖检查。如果某次更新使已选择的依赖组不再完整，会再次提供安装。可选依赖组遵循与 `requirements.txt` 相同的规则。为每个节点包选择的依赖组保存在 `user/open_manager/optional_requirements.json` 中，并在移除该节点包时清除。节点包如何声明它们：[PACK-AUTHORS.md](PACK-AUTHORS.md#optional-requirements)。

<a id="workflows-and-packs"></a>
## 工作流与节点包

| | |
| --- | --- |
| 工作流缺口 | 缺失的节点，以及重名时哪个节点包胜出 |
| 导入失败 | 每个失败节点包在 ComfyUI 日志中的错误，单击即可查看其回溯信息 |
| 工作流节点包 | 当前工作流使用的每个节点包，附带可复制的节点 id |
| Node Audit（节点审计） | 读取每个已保存的工作流，统计其使用的节点包和节点及使用频率、缺失节点所属的节点包，以及没有被任何工作流使用、可选择后停用或卸载的节点包。开始菜单中的一个[程序](DESKTOP.md#programs) |

<a id="your-github-list"></a>
## 你的 GitHub 列表

| | |
|---|---|
| 添加 | 通过 URL 或以 `owner/repo` 形式 |
| 行为 | 与注册表节点包相同：安装、更新、卸载 |
| 写入位置 | `user/open_manager/github_sources.json`，位于节点包之外，因此卸载后仍会保留 |
| 从列表中移除 | 一步完成取消列出和卸载 |
