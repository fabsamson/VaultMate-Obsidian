<%*
// La période va du 1:1 précédent (la note datée juste avant dans ce dossier) à la date de ce 1:1.
const dossier = "30-Journal/1-1/";
let jour = await tp.system.prompt("Date du 1:1 (AAAA-MM-JJ)", tp.date.now("YYYY-MM-DD"));
if (!moment(jour, "YYYY-MM-DD", true).isValid()) jour = tp.date.now("YYYY-MM-DD");
const precedent = app.vault.getMarkdownFiles()
  .filter(f => f.path.startsWith(dossier) && /^\d{4}-\d{2}-\d{2} /.test(f.basename) && f.basename.slice(0, 10) < jour)
  .sort((a, b) => a.basename.localeCompare(b.basename)).pop();
const depuis = precedent ? precedent.basename.slice(0, 10) : moment(jour).subtract(14, "days").format("YYYY-MM-DD");
const nom = jour + " 1-1 manager";
if (tp.file.title !== nom && !app.vault.getAbstractFileByPath(dossier + nom + ".md")) await tp.file.move(dossier + nom);
-%>
---
tags:
  - log/1-1
debut: <% depuis %>
date: <% jour %>
cssclasses:
  - pro-dashboard
---
> [!pro-nav]
> <% precedent ? `[[${precedent.basename}|← 1:1 précédent]] ` : "" %>[[00-Accueil/Accueil|🏠 Accueil]] [[30-Journal/Journal|📓 Journal]] [[10-Projets/Projets|🗂️ Projets]]

> [!pro-hero] 🤝 1:1 du <% moment(jour).format("DD/MM/YYYY") %>
> Période suivie : du <% moment(depuis).format("DD/MM/YYYY") %> au <% moment(jour).format("DD/MM/YYYY") %>.

# 🗣️ À aborder
## 🏆 Mes 3 points forts de la période
1. 
2. 
3. 

## 🚧 Blocages et aide demandée
- 

## 💬 Sujets et questions pour mon manager
- 

# 📊 Mon activité depuis le dernier 1:1
## ✅ Terminé
```tasks
done on or after <% depuis %>
done on or before <% jour %>
tags do not include #decision
tags do not include #idea
tags do not include #attente
group by filename
hide task count
```

## 🗂️ Projets en cours
```base
filters:
  and:
    - file.inFolder("10-Projets")
    - file.hasTag("project")
    - 'statut != "Terminé"'
views:
  - type: table
    name: Avancement
    order:
      - file.name
      - statut
      - progress
      - echeance
    sort:
      - property: echeance
        direction: ASC
```

## ⚖️ Décisions prises
```tasks
tags include #decision
created on or after <% depuis %>
created on or before <% jour %>
hide task count
```

## 📅 Réunions
```base
filters:
  and:
    - file.inFolder("35-Réunions")
    - 'date >= this.debut'
    - 'date <= this.date'
views:
  - type: table
    name: Période
    order:
      - file.name
      - type
      - projet
    sort:
      - property: date
        direction: ASC
```

## 📓 Dailies de la période
```base
filters:
  and:
    - file.inFolder("30-Journal/Daily")
    - 'date >= this.debut'
    - 'date <= this.date'
views:
  - type: list
    name: Jours
    order:
      - file.name
    sort:
      - property: date
        direction: ASC
```

# ⏳ Ce qui coince
## En retard
```tasks
not done
due before <% jour %>
tags do not include #decision
tags do not include #attente
sort by due
hide task count
```

## En attente de quelqu'un
```tasks
not done
tags include #attente
sort by due
hide task count
```
<%* if (precedent) { %>
# 🔁 Engagements du 1:1 précédent
```tasks
path includes <% precedent.path %>
hide task count
```
<%* } %>
# 📝 Pendant le 1:1
## Notes
- <% tp.file.cursor() %>

## Retours reçus
- 

## ✅ Engagements jusqu'au prochain 1:1
- [ ] 
