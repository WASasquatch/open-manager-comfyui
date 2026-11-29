import { i18nGlobal, hostLocale, languageOf, currentLanguage, t, hostText, onLanguage } from "./i18n.mjs";

const OWN = new Map();

const TRIES = 40;

const RETRY_MS = 500;

let relabels = false;

function commandKey(id) {
  return String(id).replace(/\./g, "_");
}

function localesOf(i18n) {
  return [...new Set(["en", hostLocale(i18n)].filter(Boolean))];
}

function mergeLabels(i18n, labels) {
  const commands = {};
  for (const [id, label] of labels) commands[commandKey(id)] = { label };
  for (const one of localesOf(i18n)) {
    try { i18n.mergeLocaleMessage(one, { commands }); } catch {}
  }
}

function dropLabels(i18n, ids) {
  for (const one of localesOf(i18n)) {
    try {
      const held = i18n.getLocaleMessage(one)?.commands;
      if (!held) continue;
      for (const id of ids) delete held[commandKey(id)];
    } catch {}
  }
}

function mergeOwnLabels(i18n) {
  mergeLabels(i18n, OWN);
  const locale = hostLocale(i18n);
  if (!locale || locale === "en" || languageOf(locale) !== currentLanguage()) return;
  const commands = {};
  for (const [id, label] of OWN) {
    const said = t(label);
    if (said !== label) commands[commandKey(id)] = { label: hostText(said) };
  }
  if (!Object.keys(commands).length) return;
  try { i18n.mergeLocaleMessage(locale, { commands }); } catch {}
}

function labelOwnCommands(commands, tries = 0) {
  if (!tries) for (const one of commands) OWN.set(one.id, one.label);
  if (!relabels) {
    relabels = true;
    onLanguage(() => {
      const i18n = i18nGlobal();
      if (i18n) mergeOwnLabels(i18n);
    });
  }
  const i18n = i18nGlobal();
  if (i18n) {
    mergeOwnLabels(i18n);
    return;
  }
  if (tries < TRIES) setTimeout(() => labelOwnCommands(commands, tries + 1), RETRY_MS);
}

function isOwnCommand(id) {
  return OWN.has(id);
}

export { i18nGlobal, commandKey, mergeLabels, dropLabels, labelOwnCommands, isOwnCommand };
