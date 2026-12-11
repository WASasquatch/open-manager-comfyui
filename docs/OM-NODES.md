**English** · [Français](fr/OM-NODES.md) · [Español](es/OM-NODES.md) · [日本語](ja/OM-NODES.md) · [中文](zh/OM-NODES.md)

# OM Nodes

ComfyUI's Nodes 2.0, laid out at classic node sizes. Every widget, menu and editor is ComfyUI's
own; Open Manager changes how they are arranged.

![Classic, Nodes 2.0 and OM Nodes](om-nodes.png)

Switch it on from **OM Nodes** under **Nodes 2.0** in the ComfyUI menu, or under
**Open Manager → Nodes**. It turns Nodes 2.0 on. Switching it off turns Nodes 2.0 back off if
OM Nodes was what turned it on. Switching Nodes 2.0 off switches OM Nodes off.

OM Nodes is a look. [Resizing](#resizing), [fit to content](#fit-to-content) and
[number widgets](#number-widgets) work on every Nodes 2.0 node, with OM Nodes on or off.

## Classic geometry

| | Classic | Nodes 2.0 | OM Nodes |
|---|---|---|---|
| Title bar | 30 | 28 | 30 |
| Slot row | 20 | 20 | 20 |
| List output | a grid of nine squares | a square | a grid of nine squares |
| Widget row | 20, 4 apart | 24, 4 apart | 20, 4 apart |
| Text and file widgets | 20 | 32 | 20 |
| Widget label | inside the widget | its own column | inside the widget |
| A value too long for its widget | the label gives way, then the value is cut | the value is cut | the label gives way, then the value is cut |
| Narrowest node | the node's own minimum | 225 | the node's own minimum |
| Advanced inputs, Enter subgraph | none | a 44 px tab under the node | an icon in the title bar |
| Node ID and source badges | above the title | a row inside the node | above the title |

A workflow built in classic opens at the same footprint. Nothing overlaps that did not overlap
before, and links meet the same slots.

Title height, slot height, widget height, corner radius and text sizes follow LiteGraph's
values, so a theme that sets them for classic sets them here too.

## Resizing

| | |
|---|---|
| Corners | Width and height |
| Left, right and bottom edges | One dimension, with *Resize nodes from their side and bottom edges* on |
| Several selected nodes | The same change for each, with *Resize every selected node together* on |
| Shift, or snap to grid | Snaps to the grid size |
| Smallest size | The node's minimum width, and the height its rows need |
| Text boxes | A grip under each box sets that box's height, with *Drag multiline text boxes to size them* on |

A drag within 14 screen pixels of a slot's dot starts a link at any zoom, even on an edge. Each resize is one undo step.

A text box you have sized keeps its height when the node grows; boxes you have not sized share
what is left. When every box on a node is sized, the node grows only from a grip. Double-click a
grip, or use **Reset text box heights** in the node's menu, to give a box back. Heights are saved
in the workflow and are the same in classic nodes, Nodes 2.0 and OM Nodes. A node opened at a
height too short for its sized boxes grows to fit them.

## Fit to content

**Fit to content** in a node's menu sets the node, or every selected node, to its minimum width
and the height its rows need. The `Open Manager: fit selected nodes to content` command does the
same.

## Number widgets

A drag anywhere on a number widget, its label included, changes the value, as in classic nodes.

## Images

A node with several images shows them as a grid, as Nodes 2.0 does. Clicking one shows it
large, with a strip of thumbnails under it in place of Nodes 2.0's dots.

| | |
|---|---|
| A thumbnail | Shows that image |
| The arrows on the image's left and right edges | The previous and next image. They show while the pointer is over the image |
| Left and Right | The previous and next image in the gallery you last clicked, otherwise on every selected node |
| The grid button | Back to the grid |

A click anywhere in a gallery gives it the keyboard. While it has it, the arrow keys belong to
the gallery alone: Up and Down do nothing, and arrow shortcuts from other packs, such as
Easy-Use's jump to the nearest node, wait. The last image leads to the first. Thumbnails narrow to half their width before the strip
scrolls, and the strip keeps the shown image's thumbnail in view.

## Themes

Themes style OM Nodes through `extras.om`: tokens, named parts and scoped CSS. See
[OM Nodes in the theme reference](THEMES.md#om-nodes).

## ComfyUI 1.61 and later

From frontend 1.61, ComfyUI sizes Nodes 2.0 from theme values. OM Nodes sets those values to its
own geometry for whichever palette you use and styles the nodes as on 1.60, so everything on this
page applies there too.

A text box's grip is ComfyUI's own handle, drawn as OM Nodes' grip when OM Nodes is on. Heights
are saved in the workflow both for Open Manager and for ComfyUI. A box that holds a panel, such as a list editor, keeps
the height you give it and scrolls.

<a id="om-groups"></a>
## OM Groups

**OM Groups** under **Nodes** in Open Manager's settings restyles groups to sit with OM Nodes and
Nodes 2.0: rounded corners, a header in the group's colour shading 25% lighter to the right, and
the body in the same colours at half strength. It works on the classic canvas, Nodes 2.0 and
OM Nodes, and keeps each group's own title size. Off by default in ComfyUI, on in OpenNodes UI.

## When ComfyUI changes

OM Nodes checks the node layout when it starts. If ComfyUI has changed it, OM Nodes stands
down: Nodes 2.0 keeps its own look, the switch stays as set, and a notice names the change.
