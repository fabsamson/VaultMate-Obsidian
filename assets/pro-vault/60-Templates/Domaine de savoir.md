---
tags:
  - zettel/domaine
description:
---
> [!pro-nav]
> [[40-Zettelkasten/Zettelkasten|🧠 Zettelkasten]] [[00-Accueil/Accueil|🏠 Accueil]]

# 🧩 <% tp.file.title %>
<!-- En une phrase : quel savoir ce domaine rassemble-t-il ? À recopier dans la propriété description. -->

## 🧠 Notes du domaine
```base
filters:
  and:
    - file.inFolder("40-Zettelkasten")
    - file.hasLink(this.file)
views:
  - type: table
    name: Notes
    order:
      - file.name
      - statut
      - file.mtime
    sort:
      - property: file.mtime
        direction: DESC
```

## 🧵 Fil de lecture
1. 

## ❓ Questions ouvertes
- 
