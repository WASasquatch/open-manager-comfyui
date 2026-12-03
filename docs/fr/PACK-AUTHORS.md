[English](../PACK-AUTHORS.md) · **Français** · [Español](../es/PACK-AUTHORS.md) · [日本語](../ja/PACK-AUTHORS.md) · [中文](../zh/PACK-AUTHORS.md)

# Pour les auteurs de packs

Déclarez une table `[tool.open_manager]` dans `pyproject.toml` et chaque utilisateur d’Open Manager
la voit. Chaque champ est facultatif. Les packs sans cette table ne sont pas concernés.

| Champ | Ce qu’il vous apporte |
| --- | --- |
| `capabilities` | Ce que fait votre pack, dans un panneau à part sur votre page |
| `release_note` | Vos propres mots au-dessus de la liste des versions, pas un changelog deviné |
| `incompatible` | Nommez un paquet et une version ; les utilisateurs sont avertis avant l’installation |
| `source` | Indiquez GitHub et le panneau le recommande plutôt que la copie du registre |
| `themes` | Livrez des palettes de couleurs avec dégradés, icônes, arrière-plans et règles |
| `example_workflows` | Chargeables depuis votre page, avec miniatures |
| `gallery` | Captures d’écran depuis votre dépôt ou d’ailleurs |
| `docs`, `funding` | Des boutons dans l’en-tête de votre page |

```toml
[tool.open_manager]
incompatible = ["numpy>=2.0"]                   # declare known conflicts with other packages
source = "github"                               # prefer installing from the repository
branch = "main"                                 # named in the GitHub recommendation
docs = "https://example.com/docs"               # documentation URL
funding = "https://ko-fi.com/you"               # funding URL
release_note = "1.4.0 needs config regen."      # shown above the version list, 600 chars
capabilities = [                                # what your pack does, its own page panel
  "filesystem", "network", "subprocess",        #   from a fixed list, see below
]
example_workflows = ["workflows/*.json"]        # a path, a glob, or a directory
themes = ["themes/my-theme.json"]               # list themes to offer
gallery = [                                     # shown off on the pack page, up to 24, `png`,
                                                # `jpg`, `jpeg`, `gif`, `webp`, `avif`, and
                                                # `mp4`, `webm`, `mov`, `m4v` for clips
  "docs/*.png",                                 #   a path or glob in your repository
  "https://cdn.example.com/after.webp",         #   or a file hosted anywhere
]
```

| Omis | Se rabat sur |
| --- | --- |
| `example_workflows` | `workflows/`, `workflow/`, `examples/`, `example/`, `example_workflows/` |
| `docs`, `funding` | `[project.urls]` |
| Les champs d’un pack installé | La copie sur le disque, puis le dépôt |

Les miniatures de workflows ne se déclarent pas. Une image placée à côté d’un workflow et nommée
d’après lui lui est associée automatiquement, selon la
[convention des modèles de workflows de ComfyUI](https://docs.comfy.org/custom-nodes/workflow_templates) :
`workflows/hdr.json` prend `workflows/hdr.webp`, `.png`, `.jpg`, `.jpeg` ou `.gif`, et une
variante numérotée comme `hdr-1.png` compte aussi. Les workflows sans image s’affichent comme une
simple ligne.

<a id="optional-requirements"></a>
## Dépendances facultatives

Les dépendances facultatives ne demandent aucun champ. Open Manager les lit dans les fichiers que
les projets Python utilisent déjà et propose chaque groupe une fois votre pack installé, un par un
ou tous ensemble, et de nouveau depuis l’onglet *Optional* (facultatif) de votre page. Choisir des
groupes montre ce qu’ils changeraient avant toute installation, comme le fait l’installation d’un
pack, et ils s’installent selon les mêmes règles que `requirements.txt` : la politique
d’installation, les paquets retenus pour protéger ComfyUI, et les substitutions de l’utilisateur.
Quand une mise à jour laisse incomplet un groupe que l’utilisateur avait choisi, il est proposé de
nouveau, coché. `requirements.txt` reste l’installation de base.

| Déclaré comme | Nom du groupe |
| --- | --- |
| `requirements/<group>.txt` | Le nom du fichier |
| `requirements-<group>.txt` ou `requirements_<group>.txt` à côté de `requirements.txt` | La partie après `requirements` |
| `[project.optional-dependencies]` dans `pyproject.toml` | L’extra |

| | |
| --- | --- |
| Description | Le premier paragraphe du commentaire qui ouvre un fichier, ou le commentaire à côté du nom d’un extra |
| Notes de paquet | Un commentaire après un paquet, tel que pip le lit |
| Lignes `-r` dans un groupe | Suivies tant qu’elles restent dans votre pack |
| Un fichier et un extra du même nom | Le fichier est le groupe, et reprend le commentaire de l’extra s’il n’en a aucun en tête |
| Non proposés | Les fichiers que `requirements.txt` inclut, les fichiers qu’un autre groupe inclut, `dev`, `test`, `docs`, `lint` et similaires, et `base`, `common`, `core` et similaires |
| Agrégats | Un fichier composé uniquement de lignes `-r`, ou un groupe fait uniquement d’autres groupes, comme l’est souvent `all`, n’est pas proposé : *All* (tout) le couvre |

```toml
[project.optional-dependencies]
llm = ["llama-index-core>=0.14", "httpx"]   # the LLM nodes
pdf = ["xhtml2pdf"]                         # .pdf on Save DOC
all = ["my-pack[llm,pdf]"]                  # covered by All, not offered
```

```text
# requirements/llm.txt
# The LLM nodes, on llama-index.
llama-index-core>=0.14   # documents, indexes and chat
httpx                    # the web tools agents call
```

<a id="capabilities"></a>
## Capacités

Votre propre description de ce que fait votre pack, en mots fixes pour que deux packs se décrivent
de la même façon.

`filesystem` `network` `subprocess` `binaries` `environment` `dynamic_code` `packages`
`models` `credentials` `telemetry` `compilation` `hardware`

| | |
|---|---|
| Hors de la liste | Refusé, et nommé sur votre page comme non reconnu |
| Casse et traits d’union | Tolérés. `Dynamic-Code` se résout en `dynamic_code` |
| Ne rien déclarer | Pas de panneau |
| Ne remplace pas | L’inspection de l’archive, qui lit ce qu’il y a réellement dans la boîte |

<a id="themes"></a>
## Thèmes

Une palette de couleurs ComfyUI plus un bloc `extras` facultatif : en-têtes en dégradé ou unis par
catégorie ou classe de nœud, une icône de titre, une image derrière le corps des nœuds, des corps
transparents, un arrière-plan de graphe, des couleurs d’ombre, une lueur de sélection et un style de
lien. Pour OM Nodes, des tokens, des parties nommées et du CSS ciblé
restylent chaque partie d’un nœud. Les packs les livrent. Les thèmes d’un pack
installé sont ajoutés au sélecteur de thèmes ; la page du pack les propose aussi.

```toml
[tool.open_manager]
themes = ["themes/my-theme/my-theme.json"]
```

Référence complète dans [THEMES.md](THEMES.md). Exemples dans
[`open_manager/themes/`](https://github.com/WASasquatch/open-manager-comfyui/tree/main/open_manager/themes/).
