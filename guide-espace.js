// ============================================================
// guide-espace.js — « Mode d'emploi de l'espace élève » : le livret que découvrent les parents.
// Affiché par guide-espace.html, et joint à la lettre « Ouverture de l'espace élève » (courriers.html).
// Les explications et les petites images viennent des boutons « i » (AIDE, espace-aide.js) ; ici, seulement l'ordre,
// la mise en page et ce qui entoure (connexion, vue d'ensemble, questions). Une feuille = un <section class="g-page"> A4.
// Nombre de feuilles impair : avec la lettre devant, chaque élève a un nombre pair de pages (recto verso).
// guideEspace() → Promise({ css, html })
// ============================================================
function guideEspace() {
  // Partie n d'une explication « i » : image à gauche, explications à droite ; sans image : une phrase
  function numeros(l) { return '<ol>' + l.map(function(t) { var m = t.match(/^\|(pc|tel)\|/); return '<li' + (m ? ' class="' + m[1] + '"' : '') + '>' + t.replace(/^\|\w+\|/, '') + '</li>'; }).join('') + '</ol>'; }
  function image(h) { return '<div class="mini"><div>' + h + '</div></div>'; }
  function partie(x, large, sansTitre) {
    if (!x[2]) return '<div class="g-mot"><h4>' + x[0] + '</h4><p>' + x[1] + '</p></div>';
    return (sansTitre ? '' : '<h4>' + x[0] + '</h4>') + '<div class="g-duo' + (large ? ' large' : '') + '">' + image(x[1]) + numeros(x[2]) + '</div>';
  }
  // Un cadre de l'espace : k = nom dans AIDE, parties = numéros des explications à reprendre (toutes par défaut)
  var LARGES = { livrets: 1, relire: 1, textes: 1, evals: 1, chiffres: 1, bulletin: 1 };   // tableaux et barres : image en pleine largeur, explications dessous
  function cadre(k, ton, parties, suite) {
    var a = AIDE[k];
    return '<article class="g-cadre" style="--g:' + ton + '"><h3>' + a[0] + '</h3><p class="g-quoi">' + a[1] + '</p>'
      + (parties || a.slice(2).map(function(x, i) { return i; })).map(function(i) { return partie(a[i + 2], LARGES[k]); }).join('') + (suite || '') + '</article>';
  }
  function bloc(titre, ton, html) { return '<article class="g-cadre" style="--g:' + ton + '"><h3>' + titre + '</h3>' + html + '</article>'; }
  function parents(t) { return '<p class="g-parents"><b>Pour les parents :</b> ' + t + '</p>'; }
  function ici(n, h) { return '<span class="ici" data-n="' + n + '">' + h + '</span>'; }
  var VERT = '#2d6a4f', OR = '#9a7b3c', BLEU = '#3d5a73', BRUN = '#a4502f', GRIS = '#7a705f';

  var PARTIES = [   // titre, ce qu'on y apprend, feuilles
    ['Entrer dans l\'espace', 'l\'adresse, le mot de passe, le téléphone', [function() {
      return bloc('Se connecter', VERT, '<p class="g-quoi">Il suffit d\'un téléphone, d\'une tablette ou d\'un ordinateur avec internet. Rien n\'est à installer.</p>'
          + '<div class="g-duo">' + image('<div class="g-cx"><b class="g-cx-t">Kitab wa Hikmah</b><label>Identifiant ou prénom' + ici(2, '<span class="g-champ">Yasmine</span>') + '</label><label>Mot de passe' + ici(3, '<span class="g-champ">••••••••</span>') + '</label>' + ici(4, '<button class="k-btn">Se connecter</button>') + '</div>')
          + numeros(['J\'ouvre internet et j\'écris l\'adresse <strong>qiraat.fr/espace</strong>, ou je vise le carré ci-dessous avec l\'appareil photo du téléphone.', 'J\'écris mon <strong>prénom</strong>.', 'J\'écris mon <strong>mot de passe</strong>, exactement comme sur la feuille d\'ouverture : attention aux majuscules.', 'Je clique sur <strong>Se connecter</strong> : mon espace s\'ouvre.']) + '</div>'
          + '<div class="g-qr"><img src="/illustrations/qr-espace.svg" alt=""><div><b>qiraat.fr/espace</b>L\'adresse et le mot de passe sont écrits sur la feuille d\'ouverture. Je la garde précieusement, et je ne donne mon mot de passe à personne.</div></div>')
        + bloc('Les fois suivantes', VERT, '<ul><li>Sur le même appareil, l\'espace <strong>reste ouvert environ un mois</strong> : je n\'ai pas à tout réécrire à chaque fois.</li>'
          + '<li>Sur l\'appareil de quelqu\'un d\'autre, je clique sur <strong>Se déconnecter</strong>, en haut à droite, avant de partir.</li>'
          + '<li><strong>Plusieurs enfants</strong> : chacun a son espace et son mot de passe. Je clique sur « Se déconnecter », puis j\'entre le prénom de l\'autre enfant.</li></ul>')
        + bloc('L\'avoir sous la main, sur le téléphone', VERT, '<ul><li><strong>iPhone, iPad</strong> (Safari) : bouton de partage <b class="g-carre">↑</b>, puis « Sur l\'écran d\'accueil ».</li>'
          + '<li><strong>Android</strong> (Chrome) : menu <b class="g-carre">⋮</b>, puis « Ajouter à l\'écran d\'accueil ».</li></ul><p>Une petite image apparaît parmi mes applications : je la touche, et l\'espace s\'ouvre.</p>')
        + bloc('Je n\'arrive pas à entrer', BRUN, '<ul><li>Je vérifie le prénom et le mot de passe, lettre par lettre.</li><li>Après 8 essais ratés, l\'entrée est bloquée : j\'attends <strong>15 minutes</strong>, puis je recommence.</li><li>Mot de passe perdu : je le demande à l\'enseignant, qui me le redonne.</li></ul>');
    }]],
    ['L\'espace d\'un coup d\'œil', 'la page de haut en bas, le cadre du jour', [function(p) {
      var l = function(n, t, d, cl, ton) { return '<div class="g-pl ' + (cl || '') + '"' + (ton ? ' style="--g:' + ton + '"' : '') + '><b>' + t + '</b><span>' + d + '</span>' + (n ? '<i>p. ' + n + '</i>' : '') + '</div>'; };
      return bloc('Toute la page, de haut en bas', VERT, '<p class="g-quoi">Tout tient sur une seule page, que je fais défiler. Voici ses cadres, dans l\'ordre où je les vois.</p><div class="g-plan">'
          + l(p[9], 'Mon profil · Se déconnecter', 'tout en haut, à droite') + l(p[2], 'Le cadre du jour', 'le prochain cours, les vacances, les examens')
          + '<div class="g-pl3">' + l(p[3], 'À faire', 'mes devoirs', 'plein', VERT) + l(p[5], 'À rattraper', 'pas encore faits', 'plein', BLEU) + l(p[3], 'À préparer', 'mon livret', 'plein', OR) + l(p[5], 'À terminer', 'mes copies à finir', 'plein', BRUN) + l(p[5], 'À revoir ensemble', 'à réexpliquer', 'plein', GRIS) + '</div>'
          + l(p[6], 'Ma progression dans les livrets', 'chapitre par chapitre') + '<div class="g-pl2"><div>' + l(p[11], 'Mon classeur', 'tous mes textes, rangés par thème') + '</div><div>' + l(p[6], 'Mes badges', 'mes places, mon travail') + '</div></div>'
          + '<div class="g-pl2"><div>' + l(p[7], 'Mes résultats aux questions des textes', 'mes lettres : TB, B, AB…') + l(p[8], 'Mes notes aux évaluations', 'notes sur 20') + '</div><div>' + l(p[8], 'Mon calendrier', 'jour par jour') + l(p[9], 'En chiffres', 'le résumé') + l(p[9], 'Messages', 'écrire à l\'enseignant') + '</div></div>'
          + l(p[10], 'Mon bulletin de suivi', 'thème par thème') + l(p[10], 'Mes textes au fil du temps', 'mois par mois') + '</div>'
          + '<p class="g-note"><strong>Je ne vois pas un de ces cadres ?</strong> C\'est normal : certains n\'apparaissent que s\'ils ont quelque chose à montrer. Pas de copie à finir, pas de cadre « À terminer ». Sur téléphone, les cadres sont les uns sous les autres.</p>')
        + bloc('Le bouton « i »', OR, '<p>À côté du titre de chaque cadre, un petit <b class="g-i">i</b> rappelle à quoi il sert et où appuyer. C\'est ce mode d\'emploi, toujours sous la main.</p>');
    }, function() {
      var j = function(cl, n, d) { return '<div class="' + cl + '">' + n + '<b>' + d + '</b></div>'; };
      return bloc('Le cadre du jour', VERT, '<p class="g-quoi">Tout en haut : est-ce qu\'il y a cours ? Il se met à jour tout seul.</p><div class="g-duo large">'
          + image('<section class="jour"><div class="j-date">mardi<b>8</b>décembre</div><div class="j-etat"><div class="j-sur">Pas de cours aujourd\'hui</div><div class="j-titre">' + ici(1, 'Prochain cours samedi') + '</div><div class="j-detail">Le 12 décembre, de 10h à 12h</div></div>'
            + '<div class="j-semaine">' + j('auj', 'mar', 8) + j('', 'mer', 9) + j('', 'jeu', 10) + j('', 'ven', 11) + '<div class="cours ici" data-n="2">sam<b>12</b></div>' + j('', 'dim', 13) + j('', 'lun', 14) + '</div>'
            + '<div class="j-suite"><div class="fort"><span>Examens</span><b class="ici" data-n="3">samedi 12 décembre</b> <small>· dans 4 jours</small></div><div><span>Prochaines vacances</span><b>du 19 décembre au 3 janvier</b></div></div></section>')
          + numeros(['Le prochain cours, avec le jour et l\'heure. Pendant les vacances, le cadre devient doré et annonce la reprise.', 'Les 7 jours qui viennent : en <strong>vert</strong>, un jour de cours ; en doré pâle, un jour de vacances ; entouré, aujourd\'hui.', 'Les examens et les réunions des deux mois à venir, et les prochaines vacances. En <strong>rouge</strong> : dans moins d\'une semaine.']) + '</div>'
          + '<p>Sous « Assalamou alaykoum », un encadré <strong>« Rien que pour toi »</strong> apparaît parfois : ce sont les adaptations prévues pour moi par l\'enseignant.</p>')
        + bloc('L\'habitude à prendre, entre deux séances', OR, '<div class="g-pas">'
          + [['Je me connecte', 'Je lis le cadre du jour, puis les cadres de couleur : le chiffre dans le rond dit combien il reste à faire.'], ['Je fais mon texte', '« À faire » : je lis ma feuille et je réponds aux questions, sur la feuille.'], ['Je rattrape', '« À rattraper » : si j\'ai du retard, je commence par le premier de la liste, un texte à la fois.'], ['Je prépare', '« À préparer » : j\'ouvre mon livret imprimé à la page indiquée, et je m\'exerce à voix haute.'], ['Je rends', 'J\'envoie une photo, ou j\'apporte la feuille à la séance.'], ['Je regarde et je range', 'Je lis le mot du maître, puis la feuille va dans mon classeur, à son thème. Livret et classeur dans le cartable !']]
            .map(function(x) { return '<div><b>' + x[0] + '</b>' + x[1] + '</div>'; }).join('') + '</div>')
        + parents('un coup d\'œil au début de la semaine suffit : les cadres de couleur, en haut, disent tout ce qui est attendu. S\'il n\'y en a aucun de rempli, votre enfant est à jour.');
    }]],
    ['Mon travail', 'faire, préparer, envoyer, imprimer, rattraper', [function() {
      return cadre('rendre', VERT, [0], parents('le chiffre dans le rond est le nombre de textes attendus. Quand tout est rendu, le cadre le dit : « Tout est rendu, bravo ! »'))
        + cadre('lire', OR, null, parents('la page se travaille sur le <strong>livret imprimé</strong>. Demandez à votre enfant de vous la lire avant la séance.'));
    }, function() {
      return bloc('Envoyer mon devoir', VERT, '<p class="g-quoi">Je réponds sur ma feuille, puis je la montre au maître de deux façons : je l\'apporte à la séance, ou je l\'envoie d\'ici.</p>' + partie(AIDE.rendre[3], false, true)
          + '<div class="g-mot"><h4>Pour une bonne photo</h4><p>La feuille à plat, bien éclairée, sans ombre, et toute la page dans l\'image. Une photo par page. Tout doit pouvoir se lire.</p></div>'
          + '<div class="g-mot"><h4>L\'envoi n\'aboutit pas ?</h4><p>Je garde la page ouverte jusqu\'au message « Devoir envoyé ». Sinon, je vérifie internet, puis je clique sur « Réessayer ». En tout, les fichiers ne dépassent pas 20 Mo.</p></div>')
        + bloc('Imprimer une feuille', VERT, '<p class="g-quoi">Les feuilles sont distribuées en séance. Si j\'en ai perdu une, ou si j\'étais absent, je peux l\'imprimer.</p>' + partie(AIDE.rendre[4], false, true)
          + '<p>C\'est pareil partout : dans « À rattraper », dans « À terminer », dans mon classeur ou dans mes résultats, <strong>un titre souligné s\'ouvre toujours d\'un clic</strong>.</p><p>« <strong>Numérique</strong> » à côté du titre : il n\'y a pas de feuille pour ce texte. Je le lis dans l\'espace, j\'écris mes réponses sur une feuille à moi, et je l\'envoie de la même façon.</p>'
          + '<p>Pour garder la feuille dans l\'ordinateur sans l\'imprimer, je choisis « Enregistrer au format PDF » à la place de l\'imprimante.</p>');
    }, function() {
      return cadre('rattraper', BLEU, [0], '<p>Je les imprime et je les envoie comme dans « À faire » (page précédente).</p>' + parents('l\'ordre est choisi par l\'enseignant. Un texte à la fois, en commençant par le premier : inutile de tout faire d\'un coup.'))
        + cadre('terminer', BRUN, [0], '<p>Je reprends ma feuille, je réponds aux questions qui restent, puis je clique sur <strong>Envoyer ma copie terminée</strong>. Elle passe dans <em>Rendu, en attente de correction</em>.</p>')
        + bloc('À revoir ensemble', GRIS, '<p>Les textes où une question n\'a pas été comprise : le maître me l\'explique en séance. Je clique sur <strong>Relire</strong> pour préparer mes questions. Une fois revu, le texte disparaît d\'ici.</p>');
    }]],
    ['Mes livrets et mon classeur', 'où j\'en suis, mes badges, retrouver un texte', [function() {
      return cadre('livrets', VERT, null, parents('une case verte est un chapitre validé par le maître. C\'est le meilleur endroit pour mesurer le chemin parcouru, et encourager.')) + cadre('badges', OR, [0]);
    }, function() { return cadre('relire', VERT); }]],
    ['Mes résultats', 'les lettres, les notes, le calendrier', [function() { return cadre('textes', VERT); }, function() { return cadre('evals', VERT) + cadre('calendrier', VERT); }]],
    ['Écrire, et faire le point', 'messages, bulletin, profil', [function() {
      return cadre('messages', VERT, null, parents('la messagerie est le moyen de communiquer avec nous : une absence, un retard, une question sur une leçon. Le mot « nouveau » signale une réponse que vous n\'avez pas encore lue.'))
        + cadre('chiffres', VERT)
        + bloc('Mon profil', VERT, '<p class="g-quoi">Le bouton <strong>Mon profil</strong>, tout en haut : mes informations, ma classe (enseignant, jours et heures des cours) et ma formule.</p><p>Une information à corriger ? Je la signale à l\'enseignant. Il voit aussi mes visites sur l\'espace : la date, le temps passé et les textes ouverts.</p>');
    }, function() { return cadre('bulletin', VERT) + bloc('Mon travail depuis la rentrée', OR, '<p>Sous « Mes badges », un tableau de cinq lignes : assiduité, très bien, constance, maîtrise, persévérance. Sur chaque ligne : où j\'en suis, mon niveau (bronze, argent, puis or) et ce qui me manque pour monter. L\'assiduité compare le nombre de textes que j\'ai rendus à celui des autres élèves de ma classe, sans donner aucun nom.</p>') + cadre('temps', VERT, null, '<p>Dans la fenêtre qui s\'ouvre, je choisis « Enregistrer au format PDF ». C\'est utile en fin de trimestre, pour garder une trace.</p>'); }]],
    ['Questions, et mémo', 'les réponses utiles, la page à garder', [function() {
      var q = function(t, r) { return '<div class="g-q"><b>' + t + '</b><p>' + r + '</p></div>'; };
      return bloc('Les questions qui reviennent', VERT, '<div class="g-qs">'
          + q('Nous n\'avons pas d\'imprimante.', 'Ce n\'est pas gênant : les livrets et les textes sont distribués en séance. S\'il manque une feuille, écrivez-le dans « Messages ».')
          + q('J\'ai envoyé la mauvaise photo.', 'Je clique sur « Envoyer un autre devoir », en bas du cadre « À faire », j\'écris le nom du texte et j\'envoie la bonne.')
          + q('J\'ai rendu ma feuille en séance. Dois-je aussi l\'envoyer ?', 'Non, une seule fois suffit.')
          + q('Mon texte est encore dans « À faire ».', 'S\'il a été rendu sur papier, il y reste jusqu\'à ce que le maître l\'ait noté.')
          + q('J\'ai beaucoup de textes à rattraper.', 'Je commence par celui qui est mis en avant, puis je suis l\'ordre. Les « facultatifs » viennent à la fin, si j\'ai le temps.')
          + q('Un texte est marqué « numérique ».', 'Il n\'est pas distribué sur papier : je l\'ouvre en cliquant sur son titre.')
          + q('Les exercices faits à l\'écran sont-ils notés ?', 'Non. Sous un texte ouvert, les refaire est un entraînement : rien n\'est enregistré.')
          + q('Qui voit mes notes ?', 'L\'enseignant, et ceux qui ont mon mot de passe. Les autres élèves ne les voient pas.')
          + q('J\'ai préparé mon chapitre, il est encore dans « À préparer ».', 'Il y reste jusqu\'à ce que le maître m\'ait écouté et l\'ait validé.')
          + q('Peut-on ouvrir l\'espace sur deux téléphones ?', 'Oui, avec le même prénom et le même mot de passe : celui de la mère, du père, et l\'ordinateur de la maison.')
          + q('La page ne change pas, ou reste vide.', 'Je vérifie internet, puis je recharge la page. Si cela continue, je le signale à l\'enseignant.')
          + q('Puis-je changer mon mot de passe ?', 'Je le demande à l\'enseignant : c\'est lui qui le change.')
          + '</div>')
        + bloc('Une autre question ?', OR, '<p>Le petit <b class="g-i">i</b> à côté de chaque titre répond souvent tout de suite. Sinon, écrivez-nous dans « Messages » : nous vous répondrons au même endroit.</p>');
    }, function() {
      var v = function(a, b) { return '<tr><td>' + a + '</td><td>' + b + '</td></tr>'; };
      return bloc('À garder sous la main', OR, '<p class="g-quoi">Cette page résume tout. On peut l\'afficher à la maison.</p><h4>Je veux…</h4><table class="g-memo">' + v('Savoir quoi rendre', 'À faire') + v('Savoir quoi préparer', 'À préparer') + v('Rattraper mon retard, dans l\'ordre', 'À rattraper') + v('Lire un texte « numérique »', 'le titre du texte') + v('Rendre un devoir', 'Envoyer mon devoir') + v('Imprimer une feuille perdue', 'le titre du texte, puis Imprimer') + v('Savoir où j\'en suis dans mon livret', 'Ma progression dans les livrets') + v('Voir mes badges et mon travail global', 'Mes badges') + v('Retrouver un ancien texte', 'Mon classeur') + v('Lire le mot du maître', 'Mes résultats, Mon calendrier') + v('Prévenir, poser une question', 'Messages') + v('Garder une trace de tout', 'Tout enregistrer en PDF') + '</table>')
        + bloc('Ce que veut dire mon résultat', VERT, '<table class="g-let">' + [['TB', 'très bien'], ['B', 'bien'], ['AB', 'assez bien'], ['P', 'passable'], ['I', 'insuffisant']].map(function(x) { return v('<b class="pastille p-' + (x[0] === 'I' ? 'revoir' : 'ok') + '">' + x[0] + '</b>', x[1]); }).join('') + v('<b class="pastille p-rendu">Rendu</b>', 'bientôt corrigé') + v('<b class="pastille p-terminer">Non terminé</b>', 'copie à finir') + '</table>')
        + bloc('Lire les couleurs', VERT, '<p>Les mêmes couleurs veulent dire la même chose dans les résultats et dans le calendrier.</p><div class="g-coul">'
          + [['ok', 'Vert', 'réussi, ou validé'], ['revoir', 'Rouge', 'à revoir'], ['arendre', 'Rond vide doré', 'à faire, à préparer'], ['rendu', 'Doré', 'rendu, le maître va corriger'], ['terminer', 'Orangé', 'à terminer'], ['sans', 'Gris', 'sans exercice, rien à rendre']].map(function(x) { return '<div><i class="pt pt-' + x[0] + '"></i><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>')
        + '<p class="g-fin">Qu\'Allah facilite et bénisse l\'apprentissage de votre enfant.</p>';
    }]]
  ];

  // Numéro de chaque feuille : la couverture est la page 1
  var n = 1, debuts = PARTIES.map(function(P) { var d = n + 1; n += P[2].length; return d; }), total = n, p = []; for (var i = 0; i <= total; i++) p[i] = i;
  // p[…] du plan : numéros des feuilles « Mon travail », « Mes livrets »… calculés, pas écrits à la main
  var t = debuts, plan = { 2: t[1] + 1, 3: t[2], 5: t[2] + 2, 6: t[3], 11: t[3] + 1, 7: t[4], 8: t[4] + 1, 9: t[5], 10: t[5] + 1 };
  function feuille(num, tete, corps) {
    return '<section class="g-page"><div class="g-haut"><span>' + tete + '</span></div><div class="g-corps">' + corps + '</div><div class="g-bas"><span>qiraat.fr · Kitab wa Hikmah · mode d\'emploi de l\'espace élève</span><b>' + num + '</b></div></section>';
  }
  var html = '<section class="g-page g-une"><div class="g-corps">' + ENTETE_HTML + '<h1>L\'espace élève</h1><p class="g-sous">Mode d\'emploi, pour les parents et pour les élèves</p>'
    + '<div class="g-intro"><p>L\'espace élève est la page personnelle de votre enfant sur internet. On y voit, à tout moment :</p>'
    + '<div class="g-trois"><div><b>ce qu\'il a à faire</b>la page à préparer, le texte à rendre, ce qui reste à rattraper</div><div><b>où il en est</b>ses livrets chapitre par chapitre, ses notes, le mot du maître</div><div><b>comment nous joindre</b>une question, une absence : tout s\'écrit au même endroit</div></div></div>'
    + '<div class="g-papier"><h2>Le papier d\'abord</h2><p>Le travail se fait <strong>sur papier</strong>. Les livrets et les textes sont imprimés et distribués en séance ; chaque élève entretient son <strong>classeur</strong> et l\'apporte à chaque fois. L\'espace en ligne les complète : il aide à savoir quoi faire, à rattraper une absence et à suivre les progrès.</p></div>'
    + '<div class="g-som"><h2>Dans ce mode d\'emploi</h2>' + PARTIES.map(function(P, i) { return '<div><i>' + (i + 1) + '</i><b>' + P[0] + '</b><span>' + P[1] + '</span><em>' + debuts[i] + '</em></div>'; }).join('') + '</div>'
    + '<p class="g-je">Dans ces pages, c\'est l\'élève qui parle : « je », c\'est lui. Les images sont des exemples ; un <span class="g-num">1</span> orange montre où regarder ou appuyer, et l\'explication porte le même numéro.</p></div></section>'
    + PARTIES.map(function(P, i) { return P[2].map(function(f, k) { return feuille(debuts[i] + k, '<i>' + (i + 1) + '</i>' + P[0], f(plan)); }).join(''); }).join('');
  html = '<div class="guide">' + html.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»').replace(/ ([:;?!])(?=[\s<])/g, '\u00a0$1') + '</div>';

  // Styles de l'espace (espace.css) limités au guide, sans leurs adaptations au téléphone et à l'impression
  return fetch('/espace.css' + ((document.querySelector('script[src*="guide-espace.js"]') || {}).src || '').replace(/^[^?]*/, '')).then(function(r) { return r.text(); }).then(function(texte) {
    var f = new CSSStyleSheet(); f.replaceSync(texte);
    var regles = Array.prototype.filter.call(f.cssRules, function(r) { return r instanceof CSSStyleRule; }).map(function(r) { return r.cssText.replace(/^(:root|body)(?= ?\{)/, ':scope'); }).join('\n');
    var couv = Array.prototype.map.call(document.head.querySelectorAll('style'), function(s) { return s.textContent; }).filter(function(s) { return s.indexOf('couv-arabe') !== -1; }).join('');
    return { html: html, css: couv + '@scope (.guide) {' + regles + '}' + GUIDE_CSS };
  });
}

var GUIDE_CSS = '@page guide{size:A4;margin:0;@bottom-center{content:none}}'
  + '.guide{font:12pt/1.38 "EB Garamond",Georgia,serif;color:#1a1712;background:none;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
  + '.guide .g-page{page:guide;position:relative;box-sizing:border-box;width:210mm;height:296.8mm;padding:20mm 17mm 17mm;overflow:hidden;background:#fff;break-after:page}'
  + '.guide .g-page:last-child{break-after:auto}'
  + '.guide .g-corps{height:100%;display:flex;flex-direction:column;gap:7mm}'
  + '.guide p{margin:0 0 1.6mm;text-align:left}.guide ul{margin:0;padding-left:5mm}.guide li{margin-bottom:1mm;text-align:left}'
  // Haut et bas de feuille
  + '.guide .g-haut{position:absolute;top:8.5mm;left:17mm;right:17mm;padding-bottom:1.2mm;border-bottom:.2mm solid #d9d2c3;font:600 10.5pt "Cormorant SC",serif;letter-spacing:1.5px;color:#9a7b3c}'
  + '.guide .g-haut i,.guide .g-som i{display:inline-block;width:5.2mm;height:5.2mm;margin-right:2mm;border-radius:50%;background:#2d6a4f;color:#fff;font:700 9.5pt/5.2mm "EB Garamond",serif;letter-spacing:0;text-align:center}'
  + '.guide .g-bas{position:absolute;bottom:7.5mm;left:17mm;right:17mm;display:flex;justify-content:space-between;font:9pt "Cormorant SC",serif;letter-spacing:.8px;color:#7a705f}.guide .g-bas b{font:600 11pt "EB Garamond",serif;color:#2d6a4f}'
  // Un cadre expliqué
  + '.guide .g-cadre{border-left:1mm solid var(--g);padding-left:5mm}'
  + '.guide .g-cadre h3{margin:0 0 .8mm;font:600 18pt/1.1 "Cormorant SC",serif;letter-spacing:.5px;color:var(--g)}'
  + '.guide .g-cadre h4{margin:2.6mm 0 1.6mm;font:700 11.5pt/1.2 "Cormorant SC",serif;letter-spacing:.8px;color:#1a1712}'
  + '.guide .g-quoi{font-size:12pt;color:#3a342a}'
  + '.guide .g-duo{display:grid;grid-template-columns:99mm minmax(0,1fr);gap:5mm;align-items:start;margin-bottom:1.5mm}.guide .g-duo.large{grid-template-columns:minmax(0,1fr);gap:3mm}.guide .g-duo.large ol{columns:2;column-gap:7mm}.guide .g-duo.large li{break-inside:avoid}'
  + '.guide .g-duo>*{min-width:0}'
  + '.guide .mini{padding:4mm 3.5mm 3.5mm 5.5mm;border-radius:1mm}.guide .mini>div{zoom:.7}.guide .g-duo.large .mini>div{zoom:.88}'
  + '.guide .mini .jour{margin:0;background:#fff;grid-template-columns:120px minmax(0,1fr) auto}.guide .jour .ici{outline-offset:1px}.guide .jour .j-titre{margin:9px 0 7px;font-size:25px}.guide .jour b.ici{display:inline-block;margin:5px 0 2px 26px}.guide .jour .j-titre .ici{margin-left:20px}.guide .j-semaine{padding-right:14px;gap:2px}'
  + '.guide ol{margin:0;padding:0;list-style:none;counter-reset:pas}.guide ol li{position:relative;margin-bottom:1.3mm;padding-left:6.6mm;line-height:1.3;counter-increment:pas}'
  + '.guide ol li::before,.guide .g-num{box-sizing:border-box;width:4.8mm;height:4.8mm;border-radius:50%;background:#d9820f;color:#fff;font:700 9.5pt/4.8mm "EB Garamond",serif;text-align:center}'
  + '.guide ol li::before{content:counter(pas);position:absolute;left:0;top:.2mm}.guide .g-num{display:inline-block}.guide ol li.tel{counter-increment:none}.guide ol li.tel::before{content:"";width:2mm;height:2mm;left:1.4mm;top:1.7mm}'
  + '.guide .ici::after{width:29px;height:29px;font-size:19px;line-height:29px;left:-31px;top:-19px}.guide .af-nb .ici{display:block;outline-offset:3px;border-radius:16px}.guide .mini .af-nb .ici::after{left:-44px;top:-8px}.guide .mini :is(.synthese,.tuiles,.jour) .ici::after{left:-37px;top:-3px}.guide .mini :is(.synthese,.tuiles) .ici{outline-offset:1px}.guide .mini .j-semaine .ici::after{left:0;top:-34px}.guide .mini .synthese .ici::after{font:700 19px/29px "EB Garamond",serif}'
  + '.guide .pt{margin-right:4px}.guide .car{display:inline-block;width:10px;height:10px}'
  + '.guide .g-mot h4{margin-bottom:.4mm}.guide .g-mot p{margin:0}'
  + '.guide .g-parents{margin:2.2mm 0 0;padding:1.6mm 4mm 1.8mm;background:#fbf6ea;font-size:11.6pt}.guide .g-parents b{color:#7a5f28}.guide .g-parents strong{font-weight:600}'
  + '.guide .g-note{margin:3mm 0 0}'
  // Couverture
  + '.guide .g-une{padding:20mm 22mm 16mm;border-top:3.5mm solid #2d6a4f}.guide .g-une .g-corps{gap:0;justify-content:space-between}'
  + '.guide h1{margin:5mm 0 0;font:600 40pt/1.05 "Cormorant SC",serif;letter-spacing:2px;text-align:center;color:#1a1712}.guide .g-sous{text-align:center;font-size:15pt;font-style:italic;color:#7a705f}'
  + '.guide .g-intro{font-size:12.5pt}.guide .g-trois{display:grid;grid-template-columns:repeat(3,1fr);gap:7mm;margin-top:4mm}.guide .g-trois div{padding-top:2mm;border-top:.7mm solid #2d6a4f;font-size:11.5pt;line-height:1.3}.guide .g-trois b{display:block;margin-bottom:.6mm;font:600 14.5pt/1.15 "Cormorant SC",serif;color:#2d6a4f}'
  + '.guide .g-une h2{margin:0 0 1.5mm;font:600 17pt "Cormorant SC",serif;letter-spacing:.8px;color:#2d6a4f}.guide .g-papier{padding:4mm 6mm;background:#fbf6ea;font-size:12pt}.guide .g-papier h2{color:#7a5f28}.guide .g-papier p{margin:0}'
  + '.guide .g-som div{display:flex;align-items:baseline;padding:1.5mm 0;border-bottom:.2mm solid #e8e2d4}.guide .g-som i{flex:none}.guide .g-som b{flex:none;width:63mm;font:600 13.5pt "Cormorant SC",serif}.guide .g-som span{flex:1;font-style:italic;color:#7a705f}.guide .g-som em{font-style:normal;font-weight:600;color:#2d6a4f}'
  + '.guide .g-je{margin:0;font-size:11pt;color:#3a342a}'
  // Connexion
  + '.guide .g-cx{width:300px;margin:0 auto;padding:20px 26px 24px;background:#fff;text-align:center}.guide .g-cx-t{font:600 27px "Cormorant SC",serif;color:#2d6a4f}.guide .g-cx label{display:block;margin:12px 0 16px;text-align:left;font:15px "Cormorant SC",serif;color:#7a705f}.guide .g-cx .ici{display:block;margin-top:5px}.guide .g-cx>.ici{margin-top:22px}.guide .g-cx .k-btn{width:100%}'
  + '.guide .g-champ{display:block;padding:7px 10px;border:1px solid #d9d2c3;font:17px "EB Garamond",serif;color:#1a1712}'
  + '.guide .g-qr{display:flex;align-items:center;gap:5mm;margin-top:3mm}.guide .g-qr img{width:27mm}.guide .g-qr b{display:block;font-size:15pt;color:#2d6a4f}'
  + '.guide .g-carre,.guide .g-i{display:inline-block;min-width:5mm;height:5mm;border:.2mm solid #7a705f;border-radius:1mm;font:600 10pt/4.6mm "EB Garamond",serif;text-align:center}.guide .g-i{border-color:#9a7b3c;border-radius:50%;color:#9a7b3c;font-style:italic}'
  // Plan de la page
  + '.guide .g-plan{display:grid;gap:1.7mm;margin:2.5mm 0;padding:4mm;background:#f3f0e8}.guide .g-pl{position:relative;padding:1.8mm 12mm 2mm 3.5mm;background:#fff;border:.2mm solid #d9d2c3;line-height:1.2}.guide .g-pl b{display:block;font:600 12.5pt/1.15 "Cormorant SC",serif}.guide .g-pl span{font-size:10.3pt;font-style:italic;color:#7a705f}'
  + '.guide .g-pl i{position:absolute;right:3mm;top:50%;transform:translateY(-50%);font-style:normal;font-size:10pt;color:#9a7b3c}.guide .g-pl.plein{background:var(--g);border-color:var(--g);color:#fff}.guide .g-pl.plein *{color:#fff}'
  + '.guide .g-pl3{display:grid;grid-template-columns:repeat(6,1fr);gap:1.7mm}.guide .g-pl3>*{grid-column:span 2}.guide .g-pl3>:nth-child(-n+2){grid-column:span 3}.guide .g-pl2{display:grid;grid-template-columns:1.5fr 1fr;gap:1.7mm}.guide .g-pl2>div{display:grid;gap:1.7mm}'
  // Habitude, couleurs, questions, mémo
  + '.guide .g-pas{display:grid;grid-template-columns:repeat(3,1fr);gap:3.5mm 6mm;margin-top:2mm;counter-reset:pas}.guide .g-pas div{position:relative;padding-left:8mm;font-size:10.8pt;line-height:1.3;counter-increment:pas}.guide .g-pas div::before{content:counter(pas);position:absolute;left:0;top:-1mm;font:600 23pt/1 "Cormorant SC",serif;color:#9a7b3c}.guide .g-pas b{display:block;font:600 12.5pt/1.2 "Cormorant SC",serif}'
  + '.guide .g-coul{display:flex;flex-wrap:wrap;gap:1.2mm 8mm}.guide .g-coul div{white-space:nowrap}.guide .g-coul .pt{width:11px;height:11px;margin-right:2mm}.guide .g-coul b{margin-right:1.5mm}'
  + '.guide .g-qs{display:grid;grid-template-columns:1fr 1fr;gap:7mm 10mm;margin-top:2.5mm}.guide .g-q b{display:block;margin-bottom:.3mm;font-size:11.8pt;line-height:1.25}.guide .g-q p{margin:0}'
  + '.guide table.g-memo{font-size:12.5pt}.guide .g-memo td{width:50%;padding:1.7mm 1mm;border-bottom:.2mm solid #e8e2d4}.guide .g-memo tr:last-child td{border-bottom:0}.guide .g-memo td:last-child{font-weight:600;color:#2d6a4f}'
  + '.guide .g-let,.guide .g-let tbody{display:grid;grid-template-columns:repeat(3,1fr);gap:0 6mm;font-size:12pt}.guide .g-let tbody{grid-column:1/-1}.guide .g-let tr{display:flex;gap:3mm;padding:1.2mm 0;border-bottom:.2mm solid #e8e2d4}.guide .g-let td{padding:0;border:0!important}'
  + '.guide .g-fin{margin:0;text-align:center;font-style:italic;font-size:12.5pt;color:#7a705f}'
  + '.guide .mini .bg-liste{grid-template-columns:repeat(2,1fr);gap:9px}.guide .mini .bg{padding:9px 3px;font-size:14px}.guide .mini .bg .md{width:66px;height:75px}.guide .mini .bg b{font-size:15px}'
  + '@media screen{.guide .g-page{margin:0 auto 14px;box-shadow:0 1px 6px rgba(0,0,0,.18)}}';
