// ============================================================
// badges.js — les badges de motivation : règles, dessins et PDF. Un seul endroit pour l'espace élève et le Suivi.
//   Badges de la classe : le premier, ou les premiers à égalité.
//   Badges personnels   : bronze, argent, or ; chacun peut les gagner tous.
//   Un badge par livret : quand il est terminé, avec la vignette du livret. Les chapitres de livret ne comptent dans aucun autre badge.
// Rien n'est donné tout seul : l'enseignant clique sur « Distribuer » (Suivi). Chaque distribution écrit une ligne par élève dans
// l'onglet « Impressions » (texteId « badges »), avec les badges reçus et leur raison : c'est l'historique (lireBadges, ecrireBadges).
// Jamais de classement complet, ni le nom ou la note d'un autre élève dans l'espace.
// ============================================================

function debutBadges() { var d = new Date(); return new Date(d.getFullYear() - (d.getMonth() >= 7 ? 0 : 1), 7, 1).getTime(); }   // 1er août, rentrée, comme l'année scolaire du Suivi
// Ce que valent les textes d'un élève, depuis la rentrée. lignes : [{ date, note, texteId, appreciation, revoir }]
function mesuresBadges(lignes, depuis) {
  var m = { faits: 0, tb: 0, nf: 0, serie: 0, revus: 0, nbEvals: 0, moy: null, max: null, progres: null }, ev = [], suite = 0;
  lignes.map(function(l) { return { l: l, d: new Date(l.date).getTime() }; })
    .filter(function(x) { return x.d >= depuis && String(x.l.texteId) !== 'livret_madaniyya'; })
    .sort(function(a, b) { return a.d - b.d; }).forEach(function(x) {
      var t = String(x.l.note == null ? '' : x.l.note).trim(), u = t.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.\s]+/g, ' ').trim();
      if (/^vu/.test(x.l.revoir || '') || /\[\s*revu[^\]]*\]\s*$/i.test(x.l.appreciation || '')) m.revus++;
      if (/^(NF|NON (FAITE?|FINIE?|TERMINEE?))$/.test(u)) { m.nf++; suite = 0; return; }
      if (!u || /^(ABS|ABSENTE?|NL|NON LUE?|V|VALIDEE?|SE|SANS EXOS?|SANS EXERCICES?)$/.test(u)) return;   // sans note, sans exercice, ou chapitre de livret validé
      m.faits++; suite++; m.serie = Math.max(m.serie, suite);
      if (/^(TB|T B|TRES BIEN)$/.test(u)) m.tb++;
      if (/^\d+([.,]\d+)?$/.test(t)) ev.push(Math.min(20, parseFloat(t.replace(',', '.'))));
    });
  var moy = function(l) { return Math.round(l.reduce(function(a, b) { return a + b; }, 0) / l.length * 100) / 100; };
  m.nbEvals = ev.length;
  if (ev.length) { m.max = Math.max.apply(null, ev); m.moy = moy(ev); }
  if (ev.length >= 4) { var k = Math.floor(ev.length / 2); m.progres = Math.round((moy(ev.slice(-k)) - moy(ev.slice(0, k))) * 100) / 100; }
  return m;
}
// Badges de la classe : ce qui est comparé (null = pas encore en jeu)
var VALEURS_BADGES = {
  plume: function(m) { return m.faits >= 3 ? m.faits : null; },
  excellence: function(m) { return m.nbEvals >= 2 && m.moy >= 10 ? m.moy : null; },
  sommet: function(m) { return m.max >= 10 ? m.max : null; },
  etoile: function(m) { return m.tb >= 2 ? m.tb : null; },
  parole: function(m) { return m.faits >= 3 && m.nf * 4 <= m.faits ? m.faits - m.nf * 1000 : null; },   // le moins de Nf ; à égalité, le plus de textes
  progres: function(m) { return m.progres >= 0.5 ? m.progres : null; }
};
// La classe en chiffres : le meilleur résultat pour chaque badge
function classeBadges(mesures) {
  mesures = mesures.filter(function(m) { return m.faits || m.nf; });   // ceux qui ont commencé
  var c = { effectif: mesures.length, meilleurs: {} };
  Object.keys(VALEURS_BADGES).forEach(function(k) {
    mesures.forEach(function(m) {
      var v = VALEURS_BADGES[k](m); if (v === null) return;
      if (c.meilleurs[k] === undefined || v > c.meilleurs[k]) c.meilleurs[k] = v;
    });
  });
  return c;
}

var _bg = {
  n: function(x) { return String(Math.round(x * 10) / 10).replace('.', ','); },
  s: function(n, mot, pluriel) { return _bg.n(n) + ' ' + (n >= 2 ? pluriel || mot + 's' : mot); },
  maj: function(t) { return t.charAt(0).toUpperCase() + t.slice(1); },
  e: function(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
};
// nom, ce qu'il récompense, couleurs (trait, fond), dessin (48 × 48), raison(m)
var BADGES_CLASSE = {
  plume: { c: ['#2f7fb5', '#d9edf9'], nom: 'Plume d\'or', quoi: 'Le plus de textes rendus', raison: function(m) { return _bg.s(m.faits, 'texte rendu', 'textes rendus'); },
    d: 'M12 39C15 24 23 13 38 9c0 13-7 22-21 24M12 39l14-16M21 32l-3-7M27 27l-2-8' },
  excellence: { c: ['#7d55ad', '#ebe0f7'], nom: 'Excellence', quoi: 'La meilleure moyenne aux évaluations', raison: function(m) { return _bg.n(m.moy) + ' / 20 de moyenne, sur ' + m.nbEvals + ' évaluations'; },
    d: 'M19 36C10 33 7 22 11 12M29 36c9-3 12-14 8-24M9 18l5 2M9 25l6 0M13 32l4-4M39 18l-5 2M39 25l-6 0M35 32l-4-4M24 14l2.4 5 5.6.7-4 3.8 1 5.5-5-2.7-5 2.7 1-5.5-4-3.8 5.6-.7zM19 39h10' },
  sommet: { c: ['#22866b', '#d8f1e7'], nom: 'Le sommet', quoi: 'La meilleure note à une évaluation', raison: function(m) { return _bg.n(m.max) + ' / 20 à une évaluation'; },
    d: 'M7 38L20 17l7 11 4-6 10 16zM20 17V8l9 3.5-9 3.5M15.5 24.5l4 2.5 3.5-3' },
  etoile: { c: ['#c98a0a', '#ffefc2'], nom: 'Étoile de la classe', quoi: 'Le plus de TB', raison: function(m) { return _bg.n(m.tb) + ' « Très bien »'; },
    d: 'M24 8l4.9 10.3 11.3 1.5-8.3 7.8 2.1 11.2L24 33.3l-10 5.5 2.1-11.2-8.3-7.8 11.3-1.5z' },
  parole: { c: ['#c95a45', '#fce1db'], nom: 'Parole tenue', quoi: 'Le moins de textes non terminés', raison: function(m) { return (m.nf ? 'seulement ' + _bg.s(m.nf, 'texte non terminé', 'textes non terminés') : 'aucun texte non terminé') + ', pour ' + _bg.s(m.faits, 'texte rendu', 'textes rendus'); },
    d: 'M24 7l13 5v11c0 9-6 14-13 18-7-4-13-9-13-18V12zM17 24l5 5 9-10' },
  progres: { c: ['#d06a22', '#ffe5d1'], nom: 'Belle ascension', quoi: 'Le plus grand progrès aux évaluations', raison: function(m) { return _bg.s(m.progres, 'point gagné', 'points gagnés') + ' entre les premières et les dernières évaluations'; },
    d: 'M8 38h7v-8h8v-8h8v-8h8M9 24L25 9M25 9h-8M25 9v8' }
};
// v : valeur ; paliers : bronze, argent, or ; manque(n) : ce qui reste avant le palier suivant
var BADGES_PERSO = {
  assiduite: { c: ['#3b74b8', '#dde8f8'], nom: 'Assiduité', quoi: 'Les textes rendus', v: function(m) { return m.faits; }, paliers: [5, 15, 30], raison: function(m) { return _bg.s(m.faits, 'texte rendu', 'textes rendus') + ' cette année'; }, manque: function(n) { return 'encore ' + _bg.s(n, 'texte') + ' à rendre'; },
    d: 'M14 8h15l7 7v25H14zM29 8v7h7M19 21h12M19 27h12M19 33h7' },
  tresbien: { c: ['#c98a0a', '#fff0c8'], nom: 'Très bien', quoi: 'Les TB', v: function(m) { return m.tb; }, paliers: [3, 10, 20], raison: function(m) { return _bg.n(m.tb) + ' « Très bien » cette année'; }, manque: function(n) { return 'encore ' + n + ' TB'; },
    d: 'M24 9l3 6.3 7 .9-5.1 4.8 1.3 6.9L24 24.5l-6.2 3.4 1.3-6.9L14 16.2l7-.9zM12 33h24M17 38h14' },
  constance: { c: ['#cf5a2c', '#ffe1d3'], nom: 'Constance', quoi: 'Les textes rendus à la suite, sans en laisser un seul inachevé', v: function(m) { return m.serie; }, paliers: [5, 10, 20], raison: function(m) { return _bg.s(m.serie, 'texte rendu', 'textes rendus') + ' à la suite, aucun inachevé'; }, manque: function(n) { return 'encore ' + _bg.s(n, 'texte') + ' de plus à la suite'; },
    d: 'M24 8c2 7 10 10 10 20a10 10 0 0 1-20 0c0-5 3-7 4-11 2 1 3 3 3 5 3-3 4-8 3-14zM24 38c-3 0-5-2-5-5s3-4 5-8c2 4 5 5 5 8s-2 5-5 5z' },
  maitrise: { c: ['#6a57b8', '#e5e0f7'], nom: 'Maîtrise', quoi: 'La moyenne aux évaluations, à partir de deux notes', v: function(m) { return m.nbEvals >= 2 ? m.moy : 0; }, paliers: [12, 14, 16], raison: function(m) { return _bg.n(m.moy) + ' / 20 de moyenne, sur ' + m.nbEvals + ' évaluations'; }, manque: function(n, p) { return 'une moyenne de ' + p + ' / 20'; },
    d: 'M6 19l18-9 18 9-18 9zM13 23v9c6 5 16 5 22 0v-9M42 19v11' },
  perseverance: { c: ['#bf4d78', '#fbdfe9'], nom: 'Persévérance', quoi: 'Les textes difficiles, revus et compris avec l\'enseignant', v: function(m) { return m.revus; }, paliers: [1, 3, 6], raison: function(m) { return _bg.s(m.revus, 'texte difficile revu', 'textes difficiles revus') + ' et compris'; }, manque: function(n) { return 'encore ' + _bg.s(n, 'texte') + ' à revoir ensemble'; },
    d: 'M37 20A14 14 0 1 0 38 27M38 11v9h-9M18 25l5 5 8-9' }
};
// Badge d'un livret (cle : « Thème//Livret ») : son nom, sa couleur, sa vignette (sinon sa couverture, sinon un livre dessiné)
function badgeLivret(cle) {
  var t = typeof THEMES !== 'undefined' ? THEMES : typeof themes !== 'undefined' && Array.isArray(themes) ? themes : [], p = cle.split('//'), i = infosLivret(t, p[0], p[1]), c = couleurDuLivret(t, p[0], p[1]);
  return { c: [c, 'color-mix(in srgb,' + c + ' 14%,#fff)'], nom: p[1], quoi: 'Le livret terminé, du premier au dernier chapitre', image: String(i.vignette || i.couverture || '').replace(/#vignette$/, ''),
    d: 'M24 15c-4-4-10-5-16-4v24c6-1 12 0 16 4 4-4 10-5 16-4V11c-6-1-12 0-16 4zM24 15v24M13 18l6 1.5M13 24l6 1.5M35 18l-6 1.5M35 24l-6 1.5' };
}
var NIVEAUX_BADGES = ['Bronze', 'Argent', 'Or'];

// Badges d'un élève. m : ses mesures, avec m.livrets [{ cle, faits, total }] ; c : la classe en chiffres (null : badges personnels seulement)
// → { classe: [{ k, b, genre }], perso: [{ k, b, genre, niveau (0 : pas encore), reste, prochain, part }], livrets: [{ k, b, genre, fini, reste, part }], gagnes }
function badgesDe(m, c) {
  var r = { classe: [], perso: [], livrets: [] };
  if (c && c.effectif > 1) Object.keys(BADGES_CLASSE).forEach(function(k) {
    var v = VALEURS_BADGES[k](m);
    if (v !== null && c.meilleurs[k] !== undefined && v >= c.meilleurs[k]) r.classe.push({ k: k, b: BADGES_CLASSE[k], genre: 'classe' });
  });
  Object.keys(BADGES_PERSO).forEach(function(k) {
    var b = BADGES_PERSO[k], v = b.v(m), n = b.paliers.filter(function(p) { return v >= p; }).length, p = b.paliers[n];
    r.perso.push({ k: k, b: b, genre: 'perso', niveau: n, prochain: p ? NIVEAUX_BADGES[n] : '', reste: p ? b.manque(Math.ceil(p - v), p) : '', part: p ? Math.min(1, v / p) : 1 });
  });
  (m.livrets || []).forEach(function(l) {
    var b = badgeLivret(l.cle), fini = l.total > 0 && l.faits >= l.total;
    b.raison = function() { return 'livret terminé, ' + _bg.s(l.total, 'chapitre validé', 'chapitres validés'); };
    r.livrets.push({ k: 'livret=' + l.cle.replace(/[%:;]/g, encodeURIComponent), b: b, genre: 'livret', niveau: 0, fini: fini, reste: fini ? '' : 'encore ' + _bg.s(l.total - l.faits, 'chapitre') + ' à valider', part: l.total ? l.faits / l.total : 0 });
  });
  r.gagnes = r.classe.concat(r.perso.filter(function(x) { return x.niveau; }), r.livrets.filter(function(x) { return x.fini; }));
  return r;
}
function titreBadge(x) { return (x.genre === 'livret' ? 'Livret ' : '') + x.b.nom + (x.niveau ? ' · ' + NIVEAUX_BADGES[x.niveau - 1] : ''); }

// ---------------- Historique : ce qui a vraiment été distribué ----------------
var ID_BADGES = 'badges';
function estBadges(e) { return String(e.texteId) === ID_BADGES; }
// Dans la colonne Appréciation : « plume : 19 textes rendus ; assiduite2 : 19 textes rendus cette année ; livret=Lecture//Mon livret : livret terminé… »
function ecrireBadges(liste) { return liste.map(function(x) { return x.k + (x.niveau || '') + ' : ' + x.raison; }).join(' ; '); }
function lireBadges(e) {
  return String(e.appreciation || '').split(' ; ').map(function(t) {
    var li = t.match(/^(livret=.+?) : (.+)$/);
    if (li) return { k: li[1], b: badgeLivret(decodeURIComponent(li[1].slice(7))), genre: 'livret', niveau: 0, fini: true, raison: li[2], date: e.date, id: e.id };
    var m = t.match(/^([a-z]+)([123])? : (.+)$/), b = m && (BADGES_CLASSE[m[1]] || BADGES_PERSO[m[1]]);
    return b ? { k: m[1], b: b, genre: BADGES_CLASSE[m[1]] ? 'classe' : 'perso', niveau: +m[2] || 0, raison: m[3], date: e.date, id: e.id } : null;
  }).filter(Boolean);
}
function _ordreBadges(lignes) { return lignes.filter(function(l) { return lireBadges(l).length; }).sort(function(a, b) { return String(b.date).localeCompare(String(a.date)); }); }   // la plus récente d'abord
// Un dessin par badge : le palier le plus haut, n = combien de fois reçu (badges de la classe), avec la dernière raison
function collectionBadges(lignes) {
  var par = {}, r = [];
  _ordreBadges(lignes).forEach(function(l) { lireBadges(l).forEach(function(x) {
    var y = par[x.k]; if (!y) { par[x.k] = x; x.n = 1; r.push(x); } else if (x.genre === 'classe') y.n++; else if (x.niveau > y.niveau) { r[r.indexOf(y)] = par[x.k] = x; x.n = 1; }
  }); });
  return r;
}
// Ce qu'un élève n'a pas encore reçu cette année. Palier : une seule fois ; livret : une seule fois, toutes années comprises. Badge de la classe : de nouveau, si son résultat a changé
function badgesADonner(r, m, lignes) {
  var depuis = debutBadges(), deja = [];
  lignes.forEach(function(l) { deja = deja.concat(lireBadges(l).filter(function(x) { return x.genre === 'livret' || new Date(l.date).getTime() >= depuis; })); });
  return r.gagnes.map(function(x) { return Object.assign({}, x, { raison: x.b.raison(m) }); }).filter(function(x) {
    return !deja.some(function(d) { return d.k === x.k && (x.genre === 'classe' ? d.raison === x.raison : d.niveau >= x.niveau); });
  });
}
function dateBadge(d) { return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er '); }

// Dessin : une gommette ronde, une couleur par badge ; étoiles = palier, ruban = badge de la classe ou livret terminé (avec sa vignette) ; gris = pas encore gagné
function medaille(x) {
  var liv = x.genre === 'livret', g = x.genre === 'classe' || x.fini, ok = g || x.niveau, im = x.b.image, id = 'mdr' + (medaille.n = (medaille.n || 0) + 1), c = ok ? x.b.c : ['#b9b2a3', '#f6f4ee'], s = '', i, a;
  for (i = 0; i < 12; i++) { a = i * Math.PI / 6; s += '<circle cx="' + (60 + 41 * Math.cos(a)).toFixed(1) + '" cy="' + (54 + 41 * Math.sin(a)).toFixed(1) + '" r="12"/>'; }
  var etoile = function(n) { return '<path transform="translate(' + (24 + n * 24) + ' ' + (n === 1 ? 113 : 108) + ')" d="M12-2l3.6 7.4 8 1.1-5.8 5.7 1.4 8L12 16.400l-7.2 3.8 1.4-8L.4 6.500l8-1.100z" fill="' + (x.niveau > n ? '#f5b921' : '#fff') + '" stroke="' + (x.niveau > n ? '#c98a0a' : '#cfc8b8') + '" stroke-width="1.8" stroke-linejoin="round"/>'; };
  return '<svg class="md' + (ok ? '' : ' md-vide') + '" viewBox="0 0 120 136" aria-hidden="true">'
    + (g ? '<path d="M38 88l-9 44 15-8 12 8 6-38zM82 88l9 44-15-8-12 8-6-38z" fill="' + c[0] + '" opacity=".75"/>' : '')
    + '<g fill="' + (ok ? c[0] : '#e4dfd3') + '">' + s + '<circle cx="60" cy="54" r="43"/></g><circle cx="60" cy="54" r="40" fill="#fff"/><circle cx="60" cy="54" r="36" fill="' + c[1] + '"/>'
    + (im ? '<clipPath id="' + id + '"><circle cx="60" cy="54" r="38"/></clipPath><image href="' + _bg.e(im) + '" x="22" y="16" width="76" height="76" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + id + ')"' + (ok ? '' : ' opacity=".35" style="filter:grayscale(1)"') + '/>' :
      '<g transform="translate(31.2 25.2) scale(1.2)" fill="none" stroke="' + c[0] + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + x.b.d + '"/></g>')
    + (g || liv ? '' : etoile(0) + etoile(1) + etoile(2)) + '</svg>';
}

// Le chemin jusqu'à l'or d'un badge personnel
function cheminBadge(x, m) {
  var val = x.b.v(m);
  return '<div class="bg-barres"><h4>Le chemin jusqu\'à l\'or</h4>' + x.b.paliers.map(function(s, i) {
    var ok = val >= s;
    return '<div class="bg-bar' + (ok ? '' : ' cl') + '"><span>' + NIVEAUX_BADGES[i] + ' : ' + s + '</span><i><u style="width:' + (Math.max(0, Math.min(1, val / s)) * 100).toFixed(1) + '%"></u></i><b>' + (ok ? '✓' : _bg.n(val) + ' / ' + s) + '</b></div>';
  }).join('') + '</div>';
}
document.head.insertAdjacentHTML('beforeend', '<style>.md{display:block;width:100%;height:auto}'
  + '.bg-barres h4{margin:0 0 .5em;font:600 1.05em "Cormorant SC",serif;letter-spacing:.06em;color:#7a705f}'
  + '.bg-bar{display:grid;grid-template-columns:minmax(5em,10em) 1fr 4.2em;gap:.7em;align-items:center;margin:.35em 0}.bg-bar i{height:.75em;background:#efebe2;border-radius:9px!important;overflow:hidden}.bg-bar u{display:block;height:100%;background:#2d6a4f;border-radius:9px!important}.bg-bar.cl u{background:#c9b98f}.bg-bar b{text-align:right;white-space:nowrap}</style>');

// ---------------- PDF (Suivi) : simples et gais, pour des enfants (pas de diplôme, demandé) ----------------
var BADGES_PDF_CSS = '*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font-family:Fredoka,"Trebuchet MS",sans-serif;color:#4a4438;font-size:12pt;line-height:1.3}'
  + '@page{size:A4;margin:13mm}@page cartes{size:A4;margin:0}.md{display:block;width:100%;height:auto}'
  + '.ct{page:cartes;width:210mm;height:296.8mm;padding:9mm;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,minmax(0,1fr));break-after:page}.ct:last-child{break-after:auto}'
  + '.ct>div{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2mm;margin:-.15mm 0 0 -.15mm;padding:4mm 6mm;border:.3mm dashed #c9c1b0;text-align:center;overflow:hidden}.ct .md{width:42mm}'
  + '.ct h3{margin:0;white-space:nowrap;font-weight:600;font-size:21pt;line-height:1.1}.ct b{font-weight:600;font-size:14pt;line-height:1.15}.ct p{margin:0;font-size:11pt}.ct small{font-size:8.5pt;color:#9a917f}'
  + '.pg{break-after:page}.pg:last-child{break-after:auto}h1{margin:1mm 0 0;text-align:center;font-weight:600;font-size:25pt;line-height:1.15;color:#2d6a4f}.ss{text-align:center;color:#8a8172}h2{margin:7mm 0 2mm;font-weight:600;font-size:15pt;color:#c98a0a;break-after:avoid}'
  + '.cl{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm 3mm;margin-top:6mm}.cl>div{text-align:center;break-inside:avoid}.cl .md{width:27mm;margin:0 auto 1mm}.cl b{display:block;font-weight:600;line-height:1.15}.cl span{font-size:10pt;color:#8a8172}'
  + '.hi{display:grid;grid-template-columns:34mm 1fr;gap:3mm;padding:2.5mm 0;border-top:.3mm dotted #cfc8b8;break-inside:avoid}.hi>span{padding-top:3mm;color:#8a8172}.hi>div>div,.af>div>div{display:flex;align-items:center;gap:3mm;margin:1mm 0}.hi .md{flex:none;width:12mm}.hi b,.af b{font-weight:600}.hi p,.af p{margin:0;font-size:10.5pt;line-height:1.2;color:#6d6557}'
  + '.af{display:grid;grid-template-columns:46mm 1fr;gap:3mm;align-items:center;padding:2mm 0;border-top:.3mm dotted #cfc8b8;break-inside:avoid}.af>b{font-size:15pt;line-height:1.1;color:#2d6a4f}.af>div{display:grid;grid-template-columns:1fr 1fr;gap:0 3mm}.af .md{flex:none;width:14mm}';
function documentBadges(titre, corps) {
  return '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>' + _bg.e(titre) + '</title><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600&family=Cormorant+SC:wght@600;700&display=swap" rel="stylesheet"><style>'
    + ENTETE_CSS + BADGES_PDF_CSS + '</style></head><body>' + corps.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»') + '</body></html>';
}
function _raisonPdf(x) { return '<div><b>' + titreBadge(x) + '</b><p>' + _bg.e(_bg.maj(x.raison)) + '</p></div>'; }
// Cartes à découper, 6 par feuille. cartes : [{ prenom, x }]
function cartesBadges(cartes) {
  var h = '', i;
  for (i = 0; i < cartes.length; i += 6) h += '<section class="ct">' + cartes.slice(i, i + 6).map(function(c) {
    return '<div><h3 style="color:' + c.x.b.c[0] + ';font-size:' + Math.min(21, Math.round(330 / (c.prenom.length + 8))) + 'pt">Bravo ' + _bg.e(c.prenom) + ' !</h3>' + medaille(c.x) + '<b>' + titreBadge(c.x) + '</b><p>' + _bg.e(_bg.maj(c.x.raison)) + '</p><small>' + dateBadge(c.x.date) + ' · qiraat.fr</small></div>';
  }).join('') + '</section>';
  return h;
}
// Les badges d'un élève : sa collection, puis l'historique
function pageBadgesEleve(o, lignes) {
  return '<section class="pg">' + ENTETE_HTML + '<h1>Les badges ' + (/^[aeiouyéèêëïîôœ]/i.test(o.prenom) ? 'd\'' : 'de ') + _bg.e(o.prenom) + '</h1><div class="ss">' + _bg.e(o.classe) + '</div><div class="cl">' + collectionBadges(lignes).map(function(x) {
    return '<div>' + medaille(x) + '<b>' + titreBadge(x) + '</b>' + (x.n > 1 ? '<span>reçu ' + x.n + ' fois</span>' : '') + '</div>';
  }).join('') + '</div><h2>L\'histoire de mes badges</h2>' + _ordreBadges(lignes).map(function(l) {
    return '<div class="hi"><span>' + dateBadge(l.date) + '</span><div>' + lireBadges(l).map(function(x) { return '<div>' + medaille(x) + _raisonPdf(x) + '</div>'; }).join('') + '</div></div>';
  }).join('') + '</section>';
}
// Affiche d'une distribution : chacun avec ses badges, par ordre alphabétique. eleves : [{ nom, liste }]
function afficheBadges(o, eleves) {
  return '<section class="pg">' + ENTETE_HTML + '<h1>Bravo à tous !</h1><div class="ss" style="margin-bottom:6mm">' + _bg.e(o.classe) + ' · badges du ' + dateBadge(o.date) + '</div>' + eleves.map(function(e) {
    return '<div class="af"><b>' + _bg.e(e.nom) + '</b><div>' + e.liste.map(function(x) { return '<div>' + medaille(x) + _raisonPdf(x) + '</div>'; }).join('') + '</div></div>';
  }).join('') + '</section>';
}
