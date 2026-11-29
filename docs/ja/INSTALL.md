[English](../INSTALL.md) · [Français](../fr/INSTALL.md) · [Español](../es/INSTALL.md) · **日本語** · [中文](../zh/INSTALL.md)

# Open Manager のインストール

自分のマシンでの2つの方法と、Open Manager が導入済みの[Vast.ai で GPU を借りるためのテンプレート](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager)があります。カスタムノード以外の方法では、ComfyUI の**拡張機能**ボタンが使えます：ComfyUI は、起動時にどのカスタムノードよりも先に、自身の Python にマネージャーパッケージを見つけると、このボタンを表示します。

| | マネージャーとして | カスタムノードとして | [Vast.ai で](#on-vastai) |
| --- | --- | --- | --- |
| インストール方法 | ComfyUI が動く Python に pip で | `custom_nodes` に `git clone`、または ComfyUI-Manager や Comfy Registry から | 不要：テンプレートのイメージに含まれている |
| 開く場所 | **拡張機能**と、サイドバーの **Discovery** タブ | サイドバーの **Discovery** タブ | **拡張機能**と、サイドバーの **Discovery** タブ |
| ComfyUI-Manager | 置き換えられる。`custom_nodes` 内の `ComfyUI-Manager` フォルダーはスキップされる | そのまま | 削除され、入らないようにされる |
| 起動フラグ | `--enable-manager` | なし | イメージが設定 |

<a id="as-the-manager"></a>
## マネージャーとして

**Windows ポータブル版。** `python_embeded` と `run_nvidia_gpu.bat` がある `ComfyUI_windows_portable` フォルダーで、次を実行します：

```bat
python_embeded\python.exe -m pip uninstall -y comfyui-manager
python_embeded\python.exe -m pip install comfyui-open-manager
```

次に `run_nvidia_gpu.bat`（または `run_cpu.bat`）をテキストエディターで開き、`.\python_embeded\python.exe -s ComfyUI\main.py` で始まる行の末尾、既にあるフラグの後に `--enable-manager` を追加します：

```bat
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
```

保存し、そのファイルで ComfyUI を起動します。スイッチとキーを含む起動ファイル全体の例は[起動ファイル](CONFIG.md#launch-files)にあります。

**venv、conda、または手動インストール。** ComfyUI が動く環境を有効にした状態で：

```sh
python -m pip uninstall -y comfyui-manager
python -m pip install comfyui-open-manager
python main.py --enable-manager
```

uv では、`uv pip uninstall comfyui-manager` と `uv pip install comfyui-open-manager` です。その後、パックの依存関係も uv でインストールされます。

**確認。** 起動時にコンソールに `[Open Manager] enabled in place of ComfyUI-Manager` と表示され、**拡張機能**で Open Manager が開きます。

| 状況 | 対処 |
| --- | --- |
| コンソールに `the comfyui-manager package must be installed first` と表示される | インストール先が別の Python でした。そのメッセージが示す正確な `python.exe` のパスで再度実行してください。メッセージが提案する `manager_requirements.txt` のコマンドは実行しないでください：それは代わりに公式の ComfyUI-Manager をインストールします |
| pip が `Requirement already satisfied` と答え、そのメッセージが消えない | インストールコマンドに `--force-reinstall --no-deps` を追加してください |
| 公式のマネージャーが開く | 両方のパッケージが `comfyui_manager` を持っており、公式のものが再度インストールされました。ポータブル版では Open Manager が引き続き読み込まれます。それ以外では公式のものをアンインストールし、Open Manager を再度インストールしてください |
| 以前のインストールの Open Manager フォルダーが `custom_nodes` に残っている | 1つのコピーだけが動くよう、それを削除してください |

<a id="as-a-custom-node"></a>
## カスタムノードとして

```sh
cd ComfyUI/custom_nodes
git clone https://github.com/WASasquatch/open-manager-comfyui.git
```

ComfyUI を再起動し、サイドバーの **Discovery** タブを開きます。コンソールに `routes registered below /open_manager/v1/api` と表示されます。

<a id="on-vastai"></a>
## Vast.ai で

レンタル GPU 上の ComfyUI 向けです。このテンプレートは、Open Manager をマネージャーとし、デスクトップモード、ファイルブラウザー、リソースモニターをオンにした Vast 自身の ComfyUI イメージを実行します。インストールもコマンドラインも不要です：

1. Vast.ai で [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager)
   テンプレートを開きます。CUDA 13.2 ドライバーのマシンでは
   [ComfyUI with Open Manager CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013)
   を開きます。
2. GPU とディスクサイズを選び、レンタルします。
3. インスタンスの **Open** をクリックし、次に **ComfyUI** をクリックします。

Open Manager は、ComfyUI の起動のたびに最新のリリースへ自身を更新します。キー、スイッチ、ボリュームなど：[VASTAI.md](../../VASTAI.ja.md)。

<a id="updating-and-logs"></a>
## 更新とログ

| | |
| --- | --- |
| マネージャーとして | `python -m pip install --upgrade comfyui-open-manager`。ポータブル版では `python` の代わりに `python_embeded\python.exe` |
| カスタムノードとして | そのフォルダーで `git pull` |
| Open Manager から | **Open Manager Settings**（Open Manager の設定）がこのコピーを GitHub 上の `pyproject.toml` と比較し、更新して再起動します：マネージャーとしてなら pip、クローンなら `git pull`、それ以外のカスタムノードなら GitHub のアーカイブで、展開が終わってから差し替えます。インストールと GitHub がオンのままである必要があります |
| ログ | `--enable-manager` は `user/comfyui.log` に書き込み、`comfyui.prev.log` と `comfyui.prev2.log` にローテーションします。`OPEN_MANAGER_NO_LOG=1` にすると何もしません |

<a id="where-it-opens"></a>
## 開く場所

| インターフェース | 入口 |
|---|---|
| 現行 | サイドバーのタブ |
| レガシーメニュー（`Settings -> Comfy -> Use new menu -> Disabled`、設定 → Comfy → 新しいメニューを使用 → 無効） | そのメニューの **Open Manager** ボタン |
| マネージャーを置き換える場合 | 上部メニューの**拡張機能**ボタンも |

**拡張機能**は ComfyUI に従います：モダンなインターフェースではパネル、`--enable-manager-legacy-ui` ではクラシックの行き先メニューです。これは*拡張機能ボタンで開くもの*で変更できます。どちらもすべての行き先を含み、サイドバーのタブには影響しません。

不足しているノードのパネルにあるものなど、ComfyUI 自身のマネージャーリンクも同じ場所を開きます。*ComfyUI のカスタムノードマネージャを使用*をオンにすると、それらと**拡張機能**が ComfyUI のカスタムノードマネージャを開くようになります。そこから始めたインストールも、すべて Open Manager が実行します。不足しているノードに対して ComfyUI が表示する**インストール**ボタンも、どちらの設定でも同様です。
