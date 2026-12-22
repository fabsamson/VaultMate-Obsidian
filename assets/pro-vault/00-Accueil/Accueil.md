---
tags:
  - hub
cssclasses:
  - pro-dashboard
---
> [!pro-hero] Espace de travail
> Capturer vite, trier chaque jour, faire avancer les projets, garder ce qu'on apprend.

> [!pro-grid] Sections
> - [[01-Inbox/Inbox|📥 Inbox]] Tout ce qui arrive, à trier.
> - [[10-Projets/Projets|🗂️ Projets]] Ce qui a une fin et un livrable.
> - [[35-Réunions/Réunions|📅 Réunions]] Notes, décisions, actions.
> - [[40-Zettelkasten/Zettelkasten|🧠 Zettelkasten]] Tous les savoirs, rangés par domaine.
> - [[30-Journal/Journal|📓 Journal]] Daily et préparation des 1:1.
> - [[99-Guide/Mode d'emploi|🧭 Mode d'emploi]] Comment utiliser ce vault.

## ⚡ Capturer
> [!pro-tip] Raccourcis
> | Je veux… | Je fais… |
> |---|---|
> | Noter une idée en passant | `Ctrl+N` : la note va dans l'Inbox |
> | Ouvrir la note du jour | L'icône calendrier du ruban (*Daily notes*) |
> | Préparer mon 1:1 | Créer une note dans `30-Journal/1-1` : la période se calcule seule |
> | Démarrer une réunion | Créer une note dans `35-Réunions` : le template se lance |
> | Lancer un projet | Commande **VaultMate : New project…** |
> | Écrire une note permanente | Créer une note dans `40-Zettelkasten/Permanentes` |
> | Noter une décision | Finir la ligne par `#decision` puis espace |

## 🎯 Aujourd'hui
```tasks
not done
(due before tomorrow) OR (scheduled before tomorrow)
tags do not include #decision
sort by priority
sort by due
group by filename
limit 15
hide task count
```

## 🗂️ Projets actifs
```base
filters:
  and:
    - file.inFolder("10-Projets")
    - file.hasTag("project")
    - 'statut != "Terminé"'
formulas:
  jours_restants: 'if(echeance, ((number(echeance) - number(today())) / 86400000).round(0), "")'
properties:
  formula.jours_restants:
    displayName: J-
views:
  - type: table
    name: Projets actifs
    order:
      - file.name
      - statut
      - priorite
      - progress
      - echeance
      - formula.jours_restants
    sort:
      - property: echeance
        direction: ASC
```

## 📅 Réunions des 7 prochains jours
```base
filters:
  and:
    - file.inFolder("35-Réunions")
    - 'date >= today()'
    - 'date <= today() + "7d"'
views:
  - type: table
    name: À venir
    order:
      - file.name
      - date
      - heure
      - projet
    sort:
      - property: date
        direction: ASC
```

## ⚖️ Décisions à revoir
```tasks
not done
tags include #decision
due before in 8 days
sort by due
hide task count
```

## 🧠 Dernières connaissances
```base
filters:
  and:
    - file.inFolder("40-Zettelkasten/Permanentes")
views:
  - type: list
    name: Récentes
    order:
      - file.name
      - statut
    sort:
      - property: file.ctime
        direction: DESC
    limit: 5
```
