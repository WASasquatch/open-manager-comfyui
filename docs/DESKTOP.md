**English** · [Français](fr/DESKTOP.md) · [Español](es/DESKTOP.md) · [日本語](ja/DESKTOP.md) · [中文](zh/DESKTOP.md)

# Desktop Mode

A desktop on a tab of its own, beside your workflows. Windows, a taskbar, a Start menu, files,
notes and programs. Off by default: launch ComfyUI with `OPEN_MANAGER_ENABLE_DESKTOP=1`, then
**Settings → Open Manager → Desktop → Desktop mode**.

[![Desktop Mode tutorial, on YouTube](video-desktop.jpg)](https://youtu.be/KkJso4RbeNw)

![The desktop](desktop.png)

Built for a ComfyUI you reach over the network: Vast.ai, RunPod, a LAN box. Files, notes and
outputs without a second tool, a second port or a second login. On Vast.ai,
[VASTAI.md](../VASTAI.md) has an image with all of it switched on.

---

## The tab

| | |
|---|---|
| Where | At the left of the workflow tab strip |
| What it covers | The graph, which is not replaced: a run still queues while the desktop is up |
| On startup | It opens when there is nothing to restore and no workflow is open |
| Coming back | This browser remembers whether it was showing, and which windows were open |
| Leaving it | Click any workflow tab, or press Escape |
| Straight to it | `#desktop` on the URL |

Turning Desktop mode on turns the taskbar on.

## The desktop

| | |
|---|---|
| Icons | Double-click to open, drag to arrange, right-click for the menu |
| Keyboard | Arrows move, Home and End jump, Enter opens, F2 renames, Delete trashes |
| Right-click | New note, new folder, new workflow shortcut, Trash, arrange icons, settings, leave |
| Wallpaper | An image from your wallpapers directory, drawn cover, contain, centre or tile |
| Taskbar | Open windows along the bottom, with a Start button at the left. It keeps the bottom edge and stays above every window; anything ComfyUI docks at the bottom, such as the pysssss image feed, sits above it |

## What is on it

| Icon | Opens | Starts |
|---|---|---|
| Node Discovery | The pack manager | on the desktop |
| Memory | What is loaded | on the desktop |
| Download Manager | The download queue | on the desktop |
| Gallery | The images and videos this install has made | on the desktop |
| Trash | What you deleted, until you empty it | on the desktop |
| Model Library | What is on disk | with **Open Manager → Library → Model Library panel** |
| Documents | Your own notes and folders | with `OPEN_MANAGER_ENABLE_FILES=1` and **Open Manager → Desktop → ComfyUI file browser** |
| Folders | Every directory ComfyUI registers | Start menu, same switch |
| Notepad | A blank note | Start menu |
| Desktop Settings | Wallpaper, icons, windows, taskbar, programs | Start menu |
| Manage Programs | What is installed and what it declares | Start menu |

Whatever you keep in your Desktop folder joins them: notes, folders and workflow shortcuts.
Anything in the Start menu can be pinned to the desktop, and anything on the desktop can be
taken off it again.

## Programs

[![Programs tutorial, on YouTube](video-programs.jpg)](https://youtu.be/LCK0tPYyV8s)

In the Start menu, and on the desktop where the program asks for it. Desktop Mode is not needed:
the Start menu comes with the taskbar, so programs open over the graph with only **Settings →
Open Manager → Windows → Taskbar along the bottom** on.

| Program | Does | Where |
|---|---|---|
| Gallery | Browse the images and videos this install has made | desktop, Start menu |
| Nodes | Search every registered node type, preview one, drag or add it to the graph | Start menu, ComfyUI, Alt+Q, sidebar |
| Workflows | Saved workflows as a list, icons or details, with folders, thumbnails and drag and drop | Start menu, ComfyUI, sidebar |
| Outputs | What this ComfyUI has made, newest first | Start menu, ComfyUI |
| Timer | How long each node takes, live, run by run, workflow by workflow | Start menu |
| Templates | ComfyUI's workflow templates, in a window | Start menu, ComfyUI |
| ComfyUI Settings | Every ComfyUI setting, in a window you can leave open | Start menu, ComfyUI |
| Console | ComfyUI's console output, live, in colour | Start menu, ComfyUI |
| Scratch | A pad for short notes | Start menu |
| Registry Report | What the Comfy Registry says about a pack version, in plain words | Start menu, or a click on a version's status label or summary |
| Node Audit | Which packs and nodes your workflows use and how often, what is missing, and the packs none use, to switch off or uninstall | Start menu |
| Attack of the Nodes | A game | Start menu, Games |
| Image Viewer | Zoom, fit, rotate, crop, save | opened by what needs it |
| Video Player | Video and audio | opened by what needs it |

Programs are directories under `open_manager/web/programs/`, each with a `manifest.json` and a
`program.mjs`. **Manage Programs** searches them by name, author or keyword, and gives each one
a page: id, author, version, whether it opens one window or several, where it appears, and what
it declares. The declaration is the author's own and is not verified. A program switched off
there is not loaded at all.

Each program on the Start menu or the desktop has a command, **Open Manager: open** and its
name, to bind under **Settings → Keybinding**. A manifest's `keys`, such as `"Alt+Q"`, is its
default shortcut, shown beside it on the Start menu; it needs Ctrl or Alt, and is skipped when
the combination is already taken.

**Nodes** opens with the search focused, and the shortcut brings it back with the search
selected. Results rank exact names first, then names that start with what is typed. Core,
Partner and Custom narrow by source. Arrow keys or a click select a node and slide out its
preview: the node as the graph draws it, with its sockets named and coloured by type, its widgets
at their defaults, and its description. Double-click, Enter or **Add to graph** puts the node at
the centre of the graph view, selects it and minimises Nodes; dragging drops it where it lands.
Escape closes the preview, then clears the search. The star in the preview, or a right-click on a
node, makes it a favourite; **Folder and tags** files it in a favourites folder and tags it.
Favourites, each folder and each tag are listed beside the categories, and `#tag` in the search
narrows to a tag. Categories form a tree: the arrow beside one opens its subcategories, and
picking a category lists every node under it. Right-click a folder to rename or delete it. The folders are ComfyUI's own
favourites, shared with its Node Library.

Nodes is also a sidebar tab, beside Discovery, under **Open Manager → Interface → Nodes in the
sidebar**. There, adding a node leaves the tab open. Where Nodes is narrow, in the sidebar or a
small window, the categories, favourites and tags fold into a button beside the source filters.

**Workflows** shows the saved workflows three ways. **List** is the folder tree, with favourites
on top. **Icons** shows one folder at a time, with its path above to click back up and a size
slider below. **Details** is the same tree with name, modified and size columns to sort by. The search box finds
workflows in every folder. In List a click opens a workflow; in Icons and Details a click
selects and a double-click opens. Ctrl and Shift select more than one. F2 renames, Delete
deletes, Enter opens, and Backspace goes up a folder in Icons.

Drag workflows and folders onto a folder, or onto a folder in the path, to move them.
Right-click a workflow for Open, Rename, Duplicate, Move to, favourites, its thumbnail and
Delete, a folder for New folder inside, Rename, Move to and Delete, and empty space for **New
folder**. Renames and moves go through ComfyUI, so open tabs and favourites follow. Favourites
are ComfyUI's own workflow bookmarks.

**New workflow**, on a folder or on empty space, makes a blank workflow there and opens it with
its name ready to type. **Folder and tags** on a workflow picks its folder and its tags. Tags
show on each workflow and in a row under the search box; click one to show only workflows with
it, or type `#tag` in the search. Tags follow renames, moves and deletes, and are suggested from
the tags given to packs and nodes.

A workflow's thumbnail is an image you choose: right-click a node showing an image in a saved
workflow and pick **Use Image as Workflow Thumbnail**, or pick **Thumbnail from image file** in
Workflows. Thumbnails are kept in `user/<user>/workflow-thumbnails/`, beside the workflows rather
than inside them, and follow renames, moves and deletes, those made in ComfyUI's own Workflows
tab included. A workflow without one shows a drawing of its own graph.

Workflows is a sidebar tab beside ComfyUI's own, under **Open Manager → Interface → Workflows in
the sidebar**. **Workflows replaces ComfyUI's Workflows tab** puts it in place of ComfyUI's tab
and gives it the W key.

To open it with a key of your own, bind **Toggle Workflow Manager Sidebar**, or **Open Manager:
open Workflows** for a window, under **Settings → Keybinding**.

**Registry Report** opens from the status label or summary of any version on a pack's page, the
installed chip in its header, the status label in its install dialog, the flagged, banned or
pending label in the Installed list, or from the Start menu. There, **Installed** lists every pack in
each `custom_nodes` folder and reports on the version installed, and the box takes a registry id, a
pyproject name, a folder name or a GitHub repository as `owner/repo` or a URL. It reads the registry's own
record for the version: a one-line verdict, each reviewer and registry note from first to last
with its category in plain words, and the automated scan grouped by what each match means, with
the file, line and surrounding code of every match. **Raw** shows the record as the registry
sent it.

**Node Audit** reads every saved workflow, for every ComfyUI user, and the workflows open in
tabs, unsaved changes included. Nodes inside subgraphs and group nodes count; a workflow saved in
API format counts too. Tiles at the top lead to their tabs.

| Tab | Shows |
|---|---|
| Packs | Each installed pack: how many of its nodes the workflows use, in how many workflows, how many are placed, and when the latest of those workflows was saved. A row opens to its nodes, each with the workflows it is in, and the nodes no workflow uses |
| Nodes | Every node type the workflows hold, by the pack it comes from, core and missing ones under their own filters |
| Missing | Node types not installed, grouped by the pack the workflows or the community node list name for them: not installed, switched off, failed to load, or newer than this ComfyUI. **Open to install** opens the pack's page |
| Workflows | Each workflow with its node, pack and missing counts. A row opens to its packs and missing nodes, and **Open** loads one of your own; one in API format opens as a new tab |
| Remove | Installed packs no workflow uses, in three lists: packs whose nodes appear in none, packs switched off or failing to load that no workflow was matched to, and packs that register no nodes |

Each list on **Remove** has its own **Select all**. **Switch off** renames the picked packs to
end in `.disabled`; **Uninstall** deletes them, saying first which are git clones. Both act only
on packs still listed, so one that matching ties to a workflow drops out of the selection. Both
run one pack at a time, report any that fail, and offer the restart. Open Manager is never listed.
A pack's own row on **Packs** has the same two buttons, and says first how many workflows use
it. A pack that changes only the interface registers no nodes, so its use cannot show in a
workflow.

**Video Player** plays what it opens and stops at the end. **Loop** or **Play next** carries
on instead, one at a time, and is remembered. Left and right arrows change file, except on the
seek bar, where they seek five seconds. Space plays and pauses; double-click goes full screen.

**Timer** measures every node on the server as it runs, including runs queued from elsewhere,
and keeps the last 48 runs. Each workflow tab that has run gets a tab, and under it a chip for
each of its runs, numbered #1, #2 and on. Bars grow while a node runs and rescale against the
slowest node. Sort by workflow order, longest or shortest. The Timer follows the workflow open on
the graph, showing its latest run, until you pick a run or a tab; **Follow** goes back to
following.

To compare, Shift-click or Ctrl-click runs: two runs of one workflow, or runs of several, since
the comparison stays put while you switch workflow tabs to add more. Shift-clicking a workflow tab
adds or removes its latest run. A comparison shows one bar per run on each node with the
difference from the first one picked, and adds a sort by largest difference. Clicking a node
frames it on the graph, switching to the workflow tab that ran it when that is open.

**Console** starts from the last 300 writes ComfyUI keeps and follows from there, holding up to
10,000 lines. Progress bars update in place, as in a terminal. Scrolling up holds the view; the
arrow returns to the latest line. **Find** narrows to the lines that match, Ctrl+F jumps to it, and
Escape clears it. **Wrap** and **Times** are remembered. **Copy** takes the selection, or every
line shown; **Save** writes every line to a `.log` file. A dashed line marks a server restart.

## Files and notes

| Group | Contains |
|---|---|
| HOME | Desktop and Documents, your own, under `user/open_manager/docs/` |
| COMFYUI | `input`, `output`, `temp`, `workflows` |
| MODELS | Every registered model folder, each path listed separately |

| | |
|---|---|
| Read | On the desktop, always. In the Folders and Documents windows, with the ComfyUI file browser switched on |
| Rename, move, delete, new folder | On the desktop, always. In the Folders and Documents windows, off by default: `OPEN_MANAGER_FILE_WRITES=1` |
| Export | One of your own files, or one of your own folders as a zip |
| Trash | Your own items are trashed and restorable. Anything else is deleted outright |
| Folder marks | A folder on the desktop takes an icon and a colour of its own. Other folders do with `OPEN_MANAGER_FILE_WRITES=1` |
| Workflows | Double-click a shortcut to load it. Drag a picture from the Gallery onto the workflow tab strip to load the graph inside it |

Notes are plain Markdown files. Notepad has an Editor tab and a View tab, and saves anywhere in
the tree. An image pasted into a note is kept in `user/open_manager/docs/.media/`. Notes and
folders on the desktop work whether or not the ComfyUI file browser is switched on.

## Windows

Every panel in Open Manager opens as a window, or centred on the page. One setting each, under
**Settings → Open Manager → Windows**. Hiding the taskbar, the Start label, and the icon and
label sizes are under **Settings → Open Manager → Desktop**.

| | Default |
|---|---|
| Pack manager, pack pages, downloads, library, memory as windows | on |
| Taskbar, and a minimise button | off |
| Hide the taskbar until the pointer nears it, or reaches the very edge when something is docked under the graph | off |
| Group windows of the same kind | off |
| Write Start on the Start button | off |
| An icon in each window title | on |
| Default window size | large |
| Aero windows | off, at 55% opacity, 18% darkening, 12 blur |
| Blur inactive windows | off, at 3 |
| Drop shadow | on |
| Title text, content text, header height | 15, 13, 44 |
| Icon size, label size | 44, 12 |

The picture above has aero windows on.

## Desktop Settings

One window, with a live preview of the desktop at the top.

| Section | Sets |
|---|---|
| Wallpaper | The image, how it fills, where it sits, and an upload |
| Icons | Icon size, label size |
| Windows | Colour, aero, blur, shadow, text sizes, default size |
| Taskbar | Show it, group it, hide it, label the Start button |
| Files | The ComfyUI file browser |
| Programs | A window each time, and the way to Manage Programs |

## Storage

What you make and how you arranged it lives under ComfyUI's `user/` directory, so it follows
the machine rather than the browser.

| What | Where |
|---|---|
| Notes, folders and shortcuts | `user/open_manager/docs/` |
| Wallpapers | `user/open_manager/wallpapers/` |
| Folder icons and colours | `user/open_manager/marks/`, `user/open_manager/marks.json` |
| Icon layout, pins, programs switched off | `user/open_manager/desktop.json` |
| What a program keeps, such as Scratch | `user/open_manager/programs/` |
| Which windows were open last time | the browser's own storage |

## Turning it off

| Switch | Effect |
|---|---|
| `OPEN_MANAGER_ENABLE_DESKTOP=1` | Offer Desktop mode. Without it the setting does nothing. Windows are unaffected |
| `OPEN_MANAGER_ENABLE_FILES=1` | Offer the Folders and Documents windows, and opening a folder on the desktop. Without it the setting does nothing. Notes are unaffected |
| `OPEN_MANAGER_FILE_WRITES=1` | Allow renaming, moving, copying, deleting, new folders and folder marks in the Folders and Documents windows, saving from the Image Viewer, and editing text files outside your own folders |

Environment variables on the machine that runs ComfyUI, read when it starts. A switch overrides
the setting it governs. `0`, or leaving it out, keeps it off. Where they go:
[Launch files](CONFIG.md#launch-files).

## Related

- [MODELS.md](MODELS.md): what is on disk.
- [DOWNLOADS.md](DOWNLOADS.md): fetching models.
- [MONITOR.md](MONITOR.md): what is loaded right now.
- [THEMES.md](THEMES.md): writing a theme.
