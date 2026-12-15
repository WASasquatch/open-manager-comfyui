[English](../THEMES.md) · [Français](../fr/THEMES.md) · [Español](../es/THEMES.md) · [日本語](../ja/THEMES.md) · **中文**

# 主题参考

主题是一个带有可选 `extras` 块的 ComfyUI 色彩主题。ComfyUI 读取 `colors` 并忽略 `extras`；Open Manager 两者都读取。复制 [`open_manager/themes/`](../../open_manager/themes/) 中六个主题之一，并修改 id。

在你的节点包的 `pyproject.toml` 中声明主题。已安装节点包的主题会在 ComfyUI 加载时添加到主题选择器；节点包页面也会列出它们，并带有 Add（添加）按钮。

```toml
[tool.open_manager]
themes = ["themes/my-theme/my-theme.json"]
```

可以使用子目录。主题只会添加一次：从选择器中移除后，在点击 Add 之前不会再出现。已添加的主题会在加载时从已安装的节点包重新读取，因此提高 `version` 即可更新副本。

---

<a id="file"></a>
## 文件

```jsonc
{
  "id": "my_theme",        // unique, the key it is stored under
  "name": "My Theme",      // shown in the theme picker and on the pack page
  "version": 1,            // raise to publish a change
  "light_theme": true,     // light palettes must set this
  "colors": { },           // ComfyUI's palette, see below
  "extras": { }            // Open Manager's, everything after that
}
```

<a id="colors"></a>
### colors

标准的 ComfyUI 色彩主题。Open Manager 也会读取的键：

| 键 | 分组 | 用途 |
| --- | --- | --- |
| `NODE_DEFAULT_COLOR` | `litegraph_base` | 标题栏的回退颜色，以及 Nodes 2.0 的标题栏令牌 |
| `NODE_DEFAULT_BGCOLOR` | `litegraph_base` | 主体填充、主体底色、Nodes 2.0 的主体令牌 |
| `NODE_TITLE_COLOR` | `litegraph_base` | 标题文字颜色，以及某些节点包绘制的执行时间徽章 |
| `CLEAR_BACKGROUND_COLOR` | `litegraph_base` | 画布颜色，以及画布背景的遮罩 |
| `BACKGROUND_IMAGE` | `litegraph_base` | 点状网格 |

**浅色色彩主题**：ComfyUI 会把它绘制的每种节点颜色的 HSL 亮度加 50。请把 `color` 值设得比你想要的暗约 50 个点。渐变的 `stops` **不会**被提亮：请按其最终值设置。

**界面颜色**：从前端 1.58 起，色彩主题可以在 `colors` 中带有一个 `theme` 分组，用于为 ComfyUI 自己的面板、对话框、按钮和输入框着色。其键为 `background`、`foreground`、`card`、`popover`、`primary`、`secondary`、`muted`、`muted-foreground`、`accent`、`destructive`、`border`、`input`、`ring`、`node`、`node-foreground`、`node-header`、`node-border`、`warning` 和 `shadow-color`。省略的键会从色彩主题的其余部分推导。`secondary` 由 `NODE_DEFAULT_COLOR` 推导；除非主题指定了它，Open Manager 的*自定义色彩主题保持按钮可读*会将其替换为 `comfy-menu-bg` 的一个色调。较旧的前端会忽略该分组。

```jsonc
"colors": {
  "theme": { "primary": "#e35d12", "secondary": "#22182c", "border": "#45305a" }
}
```

---

<a id="extras"></a>
## extras

所有字段都是可选的。未知键会被丢弃，数字会进行范围检查，除了跟随用户*连线动画*设置的动态连线样式之外，没有任何动画。

```jsonc
"extras": {
  "shape":      { "radius": 10, "titleHeight": 28, "slotHeight": 20 },
  "links":      { "mode": "spline", "border": false, "style": "chain" },
  "shadow":     "#04160c",
  "nodeOpacity": 0.95,

  "categories": { "loaders": "#352864",
                  "sampling": { "color": "#4d3979",
                                "gradient": { "angle": 12,
                                              "stops": [[0, "#6b4fa8"], [1, "#2e1f52"]] } } },
  "nodes":      { "KSampler": "#6b4fa8",
                  "VAEDecode": { "color": "#71639a", "title": "Decode" } },

  "body":       { "image": "pack:themes/my-theme/grain.png",
                  "fit": "tile", "opacity": 0.9, "blend": "screen" },
  "icon":       { "image": "pack:themes/my-theme/logo.svg", "size": 16,
                  "node_class_prefix": ["WAS", "Image "] },
  "canvas":     { "image": "pack:themes/my-theme/backdrop.png",
                  "fit": "cover", "position": "center",
                  "opacity": 0.9, "tileAlpha": "flat",
                  "grid": "pack:themes/my-theme/ruler.svg" },
  "glow":       { "selected": "#f2ff59", "blur": 16, "replaceShadow": true },
  "monitor":    { "bar": "#ff2a2a", "hot": "#ffe14d", "track": "#2a0505" }
}
```

<a id="fields"></a>
### 字段

| 字段 | 类型 | 可接受值 | 默认值 |
| --- | --- | --- | --- |
| `shape.radius` | 数字 | 0 到 120 | ComfyUI 的值 |
| `shape.titleHeight` | 数字 | 0 到 120 | ComfyUI 的值 |
| `shape.slotHeight` | 数字 | 0 到 120 | ComfyUI 的值 |
| `links.mode` | 字符串 | `straight`、`linear`、`spline` | 用户的连线渲染样式 |
| `links.border` | 布尔值 | | ComfyUI 的值 |
| `links.style` | 字符串 | `solid`、`energy`、`dashes`、`chain`、`rust`、`pipes`、`cord`、`rope`、`beads`、`arc` | `solid`。在用户的*连线样式*为*跟随主题*时使用 |
| `shadow` | 颜色 | 任意 CSS 颜色，或 `none` | ComfyUI 的值 |
| `nodeOpacity` | 数字 | 0 到 1 | 1，完全不透明 |
| `categories` | 对象 | 颜色字符串，或一条规则 | |
| `nodes` | 对象 | 颜色字符串，或一条规则 | |
| `body` | 外观项 | 见下文，或 `none` | |
| `icon` | 外观项 | 见下文，或 `none` | |
| `canvas` | 对象 | 见下文 | |
| `glow.selected` | 颜色 | 必填，否则整个块会被丢弃 | |
| `glow.blur` | 数字 | 0 到 40 | 12 |
| `glow.replaceShadow` | 布尔值 | true 时在发光期间去掉投影 | false |
| `monitor.bar` | 颜色 | 任意 CSS 颜色 | 主题的主色。顶栏资源监视器中的横条 |
| `monitor.cpu`, `.ram`, `.vram`, `.load`, `.power` | 颜色 | 任意 CSS 颜色 | `monitor.bar` |
| `monitor.hot` | 颜色 | 任意 CSS 颜色 | 红色。达到 90% 及以上的 `RAM` 或 `VRAM` 横条 |
| `monitor.track` | 颜色 | 任意 CSS 颜色 | 输入框颜色。横条的空白部分 |

<a id="rules-in-categories-and-nodes"></a>
### 规则（用于 `categories` 和 `nodes`）

值要么是颜色字符串，要么是 `{ color, gradient, shadow, body, icon }`。`nodes` 规则还接受 `title`，用于重新命名该类，上限为 60 个字符。

`gradient` 是 `{ angle, stops }`。`angle` 的单位是度，可为任意数字，会折算到 0 到 359。`stops` 为 2 到 8 个 `[offset, colour]` 条目，offset 为 0 到 1，会自动排序。可用的 stop 少于 2 个时，渐变会被丢弃。

**类别匹配**基于完整的小写类别路径，最长者优先，因此 `was suite/image/masking` 优先于 `was suite/image`。`model/` 下的类别也会匹配其下一级路径段，因此 `model/loaders` 匹配 `loaders`。

**优先级**：用户在节点上设置的颜色，然后是 `nodes` 规则，然后是 `categories` 规则，然后是顶层的 `extras`。每个外观项独立解析，因此可以由某个类别提供主体，同时由顶层提供图标。

<a id="facets-for-body-and-icon"></a>
### 外观项（用于 `body` 和 `icon`）

| 字段 | 适用于 | 可接受值 |
| --- | --- | --- |
| `image` | 两者 | 见“图像” |
| `fit` | body | `tile` 或 `cover` |
| `opacity` | body | 0 到 1 |
| `blend` | body | `source-over`、`multiply`、`screen`、`overlay`、`soft-light` |
| `glyph` | icon | 1 或 2 个字符 |
| `color` | icon | 仅字形颜色，不影响图像 |
| `size` | icon | 4 到 64 |
| `node_class_prefix` | icon | 字符串或数组，最多 8 个 |

外观项可以是字符串 `"none"`，用于为该规则关闭此功能；也可以是单独的图像字符串，作为 `{ "image": ... }` 的简写。

`node_class_prefix` 匹配节点类名的开头，不区分大小写。**末尾的空格有意义**：`"Image "` 匹配 `Image Blank` 而不匹配 `ImageScale`，而 `"Image"` 两者都匹配。它匹配的是类名，而不是节点包归属，因此其他节点包也在使用的前缀也会匹配它们的节点。请使用你的各个类共有的最窄前缀。

<a id="canvas"></a>
### canvas

| 字段 | 可接受值 | 默认值 |
| --- | --- | --- |
| `image` | 见“图像” | |
| `fit` | `cover` 或 `tile` | `cover` |
| `position` | `center`、`top`、`bottom`、`left`、`right`、`top left`、`top right`、`bottom left`、`bottom right` | `center` |
| `opacity` | 0 到 1，向画布颜色变暗 | 1 |
| `grid` | `false` 隐藏标尺，或用一个图像引用替换它 | 色彩主题的 `BACKGROUND_IMAGE` |
| `tileAlpha` | `flat` 使网格不随缩放渐隐 | 渐隐 |

画布背景设置在 canvas 元素上，因此由浏览器合成，重绘图不会产生额外开销。主题处于活动状态时 `CLEAR_BACKGROUND_COLOR` 会被替换，之后会恢复。

**画布背景和标尺是独立的图层，可以一起使用**。画布背景位于 canvas 后面；标尺平铺在其上。`grid` 接受图像，因此你可以把自己的标尺作为文件随节点包发布，而 `BACKGROUND_IMAGE` 做不到这一点，因为该键只能存放内联的 data URI。

---

<a id="images"></a>
## 图像

指定一个文件。以下两种方案可解析为文件：

| 方案 | 读取位置 |
| --- | --- |
| `pack:name.png`、`pack:sub/dir/name.png` | 你已安装的节点包目录 |
| `theme:name.png`、`theme:sub/dir/name.png` | `user/open_manager/themes/` |

添加主题时，`pack:` 会被改写为其来源节点包。如果你不想随附文件，也可以使用 `data:` URI。

| 限制 | 值 |
| --- | --- |
| 路径段数 | 6 |
| 路径段字符 | `A-Z a-z 0-9 . _ -` |
| 扩展名 | `png` `jpg` `jpeg` `webp` `gif` `svg` |
| 文件大小 | 1MB |
| 每个主题的不同图像数 | 8 |
| `data:` URI 预算 | 总计 192kB，每个 body 或 canvas 96kB，每个 icon 24kB |
| 像素 | body 或 icon 图像为 2048。画布背景没有限制，由浏览器合成 |

资源以 `X-Content-Type-Options: nosniff` 和沙盒 CSP 提供。图像按不同文件计数，因此在六十个类别中使用同一个文件，只占八个名额中的一个。

---

<a id="users-can-turn-it-off"></a>
## 用户可以将其关闭

在**设置 > Open Manager > 主题**下：

| 设置 | 效果 |
| --- | --- |
| 节点主体背后的主题图像 | 关闭时不绘制主体图案 |
| 节点背景图像强度 | 与你要求的 `body.opacity` 相乘 |
| 节点标题中的主题图标 | 关闭时恢复普通圆点 |
| 选中光晕 | 关闭时恢复 ComfyUI 的轮廓 |
| 主题画布背景 | 关闭时恢复色彩主题的画布颜色和点状网格 |
| 节点主体不透明度 | 不透明度本身，绝对值。1 为完全不透明 |
| 使用主题的节点主体不透明度 | 默认关闭。开启时，值为 1 则采用你的 `nodeOpacity` |

请按开启状态进行设计。这些设置都不会写入你的文件。

---

<a id="nodes-20"></a>
## Nodes 2.0

- `shape.radius` 和 `shape.titleHeight` 会被忽略。`shape.slotHeight` 仍然适用。
  [OM Nodes](OM-NODES.md) 也使用 `shape.radius`。
- 图标位于折叠按钮和标题之间。图像图标最多以 16 像素绘制。

---

<a id="om-nodes"></a>
## OM Nodes

[OM Nodes](OM-NODES.md) 与经典节点一样，从色彩主题获取颜色和尺寸。`extras.om` 可进一步重新设置其样式，从单个令牌到节点的每个部分。

```jsonc
"extras": {
  "om": {
    "tokens": { "widget-bg": "#1b1d22", "widget-radius": 4, "title-size": 13, "accent": "#7aa2f7" },
    "images": { "grain": "pack:themes/my-theme/grain.png" },
    "css": [
      "%header { background-image: var(--omn-image-grain); }",
      "%node[data-om-type='KSampler'] %title { letter-spacing: 0.04em; }",
      "%selected %frame { outline: 1px solid var(--omn-accent); }",
      "%field:hover %label { color: var(--omn-widget-value); }"
    ]
  },
  "categories": { "sampling": { "om": { "tokens": { "widget-outline": "#6b4fa8" } } } },
  "nodes": { "KSampler": { "om": { "tokens": { "title-weight": 600 } } } }
}
```

`categories` 或 `nodes` 中的规则接受 `om.tokens`，作用于其匹配的节点，可使用除 `header` 和 `body` 以外的所有令牌；这两者请用规则自身的 `color` 和 `body` 着色。`nodes` 规则优先于类别，较长的类别优先于较短的类别。

<a id="tokens"></a>
### 令牌

每个令牌都是一个 CSS 变量 `--omn-<name>`，可在你的 CSS 中使用。长度为数字，单位为像素。

| 令牌 | 可接受值 | 默认值 |
| --- | --- | --- |
| `node-radius` | 0 到 24 | `ROUND_RADIUS`，或 `shape.radius` |
| `widget-radius` | 0 到 20 | 组件高度的一半 |
| `widget-height` | 14 到 40 | `NODE_WIDGET_HEIGHT` |
| `widget-gap` | 0 到 12 | 4 |
| `widget-inset` | 0 到 40 | 15，每个组件两侧的间距 |
| `widget-pad` | 8 到 40 | 20，标签的内边距，以及 − 和 + 的宽度 |
| `slot-height` | 14 到 40 | `NODE_SLOT_HEIGHT` |
| `title-size` | 8 到 28 | `NODE_TEXT_SIZE` |
| `text-size` | 8 到 20 | `NODE_SUBTEXT_SIZE` |
| `title-weight` | 100 到 900、`normal`、`bold` | 400 |
| `font` | 字体族列表 | `NODE_FONT` |
| `dot-size` | 4 到 16 | 8 |
| `thumb-size` | 16 到 96 | 32，所显示图像下方的缩略图 |
| `outline-width` | 0 到 6 | 2，选中轮廓 |
| `outline-gap` | 0 到 8 | 2 |
| `shadow-x`、`shadow-y` | -20 到 20 | 2 |
| `shadow-blur` | 0 到 40 | 3 |
| `shadow-color` | 颜色 | `DEFAULT_SHADOW_COLOR` |
| `title-ink` | 颜色 | `NODE_TITLE_COLOR` |
| `title-ink-selected` | 颜色 | `NODE_SELECTED_TITLE_COLOR` |
| `slot-ink` | 颜色 | `NODE_TEXT_COLOR` |
| `box` | 颜色 | 标题颜色，用于折叠箭头 |
| `header` | 颜色 | `NODE_DEFAULT_COLOR` |
| `body` | 颜色 | `NODE_DEFAULT_BGCOLOR` |
| `widget-bg` | 颜色 | `WIDGET_BGCOLOR` |
| `widget-bg-hover` | 颜色 | `widget-bg`，提亮 |
| `widget-outline` | 颜色 | `WIDGET_OUTLINE_COLOR` |
| `widget-outline-advanced` | 颜色 | `WIDGET_ADVANCED_OUTLINE_COLOR` |
| `widget-label` | 颜色 | `WIDGET_SECONDARY_TEXT_COLOR` |
| `widget-value` | 颜色 | `WIDGET_TEXT_COLOR` |
| `widget-disabled` | 颜色 | `WIDGET_DISABLED_TEXT_COLOR` |
| `accent` | 颜色 | ComfyUI 的主色，用于焦点和填充 |
| `selection` | 颜色 | `NODE_BOX_OUTLINE_COLOR` |
| `running` | 颜色 | `#0f0`，运行中轮廓 |
| `progress` | 颜色 | `green`，主体顶部的进度条 |
| `progress-height` | 1 到 8 | 3 |
| `drop` | 颜色 | `dodgerblue`，可接受拖入文件的节点 |
| `error` | 颜色 | `NODE_ERROR_COLOUR` |

标题栏的高度始终为 `NODE_TITLE_HEIGHT`，因此连线和已保存的位置会保持在 LiteGraph 放置它们的地方。

<a id="named-images"></a>
### 命名图像

`images` 最多可命名 8 张图像，读取方式与其他主题图像相同，并计入相同的限制。每张图像成为 `--omn-image-<name>`，其值为 `url(...)`。名称由小写字母、数字和连字符组成，以字母开头。

<a id="css"></a>
### CSS

`css` 是一个字符串，或按顺序连接的字符串列表。用 `%` 指代节点的各个部分：

| 部分 | 含义 |
| --- | --- |
| `%node` | 整个节点 |
| `%selected`、`%running`、`%collapsed`、`%bypassed`、`%muted`、`%errored` | 处于该状态的整个节点 |
| `%frame` | 节点的背景和形状 |
| `%header`、`%title`、`%collapse` | 标题栏、其文字、折叠箭头 |
| `%body` | 标题栏以下的所有内容 |
| `%slot`、`%input`、`%output` | 接口行 |
| `%slot-label`、`%dot` | 接口的名称及其圆点 |
| `%widgets`、`%widget` | 组件区域，单个组件行 |
| `%field`、`%label`、`%value` | 带标签的组件、其名称、其控件 |
| `%stepper` | − 和 + 按钮 |
| `%textarea` | 文本框 |
| `%badges` | 标题上方的节点 ID 和来源徽章 |
| `%tabs` | 高级输入、进入子图和错误图标 |
| `%outline` | 选中轮廓和运行中轮廓 |
| `%resize` | 角上的调整大小手柄 |
| `%thumbs`、`%thumb` | 所显示图像下方的缩略图条，单个缩略图。当前显示图像的缩略图带有 `aria-current='true'` |
| `%image-nav` | 所显示图像上的上一张和下一张箭头，`data-om-nav='prev'` 和 `'next'` |

每个节点都带有 `data-om-type`（其类）和 `data-om-category`（其类别路径），因此 `%node[data-om-type='KSampler']` 和 `%node[data-om-category^='loaders']` 可按节点进行选择。

| 规则 | |
| --- | --- |
| 作用域 | 每个选择器都必须以某个部分开头。规则仅在节点内部生效，且仅在 OM Nodes 开启并且你的主题处于活动状态时生效 |
| 图像 | `url()` 会被拒绝。请使用 `var(--omn-image-<name>)` |
| 拒绝 | `@import`、`@font-face`、`@keyframes`、`animation`、`transition`、`position: fixed` 和 `sticky` |
| 允许 | 包裹规则的 `@media` 和 `@supports`、`:hover`、`:focus-within`、`:has()`、`!important` |
| 大小 | 48,000 个字符，600 条规则 |

违反上述任一规则的选择器或声明会被丢弃，其余部分照常加载。每条规则都会与屏幕上的每个节点进行匹配：每个选择器都应以某个部分或类结尾，而不是 `*` 或单独的标签。

---

<a id="guarantees"></a>
## 保证

| | |
| --- | --- |
| 不保存任何内容 | 标题栏、标题和文字颜色只在绘制时应用，之后即撤销，因此永远不会进入已保存的工作流 |
| 限定作用域 | `extras` 仅在你的主题处于活动状态时生效，用户切换到其他主题时，几何属性会被恢复 |
| 不改动设置 | 主题永远不会写入 `Comfy.LinkRenderMode` 或节点不透明度 |
| 有界 | 丢弃未知键，数字进行范围检查，除动态连线样式外没有动画 |
| 无需设置 | 只要主题处于活动状态，颜色、渐变、`shape`、连线绘制、`shadow` 和 `tileAlpha` 就会生效。`links.style` 在*连线样式*为*跟随主题*时生效 |
