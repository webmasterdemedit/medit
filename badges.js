// ============================================================
// badges.js — les badges de motivation : règles, médailles et diplômes. Un seul endroit pour l'espace élève,
// le Suivi (fenêtre « Badges ») et les PDF. Tout est calculé à partir des notes : rien n'est écrit dans le Sheet.
//   Badges de la classe : le premier, ou les premiers à égalité ; ils peuvent changer de mains.
//   Badges personnels   : bronze, argent, or ; chacun peut les gagner tous.
// Jamais de classement complet, ni le nom ou la note d'un autre élève dans l'espace.
// ============================================================

// ---- Début de la partie recopiée telle quelle dans Code.gs (V17) : à changer aux deux endroits ----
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
// La classe en chiffres, sans aucun nom : le meilleur résultat, combien l'ont, et les moyennes
function classeBadges(mesures) {
  mesures = mesures.filter(function(m) { return m.faits || m.nf; });   // ceux qui ont commencé
  var c = { effectif: mesures.length, meilleurs: {}, nb: {}, moyennes: {} };
  Object.keys(VALEURS_BADGES).forEach(function(k) {
    mesures.forEach(function(m) {
      var v = VALEURS_BADGES[k](m); if (v === null) return;
      if (c.meilleurs[k] === undefined || v > c.meilleurs[k]) { c.meilleurs[k] = v; c.nb[k] = 0; }
      if (v === c.meilleurs[k]) c.nb[k]++;
    });
  });
  ['faits', 'tb', 'nf', 'moy', 'max', 'progres'].forEach(function(x) {
    var l = mesures.map(function(m) { return m[x]; }).filter(function(v) { return v !== null; });
    c.moyennes[x] = l.length ? Math.round(l.reduce(function(a, b) { return a + b; }, 0) / l.length * 10) / 10 : null;
  });
  return c;
}
// ---- Fin de la partie recopiée dans Code.gs ----

var _bg = {
  n: function(x) { return String(Math.round(x * 10) / 10).replace('.', ','); },
  s: function(n, mot, pluriel) { return _bg.n(n) + ' ' + (n >= 2 ? pluriel || mot + 's' : mot); },
  maj: function(t) { return t.charAt(0).toUpperCase() + t.slice(1); },
  e: function(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
};
// nom, ce qu'il récompense, dessin (48 × 48), raison(m), barre [mesure, libellé, maximum]
var BADGES_CLASSE = {
  plume: { nom: 'Plume d\'or', quoi: 'Le plus de textes rendus', raison: function(m) { return _bg.s(m.faits, 'texte rendu', 'textes rendus'); }, barre: ['faits', 'Textes rendus'],
    d: 'M12 39C15 24 23 13 38 9c0 13-7 22-21 24M12 39l14-16M21 32l-3-7M27 27l-2-8' },
  excellence: { nom: 'Excellence', quoi: 'La meilleure moyenne aux évaluations', raison: function(m) { return _bg.n(m.moy) + ' / 20 de moyenne, sur ' + m.nbEvals + ' évaluations'; }, barre: ['moy', 'Moyenne aux évaluations', 20],
    d: 'M19 36C10 33 7 22 11 12M29 36c9-3 12-14 8-24M9 18l5 2M9 25l6 0M13 32l4-4M39 18l-5 2M39 25l-6 0M35 32l-4-4M24 14l2.4 5 5.6.7-4 3.8 1 5.5-5-2.7-5 2.7 1-5.5-4-3.8 5.6-.7zM19 39h10' },
  sommet: { nom: 'Le sommet', quoi: 'La meilleure note à une évaluation', raison: function(m) { return _bg.n(m.max) + ' / 20 à une évaluation'; }, barre: ['max', 'Meilleure note', 20],
    d: 'M7 38L20 17l7 11 4-6 10 16zM20 17V8l9 3.5-9 3.5M15.5 24.5l4 2.5 3.5-3' },
  etoile: { nom: 'Étoile de la classe', quoi: 'Le plus de TB', raison: function(m) { return _bg.n(m.tb) + ' « Très bien »'; }, barre: ['tb', 'Très bien'],
    d: 'M24 8l4.9 10.3 11.3 1.5-8.3 7.8 2.1 11.2L24 33.3l-10 5.5 2.1-11.2-8.3-7.8 11.3-1.5z' },
  parole: { nom: 'Parole tenue', quoi: 'Le moins de textes non terminés', raison: function(m) { return (m.nf ? 'seulement ' + _bg.s(m.nf, 'texte non terminé', 'textes non terminés') : 'aucun texte non terminé') + ', pour ' + _bg.s(m.faits, 'texte rendu', 'textes rendus'); }, barre: ['nf', 'Textes non terminés'], moins: true,
    d: 'M24 7l13 5v11c0 9-6 14-13 18-7-4-13-9-13-18V12zM17 24l5 5 9-10' },
  progres: { nom: 'Belle ascension', quoi: 'Le plus grand progrès aux évaluations', raison: function(m) { return '+ ' + _bg.s(m.progres, 'point') + ' entre les premières et les dernières évaluations'; }, barre: ['progres', 'Points gagnés'],
    d: 'M8 38h7v-8h8v-8h8v-8h8M9 24L25 9M25 9h-8M25 9v8' }
};
// v : valeur ; paliers : bronze, argent, or ; manque(n) : ce qui reste avant le palier suivant
var BADGES_PERSO = {
  assiduite: { nom: 'Assiduité', quoi: 'Les textes rendus', v: function(m) { return m.faits; }, paliers: [5, 15, 30], raison: function(m) { return _bg.s(m.faits, 'texte rendu', 'textes rendus') + ' cette année'; }, manque: function(n) { return 'encore ' + _bg.s(n, 'texte') + ' à rendre'; },
    d: 'M14 8h15l7 7v25H14zM29 8v7h7M19 21h12M19 27h12M19 33h7' },
  tresbien: { nom: 'Très bien', quoi: 'Les TB', v: function(m) { return m.tb; }, paliers: [3, 10, 20], raison: function(m) { return _bg.n(m.tb) + ' « Très bien » cette année'; }, manque: function(n) { return 'encore ' + n + ' TB'; },
    d: 'M24 9l3 6.3 7 .9-5.1 4.8 1.3 6.9L24 24.5l-6.2 3.4 1.3-6.9L14 16.2l7-.9zM12 33h24M17 38h14' },
  constance: { nom: 'Constance', quoi: 'Les textes rendus à la suite, sans en laisser un seul inachevé', v: function(m) { return m.serie; }, paliers: [5, 10, 20], raison: function(m) { return _bg.s(m.serie, 'texte rendu', 'textes rendus') + ' à la suite, aucun inachevé'; }, manque: function(n) { return 'encore ' + _bg.s(n, 'texte') + ' de plus à la suite'; },
    d: 'M24 8c2 7 10 10 10 20a10 10 0 0 1-20 0c0-5 3-7 4-11 2 1 3 3 3 5 3-3 4-8 3-14zM24 38c-3 0-5-2-5-5s3-4 5-8c2 4 5 5 5 8s-2 5-5 5z' },
  maitrise: { nom: 'Maîtrise', quoi: 'La moyenne aux évaluations, à partir de deux notes', v: function(m) { return m.nbEvals >= 2 ? m.moy : 0; }, paliers: [12, 14, 16], raison: function(m) { return _bg.n(m.moy) + ' / 20 de moyenne, sur ' + m.nbEvals + ' évaluations'; }, manque: function(n, p) { return 'une moyenne de ' + p + ' / 20'; },
    d: 'M6 19l18-9 18 9-18 9zM13 23v9c6 5 16 5 22 0v-9M42 19v11' },
  livres: { nom: 'Ami des livres', quoi: 'Les chapitres de livret validés', v: function(m) { return m.chapitres || 0; }, paliers: [5, 15, 30], raison: function(m) { return _bg.s(m.chapitres, 'chapitre validé', 'chapitres validés'); }, manque: function(n) { return 'encore ' + _bg.s(n, 'chapitre') + ' à valider'; },
    d: 'M24 15c-4-4-10-5-16-4v24c6-1 12 0 16 4 4-4 10-5 16-4V11c-6-1-12 0-16 4zM24 15v24M13 18l6 1.5M13 24l6 1.5M35 18l-6 1.5M35 24l-6 1.5' },
  perseverance: { nom: 'Persévérance', quoi: 'Les textes difficiles, revus et compris avec l\'enseignant', v: function(m) { return m.revus; }, paliers: [1, 3, 6], raison: function(m) { return _bg.s(m.revus, 'texte difficile revu', 'textes difficiles revus') + ' et compris'; }, manque: function(n) { return 'encore ' + _bg.s(n, 'texte') + ' à revoir ensemble'; },
    d: 'M37 20A14 14 0 1 0 38 27M38 11v9h-9M18 25l5 5 8-9' }
};
var NIVEAUX_BADGES = ['Bronze', 'Argent', 'Or'];

// Badges d'un élève. m : ses mesures ; c : la classe en chiffres (null : élève en ligne, ou script pas à jour)
// → { classe: [{ k, b, genre, egal }], perso: [{ k, b, genre, niveau (0 : pas encore), reste, prochain, part }], gagnes }
function badgesDe(m, c) {
  var r = { classe: [], perso: [] };
  if (c && c.effectif > 1) Object.keys(BADGES_CLASSE).forEach(function(k) {
    var v = VALEURS_BADGES[k](m);
    if (v !== null && c.meilleurs[k] !== undefined && v >= c.meilleurs[k]) r.classe.push({ k: k, b: BADGES_CLASSE[k], genre: 'classe', egal: c.nb[k] > 1 });
  });
  Object.keys(BADGES_PERSO).forEach(function(k) {
    var b = BADGES_PERSO[k], v = b.v(m), n = b.paliers.filter(function(p) { return v >= p; }).length, p = b.paliers[n];
    r.perso.push({ k: k, b: b, genre: 'perso', niveau: n, prochain: p ? NIVEAUX_BADGES[n] : '', reste: p ? b.manque(Math.ceil(p - v), p) : '', part: p ? Math.min(1, v / p) : 1 });
  });
  r.gagnes = r.classe.concat(r.perso.filter(function(x) { return x.niveau; }));
  return r;
}
function titreBadge(x) { return x.b.nom + (x.niveau ? ' · ' + NIVEAUX_BADGES[x.niveau - 1] : ''); }
function raisonBadge(x, m) {
  var t = _bg.maj(x.b.raison(m));
  return x.genre === 'classe' ? t + (x.egal ? ' : le meilleur résultat de la classe, à égalité' : ' : le meilleur résultat de la classe') : t;
}

// Médaille dessinée : or (classe), or / argent / bronze (personnels), ou vide (pas encore gagnée)
function medaille(x) {
  var g = x.genre === 'classe', n = g ? 3 : x.niveau, T = [['#fff', '#cfc7b6', '#b3aa97', '#fff'], ['#f0cfae', '#b06f3e', '#7d4822', '#fdf3ea'], ['#f3f5f6', '#9aa5ab', '#5c686f', '#f8fafa'], ['#f7e3ad', '#c1973f', '#7f5e1b', '#fffaeb']][n], id = 'md' + (medaille.n = (medaille.n || 0) + 1), i, a, s = '';
  var fond = g ? '#2d6a4f' : T[3], trait = g ? '#f6e2ae' : T[2];
  for (i = 0; i < 16; i++) { a = i * Math.PI / 8; s += '<circle cx="' + (60 + 45 * Math.cos(a)).toFixed(1) + '" cy="' + (60 + 45 * Math.sin(a)).toFixed(1) + '" r="9.5"/>'; }
  var carre = function(r) { return '<rect x="28" y="28" width="64" height="64" transform="rotate(' + r + ' 60 60)"/>'; };
  return '<svg class="md' + (n ? '' : ' md-vide') + '" viewBox="0 0 120 ' + (g ? 142 : 120) + '" aria-hidden="true">' + (n ? '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + T[0] + '"/><stop offset=".55" stop-color="' + T[1] + '"/><stop offset="1" stop-color="' + T[0] + '"/></linearGradient></defs>' : '')
    + (g ? '<path d="M36 90l-12 48 17-8 10 12 9-42zM84 90l12 48-17-8-10 12-9-42z" fill="#2d6a4f"/><path d="M40 96l-9 34M80 96l9 34" stroke="#c1973f" stroke-width="2" fill="none"/>' : '')
    + (n ? '<g fill="url(#' + id + ')">' + s + '<circle cx="60" cy="60" r="47"/></g><circle cx="60" cy="60" r="43" fill="none" stroke="' + T[2] + '" stroke-width="1"/>'
        + '<g fill="' + fond + '" stroke="' + T[2] + '" stroke-width="1.2">' + carre(0) + carre(45) + '</g><circle cx="60" cy="60" r="31" fill="' + fond + '"/>'
      : '<circle cx="60" cy="60" r="50" fill="none" stroke="' + T[1] + '" stroke-width="1.5" stroke-dasharray="3 4"/><g fill="none" stroke="' + T[1] + '" stroke-width="1">' + carre(0) + carre(45) + '</g><circle cx="60" cy="60" r="31" fill="#fff"/>')
    + '<g transform="translate(33.6 33.6) scale(1.1)" fill="none" stroke="' + trait + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + x.b.d + '"/></g></svg>';
}

// Les chiffres d'un badge : barres « Prénom / la classe » (jamais le résultat d'un autre), ou chemin jusqu'à l'or
function chiffresBadge(x, m, c, prenom) {
  var bar = function(lib, v, part, cl) { return '<div class="bg-bar ' + (cl || '') + '"><span>' + _bg.e(lib) + '</span><i><u style="width:' + (Math.max(0, Math.min(1, part)) * 100).toFixed(1) + '%"></u></i><b>' + v + '</b></div>'; };
  if (x.genre === 'classe') {
    var q = x.b.barre, v = m[q[0]], cm = c.moyennes[q[0]], max = q[2] || Math.max(v, cm || 0, 1), u = q[2] ? ' / 20' : '';
    return '<div class="bg-barres"><h4>' + q[1] + '</h4>' + bar(prenom, _bg.n(v) + u, v / max) + (cm === null ? '' : bar('Moyenne de la classe', _bg.n(cm) + u, cm / max, 'cl')) + '</div>';
  }
  var val = x.b.v(m), p = x.b.paliers;
  return '<div class="bg-barres"><h4>Le chemin jusqu\'à l\'or</h4>' + p.map(function(s, i) { return bar(NIVEAUX_BADGES[i] + ' : ' + s, val >= s ? '✓' : _bg.n(val) + ' / ' + s, val / s, val >= s ? '' : 'cl'); }).join('') + '</div>';
}
// Styles des chiffres : dans les PDF, et ajoutés tout seuls à l'espace élève et au Suivi
var BADGES_CSS = '.md{display:block;width:100%;height:auto}'
  + '.bg-barres h4{margin:0 0 .5em;font:600 1.05em "Cormorant SC",serif;letter-spacing:.06em;color:#7a705f}'
  + '.bg-bar{display:grid;grid-template-columns:minmax(5em,10em) 1fr 4.2em;gap:.7em;align-items:center;margin:.35em 0}.bg-bar i{height:.75em;background:#efebe2;border-radius:9px!important;overflow:hidden}.bg-bar u{display:block;height:100%;background:#2d6a4f;border-radius:9px!important}.bg-bar.cl u{background:#c9b98f}.bg-bar b{text-align:right;white-space:nowrap}';
document.head.insertAdjacentHTML('beforeend', '<style>' + BADGES_CSS + '</style>');

// ---------------- PDF (Suivi) ----------------
// o : { nom, prenom, classe, annee, enseignant, m, c, textes: [[titre, note]] }
var BADGES_PDF_CSS = '*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font-family:"EB Garamond",Georgia,serif;color:#1a1712;font-size:12pt;line-height:1.35}'
  + '@page{size:A4 landscape;margin:0}@page haute{size:A4 portrait;margin:0}'
  + '.dp{position:relative;width:297mm;height:209.8mm;overflow:hidden;padding:17mm 22mm 14mm;background:#fdfbf5;break-after:page;display:flex;flex-direction:column}.dp:last-child{break-after:auto}.dp.haute{page:haute;width:210mm;height:296.8mm;padding:18mm 19mm 15mm}'
  + '.dp-fond{position:absolute;inset:0;background:url(/illustrations/motif-couverture.svg) center/cover;opacity:.5}.dp-cadre{position:absolute;inset:7mm;border:.9mm solid #2d6a4f}.dp-cadre:before{content:"";position:absolute;inset:1.3mm;border:.25mm solid #c1973f}'
  + '.dp-coin{position:absolute;width:15mm;height:15mm;background:#fdfbf5;border-radius:50%}.dp-coin img{width:15mm;height:15mm;display:block}'
  + '.dp>*:not(.dp-fond):not(.dp-cadre):not(.dp-coin){position:relative}'
  + '.dp-titre{margin:1mm 0 0;text-align:center;font:600 25pt/1.1 "Cormorant SC",serif;letter-spacing:3px}.dp-sous{text-align:center;font-style:italic;color:#7a705f}'
  + '.dp-nom{margin:1.5mm 0 0;text-align:center;font:700 40pt/1.1 "Cormorant Garamond","EB Garamond",serif;color:#2d6a4f}'
  + '.dp-corps{flex:1;min-height:0;display:grid;grid-template-columns:86mm 1fr;gap:13mm;align-items:center}.dp-md{text-align:center}.dp-md .md{width:58mm;margin:0 auto 2mm}.dp-md b{display:block;font:700 23pt/1.1 "Cormorant SC",serif;letter-spacing:1px;color:#7f5e1b}.dp-md span{font-style:italic;color:#7a705f}'
  + '.dp-pk h3{margin:0 0 1mm;font:600 15pt "Cormorant SC",serif;letter-spacing:1.5px;color:#9a7b3c}.dp-pk>p{margin:0 0 4mm;font-size:16.5pt;line-height:1.25}'
  + '.dp-tuiles{display:flex;gap:3mm;margin:4.5mm 0 4mm}.dp-tuiles div{flex:1;padding:2mm 1mm;text-align:center;background:#fff;border:.2mm solid #e4dcc8;font-size:10pt;line-height:1.15;color:#7a705f}.dp-tuiles b{display:block;font-size:17pt;line-height:1.15;color:#1a1712}'
  + '.dp-textes{font-size:11pt;line-height:1.4;color:#5a5244}.dp-textes b{color:#2d6a4f}'
  + '.dp-pied{display:flex;justify-content:space-between;align-items:flex-end;gap:12mm;padding:0 3mm}.dp-pied div{width:66mm;font:600 11pt "Cormorant SC",serif;letter-spacing:1px;color:#5a5244;text-align:center}.dp-pied div:last-child{padding-bottom:14mm;border-bottom:.2mm solid #1a1712}.dp-pied div:first-child{text-align:left}'
  + '.th-g{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;flex:1;align-content:center}.th-g>div{display:flex;gap:4mm;align-items:center;min-height:50mm;padding:3mm 4mm;background:#fff;border:.25mm solid #dccfae}.th-g .md{flex:none;width:23mm}.th-g h3{margin:0;font:700 15pt/1.1 "Cormorant SC",serif;color:#7f5e1b}.th-g em{font-size:10pt;color:#7a705f}.th-g strong{display:block;margin:1.2mm 0 .6mm;font-size:14pt;line-height:1.15;color:#2d6a4f}.th-g p{margin:0;font-size:10.5pt;line-height:1.2}'
  + '.dp table{width:100%;border-collapse:collapse;margin-top:4mm;font-size:11pt;border-top:.5mm solid #2d6a4f;border-bottom:.5mm solid #2d6a4f;background:#fffd}.dp th{padding:1.5mm;font:600 10.5pt/1.1 "Cormorant SC",serif;border-bottom:.2mm solid #1a1712}.dp td{padding:.9mm 1.5mm;text-align:center;border-bottom:.1mm solid #e4dcc8}.dp th:first-child,.dp td:first-child{text-align:left}.dp td:nth-child(-n+2){white-space:nowrap}.dp td .md{display:inline-block;width:8mm;vertical-align:middle;margin:0 .3mm}'
  + '.mb{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm;margin-top:2.5mm}.mb>div{display:flex;gap:4mm;align-items:center;min-height:25mm;padding:1.5mm 3mm;background:#fff;border:.2mm solid #e4dcc8}.mb .md{flex:none;width:18mm}.mb.trois{grid-template-columns:repeat(3,1fr);gap:3mm}.mb.trois>div{gap:2.5mm;padding:2mm}.mb.trois .md{width:14mm}.mb.trois b{font-size:12pt}.mb.trois p{font-size:9.5pt}.haute .dp-pied div:last-child{padding-bottom:10mm}.haute .dp-tuiles{margin-bottom:0}.mb b{display:block;font:700 13.5pt/1.1 "Cormorant SC",serif}.mb p{margin:.6mm 0 0;font-size:10.5pt;line-height:1.22}.mb .non b{color:#9a917f}.mb small{font-size:9.5pt;font-style:italic;color:#7a705f}.dp h2{margin:4mm 0 0;font:600 15pt "Cormorant SC",serif;letter-spacing:1.5px;color:#9a7b3c}';
function _pageBadge(dedans, haute) {
  var coin = function(p) { return '<span class="dp-coin" style="' + p + '"><img src="/icones/logo.svg" alt=""></span>'; };
  return '<section class="dp' + (haute ? ' haute' : '') + '"><div class="dp-fond"></div><div class="dp-cadre"></div>' + coin('left:2mm;top:2mm') + coin('right:2mm;top:2mm') + coin('left:2mm;bottom:2mm') + coin('right:2mm;bottom:2mm') + ENTETE_HTML + dedans + '</section>';
}
function _nomBadge(nom, pt) { return '<div class="dp-nom" style="font-size:' + Math.min(pt, Math.round((pt > 35 ? 1150 : 780) / nom.length)) + 'pt">' + _bg.e(nom) + '</div>'; }   // un nom long reste sur une ligne
function _piedBadge(o) { return '<div class="dp-pied"><div>Le ' + new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + '<br>qiraat.fr</div><div>' + _bg.e(o.enseignant || 'L\'enseignant') + '</div></div>'; }
function _tuilesBadge(m) {
  return '<div class="dp-tuiles">' + [[m.faits, 'textes rendus'], [m.tb, 'très bien'], [m.moy === null ? '—' : _bg.n(m.moy), 'moyenne / 20'], [m.serie, 'rendus à la suite'], [m.chapitres || 0, 'chapitres validés']]
    .map(function(t) { return '<div><b>' + t[0] + '</b>' + t[1] + '</div>'; }).join('') + '</div>';
}
function documentBadges(titre, pages) {
  return '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>' + _bg.e(titre) + '</title><link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Cormorant+SC:wght@500;600;700&family=Cormorant+Garamond:wght@700&display=swap" rel="stylesheet"><style>'
    + BADGES_PDF_CSS + ENTETE_CSS + BADGES_CSS + '</style></head><body>' + pages.join('').replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»') + '</body></html>';
}
// Un badge = un diplôme, avec les chiffres qui l'expliquent
function pageDiplome(x, o) {
  return _pageBadge('<div class="dp-titre">Badge d\'honneur</div><div class="dp-sous">décerné à</div>' + _nomBadge(o.nom, 40) + '<div class="dp-sous">' + _bg.e(o.classe) + ' · année scolaire ' + o.annee + '</div>'
    + '<div class="dp-corps"><div class="dp-md">' + medaille(x) + '<b>' + titreBadge(x) + '</b><span>' + x.b.quoi + '</span></div>'
    + '<div class="dp-pk"><h3>Pourquoi ce badge</h3><p>' + raisonBadge(x, o.m) + '.</p>' + chiffresBadge(x, o.m, o.c, o.prenom) + _tuilesBadge(o.m)
    + (o.textes && o.textes.length ? '<div class="dp-textes">' + o.textes.slice(0, 6).map(function(t) { return _bg.e(t[0]) + ' <b>' + _bg.e(t[1]) + '</b>'; }).join(' · ') + (o.textes.length > 6 ? '…' : '') + '</div>' : '') + '</div></div>' + _piedBadge(o));
}
// Tous les badges d'un élève sur une page
function pageBadgesEleve(o) {
  var r = badgesDe(o.m, o.c), carte = function(x) {
    var ok = x.genre === 'classe' || x.niveau;
    return '<div' + (ok ? '' : ' class="non"') + '>' + medaille(x) + '<div><b>' + titreBadge(x) + '</b><p>' + (ok ? raisonBadge(x, o.m) : x.b.quoi) + '</p>' + (x.reste ? '<small>' + (ok ? 'Prochain palier' : 'Pour le bronze') + ' : ' + x.reste + '</small>' : '') + '</div></div>';
  };
  return _pageBadge('<div class="dp-titre">Mes badges</div>' + _nomBadge(o.nom, 31) + '<div class="dp-sous">' + _bg.e(o.classe) + ' · année scolaire ' + o.annee + '</div>' + _tuilesBadge(o.m)
    + (r.classe.length ? '<h2>En tête de la classe</h2><div class="mb trois">' + r.classe.map(carte).join('') + '</div>' : '') + '<h2>Bronze, argent, or</h2><div class="mb">' + r.perso.map(carte).join('') + '</div><div style="flex:1"></div>' + _piedBadge(o), true);
}
// La classe : d'abord les premiers, puis les médailles de chacun (ordre alphabétique : ce n'est pas un classement)
function pagesTableauHonneur(liste, o) {
  var tete = function(t) { return '<div class="dp-titre">' + t + '</div><div class="dp-sous">' + _bg.e(o.classe) + ' · année scolaire ' + o.annee + '</div>'; }, pages = [], i;
  pages.push(_pageBadge(tete('Tableau d\'honneur') + '<div class="th-g">' + Object.keys(BADGES_CLASSE).map(function(k) {
    var g = liste.filter(function(e) { return e.r.classe.some(function(x) { return x.k === k; }); }), b = BADGES_CLASSE[k];
    return '<div>' + medaille(g.length ? { b: b, genre: 'classe' } : { b: b, genre: 'perso', niveau: 0 }) + '<div><h3>' + b.nom + '</h3><em>' + b.quoi + '</em><strong>' + (g.length > 4 ? g.length + ' élèves à égalité' : g.map(function(e) { return _bg.e(e.nom); }).join(', ') || 'À gagner !') + '</strong><p>' + (g.length ? _bg.maj(b.raison(g[0].m)) : '') + '</p></div></div>';
  }).join('') + '</div>' + _piedBadge(o)));
  for (i = 0; i < liste.length; i += 11) pages.push(_pageBadge(tete('Les badges de chacun') + '<table><thead><tr><th>Élève</th><th>En tête de la classe</th>' + Object.keys(BADGES_PERSO).map(function(k) { return '<th>' + BADGES_PERSO[k].nom + '</th>'; }).join('') + '</tr></thead><tbody>'
    + liste.slice(i, i + 11).map(function(e) { return '<tr><td>' + _bg.e(e.nom) + '</td><td>' + e.r.classe.map(medaille).join('') + '</td>' + e.r.perso.map(function(x) { return '<td>' + (x.niveau ? medaille(x) : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'));
  return pages;
}
