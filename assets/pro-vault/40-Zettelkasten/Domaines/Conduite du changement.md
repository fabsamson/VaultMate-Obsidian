---
tags:
  - zettel/domaine
  - exemple
description: Faire adopter un nouvel outil ou une nouvelle façon de travailler
---
> [!pro-nav]
> [[40-Zettelkasten/Zettelkasten|🧠 Zettelkasten]] [[00-Accueil/Accueil|🏠 Accueil]]

# 🧩 Conduite du changement
Point d'entrée des notes sur l'adoption d'un nouvel outil ou d'une nouvelle façon de travailler.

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
1. [[La confiance dans un outil se perd en une semaine]]
2. [[Une migration réussit d'abord sur la qualité des données]]

## ❓ Questions ouvertes
- Quel est le bon moment pour former les équipes ?
