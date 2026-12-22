<%*
const titre = (tp.file.title.startsWith("Sans titre") || tp.file.title.startsWith("Untitled"))
  ? await tp.system.prompt("Idée en une phrase (deviendra le titre)")
  : tp.file.title;
if (titre && titre !== tp.file.title) await tp.file.rename(titre.replace(/[\\/:*?"<>|#^\[\]]/g, "-"));
-%>
---
tags:
  - zettel/permanente
id: <% tp.date.now("YYYYMMDDHHmm") %>
statut: graine
sources: []
domaine:
---
> [!pro-nav]
> [[40-Zettelkasten/Zettelkasten|🧠 Zettelkasten]] [[00-Accueil/Accueil|🏠 Accueil]]

# <% titre || tp.file.title %>

## 💡 L'idée
<!-- Une seule idée, dans tes mots, compréhensible sans contexte. -->
<% tp.file.cursor() %>

## 🔗 Liens
- Prolonge : 
- Contredit : 
- Exemple de : 

## 📚 Sources
- 
