const VIEWPORT = '[data-testid="widget-select-default-viewport"]';

const CAPPED = `${VIEWPORT}.max-h-56`;

const FIXED = `${VIEWPORT}[class*="max-h-[min(30.5rem"]`;

const HEADED = `${FIXED}[class*="5.5rem"]`;

const WRAPPER = "[data-reka-popper-content-wrapper]";

const TALLEST = "70vh";

const CHROME = 52;

const AVAILABLE = "var(--reka-combobox-content-available-height, 100dvh)";

const RULES = `${CAPPED} {
  max-height: max(14rem, min(${TALLEST}, calc(var(--reka-combobox-content-available-height, 60vh) - ${CHROME}px)));
}
${FIXED} {
  max-height: min(${TALLEST}, max(2rem, calc(${AVAILABLE} - 3rem)));
}
${HEADED} {
  max-height: min(${TALLEST}, max(2rem, calc(${AVAILABLE} - 5.5rem)));
}`;

function sized(viewport) {
  return viewport.classList.contains("max-h-56") || viewport.matches(FIXED);
}

let sheet = null;

export default {
  key: "qolComboListHeight",
  name: "Combo lists use the room on screen",
  tooltip: "On Nodes 2.0, a combo's list stops at a fixed height. On, it grows into the room on "
    + "screen.",
  issues: [],
  defaultValue: true,
  verified: "1.62.3",
  check() {
    return document.head && typeof MutationObserver === "function" ? "" : "the page is not ready";
  },
  on(track, standDown) {
    sheet = document.createElement("style");
    sheet.textContent = RULES;
    document.head.appendChild(sheet);
    const watcher = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1 || !node.matches(WRAPPER)) continue;
          requestAnimationFrame(() => {
            const viewport = node.querySelector(VIEWPORT);
            if (!viewport || sized(viewport)) return;
            watcher.disconnect();
            standDown("ComfyUI sizes combo lists another way");
          });
          return;
        }
      }
    });
    watcher.observe(document.body, { childList: true });
    track(() => {
      watcher.disconnect();
      sheet?.remove();
      sheet = null;
    });
  },
};
