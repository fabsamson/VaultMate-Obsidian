---
tags:
  - hub
cssclasses:
  - pro-dashboard
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[35-Réunions/Réunions|📅 Réunions]] [[40-Zettelkasten/Zettelkasten|🧠 Zettelkasten]] [[90-Archives/Archives|🗄️ Archives]]

> [!pro-hero] 🗂️ Projets
> Un projet a un objectif, un livrable et une fin. Ce qu'on y apprend va dans le [[40-Zettelkasten/Zettelkasten|Zettelkasten]].

> [!pro-tip] Créer un projet
> Commande **VaultMate : New project…** (ou le bouton **New project** du panneau). La note est créée ici depuis le template [[60-Templates/Projet|Projet]] : cadrage, pistes de travail, actions, décisions, réunions liées.
> Statuts : `Cadrage` → `En cours` → `En pause` → `Terminé`. Un projet terminé se range dans `90-Archives`.

## Tableau de bord
```base
filters:
  and:
    - file.inFolder("10-Projets")
    - file.hasTag("project")
formulas:
  jours_restants: 'if(echeance, ((number(echeance) - number(today())) / 86400000).round(0), "")'
  alerte: 'if(echeance && statut != "Terminé" && echeance < today(), "🔴 en retard", if(echeance && statut != "Terminé" && echeance < today() + "14d", "🟠 bientôt", ""))'
properties:
  formula.jours_restants:
    displayName: J-
  formula.alerte:
    displayName: Alerte
views:
  - type: table
    name: Par statut
    filters:
      and:
        - 'statut != "Terminé"'
    groupBy:
      property: statut
      direction: ASC
    order:
      - file.name
      - priorite
      - responsable
      - progress
      - echeance
      - formula.jours_restants
      - formula.alerte
    sort:
      - property: echeance
        direction: ASC
  - type: cards
    name: Cartes
    filters:
      and:
        - 'statut != "Terminé"'
    order:
      - file.name
      - statut
      - progress
      - echeance
  - type: table
    name: Échéances
    filters:
      and:
        - 'echeance'
        - 'statut != "Terminé"'
    order:
      - file.name
      - echeance
      - formula.jours_restants
      - formula.alerte
    sort:
      - property: echeance
        direction: ASC
  - type: table
    name: Terminés
    filters:
      and:
        - 'statut == "Terminé"'
    order:
      - file.name
      - echeance
      - file.mtime
```

## ✅ Toutes les actions ouvertes des projets
```tasks
not done
path includes 10-Projets
tags do not include #decision
tags do not include #idea
sort by due
group by filename
hide task count
```
