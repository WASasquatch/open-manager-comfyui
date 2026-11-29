[English](../DOWNLOADS.md) · [Français](../fr/DOWNLOADS.md) · [Español](../es/DOWNLOADS.md) · **日本語** · [中文](../zh/DOWNLOADS.md)

# ダウンロードマネージャー

ワークフローに必要なモデルを、貼り付けた URL から、またはワークフロー自体から取得します。

![ダウンロードマネージャー](../download-manager.png)

[![パックのインストールのチュートリアル（YouTube）](../video-install.jpg)](https://youtu.be/W7xUrkimnPs)

ワークフロータブバー右端の **Downloads** ボタン、Open Manager メニュー、またはコマンドパレットから開きます。

<a id="what-it-does"></a>
## できること

- **URL から追加**：リンクを貼り付けると、何かを取得する前に、そこから名前、フォルダー、アカウントを読み取ります。
- **ワークフローから追加**：ワークフローが宣言するモデルを、サブグラフ内のものも含めて一覧表示し、ローダーノードが公式テンプレートから取るサンプルメディアも一覧表示します。既にディスク上にあるファイルは薄く表示されますが、壊れたものを置き換えられるよう選択はできます。
- **テンプレートのメディア**：`temp` に保存され、temp は ComfyUI の再起動時に空になり、ノードは `name [temp]` を指します。**Quality of Life パッチ**の*テンプレートのメディアを input に保持*をオンにすると `input` に保存されます。
- **再開**：転送は最初からやり直さずに止まったところから続き、再起動後も残ります。
- **検証**：すべてのダウンロードは届くそばからハッシュ計算され、ホストまたはワークフローが宣言したハッシュと照合されます。
- **保存先の選択**：フォルダーに複数の登録済みパスがある場合は、どれにするかを選べます。
- **空き容量の確認**：何かをキューに入れる前に、各ファイルのサイズをホストで調べ、そのドライブに既にキューされている分に加えます。合計が収まらない場合は、それでもキューに入れるか確認されます。

<a id="tabs"></a>
## タブ

| | 内容 |
|---|---|
| Transfers › Downloading（転送 › ダウンロード中） | キュー内と転送中のもの |
| Transfers › Suspended（転送 › 中断） | 一時停止、失敗、キャンセルしたもので、すべて再開可能 |
| Transfers › Finished（転送 › 完了） | 完了した転送 |
| Downloaded › On Disk（ダウンロード済み › ディスク上） | ファイルがまだある |
| Downloaded › Archive（ダウンロード済み › アーカイブ） | 以前ダウンロードし、その後削除したもので、1クリックで再取得できる |

すべてのタブは、中身があるかどうかにかかわらず常に表示されます。

<a id="what-it-supports"></a>
## 対応しているもの

<a id="out-of-the-box"></a>
### 標準で対応

**ホスト。** Hugging Face と GitHub、およびそれぞれがデータをリダイレクトするストレージホストです。すべての経由先が確認されるため、この範囲から外れるリダイレクトがあるとダウンロードは終了します。

```
huggingface.co            github.com
hf.co                     raw.githubusercontent.com
cdn-lfs.huggingface.co    objects.githubusercontent.com
cdn-lfs-us-1.huggingface.co   release-assets.githubusercontent.com
cdn-lfs-eu-1.huggingface.co
transfer.xethub.hf.co
```

**モデル形式**。ComfyUI の登録済みモデルフォルダーのいずれかに保存されます：

```
.safetensors   .sft   .gguf
```

**メディア形式**。グラフが読み込む場所である ComfyUI の `input` フォルダーに保存されます：

```
images   .png .jpg .jpeg .webp .gif .bmp .tif .tiff .avif
video    .mp4 .webm .mov .mkv .m4v .avi
audio    .mp3 .wav .flac .ogg .oga .opus .m4a .aac
```

**ゲート付きモデルと非公開モデル。** ComfyUI の起動前に `HF_TOKEN` を設定してください。トークンは huggingface.co/settings/tokens で取得できます。

```bat
set HF_TOKEN=hf_xxx
```

```sh
export HF_TOKEN=hf_xxx
```

送信先は `huggingface.co` と `hf.co` のみです。ダウンロードのリダイレクト先の CDN には何も送られません。

**Hugging Face のページリンク。** `/blob/` リンクは `/resolve/` に書き換えられ、ページではなくファイルを取得します。

<a id="what-it-will-not-do-unless-you-say-so"></a>
### 指定しない限りしないこと

| デフォルトでは非対応 | 有効にする方法 | 引き受けるもの |
|---|---|---|
| その他のホスト | `OPEN_MANAGER_MODEL_HOSTS`。上のリストに追加します | そのホストが配信するもの |
| pickle ベースの重み：`.ckpt` `.pt` `.pth` `.bin` | `OPEN_MANAGER_MODEL_FORMATS`。モデルのリストを**置き換えます** | これらはモデルの読み込み時にコードを実行します |
| その他のメディアコンテナ | `OPEN_MANAGER_MEDIA_FORMATS`。メディアのリストを**置き換えます** | それを読み込むもの |
| モデルライブラリの Discover タブからの Hugging Face リポジトリ全体 | `OPEN_MANAGER_REPO_DOWNLOADS=1` | その `.json`、`.txt`、`.model` の設定ファイルとトークナイザーファイル。重みには引き続き許可された形式が必要で、コード、画像、その他は除外されます |

どちらの形式の変数も拡張ではなく置き換えるため、残しておく安全な形式も含めて、必要な形式をすべて指定してください。

<a id="what-it-will-not-do-at-all"></a>
### 一切しないこと

- **平文の http。** すべての経由先は https でなければならず、それを変える設定はありません。
- **`.svg`。** スクリプトを含められるドキュメントであり、画像形式ではありません。
- **動画プラットフォーム。** ページからメディアを抽出する機能はありません。URL はファイルを指していなければなりません。
- **入力したパス。** ダウンロードは ComfyUI が登録するフォルダーに、単純なファイル名で保存されます。単純なサブフォルダーに保存されるのは、ComfyUI-Manager のモデルリストがそれを指定する場合のみです。URL と保存する名前の両方が確認されるため、許可されたリンクを任意の拡張子で書き込むことはできません。

アカウントからの最初のダウンロードの前に、アカウントごとに一度確認されます。この回答はパックの信頼とは別に保持されます。

<a id="settings"></a>
## 設定

**Open Manager → ダウンロード**にあります。

| 設定 | デフォルト | 動作 |
|---|---|---|
| ダウンロードマネージャーのボタンを表示 | オン | Downloads ボタン。オフにすると、パネルは Open Manager メニューまたはコマンドパレットから開きます。 |
| 新しいダウンロードの保存先 | `default`（デフォルト） | `default` は ComfyUI 自身の最初のパスを使い、`extra_model_paths.yaml` の `is_default` に従います。`most-free`（空き最大）は登録済みのパスのうち最も空きの多いものを選びます。どちらの場合も、保存場所はダウンロード開始前に表示されます。 |
| 同時に並列でダウンロードするモデル数 | 2 | 並列の転送数で、1～8 に制限されます。 |
| ノードのメニューからモデル URL を追加・取得 | オン | ノードを右クリックして、そのノードが指定するモデルをダウンロードするか、URL を追加して、共有するグラフが重みの入手先を持つようにします。 |

関連する設定：

| 設定 | 場所 | 動作 |
|---|---|---|
| 信頼する作成者を記憶するか毎回確認するか | インターフェース | `author`（作成者ごと）はアカウントごとに一度確認し、`action`（操作ごと）は毎回確認します |
| ダウンロードマネージャーをウィンドウで表示 | ウィンドウ | オフにすると中央に開き、外側のクリックで閉じます |

<a id="environment"></a>
## 環境変数

起動時に一度だけ読み込まれるため、変更した後は ComfyUI を再起動する必要があります。

| 変数 | 効果 |
|---|---|
| `OPEN_MANAGER_MODEL_HOSTS` | 組み込みのリストに**加えて**許可するホスト。カンマ区切り。 |
| `OPEN_MANAGER_MODEL_FORMATS` | 安全な形式の**代わりに**許可するモデルの拡張子。 |
| `OPEN_MANAGER_MEDIA_FORMATS` | 組み込みの形式の**代わりに**許可するメディアの拡張子。 |
| `OPEN_MANAGER_REPO_DOWNLOADS` | `1` にすると、モデルリストが指定する Hugging Face リポジトリ全体を取得します。 |
| `HF_TOKEN` | Hugging Face のトークン。`HUGGING_FACE_HUB_TOKEN` と `OPEN_MANAGER_HF_TOKEN` も読み込みます。起動時ではなくリクエストごとに読み込まれます。 |


各リストは1つの値で、カンマ区切り、`=` の前後に空白を入れません。ホストは `https://` を付けない名前のみです。ComfyUI を起動するファイルの、それを実行する行より上に書きます。ファイル全体の例は[起動ファイル](CONFIG.md#launch-files)にあります。

```bat
set OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com
set OPEN_MANAGER_MODEL_FORMATS=.safetensors,.sft,.gguf,.ckpt
```

```sh
export OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com
export OPEN_MANAGER_MODEL_FORMATS=.safetensors,.sft,.gguf,.ckpt
```

<a id="related"></a>
## 関連

- [MODELS.md](MODELS.md)：既にディスク上にあるものと、2つあるもの。
- [MONITOR.md](MONITOR.md)：今メモリに読み込まれているもの。
- [DESKTOP.md](DESKTOP.md)：ファイル、メモ、出力、プログラムを専用タブで。
