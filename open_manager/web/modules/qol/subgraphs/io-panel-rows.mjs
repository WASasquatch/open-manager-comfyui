import { app } from "../../../../../scripts/app.js";
import { HANDLE, ioNodeOf, slotOf, rowAt, tracker, settleAfterRename } from "./io-panel/panel.mjs";

const ACTION = "_onSlotMenuAction";

const SLOT = ".lg-slot";

const CONTROL = "input, textarea, select, button, a[href], [contenteditable], [role='button'], "
  + "[role='slider'], [role='spinbutton'], [role='combobox'], [role='switch'], [role='checkbox'], "
  + "[role='listbox'], [role='textbox']";

const CHANGED = "subgraph slots are no longer renamed the way this patch expects";

function nameAt(target) {
  const hit = rowAt(target);
  if (!hit) return null;
  if (target.closest(HANDLE) || target.closest(SLOT)) return null;
  const control = target.closest(CONTROL);
  if (control && hit.row.contains(control)) return null;
  return hit;
}

export default {
  key: "qolSubgraphIoPanelRows",
  name: "Subgraph input and output names rename on double-click and no longer drag the panel",
  tooltip: "In a subgraph's side panels, double-clicking anywhere on an input or output's name "
    + "renames it, not only at its far end. Dragging a name no longer moves the panel or starts "
    + "a link: rows reorder by their grip and links start from the dot.",
  issues: [],
  defaultValue: true,
  verified: "1.61.18",
  check() {
    return "";
  },
  on(track, standDown) {
    let down = false;
    const onPress = (event) => {
      if (down || event.button !== 0) return;
      const hit = nameAt(event.target);
      if (!hit) return;
      const hold = (seen) => {
        if (seen !== event) return;
        seen.preventDefault();
        seen.stopPropagation();
      };
      hit.row.addEventListener("pointerdown", hold, { once: true });
    };
    const onDouble = (event) => {
      if (down || event.button !== 0 || app.canvas?.read_only) return;
      const hit = nameAt(event.target);
      if (!hit) return;
      const ioNode = ioNodeOf(hit.panel);
      const slot = slotOf(ioNode, hit.row);
      if (!slot) return;
      if (typeof ioNode[ACTION] !== "function") {
        down = true;
        standDown(CHANGED);
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      try {
        settleAfterRename(ioNode.subgraph, tracker());
        ioNode[ACTION]({ content: "", value: "rename" }, slot, event);
      } catch (error) {
        console.warn("[Open Manager] Subgraph input and output rename", error);
      }
    };
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("dblclick", onDouble, true);
    track(() => {
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("dblclick", onDouble, true);
    });
  },
};
