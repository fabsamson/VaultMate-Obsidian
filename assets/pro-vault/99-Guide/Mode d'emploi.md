---
tags:
  - guide
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[99-Guide/Guide d'installation|🛠️ Installation]]

# 🧭 Mode d'emploi

## La structure
| Dossier | Contient | Page d'entrée |
|---|---|---|
| `00-Accueil` | Le tableau de bord | [[00-Accueil/Accueil|Accueil]] |
| `01-Inbox` | Les captures à trier | [[01-Inbox/Inbox|Inbox]] |
| `10-Projets` | Une note par projet | [[10-Projets/Projets|Projets]] |
| `30-Journal` | Daily et préparations de 1:1 | [[30-Journal/Journal|Journal]] |
| `35-Réunions` | Une note par réunion | [[35-Réunions/Réunions|Réunions]] |
| `40-Zettelkasten` | Domaines, lectures, notes permanentes | [[40-Zettelkasten/Zettelkasten|Zettelkasten]] |
| `50-Ressources` | Pièces jointes | — |
| `60-Templates` / `61-Subtemplates` | Templates et listes de questions | — |
| `90-Archives` | Ce qui est fini | [[90-Archives/Archives|Archives]] |

## La routine
- **Matin (5 min)** : ouvrir la Daily, écrire le Top 3, regarder *À faire aujourd'hui*.
- **Pendant la journée** : capturer dans l'Inbox ou la Daily ; une note par réunion.
- **Soir (5 min)** : journal de travail, *Appris aujourd'hui*, deux questions de clôture.
- **Vendredi (15 min)** : commande VaultMate *Weekly review* (décisions à revoir, idées à trier, Inbox à vider, projets sans mise à jour).
- **Avant chaque 1:1 (10 min)** : ouvrir la préparation de 1:1, relire l'activité, choisir les sujets.

## Comment les pages se relient
- Une **réunion** lie un projet (`projet`) : elle apparaît dans sa page.
- Une **action** écrite `- [ ] … [[Projet]] 📅 date` remonte dans le projet, l'accueil, la daily et le prochain 1:1. Avec `#attente`, elle est à la charge de quelqu'un d'autre.
- Une **décision** (`#decision`) reçoit une date de revue ; VaultMate la rappelle le jour venu.
- Une **note permanente** dont la propriété `domaine` pointe vers un domaine apparaît dans sa page.

## Les notes d'exemple
Les notes taguées `exemple` (projet *Migration CRM*, deux réunions, un 1:1…) montrent les pages remplies. Pour les retirer : recherche `tag:#exemple` et supprime les résultats.
