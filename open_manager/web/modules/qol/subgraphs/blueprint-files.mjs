import { app } from "../../../../../scripts/app.js";
import { api } from "../../../../../scripts/api.js";
import { t } from "../../i18n.mjs";
import { el, confirmAction, chooseAction } from "../../ui.mjs";
import { renderMissing } from "../../registry.mjs";
import { piniaStores } from "../shared.mjs";

const PREFIX = "SubgraphBlueprint.";

const BASE = "subgraphs/";

const COMMAND_ID = "openManager.importBlueprint";

const OPEN_ID = "Comfy.OpenWorkflow";

const MARK = "omBlueprintExport";

const MARKED = "[data-om-blueprint-export]";

const EDIT_ICON = ".icon-\\[lucide--square-pen\\]";

const MENU_TRIES = 30;

let enabled = false;

let fault = null;

function stores() {
  const all = piniaStores();
  return {
    subgraph: all?.get("subgraph"),
    workflow: all?.get("workflow"),
    command: all?.get("command"),
    menu: all?.get("menuItem"),
  };
}

function blueprintsReady() {
  const { subgraph, workflow } = stores();
  return typeof subgraph?.isSubgraphBlueprint === "function"
    && typeof subgraph?.isUserBlueprint === "function"
    && typeof subgraph?.fetchSubgraphs === "function"
    && typeof workflow?.attachWorkflow === "function";
}

function userBlueprints() {
  const { subgraph, workflow } = stores();
  const found = new Map();
  if (!blueprintsReady()) return found;
  for (const one of workflow?.workflows || []) {
    if (!subgraph.isSubgraphBlueprint(one)) continue;
    const name = one.filename;
    if (name && subgraph.isUserBlueprint(PREFIX + name)) found.set(name, one);
  }
  return found;
}

function notice(severity, summary, detail) {
  app.extensionManager?.toast?.add?.({ severity, summary, detail, life: 4000 });
}

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function exportBlueprint(workflow) {
  try {
    let text = typeof workflow.originalContent === "string" ? workflow.originalContent : "";
    if (!text.trim()) {
      const answer = await api.getUserData(workflow.path);
      if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
      text = await answer.text();
    }
    download(workflow.filename, text);
  } catch (error) {
    notice("error", t("Export"), String(error?.message || error));
  }
}

function labelOf(row) {
  const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  let text = "";
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement?.closest("button")) text += node.data;
  }
  return text.trim();
}

function addExport(event) {
  if (!enabled) return;
  const row = event.target?.closest?.("[role='treeitem']");
  if (!row) return;
  const edit = [...row.querySelectorAll(EDIT_ICON)].map((icon) => icon.closest("button"))
    .find((button) => button && button.closest("[role='treeitem']") === row);
  if (!edit || edit.parentElement?.querySelector(MARKED)) return;
  const workflow = userBlueprints().get(labelOf(row));
  if (!workflow) return;
  const button = edit.cloneNode(false);
  button.dataset[MARK] = "1";
  button.removeAttribute("id");
  button.setAttribute("aria-label", t("Export"));
  button.title = t("Export");
  button.replaceChildren(el("i", "icon-[lucide--download]"));
  button.addEventListener("pointerdown", (down) => down.stopPropagation());
  button.addEventListener("click", (click) => {
    click.preventDefault();
    click.stopPropagation();
    void exportBlueprint(workflow);
  });
  edit.after(button);
}

function isBlueprint(data) {
  const nodes = data?.nodes;
  const subgraphs = data?.definitions?.subgraphs;
  return Array.isArray(nodes) && nodes.length === 1 && Array.isArray(subgraphs)
    && subgraphs.some((one) => one?.id === nodes[0]?.type);
}

function missingIn(data) {
  const registered = window.LiteGraph?.registered_node_types || {};
  const subgraphs = data.definitions?.subgraphs || [];
  const own = new Set(subgraphs.map((one) => one?.id));
  const classes = new Set();
  const hints = {};
  const visit = (node) => {
    const type = node?.type;
    if (!type || own.has(type) || registered[type]) return;
    classes.add(type);
    const props = node.properties || {};
    const cnr = typeof props.cnr_id === "string" ? props.cnr_id : "";
    const aux = typeof props.aux_id === "string" ? props.aux_id : "";
    if ((cnr || aux) && !hints[type]) hints[type] = { cnr_id: cnr, aux_id: aux };
  };
  for (const subgraph of subgraphs) for (const node of subgraph?.nodes || []) visit(node);
  return { classes: [...classes], hints };
}

function pickFiles() {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.multiple = true;
    input.style.display = "none";
    input.addEventListener("change", () => {
      resolve([...(input.files || [])]);
      input.remove();
    });
    input.addEventListener("cancel", () => {
      resolve([]);
      input.remove();
    });
    document.body.appendChild(input);
    input.click();
  });
}

function blueprintClass() {
  const { subgraph, workflow } = stores();
  const one = (workflow?.workflows || []).find((item) => subgraph.isSubgraphBlueprint(item));
  return one ? one.constructor : null;
}

async function store(name, text) {
  const path = `${BASE}${name}.json`;
  const Blueprint = blueprintClass();
  if (!Blueprint) {
    await api.storeUserData(path, text, { overwrite: true, stringify: false, throwOnError: true });
    await stores().subgraph.fetchSubgraphs();
    return;
  }
  const blueprint = new Blueprint({ path, size: -1, modified: Date.now() });
  blueprint.originalContent = text;
  const loaded = await blueprint.load();
  blueprint.size = 1;
  await blueprint.save({ overwrite: true });
  stores().workflow.attachWorkflow(loaded);
}

async function importOne(file) {
  let data;
  let text;
  try {
    text = await file.text();
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (!isBlueprint(data)) {
    notice("warn", t("Not a subgraph blueprint"), file.name);
    return;
  }
  const name = file.name.replace(/\.json$/i, "").replace(/[\\/:*?"<>|]/g, "_").trim() || "Blueprint";
  if (userBlueprints().has(name)
      && !await confirmAction(t("Replace {name}?", { name }), "", t("Replace"), true)) {
    return;
  }
  try {
    await store(name, text);
  } catch (error) {
    notice("error", name, String(error?.message || error));
    return;
  }
  notice("success", t("Blueprint imported"), name);
  const missing = missingIn(data);
  if (!missing.classes.length) return;
  const list = el("div", "om-blueprint-missing");
  const shown = chooseAction(t("Missing nodes in {name}", { name }), "", [], { wide: true, extra: list });
  void renderMissing(list, missing);
  await shown;
}

async function importBlueprints() {
  if (!enabled) return;
  if (!blueprintsReady()) {
    fault?.("ComfyUI's subgraph blueprints have changed");
    return;
  }
  try {
    for (const file of await pickFiles()) await importOne(file);
  } catch (error) {
    fault?.(error);
  }
}

function fileMenu() {
  const items = stores().menu?.menuItems;
  const level = Array.isArray(items) ? items : items?.value;
  const file = (level || []).find((item) => item?.key === "File" || item?.label === "File");
  return Array.isArray(file?.items) ? file.items : null;
}

function addMenuItem() {
  const items = fileMenu();
  if (!items) return false;
  if (items.some((item) => item?.commandId === COMMAND_ID)) return true;
  const { menu, command } = stores();
  const entry = typeof menu.commandIdToMenuItem === "function"
    ? menu.commandIdToMenuItem(COMMAND_ID)
    : { label: t("Import Blueprint"), commandId: COMMAND_ID,
        command: () => command.execute(COMMAND_ID) };
  const open = items.findIndex((item) => item?.commandId === OPEN_ID);
  items.splice(open >= 0 ? open + 1 : items.length, 0, entry);
  return true;
}

function removeMenuItem() {
  const items = fileMenu();
  if (!items) return;
  const at = items.findIndex((item) => item?.commandId === COMMAND_ID);
  if (at >= 0) items.splice(at, 1);
}

export default {
  key: "qolBlueprintFiles",
  name: "Blueprints export and import",
  tooltip: "User blueprints in the Node Library get an Export button beside Edit. Import Blueprint "
    + "in the File menu adds blueprints from .json files and lists the nodes they use that are not "
    + "installed, with the packs that install them.",
  issues: [],
  defaultValue: true,
  verified: "1.62.3",
  check() {
    const { command, menu } = stores();
    if (typeof command?.registerCommand !== "function") return "ComfyUI's command store has changed";
    if (!menu) return "ComfyUI's menu has changed";
    return "";
  },
  on(track, standDown) {
    const { command } = stores();
    if (!command.isRegistered?.(COMMAND_ID)) {
      command.registerCommand({
        id: COMMAND_ID,
        label: t("Import Blueprint"),
        icon: "icon-[lucide--upload]",
        source: "Open Manager",
        function: importBlueprints,
      });
    }
    enabled = true;
    fault = standDown;
    let tries = 0;
    let timer = null;
    const place = () => {
      timer = null;
      if (!enabled || addMenuItem() || ++tries >= MENU_TRIES) return;
      timer = setTimeout(place, 1000);
    };
    place();
    document.addEventListener("mouseover", addExport, true);
    track(() => {
      enabled = false;
      fault = null;
      if (timer) clearTimeout(timer);
      document.removeEventListener("mouseover", addExport, true);
      removeMenuItem();
      for (const button of document.querySelectorAll(MARKED)) button.remove();
    });
  },
};
