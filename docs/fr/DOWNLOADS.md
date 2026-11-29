[English](../DOWNLOADS.md) · **Français** · [Español](../es/DOWNLOADS.md) · [日本語](../ja/DOWNLOADS.md) · [中文](../zh/DOWNLOADS.md)

# Gestionnaire de téléchargements

Récupère les modèles dont un workflow a besoin, depuis une URL que vous collez ou depuis le workflow
lui-même.

![Gestionnaire de téléchargements](../download-manager.png)

[![Tutoriel d’installation de packs, sur YouTube](../video-install.jpg)](https://youtu.be/W7xUrkimnPs)

Ouvrez-le depuis le bouton **Téléchargements** à droite de la bande d’onglets des workflows, depuis
le menu Open Manager, ou depuis la palette de commandes.

<a id="what-it-does"></a>
## Ce qu’il fait

- **Add by URL** (ajouter par URL) : collez un lien ; le nom, le dossier et le compte en sont lus
  avant que quoi que ce soit soit récupéré.
- **Add from a workflow** (ajouter depuis un workflow) : liste les modèles qu’un workflow déclare, y
  compris ceux des sous-graphes, et les médias d’exemple que ses nœuds de chargement prennent d’un
  modèle officiel. Les fichiers déjà sur le disque sont estompés mais restent sélectionnables, pour
  qu’un fichier endommagé puisse être remplacé.
- **Médias des modèles** : vont dans `temp`, que ComfyUI vide au redémarrage, avec les nœuds pointés
  vers `name [temp]` ; ou dans `input` avec *Garder les médias des modèles dans input* activé, sous
  **Correctifs de confort**.
- **Reprend** : un transfert continue là où il s’est arrêté au lieu de recommencer, et survit à un
  redémarrage.
- **Vérifie** : chaque téléchargement est haché à mesure qu’il arrive et comparé au hash que l’hôte
  ou le workflow a déclaré.
- **Choisit où il arrive** : là où un dossier a plusieurs chemins enregistrés, vous choisissez
  lequel.
- **Vérifie qu’il y a de la place** : chaque fichier est mesuré auprès de son hôte avant que quoi
  que ce soit soit mis en file, et ajouté à ce qui est déjà en file pour ce disque. Quand le total ne
  tiendra pas, on vous demande s’il faut le mettre en file malgré tout.

<a id="tabs"></a>
## Onglets

| | Contient |
|---|---|
| Transfers › Downloading (transferts › en cours) | en file et en cours de transfert |
| Transfers › Suspended (transferts › suspendus) | en pause, échoués ou annulés, tous reprenables |
| Transfers › Finished (transferts › terminés) | les transferts achevés |
| Downloaded › On Disk (téléchargés › sur le disque) | le fichier est toujours là |
| Downloaded › Archive (téléchargés › archive) | téléchargé auparavant, supprimé depuis, un clic pour le récupérer de nouveau |

Chaque onglet est toujours listé, qu’il contienne quelque chose ou non.

<a id="what-it-supports"></a>
## Ce qu’il prend en charge

<a id="out-of-the-box"></a>
### D’emblée

**Hôtes.** Hugging Face et GitHub, plus les hôtes de stockage vers lesquels chacun redirige ses
octets. Chaque saut est vérifié, donc une redirection qui sort de cet ensemble met fin au
téléchargement.

```
huggingface.co            github.com
hf.co                     raw.githubusercontent.com
cdn-lfs.huggingface.co    objects.githubusercontent.com
cdn-lfs-us-1.huggingface.co   release-assets.githubusercontent.com
cdn-lfs-eu-1.huggingface.co
transfer.xethub.hf.co
```

**Formats de modèles**, vers n’importe quel dossier de modèles enregistré par ComfyUI :

```
.safetensors   .sft   .gguf
```

**Formats de médias**, vers le dossier `input` de ComfyUI, d’où le graphe les lit :

```
images   .png .jpg .jpeg .webp .gif .bmp .tif .tiff .avif
video    .mp4 .webm .mov .mkv .m4v .avi
audio    .mp3 .wav .flac .ogg .oga .opus .m4a .aac
```

**Modèles à accès restreint et privés.** Définissez `HF_TOKEN` avant le démarrage de ComfyUI.
Obtenez-en un sur huggingface.co/settings/tokens.

```bat
set HF_TOKEN=hf_xxx
```

```sh
export HF_TOKEN=hf_xxx
```

Envoyé uniquement à `huggingface.co` et `hf.co`. Le CDN vers lequel un téléchargement est redirigé
ne reçoit rien.

**Liens de pages Hugging Face.** Un lien `/blob/` est réécrit en `/resolve/`, afin de récupérer le
fichier plutôt que la page.

<a id="what-it-will-not-do-unless-you-say-so"></a>
### Ce qu’il ne fait pas sauf si vous le demandez

| Non pris en charge par défaut | Comment l’activer | Ce que vous assumez |
|---|---|---|
| Tout autre hôte | `OPEN_MANAGER_MODEL_HOSTS`, s’ajoute à la liste ci-dessus | Tout ce que cet hôte sert |
| Poids reposant sur pickle : `.ckpt` `.pt` `.pth` `.bin` | `OPEN_MANAGER_MODEL_FORMATS`, **remplace** la liste des modèles | Ils exécutent du code au chargement d’un modèle |
| Autres conteneurs de médias | `OPEN_MANAGER_MEDIA_FORMATS`, **remplace** la liste des médias | Tout ce qui les lit |
| Dépôts Hugging Face entiers, depuis l’onglet Discover de la Bibliothèque de modèles | `OPEN_MANAGER_REPO_DOWNLOADS=1` | Leurs fichiers de configuration et de tokenizer `.json`, `.txt` et `.model`. Les poids doivent toujours être dans un format autorisé ; le code, les images et le reste sont laissés de côté |

Les deux variables de formats remplacent au lieu d’étendre, donc nommez chaque format voulu, y
compris les formats sûrs que vous conservez.

<a id="what-it-will-not-do-at-all"></a>
### Ce qu’il ne fait pas du tout

- **Le http simple.** Chaque saut doit être en https, et aucun réglage ne le permet.
- **`.svg`.** C’est un document qui peut contenir du script, pas un format d’image.
- **Les plateformes vidéo.** Aucune extraction de médias depuis une page ; une URL doit pointer vers
  un fichier.
- **Les chemins que vous saisissez.** Un téléchargement arrive dans un dossier que ComfyUI
  enregistre, sous un nom de fichier simple, dans un sous-dossier simple uniquement là où la liste
  de modèles de ComfyUI-Manager en nomme un.
  L’URL et le nom sous lequel vous l’enregistrez sont tous deux vérifiés, donc un lien autorisé ne
  peut pas être écrit sous une extension arbitraire.

On vous demande une fois par compte avant le premier téléchargement depuis celui-ci. La réponse est
gardée à part de la confiance accordée aux packs.

<a id="settings"></a>
## Paramètres

Sous **Open Manager → Téléchargements**.

| Paramètre | Par défaut | Effet |
|---|---|---|
| Afficher le bouton du Gestionnaire de téléchargements | activé | Le bouton Téléchargements. Désactivé, le panneau s’ouvre depuis le menu Open Manager ou la palette de commandes. |
| Emplacement de stockage des nouveaux téléchargements | `default` (par défaut) | `default` (par défaut) utilise le premier chemin propre à ComfyUI, en respectant `is_default` dans `extra_model_paths.yaml`. `most-free` (plus d’espace libre) choisit le chemin enregistré qui a le plus de place. Dans les deux cas, l’emplacement est affiché avant le début du téléchargement. |
| Modèles téléchargés à la fois, en parallèle | 2 | Transferts en parallèle, limités de 1 à 8. |
| Ajouter et récupérer des URL de modèles depuis le menu d’un nœud | activé | Clic droit sur un nœud pour télécharger les modèles qu’il nomme, ou pour lui ajouter une URL afin qu’un graphe partagé emporte ses poids. |

Paramètres associés :

| Paramètre | Sous | Effet |
|---|---|---|
| Mémoriser les auteurs de confiance, ou demander à chaque fois | Interface | `author` (auteur) demande une fois par compte, `action` (action) demande à chaque fois |
| Gestionnaire de téléchargements en fenêtre | Fenêtres | Désactivé, il s’ouvre centré et se ferme sur un clic à l’extérieur |

<a id="environment"></a>
## Environnement

Lu une seule fois au démarrage, donc ComfyUI doit être redémarré après la modification d’une
variable.

| Variable | Effet |
|---|---|
| `OPEN_MANAGER_MODEL_HOSTS` | Hôtes à autoriser **en plus de** la liste intégrée, séparés par des virgules. |
| `OPEN_MANAGER_MODEL_FORMATS` | Extensions de modèles à autoriser **à la place de** l’ensemble sûr. |
| `OPEN_MANAGER_MEDIA_FORMATS` | Extensions de médias à autoriser **à la place de** l’ensemble intégré. |
| `OPEN_MANAGER_REPO_DOWNLOADS` | `1` récupère les dépôts Hugging Face entiers que nomme la liste de modèles. |
| `HF_TOKEN` | Jeton Hugging Face. Lit aussi `HUGGING_FACE_HUB_TOKEN` et `OPEN_MANAGER_HF_TOKEN`. Lu à chaque requête, pas au démarrage. |


Chaque liste est une seule valeur, séparée par des virgules, sans espace autour de `=`. Les hôtes
sont des noms nus, sans `https://`. Dans le fichier qui démarre ComfyUI, au-dessus de la ligne qui
le lance ; les fichiers complets se trouvent sous
[Fichiers de lancement](CONFIG.md#launch-files).

```bat
set OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com
set OPEN_MANAGER_MODEL_FORMATS=.safetensors,.sft,.gguf,.ckpt
```

```sh
export OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com
export OPEN_MANAGER_MODEL_FORMATS=.safetensors,.sft,.gguf,.ckpt
```

<a id="related"></a>
## Voir aussi

- [MODELS.md](MODELS.md) : ce qui est déjà sur le disque, et ce qui s’y trouve deux fois.
- [MONITOR.md](MONITOR.md) : ce qui est chargé en mémoire en ce moment.
- [DESKTOP.md](DESKTOP.md) : fichiers, notes, sorties et programmes, dans un onglet à part.
