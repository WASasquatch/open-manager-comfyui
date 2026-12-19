[English](../LINKS.md) · **Français** · [Español](../es/LINKS.md) · [日本語](../ja/LINKS.md) · [中文](../zh/LINKS.md)

# Liens

*Style des liens*, sous `Paramètres -> Open Manager -> Liens`, dessine les liens entre les nœuds sur
le canevas classique, Nodes 2.0 et OM Nodes. Les liens se cliquent, se réacheminent, se lient par
collier de serrage et portent leur marqueur central comme avec Plein.

| Style | |
|---|---|
| À partir du thème | Le `links.style` du thème actif, ou Plein. Par défaut |
| Plein | Celui de ComfyUI |
| Conduit d’énergie | Un cœur lumineux parcouru d’impulsions de la sortie vers l’entrée |
| Tirets fluides | Des tirets qui courent de la sortie vers l’entrée |
| Chaîne | Des maillons entrelacés dans la couleur du type du lien |
| Chaîne rouillée | Des maillons brun rouille mouchetés |
| Tuyaux | Des tuyaux ombrés avec un rebord à chaque extrémité |
| Cordon textile | Un cordon tressé, dont le tissage pointe de la sortie vers l’entrée |
| Corde | Du chanvre torsadé |
| Perles | Des perles sur un fil |
| Arc électrique | Un éclair vacillant |

*Tracé des liens* définit le parcours des liens, quel que soit le style. Les clics, le marqueur
central et les colliers de serrage suivent le tracé dessiné.

| Tracé | |
|---|---|
| Mode de rendu du lien | Spline, Linéaire ou Droit de ComfyUI. Par défaut |
| Circuit imprimé | Des pistes aux coins coupés qui passent autour des nœuds et les unes des autres, jamais dessous ni dessus. Les liens qui courent près les uns des autres se regroupent côte à côte. Les parcours sont retracés un instant après que les nœuds cessent de bouger |
| Physique | Les liens pendent sous la gravité et se balancent quand un nœud bouge. Quand les images arrivent à moins de 40 par seconde, Chaîne et Chaîne rouillée dessinent des maillons simplifiés pendant qu’ils se balancent, puis des maillons complets dès qu’ils pendent immobiles |

*Liens fantômes* estompe chaque lien sur sa propre longueur à peu de distance des emplacements
qu’il relie, sous une lueur qui dérive lentement. Les liens d’un nœud sélectionné s’affichent en
entier.

*Animation des liens* anime les styles mobiles, les balancements de Physique et la lueur fantôme
toujours, seulement pendant l’exécution d’un workflow, ou jamais. Ils se redessinent jusqu’à
30 images par seconde, moins souvent quand le dessin prend plus de temps, et pas pendant que
l’onglet est masqué. En zoom arrière, chaque style se dessine plus simplement.

Les colliers de serrage, les liens masqués en amorces et les nœuds sélectionnés qui montrent leurs liens masqués sont des [Correctifs de confort](QOL-PATCHES.md), chacun avec son propre interrupteur.

<a id="getset-nodes-to-links"></a>
## Nœuds Get/Set en liens

Les nœuds Get et Set de KJNodes et d’Easy-Use transmettent une valeur sans lien visible.
*Convertir tous les nœuds Get/Set en liens*, dans le menu du canevas, remplace chaque paire du
workflow par de vrais liens, sous-graphes compris. Avec des nœuds Get ou Set sélectionnés, le
bouton d’itinéraire de la boîte à outils de sélection ne convertit que leurs noms, tout comme
*Convertir en liens* dans le menu d’un nœud Easy-Use ; les nœuds KJNodes proposent le leur. La
commande *Convertir les nœuds Get/Set en liens* peut recevoir un raccourci dans Raccourcis clavier.

Un Get dans un sous-graphe dont le Set se trouve dans un graphe parent est alimenté par une
nouvelle entrée de sous-graphe nommée d’après le Set. Les nœuds mis en sourdine, un Set sans
connexion, un Get sans Set et un Get dans un sous-graphe utilisé à plusieurs endroits restent tels
quels, et le message affiché après la conversion les nomme. La conversion tient en une seule
annulation et fonctionne quand le pack n’est pas installé.

Son interrupteur est *Convertir les nœuds Get/Set en liens* sous `Settings -> Open Manager -> Interface`.
