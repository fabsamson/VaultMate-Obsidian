---
tags:
  - project
  - exemple
statut: En cours
priorite: Haute
responsable: Camille Martin
sponsor: Sophie Laurent
debut: 2026-11-03
echeance: 2027-02-27
progress: 35
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[10-Projets/Projets|🗂️ Projets]] [[35-Réunions/Réunions|📅 Réunions]]

# 🎯 Cadrage
- **Objectif :** remplacer l'ancien CRM par le nouvel outil sans perte de données clients.
- **Livrables :** données migrées, 40 commerciaux formés, ancien outil coupé.
- **Critères de réussite :** 100 % des comptes actifs migrés, moins de 5 tickets bloquants la première semaine.
- **Hors périmètre :** refonte des processus de vente.
- **Parties prenantes :** Sophie Laurent (sponsor), Yanis Benali (données), équipe commerciale.
- **Risques connus :** doublons dans les comptes, disponibilité des commerciaux pour la formation.

# 💡 Idées
- Former des « ambassadeurs » dans chaque agence avant le déploiement
- [ ] Tableau de bord de suivi des tickets pendant la bascule #idea ➕ 2026-12-15

# 🧭 Pistes de travail
## 🔨 Nettoyage des données
- [x] Exporter les comptes de l'ancien CRM ➕ 2026-11-10 ✅ 2026-11-14
- [ ] Yanis : dédoublonner les comptes clients #attente ➕ 2026-12-01 📅 2026-12-23
- [ ] Valider les règles de fusion avec les commerciaux ➕ 2026-12-01 📅 2027-01-08
## 📥 Plan de formation
- [ ] Réserver les salles pour les sessions de janvier ➕ 2026-12-10 📅 2027-01-05
## ★ Automatiser les relances
## ✅ Choix de l'outil
- [x] Comparer les trois offres ➕ 2026-11-03 ✅ 2026-11-20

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
- 2026-11-03 : création du projet
- 2026-11-20 : outil choisi, voir [[2026-11-20 Comité de pilotage CRM]]
- 2026-12-22 : point d'avancement, voir [[2026-12-22 Point migration CRM]]
