---
tags:
  - guide
---
> [!pro-nav]
> [[00-Accueil/Accueil|🏠 Accueil]] [[99-Guide/Mode d'emploi|🧭 Mode d'emploi]]

# 🛠️ Installer Obsidian et ce vault sur un PC pro

> [!warning] Avant de commencer
> - Vérifie la politique de ton entreprise : certains postes interdisent les logiciels hors catalogue ou les plugins tiers. Demande à l'IT si besoin, avec la liste des plugins plus bas.
> - **Ne mets pas de données confidentielles** (clients, RH, secrets) dans un dossier synchronisé hors des outils validés par l'entreprise.

## 1. Installer Obsidian (sans droits admin)
Au choix :
- **Portail logiciel de l'entreprise** (Software Center, Company Portal…) si Obsidian y est.
- **winget**, dans PowerShell : `winget install --id Obsidian.Obsidian -e --scope user`
- **Installeur** depuis obsidian.md/download : il s'installe dans ton profil, sans admin.

## 2. Choisir où vit le vault
| Emplacement | Pour | Contre |
|---|---|---|
| `Documents\Obsidian\Vault pro` (local) | Rapide, privé | Pas de sauvegarde automatique |
| Dossier OneDrive / SharePoint de l'entreprise | Sauvegardé, accessible ailleurs | Conflits si deux PC éditent en même temps |
| Dépôt Git interne | Historique complet | Demande un peu d'aisance avec Git |

Conseil : OneDrive entreprise, en cochant *Toujours conserver sur cet appareil* pour le dossier du vault.

## 3. Lancer le script de setup
1. Dézippe le paquet du vault n'importe où (par ex. `Téléchargements\vault-pro`).
2. Ouvre PowerShell dans `vault-pro\99-Guide\scripts`.
3. Lance :
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\setup-vault-pro.ps1 -VaultPath "$env:USERPROFILE\Documents\Obsidian\Vault pro"
   ```
   Options : `-InstallObsidian` (installe Obsidian avec winget), `-SansExemples` (retire les notes d'exemple), `-SansPlugins` (si GitHub est bloqué).

Le script copie le vault, télécharge les plugins et ouvre Obsidian. Il refuse d'écrire dans un dossier non vide.

> [!tip] Déjà un vault ?
> Avec le plugin **VaultMate**, la commande **VaultMate : Quick setup** importe les modules choisis (pages, templates, navigation) dans le vault ouvert, sans rien écraser.

## 4. Activer les plugins
Paramètres → **Plugins communautaires** → *Activer les plugins communautaires*, puis vérifie que ces trois-là sont activés :

| Plugin | Rôle dans ce vault | Indispensable ? |
|---|---|---|
| **Tasks** | Listes d'actions (accueil, projets, réunions, 1:1) | Oui |
| **Templater** | Templates de réunion, daily, 1:1, notes permanentes | Oui |
| **VaultMate** | Projets et pistes, décisions avec revue, idées | Recommandé |

Si GitHub est bloqué par le proxy, installe-les depuis Paramètres → Plugins communautaires → *Parcourir*.

Plugins cœur utilisés (déjà configurés) : **Bases**, Daily notes, Propriétés, Signets, Rétroliens.

## 5. Vérifier
- [ ] L'[[00-Accueil/Accueil|Accueil]] affiche les tuiles et le tableau *Projets actifs*.
- [ ] L'icône calendrier du ruban crée la note du jour avec sa navigation.
- [ ] Une nouvelle note dans `35-Réunions` lance les questions du template Réunion.
- [ ] Le snippet **vault-pro** est actif (Paramètres → Apparence → Snippets CSS).
- [ ] La commande **VaultMate : Check vault setup** ne signale rien à corriger.

## 6. Raccourcis conseillés
À définir dans Paramètres → Raccourcis.

| Commande | Raccourci |
|---|---|
| Daily notes : Open today's daily note | `Ctrl+Alt+D` |
| VaultMate : Open panel | `Ctrl+Alt+V` |
| VaultMate : New project… | `Ctrl+Alt+P` |
| Templater : Create new note from template | `Ctrl+Alt+N` |
| Signets : afficher | `Ctrl+Alt+B` |
