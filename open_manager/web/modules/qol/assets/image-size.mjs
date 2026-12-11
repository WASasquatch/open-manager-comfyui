import { api } from "../../../../../scripts/api.js";
import { API } from "../../base.mjs";
import { whenSwitchedOff } from "../shared.mjs";

const KEY = "qolAssetImageSize";

const REASONS = {
  native: "Pillow already opens every image ComfyUI can save",
  changed: "Pillow is not reachable from Open Manager",
};

async function serverState() {
  return (await api.fetchApi(`${API}/image-limit`)).json();
}

async function switchServer(on) {
  await api.fetchApi(`${API}/image-limit`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ on }),
  });
}

async function start(standDown) {
  try {
    const now = await serverState();
    if (REASONS[now?.reason]) {
      standDown(REASONS[now.reason]);
      return;
    }
    if (now?.on !== true) await switchServer(true);
  } catch (error) {
    console.warn("[Open Manager] Asset scans open every image ComfyUI can save: server not reached", error);
  }
}

export default {
  key: KEY,
  name: "Asset scans open every image ComfyUI can save",
  tooltip: "Pillow, which ComfyUI and its asset scans open images with, refuses images over 179 "
    + "megapixels, though ComfyUI saves up to 16384 by 16384. On, both open every image up to "
    + "the largest ComfyUI can save.",
  issues: [],
  defaultValue: true,
  verified: "1.61.18",
  check() {
    if (typeof api?.fetchApi !== "function") return "ComfyUI's api is not reachable";
    return "";
  },
  on(track, standDown) {
    void start(standDown);
    track(() => {
      whenSwitchedOff(KEY, () => {
        switchServer(false).catch(() => {});
      });
    });
  },
};
