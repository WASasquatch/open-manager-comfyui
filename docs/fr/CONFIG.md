[English](../CONFIG.md) · **Français** · [Español](../es/CONFIG.md) · [日本語](../ja/CONFIG.md) · [中文](../zh/CONFIG.md)

# Configurer Open Manager

| | |
| --- | --- |
| [Paramètres](#settings) | Tout ce qu’un utilisateur modifie depuis l’interface |
| [Interrupteurs du serveur](#server-switches) | Ce que la machine autorise, défini au démarrage de ComfyUI |
| [Fichiers de lancement](#launch-files) | Où vont les interrupteurs et les clés |
| [Clés d’accès](#access-keys) | Hugging Face, GitHub et VirusTotal |
| [Réseau](#network) | Chaque hôte que contacte Open Manager |

<a id="settings"></a>
## Paramètres

Sous `Settings -> Open Manager` (Paramètres -> Open Manager), et dans **Open Manager Settings**
(paramètres d’Open Manager) depuis le menu Open Manager, le menu Démarrer ou la commande
`Open Manager: settings` (Open Manager : paramètres). Cette fenêtre contient chaque paramètre
d’Open Manager par section, et une vue d’ensemble : la version et les mises à jour, le système, les
interrupteurs du serveur, l’état de chaque correctif, et les clés d’accès définies. Installé comme
gestionnaire, il propose aussi de désinstaller le ComfyUI-Manager officiel là où son paquet ou un
dossier `ComfyUI-Manager` est encore présent, en gardant le fichier qui charge Open Manager.

Chaque panneau s’ouvre dans une fenêtre déplaçable, ou centré sur la page. Un paramètre pour chacun.

| Élément | Par défaut |
| --- | --- |
| [OM Nodes](OM-NODES.md) | Désactivé |
| [OM Groups](OM-NODES.md#om-groups) | Désactivé |
| [Gestionnaire de téléchargements](DOWNLOADS.md) | Activé |
| [Bibliothèque de modèles](MODELS.md) | Activé |
| [Moniteur de ressources](MONITOR.md) | Bande désactivée, bouton Mémoire activé |
| [Nœuds dans la barre latérale](DESKTOP.md#programs) | Activé |
| [Workflows dans la barre latérale](DESKTOP.md#programs) | Activé |
| [Workflows remplace l’onglet Workflows de ComfyUI](DESKTOP.md#programs) | Désactivé |
| [Mode bureau](DESKTOP.md) | Désactivé, et nécessite `OPEN_MANAGER_ENABLE_DESKTOP=1` |

L’adresse du registre est `BASE_URL` dans `open_manager/registry.py`, et `BASE` dans
`open_manager/catalog.py` pour la copie hors ligne. Les deux peuvent pointer vers un miroir ou un
index privé.

<a id="server-switches"></a>
## Interrupteurs du serveur

Des variables d’environnement, lues une seule fois au démarrage de ComfyUI. `1` active un
interrupteur. `0`, ou son absence, garde le comportement par défaut. Définissez-les dans le fichier
qui démarre ComfyUI, comme dans [Fichiers de lancement](#launch-files), et redémarrez après en avoir
modifié une.

Ce qui est livré activé se ferme avec un interrupteur `NO_` :

| Variable | `=1` | `=0` ou non définie |
|---|---|---|
| `OPEN_MANAGER_NO_INSTALL` | Les packs ne peuvent être ni installés ni supprimés | Les packs s’installent et se suppriment |
| `OPEN_MANAGER_NO_GITHUB` | Les dépôts GitHub ne peuvent être ni ajoutés ni installés | Ils le peuvent |
| `OPEN_MANAGER_NO_DOWNLOADS` | Les modèles ne peuvent pas être récupérés | Ils le peuvent |
| `OPEN_MANAGER_NO_RESTART` | Open Manager ne peut pas redémarrer ComfyUI | Il le peut |
| `OPEN_MANAGER_APPROVED_ONLY` | Seules les versions que le registre liste comme actives s’installent. Aucun dépôt GitHub | Les versions signalées et les dépôts GitHub s’installent aussi |

Ce qui est livré désactivé s’ouvre avec son propre interrupteur :

| Variable | `=1` | `=0` ou non définie |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP` | Le Mode bureau peut être activé dans les paramètres | Le Mode bureau est masqué |
| `OPEN_MANAGER_ENABLE_FILES` | L’explorateur de fichiers peut être activé dans les paramètres | L’explorateur de fichiers est masqué |
| `OPEN_MANAGER_FILE_WRITES` | L’explorateur de fichiers renomme, déplace, copie et supprime des fichiers, crée des dossiers, et enregistre des fichiers texte et des images. Les Ressources multimédias peuvent supprimer des fichiers de sortie | L’explorateur de fichiers ne fait que lire |
| `OPEN_MANAGER_ALLOW_BANNED` | Les versions que le registre a bannies s’installent, quoi que dise le paramètre | Le paramètre décide |
| `OPEN_MANAGER_REPO_DOWNLOADS` | Les dépôts Hugging Face entiers de la liste de modèles de ComfyUI-Manager se téléchargent, configurations comprises | Seuls les fichiers de modèles isolés se téléchargent |

Le serveur refuse ce que régit un interrupteur fermé et nomme la variable. Le Mode bureau et
l’explorateur de fichiers sont masqués plutôt que refusés, et leurs paramètres n’ont aucun effet
tant que la machine ne les ouvre pas.

Le Mode bureau est servi par le propre serveur de ComfyUI : pas de second port, pas de second
identifiant. Sur Vast.ai, [VASTAI.md](../../VASTAI.fr.md) propose une image où il est activé.

<a id="launch-files"></a>
<a id="inside-opennodes-ui"></a>
## Dans OpenNodes UI

OpenNodes UI est un fork de ComfyUI livré avec Open Manager. Davantage de fonctions y sont
activées dès le départ :

| | ComfyUI d’origine | OpenNodes UI |
|---|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP`, `OPEN_MANAGER_ENABLE_FILES`, `OPEN_MANAGER_FILE_WRITES` | Désactivés tant qu’ils ne valent pas `1` | Activés tant qu’ils ne valent pas `0` |
| Le Mode bureau, la barre des tâches, l’explorateur de fichiers | Désactivés | Activés |
| [OM Nodes](OM-NODES.md) | Désactivé | Activé |
| [OM Groups](OM-NODES.md#om-groups) | Désactivé | Activé |

Un paramètre que vous avez modifié garde votre choix.

## Fichiers de lancement

Chaque variable va dans le fichier qui démarre ComfyUI, au-dessus de la ligne qui le lance. Ceux-ci
ouvrent le Mode bureau et l’explorateur de fichiers, donnent une clé Hugging Face, et démarrent
ComfyUI avec Open Manager comme gestionnaire. En tant que nœud personnalisé, omettez
`--enable-manager`.

**Windows portable.** `run_nvidia_gpu.bat`, dans le dossier `ComfyUI_windows_portable`. Pas
d’espace autour de `=`.

```bat
@echo off
cd /d "%~dp0"
set OPEN_MANAGER_ENABLE_DESKTOP=1
set OPEN_MANAGER_ENABLE_FILES=1
set HF_TOKEN=hf_xxx
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
pause
```

**Linux et macOS.** `run.sh`, dans le dossier ComfyUI. `venv` est le dossier où se trouve votre
environnement ; supprimez cette ligne si `python` est déjà celui de ComfyUI.

```sh
#!/usr/bin/env bash
cd "$(dirname "$0")"
source venv/bin/activate
export OPEN_MANAGER_ENABLE_DESKTOP=1
export OPEN_MANAGER_ENABLE_FILES=1
export HF_TOKEN=hf_xxx
python main.py --enable-manager
```

Lancez `chmod +x run.sh` une fois, puis démarrez ComfyUI avec `./run.sh`.

Une liste est une seule valeur, séparée par des virgules :
`set OPEN_MANAGER_MODEL_HOSTS=civitai.com,cdn.civitai.com`.
Les listes se trouvent dans [DOWNLOADS.md](DOWNLOADS.md#environment).

<a id="access-keys"></a>
## Clés d’accès

Facultatives. Les clés proviennent uniquement de variables d’environnement. **Clés d’accès** dans le
menu Open Manager indique lesquelles sont définies et par quelle variable.

| Pour | Variables | Où en obtenir une |
|---|---|---|
| Modèles à accès restreint et privés | `HF_TOKEN`, `HUGGING_FACE_HUB_TOKEN`, `OPEN_MANAGER_HF_TOKEN` | huggingface.co/settings/tokens |
| Ajouter des étoiles, limite de débit plus élevée | `GITHUB_TOKEN`, `GH_TOKEN`, `OPEN_MANAGER_GITHUB_TOKEN` | github.com/settings/tokens |
| Analyser une installation | `VIRUS_TOTAL_KEY`, `VIRUSTOTAL_API_KEY`, `OPEN_MANAGER_VIRUSTOTAL_KEY` | virustotal.com/gui/my-apikey |

La valeur est la clé elle-même : `set HF_TOKEN=hf_xxx` sous Windows, `export HF_TOKEN=hf_xxx` sous
Linux et macOS, dans le fichier qui démarre ComfyUI. Voir [Fichiers de lancement](#launch-files).

Un jeton GitHub fait passer la limite de 60 appels anonymes par heure à 5 000. Sans jeton, les pages
de pack affichent toujours le README, la galerie et les versions.

Ajouter des étoiles nécessite un jeton GitHub autorisé à lire et modifier les étoiles : un jeton
fine-grained avec la permission de compte **Starring** réglée en lecture et écriture, ou un jeton
classic avec `public_repo`. Sans lui, une page de pack n’affiche que son nombre d’étoiles.

<a id="network"></a>
## Réseau

Open Manager lit le Comfy Registry en direct. Ce qu’il contacte :

| Hôte | Quand |
|---|---|
| `api.comfy.org` | Navigation et installation |
| `cdn.comfy.org` | Téléchargement d’une version du registre à installer |
| `codeload.github.com` | Téléchargement d’un dépôt GitHub à installer |
| `raw.githubusercontent.com` | Licences, README, images |
| `api.github.com` | Statistiques et galerie des packs, branches, tags et commits, étoiles, recherche de licence |
| `pypi.org` | Recherche d’une version plus récente d’Open Manager |
| `www.virustotal.com` | Analyse d’une installation, avec une clé |
| `huggingface.co`, `github.com` et leurs hôtes de téléchargement | Téléchargements de modèles. `OPEN_MANAGER_MODEL_HOSTS` en ajoute d’autres |
| Là où un pack pointe | Icônes des packs. Les images de README et de galerie données en URL absolues, sauf si *Lire le README et les métadonnées du dépôt des packs* est désactivé |
