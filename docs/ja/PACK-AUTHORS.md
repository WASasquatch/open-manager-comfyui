[English](../PACK-AUTHORS.md) · [Français](../fr/PACK-AUTHORS.md) · [Español](../es/PACK-AUTHORS.md) · **日本語** · [中文](../zh/PACK-AUTHORS.md)

# パック作成者向け

`pyproject.toml` に `[tool.open_manager]` テーブルを宣言すると、Open Manager のすべてのユーザーに表示されます。どのフィールドも任意です。このテーブルのないパックには影響しません。

| フィールド | 得られるもの |
| --- | --- |
| `capabilities` | パックが行うことを、ページ上の専用パネルとして表示 |
| `release_note` | 変更履歴からの推測ではなく、あなた自身の言葉をバージョン一覧の上に表示 |
| `incompatible` | パッケージとバージョンを指定すると、ユーザーはインストール前に警告を受ける |
| `source` | GitHub を指定すると、パネルはレジストリのコピーよりもそれを推奨 |
| `themes` | グラデーション、アイコン、背景、ルーラー付きのカラーパレットを同梱 |
| `example_workflows` | サムネイル付きで、ページから読み込み可能 |
| `gallery` | リポジトリまたは他の場所のスクリーンショット |
| `docs`, `funding` | ページヘッダーのボタン |

```toml
[tool.open_manager]
incompatible = ["numpy>=2.0"]                   # declare known conflicts with other packages
source = "github"                               # prefer installing from the repository
branch = "main"                                 # named in the GitHub recommendation
docs = "https://example.com/docs"               # documentation URL
funding = "https://ko-fi.com/you"               # funding URL
release_note = "1.4.0 needs config regen."      # shown above the version list, 600 chars
capabilities = [                                # what your pack does, its own page panel
  "filesystem", "network", "subprocess",        #   from a fixed list, see below
]
example_workflows = ["workflows/*.json"]        # a path, a glob, or a directory
themes = ["themes/my-theme.json"]               # list themes to offer
gallery = [                                     # shown off on the pack page, up to 24, `png`,
                                                # `jpg`, `jpeg`, `gif`, `webp`, `avif`, and
                                                # `mp4`, `webm`, `mov`, `m4v` for clips
  "docs/*.png",                                 #   a path or glob in your repository
  "https://cdn.example.com/after.webp",         #   or a file hosted anywhere
]
```

| 省略した場合 | 代わりに使われるもの |
| --- | --- |
| `example_workflows` | `workflows/`、`workflow/`、`examples/`、`example/`、`example_workflows/` |
| `docs`, `funding` | `[project.urls]` |
| インストール済みパックのフィールド | ディスク上のコピー、次にリポジトリ |

ワークフローのサムネイルは宣言しません。ワークフローの横にあり、そのワークフローにちなんだ名前の画像は、[ComfyUI のワークフローテンプレートの規約](https://docs.comfy.org/custom-nodes/workflow_templates)に従って自動的に対応付けられます：`workflows/hdr.json` は `workflows/hdr.webp`、`.png`、`.jpg`、`.jpeg`、`.gif` を拾い、`hdr-1.png` のような番号付きの変種も対象です。サムネイルのないワークフローは通常の行として表示されます。

<a id="optional-requirements"></a>
## 任意の依存関係

任意の依存関係にはフィールドは不要です。Open Manager は Python プロジェクトが既に使っているファイルからそれを読み込み、パックのインストール後に各グループを、1つずつまたはまとめて提案し、ページの *Optional*（任意）タブからも再び提案します。グループを選ぶと、パックのインストールと同様に、何かをインストールする前に何が変わるかが表示され、`requirements.txt` と同じルールでインストールされます：インストールポリシー、ComfyUI を守るために保留されるパッケージ、ユーザーによる置き換えです。更新によってユーザーが選んだグループが不足した場合は、チェックを付けた状態で再び提案されます。`requirements.txt` は引き続き基本のインストールです。

| 宣言の方法 | グループ名 |
| --- | --- |
| `requirements/<group>.txt` | ファイル名 |
| `requirements.txt` の横の `requirements-<group>.txt` または `requirements_<group>.txt` | `requirements` の後の部分 |
| `pyproject.toml` の `[project.optional-dependencies]` | extra の名前 |

| | |
| --- | --- |
| 説明 | ファイルの冒頭のコメントの最初の段落、または extra の名前の横のコメント |
| パッケージの注記 | pip が読むのと同じ、パッケージの後のコメント |
| グループ内の `-r` 行 | パックの中にとどまる限りたどられる |
| 同じ名前のファイルと extra | ファイルがグループになり、ファイルの冒頭にコメントがなければ extra のコメントを使う |
| 提案されないもの | `requirements.txt` が含めるファイル、他のグループが含めるファイル、`dev`、`test`、`docs`、`lint` などと、`base`、`common`、`core` など |
| 集約 | `-r` 行だけのファイル、または `all` によくあるように他のグループだけからなるグループは提案されない：*All*（すべて）がそれを含む |

```toml
[project.optional-dependencies]
llm = ["llama-index-core>=0.14", "httpx"]   # the LLM nodes
pdf = ["xhtml2pdf"]                         # .pdf on Save DOC
all = ["my-pack[llm,pdf]"]                  # covered by All, not offered
```

```text
# requirements/llm.txt
# The LLM nodes, on llama-index.
llama-index-core>=0.14   # documents, indexes and chat
httpx                    # the web tools agents call
```

<a id="capabilities"></a>
## 機能の宣言

パックが行うことを、2つのパックが同じように自分を説明できるよう、決まった語で示すあなた自身の申告です。

`filesystem` `network` `subprocess` `binaries` `environment` `dynamic_code` `packages`
`models` `credentials` `telemetry` `compilation` `hardware`

| | |
|---|---|
| リストにないもの | 拒否され、ページ上で認識できないものとして示される |
| 大文字小文字とハイフン | 許容される。`Dynamic-Code` は `dynamic_code` として解決される |
| 何も宣言しない | パネルなし |
| 代わりにならないもの | 実際に中身を読むアーカイブの検査 |

<a id="themes"></a>
## テーマ

ComfyUI のカラーパレットに、任意の `extras` ブロックを加えたものです：ノードのカテゴリまたはクラスごとのグラデーションまたは単色のヘッダー、タイトルアイコン、ノード本体の背後の画像、半透明の本体、グラフ背景、影の色、選択時のグロー、リンクスタイル。OM Nodes では、トークン、名前付きパーツ、スコープ付き CSS でノードのあらゆる部分のスタイルを変更できます。パックが同梱します。インストール済みのパックのテーマはテーマピッカーに追加され、パックページからも追加できます。

```toml
[tool.open_manager]
themes = ["themes/my-theme/my-theme.json"]
```

完全なリファレンスは [THEMES.md](THEMES.md) にあります。例は [`open_manager/themes/`](https://github.com/WASasquatch/open-manager-comfyui/tree/main/open_manager/themes/) にあります。
