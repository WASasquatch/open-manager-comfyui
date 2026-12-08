import { app } from "../../../../../scripts/app.js";
import { piniaStores } from "../shared.mjs";
import { i18nGlobal } from "../../command-labels.mjs";
import { el, openRowMenu } from "../../ui.mjs";
import { createFloatingPanel, floatingPanel, closeFloatingPanel } from "../../windows.mjs";
import { t } from "../../i18n.mjs";

const HIDDEN = "openManager.sidebarHidden";

const ORDER = "openManager.sidebarOrder";

const DRAG_TYPE = "application/x-om-sidebar-tab";

const TOOLBAR = "SideToolbar";

const PROP = "visibleTabIds";

const PANEL = "sidebar-editor";

const WALK_CAP = 200000;

const CSS = `
.om-sbe { display: flex; flex-direction: column; gap: 2px; padding: 8px; }
.om-sbe-row { display: flex; align-items: center; gap: 10px; padding: 6px 8px;
  border-radius: 6px; cursor: pointer; }
.om-sbe-row:hover { background: var(--om-hover); }
.om-sbe-off .om-sbe-icon, .om-sbe-off .om-sbe-name { opacity: .45; }
.om-sbe-icon { flex: none; width: 22px; height: 22px; display: inline-flex;
  align-items: center; justify-content: center; font-size: 16px; }
.om-sbe-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; }
.om-sbe-row > input { flex: none; margin: 0; cursor: pointer; }
.om-sbe-row { position: relative; }
.om-sbe-grip { flex: none; width: 8px; height: 14px; cursor: grab; opacity: .5;
  background: radial-gradient(circle, currentColor 1.1px, transparent 1.3px) 0 0 / 4px 4px; }
.om-sbe-row:hover .om-sbe-grip { opacity: .9; }
.om-sbe-dragging { opacity: .45; }
.om-sbe-above::after, .om-sbe-below::after { content: ""; position: absolute; left: 0; right: 0;
  height: 2px; background: var(--om-accent, #4493f8); pointer-events: none; }
.om-sbe-above::after { top: -1px; }
.om-sbe-below::after { bottom: -1px; }
.om-sbe-foot { display: flex; justify-content: flex-end; padding: 4px 8px 8px; }
`;

function vueApp() {
  return document.querySelector("#vue-app")?.__vue_app__ || null;
}

function tabStore() {
  return piniaStores()?.get("sidebarTab") || null;
}

function settingStore() {
  return piniaStores()?.get("setting") || null;
}

function hiddenIds() {
  let held = null;
  try { held = settingStore()?.get?.(HIDDEN); } catch {}
  return new Set(Array.isArray(held) ? held.map(String) : []);
}

async function setHidden(id, hide) {
  const now = hiddenIds();
  if (hide) now.add(id);
  else now.delete(id);
  const store = tabStore();
  if (hide && store?.activeSidebarTabId === id) store.activeSidebarTabId = null;
  try {
    await app.extensionManager.setting.set(HIDDEN, [...now]);
  } catch {}
}

let saving = null;

function savedOrder() {
  if (saving) return saving;
  let held = null;
  try { held = settingStore()?.get?.(ORDER); } catch {}
  return Array.isArray(held) ? held.map(String) : [];
}

async function setOrder(ids) {
  saving = ids;
  try {
    await app.extensionManager.setting.set(ORDER, ids);
  } catch {}
  if (saving === ids) saving = null;
}

const natural = [];

function noteNatural(tabs) {
  for (const tab of tabs) if (!natural.includes(tab.id)) natural.push(tab.id);
}

function sortTabs(tabs, order) {
  const rank = (id, list) => {
    const at = list.indexOf(id);
    return at < 0 ? Infinity : at;
  };
  return tabs.slice().sort((a, b) => (rank(a.id, order) - rank(b.id, order))
    || (rank(a.id, natural) - rank(b.id, natural)));
}

function arrange(order = savedOrder()) {
  const store = tabStore();
  const tabs = store?.sidebarTabs;
  if (!Array.isArray(tabs)) return;
  noteNatural(tabs);
  const sorted = sortTabs(tabs, order);
  if (sorted.some((tab, at) => tab !== tabs[at])) store.sidebarTabs = sorted;
}

function textOf(value) {
  try {
    const text = String((typeof value === "function" ? value() : value) || "").trim();
    const i18n = i18nGlobal();
    return text && i18n?.te?.(text) ? String(i18n.t(text)) : text;
  } catch {
    return "";
  }
}

function tabName(tab) {
  return textOf(tab.title) || textOf(tab.label) || textOf(tab.tooltip) || String(tab.id);
}

function tabIcon(tab) {
  const box = el("span", "om-sbe-icon");
  if (typeof tab.icon === "string" && tab.icon) box.appendChild(el("i", tab.icon));
  return box;
}

function nameOf(instance) {
  return instance?.type?.__name || instance?.type?.name || "";
}

function toolbars() {
  const root = document.querySelector("#vue-app")?._vnode;
  const found = [];
  const stack = root ? [root] : [];
  let steps = 0;
  while (stack.length && steps < WALK_CAP) {
    steps += 1;
    const vnode = stack.pop();
    if (!vnode || typeof vnode !== "object") continue;
    const instance = vnode.component;
    if (instance) {
      if (nameOf(instance) === TOOLBAR) found.push(instance);
      if (instance.subTree) stack.push(instance.subTree);
      continue;
    }
    if (vnode.suspense?.activeBranch) stack.push(vnode.suspense.activeBranch);
    const kids = vnode.children;
    if (!Array.isArray(kids)) continue;
    for (const kid of kids) if (kid && typeof kid === "object") stack.push(kid);
  }
  return found;
}

function poke() {
  const store = tabStore();
  if (Array.isArray(store?.sidebarTabs)) store.sidebarTabs = store.sidebarTabs.slice();
}

function rowDraggable(row, grip, list) {
  grip.draggable = true;
  const clear = () => row.classList.remove("om-sbe-above", "om-sbe-below");
  const below = (event) => {
    const box = row.getBoundingClientRect();
    return event.clientY > box.top + box.height / 2;
  };
  grip.addEventListener("dragstart", (event) => {
    event.dataTransfer.setData(DRAG_TYPE, row.dataset.tab);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setDragImage(row, 12, row.offsetHeight / 2);
    list._omDragging = row;
    row.classList.add("om-sbe-dragging");
  });
  grip.addEventListener("dragend", () => {
    row.classList.remove("om-sbe-dragging");
    list._omDragging = null;
  });
  row.addEventListener("dragover", (event) => {
    const moving = list._omDragging;
    if (!moving || moving === row) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    const after = below(event);
    row.classList.toggle("om-sbe-below", after);
    row.classList.toggle("om-sbe-above", !after);
  });
  row.addEventListener("dragleave", (event) => {
    if (!row.contains(event.relatedTarget)) clear();
  });
  row.addEventListener("drop", (event) => {
    const moving = list._omDragging;
    clear();
    if (!moving || moving === row) return;
    event.preventDefault();
    list.insertBefore(moving, below(event) ? row.nextSibling : row);
    const ids = [...list.children].map((one) => one.dataset.tab).filter(Boolean);
    arrange(ids);
    void setOrder(ids);
  });
}

function paintEditor(panel) {
  const store = tabStore();
  const hidden = hiddenIds();
  const list = el("div", "om-sbe");
  for (const tab of store?.sidebarTabs || []) {
    const row = el("label", `om-sbe-row${hidden.has(tab.id) ? " om-sbe-off" : ""}`);
    row.dataset.tab = tab.id;
    const grip = el("span", "om-sbe-grip");
    grip.setAttribute("aria-hidden", "true");
    grip.addEventListener("click", (event) => event.preventDefault());
    row.appendChild(grip);
    rowDraggable(row, grip, list);
    row.appendChild(tabIcon(tab));
    row.appendChild(el("span", "om-sbe-name", tabName(tab)));
    const box = el("input");
    box.type = "checkbox";
    box.checked = !hidden.has(tab.id);
    box.onchange = async () => {
      await setHidden(tab.id, !box.checked);
      paintEditor(panel);
    };
    row.appendChild(box);
    list.appendChild(row);
  }
  const parts = [list];
  if (savedOrder().length) {
    const foot = el("div", "om-sbe-foot");
    const reset = el("button", "om-btn", t("Default order"));
    reset.onclick = async () => {
      await setOrder([]);
      arrange([]);
      paintEditor(panel);
    };
    foot.appendChild(reset);
    parts.push(foot);
  }
  panel.body.replaceChildren(...parts);
  const shown = (store?.sidebarTabs || []).filter((tab) => !hidden.has(tab.id)).length;
  panel.setBadge(t("{shown} of {total}", { shown, total: (store?.sidebarTabs || []).length }));
}

function openEditor() {
  const panel = createFloatingPanel({ key: PANEL, title: t("Sidebar"), width: 360, height: 480 });
  panel.present();
  paintEditor(panel);
  return panel;
}

function pointAnchor(event) {
  const spot = el("div", "om-sbe-spot");
  spot.style.cssText = `position: fixed; left: ${event.clientX}px; top: ${event.clientY}px; `
    + "width: 0; height: 0; pointer-events: none;";
  document.body.appendChild(spot);
  setTimeout(() => spot.remove(), 0);
  return spot;
}

function agentTab(id) {
  try {
    const name = tabStore()?.getSourceExtensionName?.(id);
    const extensions = piniaStores()?.get("extension");
    if (!name || typeof extensions?.isAgentCreatedExtension !== "function") return false;
    const extension = (extensions.extensions || []).find((one) => one?.name === name);
    return !!extension && extensions.isAgentCreatedExtension(extension);
  } catch {
    return false;
  }
}

function onMenu(event) {
  const at = event.target instanceof Element ? event.target : null;
  const bar = at?.closest('[data-testid="side-toolbar"]');
  if (!bar) return;
  const button = at.closest('[data-testid$="-tab-button"]');
  const id = button?.dataset.testid?.slice(0, -"-tab-button".length) || "";
  if (id && agentTab(id)) return;
  event.preventDefault();
  event.stopPropagation();
  const tab = id ? (tabStore()?.sidebarTabs || []).find((one) => one.id === id) : null;
  const items = [];
  if (tab) items.push({ label: t("Hide {name}", { name: tabName(tab) }), fn: () => { void setHidden(tab.id, true); } });
  items.push({ label: t("Edit sidebar..."), fn: () => openEditor() });
  const anchor = button || pointAnchor(event);
  openRowMenu(anchor, { items, align: "left" });
}

export default {
  key: "qolSidebarEditor",
  name: "Sidebar editor",
  tooltip: "Right-click the sidebar to hide, show or reorder its buttons.",
  issues: [],
  defaultValue: true,
  verified: "1.61.17",
  check() {
    const vue = vueApp();
    if (typeof vue?.mixin !== "function" || !Array.isArray(vue._context?.mixins)) {
      return "ComfyUI's component hooks changed";
    }
    if (!Array.isArray(tabStore()?.sidebarTabs)) return "ComfyUI's sidebar store changed";
    if (typeof settingStore()?.get !== "function") return "ComfyUI's setting store changed";
    return "";
  },
  on(track) {
    const vue = vueApp();
    let live = true;
    const undos = new Set();
    const take = (instance) => {
      const raw = instance?.props?.__v_raw;
      const was = raw && Object.getOwnPropertyDescriptor(raw, PROP);
      if (!was || was.get || was.set || !was.configurable) return;
      let given = raw[PROP];
      Object.defineProperty(raw, PROP, {
        configurable: true,
        enumerable: was.enumerable,
        get() {
          if (!live) return given;
          const hidden = hiddenIds();
          if (!hidden.size) return given;
          const ids = Array.isArray(given) ? given
            : (tabStore()?.sidebarTabs || []).map((tab) => tab.id);
          return ids.filter((id) => !hidden.has(id));
        },
        set(value) {
          given = value;
        },
      });
      undos.add(() => {
        if (!Object.getOwnPropertyDescriptor(raw, PROP)?.get) return;
        Object.defineProperty(raw, PROP, {
          configurable: true, enumerable: was.enumerable, writable: true, value: given,
        });
      });
    };
    const mixin = {
      created() {
        if (nameOf(this.$) === TOOLBAR) take(this.$);
      },
    };
    vue.mixin(mixin);
    vue._context.optionsCache = new WeakMap();
    for (const instance of toolbars()) take(instance);
    poke();
    arrange();
    const stopWatch = tabStore()?.$subscribe?.(() => {
      if (live) arrange();
    }, { detached: true });
    document.addEventListener("contextmenu", onMenu, true);
    const sheet = document.createElement("style");
    sheet.textContent = CSS;
    document.head.appendChild(sheet);
    const repaint = () => {
      const panel = floatingPanel(PANEL);
      if (panel) paintEditor(panel);
    };
    const reorder = () => {
      arrange();
      repaint();
    };
    const settings = app.ui?.settings;
    settings?.addEventListener?.(`${HIDDEN}.change`, repaint);
    settings?.addEventListener?.(`${ORDER}.change`, reorder);
    track(() => {
      live = false;
      stopWatch?.();
      arrange([]);
      document.removeEventListener("contextmenu", onMenu, true);
      settings?.removeEventListener?.(`${HIDDEN}.change`, repaint);
      settings?.removeEventListener?.(`${ORDER}.change`, reorder);
      const mixins = vue._context?.mixins;
      const at = Array.isArray(mixins) ? mixins.indexOf(mixin) : -1;
      if (at >= 0) mixins.splice(at, 1);
      vue._context.optionsCache = new WeakMap();
      for (const undo of undos) undo();
      undos.clear();
      closeFloatingPanel(PANEL);
      sheet.remove();
      poke();
    });
  },
};
