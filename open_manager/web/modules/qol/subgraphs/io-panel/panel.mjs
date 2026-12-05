import { app } from "../../../../../../scripts/app.js";
import { workflowStore } from "../../../workflows.mjs";

const PANEL = "[data-subgraph-io-panel]";

const ROW = "[data-subgraph-port]";

const HANDLE = "[data-reorder-handle]";

const INPUTS = "subgraph-input-values";

const SETTLE = 60;

function openSubgraph() {
  const graph = app.canvas?.graph;
  return graph?.inputNode && graph?.outputNode ? graph : null;
}

function ioNodeOf(panel) {
  const subgraph = openSubgraph();
  if (!subgraph) return null;
  return panel.dataset.testid === INPUTS ? subgraph.inputNode : subgraph.outputNode;
}

function slotOf(ioNode, row) {
  const index = Number(row.dataset.subgraphPort);
  const slots = ioNode?.allSlots;
  if (!Number.isInteger(index) || !Array.isArray(slots)) return null;
  const slot = slots[index];
  return slot && slot !== ioNode.emptySlot ? slot : null;
}

function rowAt(target) {
  if (!(target instanceof Element)) return null;
  const panel = target.closest(PANEL);
  const row = panel && target.closest(ROW);
  if (!row || !row.querySelector(HANDLE)) return null;
  return { panel, row };
}

function tracker() {
  try {
    return workflowStore()?.activeWorkflow?.changeTracker || null;
  } catch {
    return null;
  }
}

function capture(held) {
  try {
    if (typeof held?.captureCanvasState === "function") held.captureCanvasState();
    else held?.checkState?.();
  } catch {
  }
}

function oneStep(held, mark) {
  const queue = held?.undoQueue;
  if (!Array.isArray(queue)) return;
  if (queue.length > mark + 1) queue.splice(mark + 1);
  else if (queue.length === mark) {
    capture(held);
    if (queue.length > mark + 1) queue.splice(mark + 1);
  }
}

function markOf(held) {
  return Array.isArray(held?.undoQueue) ? held.undoQueue.length : -1;
}

function settle(held, mark) {
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => oneStep(held, mark), SETTLE)));
}

function settleAfterRename(subgraph, held) {
  const events = subgraph?.events;
  if (typeof events?.addEventListener !== "function") return;
  const names = ["renaming-input", "renaming-output"];
  const done = () => {
    for (const name of names) events.removeEventListener(name, done);
    settle(held, markOf(held));
  };
  for (const name of names) events.addEventListener(name, done, { once: true });
  setTimeout(() => {
    for (const name of names) events.removeEventListener(name, done);
  }, 120000);
}

export { HANDLE, ROW, ioNodeOf, slotOf, rowAt, tracker, markOf, settle, settleAfterRename };
