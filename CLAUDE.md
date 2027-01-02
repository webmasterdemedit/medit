# qiraat.fr · Kitab wa Hikmah — consignes du projet

Site statique (GitHub Pages, adresse `https://qiraat.fr/`, chemins absolus depuis la racine : `/site.css`, jamais `/medit/…`), données dans un Google Sheet
via Google Apps Script (`config.js` → `SCRIPT_URL`), lues par `data-manager.js`.

**Domaine `qiraat.fr`** : fichier `CNAME` de ce dépôt (DNS chez WordPress.com). Adresses courtes sans `.html` : `qiraat.fr/espace`, `qiraat.fr/inscription`.
Anciennes adresses : `webmasterdemedit.github.io/medit/…` y est renvoyée par GitHub, `qiraat.fr/medit/…` par `404.html`. Le dépôt `webmasterdemedit.github.io` ne fait plus que renvoyer ici.
Dossier `medit/fonts/` = copie de la police Janna, seulement parce qu'`impression.js` (à ne pas modifier) l'appelle par `/medit/fonts/…` : ne pas la supprimer.

## Règles de travail

- Répondre en français, simplement.
- **Publier directement sur `main`** (pas de branche, pas de pull request).
- **Ne pas modifier `impression.js`** sans accord explicite : c'est la référence
  de présentation (impression / PDF). Le site s'en inspire, il ne la change pas.
- Supprimer ce qui ne sert plus (fichiers, code, CSS morts) plutôt que de le garder.
- Vérifier dans un navigateur (Playwright) avant de publier.
- **Avant chaque publication : `python3 outils/versionner.py`** (même numéro `?v=AAAAMMJJHHMM` sur tous les .js/.css
  et header.html appelés par les pages → le navigateur reprend les nouveaux fichiers, plus besoin de Ctrl+F5).

## Fichiers

- `site.css` : **la seule feuille de style du site**. Les styles propres à une
  page sont limités par `html[data-page="…"]` (chaque page a `data-page` sur `<html>`).
  Exceptions : `page-livret.css` (mise en page d'impression du livret), `espace.css` (espace élève ; lue aussi par le mode d'emploi).
- Pied de page du site (header.html, `.pied-site`) : ❧, verset 62:2 « يُعَلِّمُهُمُ ٱلْكِتَٰبَ وَٱلْحِكْمَةَ » (arabe doré + traduction), © Kitab wa Hikmah.
- **Logo** `icones/logo.svg` (rosace redessinée d'après l'image de l'auteur) : toujours juste avant « qiraat.fr », en petit (connexion, inscription, accueil, lettre de l'espace) ; dans toutes les bandes (accueil, texte, espace élève), au bas des couvertures ; à l'impression, en vert très clair (`styleLogo` dans impression.js : si le logo change, refaire aussi cette copie).
- `header.html` : chargé par toutes les pages (dans `<head>`). Contient le
  « site simple » : menus au survol des bords, bande, pied de page, navigation.
- **Application installable** (Chrome/Edge « Installer Kitab wa Hikmah », le site reste consultable dans tout navigateur) :
  `manifest.webmanifest` (départ accueil.html, fenêtre seule, vert), icônes `icones/icone-192.png` / `-512.png` (ك crème sur vert, cadre doré ;
  plus d'icône propre à chaque page), `sw.js` (enregistré dans header.html) : fichiers du site d'abord par internet puis copie gardée,
  polices Google en copie, script Google jamais touché. Hors ligne : chaque page garde une copie de header.html
  (localStorage `kwh_header`, l'appel XHR synchrone n'est pas servi par sw.js) ; les textes viennent du cache de data-manager.
- **`entete.js` : en-tête commun de tous les PDF** (demandé ; rosace + qiraat.fr doré, « Kitab wa Hikmah » vert, ❦ ; `ENTETE_HTML`, `ENTETE_CSS`, ou `<div class="kwh-entete"></div>` rempli tout seul) : PDF du Suivi, courriers, espace élève, présentations, fiche-suivi, page de garde, aides.
  Pas les textes imprimés (impression.js, leur propre bande) ni les livrets (leur couverture). **Plus aucune mention de Va & Vie nulle part** (demandé) ; pied de page « qiraat.fr · Kitab wa Hikmah ».
- `cartes-textes.js` : LA carte de texte commune (thème, tag, accueil) ; le Suivi n'en prend que `CartesTextes.arabiser` (aperçu d'un texte).
- **Coordonnées du site** : `CONFIG.CONTACT` (config.js : W. Khan, kitabwahikmah@gmail.com, 06 66 26 20 59), un seul endroit (courriers, e-mails, commandes, inscriptions, offre) ; dans Code.gs : `EMAIL_AUTEUR`, `TEL_AUTEUR`.
- **Tarifs** (demandé) : `CONFIG.TARIFS` (config.js), un seul endroit : **10 €/mois** pour un élève inscrit (suivi en classe ou en privé), **39 €/mois** hors classe ; le même toutes les années (plus de 8 / 14 / 39 selon l'année). Aussi en toutes lettres dans `LIEN_OFFRE` (header.html) et la description d'inscription.html.
- **`mail.js` : tous les e-mails aux familles** (demandé : même cadre que les PDF, signature à chaque e-mail, un bouton qui mène directement à la chose) : `MAIL.html(m)`, `MAIL.envoyer`, `MAIL.fenetre` (Courriers : à relire puis envoyer), `MAIL.lien(voir)`.
  En-tête en image (`icones/entete-mail.png`, `logo-mail.png`, faits par `outils/entete-mail/generer.js`, à refaire si entete.js ou le logo change). Envoi par Code.gs V16 (`envoyerEmails`, administrateur ; adresse lue dans l'onglet Élèves, jamais donnée par le site ;
  onglet « E-mails » = journal, un même id n'est jamais envoyé deux fois ; part de l'adresse du site si elle est « Envoyer en tant que » du compte du script, demandé ; sinon le site le dit après l'envoi, `mauvaiseAdresse`). Script pas à jour : secours « Ouvrir dans Gmail ». Réponses automatiques (inscription, commande) : même cadre, `mailCadre_` dans Code.gs.
  Adresses `qiraat.fr/espace?voir=rendre` (+ `&t=post_…` ouvre le texte) : `CADRES`, `allerVers` dans espace.html ; gardées pendant la connexion. Cadre renommé ou ajouté dans l'espace = le mettre à jour ici et dans `MAILS` du Suivi.
- `texte.html` : page d'un texte (mode lecture permanent).
- `aide.html` : **aide-mémoire des codes** à écrire dans les fichiers (texte, exercices, Coran, nom de fichier, raccourcis),
  imprimable (adresse directe, plus de lien dans le menu ⎙). À tenir à jour à chaque nouveau code.
- impression.js : déclarations CSS mortes retirées (même sélecteur redéfini plus loin) ; vérifié par empreinte des styles
  calculés de 162 impressions (identiques avant/après).

## Le modèle (charte) — à conserver

- Fond blanc, police EB Garamond, colonne centrée ; titres en Cormorant SC
  (petites capitales) suivis de ❧ ; filets fins, **pas de cadres**.
- Couleurs reprises d'`impression.js` : encre `#1a1712`, vert thème `#2d6a4f`,
  doré `#9a7b3c`, gris-brun `#7a705f`. Mêmes couleurs pour les mêmes éléments.
- Classes communes : `k-titre`, `k-sous-titre`, `k-theme` (Thème, petites
  capitales vertes ; **# doré devant un thème sans livret seulement** (`dieseTheme`), jamais devant un thème divisé en livrets ni un livret, demandé), `k-tag` (#mot, italique, pastille fine), `k-grand`,
  `k-section`, `k-ligne`, `k-btn`, `k-onglet`, `k-vide`, `k-page`.
- Fonds : blanc / sépia / sombre (bouton ☾, `localStorage.lecture_fond`).
  En sépia et sombre : marge gauche du texte en vert, bande en doré ;
  le blanc des images devient sépia ou noir.

## Page texte

- **Loupe** en haut à droite (toutes les pages sauf Suivi/Courriers, `ouvrirRecherche`) : recherche dans tous les textes
  (titre, thème, mots-clés, sans accents ni apostrophes/ponctuation — ’ et ' équivalents ; niveau affiché à droite de chaque résultat), Entrée = premier résultat, Échap ferme.
  Loupe et ⎙ sans cadre. Outils de droite (☾ ⎙ ✍ ↗ i) au-dessus de la flèche →, sous la loupe. Fenêtre réduite : menu du haut au-dessus de la bande.
- **Images rognées** : Code.gs (`getImagesPourTheme`) doit ajouter `'?v=' + f.getLastUpdated().getTime()` à l'adresse lh3,
  sinon le navigateur garde l'ancienne image (même adresse).

- **Menu du haut** (**toutes les pages, Suivi et Courriers compris**, demandé ; `.menu-haut` dans header.html, bouton de la page ouverte en blanc) : « Accueil » → `accueil.html`,
  « Thèmes » → `thèmes.html`, « Textes » → `accueil.html#derniers` (cadre « Les derniers textes »).
- **Sous chaque article** (`LIENS_AUTEUR`) : Carnet de l'auteur · Mots-clés · Composer un livret · Exercices faits en ligne (pas d'espace lecteur : formulations neutres).
- **Menu gauche sur un texte** : seulement `Thème` (lien vers la page du thème) + les textes de ce thème dans l'ordre des
  chapitres, puis « Tous les textes → » ; les flèches ← → suivent aussi l'ordre du thème. 

- On ne voit que le texte. **Volet gauche seulement sur un texte** (ni ailleurs, ni bouton ☰) : « Table des chapitres », Thème centré, chapitres du thème, « Tous les textes → », offre. Souris au bord **droit** : outils (☾ fond, ⎙ imprimer,
  ✍ note, ↗ partager, i informations : date de création en premier, puis colonnes et texte serré). Sur téléphone : boutons ☰ et ⋯ (un toucher).
- **Bande verticale** à gauche du texte : « qiraat.fr Kitab wa Hikmah », saut de ligne (`.bande-br`), puis `niveau · thème`
  (ordre de l'en-tête d'impression) ; en fenêtre réduite (< 860 px) **toute la bande passe tout en haut, au-dessus du menu** (insérée avant `.menu-haut`),
  à l'horizontale : nom du site, niveau, thème (flex, `order`), avec son vert en sépia/sombre ; téléphone (< 600 px) : sous les boutons ☰ / loupe / ⋯. Pas d'en-tête au survol sur grand écran.
- **Partout sur le site, un seul par texte** : data-manager.js (`appliquerUnSeulNiveau`, `unSeulParNiveau`) ne garde dans `textes`/`tousLesTextes` que le niveau le plus haut d'un même texte (accueil, thème, tag, recherche, livrets…) ; la liste complète = `d.tousNiveaux` (non enregistrée, le cache garde tout ; `getTousLesTextes()` la renvoie, recherche par id, ex. impression d'un niveau inférieur) : page d'un texte (`trouverTexte`) et `_textesChrono` (choix du niveau).
- **Même texte à plusieurs niveaux** (même thème + même titre sans n°, fichiers différents ; `cleVersion`, `versionsDuTexte`, `unParTexte` dans header.html) :
  menu gauche et flèches n'en gardent qu'un (le texte affiché, sinon le niveau le plus haut) ; la bande montre « niveau 1 / 2 / 3 », le niveau affiché en vert, les autres = liens ; au-dessus du titre, « Niveau » + un carré par niveau (`.carres-niveau`, carré plein vert = niveau affiché, carrés vides = liens ; seulement s'il y a plusieurs niveaux, pas à l'impression).
- Navigation ← → (flèches, clavier, articles en bas du texte) : chronologique en
  « Par date », ordre des chapitres de la catégorie en « Par thème » (arrêt au
  premier et au dernier), en respectant le filtre de niveau.
- **Tailles** (fin de site.css) : `.acc-page` zoom 1,05 (accueil un peu plus grand), `html.mode-simple .page-texte` zoom 0,9 (texte, arabe, exercices réduits ensemble).
- Texte français à l’écran = format de l’impression : EB Garamond 13,5 pt, interligne 1,55, alinéa 1,5em, justifié, paragraphes serrés (site.css, `html.mode-simple .feuille-texte .paragraphe p`).
- Partie arabe à la fin d'un titre (« Le Petit Alif الألف الصغير ») : retirée du h1 et affichée dessous en sous-titre
  (`.titre-arabe`, doré #9a7b3c, plus petit ; police KFGQPC si le texte cite le Coran). Pareil à l'impression (impression.js).
- « Chapitre N » au-dessus du titre ; exercices toujours affichés sous le texte, préparation orale (`m:`) comprise, même seule (sans les cases de l'enseignant ; classe `oral-seul`).
- Formules : `sws` ﷺ, `jjl` ﷻ, `ra` ؓ (`embellirFormulesReligieuses`) ; **`a.s` → « alayhi salam »** en toutes lettres (`ecrireSalam`, data-manager.js, au chargement) :
  pas en arabe (mots arabes sortis des `i:` et des titres), ni le signe ؑ (illisible).
- Vocabulaire (lignes `!` ; **une ligne = un mot, le « ; » ne sépare pas**, demandé, `garderPointVirgule` dans data-manager.js) affiché à l'écran au-dessus du texte, 2 colonnes (1 sur téléphone), comme à l'impression (visiteur : dans une fenêtre).
- `## Sous-titre` (avec ou sans espace) dans le texte = sous-titre (`.titre-texte-2`, site et impression ; `# Titre` seulement dans « Le programme ») ; mots-clés = `tag:` (texte GS) ou ligne commençant par un seul `#` (`#Adam, #Création`, demandé : jamais un titre), retirée du texte au chargement
  (`extraireMotsCles` dans data-manager.js). **Mots-clés (site, demandé)** : à droite du titre, à partir de « Chapitre N », un par ligne avec son #, trait très épais, couleur très claire, exactement comme à l'impression (`.cote-titre`, à garder identique à `.tags-titre` d'impression.js) ; téléphone : sous le titre ; jamais dans la bande.
- **`composition:non`** (demandé ; ligne seule, n'importe où dans le fichier) = l'auteur du site n'a pas écrit ce texte : jamais montré aux visiteurs (rappels, notes du carnet ; Code.gs V15 ne l'envoie plus), ni dans les livrets générés (livret.html, creer-livret.html : `seulementComposes`, tous ses niveaux). Reste partout ailleurs (thème, accueil, Suivi, espace élève). Ligne retirée au chargement, `t.composition = false` (`extraireMotsCles`).
- Fichier numéroté `05.1 Titre` = **révision** après le chapitre 5 : rangée juste après lui (thème, menu, flèches), « Révision · après le chapitre 5 »
  au-dessus du titre (site et impression), « Révision » sur les cartes et le menu, jamais « 05.1 ».
- Ctrl+P = « Imprimer le texte avec des exercices », directement en feuille vierge (aucune question, `_impressionDirecte`) ; Ctrl+S = idem pour PDF.
- Bouton en haut à droite ⎙ (sans texte, info-bulle « Imprimer pour un élève ou une classe ») (`.btn-imp-dest`, `ouvrirImpressionDestinataire`) : fenêtre centrée,
  « Un élève » (prénom avec suggestions, élèves de getEleves) ou « Une classe » (numéro) → copies nominatives (`imprimerCopiesEleves`).
- **« Donner »** (demandé ; bouton vert à gauche de la loupe, administrateur ; même fenêtre que ⎙, `ouvrirImpressionDestinataire`) : élève ou classe, date, case « Version imprimée » ; « Donner » = une ligne dans le Suivi (`ligneDonnee`), donc le texte dans l'espace, sans imprimer ; « Imprimer » = les deux.
  Jamais une deuxième ligne pour un même texte (`dejaDonneA`, aussi en imprimant). Case décochée = **numérique** : l'id de la ligne finit par `_num` (`estNumerique`, data-manager.js ; Code.gs ne renvoie pas le mode à l'élève), mention « numérique » dans le Suivi et l'espace. Même case dans les fenêtres « Ajouter » du Suivi.
- Lignes `colonne:N` et `texte:serré` : commandes d'impression, masquées à
  l'écran, visibles dans le bouton ⓘ.
- Lettrine sauf si le texte commence en arabe, par une citation (« " [ ( au début) ou par une ligne surtout en arabe (ex. source puis verset) ; paragraphe tout en arabe écrit
  de droite à gauche, interligne 2,3 et espace .7em avant le français, à l'écran et à l'impression (`p-arabe-imp` dans impression.js, accord donné : aussi de droite à gauche, dernière ligne à droite) (classe `p-arabe`, **pas** d'attribut `dir`, une règle
  globale `[dir="rtl"]` existe) ; source `[...]` placée en haut du paragraphe.
- **Couverture de livret commune** (`couvertureLivret`, `poserCouverture`, `SIGNATURE_COUV` et leurs styles dans data-manager.js : un seul endroit, écran et impression) : format A4,
  **sur le modèle de la couverture « Méthode Madaniyya »** (demandé) : papier crème à arabesques pâles (`illustrations/motif-couverture.svg`, dessiné par `outils/motif-couverture/generer.py`),
  une bande à la couleur du thème de chaque côté (`.couv-papier`), titre en gras EB Garamond à la couleur du thème (taille selon sa longueur), au-dessus l'image « calligraphie » du dossier, sinon le titre arabe, et sous-titre doré dessous (`infosLivret`, voir infos.txt), le tout **calé en haut** comme sur la Méthode Madaniyya (demandé : calligraphie à 6 %, titre seul à 20 % de la hauteur),
  en bas petite signature sans fond : rosace à gauche (au-dessus au dos), puis « Kitab wa Hikmah / Édition » (à peine plus grande que « Rawdat ul-Atfal »). Jamais d'images des textes, ni d'auteur, ni de chapitres.
  La même partout : accueil, thème, livret, fin de texte, espace élève (`miniCouv`), livret imprimé et fenêtre de commande ; **Seuls les livrets (sous-dossiers) ont une couverture** (demandé) ; un thème sans livret n'a que son nom à sa couleur (`.couleur-theme`, `--ct`) ; livret imprimé d'un thème entier ou d'un choix de textes (`simple`, demandé) : **couverture par défaut, livret scolaire d'autrefois** (demandé : académique, un peu rétro, sobre) : dos toilé foncé à gauche, haut teinté à la couleur du thème (pas de cadre, refusé), « W. Khan » discret tout en haut, titre en Playfair Display SC très gras (demandé : police de titre), large filet ocre (3 %, pas plus) doublé d'un trait fin, bas crème (« Textes et exercices », niveaux, petite signature ; au dos : logo, adresse, site et droits, haut vide) ; même 4e que les livrets mais sur ce fond, retourné (`.couv-simple`, `.quatrieme.sobre`, fond commun dans data-manager.js) ; **sommaire à la fin, serré** (`poserSommaire`, `.serre`), alors qu'un livret garde le sien au début.
  **4e de couverture** (modèle Rawdat ul-Atfal) : toute à la couleur des bandes, signature, 145 rue Gabriel Péri 93200 Saint-Denis, qiraat.fr (sans www : pas de certificat), mention du droit d'auteur (`ADRESSE`, `SITE` dans livret.html) ; si le dossier a sa couverture A4 : couleur lue sur sa bande de gauche (`couleurBandes`).
  **Couleur** (`couleurDuTheme`, data-manager.js ; couvertures et accueil) : `couleur:` d'infos.txt, sinon une des 10 couleurs `COULEURS_THEMES` selon la place du thème dans la feuille ; un livret prend celle de son thème ou la `couleur:` de son infos.txt (`couleurDuLivret`).
  Image « couverture » mise dans le dossier : voir Livrets. `htmlCouv` + `remplirCouvertures` (header.html) l'appellent pour les pages du site.
- Fin de chaque texte : bloc « ce texte est extrait du livret » (thème sans livret : « ce texte fait partie du thème », sans couverture ; mini
  couverture A4, description, chapitres/niveaux, bouton). Liens de commande
  (Amazon) par thème dans `config.js` → `LIVRETS_COMMANDE` ; sans lien :
  « Feuilleter le livret » (`livret.html?cat=…`).
- **Accueil en deux parties** (`remplirPartie`, gabarit `<template id="accGabarit">`) : d'abord **« Rappels »** (textes `genre` = rappel : dossier RAPPELS du Drive,
  colonne AE de Textes / M de Thèmes, renvoyée par Code.gs), sans titre ni phrase (retirés à la demande), « Le dernier rappel » directement en tête comme une page de livre,
  puis tous les cadres calculés sur les rappels seuls (éphéméride et vocable seulement ici) ; ensuite **« Les cours »** (tout le reste), mêmes cadres. Sans rappel, la partie est masquée. Dans les rappels, le cadre « Les livrets » devient « Les thèmes » (nuage comme thèmes.html, liens vers thème.html) ; livrets seulement dans les cours ; plus de cadre « Les thèmes · où j'en suis » (retiré des deux parties) ; tout en bas, bouton « Commander un livret » → creer-livret.html.
- **Accueil = `accueil.html`** (première page, pour tous ; visiteur : les rappels seulement ; l'ancienne adresse `textes.html` y renvoie ; `data-page="accueil"`) : bande verte fixe à gauche (seulement « Kitab wa Hikmah » ; menu Accueil · Thèmes · Textes en haut, hors bande, comme ailleurs),
  Deux cadres d'images en fondu (#accDiapo1 colonne droite, #accDiapo2 rangée du bas) : images tirées des lignes `img:` des textes via chargerImagesTheme, changent toutes les ~2 s ; clic = ouvre le texte ; cadres masqués s'il n'y a aucune image.
  en-tête avec date grégorienne + hégirienne ; à gauche « Les derniers textes » (filtre par thème, défile dans son cadre, cadre
  collant en grand écran) ; à droite : Ces 7 derniers jours (nombre, proportion par thème, liste), En chiffres (textes, thèmes,
  mots, questions, jours d'écriture, mois), Éphéméride (date + citation du jour, Coran/hadiths, liste `CITATIONS`),
  Vocable du jour (`VOCABLES`), Par niveau ; en bas : Le chemin d'écriture (16 semaines + repères), Mois par mois, À la une,
  **Les livrets** (une couverture par livret, puis les thèmes sans livret en noms colorés → Voir le livret, ou Commander si `LIVRETS_COMMANDE` ; puis `CONFIG.LIVRETS_PUBLIES` = livrets publiés ailleurs {titre, sous, lien, couleur}),
  Les thèmes (nombre, niveaux, dernier texte). Styles `.acc-*` dans site.css. **Téléphone / fenêtre < 900 px** (fin de site.css) : une colonne, bande verte en haut à l'horizontale, pas de zoom, `.acc-page` min-width 0 (body en flex : sinon débordement), filtres thème sur une ligne qui défile, livrets 2 par ligne.

## Impression (impression.js)

- **Temps d'application estimé** (impression.js, accord donné) : équivalents « mot lu » ÷ 14 par minute ; mot français 1, mot arabe 2,
  mot isolé du Mushaf (`{2:43:6}`, cases `tab:`) 4, passage suivi (verset entier 12 mots, page 150, cadre 12/ligne) 2 par mot ; les codes
  (`tab:`, `/`, `{…}`) ne comptent pas ; codes `:simple`, `:corrige` et `{grand:…}` comptés comme le vrai texte ; recopier `c:` 28 par mot (≈ 2 min), pointillés `pnt:` 14 par mot (≈ 1 min).
- Ligne du bas : « Auteur : W. Khan. Écrit [date et heure de création du fichier], imprimé [date] à [heure]. n°post_… ».
- **Nom : « Kitab wa Hikmah » en grand, `qiraat.fr` (le site) en petit et doré juste au-dessus** (`.nom-site`) : connexion, accueil, bandes, pied de page, onglets (« … — qiraat.fr »), partage, application, lettre de l'espace élève.
  « Kitab wa Hikmah » seul = nom de la collection et du programme : livrets, fiches imprimées (impression.js), PDF du Suivi, autres courriers.
- **Site d'auteur** : aucune mention de Va & Vie, ni sur les pages, ni dans les PDF (éditeur = Kitab wa Hikmah) ; point de retrait des commandes : l'adresse seule.

- **Mots-clés à l'impression** (`.tags-titre`, demandé) : en haut à droite, à partir de la ligne du numéro de chapitre, avant le vocabulaire ; un par ligne avec son #, trait très épais, couleur très claire. Jamais dans la bande, ni le livret, ni « sans en-tête », ni « les exercices » seuls.
- Impression directe d'un texte : la bande (Kitab wa Hikmah · thème · niveau) est dans
  la marge **extérieure**, calée vers le bas : à droite au recto (pages impaires), à gauche au
  verso (pages paires), via `@page :right / :left`, à la même place qu'avant (~1,1 cm du bord du papier, même police et taille) ; marges de page : une seule couleur ; style « filigrane » : très clair (#d9d2c3), grand (15 pt), gras.
  Numéro de page en bas, côté intérieur (gauche au recto, droite au verso) ; pour les copies
  d'une classe, le nom de l'élève prend cette place (`ajouterBandeEtNumeros`, `dupliquerPourCopies`).
  La bande finit par le numéro « page/total » (counter(pages)). Pas ajouté au livret ni aux miniatures (`retournerHtml`).
  Plus aucune signature de l'association en fin de texte imprimé (retirée à la demande).
- Recopier (`c:`) garde sa police d'écriture (pas KFGQPC) ; modèle et cases à 1,3em, 1,54em dans un texte qui cite le Coran ; modèle à trait fin (contour 0,6 px, sans ombre) ; cases deux fois plus longues que le mot (mot écrit deux fois en transparent).
- Relier (`l:`) : la colonne de droite est centrée verticalement sur celle de gauche.
- Copies d'une classe : en bas, « Prénom · classe · n° de page ».
- **« qiraat.fr » en haut à gauche de chaque page** (`styleSite` dans `ajouterBandeEtNumeros`, demandé) : à l'horizontale, dans la marge, Cormorant SC 19 pt (500), lettres très espacées, vert très clair #bfd6c9 ; la bande verticale ne change pas. Pas dans le livret.
- **Rappels** (impression.js, accord donné) : petit « rappel » en petites capitales dorées au-dessus du n° et du titre (`genre-texte`), seulement si `genre` = rappel.
- En-tête élève (impression.js, accord donné) : « Classe · Nom et prénom · Fait le · Ma feuille n° ».
- Menu ⎙ à droite : « Imprimer tout » (texte + exercices = Ctrl+P), « Imprimer sans en-tête », « Imprimer en petit », « Imprimer les exercices », « Imprimer le texte ».
  Le menu reste ouvert quand la souris va du bouton ⎙ vers lui (zone de 80 px autour, header.html).
- « Imprimer en petit » (option `compact`, accord donné) : comme `texte:serré` + texte sur 2 colonnes, texte 10 pt, titres/numéros/arabe en poids 400 (moins d'encre), polices des titres gardées (≈ 5 pages → 2) ; encre économisée : texte gris foncé #444, arabe en Noto Naskh Arabic fin (Janna n'existe qu'en gras, Mushaf QCF inchangé), filets de tableaux clairs, filets et images de titre retirés.
- Bouton « Imprimer sans en-tête » :
  option `sansEntete` de genererImpression : ni ligne Nom/Classe/Date, ni temps, ni note ; thème · niveau · n° · titre sur une ligne.
- « Imprimer la traduction » (texte.html, `versionTraduction`, seulement si le texte a des blocs `|` face à face) : copie du texte donnée à `imprimerTexte` (impression.js inchangé) :
  phrases françaises à la suite dans un seul paragraphe, séparées par un point, sans arabe, versets, sources, commentaires, notes ni vocabulaire arabe ; français droit ; titres, images et toutes les questions gardés.
- Échap ferme les fenêtres d'impression (`#boiteImpression`).
- Livret (`creer-livret.html` → `livret.html`, lien « Composer un livret » sous les articles) : 1re et 4e de couverture communes (voir plus haut) ; niveaux et dates de la série sur la page des mentions.
  Composer : thèmes + niveaux, **Organisation** par niveau (défaut) ou **par thème** (`ordre=theme` : une partie par thème, niveaux dans l'ordre),
  puis liste des textes à décocher un par un (`sans=id,id`). Les deux pages lisent la liste complète (`tousNiveaux`) puis, pour un texte à plusieurs niveaux, ne gardent que le plus haut (`plusHautNiveau`, pas de doublon, toujours) ; textes au tag `examen` jamais dans un livret ; dans la liste de creer-livret, « existe en niveaux 1, 2, 3 » pour les textes à plusieurs niveaux.
- **Dans un livret, chaque texte commence toujours sur une nouvelle page** (demandé), même si la précédente est presque vide. Un tableau `tab:` se coupe entre deux lignes (`SECABLES`), l'arabe et sa traduction toujours ensemble ; un sous-titre ne reste jamais seul en bas de page.
- **Commander le livret** (livret.html, bouton vert « Commander · prix » à côté d'Imprimer, une fois le livret prêt) : fenêtre façon
  boutique (couverture, prix à l'exemplaire, leçons/pages, format), quantité, retrait à un point de `CONFIG.COMMANDE.retraits` ou envoi (+5 €), nom, tél., e-mail,
  adresse, message → `SCRIPT_URL?action=commande&d=JSON` (Code.gs `actionCommande` : onglet « Commandes » créé tout seul, n° C-AAMMJJ-HHMMSS,
  statut « À payer », e-mail à l'auteur + confirmation au client). Puis « Payer maintenant » vers paypal.me/<CONFIG.COMMANDE.paypal>/<total>EUR
  (vide = paiement à la réception). Si le script ne répond pas : secours mailto vers `CONFIG.CONTACT.email`. Impression et envoi faits par l'auteur.
  Prix = base + parPage × pages, arrondi à x,90 € (`CONFIG.COMMANDE`).

- **Fond de la feuille** : blanc pur (#ffffff), plus de teinte beige.
- Arabe à l’impression : même police que le site (fichier `fonts/Janna LT Bold.ttf`, déclaré par @font-face dans impression.js ; sans lui l’imprimante prenait une police de remplacement). Le reste de l’impression garde sa police (Georgia).
- Recopier (`c:`) et pointillés (`pnt:`) : numéro d'exercice à droite en chiffres arabes (`exo-ligne-ar`, `chiffresArabes`) ;
  cases numérotées ١ ٢ ٣, numéro à droite de chaque case. Numéros (exercice et cases) à l'impression en Playpen Sans Arabic fin (400), numéro d'exercice 14 pt (plus de Janna gras trop gros ; accord donné).
- Recopier (`c:`) : modèle à droite, flèche, puis cases numérotées « 1 ……  2 …… » de la largeur du mot, autant
  qu'il en tient sur la ligne (`copier-cases`, 16 cases, les autres passent sur une ligne masquée). Plus de mot en pointillé.
  Mots français d'une ligne `c:` (traduction) reconnus tout seuls : police du texte, italique, un peu plus petits, sans le gras
  de l'arabe (`copier-fr`) ; les cases laissent la place de l'arabe ET du français (le français y est en transparent).
- Les mots arabes de `i:` et des cases `c:` ne reçoivent pas le ×1,5 de l'arabe à l'impression (même taille qu'à l'écran).
- Arabe dans toutes les questions (`.exo .arabe`) : même taille que Recopier (1,3em ; 1,54em dans un texte qui cite le Coran) ; numéros d'exercice inchangés (1,9em).
- Bouton **✎** (outils à droite, mode enseignant) : ouvre le fichier texte sur le PC via le lien `kwh-ouvrir:Thème/fichier.txt` (ou `Thème/Livret/fichier.txt`)
  (`ouvrirFichierPC`, champ `fichier` = colonne AD NomFichier, renvoyé par Code.gs). Windows le reconnaît après avoir lancé une fois
  `installer-bouton-ouvrir.cmd` + `ouvrir-kwh.ps1` (hors dépôt, envoyés à l'enseignant) : dossier `G:\Mon Drive\MES LIVRETS`,
  seulement .txt/.md, ouvert avec le logiciel habituel.
- Menu gauche : numéro de chapitre suivi d'un point (« 3. Les ablutions »).
- Préparation orale (`m:`) : cases 1 à 5 à cocher par l’enseignant (au lieu de Appris / Partiellement / Non appris).
- **Codes du texte dans les questions** (impression.js, demandé ; `rendreQuestion`, donc aussi à l'écran) : gras, italique, guillemets → « », `[Source]` (reste dans la phrase, gris,
  page du Mushaf ajoutée), `(source: …)`, versets `{2:32}`, `img:nom:taille` (petite par défaut) dans questions, réponses, énoncés, sous-titres, relier, ordre, trous, tableaux, oral.
  `c:` et `pnt:` : étoiles retirées. Mise en forme après le calcul du temps ; `data-code` = texte d'origine pour corriger relier / ordre en ligne.
- Type de question **`i:`** (consigne seule) : numérotée comme les autres, sans ligne pour écrire ;
  les mots arabes de la phrase en sont retirés et affichés centrés en dessous, à peine plus grands que le texte (17 pt à l’écran, 13,5 pt à l’impression) ; « Recopiez » (c:) et pointillés (pnt:) à la même taille, 1,85em
  (`decouperConsigneArabe`, bloc `instr` dans impression.js ; ligne masquée du texte dans texte.html).
  Le script « texte GS » met chaque ligne `i:` dans son propre paragraphe (`isInstr`) ;
  sans lui, le site découpe quand même la ligne du paragraphe.

- Type de question **`red:`** (rédaction) : `red: consigne` → consigne numérotée puis 18 lignes pointillées sur toute la
  largeur ; `red8: …` pour 8 lignes (bloc `redac` dans impression.js, découpé du paragraphe comme `i:` ; ligne masquée du texte dans texte.html).
- Commande **`colonne-exo:1`** dans le fichier (une ligne, n'importe où) : tous les exercices sur **une** colonne ;
  `colonne-exo:2` : tous sur deux colonnes (y compris i:, c:, pnt:, tableaux). Ligne masquée à l'écran, montrée dans le bouton ⓘ.
- Texte en `colonne:2` (ou plus) : **tous** les types de question restent dans les deux colonnes
  (`i:`, recopier `c:`, pointillés `pnt:`, tableaux `Ncol:/case:` compris) ; un tableau garde son
  nombre de colonnes, en plus serré. Sans `colonne:`, ces types gardent toute la largeur.

## Mots du Mushaf (polices QCF) — qcf.js

- Livret « Méthode Madaniyya » converti en un fichier texte par leçon (outil `outils/livret-qcf/`, voir LISEZMOI).
- Syntaxe dans les fichiers : `{293:ﲌ ﲭ}` = mots de la page 293 (police QCF2293, Mushaf V2) ; `{v1-2:…}` = page 2 du
  Mushaf V1 (QCF_P002) ; `{hafs:ـَ}` = signe/texte en police Uthmanic Hafs ; lignes `tab: a / b / c` qui se suivent =
  tableau de lecture (chaque ligne = un petit tableau à part (`.tab-bloc`), collé au précédent sans double trait, traits fins (0,5 px), traits en petits pointillés doux (1 px dotted #b8b0a0, jamais doublés entre deux rangées), cases plus hautes, les lignes peuvent passer d'une page à l'autre, cases à la
  largeur de leur contenu, sans retour à la ligne en arabe — avant : ligne complète = cases égales, chaque case selon la longueur
  de son texte, grille de 12 colonnes fines par case — ancien PPCM des
  nombres de cases, colspan calculé ; plus de syntaxe de fusion ; arabe → de droite à gauche, police Uthman Taha Naskh).
  Ligne `tab:` en français juste sous une ligne `tab:` en arabe, même nombre de cases = **traduction** (`.tab-trad`) : même tableau, mêmes colonnes, italique, sans trait entre les deux. Extrait de verset trop long pour sa case : passe à la ligne.
  **Mot à mot** (`.tab-mots`) : dans la ligne de traduction, `/` entre les mots et `//` entre les cases (une seule case : `/` suffit) ; écrit dans l'ordre de l'arabe, très littéral ; le site l'affiche de droite à gauche. Pas de petite case par mot (refusé).
  Numéros de mots `{9:111:15-16}` : le signe ۞ ne compte pas comme un mot.
- **Versets QCF4** : `{2:32}` = sourate 2 verset 32 entier (avec son numéro), `{96:4-5}` = versets 4 à 5, `{2:32:2-8}` = mots 2 à 8
  du verset. Données `fonts/qcf4/s/N.json` (une par sourate, `{verset: [[page, "mots"]]}`, tirées de quran-qcf4), chargées par
  `qcfChargerVersets` au début d'`afficherTexte` (texte.html) puis converties par `qcfConvertir` (cache `QCF4_VERSETS`).
- **Page entière du Mushaf** : `{page:313}` (toute la page) ou `{page:313:5-11}` (lignes 5 à 11) → cadre doré double, lignes exactes du Mushaf
  justifiées, titres de sourate encadrés, basmala centrée, numéro de page en bas (`qcfPage`). D'un verset à un autre : `{cadre:20:17-23}` (mêmes lignes du Mushaf, lignes
  partielles du début/fin centrées, `qcfCadre` ; fins de sourate courtes aussi : `QCF_LIGNES_COURTES`). **Un cadre par page du Mushaf** (sourate ou extrait sur plusieurs pages), avec son numéro (`qcfSeparerPages`) : à l'écran, et à l'impression d'un texte (`qcfPreparerImpression`, appelé par impression.js juste avant `print()`, accord donné), où une page **entière** (aussi `{page:N}`) prend une feuille à elle seule et la remplit (`.qcfp-pleine` ; lettres à la largeur, lignes réparties sur la hauteur ; la ligne « Auteur » reste sous le dernier cadre). Texte en colonnes / « Imprimer en petit » : cadres à la largeur de la colonne, pas de feuille entière. Livret : toujours un seul cadre. Interligne 2,5, mots espacés ; le cadre peut se couper entre deux feuilles (pas de page 1 vide). Données `fonts/qcf4/p/N.json`
  (604 pages, lignes `[type, segments [police, "sourate:verset", codes]]`, tirées de quran-qcf4 pages/), chargées avec les versets (`qcfChargerPages`).
  Au-dessus du cadre, source en italique gris gras « Sourate Ar-Rahman (55), versets 1 à 13 » (`qcfSource`, noms `QCF_NOMS`) ; en bas « Extrait de la page 531 du Mushaf, lignes 7 à 12 »
  (« Page 531 du Mushaf » si la page est entière) ; écran, impression et livret ; pas sur `{grand:…}`.
  À l'écran seulement (texte.html, carnet) : cadre réduit pour tenir dans la largeur (`qcfSuivreCadres`, `qcfAjusterCadres`) ; impression et livret inchangés.
- **« Traduction »** (`qcfTraductions`, au début de `qcfConvertir` : écran, impression, livret, carnet) : petit titre centré (petites capitales vertes, filets dorés) ajouté tout seul
  entre un paragraphe fait seulement de codes du Mushaf (verset, cadre, page, grand) et le paragraphe suivant s'il est entièrement entre guillemets (source `[…]` permise).
- **Source seule sur sa ligne** (`[Rapporté par …]`, `qcfSourcesSeules`) : sous le texte, italique, à droite, sans crochets (`.source-fin`). Dans un paragraphe, ou sur la ligne juste au-dessus (sans ligne vide), elle garde sa place en marge.
- **Anciens articles WordPress → fichiers texte** : `date: JJ/MM/AAAA` en 1re ligne (= date de création), hadith arabe (guillemets « » fermés), traduction avec appels `^1`…, source seule sur sa ligne, puis commentaires `1. …`
  numérotés dans l'ordre du texte. Fautes de frappe, d'orthographe et d'accord toujours corrigées ; le style ancien (XVIe siècle) de l'auteur est gardé.
- **Commentaires et notes** (`qcfNotes`, au début de `qcfConvertir` : écran, impression, livret, carnet) : appel collé au mot, puis plus bas la ligne `2. …`, affichée là où elle est écrite.
  `^2` = **commentaire** dans le corps du texte (`.note-com`, taille du texte) : titre « Commentaire » (`.titre-commentaire`, même style que « Traduction ») au-dessus du premier, première phrase en gras italique (`.com-phrase`, s'il y a une suite).
  `^^2` = **note de bas de page** (`.note-pied`, `.note-corps`, filet `.note-premiere`, appel doré). Même numéro pour les deux : la ligne de la note s'écrit `^^2. …`. Sans appel, une ligne `2.` reste ordinaire ; appel sans ligne = exposant.
  Numéros réutilisables plus bas dans le même texte. Clic : appel ↔ note. **Style à changer dans `QCF_STYLE`** (qcf.js), un seul endroit.
- **Arabe et français face à face** (`qcfBilingue`, dans `qcfConvertir` : écran, impression, livret, carnet) : ligne en arabe puis ligne `| français` (ou `arabe | français` sur une ligne, `couperFaceAFace`) → arabe à gauche calé à droite, français à droite calé à gauche et **toujours en italique**,
  trait vertical entre les deux (`.bil`, `.bil-ar`, `.bil-fr`) ; ligne vide = fin du bloc, puis commentaires, notes ou texte en pleine largeur ; un trait par bloc, **jamais continu** d'un bloc à l'autre (demandé). Lignes sans code = suite de la même colonne ; source `[…]` sous sa colonne.
  Téléphone : arabe au-dessus du français. `colonne:2` (demandé) et « Imprimer en petit » : le texte se met en colonnes, le face à face reste dans chaque colonne, un peu plus serré, jamais coupé entre deux colonnes. Style dans `QCF_STYLE` ; français un peu réduit (`zoom:.94`) et serré, arabe un peu agrandi pour équilibrer les hauteurs (demandé), arabe toujours en **Janna** avec de l'interligne (demandé), sauf les versets `{2:32}`. Après un face à face, les commentaires n'ont pas le titre « Commentaire » (demandé).
- **Sources du Coran** : `[Sourate 15, verset 19]` (n° ou nom, `versets 4-5`, `Coran 2:255`, aussi `(source: …)`) → « , p. 263, l. 3-4 » (plusieurs pages : « p. 5, l. 3 à p. 6, l. 7 » ; sourate entière : pages seules ; `QCF_LIGNES_VERSETS`, titres et basmala comptés comme lignes) ajouté tout seul à l'affichage, l'impression, le livret et le blog
  (`qcfPagesSources` au début de `qcfConvertir`, tables `QCF_DEBUT_PAGES`, `QCF_NB_VERSETS`) ; rien si la sourate ou le verset n'existe pas, (sourate seule = toutes ses pages) ou si une page est déjà écrite.
- **Signes simplifiés** (en option, les codes ci-dessus restent le vrai texte du Mushaf) : `:simple` à la fin d'un code (`{2:32:simple}`, `{2:32:2-8:simple}`,
  `{cadre:35:1-45:simple}`, `{page:434:simple}`) ; `{grand:35:1-45}` = feuille de lecture en gros, rangées réglées, basmala seule au verset 1 (modèle : PDF « Pratique n°4 Sourate Fatir »).
  Même calligraphie (police KFGQPC Hafs, `kwh-hafs`). Règles : soukoun remis sur toute consonne nue, tanwin décalés ou d'iqlab → ordinaires, chadda d'idghâm retirée
  (début de mot, أَرَدتُّمۡ → أَرَدۡتُمۡ) ; lam solaire, madd, arrêts, lettres isolées inchangés. Données `fonts/qcf4/simple/N.json` (mot + largeur, mêmes mots que `s/N.json`),
  fabriquées par `outils/coran-simple/generer.py` : ne pas les modifier à la main. Taille des lettres réglée sur la largeur du cadre (`cqw`).
- **Calligraphie d'origine, signes corrigés** (3e code, les deux autres inchangés) : `:corrige` (ou `:corrigé`) à la fin d'un code (`{cadre:35:1-45:corrige}`, `{2:32:corrige}`,
  `{2:32:2-8:corrige}`, `{page:434:corrige}`). Le mot garde son dessin QCF4 ; mêmes règles que `:simple`. Les polices QCF4 ne sont **pas modifiées** (licence) : à l'affichage, les signes à changer
  sont masqués (`clip-path`) et les bons signes, pris dans la même police, posés à la place (`qcfCorriger`, `qcfMotCorrige`, `.qcf-mot` ; mot dessiné ×10 puis réduit, sinon l'arrondi au pixel décale les masques).
  **Au survol** (souris, page texte) : le mot corrigé apparaît en très grand, gris clair, en fondu à l'apparition et à la disparition (`qcfSuivreSouris`, `.qcf-geant` : une copie, le mot reste dans sa ligne) ; voulu, à garder.
  Données `fonts/qcf4/corrige/N.json` (16 220 mots ; rien pour les sourates 1, 102, 108), calculées une fois pour toutes à partir des contours des polices : ne pas les modifier à la main.
- Versets chargés (`qcfChargerVersets`) avant chaque mise en page : texte.html, carnet, livret.html (cadres coupés entre deux lignes, polices de chaque leçon) et vignettes (cartes-textes.js).
- Texte contenant du QCF : classe `avec-coran` sur `<html>` (texte.html) → l'arabe écrit du texte passe en police KFGQPC
  Uthmanic Hafs (`kwh-hafs`, site.css) au lieu de Janna. Impression aussi (`cssCoran` dans impression.js, accord donné), mêmes
  tailles qu'à l'écran : sous-titre arabe 16,4 pt (Janna) / 19,2 pt (KFGQPC), versets 16,9 pt.
- QCF4 : `{p293:…}` = page 293 en police QCF4_Hafs_NN (47 polices, ~13 pages chacune, table `QCF4_DEBUTS`), chargée depuis le dépôt MohamadHajjRabee/quran-qcf4 (commit figé, woff2 complet ~0,9 Mo). Codes des mots : `pages/NNN.json` du dépôt (champ `char`).
- `qcf.js` : `qcfConvertir(html)` (spans `.qcf` avec `font-family … !important`), `qcfTableau(lignes)`, `qcfInjecter(doc, html)`
  (ajoute seulement les @font-face des pages présentes + `QCF_STYLE`), `QCF_IMAGES` (images du livret servies par le site
  si le dossier du thème ne les a pas : `illustrations/madaniyya/`).
- Polices : `fonts/qcf/q2-NNN.woff2` / `q1-NNN.woff2` = sous-ensembles (seulement les mots du livret, liste `QCF_PAGES_LOCALES`) ;
  famille de secours `q2-NNNw` = police complète du dépôt nuqayah/qpc-fonts (raw.githubusercontent, commit figé) pour
  les mots ajoutés plus tard. `fonts/qcf/hafs.woff2`, `uthman.woff2` : polices KFGQPC.
- texte.html : lignes `tab:` traitées dans `traiterLigne` (comme `img:`), conversion QCF à la fin de `construireHtmlTexte` ;
  l'arabisation (`.arabe`, Janna ×1,5) saute `.qcf` et `.tab-rtl`. Ne pas mettre `lang="ar"` ni `dir="rtl"` sur ces
  éléments : site.css force Janna en !important sur `[lang="ar"] *` et `[dir="rtl"] *`.
- Impression (impression.js, accord donné) : lignes `tab:` dans la boucle des paragraphes (`flushTableau`), conversion QCF
  du HTML final + `qcfCss` et `QCF_STYLE` ajoutés au début du premier `<style>` (repris par texte.html et livret.html) ;
  l'arabisation saute `.qcf`/`.tab-rtl` ; `QCF_IMAGES` en secours pour `img:`. `qcf.js` chargé avant impression.js
  dans texte, livret, tag et thème.

## Page thème

- Sommaire divisé par niveau, comme le sommaire des livrets (`livret.html`).
- `thèmes.html` (« Thèmes » du menu du haut) : seulement les thèmes à la suite (`.nuage-themes`, Cormorant SC vert).

## Livrets (dossiers d'un thème)

- **Un dossier rangé dans un dossier de thème = un livret** (son nom = celui du dossier) ; un seul étage ; dossier contenant « _ » ignoré
  (ex. `_recherches`) ; les fichiers laissés dans le thème = « hors livret ». Un thème sans dossier n'a ni livret ni couverture.
  Champ `livret` de chaque texte (colonne AF de Textes). RAPPELS / COURS : leurs dossiers sont des thèmes, pas des livrets.
- Outils communs dans data-manager.js : `cleLivret` (« Thème » ou « Thème//Livret »), `groupesLivrets`, `comparerLivrets` (ordre des noms, hors livret à la fin).
  Même texte à plusieurs niveaux = même thème + **même livret** + même titre.
- **Couverture** = image `couverture` (ou `cover`) du dossier du livret (l'image `couverture` d'un thème = petite image ronde sur sa page) : au format A4 en hauteur → couverture entière telle quelle ;
  autre format → titre en haut, image dessous, à la place et à la taille de celle de la Méthode Madaniyya (54 % × 30 % de la page) ; aucune → couverture commune (titre seul). Image **`vignette`** (« th gs » V7, champ `vignette`) = toujours sous le titre, quel que soit son format, s'il n'y a pas de `couverture` (`infosLivret` ajoute `#vignette` à l'adresse). `chargerCouverture`, `poserCouverture`
  (data-manager.js) ; aussi en 1re page du livret imprimé. Données : colonne N « Livrets » de Thèmes (`livrets: [{nom, couverture}]`).
- **`infos.txt`** (lu par « th gs » V6, `lireFichierInfos`) : livret = `sous-titre:`, `titre-arabe:`, `couleur:`, `description:` ; thème = `couleur:`, `description:`, `sous-titre:`, `date:`, `auteur:`, `pré-requis:` (page du thème).
  Image `calligraphie` du dossier d'un livret = titre arabe dessiné. Colonne N : `{nom, couverture, vignette, calligraphie, sousTitre, titreArabe, couleur, description}`. Code.gs inchangé.
- thème.html : les couvertures des livrets, cliquables, **sans leurs chapitres**, puis « Autres textes » ; **page d'un livret** = `thème.html?cat=…&livret=…`
  (`lienPageLivret` : couverture, Commander/Feuilleter, chapitres). livret.html = le livret à feuilleter/imprimer. Page texte : bande thème · livret,
  menu et flèches limités au livret, couverture du livret en bas (aucune pour un texte hors livret d'un thème divisé). Accueil : une couverture par livret → sa page.
  livret.html : `?cat=Thème&livret=Nom` ou `themes=A|B//Livret|C//` (« C// » = hors livret). creer-livret : une case par livret.
  Commande : `LIVRETS_COMMANDE['Thème//Livret']`. Suivi : filtre Livret (livret où le texte est rangé aujourd'hui), livret donné chapitre par chapitre (voir Notation), progression par livret. Espace élève : « Mes textes » et bulletin par livret. `impression.js` inchangé (pas de livret sur les feuilles).
- Scripts (« texte GS » V28 `dossiersDuTheme_`, `dossiersTextes_` ; « th gs » V6 ; Code.gs V8). Un texte retiré puis remis reprend
  son ancien `post_…` (`idAncien_`, propriété `ancien_<fichier>`), donc ses notes. 1re synchro complète automatique (`STRUCTURE_LUE`).

## Synchronisation avec le Drive

- **Nom d'un fichier texte** (script « texte GS », `analyserNomFichier_`) : `x 03 Les ablutions (2).txt`
  → `x` = archivé (facultatif), `03` = **chapitre** au début (colonne AB du Sheet Textes), `(2)` = **niveau** à la fin,
  écrit `(2)`, `[2]` ou ` 2` (sinon niveau 1). Le titre du Sheet n'a ni chapitre ni niveau ; Code.gs renvoie au site
  « 3 Les ablutions » (`titreAvecChapitre_`), d'où « Chapitre 3 » et le tri. « (texte) » non numérique = version secondaire.
- Chaque texte est reconnu par l'**identifiant de son fichier Drive** (colonne AC FichierId), plus par son titre :
  renommer/déplacer garde le même `post_…` (et les notes du Suivi) ; deux titres identiques = deux textes.
  Les anciennes lignes sans FichierId sont reprises par titre à la première synchro. Même définition de
  `extraireNiveauDepuisTitre` et `estVersionSecondaire` dans les 3 scripts (portée globale commune).

- Fichier Drive commençant par « x » = **ancien texte archivé** (`statut` = archive, colonne F) : absent du site
  (`textes`/`tousLesTextes` filtrés, espace élève aussi) mais proposé dans le Suivi (`textesSuivi`) pour noter et garder
  les relevés. Notes du carnet = fichiers dont le nom contient « _note » (script « th gs », `recupererEcrits`).
  Cache DataManager : `kwh_donnees_v6` ; textes au même id en double : seule la version la plus récente est gardée.

- **Mise à jour automatique du texte affiché** (texte.html, `verifierMajTexte`) : toutes les 15 s (onglet visible) et au retour
  sur l'onglet, `SCRIPT_URL?action=majTexte&id=…` (Code.gs, `actionMajTexte`) : regarde seulement le fichier Drive de ce texte
  (date de modification gardée dans CacheService) ; s'il a changé, le relit, met à jour sa ligne du Sheet et le renvoie →
  `DataManager.remplacerTexte` + réaffichage sans recharger la page, bandeau « Texte mis à jour ✓ ».
- À chaque F5, `header.html` (`synchroniserTextes`) appelle
  `SCRIPT_URL?action=synchroniser`. Réponse attendue : `{ success, misesAJour: n }`.
  Si n > 0 : bandeau « Mise à jour des textes… », cache vidé, rechargement,
  puis « Textes mis à jour ✓ ». L'action doit exister dans le script Google.

## Connexion et verrouillage (projet e-learning, étape 1)

- **Tout le site est fermé sans connexion, sauf les rappels** (action `rappels`, voir « Visiteur ») ; le verrou est dans le script Google (`SITE_VERROUILLE` de Code.gs, `verrou_` au début de `doGet`) :
  sans jeton valable, réponse `{ success: false, connexion: true }` pour toutes les actions sauf `connexion`, `espaceEleve`,
  `messagesFamille`, `envoyerFamille` (qui vérifient elles-mêmes). Dépôt public : ne jamais y mettre de texte, de nom d'élève ni de code.
- `connexion.html` : identifiant + mot de passe → `action=connexion` → jeton signé 30 jours. Comptes : `admin` + code secret (administrateur) ;
  élèves = identifiant (ou prénom) + mot de passe de l'onglet « Élèves ».
- **Sheet « Kitab wa Hikmah »** (à l'auteur, `ID_SHEET_ELEVES`) : remplace les Sheets « Élèves » et « Structure » de l'association, plus jamais lus. Onglets
  créés tout seuls à la première connexion : **Élèves** (Prénom, Nom, Identifiant, Mot de passe, id_classe — vide = classe « En ligne » —, Statut, E-mail,
  Téléphone, Niveau, Formule, Année du parcours, Date d'inscription, Personnelles) et **Classes** (id_classe, nom, id_enseignant, jour, creneau, école, puis G **Vacances**, H **Examens**, I **Réunions** : `22/12-03/01;31/07-31/08`, une seule date possible, année et heure facultatives, sans année = tous les ans ; `agendaDesClasses_` → `classe.agenda`).
  Aussi **Impressions** (notes), **Messages**, **Commandes** : tout le suivi est dans ce Sheet (`ongletEcole_`). Le Sheet « Medit » (celui du script) ne garde
  que Textes et Thèmes, écrits par « texte GS » et « th gs ». Anciennes notes : restées dans Medit, pas reprises ; `getImpressions` renvoie `source`, et le Suivi
  met de côté les notes du navigateur venant d'un autre Sheet (localStorage `suivi_source`, `historique_impressions_ancien`). Dans ce fichier, « Sheet Élèves » / « Sheet Structure » = ces deux onglets.
  Statut autre que vide/actif, ou mot de passe changé = jeton annulé (10 min au plus). 8 essais ratés = identifiant bloqué 15 min.
- `session.js` (`KwhSession`) : chargé par header.html, et directement par livret, page-de-garde, espace, connexion. Ajoute `&jeton=` à tous les appels
  au script (fetch enveloppé), renvoie vers connexion.html si refus et efface les textes gardés. localStorage `kwh_session`, `kwh_verrou` (= site verrouillé :
  renvoi immédiat). Toute nouvelle page sans header.html doit le charger après config.js.
- Administrateur : `code_classes` = son jeton (les outils enseignant marchent sans redemander le code). Bouton « Se déconnecter » (`.btn-sortie`, filet rouge, une ligne) dans le menu du haut ; dans l'espace, à côté de « Mon profil ».
- **Un élève n'a que son espace** : session.js renvoie toute autre page vers espace.html, et aucun lien vers le site dans l'espace. connexion.html l'y envoie
  directement (un seul appel `espaceEleve`, réponse gardée dans localStorage `espace_cache` → affichage immédiat, puis mise à jour en arrière-plan).
- Cadre **« Mon classeur »** de l'espace (`afficherMesTextes`, `.classeur` : dessiné comme un vrai classeur, dos avec son prénom, anneaux, intercalaires à la couleur du thème, demandé) : seulement les textes donnés à cet élève dans le Suivi (ses fiches), par thème, **jamais les chapitres de livret** (demandé), avec recherche.
  Le script ne donne à un élève que le contenu de ces textes (`textesPermis_`) ; des autres, il n'a que la liste (totaux par thème).
- Menu du haut, administrateur seulement : boutons verts « Suivi des élèves » et « Courriers » (`.menu-admin`).
- **Texte en popup** dans l'espace (`ouvrirTexte`, bouton Imprimer = `imprimerTexteComplet` du cadre) : texte.html dans un cadre, `KwhSession.feuille` / classe `feuille-seule` =
  le texte et ses exercices seuls, imprimés avec le nom et la classe de l'élève (`installerSuiviImpressions`, option `copies`) (ni menu, bande, outils, livret, liens). Exercices = entraînement libre, **enregistrés nulle part**.
- Pages autonomes restées ouvertes (rien de privé) : presentation*.html, aide*.html, fiche-suivi.html.
- Étapes suivantes : 2. espace étudiant intégré ; 3. inscription + abonnement mensuel ; 4. finitions (exercices enregistrés, progression, certificat).

## Visiteur (non connecté) = le même site que l'administrateur

- **Demandé : exactement la même présentation** (menus, accueil, thèmes, page d'un texte, carnet) ; plus de style « blog » à part. Trois différences seulement :
  1. **vocabulaire et questions pas affichés**, mais dans une fenêtre au clic (boutons « Vocabulaire » au-dessus du texte, « Questions » dessous ; `mettreEnPopup`, texte.html ; `.k-popup`) ; « Voir mon résultat », rien n'est envoyé ;
  2. en bas de chaque page, le cadre **« Faire ces textes avec l'auteur »** (`cadreInscription`, header.html → offre.html, prix de `CONFIG.TARIFS.horsClasse`) ;
     et dessous **« Il y a aussi des cours »** (demandé, automatique : `listeDesCours`, header.html ; aussi sur l'offre) : chaque thème de cours, son nombre de leçons et ses livrets, sans lien ; masqué tant que Code.gs n'envoie pas `cours` (V20) ;
  3. menu du haut : « Le programme » et « Espace élève » (« Mon espace » pour un élève connecté) à la place des boutons de l'administrateur ; ni ⎙, ni ✎, ni livret.
- `KwhSession.visiteur` (session.js ; pages ouvertes = regex `PUBLIQUE` : accueil, texte, thème, thèmes, tag, mots-cles, carnet, offre) ; les autres pages renvoient vers connexion.html. Un élève connecté qui ouvre un rappel partagé voit la version visiteur ; accueil.html le renvoie à son espace.
- **Seulement les rappels** (genre `rappel`, publiés, sans `composition:non`) : les cours restent fermés (texte de cours : « réservé aux élèves inscrits », `afficherReserve`). Seule action appelée : `rappels` (Code.gs, `actionRappels`, 5 min de cache).
  V20 : textes entiers (niveaux, chapitres, vocabulaire, questions) + leurs thèmes (`place` = rang dans la feuille, pour la couleur) + `cours` (liste, jamais un texte ni un titre) ; V18 : texte nu, donc ni boutons ni niveaux. data-manager.js lit les deux (`_fetchRappels` ; copie `kwh_donnees_visiteur`, relue après 5 min).
- `index.html` = simple aiguillage : `/` → accueil.html ; anciennes adresses `?t=post_…`, `?t=note_…`, `?theme=`, `?tag=`, `?carnet`, `?programme` → la page voulue. Garde l'aperçu des liens partagés (`icones/partage.png`).
- **`partage.js`** (`ouvrirPartage`, bouton ↗ et « Partager cette note », pour tout le monde) : WhatsApp, Telegram, Facebook, X, lien, « Créer une image » (1080 × 1350, phrase au choix).
- **Carnet** : notes `_note` des dossiers de thème et de livret, cours compris (Code.gs `notesPubliques_`), sauf celles dont le nom commence par « x » (visibles seulement connecté) et les vides. En tête, facultatif :
  `date:`, `chapeau:`, `# mot-clé, autre` ; lignes `> …` = exergue ; versets et images comme dans un texte. Adresse d'une note : `carnet.html?note=note_…`.
- **« Le programme »** = `texte.html?id=programme` (`chargerProgramme`) : texte tiré des écrits de l'auteur (ne rien inventer en doctrine) : la note du Drive `_note Le programme.txt` (masquée du carnet) si elle existe, sinon `programme.txt` du dépôt.
- Test : même site visiteur / administrateur côte à côte, avec et sans V20, avant toute modification de ces pages.

## Organisation

- `data-manager.js` : mêmes données pour toutes les personnes connectées (getTextesTous + getThemes, cache).
- Personnes connectées : quiz en ligne, résultats dans le navigateur (`MesTentatives`,
  localStorage `mes_tentatives`) → page `mes-tentatives.html` (lien « Exercices faits en ligne » sous les articles).
  « Ma note sur ce texte » : localStorage `note_texte_<id>`.
- Mode enseignant = code secret (`localStorage.code_classes`, `estEnseignant()`),
  vérifié par le script (`CODE_CLASSES`). Il débloque :
  - à l'impression « Texte et exercices » : « Feuille vierge » / « Pour une classe… »
    (une copie par élève, `genererImpression(..., { copies })`) ;
  - après une impression : « pour quel élève ? » (élèves de l'école) ;
  - Suivi, bouton **« E-mails »** (`ouvrirEmails`, éléments `MAILS`) : à qui (élève, classe, tous), quoi (À préparer, À faire, À rattraper, À terminer, À revoir, Résultats, Livrets, Point de suivi, Message reçu, Prochaine séance, Félicitations, Ouverture de l'espace, Message libre),
    lignes à cocher, texte modifiable (`{prénom}`, `{n}`, `{classe}`, `{horaires}`), aperçu, envoi ; une classe = un e-mail personnel par famille, ceux qui n'ont rien sont laissés. Rien ne part tout seul ;
  - `registre-impressions.html` = **Suivi des élèves** (absente des menus) :
    filtres classe/élève/texte/niveau/thème, note /20 + appréciation dans le
    tableau (`majImpression`), bouton à droite **« ＋ Ajouter »** unique, qui s'adapte (`ajouter`) : élève choisi → formulaire pour cet élève, classe seule → formulaire de la classe (jamais « pour qui ? » dans la fenêtre : le nom est dans son titre), **rien de choisi → pas de bouton, et A ne fait que rappeler de choisir** (demandé) ;
    tous les documents PDF sont dans **une seule carte en bas de la page, « Générer un PDF »** (demandé ; `.suivi-pdf` : élève, classe, tableau affiché). « Ajouter pour un élève » (un texte, note,
    appréciation ; pré-rempli avec l'élève filtré) et « Ajouter pour une classe » (classe, date, plusieurs
    textes cochés par thème avec recherche, « déjà distribué » signalé ; une fiche par élève et par texte,
    une minute d'écart par texte dans l'ordre coché), tableau en PDF ;
    classe choisie : **Bilan de classe** (PDF paysage : une ligne par élève, puis les notes fiche par fiche, 16 par tableau ; l'ancien « Tableau des notes » y est fusionné, demandé) ;
    élève choisi : **Relevé de notes** : **page 1 = Mes textes en haut, Évaluations en bas, appréciation et signatures ; page 2 = tout le reste, discret et en petit** (demandé ; `opts.annexe` de `documentPdf`, chaque page réduite pour tenir sur une feuille : `tenirSurUnePage`), **un bouton par partie en plus du bouton général** (`releveDeNotes(titre)`, signé, demandé) : **Évaluations** (notes sur 20 : moyenne, moyenne de la classe, **rang**) et **Mes textes** (tout le reste : lettres, non terminé, sans note), séparés, demandé,
    **suivi des livrets** (`blocLivrets` : une case par chapitre comme dans l'espace, en discret, vert pâle = validé, filet doré = en cours ; à garder, demandé), progression par thème hors livrets, **Textes non reçus** (jamais le mot « fiche » dans ce qui se lit sur le Suivi, ses PDF et l'espace : dire « texte », demandé), et bouton **« À faire (n) »** (`ouvrirAFaire`, `imprimerAFaire`) : les mêmes fiches non reçues, cochées,
    imprimées d'un coup avec nom et classe (`reunirFeuilles` : chaque texte mis en page par impression.js, styles isolés par `@scope`, bande par `@page` nommée ; PDF à imprimer à part). L'impression ajoute ces fiches chez l'élève (`imp_p_`, date du jour, sans note, demandé), sauf s'il a déjà une ligne pour ce texte.
    **« Ajouter les textes de la classe (n) »** (demandé ; élève choisi, `ajouterTextesClasse`) : ajoute d'un clic tous les textes hors livret reçus par au moins un autre élève de sa classe et pas par lui, sans note, à la date la plus ancienne du texte dans la classe.
    **« Ranger à rattraper (n) »** (demandé ; élève choisi, `ouvrirOrdre`, `textesNonFaits`) : textes non faits, jamais reçus ou pas rendus, à ranger (↑ ↓ ou souris), avec « Facultatif ». Une ligne par élève dans Impressions (texteId `ordre`, `ecrireOrdre` / `lireOrdre` dans data-manager.js, mise à jour par `majImpression`), jamais un texte : mise à part au chargement (`ORDRES`).
    **« Cet ordre vaut pour »** (demandé) : lui seul, sa classe ou tous les élèves (défaut, choix retenu) : la liste entière est écrite dans la ligne de chacun (`ordrePour`, même texte à un autre niveau reconnu) ; « (attente) » = pas encore concerné, compte seulement si le texte devient non fait ou manqué, jamais pour un texte qui vient d'être donné.
    Espace élève : en tête du cadre « À rattraper » (`textesRanges`, `afficherARattraper` ; un seul cadre, demandé) : le premier non facultatif en avant, les suivants, puis ceux jamais reçus et pas rangés, puis les facultatifs ; un texte rendu ou noté en sort tout seul. Les textes rangés quittent « À faire » et « À terminer » ; les nouveaux restent dans « À faire ».
    **« À revoir »** (demandé : question sans réponse ou réponse très fausse) : case dans l'ajout pour un élève, dans les devoirs rendus et dans le tableau (`caseRevoir`) ; bouton « Revu ? » une fois expliqué à l'élève → « revu ✓ » (clic = annuler) ;
    « à revoir : n » au-dessus du tableau = ne montrer qu'elles (`voirSeules`). Très discret dans les PDF (`marqueRevoir`, `.rev`). Rangé à la fin de l'appréciation dans le Sheet, `[à revoir]` / `[revu le JJ/MM/AAAA]` (`lireRevoir`, `versSheet` ; Code.gs inchangé). Espace élève (demandé) : cadre « À revoir ensemble » (`afficherARevoir`, disparaît une fois « revu »), petite mention dans le relevé et le calendrier.
    `manquantesClasse` : fiche donnée à d'autres de la classe mais pas à lui (pas de ligne, ou sans note) ; fiche encore sans note chez tous = vient d'être donnée, ne manque qu'à ceux sans ligne ; même texte à un autre niveau = même fiche ; livrets exclus. Raccourci **A** (hors d'une case ; aussi Ctrl+Maj++ ou Alt++) = bouton « Ajouter », curseur sur le texte à choisir ; **Ctrl+Entrée** = enregistrer (ou envoyer le message), **Échap** = fermer le cadre ouvert. Formulaires d'ajout :
    **Fenêtre « Ajouter »** (demandé ; élève ou classe, `ouvrirFenetreAjout`, `<dialog class="app">`, styles `.app` à la fin de site.css) : façon application (grands boutons, angles ronds, ombre), dans les couleurs de la charte. Plus de choix « Imprimé » (retiré, demandé : la colonne Mode reste à `complet`).
    **Toute la page Suivi est dans ce style** (demandé ; fin de site.css, tout limité par `html[data-page="registre"]`) : fond crème, cartes blanches arrondies (filtres, tableau, boutons, PDF), couleurs `--app-…` ; Messages, E-mails, Devoirs, Connexions, Progression, À faire (`.suivi-encart`) s'ouvrent aussi en fenêtre. Les autres pages du site gardent le style Pléiade.
    **Texte déjà noté** (demandé ; `notesDuTexte`, `majDeja`, `.app-deja`) : la note est écrite dans la recherche, et une fois le texte choisi, encadré « Déjà noté » (note, date, appréciation), sans bouton Enregistrer ; « Changer la note ou la date » modifie la ligne existante (`changerNote`, `changerDate`), jamais une deuxième ligne.
    Classe : ceux qui ont déjà une note sont nommés avec leur note et ne reçoivent pas le texte. Une ligne sans note, ou un chapitre de livret En cours / Validé, ne bloque pas.
    **Œil** à côté de chaque texte (demandé ; résultats de la recherche, texte choisi, chapitre de livret, liste d'une classe ; `oeil`, `ouvrirApercu`, `.apercu`) : au survol (un toucher sur téléphone), le texte s'affiche à côté, tel qu'imprimé, et défile. **Ne doit rien ralentir** (demandé) : rien n'est préparé avant que la souris s'arrête sur un œil (130 ms), un seul aperçu à la fois.
    À droite, le résultat en un clic : TB B AB P I, note sur 20, **Non fait** (`Nf`), **Rendu** (`R`), **Sans exercice** (`Se`), et **À revoir** qui se coche en plus ; écrire « tb » dans la case de la note allume le bouton (`noteAjout`). Date = **jour et mois seulement** (`champDate`), année en cours toute seule (l'année d'avant si la date tombe plus de deux mois plus tard), date entière écrite à côté.
    date vide par défaut (vide = aujourd'hui) ; pour un élève, si le texte (hors livret) a déjà été donné dans sa classe, la date la plus ancienne
    (et son heure) est proposée toute seule (`proposerDate`), modifiable, jamais à la place d'une date tapée.
    Choix du texte **en écrivant** (`#aCherche`, `chercherTexte`, `noteRecherche` ; plus de liste déroulante) : mots n'importe où dans le titre, le livret, le thème ou les mots-clés, sans accents
    ni apostrophes, une faute par mot acceptée si rien d'exact ; flèches + Entrée ou clic ; `#aTexte` (caché) = texte choisi. Même recherche dans le formulaire de classe.
    **Fiches entrées sans date** (`sansDate`, id `imp_sd_<date>_…` ; `imp_d_` = datée, `imp_p_` = imprimée depuis un texte) : dès qu'une vraie date est entrée pour ce texte
    dans la classe (élève ou classe), elles prennent la plus ancienne vraie date (`daterFiches`) ; anciennes fiches `imp_<moment>` : confirmation demandée.
    Ligne du Sheet supprimée puis réécrite avec le même id (`envoyerDates` ; le script ne sait pas changer une date).
    Barre : piste = textes du thème, remplie jusqu'aux distribués ; vert = points acquis
    (moyenne des évaluations /20), rouge pâle = non atteints, gris = sans évaluation.
    Toujours des PDF, jamais de tableur ; pas de vocabulaire dans le suivi.
    Noms d'élèves ramenés au nom exact du Sheet « Élèves » au chargement (`cleNom` : espaces, majuscules,
    accents). Après l'enregistrement d'une note, la ligne seule est mise à jour (pas de redessin du tableau,
    qui effaçait une note en cours de saisie) ; une note gardée dans le navigateur mais absente du Sheet est
    réaffichée et renvoyée au chargement. Fenêtre < 1400 px : boutons en ligne au-dessus du tableau ;
    le tableau défile au lieu de passer sous les boutons.
    **Adresse** : les filtres sont dans l'URL (`?classe=…&eleve=…&texte=…&niveau=…&theme=…`) → F5 ou favori
    redonne la même vue. **Copie gardée** (localStorage `suivi_cache_v1`) : affichage immédiat puis mise à
    jour ; si le script Google ne répond pas, la copie reste affichée avec un bandeau « Réessayer ».
    Le redessin après mise à jour attend qu'aucune case ne soit en cours de saisie (`afficherQuandLibre`).
    Nom du fichier PDF : « Prénom NOM - Nom du bouton - 2027-01-02 » (ou « Classe 17 - … » ; **date à la fin, année-mois-jour**, demandé ; `nomDate`, entete.js, aussi Courriers et espace élève) : le titre
    de la page est changé le temps de l'impression (Chrome nomme le PDF d'après lui).
- `fiche-suivi.html` = **Mon suivi des fiches** (feuille élève à imprimer, A4 recto-verso, absente des menus) : nom, classe, année ; tableau N° · Titre · Thème · Reçue · Rendue · Corrigée · Note ; 55 lignes : 26 au recto, 29 au verso (`R`, `V`).
- `page-de-garde.html` = **page de garde du classeur** (A4, absente des menus) : Kitab wa Hikmah, verset 62,2, « Classeur de fiches », nom de l'élève (tapé, suggestions getEleves en mode enseignant, vide = à remplir), classe, niveau (colonne T du Sheet Élèves, champ `niveau` de getEleves, vide = 1 ; modifiable), année scolaire, thèmes du site ; « Toute une classe » = une page par élève.
- `courriers.html` = **Courriers aux parents** (absente des menus, lien depuis le Suivi) :
  Lien « ? rappel des raisons » (étape 1) → `aide-courriers.html` : feuille imprimable, chaque courrier (code data-m) et ses raisons possibles, en tirets.
  formulaire → lettre A4 au nom de Kitab wa Hikmah (`entete.js` ; pied de page `PIED` : qiraat.fr, e-mail de `CONFIG.CONTACT`, tél. de l'enseignant ; « à nos cours », jamais le nom d'une école), aperçu en direct,
  PDF avec une lettre par élève (prénom NOM, code requis), pour **un seul élève** (liste « Élève ») ou une lettre sans nom.
  Vocabulaire soutenu (fiches, séance, consignes de réalisation) ; « la séance actuelle de 1 h 30 » (durée lue dans les horaires) ; fiches « que l'école a mises en place cette année » ; participation (10 €, cotisation 60 €) = **uniquement l'allongement de la séance**, tout le reste (rédaction, impression, correction, suivi) reste compris dans le forfait comme jusqu'à présent ; supports conçus par l'enseignant, leur auteur ; avantages : suivi personnalisé (relevés, bulletins, progression remis à la fin de chaque trimestre), diplôme au bout de 6 ans pour enseigner avec ces supports, après la fin du cursus accompagnement pour s'installer dans l'enseignement et accès gratuit et à vie aux nouveaux contenus ; leçons rédigées selon les difficultés des élèves.
  Modèles : classe pilote (prolongation + participation), nouvelle classe, relance du coupon,
  confirmation, **confirmation d'inscription** et **modification de l'inscription** (courriers simples et neutres, sans présentation du programme : classe, emploi du temps, programme, tarif — 60 € si la case « avec le programme Kitab wa Hikmah » est cochée, jamais « 50 + 10 » ; la modification donne le récapitulatif à jour ; aussi en e-mail à copier) ; coupon-réponse accepte/refuse. C14 = arrivée plus tôt, C16 = départ plus tard ;
  nouveaux horaires calculés depuis les horaires du Sheet Structure. Messages WhatsApp à copier.
  Bouton « ✉ Envoyer » sur chaque message : aperçu de l'e-mail mis en page (mail.js), puis « Envoyer » (un e-mail par famille) ou « Ouvrir dans Gmail »
  (l'élève choisi, ou toute la classe en copie cachée) — e-mails = colonne e-mail (H) du Sheet
  « Élèves » (titre de colonne contenant « mail »), renvoyés par getEleves (champ `email`, en place dans Code.gs).
  **Page par étapes** : 1. Quel courrier ? (boutons par famille : Inscription — confirmation, modification ;
  Suivi de l'élève — demande de rendez-vous, absences répétées, félicitations ; Programme Kitab wa Hikmah —
  propositions, relance, confirmation) · 2. À qui ? (classe, toute la classe ou un élève) · 3. Détails : seules
  les cases utiles au courrier choisi s'affichent (`data-pour`, `majChamps`). En bas, seul l'e-mail/message du
  courrier choisi.
  Inscription → **« Changement de classe »** (`changement`) : classe actuelle = « À qui ? », Nouvelle classe (liste, horaires
  repris du Sheet Structure, `majNouvClasse`), raison facultative, « À compter du » ; récapitulatif ancienne/nouvelle classe,
  emploi du temps (seulement si les horaires changent, `horairesChangent`), date ; inscription et cotisation inchangées ; e-mail équivalent (`textesChangement`).
  Programme Kitab wa Hikmah → **« Inscription au programme »** (élèves déjà inscrits à l'école) : confirmation à compter
  du (date), présentation courte du programme, récapitulatif classe / emploi du temps / programme / tarif total
  (60 €), avantages ; e-mail équivalent.
  Programme → **« Programme dans une classe de 2 h »** (`annonce`) : pour les classes déjà à 2 h, maintien du cours
  de Coran + fiches distribuées en fin de séance (programme Kitab wa Hikmah) ; deux choix : sans prolongation (horaires
  inchangés, durée lue dans les horaires) ou avec prolongation (case « séance prolongée », minutes, nouveaux horaires) ;
  progrès des deux années (règles de lecture corrigées de vive voix), `MATIERES`, connaissance et pratique, accompagnement
  en ligne de 3 mois, espace en ligne remplaçant téléphone et messageries, plus d'audios sauf accompagnés ; lettre de
  classe (enseignant(e) + liste des élèves) ou une par élève ; une page ; e-mail équivalent. Case « proposer la nouvelle
  cotisation » (`avecTarif`) : décochée, aucune case d'argent ni mention ; cochée, les cases s'ouvrent et la lettre dit
  « nouvelle cotisation de 60 € par mois et par enfant, programme compris ».
  Famille **Espace en ligne** → « Ouverture de l'espace élève » (`feuilleEspace`) : feuille à part, courte, **au nom de Kitab wa Hikmah seul, aucune
  mention de l'association** (ni en-tête, ni pied de page, ni e-mail) : titre, espace ouvert « dans le cadre de sa souscription au programme », puis une phrase de tarif (`tarifEspace` : 10 €, « déjà compris dans la cotisation de 60 € » = cases Cotisation + Participation ; ou 39 € pour la classe « En ligne », demandé),
  encadré de connexion (adresse courte `qiraat.fr/espace`, prénom, mot de passe = champ `mdp` de getEleves, ou case « Mot de passe » si absent, QR code
  `illustrations/qr-espace.svg`), 10 cadres (`MODE_EMPLOI`, texte de l'auteur où l'élève parle, à tenir à jour avec `AIDE` d'espace-aide.js), messagerie = moyen de communiquer ; une seule page ; e-mail équivalent.
  Réglages retenus (localStorage `courrier_*` : cotisation, participation, période, signature, minutes, dernier modèle).
- **Mode d'emploi de l'espace élève** (demandé : les parents découvrent tout par lui) : `guide-espace.js` (`guideEspace()` → {css, html}), 15 feuilles A4 ; seul = `guide-espace.html` (`qiraat.fr/guide-espace`, public, « Télécharger en PDF », rien de privé) ;
  joint après la lettre « Ouverture de l'espace élève » de chaque élève (Courriers, case `avecGuide`, cochée par défaut ; lettre + guide = 16 pages, recto verso : garder un nombre impair de feuilles au guide).
  Images et explications = celles des boutons « i » : `AIDE` dans **`espace-aide.js`** (commun à l'espace et au guide, avec les règles des notes et le graphique). Un cadre de l'espace ajouté, déplacé ou renommé = aussi le plan, le mémo et les pages du guide ; vérifier qu'aucune feuille ne déborde (`.g-page` coupe ce qui dépasse).
- `offre.html` = **vitrine de l'offre payante « Suivi en ligne »** (aucun paiement réel ; en ligne, c'est **l'auteur** qui suit et corrige, jamais « un enseignant attitré », demandé ; de même « W. Khan » seul, sans « enseignant », dans les présentations) : 2 formules
  (100 % en ligne ; élève d'une école partenaire), prix de `CONFIG.TARIFS`, « Qui fait quoi ? »
  (en ligne / enseignant de l'école partenaire / parents), formulaire « S'abonner » → e-mail (mailto) à
  l’auteur, FAQ. Style plus commercial mais sobre : bandeau vert dégradé en tête (« Je m'abonne » doré), cartes à ombre légère, formule partenaire sur fond vert pâle, coches ✓. Liens (`LIEN_OFFRE` dans header.html) en bas de chaque article et en fin du menu gauche.
- `inscription.html` = **page publique d'inscription** (autonome, sans connexion ; une seule offre : hors classe, 39 €/mois, **deux séances en présentiel par mois** ; mettre en avant le **travail en séance** (comprendre, mémoriser, réciter à voix haute), pas le travail à la maison (fiche imprimée : une phrase) ; l'espace en ligne n'est qu'un **complément**, ne pas le mettre en avant, l'enseignant non plus ; pas de visio ; 10 matières en arabe + français entre parenthèses ; en haut, une phrase sobre : nos livrets, notre collection, utilisée dans des instituts ; espace en ligne en 3 mots avant le prix) : ce qu'il apprend, déroulement, prix, formulaire, questions.
  Aucune mention de l'association. Formulaire → POST `action=inscription` (Code.gs V12 `actionInscription` : onglet « Inscriptions », statut « À contacter », e-mail à l'auteur + accusé au parent, 30 par heure) ;
  si le script refuse : e-mail déjà écrit (mailto). **Pas encore annoncée** : `noindex`, aucun lien vers elle ; à relier depuis le cadre du visiteur quand les mentions légales et conditions seront en ligne.
- `espace.html` = **espace élève** (abonnés, lien à partager par l'enseignant) : page autonome, sans header.html ;
  sans connexion → connexion.html ; action `espaceEleve` (Code.gs) qui ne renvoie que les fiches de cet élève.
  **Même style que l'accueil** (bande verte fixe à gauche « qiraat.fr » seul, cadres à filet fin,
  titres Cormorant SC + ❧, EB Garamond, zoom 1,05 ; plus de Nunito ni d'emoji). Cadres : **Mes notes aux évaluations** (`cadreEvals`, notes sur 20 et leur moyenne, masqué si aucune) et, avant lui, **Mes résultats aux questions des textes** (tout le reste, jamais « Quiz » ni « Exercice » ; séparés, demandé ; synthèse en
  2 encadrés Lettres/Non terminé ; `tableauFiches` : n° · date · thème · texte · résultat ·
  appréciation, défile), En chiffres, Messages, **Mon bulletin de suivi**
  (par thème : barre, textes faits / total, moyenne, 3 dernières appréciations), Mes textes au fil du temps (graphique par mois :
  réussi vert / à revoir rose / en attente doré ; réussi = note ≥ 10, TB/B/AB/P). Connexion gardée = jeton de session.js (plus de mot de passe dans le navigateur).
  Lien « Mon profil » (ordre : Mes informations, Ma classe, Ma formule en bas) : fiche avec Ma formule (colonnes formule/année du parcours/école si présentes, sinon
  école partenaire + ce qui est compris), Ma classe (Structure), Mes informations = toutes les colonnes
  de la ligne Élèves renvoyées dans `profil`, sauf mot de passe et argent (regex `CACHER`). La formule affiche le tarif
  du suivi (`CONFIG.TARIFS` : 10 €, « au lieu de 39 € hors classe » ; formule ou classe « En ligne » : 39 €), la formation
  (colonne « formation ») et la date d'inscription (colonne contenant « inscri »).
  **Cadre du jour** en haut (`afficherJour`, `situation`, toutes les 20 s) : date, état (cours à venir / en cours / terminé / pas de cours / vacances + reprise), sans compte à rebours (retiré à la demande),
  7 prochains jours, puis examens et réunion (dans les 60 jours) et prochaines vacances ; jours et heures lus dans `classe.horaires` ; caché si le script ne renvoie pas `agenda`.
  **Ordre et noms** (demandés) : jour, cadres pleins `.a-faire`, volontairement plus voyants (**À faire** vert, en premier à gauche ; **À rattraper** à côté, volontairement discret et pâle, demandé ; **À préparer** doré, À terminer, À revoir ensemble), **Ma progression dans les livrets** (pleine largeur, couvertures bien visibles ;
  n/total, barre, numéros, 3 dernières appréciations), puis **Mon classeur** (après les livrets, demandé), « Mes résultats aux questions des textes », « Mes notes aux évaluations », à droite le calendrier et le reste.
  **À mettre en avant** (demandé) : livrets et textes sont imprimés et distribués, chaque élève entretient un classeur ; l'espace sert à savoir où il en est, il révise sur son livret imprimé.
  Couverture (`miniCouv`, `poserCouvertures`) à gauche du livret (146 px, « imposante », demandé) et de chaque ligne à préparer (48 px) ; pas pour un texte à rendre (thème) : image « couverture » du dossier, sinon la couverture commune.
  **Bouton « i »** à côté du titre de chaque cadre (demandé ; `data-aide`, textes `AIDE` dans espace-aide.js, `ouvrirAide`) : explique **toutes** les indications du cadre (« 3 TB » = 3 fois très bien, couleurs, barres…) et où appuyer, sur de petites images numérotées (`.mini`, `ici(n, …)` : copies du vrai cadre avec les mêmes styles, exemple inventé) ; à tenir à jour à chaque changement d'un cadre.
  **À préparer** (`afficherALire`, bouton « Lire / Réviser le chapitre ») : chapitre de livret en cours, jamais « À faire » ni bouton d'envoi (« À réviser » pour un chapitre `05.1`).
  **À faire** (`afficherARendre`) : fiches sans note, hors livret ; « Rendu, en attente de correction » = note `R`. Bouton « Envoyer mon devoir » (`ouvrirDevoir`) : photo (téléphone) ou fichiers
  (photo, PDF, Word ; 6 max, 20 Mo ; photos réduites à 1800 px), message facultatif → POST `action=envoyerDevoir` (Code.gs `doPost`) : fichiers privés dans Mon Drive > « Devoirs rendus - Kitab wa Hikmah » > classe > élève
  (jamais dans MES LIVRETS, lu par la synchro), ligne dans l'onglet **Devoirs**, fiche vide → `R` (une note déjà mise n'est jamais touchée). Sans `devoirs` dans la réponse du script : pas de bouton d'envoi.
  **À rattraper** (demandé ; `aRattraper`, `afficherARattraper`) : textes hors livret faits par au moins un autre élève de sa classe (note, mention, Lu ou R) et jamais reçus par lui. Calculé par Code.gs V14 (`textesARattraper_` → `rattraper`, sans nom ni note des autres ; rien pour la classe « En ligne »),
  rien n'est écrit dans Impressions avant l'envoi du devoir : la fiche est alors créée, notée `R`, à la date la plus ancienne de la classe. 5 visibles, les autres dépliables.
  **Mon calendrier** (`afficherCalendrier`) : un point par texte au jour où il est donné (réussi vert, à revoir rouge, à rendre rond vide doré, rendu doré) ; clic = fenêtre avec les notes du jour (`ouvrirJour`).
  Salutation « Assalamou alaykoum Prénom ! » ; juste dessous, encadré « Rien que pour toi » = colonne S
  « personnelles » du Sheet Élèves (adaptations prévues pour l'élève), masqué si vide.
  En bas : bouton « Tout enregistrer en PDF » (+ anglais, arabe) → impression de toute
  la page avec le profil (`toutExporter`, styles @media print, nom de fichier « Prénom NOM - Mon espace… »).
- **Messages famille ↔ enseignant** (sans e-mail) : onglet « Messages » du Sheet (créé par Code.gs : Id, Date,
  Élève, Auteur famille/enseignant, Texte, Lu). Espace élève : carte « Messages avec l'enseignant » (fil + écrire ;
  actions `messagesFamille`, `envoyerFamille`, jeton de l'élève ; réponses neuves signalées « nouveau »).
  Page Suivi : bouton « Messages » avec pastille du nombre de non lus (vérifié au chargement puis toutes les 2 min),
  discussions à gauche, fil + réponse à droite ; « Message à la famille » quand un élève est choisi (écrire en
  premier) ; actions `getMessages`, `envoyerEnseignant`, `marquerLus` (code enseignant).
- **Connexions des élèves** (Code.gs V13, onglet « Connexions » du Sheet, une ligne par visite, effacées après 6 mois) : `PRESENCE` (espace.html) envoie `action=presence` à l'ouverture, toutes les 2 min et en quittant
  (temps compté seulement si la page est visible et utilisée ; même visite après F5, nouvelle après 30 min d'arrêt ; textes ouverts notés). Suivi : bouton « Connexions » (pastille verte = élèves en ligne, signal de moins de 4 min),
  `ouvrirConnexions` : une ligne par élève (dernière visite, 7 et 30 jours, « jamais connecté »), clic = détail de ses visites ; action `getConnexions`. L'élève en est informé dans « Mon profil ».
- **Badges = classement entre élèves** (demandé ; `badges.js` : règles, dessins, historique, PDF, un seul endroit), **jamais donnés tout seuls** (demandé) : bouton « Distribuer les badges » du Suivi.
  **De la classe** (`BADGES_CLASSE`, `classementBadges`) : 1re, 2e, 3e place (« place » : neutre), un seul élève par place ; égalité départagée par la moyenne, puis les TB, puis les textes rendus (sinon place partagée, « à égalité ») : Plume d'or (le plus de textes rendus), Excellence (moyenne), Le sommet (meilleure note), Étoile de la classe (TB), Parole tenue (le moins de Nf), Belle ascension (progrès, dès 4 évaluations). Pas pour la classe « En ligne ».
  **Compté depuis la distribution d'avant**, tout le monde repart à zéro : chaque résultat ne sert qu'une fois (`cleCompte`, liste `comptes : …` à la fin de la ligne de chaque élève, même sans badge), pas une date (un texte peut être noté longtemps après). Rendu (R) : compté une fois corrigé. Annuler une distribution remet ses résultats en jeu.
  **Travail global** (demandé : les anciens badges personnels, gardés en **tableau**, plus en badges ; `BADGES_PERSO`, `travailDe`, `tableauTravail`) : Assiduité, Très bien, Constance, Maîtrise, Persévérance, niveaux bronze / argent / or, depuis la rentrée. **Assiduité = nombre de textes rendus par rapport aux autres élèves de la classe** (demandé ; `paliersAssiduite`, `comparerClasse` : rang, moyenne, le plus ; or = 9/10 de celui qui en a rendu le plus, argent 3/4, bronze 1/2 ; l'espace prend `badges` de Code.gs, sans nom ni rang). Suivi : bouton « Travail global » (`ouvrirTravail` : l'élève choisi, puis une ligne par élève de la classe) ; page du relevé ; espace élève, sous « Mes badges ».
  **Un badge par livret** (demandé ; `badgeLivret`, `badgesLivrets`, clé `livret=Thème//Nom`) : quand tous ses chapitres sont validés, avec sa vignette (sinon sa couverture, sinon un livre dessiné) et sa couleur, une seule fois. **Les chapitres de livret ne comptent ni dans le classement ni dans le travail global**, même notés (demandé). Dans l'espace, l'élève ne voit que sa place, jamais le nom ni la note d'un autre.
  **Une distribution** = une ligne par élève dans l'onglet Impressions (id `bdg_<moment>_n`, texteId `badges`, note vide, badges et raisons dans l'appréciation : `ecrireBadges` / `lireBadges`) : Code.gs inchangé (son champ `badges`, la classe en chiffres, sert à l'assiduité dans l'espace : à garder).
  Ces lignes ne sont jamais des textes : mises à part au chargement (`DISTRIBUTIONS` dans le Suivi, `RECUS` dans l'espace). Une raison ne commence jamais par « + » ou « = » (formule du Sheet).
  Suivi : bouton « Badges » (`ouvrirBadges` : une ligne par badge et ses trois places, clic = ne pas donner cette fois ; déjà reçus ; historique des distributions : cartes, affiche, retirer un badge, annuler). Relevé de notes : partie « Historique des badges ».
  **PDF enfantins et modestes, pas de diplôme** (demandé ; police Fredoka, gommettes de couleur) : cartes à découper (une par page, page de 96 × 93 mm, la taille de la carte, demandé), affiche de la classe, « Mes badges » (collection et historique d'un élève).
  Espace élève : cadre « Mes badges » (reçus, « L'histoire de mes badges », livrets « À gagner », tableau « Mon travail depuis la rentrée » ; `afficherBadges`, après le classeur ; gommettes sous la salutation ; « Nouveau ! » la première fois), adresse `?voir=badges`.
- `presentation-madaniyya.html` = présentation de la Méthode Madaniyya (2 pages A4, même style que celle de
  Kitab wa Hikmah) : couverture du livret, tableau « méthode habituelle / Méthode Madaniyya » (d'après la
  présentation du livret), parcours en 3 étapes + lecture pratique, une leçon type (image de la leçon 11),
  pour qui, note sur la transmission orale. Images `illustrations/madaniyya-couverture.jpg`, `madaniyya-page.jpg`.
- `presentation-devoirs.html` = feuille de vente **« Récitation quotidienne »** (1 page A4, absente des menus, rien d'interne : ni école,
  ni enseignant, ni WhatsApp) : programme du jour récité et enregistré à la maison, écouté, corrigé et validé ; 6 piliers (lecture d'un rukû',
  hifz ×20 + validation, révision tournante, du'as, prière avec traduction, foi-fiqh-sîra) ; encadré « Nos supports » bien visible : Coran indo-pak (tajwîd en couleur) et collection du Centre islamique de la Réunion (Tatyîb oul Fiqh 8 parties, Croyance islamique 3, Siratoun Nabi 3, Livre des Douas), journée type, « pourquoi ça marche »,
  inscriptions (contact kitabwahikmah@gmail.com). Généralisé à partir des devoirs quotidiens d'une enseignante.
- `presentation.html` = feuille de présentation du programme (2 pages A4, autonome, bouton « Télécharger en PDF ») :
  verset Al-Jumu'a 62,2 (origine du nom), chiffres, tableau « supports courants / Kitab wa Hikmah »,
  compétences avec exemples tirés des leçons, parcours sur six ans, outils, l'auteur. Illustration `illustrations/palmier.jpg`.
- Actions du script (jeton obligatoire) : `getTextesTous`, `getTexte`, `getThemes`,
  `getImages`, `getVersionSecondaire`, `synchroniser` ; administrateur (jeton admin ou code) :
  `saveImpression`, `getImpressions`, `majImpression`, `supprimerImpression`,
  `getClasses`, `getElevesClasse`, `getEleves`.
- Le `Code.gs` n'est PAS dans le dépôt (public) : identifiants des Sheets et code secret.

## Notation (suivi des élèves)

- **Donner un livret** (`MODE_LIVRET` ; remplace l'ancien suivi « Méthode Madaniyya », dont les lignes `livret_madaniyya` restent dans le Sheet, masquées) :
  livret = **sous-dossier d'un thème seulement**, jamais un thème. « Ajouter » → « Livret · … » (élève : chapitre de départ au choix ; classe : case « Livret entier »).
  L'élève reçoit **une** fiche (mode `livret`, id `liv_…`) ; dans le tableau du Suivi, sa case Note est un choix **En cours / Validé** (note `V`, `choixLivret`) ;
  « Validé » donne le chapitre suivant (`suiteLivret`) et **valide tous les chapitres d'avant**, même jamais donnés (`etatLivret().fait`, `jusque` dans espace.html ; pas pour le Coran). Ces fiches sont hors des notes du relevé (elles ont leur page « Suivi des livrets »), du bilan de classe, des fiches non reçues ; elles ont leur
  PDF « Livret · nom » (élève : chapitres sur **deux colonnes** « N° · Chapitre · État », voulu, 6 dernières appréciations dessous, 1 page jusqu'à une trentaine de chapitres ; Coran : une ligne par sourate donnée ; **rang** et **progression** par rapport à la classe, `placeLivret`, aussi dans le PDF de classe, demandé ; classe : où en est chacun). **Tout texte rangé dans un livret, même ajouté seul (élève, classe) ou imprimé, est un chapitre de livret** (`enLivret`, `ficheDeLivret`) tant qu'il n'a pas de vraie note : « À préparer », jamais « À faire » (réservé aux textes directs d'un thème) ; avec une note, il va au relevé.
  **Coran = exception** (`livretCoran` dans data-manager.js, `estCoran` : livret dont la plupart des textes s'appellent « Sourate … », Mushaf normal ou non-tajwid) : chaque sourate est indépendante ;
  valider n'en donne pas d'autre, plusieurs en cours à la fois, pas de « Livret entier » pour une classe ; une sourate choisie seule devient aussi une fiche de livret (En cours / Validé), jamais donnée deux fois au même élève.
  Espace élève (`ficheDeLivret`) : **pas** dans le relevé, le bulletin ni les chiffres, seulement le cadre « Ma progression dans les livrets » : tous les numéros de chapitre, vert = validé.

- Une seule case « Note », reconnue automatiquement, **jamais de conversion** :
  Évaluations = note /20 → moyenne /20 ; **Textes** = tout ce qui n'est pas un chiffre (demandé ; plus de « Exercice », « Lecture » ni « Quiz » comme type) : mentions TB · B · AB · P (passable) · I (insuffisant) (anciens C → AB, AR → I) →
  compte par lettre + mention globale (lettre du milieu) ; **plus de « Lu » ni « Nl »** (demandé : ne se mettent plus,
  plus de colonne nulle part ; les anciennes restent affichées telles quelles, sans être comptées) ; fiche sans note = « — », comptée nulle part. **Plus de note « Abs » ni de colonne « Absent »** nulle part (demandé ; une ancienne note Abs est lue comme une case vide).
- **`Se` = donné sans exercice** (demandé : parfois le texte a des exercices mais ils n'ont pas été imprimés ; c'est donc l'enseignant qui le dit, jamais deviné) : bouton dans « Ajouter » (élève), case « Sans exercice » pour toute une classe, ou « se » tapé dans le tableau. Reçu, rien à rendre, compté nulle part (ni notes, ni non terminé, ni badges, ni « À rattraper » : Code.gs V18).
  Espace élève : état `sans` (gris) : classeur et calendrier, jamais « À faire » ni « Mes résultats ». Chapitre de livret : sans effet (« En cours »).
- **`Nf` = copie reprise sans être terminée** (demandé ; plus une lecture : type repris des autres élèves) : colonne « Non terminé » à part dans la synthèse du relevé (avec la moyenne de la classe) et le bilan de classe ; « non terminé : n » au-dessus
  du tableau = ne montrer qu'elles (`voirSeules`). Espace élève : cadre « À terminer » (`afficherATerminer`), « Envoyer ma copie terminée » → devoir d'id `dev_fin_…` : « Rendu » chez l'élève et dans « Devoirs rendus » jusqu'à la nouvelle note (marqué `vu` ; Code.gs inchangé, la note Nf reste d'ici là).
- Documents d'un élève : sous la moyenne des évaluations, **moyenne de la classe** et **rang** (`rangDansClasse`, sur les évaluations, remis à la demande). Tous les PDF signés : **encadré d'appréciation** juste avant les signatures
  (`encadreAppreciation`) ; case **« Avec l'espace appréciation et signatures »** au-dessus des boutons PDF du Suivi (demandé ; `avecSign`, choix retenu) : décochée, ni encadré ni signatures ; en paysage, encadré à gauche et signatures à droite.
- **`R` = rendu, pas encore corrigé** : mis tout seul quand l'élève envoie son devoir, ou tapé à la main (devoir papier) ; compté ni en note ni en absence.
  Suivi : bouton « Devoirs rendus » avec pastille (`ouvrirDevoirs` : liens Drive, message, note + appréciation ; « Vu » pour un devoir sans fiche), liens « devoir » dans le tableau ; actions `getDevoirs`, `devoirVu`.
  Fiche sans note : « À faire » dans l'espace élève, « — » dans les PDF du Suivi.
- PDF (relevé, bilan de classe, tableau) : en-tête
  commun (`entete.js`), année scolaire, fiche avec
  classe + enseignant et correcteur + horaires (Sheet Structure, via getEleves →
  `classes`), synthèse en 3 colonnes, signatures, pied de page numéroté.
  Style académique : en-tête centré, filets fins, tableaux à filets (épais en haut/bas), sans fond ni bordure latérale ; couleur seulement pour le programme, l’ornement et les lettres.
- Feuilles imprimées pour une classe : **prénom** de l'élève (colonne `prenom`).
- **Toute liste d'élèves, partout : ordre alphabétique des prénoms** (demandé ; `trierEleves`, header.html, appliqué dès le chargement ; « Prénom · NOM », `nomPrenomPremier`). Tableau du Suivi et son PDF : par jour, puis par texte, puis par prénom (`parJourEtPrenom`).
- Colonne **Type** (1re colonne, page et PDF), devinée par la note : chiffre = Évaluation,
  lettre = Texte ; Nf ou vide = type des autres élèves pour ce texte, sans numéro (« — » dans la partie « Mes textes » du relevé).
  Numéroté par élève et par type dans l'ordre chronologique (Texte 1, 2, Évaluation 1…).
  Thème avant le titre ; plus de « Texte et exercices » sous les titres ; dans les PDF, la
  classe n'apparaît que par son nom (« Classe 17 »).
