[English](../PACKS.md) · **Français** · [Español](../es/PACKS.md) · [日本語](../ja/PACKS.md) · [中文](../zh/PACKS.md)

# Packs

[![Tutoriel d’installation de packs, sur YouTube](../video-install.jpg)](https://youtu.be/W7xUrkimnPs)

| | |
| --- | --- |
| Chaque version | Signalées, retenues et bannies comprises |
| Vos propres dépôts | Par URL ou `owner/repo`, conservés dans `user/` |
| N’importe quelle référence | Branche, tag ou commit |
| Chaque dossier `custom_nodes` | Les packs de chaque chemin `custom_nodes` qu’ajoute `extra_model_paths.yaml` sont listés et gérés là où ils sont ; les nouvelles installations vont dans le premier de ComfyUI |
| Licences | Par pack, triables |
| Liens | Chaque pack, dans chaque liste, renvoie à sa page du registre et à son dépôt |
| Dossiers et tags | Les packs installés regroupés dans vos propres dossiers et tagués, depuis le menu d’un pack ; `#tag` dans la recherche liste les packs d’un tag |
| Thèmes | Dégradés, icônes, arrière-plans. [THEMES.md](THEMES.md) |
| Synchronisation rapide | Le registre entier en quelques secondes |

<a id="before-you-install"></a>
## Avant d’installer

| | |
| --- | --- |
| Affiché d’abord | Signalements, changements de dépendances, nouveaux nœuds, adéquation au matériel |
| Contenu nommé | Binaires, pickles, wheels, bytecode |
| Analysé | Avec une clé VirusTotal. [Clés d’accès](CONFIG.md#access-keys) |

Les signalements reformulent la confirmation. Un bannissement du registre bloque Install
(installer) tant que *Installer les versions que le registre a bannies* n’est pas activé. Un pack
qui demande une version majeure de ComfyUI supérieure à la vôtre, comme le `>=1.0.0` que portent
les modèles de pyproject, n’est pas signalé comme incompatible.

<a id="trust"></a>
### Confiance

| | |
|---|---|
| Demandée | Avant d’installer un pack depuis GitHub, de charger un workflow fourni par un pack, ou de télécharger un modèle. Les installations du registre aussi, avec *Demander avant d’installer un pack du registre d’un auteur non approuvé* activé |
| Réponse | Une fois par auteur, ou à chaque fois |
| Mémorisée dans | `user/open_manager/trusted_authors.json` |
| Jamais | Masque un signalement |

<a id="requirements"></a>
## Dépendances

`torch`, `torchaudio`, `torchsde` et `torchvision` ne sont jamais installés depuis les dépendances
d’un pack : ils portent la version avec laquelle votre ComfyUI a été installé. La vérification
avant une installation lit le `requirements.txt` que l’installation transmet à pip. La politique
d’installation protège les paquets qu’utilisent ComfyUI, un paquet installé ou un autre pack : le
choix par défaut les laisse tels quels, et les choix mise à niveau et rétrogradation les laissent
évoluer dans un sens. Un paquet utilisé par le pack seul change comme il le demande quel que soit
le choix. Tout ce qui est retenu est nommé dans la vérification et dans les problèmes de
l’installation, avec ce qui l’utilise.

Une dépendance dont la publication PyPI est le stub de wheel de NVIDIA s’installe depuis l’index
que nomme le stub, `pypi.nvidia.com` ou `pypi.ngc.nvidia.com` ; un stub qui nomme un autre index
n’est pas suivi. Une installation qui doit remplacer un fichier que le ComfyUI en cours tient
ouvert, comme l’est un `.dll` chargé sous Windows, peut être mise en file pour le prochain
démarrage, où elle s’exécute avant le chargement de tout pack.

Pour substituer un paquet, déclarez la correspondance dans `user/open_manager/pip_overrides.json` :

```json
{ "opencv-python": "opencv-python-headless>=4.9" }
```

<a id="optional-requirements"></a>
### Dépendances optionnelles

Chaque groupe qu’un pack propose, ou tous, après son installation ou depuis sa page, avec la même
vérification des dépendances qu’une installation. Une mise à jour qui laisse un groupe choisi
incomplet le propose de nouveau. Les groupes optionnels suivent les mêmes règles que
`requirements.txt`. Les groupes choisis pour chaque pack sont conservés dans
`user/open_manager/optional_requirements.json` et oubliés quand le pack est retiré. Comment un
pack les déclare : [PACK-AUTHORS.md](PACK-AUTHORS.md#optional-requirements).

<a id="workflows-and-packs"></a>
## Workflows et packs

| | |
| --- | --- |
| Lacunes des workflows | Les nœuds manquants, et quel pack l’a emporté pour un nom en double |
| Échecs d’importation | L’erreur de chaque pack en échec tirée du journal de ComfyUI, son traceback à un clic |
| Packs du workflow | Chaque pack qu’utilise le workflow ouvert, avec les ids de nœuds à copier |
| Node Audit | Chaque workflow enregistré lu pour les packs et nœuds qu’il utilise et à quelle fréquence, les packs d’où viennent les nœuds manquants, et les packs qu’aucun n’utilise, à sélectionner et désactiver ou désinstaller. Un [programme](DESKTOP.md#programs) du menu Démarrer |

<a id="your-github-list"></a>
## Votre liste GitHub

| | |
|---|---|
| Ajouter | Par URL ou sous la forme `owner/repo` |
| Se comporte comme | Un pack du registre : installations, mises à jour, désinstallations |
| Écrite dans | `user/open_manager/github_sources.json`, hors du pack, donc elle survit à une désinstallation |
| Retirer de la liste | Retire de la liste et désinstalle en une seule étape |
