[English](VASTAI.md) · **Français** · [Español](VASTAI.es.md) · [日本語](VASTAI.ja.md) · [中文](VASTAI.zh.md)

# Open Manager sur Vast.ai

Une image ComfyUI pour [Vast.ai](https://vast.ai) avec Open Manager comme gestionnaire. C’est
l’image ComfyUI propre à Vast, `vastai/comfy`, avec trois changements :

| | Image ComfyUI de Vast | Cette image |
|---|---|---|
| Gestionnaire | ComfyUI-Manager | Open Manager, depuis PyPI, mis à jour vers sa dernière version à chaque démarrage de ComfyUI |
| ComfyUI-Manager | Installé | Retiré, et tenu à l’écart : voir [Tenir ComfyUI-Manager à l’écart](#keeping-comfyui-manager-out) |
| Les extras d’Open Manager | | Activés : Mode bureau, l’explorateur de fichiers avec écriture, la bande de surveillance des ressources, les dépôts Hugging Face entiers depuis la liste de modèles |

Tout le reste vient de Vast : l’Instance Portal, Jupyter, Syncthing, l’API wrapper, les scripts
de provisionnement, et ComfyUI dans `/workspace/ComfyUI`.

---

<a id="the-image"></a>
## L’image

`ghcr.io/wasasquatch/open-manager-vastai`

| Tag | Ce que c’est |
|---|---|
| `latest` | La dernière version de ComfyUI que Vast a construite, pour CUDA 12.9. Fonctionne avec tout pilote NVIDIA à partir de CUDA 12 |
| `latest-cuda-12.9` | La même |
| `latest-cuda-13.2` | La dernière version, pour CUDA 13.2. Nécessite un pilote CUDA 13, 580 ou plus récent |
| `v0.44.0-cuda-12.9-py312` | Une version précise de ComfyUI, ici 0.44.0. Open Manager se met toujours à jour au démarrage de ComfyUI |
| `v0.44.0-cuda-12.9-py312-om0.7.0` | La même, en nommant l’Open Manager avec lequel elle a été construite |

Utilisez `latest` sauf si vous voulez un ComfyUI particulier. Les autres versions suivent le même
schéma une fois construites.

<a id="making-the-template"></a>
## Créer le template

Un template est ce que vous choisissez sur Vast quand vous louez une machine. Deux sont publiés,
identiques hormis CUDA :

| Template | Image | Loue des machines avec |
|---|---|---|
| [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager) | `latest` | Un pilote pour CUDA 12.9 ou plus récent |
| [ComfyUI with Open Manager CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013) | `latest-cuda-13.2` | Un pilote pour CUDA 13.2 ou plus récent |

Ouvrez-en un et passez à [Démarrer une instance](#starting-an-instance). Ne créez le vôtre que
pour le modifier.

**Méthode rapide.** Sur [cloud.vast.ai/templates](https://cloud.vast.ai/templates), trouvez le
template **ComfyUI** propre à Vast et cliquez sur son icône de crayon. Ensuite :

1. Renommez-le, et réglez **Image Path:Tag** sur `ghcr.io/wasasquatch/open-manager-vastai:latest`,
   ou `ghcr.io/wasasquatch/open-manager-vastai:latest-cuda-13.2`.
2. Dans **Extra Filters**, retirez `arm64` : cette image est réservée aux machines x86. Le template
   de Vast demande un pilote CUDA 13.2 : gardez-le pour `latest-cuda-13.2`, et avec `latest`
   remplacez `13.2` par `12.9` pour autoriser plus de machines.
3. Faites passer **Container disk size** des 32 GB de Vast à 100 GB : le disque ne peut pas être
   modifié après la création d’une instance, et les modèles vidéo sont volumineux.
4. Enregistrez-le avec **Create**, ce qui le place dans **My Templates**.

Tout le reste reste tel que Vast l’a réglé. [`vastai/README.md`](vastai/README.md) est rédigé
pour l’onglet **ReadMe** du template.

**À partir d’un template vierge.** **+ New** sur la même page, puis :

| Champ | Valeur |
|---|---|
| Image Path:Tag | `ghcr.io/wasasquatch/open-manager-vastai:latest`, ou `:latest-cuda-13.2` |
| Launch mode | **Jupyter-python notebook + SSH** |
| On-start Script | `entrypoint.sh` |
| Extra Filters | `cpu_arch=amd64 compute_cap>=750 cuda_max_good>=12.9`, avec `cuda_max_good>=13.2` pour `latest-cuda-13.2` |
| Ports | `1111`, `8080`, `8188`, `8288`, `8384` |
| Disk Space | 100 GB. Il ne peut pas être modifié après la création d’une instance, et un modèle vidéo avec son encodeur de texte occupe 30 GB ou plus |

Variables d’environnement, une ligne chacune :

| Variable | Valeur |
|---|---|
| `COMFYUI_ARGS` | `--disable-auto-launch --disable-xformers --port 18188 --enable-cors-header --enable-manager` |
| `PORTAL_CONFIG` | `localhost:1111:11111:/:Instance Portal\|localhost:8188:18188:/:ComfyUI\|localhost:8288:18288:/docs:API Wrapper\|localhost:8080:18080:/:Jupyter\|localhost:8080:8080:/terminals/1:Jupyter Terminal\|localhost:8384:18384:/:Syncthing` |
| `COMFYUI_API_BASE` | `http://localhost:18188` |
| `OPEN_BUTTON_PORT` | `1111` |
| `OPEN_BUTTON_TOKEN` | `1` |
| `JUPYTER_DIR` | `/` |
| `DATA_DIRECTORY` | `/workspace/` |

`PORTAL_CONFIG` tient sur une ligne, avec `|` entre les entrées et sans espaces autour.
`--enable-manager` est ajouté à `COMFYUI_ARGS` au démarrage s’il manque, donc un template qui
l’omet exécute quand même Open Manager.

L’On-start Script est ce qui démarre ComfyUI : dans les modes de lancement Jupyter et SSH, Vast
remplace la commande de démarrage propre à l’image, et `entrypoint.sh` l’exécute de nouveau.

**Le partager.** Un template enregistré comme **Public** apparaît dans la recherche de templates
de Vast. Un template privé peut quand même être utilisé par toute personne à qui vous envoyez son
lien. Ne mettez pas de clés dans un template que vous partagez : voir [Clés](#keys).

<a id="starting-an-instance"></a>
## Démarrer une instance

1. Choisissez le template, puis une machine. Toute carte NVIDIA de 8 GB ou plus exécute ComfyUI ;
   ce que vous chargez détermine ce dont vous avez besoin.
2. Réglez la taille du disque, puis **Rent**.
3. Quand l’instance affiche **Open**, cliquez dessus. C’est l’Instance Portal. Son bouton
   **ComfyUI** ouvre ComfyUI.

Le premier démarrage télécharge l’image et copie ComfyUI dans `/workspace`, ce qui prend quelques
minutes. Pour installer des packs ou des modèles au premier démarrage, réglez
`PROVISIONING_SCRIPT` sur l’adresse d’un script, comme avec le template propre à Vast ; ComfyUI
démarre une fois qu’il a terminé.

Dans ComfyUI :

| | Où |
|---|---|
| Open Manager | **Extensions** dans le menu du haut, ou l’onglet **Discovery** (Découverte) dans la barre latérale |
| Mode bureau | L’onglet à icône à gauche des onglets de workflow. `#desktop` à la fin de l’adresse l’ouvre directement |
| Fichiers | **Folders** et **Documents** (dossiers et documents) sur le bureau et dans son menu Démarrer. Renommer, déplacer, copier, supprimer, créer des dossiers, et enregistrer des fichiers texte et des images, tout fonctionne |
| Moniteur de ressources | CPU, RAM, VRAM et températures dans la barre de contrôle de ComfyUI. Cliquez dessus pour le panneau Mémoire |

Les guides : [Mode bureau](docs/fr/DESKTOP.md), [Gestionnaire de téléchargements](docs/fr/DOWNLOADS.md),
[Bibliothèque de modèles](docs/fr/MODELS.md), [Moniteur de ressources](docs/fr/MONITOR.md).

<a id="keys"></a>
## Clés

Mettez les clés dans votre compte Vast, pas dans le template : la section **Environment
Variables** de [cloud.vast.ai/account](https://cloud.vast.ai/account/). Elles sont définies sur
chaque instance que vous louez, quel que soit son template, et un template que vous partagez ne les
emporte jamais.

| Pour | Variable |
|---|---|
| Les modèles Hugging Face restreints et privés | `HF_TOKEN` |
| Mettre des étoiles, et une limite de débit GitHub plus élevée | `GITHUB_TOKEN` |
| Analyser une installation | `VIRUS_TOTAL_KEY` |

**Access keys** (clés d’accès), dans le menu Open Manager, indique lesquelles sont définies. Les
autres noms auxquels chacune répond figurent dans le [guide de configuration](docs/fr/CONFIG.md#access-keys).

<a id="changing-a-switch"></a>
## Changer un interrupteur

L’image définit ceux-ci, qu’Open Manager lit au démarrage de ComfyUI :

| Variable | Valeur | Effet |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP` | `1` | Le Mode bureau peut être activé |
| `OPEN_MANAGER_ENABLE_FILES` | `1` | L’explorateur de fichiers peut être activé |
| `OPEN_MANAGER_FILE_WRITES` | `1` | L’explorateur de fichiers modifie les fichiers, et les Ressources multimédias peuvent supprimer des sorties |
| `OPEN_MANAGER_REPO_DOWNLOADS` | `1` | Les dépôts Hugging Face entiers de la liste de modèles se téléchargent, configurations comprises |

Tous les autres interrupteurs du [guide de configuration](docs/fr/CONFIG.md#server-switches) sont à leur valeur par défaut. Pour en changer un :

| Pour | Faire |
|---|---|
| Chaque nouvelle instance issue du template | Ajoutez la variable au template |
| L’instance sur laquelle vous êtes | Ajoutez une ligne comme `OPEN_MANAGER_FILE_WRITES=0` à `/workspace/.env`, puis exécutez `supervisorctl restart comfyui` dans le terminal Jupyter |

Pour récupérer des modèles depuis d’autres hôtes, comme Civitai, définissez
`OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com`. Les règles de téléchargement sont dans
[DOWNLOADS.md](docs/fr/DOWNLOADS.md#environment).

Le Mode bureau, l’explorateur de fichiers, la barre des tâches et la bande du moniteur sont aussi
des paramètres, sous **Paramètres → Open Manager**. L’image les active pour une nouvelle
installation ; désactivez-les à cet endroit.

<a id="restarts-updates-and-logs"></a>
## Redémarrages, mises à jour et journaux

| | |
|---|---|
| Redémarrage | Les boutons de redémarrage d’Open Manager fonctionnent comme partout ailleurs, tout comme `supervisorctl restart comfyui` dans le terminal Jupyter |
| Mises à jour d’Open Manager | Chaque démarrage installe le dernier Open Manager de PyPI, s’il y en a un, et l’indique dans le journal. Sans connexion à PyPI, ComfyUI démarre avec la version dont il dispose |
| Mises à jour de ComfyUI | Elles viennent avec une nouvelle instance issue d’un tag plus récent. Sur un volume, c’est le ComfyUI déjà présent qui s’exécute |
| Journaux | La page des journaux de l’Instance Portal, `supervisorctl tail -f comfyui`, ou `/workspace/ComfyUI/user/comfyui.log` |

<a id="volumes"></a>
## Volumes

ComfyUI est copié dans `/workspace` au premier démarrage d’une instance, sauf si
`/workspace/ComfyUI` existe déjà. Sur un volume qui contient déjà un ComfyUI, comme celui du
template propre à Vast, ce ComfyUI s’exécute tel quel :

| | |
|---|---|
| Son `custom_nodes/ComfyUI-Manager` | Ignoré au chargement. Vous pouvez le supprimer |
| Le Mode bureau, l’explorateur de fichiers, la barre des tâches et la bande du moniteur | Désactivés jusqu’à ce que vous les activiez sous **Paramètres → Open Manager**. Les interrupteurs ci-dessus sont déjà ouverts |

<a id="keeping-comfyui-manager-out"></a>
## Tenir ComfyUI-Manager à l’écart

| Voie de retour | Ce qui l’en empêche |
|---|---|
| pip ou uv qui installe `comfyui-manager`, comme le demande le `manager_requirements.txt` de ComfyUI | `PIP_CONSTRAINT` et `UV_CONSTRAINT` pointent vers `/opt/open-manager/constraints.txt`, qui n’en autorise aucune version. L’installation échoue et nomme `comfyui-manager<0` |
| Installé malgré tout, par exemple sans la contrainte | Chaque démarrage le désinstalle et réinstalle Open Manager |
| Un dossier `ComfyUI-Manager` dans `custom_nodes` | Ignoré au chargement. Le journal indique `Blocked by policy` |
| Un template sans `--enable-manager` | Il est ajouté au démarrage |

Un pack dont les dépendances listent `comfyui-manager` échoue à l’installation de ses dépendances
pour la même raison. Pour ComfyUI-Manager lui-même, utilisez le template ComfyUI propre à Vast.

<a id="security"></a>
## Sécurité

L’adresse de ComfyUI qu’ouvre l’Instance Portal porte le jeton d’accès de l’instance. Quiconque la
possède peut faire ce que vous pouvez faire, et avec cette image cela comprend supprimer des
fichiers, installer des packs et redémarrer ComfyUI. Ne l’envoyez qu’aux personnes à qui vous
confieriez la machine.

---

<a id="building-the-image"></a>
## Construire l’image

Pour les mainteneurs. Les fichiers sont dans [`vastai/`](vastai/) :

| Fichier | Rôle |
|---|---|
| `Dockerfile` | Installe Open Manager depuis PyPI sur `vastai/comfy`, retire ComfyUI-Manager, et vérifie à la construction que ComfyUI démarre avec Open Manager comme gestionnaire |
| `open-manager/keep.py` | Exécuté avant chaque démarrage : retire ComfyUI-Manager, répare ou met à jour Open Manager |
| `open-manager/launch.sh` | Chargé par le `comfyui.sh` de Vast avant le démarrage de ComfyUI : exécute `keep.py`, ajoute `--enable-manager`, et laisse les redémarrages d’Open Manager à supervisor |
| `open-manager/constraints.txt` | La contrainte pip et uv |
| `comfy.settings.json` | Les paramètres avec lesquels démarre une nouvelle installation |

[`.github/workflows/vastai_image.yml`](.github/workflows/vastai_image.yml) construit les deux
variantes CUDA pour amd64 et les pousse vers le GitHub Container Registry. Il s’exécute chaque
jour, après chaque publication sur PyPI, et depuis **Actions → Vast.ai image → Run workflow**, où
une version de ComfyUI comme `v0.44.0` peut être indiquée. Une paire ComfyUI et Open Manager déjà
publiée est ignorée sauf si **rebuild** est coché. Les deux variantes reçoivent la même version
d’Open Manager : après une publication sur PyPI, celle qui vient d’être publiée, une fois que PyPI
la liste, et la construction échoue si l’image se retrouve avec une autre.

Le premier push crée le paquet en privé. Rendez-le public une fois, dans **Package settings →
Change visibility** du paquet, sinon Vast ne peut pas le récupérer.

Une construction locale :

```sh
docker build --build-arg BASE_IMAGE=vastai/comfy:v0.44.0-cuda-12.9-py312 -t open-manager-vastai vastai
```
