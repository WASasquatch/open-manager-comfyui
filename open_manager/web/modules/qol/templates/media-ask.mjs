import { claim, ready, later, readSetting, writeSetting, nativeAsk } from "./media/hold.mjs";
import { whenSwitchedOff } from "../shared.mjs";

const KEY = "qolTemplateMediaAsk";

const CHOICE = "openManager.qolTemplateMediaDownloads";

export default {
  key: "qolTemplateMediaAsk",
  name: "Ask before downloading template media",
  tooltip: "Opening a template offers the media files it is missing in place of downloading them.",
  defaultValue: true,
  verified: "1.61.18",
  check: ready,
  on(track, standDown) {
    if (nativeAsk()) {
      standDown("ComfyUI asks before downloading template media itself");
      return;
    }
    track(claim("ask", standDown));
    later(() => {
      const choice = readSetting(CHOICE);
      if (choice !== undefined && choice !== "Ask") writeSetting(CHOICE, "Ask");
    });
    track(() => whenSwitchedOff(KEY, () => {
      if (readSetting(CHOICE) === "Ask") writeSetting(CHOICE, "Always");
    }));
  },
};
