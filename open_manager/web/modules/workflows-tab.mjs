import { app } from "../../../scripts/app.js";
import { el } from "./ui.mjs";
import { panelSetting } from "./settings.mjs";
import { programHooks, programHere, mountProgram, programIconArt, programRows } from "./programs.mjs";
import { piniaStores } from "./qol/shared.mjs";

const TAB_ID = "openmanager-workflows";

const HOST_ID = "workflows";

const PROGRAM = "comfy-workflows";

let started = false;

let shown = "";

let hostTab = null;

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
    ? `.om-workflows-tab-icon { display: inline-block; width: 1.2rem; height: 1.2rem;
  background-color: currentColor; -webkit-mask: center / contain no-repeat url(${url});
  mask: center / contain no-repeat url(${url}); }`
    : `.om-workflows-tab-icon { display: inline-block; width: 1.2rem; height: 1.2rem;
  background: center / contain no-repeat url(${url}); }`;
}

function closeTab() {
  const store = tabStore();
  if (store?.activeSidebarTabId === shown) store.activeSidebarTabId = null;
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
  const host = el("div", "om-workflows-dock");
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

function ourTab(id) {
  const tab = {
    id,
    icon: "om-workflows-tab-icon",
    title: "Workflow Manager",
    tooltip: "Open Manager: Workflows",
    label: "Workflows",
    type: "custom",
    render,
    destroy,
  };
  if (id === HOST_ID && hostTab) {
    tab.title = hostTab.title;
    tab.label = hostTab.label;
    tab.iconBadge = hostTab.iconBadge;
  }
  return tab;
}

function wanted() {
  if (!programHere(PROGRAM)) return "";
  if (panelSetting("openManager.workflowsReplace", false) === true) return HOST_ID;
  return panelSetting("openManager.workflowsSidebar", true) !== false ? TAB_ID : "";
}

function swapHost(store, next) {
  const tabs = store.sidebarTabs;
  if (!Array.isArray(tabs)) return false;
  const at = tabs.findIndex((tab) => tab.id === HOST_ID);
  if (at < 0) return false;
  const copy = [...tabs];
  copy.splice(at, 1, next);
  const open = store.activeSidebarTabId === HOST_ID;
  if (open) store.activeSidebarTabId = null;
  store.sidebarTabs = copy;
  if (open) requestAnimationFrame(() => { store.activeSidebarTabId = HOST_ID; });
  return true;
}

function takeDown(store) {
  if (shown === TAB_ID) {
    try {
      destroy();
      app.extensionManager.unregisterSidebarTab(TAB_ID);
    } catch {}
  } else if (shown === HOST_ID && hostTab) {
    destroy();
    swapHost(store, hostTab);
  }
  shown = "";
}

function syncWorkflowsTab() {
  if (!started) return;
  const store = tabStore();
  const next = wanted();
  if (next === shown) return;
  if (shown) takeDown(store);
  if (!next) return;
  paintIcon();
  if (next === HOST_ID) {
    const held = store?.sidebarTabs?.find?.((tab) => tab.id === HOST_ID);
    if (!held) return;
    if (held.render !== render) hostTab = held;
    if (swapHost(store, ourTab(HOST_ID))) shown = HOST_ID;
    return;
  }
  try {
    app.extensionManager.registerSidebarTab(ourTab(TAB_ID));
    shown = TAB_ID;
  } catch {}
}

function startWorkflowsTab() {
  if (started) return;
  started = true;
  programHooks.add(syncWorkflowsTab);
  syncWorkflowsTab();
}

export { startWorkflowsTab, syncWorkflowsTab };
