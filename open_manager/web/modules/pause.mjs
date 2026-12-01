import { app } from "../../../scripts/app.js";
import { api } from "../../../scripts/api.js";
import { API } from "./base.mjs";
import { el, toast, notify, openRowMenu } from "./ui.mjs";
import { panelSetting } from "./settings.mjs";
import { dlPost, bytesText } from "./net.mjs";
import { workflowGraph, workflowGraphById, workflowOfJob, openWorkflowByPath, openWorkflows,
         activeWorkflow, workflowDocument, workflowStore } from "./workflows.mjs";
import { t } from "./i18n.mjs";

const pauseState = {
  running: false, busy: false, fixed: null, queued: new Set(), wired: false, resumable: null,
  prompts: new Map(), edited: false, checkTimer: 0,
};

const openState = { page: "", sent: "", timer: 0, askedAt: 0, ids: new WeakMap() };

const PAGE_KEY = "om-pause-page";

const OPEN_DEBOUNCE = 1500;

const OPEN_FIRST = 4000;

const NOTICE_GAP = 2000;

const RUN_MENU_WAIT = 1500;

const EDIT_CHECK_MS = 250;

const SILENT_MODES = new Set([2, 4]);

function pauseOn() {
  return panelSetting("openManager.pauseButton", true) !== false;
}

function liveOn() {
  return panelSetting("openManager.pauseLive", false) === true;
}

function resumeOn() {
  return pauseOn() || liveOn();
}

function pauseTemplate(type) {
  try {
    return (LiteGraph.createNode(type)?.widgets || []).map((widget) => ({
      name: widget.name,
      control: (widget.linkedWidgets || []).find((one) => one.name === "control_after_generate")
        ? true : false,
    }));
  } catch {
    return null;
  }
}

function controlledFromState(state) {
  const found = [];
  const definitions = new Map(
    (state?.definitions?.subgraphs || []).map((one) => [String(one.id), one]));
  const templates = new Map();
  const walk = (nodes, prefix, depth) => {
    if (depth > 8) return;
    for (const node of nodes || []) {
      const inner = definitions.get(String(node.type));
      if (inner) {
        walk(inner.nodes, `${prefix}${node.id}:`, depth + 1);
        continue;
      }
      const values = node.widgets_values;
      if (!Array.isArray(values)) continue;
      if (!templates.has(node.type)) templates.set(node.type, pauseTemplate(node.type));
      const template = templates.get(node.type);
      if (!template || template.length !== values.length) continue;
      template.forEach((widget, index) => {
        if (!widget.control) return;
        found.push({ node: `${prefix}${node.id}`, widget: widget.name,
                     canvas: values[index], control: String(values[index + 1] ?? "") });
      });
    }
  };
  walk(state?.nodes, "", 0);
  return found;
}

function liveNode(executionId) {
  const parts = String(executionId).split(":");
  let graph = app.graph;
  let node = null;
  for (let index = 0; index < parts.length; index++) {
    node = graph?.getNodeById?.(Number(parts[index])) ?? graph?.getNodeById?.(parts[index]);
    if (!node) return null;
    if (index < parts.length - 1) graph = node.subgraph;
  }
  return node;
}

function liveWidget(executionId, name) {
  return (liveNode(executionId)?.widgets || []).find((one) => one.name === name) || null;
}

function same(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => same(a[key], b[key]));
}

function samePrompt(now, then) {
  const ids = Object.keys(now || {});
  if (ids.length !== Object.keys(then || {}).length) return false;
  return ids.every((id) => now[id]?.class_type === then[id]?.class_type
    && same(now[id]?.inputs || {}, then[id]?.inputs || {}));
}

function pausedPrompt(record) {
  const key = pauseKey(record);
  if (!pauseState.prompts.has(key)) {
    pauseState.prompts.set(key, api.fetchApi(
      `${API}/pause/prompt?workflow=${encodeURIComponent(record.workflow_id)}`)
      .then((answer) => answer.json()).then((answer) => answer?.prompt || null)
      .catch(() => null));
  }
  return pauseState.prompts.get(key);
}

function looksEdited(paused) {
  for (const [id, data] of Object.entries(paused)) {
    const node = liveNode(id);
    if (!node || node.type !== data?.class_type || SILENT_MODES.has(node.mode)) return true;
    for (const [name, value] of Object.entries(data.inputs || {})) {
      if (Array.isArray(value)) continue;
      const widget = node.widgets?.find((one) => one.name === name);
      if (!widget || widget.serializeValue || widget.options?.serialize === false) continue;
      if (!same(widget.value, value)) return true;
    }
  }
  return false;
}

function checkEdited() {
  clearTimeout(pauseState.checkTimer);
  pauseState.checkTimer = setTimeout(async () => {
    const record = pauseState.resumable;
    const paused = record && record.workflow_id === String(app.graph?.id || "")
      ? await pausedPrompt(record) : null;
    const edited = !!paused && pauseState.resumable === record && looksEdited(paused);
    if (edited === pauseState.edited) return;
    pauseState.edited = edited;
    paintResume();
  }, EDIT_CHECK_MS);
}

function setWorkflowValue(workflow, executionId, name, value) {
  const parts = String(executionId).split(":");
  const definitions = new Map(
    (workflow?.definitions?.subgraphs || []).map((one) => [String(one.id), one]));
  let nodes = workflow?.nodes;
  let node = null;
  for (let index = 0; index < parts.length; index++) {
    node = (nodes || []).find((one) => String(one.id) === parts[index]);
    if (!node) return;
    if (index < parts.length - 1) nodes = definitions.get(String(node.type))?.nodes;
  }
  const template = pauseTemplate(node.type);
  const at = template ? template.findIndex((one) => one.name === name) : -1;
  if (at >= 0 && Array.isArray(node.widgets_values)
    && template.length === node.widgets_values.length) node.widgets_values[at] = value;
}

async function runAsNew(data) {
  const record = pauseState.resumable;
  if (!record || !data?.output || record.workflow_id !== String(data.workflow?.id || "")) return;
  if (pauseState.queued.has(pauseKey(record))) return;
  const paused = await pausedPrompt(record);
  if (!paused || samePrompt(data.output, paused)) return;
  let changed = false;
  for (const item of record.widgets || []) {
    const inputs = data.output[item.node]?.inputs;
    if (!inputs || !same(inputs[item.widget], item.run) || item.canvas === undefined
      || same(item.canvas, item.run)) continue;
    inputs[item.widget] = item.canvas;
    setWorkflowValue(data.workflow, item.node, item.widget, item.canvas);
    const widget = liveWidget(item.node, item.widget);
    if (widget && same(widget.value, item.run)) widget.value = item.canvas;
    changed = true;
  }
  pauseState.queued.add(pauseKey(record));
  pauseState.edited = true;
  if (changed) app.graph?.setDirtyCanvas(true, true);
  paintResume();
}

function pauseKey(record) {
  return `${record.workflow_id}:${record.created_at}`;
}

function restorePausedWidgets(record) {
  if (!record?.widgets?.length || String(app.graph?.id || "") !== record.workflow_id) return;
  if (pauseState.queued.has(pauseKey(record))) return;
  const before = app.extensionManager?.setting?.get?.("Comfy.WidgetControlMode") === "before";
  const fixed = [];
  let changed = false;
  for (const item of record.widgets) {
    const widget = liveWidget(item.node, item.widget);
    if (!widget || widget.value != item.canvas) continue;
    if (widget.value !== item.run) {
      widget.value = item.run;
      changed = true;
    }
    const control = (widget.linkedWidgets || []).find((one) => one.name === "control_after_generate");
    if (before && control && control.value !== "fixed") {
      fixed.push({ control, value: control.value });
      control.value = "fixed";
      changed = true;
    }
  }
  pauseState.fixed = fixed.length ? { key: pauseKey(record), workflow: record.workflow_id, fixed }
                                   : pauseState.fixed;
  pauseState.pendingKey = pauseKey(record);
  pauseState.pendingWorkflow = record.workflow_id;
  if (changed) app.graph.setDirtyCanvas(true, true);
}

async function readPause(workflowId) {
  try {
    const answer = await (await api.fetchApi(
      `${API}/pause?workflow=${encodeURIComponent(workflowId)}`)).json();
    return answer?.pause || null;
  } catch {
    return undefined;
  }
}

async function refreshResume() {
  const workflowId = String(app.graph?.id || "");
  const record = resumeOn() && workflowId ? await readPause(workflowId) : null;
  if (record === undefined) return null;
  if (String(app.graph?.id || "") !== workflowId) return null;
  if (!record || !pauseState.resumable || pauseKey(record) !== pauseKey(pauseState.resumable)) {
    pauseState.edited = false;
  }
  pauseState.resumable = record;
  paintResume();
  if (record) checkEdited();
  return record;
}

async function restorePauseForGraph() {
  const record = await refreshResume();
  if (record) restorePausedWidgets(record);
}

function paintResume() {
  const group = document.querySelector(".queue-button-group");
  const record = pauseState.resumable;
  const on = !!record && resumeOn() && !pauseState.running && !pauseState.busy
    && !pauseState.edited && record.workflow_id === String(app.graph?.id || "");
  for (const other of document.querySelectorAll(".om-resume")) {
    if (other !== group) other.classList.remove("om-resume");
  }
  group?.classList.toggle("om-resume", on);
}

async function forgetPause() {
  const record = pauseState.resumable;
  if (!record) return false;
  const answer = await dlPost("/pause/discard", { workflow: record.workflow_id }).catch(() => null);
  if (!answer?.ok) {
    notify("Not discarded", answer?.reason || "The pause could not be discarded.");
    return false;
  }
  const fixed = pauseState.fixed;
  if (fixed && fixed.workflow === record.workflow_id) {
    for (const one of fixed.fixed) one.control.value = one.value;
    pauseState.fixed = null;
    app.graph?.setDirtyCanvas(true, true);
  }
  if (pauseState.pendingWorkflow === record.workflow_id) pauseState.pendingWorkflow = null;
  pauseState.queued.add(pauseKey(record));
  pauseState.resumable = null;
  paintResume();
  return true;
}

async function startFresh() {
  if (!(await forgetPause())) return;
  await app.extensionManager?.command?.execute?.("Comfy.QueuePrompt");
}

function closeRunMenu() {
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
}

function injectRunMenu(menu) {
  if (menu.querySelector(".om-run-item")) return;
  const items = [...menu.querySelectorAll('[role="menuitem"], [role="menuitemradio"]')];
  const model = items.find((one) => !one.className.includes("bg-primary-background")
    && one.getAttribute("aria-checked") !== "true") || items[0];
  if (!model) return;
  const row = (label, act) => {
    const item = model.cloneNode(true);
    for (const name of ["id", "data-reka-collection-item", "data-highlighted", "data-state",
      "aria-checked"]) {
      item.removeAttribute(name);
    }
    item.setAttribute("role", "menuitem");
    item.classList.add("om-run-item");
    item.textContent = label;
    item.tabIndex = -1;
    item.addEventListener("pointerenter", () => item.setAttribute("data-highlighted", ""));
    item.addEventListener("pointerleave", () => item.removeAttribute("data-highlighted"));
    item.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeRunMenu();
      act();
    });
    return item;
  };
  const split = el("div", "om-run-split");
  split.setAttribute("role", "separator");
  const host = model.parentElement === menu ? menu : model.parentElement?.parentElement || menu;
  host.append(split, row("Start fresh", startFresh), row("Discard pause", forgetPause));
}

function awaitRunMenu(trigger) {
  let timer = 0;
  const pick = (node) => {
    if (!(node instanceof Element)) return null;
    const menu = node.matches('[role="menu"]') ? node : node.querySelector('[role="menu"]');
    if (!menu) return null;
    const by = menu.getAttribute("aria-labelledby");
    return !by || !trigger.id || by === trigger.id ? menu : null;
  };
  const watcher = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        const menu = pick(node);
        if (!menu) continue;
        watcher.disconnect();
        clearTimeout(timer);
        injectRunMenu(menu);
        return;
      }
    }
  });
  watcher.observe(document.body, { childList: true, subtree: true });
  timer = setTimeout(() => watcher.disconnect(), RUN_MENU_WAIT);
}

function wireRunMenu() {
  const opening = (event) => {
    const trigger = event.target?.closest?.('.om-resume > [data-testid="queue-mode-menu-trigger"]');
    if (!trigger) return;
    if (event.type === "keydown" && !["Enter", " ", "ArrowDown"].includes(event.key)) return;
    awaitRunMenu(trigger);
  };
  document.addEventListener("pointerdown", opening, true);
  document.addEventListener("keydown", opening, true);
}

async function runningWorkflowId() {
  try {
    const queue = await (await api.fetchApi("/queue")).json();
    const item = (queue.queue_running || [])[0];
    return String(item?.[3]?.extra_pnginfo?.workflow?.id || "");
  } catch {
    return "";
  }
}

function jobGraph(promptId) {
  const flow = workflowOfJob(promptId);
  const open = flow ? openWorkflowByPath(flow.path) : null;
  return open ? workflowGraph(open) : null;
}

async function recordLiveWidgets(promptId) {
  if (!liveOn() || !promptId) return;
  const state = jobGraph(promptId) || workflowGraphById(await runningWorkflowId());
  const widgets = state ? controlledFromState(state) : [];
  if (!widgets.length) return;
  await dlPost("/pause/live", { prompt: promptId, widgets }).catch(() => null);
}

async function pauseRun(mode) {
  if (pauseState.busy) return;
  pauseState.busy = true;
  paintPause();
  try {
    const workflowId = await runningWorkflowId();
    const state = workflowGraphById(workflowId);
    const widgets = state ? controlledFromState(state) : [];
    const answer = await dlPost("/pause", { mode, widgets });
    if (answer?.finished) {
      toast("Finished before pausing.");
      return;
    }
    if (!answer?.ok) {
      notify("Not paused", answer?.reason || "The run could not be paused.");
      return;
    }
    toast(`Paused: ${answer.nodes} node${answer.nodes === 1 ? "" : "s"}, `
          + `${bytesText(answer.bytes)}.`, { kind: "ok" });
    const record = await (await api.fetchApi(
      `${API}/pause?workflow=${encodeURIComponent(answer.workflow_id)}`)).json().catch(() => null);
    if (record?.pause) {
      if (record.pause.workflow_id === String(app.graph?.id || "")) {
        pauseState.resumable = record.pause;
        pauseState.edited = false;
      }
      restorePausedWidgets(record.pause);
      checkEdited();
    }
  } catch (error) {
    notify("Not paused", error.message || "The run could not be paused.");
  } finally {
    pauseState.busy = false;
    paintPause();
  }
}

function paintPause() {
  const button = document.querySelector(".om-pause");
  if (!button) return;
  const out = !(pauseState.running || pauseState.busy);
  button.classList.toggle("om-pause-out", out);
  button.parentElement?.classList.toggle("om-pause-on", !out);
  button.setAttribute("aria-hidden", out ? "true" : "false");
  button.tabIndex = out ? -1 : 0;
  button.disabled = out || pauseState.busy;
  button.classList.toggle("om-pause-busy", pauseState.busy);
  button.title = pauseState.busy ? "Pausing" : "Pause";
  paintResume();
}

function buildPauseButton() {
  const button = el("button", "om-pause om-pause-out");
  button.type = "button";
  button.setAttribute("aria-label", "Pause");
  button.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">'
    + '<rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/>'
    + '<rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/></svg>';
  button.onclick = () => pauseRun("boundary");
  button.oncontextmenu = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (pauseState.busy) return;
    openRowMenu(button, { align: "right", items: [
      { label: "Pause after this node", fn: () => pauseRun("boundary") },
      { label: "Pause now", fn: () => pauseRun("now") },
    ] });
  };
  return button;
}

function pauseSpot(group) {
  const trigger = group.querySelector(':scope > [data-testid="queue-mode-menu-trigger"]');
  if (trigger) return trigger;
  return group.querySelector(':scope > [data-testid="queue-button"]')?.nextElementSibling || null;
}

function mountPauseButton() {
  const present = document.querySelector(".om-pause");
  for (const group of document.querySelectorAll(".om-pause-on")) {
    if (group !== present?.parentElement) group.classList.remove("om-pause-on");
  }
  if (!pauseOn()) {
    present?.parentElement?.classList.remove("om-pause-on");
    present?.remove();
    return false;
  }
  const group = document.querySelector(".queue-button-group");
  if (!group) return false;
  const before = pauseSpot(group);
  if (present && present.parentElement === group && present.nextElementSibling === before) {
    paintPause();
    return true;
  }
  present?.parentElement?.classList.remove("om-pause-on");
  present?.remove();
  group.insertBefore(buildPauseButton(), before);
  paintPause();
  return true;
}

function pageId() {
  if (openState.page) return openState.page;
  const made = () => (crypto.randomUUID ? crypto.randomUUID()
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`);
  try {
    openState.page = sessionStorage.getItem(PAGE_KEY) || made();
    sessionStorage.setItem(PAGE_KEY, openState.page);
  } catch {
    openState.page = made();
  }
  return openState.page;
}

async function tabWorkflowId(flow, active) {
  if (active) {
    const root = String(app.rootGraph?.id || app.graph?.id || "");
    if (root) return root;
  }
  const state = String(flow?.activeState?.id || "");
  if (state) return state;
  if (openState.ids.has(flow)) return openState.ids.get(flow);
  let found = "";
  const content = flow?.content || flow?.originalContent;
  if (content) {
    try { found = String(JSON.parse(content)?.id || ""); } catch {}
  }
  if (!found && flow?.path && !flow.isTemporary) {
    found = String((await workflowDocument(flow, false).catch(() => null))?.id || "");
  }
  if (found) openState.ids.set(flow, found);
  return found;
}

async function openWorkflowIds() {
  const active = activeWorkflow();
  const ids = new Set();
  let complete = true;
  for (const flow of openWorkflows()) {
    const id = await tabWorkflowId(flow, flow === active);
    if (id) ids.add(id);
    else complete = false;
  }
  return { ids: [...ids].sort(), complete };
}

function showNotices(notices) {
  for (const one of notices || []) {
    if (!one?.saves) continue;
    toast(t("Old run saves removed: {count}, {size} freed.",
            { count: one.saves, size: bytesText(one.bytes) }));
  }
}

async function reportOpen(force = false) {
  const { ids, complete } = await openWorkflowIds();
  const key = `${complete}|${ids.join(",")}`;
  if (!force && key === openState.sent) return;
  openState.sent = key;
  openState.askedAt = Date.now();
  const answer = await dlPost("/pause/open", { page: pageId(), workflows: ids, complete })
    .catch(() => null);
  if (answer?.ok) showNotices(answer.notices);
  else openState.sent = "";
}

function reportOpenSoon(delay = OPEN_DEBOUNCE, force = false) {
  clearTimeout(openState.timer);
  openState.timer = setTimeout(() => {
    openState.timer = 0;
    reportOpen(force).catch(() => {});
  }, delay);
}

function wireOpenReports() {
  reportOpenSoon(OPEN_FIRST, true);
  try {
    workflowStore()?.$subscribe?.(() => reportOpenSoon(), { detached: true });
  } catch {
  }
  api.addEventListener("reconnected", () => reportOpenSoon(OPEN_DEBOUNCE, true));
}

function askAfterRun() {
  if (Date.now() - openState.askedAt < NOTICE_GAP) return;
  reportOpenSoon(OPEN_DEBOUNCE, true);
}

function wirePause() {
  if (pauseState.wired) return;
  pauseState.wired = true;
  wireOpenReports();
  wireRunMenu();
  const settle = (running) => {
    const ended = pauseState.running && !running;
    pauseState.running = running;
    mountPauseButton();
    if (ended) refreshResume();
  };
  api.addEventListener("execution_start", (event) => {
    settle(true);
    void recordLiveWidgets(String(event.detail?.prompt_id || ""));
  });
  api.addEventListener("execution_success", () => settle(false));
  api.addEventListener("execution_error", () => settle(false));
  api.addEventListener("execution_interrupted", () => settle(false));
  api.addEventListener("status", (event) => {
    if (event.detail?.exec_info?.queue_remaining !== 0) return;
    settle(false);
    askAfterRun();
    if (liveOn()) restorePauseForGraph();
  });
  api.addEventListener("reconnected", () => restorePauseForGraph());
  api.addEventListener("graphChanged", () => {
    if (pauseState.resumable) checkEdited();
  });
  const plain = api.queuePrompt;
  if (typeof plain === "function" && !plain.__omPause) {
    const queuePrompt = async function queuePrompt(number, data, ...rest) {
      try {
        await runAsNew(data);
      } catch (error) {
        console.warn("[Open Manager] Pause: run not checked against the pause", error);
      }
      return plain.call(this, number, data, ...rest);
    };
    queuePrompt.__omPause = true;
    api.queuePrompt = queuePrompt;
  }
  api.addEventListener("promptQueued", () => {
    const workflowId = String(app.graph?.id || "");
    if (pauseState.pendingWorkflow && pauseState.pendingWorkflow === workflowId) {
      pauseState.queued.add(pauseState.pendingKey);
      pauseState.pendingWorkflow = null;
    }
    const fixed = pauseState.fixed;
    if (fixed && fixed.workflow === workflowId) {
      for (const one of fixed.fixed) one.control.value = one.value;
      pauseState.fixed = null;
      app.graph.setDirtyCanvas(true, true);
    }
  });
  api.fetchApi("/queue").then((answer) => answer.json()).then((queue) => {
    settle((queue.queue_running || []).length > 0);
  }).catch(() => {});
}

export { restorePauseForGraph, mountPauseButton, wirePause };
