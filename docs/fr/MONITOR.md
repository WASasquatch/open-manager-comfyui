[English](../MONITOR.md) · **Français** · [Español](../es/MONITOR.md) · [日本語](../ja/MONITOR.md) · [中文](../zh/MONITOR.md)

# Moniteur de ressources

Un affichage compact du CPU, de la RAM, de la VRAM et du GPU, et un panneau Mémoire derrière lui.
Aucun nœud n’est ajouté pour accéder à tout cela.

![Panneau Mémoire](../monitor-panel.png)

Un bouton **Mémoire** se trouve à côté de Téléchargements et Modèles et ouvre le panneau, que la
bande soit activée ou non.

La bande elle-même est désactivée par défaut. Activez-la sous **Open Manager → Moniteur** ; elle
apparaît dans la barre de contrôle flottante de ComfyUI. Un clic dessus ouvre le même panneau.

<a id="the-strip"></a>
## La bande

`CPU 17% · RAM 49% · VRAM 91% · LOAD 98% · PWR 312W · GPU 46°`

Par défaut, une part d’un total est dessinée sous forme de barre de gauche à droite, et une
température sous forme de colonne, comme un thermomètre. `LOAD` est l’utilisation de la carte et
`PWR` sa consommation en watts, la barre remplie en proportion de la limite de puissance de la
carte ; aucune des deux ne passe au rouge à pleine utilisation, comme le fait une `VRAM` ou une
`RAM` pleine. Une machine avec quatre cartes en a quatre de chaque, libellées `VRAM:0`, `LOAD:0`,
`PWR:0`, `GPU:0` et ainsi de suite. Une carte seule est nommée sans index. Une température de
processeur est libellée avec les huit premiers caractères du nom de son capteur, et un index là où
deux se liraient de la même façon.

Les barres prennent la couleur principale du thème. Un thème peut fixer les siennes, par
jauge, avec `extras.monitor` ([référence des thèmes](THEMES.md)).

Avec les températures dessinées en `sliver` (filet), il n’y a plus de thermomètres. Chaque
température devient une fine ligne au pied d’une barre, ou le long du bord droit d’une colonne. La
ligne a sa propre couleur : verte, puis un jaune plus sombre au-dessus de 70 °C et un rouge plus
sombre au-dessus de 84 °C. Le capteur processeur le plus chaud court le long de `CPU`, et la
température de chaque carte le long de son `LOAD`, ou de sa `VRAM` là où `LOAD` n’est pas affiché.
Une température de processeur garde son thermomètre tant que `CPU` est masqué.

Les cartes sont numérotées comme `nvidia-smi` les numérote, et les relevés de chaque carte lui sont
associés par son UUID, puis par son adresse PCI, si bien que `--cuda-device` et `--default-device`
ne les renumérotent ni ne les échangent. Les cartes que NVML voit et que `--cuda-device` cache à
ComfyUI sont listées aussi, depuis NVML seul, et leur survol l’indique. Le panneau Mémoire suit la
carte sur laquelle ComfyUI tourne et liste les autres au pied de chaque graphique GPU.

Six styles, sous *Apparence de la bande de surveillance des ressources* :

| Style | |
|---|---|
| `mixed` (mixte) | Le style par défaut : des barres pour les parts, des colonnes pour les températures |
| `horizontal` (horizontal) | Tout en barres |
| `vertical` (vertical) | Tout en colonnes, chaque nom écrit sur le côté de la sienne |
| `…-compact` (… compact) | Les mêmes, avec le texte sur la barre, ou, dans le style vertical, aucune valeur du tout |

Un nom vertical est pivoté et se place à côté de la piste, jamais par-dessus. `vertical-compact`
laisse la valeur au survol et est le style le plus étroit. Le survol de chaque relevé le nomme et
en donne les valeurs.

Une colonne, dans l’un ou l’autre style vertical, occupe toute la hauteur de la bande.

<a id="the-memory-panel"></a>
## Le panneau Mémoire

- **Graphiques en direct** pour le CPU, la mémoire système, la charge GPU, la puissance GPU et la
  mémoire graphique, sur une échelle fixe de zéro à cent afin de pouvoir les comparer à l’œil. La
  puissance GPU est dessinée en proportion de la limite de puissance de la carte, avec les watts à
  côté ; la charge et la puissance GPU apparaissent là où NVML les fournit. Quatre minutes
  d’historique, conservées même quand le panneau est fermé. Chaque graphique marque son pic sur
  cette fenêtre, et le survoler donne la valeur à ce point. Repliez n’importe quel graphique par sa
  barre d’en-tête.
- **Rows ou Cards** (lignes ou cartes) : l’interrupteur à droite de la barre d’outils. *Rows* empile
  les graphiques sur toute la largeur ; *Cards* les dispose côte à côte dans une grille adaptée à la
  fenêtre, avec Models held gardé sur toute la largeur. Faites glisser un en-tête pour réordonner
  dans les deux cas. La disposition et l’ordre sont mémorisés.
- **Models held** (modèles retenus) : ce que ComfyUI retient, quelle part de chacun réside sur la
  carte, et quelle part est déchargée. *Recent* ou *Size* (récent ou taille), à droite de son en-tête,
  place d’abord les modèles en cours d’utilisation puis selon leur dernier usage, ou les plus gros en
  premier, et ce choix est mémorisé.
- **Block maps** (cartes de blocs) : pour un modèle dont les poids sont diffusés en flux, un carré
  par tronçon du modèle dans l’ordre où il est écrit, coloré selon l’endroit où ce tronçon se
  trouve : sur la carte dans la couleur de la mémoire graphique, en mémoire hôte dans la couleur de
  la mémoire système, et les pages pas encore allouées dessinées en pâle. Un carré brille pendant
  que l’exécution l’utilise et pulse en une vague continue pendant qu’il change de place. Survoler
  un carré nomme ses pages et l’endroit où elles se trouvent. Les valeurs avancent par pages
  entières, elles s’écartent donc légèrement de la valeur en octets au-dessus d’elles ; la légende
  indique laquelle est laquelle.

<a id="giving-memory-back"></a>
## Rendre la mémoire

Deux boutons dans une bande sous l’en-tête du panneau.

| Bouton | Libère |
|---|---|
| Clear VRAM (vider la VRAM) | Chaque modèle que ComfyUI retient |
| Clear RAM (vider la RAM) | Les résultats en cache de la dernière exécution, et les modèles qu’ils retiennent |

Les deux demandent d’abord, à chaque fois :

> Clear VRAM?
> This clears VRAM regardless of what is using it.

(Vider la VRAM ? Ceci vide la VRAM quel que soit ce qui l’utilise.)

Quand un prompt est en cours d’exécution, la confirmation l’indique.

**Unload** (décharger) sur un seul modèle fait de même pour celui-ci et ses clones, et demande de
la même façon, en nommant le modèle, ce qu’il libère, et la seule garde qui existe :

> Unload SDXL?
> This unloads SDXL regardless of what is holding it.

(Décharger SDXL ? Ceci décharge SDXL quel que soit ce qui le retient.)

C’est refusé pendant qu’un prompt est en cours d’exécution.

<a id="the-light"></a>
## Le voyant

Un point dans l’en-tête du panneau, à gauche du titre. Son survol dit pourquoi ; un clic dessus liste ce que signifie chaque couleur.

| | Signifie |
|---|---|
| Gris | Inactif. Indique si quelque chose est encore retenu. |
| Vert | Au travail : la carte consomme de l’énergie et avance. |
| Sarcelle | *Streaming weights* (poids en flux) : le modèle est plus grand que la carte, et les poids sont récupérés à mesure qu’ils sont nécessaires. |
| Ambre, fixe | *Potential memory stall* (blocage mémoire possible) ou *Potential GPU hang* (gel GPU possible) : mémoire presque pleine et rien n’avance. Ce n’est peut-être qu’une étape lente. |
| Ambre, pulsant | *Memory stalled* (mémoire bloquée) : rien n’a bougé depuis quarante-cinq secondes avec la mémoire pleine. |
| Orange, pulsant | *Possible GPU hang* (gel GPU probable) : occupée, mémoire pleine, rien n’arrive et rien n’avance. |
| Rose, pulsant | *Streaming thrash* (emballement du flux) : les poids sont récupérés de nouveau aussi vite qu’ils sont libérés. |
| Rouge | La dernière exécution a manqué de mémoire, dans les deux dernières minutes. |
| Creux | *Not reporting* (aucun relevé) : aucun relevé n’est arrivé. |

Une carte calme n’est pas une carte bloquée : elle peut attendre le disque, un nœud qui tourne sur
le processeur, ou un modèle en cours de déplacement. Le calme n’est jugé suspect qu’avec la mémoire
presque pleine, et bloqué qu’après quarante-cinq secondes sans mouvement.

<a id="when-it-samples"></a>
## Quand il échantillonne

Le serveur n’échantillonne que tant que la bande ou le panneau Mémoire est affiché, et s’arrête peu
après que ni l’un ni l’autre ne l’est.

<a id="what-can-be-read-and-what-cannot"></a>
## Ce qui peut être lu, et ce qui ne le peut pas

| Relevé | Source | Disponibilité |
|---|---|---|
| Charge CPU, par cœur | `psutil` | Une dépendance de ComfyUI ; les relevés absents sont omis, pas mis à zéro |
| Mémoire système | `model_management`, propre à ComfyUI | Toujours |
| VRAM, par périphérique | `model_management`, propre à ComfyUI | Toujours |
| Température GPU, utilisation (`LOAD`) et consommation (`PWR`) | NVML de NVIDIA, là où il est installé | Entièrement omis quand il ne l’est pas |
| Température CPU | `psutil.sensors_temperatures` | Linux uniquement. Windows ne fournit pas ce relevé à Python, il y est donc absent |

Une valeur qui ne peut pas être prise est omise plutôt qu’affichée à zéro, ce qui se lirait
« inactif » plutôt que « inconnu ».

<a id="settings"></a>
## Paramètres

Sous **Open Manager → Moniteur**.

| Paramètre | Par défaut | Effet |
|---|---|---|
| Bande de surveillance des ressources | **désactivé** | Désactivé, rien n’est échantillonné sauf si le panneau Mémoire est affiché. |
| Emplacement de la bande de surveillance des ressources | `control` (contrôle) | `control` (contrôle) est la barre de contrôle flottante de ComfyUI, à côté des contrôles de la file d’attente et de tout autre moniteur déjà présent. `topbar` (barre du haut) est la bande d’onglets des workflows, avant le bouton du compte. Se rabat sur la bande d’onglets quand une version n’a pas de barre de contrôle. |
| Secondes entre les relevés du moniteur | 2 | Limité de 1 à 10. Le panneau Mémoire en demande un par seconde tant qu’il est ouvert. |
| Afficher le CPU dans la bande du moniteur | activé | |
| Afficher la RAM dans la bande du moniteur | activé | |
| Afficher la VRAM dans la bande du moniteur | activé | |
| Afficher la charge GPU dans la bande du moniteur | activé | `LOAD`, là où NVML le fournit. |
| Afficher la puissance GPU dans la bande du moniteur | activé | `PWR`, là où NVML le fournit. |
| Afficher les températures dans la bande du moniteur | activé | Les températures, là où la plateforme en fournit. |
| Affichage des températures dans la bande du moniteur | `thermometer` (thermomètre) | `thermometer` donne à chaque température sa propre colonne. `sliver` (filet) la dessine en ligne le long de la barre à laquelle elle appartient. |
| Apparence de la bande de surveillance des ressources | `mixed` (mixte) | L’un des six styles ci-dessus. |
| Afficher le bouton Mémoire, qui ouvre ce panneau | activé | Indépendant de la bande. |
| Barre de progression d’exécution au-dessus de l’en-tête | désactivé | Une bande en haut de la fenêtre pendant l’exécution d’un prompt : la progression du graphe, et celle du nœud en cours. |

Partagés avec chaque fenêtre, sous **Open Manager → Fenêtres** :

| Paramètre | Par défaut | Effet |
|---|---|---|
| Panneau Mémoire en fenêtre | activé | Désactivé, il s’ouvre centré et se ferme sur un clic à l’extérieur ou sur Escape. |
| Taille de fenêtre par défaut | `large` (grand) | `compact`, `standard` ou `large` (compact, standard ou grand). Met à l’échelle la taille par défaut propre à chaque fenêtre, si bien que leurs tailles relatives sont conservées. Une fenêtre que vous avez redimensionnée garde la taille que vous lui avez donnée. |
| Hauteur des en-têtes | 44 | 24 à 80. |
| Taille du texte des titres | 15 | 10 à 28. La barre de titre et les titres de section, indépendamment de la hauteur des en-têtes. |
| Taille du texte du contenu | 13 | 10 à 22. Le texte courant dans les fenêtres. |
| Ombre portée | activé | L’ombre qui détache une fenêtre du graphe derrière elle. |
| Les fenêtres peuvent être déplacées | activé | Désactivé, une fenêtre s’ouvre toujours au milieu et ne peut pas être déplacée. Sur un écran trop petit pour la déplacer, une fenêtre est centrée dans tous les cas. |

Et sous **Open Manager → Interface** :

| Paramètre | Par défaut | Effet |
|---|---|---|
| Emplacement des boutons Téléchargements, Modèles et Mémoire | `topbar` (barre du haut) | `topbar` (barre du haut) place Téléchargements, Modèles et Mémoire dans la bande d’onglets des workflows avec leurs noms. `control` (contrôle) les place dans la barre de contrôle flottante sous forme d’icônes, avec le nom au survol. |

<a id="related"></a>
## Voir aussi

- [MODELS.md](MODELS.md) : ce qui est sur le disque, par opposition à ce qui est chargé.
- [DOWNLOADS.md](DOWNLOADS.md) : récupérer des modèles, et où ils arrivent.
- [DESKTOP.md](DESKTOP.md) : fichiers, notes, sorties et programmes, dans un onglet à part.
