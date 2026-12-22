---
tags:
  - hub
cssclasses:
  - pro-dashboard
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[01-Inbox/Inbox|📥 Inbox]] [[30-Journal/Journal|📓 Journal]]

> [!pro-hero] 🧠 Zettelkasten
> Toutes les notes de savoir, rangées par domaine. Une idée par note, écrite dans tes mots, reliée aux autres. Le savoir de l'équipe qui s'accumule au lieu de s'évaporer.

> [!pro-flow] Le flux quotidien (10 minutes)
> 1. **Capturer** : dans la Daily, section *Appris aujourd'hui*, ou une note rapide dans l'[[01-Inbox/Inbox|Inbox]].
> 2. **Lire** : une source utile → une [[60-Templates/Note de lecture|note de lecture]] dans `Littérature` (points clés, citations).
> 3. **Distiller** : la meilleure idée → une [[60-Templates/Note permanente|note permanente]] dans `Permanentes`. Titre = l'idée en une phrase.
> 4. **Relier** : au moins un lien vers une note existante, et son **domaine** dans la propriété `domaine`.
>
> Statuts d'une note permanente : `graine` (brute) → `en croissance` (reliée) → `mûre` (relue, citable).

## 🧩 Domaines de savoir
```base
filters:
  and:
    - file.inFolder("40-Zettelkasten/Domaines")
views:
  - type: cards
    name: Domaines
    order:
      - file.name
      - description
    sort:
      - property: file.name
        direction: ASC
```

## 🌱 À développer
```base
filters:
  and:
    - file.inFolder("40-Zettelkasten/Permanentes")
    - 'statut == "graine"'
views:
  - type: table
    name: Graines
    order:
      - file.name
      - file.ctime
    sort:
      - property: file.ctime
        direction: ASC
```

## 🕸️ Notes sans liens
<!-- Le seuil est 2 car la barre de navigation compte pour deux liens. Relie ces notes ou supprime-les. -->
```base
filters:
  and:
    - file.inFolder("40-Zettelkasten/Permanentes")
    - 'file.links.length <= 2'
views:
  - type: list
    name: Orphelines
    order:
      - file.name
```

## 📚 Lectures à traiter
```base
filters:
  and:
    - file.inFolder("40-Zettelkasten/Littérature")
views:
  - type: table
    name: Lectures
    groupBy:
      property: statut
      direction: ASC
    order:
      - file.name
      - auteur
      - type
      - lu_le
```

## 🧠 Toutes les notes permanentes
```base
filters:
  and:
    - file.inFolder("40-Zettelkasten/Permanentes")
formulas:
  liens: 'file.links.length - 2'
properties:
  formula.liens:
    displayName: Liens
views:
  - type: table
    name: Index
    order:
      - file.name
      - statut
      - domaine
      - formula.liens
      - file.mtime
    sort:
      - property: file.mtime
        direction: DESC
```
