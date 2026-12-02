[English](../OM-NODES.md) · **Français** · [Español](../es/OM-NODES.md) · [日本語](../ja/OM-NODES.md) · [中文](../zh/OM-NODES.md)

# OM Nodes

Nodes 2.0 de ComfyUI, disposé aux tailles de nœuds classiques. Chaque widget, menu et éditeur est
celui de ComfyUI ; Open Manager change la façon dont ils sont agencés.

![Classique, Nodes 2.0 et OM Nodes](../om-nodes.png)

Activez-le depuis **OM Nodes** sous **Nodes 2.0** dans le menu de ComfyUI, ou sous
**Open Manager → Nœuds**. Il active Nodes 2.0. Le désactiver désactive de nouveau Nodes 2.0 si
c’est OM Nodes qui l’avait activé. Désactiver Nodes 2.0 désactive OM Nodes.

<a id="classic-geometry"></a>
## Géométrie classique

| | Classique | Nodes 2.0 | OM Nodes |
|---|---|---|---|
| Barre de titre | 30 | 28 | 30 |
| Ligne d’emplacement | 20 | 20 | 20 |
| Sortie de liste | une grille de neuf carrés | un carré | une grille de neuf carrés |
| Ligne de widget | 20, espacées de 4 | 24, espacées de 4 | 20, espacées de 4 |
| Widgets de texte et de fichier | 20 | 32 | 20 |
| Libellé de widget | dans le widget | sa propre colonne | dans le widget |
| Une valeur trop longue pour son widget | le libellé s’efface, puis la valeur est coupée | la valeur est coupée | le libellé s’efface, puis la valeur est coupée |
| Faire glisser un nombre | n’importe où sur le widget | sur sa valeur | n’importe où sur le widget, libellé compris |
| Nœud le plus étroit | le minimum propre au nœud | 225 | le minimum propre au nœud |
| Entrées avancées, Entrer dans le sous-graphe | aucun | un onglet de 44 px sous le nœud | une icône dans la barre de titre |
| Badges d’ID de nœud et de source | au-dessus du titre | une ligne dans le nœud | au-dessus du titre |

Un workflow construit en classique s’ouvre avec la même emprise. Rien ne se chevauche qui ne se
chevauchait pas avant, et les liens rejoignent les mêmes emplacements.

La hauteur de titre, la hauteur d’emplacement, la hauteur de widget, le rayon des coins et les
tailles de texte suivent les valeurs de LiteGraph, donc un thème qui les définit pour le classique
les définit ici aussi.

<a id="resizing"></a>
## Redimensionnement

| | |
|---|---|
| Coins | Largeur et hauteur |
| Bords gauche, droit et inférieur | Une seule dimension, avec *Redimensionner les nœuds par leurs bords latéraux et inférieur* activé |
| Plusieurs nœuds sélectionnés | La même modification pour chacun, avec *Redimensionner ensemble tous les nœuds sélectionnés* activé |
| Shift, ou l’alignement sur la grille | S’aligne sur la taille de la grille |
| Taille minimale | La largeur minimale classique du nœud, et la hauteur dont ses lignes ont besoin |
| Zones de texte | Une poignée sous chaque zone règle la hauteur de cette zone, avec *Glisser les zones de texte multiligne pour les dimensionner* activé |

Un glissement sur le point d’un emplacement démarre toujours un lien. Chaque redimensionnement est
une seule étape d’annulation.

Une zone de texte que vous avez dimensionnée garde sa hauteur quand le nœud grandit ; les zones que
vous n’avez pas dimensionnées se partagent le reste. Quand chaque zone d’un nœud est dimensionnée,
le nœud ne grandit plus que par une poignée. Double-cliquez sur une poignée, ou utilisez
**Reset text box heights** (réinitialiser les hauteurs des zones de texte) dans le menu du nœud,
pour rendre une zone au partage. Les hauteurs sont enregistrées dans le workflow et sont les mêmes
dans les nœuds classiques.

<a id="fit-to-content"></a>
## Ajuster au contenu

**Fit to content** (ajuster au contenu) dans le menu d’un nœud règle le nœud, ou chaque nœud
sélectionné, à sa largeur minimale classique et à la hauteur dont ses lignes ont besoin. La commande
`Open Manager: fit selected nodes to content` (Open Manager : ajuster les nœuds sélectionnés à leur
contenu) fait de même.

Un nœud ajouté pendant qu’OM Nodes est activé s’ajuste aussitôt à ses lignes, donc les entrées
avancées masquées ne laissent aucun espace vide. Les nœuds chargés depuis un workflow ou collés
gardent leur taille enregistrée.

<a id="images"></a>
## Images

Un nœud avec plusieurs images les affiche en grille, comme le fait Nodes 2.0. Un clic sur l’une
l’affiche en grand, avec une bande de miniatures en dessous au lieu des points de Nodes 2.0.

| | |
|---|---|
| Une miniature | Affiche cette image |
| Les flèches sur les bords gauche et droit de l’image | L’image précédente et la suivante. Elles s’affichent quand le pointeur est sur l’image |
| Gauche et Droite | L’image précédente et la suivante dans la galerie sur laquelle vous avez cliqué en dernier, sinon sur chaque nœud sélectionné |
| Le bouton de grille | Retour à la grille |

Un clic n’importe où dans une galerie lui donne le clavier. Tant qu’elle l’a, les touches fléchées
appartiennent à la galerie seule : Haut et Bas ne font rien, et les raccourcis fléchés d’autres
packs, comme le saut vers le nœud le plus proche d’Easy-Use, attendent. La dernière image mène à la
première. Les miniatures se réduisent à la moitié de leur largeur avant que la bande
défile, et la bande garde en vue la miniature de l’image affichée.

<a id="themes"></a>
## Thèmes

Les thèmes stylent OM Nodes via `extras.om` : tokens, parties nommées et CSS ciblé. Voir
[OM Nodes dans la référence des thèmes](THEMES.md#om-nodes).

<a id="comfyui-161-and-later"></a>
## ComfyUI 1.61 et versions suivantes

À partir du frontend 1.61, ComfyUI dimensionne lui-même Nodes 2.0 d’après des valeurs de thème
et fournit un thème Classic aux dimensions de LiteGraph. Là, OM Nodes active cette géométrie
classique pour la palette que vous utilisez, au lieu de restyler lui-même les nœuds : le titre
fait 30 de haut, les widgets 20, et les liens rejoignent les connecteurs là où ils sont dessinés.

Le reste de cette page décrit OM Nodes sur 1.60 et les versions antérieures. Sur 1.61 et les
versions suivantes, le redimensionnement, les images et le menu du nœud sont ceux de ComfyUI,
**Fit to content** et les poignées des zones de texte ne sont pas ajoutés, et le `extras.om`
d’un thème n’est pas appliqué.

<a id="when-comfyui-changes"></a>
## Quand ComfyUI change

OM Nodes vérifie la disposition des nœuds au démarrage. Si ComfyUI l’a changée, OM Nodes se
retire : Nodes 2.0 garde son propre aspect, l’interrupteur reste tel qu’il est réglé, et un avis
nomme le changement.
