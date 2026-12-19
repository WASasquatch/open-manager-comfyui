import { app } from "../../../../../scripts/app.js";
import { hostText } from "../interface/context-menus/sources.mjs";
import { HANDLE, ioNodeOf, slotOf, rowAt, tracker, settleAfterRename } from "./io-panel/panel.mjs";

const ACTION = "_onSlotMenuAction";

const SLOT = ".lg-slot";

const WIDGETS = ".lg-node-widgets";

const CONTROL = "input, textarea, select, button, a[href], [contenteditable], [role='button'], "
  + "[role='slider'], [role='spinbutton'], [role='combobox'], [role='switch'], [role='checkbox'], "
  + "[role='listbox'], [role='textbox']";

const TYPING = "input, textarea, select, [contenteditable]";

function nameAt(target) {
  const hit = rowAt(target);
  if (!hit) return null;
  if (target.closest(HANDLE) || target.closest(SLOT)) return null;
  const control = target.closest(CONTROL);
  if (control && hit.row.contains(control)) return null;
  return hit;
}

function legacy(ioNode) {
  return typeof ioNode?.[ACTION] === "function";
}

function capture(held) {
  try {
    if (typeof held?.captureCanvasState === "function") held.captureCanvasState();
    else held?.checkState?.();
  } catch {
  }
}

async function promptRename(ioNode, slot) {
  const dialog = app.extensionManager?.dialog;
  if (typeof dialog?.prompt !== "function" || typeof ioNode?.renameSlot !== "function") return;
  const current = slot.displayName ?? slot.label ?? slot.name ?? "";
  const name = await dialog.prompt({
    title: hostText("g.rename", "Rename"),
    message: hostText("g.enterNewNamePrompt", "Enter new name:"),
    defaultValue: current,
  });
  if (typeof name !== "string" || !name.trim() || name === current) return;
  ioNode.renameSlot(slot, name);
  ioNode.subgraph?.setDirtyCanvas?.(true, true);
  capture(tracker());
}

function pointAt(row) {
  const rect = row.getBoundingClientRect();
  return new MouseEvent("dblclick", {
    clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2, bubbles: true,
  });
}

function rename(ioNode, slot, event) {
  try {
    if (legacy(ioNode)) {
      settleAfterRename(ioNode.subgraph, tracker());
      ioNode[ACTION]({ content: "", value: "rename" }, slot, event);
      return;
    }
    promptRename(ioNode, slot).catch((error) => {
      console.warn("[Open Manager] Subgraph input and output rename", error);
    });
  } catch (error) {
    console.warn("[Open Manager] Subgraph input and output rename", error);
  }
}

export default {
  key: "qolSubgraphIoPanelRows",
  name: "Subgraph input and output names rename on double-click and no longer drag the panel",
  tooltip: "In a subgraph's side panels, double-clicking anywhere on an input or output's name "
    + "renames it, widget inputs included, and F2 renames the focused row. Dragging a name no "
    + "longer moves the panel or starts a link: rows reorder by their grip and links start from "
    + "the dot.",
  issues: [],
  defaultValue: true,
  verified: "1.62.3",
  check() {
    return "";
  },
  on(track) {
    const onPress = (event) => {
      if (event.button !== 0) return;
      const hit = nameAt(event.target);
      if (!hit) return;
      const { row } = hit;
      const hold = (seen) => {
        if (seen !== event) return;
        seen.preventDefault();
        seen.stopPropagation();
      };
      const keep = (seen) => {
        if (seen.pointerId === event.pointerId) seen.stopPropagation();
      };
      const end = (seen) => {
        if (seen.pointerId !== event.pointerId) return;
        window.removeEventListener("pointerup", end, true);
        window.removeEventListener("pointercancel", end, true);
        setTimeout(() => {
          row.removeEventListener("pointermove", keep);
          row.removeEventListener("pointerup", keep);
        }, 0);
      };
      row.addEventListener("pointerdown", hold, { once: true });
      row.addEventListener("pointermove", keep);
      row.addEventListener("pointerup", keep);
      window.addEventListener("pointerup", end, true);
      window.addEventListener("pointercancel", end, true);
    };
    const onDouble = (event) => {
      if (event.button !== 0 || app.canvas?.read_only) return;
      const hit = nameAt(event.target);
      if (!hit) return;
      const ioNode = ioNodeOf(hit.panel);
      const slot = slotOf(ioNode, hit.row);
      if (!slot) return;
      if (!legacy(ioNode) && !event.target.closest(WIDGETS)) return;
      event.preventDefault();
      event.stopPropagation();
      rename(ioNode, slot, event);
    };
    const onKey = (event) => {
      if (event.key !== "F2" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (app.canvas?.read_only) return;
      const target = document.activeElement;
      if (!(target instanceof Element) || target.closest(TYPING)) return;
      const hit = rowAt(target);
      if (!hit) return;
      const ioNode = ioNodeOf(hit.panel);
      const slot = slotOf(ioNode, hit.row);
      if (!slot) return;
      event.preventDefault();
      event.stopPropagation();
      rename(ioNode, slot, pointAt(hit.row));
    };
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("dblclick", onDouble, true);
    document.addEventListener("keydown", onKey, true);
    track(() => {
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("dblclick", onDouble, true);
      document.removeEventListener("keydown", onKey, true);
    });
  },
};
