---
tags:
  - log/daily
date: <% tp.date.now("YYYY-MM-DD", 0, tp.file.title, "YYYY-MM-DD") %>
cssclasses:
  - pro-dashboard
---
> [!pro-nav]
> [[<% tp.date.now("YYYY-MM-DD", -1, tp.file.title, "YYYY-MM-DD") %>|← Hier]] [[00-Accueil/Accueil|🏠 Accueil]] [[30-Journal/Journal|📓 Journal]] [[<% tp.date.now("YYYY-MM-DD", 1, tp.file.title, "YYYY-MM-DD") %>|Demain →]]

# <% tp.date.now("dddd D MMMM YYYY", 0, tp.file.title, "YYYY-MM-DD") %>

## 🎯 Top 3 du jour
1. 
2. 
3. 

## ✅ À faire aujourd'hui
```tasks
not done
(due on or before <% tp.date.now("YYYY-MM-DD", 0, tp.file.title, "YYYY-MM-DD") %>) OR (scheduled on or before <% tp.date.now("YYYY-MM-DD", 0, tp.file.title, "YYYY-MM-DD") %>)
tags do not include #decision
sort by priority
sort by due
group by filename
hide task count
```

## 📅 Réunions du jour
```base
filters:
  and:
    - file.inFolder("35-Réunions")
    - 'date.format("YYYY-MM-DD") == this.file.basename'
views:
  - type: table
    name: Aujourd'hui
    order:
      - file.name
      - heure
      - type
      - projet
    sort:
      - property: heure
        direction: ASC
```

## 📝 Journal de travail
- 

## 🧠 Appris aujourd'hui
<!-- Une idée = une ligne. Le soir, transforme la meilleure en note permanente. -->
- 

## 🌙 Clôture
<%*
const qFile = app.vault.getAbstractFileByPath("61-Subtemplates/Questions pro.md");
let out = "";
if (qFile) {
  const content = await app.vault.cachedRead(qFile);
  const themes = {};
  let current = null;
  for (const line of content.split("\n")) {
    if (line.startsWith("## ")) { current = line.slice(3).trim(); themes[current] = []; }
    else if (line.startsWith("- ") && current) themes[current].push(line.slice(2).trim());
  }
  const picked = Object.keys(themes).filter(t => themes[t].length).sort(() => Math.random() - 0.5).slice(0, 2);
  out = "| Thème | Question | Ma réponse |\n|---|---|---|\n";
  for (const t of picked) {
    const q = themes[t][Math.floor(Math.random() * themes[t].length)];
    out += `| ${t} | ${q.replace(/\|/g, "\\|")} |  |\n`;
  }
}
tR += out;
%>
