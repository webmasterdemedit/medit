// ============================================================
// IMPRESSION - Kitab wa Hikmah
// Fichier autonome : génère une page imprimable pour un texte
// Dépend de : DataManager (data-manager.js)
// + V21 : support "zoom:" (colonne Z de la feuille Textes)
// + Énoncés d'exercice (colonne AA) — numérotation par exercice
// ============================================================

function imprimerTexte(texteId, titre, textesData, mode, options) {
  mode = mode || 'complet';

  if (typeof textesData === 'undefined' || textesData === null) {
    textesData = (typeof window !== 'undefined' && window.textesData) ? window.textesData : [];
  }

  var texte = null;
  if (textesData && textesData.length > 0) {
    for (var i = 0; i < textesData.length; i++) {
      if (textesData[i].id === texteId) { texte = textesData[i]; break; }
    }
  }

  if (!texte) {
    var tousLesTextes = DataManager.getTousLesTextes();
    for (var i = 0; i < tousLesTextes.length; i++) {
      if (tousLesTextes[i].id === texteId) { texte = tousLesTextes[i]; break; }
    }
  }

  if (!texte) { alert('Texte "' + titre + '" non trouvé.'); return; }

  var contenu = texte.contenu || '';
  // Un texte peut n'avoir que des questions courtes, des énoncés, etc.
  var en = texte.enonces;
  var aEnonces = Array.isArray(en) ? en.length > 0 : (en && String(en).trim() !== '' && String(en).trim() !== '[]');
  var aAutre = (texte.questionCourte || '').trim() || (texte.point || '').trim() || (texte.colonnes || '').trim() || (texte.memo || '').trim() || aEnonces;
  if (!contenu.trim() && !aAutre) { alert('Ce texte ne contient pas de contenu à imprimer.'); return; }

  var couvertureTheme = recupererCouvertureTheme(texte.categorie);

  chargerImagesTheme(texte.categorie).then(function(images) {
    genererImpression(texte, contenu, images || {}, couvertureTheme, mode, options);
  }).catch(function() {
    genererImpression(texte, contenu, {}, couvertureTheme, mode, options);
  });
}

// ============================================================
// IMPRESSION D'UN CONTENU ALTERNATIF (sans texteId en base)
// Réutilise la même mise en page que imprimerTexte.
// ============================================================
function imprimerContenuAlternatif(texteOriginal, contenuAlternatif, suffixe, mode) {
  mode = mode || 'complet';

  if (!texteOriginal) { alert('Texte original introuvable.'); return; }
  if (!contenuAlternatif) { alert('Contenu alternatif vide.'); return; }

  var couvertureTheme = recupererCouvertureTheme(texteOriginal.categorie);

  var texteCopie = Object.assign({}, texteOriginal);
  texteCopie.contenu = contenuAlternatif;
  if (suffixe) {
    texteCopie.titre = (texteOriginal.titre || '') + ' (' + suffixe + ')';
  }

  chargerImagesTheme(texteOriginal.categorie).then(function(images) {
    genererImpression(texteCopie, contenuAlternatif, images || {}, couvertureTheme, mode);
  }).catch(function() {
    genererImpression(texteCopie, contenuAlternatif, {}, couvertureTheme, mode);
  });
}

function recupererCouvertureTheme(categorie) {
  if (!categorie) return '';
  try {
    if (typeof DataManager !== 'undefined' && typeof DataManager.getTousLesThemes === 'function') {
      var themes = DataManager.getTousLesThemes() || [];
      for (var i = 0; i < themes.length; i++) {
        if (themes[i].titre === categorie) return themes[i].couverture || '';
      }
    }
  } catch (e) {}
  try {
    if (typeof window !== 'undefined' && window.themesData && window.themesData[categorie]) {
      return window.themesData[categorie].couverture || '';
    }
  } catch (e) {}
  return '';
}

// Retourne le nom de section (colonne A de la feuille Thèmes) pour une catégorie
function extraireNumeroTexte(titre) {
  if (!titre) return Infinity;
  var match = titre.match(/^\s*(\d+)(?:\.(\d+))?\s+/);
  return match ? parseInt(match[1], 10) + (match[2] ? parseInt(match[2], 10) / 1000 : 0) : Infinity;
}
// « 05.1 Titre » = révision après le chapitre 5
function libelleNumeroTexte(titre) {
  var m = String(titre || '').match(/^\s*(\d+)(?:\.(\d+))?\s+/);
  return !m ? '' : m[2] ? 'Révision · après le chapitre ' + parseInt(m[1], 10) : String(parseInt(m[1], 10));
}

function extraireTitreSansNumero(titre) {
  if (!titre) return '';
  return titre.replace(/^\s*\d+(?:\.\d+)?\s+/, '').trim();
}

function appliquerGrasItalique(texte) {
  if (!texte || texte.indexOf('*') === -1) return texte;
  texte = texte.replace(/\*\*\*([^*]+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  texte = texte.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  texte = texte.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');
  return texte;
}

function embellirFormulesReligieuses(texte) {
  if (!texte) return texte;
  texte = texte.replace(/\b(saws|sws|sallallahu alayhi wa sallam|صلى الله عليه وسلم)\b/gi, 'ﷺ');
  texte = texte.replace(/\b(swt|jjl|subhanahou wa ta'ala|subhanahu wa ta'ala|jalla jalaluhou)\b/gi, 'ﷻ');
  texte = texte.replace(/(?<![A-Za-zÀ-ÿ])(ra|rda|radi Allahou anhou|radhi Allahou anhou)(?![A-Za-zÀ-ÿ])/gi, 'ؓ');
  return texte;
}

function rendreSources(texte) {
  if (!/\[[^\]]+\]/.test(texte)) return texte;
  var matchSource = texte.match(/\[([^\]]+)\]\.?/);
  if (!matchSource) return texte;
  var contenuSource = matchSource[1].trim();
  var texteSansSource = texte.replace(/\[[^\]]+\]\.?/, '').trim();
  var idxDerniere = Math.max(
    texteSansSource.lastIndexOf('.'),
    texteSansSource.lastIndexOf('!'),
    texteSansSource.lastIndexOf('?')
  );
  var idxDebutPhrase = 0;
  if (idxDerniere !== -1) {
    var avant = texteSansSource.substring(0, idxDerniere);
    var idxPrec = Math.max(
      avant.lastIndexOf('.'),
      avant.lastIndexOf('!'),
      avant.lastIndexOf('?')
    );
    idxDebutPhrase = idxPrec + 1;
  }
  var avantPhrase = texteSansSource.substring(0, idxDebutPhrase);
  var phrase = texteSansSource.substring(idxDebutPhrase);
  return avantPhrase + '<span class="source-marge">' + contenuSource + '</span>' + phrase;
}

function rendreSourcesDiscretes(texte) {
  if (!texte) return texte;
  return texte.replace(/\(source:\s*([^)]+)\)/gi, function(m, contenu) {
    return '<span class="source-discrete">' + contenu.trim() + '</span>';
  });
}

function rendreCitations(texte) {
  if (!texte) return texte;
  if (texte.indexOf('"') === -1 && texte.indexOf('“') === -1 && texte.indexOf('”') === -1 && texte.indexOf('«') === -1) return texte;
  texte = texte.replace(/["“]([\s\S]+?)["”]/g, '<em>« $1 »</em>');
  texte = texte.replace(/«\s*([\s\S]+?)\s*»/g, '<em>« $1 »</em>');
  return texte;
}

// Questions et exercices : mêmes codes que le texte (**gras**, *italique*, guillemets, sources, images ;
// les versets {2:32} sont convertis à la fin par qcf.js). Source laissée dans la phrase, entre crochets.
function rendreQuestion(texte, images) {
  if (!texte) return texte;
  var t = String(texte)
    .replace(/\(source:\s*([^)]+)\)/gi, function(m, c) { return '[' + c.trim() + ']'; })
    .replace(/["“]([^"“”]+)["”]/g, '« $1 »')
    .replace(/«\s*([^«»]+?)\s*»/g, '<em>« $1 »</em>')
    .replace(/\[([^\[\]<>{}]{4,120})\]/g, '<span class="source-question">[$1]</span>');
  t = appliquerGrasItalique(t);
  return t.replace(/(^|\s)img:([^:\s<]+)(?::([a-z]+))?(?::([a-z]+))?/gi, function(m, avant, nom, o1, o2) {
    var url = (images || {})[nom] || (typeof QCF_IMAGES !== 'undefined' && QCF_IMAGES[nom]);
    if (!url) return avant + '<span class="img-manquante">[image manquante : ' + nom + ']</span>';
    var position = 'centre', taille = 'petit';
    [o1, o2].forEach(function(o) {
      o = (o || '').toLowerCase();
      if (/^(gauche|droite|centre)$/.test(o)) position = o;
      else if (/^(petit|moyen|grand|plein)$/.test(o)) taille = o;
    });
    return avant + '<img src="' + url + '" alt="' + nom + '" class="print-img print-img-' + position + ' print-img-' + taille + '">';
  });
}
// Premier tiret séparant les deux côtés de « relier », hors des codes {2:32:2-8}
function indexTiret(ligne) {
  return ligne.replace(/\{[^}]*\}/g, function(m) { return m.replace(/-/g, '_'); }).indexOf('-');
}

function decouperEnBlocsTexte(buffer) {
  var lignes = buffer.split('\n');
  var blocs = [];
  var courant = '';
  var dansCitation = false;

  function compterGuillemets(ligne) {
    var droits   = (ligne.match(/"/g) || []).length;
    var anglais  = (ligne.match(/[“”]/g) || []).length;
    var francais = (ligne.match(/«/g) || []).length;
    return droits + anglais + francais;
  }

  for (var i = 0; i < lignes.length; i++) {
    var ligne = lignes[i].trim();
    if (ligne === '') {
      if (!dansCitation && courant.trim() !== '') {
        blocs.push(courant.trim());
        courant = '';
      }
      continue;
    }
    courant = courant === '' ? ligne : courant + '\n' + ligne;
    if (compterGuillemets(ligne) % 2 === 1) dansCitation = !dansCitation;
    if (!dansCitation) {
      if (courant.trim() !== '') blocs.push(courant.trim());
      courant = '';
    }
  }
  if (courant.trim() !== '') blocs.push(courant.trim());
  return blocs;
}

function parserQuizsPourImpression(quizTexte) {
  var lignes = quizTexte.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l !== ''; });
  var quizs = [];
  var currentQuiz = null;
  var lettres = ['A', 'B', 'C', 'D', 'E', 'F'];
  for (var i = 0; i < lignes.length; i++) {
    var ligne = lignes[i];
    if (ligne.match(/^q:/i)) {
      if (currentQuiz && currentQuiz.reponses.length > 0) quizs.push(currentQuiz);
      currentQuiz = { question: ligne.replace(/^q:\s*/i, '').trim() || 'Question', reponses: [], nbVrai: 0 };
    } else if (currentQuiz) {
      var texteRep = ligne;
      if (/^v\s/i.test(ligne) || /^-v-\s*/.test(ligne)) { currentQuiz.nbVrai++; texteRep = ligne.replace(/^v\s+|-v-\s*/i, '').trim(); }
      else if (/^f\s/i.test(ligne) || /^-f-\s*/.test(ligne)) texteRep = ligne.replace(/^f\s+|-f-\s*/i, '').trim();
      if (texteRep) currentQuiz.reponses.push({ texte: texteRep || 'Réponse', lettre: lettres[currentQuiz.reponses.length] || '?' });
    }
  }
  if (currentQuiz && currentQuiz.reponses.length > 0) quizs.push(currentQuiz);
  return quizs;
}

function parserOrdrePourImpression(ordreTexte) {
  var lignes = ordreTexte.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l !== ''; });
  var elements = [];
  var consigne = 'Remettre dans l\'ordre';
  for (var i = 0; i < lignes.length; i++) {
    var ligne = lignes[i];
    var match = ligne.match(/^(\d+)\s+(.+)/);
    if (match) elements.push(match[2]);
    else if (elements.length === 0 && ligne.length > 0) consigne = ligne.replace(/^o:\s*/i, '').trim() || consigne;
  }
  return { elements: elements, consigne: consigne };
}

function parserCartesPourImpression(carteTexte) {
  var lignes = carteTexte.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l !== ''; });
  var cartes = [];
  var current = null;
  for (var i = 0; i < lignes.length; i++) {
    var l = lignes[i];
    if (l.toLowerCase().startsWith('r:')) {
      if (current) cartes.push(current);
      current = { recto: l.replace(/^r:\s*/i, '').trim(), verso: '' };
    } else if (l.toLowerCase().startsWith('v:') && current) {
      current.verso = l.replace(/^v:\s*/i, '').trim();
    }
  }
  if (current) cartes.push(current);
  return cartes;
}

function parserRelierPourImpression(relierTexte) {
  var lignes = relierTexte.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l !== ''; });
  if (lignes.length === 0) return null;
  var consigne = lignes[0].replace(/^l:\s*/i, '').trim() || 'Relie les éléments';
  var paires = [];
  for (var i = 1; i < lignes.length; i++) {
    var idx = indexTiret(lignes[i]);
    if (idx === -1) continue;
    var gauche = lignes[i].substring(0, idx).trim();
    var droite = lignes[i].substring(idx + 1).trim();
    if (gauche && droite) paires.push({ gauche: gauche, droite: droite });
  }
  if (paires.length === 0) return null;
  var compteParDroite = {};
  paires.forEach(function(p) { compteParDroite[p.droite] = (compteParDroite[p.droite] || 0) + 1; });
  var droitesUniques = [];
  var dejaVues = {};
  paires.forEach(function(p) {
    if (!dejaVues[p.droite]) {
      dejaVues[p.droite] = true;
      droitesUniques.push({ droite: p.droite, partagee: compteParDroite[p.droite] > 1 });
    }
  });
  for (var j = droitesUniques.length - 1; j > 0; j--) {
    var k = Math.floor(Math.random() * (j + 1));
    var tmp = droitesUniques[j]; droitesUniques[j] = droitesUniques[k]; droitesUniques[k] = tmp;
  }
  return { consigne: consigne, paires: paires, droitesMelangees: droitesUniques };
}

// Texte à trous : on garde la phrase entière, chaque /mot/ devient un trou
function parserTextesTrousPourImpression(ttTexte) {
  var lignes = ttTexte.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l !== ''; });
  var resultats = [];
  lignes.forEach(function(ligne) {
    if (!/^tt:/i.test(ligne)) return;
    var contenu = ligne.replace(/^tt:\s*/i, '').trim();
    if (!/\/[^\/]+\//.test(contenu)) return;
    resultats.push({ phrase: contenu });
  });
  return resultats;
}

function parserVraiFauxPourImpression(vfTexte) {
  var lignes = vfTexte.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l !== ''; });
  var questions = [];
  lignes.forEach(function(ligne) {
    if (!/^vf:/i.test(ligne)) return;
    var contenu = ligne.replace(/^vf:\s*/i, '').trim();
    var match = contenu.match(/\(([vf])\)\s*$/i);
    if (!match) return;
    var question = contenu.replace(/\s*\([vf]\)\s*$/i, '').trim();
    if (question === '') return;
    questions.push(question);
  });
  return questions;
}

function chiffresArabes(n) { return String(n).replace(/\d/g, function(d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

function parserCopierPourImpression(copierTexte) {
  if (!copierTexte) return [];
  var lignes = copierTexte.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l !== ''; });
  var blocs = [];
  lignes.forEach(function(ligne) {
    var contenu = ligne.replace(/^c:\s*/i, '').trim();
    if (!contenu) return;
    var mots = contenu.split(',').map(function(m) { return m.trim(); }).filter(function(m) { return m !== ''; });
    if (mots.length > 0) blocs.push({ mots: mots });
  });
  return blocs;
}

function parserPointPourImpression(pointTexte) {
  if (!pointTexte) return [];
  var lignes = pointTexte.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l !== ''; });
  var blocs = [];
  lignes.forEach(function(ligne) {
    var contenu = ligne.replace(/^\s*pnt:\s*/i, '').trim();
    if (!contenu) return;
    blocs.push({ mot: contenu });
  });
  return blocs;
}

function parserColonnesPourImpression(txt) {
  if (!txt) return [];
  var tables = [];
  String(txt).split('\n\n').forEach(function(bloc) {
    var lignes = bloc.split('\n').map(function(l) { return l.trim(); }).filter(function(l) { return l !== ''; });
    if (lignes.length === 0) return;
    var nb = 3, consigne = '', cases = [];
    lignes.forEach(function(l) {
      var m = l.match(/^(\d+)\s*col:\s*(.*)$/i);
      if (m) {
        nb = Math.max(1, parseInt(m[1], 10));
        consigne = m[2].trim();
      } else if (/^case:/i.test(l)) {
        var c = l.replace(/^case:\s*/i, '').trim();
        if (c) cases.push(c);
      }
    });
    if (cases.length > 0) tables.push({ nb: nb, consigne: consigne, cases: cases });
  });
  return tables;
}

function parserMemoPourImpression(txt) {
  if (!txt) return [];
  var items = [];
  String(txt).split('\n').forEach(function(l) {
    var c = l.trim().replace(/^m:\s*/i, '').trim();
    if (c) items.push(c);
  });
  return items;
}

// Type "i:" : consigne seule (sans ligne pour écrire). Les mots arabes de la
// phrase en sont retirés et affichés en grand, centrés, sur une ligne à part.
function decouperConsigneArabe(t) {
  var AR = '\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF';
  var mots = [], codes = [];
  function garderMots(m) {
    m.replace(/\*/g, '').split(/[\s,،]+/).forEach(function(w) { if (w) mots.push(w); });
    return ' ';
  }
  var suite = '[' + AR + '][' + AR + '\\s,،]*';
  var consigne = String(t || '').replace(/^i\s*:\s*/i, '')
    .replace(/\{[^}]*\}/g, function(m) { codes.push(m); return '\u0001' + (codes.length - 1) + '\u0001'; })   // codes du Coran : laissés dans la phrase
    .replace(new RegExp('(\\*{1,3})' + suite + '\\1|' + suite, 'g'), garderMots)
    .replace(/\u0001(\d+)\u0001/g, function(m, n) { return codes[n]; });
  consigne = consigne.replace(/\s{2,}/g, ' ').replace(/\s+,/g, ',').replace(/,\s*,/g, ',').trim();
  return { consigne: consigne, mots: mots };
}
// « red: consigne » (ou « red12: … » pour 12 lignes) : rédaction, consigne puis lignes pointillées
function estLigneRedac(l) { return /^red(\d{0,2})\s*:/i.test(String(l || '').trim()); }
function estLigneConsigne(l) { return /^i\s*:/i.test(String(l || '').trim()); }

function parserQuestionsCourtesPourImpression(txt) {
  if (!txt) return [];
  var items = [];
  String(txt).split('\n').forEach(function(l) {
    var c = l.trim();
    if (c) items.push(c);
  });
  return items;
}

// Énoncés d'exercice : JSON [{texte, source}] (colonne AA)
function parserEnoncesPourImpression(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try { var a = JSON.parse(val); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}

// Énoncé : 1re ligne en français = description ; chaque ligne en arabe = bloc centré
function rendreEnonce(texte, formater) {
  var lignes = String(texte).split('\n').map(function(l) { return l.trim(); }).filter(Boolean);
  var estArabe = function(l) { return /[\u0600-\u06FF]/.test(l) && !/[A-Za-zÀ-ÿ]/.test(l); };
  var html = '';
  var i = 0;
  if (lignes.length > 1 && !estArabe(lignes[0])) {
    html += '<div class="enonce-description">' + formater(lignes[0]) + '</div>';
    i = 1;
  }
  var bloc = [], blocArabe = null;
  function vider() {
    if (!bloc.length) return;
    html += '<div class="enonce-texte' + (blocArabe ? ' rtl' : '') + '">' + bloc.map(formater).join('<br>') + '</div>';
    bloc = [];
  }
  for (; i < lignes.length; i++) {
    var a = estArabe(lignes[i]);
    if (blocArabe !== null && a !== blocArabe) vider();
    blocArabe = a;
    bloc.push(lignes[i]);
  }
  vider();
  return html;
}

function majPremiereLettre(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ============================================================
// GÉNÉRATION IMPRESSION
// mode : 'complet' (défaut) | 'exercices' | 'rappel'
// ============================================================
// ============================================================
// BANDE + NUMÉROS DE PAGE (correspondance avec le site)
// Bande verticale dans la marge droite, répétée sur chaque page, calée vers
// le bas (avec un espace) : Kitab wa Hikmah · thème · niveau
// (mêmes couleurs que le site). Numéro de page en bas à gauche.
// ============================================================
function ajouterBandeEtNumeros(printHtml, texte) {
  // Bande dans la marge EXTÉRIEURE : à droite sur le recto (pages impaires),
  // à gauche sur le verso (pages paires), loin des trous et de l'agrafe.
  // Le numéro de page est en bas, du côté opposé (intérieur).
  // Une marge de page n'accepte qu'un seul style : la bande est d'une seule couleur.
  function chaineCss(x) { return '"' + String(x).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ') + '"'; }
  var niv = String(texte.niveau == null ? '' : texte.niveau).trim();
  var morceaux = ['Kitab wa Hikmah'];
  if (texte.categorie) morceaux.push(texte.categorie);
  if (niv) morceaux.push('niveau ' + niv);
  var styleBande = 'content: ' + chaineCss(morceaux.join('  ·  ') + '  ·  ') + ' counter(page) "/" counter(pages); writing-mode: sideways-lr; vertical-align: bottom; text-align: left;'
    + ' padding-bottom: 3cm; font-family: "Cormorant SC", "EB Garamond", serif; font-size: 15pt; font-weight: 700; letter-spacing: 3px; color: #d9d2c3; background: transparent;';
  var styleNum = 'content: counter(page); vertical-align: bottom; padding-bottom: 0.45cm;'
    + ' font-family: "Cormorant SC", "EB Garamond", serif; font-size: 10pt; letter-spacing: 1.5px; color: #7a705f;';
  // Nom du site en haut à gauche de chaque page, à l'horizontale : vert du thème très clair, grand et espacé
  var styleSite = 'content: "qiraat.fr"; vertical-align: top; text-align: left; padding-top: 0.5cm; white-space: nowrap;'
    + ' font-family: "Cormorant SC", "EB Garamond", serif; font-size: 19pt; font-weight: 500; letter-spacing: 8px; color: #bfd6c9;';
  // Logo (icones/logo.svg) juste avant, dans le coin, tout en vert très clair ; écrit ici pour être prêt dès l'impression
  var styleLogo = 'content: url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2230%22 height=%2230%22 viewBox=%22-330 -330 660 660%22%3E%3Cpath fill=%22%23eef5f1%22 stroke=%22%23cfe0d6%22 stroke-width=%225%22 d=%22M-214-214H214V214H-214Z%22/%3E%3Cdefs%3E%3Cg id=%22p%22%3E%3Cpath fill=%22%23fff%22 d=%22M0-322C-6-296-30-284-66-280C-122-274-154-238-154-192C-154-138-120-104-76-104C-40-104-20-128-20-154C-20-168-12-176 0-178C12-176 20-168 20-154C20-128 40-104 76-104C120-104 154-138 154-192C154-238 122-274 66-280C30-284 6-296 0-322Z%22/%3E%3Cpath fill=%22none%22 stroke=%22%23bfd6c9%22 stroke-width=%2211%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22 d=%22M-76-104C-120-104-154-138-154-192C-154-238-122-274-66-280C-30-284-6-296 0-322C6-296 30-284 66-280C122-274 154-238 154-192C154-138 120-104 76-104M-76-104C-40-104 -20-128 -20-154C-20-180 -36-194 -56-194C-76-194 -86-178 -84-164C-82-150 -72-144 -62-144M76-104C40-104 20-128 20-154C20-180 36-194 56-194C76-194 86-178 84-164C82-150 72-144 62-144%22/%3E%3Cpath fill=%22none%22 stroke=%22%23d3e3da%22 stroke-width=%226%22 stroke-linecap=%22round%22 d=%22M0-236C-2-250 -8-252 -14-252C-32-252 -32-228 -18-230M-2-250C-2-268 -30-272 -30-258C-30-248 -18-248 -18-256M0-236C2-250 8-252 14-252C32-252 32-228 18-230M2-250C2-268 30-272 30-258C30-248 18-248 18-256%22/%3E%3Cpath fill=%22%23bfd6c9%22 stroke=%22%23d3e3da%22 stroke-width=%224%22 d=%22M0-236C6-216 25-206 25-188C25-174 14-166 0-166C-14-166-25-174-25-188C-25-206-6-216 0-236Z%22/%3E%3C/g%3E%3C/defs%3E%3Cuse href=%22%23p%22/%3E%3Cuse href=%22%23p%22 transform=%22rotate(90)%22/%3E%3Cuse href=%22%23p%22 transform=%22rotate(180)%22/%3E%3Cuse href=%22%23p%22 transform=%22rotate(270)%22/%3E%3Cg fill=%22%23bfd6c9%22%3E%3Cpath transform=%22rotate(22.5)%22 d=%22M0-88C-9-96-8-108 0-118C8-108 9-96 0-88Z%22/%3E%3Cpath transform=%22rotate(67.5)%22 d=%22M0-88C-9-96-8-108 0-118C8-108 9-96 0-88Z%22/%3E%3Cpath transform=%22rotate(112.5)%22 d=%22M0-88C-9-96-8-108 0-118C8-108 9-96 0-88Z%22/%3E%3Cpath transform=%22rotate(157.5)%22 d=%22M0-88C-9-96-8-108 0-118C8-108 9-96 0-88Z%22/%3E%3Cpath transform=%22rotate(202.5)%22 d=%22M0-88C-9-96-8-108 0-118C8-108 9-96 0-88Z%22/%3E%3Cpath transform=%22rotate(247.5)%22 d=%22M0-88C-9-96-8-108 0-118C8-108 9-96 0-88Z%22/%3E%3Cpath transform=%22rotate(292.5)%22 d=%22M0-88C-9-96-8-108 0-118C8-108 9-96 0-88Z%22/%3E%3Cpath transform=%22rotate(337.5)%22 d=%22M0-88C-9-96-8-108 0-118C8-108 9-96 0-88Z%22/%3E%3C/g%3E%3Cpath fill=%22%23fff%22 stroke=%22%23bfd6c9%22 stroke-width=%2214%22 stroke-linejoin=%22round%22 d=%22M0 -50C10 -79 49 -63 35 -35C63 -49 79 -10 50 -0C79 10 63 49 35 35C49 63 10 79 0 50C-10 79 -49 63 -35 35C-63 49 -79 10 -50 0C-79 -10 -63 -49 -35 -35C-49 -63 -10 -79 -0 -50Z%22/%3E%3Ccircle r=%2218%22 fill=%22%23bfd6c9%22/%3E%3C/svg%3E"); vertical-align: top; text-align: right; padding: 0.54cm 0.22cm 0 0;';
  var css = '<style>'
    + '@page { margin-bottom: 1.5cm; @top-left-corner { ' + styleLogo + ' } @top-left { ' + styleSite + ' } }'
    // Même place qu'avant : la bande à environ 1,1 cm du bord du papier
    + '@page :right { @right-bottom { ' + styleBande + ' padding-right: 0.95cm; } @bottom-left { ' + styleNum + ' text-align: left; } }'
    + '@page :left { @left-bottom { ' + styleBande + ' padding-right: 0.25cm; } @bottom-right { ' + styleNum + ' text-align: right; } }'
    + '</style>';
  return printHtml.replace('</head>', css + '</head>');
}

// ============================================================
// COPIES NOMINATIVES (impression pour une classe)
// copies = [{ nom: 'NOM Prénom', classe: 'C17' }, …]
// Chaque copie reprend la feuille, avec le nom et la classe remplis, et
// commence sur une nouvelle page. En bas à gauche de chaque page, à la place
// du numéro (Chrome ne sait pas le remettre à 1 pour chaque élève) :
// le nom de l'élève et sa classe, pour retrouver une feuille égarée.
// ============================================================
function dupliquerPourCopies(printHtml, copies) {
  function e(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var iDebut = printHtml.indexOf('<body>'), iFin = printHtml.lastIndexOf('</body>');
  if (iDebut === -1 || iFin === -1) return printHtml;
  var tete = printHtml.substring(0, iDebut), corps = printHtml.substring(iDebut + 6, iFin), fin = printHtml.substring(iFin);
  function chaineCss(s) { return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }
  var pages = copies.map(function(c, i) {
    return '.copie-' + i + ' { page: copie' + i + '; }'
      + '@page copie' + i + ' { @bottom-left { content: ' + chaineCss(c.nom + (c.classe ? ' · ' + c.classe : '') + ' · ') + ' counter(page);'
      + ' vertical-align: bottom; text-align: left; padding-bottom: 0.45cm;'
      + ' font-family: "Cormorant SC", "EB Garamond", serif; font-size: 10pt; letter-spacing: 1px; color: #7a705f; } }'
      // verso : le nom passe en bas à droite (la bande est à gauche), sans numéro
      + '@page copie' + i + ':left { @bottom-left { content: none; } @bottom-right { content: ' + chaineCss(c.nom + (c.classe ? ' · ' + c.classe : '') + ' · ') + ' counter(page);'
      + ' vertical-align: bottom; text-align: right; padding-bottom: 0.45cm;'
      + ' font-family: "Cormorant SC", "EB Garamond", serif; font-size: 10pt; letter-spacing: 1px; color: #7a705f; } }';
  }).join('');
  var css = '<style>.copie-eleve + .copie-eleve { break-before: page; page-break-before: always; }' + pages
    + '.nom-prerempli { font-family: "EB Garamond", Georgia, serif; font-size: 1.12em; font-weight: 600; font-style: italic; color: #1a1712; }</style>';
  var copiesHtml = copies.map(function(c, i) {
    return '<div class="copie-eleve copie-' + i + '">' + corps
      .replace('<strong>Nom et prénom :</strong> .............................', '<strong>Nom et prénom :</strong> <span class="nom-prerempli">' + e(c.nom) + '</span>')
      .replace('<strong>Classe :</strong> ..........', '<strong>Classe :</strong> <span class="nom-prerempli">' + e(c.classe || '') + '</span>')
      + '</div>';
  }).join('');
  // Styles placés en fin de document : ils passent après ceux de la numérotation
  return tete + '<body>' + copiesHtml + css + fin;
}

function genererImpression(texte, contenu, imagesTheme, couvertureTheme, mode, options) {
  mode = mode || 'complet';
  imagesTheme = imagesTheme || {};
  couvertureTheme = couvertureTheme || '';

  var afficherTexte = (mode === 'complet' || mode === 'rappel');
  var afficherExercices = (mode === 'complet' || mode === 'exercices');
  var afficherRappel = (mode === 'complet' || mode === 'rappel');
  var afficherNote = (mode !== 'rappel');

  // === ZOOM === (colonne Z de la feuille Textes)
  var zoom = parseInt(texte.zoom, 10) || 100;
  if (zoom < 30) zoom = 30;
  if (zoom > 200) zoom = 200;

  // ordreBlocs peut arriver en tableau OU en chaîne "texte:0,quiz:0,..."
  var ordreBlocs = texte.ordreBlocs || [];
  if (typeof ordreBlocs === 'string') {
    ordreBlocs = ordreBlocs.split(',').map(function(s) { return s.trim(); }).filter(function(s) { return s !== ''; });
  }
  var parts = contenu.split(' | ');

  var paragraphesArray = [];
  var quizTexte = '';
  var openTexte = '';
  var ordreTexte = '';
  var carteTexte = '';
  var relierTexte = '';
  var ttTexte = '';
  var vfTexte = '';
  var copierTexte = '';
  var pointTexte = texte.point || '';
  var colTexte = texte.colonnes || '';
  var memoTexte = texte.memo || '';
  var qcTexte = texte.questionCourte || '';

  parts.forEach(function(part) {
    part = part.trim();
    if (part.startsWith('q:')) quizTexte = quizTexte ? quizTexte + '\n\n' + part : part;
    else if (part.startsWith('qs:')) openTexte = openTexte ? openTexte + '\n\n' + part : part;
    else if (part.startsWith('o:')) ordreTexte = ordreTexte ? ordreTexte + '\n\n' + part : part;
    else if (part.startsWith('r:')) carteTexte = carteTexte ? carteTexte + '\n\n' + part : part;
    else if (part.startsWith('l:')) relierTexte = relierTexte ? relierTexte + '\n\n' + part : part;
    else if (part.startsWith('tt:')) ttTexte = ttTexte ? ttTexte + '\n' + part : part;
    else if (part.startsWith('vf:')) vfTexte = vfTexte ? vfTexte + '\n' + part : part;
    else if (part.startsWith('c:')) copierTexte = copierTexte ? copierTexte + '\n' + part : part;
    else {
      var cleanText = part.replace(/\r\n/g, '\n').trim();
      if (cleanText) {
        var subParas = cleanText.split(/\n\s*\n/).filter(function(s) { return s.trim() !== ''; });
        subParas.forEach(function(sub) { paragraphesArray.push(sub.trim()); });
      }
    }
  });

  // === Commande "colonne:2" (ou colonnes:3) : le TEXTE se met en colonnes ===
  var nbColonnesTexte = 1;
  var texteSerre = false;
  var colonnesExo = 0;   // commande « colonne-exo:1 » (exercices sur une colonne) ou « colonne-exo:2 »
  paragraphesArray = paragraphesArray.map(function(p) {
    return p.split('\n').filter(function(l) {
      var mc = l.trim().match(/^colonnes?\s*:\s*(\d)\s*$/i);
      if (mc) { nbColonnesTexte = Math.max(1, Math.min(4, parseInt(mc[1], 10))); return false; }
      var mx = l.trim().match(/^colonnes?[-\s]?exos?\s*:\s*(\d)\s*$/i);
      if (mx) { colonnesExo = Math.max(1, Math.min(2, parseInt(mx[1], 10))); return false; }
      if (/^texte\s*:\s*serr[ée]\s*$/i.test(l.trim())) { texteSerre = true; return false; }
      return true;
    }).join('\n').trim();
  });
  // Impression « en petit » (bouton du menu ⎙) : serré + texte sur 2 colonnes
  if (options && options.compact) { texteSerre = true; nbColonnesTexte = Math.max(2, nbColonnesTexte); }
  // on garde les index (ordreBlocs) : un paragraphe vidé reste, mais ne s'affichera pas
  var quizsParsed = quizTexte ? parserQuizsPourImpression(quizTexte) : [];
  var opensParsed = [];
  if (openTexte) {
    openTexte.split('\n\n').forEach(function(bloc) {
      var t = bloc.replace(/^qs:\s*/i, '').trim();
      if (t) opensParsed.push(t);
    });
  }
  var ordresParsed = [];
  if (ordreTexte) {
    ordreTexte.split('\n\n').forEach(function(bloc) {
      var p = parserOrdrePourImpression(bloc);
      if (p && p.elements.length > 0) ordresParsed.push(p);
    });
  }
  var cartesParsed = carteTexte ? parserCartesPourImpression(carteTexte) : [];
  var reliersParsed = [];
  if (relierTexte) {
    relierTexte.split('\n\n').forEach(function(bloc) {
      var p = parserRelierPourImpression(bloc);
      if (p && p.paires.length > 0) reliersParsed.push(p);
    });
  }
  var ttsParsed = ttTexte ? parserTextesTrousPourImpression(ttTexte) : [];
  var vfsParsed = vfTexte ? parserVraiFauxPourImpression(vfTexte) : [];
  var copiersParsed = copierTexte ? parserCopierPourImpression(copierTexte) : [];
  var pointsParsed = pointTexte ? parserPointPourImpression(pointTexte) : [];
  var colsParsed = parserColonnesPourImpression(colTexte);
  var memosParsed = parserMemoPourImpression(memoTexte);
  var qcsParsed = parserQuestionsCourtesPourImpression(qcTexte);
  var enoncesParsed = parserEnoncesPourImpression(texte.enonces);

  var blocsOrdonnes = [];

  // === ORDRE EXACT DU FICHIER (tous types, y compris entre paragraphes) ===
  if (ordreBlocs.length > 0) {
    ordreBlocs.forEach(function(item) {
      var p = item.split(':');
      var type = p[0];
      var idx = p.length > 1 ? parseInt(p[1], 10) : 0;

      if ((type === 'paragraphe' || type === 'slide' || type === 'texte') && paragraphesArray[idx] !== undefined) {
        blocsOrdonnes.push({ type: 'paragraphe', data: paragraphesArray[idx] });
      } else if (type === 'quiz' && quizsParsed[idx]) {
        blocsOrdonnes.push({ type: 'quiz', data: quizsParsed[idx] });
      } else if (type === 'open' && opensParsed[idx] !== undefined) {
        blocsOrdonnes.push({ type: 'open', data: opensParsed[idx] });
      } else if (type === 'ordre' && ordresParsed[idx]) {
        blocsOrdonnes.push({ type: 'ordre', data: ordresParsed[idx] });
      } else if (type === 'carte' && cartesParsed[idx]) {
        blocsOrdonnes.push({ type: 'carte', data: cartesParsed[idx] });
      } else if (type === 'relier' && reliersParsed[idx]) {
        blocsOrdonnes.push({ type: 'relier', data: reliersParsed[idx] });
      } else if (type === 'tt' && ttsParsed[idx]) {
        blocsOrdonnes.push({ type: 'tt', data: ttsParsed[idx] });
      } else if (type === 'vf' && vfsParsed[idx] !== undefined) {
        blocsOrdonnes.push({ type: 'vf', data: [vfsParsed[idx]] });
      } else if (type === 'copier' && copiersParsed[idx]) {
        blocsOrdonnes.push({ type: 'copier', data: copiersParsed[idx] });
      } else if (type === 'point' && pointsParsed[idx]) {
        blocsOrdonnes.push({ type: 'point', data: pointsParsed[idx] });
      } else if (type === 'col' && colsParsed[idx]) {
        blocsOrdonnes.push({ type: 'col', data: colsParsed[idx] });
      } else if (type === 'exo' && enoncesParsed[idx]) {
        blocsOrdonnes.push({ type: 'exo', data: { texte: enoncesParsed[idx].texte || '', source: enoncesParsed[idx].source || '' } });
      } else if (type === 'qc' && qcsParsed[idx] !== undefined) {
        blocsOrdonnes.push({ type: 'qcourt', data: qcsParsed[idx] });
      } else if (type === 'st') {
        var st = '';
        try { st = decodeURIComponent(item.substring(3)); } catch (e) { st = item.substring(3); }
        if (st) blocsOrdonnes.push({ type: 'st', data: st });
      }
    });
  }

  // Repli uniquement si ordreBlocs est vraiment vide
  if (blocsOrdonnes.length === 0) {
    var nouveaux = [];
    paragraphesArray.forEach(function(s) { nouveaux.push({ type: 'paragraphe', data: s }); });
    quizsParsed.forEach(function(q) { nouveaux.push({ type: 'quiz', data: q }); });
    opensParsed.forEach(function(o) { nouveaux.push({ type: 'open', data: o }); });
    ttsParsed.forEach(function(t) { nouveaux.push({ type: 'tt', data: t }); });
    vfsParsed.forEach(function(v) { nouveaux.push({ type: 'vf', data: [v] }); });
    ordresParsed.forEach(function(o) { nouveaux.push({ type: 'ordre', data: o }); });
    cartesParsed.forEach(function(c) { nouveaux.push({ type: 'carte', data: c }); });
    reliersParsed.forEach(function(r) { nouveaux.push({ type: 'relier', data: r }); });
    copiersParsed.forEach(function(c) { nouveaux.push({ type: 'copier', data: c }); });
    pointsParsed.forEach(function(p) { nouveaux.push({ type: 'point', data: p }); });
    colsParsed.forEach(function(c) { nouveaux.push({ type: 'col', data: c }); });
    qcsParsed.forEach(function(q) { nouveaux.push({ type: 'qcourt', data: q }); });
    blocsOrdonnes = nouveaux;
  }

  // === "i:" : une ligne de consigne dans un paragraphe devient un bloc à part ===
  (function() {
    var res = [];
    blocsOrdonnes.forEach(function(b) {
      if (b.type !== 'paragraphe' || !String(b.data).split('\n').some(function(l) { return estLigneConsigne(l) || estLigneRedac(l); })) { res.push(b); return; }
      var tampon = [];
      function vider() { if (tampon.join('').trim()) res.push({ type: 'paragraphe', data: tampon.join('\n').trim() }); tampon = []; }
      String(b.data).split('\n').forEach(function(l) {
        if (estLigneRedac(l)) {
          var mR = l.trim().match(/^red(\d{0,2})\s*:\s*/i);
          vider(); res.push({ type: 'redac', data: { consigne: l.trim().slice(mR[0].length), lignes: parseInt(mR[1], 10) || 18 } });
        }
        else if (estLigneConsigne(l)) { vider(); res.push({ type: 'instr', data: decouperConsigneArabe(l.trim()) }); }
        else tampon.push(l);
      });
      vider();
    });
    blocsOrdonnes = res;
  })();

  // === SOUS-TITRES "/..." : rattachés à l'exercice qui suit ===
  (function() {
    var res = [], enAttente = [];
    blocsOrdonnes.forEach(function(b) {
      if (b.type === 'st') { enAttente.push(b.data); return; }
      if (enAttente.length && b.type !== 'paragraphe' && b.type !== 'exo') { b._sousTitres = enAttente; enAttente = []; }
      res.push(b);
    });
    blocsOrdonnes = res;
  })();

  // === ÉNONCÉS : rattachés à la première question qui suit (numérotation auto) ===
  (function() {
    var res = [], enAttente = null, numExo = 0;
    blocsOrdonnes.forEach(function(b) {
      if (b.type === 'exo') { numExo++; enAttente = { num: numExo, texte: b.data.texte, source: b.data.source }; return; }
      if (enAttente && b.type !== 'paragraphe') { b._enonce = enAttente; enAttente = null; }
      res.push(b);
    });
    blocsOrdonnes = res;
  })();

  // === FILTRAGE SELON LE MODE ===
  blocsOrdonnes = blocsOrdonnes.filter(function(bloc) {
    if (bloc.type === 'paragraphe') return afficherTexte;
    return afficherExercices;
  });

  // === ﷺ ﷻ ؓ : formules religieuses aussi dans les questions et exercices ===
  function emb(x) { return embellirFormulesReligieuses(x); }
  blocsOrdonnes.forEach(function(b) {
    var d = b.data;
    if (b.type === 'quiz') {
      d.question = emb(d.question);
      d.reponses.forEach(function(r) { r.texte = emb(r.texte); });
    } else if (b.type === 'open' || b.type === 'qcourt') {
      b.data = emb(d);
    } else if (b.type === 'tt') {
      d.phrase = emb(d.phrase);
    } else if (b.type === 'vf') {
      b.data = d.map(function(x) { return emb(x); });
    } else if (b.type === 'ordre') {
      d.consigne = emb(d.consigne);
      d.elements = d.elements.map(function(x) { return emb(x); });
    } else if (b.type === 'carte') {
      d.recto = emb(d.recto);
    } else if (b.type === 'relier') {
      d.consigne = emb(d.consigne);
      d.paires.forEach(function(pr) { pr.gauche = emb(pr.gauche); pr.droite = emb(pr.droite); });
      d.droitesMelangees.forEach(function(x) { x.droite = emb(x.droite); });
    } else if (b.type === 'col') {
      d.consigne = emb(d.consigne);
      d.cases = d.cases.map(function(x) { return emb(x); });
    } else if (b.type === 'instr' || b.type === 'redac') {
      d.consigne = emb(d.consigne);
    }
  });

  var memoAffiche = (afficherExercices ? memosParsed : []).map(function(x) { return emb(x); });

  var nbTotalQuestions = 0;
  blocsOrdonnes.forEach(function(bloc) {
    if (bloc.type === 'quiz') nbTotalQuestions++;
    else if (bloc.type === 'open') nbTotalQuestions++;
    else if (bloc.type === 'redac') nbTotalQuestions++;
    else if (bloc.type === 'tt') nbTotalQuestions++;
    else if (bloc.type === 'carte') nbTotalQuestions++;
    else if (bloc.type === 'ordre') nbTotalQuestions++;
    else if (bloc.type === 'relier') nbTotalQuestions++;
    else if (bloc.type === 'vf') nbTotalQuestions += bloc.data.length;
    else if (bloc.type === 'copier') nbTotalQuestions++;
    else if (bloc.type === 'point') nbTotalQuestions++;
    else if (bloc.type === 'col') nbTotalQuestions += bloc.data.cases.length;
    else if (bloc.type === 'qcourt') nbTotalQuestions++;
    else if (bloc.type === 'instr') nbTotalQuestions++;
  });

  // === CALCUL DU TEMPS (texte + exercices) ===
  // Équivalents « mot français lu » (14 par minute). Un mot isolé du Mushaf se lit lentement (×4),
  // un passage suivi (verset, page) ×2,
  // un mot arabe écrit ×2 ; les codes ({2:43:6}, tab:, /) ne comptent pas comme des mots.
  var MOT_MUSHAF = 4, MOT_ARABE = 2;
  function motsMushaf(ref) {   // {2:43:6} · {2:32:2-8} · {2:32} · {96:4-5} · {page:313} · {cadre:20:17-23} · {293:ﲌ ﲭ}
    var m, P = MOT_MUSHAF / 2;   // renvoie des équivalents déjà pondérés
    // Signes simplifiés : même temps que le vrai texte ({…:simple}, {…:corrige}, {grand:35:1-45} = {cadre:35:1-45})
    ref = ref.replace(/:(simple|corrig[ée])$/, '').replace(/^grand:/, 'cadre:').replace(/^(cadre:\d+):(\d+)$/, '$1:$2-$2');
    if ((m = ref.match(/^page:\d+(?::(\d+)-(\d+))?$/))) return (m[1] ? (m[2] - m[1] + 1) * 10 : 150) * P;
    if ((m = ref.match(/^cadre:\d+:(\d+)-(\d+)$/))) return (m[2] - m[1] + 1) * 12 * P;
    if ((m = ref.match(/^\d+:(\d+)-(\d+)$/))) return (m[2] - m[1] + 1) * 12 * P;
    if (/^\d+:\d+$/.test(ref)) return 12 * P;
    if ((m = ref.match(/^\d+:\d+:(\d+)(?:-(\d+))?$/))) return (m[2] ? m[2] - m[1] + 1 : 1) * MOT_MUSHAF;
    var t = ref.replace(/^[^:]*:/, '').trim();
    return (t ? t.split(/\s+/).length : 1) * MOT_MUSHAF;
  }
  function equivalentLecture(txt) {
    var n = 0;
    txt = String(txt || '').replace(/\{([^}]*)\}/g, function(x, ref) { n += motsMushaf(ref.trim()); return ' '; });
    txt.replace(/^\s*(tab|img|colonne|texte|colonne-exo)\s*:/gim, ' ').split(/\s+/).forEach(function(w) {
      if (!w || /^[\/|#·\-–—,.;:!?()\[\]"«»]+$/.test(w)) return;
      n += /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(w) ? MOT_ARABE : 1;
    });
    return n;
  }
  var nbMots = 0;
  // Tout le texte (paragraphesArray : les blocs regroupent parfois plusieurs paragraphes), s'il est imprimé
  if (blocsOrdonnes.some(function(b) { return b.type === 'paragraphe'; }))
    paragraphesArray.forEach(function(t) { nbMots += equivalentLecture(t); });

  var nbExercices = 0;
  blocsOrdonnes.forEach(function(bloc) {
    if (bloc.type === 'copier') {
      // Recopier : chaque mot écrit plusieurs fois dans ses cases (≈ 2 min par mot)
      var motsCopier = (bloc.data.mots || []).join(' ').split(/\s+/).filter(function(w) { return w.length > 0; }).length;
      nbExercices += Math.max(1, motsCopier) * 28;
    } else if (bloc.type === 'point') {
      // Tracer les pointillés : ≈ 1 min par mot
      nbExercices += Math.max(1, equivalentLecture(bloc.data.mot) / MOT_ARABE) * 14;
    } else if (bloc.type === 'quiz') {
      nbExercices += 9;
    } else if (bloc.type === 'open') {
      nbExercices += 30;
    } else if (bloc.type === 'tt') {
      nbExercices += 6;
    } else if (bloc.type === 'vf') {
      nbExercices += 5 * (bloc.data.length || 1);
    } else if (bloc.type === 'ordre') {
      nbExercices += 10;
    } else if (bloc.type === 'carte') {
      nbExercices += 10;
    } else if (bloc.type === 'relier') {
      nbExercices += 10;
    } else if (bloc.type === 'col') {
      nbExercices += 6 * bloc.data.cases.length;
    } else if (bloc.type === 'qcourt') {
      nbExercices += 15;
    } else if (bloc.type === 'instr') {
      nbExercices += 10;
    } else if (bloc.type === 'redac') {
      nbExercices += 30;
    }
  });

  nbExercices += 10 * memoAffiche.length;

  // === MISE EN FORME DES QUESTIONS (après le calcul du temps, qui compte le texte brut) ===
  function enForme(x) { return rendreQuestion(x, imagesTheme); }
  function sansEtoiles(x) { return String(x).replace(/\*/g, ''); }
  // « data-code » : texte d'origine, pour corriger les réponses en ligne (texte.html)
  function avecCode(x) { return '<span data-code="' + encodeURIComponent(x) + '">' + enForme(x) + '</span>'; }
  blocsOrdonnes.forEach(function(b) {
    var d = b.data;
    if (b.type === 'quiz') {
      d.question = enForme(d.question);
      d.reponses.forEach(function(r) { r.texte = enForme(r.texte); });
    } else if (b.type === 'open' || b.type === 'qcourt') {
      b.data = enForme(d);
    } else if (b.type === 'tt') {
      d.phrase = enForme(d.phrase.replace(/\/[^\/]+\//g, '\u0002')).replace(/\u0002/g, '<span class="tt-trou"></span>');
    } else if (b.type === 'vf') {
      b.data = d.map(enForme);
    } else if (b.type === 'ordre') {
      d.consigne = enForme(d.consigne);
      d.elements = d.elements.map(avecCode);
    } else if (b.type === 'carte') {
      d.recto = enForme(d.recto);
    } else if (b.type === 'relier') {
      d.consigne = enForme(d.consigne);
      d.paires.forEach(function(pr) { pr.gauche = avecCode(pr.gauche); });
      d.droitesMelangees.forEach(function(x) { x.droite = avecCode(x.droite); });
    } else if (b.type === 'col') {
      d.consigne = enForme(d.consigne);
      d.cases = d.cases.map(enForme);
    } else if (b.type === 'instr' || b.type === 'redac') {
      d.consigne = enForme(d.consigne);
    } else if (b.type === 'copier') {
      d.mots = d.mots.map(sansEtoiles);
    } else if (b.type === 'point') {
      d.mot = sansEtoiles(d.mot);
    }
  });
  memoAffiche = memoAffiche.map(enForme);

  var totalEquiv = nbMots + nbExercices;
  var minutesTotal = Math.max(1, Math.round(totalEquiv / 14));

  var tempsLecture;
  if (minutesTotal >= 60) {
    var h = Math.floor(minutesTotal / 60);
    var m = minutesTotal % 60;
    tempsLecture = h + ' h' + (m > 0 ? ' ' + (m < 10 ? '0' + m : m) : '');
  } else {
    tempsLecture = minutesTotal + ' min';
  }

  var aRetenirClean = (texte.aRetenir || []).map(function(x) { return String(x).trim(); }).filter(function(x) { return x !== ''; });

  var vocabClean = [];
  (texte.vocabulaire || []).forEach(function(item) {
    String(item).split(';').forEach(function(mot) {
      var m = mot.trim();
      if (m !== '') vocabClean.push(m);
    });
  });

  var dateCreation = texte.date || '';
  var dateCreationStr = '';
  if (dateCreation) {
    var d = new Date(dateCreation);
    if (!isNaN(d.getTime())) {
      dateCreationStr = d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
      dateCreationStr += ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }
  }

  var dateImpression = new Date();
  var dateImpressionStr = dateImpression.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  var heureImpressionStr = dateImpression.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  var nomFichierPdf = (texte.titre || 'Lecture') + (texte.categorie ? ' - ' + texte.categorie : '') + ' - Niveau ' + (texte.niveau || 0);
  if (mode === 'exercices') nomFichierPdf += ' - Exercices';
  else if (mode === 'rappel') nomFichierPdf += ' - Rappel';
  nomFichierPdf = nomFichierPdf.replace(/[\\/:*?"<>|]/g, '-');

  var numeroTexte = extraireNumeroTexte(texte.titre);
  var titreAffiche = extraireTitreSansNumero(texte.titre);
  // Partie arabe à la fin du titre → sous-titre doré (comme texte.html)
  var titreAr = '', mAr = String(titreAffiche || '').match(/[\u0600-\u06FF][\u0600-\u06FF\s]*$/);
  if (mAr && mAr.index > 0) { titreAr = mAr[0].trim(); titreAffiche = titreAffiche.slice(0, mAr.index).replace(/[\s\-–—:·]+$/, ''); }
  var numeroHtml = (numeroTexte !== Infinity) ? '<span class="numero-texte">' + libelleNumeroTexte(texte.titre) + '</span>' : '';

  // Mots-clés : à droite du titre, à partir de la ligne du numéro, un par ligne (pas dans le livret ni « sans en-tête »)
  var tagsTitre = (options && (options.retournerHtml || options.sansEntete)) ? [] : (texte.tags || []).map(function(x) { return String(x).trim(); }).filter(Boolean);
  // Même largeur gardée de chaque côté : le titre reste centré, même long
  var coteTags = Math.min(11, 1 + 0.6 * Math.max.apply(null, tagsTitre.map(function(x) { return x.length + 1; }).concat(0))).toFixed(1) + 'em';

  var couvertureHtml = '';
  if (couvertureTheme) couvertureHtml = '<img src="' + couvertureTheme + '" alt="Couverture" class="couverture-mini">';

  // ---- Titre de la zone exercices : indique le titre du rappel ----
  var titreZoneExercices = 'Exercices';
  if (titreAffiche && mode !== 'complet') titreZoneExercices = 'Exercices — ' + titreAffiche;

  // ---- Bas de feuille : commentaire + total des points (pas d'en-tête de note) ----
  var noteHtml = '';
  var noteBasHtml = '';
  var aDesExercices = blocsOrdonnes.some(function(b) { return b.type !== 'paragraphe'; }) || memoAffiche.length > 0;
  if (afficherNote && aDesExercices) {
    noteBasHtml = '<div class="note-bas">'
      + '<div class="note-bas-commentaire"><strong>Commentaire :</strong><span class="ligne-pointillee"></span></div>'
      + '<div class="note-bas-total"><strong>Total :</strong> ……… / 20</div>'
      + '</div>';
  }
  var noteSur20Html = '';

  // ---- BARÈME AUTOMATIQUE : total 20 points ----
  // Relier = 2, tableau de plus d'une ligne = 2, le reste = 1.
  // Préparation orale = 5 points si présente ; le reste se partage.
  var poidsParNum = {};
  var numBareme = 0;
  var poidsTotal = 0;
  blocsOrdonnes.forEach(function(b) {
    if (b.type === 'paragraphe') return;
    var n = (b.type === 'vf') ? b.data.length : 1;
    for (var x = 0; x < n; x++) {
      numBareme++;
      var w = 1;
      if (b.type === 'relier') w = 2;
      if (b.type === 'col' && b.data.cases.length > b.data.nb) w = 2;
      poidsParNum[numBareme] = w;
      poidsTotal += w;
    }
  });
  var pointsOral = (memoAffiche.length > 0) ? 5 : 0;
  var pointsExos = (poidsTotal > 0) ? 20 - pointsOral : 0;
  if (poidsTotal === 0 && pointsOral > 0) pointsOral = 20;
  var pointsParNum = {};
  if (poidsTotal > 0) {
    var pas = (pointsExos / poidsTotal >= 1) ? 0.5 : 0.25;
    var unites = Math.round(pointsExos / pas);
    var restes = [];
    var distribue = 0;
    Object.keys(poidsParNum).forEach(function(k) {
      var brut = poidsParNum[k] * unites / poidsTotal;
      var base = Math.floor(brut);
      pointsParNum[k] = base;
      distribue += base;
      restes.push({ k: k, r: brut - base });
    });
    restes.sort(function(p, q) { return q.r - p.r; });
    for (var ri = 0; ri < unites - distribue; ri++) pointsParNum[restes[ri % restes.length].k] += 1;
    Object.keys(pointsParNum).forEach(function(k) { pointsParNum[k] = pointsParNum[k] * pas; });
  }
  function formatPoints(v) {
    var t = String(Math.round(v * 100) / 100).replace('.', ',');
    return t + (v > 1 ? ' pts' : ' pt');
  }

  var printHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playpen+Sans+Arabic:wght@400;500;600;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Cormorant+SC:wght@500;600;700&display=swap" rel="stylesheet">
<style>
/* ============================================================
   POLICE POINTILLÉE — KFGQPC Alphabet Dotted
   ============================================================ */
@font-face {
  font-family: 'KFGQPC Alphabet Dotted';
  src: url('https://raw.githubusercontent.com/webmasterdemedit/medit/main/fonts/kfgqpc-alphabet-dotted-regular.ttf') format('truetype');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

* { margin:0; padding:0; box-sizing:border-box; }
@page { margin: 1.6cm 1.7cm 1.6cm 1.7cm; size: A4; background:#ffffff; }
/* Teinte beige très légère sur toute la feuille (marges comprises), imprimée sans réglage ;
   seul <html> force l'impression des fonds, les autres fonds restent supprimés (économie d'encre) */
html, body, .page { background:#ffffff !important; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.page * { -webkit-print-color-adjust:economy; print-color-adjust:economy; }
body {
  font-family: 'Georgia', 'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', serif;
  background:#faf7f0; color:#2a241c; line-height:1.5;
}

/* === ZOOM GLOBAL (colonne Z de la feuille Textes) ===
   Appliqué sur .page : respecte les marges @page.
   Fallback font-size pour Firefox (qui ne supporte pas zoom). */
.page { zoom: ${zoom}%; }
@supports not (zoom: 1) {
  .page { font-size: ${zoom}%; }
}
/* ============================================================
   ARABE JAMAIS EN ITALIQUE (vocabulaire, citations, partout)
   ============================================================ */
@font-face {
  font-family: 'Janna LT Bold';
  src: url('/medit/fonts/Janna LT Bold.ttf') format('truetype');
}
@font-face {
  font-family: 'ArabeDroit';
  src: url('/medit/fonts/Janna LT Bold.ttf') format('truetype');
  unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF;
}
.memo-mot, .vocab-mot, .vocab-def, em, i, blockquote, .citation {
  font-family: 'ArabeDroit', 'Georgia', serif;
  font-synthesis: none;
}
.bandeau-titre .titre-arabe {
  font-family: 'Janna LT Bold', 'Traditional Arabic', serif; color: #9a7b3c;
  font-size: 16.4pt; line-height: 1.6; text-align: center; direction: rtl; margin: .1em 0 .2em;
}
.bandeau-titre .titre-arabe .arabe { font: inherit !important; color: inherit !important; }
.arabe, [lang="ar"] {
  font-family: 'Janna LT Bold', 'Traditional Arabic', 'Amiri', serif !important;
  font-size: 1.5em; line-height: 1.1; vertical-align: middle;
}

.page { max-width:100%; padding: 0; background:#faf7f0; overflow: visible; }

/* ---- En-tête élève ---- */
.entete-eleve { margin-bottom: 4px; padding: 4px 0 2px; font-size: 9.5pt; color:#4a3f31; }
.entete-eleve .ligne-eleve { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.entete-eleve span { white-space: nowrap; }
.entete-eleve strong { font-weight: 600; color:#3a2e22; letter-spacing:0.2px; }

.note-haut { display: flex; justify-content: space-between; align-items: baseline; gap: 30px; padding: 2px 0 6px; font-size: 10pt; }
.note-haut strong { font-weight: 600; color:#3a2e22; }
.note-haut .note-haut-droite { flex: 1; display: flex; align-items: baseline; gap: 4px; }
.note-haut .note-haut-droite .ligne-pointillee { display:inline-block; flex:1; border-bottom:0.6px dotted #b0a48f; height:12px; }

.filet { border: none; margin: 10px 0 14px; }

.temps-lecture-haut { text-align:center; font-style:italic; margin-bottom:10px; letter-spacing:0.5px; }
.temps-lecture-haut::before { font-style:normal; color:#a89a80; margin-right:4px; }

/* ---- Bandeau titre : couverture à GAUCHE, titre à droite ---- */
.bandeau-titre { padding: 6px 0 4px; margin-bottom: 6px; }
.bandeau-titre .ligne-titre {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
.bandeau-titre .bloc-titre-centre {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex: 1;
}

.bandeau-titre .meta-niveau {
  margin-bottom: 2px;
}

.bandeau-titre h1 { line-height:1.15;
  margin:0; text-align:center;
}

.bandeau-titre .meta-droite { margin-top:2px;
}

.sous-titre-filets { display:flex; align-items:center; justify-content:center; gap:10px; margin:6px auto 2px; }
.sous-titre-filets::before, .sous-titre-filets::after { content:""; flex:1; }

.couverture-mini { display:block; width:58px; height:80px; object-fit:cover; border-radius:1px; flex-shrink:0; }

.numero-texte { display:inline-block; font-weight:bold; line-height:1; border-radius:1px;
  letter-spacing:1px; white-space:nowrap; }

/* ---- Encadré vocabulaire (lexique) — 2 colonnes, compact ---- */
.vocab-haut {
  margin: 10px 0 8px;
  width: 100%;
  max-width: none;
  border-left: 3px solid #6a5d47;
  text-align: left;
  break-inside: avoid;
  page-break-inside: avoid;
}
.vocab-haut .titre-memo {
  display: block;
  margin-bottom: 5px;
  padding-bottom: 3px;
}
.vocab-haut .titre-memo::before {
  color: #a89a80;
  font-size: 7.5pt;
}
.vocab-haut .vocab-liste {
  list-style: none;
  padding: 0;
  margin: 0;
  text-align: left;
}
.vocab-haut .vocab-liste li {
  display: block;
  line-height: 1.4;
  color: #2a241c;
  margin-bottom: 3px;
  padding-left: 9px;
  text-indent: -9px;
  break-inside: avoid;
  page-break-inside: avoid;
}
.vocab-haut .vocab-liste li .vocab-mot {
  font-style: italic;
  font-weight: 600;
  color: #2a241c;
}
.vocab-haut .vocab-liste li .vocab-def {
  font-style: normal;
  color: #5a4f3d;
}

.corps-contenu { padding: 0; }

/* Espace avant le texte (comme sur texte.html : 32px) */
.texte-zone { margin-top: 32px; margin-bottom: 10px; }
.paragraphe { margin-bottom: 10px; break-inside: auto; page-break-inside: auto; }
.paragraphe p { hyphens: auto;
}
.paragraphe p:last-child { margin-bottom: 0; }

/* ---- Source discrète (source:...) ---- */
.paragraphe p.p-avec-source {
  position: relative;
  padding-right: 130px;
}
.source-discrete {
  position: absolute;
  top: 0;
  right: 0;
  width: 120px;
  font-family: 'Georgia', serif;
  font-style: italic;
  font-size: 9.5pt;
  line-height: 1.25;
  color: #6a5d47;
  text-align: left;
  white-space: normal;
  padding-top: 2px;
  border-top: 0.5px solid #c9bda3;
}

.paragraphe.lettrine p:first-child::first-letter { float:left;
}

.paragraphe p .source-marge, .texte-zone p .source-marge {
  float:right; display:inline-block; margin:6px 0 6px 16px; padding:4px 0 0 0;
  font-family:'Georgia',serif; font-size:11pt; font-weight:700; font-style:italic;
  color:#6a5d47; text-align:right; max-width:23%; line-height:1.25;
  text-indent:0; white-space:normal; vertical-align:top;
  border-top:0.5px solid #c9bda3; padding-top:4px;
}
.zone-exercices em, .zone-memorisation em { font-family:inherit; font-style:italic; }
.source-question { font-style:italic; font-size:.88em; color:#7a705f; }
.paragraphe p em, .texte-zone p em { font-style:italic; white-space:pre-line; }
.paragraphe::after { content:""; display:table; clear:both; }

.paragraphe p em, .texte-zone p em { color:#3a2e22; }

.print-img { display:block; height:auto; border:none; margin:12px 0; page-break-inside:avoid; break-inside:avoid;
  border-radius:1px; }
.print-img-centre { margin-left:auto; margin-right:auto; }
.print-img-gauche { float:left; margin:6px 16px 10px 0; }
.print-img-droite { float:right; margin:6px 0 10px 16px; }
.print-img-petit  { max-width:110px; }
.print-img-moyen  { max-width:180px; }
.print-img-grand  { max-width:230px; }
.img-manquante { display:block; padding:8px; border:1px dashed #c9bda3; color:#8a7d68;
  font-size:9pt; text-align:center; margin:8px 0; font-style:italic; }

.zone-exercices { margin-top: 22px; }
.zone-exercices .titre-questions,
.zone-memorisation .titre-questions { text-align:center;
  margin: 0 0 4px; padding: 0;
}
.zone-exercices .titre-questions-filets,
.zone-memorisation .titre-questions-filets { display:flex; align-items:center; justify-content:center;
  gap:12px; margin:0 auto 18px; }
.zone-exercices .titre-questions-filets::before,
.zone-exercices .titre-questions-filets::after,
.zone-memorisation .titre-questions-filets::before,
.zone-memorisation .titre-questions-filets::after { content:""; flex:1; }

.exo { margin-bottom:14px; padding-bottom:10px;
  break-inside:avoid; page-break-inside:avoid; }
.exo:last-child { border-bottom:none; margin-bottom:0; padding-bottom:0; }

/* Exercices "Recopier" : pas de trait de séparation + espace réduit */
.exo.exo-copier {
  border-bottom: none;
  margin-bottom: 8px;
  padding-bottom: 2px;
}
.exo.exo-copier + .exo.exo-copier {
  margin-top: 0;
}
.exo.exo-copier .bloc-copier-inline {
  margin-top: 0;
}

/* Exercices "Pointillé" (pnt:) */
.exo.exo-point {
  border-bottom: none;
  margin-bottom: 8px;
  padding-bottom: 2px;
}

.consigne-exo { margin-bottom:5px; margin-top:0; padding:0;
  page-break-after:avoid; break-after:avoid; }
.consigne-exo::before { color:#a89a80; font-size:8pt; margin-right:2px; }

.exo-ligne { display:flex; align-items:baseline; gap:8px; margin-top:3px; }

.exo-num-inline {
  display:inline-flex; align-items:center; justify-content:center; height:17px;
  background:transparent; border-radius:50%;
  font-weight:700; flex-shrink:0;
  line-height:1;
  padding-bottom:1.2px;
  transform: translateY(-0.5px);
}
.exo-texte { flex:1; font-size:10.5pt; line-height:1.5; }

.quiz-reponses { margin-left:26px; margin-top:4px; }
.quiz-rep { display:block; margin-bottom:2px; font-size:10.5pt; }
.quiz-case { display:inline-block; width:10px; height:10px;
  margin-right:6px; vertical-align:middle; border-radius:1px; }

.open-lignes { margin-top:4px; margin-left:26px; }
.open-ligne { border-bottom:0.5px dotted #b0a48f; height:24px; margin-bottom:16px; }

.carte-ligne-courte { margin-top:4px; margin-left:26px; width:50%; border-bottom:0.5px dotted #b0a48f; height:16px; }

.ordre-grille { margin:4px 0 4px 26px; display:grid; grid-template-columns:auto auto;
  column-gap:12px; row-gap:3px; font-size:10.5pt; }
.ordre-cell-texte { white-space:nowrap; }
.ordre-cell-pointille { white-space:nowrap; color:#6a5d47; align-self:center; font-size:9.5pt; font-style:italic; }
.ordre-lettre { font-weight:700; }

.tt-phrase-print { flex:1; font-size:10.8pt; line-height:1.6; }
.tt-phrase-print .tt-trou { display:inline-block; min-width:90px; border-bottom:0.9px solid #4a3f31;
  text-align:center; padding:0 6px; }

.exo-texte-vf { font-size:10.5pt; line-height:1.5; flex:1; }
.vf-ligne .vf-cases { font-size:9.5pt; white-space:nowrap; margin-left:6px; flex-shrink:0; color:#4a3f31; }

.relier-zone-lignes { position:relative; margin:6px 0 6px 26px; max-width:100%; }
.relier-lignes-grid { display:flex; justify-content:space-between; gap:60px; }
.relier-col-lignes { flex:1; display:flex; flex-direction:column; }
.relier-ligne-item { display:flex; align-items:center; gap:6px; font-size:10.5pt; }
.relier-col-lignes.gauche .relier-ligne-item { justify-content:flex-end; text-align:right; }
.relier-col-lignes.droite .relier-ligne-item { justify-content:flex-start; text-align:left; }
.relier-point { width:8px; height:8px; border:1px solid #4a3f31; border-radius:50%;
  background:#faf7f0; flex-shrink:0; box-sizing:border-box; }
.relier-point.relier-point-partage { border-radius:0; }

/* ---- Recopier : ligne pointillée qui va jusqu'à droite et passe DERRIÈRE le texte arabe ---- */
.bloc-copier-inline { width:100%; margin-top:4px; }

.copier-ligne-inline {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 10px;
  direction: ltr;
}

.copier-ligne-pointillee {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 6px;
  height: 0;
  border-bottom: 1px dotted #6a5d47;
  z-index: 0;
  pointer-events: none;
}

.copier-fleche-apres {
  flex: 0 0 auto;
  display: flex;
  align-items: flex-end;
  position: relative;
  z-index: 2;
  background: #faf7f0;
  padding: 0 2px;
}

.copier-fleche-apres svg {
  display: block;
  width: 38px;
  height: 18px;
  overflow: visible;
}

/* « c: » : cases numérotées après la flèche, chacune de la largeur du mot ; les cases qui ne tiennent
   pas sur la ligne passent à la ligne suivante, masquée (une seule ligne visible) */
.copier-cases { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: row-reverse; flex-wrap: wrap;
  align-items: flex-end; justify-content: flex-start; overflow: hidden;
  font-family: 'Playpen Sans Arabic', 'Janna LT Bold', 'Traditional Arabic', 'Amiri', serif;
  font-size: 1.3em; line-height: 1.15; height: 1.35em; position: relative; z-index: 2; }
.copier-case { display: inline-flex; align-items: flex-end; flex: 0 0 auto; margin-left: .35em; direction: rtl; }
/* Exercices en arabe (c:, pnt:) : numéro à droite, en chiffres arabes */
.exo-ligne.exo-ligne-ar { flex-direction: row-reverse; }
.exo-ligne-ar > .exo-num-inline { font-family: 'Janna LT Bold', 'Traditional Arabic', serif; margin-left: 6px; margin-right: 0; }
.copier-case-mot { display: inline-block; white-space: nowrap; direction: rtl; color: transparent; border-bottom: 1.3px dotted #6a5d47; padding: 0 .2em .05em; }
.copier-case-num { font-family: 'Janna LT Bold', 'Traditional Arabic', serif; font-size: .42em; line-height: 1; color: #9a7b3c;
  padding: 0 .35em .15em .3em; align-self: flex-end; }
/* Traduction française dans « c: » : comme le corps du texte, en italique, un peu plus petite */
.copier-texte-arabe .copier-fr, .copier-fr { font-family: 'EB Garamond', Georgia, serif; font-style: italic; font-weight: 400; font-size: .56em;
  color: #2a241c; -webkit-text-stroke: 0 !important; text-shadow: none !important;
  direction: ltr; unicode-bidi: isolate; white-space: nowrap; margin: 0 .5em; vertical-align: baseline; }
.copier-case-mot .copier-fr { color: transparent; }
/* Modèle plein à recopier */
.copier-texte-arabe {
  direction: rtl;
  white-space: nowrap;
  flex: 0 0 auto;
  position: relative;
  z-index: 2;
  background: #faf7f0;
  padding: 0 4px;
}

.copier-texte-arabe .copier-mot {
  display: inline-block;
  white-space: nowrap;
  direction: rtl;
}

/* Mot en pointillé (à tracer) — placé à gauche du modèle */
.copier-texte-arabe-pointille {
  flex: 0 0 auto;
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: #faf7f0;
  padding: 0 4px;
}

.copier-mot-pointille {
  font-family: 'KFGQPC Alphabet Dotted', 'Janna LT Bold', 'Traditional Arabic', 'Amiri', serif;
  font-size: 1.85em;
  color: #8a7d68;
  direction: rtl;
  white-space: nowrap;
}

/* ---- Type "pnt:" : mot en KFGQPC répété sur toute la ligne ---- */
.copier-ligne-point {
  position: relative;
  display: flex;
  justify-content: flex-start;
  gap: 24px;
  direction: rtl;
  max-width: 100%;
  width: 100%;
}

.copier-mot-kfg {
  font-family: 'KFGQPC Alphabet Dotted', 'Janna LT Bold', 'Traditional Arabic', 'Amiri', serif;
  font-size: 1.85em;
  line-height: 1.05;
  color: #8a7d68;
  direction: rtl;
  white-space: nowrap;
  flex: 0 0 auto;
}

.copier-mot-kfg.copier-mot-kfg-modele {
  color: #000;
  -webkit-text-stroke: 0.6px #000;
  text-shadow: none;
}

/* ---- Tableau N colonnes (Ncol: / case:) ---- */
.exo.exo-col { border-bottom: none; }
.col-table {
  display: grid;
  margin: 6px 0 6px 26px;
}
.col-cell {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  min-width: 0;
}
.col-trait {
  flex: 1;
  height: 0;
  border-bottom: 1px dotted #6a5d47;
}
.col-mot { flex: 0 0 auto; font-size: 10.5pt; white-space: nowrap; }

/* ---- Type "i:" : consigne seule, mots arabes en grand sur une ligne à part ---- */
.instr-arabe { direction: rtl; text-align: center; margin: 0 0 2px; line-height: 1.35;
  font-family: 'Janna LT Bold', 'Traditional Arabic', 'Amiri', serif; font-size: 17pt; color: #1f1a13; }
.instr-arabe .instr-mot { display: inline-block; margin: 0 .9em; }
@media print { .instr-arabe { font-size: 13.5pt; line-height: 1.3; margin: 0; } }

/* ---- Cadre de note sur 20 (en haut à droite) ---- */
.entete-titre { position: relative; }

.note-sur-20 {
  position: absolute;
  top: 0;
  right: 0;
  width: 74px;
  height: 56px;
  box-sizing: border-box;
}
.note-sur-20-label {
  position: absolute;
  top: 4px;
  left: 8px;
  color: #8a7d68;
}
.note-sur-20-total {
  position: absolute;
  right: 8px;
  bottom: 5px;
  font-size: 14pt;
  color: #2a241c;
}

/* ---- Partie mémorisation ---- */
.zone-memorisation { margin-top: 22px; }
.memo-consigne { text-align:center; font-style:italic; font-size:9.5pt; color:#6a5d47; margin:-8px 0 8px; }
.memo-reserve { text-align:right; font-size:7.5pt; text-transform:uppercase; letter-spacing:1px; color:#8a7d68; margin-bottom:2px; }
.memo-item { display:flex; align-items:baseline; gap:8px; padding:6px 0; border-bottom:0.5px dotted #d6cbb4;
  break-inside:avoid; page-break-inside:avoid; }
.memo-item:last-child { border-bottom:none; }
.memo-texte { flex:1; font-size:10.5pt; line-height:1.5; }
.memo-cases { display:flex; gap:12px; flex-shrink:0; font-size:9pt; color:#4a3f31; white-space:nowrap; }
.memo-choix { display:inline-flex; align-items:center; gap:4px; }

.zone-memo { margin: 20px 0 10px;
  border-top:0.6px solid #c9bda3; border-bottom:0.6px solid #c9bda3;
  break-inside:avoid; page-break-inside:avoid; }
.zone-memo .titre-memo { margin-bottom:8px; text-align:center; }
.zone-memo .titre-memo::before { content:"✦  "; color:#a89a80; margin-right:2px; }
.zone-memo .titre-memo::after { content:"  ✦"; color:#a89a80; margin-left:2px; }
.zone-memo .memo-bloc { margin-bottom:0; }
.zone-memo .memo-liste { list-style:none; padding:0; margin:0; }
.zone-memo .memo-liste li { margin-bottom:4px; padding-left:16px;
  position:relative; line-height:1.55; }
.zone-memo .memo-liste li::before { position:absolute; left:0; }

.pied-page { text-align:center; margin: 18px 0 6px;
  padding-top:8px;
  display:flex; justify-content:center; align-items:center; gap:16px; }
.pied-page .pied-centre { font-style:italic; color:#6a5d47; letter-spacing:0.5px; }
.pied-page .pied-ecrit, .pied-page .imprime-le { font-style:italic; font-size:7.5pt; color:#a89a80; }
/* ============================================================
   ÉDITION PLÉIADE — même style que le site
   ============================================================ */
body, .page { background:#ffffff !important; color:#1a1712; }
body, .page, .exo-texte, .quiz-rep, .tt-phrase-print, .exo-texte-vf,
.memo-texte, .relier-ligne-item, .col-mot, .ordre-grille, .entete-eleve, .note-haut {
  font-family: 'EB Garamond', Garamond, 'Times New Roman', serif !important;
}
body { font-size: 12pt; }

.filet { border-top: 0.6px solid #1a1712; border-bottom: 0.6px solid #1a1712; height: 3px; }

.temps-lecture-haut { font-family:'EB Garamond',serif; font-size:10pt; color:#7a705f; }
.temps-lecture-haut::before { content:""; }

.bandeau-titre .meta-niveau {
  font-family:'Cormorant SC','EB Garamond',serif; font-style:normal;
  text-transform:lowercase; letter-spacing:2px; font-size:11pt; color:#7a705f;
}
.bandeau-titre h1 {
  font-family:'Cormorant SC','EB Garamond',serif !important;
  font-weight:600; font-size:22pt; letter-spacing:3px; text-transform:none; color:#1a1712;
}
.bandeau-titre .meta-droite {
  font-family:'Cormorant SC','EB Garamond',serif; font-style:normal;
  letter-spacing:1.5px; font-size:11pt; color:#2d6a4f;
}
.sous-titre-filets { width:22%; }
.sous-titre-filets::before, .sous-titre-filets::after { border-top:0.6px solid #9a7b3c; }
.sous-titre-filets::after { content:""; }
.sous-titre-filets { position:relative; }
.sous-titre-filets::before { content:""; }

.genre-texte { font-family:'Cormorant SC','EB Garamond',serif; font-size:10.5pt; letter-spacing:3px; color:#9a7b3c; text-transform:lowercase; margin-bottom:2px; }
.numero-texte {
  background:transparent !important; color:#9a7b3c !important;
  font-family:'Cormorant SC','EB Garamond',serif; font-size:15pt; padding:0;
}
.couverture-mini { box-shadow:none; border:0.5px solid #1a1712; }

.vocab-haut {
  border-top:0.6px solid #1a1712; border-bottom:0.6px solid #1a1712; padding:8px 4px 10px;
}
.vocab-haut .titre-memo {
  font-family:'Cormorant SC','EB Garamond',serif; font-size:11pt; font-weight:600;
  text-transform:lowercase; letter-spacing:2px; color:#1a1712;
  text-align:center; border-bottom:none;
}
.vocab-haut .titre-memo::before { content:""; }
.vocab-haut .vocab-liste { column-rule:0.5px solid #d9cfba; }
.vocab-haut .vocab-liste li { font-size:10pt; }

.paragraphe p {
  font-family:'EB Garamond',Garamond,serif !important;
  font-size:13.5pt; line-height:1.55; text-indent:1.5em; text-align:justify;
  margin-bottom:0;
}
.paragraphe.lettrine p:first-child { text-indent:0; }
.paragraphe.lettrine p:first-child::first-letter {
  font-family:'EB Garamond',serif; font-weight:400; font-size:3.5em;
  line-height:0.82; padding:5px 8px 0 0; color:#9a7b3c;
}
.paragraphe p .source-marge, .texte-zone p .source-marge, .source-discrete {
  font-family:'EB Garamond',serif; font-weight:400; color:#7a705f; border-top:none;
}

.print-img { box-shadow:none; }

.zone-exercices .titre-questions,
.zone-memorisation .titre-questions {
  font-family:'Cormorant SC','EB Garamond',serif; font-weight:600; font-size:15pt;
  text-transform:lowercase; letter-spacing:3px; color:#1a1712;
}
.zone-exercices .titre-questions::before,
.zone-memorisation .titre-questions::before {
  content:"❧"; display:block; font-size:14pt; color:#9a7b3c;
  letter-spacing:0; margin-bottom:2px;
}
.zone-exercices .titre-questions-filets,
.zone-memorisation .titre-questions-filets { width:22%; }
.zone-exercices .titre-questions-filets::before,
.zone-exercices .titre-questions-filets::after,
.zone-memorisation .titre-questions-filets::before,
.zone-memorisation .titre-questions-filets::after { border-top:0.6px solid #9a7b3c; }

.exo { border-bottom:0.5px dotted #b9ad94; }
.consigne-exo {
  font-family:'EB Garamond',serif; font-style:italic; font-weight:400;
  text-transform:none; letter-spacing:0; font-size:11pt; color:#5a5244;
}
.consigne-exo::before { content:""; }
.exo-num-inline {
  border:none; color:#9a7b3c; font-family:'Cormorant SC','EB Garamond',serif;
  font-size:12pt; width:auto; min-width:16px;
}
.exo-texte, .quiz-rep, .tt-phrase-print, .exo-texte-vf { font-size:11.5pt; }
.quiz-case { border:0.7px solid #1a1712; background:transparent; }
.ordre-lettre { color:#9a7b3c; }
.open-ligne, .carte-ligne-courte, .note-haut .note-haut-droite .ligne-pointillee { border-bottom-color:#9b8f78; }

.zone-memo {
  background:transparent; border:2.4px double #b9ad94;
  padding:12px 20px;
}
.zone-memo .titre-memo {
  font-family:'Cormorant SC','EB Garamond',serif; font-weight:600; font-size:12pt;
  text-transform:lowercase; letter-spacing:2.5px; color:#1a1712;
}
.zone-memo .titre-memo::before, .zone-memo .titre-memo::after { content:""; }
.zone-memo .memo-liste li { font-size:11.5pt; }
.zone-memo .memo-liste li::before { content:"—"; color:#9a7b3c; font-size:10pt; top:1px; }

.note-sur-20 { border-radius:0; border:0.8px solid #1a1712; background:transparent; }
.note-sur-20-label { font-family:'Cormorant SC','EB Garamond',serif; text-transform:lowercase; letter-spacing:1.5px; font-size:8pt; }
.note-sur-20-total { font-family:'EB Garamond',serif; font-weight:500; }

.pied-page {
  font-family:'EB Garamond',serif; font-style:italic; font-size:8.5pt;
  color:#7a705f; border-top:0.6px solid #1a1712;
}

/* Arabe des exercices : même taille que les mots de « Recopier » (numéros d'exercice inchangés) */
.exo .arabe, .exo [lang="ar"], .memo-item .arabe {
  font-size: 1.3em !important; line-height: 1.2;
}
.exo .exo-num-inline .arabe { font-size: 1.9em !important; }

/* Tableaux Ncol : peuvent se couper entre deux pages, ligne par ligne */
.exo.exo-col { break-inside: auto !important; page-break-inside: auto !important; }
.col-cell { break-inside: avoid; page-break-inside: avoid; }

/* Questions sur 2 colonnes */
.exos-2col {
  column-count: 2;
  column-gap: 24px;
  column-rule: 0.5px dotted #d6cbb4;
  margin-bottom: 12px;
}
.exos-2col .exo { width: 100%;
}
.exos-2col .ordre-cell-texte,
.exos-2col .ordre-cell-pointille { white-space: normal; }
.exos-2col .quiz-reponses,
.exos-2col .open-lignes,
.exos-2col .carte-ligne-courte,
.exos-2col .ordre-grille { margin-left: 22px; }
.exos-2col .carte-ligne-courte { width: 80%; }

/* Tableaux : chaque ligne est un bloc séparé qui peut passer à la page suivante */
.col-table-lignes { display: block; margin: 6px 0 6px 26px; }
.col-ligne { display: flex; break-inside: avoid; page-break-inside: avoid; }
.col-ligne .col-cell { flex: 1 1 0; min-width: 0; }
/* Dans une demi-colonne : le tableau garde son nombre de colonnes, en plus serré */
.exos-2col .col-table-lignes { margin-left: 22px; }
.exos-2col .col-cell { padding: 2px 4px !important; }
.exos-2col .col-mot { font-size: 10pt; }
.exos-2col .copier-ligne-inline { gap: 4px; }
.exos-2col .copier-fleche-apres svg { width: 26px; }
.exo.exo-col .exo-ligne { break-after: avoid; page-break-after: avoid; }

/* Questions justifiées */
.exo-texte, .tt-phrase-print, .exo-texte-vf, .quiz-rep, .memo-texte,
.ordre-cell-texte, .relier-ligne-item span {
  text-align: justify;
  hyphens: auto;
}

/* En-tête : appréciation sur 2 lignes, à la hauteur du cadre de note */
.note-haut-bloc { display:flex; align-items:stretch; gap:16px; margin:2px 0 8px; }
.appreciation-bloc { flex:1; height:56px; display:flex; flex-direction:column; justify-content:space-around; font-size:10.5pt; }
.appreciation-ligne { display:flex; align-items:baseline; gap:6px; }
.appreciation-ligne .ligne-pointillee { flex:1; border-bottom:0.6px dotted #9b8f78; height:14px; }
.note-haut-bloc .note-sur-20 { position:relative; top:auto; right:auto; flex-shrink:0; }
.entete-titre.avec-note { padding-right: 0; }

/* Points par question */
.exo-ligne .exo-pts, .memo-pts {
  order: 99; margin-left: auto; padding-left: 8px;
  font-style: italic; font-size: 9pt; color: #7a705f; white-space: nowrap;
}
.memo-consigne .memo-pts { margin-left: 4px; }

/* Préparation orale : lettres espacées */
.zone-memorisation .titre-questions { letter-spacing: 6px; }

/* Niveau et thème sur la même ligne */
.bandeau-titre .meta-niveau .meta-theme { color:#2d6a4f; }
.bandeau-titre .meta-niveau .meta-sep { color:#9a7b3c; margin:0 4px; }

/* Relier : plus serré, mêmes espacements à gauche et à droite */
.relier-lignes-grid { align-items:center !important; }
.relier-col-lignes { gap:2px !important; justify-content:flex-start !important; }
.relier-ligne-item { padding:0 !important; min-height:0 !important; line-height:1.35; }

/* Tableaux : lignes plus serrées */
.col-cell { min-height:28px !important; padding:2px 10px 2px 8px !important; }
.col-trait { margin-bottom:4px !important; }

/* Deux colonnes : une longue question peut continuer dans la colonne de droite */
.exos-2col .exo {
  display:block !important;
  break-inside:auto !important; page-break-inside:auto !important;
}
.exos-2col .exo-ligne,
.exos-2col .quiz-rep,
.exos-2col .open-ligne,
.exos-2col .ordre-cell-texte { break-inside:avoid; page-break-inside:avoid; }
.exos-2col .consigne-exo,
.exos-2col .exo-ligne { break-after:avoid; page-break-after:avoid; }

/* Deux colonnes : découpage plus fin pour mieux remplir la colonne de gauche */
.exos-2col, .exos-2col * { orphans: 1; widows: 1; }
.exos-2col .exo-ligne { break-after: auto !important; page-break-after: auto !important; }
.exos-2col .exo:last-child { margin-bottom: 0; padding-bottom: 0; }
.col-cell .col-mot:first-child { margin-right: 4px; }

/* Deux colonnes remplies de gauche à droite */
.exos-2col-flex { display:flex; gap:0; margin-bottom:12px; align-items:flex-start; }
.exos-2col-flex .col-gauche { flex:1 1 0; min-width:0; padding-right:12px; border-right:0.5px dotted #d6cbb4; }
.exos-2col-flex .col-droite { flex:1 1 0; min-width:0; padding-left:12px; }
.exos-2col-flex .exo { break-inside:avoid; page-break-inside:avoid; }
.exos-2col-flex .ordre-cell-texte, .exos-2col-flex .ordre-cell-pointille { white-space:normal; }
.exos-2col-flex .quiz-reponses, .exos-2col-flex .open-lignes,
.exos-2col-flex .carte-ligne-courte, .exos-2col-flex .ordre-grille { margin-left:22px; }
.exos-2col-flex .carte-ligne-courte { width:80%; }

/* Pointillé : le modèle reste à droite, les copies remplissent la ligne
   vers la gauche et s'arrêtent dès qu'elle est pleine (sans couper de mot) */
.exo.exo-point .exo-texte { min-width: 0; overflow: hidden; }
.copier-ligne-point {
  flex-wrap: wrap !important; min-height: 0 !important;
  row-gap: 60px; column-gap: 24px;
  align-content: flex-start; align-items: flex-start !important;
  overflow: hidden !important;
}

/* Pointillé : ligne plus haute pour ne pas couper les lettres basses (أخ, ج, ي…) */
.copier-ligne-point { height: 2.9em !important; padding-top: 0.15em; box-sizing: border-box; }
.copier-ligne-point .copier-mot-kfg { line-height: 1.45 !important; }

/* Recopier : le modèle utilise la même police pointillée et la même taille que la copie */
.copier-texte-arabe {
  font-family: 'KFGQPC Alphabet Dotted', 'Janna LT Bold', 'Traditional Arabic', serif !important;
  font-size: 1.3em !important;
  line-height: 1.3 !important;
  color: #000 !important;
  -webkit-text-stroke: 0.6px #000;
  text-shadow: none;
}
.copier-mot-pointille { line-height: 1.3 !important; }
.copier-ligne-inline { min-height: 44px !important; padding-bottom: 10px !important; }

.copier-fleche-apres, .copier-texte-arabe, .copier-texte-arabe-pointille { background: #ffffff !important; }

/* Bas de feuille : commentaire sur une ligne + total */
.note-bas {
  display: flex; align-items: baseline; gap: 20px;
  margin-top: 18px; padding-top: 10px;
  border-top: 0.5px solid #d9cfba;
  font-size: 11pt; break-inside: avoid; page-break-inside: avoid;
}
.note-bas-commentaire { flex: 1; display: flex; align-items: baseline; gap: 6px; }
.note-bas-commentaire .ligne-pointillee { flex: 1; border-bottom: 0.6px dotted #9b8f78; height: 14px; }
.note-bas-total { white-space: nowrap; }
.note-bas strong { font-weight: 600; }

/* Relier dans une demi-colonne */
.exos-2col-flex .relier-zone-lignes { margin-left: 22px; }
.exos-2col-flex .relier-lignes-grid { gap: 24px; }
.exos-2col-flex .relier-ligne-item { font-size: 10.5pt; }

/* Vocabulaire sans cadre */
.vocab-haut { border: none !important; box-shadow: none !important; background: transparent !important; padding-left: 0 !important; padding-right: 0 !important; }

/* Énoncé d'exercice (exercice:) — sobre, façon manuel, sans trait sur le côté */
.enonce-exo { margin: 16px 0 10px; break-inside: avoid; page-break-inside: avoid; break-after: avoid; page-break-after: avoid; }
.enonce-titre { font-family:'Cormorant SC','EB Garamond',serif; font-weight:600; font-size:12.5pt;
  letter-spacing:2.5px; text-transform:lowercase; text-align:center; color:#1a1712;
  border:none; padding:0; margin-bottom:6px; }
.enonce-texte { padding:0; border:none; font-size:12pt; line-height:1.65; text-align:justify; text-indent:1.5em; hyphens:auto; }
.enonce-texte.rtl { direction:rtl; text-align:center; text-indent:0; border:none; }
.enonce-texte .arabe { font-size:1.9em; }
.enonce-source { text-align:right; font-style:italic; font-size:9.5pt; color:#7a705f; margin-top:3px; }

/* QCM : réponses côte à côte ; une réponse qui ne tient plus passe à la ligne, entière */
.quiz-reponses {
  display: flex; flex-wrap: wrap;
  column-gap: 22px; row-gap: 3px;
  align-items: baseline;
}
.quiz-reponses .quiz-rep {
  display: inline-flex !important; align-items: baseline;
  margin-bottom: 0 !important; padding: 0 !important;
  text-align: left !important; max-width: 100%;
}
.quiz-reponses .quiz-case { flex-shrink: 0; transform: translateY(1px); }

/* Titres dans le texte : « # Titre », « ## Sous-titre » */
.titre-texte { font-family: 'Cormorant SC', 'EB Garamond', Georgia, serif; color: #2d6a4f; text-align: left; break-after: avoid; page-break-after: avoid; }
.titre-texte-1 { font-size: 1.35em; font-weight: 600; margin: 0.9em 0 0.3em; }
.titre-texte-2 { font-family: 'EB Garamond', Georgia, serif; font-style: italic; font-size: 1.12em; color: #ec8fb2; margin: 0.7em 0 0.2em; }

/* Image pleine largeur : img:nom:plein */
.print-img-plein { width: 100% !important; max-width: 100% !important; float: none !important; margin: 12px 0 !important; }

.enonce-description { font-style: italic; font-size: 11.5pt; color: #3b352b; text-align: justify; margin-bottom: 6px; }
.enonce-texte + .enonce-texte { margin-top: 6px; }

/* Vocabulaire sur 3 colonnes */
.vocab-haut .vocab-liste { column-count: 3 !important; column-gap: 12px; }

/* Texte en colonnes : commande colonne:2 dans le fichier */
.texte-colonnes { column-gap: 22px; column-rule: 0.5px solid #d9cfba; column-fill: balance; }
.texte-colonnes .paragraphe p { hyphens: auto; }
.texte-colonnes .print-img { max-width: 100% !important; }
.texte-colonnes .print-img-petit { max-width: 35% !important; }
.texte-colonnes .print-img-moyen { max-width: 50% !important; }
.texte-colonnes .print-img-grand { max-width: 75% !important; }
.texte-colonnes .print-img-plein { max-width: 100% !important; width: 100% !important; }
.texte-colonnes .paragraphe p .source-marge { max-width: 40%; }

/* Taille par défaut : entre normal et serré */
.page .entete-eleve { margin-bottom: 3px !important; padding: 3px 0 2px !important; }
.page .bandeau-titre { padding: 4px 0 3px !important; margin-bottom: 4px !important; }
.page .bandeau-titre h1 { font-size: 20.5pt !important; }
.page .vocab-haut { margin: 7px 0 6px !important; padding-top: 6px !important; padding-bottom: 7px !important; }
.page .vocab-haut .vocab-liste li { font-size: 9.8pt !important; margin-bottom: 2px !important; line-height: 1.35 !important; }
.page .texte-zone { margin-top: 22px !important; margin-bottom: 7px !important; }
.page .paragraphe { margin-bottom: 6px !important; }
.page .paragraphe p { font-size: 12.8pt !important; line-height: 1.45 !important; text-indent: 1.35em !important; margin-bottom: 0 !important; }
.page .paragraphe.lettrine p:first-child { text-indent: 0 !important; }
.page .paragraphe.lettrine p:first-child::first-letter { font-size: 3.25em !important; padding: 4px 7px 0 0 !important; }
.page .texte-colonnes { column-gap: 19px !important; }
.page .texte-colonnes .paragraphe p { font-size: 12.4pt !important; line-height: 1.44 !important; text-indent: 1.25em !important; }
.page .zone-exercices { margin-top: 16px !important; }
.page .zone-exercices .titre-questions-filets { margin-bottom: 13px !important; }
.page .enonce-exo { margin: 12px 0 8px !important; }
.page .enonce-texte { font-size: 11.5pt !important; line-height: 1.52 !important; }
.page .enonce-description { font-size: 11.3pt !important; line-height: 1.5 !important; }
.page .exo { margin-bottom: 10px !important; padding-bottom: 7px !important; }
.page .consigne-exo { font-size: 10.5pt !important; margin-bottom: 3px !important; }
.page .exo-ligne { margin-top: 2px !important; gap: 7px !important; }
.page .exo-texte, .page .quiz-rep, .page .tt-phrase-print,
.page .exo-texte-vf, .page .memo-texte, .page .relier-ligne-item,
.page .ordre-grille, .page .col-mot { font-size: 11pt !important; line-height: 1.42 !important; }
.page .quiz-reponses { margin-top: 3px !important; row-gap: 2px !important; }
.page .open-ligne { height: 21px !important; margin-bottom: 12px !important; }
.page .carte-ligne-courte { height: 14px !important; margin-top: 3px !important; }
.page .col-cell { min-height: 26px !important; }
.page .exos-2col-flex { margin-bottom: 9px !important; }
.page .zone-memo { margin: 15px 0 8px !important; padding: 10px 17px !important; }
.page .zone-memorisation { margin-top: 16px !important; }
.page .memo-item { padding: 4.5px 0 !important; }
.page .note-bas { margin-top: 14px !important; padding-top: 8px !important; }
.page .pied-page { margin: 13px 0 5px !important; padding-top: 6px !important; }
.page .sous-titre-exo { margin: 5px 0 3px !important; font-size: 11.5pt !important; }

/* Lecture dense : commande texte:serré — toute la feuille (texte + exercices) */
.page-serree .entete-eleve { margin-bottom: 2px; padding: 2px 0; }
.page-serree .bandeau-titre { padding: 2px 0; margin-bottom: 2px; }
.page-serree .bandeau-titre h1 { font-size: 19pt !important; }
.page-serree .vocab-haut { margin: 4px 0 4px !important; padding-top: 4px !important; padding-bottom: 4px !important; }
.page-serree .vocab-haut .vocab-liste li { font-size: 9.5pt !important; margin-bottom: 1px !important; line-height: 1.3 !important; }
.page-serree .texte-zone { margin-top: 12px !important; margin-bottom: 4px !important; }
.page-serree .paragraphe { margin-bottom: 3px !important; }
.page-serree .paragraphe p { font-size: 12pt !important; line-height: 1.36 !important; text-indent: 1.2em !important; margin-bottom: 0 !important; }
.page-serree .paragraphe.lettrine p:first-child { text-indent: 0 !important; }
.page-serree .paragraphe.lettrine p:first-child::first-letter { font-size: 3em !important; padding: 3px 6px 0 0 !important; }
.page-serree .texte-colonnes { column-gap: 16px !important; }
.page-serree .texte-colonnes .paragraphe p { font-size: 11.3pt !important; line-height: 1.32 !important; text-indent: 1em !important; }
/* exercices */
.page-serree .zone-exercices { margin-top: 10px !important; }
.page-serree .zone-exercices .titre-questions-filets { margin-bottom: 8px !important; }
.page-serree .enonce-exo { margin: 8px 0 6px !important; }
.page-serree .enonce-texte, .page-serree .enonce-description { font-size: 11pt !important; line-height: 1.4 !important; }
.page-serree .exo { margin-bottom: 5px !important; padding-bottom: 4px !important; }
.page-serree .consigne-exo { font-size: 10pt !important; margin-bottom: 2px !important; }
.page-serree .exo-ligne { margin-top: 1px !important; gap: 6px !important; }
.page-serree .exo-texte, .page-serree .quiz-rep, .page-serree .tt-phrase-print,
.page-serree .exo-texte-vf, .page-serree .memo-texte, .page-serree .relier-ligne-item,
.page-serree .ordre-grille, .page-serree .col-mot { font-size: 10.5pt !important; line-height: 1.32 !important; }
.page-serree .quiz-reponses { margin-top: 2px !important; row-gap: 1px !important; }
.page-serree .open-ligne { height: 18px !important; margin-bottom: 8px !important; }
.page-serree .carte-ligne-courte { height: 12px !important; margin-top: 2px !important; }
.page-serree .col-cell { min-height: 24px !important; }
.page-serree .exos-2col-flex { margin-bottom: 6px !important; }
.page-serree .zone-memo { margin: 10px 0 6px !important; padding: 8px 14px !important; }
.page-serree .zone-memorisation { margin-top: 10px !important; }
.page-serree .memo-item { padding: 3px 0 !important; }
.page-serree .note-bas { margin-top: 10px !important; padding-top: 6px !important; }
.page-serree .pied-page { margin: 8px 0 4px !important; padding-top: 4px !important; }
/* Mots-clés à droite du titre, à partir de la ligne du numéro (hauteur : place naturelle dans .titre-et-tags ; droite : bord de l'en-tête) */
.entete-titre.avec-tags { position:relative; font-size:13pt; }
.avec-tags .bandeau-titre { margin-left:var(--cote-tags); margin-right:var(--cote-tags); }
.avec-tags .titre-et-tags { width:100%; text-align:center; }
.avec-tags .tags-titre { position:absolute; right:0; text-align:right; }
html body .page .tags-titre span { display:block; font:italic 800 13pt/17pt 'EB Garamond',serif !important; color:#d6cebe !important; -webkit-text-stroke:0.5px #d6cebe; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.avec-tags .sous-titre-filets { min-width:44mm; }
/* Sous-titre d'exercice : ligne "/..." dans le fichier */
.sous-titre-exo {
  font-family:'Cormorant SC','EB Garamond',serif; font-weight:600; font-size:12pt;
  letter-spacing:1.5px; color:#1a1712; margin:6px 0 4px; padding-bottom:2px;
  border-bottom:0.5px solid #d9cfba; break-after:avoid; page-break-after:avoid;
}
.page-serree .sous-titre-exo { margin:3px 0 2px; font-size:11pt; }

/* Deux colonnes qui se remplissent page par page */
.exos-2col-pages { column-count: 2; column-gap: 24px; column-fill: balance; column-rule: 0.5px dotted #d6cbb4; }
.exos-2col-pages .exo { break-inside: avoid !important; page-break-inside: avoid !important; display: block !important; }
.exos-2col-pages .ordre-cell-texte, .exos-2col-pages .ordre-cell-pointille { white-space: normal; }
.exos-2col-pages .relier-zone-lignes { margin-left: 22px; }
.exos-2col-pages .relier-lignes-grid { gap: 24px; }
/* Tableaux Ncol:/case: (même 1 case par ligne) : se coupent ligne par ligne, aussi en deux colonnes */
.exo.exo-col, .exos-2col .exo.exo-col, .exos-2col-pages .exo.exo-col {
  break-inside: auto !important; page-break-inside: auto !important; display: block !important;
}
.exo.exo-col .col-table-lignes, .exo.exo-col .col-ligne + .col-ligne { break-before: auto; }
/* Remettre dans l'ordre : peut se couper entre deux pages/colonnes (ligne par ligne) */
.exo.exo-ordre, .exos-2col .exo.exo-ordre, .exos-2col-pages .exo.exo-ordre {
  break-inside: auto !important; page-break-inside: auto !important;
}
.exo.exo-ordre .exo-ligne { break-after: avoid; page-break-after: avoid; }
.ordre-cell-texte, .ordre-cell-pointille { break-inside: avoid; page-break-inside: avoid; }
</style>
</head>
<body>
<div class="page${texteSerre ? ' page-serree' : ''}">

<div class="entete-eleve">
  <div class="ligne-eleve">
    <span><strong>Classe :</strong> ..........</span>
    <span><strong>Nom et prénom :</strong> .............................</span>
    <span><strong>Fait le :</strong>  ..... / ..... / ........</span>
    <span><strong>Ma feuille n° :</strong> .....</span>
  </div>
</div>

${noteHtml}

${afficherTexte ? `
<div class="entete-titre${afficherNote ? ' avec-note' : ''}${tagsTitre.length ? ' avec-tags' : ''}"${tagsTitre.length ? ' style="--cote-tags:' + coteTags + '"' : ''}>
${noteSur20Html}
<div class="temps-lecture-haut">Temps d'application estimé : ${tempsLecture}</div>

<div class="bandeau-titre">
  <div class="ligne-titre">
    ${couvertureHtml}
    <div class="bloc-titre-centre">
      <div class="meta-niveau">${texte.categorie ? '<span class="meta-theme">' + texte.categorie + '</span> <span class="meta-sep">·</span> ' : ''}Niveau ${texte.niveau || 0}</div>
      ${texte.genre === 'rappel' ? '<div class="genre-texte">Rappel</div>' : ''}
      ${tagsTitre.length ? '<div class="titre-et-tags" style="min-height:' + tagsTitre.length * 17 + 'pt"><div class="tags-titre">' + tagsTitre.map(function(x) { return '<span>#' + x.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>'; }).join('') + '</div>' : ''}
      ${numeroHtml}
      <h1>${titreAffiche || 'Lecture'}</h1>
      ${titreAr ? '<div class="titre-arabe">' + titreAr + '</div>' : ''}
      <div class="sous-titre-filets"></div>
      ${tagsTitre.length ? '</div>' : ''}
    </div>
  </div>
</div>
</div>

${vocabClean.length > 0 ? '<div class="vocab-haut"><div class="titre-memo">Vocabulaire</div><ul class="vocab-liste">' + vocabClean.map(function(m) {
  var idxColon = m.indexOf(':');
  var idxEgal = m.indexOf('=');
  var sep = -1;
  if (idxColon !== -1 && idxEgal !== -1) sep = Math.min(idxColon, idxEgal);
  else if (idxColon !== -1) sep = idxColon;
  else if (idxEgal !== -1) sep = idxEgal;
  if (sep !== -1) {
    var mot = majPremiereLettre(m.substring(0, sep).trim());
    var def = m.substring(sep + 1).trim();
    return '<li><span class="vocab-mot">' + appliquerGrasItalique(mot) + '</span> : <span class="vocab-def">' + appliquerGrasItalique(def) + '</span></li>';
  }
  return '<li><span class="vocab-mot">' + appliquerGrasItalique(majPremiereLettre(m)) + '</span></li>';
}).join('') + '</ul></div>' : ''}
` : ''}

<div class="corps-contenu">
  <div class="texte-zone${nbColonnesTexte > 1 ? ' texte-colonnes' : ''}${texteSerre ? ' texte-serre' : ''}"${nbColonnesTexte > 1 ? ' style="column-count:' + nbColonnesTexte + '"' : ''}>
`;

  var exoNum = 0;
  var zoneExercicesOuverte = false;
  var premierParagraphe = true;

  // La zone "Exercices" s'ouvre au premier exercice. Les paragraphes
  // qui suivent restent ensuite à leur place, dans l'ordre du fichier.
  function ouvrirZoneExercices() {
    if (!zoneExercicesOuverte) {
      printHtml += '</div>';
      printHtml += '<div class="zone-exercices">';
      // Leçon sans texte : pas de titre « Exercices », ça se devine
      var aDuTexte = blocsOrdonnes.some(function(b) {
        if (b.type !== 'paragraphe') return false;
        return String(b.data).split('\n').some(function(l) { return l.trim() && !/^img:/i.test(l.trim()); });
      });
      if (aDuTexte) {
        printHtml += '<div class="titre-questions">' + titreZoneExercices + '</div>';
        printHtml += '<div class="titre-questions-filets"></div>';
      }
      zoneExercicesOuverte = true;
    }
  }

  function typeLogique(t) {
    if (t === 'carte' || t === 'qcourt') return 'open';
    return t;
  }

  var consignesBase = {
    quiz:   { sing: 'Cochez la bonne réponse :',  plur: 'Cochez la bonne réponse :' },
    open:   { sing: 'Répondez à la question :',   plur: 'Répondez aux questions :' },
    tt:     { sing: 'Complétez la phrase :',      plur: 'Complétez les phrases :' },
    vf:     { sing: 'Cochez Vrai ou Faux :',      plur: 'Cochez Vrai ou Faux :' },
    ordre:  { sing: 'Remettez dans l\'ordre :',   plur: 'Remettez dans l\'ordre :' },
    relier: { sing: 'Reliez les éléments :',      plur: 'Reliez les éléments :' },
    copier: { sing: 'Recopiez :',                 plur: 'Recopiez :' },
    point:  { sing: 'Tracez le mot en pointillé :', plur: 'Tracez les mots en pointillé :' },
    col:    { sing: 'Recopiez dans le tableau :',   plur: 'Recopiez dans les tableaux :' }
  };

  // Consignes : regroupées uniquement pour des blocs de même type CONSÉCUTIFS
  var iGroupe = 0;
  while (iGroupe < blocsOrdonnes.length) {
    var blocCourant = blocsOrdonnes[iGroupe];
    var typeCourant = typeLogique(blocCourant.type);
    if (typeCourant === 'paragraphe') { iGroupe++; continue; }

    var nbConsecutifs = 0;
    var jGroupe = iGroupe;
    while (jGroupe < blocsOrdonnes.length && typeLogique(blocsOrdonnes[jGroupe].type) === typeCourant && (jGroupe === iGroupe || !blocsOrdonnes[jGroupe]._enonce)) {
      nbConsecutifs += (typeCourant === 'vf') ? blocsOrdonnes[jGroupe].data.length : 1;
      jGroupe++;
    }
    var base = consignesBase[typeCourant];
    if (base) {
      var consigneFinale = (nbConsecutifs > 1) ? base.plur : base.sing;
      if (typeCourant === 'quiz') {
        for (var qm = iGroupe; qm < jGroupe; qm++) {
          if (blocsOrdonnes[qm].data && blocsOrdonnes[qm].data.nbVrai > 1) {
            consigneFinale = 'Cochez la ou les bonnes réponses :';
            break;
          }
        }
      }
      blocCourant._consigne = consigneFinale;
      for (var kGroupe = iGroupe + 1; kGroupe < jGroupe; kGroupe++) blocsOrdonnes[kGroupe]._consigne = '';
    }
    iGroupe = jGroupe;
  }

  function afficherConsigne(bloc) {
    if (bloc._sousTitres) {
      bloc._sousTitres.forEach(function(st) {
        printHtml += '<div class="sous-titre-exo">' + rendreQuestion(embellirFormulesReligieuses(st), imagesTheme) + '</div>';
      });
      bloc._sousTitres = null;
    }
    if (bloc._consigne) printHtml += '<div class="consigne-exo">' + bloc._consigne + '</div>';
  }

  // Questions sur 2 colonnes (sauf écriture, tableaux, relier)
  var TYPES_2COL = { quiz: 1, vf: 1, tt: 1, qcourt: 1, carte: 1, ordre: 1, open: 1, relier: 1 };
  // Texte en colonnes (colonne:2…) : TOUS les types de question restent dans les deux colonnes
  if (nbColonnesTexte > 1) ['instr', 'copier', 'point', 'col'].forEach(function(t) { TYPES_2COL[t] = 1; });
  // colonne-exo:1 → tous les exercices sur une seule colonne ; colonne-exo:2 → tous sur deux colonnes
  if (colonnesExo === 1) TYPES_2COL = {};
  if (colonnesExo === 2) ['instr', 'copier', 'point', 'col'].forEach(function(t) { TYPES_2COL[t] = 1; });
  // Une question seule entre deux exercices sur une colonne reste sur une colonne
  (function marquerGroupes2col() {
    var i = 0;
    while (i < blocsOrdonnes.length) {
      if (!TYPES_2COL[blocsOrdonnes[i].type]) { i++; continue; }
      var j = i, nbQ = 0;
      while (j < blocsOrdonnes.length && TYPES_2COL[blocsOrdonnes[j].type] && (j === i || !blocsOrdonnes[j]._enonce)) {
        nbQ += (blocsOrdonnes[j].type === 'vf') ? blocsOrdonnes[j].data.length : 1;
        j++;
      }
      for (var k = i; k < j; k++) blocsOrdonnes[k]._col2 = (nbQ >= 2);
      i = j;
    }
  })();
  var col2Ouverte = false;
  // Deux colonnes : la gauche se remplit d'abord, l'espace libre reste à droite
  var col2Debut = 0;
  var col2Morceaux = [];
  function ouvrir2col() {
    if (!col2Ouverte) { col2Debut = printHtml.length; col2Morceaux = []; col2Ouverte = true; }
  }
  function estimerHauteur(h) {
    var texte = h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    var lignes = 1.6 + Math.ceil(texte.length / 48);
    lignes += (h.match(/class="quiz-rep"/g) || []).length * 0.4;
    lignes += (h.match(/class="open-ligne"/g) || []).length * 1.6;
    lignes += (h.match(/class="carte-ligne-courte"/g) || []).length * 1;
    lignes += (h.match(/class="ordre-cell-texte"/g) || []).length * 0.4;
    if (h.indexOf('consigne-exo') !== -1) lignes += 1;
    return lignes;
  }
  function fermer2col() {
    if (!col2Ouverte) return;
    col2Ouverte = false;
    var bornes = col2Morceaux.concat([printHtml.length]);
    var morceaux = [];
    for (var b = 0; b < bornes.length - 1; b++) {
      var h = printHtml.substring(bornes[b], bornes[b + 1]);
      if (h.trim()) morceaux.push(h);
    }
    printHtml = printHtml.substring(0, col2Debut);
    if (morceaux.length < 2) { printHtml += morceaux.join(''); return; }
    var hauteurs = morceaux.map(estimerHauteur);
    var total = hauteurs.reduce(function(a, c) { return a + c; }, 0);
    var cumul = 0, coupe = morceaux.length;
    for (var m = 0; m < morceaux.length; m++) {
      cumul += hauteurs[m];
      if (cumul >= total / 2) { coupe = m + 1; break; }
    }
    if (coupe >= morceaux.length) coupe = morceaux.length - 1;
    // Vraies colonnes : page 1 (gauche puis droite), puis page 2, etc.
    printHtml += '<div class="exos-2col exos-2col-pages">' + morceaux.join('') + '</div>';
  }

  // Énoncés : la numérotation des questions repart à 1 à chaque exercice
  var debutsExo = [];
  function afficherEnonce(bloc) {
    var en = bloc._enonce;
    // Source écrite à la fin de l'énoncé : "... [Tirmidhi, hadith 2391]"
    var mSrc = (en.texte || '').match(/\s*\[([^\]]+)\]\.?\s*$/);
    if (mSrc && !en.source) { en.source = mSrc[1].trim(); en.texte = en.texte.replace(mSrc[0], '').trim(); }
    fermer2col();
    ouvrirZoneExercices();
    debutsExo.push(exoNum + 1);
    var rtl = (en.texte && !/[A-Za-zÀ-ÿ]/.test(en.texte)) ? ' rtl' : '';
    printHtml += '<div class="enonce-exo"><div class="enonce-titre">Exercice ' + en.num + '</div>';
    if (en.texte) printHtml += rendreEnonce(en.texte, function(t) { return rendreQuestion(embellirFormulesReligieuses(t), imagesTheme); });
    if (en.source) printHtml += '<div class="enonce-source">' + en.source + '</div>';
    printHtml += '</div>';
  }

  blocsOrdonnes.forEach(function(bloc) {

    if (bloc._enonce) afficherEnonce(bloc);

    if (bloc.type === 'paragraphe') {
      fermer2col();
    } else {
      ouvrirZoneExercices();
      if (TYPES_2COL[bloc.type] && bloc._col2) { ouvrir2col(); col2Morceaux.push(printHtml.length); }
      else fermer2col();
    }

    if (bloc.type === 'instr') {
      ouvrirZoneExercices();
      exoNum++;
      printHtml += '<div class="exo exo-instr">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne"><span class="exo-num-inline">' + exoNum + '</span>';
      printHtml += '<span class="exo-texte">' + bloc.data.consigne + '</span></div>';
      if (bloc.data.mots.length) {
        printHtml += '<div class="instr-arabe">' + bloc.data.mots.map(function(m) { return '<span class="instr-mot">' + m + '</span>'; }).join('') + '</div>';
      }
      printHtml += '</div>';
      return;
    }

    if (bloc.type === 'redac') {
      ouvrirZoneExercices();
      exoNum++;
      printHtml += '<div class="exo exo-redac">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne"><span class="exo-num-inline">' + exoNum + '</span>';
      printHtml += '<span class="exo-texte">' + bloc.data.consigne + '</span></div>';
      printHtml += '<div class="open-lignes redac-lignes">';
      for (var rl = 0; rl < bloc.data.lignes; rl++) printHtml += '<div class="open-ligne"></div>';
      printHtml += '</div></div>';
      return;
    }

    if (bloc.type === 'qcourt') {
      ouvrirZoneExercices();
      exoNum++;
      printHtml += '<div class="exo">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne">';
      printHtml += '<span class="exo-num-inline">' + exoNum + '</span>';
      printHtml += '<span class="exo-texte">' + bloc.data + '</span>';
      printHtml += '</div>';
      printHtml += '<div class="carte-ligne-courte"></div>';
      printHtml += '</div>';
      return;
    }

    if (bloc.type === 'col') {
      ouvrirZoneExercices();
      exoNum++;
      var colD = bloc.data;
      printHtml += '<div class="exo exo-col">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne"><span class="exo-num-inline">' + exoNum + '</span>';
      if (colD.consigne) printHtml += '<span class="exo-texte">' + colD.consigne + '</span>';
      printHtml += '</div>';
      printHtml += '<div class="col-table-lignes">';
      for (var ci = 0; ci < colD.cases.length; ci += colD.nb) {
        printHtml += '<div class="col-ligne">';
        for (var cj = 0; cj < colD.nb; cj++) {
          var cTxt = colD.cases[ci + cj];
          if (cTxt !== undefined) {
            if (/[\u0600-\u06FF]/.test(cTxt)) {
              printHtml += '<div class="col-cell"><span class="col-trait"></span><span class="col-mot">' + cTxt + '</span></div>';
            } else {
              printHtml += '<div class="col-cell"><span class="col-mot">' + cTxt + '</span><span class="col-trait"></span></div>';
            }
          } else {
            printHtml += '<div class="col-cell col-cell-vide"></div>';
          }
        }
        printHtml += '</div>';
      }
      printHtml += '</div></div>';
      return;
    }

    if (bloc.type === 'copier') {
      ouvrirZoneExercices();
      exoNum++;
      var mots = bloc.data.mots;
      var motComplet = mots.join(' ');
      var motArabe = motComplet.split(/\s+/).filter(function(m) { return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(m) || !/[A-Za-zÀ-ÿ]/.test(m); }).join(' ') || motComplet;
      // Partie française : la case laisse aussi sa place, pour la recopier
      var motFr = motComplet.split(/\s+/).filter(function(m) { return !/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(m) && /[A-Za-zÀ-ÿ]/.test(m); }).join(' ');
      printHtml += '<div class="exo exo-copier">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne exo-ligne-ar">';
      printHtml += '<span class="exo-num-inline">' + chiffresArabes(exoNum) + '</span>';
      printHtml += '<span class="exo-texte" style="flex:1;">';
      printHtml += '<div class="bloc-copier-inline">';
      printHtml += '  <div class="copier-ligne-inline">';
      // Cases numérotées à gauche de la flèche : 1 [place du mot] 2 [place du mot]… autant qu'il en tient
      printHtml += '    <span class="copier-cases">';
      for (var cc = 1; cc <= 16; cc++) {
        printHtml += '<span class="copier-case"><span class="copier-case-num">' + chiffresArabes(cc) + '</span><span class="copier-case-mot">' + (motFr ? '<span class="copier-fr">' + motFr + '</span>' : '') + motArabe + motArabe + '</span></span>';   // mot deux fois (transparent) : case deux fois plus longue
      }
      printHtml += '    </span>';
      printHtml += '    <span class="copier-fleche-apres">';
      printHtml += '      <svg viewBox="0 0 38 18" xmlns="http://www.w3.org/2000/svg">';
      printHtml += '        <path d="M 35 9 L 4 9 M 11 3 L 4 9 L 11 15" fill="none" stroke="#2a241c" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>';
      printHtml += '      </svg>';
      printHtml += '    </span>';
      printHtml += '    <span class="copier-texte-arabe">';
      // Mots français (traduction) : regroupés, en italique, police du texte, plus petits
      var RE_AR_C = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
      var groupeFr = [];
      var viderFr = function() { if (groupeFr.length) { printHtml += '<span class="copier-fr">' + groupeFr.join(' ') + '</span> '; groupeFr = []; } };
      for (var cm = 0; cm < mots.length; cm++) {
        var morceaux = mots[cm].split(/\s+/), arabe = [];
        for (var mk = 0; mk < morceaux.length; mk++) {
          if (!RE_AR_C.test(morceaux[mk]) && /[A-Za-zÀ-ÿ]/.test(morceaux[mk])) {
            if (arabe.length) { viderFr(); printHtml += '<span class="copier-mot">' + arabe.join(' ') + '</span> '; arabe = []; }
            groupeFr.push(morceaux[mk]);
          } else arabe.push(morceaux[mk]);
        }
        if (arabe.length) { viderFr(); printHtml += '<span class="copier-mot">' + arabe.join(' ') + '</span>' + (cm < mots.length - 1 ? ' ' : ''); }
      }
      viderFr();
      printHtml += '    </span>';
      printHtml += '  </div>';
      printHtml += '</div>';
      printHtml += '</span>';
      printHtml += '</div>';
      printHtml += '</div>';
      return;
    }

    if (bloc.type === 'point') {
      ouvrirZoneExercices();
      exoNum++;
      var motP = bloc.data.mot;
      var nbRep = 40; // la ligne s'arrête toute seule quand elle est pleine
      printHtml += '<div class="exo exo-point">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne exo-ligne-ar">';
      printHtml += '<span class="exo-num-inline">' + chiffresArabes(exoNum) + '</span>';
      printHtml += '<span class="exo-texte" style="flex:1;">';
      printHtml += '<div class="copier-ligne-point">';
      for (var rp = 0; rp < nbRep; rp++) {
        var classe = (rp === 0) ? 'copier-mot-kfg copier-mot-kfg-modele' : 'copier-mot-kfg';
        printHtml += '<span class="' + classe + '">' + motP + '</span>';
      }
      printHtml += '</div>';
      printHtml += '</span>';
      printHtml += '</div>';
      printHtml += '</div>';
      return;
    }

    if (bloc.type === 'paragraphe' && !String(bloc.data).trim()) return;
    if (bloc.type === 'paragraphe') {
      // Pas de grosse lettrine si le paragraphe commence par de l'arabe
      var premiereLigneTexte = String(bloc.data).split('\n').filter(function(l) { return l.trim() && !/^img:/i.test(l.trim()); })[0] || '';
      var debutArabe = /^(tab\s*:|\{)/i.test(premiereLigneTexte.trim()) || /^[\s"«“(\[]*[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(premiereLigneTexte);
      if (/^["“«\[(]/.test(premiereLigneTexte.trim()) || (premiereLigneTexte.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g) || []).length > (premiereLigneTexte.match(/[A-Za-zÀ-ÿ]/g) || []).length) debutArabe = true; // citation ou source
      printHtml += '<div class="paragraphe' + (premierParagraphe && !debutArabe ? ' lettrine' : '') + '">';
      premierParagraphe = false;
      var lignesPara = bloc.data.split('\n');
      var bufferTexte = '';

      function flushParagraphe() {
        if (!bufferTexte.trim()) { bufferTexte = ''; return; }
        var blocs = decouperEnBlocsTexte(bufferTexte);
        blocs.forEach(function(blocTxt) {
          blocTxt = embellirFormulesReligieuses(blocTxt);
          var contientSource = /\(source:\s*[^)]+\)/i.test(blocTxt);
          var rendu = appliquerGrasItalique(rendreSourcesDiscretes(rendreSources(rendreCitations(blocTxt))));
          // Paragraphe surtout en arabe : interligne plus grand, espace avant le français qui suit
          var nAr = (blocTxt.match(/[\u0600-\u06FF]/g) || []).length, nLat = (blocTxt.match(/[A-Za-zÀ-ÿ]/g) || []).length;
          var cls = [];
          if (contientSource) cls.push('p-avec-source');
          if (nAr > 2 * nLat && nAr > 10) cls.push('p-arabe-imp');
          var classe = cls.length ? ' class="' + cls.join(' ') + '"' : '';
          printHtml += '<p' + classe + '>' + rendu + '</p>';
        });
        bufferTexte = '';
      }
      var lignesTableau = [];
      function flushTableau() {
        if (lignesTableau.length && typeof qcfTableau === 'function') printHtml += qcfTableau(lignesTableau);
        lignesTableau = [];
      }
      lignesPara.forEach(function(l) {
        var trimmed = l.trim();
        // Tableau de lecture (lignes « tab: a / b / c », qcf.js)
        if (/^tab\s*:/i.test(trimmed)) { flushParagraphe(); lignesTableau.push(trimmed); return; }
        flushTableau();
        // Titre « # Titre » et sous-titre « ## Sous-titre » dans le texte
        var mTitre = trimmed.match(/^(#{1,2})(?!#)\s*(.+)$/);
        if (mTitre) { flushParagraphe(); printHtml += '<div class="titre-texte titre-texte-' + mTitre[1].length + '">' + mTitre[2].replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</div>'; return; }
        var imgMatch = trimmed.match(/^img:([^:\s]+)(?::([a-zA-Z]+))?(?::([a-zA-Z]+))?$/i);
        if (imgMatch) {
          flushParagraphe();
          var nomImg = imgMatch[1];
          var opt1 = (imgMatch[2] || '').toLowerCase();
          var opt2 = (imgMatch[3] || '').toLowerCase();
          var position = 'centre', taille = 'moyen';
          [opt1, opt2].forEach(function(o) {
            if (o === 'gauche' || o === 'droite' || o === 'centre') position = o;
            else if (o === 'petit' || o === 'moyen' || o === 'grand' || o === 'plein') taille = o;
          });
          var url = imagesTheme[nomImg] || (typeof QCF_IMAGES !== 'undefined' && QCF_IMAGES[nomImg]);
          if (!url) printHtml += '<div class="img-manquante">[image manquante : ' + nomImg + ']</div>';
          else printHtml += '<img src="' + url + '" alt="' + nomImg + '" class="print-img print-img-' + position + ' print-img-' + taille + '">';
          return;
        }
        bufferTexte = bufferTexte ? bufferTexte + '\n' + trimmed : trimmed;
      });
      flushParagraphe(); flushTableau();
      printHtml += '</div>';
    } else if (bloc.type === 'quiz') {
      ouvrirZoneExercices();
      var q = bloc.data;
      exoNum++;
      printHtml += '<div class="exo">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne">';
      printHtml += '<span class="exo-num-inline">' + exoNum + '</span>';
      printHtml += '<span class="exo-texte">' + q.question + '</span>';
      printHtml += '</div>';
      printHtml += '<div class="quiz-reponses">';
      q.reponses.forEach(function(rep) {
        printHtml += '<span class="quiz-rep"><span class="quiz-case"></span> ' + rep.lettre + '.&nbsp;<span>' + rep.texte + '</span></span>';
      });
      printHtml += '</div></div>';
    } else if (bloc.type === 'open') {
      ouvrirZoneExercices();
      exoNum++;
      printHtml += '<div class="exo">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne">';
      printHtml += '<span class="exo-num-inline">' + exoNum + '</span>';
      printHtml += '<span class="exo-texte">' + bloc.data + '</span>';
      printHtml += '</div>';
      printHtml += '<div class="open-lignes">';
      for (var ol = 0; ol < 3; ol++) printHtml += '<div class="open-ligne"></div>';
      printHtml += '</div></div>';
    } else if (bloc.type === 'tt') {
      ouvrirZoneExercices();
      var tt = bloc.data;
      exoNum++;
      printHtml += '<div class="exo">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne">';
      printHtml += '<span class="exo-num-inline">' + exoNum + '</span>';
      printHtml += '<span class="tt-phrase-print">';
      printHtml += tt.phrase;
      printHtml += '</span>';
      printHtml += '</div>';
      printHtml += '</div>';
    } else if (bloc.type === 'vf') {
      ouvrirZoneExercices();
      bloc.data.forEach(function(item, idxVf) {
        exoNum++;
        var questionTexte = (item && typeof item === 'object') ? (item.question || '') : item;
        printHtml += '<div class="exo">';
        if (idxVf === 0) afficherConsigne(bloc);
        printHtml += '<div class="exo-ligne vf-ligne">';
        printHtml += '<span class="exo-num-inline">' + exoNum + '</span>';
        printHtml += '<span class="exo-texte-vf">' + questionTexte + '</span>';
        printHtml += '<span class="vf-cases">☐ V   ☐ F</span>';
        printHtml += '</div>';
        printHtml += '</div>';
      });
    } else if (bloc.type === 'ordre') {
      ouvrirZoneExercices();
      var ordreData = bloc.data;
      var items = ordreData.elements || [];
      var consigne = ordreData.consigne || 'Remettez dans l\'ordre';
      var itemsMelanges = items.slice();
      for (var m = itemsMelanges.length - 1; m > 0; m--) {
        var k = Math.floor(Math.random() * (m + 1));
        var tmp = itemsMelanges[m]; itemsMelanges[m] = itemsMelanges[k]; itemsMelanges[k] = tmp;
      }
      var lettres = ['A','B','C','D','E','F','G','H'];
      exoNum++;
      printHtml += '<div class="exo exo-ordre">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne">';
      printHtml += '<span class="exo-num-inline">' + exoNum + '</span>';
      printHtml += '<span class="exo-texte">' + consigne + '</span>';
      printHtml += '</div>';
      printHtml += '<div class="ordre-grille">';
      itemsMelanges.forEach(function(item, i) {
        printHtml += '<div class="ordre-cell-texte"><span class="ordre-lettre">' + lettres[i] + '.</span> ' + item + '</div>';
        printHtml += '<div class="ordre-cell-pointille">n° ..........</div>';
      });
      printHtml += '</div>';
      printHtml += '</div>';
    } else if (bloc.type === 'carte') {
      ouvrirZoneExercices();
      var c = bloc.data;
      exoNum++;
      printHtml += '<div class="exo">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne">';
      printHtml += '<span class="exo-num-inline">' + exoNum + '</span>';
      printHtml += '<span class="exo-texte">' + c.recto + '</span>';
      printHtml += '</div>';
      printHtml += '<div class="carte-ligne-courte"></div>';
      printHtml += '</div>';
    } else if (bloc.type === 'relier') {
      ouvrirZoneExercices();
      var relierData = bloc.data;
      exoNum++;
      printHtml += '<div class="exo">';
      afficherConsigne(bloc);
      printHtml += '<div class="exo-ligne">';
      printHtml += '<span class="exo-num-inline">' + exoNum + '</span>';
      printHtml += '<span class="exo-texte">' + relierData.consigne + '</span>';
      printHtml += '</div>';
      printHtml += '<div class="relier-zone-lignes">';
      printHtml += '<div class="relier-lignes-grid">';
      printHtml += '<div class="relier-col-lignes gauche">';
      for (var rg = 0; rg < relierData.paires.length; rg++) {
        printHtml += '<div class="relier-ligne-item"><span>' + relierData.paires[rg].gauche + '</span><span class="relier-point"></span></div>';
      }
      printHtml += '</div>';
      printHtml += '<div class="relier-col-lignes droite">';
      for (var rd = 0; rd < relierData.droitesMelangees.length; rd++) {
        var dItem = relierData.droitesMelangees[rd];
        var classePoint = dItem.partagee ? 'relier-point relier-point-partage' : 'relier-point';
        printHtml += '<div class="relier-ligne-item"><span class="' + classePoint + '"></span><span>' + dItem.droite + '</span></div>';
      }
      printHtml += '</div>';
      printHtml += '</div>';
      printHtml += '</div>';
      printHtml += '</div>';
    }
  });

  fermer2col();

  // Ajoute les points à côté de chaque question numérotée
  printHtml = printHtml.replace(/<span class="exo-num-inline">(\d+)<\/span>/g, function(m, n) {
    if (pointsParNum[n] === undefined) return m;
    var affiche = parseInt(n, 10);
    for (var d = debutsExo.length - 1; d >= 0; d--) {
      if (affiche >= debutsExo[d]) { affiche = affiche - debutsExo[d] + 1; break; }
    }
    return '<span class="exo-num-inline">' + affiche + '</span><span class="exo-pts">' + formatPoints(pointsParNum[n]) + '</span>';
  });

  printHtml += '</div>';
  printHtml += '</div>';

  if (afficherRappel && aRetenirClean.length > 0) {
    printHtml += '<div class="zone-memo">';
    printHtml += '<div class="memo-bloc">';
    printHtml += '<div class="titre-memo">À retenir</div>';
    printHtml += '<ul class="memo-liste">';
    aRetenirClean.forEach(function(phrase) { printHtml += '<li>' + rendreQuestion(phrase, imagesTheme) + '</li>'; });
    printHtml += '</ul></div>';
    printHtml += '</div>';
  }

  // ---- PARTIE MÉMORISATION (toujours à la fin) ----
  if (memoAffiche.length > 0) {
    printHtml += '<div class="zone-memorisation">';
    printHtml += '<div class="titre-questions">Préparation orale</div>';
    printHtml += '<div class="titre-questions-filets"></div>';
    printHtml += '<div class="memo-consigne">Au moment de rendre la copie, répondez devant l\'enseignant :<span class="memo-pts">(' + formatPoints(pointsOral) + ')</span></div>';
    printHtml += '<div class="memo-reserve">Case à cocher par l\'enseignant</div>';
    memoAffiche.forEach(function(q, i) {
      printHtml += '<div class="memo-item">';
      printHtml += '<span class="exo-num-inline">' + (exoNum + i + 1) + '</span>';
      printHtml += '<span class="memo-texte">' + q + '</span>';
      printHtml += '<span class="memo-cases">';
      [1, 2, 3, 4, 5].forEach(function(n) { printHtml += '<span class="memo-choix"><span class="quiz-case"></span>' + n + '</span>'; });
      printHtml += '</span>';
      printHtml += '</div>';
    });
    printHtml += '</div>';
  }

  var idPost = texte.id || '';

  printHtml += noteBasHtml;

  printHtml += `
    <div class="pied-page">
      Auteur : W. Khan. Écrit ${dateCreationStr || '—'}, imprimé ${dateImpressionStr} à ${heureImpressionStr}. n°${idPost}
    </div>
  </div>
</body>
</html>`;

  // Mots du Mushaf {293:…} (qcf.js) : police de la page ; styles ajoutés au début du premier <style>
  if (typeof qcfConvertir === 'function') {
    printHtml = qcfConvertir(printHtml);
    // Texte qui cite le Coran : l'arabe écrit en police KFGQPC (comme html.avec-coran sur le site)
    var cssCoran = printHtml.indexOf('class="qcf') !== -1
      ? "html body .arabe,html body [lang=\"ar\"],html body .titre-arabe{font-family:'kwh-hafs','Janna LT Bold',serif !important;font-weight:normal !important}.paragraphe .arabe{line-height:1.6}.titre-arabe{font-size:19.2pt !important}.qcf-verset .qcf{font-size:16.9pt !important}html body .exo-num-inline,html body .exo-num-inline .arabe,html body .copier-case-num,html body .copier-case-num .arabe{font-family:'Janna LT Bold',serif !important;font-weight:bold !important}html body .copier-texte-arabe,html body .copier-cases{font-family:'Playpen Sans Arabic','Janna LT Bold',serif !important}html body .copier-texte-arabe .arabe,html body .copier-cases .arabe{font-family:inherit !important}html body .copier-texte-arabe,html body .copier-cases{font-size:1.54em !important;-webkit-text-stroke:0 !important;text-shadow:none !important;line-height:1.5 !important}html body .copier-cases{height:1.6em !important}html body .exo .arabe,html body .memo-item .arabe{font-size:1.54em !important}html body .exo .exo-num-inline .arabe{font-size:1.9em !important}"
      : '';
    printHtml = printHtml.replace('<style>', '<style>' + qcfCss(printHtml) + QCF_STYLE + '.tab-bloc{padding:0 2px}html body .paragraphe p.p-arabe-imp{direction:rtl;text-align:justify !important;text-align-last:right !important;text-indent:0 !important;line-height:2.3 !important;margin-bottom:.7em !important}html body .paragraphe p.p-arabe-imp .arabe{line-height:inherit !important}html body .page .exo-ligne-ar > .exo-num-inline,html body .page .exo-ligne-ar > .exo-num-inline .arabe{font-family:\'Playpen Sans Arabic\',\'Janna LT Bold\',serif !important;font-weight:400 !important;font-size:14pt !important}html body .page .copier-case-num .arabe{font-size:inherit !important}html body .page .copier-case-num,html body .page .copier-case-num .arabe{font-family:\'Playpen Sans Arabic\',\'Janna LT Bold\',serif !important;font-weight:400 !important}' +
      // Mêmes tailles qu'à l'écran (texte 18 px × zoom 0,9) : tableau 20,6 pt, mots du Mushaf 21,7 pt, ailleurs 17,6 pt
      'html body .tab-lecture.tab-rtl td{font-size:20.6pt !important}html body .tab-lecture td .qcf{font-size:21.7pt !important}html body .paragraphe .qcf:not(.qcf-verset .qcf){font-size:17.6pt}' + cssCoran);
  }

  // Impression pour une classe : une copie par élève, nom et classe déjà écrits
  // Sans en-tête : ni ligne Nom/Classe/Date, ni temps, ni note ; thème · n° · titre sur une seule ligne, serré
  if (options && options.sansEntete) {
    printHtml = printHtml.replace(/<div class="entete-eleve">[\s\S]*?<\/div>\s*<\/div>/, '')
      .replace('</head>', '<style>'
      + 'html body .temps-lecture-haut, html body .note-haut, html body .note-sur-20, html body .sous-titre-filets, html body .bandeau-titre .couverture-theme, html body .bandeau-titre img { display: none !important; }'
      + 'html body .entete-titre, html body .bandeau-titre, html body .ligne-titre { margin: 0 0 .4em !important; padding: 0 !important; min-height: 0 !important; border: none !important; }'
      + 'html body .ligne-titre { display: block !important; width: 100% !important; } html body .bloc-titre-centre { width: 100% !important; flex-wrap: nowrap !important; flex-direction: row !important; display: flex !important; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: .2em .6em; margin: 0 !important; padding: 0 !important; }'
      + 'html body .bloc-titre-centre > * { margin: 0 !important; padding: 0 !important; width: auto !important; max-width: none !important; flex: 0 0 auto !important; }'
      + 'html body .bloc-titre-centre h1 { font-size: 15pt !important; line-height: 1.2 !important; }'
      + 'html body .bloc-titre-centre .meta-niveau::after { content: " ·"; }'
      + 'html body .bloc-titre-centre .titre-arabe { flex-basis: auto; }'
      + '</style></head>');
  }
  // En petit : tailles réduites, titres et numéros plus fins (moins d'encre), toujours distincts du texte
  if (options && options.compact) {
    printHtml = printHtml.replace('</head>', '<link href="https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400&display=swap" rel="stylesheet"><style>'
      + 'html body .page-serree .bandeau-titre h1{font-size:15pt !important;font-weight:400 !important}'
      + 'html body .page-serree .bandeau-titre *{font-weight:400 !important}'
      + 'html body .page-serree .texte-colonnes .paragraphe p{font-size:10pt !important;line-height:1.28 !important}'
      + 'html body .page-serree .paragraphe p{font-size:10pt !important;line-height:1.28 !important}'
      + 'html body .page-serree .paragraphe.lettrine p:first-child::first-letter{font-size:2.2em !important;font-weight:400 !important}'
      + 'html body .page-serree h2,html body .page-serree h3,html body .page-serree .titre-texte-1,html body .page-serree .titre-texte-2,html body .page-serree .titre-questions-filets{font-weight:400 !important;font-size:11pt !important}'
      + 'html body .page-serree .exo-num,html body .page-serree .numero-exo,html body .page-serree [class*="num"]{font-weight:400 !important}'
      + 'html body .page-serree .enonce-exo,html body .page-serree .exo{font-size:10pt !important}'
      + 'html body .page-serree .arabe{font-weight:400 !important}'
      + 'html body .page-serree .zone-exercices{margin-top:6px !important}'
      // Encore moins d'encre : texte gris foncé, arabe en Noto Naskh fin (Janna n'existe qu'en gras), filets et cases clairs, ornements retirés
      + 'html body .page-serree, html body .page-serree *{color:#444 !important;text-shadow:none !important}'
      + 'html body .page-serree .arabe:not(.qcf),html body .page-serree [lang="ar"],html body .page-serree .titre-arabe,html body .page-serree .tab-rtl td{font-family:"Noto Naskh Arabic","Janna LT Bold",serif !important;font-weight:400 !important}'
      + 'html body .page-serree .tab-rtl td{font-size:17pt !important}'
      + 'html body .page-serree td,html body .page-serree th,html body .page-serree .tab-bloc{border-color:#c8c8c8 !important;background:none !important}'
      + 'html body .page-serree .sous-titre-filets,html body .page-serree .couverture-theme,html body .page-serree .bandeau-titre img{display:none !important}'
      + 'html body .page-serree *{box-shadow:none !important}'
      + '</style></head>');
  }
  if (options && options.copies && options.copies.length) printHtml = dupliquerPourCopies(printHtml, options.copies);

  // Utilisé par livret.html : renvoie la page sans lancer l'impression
  if (options && options.retournerHtml) return printHtml;

  // Impression directe : même bande que sur le site (à gauche, sur chaque page)
  // et numéro de page tout en bas
  printHtml = ajouterBandeEtNumeros(printHtml, texte);

  var iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
  document.body.appendChild(iframe);

  var iframeDoc = iframe.contentWindow.document;
  iframeDoc.write(printHtml);
  iframeDoc.close();

  setTimeout(function() {
    var iframeDoc2 = iframe.contentWindow.document;
    var walker = iframeDoc2.createTreeWalker(iframeDoc2.body, NodeFilter.SHOW_TEXT, null, false);
    var noeuds = [];
    var n;
    while ((n = walker.nextNode())) {
      if (/[\u0600-\u06FF]/.test(n.nodeValue || '')) noeuds.push(n);
    }
    noeuds.forEach(function(texteNode) {
      var parent = texteNode.parentNode;
      if (!parent) return;
      if (parent.classList && parent.classList.contains('arabe')) return;
      if (parent.closest && parent.closest('.qcf, .tab-rtl')) return;
      if (parent.classList && parent.classList.contains('copier-mot')) return;
      if (parent.classList && parent.classList.contains('copier-mot-pointille')) return;
      if (parent.classList && parent.classList.contains('copier-mot-kfg')) return;
      // Mots arabes de « i: » et cases de « c: » : déjà à la bonne taille (pas de ×1,5 comme sur l'écran)
      if (parent.classList && (parent.classList.contains('instr-mot') || parent.classList.contains('copier-case-mot'))) return;
      if (parent.tagName && parent.tagName.toLowerCase() === 'text') return;
      var txt = texteNode.nodeValue;
      var regex = /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)/g;
      var partsAr = txt.split(regex);
      var frag = iframeDoc2.createDocumentFragment();
      partsAr.forEach(function(part) {
        if (part === '') return;
        if (/[\u0600-\u06FF]/.test(part)) {
          var span = iframeDoc2.createElement('span');
          span.className = 'arabe';
          span.setAttribute('lang', 'ar');
          span.textContent = part;
          frag.appendChild(span);
        } else {
          frag.appendChild(iframeDoc2.createTextNode(part));
        }
      });
      parent.replaceChild(frag, texteNode);
    });
    try {
      iframeDoc2.title = nomFichierPdf;
      iframe.contentWindow.document.title = nomFichierPdf;
    } catch (e) {}
    // Polices du Mushaf (~1 Mo chacune) : attendre qu'elles soient chargées, sinon cases vides (20 s au plus)
    var imprime = false;
    function lancerImpression() {
      if (imprime) return; imprime = true;
      if (typeof qcfPreparerImpression === 'function') qcfPreparerImpression(iframeDoc2);   // cadres du Mushaf : un par page
      iframe.contentWindow.print();
      setTimeout(function() { if (iframe.parentNode) document.body.removeChild(iframe); }, 1000);
    }
    var polices = iframeDoc2.fonts;
    if (polices && polices.ready && iframeDoc2.querySelector('.qcf')) {
      polices.ready.then(function() { setTimeout(lancerImpression, 200); });
      setTimeout(lancerImpression, 20000);
    } else lancerImpression();
  }, 1500);
}
