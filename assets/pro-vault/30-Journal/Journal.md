---
tags:
  - hub
cssclasses:
  - pro-dashboard
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[10-Projets/Projets|🗂️ Projets]] [[40-Zettelkasten/Zettelkasten|🧠 Zettelkasten]]

> [!pro-hero] 📓 Journal
> Le matin : 3 priorités. Le soir : ce qui a été fait, ce qui a été appris. Entre deux 1:1 : l'activité à raconter à ton manager.

> [!pro-tip] Créer
> - **Daily** : l'icône calendrier du ruban (template [[60-Templates/Daily pro|Daily pro]]).
> - **Préparation de 1:1** : nouvelle note dans `30-Journal/1-1`. Le template [[60-Templates/Préparation 1-1|Préparation 1-1]] demande la date et part du 1:1 précédent. Crée-la dès la fin d'un 1:1 : elle se remplit jusqu'au suivant.

## 🤝 1:1 avec mon manager
```base
filters:
  and:
    - file.inFolder("30-Journal/1-1")
views:
  - type: table
    name: Mes 1:1
    order:
      - file.name
      - debut
      - date
    sort:
      - property: date
        direction: DESC
    limit: 12
```

## Dailies
```base
filters:
  and:
    - file.inFolder("30-Journal/Daily")
views:
  - type: table
    name: 30 derniers jours
    filters:
      and:
        - 'date >= today() - "30d"'
    order:
      - file.name
      - file.mtime
    sort:
      - property: date
        direction: DESC
```
