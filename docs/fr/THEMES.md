[English](../THEMES.md) · **Français** · [Español](../es/THEMES.md) · [日本語](../ja/THEMES.md) · [中文](../zh/THEMES.md)

# Référence des thèmes

Un thème est une palette de couleurs ComfyUI avec un bloc `extras` facultatif. ComfyUI lit
`colors` et ignore `extras` ; Open Manager lit les deux. Copiez l’un des six de
[`open_manager/themes/`](../../open_manager/themes/) et changez l’id.

Déclarez les thèmes dans le `pyproject.toml` de votre pack. Les thèmes d’un pack installé sont
ajoutés au sélecteur de thèmes au chargement de ComfyUI ; la page du pack les liste avec un bouton
Add.

```toml
[tool.open_manager]
themes = ["themes/my-theme/my-theme.json"]
```

Les sous-dossiers sont acceptés. Un thème n’est ajouté qu’une fois : retiré du sélecteur, il le
reste jusqu’à ce qu’on appuie sur Add. Un thème ajouté est relu depuis le pack installé au
chargement, donc augmenter `version` met à jour la copie.

---

<a id="file"></a>
## Fichier

```jsonc
{
  "id": "my_theme",        // unique, the key it is stored under
  "name": "My Theme",      // shown in the theme picker and on the pack page
  "version": 1,            // raise to publish a change
  "light_theme": true,     // light palettes must set this
  "colors": { },           // ComfyUI's palette, see below
  "extras": { }            // Open Manager's, everything after that
}
```

<a id="colors"></a>
### colors

La palette standard de ComfyUI. Les clés qu’Open Manager lit aussi :

| clé | groupe | sert à |
| --- | --- | --- |
| `NODE_DEFAULT_COLOR` | `litegraph_base` | couleur d’en-tête de repli, et le jeton d’en-tête de Nodes 2.0 |
| `NODE_DEFAULT_BGCOLOR` | `litegraph_base` | remplissage du corps, voile du corps, jeton de corps de Nodes 2.0 |
| `NODE_TITLE_COLOR` | `litegraph_base` | encre du titre, et le badge de temps d’exécution que dessinent certains packs |
| `CLEAR_BACKGROUND_COLOR` | `litegraph_base` | couleur du canevas, et le voile de l’arrière-plan |
| `BACKGROUND_IMAGE` | `litegraph_base` | la grille de points |

**Palettes claires :** ComfyUI ajoute 50 à la luminosité HSL de chaque couleur de nœud qu’il
dessine. Indiquez des valeurs `color` environ 50 points plus sombres que voulu. Les `stops` de
dégradé ne sont **pas** éclaircis : indiquez-les à leur valeur finale.

**Couleurs de l’interface :** depuis le frontend 1.58, une palette peut porter un groupe `theme`
dans `colors`, qui colore les panneaux, boîtes de dialogue, boutons et champs propres à ComfyUI.
Ses clés sont `background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`,
`muted-foreground`, `accent`, `destructive`, `border`, `input`, `ring`, `node`,
`node-foreground`, `node-header`, `node-border`, `warning` et `shadow-color`. Celles qui sont
omises sont dérivées du reste de la palette. `secondary` est dérivé de `NODE_DEFAULT_COLOR` ; le
correctif d’Open Manager *Les palettes personnalisées gardent des boutons lisibles* le remplace par
une nuance de `comfy-menu-bg` sauf si le thème l’indique. Les frontends plus anciens ignorent ce
groupe.

```jsonc
"colors": {
  "theme": { "primary": "#e35d12", "secondary": "#22182c", "border": "#45305a" }
}
```

---

<a id="extras"></a>
## extras

Chaque champ est facultatif. Les clés inconnues sont ignorées, les nombres sont vérifiés dans leur
plage, et rien n’est animé hormis les styles de liens mobiles, qui suivent l’*Animation des liens*
de l’utilisateur.

```jsonc
"extras": {
  "shape":      { "radius": 10, "titleHeight": 28, "slotHeight": 20 },
  "links":      { "mode": "spline", "border": false, "style": "chain" },
  "shadow":     "#04160c",
  "nodeOpacity": 0.95,

  "categories": { "loaders": "#352864",
                  "sampling": { "color": "#4d3979",
                                "gradient": { "angle": 12,
                                              "stops": [[0, "#6b4fa8"], [1, "#2e1f52"]] } } },
  "nodes":      { "KSampler": "#6b4fa8",
                  "VAEDecode": { "color": "#71639a", "title": "Decode" } },

  "body":       { "image": "pack:themes/my-theme/grain.png",
                  "fit": "tile", "opacity": 0.9, "blend": "screen" },
  "icon":       { "image": "pack:themes/my-theme/logo.svg", "size": 16,
                  "node_class_prefix": ["WAS", "Image "] },
  "canvas":     { "image": "pack:themes/my-theme/backdrop.png",
                  "fit": "cover", "position": "center",
                  "opacity": 0.9, "tileAlpha": "flat",
                  "grid": "pack:themes/my-theme/ruler.svg" },
  "glow":       { "selected": "#f2ff59", "blur": 16, "replaceShadow": true },
  "monitor":    { "bar": "#ff2a2a", "hot": "#ffe14d", "track": "#2a0505" }
}
```

<a id="fields"></a>
### Champs

| champ | type | accepté | par défaut |
| --- | --- | --- | --- |
| `shape.radius` | nombre | 0 à 120 | celui de ComfyUI |
| `shape.titleHeight` | nombre | 0 à 120 | celui de ComfyUI |
| `shape.slotHeight` | nombre | 0 à 120 | celui de ComfyUI |
| `links.mode` | chaîne | `straight`, `linear`, `spline` | le Mode de rendu du lien de l’utilisateur |
| `links.border` | booléen | | celui de ComfyUI |
| `links.style` | chaîne | `solid`, `energy`, `dashes`, `chain`, `rust`, `pipes`, `cord`, `rope`, `beads`, `arc` | `solid`. Utilisé tant que le *Style des liens* de l’utilisateur est *À partir du thème* |
| `shadow` | couleur | toute couleur CSS, ou `none` | celle de ComfyUI |
| `nodeOpacity` | nombre | 0 à 1 | 1, opaque |
| `categories` | objet | chaîne de couleur, ou une règle | |
| `nodes` | objet | chaîne de couleur, ou une règle | |
| `body` | facette | voir ci-dessous, ou `none` | |
| `icon` | facette | voir ci-dessous, ou `none` | |
| `canvas` | objet | voir ci-dessous | |
| `glow.selected` | couleur | obligatoire, sinon le bloc est ignoré | |
| `glow.blur` | nombre | 0 à 40 | 12 |
| `glow.replaceShadow` | booléen | true supprime l’ombre portée tant que le nœud est éclairé | false |
| `monitor.bar` | couleur | toute couleur CSS | la couleur principale du thème. Les barres du moniteur de ressources dans la barre du haut |
| `monitor.cpu`, `.ram`, `.vram`, `.load`, `.power` | couleur | toute couleur CSS | `monitor.bar` |
| `monitor.hot` | couleur | toute couleur CSS | rouge. Une barre `RAM` ou `VRAM` à 90 % ou plus |
| `monitor.track` | couleur | toute couleur CSS | la couleur des champs. La partie vide d’une barre |

<a id="rules-in-categories-and-nodes"></a>
### Règles, dans `categories` et `nodes`

Une valeur est soit une chaîne de couleur, soit `{ color, gradient, shadow, body, icon }`. Une
règle `nodes` accepte aussi `title`, qui renomme la classe, limité à 60 caractères.

`gradient` vaut `{ angle, stops }`. `angle` est en degrés, n’importe quel nombre, ramené entre
0 et 359. `stops` contient de 2 à 8 entrées `[offset, colour]` avec un offset de 0 à 1, triées
pour vous. Moins de 2 arrêts utilisables suppriment le dégradé.

**La correspondance des catégories** porte sur le chemin complet de la catégorie en minuscules, le
plus long d’abord, donc `was suite/image/masking` l’emporte sur `was suite/image`. Une catégorie
sous `model/` correspond aussi au segment situé en dessous, donc `model/loaders` correspond à
`loaders`.

**Priorité :** une couleur que l’utilisateur a définie sur le nœud, puis une règle `nodes`, puis
une règle `categories`, puis le niveau supérieur d’`extras`. Chaque facette se résout
indépendamment, donc une catégorie peut fournir le corps pendant que le niveau supérieur fournit
l’icône.

<a id="facets-for-body-and-icon"></a>
### Facettes, pour `body` et `icon`

| champ | emplacement | accepté |
| --- | --- | --- |
| `image` | les deux | voir Images |
| `fit` | body | `tile` ou `cover` |
| `opacity` | body | 0 à 1 |
| `blend` | body | `source-over`, `multiply`, `screen`, `overlay`, `soft-light` |
| `glyph` | icon | 1 ou 2 caractères |
| `color` | icon | couleur du glyphe uniquement, pas de l’image |
| `size` | icon | 4 à 64 |
| `node_class_prefix` | icon | chaîne ou tableau, jusqu’à 8 |

Une facette peut être la chaîne `"none"` pour désactiver la fonction pour cette règle, ou une
simple chaîne d’image comme raccourci de `{ "image": ... }`.

`node_class_prefix` correspond au début du nom de classe du nœud, sans tenir compte de la casse.
**Une espace finale compte :** `"Image "` correspond à `Image Blank` et non à `ImageScale`, alors
que `"Image"` correspond aux deux. Il porte sur les noms de classe, pas sur l’appartenance à un
pack, donc un préfixe qu’un autre pack utilise aussi correspondra également aux siennes. Utilisez
le préfixe le plus étroit que partagent vos classes.

<a id="canvas"></a>
### canvas

| champ | accepté | par défaut |
| --- | --- | --- |
| `image` | voir Images | |
| `fit` | `cover` ou `tile` | `cover` |
| `position` | `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`, `bottom right` | `center` |
| `opacity` | 0 à 1, atténue vers la couleur du canevas | 1 |
| `grid` | `false` masque la règle, ou une référence d’image la remplace | le `BACKGROUND_IMAGE` de la palette |
| `tileAlpha` | `flat` empêche la grille de s’estomper avec le zoom | s’estompe |

L’arrière-plan est posé sur l’élément canvas, donc le navigateur le compose et redessiner le
graphe ne coûte rien de plus. `CLEAR_BACKGROUND_COLOR` est remplacé tant que le thème est actif et
rétabli ensuite.

**Un arrière-plan et une règle sont des calques distincts et fonctionnent ensemble.**
L’arrière-plan se place derrière le canevas ; la règle y est répétée en mosaïque. `grid` accepte
une image pour que vous puissiez fournir votre propre règle sous forme de fichier, ce que
`BACKGROUND_IMAGE` ne permet pas car cette clé ne contient qu’une URI de données en ligne.

---

<a id="images"></a>
## Images

Nommez un fichier. Deux schémas se résolvent en un fichier :

| schéma | lit depuis |
| --- | --- |
| `pack:name.png`, `pack:sub/dir/name.png` | le dossier de votre pack installé |
| `theme:name.png`, `theme:sub/dir/name.png` | `user/open_manager/themes/` |

`pack:` est réécrit vers le pack d’origine quand le thème est ajouté. Une URI `data:` fonctionne
aussi, si vous préférez ne pas fournir de fichier.

| limite | valeur |
| --- | --- |
| segments de chemin | 6 |
| caractères d’un segment | `A-Z a-z 0-9 . _ -` |
| extensions | `png` `jpg` `jpeg` `webp` `gif` `svg` |
| taille de fichier | 1MB |
| images distinctes par thème | 8 |
| budget des URI `data:` | 192kB au total, 96kB par corps ou canevas, 24kB par icône |
| pixels | 2048 pour une image de corps ou d’icône. L’arrière-plan n’en a pas, le navigateur le compose |

Les ressources sont servies avec `X-Content-Type-Options: nosniff` et une CSP de bac à sable. Les
images sont comptées de façon distincte, donc nommer un même fichier dans soixante catégories ne
coûte qu’une des huit.

---

<a id="users-can-turn-it-off"></a>
## Les utilisateurs peuvent le désactiver

Sous **Paramètres > Open Manager > Thème** :

| paramètre | effet |
| --- | --- |
| Images du thème derrière le corps des nœuds | désactivé, aucune image n’est peinte sur le corps |
| Intensité de l’image de fond des nœuds | multiplie le `body.opacity` que vous avez demandé |
| Icônes du thème dans les titres de nœuds | désactivé, rétablit le simple point |
| Lueur de sélection | désactivé, rétablit le contour de ComfyUI |
| Arrière-plan du graphe du thème | désactivé, rétablit la couleur de canevas et la grille de points de la palette |
| Opacité du corps des nœuds | l’opacité elle-même, absolue. 1 est opaque |
| Utiliser l’opacité du corps des nœuds du thème | désactivé par défaut. Activé, 1 s’en remet à votre `nodeOpacity` |

Concevez pour l’état activé. Aucun de ces paramètres n’écrit dans votre fichier.

---

<a id="nodes-20"></a>
## Nodes 2.0

- `shape.radius` et `shape.titleHeight` sont ignorés. `shape.slotHeight` s’applique toujours.
  [OM Nodes](OM-NODES.md) utilise aussi `shape.radius`.
- L’icône se place entre le bouton de repli et le titre. Une icône image est dessinée à 16 pixels
  au plus.

---

<a id="om-nodes"></a>
## OM Nodes

[OM Nodes](OM-NODES.md) prend ses couleurs et ses tailles dans la palette, comme les nœuds
classiques. `extras.om` le restyle davantage, d’un jeton jusqu’à chaque partie d’un nœud.

```jsonc
"extras": {
  "om": {
    "tokens": { "widget-bg": "#1b1d22", "widget-radius": 4, "title-size": 13, "accent": "#7aa2f7" },
    "images": { "grain": "pack:themes/my-theme/grain.png" },
    "css": [
      "%header { background-image: var(--omn-image-grain); }",
      "%node[data-om-type='KSampler'] %title { letter-spacing: 0.04em; }",
      "%selected %frame { outline: 1px solid var(--omn-accent); }",
      "%field:hover %label { color: var(--omn-widget-value); }"
    ]
  },
  "categories": { "sampling": { "om": { "tokens": { "widget-outline": "#6b4fa8" } } } },
  "nodes": { "KSampler": { "om": { "tokens": { "title-weight": 600 } } } }
}
```

Une règle dans `categories` ou `nodes` accepte `om.tokens` pour les nœuds qu’elle cible, tous les
jetons sauf `header` et `body` ; colorez ceux-ci avec les `color` et `body` propres à la règle.
Une règle `nodes` l’emporte sur une catégorie, et la catégorie la plus longue sur une plus courte.

<a id="tokens"></a>
### Jetons

Chaque jeton est une variable CSS, `--omn-<name>`, utilisable dans votre CSS. Les longueurs sont
des nombres, en pixels.

| jeton | accepté | par défaut |
| --- | --- | --- |
| `node-radius` | 0 à 24 | `ROUND_RADIUS`, ou `shape.radius` |
| `widget-radius` | 0 à 20 | la moitié de la hauteur du widget |
| `widget-height` | 14 à 40 | `NODE_WIDGET_HEIGHT` |
| `widget-gap` | 0 à 12 | 4 |
| `widget-inset` | 0 à 40 | 15, l’espace à côté de chaque widget |
| `widget-pad` | 8 à 40 | 20, le retrait du libellé et la largeur de − et de + |
| `slot-height` | 14 à 40 | `NODE_SLOT_HEIGHT` |
| `title-size` | 8 à 28 | `NODE_TEXT_SIZE` |
| `text-size` | 8 à 20 | `NODE_SUBTEXT_SIZE` |
| `title-weight` | 100 à 900, `normal`, `bold` | 400 |
| `font` | une liste de familles de polices | `NODE_FONT` |
| `dot-size` | 4 à 16 | 8 |
| `thumb-size` | 16 à 96 | 32, les miniatures sous une image affichée |
| `outline-width` | 0 à 6 | 2, le contour de sélection |
| `outline-gap` | 0 à 8 | 2 |
| `shadow-x`, `shadow-y` | -20 à 20 | 2 |
| `shadow-blur` | 0 à 40 | 3 |
| `shadow-color` | couleur | `DEFAULT_SHADOW_COLOR` |
| `title-ink` | couleur | `NODE_TITLE_COLOR` |
| `title-ink-selected` | couleur | `NODE_SELECTED_TITLE_COLOR` |
| `slot-ink` | couleur | `NODE_TEXT_COLOR` |
| `box` | couleur | la couleur du titre, pour la flèche de repli |
| `header` | couleur | `NODE_DEFAULT_COLOR` |
| `body` | couleur | `NODE_DEFAULT_BGCOLOR` |
| `widget-bg` | couleur | `WIDGET_BGCOLOR` |
| `widget-bg-hover` | couleur | `widget-bg`, éclairci |
| `widget-outline` | couleur | `WIDGET_OUTLINE_COLOR` |
| `widget-outline-advanced` | couleur | `WIDGET_ADVANCED_OUTLINE_COLOR` |
| `widget-label` | couleur | `WIDGET_SECONDARY_TEXT_COLOR` |
| `widget-value` | couleur | `WIDGET_TEXT_COLOR` |
| `widget-disabled` | couleur | `WIDGET_DISABLED_TEXT_COLOR` |
| `accent` | couleur | la couleur principale de ComfyUI, pour le focus et les remplissages |
| `selection` | couleur | `NODE_BOX_OUTLINE_COLOR` |
| `running` | couleur | `#0f0`, le contour d’exécution |
| `progress` | couleur | `green`, la barre le long du haut du corps |
| `progress-height` | 1 à 8 | 3 |
| `drop` | couleur | `dodgerblue`, un nœud sur lequel un fichier glissé peut être déposé |
| `error` | couleur | `NODE_ERROR_COLOUR` |

La hauteur de la barre de titre est toujours `NODE_TITLE_HEIGHT`, afin que les liens et les
positions enregistrées restent là où LiteGraph les place.

<a id="named-images"></a>
### Images nommées

`images` nomme jusqu’à 8 images, lues comme toute autre image de thème et comptées dans les mêmes
limites. Chacune devient `--omn-image-<name>`, qui contient `url(...)`. Les noms sont faits de
lettres minuscules, de chiffres et de traits d’union, et commencent par une lettre.

<a id="css"></a>
### CSS

`css` est une chaîne, ou une liste de chaînes jointes dans l’ordre. Nommez les parties d’un nœud
avec `%` :

| partie | est |
| --- | --- |
| `%node` | le nœud entier |
| `%selected`, `%running`, `%collapsed`, `%bypassed`, `%muted`, `%errored` | le nœud entier, dans cet état |
| `%frame` | le fond et la forme du nœud |
| `%header`, `%title`, `%collapse` | la barre de titre, son texte, la flèche de repli |
| `%body` | tout ce qui est sous la barre de titre |
| `%slot`, `%input`, `%output` | les lignes d’emplacements |
| `%slot-label`, `%dot` | le nom d’un emplacement et son point |
| `%widgets`, `%widget` | la zone des widgets, une ligne de widget |
| `%field`, `%label`, `%value` | un widget avec libellé, son nom, son contrôle |
| `%stepper` | les boutons − et + |
| `%textarea` | une zone de texte |
| `%badges` | les badges d’ID de nœud et de source au-dessus du titre |
| `%tabs` | les icônes des entrées avancées, d’Entrer dans le sous-graphe et d’erreur |
| `%outline` | le contour de sélection et d’exécution |
| `%resize` | les poignées des coins |
| `%thumbs`, `%thumb` | la bande de miniatures sous une image affichée, une miniature. Celle de l’image affichée porte `aria-current='true'` |
| `%image-nav` | les flèches précédent et suivant sur une image affichée, `data-om-nav='prev'` et `'next'` |

Chaque nœud porte `data-om-type`, sa classe, et `data-om-category`, son chemin de catégorie, donc
`%node[data-om-type='KSampler']` et `%node[data-om-category^='loaders']` sélectionnent par nœud.

| règle | |
| --- | --- |
| Portée | Chaque sélecteur doit commencer par une partie. Les règles s’appliquent uniquement à l’intérieur des nœuds, tant qu’OM Nodes est activé et que votre thème est actif |
| Images | `url()` est refusé. Utilisez `var(--omn-image-<name>)` |
| Refusé | `@import`, `@font-face`, `@keyframes`, `animation`, `transition`, `position: fixed` et `sticky` |
| Autorisé | `@media` et `@supports` autour des règles, `:hover`, `:focus-within`, `:has()`, `!important` |
| Taille | 48 000 caractères, 600 règles |

Un sélecteur ou une déclaration qui enfreint l’une de ces règles est ignoré et le reste se charge.
Chaque règle est testée sur chaque nœud à l’écran : terminez chaque sélecteur par une partie ou
une classe, pas par `*` ou une balise seule.

---

<a id="guarantees"></a>
## Garanties

| | |
| --- | --- |
| Rien n’est enregistré | Les couleurs d’en-tête, de titre et de texte sont appliquées pour le dessin puis annulées, elles n’entrent donc jamais dans un workflow enregistré |
| Portée limitée | Les `extras` ne s’appliquent que tant que votre thème est actif, et la géométrie est rétablie quand l’utilisateur change de thème |
| Paramètres intacts | Un thème n’écrit jamais `Comfy.LinkRenderMode` ni l’opacité des nœuds |
| Bornes | Clés inconnues ignorées, nombres vérifiés dans leur plage, aucune animation hormis les styles de liens mobiles |
| Sans paramètre | Les couleurs, dégradés, `shape`, le dessin des liens, `shadow` et `tileAlpha` s’appliquent dès que le thème est actif. `links.style` s’applique tant que le *Style des liens* est *À partir du thème* |
