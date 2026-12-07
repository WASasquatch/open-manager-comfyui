[English](../DESKTOP.md) · **Français** · [Español](../es/DESKTOP.md) · [日本語](../ja/DESKTOP.md) · [中文](../zh/DESKTOP.md)

# Mode bureau

Un bureau dans un onglet à part, à côté de vos workflows. Des fenêtres, une barre des tâches, un
menu Démarrer, des fichiers, des notes et des programmes. Désactivé par défaut : lancez ComfyUI
avec `OPEN_MANAGER_ENABLE_DESKTOP=1`, puis **Paramètres → Open Manager → Bureau → Mode bureau**.

[![Tutoriel du Mode bureau, sur YouTube](../video-desktop.jpg)](https://youtu.be/KkJso4RbeNw)

![Le bureau](../desktop.png)

Conçu pour un ComfyUI auquel vous accédez par le réseau : Vast.ai, RunPod, une machine du réseau
local. Fichiers, notes et sorties sans second outil, second port ni seconde connexion. Sur
Vast.ai, [VASTAI.md](../../VASTAI.fr.md) propose une image où tout est activé.

---

<a id="the-tab"></a>
## L’onglet

| | |
|---|---|
| Où | À gauche de la bande d’onglets des workflows |
| Ce qu’il recouvre | Le graphe, qui n’est pas remplacé : une exécution se met toujours en file pendant que le bureau est affiché |
| Au démarrage | Il s’ouvre quand il n’y a rien à restaurer et qu’aucun workflow n’est ouvert |
| Au retour | Ce navigateur se souvient s’il était affiché, et des fenêtres qui étaient ouvertes |
| Le quitter | Cliquez sur n’importe quel onglet de workflow, ou appuyez sur Escape |
| Y aller directement | `#desktop` dans l’URL |

Activer le Mode bureau active la barre des tâches.

<a id="the-desktop"></a>
## Le bureau

| | |
|---|---|
| Icônes | Double-clic pour ouvrir, glisser pour ranger, clic droit pour le menu |
| Clavier | Les flèches déplacent, Home et End sautent, Enter ouvre, F2 renomme, Delete met à la corbeille |
| Clic droit | Nouvelle note, nouveau dossier, nouveau raccourci de workflow, corbeille, ranger les icônes, paramètres, quitter |
| Fond d’écran | Une image de votre dossier de fonds d’écran, affichée en couvrir, contenir, centrer ou mosaïque |
| Barre des tâches | Les fenêtres ouvertes le long du bas, avec un bouton Démarrer à gauche. Elle garde le bord inférieur et reste au-dessus de toutes les fenêtres ; tout ce que ComfyUI ancre en bas, comme le flux d’images de pysssss, se place au-dessus d’elle |

<a id="what-is-on-it"></a>
## Ce qu’il contient

| Icône | Ouvre | Apparaît |
|---|---|---|
| Node Discovery (Découverte de nœuds) | Le gestionnaire de packs | sur le bureau |
| Memory (mémoire) | Ce qui est chargé | sur le bureau |
| Download Manager (Gestionnaire de téléchargements) | La file d’attente des téléchargements | sur le bureau |
| Gallery (galerie) | Les images et vidéos produites par cette installation | sur le bureau |
| Trash (corbeille) | Ce que vous avez supprimé, jusqu’à ce que vous la vidiez | sur le bureau |
| Model Library (Bibliothèque de modèles) | Ce qui se trouve sur le disque | avec **Open Manager → Bibliothèque → Panneau Bibliothèque de modèles** |
| Documents | Vos propres notes et dossiers | avec `OPEN_MANAGER_ENABLE_FILES=1` et **Open Manager → Bureau → Explorateur de fichiers ComfyUI** |
| Folders (dossiers) | Chaque dossier que ComfyUI enregistre | menu Démarrer, même interrupteur |
| Notepad (bloc-notes) | Une note vierge | menu Démarrer |
| Desktop Settings (paramètres du bureau) | Fond d’écran, icônes, fenêtres, barre des tâches, programmes | menu Démarrer |
| Manage Programs (gérer les programmes) | Ce qui est installé et ce que cela déclare | menu Démarrer |

Ce que vous gardez dans votre dossier Desktop s’y ajoute : notes, dossiers et raccourcis de
workflow. Tout élément du menu Démarrer peut être épinglé sur le bureau, et tout élément du
bureau peut en être retiré.

<a id="programs"></a>
## Programmes

[![Tutoriel des programmes, sur YouTube](../video-programs.jpg)](https://youtu.be/LCK0tPYyV8s)

Dans le menu Démarrer, et sur le bureau quand le programme le demande. Le Mode bureau n’est pas
nécessaire : le menu Démarrer vient avec la barre des tâches, donc les programmes s’ouvrent
par-dessus le graphe avec seulement **Paramètres → Open Manager → Fenêtres → Barre des tâches en
bas** activé.

| Programme | Rôle | Où |
|---|---|---|
| Gallery (galerie) | Parcourir les images et vidéos produites par cette installation | bureau, menu Démarrer |
| Nodes (Nœuds) | Chercher parmi tous les types de nœuds enregistrés, en prévisualiser un, le glisser ou l’ajouter au graphe | menu Démarrer, ComfyUI, Alt+Q, barre latérale |
| Workflows | Les workflows enregistrés en liste, en icônes ou en détails, avec dossiers, miniatures et glisser-déposer | menu Démarrer, ComfyUI, barre latérale |
| Outputs (sorties) | Ce que ce ComfyUI a produit, du plus récent au plus ancien | menu Démarrer, ComfyUI |
| Timer (chronomètre) | La durée de chaque nœud, en direct, exécution par exécution, workflow par workflow | menu Démarrer |
| Templates (modèles) | Les modèles de workflow de ComfyUI, dans une fenêtre | menu Démarrer, ComfyUI |
| ComfyUI Settings (paramètres de ComfyUI) | Tous les paramètres de ComfyUI, dans une fenêtre que vous pouvez laisser ouverte | menu Démarrer, ComfyUI |
| Console | La sortie console de ComfyUI, en direct, en couleur | menu Démarrer, ComfyUI |
| Scratch (brouillon) | Un bloc pour de courtes notes | menu Démarrer |
| Registry Report (rapport du registre) | Ce que le Comfy Registry dit d’une version de pack, en termes simples | menu Démarrer, ou un clic sur le libellé d’état ou le résumé d’une version |
| Node Audit (audit des nœuds) | Les packs et nœuds qu’utilisent vos workflows et à quelle fréquence, ce qui manque, et les packs qu’aucun n’utilise, à désactiver ou désinstaller | menu Démarrer |
| Attack of the Nodes | Un jeu | menu Démarrer, Games |
| Image Viewer (Visionneuse d’images) | Zoomer, ajuster, pivoter, rogner, enregistrer | ouvert par ce qui en a besoin |
| Video Player (Lecteur vidéo) | Vidéo et audio | ouvert par ce qui en a besoin |

Les programmes sont des dossiers sous `open_manager/web/programs/`, chacun avec un
`manifest.json` et un `program.mjs`. **Manage Programs** les recherche par nom, auteur ou mot-clé,
et donne à chacun une page : id, auteur, version, s’il ouvre une fenêtre ou plusieurs, où il
apparaît, et ce qu’il déclare. La déclaration est celle de l’auteur et n’est pas vérifiée. Un
programme désactivé à cet endroit n’est pas chargé du tout.

Chaque programme du menu Démarrer ou du bureau a une commande, **Open Manager: open** suivi de son
nom, à associer sous **Paramètres → Raccourci Clavier**. Les `keys` d’un manifeste, comme
`"Alt+Q"`, sont son raccourci par défaut, affiché à côté de lui dans le menu Démarrer ; il
nécessite Ctrl ou Alt, et est ignoré quand la combinaison est déjà prise.

**Nodes** s’ouvre avec la recherche active, et le raccourci le ramène avec la recherche
sélectionnée. Les résultats classent d’abord les noms exacts, puis les noms qui commencent par ce
qui est saisi. Core, Partner et Custom (natifs, partenaires, personnalisés) filtrent par source.
Les flèches ou un clic sélectionnent un nœud et font glisser son aperçu : le nœud tel que le
graphe le dessine, avec ses emplacements nommés et colorés selon leur type, ses widgets à leurs
valeurs par défaut, et sa description. Un double-clic, Enter ou **Add to graph** (ajouter au
graphe) place le nœud au centre de la vue du graphe, le sélectionne et réduit Nodes ; un
glissement le dépose là où il tombe. Escape ferme l’aperçu, puis efface la recherche. L’étoile de
l’aperçu, ou un clic droit sur un nœud, en fait un favori ; **Folder and tags** (dossier et tags)
le range dans un dossier de favoris et lui ajoute des tags. Les favoris, chaque dossier et chaque
tag sont listés à côté des catégories, et `#tag` dans la recherche restreint à un tag. Les catégories forment une arborescence : la flèche à côté d’une catégorie
ouvre ses sous-catégories, et choisir une catégorie liste tous les nœuds qu’elle contient. Faites un
clic droit sur un dossier pour le renommer ou le supprimer. Les dossiers sont les favoris propres
à ComfyUI, partagés avec sa Bibliothèque de nœuds.

Nodes est aussi un onglet de la barre latérale, à côté de Discovery, sous **Open Manager →
Interface → Nœuds dans la barre latérale**. Là, ajouter un nœud laisse l’onglet ouvert. Quand
Nodes est étroit, dans la barre latérale ou une petite fenêtre, les catégories, favoris et tags se
replient dans un bouton à côté des filtres de source.

**Workflows** affiche les workflows enregistrés de trois façons. **Liste** est l’arborescence
des dossiers, avec les favoris en tête. **Icônes** affiche un dossier à la fois, avec son chemin
au-dessus pour remonter et un curseur de taille en dessous. **Détails** est la même arborescence, avec des colonnes nom, date
de modification et taille pour trier. La recherche trouve les workflows dans tous les dossiers.
Dans Liste, un clic ouvre un workflow ; dans Icônes et Détails, un clic sélectionne et un double
clic ouvre. Ctrl et Maj en sélectionnent plusieurs. F2 renomme, Suppr supprime, Entrée ouvre et
Retour arrière remonte d’un dossier dans Icônes.

Glissez des workflows et des dossiers sur un dossier, ou sur un dossier du chemin, pour les
déplacer. Un clic droit sur un workflow propose Ouvrir, Renommer, Dupliquer, Déplacer vers, les
favoris, sa miniature et Supprimer, sur un dossier Nouveau dossier à l’intérieur, Renommer,
Déplacer vers et Supprimer, et sur un espace vide **Nouveau dossier**. Les renommages et
déplacements passent par ComfyUI, donc les onglets ouverts et les favoris suivent. Les favoris
sont les signets de workflows de ComfyUI.

**Nouveau workflow**, sur un dossier ou un espace vide, crée un workflow vide à cet endroit et
l’ouvre avec son nom prêt à saisir. **Dossier et étiquettes** sur un workflow choisit son dossier
et ses étiquettes. Les étiquettes s’affichent sur chaque workflow et dans une rangée sous la
recherche ; cliquez sur l’une d’elles pour n’afficher que les workflows qui la portent, ou tapez
`#étiquette` dans la recherche. Les étiquettes suivent les renommages, déplacements et
suppressions, et les suggestions reprennent celles données aux packs et aux nœuds.

La miniature d’un workflow est une image que vous choisissez : clic droit sur un nœud qui
affiche une image dans un workflow enregistré, puis **Utiliser l’image comme miniature du
workflow**, ou **Miniature depuis un fichier image** dans Workflows. Les miniatures sont gardées
dans `user/<user>/workflow-thumbnails/`, à côté des workflows et non dedans, et suivent les
renommages, déplacements et suppressions, y compris ceux faits dans l’onglet Workflows de
ComfyUI. Un workflow sans miniature affiche un dessin de son propre graphe.

Workflows est un onglet de barre latérale à côté de celui de ComfyUI, sous **Open Manager →
Interface → Workflows dans la barre latérale**. **Workflows remplace l’onglet Workflows de
ComfyUI** le met à la place de l’onglet de ComfyUI et lui donne la touche W.

Pour l’ouvrir avec votre propre touche, associez **Toggle Workflow Manager Sidebar**, ou
**Open Manager: open Workflows** pour une fenêtre, dans **Paramètres → Raccourci Clavier**.

**Registry Report** s’ouvre depuis le libellé d’état ou le résumé de n’importe quelle version sur
la page d’un pack, la pastille d’installation de son en-tête, le libellé d’état de sa boîte de
dialogue d’installation, le libellé signalé, banni ou en attente de la liste Installed, ou depuis
le menu Démarrer. Là, **Installed** (installés) liste chaque pack de chaque dossier `custom_nodes`
et fait le rapport de la version installée, et la zone de saisie accepte un id du registre, un nom
pyproject, un nom de dossier ou un dépôt GitHub sous la forme `owner/repo` ou d’une URL. Il lit la
fiche propre du registre pour la version : un verdict d’une ligne, chaque note de relecteur et du
registre de la première à la dernière avec sa catégorie en termes simples, et l’analyse
automatique regroupée selon ce que signifie chaque correspondance, avec le fichier, la ligne et le
code environnant de chaque correspondance. **Raw** (brut) affiche la fiche telle que le registre
l’a envoyée.

**Node Audit** lit chaque workflow enregistré, pour chaque utilisateur de ComfyUI, ainsi que les
workflows ouverts dans des onglets, modifications non enregistrées comprises. Les nœuds dans les
sous-graphes et les nœuds de groupe comptent ; un workflow enregistré au format API compte aussi.
Les tuiles du haut mènent à leurs onglets.

| Onglet | Affiche |
|---|---|
| Packs | Chaque pack installé : combien de ses nœuds les workflows utilisent, dans combien de workflows, combien sont placés, et quand le plus récent de ces workflows a été enregistré. Une ligne se déplie sur ses nœuds, chacun avec les workflows où il figure, et les nœuds qu’aucun workflow n’utilise |
| Nodes | Chaque type de nœud que contiennent les workflows, par pack d’origine, les nœuds natifs et manquants sous leurs propres filtres |
| Missing | Les types de nœuds non installés, regroupés selon le pack que les workflows ou la liste communautaire de nœuds leur attribuent : non installé, désactivé, échec de chargement, ou plus récent que ce ComfyUI. **Open to install** (ouvrir pour installer) ouvre la page du pack |
| Workflows | Chaque workflow avec son nombre de nœuds, de packs et de manquants. Une ligne se déplie sur ses packs et nœuds manquants, et **Open** (ouvrir) charge l’un des vôtres ; un workflow au format API s’ouvre dans un nouvel onglet |
| Remove | Les packs installés qu’aucun workflow n’utilise, en trois listes : les packs dont les nœuds n’apparaissent nulle part, les packs désactivés ou en échec de chargement qu’aucun workflow n’a pu rattacher, et les packs qui n’enregistrent aucun nœud |

Chaque liste de **Remove** (retirer) a son propre **Select all** (tout sélectionner). **Switch
off** (désactiver) renomme les packs choisis pour qu’ils se terminent par `.disabled` ;
**Uninstall** (désinstaller) les supprime, en indiquant d’abord lesquels sont des clones git. Les
deux n’agissent que sur les packs encore listés, donc un pack que la correspondance rattache à un
workflow sort de la sélection. Les deux traitent un pack à la fois, signalent ceux qui échouent,
et proposent le redémarrage. Open Manager n’est jamais listé. La ligne propre d’un pack dans
**Packs** a les deux mêmes boutons, et indique d’abord combien de workflows l’utilisent. Un pack
qui ne modifie que l’interface n’enregistre aucun nœud, donc son utilisation ne peut pas
apparaître dans un workflow.

**Video Player** lit ce qu’il ouvre et s’arrête à la fin. **Loop** (boucle) ou **Play next**
(lire le suivant) continue à la place, un fichier à la fois, et est mémorisé. Les flèches gauche
et droite changent de fichier, sauf sur la barre de lecture, où elles avancent ou reculent de cinq
secondes. Espace lance et met en pause ; un double-clic passe en plein écran.

**Timer** mesure chaque nœud sur le serveur pendant son exécution, y compris les exécutions mises
en file depuis ailleurs, et garde les 48 dernières exécutions. Chaque onglet de workflow qui a été
exécuté obtient un onglet, et sous celui-ci une pastille pour chacune de ses exécutions, numérotées
#1, #2 et ainsi de suite. Les barres grandissent pendant l’exécution d’un nœud et se remettent à
l’échelle par rapport au nœud le plus lent. Tri par ordre du workflow, par plus long ou par plus
court. Le Timer suit le workflow ouvert dans le graphe, en affichant sa dernière exécution, jusqu’à
ce que vous choisissiez une exécution ou un onglet ; **Follow** (suivre) revient au suivi.

Pour comparer, Shift-clic ou Ctrl-clic sur des exécutions : deux exécutions d’un même workflow, ou
des exécutions de plusieurs, puisque la comparaison reste en place pendant que vous changez
d’onglet de workflow pour en ajouter. Un Shift-clic sur un onglet de workflow ajoute ou retire sa
dernière exécution. Une comparaison affiche une barre par exécution sur chaque nœud avec l’écart
par rapport à la première choisie, et ajoute un tri par plus grand écart. Cliquer sur un nœud le
cadre dans le graphe, en passant à l’onglet de workflow qui l’a exécuté quand celui-ci est ouvert.

**Console** part des 300 dernières écritures que ComfyUI conserve et suit à partir de là, en
gardant jusqu’à 10 000 lignes. Les barres de progression se mettent à jour sur place, comme dans
un terminal. Faire défiler vers le haut fige la vue ; la flèche revient à la dernière ligne.
**Find** (rechercher) restreint aux lignes qui correspondent, Ctrl+F y accède, et Escape l’efface.
**Wrap** (retour à la ligne) et **Times** (heures) sont mémorisés. **Copy** (copier) prend la
sélection, ou toutes les lignes affichées ; **Save** (enregistrer) écrit toutes les lignes dans un
fichier `.log`. Une ligne en tirets marque un redémarrage du serveur.

<a id="files-and-notes"></a>
## Fichiers et notes

| Groupe | Contient |
|---|---|
| HOME | Desktop et Documents, les vôtres, sous `user/open_manager/docs/` |
| COMFYUI | `input`, `output`, `temp`, `workflows` |
| MODELS | Chaque dossier de modèles enregistré, chaque chemin listé séparément |

| | |
|---|---|
| Lire | Sur le bureau, toujours. Dans les fenêtres Folders et Documents, avec l’explorateur de fichiers ComfyUI activé |
| Renommer, déplacer, supprimer, nouveau dossier | Sur le bureau, toujours. Dans les fenêtres Folders et Documents, désactivé par défaut : `OPEN_MANAGER_FILE_WRITES=1` |
| Exporter | Un de vos propres fichiers, ou un de vos propres dossiers en zip |
| Corbeille | Vos propres éléments vont à la corbeille et peuvent être restaurés. Tout le reste est supprimé définitivement |
| Marques de dossier | Un dossier sur le bureau prend une icône et une couleur à lui. Les autres dossiers aussi, avec `OPEN_MANAGER_FILE_WRITES=1` |
| Workflows | Double-cliquez sur un raccourci pour le charger. Glissez une image de la Gallery sur la bande d’onglets des workflows pour charger le graphe qu’elle contient |

Les notes sont de simples fichiers Markdown. Notepad a un onglet Editor et un onglet View
(édition et affichage), et enregistre n’importe où dans l’arborescence. Une image collée dans une
note est conservée dans `user/open_manager/docs/.media/`. Les notes et dossiers du bureau
fonctionnent que l’explorateur de fichiers ComfyUI soit activé ou non.

<a id="windows"></a>
## Fenêtres

Chaque panneau d’Open Manager s’ouvre en fenêtre, ou centré sur la page. Un paramètre chacun, sous
**Paramètres → Open Manager → Fenêtres**. Le masquage de la barre des tâches, le libellé Démarrer,
et la taille des icônes et des libellés se trouvent sous **Paramètres → Open Manager → Bureau**.

| | Par défaut |
|---|---|
| Gestionnaire de packs, pages de pack, téléchargements, bibliothèque, mémoire en fenêtres | activé |
| Barre des tâches, et un bouton de réduction | désactivé |
| Masquer la barre des tâches tant que le pointeur n’en approche pas, ou n’atteint pas le bord même quand quelque chose est ancré sous le graphe | désactivé |
| Regrouper les fenêtres du même type | désactivé |
| Écrire Démarrer sur le bouton Démarrer | désactivé |
| Une icône dans le titre de chaque fenêtre | activé |
| Taille de fenêtre par défaut | grand |
| Fenêtres Aero | désactivé, à 55 % d’opacité, 18 % d’assombrissement, flou 12 |
| Flouter les fenêtres inactives | désactivé, à 3 |
| Ombre portée | activé |
| Texte des titres, texte du contenu, hauteur des en-têtes | 15, 13, 44 |
| Taille des icônes, taille des libellés | 44, 12 |

L’image ci-dessus a les fenêtres Aero activées.

<a id="desktop-settings"></a>
## Desktop Settings (paramètres du bureau)

Une fenêtre, avec un aperçu en direct du bureau en haut.

| Section | Règle |
|---|---|
| Wallpaper (fond d’écran) | L’image, la façon dont elle remplit le bureau, sa position, et un téléversement |
| Icons (icônes) | Taille des icônes, taille des libellés |
| Windows (fenêtres) | Couleur, Aero, flou, ombre, tailles de texte, taille par défaut |
| Taskbar (barre des tâches) | L’afficher, la regrouper, la masquer, écrire le libellé du bouton Démarrer |
| Files (fichiers) | L’explorateur de fichiers ComfyUI |
| Programs (programmes) | Une fenêtre à chaque fois, et l’accès à Manage Programs |

<a id="storage"></a>
## Stockage

Ce que vous créez et la façon dont vous l’avez rangé se trouvent sous le dossier `user/` de
ComfyUI, si bien que cela suit la machine plutôt que le navigateur.

| Quoi | Où |
|---|---|
| Notes, dossiers et raccourcis | `user/open_manager/docs/` |
| Fonds d’écran | `user/open_manager/wallpapers/` |
| Icônes et couleurs des dossiers | `user/open_manager/marks/`, `user/open_manager/marks.json` |
| Disposition des icônes, épingles, programmes désactivés | `user/open_manager/desktop.json` |
| Ce qu’un programme conserve, comme Scratch | `user/open_manager/programs/` |
| Les fenêtres ouvertes la dernière fois | le stockage propre au navigateur |

<a id="turning-it-off"></a>
## Le désactiver

| Interrupteur | Effet |
|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP=1` | Propose le Mode bureau. Sans lui, le paramètre ne fait rien. Les fenêtres ne sont pas concernées |
| `OPEN_MANAGER_ENABLE_FILES=1` | Propose les fenêtres Folders et Documents, et l’ouverture d’un dossier sur le bureau. Sans lui, le paramètre ne fait rien. Les notes ne sont pas concernées |
| `OPEN_MANAGER_FILE_WRITES=1` | Autorise le renommage, le déplacement, la copie, la suppression, les nouveaux dossiers et les marques de dossier dans les fenêtres Folders et Documents, l’enregistrement depuis l’Image Viewer, et la modification des fichiers texte hors de vos propres dossiers |

Des variables d’environnement sur la machine qui exécute ComfyUI, lues à son démarrage. Un
interrupteur prend le pas sur le paramètre qu’il régit. `0`, ou son absence, le laisse désactivé.
Où les placer : [Fichiers de lancement](CONFIG.md#launch-files).

<a id="related"></a>
## Voir aussi

- [MODELS.md](MODELS.md) : ce qui se trouve sur le disque.
- [DOWNLOADS.md](DOWNLOADS.md) : récupérer des modèles.
- [MONITOR.md](MONITOR.md) : ce qui est chargé en ce moment.
- [THEMES.md](THEMES.md) : écrire un thème.
