[English](../LANGUAGES.md) · [Français](../fr/LANGUAGES.md) · **Español** · [日本語](../ja/LANGUAGES.md) · [中文](../zh/LANGUAGES.md)

# Idiomas

Open Manager sigue el ajuste de ComfyUI **Configuración > Comfy > Localización > Idioma**. Incluye
inglés, francés (`fr`), español (`es`), japonés (`ja`) y chino simplificado (`zh`). El chino
tradicional (`zh-TW`) usa la tabla del simplificado. Cualquier otro idioma que ofrezca ComfyUI
muestra Open Manager en inglés.

| Parte | Traducida |
| --- | --- |
| Ajustes de Open Manager: nombres, descripciones emergentes, opciones y encabezados de grupo | Sí |
| Interruptores de los Parches de calidad de vida | Sí |
| Comandos de Open Manager en la paleta de comandos y en las combinaciones de teclas | Sí |
| Este README y la documentación | Sí |
| Ventanas, paneles y programas | En curso, en inglés por ahora |
| Mensajes del servidor | Todavía no |

Los ajustes y los comandos cambian con el idioma. Una ventana que ya está abierta mantiene su
idioma hasta que se vuelve a abrir.

<a id="translating"></a>
## Traducir

Cada idioma es un archivo, `open_manager/web/locales/<code>.json`. Es un objeto JSON plano: la
clave es el texto en inglés exactamente como aparece en el código fuente, y el valor es la
traducción.

```json
{
  "Pack pages as windows": "Pages des packs en fenêtres",
  "Installed {when}.": "Installé le {when}.",
  "{count} packs": { "one": "{count} pack", "other": "{count} packs" }
}
```

- Los marcadores `{name}` se quedan como están y conservan los mismos nombres.
- Un recuento se indexa por su plural en inglés. Su valor contiene una entrada por cada forma
  plural que usa el idioma (`one`, `few`, `many`, `other`, como en `Intl.PluralRules`), o una sola
  cadena donde el idioma no tiene formas plurales.
- Los nombres de productos y paquetes se quedan en inglés: Open Manager, ComfyUI, OM Nodes,
  Nodes 2.0, Use Everywhere, GitHub.
- Sin rayas ni semirrayas. Usa dos puntos, una coma o paréntesis en su lugar.
- Una clave que falta en un archivo se muestra en inglés.

Para un idioma nuevo, añade su archivo con el código que ComfyUI usa para él, y añade el código a
`LANGUAGES` en `open_manager/web/modules/i18n.mjs`.

El README y la documentación también están traducidos: `README.<code>.md`, `VASTAI.<code>.md` y
`docs/<code>/`. Todo cambio en un documento en inglés va acompañado del mismo cambio en las cuatro
traducciones. `node .github/scripts/check-docs-l10n.mjs` lo comprueba. El hook pre-commit de
`.githooks/` (activado con `git config core.hooksPath .githooks`) y el flujo de trabajo Docs
translations rechazan un commit o un push que cambie un documento en inglés sin ellas.

<a id="in-code"></a>
## En el código

```js
import { t, tn, formatNumber, formatDate } from "./i18n.mjs";

el("button", "om-btn", t("Install"));
toast(t("Installed {name}.", { name: pack.title }));
note.textContent = tn(count, "{count} pack", "{count} packs");
since.title = t("Installed {when}.", { when: formatDate(when) });
```

Pasa una cadena simple a `t()`, nunca una plantilla literal: la clave tiene que coincidir con la
tabla, y la cadena es también la forma en que se recopilan las claves del archivo.
