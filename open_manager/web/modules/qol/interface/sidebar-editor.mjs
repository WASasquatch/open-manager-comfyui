import { app } from "../../../../../scripts/app.js";
import { piniaStores } from "../shared.mjs";
import { i18nGlobal } from "../../command-labels.mjs";
import { el, openRowMenu } from "../../ui.mjs";
import { createFloatingPanel, floatingPanel, closeFloatingPanel } from "../../windows.mjs";

const HIDDEN = "openManager.sidebarHidden";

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

function paintEditor(panel) {
  const store = tabStore();
  const hidden = hiddenIds();
  const list = el("div", "om-sbe");
  for (const tab of store?.sidebarTabs || []) {
    const row = el("label", `om-sbe-row${hidden.has(tab.id) ? " om-sbe-off" : ""}`);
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
  panel.body.replaceChildren(list);
  const shown = (store?.sidebarTabs || []).filter((tab) => !hidden.has(tab.id)).length;
  panel.setBadge(`${shown} of ${(store?.sidebarTabs || []).length}`);
}

function openEditor() {
  const panel = createFloatingPanel({ key: PANEL, title: "Sidebar", width: 360, height: 480 });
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

function onMenu(event) {
  const at = event.target instanceof Element ? event.target : null;
  const bar = at?.closest('[data-testid="side-toolbar"]');
  if (!bar) return;
  event.preventDefault();
  event.stopPropagation();
  const button = at.closest('[data-testid$="-tab-button"]');
  const id = button?.dataset.testid?.slice(0, -"-tab-button".length) || "";
  const tab = id ? (tabStore()?.sidebarTabs || []).find((one) => one.id === id) : null;
  const items = [];
  if (tab) items.push({ label: `Hide ${tabName(tab)}`, fn: () => { void setHidden(tab.id, true); } });
  items.push({ label: "Edit sidebar...", fn: () => openEditor() });
  const anchor = button || pointAnchor(event);
  openRowMenu(anchor, { items, align: "left" });
}

export default {
  key: "qolSidebarEditor",
  name: "Sidebar editor",
  tooltip: "Right-click the sidebar to hide or show its buttons.",
  issues: [],
  defaultValue: true,
  verified: "1.59.15",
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
    document.addEventListener("contextmenu", onMenu, true);
    const sheet = document.createElement("style");
    sheet.textContent = CSS;
    document.head.appendChild(sheet);
    const repaint = () => {
      const panel = floatingPanel(PANEL);
      if (panel) paintEditor(panel);
    };
    const settings = app.ui?.settings;
    settings?.addEventListener?.(`${HIDDEN}.change`, repaint);
    track(() => {
      live = false;
      document.removeEventListener("contextmenu", onMenu, true);
      settings?.removeEventListener?.(`${HIDDEN}.change`, repaint);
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
