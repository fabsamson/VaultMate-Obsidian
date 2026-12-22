---
tags:
  - hub
cssclasses:
  - pro-dashboard
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[10-Projets/Projets|🗂️ Projets]] [[30-Journal/Journal|📓 Journal]]

> [!pro-hero] 📅 Réunions
> Une réunion = une note. Elle finit avec des décisions et des actions, sinon ce n'était pas une réunion.

> [!pro-tip] Démarrer une réunion
> Crée une note dans ce dossier (clic droit sur `35-Réunions` → *Nouvelle note*). Le template [[60-Templates/Réunion|Réunion]] demande le type, le sujet, le projet et les participants, puis renomme la note `AAAA-MM-JJ Sujet`.
> - Les **actions** s'écrivent `- [ ] action [[Projet]] 📅 date` : elles remontent dans la page du projet, l'accueil et le prochain 1:1.
> - Ce que tu attends de quelqu'un d'autre : `- [ ] Prénom : action [[Projet]] #attente 📅 date`.
> - Le 1:1 avec ton manager a sa propre page, dans le [[30-Journal/Journal|Journal]].
> - Les **décisions** finissent par `#decision` : VaultMate leur donne une date de revue.

## À venir
```base
filters:
  and:
    - file.inFolder("35-Réunions")
    - file.hasTag("meeting")
    - 'date >= today()'
views:
  - type: table
    name: À venir
    order:
      - file.name
      - date
      - heure
      - type
      - projet
    sort:
      - property: date
        direction: ASC
```

## Historique
```base
filters:
  and:
    - file.inFolder("35-Réunions")
    - file.hasTag("meeting")
views:
  - type: table
    name: Par mois
    filters:
      and:
        - 'date < today()'
    order:
      - file.name
      - type
      - projet
      - participants
    sort:
      - property: date
        direction: DESC
  - type: table
    name: Par type
    groupBy:
      property: type
      direction: ASC
    order:
      - file.name
      - date
      - projet
```

## ✅ Actions issues des réunions
```tasks
not done
path includes 35-Réunions
tags do not include #decision
sort by due
group by filename
hide task count
```

## ⚖️ Décisions prises en réunion
```tasks
tags include #decision
path includes 35-Réunions
sort by created reverse
limit 20
hide task count
```
