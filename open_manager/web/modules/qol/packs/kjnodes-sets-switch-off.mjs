const MUTED = 2;

const BYPASSED = 4;

const WAIT_MS = 500;

const TRIES = 120;

const CHANGED = "KJNodes' Get node has changed";

function getNodeClass() {
  return window.LiteGraph?.registered_node_types?.GetNode || null;
}

export default {
  key: "qolKjSetsSwitchOff",
  name: "KJNodes Set nodes switch off their Get nodes",
  tooltip: "A switched off Set node gives its Get nodes nothing, in its own graph and in subgraphs, "
    + "so the optional input or switch they feed takes the next branch.",
  issues: ["WASasquatch/open-manager-comfyui#38"],
  options: ["Never", "When muted", "When muted or bypassed"],
  defaultValue: "When muted",
  verified: "1.61.18",
  check: () => "",
  on(track, standDown, choice) {
    const off = new Set(choice === "When muted or bypassed" ? [MUTED, BYPASSED] : [MUTED]);
    let undo = null;
    let timer = 0;
    const apply = (tries) => {
      const GetNode = getNodeClass();
      if (!GetNode) {
        if (tries < TRIES) timer = setTimeout(() => apply(tries + 1), WAIT_MS);
        else standDown("KJNodes is not installed");
        return;
      }
      const proto = GetNode.prototype;
      if (typeof proto.getInputLink !== "function" || typeof proto.findSetter !== "function") {
        standDown(CHANGED);
        return;
      }
      const link = proto.getInputLink;
      const virtual = proto.resolveVirtualOutput;
      const silent = (node) => {
        const setter = node.findSetter(node.graph);
        return Boolean(setter && off.has(setter.mode));
      };
      const getInputLink = function getInputLink(slot) {
        return silent(this) ? null : link.call(this, slot);
      };
      const resolveVirtualOutput = function resolveVirtualOutput(slot) {
        return silent(this) ? undefined : virtual.call(this, slot);
      };
      proto.getInputLink = getInputLink;
      if (typeof virtual === "function") proto.resolveVirtualOutput = resolveVirtualOutput;
      undo = () => {
        if (proto.getInputLink === getInputLink) proto.getInputLink = link;
        if (proto.resolveVirtualOutput === resolveVirtualOutput) proto.resolveVirtualOutput = virtual;
      };
    };
    apply(0);
    track(() => {
      clearTimeout(timer);
      undo?.();
    });
  },
};
