**English** · [Français](fr/LANGUAGES.md) · [Español](es/LANGUAGES.md) · [日本語](ja/LANGUAGES.md) · [中文](zh/LANGUAGES.md)

# Languages

Open Manager follows ComfyUI's **Settings > Comfy > Locale > Language**. It ships English, French
(`fr`), Spanish (`es`), Japanese (`ja`) and Chinese, Simplified (`zh`). Traditional Chinese
(`zh-TW`) uses the Simplified table. Any other language ComfyUI offers shows Open Manager in
English.

| Part | Translated |
| --- | --- |
| Open Manager settings: names, tooltips, choices and group headings | Yes |
| Quality of Life Patches toggles | Yes |
| Open Manager commands in the command palette and keybindings | Yes |
| This README and the docs | Yes |
| Windows, panels and programs | In progress, English for now |
| Messages from the server | Not yet |

Settings and commands switch with the language. A window that is already open keeps its
language until it is opened again.

## Translating

Each language is one file, `open_manager/web/locales/<code>.json`. It is a flat JSON object:
the key is the English text exactly as it appears in the source, and the value is the
translation.

```json
{
  "Pack pages as windows": "Pages des packs en fenêtres",
  "Installed {when}.": "Installé le {when}.",
  "{count} packs": { "one": "{count} pack", "other": "{count} packs" }
}
```

- `{name}` placeholders stay as they are and keep the same names.
- A count is keyed by its English plural. Its value holds one entry per plural form the
  language uses (`one`, `few`, `many`, `other`, as in `Intl.PluralRules`), or a single string
  where the language has no plural forms.
- Product and pack names stay in English: Open Manager, ComfyUI, OM Nodes, Nodes 2.0,
  Use Everywhere, GitHub.
- No en or em dashes. Use a colon, a comma or parentheses instead.
- A key missing from a file shows in English.

For a new language, add its file under the code ComfyUI uses for it, and add the code to
`LANGUAGES` in `open_manager/web/modules/i18n.mjs`.

The README and the docs are translated too: `README.<code>.md`, `VASTAI.<code>.md` and
`docs/<code>/`. A change to an English doc ships with the same change in all four translations.
`node .github/scripts/check-docs-l10n.mjs` checks this. The pre-commit hook in `.githooks/`
(enabled with `git config core.hooksPath .githooks`) and the Docs translations workflow refuse a
commit or push that changes an English doc without them.

## In code

```js
import { t, tn, formatNumber, formatDate } from "./i18n.mjs";

el("button", "om-btn", t("Install"));
toast(t("Installed {name}.", { name: pack.title }));
note.textContent = tn(count, "{count} pack", "{count} packs");
since.title = t("Installed {when}.", { when: formatDate(when) });
```

Pass a plain string to `t()`, never a template literal: the key has to match the table, and the
string is also how the file's keys are collected.
