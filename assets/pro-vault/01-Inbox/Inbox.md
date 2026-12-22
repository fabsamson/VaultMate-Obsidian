---
tags:
  - hub
cssclasses:
  - pro-dashboard
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[10-Projets/Projets|🗂️ Projets]] [[40-Zettelkasten/Zettelkasten|🧠 Zettelkasten]]

> [!pro-hero] 📥 Inbox
> Tout arrive ici. Rien n'y reste plus d'une semaine.

> [!pro-flow] Trier une note (2 minutes max par note)
> - **C'est une action ?** → une tâche `- [ ]` dans le projet concerné, puis supprimer la note.
> - **C'est une idée pour un projet ?** → la ligne finit par `#idea` : VaultMate la propose au tri (panneau **Ideas**).
> - **C'est une connaissance ?** → la réécrire en [[40-Zettelkasten/Zettelkasten|note permanente]].
> - **C'est une référence ?** → la déplacer dans `50-Ressources`.
> - **Rien de tout ça ?** → supprimer.

## À trier
```base
filters:
  and:
    - file.inFolder("01-Inbox")
    - 'file.name != "Inbox.md"'
formulas:
  age: '((number(today()) - number(file.ctime)) / 86400000).floor()'
properties:
  formula.age:
    displayName: Âge (jours)
views:
  - type: table
    name: À trier
    order:
      - file.name
      - formula.age
      - file.mtime
    sort:
      - property: file.ctime
        direction: ASC
```

## 💡 Idées en attente (VaultMate)
```tasks
not done
tags include #idea
sort by created
hide task count
```
