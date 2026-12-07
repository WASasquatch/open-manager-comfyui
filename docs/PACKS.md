**English** · [Français](fr/PACKS.md) · [Español](es/PACKS.md) · [日本語](ja/PACKS.md) · [中文](zh/PACKS.md)

# Packs

[![Installing packs tutorial, on YouTube](video-install.jpg)](https://youtu.be/W7xUrkimnPs)

| | |
| --- | --- |
| Every version | Flagged, withheld and banned included |
| Your own repos | By URL or `owner/repo`, kept in `user/` |
| Any ref | Branch, tag or commit |
| Every `custom_nodes` folder | Packs in each `custom_nodes` path `extra_model_paths.yaml` adds are listed and managed where they are; new installs go to ComfyUI's first |
| Licences | Per pack, sortable |
| Links | Each pack in every list links to its registry page and its repository |
| Folders and tags | Installed packs grouped in folders of your own and tagged, from a pack's menu; `#tag` in the search lists a tag's packs |
| Themes | Gradients, icons, backdrops. [THEMES.md](THEMES.md) |
| Fast sync | Whole registry in seconds |

## Before you install

| | |
| --- | --- |
| Shown first | Findings, dependency changes, new nodes, hardware fit |
| Contents named | Binaries, pickles, wheels, bytecode |
| Scanned | With a VirusTotal key. [Access keys](CONFIG.md#access-keys) |

Findings reword the confirmation. A registry ban blocks Install until *Install versions the
registry has banned* is on. A pack that asks for a ComfyUI major version above yours, such as
the `>=1.0.0` pyproject templates carry, is not reported as incompatible.

### Trust

| | |
|---|---|
| Asked | Before installing a pack from GitHub, loading a workflow from a pack, or downloading a model. Registry installs too, with *Ask before installing a registry pack from an untrusted author* on |
| Answered | Once per author, or every time |
| Remembered in | `user/open_manager/trusted_authors.json` |
| Never | Hides a finding |

## Requirements

`torch`, `torchaudio`, `torchsde` and `torchvision` are never installed from a pack's
requirements: they carry the build your ComfyUI was set up with. The check before an install
reads the `requirements.txt` the install hands to pip. The install policy guards packages
ComfyUI, an installed package or another pack uses: the default leaves them as they are, and
the upgrade and downgrade choices let them move one way. A package only the pack itself uses
changes as it asks under every choice. Anything held back is named in the check and in the
install's issues, with what uses it.

A requirement whose PyPI release is NVIDIA's wheel stub installs from the index the stub names,
`pypi.nvidia.com` or `pypi.ngc.nvidia.com`; a stub naming any other index is not followed. An
install that has to replace a file the running ComfyUI holds open, as a loaded `.dll` is on
Windows, can be queued for the next start, where it runs before any pack loads.

To substitute a package, map it in `user/open_manager/pip_overrides.json`:

```json
{ "opencv-python": "opencv-python-headless>=4.9" }
```

### Optional requirements

Each group a pack offers, or all of them, after it installs or from its page, with the same
dependency check as an install. An update that leaves a chosen group short offers it again.
Optional groups follow the same rules as `requirements.txt`. The groups chosen for each pack are
kept in `user/open_manager/optional_requirements.json` and forgotten when the pack is removed.
How a pack declares them: [PACK-AUTHORS.md](PACK-AUTHORS.md#optional-requirements).

## Workflows and packs

| | |
| --- | --- |
| Workflow gaps | Missing nodes, and which pack won a duplicate name |
| Import failures | Each failed pack's error from ComfyUI's log, its traceback a click away |
| Workflow packs | Each pack the open workflow uses, with node ids to copy |
| Node Audit | Every saved workflow read for the packs and nodes it uses and how often, the packs missing nodes come from, and the packs none use, to select and switch off or uninstall. A [program](DESKTOP.md#programs) on the Start menu |

## Your GitHub list

| | |
|---|---|
| Add | By URL or as `owner/repo` |
| Behaves like | A registry pack: installs, updates, uninstalls |
| Written to | `user/open_manager/github_sources.json`, outside the pack, so it survives an uninstall |
| Remove from list | Delists and uninstalls in one step |
