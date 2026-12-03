**English** · [Français](fr/QOL-PATCHES.md) · [Español](es/QOL-PATCHES.md) · [日本語](ja/QOL-PATCHES.md) · [中文](zh/QOL-PATCHES.md)

# Quality of Life Patches

*Quality of Life Patches* fixes faults in, and adds to, ComfyUI's own interface from Open
Manager, each with its own switch and links to the issues it answers. A patch that finds ComfyUI
changed, or already fixed, stands down and says so in the browser console.

| Patch | Default | Effect |
|---|---|---|
| Media Assets keep generation time | On | Runs write their generation time, node and subfolder onto their assets |
| Media Assets open workflows from files | On | A job no longer in history opens the workflow saved in its file |
| Media Assets show files found by scans | On | Files an asset scan adds appear in Media Assets |
| Asset scans | In their own process | Where ComfyUI catalogues models, input and output. *Alongside the server* is ComfyUI's own: a long scan, such as the first one on a large library, slows the server until it ends, the first page load most. *Before the server starts* holds ComfyUI's startup until the startup scan ends. *In their own process* runs every scan in a hidden process at below-normal priority, which quits after five idle minutes. Scans stay in ComfyUI's process where that process would not see the same folders and database, such as when a node pack changes how model files are listed |
| Media Assets delete files | Off | Deleting an output also deletes its file. Needs `OPEN_MANAGER_FILE_WRITES=1` |
| Ask before downloading template media | On | Opening a template offers the media files it is missing, with Download and Ignore, in place of ComfyUI downloading them into input. Files already in input or temp are used, not fetched |
| Template media downloads | Ask | Always leaves ComfyUI to download a template's media as it opens. Ask turns on the patch above. Never fetches nothing; the Download Manager lists what is missing |
| Keep template media in input | Off | Template media downloads to input. Off, it downloads to temp, which ComfyUI empties when it restarts, and its nodes point at `name [temp]`. Turning it on moves the open workflow's files from temp to input and points its nodes there |
| Offer missing template previews | On | When the preview packages ComfyUI's requirements name are not installed, as in a portable build that leaves them out, the template library says so and installs them after the same dependency review as a pack. After the restart, previews the browser failed to load before load again |
| Nodes Manager fits its contents | On | The Nodes Manager's frame fits its contents. On screens 3000px wide and over it otherwise cuts off the right side, close button and filters. Frontend 1.57 fits it itself |
| Subgraph nodes show promoted previews | On | A subgraph node on the classic canvas draws the latest preview promoted to it |
| Subgraph nodes keep their saved values | On | A subgraph node whose promoted widgets ComfyUI migrated loads with its saved values instead of the values they had at migration |
| Subgraph inputs and outputs move up and down | On | An input or output's menu inside a subgraph has Move Up and Move Down. Every node using the subgraph takes the new order with its links and promoted widgets, and Undo puts it back |
| Custom widgets follow their node's width | On | Custom and DOM widgets keep following their node once it has been shown in the properties panel |
| Nodes 2.0 widgets on the classic canvas | On | Curves, image compare and crop, video trim and crop, bounding boxes, colour palettes, the resolution preview and LoRA stacks work on the classic canvas, also when promoted to a subgraph. The painter, the compositor and light info show ComfyUI's own editors there. From frontend 1.58, curves and bounding boxes have undo and redo buttons, as on Nodes 2.0, and from 1.59 colour palettes and video trim and crop have them too. Stands down when [ComfyUI-Nodes2Classic](https://github.com/Nynxz/ComfyUI-Nodes2Classic) is installed |
| Self-drawn widgets keep their size when zoomed | On | On Nodes 2.0, a widget that draws itself, such as a section header, draws at its node's width when it appears while zoomed in or out. Frontend 1.57 does this itself |
| Panels fit their node and scroll | On | On Nodes 2.0, a panel widget that sets its own height, such as a value readout, opens at that height, grows and shrinks with its node, and scrolls |
| Previews hold still at the canvas edge | On | On Nodes 2.0 in Firefox, a node with both a panel widget and an image preview, such as WAS Node Suite's Image Save, no longer flickers between two layouts while the preview meets the canvas edge |
| Node error and Enter buttons in the title bar | On | On Nodes 2.0, the Error, Issues, Enter subgraph and advanced inputs buttons sit in the node's title bar in place of tabs hanging below the node. A node left with room for the tab shrinks to its content once |
| Combo lists use the room on screen | On | On Nodes 2.0, a combo's list grows into the space on screen in place of about seven options |
| Combo lists open folders as submenus | On | On Nodes 2.0, a list of files kept in folders, such as LoRAs, shows each folder as a submenu. Typing in its search box searches every file |
| Image, video and audio pickers | Grid with folders | On Nodes 2.0, the picker on Load Image, Load Video, Load Audio and other upload combos. *Grid* is ComfyUI's. *Grid with folders* opens the folders in input and output, with small previews of pictures, and a Generated file in a subfolder loads from it. Typing in its search box searches as ComfyUI does. *Plain list* is a combo list, folders as submenus, with the upload button below it |
| Right-clicking a video opens the browser's menu | On | On Nodes 2.0 and OM Nodes, right-clicking a video on a node opens the browser's menu for it, with Save video as and Open video in new tab, in place of the node's menu |
| Image menu acts on the shown image | On | On Nodes 2.0 and OM Nodes, Open Image, Copy Image and Save Image in a node's menu act on the image the node shows. ComfyUI's do nothing while any image but the first is shown |
| Hide Partner nodes | Off | Paid Partner (API) nodes, their templates and the Login button are hidden |
| Node folders and tags | On | Folder and tags in a node's right-click menu, in the Node Library and on the graph. Folders are ComfyUI's own favourites folders. Tags show beside node names in the Node Library, and `#tag` in node search lists a tag's nodes. The classic Node Library gets the search only |
| Looping animations hold still while a job runs | On | Running spinners and pulses stop redrawing until the queue is empty |
| Links share one colour table per frame | On | Drawing a link no longer copies the colour of every link type from every pack, which costs most on large graphs with many packs installed |
| Go to Node by ID | On | Opens and frames a node by ID, or by a path such as `12:5` for node 5 inside subgraph node 12. In the canvas menu, and bindable under ComfyUI's keybindings |
| Groups keep their font size | On | *Font size* in a group's menu sets that group's title size, the workflow saves it, and the title bar grows to fit. Sizes saved in older workflows come back, except 24, the old default, which draws at ComfyUI's size |
| Middle-click does not paste | On | On Linux, a middle click no longer pastes the last copied nodes |
| Zip ties | On | Dragging across links with Z held ties them into a ribbon. With Shift held as well the tie is straight: horizontal, vertical or at 45 degrees. Dragging across a tie with Z held, or double-clicking it, removes it. Ties move by dragging, and turn by dragging with Alt held, in 45 degree steps with Shift. A straight or turned tie keeps its angle until *Auto angle* in its right-click menu, where its colour is also set. Links enter a tie in the order they arrive, keep it through every tie after, and cross only past the last one; they reorder as nodes move. Hovering a tie shows a dot for each link on its outgoing side; dragging from one connects that link's output to another input, and the new link leaves through the tie and the ties before it. After [comfyui-zip-ties](https://github.com/safzanpirani/comfyui-zip-ties), whose saved ties it reads; stands down when that is installed |
| Hidden links as nubs | On | A hidden link shows a small nub in its type colour on each node's edge, in place of a type label, whether every link is hidden or only some. Hovering a nub shows the label; hovering the label shows the link |
| Selected nodes show their hidden links | On | While nodes are selected, the hidden links between them and the nodes they connect to are drawn, whether every link is hidden or only some |
| Selection box covers the whole drag | On | The box dragged to select nodes covers the whole drag while the job queue is open, in place of a line under the selection, and passes under the panels around the canvas. Frontend 1.59 does this itself |
| No frontend_only badge | On | Nodes with no Python side carry no source badge |
| Running and waiting jobs open as workflows | On | Open as workflow in new tab works on a job still running or waiting in the queue, and on that job once it finishes |
| API jobs open as workflows | On | Jobs queued with only an API prompt open as a laid-out workflow |
| Hide the workflow name box at the top level | Off | Up to frontend 1.36, the box naming the open workflow shows only inside a subgraph |
| Extension toolbox buttons show their names | On | A selection toolbox button an extension adds shows the name its extension gave it on hover |
| Context menus on Nodes 2.0 | OM Nodes | Right-clicking a node or a group on Nodes 2.0 or OM Nodes. *ComfyUI* keeps its own menus, where a group has no *Edit Group* and none of the custom node items. *OM Nodes* keeps them and adds a *Group* submenu with Title, Font size, Pin, Color and Select Nodes, the group's custom node items, and Mode, Properties and Properties Panel for a node. *Classic* opens LiteGraph's menus for nodes and groups as on the classic canvas, with custom node items under a *Custom nodes* heading |
| Sidebar editor | On | Right-click a sidebar button for *Hide*, or anywhere on the sidebar for *Edit sidebar...*: a window listing every tab, ComfyUI's own and every pack's, each with a switch. A hidden tab keeps its keyboard shortcut |
| Workflow tabs without a scrollbar | On | The tab strip drops its scrollbar. Faded edges show where more tabs are, and the mouse wheel scrolls to them |
| Workflow tabs look like tabs | On | Flat tabs side by side with a line between each, the open one marked along its top, in place of rounded buttons |
| Bottom panel docked to the edges | On | The Logs and Shortcuts panel meets the sidebar and the window's edges, with square corners, in place of floating over the canvas |
| Custom palettes keep readable buttons | On | From frontend 1.58, a colour palette without its own theme colours no longer paints buttons and fields in its node header colour, where their text can be unreadable. They take a shade of the palette's panel colour |
| Bottom panel header has no frame | On | The header of the bottom panel, where Logs opens, draws only the line under it, without ComfyUI's 3px grey border on its other three sides |
| Node search narrows every match | On | In the node search box, a category or the Comfy, Partner or Extensions filter lists every match it holds, not only those among the top 64 |
| Node search draws only the rows in view | On | Results build as they scroll into view |
| Node search waits for a pause in typing | On | Slow searches run once typing pauses |
| Use Everywhere finds nodes quickly | On | With Use Everywhere 8 on Nodes 2.0 or OM Nodes, its search of the page for every node on every frame is answered from the nodes already found, which takes back most of the frame rate it costs on large workflows. Stands down when Use Everywhere stops searching. Open Manager also says once, per Use Everywhere version, that it slows Nodes 2.0 |
| Undo steps back through every change | On | Undo and redo step through every change with Use Everywhere installed. Use Everywhere, and any pack that wraps ComfyUI's graph loader without passing on what it returns, makes ComfyUI take each undo as failed, so Ctrl+Z stopped after one step |
