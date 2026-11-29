**English** · [Français](fr/INSTALL.md) · [Español](es/INSTALL.md) · [日本語](ja/INSTALL.md) · [中文](zh/INSTALL.md)

# Installing Open Manager

Two ways on your own machine, and a
[template for renting a GPU on Vast.ai](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager)
with Open Manager already in place. All but the custom node give you ComfyUI's **Extensions** button: ComfyUI draws it when it finds a manager package in
its own Python at startup, before any custom node loads.

| | As the manager | As a custom node | [On Vast.ai](#on-vastai) |
| --- | --- | --- | --- |
| Installed with | pip, into the Python ComfyUI runs on | `git clone` into `custom_nodes`, or from ComfyUI-Manager or the Comfy Registry | Nothing: it is in the template's image |
| Opens from | **Extensions**, and the **Discovery** sidebar tab | The **Discovery** sidebar tab | **Extensions**, and the **Discovery** sidebar tab |
| ComfyUI-Manager | Replaced. A `ComfyUI-Manager` folder in `custom_nodes` is skipped | Left as it is | Removed, and kept out |
| Launch flag | `--enable-manager` | None | Set by the image |

## As the manager

**Windows portable build.** In the `ComfyUI_windows_portable` folder, the one holding
`python_embeded` and `run_nvidia_gpu.bat`, run:

```bat
python_embeded\python.exe -m pip uninstall -y comfyui-manager
python_embeded\python.exe -m pip install comfyui-open-manager
```

Then open `run_nvidia_gpu.bat` (or `run_cpu.bat`) in a text editor and add `--enable-manager` to
the end of the line that starts `.\python_embeded\python.exe -s ComfyUI\main.py`, after the
flags already on it:

```bat
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
```

Save it, and start ComfyUI with that file. A whole launch file, with switches and keys, is under
[Launch files](CONFIG.md#launch-files).

**venv, conda or a manual install.** With the environment ComfyUI runs in activated:

```sh
python -m pip uninstall -y comfyui-manager
python -m pip install comfyui-open-manager
python main.py --enable-manager
```

With uv, `uv pip uninstall comfyui-manager` and `uv pip install comfyui-open-manager`. Pack
requirements then install through uv too.

**Check.** At startup the console shows `[Open Manager] enabled in place of ComfyUI-Manager`, and
**Extensions** opens Open Manager.

| If | Then |
| --- | --- |
| The console says `the comfyui-manager package must be installed first` | The install went into a different Python. Run it again with the exact `python.exe` path that message prints. Do not run the `manager_requirements.txt` command it suggests: that installs the official ComfyUI-Manager instead |
| pip answers `Requirement already satisfied` and that message stays | Add `--force-reinstall --no-deps` to the install command |
| The official manager opens | Both packages own `comfyui_manager`, and it was installed again. On a portable build Open Manager still loads; elsewhere uninstall it and install Open Manager again |
| An Open Manager folder is still in `custom_nodes` from an earlier install | Delete it, so one copy runs |

## As a custom node

```sh
cd ComfyUI/custom_nodes
git clone https://github.com/WASasquatch/open-manager-comfyui.git
```

Restart ComfyUI and open the **Discovery** tab in the sidebar. The console shows
`routes registered below /open_manager/v1/api`.

## On Vast.ai

For ComfyUI on a rented GPU. The template runs Vast's own ComfyUI image with Open Manager as its
manager, and Desktop Mode, the file browser and the resource monitor switched on. No install and
no command line:

1. Open the [ComfyUI with Open Manager](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager)
   template on Vast.ai, or
   [ComfyUI with Open Manager CUDA 13](https://cloud.vast.ai/?ref_id=285284&creator_id=285284&name=ComfyUI%20with%20Open%20Manager%20CUDA%2013)
   for machines with a CUDA 13.2 driver.
2. Pick a GPU and a disk size, and rent it.
3. Click **Open** on the instance, then **ComfyUI**.

Open Manager updates itself to its newest release each time ComfyUI starts. Keys, switches,
volumes and the rest: [VASTAI.md](../VASTAI.md).

## Updating and logs

| | |
| --- | --- |
| As the manager | `python -m pip install --upgrade comfyui-open-manager`, with `python_embeded\python.exe` in place of `python` on a portable build |
| As a custom node | `git pull` in its folder |
| From Open Manager | **Open Manager Settings** compares this copy with `pyproject.toml` on GitHub, then updates and restarts: pip as the manager, `git pull` as a clone, the GitHub archive as any other custom node, swapped in only once it is unpacked. Needs installs and GitHub left on |
| Log | `--enable-manager` writes `user/comfyui.log`, rotating to `comfyui.prev.log` and `comfyui.prev2.log`. `OPEN_MANAGER_NO_LOG=1` leaves it alone |

## Where it opens

| Interface | Way in |
|---|---|
| Current | A sidebar tab |
| Legacy menu (`Settings -> Comfy -> Use new menu -> Disabled`) | An **Open Manager** button on that menu |
| Where it replaces the manager | The top menu's **Extensions** button as well |

**Extensions** follows ComfyUI: the panel on the modern interface, the classic menu of
destinations under `--enable-manager-legacy-ui`. Override it under *What the Extensions button
opens*. Both carry every destination, and the sidebar tab is unaffected.

ComfyUI's own manager links, such as the missing-nodes panel's, open the same place. Turn on
*Use ComfyUI's Nodes Manager* to have them, and **Extensions**, open ComfyUI's Nodes Manager
instead. Every install it starts is still run by Open Manager. So are the **Install** buttons
ComfyUI shows for missing nodes, whichever is set.
