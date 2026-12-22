<%*
const types = ["Point d'équipe", "Comité de pilotage", "Réunion client", "Atelier", "Autre"];
const type = await tp.system.suggester(types, types, false, "Type de réunion");
const sujet = await tp.system.prompt("Sujet de la réunion", tp.file.title.startsWith("Sans titre") || tp.file.title.startsWith("Untitled") ? "" : tp.file.title);
// Projets proposés : les notes du dossier 10-Projets qui ont le tag project et ne sont pas terminées.
const projets = app.vault.getMarkdownFiles()
  .filter(f => f.path.startsWith("10-Projets/"))
  .filter(f => {
    const fm = app.metadataCache.getFileCache(f)?.frontmatter ?? {};
    return [].concat(fm.tags ?? []).includes("project") && fm.statut !== "Terminé";
  })
  .map(f => f.basename)
  .sort((a, b) => a.localeCompare(b, "fr"));
const projet = projets.length ? (await tp.system.suggester(["(aucun projet)", ...projets], ["", ...projets], false, "Projet lié")) ?? "" : "";
const participants = ((await tp.system.prompt("Participants, séparés par des virgules", "")) ?? "").split(",").map(p => p.trim()).filter(Boolean);
const jour = tp.date.now("YYYY-MM-DD");
await tp.file.move("35-Réunions/" + jour + " " + (sujet || type).replace(/[\\/:*?"<>|#^\[\]]/g, "-"));
-%>
---
tags:
  - meeting
type: <% type %>
date: <% jour %>
heure: <% tp.date.now("HH:mm") %>
projet: <% projet ? `"[[${projet}]]"` : "" %>
participants:<% participants.length ? "\n" + participants.map(p => `  - ${JSON.stringify(p)}`).join("\n") : " []" %>
statut: Prévue
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[35-Réunions/Réunions|📅 Réunions]]<% projet ? ` [[${projet}|🗂️ ${projet}]]` : "" %>

# 🎯 Objectif
- 

# 📋 Ordre du jour
1. 

# 📝 Notes
- <% tp.file.cursor() %>

# ⚖️ Décisions
<!-- Une décision par ligne : - [ ] décision [[Projet]] #decision puis espace. VaultMate propose une date de revue. -->
- 

# ✅ Actions
<!-- Moi : - [ ] action [[Projet]] 📅 AAAA-MM-JJ. Quelqu'un d'autre : - [ ] Prénom : action [[Projet]] #attente 📅 AAAA-MM-JJ -->
- [ ] 

# ➡️ Suite
- Prochaine réunion : 
- À préparer : 

# 🔁 Réunions précédentes du même projet
```base
filters:
  and:
    - file.inFolder("35-Réunions")
    - 'projet.isTruthy()'
    - 'projet == this.projet'
    - 'file.name != this.file.name'
views:
  - type: table
    name: Historique
    order:
      - file.name
      - type
      - date
    sort:
      - property: date
        direction: DESC
    limit: 5
```
