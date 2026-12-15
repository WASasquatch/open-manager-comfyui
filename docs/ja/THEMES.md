[English](../THEMES.md) · [Français](../fr/THEMES.md) · [Español](../es/THEMES.md) · **日本語** · [中文](../zh/THEMES.md)

# テーマリファレンス

テーマは、オプションの `extras` ブロックを持つ ComfyUI のカラーパレットです。ComfyUI は `colors` を読み、`extras` を無視します。Open Manager は両方を読みます。[`open_manager/themes/`](../../open_manager/themes/) にある 6 つのうち 1 つをコピーし、ID を変更してください。

テーマはパックの `pyproject.toml` で宣言します。インストール済みのパックのテーマは、ComfyUI の読み込み時にテーマピッカーへ追加されます。パックページにも Add ボタンとともに表示されます。

```toml
[tool.open_manager]
themes = ["themes/my-theme/my-theme.json"]
```

サブディレクトリも使えます。テーマが追加されるのは一度だけです。ピッカーから削除したテーマは、Add を押すまで削除されたままです。追加済みのテーマは読み込み時にインストール済みのパックから再読み込みされるため、`version` を上げればコピーが更新されます。

---

<a id="file"></a>
## ファイル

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

標準の ComfyUI パレットです。Open Manager も読むキー：

| キー | グループ | 用途 |
| --- | --- | --- |
| `NODE_DEFAULT_COLOR` | `litegraph_base` | ヘッダーのフォールバック、Nodes 2.0 のヘッダートークン |
| `NODE_DEFAULT_BGCOLOR` | `litegraph_base` | 本体の塗り、本体のウォッシュ、Nodes 2.0 の本体トークン |
| `NODE_TITLE_COLOR` | `litegraph_base` | タイトルの文字色、一部のパックが描画する実行時間バッジ |
| `CLEAR_BACKGROUND_COLOR` | `litegraph_base` | キャンバスの色、背景のスクリム |
| `BACKGROUND_IMAGE` | `litegraph_base` | ドットグリッド |

**ライトパレット：** ComfyUI は、描画するすべてのノードの色の HSL 明度に 50 を加えます。`color` の値は、意図より約 50 ポイント暗く指定してください。グラデーションの `stops` は **持ち上げられません**：最終的な値で指定してください。

**インターフェースの色：** フロントエンド 1.58 以降、パレットは `colors` に `theme` グループを持つことができ、ComfyUI 自身のパネル、ダイアログ、ボタン、入力欄に色を付けます。キーは `background`、`foreground`、`card`、`popover`、`primary`、`secondary`、`muted`、`muted-foreground`、`accent`、`destructive`、`border`、`input`、`ring`、`node`、`node-foreground`、`node-header`、`node-border`、`warning`、`shadow-color` です。省略したものは、パレットの残りから導出されます。`secondary` は `NODE_DEFAULT_COLOR` から導出されます。Open Manager の *カスタムパレットのボタンを読みやすく保つ* は、テーマが指定しない限り、それを `comfy-menu-bg` の濃淡に置き換えます。古いフロントエンドはこのグループを無視します。

```jsonc
"colors": {
  "theme": { "primary": "#e35d12", "secondary": "#22182c", "border": "#45305a" }
}
```

---

<a id="extras"></a>
## extras

すべてのフィールドは省略可能です。不明なキーは破棄され、数値は範囲チェックされ、動くリンクスタイル以外は何もアニメーションしません。動くリンクスタイルは、ユーザーの *リンクのアニメーション* に従います。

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
### フィールド

| フィールド | 型 | 受け付ける値 | デフォルト |
| --- | --- | --- | --- |
| `shape.radius` | 数値 | 0～120 | ComfyUI の値 |
| `shape.titleHeight` | 数値 | 0～120 | ComfyUI の値 |
| `shape.slotHeight` | 数値 | 0～120 | ComfyUI の値 |
| `links.mode` | 文字列 | `straight`、`linear`、`spline` | ユーザーのリンクレンダーモード |
| `links.border` | 真偽値 | | ComfyUI の値 |
| `links.style` | 文字列 | `solid`、`energy`、`dashes`、`chain`、`rust`、`pipes`、`cord`、`rope`、`beads`、`arc` | `solid`。ユーザーの *リンクスタイル* が *テーマに従う* の間に使われます |
| `shadow` | 色 | 任意の CSS カラー、または `none` | ComfyUI の値 |
| `nodeOpacity` | 数値 | 0～1 | 1（不透明） |
| `categories` | オブジェクト | 色の文字列、またはルール | |
| `nodes` | オブジェクト | 色の文字列、またはルール | |
| `body` | ファセット | 下記参照、または `none` | |
| `icon` | ファセット | 下記参照、または `none` | |
| `canvas` | オブジェクト | 下記参照 | |
| `glow.selected` | 色 | 必須。ないとブロックが破棄されます | |
| `glow.blur` | 数値 | 0～40 | 12 |
| `glow.replaceShadow` | 真偽値 | true にすると、光っている間はドロップシャドウを消します | false |
| `monitor.bar` | 色 | 任意の CSS カラー | テーマのプライマリカラー。トップバーのリソースモニターのバー |
| `monitor.cpu`, `.ram`, `.vram`, `.load`, `.power` | 色 | 任意の CSS カラー | `monitor.bar` |
| `monitor.hot` | 色 | 任意の CSS カラー | 赤。90% 以上の `RAM` または `VRAM` のバー |
| `monitor.track` | 色 | 任意の CSS カラー | 入力欄の色。バーの空の部分 |

<a id="rules-in-categories-and-nodes"></a>
### `categories` と `nodes` のルール

値は、色の文字列か `{ color, gradient, shadow, body, icon }` のどちらかです。`nodes` のルールは `title` も受け付け、クラスの表示名を変更します（最大 60 文字）。

`gradient` は `{ angle, stops }` です。`angle` は度数で、任意の数値を 0～359 に折り返します。`stops` は `[offset, colour]` の 2～8 個の項目で、offset は 0～1、自動で並べ替えられます。使える stop が 2 つ未満の場合、グラデーションは破棄されます。

**カテゴリの照合** は、小文字化したカテゴリのフルパスに対して、長いものから順に行われるため、`was suite/image/masking` は `was suite/image` より優先されます。`model/` 以下のカテゴリは、その下のセグメントにも一致するため、`model/loaders` は `loaders` に一致します。

**優先順位：** ユーザーがノードに設定した色、次に `nodes` のルール、次に `categories` のルール、次にトップレベルの `extras`。各ファセットは独立して解決されるため、カテゴリが本体を、トップレベルがアイコンを提供することもできます。

<a id="facets-for-body-and-icon"></a>
### `body` と `icon` のファセット

| フィールド | スロット | 受け付ける値 |
| --- | --- | --- |
| `image` | 両方 | 「画像」を参照 |
| `fit` | body | `tile` または `cover` |
| `opacity` | body | 0～1 |
| `blend` | body | `source-over`、`multiply`、`screen`、`overlay`、`soft-light` |
| `glyph` | icon | 1 文字または 2 文字 |
| `color` | icon | グリフの色のみ（画像には適用されません） |
| `size` | icon | 4～64 |
| `node_class_prefix` | icon | 文字列または配列（最大 8） |

ファセットは、そのルールで機能をオフにする文字列 `"none"` にすることも、`{ "image": ... }` の省略形として画像の文字列だけにすることもできます。

`node_class_prefix` は、ノードのクラス名の先頭に、大文字と小文字を区別せずに一致します。**末尾の空白は意味を持ちます：** `"Image "` は `Image Blank` に一致し `ImageScale` には一致しませんが、`"Image"` は両方に一致します。パックの所有ではなくクラス名に一致するため、他のパックも使うプレフィックスは、そのパックのノードにも一致します。自分のクラスが共有する最も狭いプレフィックスを使ってください。

<a id="canvas"></a>
### canvas

| フィールド | 受け付ける値 | デフォルト |
| --- | --- | --- |
| `image` | 「画像」を参照 | |
| `fit` | `cover` または `tile` | `cover` |
| `position` | `center`、`top`、`bottom`、`left`、`right`、`top left`、`top right`、`bottom left`、`bottom right` | `center` |
| `opacity` | 0～1。キャンバスの色に向けて暗くします | 1 |
| `grid` | `false` でルーラーを隠し、画像の参照でルーラーを置き換えます | パレットの `BACKGROUND_IMAGE` |
| `tileAlpha` | `flat` でズームに伴うグリッドのフェードを止めます | フェードする |

背景はキャンバス要素に設定されるため、ブラウザーが合成し、グラフの再描画に余分なコストはかかりません。`CLEAR_BACKGROUND_COLOR` はテーマが有効な間は置き換えられ、その後元に戻されます。

**背景とルーラーは別々のレイヤーで、一緒に機能します。** 背景はキャンバスの背後にあり、ルーラーはその上にタイル状に並べられます。`grid` は画像を受け付けるため、自分のルーラーをファイルとして配布できます。`BACKGROUND_IMAGE` はインラインのデータ URI しか保持できないため、これはできません。

---

<a id="images"></a>
## 画像

ファイルを指定します。2 つのスキームがファイルに解決されます：

| スキーム | 読み込み元 |
| --- | --- |
| `pack:name.png`、`pack:sub/dir/name.png` | インストール済みのパックのディレクトリ |
| `theme:name.png`、`theme:sub/dir/name.png` | `user/open_manager/themes/` |

`pack:` は、テーマが追加されたときに、その提供元のパックへ書き換えられます。ファイルを配布したくない場合は、`data:` URI も使えます。

| 制限 | 値 |
| --- | --- |
| パスのセグメント数 | 6 |
| セグメントに使える文字 | `A-Z a-z 0-9 . _ -` |
| 拡張子 | `png` `jpg` `jpeg` `webp` `gif` `svg` |
| ファイルサイズ | 1MB |
| テーマごとの異なる画像の数 | 8 |
| `data:` URI の予算 | 合計 192kB、body または canvas ごとに 96kB、icon ごとに 24kB |
| ピクセル | body または icon の画像は 2048。背景には制限がなく、ブラウザーが合成します |

アセットは `X-Content-Type-Options: nosniff` とサンドボックス化 CSP 付きで配信されます。画像は重複なしで数えられるため、60 のカテゴリで 1 つのファイルを指定しても、8 つのうち 1 つしか使いません。

---

<a id="users-can-turn-it-off"></a>
## ユーザー側でのオフ

**設定 > Open Manager > テーマ** で：

| 設定 | 効果 |
| --- | --- |
| ノード本体の背後のテーマ画像 | オフにすると、本体のアートを描画しません |
| ノード背景画像の強さ | 指定した `body.opacity` に乗算します |
| ノードタイトルのテーマアイコン | オフにすると、通常の点に戻ります |
| 選択時のグロー | オフにすると、ComfyUI のアウトラインに戻ります |
| テーマのグラフ背景 | オフにすると、パレットのキャンバス色とドットグリッドに戻ります |
| ノード本体の不透明度 | 不透明度そのもの（絶対値）。1 は不透明です |
| テーマのノード本体の不透明度を使用 | デフォルトはオフ。オンにすると、1 のときは `nodeOpacity` に従います |

オンの状態を前提にデザインしてください。これらはいずれも、ファイルに書き込みません。

---

<a id="nodes-20"></a>
## Nodes 2.0

- `shape.radius` と `shape.titleHeight` は無視されます。`shape.slotHeight` は引き続き適用されます。[OM Nodes](OM-NODES.md) も `shape.radius` を使います。
- アイコンは、折りたたみボタンとタイトルの間に置かれます。画像アイコンは最大 16 ピクセルで描画されます。

---

<a id="om-nodes"></a>
## OM Nodes

[OM Nodes](OM-NODES.md) は、クラシックノードと同じように、パレットから色とサイズを取ります。`extras.om` は、トークンからノードのあらゆる部分まで、さらにスタイルを変更します。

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

`categories` または `nodes` のルールは、一致するノードに対して `om.tokens` を受け付けます（`header` と `body` を除くすべてのトークン）。これらは、ルール自身の `color` と `body` で色を付けてください。`nodes` のルールはカテゴリより優先され、長いカテゴリは短いカテゴリより優先されます。

<a id="tokens"></a>
### トークン

各トークンは CSS 変数 `--omn-<name>` で、CSS 内で使えます。長さは数値で、単位はピクセルです。

| トークン | 受け付ける値 | デフォルト |
| --- | --- | --- |
| `node-radius` | 0～24 | `ROUND_RADIUS`、または `shape.radius` |
| `widget-radius` | 0～20 | ウィジェットの高さの半分 |
| `widget-height` | 14～40 | `NODE_WIDGET_HEIGHT` |
| `widget-gap` | 0～12 | 4 |
| `widget-inset` | 0～40 | 15（各ウィジェットの横の余白） |
| `widget-pad` | 8～40 | 20（ラベルのインセット、および − と + の幅） |
| `slot-height` | 14～40 | `NODE_SLOT_HEIGHT` |
| `title-size` | 8～28 | `NODE_TEXT_SIZE` |
| `text-size` | 8～20 | `NODE_SUBTEXT_SIZE` |
| `title-weight` | 100～900、`normal`、`bold` | 400 |
| `font` | フォントファミリーのリスト | `NODE_FONT` |
| `dot-size` | 4～16 | 8 |
| `thumb-size` | 16～96 | 32（表示中の画像の下のサムネイル） |
| `outline-width` | 0～6 | 2（選択時のアウトライン） |
| `outline-gap` | 0～8 | 2 |
| `shadow-x`、`shadow-y` | -20～20 | 2 |
| `shadow-blur` | 0～40 | 3 |
| `shadow-color` | 色 | `DEFAULT_SHADOW_COLOR` |
| `title-ink` | 色 | `NODE_TITLE_COLOR` |
| `title-ink-selected` | 色 | `NODE_SELECTED_TITLE_COLOR` |
| `slot-ink` | 色 | `NODE_TEXT_COLOR` |
| `box` | 色 | タイトルの色（折りたたみの矢印用） |
| `header` | 色 | `NODE_DEFAULT_COLOR` |
| `body` | 色 | `NODE_DEFAULT_BGCOLOR` |
| `widget-bg` | 色 | `WIDGET_BGCOLOR` |
| `widget-bg-hover` | 色 | `widget-bg` を明るくしたもの |
| `widget-outline` | 色 | `WIDGET_OUTLINE_COLOR` |
| `widget-outline-advanced` | 色 | `WIDGET_ADVANCED_OUTLINE_COLOR` |
| `widget-label` | 色 | `WIDGET_SECONDARY_TEXT_COLOR` |
| `widget-value` | 色 | `WIDGET_TEXT_COLOR` |
| `widget-disabled` | 色 | `WIDGET_DISABLED_TEXT_COLOR` |
| `accent` | 色 | ComfyUI のプライマリカラー（フォーカスと塗り用） |
| `selection` | 色 | `NODE_BOX_OUTLINE_COLOR` |
| `running` | 色 | `#0f0`（実行中のアウトライン） |
| `progress` | 色 | `green`（本体上部のバー） |
| `progress-height` | 1～8 | 3 |
| `drop` | 色 | `dodgerblue`（ドラッグしたファイルをドロップできるノード） |
| `error` | 色 | `NODE_ERROR_COLOUR` |

タイトルバーの高さは常に `NODE_TITLE_HEIGHT` なので、リンクと保存された位置は LiteGraph が置く場所にとどまります。

<a id="named-images"></a>
### 名前付き画像

`images` は、最大 8 つの画像に名前を付けます。他のテーマ画像と同様に読み込まれ、同じ制限に対して数えられます。それぞれが、`url(...)` を保持する `--omn-image-<name>` になります。名前は小文字の英字、数字、ハイフンで、英字で始まります。

<a id="css"></a>
### CSS

`css` は文字列、または順に連結される文字列のリストです。ノードの部分は `%` で指定します：

| 部分 | 対象 |
| --- | --- |
| `%node` | ノード全体 |
| `%selected`、`%running`、`%collapsed`、`%bypassed`、`%muted`、`%errored` | その状態にあるノード全体 |
| `%frame` | ノードの背景と形状 |
| `%header`、`%title`、`%collapse` | タイトルバー、その文字、折りたたみの矢印 |
| `%body` | タイトルバーの下のすべて |
| `%slot`、`%input`、`%output` | スロットの行 |
| `%slot-label`、`%dot` | スロットの名前とその点 |
| `%widgets`、`%widget` | ウィジェット領域、ウィジェットの 1 行 |
| `%field`、`%label`、`%value` | ラベル付きのウィジェット、その名前、そのコントロール |
| `%stepper` | − と + のボタン |
| `%textarea` | テキストボックス |
| `%badges` | タイトルの上のノード ID とソースのバッジ |
| `%tabs` | 詳細入力、サブグラフに入る、エラーのアイコン |
| `%outline` | 選択時と実行中のアウトライン |
| `%resize` | 角のハンドル |
| `%thumbs`、`%thumb` | 表示中の画像の下のサムネイル帯、サムネイル 1 つ。表示中の画像のサムネイルは `aria-current='true'` を持ちます |
| `%image-nav` | 表示中の画像の前と次の矢印、`data-om-nav='prev'` と `'next'` |

すべてのノードは、クラスを示す `data-om-type` と、カテゴリのパスを示す `data-om-category` を持つため、`%node[data-om-type='KSampler']` や `%node[data-om-category^='loaders']` でノードごとに選択できます。

| ルール | |
| --- | --- |
| 範囲 | 各セレクターは部分で始まる必要があります。ルールはノード内でのみ、OM Nodes がオンでテーマが有効な間だけ適用されます |
| 画像 | `url()` は拒否されます。`var(--omn-image-<name>)` を使ってください |
| 拒否 | `@import`、`@font-face`、`@keyframes`、`animation`、`transition`、`position: fixed` と `sticky` |
| 許可 | ルールを囲む `@media` と `@supports`、`:hover`、`:focus-within`、`:has()`、`!important` |
| サイズ | 48,000 文字、600 ルール |

これらのいずれかに違反するセレクターや宣言は破棄され、残りは読み込まれます。すべてのルールは画面上のすべてのノードに対して照合されます：各セレクターは、`*` やタグ単体ではなく、部分またはクラスで終えてください。

---

<a id="guarantees"></a>
## 保証

| | |
| --- | --- |
| 何も保存されない | ヘッダー、タイトル、文字の色は描画のために適用され、その後元に戻されるため、保存されるワークフローに入ることはありません |
| スコープ | `extras` はテーマが有効な間だけ適用され、ユーザーが別のテーマに切り替えるとジオメトリは元に戻されます |
| 設定に触れない | テーマが `Comfy.LinkRenderMode` やノードの不透明度を書き込むことはありません |
| 制限付き | 不明なキーは破棄、数値は範囲チェック、動くリンクスタイル以外のアニメーションなし |
| 設定不要 | 色、グラデーション、`shape`、リンクの描画、`shadow`、`tileAlpha` は、テーマが有効な間はいつでも適用されます。`links.style` は、*リンクスタイル* が *テーマに従う* の間に適用されます |
