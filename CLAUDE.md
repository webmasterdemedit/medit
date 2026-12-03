# Kitab wa Hikmah — consignes du projet

Site statique (GitHub Pages, servi sous `/medit/`), données dans un Google Sheet
via Google Apps Script (`config.js` → `SCRIPT_URL`), lues par `data-manager.js`.

## Règles de travail

- Répondre en français, simplement.
- **Publier directement sur `main`** (pas de branche, pas de pull request).
- **Ne pas modifier `impression.js`** sans accord explicite : c'est la référence
  de présentation (impression / PDF). Le site s'en inspire, il ne la change pas.
- Supprimer ce qui ne sert plus (fichiers, code, CSS morts) plutôt que de le garder.
- Vérifier dans un navigateur (Playwright) avant de publier.

## Fichiers

- `site.css` : **la seule feuille de style du site**. Les styles propres à une
  page sont limités par `html[data-page="…"]` (chaque page a `data-page` sur `<html>`).
  Exception : `page-livret.css` (mise en page d'impression du livret).
- `header.html` : chargé par toutes les pages (dans `<head>`). Contient le
  « site simple » : menus au survol des bords, bande, pied de page, navigation.
- `cartes-textes.js` : LA carte de texte commune (thème, tag, accueil).
- `texte.html` : page d'un texte (mode lecture permanent).

## Le modèle (charte) — à conserver

- Fond blanc, police EB Garamond, colonne centrée ; titres en Cormorant SC
  (petites capitales) suivis de ❧ ; filets fins, **pas de cadres**.
- Couleurs reprises d'`impression.js` : encre `#1a1712`, vert thème `#2d6a4f`,
  doré `#9a7b3c`, gris-brun `#7a705f`. Mêmes couleurs pour les mêmes éléments.
- Classes communes : `k-titre`, `k-sous-titre`, `k-theme` (#Thème, petites
  capitales vertes, # doré), `k-tag` (#mot, italique, pastille fine), `k-grand`,
  `k-section`, `k-ligne`, `k-btn`, `k-onglet`, `k-vide`, `k-page`.
- Fonds : blanc / sépia / sombre (bouton ☾, `localStorage.lecture_fond`).
  En sépia et sombre : marge gauche du texte en vert, bande en doré ;
  le blanc des images devient sépia ou noir.

## Page texte

- On ne voit que le texte. Souris au bord **gauche** : menu (Thèmes, Mots-clés,
  Carnet, compte, puis liste des textes avec filtre **niveau** au-dessus et
  **Par date / Par thème**). Souris au bord **droit** : outils (☾ fond, ⎙ imprimer,
  ✍ note, ↗ partager, i mise en page). Sur téléphone : boutons ☰ et ⋯ (un toucher).
- **Bande verticale** à gauche du texte : `Kitab wa Hikmah · thème · niveau · #tags`
  (ordre de l'en-tête d'impression) ; en fenêtre réduite (< 1000 px) elle passe
  en haut, à l'horizontale. Pas d'en-tête au survol sur grand écran.
- Navigation ← → (flèches, clavier, articles en bas du texte) : chronologique en
  « Par date », ordre des chapitres de la catégorie en « Par thème » (arrêt au
  premier et au dernier), en respectant le filtre de niveau.
- « Chapitre N » au-dessus du titre ; exercices toujours affichés sous le texte.
- Ctrl+P = « Imprimer le texte avec des exercices » ; Ctrl+S = idem pour PDF.
- Lignes `colonne:N` et `texte:serré` : commandes d'impression, masquées à
  l'écran, visibles dans le bouton ⓘ.
- Lettrine sauf si le texte commence en arabe ; paragraphe tout en arabe écrit
  de droite à gauche (classe `p-arabe`, **pas** d'attribut `dir`, une règle
  globale `[dir="rtl"]` existe) ; source `[...]` placée en haut du paragraphe.
- Fin de chaque texte : bloc « ce texte est extrait du livret #Thème » (mini
  couverture verte, description, chapitres/niveaux, bouton). Liens de commande
  (Amazon) par thème dans `config.js` → `LIVRETS_COMMANDE` ; sans lien :
  « Feuilleter le livret » (`livret.html?cat=…`).
- L'accueil (`index.html`) ouvre directement le dernier texte
  (sauf `index.html#connexion`, fenêtre de connexion).

## Impression (impression.js)

- Impression directe d'un texte : la même bande que sur le site (sans fond de
  couleur) est répétée dans la marge **droite** de chaque page, calée vers le
  bas avec un espace, et le numéro de page est **en bas à gauche**
  (`ajouterBandeEtNumeros`). Pas ajouté au livret ni aux miniatures (`retournerHtml`).
- Livret (`creer-livret.html` → `livret.html`, lien « Obtenir un livret » dans
  le menu) : couvertures (1re et 4e) au vert du thème (`couleur` du Sheet),
  texte crème et doré, bande verticale comme sur le site.

## Page thème

- Sommaire divisé par niveau, comme le sommaire des livrets (`livret.html`).

## Synchronisation avec le Drive

- À chaque F5, `header.html` (`synchroniserTextes`) appelle
  `SCRIPT_URL?action=synchroniser`. Réponse attendue : `{ success, misesAJour: n }`.
  Si n > 0 : bandeau « Mise à jour des textes… », cache vidé, rechargement,
  puis « Textes mis à jour ✓ ». L'action doit exister dans le script Google.

## Registre des impressions (page réservée, absente des menus)

- `registre-impressions.html` : historique filtrable (élève, texte, niveau, thème),
  export tableur. Ne pas l'ajouter aux menus.
- Compte connecté : après chaque impression d'un texte (`imprimerTexte`, enveloppé
  par `installerSuiviImpressions` dans `header.html`), fenêtre « pour quel élève ? »
  (liste : `action=adminValidation`). Enregistré dans `localStorage.historique_impressions`
  et envoyé à `action=saveImpression` ; lu aussi depuis `action=getImpressions`.
  Ces deux actions sont à ajouter au script Google.

## Impression pour une classe (école)

- Lecture seule des Sheets de l'école (rien n'est créé côté site) : « Élèves »
  (colonnes nom_complet, id_classe, statut) et « Structure » → Classes (nom).
  Actions du script : `getClasses`, `getElevesClasse`, protégées par `CODE_CLASSES`
  (code demandé une fois, gardé dans `localStorage.code_classes`).
- Compte connecté + « Texte et exercices » : « Feuille vierge » ou « Pour une
  classe… » → une copie par élève (`genererImpression(..., { copies })` →
  `dupliquerPourCopies` dans impression.js), nom + classe remplis, nom de
  l'élève en bas de chaque page (Chrome ne remet pas le n° de page à 1).
- Le Code.gs n'est PAS dans le dépôt (public) : il contient les identifiants
  des Sheets et le code secret.
