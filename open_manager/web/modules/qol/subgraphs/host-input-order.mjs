import { piniaStores, graphNodes } from "../shared.mjs";

const REORDERED = "inputs-reordered";

const CHANGED = "subgraph node links no longer move the way this patch expects";

const queued = new Set();

const listening = new Map();

let active = false;

let stop = null;

let guarded = null;

function linkOf(graph, id) {
  if (id == null || !graph) return null;
  if (typeof graph.getLink === "function") return graph.getLink(id) || null;
  const links = graph.links;
  return (typeof links?.get === "function" ? links.get(id) : links?.[id]) || null;
}

function hostsOf(subgraph) {
  const root = subgraph.rootGraph;
  const graphs = root ? [root, ...(root.subgraphs?.values?.() || [])] : [];
  return graphs.flatMap((graph) => graph?.nodes || graph?._nodes || [])
    .filter((node) => node?.subgraph === subgraph && node.isSubgraphNode?.());
}

function orderOf(host) {
  const bound = [];
  for (const slot of host.subgraph.inputs) {
    const owner = host.inputs.find((input) => input._subgraphSlot === slot);
    if (owner && !bound.includes(owner)) bound.push(owner);
  }
  const owners = bound.filter((owner) => owner._subgraphSlot.linkIds?.length
    || !bound.some((parent) => parent !== owner && owner.name.startsWith(`${parent.name}.`)));
  const placed = new Set(owners);
  const ordered = [];
  for (const owner of owners) {
    ordered.push(owner);
    for (const input of host.inputs) {
      if (placed.has(input) || !input.name.startsWith(`${owner.name}.`)) continue;
      ordered.push(input);
      placed.add(input);
    }
  }
  for (const input of host.inputs) {
    if (!placed.has(input)) ordered.push(input);
  }
  return ordered;
}

function syncWidgetOrder(host) {
  const store = piniaStores()?.get("widgetValue");
  const rootId = host.rootGraph?.id;
  if (typeof store?.setNodeWidgetOrder !== "function" || !rootId) return;
  store.setNodeWidgetOrder(rootId, host.id, host.inputs.flatMap((input) => {
    const id = input.widgetId ?? host.getWidgetFromSlot?.(input)?.widgetId;
    return id ? [id] : [];
  }));
}

function relink(host, ordered) {
  const linkAt = new Map();
  const inputLink = window.LiteGraph?.LGraphNode?.prototype?.getInputLink;
  host.inputs.forEach((input, slot) => {
    const link = typeof inputLink === "function"
      ? inputLink.call(host, slot)
      : linkOf(host.graph, input.link);
    if (link && String(link.target_id) === String(host.id)) linkAt.set(input, link);
  });
  const moves = ordered.flatMap((input, slot) => (linkAt.has(input) ? [{ link: linkAt.get(input), slot }] : []));
  const scoped = moves.filter(({ link }) => link._graphScope && link._state);
  if (scoped.length) {
    const store = piniaStores()?.get("link");
    if (typeof store?.updateEndpoints !== "function") {
      stop?.(CHANGED);
      return false;
    }
    const result = store.updateEndpoints(scoped[0].link._graphScope, scoped.map(({ link, slot }) => ({
      topology: link._state, patch: { targetNodeId: host.id, targetSlot: slot },
    })));
    if (!result?.ok) {
      console.warn("[Open Manager] Subgraph node input order: links kept their slots", result?.error);
      return false;
    }
  }
  for (const { link, slot } of moves) {
    if (!scoped.some((one) => one.link === link)) link.target_slot = slot;
  }
  return true;
}

function follow(host) {
  const subgraph = host?.subgraph;
  if (!active || !host.graph || !Array.isArray(subgraph?.inputs) || !Array.isArray(host.inputs)) return;
  listen(subgraph);
  const ordered = orderOf(host);
  if (ordered.every((input, slot) => input === host.inputs[slot])) return;
  if (!relink(host, ordered)) return;
  host.inputs.splice(0, host.inputs.length, ...ordered);
  syncWidgetOrder(host);
  host._setConcreteSlots?.();
  host.setDirtyCanvas?.(true, true);
}

function flush() {
  const hosts = [...queued];
  queued.clear();
  for (const host of hosts) {
    try {
      follow(host);
    } catch (error) {
      console.warn("[Open Manager] Subgraph node input order", error);
    }
  }
}

function schedule(host) {
  if (!active || !host?.isSubgraphNode?.()) return;
  if (!queued.size) queueMicrotask(flush);
  queued.add(host);
}

function guardRemoval(subgraph) {
  if (guarded) return;
  let proto = Object.getPrototypeOf(subgraph);
  while (proto && !Object.hasOwn(proto, "removeInput")) proto = Object.getPrototypeOf(proto);
  if (typeof proto?.removeInput !== "function") return;
  const before = proto.removeInput;
  const mine = function removeInput(input, ...rest) {
    const stubs = [];
    if (active && Array.isArray(this.inputs) && this.inputs.includes(input)) {
      for (const host of hostsOf(this)) {
        if (host.inputs.some((one) => one._subgraphSlot === input)) continue;
        const stub = { name: input.name, type: input.type, link: null, _subgraphSlot: input };
        host.inputs.push(stub);
        stubs.push([host, stub]);
      }
    }
    try {
      return before.call(this, input, ...rest);
    } finally {
      for (const [host, stub] of stubs) {
        const at = host.inputs.indexOf(stub);
        if (at >= 0) host.inputs.splice(at, 1);
      }
    }
  };
  proto.removeInput = mine;
  guarded = () => {
    if (proto.removeInput === mine) proto.removeInput = before;
  };
}

function listen(subgraph) {
  guardRemoval(subgraph);
  const events = subgraph.events;
  if (listening.has(events) || typeof events?.addEventListener !== "function") return;
  const onReorder = () => {
    for (const host of hostsOf(subgraph)) schedule(host);
  };
  events.addEventListener(REORDERED, onReorder);
  listening.set(events, onReorder);
}

function wrap(base, name) {
  const before = base[name];
  const mine = function (...args) {
    const result = before.apply(this, args);
    if (active) schedule(this);
    return result;
  };
  base[name] = mine;
  return () => {
    if (base[name] === mine) base[name] = before;
  };
}

export default {
  key: "qolSubgraphHostInputOrder",
  name: "Subgraph nodes keep their inputs in the subgraph's order",
  tooltip: "A subgraph node lists its inputs in the order of the subgraph's input panel, with "
    + "their links, when it loads and whenever that panel is reordered. Removing a row from the panel "
    + "never removes a different input from the node.",
  issues: [],
  defaultValue: true,
  verified: "1.61.21",
  check() {
    const proto = window.LiteGraph?.LGraphNode?.prototype;
    if (typeof proto?.configure !== "function" || typeof proto?.addInput !== "function") {
      return "the canvas is not ready";
    }
    return "";
  },
  on(track, standDown) {
    const base = window.LiteGraph.LGraphNode.prototype;
    active = true;
    stop = standDown;
    const undo = [wrap(base, "configure"), wrap(base, "addInput")];
    graphNodes().forEach(schedule);
    track(() => {
      active = false;
      stop = null;
      undo.forEach((one) => one());
      queued.clear();
      for (const [events, onReorder] of listening) events.removeEventListener?.(REORDERED, onReorder);
      listening.clear();
      guarded?.();
      guarded = null;
    });
  },
};
