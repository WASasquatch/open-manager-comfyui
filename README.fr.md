<div align="center">

<img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/open-manager-banner.png" alt="Open Manager pour ComfyUI">

# Open Manager pour ComfyUI

**Un gestionnaire pour tout l’espace de travail ComfyUI, pas seulement pour ses nœuds.**<br>
Packs, modèles, téléchargements, mémoire, sorties et vos propres fichiers · rien d’ajouté à votre graphe · rien d’installé au chargement

![Open Manager](https://img.shields.io/badge/Open-Manager-yellow) ![ComfyUI](https://img.shields.io/badge/ComfyUI-Custom_Node-blue) [![PyPI](https://img.shields.io/pypi/v/comfyui-open-manager?label=PyPI&color=yellow)](https://pypi.org/project/comfyui-open-manager/) ![License](https://img.shields.io/badge/License-MIT-green) [![Security: SkillsLLM](https://skillsllm.com/security-check/badge.svg?owner=WASasquatch&repo=open-manager-comfyui)](https://skillsllm.com/security-check/np9Y21IG35Fk) [![Discord](https://img.shields.io/badge/Discord-Open_Nodes-5865F2?logo=discord&logoColor=white)](https://discord.gg/y7FRDaNNun) [![Donate](https://img.shields.io/badge/Donate-PayPal-blue.svg)](https://paypal.me/ThompsonJordan?country.x=US&locale.x=en_US)

[English](README.md) · **Français** · [Español](README.es.md) · [日本語](README.ja.md) · [中文](README.zh.md)

<a id="join-open-nodes-on-discord-for-help-release-news-and-node-development"></a>
### Rejoignez [Open Nodes sur Discord](https://discord.gg/y7FRDaNNun) pour l’aide, les nouvelles versions et le développement de nœuds.

**[Installation](#install)** · **[Contenu](#whats-inside)** · **[Packs](docs/fr/PACKS.md)** · **[Configuration](docs/fr/CONFIG.md)** · **[Correctifs de confort](docs/fr/QOL-PATCHES.md)** · **[Pour les auteurs de packs](docs/fr/PACK-AUTHORS.md)** · **[Vast.ai](VASTAI.fr.md)**

<a href="https://youtu.be/swET9-F8gXs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-tour.jpg" width="800" alt="Open Manager pour ComfyUI : une visite rapide, sur YouTube"></a>

</div>

---

<table>
<tr>
<td width="50%"><a href="docs/fr/PACKS.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/packs.jpg" alt="Découverte de nœuds : chaque pack, examiné avant tout"></a></td>
<td width="50%"><a href="docs/fr/PACKS.md#workflows-and-packs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/audit.jpg" alt="Node Audit : ce qu’utilisent vos workflows"></a></td>
</tr>
<tr>
<td><a href="docs/fr/MODELS.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/models.jpg" alt="Modèles : chaque modèle, sur chaque disque"></a></td>
<td><a href="docs/fr/MONITOR.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/memory.jpg" alt="Moniteur de ressources : la mémoire en un coup d’œil"></a></td>
</tr>
<tr>
<td><a href="docs/fr/DESKTOP.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/desktop.jpg" alt="Mode bureau : un bureau dans ComfyUI"></a></td>
<td><a href="docs/fr/OM-NODES.md"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/readme/omnodes.jpg" alt="OM Nodes : Nodes 2.0 à la taille classique"></a></td>
</tr>
</table>

<table>
<tr>
<td width="33%"><a href="https://youtu.be/W7xUrkimnPs"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-install.jpg" alt="Tutoriel d’installation de packs, sur YouTube"></a><br><sub><b>Vidéo :</b> installer des packs</sub></td>
<td width="33%"><a href="https://youtu.be/KkJso4RbeNw"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-desktop.jpg" alt="Tutoriel du Mode bureau, sur YouTube"></a><br><sub><b>Vidéo :</b> Mode bureau</sub></td>
<td width="33%"><a href="https://youtu.be/LCK0tPYyV8s"><img src="https://raw.githubusercontent.com/WASasquatch/open-manager-comfyui/main/docs/video-programs.jpg" alt="Tutoriel des programmes, sur YouTube"></a><br><sub><b>Vidéo :</b> programmes</sub></td>
</tr>
</table>

---

<div align="center">

<a id="whats-inside"></a>
## Contenu

<table>
<tr>
<td width="50%" valign="top">

**📦 Packs**<br>
Le Comfy Registry et vos propres dépôts GitHub. Chaque version, toute branche, tout tag ou commit, et chaque dossier `custom_nodes` que vous utilisez.<br>
<sub>[Packs](docs/fr/PACKS.md)</sub>

</td>
<td width="50%" valign="top">

**🔍 Examiner une installation avant qu’elle ne s’exécute**<br>
Signalements, changements de dépendances, nouveaux nœuds et adéquation au matériel, ainsi que les binaires, pickles et wheels qu’elle contient.<br>
<sub>[Avant d’installer](docs/fr/PACKS.md#before-you-install)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🧱 Des dépendances qui laissent ComfyUI fonctionner**<br>
Torch ne vient jamais d’un pack. Les paquets qu’utilisent ComfyUI et les autres packs restent tels quels. Groupes optionnels sur demande.<br>
<sub>[Dépendances](docs/fr/PACKS.md#requirements)</sub>

</td>
<td valign="top">

**🧭 Lacunes des workflows et Node Audit**<br>
Nœuds manquants, noms en double, échecs d’importation avec leurs tracebacks, et les packs qu’aucun workflow enregistré n’utilise.<br>
<sub>[Workflows et packs](docs/fr/PACKS.md#workflows-and-packs)</sub>

</td>
</tr>
<tr>
<td valign="top">

**⬇️ Gestionnaire de téléchargements**<br>
Récupère les modèles dont un workflow a besoin. Reprend, vérifie, choisit le disque.<br>
<sub>Activé · [docs/DOWNLOADS.md](docs/fr/DOWNLOADS.md)</sub>

</td>
<td valign="top">

**🗂️ Bibliothèque de modèles**<br>
Chaque dossier de modèles enregistré : doublons, fichiers non référencés, stockage, et une liste de modèles à récupérer.<br>
<sub>Activé · [docs/MODELS.md](docs/fr/MODELS.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**📈 Moniteur de ressources**<br>
CPU, RAM, VRAM, charge GPU, puissance et températures dans la barre de contrôle de ComfyUI, avec un panneau Mémoire derrière.<br>
<sub>Bande désactivée, bouton Mémoire activé · [docs/MONITOR.md](docs/fr/MONITOR.md)</sub>

</td>
<td valign="top">

**🖥️ Mode bureau**<br>
Fichiers, notes, sorties et programmes dans un onglet à part, servis par le propre serveur de ComfyUI.<br>
<sub>Désactivé · [docs/DESKTOP.md](docs/fr/DESKTOP.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🔲 OM Nodes**<br>
Nodes 2.0 aux tailles et à la disposition des nœuds classiques, activé depuis le menu ComfyUI.<br>
<sub>Désactivé · [docs/OM-NODES.md](docs/fr/OM-NODES.md)</sub>

</td>
<td valign="top">

**🩹 Correctifs de confort**<br>
Corrections et ajouts à l’interface propre de ComfyUI, chacun avec son propre interrupteur. Un correctif se retire dès que ComfyUI corrige le problème.<br>
<sub>[docs/QOL-PATCHES.md](docs/fr/QOL-PATCHES.md)</sub>

</td>
</tr>
<tr>
<td valign="top">

**🪢 Liens et colliers de serrage**<br>
Dix styles de liens, des conduits d’énergie à la corde, des tracés circuit imprimé et physique, des liens attachés en rubans, et des nœuds Get/Set changés en liens.<br>
<sub>[docs/LINKS.md](docs/fr/LINKS.md)</sub>

</td>
<td valign="top">

**🎨 Thèmes**<br>
En-têtes en dégradé, icônes de titre, arrière-plans et images derrière le corps des nœuds. Les packs les fournissent.<br>
<sub>[docs/THEMES.md](docs/fr/THEMES.md)</sub>

</td>
</tr>
</table>

---

<a id="why-open-manager"></a>
## Pourquoi Open Manager

<table>
<tr>
<td width="50%" valign="top">

<a id="-nothing-in-your-graph"></a>
### 🪶 Rien dans votre graphe
Aucun nœud ajouté, rien d’installé ni de compilé au chargement. La bande du moniteur et le Mode bureau démarrent désactivés.

</td>
<td width="50%" valign="top">

<a id="-locked-down-for-hosting"></a>
### 🛡️ Verrouillé pour l’hébergement
Un interrupteur chacun ferme les installations, GitHub, les téléchargements et les redémarrages. Le Mode bureau et l’explorateur de fichiers restent masqués tant que la machine ne les ouvre pas.
[docs/CONFIG.md](docs/fr/CONFIG.md#server-switches)

</td>
</tr>
<tr>
<td valign="top">

<a id="-keys-stay-in-the-environment"></a>
### 🔑 Les clés restent dans l’environnement
Les clés d’accès sont lues dans les variables d’environnement, jamais enregistrées. **Access keys** (clés d’accès) indique quelle variable définit chacune.
[docs/CONFIG.md](docs/fr/CONFIG.md#access-keys)

</td>
<td valign="top">

<a id="-built-for-remote-comfyui"></a>
### ☁️ Conçu pour un ComfyUI distant
Le Mode bureau tourne sur le propre serveur de ComfyUI : pas de second port, pas de seconde connexion. Un template Vast.ai l’a activé.
[VASTAI.md](VASTAI.fr.md)

</td>
</tr>
<tr>
<td valign="top">

<a id="-every-manager-link-one-place"></a>
### 🔁 Chaque lien de gestionnaire, un seul endroit
**Extensions**, les liens de nœuds manquants de ComfyUI et ses boutons **Installer** passent tous par Open Manager.
[docs/INSTALL.md](docs/fr/INSTALL.md#where-it-opens)

</td>
<td valign="top">

<a id="-packs-speak-to-their-users"></a>
### 🧩 Les packs s’adressent à leurs utilisateurs
Une table `[tool.open_manager]` dans `pyproject.toml` ajoute des capacités, des notes de version, des thèmes, des workflows et une galerie à la page d’un pack.
[docs/PACK-AUTHORS.md](docs/fr/PACK-AUTHORS.md)

</td>
</tr>
</table>

---

<a id="install"></a>
## Installation

</div>

**Windows portable**, dans le dossier `ComfyUI_windows_portable` :

```bat
python_embeded\python.exe -m pip uninstall -y comfyui-manager
python_embeded\python.exe -m pip install comfyui-open-manager
```

Ajoutez ensuite `--enable-manager` à la fin de la ligne de démarrage dans `run_nvidia_gpu.bat` :

```bat
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
```

**venv, conda ou une installation manuelle**, avec l’environnement de ComfyUI activé :

```sh
python -m pip uninstall -y comfyui-manager
python -m pip install comfyui-open-manager
python main.py --enable-manager
```

**Comme nœud personnalisé**, à côté de ComfyUI-Manager :

```sh
cd ComfyUI/custom_nodes
git clone https://github.com/WASasquatch/open-manager-comfyui.git
```

**Sur un GPU loué** : le template [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager) sur Vast.ai, ou [sa version CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013) pour un pilote CUDA 13.2. [VASTAI.md](VASTAI.fr.md)

<div align="center">

Vérifications au démarrage, uv, mises à jour et journaux : **[docs/INSTALL.md](docs/fr/INSTALL.md)**.<br>
Interrupteurs, fichiers de lancement et clés d’accès : **[docs/CONFIG.md](docs/fr/CONFIG.md)**.<br>
Anglais, français, espagnol, japonais et chinois : **[docs/LANGUAGES.md](docs/fr/LANGUAGES.md)**.

<sub>**Open Manager** n’est affilié ni à ComfyUI-Manager ni au Comfy Registry.</sub>

---

**[Discord](https://discord.gg/y7FRDaNNun)** · **[Faire un don](https://paypal.me/ThompsonJordan?country.x=US&locale.x=en_US)** · **[Licence : MIT](LICENSE)**

<a href="https://github.com/WASasquatch/open-manager-comfyui/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=WASasquatch/open-manager-comfyui" />
</a>

<sub>Le logo GitHub affiché sur les liens vers github.com est `mark-github` d’[Octicons](https://github.com/primer/octicons), sous licence MIT, Copyright (c) GitHub Inc. Il n’est utilisé que pour les liens qui mènent à GitHub.</sub>

</div>
