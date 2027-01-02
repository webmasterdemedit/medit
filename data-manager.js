// ============================================================
// data-manager.js — données du site (connexion : voir session.js)
// - Toutes les personnes connectées voient les mêmes textes et thèmes (lecture seule)
// - Navigation normale → cache du navigateur ; F5 → relecture du Sheet
// - Les textes "(...)" sont EXCLUS de tousLesTextes (affichage)
//   mais conservés dans tousLesTextesComplets (pour l'impression)
// - Les résultats des exercices faits en ligne restent dans le navigateur
//   (« Mes tentatives », voir MesTentatives plus bas)
// ============================================================

var VISITEUR = !!(window.KwhSession && KwhSession.visiteur);   // sans connexion : seulement les rappels
var CLE_CACHE      = VISITEUR ? 'kwh_donnees_visiteur' : 'kwh_donnees_v6';
var CLE_IMAGES     = 'qiraat_images_v2_';
var CLE_TENTATIVES = 'mes_tentatives';

// F5 / Ctrl+R : on relit le Sheet
var PERF_NAV = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || performance.navigation || {};
var EST_RELOAD = PERF_NAV.type === 'reload' || PERF_NAV.type === 1;

function estVersionAlternative(titre) {
    if (!titre) return false;
    // « Titre (simplifié) » = version secondaire ; « (2) » = un niveau, jamais une version
    return /\s*\((?!\s*\d+\s*\))[^)]*\)\s*$/.test(titre);
}

// Même texte en plusieurs fichiers (même thème, même livret, même titre sans n° de chapitre, niveaux différents) :
// dans les listes du site, un seul — celui du niveau le plus haut. La liste complète reste dans d.tousNiveaux
// (page d'un texte, choix du niveau). Propriété non enregistrée dans le cache (non énumérable).
// « a.s » (ou « a.s. ») → « alayhi salam », au chargement : écran, impression, livret, exercices, carnet (blog : même règle dans index.html)
function ecrireSalam(o) {
    if (typeof o === 'string') return o.replace(/(?<![\wÀ-ÿ.\/:@-])[aA]\.s(?![\wÀ-ÿ-])(\.(?!\s*[a-zà-ÿ0-9,;:!?)»]))?\.?/g, 'alayhi salam$1');
    if (Array.isArray(o)) return o.map(ecrireSalam);
    if (o && typeof o === 'object') Object.keys(o).forEach(function(k) { if (!/^(id|fichier|fichierId|categorie|livret|couverture|image)$/.test(k)) o[k] = ecrireSalam(o[k]); });
    return o;
}
// « arabe | français » sur une seule ligne → deux lignes (« | » sépare déjà le texte et les exercices dans la feuille)
function couperFaceAFace(t) {
    if (t && t.contenu) t.contenu = t.contenu.replace(/^([^A-Za-zÀ-ÿ|\n]*(?:[\u0600-\u06FF]|\{\d)[^A-Za-zÀ-ÿ|\n]*?)[ \t]+\|[ \t]+(?!\w{1,6}\s*:)/gm, '$1\n| ');
}
// Ligne qui commence par un seul # (« #Adam, #Création ») → mots-clés du texte (blog : même règle dans index.html) ; « ## » = sous-titre.
// Ligne « composition:non » → l'auteur du site n'a pas écrit ce texte (t.composition = false) : ni blog, ni livrets générés.
// Ces lignes sont retirées du texte ; les n° de paragraphe d'ordreBlocs suivent.
var LIGNE_COMPOSITION = /^[ \t]*composition\s*:\s*non[ \t.]*$/i;
// Livrets générés : sans les textes « composition:non », à aucun niveau
function seulementComposes(liste) {
    var non = {};
    liste.forEach(function(t) { if (t.composition === false) non[cleTexteNiveaux(t)] = true; });
    return liste.filter(function(t) { return !non[cleTexteNiveaux(t)]; });
}
// Vocabulaire : une ligne « ! » = un seul mot, le « ; » fait partie du sens. impression.js (à ne pas modifier) coupe encore au « ; » :
// on lui donne le même signe sous son autre code (U+037E, dessin identique), qu'il ne coupe pas.
function garderPointVirgule(t) {
    if (Array.isArray(t.vocabulaire)) t.vocabulaire = t.vocabulaire.map(function(v) { return String(v).replace(/;/g, '\u037E'); });
}
function extraireMotsCles(t) {
    if (!t) return;
    garderPointVirgule(t);
    var tags = [].concat(t.tags || []), c = String(t.contenu || '').replace(/\r/g, '');
    if (/^[ \t]*(#(?!#)|composition\s*:)/im.test(c)) {
        var n = -1, retires = [];
        var parts = c.split(' | ').map(function(part) {
            if (/^\s*(q|qs|o|r|l|tt|vf|c):/.test(part)) return part;
            return part.split(/\n\s*\n/).filter(function(p) { return p.trim(); }).map(function(p) {
                n++;
                var reste = p.split('\n').filter(function(l) {
                    if (LIGNE_COMPOSITION.test(l)) { t.composition = false; return false; }
                    if (!/^[ \t]*#(?!#)/.test(l)) return true;
                    tags = tags.concat(l.split(/[#,;]/));
                    return false;
                }).join('\n');
                if (!reste.trim()) { retires.push(n); return ''; }
                return reste;
            }).filter(Boolean).join('\n\n');
        });
        t.contenu = parts.filter(function(p) { return p.trim(); }).join(' | ');
        if (retires.length && t.ordreBlocs) {
            var chaine = typeof t.ordreBlocs === 'string', o = chaine ? t.ordreBlocs.split(',') : t.ordreBlocs;
            o = o.map(function(b) {
                var m = String(b).trim().match(/^(texte|paragraphe|slide):(\d+)$/);
                if (!m) return b;
                if (retires.indexOf(+m[2]) !== -1) return '';
                return m[1] + ':' + (m[2] - retires.filter(function(x) { return x < m[2]; }).length);
            }).filter(Boolean);
            t.ordreBlocs = chaine ? o.join(',') : o;
        }
    }
    var vus = {};
    t.tags = tags.map(function(x) { return String(x).replace(/^[\s#]+|[\s,;]+$/g, ''); })
        .filter(function(x) { var k = x.toLowerCase(); return x && !vus[k] && (vus[k] = true); });
}
function cleTexteNiveaux(t) {
    return (t.categorie || '') + '|' + (t.livret || '') + '|' + String(t.titre || '').replace(/^\s*\d+(?:\.\d+)?\s+/, '')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘'`´ʼ\-–—_.,;:!?«»"()]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}
function unSeulParNiveau(liste) {
    var choix = {};
    (liste || []).forEach(function(t) {
        var k = cleTexteNiveaux(t), c = choix[k];
        if (!c || (parseFloat(t.niveau) || 0) > (parseFloat(c.niveau) || 0)) choix[k] = t;
    });
    return (liste || []).filter(function(t) { return choix[cleTexteNiveaux(t)] === t; });
}
function appliquerUnSeulNiveau(d) {
    if (!d || d.tousNiveaux) return d;
    Object.defineProperty(d, 'tousNiveaux', { value: (d.tousLesTextes || d.textes || []).slice(), enumerable: false, writable: true });
    d.textes = unSeulParNiveau(d.textes);
    d.tousLesTextes = unSeulParNiveau(d.tousLesTextes);
    return d;
}

// LIVRETS : dossiers rangés dans un dossier de thème (champ « livret » du texte ; vide = texte resté dans le thème).
// cleLivret : « Thème » ou « Thème//Livret » ; groupesLivrets : les textes d'un thème regroupés par livret,
// livrets dans l'ordre des noms (Partie 1, Partie 2…), textes hors livret à la fin (livret '').
function cleLivret(t) { return (t.categorie || '').trim() + (t.livret ? '//' + t.livret : ''); }
// Livret du Coran (Mushaf, avec ou sans signes de tajwid) : la plupart de ses textes s'appellent « Sourate … ».
// Ses sourates sont indépendantes : en valider une ne donne pas la suivante (Suivi, espace élève).
function livretCoran(liste) {
    return liste.length > 0 && liste.filter(function(t) { return /^\s*(\d+(\.\d+)?[\s.]+)?sourate\s/i.test(t.titre || ''); }).length > liste.length / 2;
}
function comparerLivrets(a, b) {
    a = a || ''; b = b || '';
    return a === b ? 0 : !a ? 1 : !b ? -1 : a.localeCompare(b, 'fr', { numeric: true, sensitivity: 'base' });
}
function groupesLivrets(liste) {
    var g = {};
    (liste || []).forEach(function(t) { var l = t.livret || ''; (g['/' + l] = g['/' + l] || { livret: l, textes: [] }).textes.push(t); });
    return Object.keys(g).map(function(k) { return g[k]; }).sort(function(a, b) { return comparerLivrets(a.livret, b.livret); });
}
// Seuls les livrets (dossiers rangés dans un dossier de thème) ont une couverture ; un thème sans livret n'a que sa couleur et un # devant son nom.
function themeDe_(themes, cat) { return (themes || []).filter(function(x) { return x.titre === cat; })[0] || {}; }
// Le dossier d'un livret : { nom, couverture, vignette, calligraphie (images), sousTitre, titreArabe, couleur, description (son infos.txt) }
function infosLivret(themes, cat, livret) {
    var l = (livret && (themeDe_(themes, cat).livrets || []).filter(function(x) { return x.nom === livret; })[0]) || {};
    // Sans image « couverture », la « vignette » : #vignette = toujours sous le titre, même au format A4 (chargerCouverture)
    return l.vignette && !l.couverture ? Object.assign({}, l, { couverture: l.vignette + '#vignette' }) : l;
}
// « # » doré devant un thème qui n'a pas de livret ; rien devant un thème divisé en livrets
function dieseTheme(themes, cat) {
    return cat && !(themeDe_(themes, cat).livrets || []).some(function(l) { return l.nom; }) ? '<span class="d-theme">#</span>' : '';
}
// Couleur d'un thème : « couleur: » de son infos.txt, sinon (vert par défaut) une couleur de reliure selon sa place dans la feuille Thèmes.
// Un livret prend celle de son thème, ou la « couleur: » de son propre infos.txt.
var COULEURS_THEMES = ['#2d6a4f', '#1f4e79', '#7a3b2e', '#5b3f6b', '#8a5a1f', '#1f5c63', '#6b2d3c', '#4a5d23', '#3d4f5c', '#6a4a32'];
// Texte donné sans feuille (« Version imprimée » décochée) : l'identifiant de la ligne du Suivi finit par « _num » (Code.gs ne renvoie pas le mode à l'élève)
function estNumerique(e) { return /_num$/.test(String(e.id)); }
function enNumerique(e) { if (!estNumerique(e)) e.id += '_num'; return e; }
// Ordre des textes à rattraper d'un élève : une seule ligne dans l'onglet Impressions, texteId « ordre », la liste dans l'appréciation
// (« ordre : post_a, post_b (facultatif) »). Comme les badges, ce n'est pas un texte : mise à part au chargement (Suivi, espace).
var ID_ORDRE = 'ordre';
function estOrdre(e) { return String(e.texteId) === ID_ORDRE; }
// « (attente) » : rangé d'avance pour cet élève (ordre appliqué à tous), ne compte que si le texte n'est pas fait ou jamais reçu ; donné normalement, il reste dans « À faire »
function ecrireOrdre(l) { return 'ordre : ' + l.map(function(x) { return x.id + (x.fac ? ' (facultatif)' : '') + (x.attente ? ' (attente)' : ''); }).join(', '); }
function lireOrdre(e) {
    return String((e && e.appreciation) || '').replace(/^\s*ordre\s*:/i, '').split(',').map(function(x) { return { id: x.replace(/\(.*$/, '').trim(), fac: /\(facultatif\)/.test(x), attente: /\(attente\)/.test(x) }; }).filter(function(x) { return x.id; });
}
function couleurDuTheme(themes, cat) {
    var i = (themes || []).map(function(x) { return x.titre; }).indexOf(cat), c = i < 0 ? '' : themes[i].couleur;
    if (i >= 0 && themes[i].place != null) i = themes[i].place;   // visiteur : place du thème dans la feuille complète
    return c && c.toLowerCase() !== '#2d6a4f' ? c : COULEURS_THEMES[Math.max(i, 0) % COULEURS_THEMES.length];
}
function couleurDuLivret(themes, cat, livret) { return infosLivret(themes, cat, livret).couleur || couleurDuTheme(themes, cat); }
// Charge l'image → { url, entiere } ; entiere = format A4 en hauteur (vraie couverture, montrée telle quelle), sinon simple illustration
function chargerCouverture(url) {
    return new Promise(function(ok) {
        if (!url) { ok(null); return; }
        var im = new Image();
        im.onload = function() { ok({ url: url, entiere: !/#vignette$/.test(url) && Math.abs(im.naturalWidth / im.naturalHeight - 210 / 297) < 0.035 }); };
        im.onerror = function() { ok(null); };
        im.src = url;
    });
}

// LA couverture de livret (format A4), partout la même, sur le modèle de la « Méthode Madaniyya » : papier crème à arabesques
// (illustrations/motif-couverture.svg), une bande à la couleur du thème de chaque côté, titre en haut, image du dossier dessous, signature en bas.
// o = { titre, calligraphie, titreArabe, sousTitre, couleur, simple, classe, attributs } ; au-dessus du titre : l'image « calligraphie », sinon titreArabe.
// simple : couverture par défaut (thème entier ou choix de textes, qui ne sont pas des livrets) : style livret scolaire d'autrefois, nom de l'auteur en haut, o.niveaux en bas, petite signature.
// Sans titreArabe, la partie arabe du titre (« Le Petit Alif الألف الصغير ») est écrite au-dessus.
function couvertureLivret(o) {
    function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    var titre = String(o.titre || ''), ar = (titre.match(/[\u0600-\u06FF][\u0600-\u06FF\s]*/) || [''])[0].trim();
    if (ar && ar !== titre.trim()) titre = titre.replace(ar, '').replace(/\s+/g, ' ').trim(); else ar = '';
    // Taille du titre (en % de la largeur) : le mot le plus long tient sur une ligne, un long titre reste dans son cadre
    ar = o.titreArabe || ar;
    var mot = Math.max.apply(null, titre.split(/[\s-]+/).map(function(m) { return m.length; }));
    var taille = Math.max(4, Math.min(12, 118 / Math.max(mot, 1), Math.sqrt(3800 / Math.max(titre.length, 1))));
    return '<span class="couv-a4 ' + (o.simple ? 'couv-simple' : 'couv-papier') + (o.classe ? ' ' + o.classe : '') + '" style="--c:' + esc(o.couleur || '#2d6a4f') + ';--t:' + taille.toFixed(1) + 'cqw"' + (o.attributs || '') + '>' + (o.simple ? '<span class="ca-auteur">W. Khan</span><span class="ca-mention">Textes et exercices' + (o.niveaux ? '<i>' + esc(o.niveaux) + '</i>' : '') + '</span>' : '')
        + '<span class="ca-haut">' + (o.calligraphie ? '<img class="ca-calli" src="' + esc(o.calligraphie) + '" alt="' + esc(ar) + '">' : ar ? '<span class="ca-arabe" style="font-size:' + Math.min(11, 190 / ar.replace(/[\u064B-\u065F\u0670]/g, '').length).toFixed(1) + 'cqw">' + esc(ar) + '</span>' : '')
        + '<span class="ca-titre">' + esc(titre) + '</span>'
        + (o.sousTitre ? '<span class="ca-sous">' + esc(o.sousTitre) + '</span>' : '') + '</span>' + SIGNATURE_COUV + '</span>';
}
// Signature du bas (1re et 4e de couverture) : rosace, puis Kitab wa Hikmah / Édition (l'adresse du site est au dos)
var SIGNATURE_COUV = '<span class="ca-pied"><img src="/icones/logo.svg" alt=""><span><span class="ca-nom">Kitab wa Hikmah</span><span class="ca-ed">Édition</span></span></span>';
// Pose l'image « couverture » ou « vignette » du dossier (réponse de chargerCouverture) : couverture entière, ou illustration sous le titre
function poserCouverture(el, im) {
    if (!im) return;
    var img = document.createElement('img'); img.src = im.url; img.alt = '';
    if (im.entiere) { el.className = el.className.replace('couv-papier', 'ca-entiere'); el.textContent = ''; el.appendChild(img); }
    else { el.classList.add('ca-illustree'); img.className = 'ca-image'; el.insertBefore(img, el.querySelector('.ca-pied')); }
}
(function() {
    var s = document.createElement('style');
    s.textContent = '@font-face{font-family:couv-arabe;src:url(/fonts/qcf/hafs.woff2) format("woff2")}'
        // Papier, arabesques et bandes
        + '.couv-papier.couv-papier{background:linear-gradient(90deg,var(--c) 8%,transparent 8% 92%,var(--c) 92%),url(/illustrations/motif-couverture.svg) center/100% 100% no-repeat,#fffdf3;'
        + '-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.couv-a4{container-type:inline-size;display:block;position:relative;width:100%;aspect-ratio:210/297;box-sizing:border-box;overflow:hidden;text-align:center;'
        + 'box-shadow:0 1px 2px rgba(26,23,18,.12),0 6px 16px rgba(26,23,18,.14)}'
        + '.couv-a4 .ca-haut{position:absolute;left:12%;right:12%;top:8%;height:66%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.4cqw}'
        + '.couv-a4 .ca-titre{font-family:"EB Garamond",serif;font-weight:700;font-size:var(--t);line-height:1.15;color:color-mix(in srgb,var(--c) 88%,#000);text-wrap:balance}'
        + '.couv-a4 .ca-sous{font-family:"EB Garamond",serif;font-size:5cqw;line-height:1.15;color:#b98a1e;text-wrap:balance}'
        + '.couv-a4 .ca-arabe{font-family:couv-arabe,serif;white-space:nowrap;line-height:1.35;color:#1c2f24;direction:rtl}'
        + '.couv-a4 .ca-calli{max-width:80%;height:19cqw;object-fit:contain;mix-blend-mode:multiply}.couv-a4.ca-illustree .ca-calli{height:15cqw}'   // multiply : fond blanc de l'image invisible
        + '.d-theme{color:var(--or,#9a7b3c)}'
        // Couverture par défaut (simple), livret scolaire d'autrefois : dos toilé foncé, haut teinté, large filet ocre doublé d'un trait fin, bas crème avec les mentions.
        // Même fond au dos, retourné (page-livret.css, .quatrieme.sobre)
        + '.couv-simple,.quatrieme.sobre{--dos:color-mix(in srgb,var(--c) 72%,#4a4334);--ocre:#c99a45;--cote:90deg;'
        + 'background:linear-gradient(var(--cote),var(--dos) 9%,var(--ocre) 9% 9.6%,transparent 9.6%),'
        + 'linear-gradient(180deg,color-mix(in srgb,var(--c) 20%,#f3ead2) 60%,var(--ocre) 60% 63%,#fbf6e8 63% 63.5%,var(--ocre) 63.5% 63.8%,#fbf6e8 63.8%)!important;'
        + '-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + '.couv-simple>span{margin-left:9.6%}'
        + '.ca-auteur{position:absolute;left:0;right:0;top:6.5%;font-family:"Cormorant SC",serif;font-weight:600;font-size:2.7cqw;letter-spacing:.2em;color:var(--dos)}'
        + '.ca-auteur::after{content:"";display:block;width:14cqw;margin:1.6cqw auto 0;border-top:.25cqw solid var(--ocre)}'
        + '.couv-simple.couv-simple .ca-haut{left:8%;right:8%;top:12%;height:42%}.couv-simple .ca-titre{font-family:"Playfair Display SC","EB Garamond",serif;font-weight:900;letter-spacing:.03em;line-height:1.1;font-size:calc(var(--t)*.82);color:color-mix(in srgb,var(--c) 70%,#1a1712)}'
        + '.couv-simple .ca-titre::after{content:"❧";display:block;margin-top:2cqw;font-size:4.4cqw;line-height:1;color:var(--ocre)}'
        + '.ca-mention{position:absolute;left:0;right:0;top:70%;font-family:"Cormorant SC",serif;font-weight:700;font-size:4.2cqw;letter-spacing:.14em;color:color-mix(in srgb,var(--c) 45%,#1a1712)}'
        + '.ca-mention i{display:block;margin-top:1cqw;font-family:"EB Garamond",serif;font-weight:400;font-size:3.4cqw;letter-spacing:.02em;color:#1a1712}'
        + '.couv-simple .ca-pied{gap:1cqw;bottom:5%}.couv-simple .ca-pied img{width:3.6cqw;height:3.6cqw}.couv-simple .ca-pied .ca-ed{display:none}'
        + '.couv-simple .ca-pied .ca-nom{border:0;margin:0;padding:0;font-size:2.3cqw;font-weight:600;letter-spacing:.08em;color:#7a705f}'
        // Avec une image : titre en haut, image dessous, à la place et à la taille de celle de la Méthode Madaniyya
        + '.couv-a4.ca-illustree .ca-haut{top:4%;height:44%;gap:1.6cqw}.couv-a4.ca-illustree .ca-titre{font-size:calc(var(--t)*.85)}'
        // Livrets : calligraphie tout en haut puis titre, aux hauteurs de la Méthode Madaniyya ; titre seul, à la hauteur où elle a le sien
        + '.couv-papier.couv-papier .ca-haut:has(.ca-arabe,.ca-calli){top:6%;height:42%;justify-content:flex-start}'
        + '.couv-papier:not(.ca-illustree) .ca-haut:not(:has(.ca-arabe,.ca-calli)){top:20%;height:54%;justify-content:flex-start}'
        + '.couv-a4 .ca-image{position:absolute;left:23%;top:49.5%;width:54%;height:30%;object-fit:contain}'
        + '.ca-pied{position:absolute;left:0;right:0;bottom:6%;display:flex;align-items:center;justify-content:center;gap:1.7cqw;white-space:nowrap;text-align:left;font-family:"Cormorant SC",serif;line-height:1}'
        + '.ca-pied img{width:8cqw;height:8cqw}.ca-pied>span{display:flex;flex-direction:column}'
        + '.ca-pied .ca-ed{font-size:2.15cqw;font-weight:600;letter-spacing:.16em;color:#9a7b3c}'
        + '.ca-pied .ca-nom{font-size:3.5cqw;font-weight:700;letter-spacing:.03em;color:#2d6a4f;border-bottom:.25cqw solid #c9a95c;margin:.3cqw 0 .8cqw;padding-bottom:.7cqw}'
        + '@container (max-width:100px){.ca-pied .ca-nom{border:0}}'   // petites vignettes : un filet d'un pixel cacherait le nom
        + '.couv-a4.ca-entiere>img{width:100%;height:100%;object-fit:cover;display:block}';
    document.head.insertBefore(s, document.head.firstChild);   // avant les feuilles des pages, qui peuvent l'ajuster
})();

// Compatibilité : il n'y a plus de comptes
function getIdUtilisateur() { return 'visiteur'; }
function estConnecte() { return false; }

var DataManager = {

    _dernierChargement: null,
    _enCours: null,
    _cacheImages: {},

    // ---- Textes + thèmes ----
    charger: function(forceRefresh) {
        if (this._dernierChargement && !forceRefresh) return Promise.resolve(appliquerUnSeulNiveau(this._dernierChargement));
        if (this._enCours) return this._enCours;
        if (!EST_RELOAD && !forceRefresh) {
            var cache = this._lireCache();
            if (cache) {
                this._dernierChargement = appliquerUnSeulNiveau(cache);
                if (VISITEUR && !(Date.now() - cache.quand < 300000)) this._rafraichirVisiteur();
                return Promise.resolve(cache);
            }
        }
        var self = this;
        this._enCours = this._fetch().then(function(d) { self._enCours = null; return d; },
                                           function(e) { self._enCours = null; throw e; });
        return this._enCours;
    },

    // Google renvoie parfois une page d'erreur passagère au lieu des données :
    // on réessaie jusqu'à 3 fois avant d'abandonner.
    _fetch: function(essai) {
        var self = this;
        essai = essai || 1;
        return this._fetchUneFois().catch(function(err) {
            if (essai >= 3) throw err;
            return new Promise(function(ok) { setTimeout(ok, 1500 * essai); })
                .then(function() { return self._fetch(essai + 1); });
        });
    },

    // Visiteur : la copie gardée s'affiche tout de suite ; s'il y a du nouveau, la page se redessine (pas sous les yeux de quelqu'un qui lit un texte)
    _rafraichirVisiteur: function() {
        var avant = JSON.stringify(this._dernierChargement.textesComplets), self = this;
        this._fetchUneFois().then(function(d) {
            if (JSON.stringify(d.textesComplets) !== avant && window.scrollY < 200 && !/\/texte(\.html)?$/.test(location.pathname)) location.replace(location.href.split('#')[0]);
        }).catch(function() {});
    },

    // Rappels et notes du carnet ouverts à tous → mêmes données que getTextesTous + getThemes.
    // Code.gs V20 envoie les textes entiers (niveau, vocabulaire, questions), leurs thèmes et la liste des cours ; avant : seulement le texte.
    _fetchRappels: function() {
        return fetch(CONFIG.SCRIPT_URL + '?action=rappels').then(function(r) { return r.json(); }).then(function(d) {
            if (!d || !d.success) throw new Error((d && d.message) || 'Textes indisponibles');
            var themes = {}, liste = (d.themes || []).slice();
            liste.forEach(function(t) { themes[t.titre] = t; t.ecrits = []; });
            function theme(nom) { if (nom && !themes[nom]) liste.push(themes[nom] = { titre: nom, genre: 'rappel', livrets: [], ecrits: [] }); return themes[nom]; }
            var textes = (d.textes || []).map(function(t) {
                if (t.contenu === undefined) t = Object.assign({ categorie: t.theme, contenu: t.texte, genre: 'rappel', livret: '', statut: 'publie', niveau: '', vocabulaire: [], ordreBlocs: [] }, t);
                t.contenu = t.contenu.replace(/^\s*date\s*:\s*[\d\/. -]+$/gim, '').trim();
                theme(t.categorie);
                return t;
            });
            (d.notes || []).forEach(function(n) {
                var th = theme(n.theme);
                if (th) th.ecrits.push({ fichierId: n.id, titre: n.titre, dateCreation: n.date,
                    contenu: (n.chapeau ? 'chapeau: ' + n.chapeau + '\n' : '') + (n.tags && n.tags.length ? '# ' + n.tags.join(', ') + '\n' : '') + '\n' + n.texte });
            });
            return [{ success: true, textes: textes }, { themes: liste }, d.images || {}, d.cours || []];
        });
    },

    _fetchUneFois: function() {
        var self = this;
        return (VISITEUR ? this._fetchRappels() : Promise.all([
            // complet=1 : tous les textes avec leur contenu, en un seul appel (navigation instantanée)
            fetch(CONFIG.SCRIPT_URL + '?action=getTextesTous&complet=1').then(function(r) { return r.json(); }),
            fetch(CONFIG.SCRIPT_URL + '?action=getThemes').then(function(r) { return r.json(); })
        ])).then(function(res) {
            if (!res[0] || !res[0].success) throw new Error((res[0] && res[0].message) || 'Textes indisponibles');
            ecrireSalam(res[0].textes); ecrireSalam(res[1] && res[1].themes);
            var complets = res[0].textes || [];
            complets.forEach(couperFaceAFace); complets.forEach(extraireMotsCles);
            // Même identifiant en double (ligne recopiée dans le Sheet) : on garde la version la plus récente
            var vus = {};
            complets.forEach(function(t) {
                var v = vus[t.id];
                if (!v || (parseInt(t.versions, 10) || 1) > (parseInt(v.versions, 10) || 1)
                       || ((parseInt(t.versions, 10) || 1) === (parseInt(v.versions, 10) || 1) && String(t.dateModif || '') > String(v.dateModif || ''))) vus[t.id] = t;
            });
            complets = complets.filter(function(t) { return vus[t.id] === t; });
            // Anciens textes (fichiers « x … » → statut « archive ») : cachés sur le site,
            // mais gardés pour le suivi des élèves (textesSuivi)
            var suivi = complets.filter(function(t) { return !estVersionAlternative(t.titre); });
            var filtres = suivi.filter(function(t) { return t.statut !== 'archive'; });
            var parId = {};
            complets.forEach(function(t) { if (t.contenu !== undefined) parId[t.id] = t; });
            var data = {
                niveau: 999,                 // plus de comptes : tout est ouvert
                themes: (res[1] && res[1].themes) || [],
                textes: filtres,
                tousLesTextes: filtres,
                tousLesTextesComplets: complets,
                textesSuivi: suivi,
                textesComplets: parId
            };
            if (VISITEUR) { data.images = res[2]; data.cours = res[3]; data.quand = Date.now(); }
            self._ecrireCache(data);
            self._dernierChargement = appliquerUnSeulNiveau(data);
            return data;
        });
    },

    // Cache : les listes sans les contenus + chaque texte complet une seule fois
    _lireCache: function() {
        try {
            var json = localStorage.getItem(CLE_CACHE);
            if (!json) return null;
            var data = JSON.parse(json);
            var parId = data.textesComplets = data.textesComplets || {};
            ['textes', 'tousLesTextes', 'tousLesTextesComplets', 'textesSuivi'].forEach(function(k) {
                data[k] = (data[k] || []).map(function(t) { return parId[t.id] || t; });
            });
            data.niveau = 999;
            return data;
        } catch (e) { return null; }
    },

    _ecrireCache: function(data) {
        function sansContenu(liste) {
            return (liste || []).map(function(t) { var c = Object.assign({}, t); delete c.contenu; return c; });
        }
        var leger = Object.assign({}, data, {
            // la liste complète (tous les niveaux) : le tri « un seul par niveau » est refait au chargement
            textes: sansContenu(data.tousNiveaux || data.textes), tousLesTextes: sansContenu(data.tousNiveaux || data.tousLesTextes),
            tousLesTextesComplets: sansContenu(data.tousLesTextesComplets), textesSuivi: sansContenu(data.textesSuivi)
        });
        try { localStorage.setItem(CLE_CACHE, JSON.stringify(leger)); }
        catch (e) {
            // Trop gros pour le stockage du navigateur : on garde au moins la liste
            try { leger.textesComplets = {}; localStorage.setItem(CLE_CACHE, JSON.stringify(leger)); } catch (e2) {}
        }
    },

    // ---- Un texte complet (avec son contenu) ----
    getTexteAsync: function(texteId, essai) {
        var d = this._dernierChargement;
        if (d && d.textesComplets && d.textesComplets[texteId]) return Promise.resolve(d.textesComplets[texteId]);
        if (VISITEUR) return Promise.reject(new Error('reserve'));
        var self = this;
        essai = essai || 1;
        return fetch(CONFIG.SCRIPT_URL + '?action=getTexte&id=' + encodeURIComponent(texteId))
            .then(function(r) { return r.json(); })
            .then(function(res) {
                if (res.success && res.texte) {
                    ecrireSalam(res.texte); couperFaceAFace(res.texte); extraireMotsCles(res.texte);
                    if (self._dernierChargement) self._dernierChargement.textesComplets[texteId] = res.texte;
                    return res.texte;
                }
                throw new Error(res.message || 'Texte introuvable');
            })
            .catch(function(err) {
                // Script occupé (synchronisation en cours…) : on réessaie deux fois
                if (essai >= 3) throw err;
                return new Promise(function(ok) { setTimeout(ok, 1500 * essai); })
                    .then(function() { return self.getTexteAsync(texteId, essai + 1); });
            });
    },

    // Remplace UN texte (mis à jour depuis le Drive) dans les listes et le cache, sans tout recharger
    remplacerTexte: function(texte) {
        var d = this._dernierChargement || this._lireCache();
        ecrireSalam(texte); couperFaceAFace(texte); extraireMotsCles(texte);
        if (!d || !texte || !texte.id) return;
        d.textesComplets = d.textesComplets || {};
        d.textesComplets[texte.id] = texte;
        ['textes', 'tousLesTextes', 'tousNiveaux', 'tousLesTextesComplets', 'textesSuivi'].forEach(function(k) {
            (d[k] || []).forEach(function(t, i) { if (String(t.id) === String(texte.id)) d[k][i] = texte; });
        });
        this._dernierChargement = d;
        this._ecrireCache(d);
    },

    getTexte: function(texteId) {
        var d = this._dernierChargement;
        if (!d) return null;
        if (d.textesComplets && d.textesComplets[texteId]) return d.textesComplets[texteId];
        var liste = d.tousLesTextesComplets || [];
        for (var i = 0; i < liste.length; i++) if (String(liste[i].id) === String(texteId)) return liste[i];
        return null;
    },

    getTextes: function() { return (this._dernierChargement && this._dernierChargement.textes) || []; },
    getTousLesTextes: function() { return (this._dernierChargement && (this._dernierChargement.tousNiveaux || this._dernierChargement.tousLesTextes)) || []; },
    getTousLesTextesComplets: function() { return (this._dernierChargement && this._dernierChargement.tousLesTextesComplets) || []; },
    getThemes: function() { return (this._dernierChargement && this._dernierChargement.themes) || []; },
    getTousLesThemes: function() { return this.getThemes(); },

    // ---- Images d'un thème ----
    chargerImagesTheme: function(nomTheme) {
        var self = this;
        if (VISITEUR) return this.charger().then(function(d) { return d.images || {}; });
        if (this._cacheImages[nomTheme]) return Promise.resolve(this._cacheImages[nomTheme]);
        try {
            var c = localStorage.getItem(CLE_IMAGES + nomTheme);
            if (c && !EST_RELOAD) { this._cacheImages[nomTheme] = JSON.parse(c); return Promise.resolve(this._cacheImages[nomTheme]); }
        } catch (e) {}
        return fetch(CONFIG.SCRIPT_URL + '?action=getImages&theme=' + encodeURIComponent(nomTheme))
            .then(function(r) { return r.json(); })
            .then(function(d) {
                if (d.success && d.images) {
                    self._cacheImages[nomTheme] = d.images;
                    try { localStorage.setItem(CLE_IMAGES + nomTheme, JSON.stringify(d.images)); } catch (e) {}
                    return d.images;
                }
                return {};
            })
            .catch(function() { return {}; });
    },

    getImagesThemeCache: function(nomTheme) { return this._cacheImages[nomTheme] || {}; },

    // ---- Utilitaires ----
    rafraichir: function() { this._dernierChargement = null; return this.charger(true); },
    invalider: function() { this._dernierChargement = null; },
    viderTout: function() {
        this._dernierChargement = null;
        this._cacheImages = {};
        try {
            localStorage.removeItem(CLE_CACHE);
            for (var i = localStorage.length - 1; i >= 0; i--) {
                var k = localStorage.key(i);
                if (k && k.indexOf(CLE_IMAGES) === 0) localStorage.removeItem(k);
            }
        } catch (e) {}
    },
    getCacheForce: function() { return appliquerUnSeulNiveau(this._dernierChargement || this._lireCache()); }
};

function chargerImagesTheme(nomTheme) { return DataManager.chargerImagesTheme(nomTheme); }
function getImagesThemeCache(nomTheme) { return DataManager.getImagesThemeCache(nomTheme); }

// ============================================================
// MES TENTATIVES — exercices faits en ligne, gardés dans le navigateur
// Une tentative : { id, date (ISO), texteId, titre, theme, niveau,
//                   bonnes, total, pourcentage, details }
// Un texte est « validé » à partir de 65 %.
// ============================================================
var MesTentatives = {
    SEUIL: 65,
    lire: function() {
        try { return JSON.parse(localStorage.getItem(CLE_TENTATIVES) || '[]'); } catch (e) { return []; }
    },
    ajouter: function(t) {
        var liste = this.lire();
        t.id = t.id || ('tent_' + Date.now());
        t.date = t.date || new Date().toISOString();
        liste.push(t);
        try { localStorage.setItem(CLE_TENTATIVES, JSON.stringify(liste)); } catch (e) {}
        return t;
    },
    supprimer: function(id) {
        var liste = this.lire().filter(function(t) { return t.id !== id; });
        try { localStorage.setItem(CLE_TENTATIVES, JSON.stringify(liste)); } catch (e) {}
    },
    // Meilleure tentative par texte : { texteId: { pourcentage, date, valide } }
    meilleuresParTexte: function() {
        var seuil = this.SEUIL, m = {};
        this.lire().forEach(function(t) {
            var k = String(t.texteId), p = Number(t.pourcentage) || 0;
            if (!m[k] || p > m[k].pourcentage) m[k] = { pourcentage: p, date: t.date, valide: p >= seuil };
        });
        return m;
    },
    // Format attendu par les anciennes pages (date « JJ/MM/AAAA HH:MM:SS »)
    commeAnciennesTentatives: function() {
        function p(n) { return n < 10 ? '0' + n : '' + n; }
        return this.lire().map(function(t) {
            var d = new Date(t.date), ds = isNaN(d.getTime()) ? '' :
                p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
            return { texteId: t.texteId, titre: t.titre, bonnes: t.bonnes, total: t.total, pourcentage: t.pourcentage, date: ds };
        });
    }
};
