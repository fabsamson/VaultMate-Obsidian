---
tags:
  - hub
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[10-Projets/Projets|🗂️ Projets]]

# 🗄️ Archives
Les projets terminés et les domaines abandonnés. Rien ne se supprime, tout se range.

```base
filters:
  and:
    - file.inFolder("90-Archives")
    - 'file.name != "Archives.md"'
views:
  - type: table
    name: Archives
    order:
      - file.name
      - file.folder
      - file.mtime
    sort:
      - property: file.mtime
        direction: DESC
```
