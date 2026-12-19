**English** · [Français](fr/LINKS.md) · [Español](es/LINKS.md) · [日本語](ja/LINKS.md) · [中文](zh/LINKS.md)

# Links

*Link style*, under `Settings -> Open Manager -> Links`, draws the links between nodes on the
classic canvas, Nodes 2.0 and OM Nodes. Links click, reroute, zip tie and carry their midpoint
marker as with Solid.

| Style | |
|---|---|
| From the theme | The active theme's `links.style`, or Solid. The default |
| Solid | ComfyUI's own |
| Energy conduit | A glowing core with pulses running from output to input |
| Flowing dashes | Dashes running from output to input |
| Chain | Interlocking links in the link's type colour |
| Rusty chain | Speckled rust-brown links |
| Pipes | Shaded pipes with a lip at each end |
| Fabric cord | A braided cord, its weave pointing from output to input |
| Rope | Twisted hemp |
| Beads | Beads on a thread |
| Electric arc | A flickering bolt |

*Link path* sets where links run, in any style. Clicks, the midpoint marker and zip ties follow
the drawn path.

| Path | |
|---|---|
| Link Render Mode | ComfyUI's Spline, Linear or Straight. The default |
| Circuit board | Traces with cut corners that run around nodes and each other, never under or over them. Links running close together gather side by side. Routes are laid again a moment after nodes stop moving |
| Physics | Links hang under gravity and swing when a node moves. When frames come slower than 40 a second, Chain and Rusty chain draw simpler links while they swing, and full links again once they hang still |

*Ghost links* fades each link along its own length a short way from the slots it joins, under a
slowly drifting glow. A selected node's links show in full.

*Link motion* runs the moving styles, Physics swings and the ghost glow always, only while a
workflow runs, or never. They redraw at up to 30 frames a second, less often when drawing takes
longer, and not while the tab is hidden. Zoomed out, each style draws plainer.

Zip ties, hidden links as nubs and selected nodes showing their hidden links are [Quality of Life Patches](QOL-PATCHES.md), each with its own switch.

## Get/Set nodes to links

KJNodes and Easy-Use Get and Set nodes pass a value without a visible link. *Convert all Get/Set
nodes to links* in the canvas menu replaces every pair in the workflow with real links, subgraphs
included. With Get or Set nodes selected, the route button in the selection toolbox converts only
their names, as does *Convert to links* in an Easy-Use node's menu; KJNodes nodes offer their
own. The command *Convert Get/Set nodes to links* can be given a key under Keybindings.

A Get inside a subgraph whose Set is in a parent graph is fed through a new subgraph input named
after the Set. Muted nodes, a Set with nothing connected, a Get with no Set and a Get in a
subgraph used in more than one place stay as they are, and the message after the conversion
names them. The conversion is one undo step and works when the pack is not installed.

Its switch is *Convert Get/Set nodes to links* under `Settings -> Open Manager -> Interface`.
