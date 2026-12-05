import { app } from "../../../scripts/app.js";
import { el } from "./ui.mjs";
import { panelSetting } from "./settings.mjs";
import { programHooks, programHere, mountProgram, programIconArt, programRows } from "./programs.mjs";
import { piniaStores } from "./qol/shared.mjs";

const TAB_ID = "openmanager-nodes";

const PROGRAM = "comfy-nodes";

let started = false;

let registered = false;

let iconSheet = null;

const mounts = new Map();

function tabStore() {
  return piniaStores()?.get("sidebarTab") || null;
}

function paintIcon() {
  const row = programRows.find((one) => one.key === PROGRAM);
  const art = row ? programIconArt(row.program) : null;
  if (!art?.url) return;
  if (!iconSheet) {
    iconSheet = document.createElement("style");
    document.head.appendChild(iconSheet);
  }
  const url = JSON.stringify(art.url);
  iconSheet.textContent = art.kind === "mask"
    ? `.om-nodes-tab-icon { display: inline-block; width: 1.2rem; height: 1.2rem;
  background-color: currentColor; -webkit-mask: center / contain no-repeat url(${url});
  mask: center / contain no-repeat url(${url}); }`
    : `.om-nodes-tab-icon { display: inline-block; width: 1.2rem; height: 1.2rem;
  background: center / contain no-repeat url(${url}); }`;
}

function closeTab() {
  const store = tabStore();
  if (store?.activeSidebarTabId === TAB_ID) store.activeSidebarTabId = null;
}

function stopMount(root) {
  const held = mounts.get(root);
  if (!held) return;
  mounts.delete(root);
  held.live = false;
  held.watch?.disconnect();
  held.stop?.();
}

function render(root) {
  const had = mounts.get(root);
  if (had && root.contains(had.host)) return;
  if (had) stopMount(root);
  for (const other of [...mounts.keys()]) if (!other.isConnected) stopMount(other);
  root.style.height = "100%";
  const host = el("div", "om-nodes-dock");
  root.replaceChildren(host);
  const held = { live: true, stop: null, host, watch: null };
  mounts.set(root, held);
  held.watch = new MutationObserver(() => {
    if (!root.contains(host)) stopMount(root);
  });
  held.watch.observe(root, { childList: true });
  mountProgram(PROGRAM, host, { close: closeTab }).then((stop) => {
    if (held.live) held.stop = stop;
    else stop?.();
  }).catch(() => {});
}

function destroy() {
  for (const root of [...mounts.keys()]) stopMount(root);
}

function wanted() {
  return panelSetting("openManager.nodesSidebar", true) !== false && programHere(PROGRAM);
}

function syncNodesTab() {
  if (!started) return;
  const manager = app.extensionManager;
  if (wanted()) {
    paintIcon();
    if (registered) return;
    try {
      manager.registerSidebarTab({
        id: TAB_ID,
        icon: "om-nodes-tab-icon",
        title: "Nodes",
        tooltip: "Open Manager: Nodes",
        label: "Nodes",
        type: "custom",
        render,
        destroy,
      });
      registered = true;
    } catch {}
    return;
  }
  if (!registered) return;
  try {
    destroy();
    manager.unregisterSidebarTab(TAB_ID);
  } catch {}
  registered = false;
}

function startNodesTab() {
  if (started) return;
  started = true;
  programHooks.add(syncNodesTab);
  syncNodesTab();
}

export { startNodesTab, syncNodesTab };
