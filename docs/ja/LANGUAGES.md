[English](../LANGUAGES.md) · [Français](../fr/LANGUAGES.md) · [Español](../es/LANGUAGES.md) · **日本語** · [中文](../zh/LANGUAGES.md)

# 言語

Open Manager は、ComfyUI の **設定 > Comfy > ロケール > 言語** に従います。英語、フランス語（`fr`）、スペイン語（`es`）、日本語（`ja`）、簡体字中国語（`zh`）を同梱しています。繁体字中国語（`zh-TW`）は簡体字のテーブルを使います。ComfyUI が提供するそれ以外の言語では、Open Manager は英語で表示されます。

| 部分 | 翻訳 |
| --- | --- |
| Open Manager の設定：名前、ツールチップ、選択肢、グループ見出し | あり |
| Quality of Life パッチの切り替え | あり |
| コマンドパレットとキーバインディングの Open Manager コマンド | あり |
| README とドキュメント | あり |
| ウィンドウ、パネル、プログラム | 進行中。現在は英語 |
| サーバーからのメッセージ | まだなし |

設定とコマンドは、言語に合わせて切り替わります。既に開いているウィンドウは、もう一度開くまで元の言語のままです。

<a id="translating"></a>
## 翻訳の方法

各言語は 1 つのファイル `open_manager/web/locales/<code>.json` です。フラットな JSON オブジェクトで、キーはソースに現れるとおりの英語テキスト、値はその翻訳です。

```json
{
  "Pack pages as windows": "Pages des packs en fenêtres",
  "Installed {when}.": "Installé le {when}.",
  "{count} packs": { "one": "{count} pack", "other": "{count} packs" }
}
```

- `{name}` のプレースホルダーはそのまま残し、同じ名前を保ちます。
- 数を含むものは、英語の複数形をキーにします。その値には、その言語が使う複数形ごとに 1 項目（`Intl.PluralRules` と同じく `one`、`few`、`many`、`other`）を持たせるか、複数形のない言語では 1 つの文字列にします。
- 製品名とパック名は英語のままにします：Open Manager、ComfyUI、OM Nodes、Nodes 2.0、Use Everywhere、GitHub。
- en ダッシュや em ダッシュは使いません。代わりにコロン、カンマ、括弧を使います。
- ファイルにないキーは英語で表示されます。

新しい言語を追加するには、ComfyUI がその言語に使うコードでファイルを追加し、そのコードを `open_manager/web/modules/i18n.mjs` の `LANGUAGES` に追加します。

README とドキュメントも翻訳されています（`README.<code>.md`、`VASTAI.<code>.md`、`docs/<code>/`）。英語のドキュメントを変更するときは、4 つの翻訳すべてに同じ変更を加えます。`node .github/scripts/check-docs-l10n.mjs` がこれを確認します。`.githooks/` の pre-commit フック（`git config core.hooksPath .githooks` で有効化）と Docs translations ワークフローは、翻訳を伴わずに英語のドキュメントを変更するコミットやプッシュを拒否します。

<a id="in-code"></a>
## コード内での使用

```js
import { t, tn, formatNumber, formatDate } from "./i18n.mjs";

el("button", "om-btn", t("Install"));
toast(t("Installed {name}.", { name: pack.title }));
note.textContent = tn(count, "{count} pack", "{count} packs");
since.title = t("Installed {when}.", { when: formatDate(when) });
```

`t()` には、テンプレートリテラルではなくプレーンな文字列を渡してください：キーはテーブルと一致する必要があり、その文字列はファイルのキーを収集する手がかりにもなります。
