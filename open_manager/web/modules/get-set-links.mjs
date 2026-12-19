import { app } from "../../../scripts/app.js";
import { panelSetting } from "./settings.mjs";
import { t, tn, currentLanguage } from "./i18n.mjs";
import { toast } from "./ui.mjs";

const SETTING = "openManager.getSetLinks";

const COMMAND = "openmanager.getSetLinks";

const LABEL = "Convert Get/Set nodes to links";

const ICON = "icon-[lucide--route]";

const MUTED = 2;

const BYPASSED = 4;

const KEPT_SHOWN = 6;

const DEPTH = 64;

const SHARED = Symbol("shared");

const FAMILIES = [
  { set: "SetNode", get: "GetNode", nested: true, ownMenu: true },
  { set: "easy setNode", get: "easy getNode", nested: false, ownMenu: false },
];

const REASONS = {
  muted: () => t("muted"),
  input: () => t("no input"),
  set: () => t("no Set"),
  shared: () => t("shared subgraph"),
  refused: () => t("link refused"),
};

function getSetOn() {
  return panelSetting(SETTING, true) !== false;
}

function roleOf(node) {
  const type = node?.type;
  if (!type) return null;
  for (const family of FAMILIES) {
    if (type === family.set) return { family, set: true };
    if (type === family.get) return { family, set: false };
  }
  return null;
}

function firstValue(values) {
  if (Array.isArray(values)) return values[0];
  if (values && typeof values === "object") return values.Constant ?? Object.values(values)[0];
  return undefined;
}

function nameOf(node) {
  const value = node.widgets?.[0]?.value
    ?? firstValue(node.widgets_values)
    ?? firstValue(node.last_serialization?.widgets_values);
  return value == null ? "" : String(value);
}

function rootGraph() {
  return app.rootGraph ?? app.graph ?? null;
}

function nodesOf(graph) {
  return graph?._nodes ?? graph?.nodes ?? [];
}

function linkOf(graph, id) {
  if (id == null || !graph) return null;
  if (typeof graph.getLink === "function") return graph.getLink(id) ?? null;
  const links = graph._links ?? graph.links;
  return (links instanceof Map ? links.get(id) : links?.[id]) ?? null;
}

function innerGraph(node) {
  return node?.subgraph && node.isSubgraphNode?.() !== false ? node.subgraph : null;
}

function registered(type) {
  return Boolean(window.LiteGraph?.registered_node_types?.[type]);
}

function survey() {
  const root = rootGraph();
  const graphs = [];
  const parents = new Map();
  const queue = root ? [root] : [];
  const seen = new Set(queue);
  while (queue.length) {
    const graph = queue.shift();
    graphs.push(graph);
    for (const node of nodesOf(graph)) {
      const inner = innerGraph(node);
      if (!inner) continue;
      if (!parents.has(inner)) parents.set(inner, new Set());
      parents.get(inner).add(graph);
      if (!seen.has(inner)) {
        seen.add(inner);
        queue.push(inner);
      }
    }
  }
  const sets = [];
  const gets = [];
  const first = new Map();
  for (const graph of graphs) {
    const named = new Map();
    first.set(graph, named);
    for (const node of nodesOf(graph)) {
      const role = roleOf(node);
      if (!role) continue;
      const entry = { node, graph, family: role.family, name: nameOf(node) };
      if (role.set) {
        sets.push(entry);
        const key = familyKey(entry.family, entry.name);
        if (entry.name && !named.has(key)) named.set(key, entry);
      } else {
        gets.push(entry);
      }
    }
  }
  const parentOf = (graph) => {
    if (graph === root) return null;
    const above = parents.get(graph);
    if (!above?.size) return null;
    return above.size === 1 ? [...above][0] : SHARED;
  };
  return { root, sets, gets, first, parentOf };
}

function familyKey(family, name) {
  return `${family.set}\u0000${name}`;
}

function resolveGet(get, found) {
  if (!get.name) return { reason: "set" };
  const key = familyKey(get.family, get.name);
  const path = [get.graph];
  let at = get.graph;
  for (let depth = 0; depth < DEPTH; depth++) {
    const set = found.first.get(at)?.get(key);
    if (set) return { set, path: path.reverse() };
    if (!get.family.nested) return { reason: "set" };
    const up = found.parentOf(at);
    if (up === SHARED) return { reason: "shared" };
    if (!up || path.includes(up)) return { reason: "set" };
    path.push(up);
    at = up;
  }
  return { reason: "set" };
}

function plan(found) {
  const bySet = new Map(found.sets.map((set) => [set, { set, gets: [] }]));
  const strays = [];
  for (const get of found.gets) {
    const resolved = resolveGet(get, found);
    if (resolved.set) bySet.get(resolved.set).gets.push({ get, path: resolved.path });
    else strays.push({ entry: get, reason: resolved.reason });
  }
  return { bySet, strays };
}

function sourceOf(set) {
  const { graph } = set;
  const link = linkOf(graph, set.node.inputs?.[0]?.link);
  if (!link) return null;
  if (graph.inputNode && link.origin_id === graph.inputNode.id) {
    const input = graph.inputs?.[link.origin_slot];
    return input ? { input, type: link.type } : null;
  }
  const node = graph.getNodeById?.(link.origin_id);
  return node ? { node, slot: link.origin_slot, type: link.type } : null;
}

function typeOf(set, source) {
  const declared = set.node.inputs?.[0]?.type;
  if (declared && declared !== "*") return String(declared);
  if (source.type && source.type !== "*") return String(source.type);
  return "*";
}

function consumers(graph, output) {
  const found = [];
  for (const id of [...(output?.links || [])]) {
    const link = linkOf(graph, id);
    if (link) found.push({ id: link.target_id, slot: link.target_slot });
  }
  return found;
}

function wire(graph, origin, target, touched) {
  const outputNode = graph.outputNode;
  if (outputNode && target.id === outputNode.id) {
    const out = graph.outputs?.[target.slot];
    if (!origin.node || typeof out?.connect !== "function") return false;
    touched.add(origin.node);
    return Boolean(out.connect(origin.node.outputs[origin.slot], origin.node));
  }
  const node = graph.getNodeById?.(target.id);
  const input = node?.inputs?.[target.slot];
  if (!input) return false;
  touched.add(node);
  if (origin.input) return Boolean(origin.input.connect(input, node));
  touched.add(origin.node);
  return Boolean(origin.node.connect(origin.slot, node, target.slot));
}

function hostSlot(host, input) {
  return (host.inputs || []).findIndex((slot) => slot._subgraphSlot === input
    || (slot._subgraphSlot && slot._subgraphSlot.id === input.id));
}

function thread(set, source, type, path, held, touched) {
  let origin = source;
  const made = [];
  for (let i = 1; i < path.length; i++) {
    const inner = path[i];
    const kept = held.get(inner);
    if (kept) {
      origin = kept;
      continue;
    }
    const outer = path[i - 1];
    if (typeof inner.addInput !== "function") return undo(made, held);
    const input = inner.addInput(set.name || type, type);
    made.push({ inner, input });
    const hosts = nodesOf(outer).filter((node) => innerGraph(node) === inner);
    const reached = hosts.length > 0 && hosts.every((host) => {
      const slot = hostSlot(host, input);
      return slot >= 0 && wire(outer, origin, { id: host.id, slot }, touched);
    });
    if (!reached) return undo(made, held);
    origin = { input };
    held.set(inner, origin);
  }
  return origin;
}

function undo(made, held) {
  for (const { inner, input } of made.reverse()) {
    held.delete(inner);
    try { inner.removeInput(input); } catch {}
  }
  return null;
}

function syncPlaceholder(node) {
  const saved = node.last_serialization;
  if (!saved || registered(node.type)) return;
  const next = { ...saved };
  if (Array.isArray(saved.inputs)) {
    next.inputs = saved.inputs.map((one, i) => ({ ...one, link: node.inputs?.[i]?.link ?? null }));
  }
  if (Array.isArray(saved.outputs)) {
    next.outputs = saved.outputs.map((one, i) => {
      const links = node.outputs?.[i]?.links;
      return { ...one, links: links?.length ? [...links] : null };
    });
  }
  node.last_serialization = next;
}

function isOff(node) {
  return node.mode === MUTED || node.mode === BYPASSED;
}

function convertSet(group, report, touched) {
  const { set, gets } = group;
  const keepAll = (reason) => {
    report.keep(set, reason);
    for (const { get } of gets) report.keep(get, reason);
  };
  if (isOff(set.node)) return keepAll("muted");
  const source = sourceOf(set);
  if (!source) return keepAll("input");
  const type = typeOf(set, source);
  const held = new Map();
  let left = 0;
  for (const { get, path } of gets) {
    if (get.node.mode === MUTED) {
      report.keep(get, "muted");
      left++;
      continue;
    }
    const origin = path.length > 1 ? thread(set, source, type, path, held, touched) : source;
    const targets = origin ? consumers(get.graph, get.node.outputs?.[0]) : [];
    const failed = origin ? targets.filter((target) => !wire(get.graph, origin, target, touched)).length : 1;
    if (failed) {
      report.keep(get, "refused");
      left++;
      continue;
    }
    get.graph.remove(get.node);
    report.removed++;
  }
  if (left) return;
  const through = consumers(set.graph, set.node.outputs?.[0]);
  if (through.some((target) => !wire(set.graph, source, target, touched))) {
    report.keep(set, "refused");
    return;
  }
  if (source.node) touched.add(source.node);
  set.graph.remove(set.node);
  report.removed++;
}

function newReport() {
  const kept = new Map();
  return {
    removed: 0,
    kept,
    keep(entry, reason) {
      const name = entry.name || t("unnamed");
      if (!kept.has(name)) kept.set(name, reason);
    },
  };
}

function listText(items) {
  try {
    return new Intl.ListFormat(currentLanguage(), { style: "long", type: "conjunction" }).format(items);
  } catch {
    return items.join(", ");
  }
}

function tell(report) {
  if (!report.removed && !report.kept.size) {
    toast(t("No Get/Set nodes to convert."));
    return;
  }
  const said = [tn(report.removed, "Replaced {count} Get/Set node with links.",
    "Replaced {count} Get/Set nodes with links.")];
  if (report.kept.size) {
    const kept = [...report.kept].map(([name, reason]) => `${name} (${REASONS[reason]()})`);
    const shown = kept.slice(0, KEPT_SHOWN);
    if (kept.length > KEPT_SHOWN) shown.push(t("{count} more", { count: kept.length - KEPT_SHOWN }));
    said.push(t("Kept: {names}.", { names: listText(shown) }));
  }
  toast(said.join(" "), { kind: report.kept.size ? "warn" : "ok", duration: report.kept.size ? 9000 : 4000 });
}

function scopeOf(grouped, picked) {
  if (!picked) return { groups: [...grouped.bySet.values()], strays: grouped.strays };
  const chosen = new Set(picked);
  const groups = new Set();
  const strays = [];
  for (const group of grouped.bySet.values()) {
    if (chosen.has(group.set.node) || group.gets.some(({ get }) => chosen.has(get.node))) groups.add(group);
  }
  for (const stray of grouped.strays) {
    if (chosen.has(stray.entry.node)) strays.push(stray);
  }
  return { groups: [...groups], strays };
}

function convertGetSet(picked = null) {
  const found = survey();
  if (!found.root) return null;
  const grouped = plan(found);
  const { groups, strays } = scopeOf(grouped, picked);
  const report = newReport();
  for (const stray of strays) report.keep(stray.entry, stray.reason);
  if (groups.length) {
    const canvas = app.canvas;
    const touched = new Set();
    canvas?.emitBeforeChange?.();
    try {
      for (const group of groups) convertSet(group, report, touched);
      for (const node of touched) {
        if (node.graph) syncPlaceholder(node);
      }
    } finally {
      canvas?.emitAfterChange?.();
      canvas?.setDirty?.(true, true);
    }
  }
  tell(report);
  return report;
}

function hasGetSet() {
  const root = rootGraph();
  if (!root) return false;
  const queue = [root];
  const seen = new Set(queue);
  while (queue.length) {
    const graph = queue.shift();
    for (const node of nodesOf(graph)) {
      if (roleOf(node)) return true;
      const inner = innerGraph(node);
      if (inner && !seen.has(inner)) {
        seen.add(inner);
        queue.push(inner);
      }
    }
  }
  return false;
}

function pickedGetSet(canvas = app.canvas, also = null) {
  const picked = new Set(Object.values(canvas?.selected_nodes || {}).filter(roleOf));
  if (also && roleOf(also)) picked.add(also);
  return [...picked];
}

function runGetSetCommand() {
  const picked = pickedGetSet();
  convertGetSet(picked.length ? picked : null);
}

const getSetCommand = {
  id: COMMAND,
  label: LABEL,
  icon: ICON,
  function: runGetSetCommand,
};

function getSetCanvasMenuItems() {
  if (!getSetOn() || !hasGetSet()) return [];
  return [null, { content: t("Convert all Get/Set nodes to links"), callback: () => convertGetSet() }];
}

function getSetNodeMenuItems(node) {
  const role = roleOf(node);
  if (!getSetOn() || !role) return [];
  if (role.family.ownMenu && registered(node.type)) return [];
  return [{ content: t("Convert to links"), callback: () => convertGetSet(pickedGetSet(app.canvas, node)) }];
}

function getSetToolboxCommands(item) {
  return getSetOn() && roleOf(item) ? [COMMAND] : [];
}

export { convertGetSet, getSetCommand, getSetCanvasMenuItems, getSetNodeMenuItems, getSetToolboxCommands };
