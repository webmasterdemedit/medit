// ============================================================
// espace-aide.js — ce que l'espace élève (espace.html) et son mode d'emploi (guide-espace.js) ont en commun :
// règles des notes, graphique des mois, explications des boutons « i » (AIDE).
// Chargé après data-manager.js (couvertureLivret).
// ============================================================
var DV_MAX = 6, DV_OCTETS = 20 * 1024 * 1024;
var RATT_VISIBLES = 5;   // les plus anciens d'abord, les autres sous « Voir les autres »

// Notes (mêmes règles que le suivi de l'enseignant ; jamais de conversion)
var LETTRES = { TB: 'Très bien', B: 'Bien', AB: 'Assez bien', P: 'Passable', I: 'Insuffisant' }, COMP = { LU: 'Lu', NL: 'Non lu' };   // COMP : anciennes notes, encore affichées, plus utilisées
function norm(v) {
  var t = String(v == null ? '' : v).trim(); if (!t) return '';
  var u = t.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[.\s]+/g, ' ').trim();
  var al = { 'TRES BIEN': 'TB', 'BIEN': 'B', 'ASSEZ BIEN': 'AB', 'PASSABLE': 'P', 'INSUFFISANT': 'I', 'C': 'AB', 'AR': 'I', 'A REVOIR': 'I', 'NON LU': 'NL', 'NON FAIT': 'NF', 'NON FAITE': 'NF', 'NON FINI': 'NF', 'NON FINIE': 'NF', 'NON TERMINE': 'NF', 'NON TERMINEE': 'NF', 'RENDU': 'R', 'RENDUE': 'R', 'VALIDE': 'V', 'VALIDEE': 'V', 'SANS EXERCICE': 'SE', 'SANS EXERCICES': 'SE', 'SANS EXO': 'SE', 'SANS EXOS': 'SE' };
  if (/^ABS(ENTE?)?$/.test(u)) return '';   // plus de note « Absent » : comme une fiche sans note
  return al[u] || u.replace('.', ',');
}
// Fiche sans note = à faire ; R = rendue, pas encore corrigée ; NF = copie reprise sans être finie, à terminer ; SE = donnée sans exercice, rien à rendre
function etat(note) {   // ok · revoir · arendre · rendu · terminer · sans
  var n = norm(note);
  if (!n) return 'arendre'; if (n === 'R') return 'rendu'; if (n === 'V') return 'ok'; if (n === 'NF') return 'terminer'; if (n === 'SE') return 'sans';
  if (LETTRES[n]) return n === 'I' ? 'revoir' : 'ok';
  if (COMP[n]) return n === 'LU' ? 'ok' : 'revoir';
  var x = parseFloat(n.replace(',', '.'));
  if (!isNaN(x)) return x >= 10 ? 'ok' : 'revoir';
  return 'rendu';
}
function groupe(note) { var e = etat(note); return ['arendre', 'rendu', 'terminer'].indexOf(e) !== -1 ? 'attente' : e; }   // graphique et bulletin

// Graphique : une barre par mois, découpée selon les résultats
function graphique(fiches) {
  if (!fiches.length) return '<p class="vide">Le graphique apparaîtra avec tes premiers textes.</p>';
  var mois = {}, ordre = [];
  fiches.forEach(function(e) {
    var d = new Date(e.date); if (isNaN(d)) return;
    var k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    if (!mois[k]) { mois[k] = { ok: 0, revoir: 0, attente: 0, sans: 0 }; ordre.push(k); }
    mois[k][groupe(e.note)]++;
  });
  ordre.sort();
  var max = Math.max.apply(null, ordre.map(function(k) { var m = mois[k]; return m.ok + m.revoir + m.attente + m.sans; }));
  var W = 860, H = 260, bas = 220, haut = 20, lb = Math.min(70, (W - 60) / ordre.length - 14);
  var couleurs = { ok: '#2d6a4f', revoir: '#f2d3cb', attente: '#e3cf9f', sans: '#cfc9bc' };
  var svg = '<svg class="graph" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg">';
  for (var g = 0; g <= max; g += Math.max(1, Math.ceil(max / 4))) {
    var yg = bas - (bas - haut) * g / max;
    svg += '<line x1="40" x2="' + W + '" y1="' + yg + '" y2="' + yg + '" stroke="#efeae0"/><text x="30" y="' + (yg + 4) + '" text-anchor="end" font-size="12" fill="#7a705f">' + g + '</text>';
  }
  var pas = (W - 60) / ordre.length;
  var cumul = 0, points = [];
  ordre.forEach(function(k, i) {
    var m = mois[k], x = 50 + pas * i + (pas - lb) / 2, y = bas;
    ['ok', 'revoir', 'attente', 'sans'].forEach(function(c) {
      if (!m[c]) return;
      var h = (bas - haut) * m[c] / max; y -= h;
      svg += '<rect x="' + x + '" y="' + y + '" width="' + lb + '" height="' + h + '" fill="' + couleurs[c] + '"><title>' + m[c] + ' ' + { ok: 'réussi', revoir: 'à revoir', attente: 'en attente', sans: 'sans exercice' }[c] + '</title></rect>';
    });
    var total = m.ok + m.revoir + m.attente + m.sans;
    svg += '<text x="' + (x + lb / 2) + '" y="' + (y - 6) + '" text-anchor="middle" font-size="14" font-family="EB Garamond" fill="#1a1712">' + total + '</text>';
    var nom = new Date(k + '-15').toLocaleDateString('fr-FR', { month: 'short' });
    svg += '<text x="' + (x + lb / 2) + '" y="' + (bas + 20) + '" text-anchor="middle" font-size="13" fill="#7a705f">' + nom + '</text>';
  });
  return svg + '</svg>';
}

// ---------------- Bouton « i » de chaque cadre ----------------
// AIDE[cadre] = [titre, à quoi il sert, partie…] ; partie = [sous-titre, image, [explications numérotées]] ou [sous-titre, texte].
// Images = petites copies du vrai cadre (mêmes styles, exemple inventé) ; ici(n, …) entoure l'endroit n à regarder ou à toucher.
// Repris en entier dans le mode d'emploi imprimé (guide-espace.js, partie par partie : AIDE[cadre][n]), et en plus court
// dans le courrier « Ouverture de l'espace élève » (MODE_EMPLOI, courriers.html).
var AIDE = (function() {
  var ici = function(n, h, bloc) { return '<' + (bloc ? 'div' : 'span') + ' class="ici" data-n="' + n + '">' + h + '</' + (bloc ? 'div' : 'span') + '>'; };
  var btn = function(t, clair) { return '<button class="k-btn' + (clair ? ' clair' : '') + '">' + t + '</button>'; }, lien = function(t) { return '<button class="lien-texte">' + t + '</button>'; };
  var couv = function() { return couvertureLivret({ titre: 'Mon livret', couleur: '#1f4e79', classe: 'mini-couv', attributs: '' }); };
  // Cadre plein (À préparer, À faire…) : ligne = [titre, petite ligne, bouton]
  var af = function(cl, titre, nb, l, avant, pied) {
    return '<section class="af ' + cl + '"><div class="af-tete"><span>' + titre + '</span><span class="af-nb">' + nb + '</span></div><div class="af-corps">' + (avant || '')
      + '<div class="ar-ligne">' + (cl === 'lire' ? couv() : '') + '<div>' + l[0] + '<small>' + l[1] + '</small></div>' + l[2] + '</div>' + (pied || '') + '</div></section>';
  };
  var titre = function(t, compte) { return '<div class="cadre-titre"><span>' + t + '</span><span class="compte">' + (compte || '') + '</span></div>'; };
  var table = function(lignes) {
    return '<table><thead><tr><th>N°</th><th>Date</th><th>Texte</th><th>Résultat</th><th class="appr">Appréciation</th></tr></thead><tbody>'
      + lignes.map(function(l) { return '<tr><td class="type">' + l[0] + '</td><td>' + l[1] + '</td><td>' + l[2] + '</td><td>' + l[3] + '</td><td class="appr">' + l[4] + '</td></tr>'; }).join('') + '</tbody></table>';
  };
  var past = function(e, t) { return '<span class="pastille p-' + e + '">' + t + '</span>'; }, pt = function(e) { return '<i class="pt pt-' + e + '"></i> '; }, carre = function(c) { return '<i class="car ' + c + '"></i> '; };
  var fenetre = '<div class="mini-fen"><div class="fen-btns">' + ici(2, '<button>Imprimer</button>') + '<button class="fen-fermer">×</button></div><h4>Les ablutions</h4><u></u><u></u><u></u></div>';
  var LIGNE = 'Fiqh · donné le 5 déc., il y a 3 jours';
  var imprimer = function(cl, t, b) {
    return ['Imprimer la feuille', af(cl, t, 1, [ici(1, lien('Les ablutions')), LIGNE, btn(b)]) + fenetre,
      ['Je clique sur le <strong>titre du texte</strong> : il s\'ouvre.', 'Je clique sur <strong>Imprimer</strong>, en haut à droite. Mon nom et ma classe sont déjà écrits sur la feuille. Le × referme le texte.']];
  };
  var envoyer = function(cl, t, b, apres) {
    return ['Envoyer mon devoir', af(cl, t, 1, [lien('Les ablutions'), LIGNE, ici(1, btn(b))])
      + '<div class="mini-fen"><h4>' + b + '</h4>' + ici(2, '<div class="dv-choix">' + btn('Prendre une photo') + btn('Choisir un fichier', 1) + '</div>', 1) + ici(3, btn('Envoyer')) + '</div>',
      ['Je clique sur <strong>' + b + '</strong>, à côté du texte.', 'Je prends ma feuille en photo (sur téléphone) ou je choisis un fichier : photo, PDF ou Word, ' + DV_MAX + ' au plus. Je peux ajouter un message.', 'Je clique sur <strong>Envoyer</strong>.', apres]];
  };
  var RENDU = 'C\'est fini : le texte passe en bas du cadre « À faire », dans <em>Rendu, en attente de correction</em>.';
  var ouvrir = function() { return 'Je clique sur le <strong>titre</strong> : le texte s\'ouvre, je peux le relire ou l\'imprimer.'; };
  return {
    refaire: ['À refaire', 'Ce sont des textes que je n\'ai pas faits, ou pas finis. Le maître les a rangés : je commence par le premier.',
      ['Ce que je vois', '<section class="af refaire"><div class="af-tete"><span>À refaire</span><span class="af-nb">' + ici(1, '2') + '</span></div><div class="af-corps"><p class="rf-t">Commence par celui-ci</p>'
          + ici(2, '<div class="rf-premier"><div class="ar-ligne"><i class="rf-n">1</i><div>' + lien('Les ablutions') + '<small>Fiqh · à terminer</small></div>' + btn('Envoyer ma copie') + '</div></div>', 1)
          + '<p class="rf-t">' + ici(3, 'Ensuite, dans l\'ordre') + '</p><div class="ar-ligne"><i class="rf-n">2</i><div>' + lien('La prière') + '<small>Fiqh · pas encore reçu</small></div></div>'
          + '<p class="rf-t">' + ici(4, 'Facultatif, si tu as le temps') + '</p><div class="ar-ligne"><div>' + lien('Le jeûne') + '<small>Fiqh · pas encore reçu</small></div></div></div></section>',
        ['Le nombre de textes à refaire, sans compter les facultatifs.', 'Le texte par lequel je commence. Je clique sur son titre pour l\'ouvrir ou l\'imprimer, et sur le bouton pour l\'envoyer, comme dans « À faire ».', 'Les suivants : quand le premier est rendu, le deuxième prend sa place.', 'Les textes facultatifs : je les fais seulement si j\'ai fini le reste.']]],
    lire: ['À préparer', 'C\'est la page en cours de mon livret d\'apprentissage. Je serai écouté par le maître à la prochaine séance.',
      ['Ce que je vois, où appuyer', af('lire', 'À préparer', ici(1, '1'), [ici(2, lien('Les lettres solaires')), 'Mon livret', ici(3, btn('Lire le chapitre'))]),
        ['Le nombre de chapitres à préparer.', 'Le chapitre, et dessous le livret où il se trouve. J\'ouvre mon <strong>livret imprimé</strong> à ce chapitre et je le prépare.', 'Si je n\'ai pas mon livret avec moi, je clique sur ce bouton : la page s\'ouvre. Il n\'y a rien à envoyer. « Réviser » à la place de « Lire » : c\'est un chapitre de révision.']],
      ['Quand est-ce qu\'il disparaît ?', 'Quand le maître a validé le chapitre. Le chapitre suivant prend alors sa place ; pour le Coran, c\'est le maître qui donne la sourate suivante.']],
    rendre: ['À faire', 'C\'est le texte à faire pour la prochaine séance.',
      ['Ce que je vois', af('', 'À faire', ici(1, '2'), [lien('Les ablutions'), ici(2, LIGNE), btn('Envoyer mon devoir')], '', '<div class="ar-pied"><p class="ar-rendus">' + ici(3, 'Rendu, en attente de correction : La prière') + '</p>' + ici(4, btn('Envoyer un autre devoir', 1)) + '</div>'),
        ['Le nombre de textes que je dois encore faire.', 'Le thème, et le jour où le texte m\'a été donné.', 'Les textes que j\'ai déjà rendus : le maître va les corriger.', 'Pour un devoir qui n\'est pas dans la liste : j\'écris son nom, puis j\'ajoute la photo ou le fichier.']],
      ['« Numérique »', 'Si ce mot est écrit à côté du titre, je ne reçois pas de feuille : je clique sur le titre et je lis le texte ici.'],
      envoyer('', 'À faire', 'Envoyer mon devoir', RENDU), imprimer('', 'À faire', 'Envoyer mon devoir')],
    rattraper: ['À rattraper', 'Ce sont les textes que ma classe a déjà faits et que je n\'ai pas reçus. Je peux les imprimer d\'ici, et les rendre à la prochaine séance.',
      ['Ce que je vois', af('ratt', 'À rattraper', ici(1, '7'), [lien('Les ablutions'), ici(2, 'Fiqh · 5 déc. 2026'), btn('Envoyer mon devoir')], '', '<p class="ar-rendus">' + ici(3, '▸ Voir les 2 autres') + '</p>'),
        ['Le nombre de textes à rattraper.', 'Le thème, et le jour où ma classe a reçu ce texte.', 'Seulement les ' + RATT_VISIBLES + ' plus anciens sont affichés. Je clique ici pour voir les autres.']],
      imprimer('ratt', 'À rattraper', 'Envoyer mon devoir'), envoyer('ratt', 'À rattraper', 'Envoyer mon devoir', RENDU)],
    terminer: ['À terminer', 'Ce sont les copies que le maître a reprises sans qu\'elles soient finies.',
      ['Ce que je vois', af('finir', 'À terminer', ici(1, '1'), [lien('Les ablutions'), 'Fiqh · 5 déc. 2026<br>' + ici(2, 'Questions 3 et 4 à faire'), btn('Envoyer ma copie terminée')]),
        ['Le nombre de copies à finir.', 'Le mot du maître, s\'il en a laissé un.']],
      envoyer('finir', 'À terminer', 'Envoyer ma copie terminée', 'C\'est fini : ma copie passe dans <em>Rendu, en attente de correction</em>.'), imprimer('finir', 'À terminer', 'Envoyer ma copie terminée')],
    revoir: ['À revoir ensemble', 'Ce sont les textes où une question n\'a pas été comprise. Le maître me l\'explique en séance.',
      ['Où appuyer', af('rev', 'À revoir ensemble', ici(1, '1'), [lien('Les ablutions'), 'Fiqh · 5 déc. 2026', ici(2, btn('Relire'))]),
        ['Le nombre de textes à revoir avec le maître.', 'Je clique sur <strong>Relire</strong> pour préparer mes questions. Une fois revu en séance, le texte disparaît d\'ici et porte la mention « revu ensemble ✓ » dans mes résultats.']]],
    livrets: ['Ma progression dans les livrets', 'Ici, je regarde où j\'en suis. Pour réviser, je prends mon <strong>livret imprimé</strong>.',
      ['Ce que je vois', '<div class="liv">' + couv() + '<div class="liv-tete"><div class="liv-nom"><span>Mon livret</span>' + ici(1, '<b>3 <small>/ 6</small></b>') + '</div><div class="sous">3 chapitres validés · en cours : <b>Les lettres solaires</b></div>' + ici(2, '<div class="grande-piste"><span style="width:50%"></span></div>', 1)
          + '</div><div class="chapitres"><div class="chap ok">1</div><div class="chap ok">2</div>' + '<div class="chap ok ici" data-n="3">3</div><div class="chap encours ici" data-n="4">4</div><div class="chap ici" data-n="5">5</div><div class="chap">6</div></div><ul class="b-appr"><li>' + ici(6, 'L\'alphabet : Bien lu') + '</li></ul></div>',
        ['<strong>3 / 6</strong> : j\'ai validé 3 chapitres, sur les 6 du livret.', 'La même chose en image : la barre est pleine quand le livret est terminé.', 'Case <strong>verte</strong> : chapitre validé par le maître.', 'Case <strong>entourée de doré</strong> : le chapitre en cours, celui que je prépare.', 'Case <strong>grise</strong> : pas encore commencé.', 'Les dernières appréciations du maître, chapitre par chapitre.']],
      ['Bon à savoir', 'Le chiffre dans la case est le numéro du chapitre ; pour le Coran, c\'est le numéro de la sourate. Un « r » veut dire révision. Si je n\'ai pas mon livret, je clique sur la case d\'un chapitre déjà reçu : il s\'ouvre.']],
    relire: ['Mon classeur', 'Tous mes textes sont ici, rangés par thème, comme dans mon classeur en papier. Les livrets n\'y sont pas : ils ont leur cadre.',
      ['Ce que je vois, où appuyer', '<section class="classeur"><div class="cl-dos"><span>Classeur</span></div><div class="cl-anneaux"><i></i><i></i><i></i></div>' + titre('Mon classeur', ici(1, '3 textes')) + ici(2, '<input class="cherche" placeholder="Chercher un texte ou un thème…">')
          + '<div class="mt-theme" style="--ct:#2d6a4f"><h3 class="ici" data-n="3">Fiqh</h3><p>' + ici(4, lien('Les ablutions')) + '</p><p>La prière <span class="mt-niv">' + ici(5, 'niveau ' + lien('1') + ' · ' + lien('2')) + '</span></p></div></section>',
        ['Le nombre de textes dans mon classeur.', 'J\'écris un mot du titre ou du thème : seuls les textes qui le contiennent restent.', 'Un intercalaire par <strong>thème</strong>, comme dans mon classeur en papier.', 'Je clique sur le titre : le texte s\'ouvre. Les exercices sont dessous ; les refaire est un entraînement, rien n\'est noté.', 'Ce texte existe à plusieurs niveaux : je clique sur le numéro du niveau que je veux.']],
      ['Entretenir mon classeur', 'Les feuilles sont imprimées et distribuées en séance. Je les range par thème, je n\'en perds pas, et j\'apporte mon classeur à chaque séance.'],
      ['Il me manque une feuille', fenetre.replace('data-n="2"', 'data-n="1"'), ['J\'ouvre le texte, puis je clique sur <strong>Imprimer</strong>. Je range ensuite la feuille dans mon classeur.']]],
    textes: ['Mes résultats aux questions des textes', 'Mes résultats aux questions qui suivent chaque texte, et les appréciations du maître.',
      ['Le résumé, en haut', '<div class="synthese"><div><span>Lettres</span>' + ici(1, '<b>Très bien</b>') + '<small>' + ici(2, '3 TB · 1 B · 1 AB') + '</small></div><div><span>Non terminé</span>' + ici(3, '<b>1</b>') + '<small>copie à finir</small></div></div>',
        ['Mon niveau général : je range toutes mes lettres de la meilleure à la moins bonne, et c\'est celle <strong>du milieu</strong>.', '<strong>3 TB</strong> veut dire que j\'ai eu <strong>3 fois</strong> Très bien. Ici : 3 fois Très bien, 1 fois Bien, 1 fois Assez bien.', 'Le nombre de copies à finir. Elles sont aussi dans le cadre « À terminer ».']],
      ['Ce que veulent dire les lettres', '<strong>TB</strong> très bien · <strong>B</strong> bien · <strong>AB</strong> assez bien · <strong>P</strong> passable · <strong>I</strong> insuffisant'],
      ['Le tableau', table([[ici(1, 'Texte 5'), '12 déc.', ici(2, lien('Les ablutions')), ici(3, past('ok', 'Très bien')), ici(4, 'Bon travail')], ['—', '10 déc.', lien('La prière'), past('rendu', 'Rendu'), '']]),
        ['Mon 5e texte noté, en comptant depuis le premier. Le plus récent est en haut. Un tiret « — » : pas encore de résultat.', ouvrir(), 'Mon résultat (les couleurs sont expliquées dessous).', '|pc|Le mot du maître. « À revoir ensemble » : une question sera réexpliquée en séance. « Revu ensemble ✓ » : c\'est fait.', '|tel|Sur téléphone, le mot du maître se lit dans « Mon calendrier », en touchant le jour du texte.']],
      ['Les couleurs du résultat', past('ok', 'Vert') + ' : réussi (TB, B, AB, P).<br>' + past('revoir', 'Rouge') + ' : à revoir (I).<br>' + past('rendu', 'Doré') + ' : « À faire », je ne l\'ai pas encore rendu ; « Rendu », le maître va le corriger.<br>' + past('terminer', 'Orange') + ' : « Non terminé », ma copie est à finir.']],
    badges: ['Mes badges', 'Les badges que le maître m\'a remis. « L\'histoire de mes badges » garde la date et la raison de chacun.',
      ['Lire mes badges', '<div class="bg-liste">' + [[{ genre: 'classe', niveau: 1, b: BADGES_CLASSE.plume }, 'Plume d\'or · 1re place', '12 textes rendus'], [{ genre: 'classe', niveau: 3, b: BADGES_CLASSE.etoile }, 'Étoile de la classe · 3e place', '4 « Très bien »']].map(function(x, i) {
        return ici(i + 1, '<div class="bg">' + medaille(x[0]) + '<b>' + x[1] + '</b><span>' + x[2] + '</span></div>', true);
      }).join('') + '</div>',
      ['<strong>1, 2 ou 3</strong> : ma place dans la classe. Après chaque remise, tout le monde repart à zéro.', 'On gagne aussi avec sa moyenne, sa meilleure note, ses progrès, ou aucun « Non fait ». Et il y a un badge <strong>par livret terminé</strong>.']],
      ['Mon travail depuis la rentrée', '<table class="tv"><tbody><tr><td>' + ici(1, '<b>Très bien</b>') + '</td><td>' + ici(2, '14 « Très bien »') + '</td><td>' + ici(3, palierTravail(2)) + '</td><td>' + ici(4, 'Or : encore 6 TB') + '</td></tr></tbody></table>',
      ['Ce qu\'on regarde.', 'Où j\'en suis.', 'Mon niveau : bronze, argent, puis or.', 'Ce qui me manque pour monter.']]],
    evals: ['Mes notes aux évaluations', 'Mes notes sur 20, avec les appréciations du maître.',
      ['Ce que je vois', titre('Mes notes', ici(1, 'moyenne <b>13,5 / 20</b> · 2 notes')) + table([[ici(2, 'Évaluation 2'), '12 déc.', ici(3, lien('Les ablutions')), ici(4, past('ok', '15 / 20')), ici(5, 'Très bon travail')], ['Évaluation 1', '5 déc.', lien('La prière'), past('ok', '12 / 20'), '']]),
        ['Ma moyenne : toutes mes notes additionnées, puis divisées par leur nombre. Ici : 15 + 12 = 27, divisé par 2 = 13,5.', 'Ma 2e évaluation. La plus récente est en haut.', ouvrir(), 'Ma note : en <strong>vert</strong> à partir de 10, en <strong>rouge</strong> en dessous.', '|pc|Le mot du maître.', '|tel|Sur téléphone, le mot du maître se lit dans « Mon calendrier », en touchant le jour de l\'évaluation.']]],
    calendrier: ['Mon calendrier', 'Mes textes et mes notes, jour par jour.',
      ['Ce que je vois, où appuyer', '<div class="mini-cal"><div class="cal-tete">' + ici(1, '<button>←</button>') + 'décembre 2026' + '<button>→</button></div><div class="cal"><small>l</small><small>m</small><small>m</small><small>j</small><small>v</small><small>s</small><small>d</small><span>7</span><button class="ici" data-n="2">8<i><b class="pt pt-ok"></b><b class="pt pt-revoir"></b></i></button><span>9</span><button>10<i><b class="pt pt-arendre"></b></i></button><span>11</span><span class="auj ici" data-n="3">12</span><span>13</span></div></div>',
        ['Les flèches changent de mois.', 'Chaque point est un texte, au jour où il m\'a été donné. Je clique sur le jour : les textes, les résultats et le mot du maître s\'affichent. Il y a 4 points au plus par jour, mais tous les textes s\'ouvrent.', 'Le jour entouré, c\'est aujourd\'hui.']],
      ['Les couleurs des points', pt('ok') + 'réussi : TB, B, AB, P, chapitre validé, ou 10 et plus<br>' + pt('revoir') + 'à revoir : I, ou moins de 10<br>' + pt('arendre') + 'à faire ou à préparer<br>' + pt('rendu') + 'rendu, le maître va corriger<br>' + pt('terminer') + 'à terminer<br>' + pt('sans') + 'sans exercice : à lire, rien à rendre']],
    chiffres: ['En chiffres', 'Un résumé de mon travail depuis le début. Les chapitres de livret ne sont pas comptés dans les textes.',
      ['Ce que veut dire chaque chiffre', '<div class="tuiles">' + [['11', 'textes travaillés'], ['8', 'textes réussis'], ['13,5<small>/20</small>', 'moyenne des évaluations'], ['2', 'thèmes abordés'], ['1', 'livret'], ['1', 'à terminer']].map(function(t, i) { return '<div class="tuile"><div class="val">' + ici(i + 1, t[0]) + '</div><div class="lib">' + t[1] + '</div></div>'; }).join('') + '</div>',
        ['Tous les textes que j\'ai reçus.', 'Ceux que j\'ai réussis : TB, B, AB, P, ou 10 et plus.', 'La moyenne de mes notes sur 20 seulement. Un tiret : pas encore de note.', 'Le nombre de thèmes différents.', 'Le nombre de livrets que je suis.', 'Mes copies à finir.']]],
    messages: ['Messages', 'Pour poser une question ou signaler une absence. Le maître répond ici.',
      ['Ce que je vois, où appuyer', '<div class="fil"><div class="bulle b-famille"><small>Vous · 5 déc.</small>' + ici(1, 'Une question sur la leçon…') + '</div><div class="bulle b-enseignant nouveau"><small>L\'enseignant · 6 déc. · nouveau</small>' + ici(2, 'Nous la verrons samedi.') + '</div></div><div class="ecrire">' + '<div class="ici" data-n="3" style="flex:1"><textarea rows="2" placeholder="Votre message…"></textarea></div>' + ici(4, btn('Envoyer')) + '</div>',
        ['À droite, en vert : mes messages.', 'À gauche : les réponses du maître. « Nouveau » : je ne l\'avais pas encore lue.', 'J\'écris mon message ici.', 'Je clique sur <strong>Envoyer</strong>.']]],
    bulletin: ['Mon bulletin de suivi', 'Où j\'en suis dans chaque thème.',
      ['Ce que je vois', '<div class="b-theme"><div class="b-nom">Fiqh</div><div class="b-nb">' + ici(1, '<b>8</b> textes sur 12') + ' · ' + ici(2, 'moyenne <b>13,5/20</b>') + '</div>' + ici(3, '<div class="piste"><span class="c-ok" style="width:42%"></span><span class="c-revoir" style="width:8%"></span><span class="c-attente" style="width:17%"></span></div>', 1) + '<ul class="b-appr"><li>' + ici(4, 'Bon travail') + '</li></ul></div>',
        ['J\'ai reçu 8 textes, sur les 12 qui existent dans ce thème.', 'La moyenne de mes notes sur 20 dans ce thème, si j\'en ai.', 'La barre représente tous les textes du thème : ' + carre('c-ok') + 'réussis, ' + carre('c-revoir') + 'à revoir, ' + carre('c-attente') + 'en attente (à faire, à terminer ou à corriger), ' + carre('c-sans') + 'sans exercice, ' + carre('c-reste') + 'pas encore reçus.', 'Les 3 derniers mots du maître dans ce thème.']]],
    temps: ['Mes textes au fil du temps', 'Combien de textes et de chapitres j\'ai reçus chaque mois.',
      ['Ce que je vois', '<div class="mini-graph">' + graphique(['2026-10-05|TB', '2026-10-12|B', '2026-10-19|I', '2026-11-02|TB', '2026-11-09|TB', '2026-11-16|AB', '2026-11-23|I', '2026-11-30|'].map(function(x) { x = x.split('|'); return { date: x[0], note: x[1] }; })) + '<span class="ici" data-n="1" style="left:73.2%;top:0"></span><span class="ici" data-n="2" style="left:73.2%;top:60%"></span></div>',
        ['Le chiffre au-dessus : ce que j\'ai reçu dans le mois. Ici, 5 en novembre.', 'La barre est découpée : ' + carre('c-ok') + 'réussis, ' + carre('c-revoir') + 'à revoir, ' + carre('c-attente') + 'en attente (à faire, à terminer ou à corriger), ' + carre('c-sans') + 'sans exercice.']],
      ['Tout garder', '<div class="mini-centre">' + ici(1, btn('Tout enregistrer en PDF')) + '</div>', ['Ce bouton, tout en bas de la page, enregistre mon espace en PDF.']]]
  };
})();
