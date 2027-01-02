// ============================================================
// badges.js — les badges de motivation : règles, dessins et PDF. Un seul endroit pour l'espace élève et le Suivi.
//   Badges de la classe : un classement, 1re, 2e et 3e place (demandé), un seul élève par place ; on compte depuis la distribution d'avant.
//   Un badge par livret : quand il est terminé, avec la vignette du livret. Les chapitres de livret ne comptent dans aucun autre badge.
//   Travail global (BADGES_PERSO) : ce ne sont plus des badges mais un tableau, une ligne par qualité, depuis la rentrée.
// Rien n'est donné tout seul : l'enseignant clique sur « Distribuer » (Suivi). Chaque distribution écrit une ligne par élève dans
// l'onglet « Impressions » (texteId « badges »), avec les badges reçus et leur raison : c'est l'historique (lireBadges, ecrireBadges).
// Dans l'espace, un élève ne voit que sa place : jamais de classement complet, ni le nom ou la note d'un autre élève dans l'espace.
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
// Classement : ce qui est comparé pour chaque badge (null = pas encore en jeu)
var VALEURS_BADGES = {
  plume: function(m) { return m.faits >= 3 ? m.faits : null; },
  excellence: function(m) { return m.nbEvals >= 2 && m.moy >= 10 ? m.moy : null; },
  sommet: function(m) { return m.max >= 10 ? m.max : null; },
  etoile: function(m) { return m.tb >= 2 ? m.tb : null; },
  parole: function(m) { return m.faits >= 3 && m.nf * 4 <= m.faits ? -m.nf : null; },   // le moins de Nf
  progres: function(m) { return m.progres >= 0.5 ? m.progres : null; }
};
// mesures : une par élève de la classe → pour chacun, ses places [{ k, b, genre, niveau (1, 2, 3), raison }].
// À égalité : la moyenne, puis les TB, puis les textes rendus ; si tout est pareil, la place est partagée
function classementBadges(mesures) {
  var r = mesures.map(function() { return []; });
  if (mesures.filter(function(m) { return m.faits || m.nf; }).length < 2) return r;
  Object.keys(BADGES_CLASSE).forEach(function(k) {
    var l = mesures.map(function(m, i) { return { i: i, v: [VALEURS_BADGES[k](m), m.moy === null ? -1 : m.moy, m.tb, m.faits] }; }).filter(function(x) { return x.v[0] !== null; });
    var compare = function(a, b) { for (var n = 0; n < 4; n++) if (a.v[n] !== b.v[n]) return b.v[n] - a.v[n]; return 0; };
    l.forEach(function(x) {
      var place = 1 + l.filter(function(y) { return compare(y, x) < 0; }).length, avec = l.filter(function(y) { return !compare(y, x); }).length > 1;
      if (place <= 3) r[x.i].push({ k: k, b: BADGES_CLASSE[k], genre: 'classe', niveau: place, raison: BADGES_CLASSE[k].raison(mesures[x.i]) + (avec ? ', à égalité' : '') });
    });
  });
  return r;
}
// Un résultat ne compte que dans une distribution. Sa clé (courte) est gardée avec les badges distribués ; une copie non terminée, puis finie, compte de nouveau
function cleCompte(e) {
  var s = e.id + (/^\s*n/i.test(e.note) ? 'n' : ''), h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
function comptesDe(e) { var m = String(e.appreciation || '').match(/(?:^| ; )comptes : ([\w ]+)$/); return m ? m[1].split(' ') : []; }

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
// Assiduité : mesurée à l'élève de la classe qui a rendu le plus de textes (demandé) : bronze la moitié, argent les trois quarts, or 9 sur 10.
// m.classe = { max, moy, rang, sur } (classeTravail dans le Suivi ; l'espace n'a que max et moy, par Code.gs). Sans classe (« En ligne ») : 5, 15, 30 textes
function paliersAssiduite(m) { var n = m.classe && Math.max(3, m.classe.max, m.faits); return n ? [Math.ceil(n * .5), Math.ceil(n * .75), Math.ceil(n * .9)] : [5, 15, 30]; }
// mesures de toute une classe → chacune reçoit .classe (sauf si personne d'autre n'a commencé)
function comparerClasse(mesures) {
  var l = mesures.filter(function(m) { return m.faits || m.nf; }).map(function(m) { return m.faits; });
  if (l.length > 1) mesures.forEach(function(m) {
    var r = 1 + l.filter(function(n) { return n > m.faits; }).length;
    m.classe = { max: Math.max.apply(null, l), moy: Math.round(l.reduce(function(a, b) { return a + b; }, 0) / l.length * 10) / 10, rang: m.faits ? r + (r === 1 ? 'er' : 'e') : '', sur: mesures.length };
  });
  return mesures;
}
// Travail global. v : valeur ; paliers : bronze, argent, or ; manque(n) : ce qui reste avant le palier suivant
var BADGES_PERSO = {
  assiduite: { c: ['#3b74b8', '#dde8f8'], nom: 'Assiduité', quoi: 'Les textes rendus, comparés à sa classe', v: function(m) { return m.faits; }, paliers: paliersAssiduite, raison: function(m) { var c = m.classe; return _bg.s(m.faits, 'texte rendu', 'textes rendus') + (c && c.rang ? ', ' + c.rang + ' sur ' + c.sur : '') + (c ? ' (classe : ' + _bg.n(c.moy) + ' en moyenne, ' + c.max + ' au plus)' : ' cette année'); }, manque: function(n) { return 'encore ' + _bg.s(n, 'texte') + ' à rendre'; },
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

// Livrets d'un élève : [{ cle, faits, total }] → [{ k, b, genre, fini, reste, part, raison }]
function badgesLivrets(livrets) {
  return livrets.map(function(l) {
    var fini = l.total > 0 && l.faits >= l.total;
    return { k: 'livret=' + l.cle.replace(/[%:;]/g, encodeURIComponent), b: badgeLivret(l.cle), genre: 'livret', niveau: 0, fini: fini, reste: fini ? '' : 'encore ' + _bg.s(l.total - l.faits, 'chapitre') + ' à valider', part: l.total ? l.faits / l.total : 0,
      raison: 'livret terminé, ' + _bg.s(l.total, 'chapitre validé', 'chapitres validés') };
  });
}
function nomNiveau(x) { return !x.niveau ? '' : x.genre === 'classe' ? ['1re', '2e', '3e'][x.niveau - 1] + ' place' : NIVEAUX_BADGES[x.niveau - 1]; }
function titreBadge(x) { return (x.genre === 'livret' ? 'Livret ' : '') + x.b.nom + (x.niveau ? ' · ' + nomNiveau(x) : ''); }

// ---------------- Travail global : un tableau, une ligne par qualité ----------------
// m : mesures de l'élève depuis la rentrée → [{ k, b, niveau (0 à 3), dit, reste, part }]
function travailDe(m) {
  return Object.keys(BADGES_PERSO).map(function(k) {
    var b = BADGES_PERSO[k], v = b.v(m), pal = typeof b.paliers === 'function' ? b.paliers(m) : b.paliers, n = pal.filter(function(p) { return v >= p; }).length, p = pal[n];
    return { k: k, b: b, niveau: n, v: v, dit: v || k === 'assiduite' ? _bg.maj(b.raison(m)) : '—', reste: p ? NIVEAUX_BADGES[n] + ' : ' + b.manque(Math.ceil(p - v), p) : 'Tout est atteint', part: p ? Math.min(1, v / p) : 1 };
  });
}
function palierTravail(n) { return '<span class="tv-n tv-n' + n + '">' + (n ? NIVEAUX_BADGES[n - 1] : '—') + '</span>'; }
function tableauTravail(m) {
  return '<table class="tv"><thead><tr><th>Travail global</th><th>Résultat</th><th>Niveau</th><th>Pour monter</th></tr></thead><tbody>' + travailDe(m).map(function(x) {
    return '<tr><td><b>' + x.b.nom + '</b><small>' + x.b.quoi + '</small></td><td>' + x.dit + '</td><td>' + palierTravail(x.niveau) + '</td><td><i class="tv-b"><u style="width:' + (x.part * 100).toFixed(1) + '%"></u></i><small>' + x.reste + '</small></td></tr>';
  }).join('') + '</tbody></table>';
}
var TRAVAIL_CSS = '.tv{width:100%;border-collapse:collapse}.tv :is(th,td){padding:.55em .7em .55em 0;text-align:left;vertical-align:middle}.tv td{border-top:.5px solid #ddd5c3}.tv small{display:block;font-size:.86em;line-height:1.25;opacity:.75}'
  + '.tv-n{white-space:nowrap;font-weight:700;color:#9a917f}.tv-n1{color:#a8642f}.tv-n2{color:#6d7784}.tv-n3{color:#a87a08}.tv-b{display:block;width:100%;height:.45em;margin:.2em 0;background:#ebe5d8;border-radius:9px!important;overflow:hidden}.tv-b u{display:block;height:100%;background:#2d6a4f;border-radius:9px!important}';

// ---------------- Historique : ce qui a vraiment été distribué ----------------
var ID_BADGES = 'badges';
function estBadges(e) { return String(e.texteId) === ID_BADGES; }
// Dans la colonne Appréciation : « plume1 : 19 textes rendus ; livret=Lecture//Mon livret : livret terminé… ; comptes : 1x2y3z … » (clés des résultats déjà comptés).
// Anciens badges, encore lus : « plume » sans place, « assiduite2 » (bronze, argent, or)
function ecrireBadges(liste, comptes) { return liste.map(function(x) { return x.k + (x.niveau || '') + ' : ' + x.raison; }).concat(comptes.length ? 'comptes : ' + comptes.join(' ') : []).join(' ; '); }
function lireBadges(e) {
  return String(e.appreciation || '').split(' ; ').map(function(t) {
    var li = t.match(/^(livret=.+?) : (.+)$/);
    if (li) return { k: li[1], b: badgeLivret(decodeURIComponent(li[1].slice(7))), genre: 'livret', niveau: 0, fini: true, raison: li[2], date: e.date, id: e.id };
    var m = t.match(/^([a-z]+)([123])? : (.+)$/), b = m && (BADGES_CLASSE[m[1]] || BADGES_PERSO[m[1]]);
    return b ? { k: m[1], b: b, genre: BADGES_CLASSE[m[1]] ? 'classe' : 'perso', niveau: +m[2] || 0, raison: m[3], date: e.date, id: e.id } : null;
  }).filter(Boolean);
}
function _ordreBadges(lignes) { return lignes.filter(function(l) { return lireBadges(l).length; }).sort(function(a, b) { return String(b.date).localeCompare(String(a.date)); }); }   // la plus récente d'abord
// Un dessin par badge et par place, n = combien de fois reçu, avec la dernière raison (anciens badges : le palier le plus haut)
function collectionBadges(lignes) {
  var par = {}, r = [];
  _ordreBadges(lignes).forEach(function(l) { lireBadges(l).forEach(function(x) {
    var k = x.k + (x.genre === 'classe' ? x.niveau : ''), y = par[k]; if (!y) { par[k] = x; x.n = 1; r.push(x); } else if (x.genre === 'classe') y.n++; else if (x.niveau > y.niveau) { r[r.indexOf(y)] = par[k] = x; x.n = 1; }
  }); });
  return r;
}
function dateBadge(d) { return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er '); }

// Dessin : une gommette ronde, une couleur par badge ; ruban et numéro = place dans la classe, ruban = livret terminé (avec sa vignette), étoiles = ancien palier ; gris = pas encore gagné
function medaille(x) {
  var liv = x.genre === 'livret', g = x.genre === 'classe' || x.fini, ok = g || x.niveau, im = x.b.image, id = 'mdr' + (medaille.n = (medaille.n || 0) + 1), c = ok ? x.b.c : ['#b9b2a3', '#f6f4ee'], s = '', i, a;
  for (i = 0; i < 12; i++) { a = i * Math.PI / 6; s += '<circle cx="' + (60 + 41 * Math.cos(a)).toFixed(1) + '" cy="' + (54 + 41 * Math.sin(a)).toFixed(1) + '" r="12"/>'; }
  var etoile = function(n) { return '<path transform="translate(' + (24 + n * 24) + ' ' + (n === 1 ? 113 : 108) + ')" d="M12-2l3.6 7.4 8 1.1-5.8 5.7 1.4 8L12 16.400l-7.2 3.8 1.4-8L.4 6.500l8-1.100z" fill="' + (x.niveau > n ? '#f5b921' : '#fff') + '" stroke="' + (x.niveau > n ? '#c98a0a' : '#cfc8b8') + '" stroke-width="1.8" stroke-linejoin="round"/>'; };
  return '<svg class="md' + (ok ? '' : ' md-vide') + '" viewBox="0 0 120 136" aria-hidden="true">'
    + (g ? '<path d="M38 88l-9 44 15-8 12 8 6-38zM82 88l9 44-15-8-12 8-6-38z" fill="' + c[0] + '" opacity=".75"/>' : '')
    + '<g fill="' + (ok ? c[0] : '#e4dfd3') + '">' + s + '<circle cx="60" cy="54" r="43"/></g><circle cx="60" cy="54" r="40" fill="#fff"/><circle cx="60" cy="54" r="36" fill="' + c[1] + '"/>'
    + (im ? '<clipPath id="' + id + '"><circle cx="60" cy="54" r="38"/></clipPath><image href="' + _bg.e(im) + '" x="22" y="16" width="76" height="76" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + id + ')"' + (ok ? '' : ' opacity=".35" style="filter:grayscale(1)"') + '/>' :
      '<g transform="translate(31.2 25.2) scale(1.2)" fill="none" stroke="' + c[0] + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + x.b.d + '"/></g>')
    + (x.genre === 'classe' && x.niveau ? '<circle cx="60" cy="104" r="19" fill="' + ['#f5b921', '#cdd3da', '#dc9f6c'][x.niveau - 1] + '" stroke="#fff" stroke-width="4"/><text x="60" y="113" text-anchor="middle" font-family="Fredoka,Georgia,serif" font-size="26" font-weight="700" fill="#3a3226">' + x.niveau + '</text>' : '')
    + (g || liv ? '' : etoile(0) + etoile(1) + etoile(2)) + '</svg>';
}

document.head.insertAdjacentHTML('beforeend', '<style>.md{display:block;width:100%;height:auto}' + TRAVAIL_CSS + '</style>');

// ---------------- PDF (Suivi) : simples et gais, pour des enfants (pas de diplôme, demandé) ----------------
var BADGES_PDF_CSS = '*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font-family:Fredoka,"Trebuchet MS",sans-serif;color:#4a4438;font-size:12pt;line-height:1.3}'
  + '@page{size:A4;margin:13mm}@page cartes{size:96mm 93mm;margin:0}.md{display:block;width:100%;height:auto}'
  + '.ct{page:cartes;width:96mm;height:92.8mm;break-after:page}.ct:last-child{break-after:auto}'
  + '.ct>div{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2mm;height:100%;padding:4mm 6mm;border:.3mm dashed #c9c1b0;text-align:center;overflow:hidden}.ct .md{width:42mm}.ct .pl{font-size:17pt;color:#4a4438}.ct .pl~b{font-weight:400}.ct:has(.pl) .md{width:37mm}'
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
// Cartes : une par page, la page a la taille de la carte (96 × 93 mm, demandé). cartes : [{ prenom, x }]
function cartesBadges(cartes) {
  return cartes.map(function(c) {
    return '<section class="ct"><div><h3 style="color:' + c.x.b.c[0] + ';font-size:' + Math.min(21, Math.round(330 / (c.prenom.length + 8))) + 'pt">Bravo ' + _bg.e(c.prenom) + ' !</h3>' + medaille(c.x) + (c.x.genre === 'classe' && c.x.niveau ? '<b class="pl">' + nomNiveau(c.x) + '</b><b>' + c.x.b.nom + '</b>' : '<b>' + titreBadge(c.x) + '</b>') + '<p>' + _bg.e(_bg.maj(c.x.raison)) + '</p><small>' + dateBadge(c.x.date) + ' · qiraat.fr</small></div></section>';
  }).join('');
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
