import { app } from "../../../scripts/app.js";
import { piniaStores } from "./qol/shared.mjs";

const LANGUAGES = ["en", "fr", "es", "ja", "zh"];

const FILES = new URL("../locales/", import.meta.url);

const LOAD_WAIT_MS = 4000;

const HOST_WAIT_MS = 60000;

const HOST_POLL_MS = 100;

const HOST_SYNTAX = /[@${}|%]/g;

const PARAM = /\{(\w+)\}/g;

const OWN_SETTING = /^openmanager\./i;

const tables = new Map([["en", {}]]);

const listeners = new Set();

let language = "en";

let table = tables.get("en");

let plurals = null;

let watching = false;

const guarded = new WeakSet();

let turn = 0;

function i18nGlobal() {
  let vue = null;
  try { vue = document.getElementById("vue-app")?.__vue_app__; } catch {}
  const i18n = vue?._context?.provides?.[vue?.__VUE_I18N_SYMBOL__]?.global;
  return typeof i18n?.mergeLocaleMessage === "function" ? i18n : null;
}

function hostLocale(i18n = i18nGlobal()) {
  if (!i18n) return "";
  return String((typeof i18n.locale === "string" ? i18n.locale : i18n.locale?.value) || "");
}

function languageOf(input) {
  for (const one of Array.isArray(input) ? input : [input]) {
    const lower = String(one || "").toLowerCase();
    if (!lower) continue;
    if (LANGUAGES.includes(lower)) return lower;
    const base = lower.split("-")[0];
    if (LANGUAGES.includes(base)) return base;
    return "en";
  }
  return "en";
}

function chosenLanguage() {
  let said = "";
  try { said = app.extensionManager?.setting?.get?.("Comfy.Locale") || ""; } catch {}
  return languageOf(said || hostLocale() || navigator.languages);
}

async function tableFor(code, wait = 0) {
  if (tables.has(code)) return tables.get(code);
  let read = null;
  const stop = new AbortController();
  const timer = wait ? setTimeout(() => stop.abort(), wait) : 0;
  try {
    const answer = await fetch(new URL(`${code}.json`, FILES), { signal: stop.signal });
    if (answer.ok) read = await answer.json();
  } catch {}
  clearTimeout(timer);
  if (!read || typeof read !== "object" || Array.isArray(read)) return {};
  tables.set(code, read);
  return read;
}

function fill(text, params) {
  if (!params) return text;
  return text.replace(PARAM, (whole, name) => (name in params ? String(params[name]) : whole));
}

function t(text, params) {
  const said = table[text];
  return fill(typeof said === "string" && said ? said : text, params);
}

function pluralForm(count) {
  try {
    if (!plurals || plurals.resolvedOptions().locale.split("-")[0] !== language) {
      plurals = new Intl.PluralRules(language);
    }
    return plurals.select(count);
  } catch {
    return count === 1 ? "one" : "other";
  }
}

function tn(count, one, other, params) {
  const all = { count: formatNumber(count), ...params };
  const said = table[other];
  if (typeof said === "string" && said) return fill(said, all);
  if (said && typeof said === "object") {
    const pick = said[pluralForm(count)] || said.other;
    if (typeof pick === "string" && pick) return fill(pick, all);
  }
  return fill(count === 1 ? one : other, all);
}

function intlLocale() {
  return language === "en" ? undefined : language;
}

function formatNumber(value, options) {
  const number = Number(value);
  if (!Number.isFinite(number)) return String(value);
  try { return number.toLocaleString(intlLocale(), options); } catch { return String(number); }
}

function formatDate(value, options) {
  const when = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(when.getTime())) return "";
  try { return when.toLocaleString(intlLocale(), options); } catch { return when.toString(); }
}

function formatTime(value, options) {
  const when = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(when.getTime())) return "";
  try { return when.toLocaleTimeString(intlLocale(), options); } catch { return when.toTimeString(); }
}

function currentLanguage() {
  return language;
}

function onLanguage(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function hostText(text) {
  return String(text).replace(/\\/g, "\\\\").replace(HOST_SYNTAX, (mark) => `{'${mark}'}`);
}

function hostKey(text) {
  return String(text).replace(/\./g, "_");
}

function translated(text) {
  const said = typeof text === "string" ? table[text] : null;
  return typeof said === "string" && said ? hostText(said) : "";
}

function optionLabel(option) {
  return typeof option === "string" ? option : String(option?.text ?? "");
}

function settingMessages() {
  const known = piniaStores()?.get("setting")?.settingsById;
  const settings = {};
  const settingsCategories = {};
  for (const [id, one] of Object.entries(known || {})) {
    if (!OWN_SETTING.test(id) || !one || one.type === "hidden") continue;
    const entry = {};
    const name = translated(one.name);
    if (name) entry.name = name;
    const tooltip = translated(one.tooltip);
    if (tooltip) entry.tooltip = tooltip;
    if (Array.isArray(one.options)) {
      const options = {};
      for (const option of one.options) {
        const label = optionLabel(option);
        const said = translated(label);
        if (said) options[hostKey(label)] = said;
      }
      if (Object.keys(options).length) entry.options = options;
    }
    if (Object.keys(entry).length) settings[hostKey(id)] = entry;
    for (const part of Array.isArray(one.category) ? one.category.slice(0, 2) : []) {
      const said = translated(part);
      if (said) settingsCategories[hostKey(part)] = said;
    }
  }
  return { settings, settingsCategories };
}

function labelOf(value) {
  try {
    return String((typeof value === "function" ? value() : value) || "");
  } catch {
    return "";
  }
}

function commandMessages() {
  const commands = {};
  for (const one of piniaStores()?.get("command")?.commands || []) {
    if (!OWN_SETTING.test(String(one?.id || ""))) continue;
    const entry = {};
    const label = translated(labelOf(one.label));
    if (label) entry.label = label;
    const tooltip = translated(labelOf(one.tooltip));
    if (tooltip) entry.tooltip = tooltip;
    if (Object.keys(entry).length) commands[hostKey(one.id)] = entry;
  }
  return commands;
}

function hostTargets(i18n) {
  const targets = new Set();
  const now = hostLocale(i18n);
  if (now && languageOf(now) === language) targets.add(now);
  let asked = "";
  try { asked = String(app.extensionManager?.setting?.get?.("Comfy.Locale") || ""); } catch {}
  if (asked && languageOf(asked) === language) targets.add(asked);
  targets.delete("en");
  return [...targets];
}

function mergeHost(i18n, locales) {
  if (language === "en" || !i18n || !locales.length) return;
  const messages = { ...settingMessages(), commands: commandMessages() };
  for (const locale of locales) {
    try { i18n.mergeLocaleMessage(locale, messages); } catch {}
  }
}

function tellListeners() {
  for (const listener of listeners) {
    try { listener(language); } catch {}
  }
}

function whenHostOn(mine) {
  const started = Date.now();
  const look = () => {
    if (mine !== turn) return;
    if (languageOf(hostLocale()) === language) return tellListeners();
    if (Date.now() - started < HOST_WAIT_MS) setTimeout(look, HOST_POLL_MS);
  };
  look();
}

function guardHost(i18n) {
  if (!i18n || guarded.has(i18n)) return;
  const set = i18n.setLocaleMessage;
  if (typeof set !== "function") return;
  guarded.add(i18n);
  i18n.setLocaleMessage = function setLocaleMessage(locale, ...rest) {
    const result = set.call(this, locale, ...rest);
    if (language !== "en" && languageOf(locale) === language) {
      mergeHost(i18n, [locale]);
      whenHostOn(turn);
    }
    return result;
  };
}

function labelHostSettings() {
  const i18n = i18nGlobal();
  guardHost(i18n);
  mergeHost(i18n, hostTargets(i18n));
}

function settle(mine) {
  labelHostSettings();
  whenHostOn(mine);
}

async function useLanguage(code, wait = 0) {
  const mine = ++turn;
  const next = await tableFor(code, wait);
  if (mine !== turn) return;
  language = code;
  table = next;
  settle(mine);
  if (tables.has(code)) return;
  const later = await tableFor(code);
  if (mine !== turn || !tables.has(code)) return;
  table = later;
  settle(mine);
}

function watchLanguage() {
  const ready = useLanguage(chosenLanguage());
  if (watching) return ready;
  watching = true;
  try {
    app.ui?.settings?.addEventListener?.("Comfy.Locale.change", (event) => {
      useLanguage(languageOf(event?.detail?.value || navigator.languages));
    });
  } catch {}
  return ready;
}

await useLanguage(chosenLanguage(), LOAD_WAIT_MS);

export { LANGUAGES, i18nGlobal, hostLocale, languageOf, t, tn, formatNumber, formatDate, formatTime, currentLanguage, onLanguage, hostText, hostKey, labelHostSettings, watchLanguage };
