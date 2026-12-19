<div align="center">

<img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/open-manager-banner.png" alt="Open Manager for ComfyUI">

# Open Manager for ComfyUI

**ノードだけでなく、ComfyUI のワークスペース全体のためのマネージャー。**<br>
パック、モデル、ダウンロード、メモリ、出力、自分のファイル · グラフには何も追加しない · 読み込み時には何もインストールしない

![Open Manager](https://img.shields.io/badge/Open-Manager-yellow) ![ComfyUI](https://img.shields.io/badge/ComfyUI-Custom_Node-blue) [![PyPI](https://img.shields.io/pypi/v/comfyui-open-manager?label=PyPI&color=yellow)](https://pypi.org/project/comfyui-open-manager/) ![License](https://img.shields.io/badge/License-MIT-green) [![Security: SkillsLLM](https://skillsllm.com/security-check/badge.svg?owner=WASasquatch&repo=open-manager-comfyui)](https://skillsllm.com/security-check/np9Y21IG35Fk) [![Discord](https://img.shields.io/badge/Discord-Open_Nodes-5865F2?logo=discord&logoColor=white)](https://discord.gg/y7FRDaNNun) [![Donate](https://img.shields.io/badge/Donate-PayPal-blue.svg)](https://paypal.me/ThompsonJordan?country.x=US&locale.x=en_US)

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · **日本語** · [中文](README.zh.md)

<a id="join-open-nodes-on-discord-for-help-release-news-and-node-development"></a>
### ヘルプ、リリース情報、ノード開発の話題は [Discord の Open Nodes](https://discord.gg/y7FRDaNNun) へどうぞ。

**[インストール](#install)** · **[主な機能](#whats-inside)** · **[パック](docs/ja/PACKS.md)** · **[構成](docs/ja/CONFIG.md)** · **[Quality of Life パッチ](docs/ja/QOL-PATCHES.md)** · **[パック作成者向け](docs/ja/PACK-AUTHORS.md)** · **[Vast.ai](VASTAI.ja.md)**

<a href="https://youtu.be/swET9-F8gXs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-tour.jpg" width="800" alt="Open Manager for ComfyUI：簡単なツアー（YouTube）"></a>

</div>

---

<table>
<tr>
<td width="50%"><a href="docs/ja/PACKS.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/packs.jpg" alt="Node Discovery：すべてのパックを、入れる前に読む"></a></td>
<td width="50%"><a href="docs/ja/PACKS.md#workflows-and-packs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/audit.jpg" alt="Node Audit：ワークフローが使っているもの"></a></td>
</tr>
<tr>
<td><a href="docs/ja/MODELS.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/models.jpg" alt="モデル：すべてのモデル、すべてのドライブ"></a></td>
<td><a href="docs/ja/MONITOR.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/memory.jpg" alt="リソースモニター：メモリをひと目で"></a></td>
</tr>
<tr>
<td><a href="docs/ja/DESKTOP.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/desktop.jpg" alt="デスクトップモード：ComfyUI の中のデスクトップ"></a></td>
<td><a href="docs/ja/OM-NODES.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/omnodes.jpg" alt="OM Nodes：クラシックサイズの Nodes 2.0"></a></td>
</tr>
</table>

<table>
<tr>
<td width="33%"><a href="https://youtu.be/W7xUrkimnPs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-install.jpg" alt="パックのインストールのチュートリアル（YouTube）"></a><br><sub><b>動画：</b>パックのインストール</sub></td>
<td width="33%"><a href="https://youtu.be/KkJso4RbeNw"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-desktop.jpg" alt="デスクトップモードのチュートリアル（YouTube）"></a><br><sub><b>動画：</b>デスクトップモード</sub></td>
<td width="33%"><a href="https://youtu.be/LCK0tPYyV8s"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-programs.jpg" alt="プログラムのチュートリアル（YouTube）"></a><br><sub><b>動画：</b>プログラム</sub></td>
</tr>
</table>

---

<div align="center">

<a id="whats-inside"></a>
## 主な機能

<table>
<tr>
<td width="50%" valign="top">

**📦 パック**<br>
Comfy Registry と自分の GitHub リポジトリ。すべてのバージョン、任意のブランチ、タグ、コミット、そして使っている各 `custom_nodes` フォルダー。<br>
<sub>[パック](docs/ja/PACKS.md)</sub>

</td>
<td width="50%" valign="top">

**🔍 実行前にインストールを読む**<br>
検出結果、依存関係の変更、新しいノード、ハードウェアとの適合、そして中に含まれるバイナリ、pickle、wheel。<br>
<sub>[インストールの前に](docs/ja/PACKS.md#before-you-install)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🧱 ComfyUI を動かし続ける要件管理**<br>
Torch はパックからはインストールされません。ComfyUI や他のパックが使うパッケージはそのまま保たれます。オプションのグループは必要なときに。<br>
<sub>[要件](docs/ja/PACKS.md#requirements)</sub>

</td>
<td valign="top">

**🧭 ワークフローの不足と Node Audit**<br>
不足しているノード、重複する名前、トレースバック付きのインポート失敗、保存済みワークフローのどれも使っていないパック。<br>
<sub>[ワークフローとパック](docs/ja/PACKS.md#workflows-and-packs)</sub>

</td>
</tr>
<tr>
<td valign="top">

**⬇️ ダウンロードマネージャー**<br>
ワークフローに必要なモデルを取得します。再開、検証、ドライブの選択も行います。<br>
<sub>オン · [docs/ja/DOWNLOADS.md](docs/ja/DOWNLOADS.md)</sub>

</td>
<td valign="top">

**🗂️ モデルライブラリ**<br>
登録されたすべてのモデルフォルダー：重複、参照されていないファイル、ストレージ、取得元となるモデル一覧。<br>
<sub>オン · [docs/ja/MODELS.md](docs/ja/MODELS.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**📈 リソースモニター**<br>
CPU、RAM、VRAM、GPU 負荷、電力、温度を ComfyUI のコントロールバーに表示し、その奥にメモリパネルがあります。<br>
<sub>ストリップはオフ、Memory ボタンはオン · [docs/ja/MONITOR.md](docs/ja/MONITOR.md)</sub>

</td>
<td valign="top">

**🖥️ デスクトップモード**<br>
ファイル、メモ、出力、プログラムを専用のタブに。ComfyUI 自身のサーバーで提供されます。<br>
<sub>オフ · [docs/ja/DESKTOP.md](docs/ja/DESKTOP.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🔲 OM Nodes**<br>
クラシックのノードサイズとレイアウトで表示する Nodes 2.0。ComfyUI のメニューから切り替えます。<br>
<sub>オフ · [docs/ja/OM-NODES.md](docs/ja/OM-NODES.md)</sub>

</td>
<td valign="top">

**🩹 Quality of Life パッチ**<br>
ComfyUI 自身のインターフェースへの修正と追加で、それぞれに個別のスイッチがあります。ComfyUI 側で修正されると、そのパッチは退きます。<br>
<sub>[docs/ja/QOL-PATCHES.md](docs/ja/QOL-PATCHES.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🪢 リンクと結束バンド**<br>
エネルギー導管からロープまでの 10 種類のリンクスタイル、回路基板と物理演算のパス、リボン状に結束したリンク、リンクに変換した Get/Set ノード。<br>
<sub>[docs/ja/LINKS.md](docs/ja/LINKS.md)</sub>

</td>
<td valign="top">

**🎨 テーマ**<br>
グラデーションのヘッダー、タイトルアイコン、背景、ノード本体の背後の画像。パックが配布します。<br>
<sub>[docs/ja/THEMES.md](docs/ja/THEMES.md)</sub>

</td>
</tr>
</table>

---

<a id="why-open-manager"></a>
## Open Manager を選ぶ理由

<table>
<tr>
<td width="50%" valign="top">

<a id="-nothing-in-your-graph"></a>
### 🪶 グラフには何も入れない
ノードを追加せず、読み込み時に何もインストールもビルドもしません。モニターストリップとデスクトップモードは最初はオフです。

</td>
<td width="50%" valign="top">

<a id="-locked-down-for-hosting"></a>
### 🛡️ ホスティング向けのロックダウン
インストール、GitHub、ダウンロード、再起動を、それぞれ 1 つのスイッチで閉じられます。デスクトップモードとファイルブラウザーは、マシン側で開放するまで隠れたままです。
[docs/ja/CONFIG.md](docs/ja/CONFIG.md#server-switches)

</td>
</tr>
<tr>
<td valign="top">

<a id="-keys-stay-in-the-environment"></a>
### 🔑 キーは環境変数に
アクセスキーは環境変数から読み込まれ、保存されることはありません。**Access keys** で、それぞれをどの変数が設定しているかを確認できます。
[docs/ja/CONFIG.md](docs/ja/CONFIG.md#access-keys)

</td>
<td valign="top">

<a id="-built-for-remote-comfyui"></a>
### ☁️ リモートの ComfyUI 向け
デスクトップモードは ComfyUI 自身のサーバー上で動作します：2 つ目のポートも、2 つ目のログインも不要です。Vast.ai のテンプレートではオンになっています。
[VASTAI.ja.md](VASTAI.ja.md)

</td>
</tr>
<tr>
<td valign="top">

<a id="-every-manager-link-one-place"></a>
### 🔁 マネージャーへのリンクをすべて 1 か所に
**拡張機能**、ComfyUI の不足ノードのリンク、その **インストール** ボタンは、すべて Open Manager を通ります。
[docs/ja/INSTALL.md](docs/ja/INSTALL.md#where-it-opens)

</td>
<td valign="top">

<a id="-packs-speak-to-their-users"></a>
### 🧩 パックからユーザーへ
`pyproject.toml` の `[tool.open_manager]` テーブルで、パックのページに機能、リリースノート、テーマ、ワークフロー、ギャラリーを追加できます。
[docs/ja/PACK-AUTHORS.md](docs/ja/PACK-AUTHORS.md)

</td>
</tr>
</table>

---

<a id="install"></a>
## インストール

</div>

**Windows ポータブル版**の場合、`ComfyUI_windows_portable` フォルダーで：

```bat
python_embeded\python.exe -m pip uninstall -y comfyui-manager
python_embeded\python.exe -m pip install comfyui-open-manager
```

次に、`run_nvidia_gpu.bat` の起動行の末尾に `--enable-manager` を追加します：

```bat
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
```

**venv、conda、手動インストール**の場合、ComfyUI の環境を有効にした状態で：

```sh
python -m pip uninstall -y comfyui-manager
python -m pip install comfyui-open-manager
python main.py --enable-manager
```

**カスタムノードとして**、ComfyUI-Manager と並べる場合：

```sh
cd ComfyUI/custom_nodes
git clone https://github.com/WASasquatch/open-manager-comfyui.git
```

**レンタル GPU では**：Vast.ai の [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager) テンプレート、または CUDA 13.2 ドライバー向けの [その CUDA 13 ビルド](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013)。[VASTAI.ja.md](VASTAI.ja.md)

<div align="center">

起動時のチェック、uv、更新、ログ：**[docs/ja/INSTALL.md](docs/ja/INSTALL.md)**。<br>
スイッチ、起動ファイル、アクセスキー：**[docs/ja/CONFIG.md](docs/ja/CONFIG.md)**。<br>
英語、フランス語、スペイン語、日本語、中国語：**[docs/ja/LANGUAGES.md](docs/ja/LANGUAGES.md)**。

<sub>**Open Manager** は ComfyUI-Manager および Comfy Registry とは提携していません。</sub>

---

**[Discord](https://discord.gg/y7FRDaNNun)** · **[寄付](https://paypal.me/ThompsonJordan?country.x=US&locale.x=en_US)** · **[ライセンス：MIT](LICENSE)**

<a href="https://github.com/WASasquatch/open-manager-comfyui/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=WASasquatch/open-manager-comfyui" />
</a>

<sub>github.com へのリンクに表示される GitHub マークは [Octicons](https://github.com/primer/octicons) の `mark-github` で、MIT ライセンス、Copyright (c) GitHub Inc. です。GitHub へ移動するリンクにのみ使用しています。</sub>

</div>
