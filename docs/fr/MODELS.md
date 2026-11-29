[English](../MODELS.md) · **Français** · [Español](../es/MODELS.md) · [日本語](../ja/MODELS.md) · [中文](../zh/MODELS.md)

# Bibliothèque de modèles

Tout ce qui est sur le disque, dans chaque dossier de modèles que ComfyUI enregistre, y compris
ceux situés sur d’autres disques.

![Bibliothèque de modèles](../model-library.png)

Désactivée par défaut. Activez-la sous **Open Manager → Bibliothèque** ; un bouton **Modèles**
apparaît dans la bande d’onglets des workflows. Elle s’ouvre aussi depuis le menu Open Manager et
la palette de commandes.

Rien n’est lu tant que le panneau n’est pas ouvert, et rien n’est haché tant que vous ne le
demandez pas.

<a id="what-it-answers"></a>
## Ce à quoi elle répond

| Onglet | Répond à |
|---|---|
| All (tout) | Ce qui est là : chaque fichier de modèle, son dossier, quel disque, sa dernière modification |
| Duplicates (doublons) | Ce qui est là deux fois, et combien vous en récupéreriez |
| No reference found (aucune référence trouvée) | Ce qu’aucun workflow enregistré ne semble demander |
| Not downloaded (non téléchargés) | Ce qu’un workflow demande et qui n’est pas sur le disque, et récupère ce qui peut l’être |
| Discover (découvrir) | Ce que propose la liste de modèles de ComfyUI-Manager, ce qui en est déjà ici, et récupère le reste |
| Storage (stockage) | Où tout se trouve, et à quel point chaque disque est plein |

<a id="duplicates-and-what-a-duplicate-claim-is-worth"></a>
## Les doublons, et ce que vaut un doublon annoncé

Les doublons sont vérifiés à trois niveaux, et la réponse indique toujours lequel a été utilisé.

| Niveau | Lit | Indique |
|---|---|---|
| Names (noms) | Rien | Même nom et même taille. Rien n’a été lu. |
| Quick check (vérification rapide) | 2 Mo par fichier | Même nom, même taille, et mêmes premier et dernier mégaoctets. |
| Verify fully (vérification complète) | Chaque octet | Identiques, avec le hash. Ou : même nom, contenus différents. |

Seule la vérification complète indique l’espace récupérable. Les deux premières peuvent réfuter une
correspondance, jamais la prouver.

**Même nom, contenus différents.** Celui des deux qui se charge dépend de l’ordre dans lequel
ComfyUI parcourt ses dossiers, donc un workflow qui nomme ce fichier peut ne pas obtenir celui que
vous voulez.

<a id="not-downloaded"></a>
## L’onglet Not downloaded

Deux questions différentes portent ici le même nom, et l’onglet les sépare.

**Ce qui peut être récupéré.** Là où un workflow a enregistré *d’où* venait un modèle (ComfyUI
l’écrit sur le nœud sous `properties.models`), l’onglet le liste avec le compte d’où il vient et
les workflows qui l’attendent, sélectionnables, avec un seul bouton **Download** (télécharger) pour
le lot. Cela passe par la même demande de confiance, la même vérification d’espace libre et la même
file d’attente que tout autre téléchargement.

La confiance est demandée une fois par compte. Refuser un compte n’annule pas les autres du lot ;
les modèles ignorés sont comptés, et leurs comptes nommés.

**Ce qui ne le peut pas.** Un workflow qui ne fait que nommer un fichier ne donne aucune source.
Ceux-là sont listés, et ne peuvent pas être récupérés d’ici.

<a id="discover"></a>
## L’onglet Discover

La liste de modèles de ComfyUI-Manager, lue depuis son dépôt la première fois que l’onglet s’ouvre,
de nouveau une fois la copie vieille d’un jour, et sur **Update list** (mettre à jour la liste).
Les ajouts les plus récents en premier.

| Afficher | Liste |
|---|---|
| Available (disponibles) | Pas sur le disque, et autorisés par les règles de téléchargement |
| On disk (sur le disque) | Déjà dans un dossier de modèles |
| Not downloadable (non téléchargeables) | Refusés par les règles de téléchargement, avec la raison |
| All (tout) | Tout ce qui figure dans la liste |

Affinez davantage par type, par modèle de base, ou avec la zone de filtre.

**Où arrive une entrée.** Dans le sous-dossier que nomme ComfyUI-Manager, sous le dossier enregistré
auquel elle appartient : `controlnet/SDXL` est un dossier `SDXL` dans le chemin `controlnet` que
choisit **Emplacement de stockage des nouveaux téléchargements**. Un workflow fait sur une
installation qui utilisait ComfyUI-Manager nomme le fichier de la même façon.

**On disk** signifie un fichier à cet endroit ou, pour un nom de fichier que la liste n’utilise
qu’une fois, un fichier de ce nom dans n’importe quel dossier de modèles. Il se fonde sur le dernier
parcours de la bibliothèque, donc utilisez **Rescan** (réanalyser) après avoir déplacé des fichiers
à la main.

**Not downloadable** couvre tout ce que refuse le Gestionnaire de téléchargements : les formats
pickle, les hôtes hors de l’ensemble autorisé, les URL qui ne nomment aucun fichier, et les dossiers
qu’aucun pack installé n’enregistre. Chaque ligne nomme la variable d’environnement qui
l’autoriserait, s’il en existe une ; voir [DOWNLOADS.md](DOWNLOADS.md).

**Dépôts entiers.** Quelques entrées sont un dépôt Hugging Face plutôt qu’un fichier. Avec
`OPEN_MANAGER_REPO_DOWNLOADS=1`, chacun est lu depuis Hugging Face au moment de son téléchargement
et ses fichiers sont mis en file dans un dossier portant le nom du dépôt : les poids dans un format
autorisé, et les fichiers de configuration et de tokenizer `.json`, `.txt` et `.model` à côté
d’eux. Un dépôt dont les poids ne sont que dans un format refusé est refusé en entier.

Les entrées sélectionnées passent par la même demande de confiance, la même vérification d’espace
libre et la même file d’attente que tout autre téléchargement.

<a id="per-file"></a>
## Par fichier

Le menu **Manage** (gérer) de chaque ligne propose :

- **Hash** (hacher) : sha256, calculé une fois et mémorisé avec la taille et la date de
  modification du fichier, si bien qu’un fichier remplacé sur place est haché de nouveau plutôt que
  présenté comme ce qu’il était.
- **Where it came from** (provenance) : le téléchargement qui l’a récupéré, le compte d’où il vient,
  le hash attendu, et les workflows enregistrés qui le nomment. Un modèle que vous avez copié à la
  main l’indique plutôt que d’afficher un panneau vide.
- **Copy path** (copier le chemin), **Copy hash** (copier le hash).
- **Delete file** (supprimer le fichier) : un seul fichier, confirmé, et seulement dans un dossier
  que ComfyUI enregistre.

<a id="what-it-will-not-do"></a>
## Ce qu’elle ne fait pas

- **Supprimer plus d’un fichier de modèle à la fois.**
- **Toucher à quoi que ce soit hors d’un dossier de modèles enregistré.** Un chemin est résolu et
  vérifié par rapport aux dossiers que ComfyUI déclare lui-même, et `custom_nodes`, `input`,
  `output` et `temp` sont entièrement exclus de la bibliothèque.
- **Prétendre qu’une recherche de références est exhaustive.** Elle lit le JSON des workflows
  enregistrés. Un workflow enregistré au format API, une forme de widget qu’elle ne reconnaît pas,
  ou un chemin construit à l’exécution n’apparaîtront pas, donc « aucune référence trouvée » signifie
  ce que cela dit et non « inutilisé ».

Le seul nettoyage qui existe concerne les fichiers `.part` laissés par des téléchargements
interrompus, affichés dans l’onglet Storage, et il ne supprime jamais que les fichiers partiels
qu’aucune entrée du Gestionnaire de téléchargements n’attend. Il n’est pas affiché du tout quand il
n’y en a aucun.

<a id="settings"></a>
## Paramètres

Sous **Open Manager → Bibliothèque**.

| Paramètre | Par défaut | Effet |
|---|---|---|
| Panneau Bibliothèque de modèles, et le bouton Modèles | activé | Toute la fonctionnalité, et le bouton Modèles. |
| Autoriser la Bibliothèque de modèles à lire le contenu d’un fichier | activé | Le hachage et la confirmation complète des doublons lisent un modèle de bout en bout : sur une grande bibliothèque, cela représente des centaines de gigaoctets. Désactivez-le et la bibliothèque indique toujours les noms, tailles, dossiers, doublons par nom et ce que rien ne référence, et n’ouvre jamais de fichier. Une empreinte déjà calculée reste affichée. |
| Afficher le coût de chargement de chaque pack dans la liste Installés | désactivé | Relit dans son journal les temps d’importation propres à ComfyUI et place les secondes à côté de chaque pack installé. Rien n’est mesuré ni exécuté. |

Partagés avec chaque fenêtre, sous **Open Manager → Fenêtres** :

| Paramètre | Par défaut | Effet |
|---|---|---|
| Bibliothèque de modèles en fenêtre | activé | Désactivé, elle s’ouvre centrée et se ferme sur un clic à l’extérieur ou sur Escape. |
| Taille de fenêtre par défaut | `large` (grand) | `compact`, `standard` ou `large` (compact, standard ou grand). Met à l’échelle la taille par défaut propre à chaque fenêtre, si bien que leurs tailles relatives sont conservées. Une fenêtre que vous avez redimensionnée garde la taille que vous lui avez donnée. |
| Hauteur des en-têtes | 44 | 24 à 80. |
| Taille du texte des titres | 15 | 10 à 28. La barre de titre et les titres de section, indépendamment de la hauteur des en-têtes. |
| Taille du texte du contenu | 13 | 10 à 22. Le texte courant dans les fenêtres. |
| Ombre portée | activé | L’ombre qui détache une fenêtre du graphe derrière elle. |
| Les fenêtres peuvent être déplacées | activé | Désactivé, une fenêtre s’ouvre toujours au milieu et ne peut pas être déplacée. Sur un écran trop petit pour la déplacer, une fenêtre est centrée dans tous les cas. |

Et sous **Open Manager → Interface** :

| Paramètre | Par défaut | Effet |
|---|---|---|
| Emplacement des boutons Téléchargements, Modèles et Mémoire | `topbar` (barre du haut) | `topbar` (barre du haut) place Téléchargements, Modèles et Mémoire dans la bande d’onglets des workflows avec leurs noms. `control` (contrôle) les place dans la barre de contrôle flottante sous forme d’icônes. |

<a id="access-keys"></a>
## Clés d’accès

La bibliothèque n’en a besoin d’aucune. Récupérer un modèle à accès restreint, si : définissez
`HF_TOKEN` avant le démarrage de ComfyUI. Voir [DOWNLOADS.md](DOWNLOADS.md).

<a id="related"></a>
## Voir aussi

- [DOWNLOADS.md](DOWNLOADS.md) : récupérer les modèles que celle-ci liste, et où ils arrivent.
- [MONITOR.md](MONITOR.md) : ce qui est chargé en mémoire en ce moment, par opposition au disque.
- [DESKTOP.md](DESKTOP.md) : fichiers, notes, sorties et programmes, dans un onglet à part.
