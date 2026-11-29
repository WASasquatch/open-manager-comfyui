[English](VASTAI.md) · [Français](VASTAI.fr.md) · [Español](VASTAI.es.md) · **日本語** · [中文](VASTAI.zh.md)

# Vast.ai での Open Manager

[Vast.ai](https://vast.ai) 向けの ComfyUI イメージで、マネージャーとして Open Manager を搭載しています。Vast 自身の ComfyUI イメージ `vastai/comfy` に、3 つの変更を加えたものです：

| | Vast の ComfyUI イメージ | このイメージ |
|---|---|---|
| マネージャー | ComfyUI-Manager | Open Manager。PyPI から入り、ComfyUI の起動ごとに最新リリースへ更新されます |
| ComfyUI-Manager | インストール済み | 削除され、再び入らないようになっています：[ComfyUI-Manager の締め出し](#keeping-comfyui-manager-out) を参照 |
| Open Manager の追加機能 | | オン：デスクトップモード、書き込み可能なファイルブラウザー、リソースモニターストリップ、モデル一覧からの Hugging Face リポジトリ全体 |

それ以外はすべて Vast のものです：Instance Portal、Jupyter、Syncthing、API ラッパー、プロビジョニングスクリプト、そして `/workspace/ComfyUI` の ComfyUI。

---

<a id="the-image"></a>
## イメージ

`ghcr.io/wasasquatch/open-manager-vastai`

| タグ | 内容 |
|---|---|
| `latest` | Vast がビルドした最新の ComfyUI リリース（CUDA 12.9 用）。CUDA 12 以降の任意の NVIDIA ドライバーで動作します |
| `latest-cuda-12.9` | 同上 |
| `latest-cuda-13.2` | 最新リリース（CUDA 13.2 用）。CUDA 13 ドライバー（580 以降）が必要です |
| `v0.44.0-cuda-12.9-py312` | 特定の ComfyUI リリース（ここでは 0.44.0）。Open Manager は ComfyUI の起動時に引き続き更新されます |
| `v0.44.0-cuda-12.9-py312-om0.7.0` | 同上で、ビルドに使った Open Manager を名前に含みます |

特定の ComfyUI が必要な場合を除き、`latest` を使ってください。他のリリースも、ビルドされ次第同じパターンに従います。

<a id="making-the-template"></a>
## テンプレートの作成

テンプレートは、Vast でマシンをレンタルするときに選ぶものです。CUDA 以外は同じ 2 つが公開されています：

| テンプレート | イメージ | レンタルできるマシン |
|---|---|---|
| [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager) | `latest` | CUDA 12.9 以降のドライバーを持つマシン |
| [ComfyUI with Open Manager CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013) | `latest-cuda-13.2` | CUDA 13.2 以降のドライバーを持つマシン |

どちらかを開いて [インスタンスの起動](#starting-an-instance) へ進んでください。自分で作るのは、変更したい場合だけです。

**簡単な方法。** [cloud.vast.ai/templates](https://cloud.vast.ai/templates) で Vast 自身の **ComfyUI** テンプレートを探し、その鉛筆アイコンをクリックします。それから：

1. 名前を変更し、**Image Path:Tag** を `ghcr.io/wasasquatch/open-manager-vastai:latest`、または `ghcr.io/wasasquatch/open-manager-vastai:latest-cuda-13.2` に設定します。
2. **Extra Filters** で `arm64` を削除します：このイメージは x86 マシン専用です。Vast のテンプレートは CUDA 13.2 ドライバーを要求します：`latest-cuda-13.2` ではそのままにし、`latest` では `13.2` を `12.9` に変更して、より多くのマシンを対象にします。
3. **Container disk size** を Vast の 32 GB から 100 GB に増やします：ディスクはインスタンスの作成後に変更できず、動画モデルは大きいためです。
4. **Create** で保存すると、**My Templates** に入ります。

それ以外はすべて Vast の設定のままです。[`vastai/README.md`](vastai/README.md) はテンプレートの **ReadMe** タブ用に書かれています。

**空のテンプレートから。** 同じページの **+ New** を押し、それから：

| 項目 | 値 |
|---|---|
| Image Path:Tag | `ghcr.io/wasasquatch/open-manager-vastai:latest`、または `:latest-cuda-13.2` |
| Launch mode | **Jupyter-python notebook + SSH** |
| On-start Script | `entrypoint.sh` |
| Extra Filters | `cpu_arch=amd64 compute_cap>=750 cuda_max_good>=12.9`。`latest-cuda-13.2` では `cuda_max_good>=13.2` |
| Ports | `1111`、`8080`、`8188`、`8288`、`8384` |
| Disk Space | 100 GB。インスタンスの作成後は変更できず、動画モデルとそのテキストエンコーダーで 30 GB 以上になります |

環境変数（1 行に 1 つ）：

| 変数 | 値 |
|---|---|
| `COMFYUI_ARGS` | `--disable-auto-launch --disable-xformers --port 18188 --enable-cors-header --enable-manager` |
| `PORTAL_CONFIG` | `localhost:1111:11111:/:Instance Portal\|localhost:8188:18188:/:ComfyUI\|localhost:8288:18288:/docs:API Wrapper\|localhost:8080:18080:/:Jupyter\|localhost:8080:8080:/terminals/1:Jupyter Terminal\|localhost:8384:18384:/:Syncthing` |
| `COMFYUI_API_BASE` | `http://localhost:18188` |
| `OPEN_BUTTON_PORT` | `1111` |
| `OPEN_BUTTON_TOKEN` | `1` |
| `JUPYTER_DIR` | `/` |
| `DATA_DIRECTORY` | `/workspace/` |

`PORTAL_CONFIG` は 1 行で、項目の間に `|` を置き、その前後に空白を入れません。`COMFYUI_ARGS` に `--enable-manager` がない場合は起動時に追加されるため、それを省いたテンプレートでも Open Manager が動作します。

On-start Script が ComfyUI を起動します：Jupyter と SSH の起動モードでは Vast がイメージ自身の起動コマンドを置き換えるため、`entrypoint.sh` がそれを再び実行します。

**共有。** **Public** として保存したテンプレートは、Vast のテンプレート検索に表示されます。非公開のものでも、リンクを送った相手なら誰でも使えます。共有するテンプレートにはキーを入れないでください：[キー](#keys) を参照。

<a id="starting-an-instance"></a>
## インスタンスの起動

1. テンプレートを選び、次にマシンを選びます。8 GB 以上の NVIDIA カードなら ComfyUI は動作します。どれだけ必要かは、読み込むものによります。
2. ディスクサイズを設定し、**Rent** を押します。
3. インスタンスに **Open** が表示されたら、クリックします。それが Instance Portal です。その **ComfyUI** ボタンで ComfyUI が開きます。

初回起動ではイメージをダウンロードし、ComfyUI を `/workspace` にコピーするため、数分かかります。初回起動時にパックやモデルをインストールするには、Vast 自身のテンプレートと同様に、`PROVISIONING_SCRIPT` にスクリプトのアドレスを設定します。ComfyUI はその完了後に起動します。

ComfyUI では：

| | 場所 |
|---|---|
| Open Manager | 上部メニューの **拡張機能**、またはサイドバーの **Discovery** タブ |
| デスクトップモード | ワークフロータブの左にあるアイコンのタブ。アドレスの末尾に `#desktop` を付けると直接開きます |
| ファイル | デスクトップとそのスタートメニューにある **Folders**（フォルダー）と **Documents**（ドキュメント）。名前の変更、移動、コピー、削除、新しいフォルダー、テキストファイルと画像の保存がすべて使えます |
| リソースモニター | CPU、RAM、VRAM、温度を ComfyUI のコントロールバーに表示します。クリックするとメモリパネルが開きます |

ガイド：[デスクトップモード](docs/ja/DESKTOP.md)、[ダウンロードマネージャー](docs/ja/DOWNLOADS.md)、[モデルライブラリ](docs/ja/MODELS.md)、[リソースモニター](docs/ja/MONITOR.md)。

<a id="keys"></a>
## キー

キーはテンプレートではなく、Vast アカウントに設定してください：[cloud.vast.ai/account](https://cloud.vast.ai/account/) の **Environment Variables** セクションです。テンプレートにかかわらず、レンタルするすべてのインスタンスに設定され、共有するテンプレートにキーが含まれることはありません。

| 用途 | 変数 |
|---|---|
| ゲート付きおよび非公開の Hugging Face モデル | `HF_TOKEN` |
| スター付けと、GitHub のより高いレート制限 | `GITHUB_TOKEN` |
| インストールのスキャン | `VIRUS_TOTAL_KEY` |

Open Manager メニューの **Access keys** で、どれが設定されているかを確認できます。それぞれが受け付ける他の名前は [構成ガイド](docs/ja/CONFIG.md#access-keys) にあります。

<a id="changing-a-switch"></a>
## スイッチの変更

イメージは次のスイッチを設定しており、Open Manager は ComfyUI の起動時にそれらを読み込みます：

| 変数 | 値 | 効果 |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP` | `1` | デスクトップモードをオンにできます |
| `OPEN_MANAGER_ENABLE_FILES` | `1` | ファイルブラウザーをオンにできます |
| `OPEN_MANAGER_FILE_WRITES` | `1` | ファイルブラウザーでファイルを変更でき、メディアアセットで出力を削除できます |
| `OPEN_MANAGER_REPO_DOWNLOADS` | `1` | モデル一覧の Hugging Face リポジトリ全体を、設定ファイルも含めてダウンロードします |

[構成ガイド](docs/ja/CONFIG.md#server-switches) にある他のスイッチは、すべてデフォルトのままです。変更するには：

| 対象 | 方法 |
|---|---|
| テンプレートから作るすべての新しいインスタンス | テンプレートに変数を追加します |
| 使用中のインスタンス | `/workspace/.env` に `OPEN_MANAGER_FILE_WRITES=0` のような行を追加し、Jupyter のターミナルで `supervisorctl restart comfyui` を実行します |

Civitai など、さらに多くのホストからモデルを取得するには、`OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com` を設定します。ダウンロードのルールは [DOWNLOADS.md](docs/ja/DOWNLOADS.md#environment) にあります。

デスクトップモード、ファイルブラウザー、タスクバー、モニターストリップは、**設定 → Open Manager** にある設定でもあります。イメージは新規インストールでこれらをオンにします。オフにするにはそこで切り替えてください。

<a id="restarts-updates-and-logs"></a>
## 再起動、更新、ログ

| | |
|---|---|
| 再起動 | Open Manager の再起動ボタンは他の環境と同じように動作し、Jupyter のターミナルでの `supervisorctl restart comfyui` も同様です |
| Open Manager の更新 | 起動するたびに、PyPI に新しい Open Manager があればインストールし、ログにその旨を記録します。PyPI に接続できない場合、ComfyUI は手元のバージョンで起動します |
| ComfyUI の更新 | より新しいタグから作った新しいインスタンスで更新されます。ボリューム上では、既にある ComfyUI が実行されます |
| ログ | Instance Portal のログページ、`supervisorctl tail -f comfyui`、または `/workspace/ComfyUI/user/comfyui.log` |

<a id="volumes"></a>
## ボリューム

`/workspace/ComfyUI` が既にある場合を除き、インスタンスの初回起動時に ComfyUI が `/workspace` にコピーされます。Vast 自身のテンプレートで作ったものなど、既に ComfyUI を含むボリュームでは、その ComfyUI がそのまま実行されます：

| | |
|---|---|
| その `custom_nodes/ComfyUI-Manager` | 読み込み時にスキップされます。削除してもかまいません |
| デスクトップモード、ファイルブラウザー、タスクバー、モニターストリップ | **設定 → Open Manager** でオンにするまでオフです。上記のスイッチは既に開いています |

<a id="keeping-comfyui-manager-out"></a>
## ComfyUI-Manager の締め出し

| 再び入り込む経路 | 防ぐもの |
|---|---|
| ComfyUI の `manager_requirements.txt` の求めに応じて、pip または uv が `comfyui-manager` をインストールする | `PIP_CONSTRAINT` と `UV_CONSTRAINT` が `/opt/open-manager/constraints.txt` を指しており、このファイルはそのどのバージョンも許可しません。インストールは失敗し、`comfyui-manager<0` と表示されます |
| 制約を解除するなどして、それでもインストールされた | 起動するたびにアンインストールし、Open Manager を再インストールします |
| `custom_nodes` 内の `ComfyUI-Manager` フォルダー | 読み込み時にスキップされます。ログには `Blocked by policy` と出ます |
| `--enable-manager` のないテンプレート | 起動時に追加されます |

要件に `comfyui-manager` を挙げているパックは、同じ理由で要件のインストールに失敗します。ComfyUI-Manager そのものを使うには、Vast 自身の ComfyUI テンプレートを使ってください。

<a id="security"></a>
## セキュリティ

Instance Portal が開く ComfyUI のアドレスには、インスタンスのアクセストークンが含まれています。それを持つ人は誰でもあなたと同じことができ、このイメージでは、ファイルの削除、パックのインストール、ComfyUI の再起動もそこに含まれます。マシンを任せられる相手にだけ送ってください。

---

<a id="building-the-image"></a>
## イメージのビルド

メンテナー向けです。ファイルは [`vastai/`](vastai/) にあります：

| ファイル | 役割 |
|---|---|
| `Dockerfile` | `vastai/comfy` に PyPI から Open Manager をインストールし、ComfyUI-Manager を削除し、ComfyUI が Open Manager をマネージャーとして起動することをビルド時に確認します |
| `open-manager/keep.py` | 各起動の前に実行されます：ComfyUI-Manager を削除し、Open Manager を修復または更新します |
| `open-manager/launch.sh` | ComfyUI の起動前に Vast の `comfyui.sh` から読み込まれます：`keep.py` を実行し、`--enable-manager` を追加し、Open Manager の再起動を supervisor に任せます |
| `open-manager/constraints.txt` | pip と uv の制約 |
| `comfy.settings.json` | 新規インストールの初期設定 |

[`.github/workflows/vastai_image.yml`](.github/workflows/vastai_image.yml) は、両方の CUDA バリアントを amd64 向けにビルドし、GitHub Container Registry にプッシュします。毎日、PyPI への公開のたびに、そして **Actions → Vast.ai image → Run workflow** から実行され、そこでは `v0.44.0` のような ComfyUI リリースを指定できます。公開済みの ComfyUI と Open Manager の組み合わせは、**rebuild** にチェックを入れない限りスキップされます。両バリアントには同じ Open Manager リリースが入ります：PyPI への公開後は、PyPI に掲載され次第、公開されたばかりのリリースが入り、イメージに他のバージョンが入った場合はビルドが失敗します。

最初のプッシュでは、パッケージが非公開で作成されます。パッケージの **Package settings → Change visibility** で一度公開に切り替えてください。そうしないと Vast がプルできません。

ローカルでのビルド：

```sh
docker build --build-arg BASE_IMAGE=vastai/comfy:v0.44.0-cuda-12.9-py312 -t open-manager-vastai vastai
```
