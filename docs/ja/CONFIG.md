[English](../CONFIG.md) · [Français](../fr/CONFIG.md) · [Español](../es/CONFIG.md) · **日本語** · [中文](../zh/CONFIG.md)

# Open Manager の設定

| | |
| --- | --- |
| [設定](#settings) | ユーザーがインターフェースから変更するすべて |
| [サーバースイッチ](#server-switches) | マシンが許可するもの。ComfyUI の起動時に設定 |
| [起動ファイル](#launch-files) | スイッチとキーを書く場所 |
| [アクセスキー](#access-keys) | Hugging Face、GitHub、VirusTotal |
| [ネットワーク](#network) | Open Manager が接続するすべてのホスト |

<a id="settings"></a>
## 設定

`Settings -> Open Manager`（設定 → Open Manager）にあり、Open Manager メニュー、スタートメニュー、または `Open Manager: settings`（Open Manager: 設定）コマンドから開く **Open Manager Settings**（Open Manager の設定）にもあります。このウィンドウには Open Manager のすべての設定がセクションごとにまとめられ、概要も表示されます：バージョンと更新、システム、サーバースイッチ、各パッチの状態、どのアクセスキーが設定されているか。マネージャーとしてインストールした場合は、公式の ComfyUI-Manager のパッケージまたは `ComfyUI-Manager` フォルダーがまだ残っていれば、Open Manager を読み込むファイルは残したまま、それをアンインストールすることも提案します。

すべてのパネルは、移動可能なウィンドウとして、またはページの中央に開きます。それぞれ1つの設定で切り替えます。

| 機能 | デフォルト |
| --- | --- |
| [OM Nodes](OM-NODES.md) | オフ |
| [OM Groups](OM-NODES.md#om-groups) | オフ |
| [ダウンロードマネージャー](DOWNLOADS.md) | オン |
| [モデルライブラリ](MODELS.md) | オン |
| [リソースモニター](MONITOR.md) | ストリップはオフ、Memory ボタンはオン |
| [サイドバーに Nodes を表示](DESKTOP.md#programs) | オン |
| [サイドバーにワークフロー](DESKTOP.md#programs) | オン |
| [ワークフローが ComfyUI のワークフロータブに代わる](DESKTOP.md#programs) | オフ |
| [デスクトップモード](DESKTOP.md) | オフ。`OPEN_MANAGER_ENABLE_DESKTOP=1` が必要 |

レジストリのアドレスは `open_manager/registry.py` の `BASE_URL`、オフラインコピー用は `open_manager/catalog.py` の `BASE` です。どちらもミラーや非公開のインデックスを指すようにできます。

<a id="server-switches"></a>
## サーバースイッチ

ComfyUI の起動時に一度だけ読み込まれる環境変数です。`1` でスイッチがオンになります。`0`、または指定しないとデフォルトのままです。[起動ファイル](#launch-files)のように ComfyUI を起動するファイルで設定し、変更した後は再起動してください。

デフォルトでオンのものは `NO_` スイッチで閉じます：

| 変数 | `=1` | `=0` または未設定 |
|---|---|---|
| `OPEN_MANAGER_NO_INSTALL` | パックのインストールと削除ができない | パックのインストールと削除ができる |
| `OPEN_MANAGER_NO_GITHUB` | GitHub リポジトリの追加とインストールができない | できる |
| `OPEN_MANAGER_NO_DOWNLOADS` | モデルを取得できない | できる |
| `OPEN_MANAGER_NO_RESTART` | Open Manager が ComfyUI を再起動できない | できる |
| `OPEN_MANAGER_APPROVED_ONLY` | レジストリが有効としているバージョンのみインストールされる。GitHub リポジトリは不可 | フラグ付きのバージョンと GitHub リポジトリもインストールされる |

デフォルトでオフのものは、それぞれのスイッチで開きます：

| 変数 | `=1` | `=0` または未設定 |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP` | 設定でデスクトップモードをオンにできる | デスクトップモードは非表示 |
| `OPEN_MANAGER_ENABLE_FILES` | 設定でファイルブラウザーをオンにできる | ファイルブラウザーは非表示 |
| `OPEN_MANAGER_FILE_WRITES` | ファイルブラウザーでファイルの名前変更、移動、コピー、削除、フォルダーの作成、テキストファイルと画像の保存ができる。メディアアセットで出力ファイルを削除できる | ファイルブラウザーは読み取りのみ |
| `OPEN_MANAGER_ALLOW_BANNED` | 設定にかかわらず、レジストリが禁止したバージョンがインストールされる | 設定で決まる |
| `OPEN_MANAGER_REPO_DOWNLOADS` | ComfyUI-Manager のモデルリストにある Hugging Face リポジトリ全体が、設定ファイルも含めてダウンロードされる | 単一のモデルファイルのみダウンロードされる |

サーバーは、閉じたスイッチが管理するものを拒否し、その変数名を示します。デスクトップモードとファイルブラウザーは拒否されるのではなく非表示になり、マシンがそれらを開くまで、その設定は何もしません。

デスクトップモードは ComfyUI 自身のサーバーで提供されます：2つ目のポートも2つ目のログインもありません。Vast.ai では、[VASTAI.md](../../VASTAI.ja.md) にこれをオンにしたイメージがあります。

<a id="launch-files"></a>
<a id="inside-opennodes-ui"></a>
## OpenNodes UI の中では

OpenNodes UI は Open Manager を同梱した ComfyUI のフォークです。そこでは、最初からオンになっているものが増えます：

| | 通常の ComfyUI | OpenNodes UI |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP`、`OPEN_MANAGER_ENABLE_FILES`、`OPEN_MANAGER_FILE_WRITES` | `1` にするまでオフ | `0` にするまでオン |
| デスクトップモード、タスクバー、ファイルブラウザー | オフ | オン |
| [OM Nodes](OM-NODES.md) | オフ | オン |
| [OM Groups](OM-NODES.md#om-groups) | オフ | オン |

自分で変更した設定は、その選択が保たれます。

## 起動ファイル

各変数は、ComfyUI を起動するファイルの、それを実行する行より上に書きます。以下の例は、デスクトップモードとファイルブラウザーを開き、Hugging Face のキーを渡し、Open Manager をマネージャーとして ComfyUI を起動します。カスタムノードとして使う場合は `--enable-manager` を省きます。

**Windows ポータブル版。** `ComfyUI_windows_portable` フォルダー内の `run_nvidia_gpu.bat` です。`=` の前後に空白を入れません。

```bat
@echo off
cd /d "%~dp0"
set OPEN_MANAGER_ENABLE_DESKTOP=1
set OPEN_MANAGER_ENABLE_FILES=1
set HF_TOKEN=hf_xxx
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
pause
```

**Linux と macOS。** ComfyUI フォルダー内の `run.sh` です。`venv` は環境があるフォルダーです。`python` が既に ComfyUI のものであれば、その行は削除してください。

```sh
#!/usr/bin/env bash
cd "$(dirname "$0")"
source venv/bin/activate
export OPEN_MANAGER_ENABLE_DESKTOP=1
export OPEN_MANAGER_ENABLE_FILES=1
export HF_TOKEN=hf_xxx
python main.py --enable-manager
```

一度 `chmod +x run.sh` を実行し、その後は `./run.sh` で ComfyUI を起動します。

リストは1つの値で、カンマ区切りです：`set OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com`。リストの一覧は [DOWNLOADS.md](DOWNLOADS.md#environment) にあります。

<a id="access-keys"></a>
## アクセスキー

任意です。キーは環境変数からのみ読み込まれます。Open Manager メニューの **Access keys**（アクセスキー）に、どれが設定されているか、どの変数で設定されているかが表示されます。

| 用途 | 変数 | 取得先 |
|---|---|---|
| ゲート付きモデルと非公開モデル | `HF_TOKEN`、`HUGGING_FACE_HUB_TOKEN`、`OPEN_MANAGER_HF_TOKEN` | huggingface.co/settings/tokens |
| スター付け、より高いレート制限 | `GITHUB_TOKEN`、`GH_TOKEN`、`OPEN_MANAGER_GITHUB_TOKEN` | github.com/settings/tokens |
| インストールのスキャン | `VIRUS_TOTAL_KEY`、`VIRUSTOTAL_API_KEY`、`OPEN_MANAGER_VIRUSTOTAL_KEY` | virustotal.com/gui/my-apikey |

値はキーそのものです：ComfyUI を起動するファイルに、Windows では `set HF_TOKEN=hf_xxx`、Linux と macOS では `export HF_TOKEN=hf_xxx` と書きます。[起動ファイル](#launch-files)を参照してください。

GitHub トークンがあると、1時間あたり 60 回の匿名呼び出しが 5,000 回になります。トークンがなくても、パックページには README、ギャラリー、バージョンが表示されます。

スター付けには、スターの読み取りと変更ができる GitHub トークンが必要です：**Starring** アカウント権限を読み取りと書き込みに設定した fine-grained トークン、または `public_repo` を持つ classic トークンです。トークンがない場合、パックページにはスターの数のみが表示されます。

<a id="network"></a>
## ネットワーク

Open Manager は Comfy Registry をライブで読み込みます。接続先：

| ホスト | 接続するとき |
|---|---|
| `api.comfy.org` | 参照とインストール |
| `cdn.comfy.org` | インストールするレジストリのバージョンのダウンロード |
| `codeload.github.com` | インストールする GitHub リポジトリのダウンロード |
| `raw.githubusercontent.com` | ライセンス、README、画像 |
| `api.github.com` | パックの統計とギャラリー、ブランチ、タグとコミット、スター付け、ライセンスの照会 |
| `pypi.org` | Open Manager の新しいバージョンの確認 |
| `www.virustotal.com` | キーがある場合のインストールのスキャン |
| `huggingface.co`、`github.com` とそのダウンロードホスト | モデルのダウンロード。`OPEN_MANAGER_MODEL_HOSTS` で他を追加 |
| パックが指す場所 | パックのアイコン。絶対 URL で指定された README とギャラリーの画像（*パックの README とリポジトリのメタデータを読み込む*がオフの場合を除く） |
