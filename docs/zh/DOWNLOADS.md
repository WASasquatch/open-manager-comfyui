[English](../DOWNLOADS.md) · [Français](../fr/DOWNLOADS.md) · [Español](../es/DOWNLOADS.md) · [日本語](../ja/DOWNLOADS.md) · **中文**

# 下载管理器

获取工作流所需的模型，来源可以是你粘贴的 URL，也可以是工作流本身。

![下载管理器](../download-manager.png)

[![安装节点包教程，在 YouTube 上](../video-install.jpg)](https://youtu.be/W7xUrkimnPs)

可从工作流标签栏右侧的 **Downloads**（下载）按钮、Open Manager 菜单或命令面板打开 Download Manager（下载管理器）。

<a id="what-it-does"></a>
## 功能

- **Add by URL**（按 URL 添加）：粘贴链接；在获取任何内容之前，会先从中读取名称、文件夹和账号。
- **Add from a workflow**（从工作流添加）：列出工作流声明的模型（包括子图内的模型），以及其加载器节点从官方模板中获取的示例媒体。已在磁盘上的文件显示为暗色，但仍可选择，以便替换损坏的文件。
- **模板媒体**：存入 `temp`（ComfyUI 重启时会清空），节点指向 `name [temp]`；若开启了 **体验优化补丁** 中的 *将模板媒体保留在 input 中*，则存入 `input`。
- **断点续传**：传输从中断处继续，而不是重新开始，且在重启后仍能继续。
- **校验**：每个下载在接收时计算哈希，并与主机或工作流声明的哈希进行核对。
- **选择存放位置**：若某个文件夹有多个已注册路径，由你选择使用哪一个。
- **检查空间是否足够**：在排队之前，先在主机处测量每个文件的大小，并与该驱动器已排队的内容相加。总量放不下时，会询问你是否仍要排队。

<a id="tabs"></a>
## 标签页

| | 包含 |
|---|---|
| Transfers › Downloading（传输 › 下载中） | 已排队和传输中的 |
| Transfers › Suspended（传输 › 已暂停） | 已暂停、失败或取消的，均可恢复 |
| Transfers › Finished（传输 › 已完成） | 已完成的传输 |
| Downloaded › On Disk（已下载 › 磁盘上） | 文件仍在 |
| Downloaded › Archive（已下载 › 存档） | 以前下载过、之后被删除的，单击一次即可重新获取 |

每个标签页始终会列出，无论其中是否有内容。

<a id="what-it-supports"></a>
## 支持的内容

<a id="out-of-the-box"></a>
### 开箱即用

**主机。** Hugging Face 和 GitHub，以及它们各自将数据重定向到的存储主机。每一跳都会检查，因此离开此集合的重定向会终止下载。

```
huggingface.co            github.com
hf.co                     raw.githubusercontent.com
cdn-lfs.huggingface.co    objects.githubusercontent.com
cdn-lfs-us-1.huggingface.co   release-assets.githubusercontent.com
cdn-lfs-eu-1.huggingface.co
transfer.xethub.hf.co
```

**模型格式**，可存入 ComfyUI 任何已注册的模型文件夹：

```
.safetensors   .sft   .gguf
```

**媒体格式**，存入 ComfyUI 的 `input` 文件夹，图从那里读取它们：

```
images   .png .jpg .jpeg .webp .gif .bmp .tif .tiff .avif
video    .mp4 .webm .mov .mkv .m4v .avi
audio    .mp3 .wav .flac .ogg .oga .opus .m4a .aac
```

**受限和私有模型。** 在 ComfyUI 启动前设置 `HF_TOKEN`。可在 huggingface.co/settings/tokens 获取。

```bat
set HF_TOKEN=hf_xxx
```

```sh
export HF_TOKEN=hf_xxx
```

只发送给 `huggingface.co` 和 `hf.co`。下载被重定向到的 CDN 不会收到任何内容。

**Hugging Face 页面链接。** `/blob/` 链接会被改写为 `/resolve/`，因此获取的是文件而不是页面。

<a id="what-it-will-not-do-unless-you-say-so"></a>
### 除非你允许，否则不会做的事

| 默认不支持 | 如何启用 | 你需承担的 |
|---|---|---|
| 其他任何主机 | `OPEN_MANAGER_MODEL_HOSTS`，添加到上面的列表中 | 该主机提供的任何内容 |
| 基于 pickle 的权重：`.ckpt` `.pt` `.pth` `.bin` | `OPEN_MANAGER_MODEL_FORMATS`，**替换**模型列表 | 这些格式会在加载模型时运行代码 |
| 其他媒体容器格式 | `OPEN_MANAGER_MEDIA_FORMATS`，**替换**媒体列表 | 读取它们的任何程序 |
| 整个 Hugging Face 仓库，来自模型库的 Discover 标签页 | `OPEN_MANAGER_REPO_DOWNLOADS=1` | 其 `.json`、`.txt` 和 `.model` 配置与分词器文件。权重仍需是允许的格式；代码、图像及其余内容会被排除 |

两个格式变量都是替换而不是扩展，因此请列出你想要的每种格式，包括你要保留的安全格式。

<a id="what-it-will-not-do-at-all"></a>
### 完全不会做的事

- **普通 http。** 每一跳都必须是 https，且没有相关设置。
- **`.svg`。** 它是可以携带脚本的文档，而不是图像格式。
- **视频平台。** 不会从页面中提取媒体；URL 必须指向文件。
- **你输入的路径。** 下载存放在 ComfyUI 注册的文件夹中，使用普通文件名，仅当 ComfyUI-Manager 的模型列表指定了子文件夹时才放在普通子文件夹中。
  URL 和你保存时使用的名称都会检查，因此允许的链接不能以任意扩展名写入。

从某个账号首次下载之前会询问一次。该回答与节点包信任分开保存。

<a id="settings"></a>
## 设置

位于 **Open Manager → 下载**。

| 设置 | 默认 | 作用 |
|---|---|---|
| 显示下载管理器按钮 | 开启 | Downloads 按钮。关闭时，可从 Open Manager 菜单或命令面板打开该面板。 |
| 新下载的存放位置 | `default`（默认） | `default` 使用 ComfyUI 自己的第一条路径，遵循 `extra_model_paths.yaml` 中的 `is_default`。`most-free`（剩余最多）选择剩余空间最大的已注册路径。无论哪种方式，下载开始前都会显示该位置。 |
| 同时并行下载的模型数 | 2 | 并行传输数，限制在 1 到 8。 |
| 从节点菜单添加和获取模型 URL | 开启 | 右键单击节点可下载其所列模型，或为其添加 URL，使共享的图附带其权重。 |

相关设置：

| 设置 | 位置 | 作用 |
|---|---|---|
| 记住受信任的作者，或每次询问 | 界面 | `author`（按作者）每个账号询问一次，`action`（按操作）每次都询问 |
| 下载管理器以窗口显示 | 窗口 | 关闭时居中打开，点击别处即关闭 |

<a id="environment"></a>
## 环境变量

仅在启动时读取一次，因此更改后必须重启 ComfyUI。

| 变量 | 效果 |
|---|---|
| `OPEN_MANAGER_MODEL_HOSTS` | 在内置列表**之外**允许的主机，以逗号分隔。 |
| `OPEN_MANAGER_MODEL_FORMATS` | **取代**安全格式集而允许的模型扩展名。 |
| `OPEN_MANAGER_MEDIA_FORMATS` | **取代**内置格式集而允许的媒体扩展名。 |
| `OPEN_MANAGER_REPO_DOWNLOADS` | `1` 会获取模型列表中指定的整个 Hugging Face 仓库。 |
| `HF_TOKEN` | Hugging Face 令牌。也会读取 `HUGGING_FACE_HUB_TOKEN` 和 `OPEN_MANAGER_HF_TOKEN`。每次请求时读取，而不是在启动时。 |


每个列表是一个值，以逗号分隔，`=` 两侧没有空格。主机只写名称，不带 `https://`。写在启动 ComfyUI 的文件中、运行它的那一行之上；完整文件见[启动文件](CONFIG.md#launch-files)。

```bat
set OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com
set OPEN_MANAGER_MODEL_FORMATS=.safetensors,.sft,.gguf,.ckpt
```

```sh
export OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com
export OPEN_MANAGER_MODEL_FORMATS=.safetensors,.sft,.gguf,.ckpt
```

<a id="related"></a>
## 相关

- [MODELS.md](MODELS.md)：磁盘上已有的内容，以及存在两份的内容。
- [MONITOR.md](MONITOR.md)：当前已加载到内存中的内容。
- [DESKTOP.md](DESKTOP.md)：文件、笔记、输出和程序，位于独立的标签页中。
