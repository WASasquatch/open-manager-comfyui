[English](../INSTALL.md) · **Français** · [Español](../es/INSTALL.md) · [日本語](../ja/INSTALL.md) · [中文](../zh/INSTALL.md)

# Installer Open Manager

Deux façons sur votre propre machine, et un
[modèle pour louer un GPU sur Vast.ai](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager)
avec Open Manager déjà en place. Toutes sauf le nœud personnalisé vous donnent le bouton **Extensions** de ComfyUI : ComfyUI le dessine quand il trouve un paquet de gestionnaire dans
son propre Python au démarrage, avant le chargement de tout nœud personnalisé.

| | Comme gestionnaire | Comme nœud personnalisé | [Sur Vast.ai](#on-vastai) |
| --- | --- | --- | --- |
| Installé avec | pip, dans le Python sur lequel tourne ComfyUI | `git clone` dans `custom_nodes`, ou depuis ComfyUI-Manager ou le Comfy Registry | Rien : il est dans l’image du modèle |
| S’ouvre depuis | **Extensions**, et l’onglet de barre latérale **Discovery** (découverte) | L’onglet de barre latérale **Discovery** | **Extensions**, et l’onglet de barre latérale **Discovery** |
| ComfyUI-Manager | Remplacé. Un dossier `ComfyUI-Manager` dans `custom_nodes` est ignoré | Laissé tel quel | Supprimé, et tenu à l’écart |
| Option de lancement | `--enable-manager` | Aucune | Définie par l’image |

<a id="as-the-manager"></a>
## Comme gestionnaire

**Version portable Windows.** Dans le dossier `ComfyUI_windows_portable`, celui qui contient
`python_embeded` et `run_nvidia_gpu.bat`, lancez :

```bat
python_embeded\python.exe -m pip uninstall -y comfyui-manager
python_embeded\python.exe -m pip install comfyui-open-manager
```

Ouvrez ensuite `run_nvidia_gpu.bat` (ou `run_cpu.bat`) dans un éditeur de texte et ajoutez
`--enable-manager` à la fin de la ligne qui commence par
`.\python_embeded\python.exe -s ComfyUI\main.py`, après les options déjà présentes :

```bat
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
```

Enregistrez-le, et démarrez ComfyUI avec ce fichier. Un fichier de lancement complet, avec
interrupteurs et clés, se trouve sous [Fichiers de lancement](CONFIG.md#launch-files).

**venv, conda ou une installation manuelle.** Avec l’environnement dans lequel tourne ComfyUI
activé :

```sh
python -m pip uninstall -y comfyui-manager
python -m pip install comfyui-open-manager
python main.py --enable-manager
```

Avec uv, `uv pip uninstall comfyui-manager` et `uv pip install comfyui-open-manager`. Les
dépendances des packs s’installent alors aussi via uv.

**Vérification.** Au démarrage, la console affiche
`[Open Manager] enabled in place of ComfyUI-Manager`, et **Extensions** ouvre Open Manager.

| Si | Alors |
| --- | --- |
| La console indique `the comfyui-manager package must be installed first` | L’installation est allée dans un autre Python. Relancez-la avec le chemin exact de `python.exe` qu’affiche ce message. Ne lancez pas la commande `manager_requirements.txt` qu’il suggère : elle installe le ComfyUI-Manager officiel à la place |
| pip répond `Requirement already satisfied` et ce message reste | Ajoutez `--force-reinstall --no-deps` à la commande d’installation |
| Le gestionnaire officiel s’ouvre | Les deux paquets possèdent `comfyui_manager`, et il a été réinstallé. Sur une version portable, Open Manager se charge quand même ; ailleurs, désinstallez-le et réinstallez Open Manager |
| Un dossier Open Manager se trouve encore dans `custom_nodes` depuis une installation précédente | Supprimez-le, pour qu’une seule copie tourne |

<a id="as-a-custom-node"></a>
## Comme nœud personnalisé

```sh
cd ComfyUI/custom_nodes
git clone https://github.com/WASasquatch/open-manager-comfyui.git
```

Redémarrez ComfyUI et ouvrez l’onglet **Discovery** dans la barre latérale. La console affiche
`routes registered below /open_manager/v1/api`.

<a id="on-vastai"></a>
## Sur Vast.ai

Pour ComfyUI sur un GPU loué. Le modèle exécute l’image ComfyUI de Vast avec Open Manager comme
gestionnaire, et le Mode bureau, l’explorateur de fichiers et le moniteur de ressources activés.
Aucune installation et aucune ligne de commande :

1. Ouvrez le modèle [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager)
   sur Vast.ai, ou
   [ComfyUI with Open Manager CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013)
   pour les machines avec un pilote CUDA 13.2.
2. Choisissez un GPU et une taille de disque, et louez-le.
3. Cliquez sur **Open** sur l’instance, puis sur **ComfyUI**.

Open Manager se met à jour vers sa dernière version à chaque démarrage de ComfyUI. Clés,
interrupteurs, volumes et le reste : [VASTAI.md](../../VASTAI.fr.md).

<a id="updating-and-logs"></a>
## Mises à jour et journaux

| | |
| --- | --- |
| Comme gestionnaire | `python -m pip install --upgrade comfyui-open-manager`, avec `python_embeded\python.exe` à la place de `python` sur une version portable |
| Comme nœud personnalisé | `git pull` dans son dossier |
| Depuis Open Manager | **Open Manager Settings** (paramètres d’Open Manager) compare cette copie avec `pyproject.toml` sur GitHub, puis met à jour et redémarre : pip comme gestionnaire, `git pull` comme clone, l’archive GitHub comme tout autre nœud personnalisé, mise en place seulement une fois décompressée. Nécessite que les installations et GitHub restent autorisés |
| Journal | `--enable-manager` écrit `user/comfyui.log`, avec rotation vers `comfyui.prev.log` et `comfyui.prev2.log`. `OPEN_MANAGER_NO_LOG=1` le laisse tranquille |

<a id="where-it-opens"></a>
## Où il s’ouvre

| Interface | Accès |
|---|---|
| Actuelle | Un onglet de barre latérale |
| Menu hérité (`Settings -> Comfy -> Use new menu -> Disabled`, soit Paramètres -> Confort -> Utiliser le nouveau menu -> Désactivé) | Un bouton **Open Manager** dans ce menu |
| Là où il remplace le gestionnaire | Le bouton **Extensions** du menu supérieur en plus |

**Extensions** suit ComfyUI : le panneau sur l’interface moderne, le menu classique des destinations
sous `--enable-manager-legacy-ui`. Changez cela sous *Ce qu’ouvre le bouton Extensions*. Les deux
contiennent toutes les destinations, et l’onglet de barre latérale n’est pas concerné.

Les propres liens de gestionnaire de ComfyUI, comme ceux du panneau des nœuds manquants, ouvrent le
même endroit. Activez *Utiliser le Gestionnaire de nœuds personnalisés de ComfyUI* pour que ceux-ci,
et **Extensions**, ouvrent à la place le Gestionnaire de nœuds personnalisés de ComfyUI. Chaque
installation qu’il lance est toujours exécutée par Open Manager. De même pour les boutons
**Installer** que ComfyUI affiche pour les nœuds manquants, quel que soit le réglage.
