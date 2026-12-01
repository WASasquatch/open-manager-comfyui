[English](../LANGUAGES.md) · **Français** · [Español](../es/LANGUAGES.md) · [日本語](../ja/LANGUAGES.md) · [中文](../zh/LANGUAGES.md)

# Langues

Open Manager suit le paramètre **Paramètres > Confort > Locale > Langue** de ComfyUI. Il est
fourni en anglais, français (`fr`), espagnol (`es`), japonais (`ja`) et chinois simplifié (`zh`).
Le chinois traditionnel (`zh-TW`) utilise la table simplifiée. Toute autre langue proposée par
ComfyUI affiche Open Manager en anglais.

| Partie | Traduite |
| --- | --- |
| Paramètres d’Open Manager : noms, info-bulles, choix et titres de groupe | Oui |
| Interrupteurs des Correctifs de confort | Oui |
| Commandes d’Open Manager dans la palette de commandes et les raccourcis clavier | Oui |
| Ce README et la documentation | Oui |
| Fenêtres, panneaux et programmes | En cours, en anglais pour l’instant |
| Messages du serveur | Pas encore |

Les paramètres et les commandes changent avec la langue. Une fenêtre déjà ouverte garde sa langue
jusqu’à ce qu’elle soit rouverte.

<a id="translating"></a>
## Traduire

Chaque langue est un fichier, `open_manager/web/locales/<code>.json`. C’est un objet JSON plat :
la clé est le texte anglais exactement tel qu’il apparaît dans le code source, et la valeur est la
traduction.

```json
{
  "Pack pages as windows": "Pages des packs en fenêtres",
  "Installed {when}.": "Installé le {when}.",
  "{count} packs": { "one": "{count} pack", "other": "{count} packs" }
}
```

- Les espaces réservés `{name}` restent tels quels et gardent les mêmes noms.
- Un nombre a pour clé son pluriel anglais. Sa valeur contient une entrée par forme plurielle
  qu’utilise la langue (`one`, `few`, `many`, `other`, comme dans `Intl.PluralRules`), ou une
  seule chaîne si la langue n’a pas de formes plurielles.
- Les noms de produits et de packs restent en anglais : Open Manager, ComfyUI, OM Nodes,
  Nodes 2.0, Use Everywhere, GitHub.
- Pas de tirets demi-cadratin ni cadratin. Utilisez à la place deux-points, une virgule ou des
  parenthèses.
- Une clé absente d’un fichier s’affiche en anglais.

Pour une nouvelle langue, ajoutez son fichier sous le code qu’utilise ComfyUI pour elle, et
ajoutez le code à `LANGUAGES` dans `open_manager/web/modules/i18n.mjs`.

Le README et la documentation sont aussi traduits : `README.<code>.md`, `VASTAI.<code>.md` et
`docs/<code>/`. Toute modification d’un document anglais s’accompagne de la même modification
dans les quatre traductions. `node .github/scripts/check-docs-l10n.mjs` le vérifie. Le hook
pre-commit de `.githooks/` (activé avec `git config core.hooksPath .githooks`) et le workflow
Docs translations refusent un commit ou un push qui modifie un document anglais sans elles.

<a id="in-code"></a>
## Dans le code

```js
import { t, tn, formatNumber, formatDate } from "./i18n.mjs";

el("button", "om-btn", t("Install"));
toast(t("Installed {name}.", { name: pack.title }));
note.textContent = tn(count, "{count} pack", "{count} packs");
since.title = t("Installed {when}.", { when: formatDate(when) });
```

Passez une chaîne simple à `t()`, jamais un littéral de gabarit : la clé doit correspondre à la
table, et c’est aussi par cette chaîne que les clés du fichier sont collectées.
