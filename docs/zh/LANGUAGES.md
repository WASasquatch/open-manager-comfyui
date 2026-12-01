[English](../LANGUAGES.md) · [Français](../fr/LANGUAGES.md) · [Español](../es/LANGUAGES.md) · [日本語](../ja/LANGUAGES.md) · **中文**

# 语言

Open Manager 跟随 ComfyUI 的**设置 > Comfy > 区域设置 > 语言**。它内置英语、法语（`fr`）、西班牙语（`es`）、日语（`ja`）和简体中文（`zh`）。繁体中文（`zh-TW`）使用简体中文表。ComfyUI 提供的其他任何语言都会以英语显示 Open Manager。

| 部分 | 是否翻译 |
| --- | --- |
| Open Manager 设置：名称、提示、选项和分组标题 | 是 |
| 体验优化补丁开关 | 是 |
| 命令面板和快捷键中的 Open Manager 命令 | 是 |
| README 与文档 | 是 |
| 窗口、面板和程序 | 进行中，目前为英语 |
| 来自服务器的消息 | 尚未翻译 |

设置和命令会随语言切换。已经打开的窗口会保持其原有语言，直到再次打开。

<a id="translating"></a>
## 翻译

每种语言是一个文件 `open_manager/web/locales/<code>.json`。它是一个扁平的 JSON 对象：键是源代码中原样出现的英文文本，值是译文。

```json
{
  "Pack pages as windows": "Pages des packs en fenêtres",
  "Installed {when}.": "Installé le {when}.",
  "{count} packs": { "one": "{count} pack", "other": "{count} packs" }
}
```

- `{name}` 占位符保持原样，并保留相同的名称。
- 计数以其英文复数形式为键。其值为该语言使用的每种复数形式各一个条目（`one`、`few`、`many`、`other`，与 `Intl.PluralRules` 相同）；在没有复数形式的语言中，则为单个字符串。
- 产品和节点包名称保留英文：Open Manager、ComfyUI、OM Nodes、Nodes 2.0、Use Everywhere、GitHub。
- 不使用短破折号或长破折号。请改用冒号、逗号或括号。
- 文件中缺少的键会以英语显示。

添加新语言时，以 ComfyUI 对该语言使用的代码命名并添加其文件，然后将该代码添加到 `open_manager/web/modules/i18n.mjs` 中的 `LANGUAGES`。

README 与文档同样有翻译版本：`README.<code>.md`、`VASTAI.<code>.md` 和 `docs/<code>/`。修改英文文档时，四个翻译版本都要做同样的修改。`node .github/scripts/check-docs-l10n.mjs` 负责检查这一点。`.githooks/` 中的 pre-commit 钩子（通过 `git config core.hooksPath .githooks` 启用）和 Docs translations 工作流会拒绝只修改英文文档而未同步翻译的提交或推送。

<a id="in-code"></a>
## 在代码中

```js
import { t, tn, formatNumber, formatDate } from "./i18n.mjs";

el("button", "om-btn", t("Install"));
toast(t("Installed {name}.", { name: pack.title }));
note.textContent = tn(count, "{count} pack", "{count} packs");
since.title = t("Installed {when}.", { when: formatDate(when) });
```

向 `t()` 传入普通字符串，绝不要传入模板字面量：键必须与表中的键匹配，而且文件中的键也是通过该字符串收集的。
