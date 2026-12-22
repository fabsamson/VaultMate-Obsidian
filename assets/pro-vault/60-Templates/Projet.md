---
tags:
  - project
statut: Cadrage
priorite: Moyenne
responsable:
sponsor:
debut: {{date}}
echeance:
progress: 0
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[10-Projets/Projets|🗂️ Projets]] [[35-Réunions/Réunions|📅 Réunions]]

# 🎯 Cadrage
- **Objectif :** 
- **Livrables :** 
- **Critères de réussite :** 
- **Hors périmètre :** 
- **Parties prenantes :** 
- **Risques connus :** 

# 💡 Idées
- 

# 🧭 Pistes de travail
## ★ Explorer le besoin
- [ ] Lister les questions ouvertes ➕ {{date}}

# ✅ Actions ouvertes
```tasks
not done
(path includes {{query.file.path}}) OR (description includes {{query.file.filenameWithoutExtension}})
tags do not include #decision
tags do not include #idea
sort by due
group by filename
hide task count
```

# ⚖️ Décisions
```tasks
tags include #decision
(path includes {{query.file.path}}) OR (description includes {{query.file.filenameWithoutExtension}})
sort by due
hide task count
```

# 📅 Réunions
```base
filters:
  and:
    - file.inFolder("35-Réunions")
    - file.hasLink(this.file)
properties:
  note.type:
    displayName: Type
  note.date:
    displayName: Date
views:
  - type: table
    name: Réunions du projet
    order:
      - file.name
      - type
      - date
    sort:
      - property: date
        direction: DESC
```

# 📚 Notes liées
```base
filters:
  and:
    - file.hasLink(this.file)
    - not:
        - file.inFolder("35-Réunions")
        - file.inFolder("30-Journal")
views:
  - type: table
    name: Notes qui citent le projet
    order:
      - file.name
      - file.folder
      - file.mtime
    sort:
      - property: file.mtime
        direction: DESC
    limit: 15
```

# 📝 Journal de bord
- {{date}} : création du projet
