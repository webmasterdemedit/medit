// ============================================================
// QCF.JS — mots du Mushaf de Médine (polices QCF, une police par page)
// Syntaxe dans les fichiers texte :
//   {293:ﲌ ﲭ}     mots de la page 293 (police QCF2293, Mushaf V2)
//   {v1-2:ﭑﭒ}     page 2 de l'ancienne version (police QCF_P002, Mushaf V1)
//   {hafs:ـَ}     signe ou texte en police Uthmanic Hafs
//   …:simple}     signes simplifiés, même calligraphie : {2:32:simple}, {cadre:35:1-45:simple}, {page:434:simple}
//   …:corrige}    calligraphie d'origine du Mushaf, signes simplifiés posés dessus : {cadre:35:1-45:corrige}, {2:32:corrige}, {page:434:corrige}
//   {grand:35:1-45}  signes simplifiés, en grand, lignes réglées (feuille de lecture)
//   tab: a / b / c   ligne de tableau de lecture (lignes « tab: » qui se suivent = un tableau ;
//                    chaque ligne est un tableau à part, cases à la largeur de leur contenu)
// Polices : sous-ensembles dans fonts/qcf/ (mots du livret) + police complète en secours
// (dépôt nuqayah/qpc-fonts) pour les mots ajoutés plus tard.
// ============================================================
var QCF_PAGES_LOCALES = 'v1-2 v1-107 v1-564 1 3 4 5 6 7 8 9 10 11 12 13 15 16 17 18 19 20 21 22 23 24 25 26 27 28 32 33 34 36 37 39 40 41 42 43 44 45 47 49 50 51 52 53 54 55 56 57 59 60 61 62 63 65 66 68 72 74 75 79 82 84 85 87 88 89 90 92 93 103 105 106 107 108 112 113 114 119 120 122 124 125 126 129 130 132 133 134 138 139 140 141 142 143 144 150 151 152 153 154 158 159 162 163 165 168 171 172 173 175 176 177 178 183 187 189 190 199 200 203 204 206 208 209 210 214 219 220 221 222 224 225 226 227 229 230 235 236 237 238 239 242 245 246 249 250 257 260 261 263 266 267 268 274 278 283 287 288 289 290 293 295 298 301 303 304 305 307 309 310 312 313 314 315 319 322 325 326 327 333 340 341 342 343 345 348 349 354 355 357 362 365 367 370 371 372 378 379 380 383 386 387 389 394 401 404 413 420 422 424 427 438 440 441 442 446 447 448 449 453 454 455 458 459 461 463 464 465 466 468 473 478 481 483 486 487 488 489 490 492 493 495 503 506 508 513 514 515 516 518 519 520 521 524 525 526 527 529 530 533 535 537 539 542 546 547 548 554 558 560 561 563 564 565 566 567 568 573 574 575 576 577 578 579 581 582 583 584 585 586 587 588 589 590 591 592 593 594 595 596 597 598 599 600 601 602 603 604';
var QCF_DEPOT = 'https://raw.githubusercontent.com/nuqayah/qpc-fonts/8a4f39d563ea69c994416a1692827e38156c548d/';
// Images du livret fournies par le site (si le dossier du thème ne les a pas)
var QCF_IMAGES = {
  'tanwin-normal': '/illustrations/madaniyya/tanwin-normal.png',
  'tanwin-decale': '/illustrations/madaniyya/tanwin-decale.png'
};
var QCF_RE = /\{(v1-\d{1,3}|p\d{1,3}|\d{1,3}|hafs):([^{}\n]+)\}/g;

// QCF4 : {p293:…} = page 293, police QCF4_Hafs_NN (47 polices, une pour ~13 pages)
var QCF4_DEPOT = 'https://raw.githubusercontent.com/MohamadHajjRabee/quran-qcf4/5130511027e769f0a8f4eeb7f00f46bde3788d60/fonts-woff2/';
var QCF4_DEBUTS = [1,16,29,42,55,68,82,95,108,121,134,147,160,174,187,202,215,228,241,253,266,279,292,304,316,329,343,355,368,380,393,407,420,433,446,458,471,484,497,509,522,535,548,561,573,585,591];
function qcf4Police(page) {
  var n = 0;
  while (n < QCF4_DEBUTS.length && QCF4_DEBUTS[n] <= page) n++;
  return ('0' + n).slice(-2);
}

function qcfFamille(cle) {
  if (cle === 'hafs') return "'kwh-hafs'";
  if (cle.charAt(0) === 'p') return "'q4-" + qcf4Police(parseInt(cle.slice(1), 10)) + "'";
  var v1 = cle.indexOf('v1-') === 0, n = parseInt(v1 ? cle.slice(3) : cle, 10);
  var nom = (v1 ? 'q1-' : 'q2-') + n;
  return "'" + nom + "','" + nom + "w'";
}

// Remplace {293:…} par des <span class="qcf"> (sur du HTML déjà construit)
// Versets entiers : {2:32} (sourate 2, verset 32), {96:4-5} (versets 4 à 5), {2:32:2-8} (mots 2 à 8 du verset)
var QCF4_VERSET_RE = /\{(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?(?::(\d{1,3})(?:-(\d{1,3}))?)?\}/g;
var QCF4_VERSETS = {};   // sourate → { verset: [[page, "mots"], …] }
// Signes simplifiés (outils/coran-simple) : { verset: [[mot, largeur], …] }, mêmes mots que QCF4_VERSETS
var QCF_SIMPLES = {};
var QCF_SIMPLE_RE = /\{(cadre|page|grand)?:?(\d{1,3})(?::(\d{1,3})(?:-(\d{1,3}))?)?(?::(\d{1,3})(?:-(\d{1,3}))?)?(:simple)?\}/g;
function qcfChargerSimples(texte) {
  var sourates = {}, pages = {}, normal = '';
  String(texte || '').replace(QCF_SIMPLE_RE, function(m, genre, n, a, b, c, d, simple) {
    if (!simple && genre !== 'grand') return m;
    if (genre === 'page') pages[n] = 1; else sourates[n] = 1;
    if (genre === 'grand') sourates[1] = 1;   // basmala
    else normal += m.replace(':simple', '');
    return m;
  });
  return qcfChargerVersets(normal).then(function() {   // lignes du Mushaf
    Object.keys(pages).forEach(function(n) {
      (QCF4_PAGES[n] || []).forEach(function(l) {
        if (l[0] === 'l') l[1].forEach(function(g) { sourates[g[1].split(':')[0]] = 1; });
        if (l[0] === 'b') sourates[1] = 1;
      });
    });
    return Promise.all(Object.keys(sourates).filter(function(s) { return !QCF_SIMPLES[s]; }).map(function(s) {
      return qcfJson('/fonts/qcf4/simple/' + s + '.json').then(function(d) { QCF_SIMPLES[s] = d; }).catch(function() {});
    }));
  });
}
function qcfSimpleSpan(mots) {
  return '<span class="qcf qcf-simple" style="font-family:\'kwh-hafs\' !important">' + mots.map(function(w) { return w[0]; }).join(' ') + '</span>';
}
// Une ligne du Mushaf (segments [police, "s:v", codes]) en signes simplifiés ; null si données absentes
function qcfSegmentsSimples(segs, page) {
  var r = [];
  for (var i = 0; i < segs.length; i++) {
    var k = segs[i][1].split(':'), d = QCF_SIMPLES[k[0]], nb = segs[i][2].split(' ').filter(Boolean).length;
    if (!d || !d[k[1]]) return null;
    r = r.concat(d[k[1]].slice(qcfRang(page, segs[i]), qcfRang(page, segs[i]) + nb));
  }
  return r;
}
// Rang, dans son verset, du premier mot d'un segment (mots déjà passés, page d'avant comprise)
function qcfRang(page, seg) {
  var k = seg[1].split(':'), rang = 0, fini = false;
  ((QCF4_VERSETS[k[0]] || {})[k[1]] || []).forEach(function(g) { if (g[0] < page) rang += g[1].split(' ').filter(Boolean).length; });
  (QCF4_PAGES[page] || []).forEach(function(l) {
    if (l[0] === 'l') l[1].forEach(function(g) {
      if (g === seg) fini = true;
      if (!fini && g[1] === seg[1]) rang += g[2].split(' ').filter(Boolean).length;
    });
  });
  return rang;
}
function qcfSimple(m, genre, n, a, b, c, d, simple) {
  if (!simple && genre !== 'grand') return m;
  if (genre === 'grand') return a ? qcfGrand(m, n, +a, +(b || a)) : m;
  if (genre === 'page') return qcfPage(m, n, a, b, true);
  if (!a) return m;
  if (genre === 'cadre') return qcfCadre(m, n, a, b, true);
  var x = QCF_SIMPLES[n], mots = []; if (!x) return m;
  for (var v = +a; v <= +(b || a); v++) mots = mots.concat(c ? (x[v] || []).slice(+c - 1, +(d || c)) : (x[v] || []));
  return mots.length ? '<span class="qcf-verset">' + qcfSimpleSpan(mots) + '</span>' : m;
}
// Feuille de lecture : gros caractères, une ligne réglée par rangée, remplie selon la largeur des mots
var QCF_GRAND_LARGEUR = 1812;   // en 1/100 de la taille des lettres (voir .qcf-grand-l)
function qcfGrand(m, s, v1, v2) {
  var x = QCF_SIMPLES[s]; if (!x) return m;
  var mots = [], lignes = [], ligne = [], w = 0, ESPACE = 38;
  for (var v = v1; v <= v2; v++) mots = mots.concat(x[v] || []);
  if (!mots.length) return m;
  mots.forEach(function(k) {
    var numero = /^[٠-٩]+$/.test(k[0]);   // le numéro reste avec le dernier mot du verset
    if (ligne.length && w + ESPACE + k[1] > QCF_GRAND_LARGEUR) {
      var garde = numero && ligne.length > 1 ? [ligne.pop()] : [];
      lignes.push(ligne); ligne = garde; w = garde.length ? garde[0][1] : 0;
    }
    w += (ligne.length ? ESPACE : 0) + k[1]; ligne.push(k);
  });
  lignes.push(ligne);
  var html = lignes.map(function(l, i) {
    return '<span class="qcf-grand-l' + (i === lignes.length - 1 ? ' qcf-grand-fin' : '') + '">' + qcfSimpleSpan(l) + '</span>';
  }).join('');
  if (v1 === 1 && +s !== 1 && +s !== 9 && QCF_SIMPLES[1]) html = '<span class="qcf-grand-l qcf-grand-centre">' + qcfSimpleSpan(QCF_SIMPLES[1][1].slice(0, -1)) + '</span>' + html;
  return '<span class="qcf-grand"><span class="qcf-grand-c">' + html + '</span></span>';
}
// …:corrige} : le dessin de chaque mot du Mushaf est gardé (police QCF4 non modifiée) ; à l'affichage, les signes à changer
// sont masqués (clip-path) et les bons signes posés à la place, pris dans la même police.
// Données fonts/qcf4/corrige/N.json (une par sourate, seulement les mots à corriger), en 1/500 de la taille des lettres :
// { marques: {S01: [police, mot, x0, y0, x1, y1]…}, mots: {police: {mot: [zones masquées, [[marque ou contour, dx, dy]…]]}} }
var QCF_CORRIGES = { lus: {}, marques: {}, mots: {} };
var QCF_CORRIGE_RE = /\{([^{}\n]+?):corrig[ée]\}/g;
function qcfChargerCorriges(texte) {
  var codes = [];
  texte.replace(QCF_CORRIGE_RE, function(m, code) { codes.push(code); return m; });
  return qcfChargerVersets(codes.map(function(c) { return '{' + c + '}'; }).join(' ')).then(function() {
    var sourates = {};
    codes.forEach(function(c) {
      var p = c.match(/^page:(\d+)/), s = c.match(/^(?:cadre:)?(\d+):/);
      if (s) sourates[s[1]] = 1;
      if (p) (QCF4_PAGES[p[1]] || []).forEach(function(l) { if (l[0] === 'l') l[1].forEach(function(g) { sourates[g[1].split(':')[0]] = 1; }); });
    });
    return Promise.all(Object.keys(sourates).filter(function(s) { return !QCF_CORRIGES.lus[s] && ['1', '102', '108'].indexOf(s) === -1; }).map(function(s) {   // rien à corriger dans ces trois sourates
      return qcfJson('/fonts/qcf4/corrige/' + s + '.json').then(function(d) {
        QCF_CORRIGES.lus[s] = 1;
        Object.assign(QCF_CORRIGES.marques, d.marques);
        Object.keys(d.mots).forEach(function(f) { QCF_CORRIGES.mots[f] = Object.assign(QCF_CORRIGES.mots[f] || {}, d.mots[f]); });
      }).catch(function() {});
    }));
  });
}
var QCF4_LIGNE = 1.4824;   // hauteur de la ligne d'écriture sous le haut de la boîte, en em (mêmes mesures pour les 47 polices)
function qcfPoints(z) {
  var r = [];
  for (var i = 0; i < z.length; i += 2) r.push((z[i] / 500).toFixed(3) + 'em ' + (QCF4_LIGNE - z[i + 1] / 500).toFixed(3) + 'em');
  return r;
}
function qcfMotCorrige(police, mot) {
  var d = (QCF_CORRIGES.mots[police] || {})[mot]; if (!d) return mot;
  var clip = '';
  if (d[0].length) {   // toute la surface, moins les zones masquées
    var pts = ['-4em -4em', '20em -4em', '20em 6em', '-4em 6em', '-4em -4em'];
    d[0].forEach(function(z) { var q = qcfPoints(z); pts = pts.concat(q, q[0], '-4em -4em'); });
    clip = ' style="clip-path:polygon(evenodd,' + pts.join(',') + ')"';
  }
  return '<span class="qcf-mot"><span class="qcf-place" aria-hidden="true">' + mot + '</span><span class="qcf-loupe"><span class="qcf-trait"' + clip + '>' + mot + '</span>' + d[1].map(function(o) {
    var f = police, c = mot, z = o[0];
    if (typeof z === 'string') { var k = QCF_CORRIGES.marques[z + police]; f = k[0]; c = k[1]; z = [k[2], k[3], k[4], k[3], k[4], k[5], k[2], k[5]]; }
    return '<span class="qcf-signe" aria-hidden="true" style="left:' + (o[1] / 500).toFixed(3) + 'em;top:' + (-o[2] / 500).toFixed(3) + 'em;'
      + (f !== police ? "font-family:'q4-" + f + "' !important;" : '') + 'clip-path:polygon(' + qcfPoints(z).join(',') + ')">' + c + '</span>';
  }).join('') + '</span></span>';
}
function qcfCorriger(html) {
  return html.replace(/(<span class="qcf" style="font-family:'q4-(\d\d)' !important">)([^<]*)/g, function(m, debut, police, mots) {
    return debut + mots.split(' ').map(function(c) { return qcfMotCorrige(police, c); }).join(' ');
  });
}
function qcfChargerVersets(texte) {
  if (/:corrig[ée]\}/.test(String(texte || ''))) {
    var tc = String(texte);
    return qcfChargerCorriges(tc).then(function() { return qcfChargerVersets(tc.replace(QCF_CORRIGE_RE, '')); });
  }
  if (/\{[^{}]*:simple\}|\{grand:/.test(String(texte || ''))) {
    var t = String(texte), reste = t.replace(/\{[^{}]*:simple\}|\{grand:[^{}]*\}/g, '');
    return qcfChargerSimples(t).then(function() { return qcfChargerVersets(reste); });
  }
  var p = qcfChargerPages(texte);
  var sourates = {};
  String(texte || '').replace(QCF4_VERSET_RE, function(m, s) { if (!QCF4_VERSETS[s]) sourates[s] = 1; return m; });
  return Promise.all([p].concat(Object.keys(sourates).map(function(s) {
    return fetch('/fonts/qcf4/s/' + s + '.json').then(function(r) { return r.json(); })
      .then(function(d) { QCF4_VERSETS[s] = d; }).catch(function() {});
  })));
}
function qcfVerset(m, s, v1, v2, w1, w2) {
  var d = QCF4_VERSETS[s]; if (!d) return m;
  var segs = [];
  for (var v = +v1; v <= +(v2 || v1); v++) (d[v] || []).forEach(function(g) {
    var mots = g[1].split(' ');
    if (w1) mots = mots.slice(+w1 - 1, +(w2 || w1));   // le dernier « mot » est le numéro de verset
    if (!mots.length) return;
    var der = segs[segs.length - 1];
    if (der && der[0] === g[0]) der[1] += ' ' + mots.join(' ');
    else segs.push([g[0], mots.join(' ')]);
  });
  if (!segs.length) return m;
  return '<span class="qcf-verset">' + segs.map(function(g) {
    return '<span class="qcf" style="font-family:\'q4-' + qcf4Police(g[0]) + '\' !important">' + g[1] + '</span>';
  }).join(' ') + '</span>';
}

// Page entière du Mushaf : {page:313} ou {page:313:5-12} (lignes 5 à 12), dans un cadre, ligne par ligne
// D'un verset à un autre, avec les lignes du Mushaf : {cadre:20:17-23}
var QCF4_PAGE_RE = /\{page:(\d{1,3})(?::(\d{1,2})(?:-(\d{1,2}))?)?\}/g;
var QCF4_CADRE_RE = /\{cadre:(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?\}/g;
var QCF4_PAGES = {};   // page → [[type, segments [police, "s:v", codes]], …] (fonts/qcf4/p/N.json)
function qcfJson(url) { return fetch(url).then(function(r) { return r.json(); }); }
function qcfChargerPages(texte) {
  var pages = {}, cadres = [];
  String(texte || '').replace(QCF4_PAGE_RE, function(m, n) { pages[n] = 1; return m; });
  String(texte || '').replace(QCF4_CADRE_RE, function(m, so, v1, v2) { cadres.push([so, +v1, +(v2 || v1)]); return m; });
  // Cadres : pages des versets lues dans fonts/qcf4/s/N.json
  return Promise.all(cadres.map(function(c) {
    var d = QCF4_VERSETS[c[0]];
    return (d ? Promise.resolve(d) : qcfJson('/fonts/qcf4/s/' + c[0] + '.json').then(function(x) { QCF4_VERSETS[c[0]] = x; return x; }))
      .then(function(x) { for (var v = c[1]; v <= c[2]; v++) (x[v] || []).forEach(function(g) { pages[g[0]] = 1; }); })
      .catch(function() {});
  })).then(function() {
    return Promise.all(Object.keys(pages).filter(function(n) { return !QCF4_PAGES[n]; }).map(function(n) {
      return qcfJson('/fonts/qcf4/p/' + n + '.json').then(function(d) { QCF4_PAGES[n] = d; }).catch(function() {});
    }));
  });
}
function qcfLigne(segs, classe) {
  return '<span class="qcfp-l' + (classe ? ' ' + classe : '') + '">' + segs.map(function(g) {
    return '<span class="qcf" style="font-family:\'q4-' + ('0' + g[0]).slice(-2) + '\' !important">' + g[2] + '</span>';
  }).join(' ') + '</span>';
}
// Cadre doré ; signes simplifiés : taille des lettres réglée sur la ligne la plus longue (data-l)
var QCF_NOMS = 'Al-Fatiha|Al-Baqara|Ali Imran|An-Nisa|Al-Ma’ida|Al-An’am|Al-A’raf|Al-Anfal|At-Tawba|Yunus|Hud|Yusuf|Ar-Ra’d|Ibrahim|Al-Hijr|An-Nahl|Al-Isra|Al-Kahf|Maryam|Ta-Ha|Al-Anbiya|Al-Hajj|Al-Mu’minun|An-Nur|Al-Furqan|Ash-Shu’ara|An-Naml|Al-Qasas|Al-Ankabut|Ar-Rum|Luqman|As-Sajda|Al-Ahzab|Saba|Fatir|Ya-Sin|As-Saffat|Sad|Az-Zumar|Ghafir|Fussilat|Ash-Shura|Az-Zukhruf|Ad-Dukhan|Al-Jathiya|Al-Ahqaf|Muhammad|Al-Fath|Al-Hujurat|Qaf|Adh-Dhariyat|At-Tur|An-Najm|Al-Qamar|Ar-Rahman|Al-Waqi’a|Al-Hadid|Al-Mujadala|Al-Hashr|Al-Mumtahana|As-Saff|Al-Jumu’a|Al-Munafiqun|At-Taghabun|At-Talaq|At-Tahrim|Al-Mulk|Al-Qalam|Al-Haqqa|Al-Ma’arij|Nuh|Al-Jinn|Al-Muzzammil|Al-Muddaththir|Al-Qiyama|Al-Insan|Al-Mursalat|An-Naba|An-Nazi’at|Abasa|At-Takwir|Al-Infitar|Al-Mutaffifin|Al-Inshiqaq|Al-Buruj|At-Tariq|Al-A’la|Al-Ghashiya|Al-Fajr|Al-Balad|Ash-Shams|Al-Layl|Ad-Duha|Ash-Sharh|At-Tin|Al-Alaq|Al-Qadr|Al-Bayyina|Az-Zalzala|Al-Adiyat|Al-Qari’a|At-Takathur|Al-Asr|Al-Humaza|Al-Fil|Quraysh|Al-Ma’un|Al-Kawthar|Al-Kafirun|An-Nasr|Al-Masad|Al-Ikhlas|Al-Falaq|An-Nas'.split('|');
// Source au-dessus du cadre : « Sourate Ar-Rahman (55), versets 1 à 13 » ; lignes = [type, [[police, "sourate:verset", codes], …]]
function qcfSource(lignes) {
  var ordre = [], vus = {};
  lignes.forEach(function(l) {
    if (l[0] === 'l') l[1].forEach(function(g) {
      var k = g[1].split(':'), s = k[0], v = +k[1];
      if (!vus[s]) { vus[s] = [v, v]; ordre.push(s); }
      vus[s] = [Math.min(vus[s][0], v), Math.max(vus[s][1], v)];
    });
  });
  if (!ordre.length) return '';
  return '<span class="qcf-source"><span>' + ordre.map(function(s) {
    var a = vus[s][0], b = vus[s][1];
    return 'Sourate ' + QCF_NOMS[s - 1] + ' (' + s + '), ' + (a === b ? 'verset ' + a : 'versets ' + a + (b === a + 1 ? ' et ' : ' à ') + b);
  }).join(' · ') + '</span></span>';
}
// pages : numéros des pages du Mushaf ; entiere : la page complète, pas un extrait
// l1, l2 : première et dernière ligne du Mushaf (l2 sur la dernière page)
function qcfBas(page, entiere, l1, l2) {
  return entiere ? 'Page ' + page + ' du Mushaf'
    : 'Extrait de la page ' + page + ' du Mushaf, ' + (l1 === l2 ? 'ligne ' + l1 : 'lignes ' + l1 + (l2 === l1 + 1 ? ' et ' : ' à ') + l2);
}
// Marque la première ligne d'une page : data-bas = légende de la page, data-plein = page entière (une feuille à elle seule à l'impression)
function qcfDebutPage(ligne, page, entiere, l1, l2) {
  return ligne.replace('<span', '<span data-bas="' + qcfBas(page, entiere, l1, l2) + '"' + (entiere ? ' data-plein="1"' : ''));
}
function qcfCadreHtml(lignes, pages, source, simple, entiere, l1, l2) {
  var a = pages[0], b = pages[pages.length - 1];
  var bas = a === b ? qcfBas(a, entiere, l1, l2) : 'Extrait du Mushaf, de la page ' + a + ', ligne ' + l1 + ', à la page ' + b + ', ligne ' + l2;
  var h = lignes + '<span class="qcfp-num">' + bas + '</span></span>';
  if (simple !== true) return source + '<span class="qcf-page">' + h;
  var max = 1700;
  lignes.replace(/data-l="(\d+)"/g, function(m, l) { max = Math.max(max, +l); return m; });
  return source + '<span class="qcf-page-large"><span class="qcf-page qcf-page-simple" style="font-size:' + (10000 / (max + 380)).toFixed(2) + 'cqw">' + h + '</span>';
}
// Lignes qui ne remplissent pas la largeur (fins de sourate), page → lignes : centrées, jamais étirées
// (mesurées dans les polices QCF4 : moins de 17 em ; toutes les autres lignes du Mushaf font 17,2 à 21,5 em)
var QCF_LIGNES_COURTES = { 255: [2], 528: [9], 534: [6], 545: [6], 586: [1], 593: [2], 594: [5], 600: [10], 602: [5, 11, 15], 603: [10, 15], 604: [4, 9, 14, 15] };
function qcfCourte(page, ligne) { return (QCF_LIGNES_COURTES[page] || []).indexOf(ligne) !== -1; }
function qcfPage(m, n, l1, l2, simple) {
  var d = QCF4_PAGES[n]; if (!d) return m;
  var a = l1 ? +l1 : 1, b = l1 ? +(l2 || l1) : d.length;
  var centre = (+n <= 2);
  var gardees = d.slice(a - 1, b);
  var lignes = gardees.map(function(l, i) {
    if (l[0] === 'h') return '<span class="qcfp-l qcfp-titre">سورة ' + l[1] + '</span>';
    var cl = l[0] === 'b' || centre || qcfCourte(n, a + i) ? 'qcfp-centre' : '';
    return simple === true ? qcfLigneSimple(l, n, cl) : qcfLigne(l[1], cl);
  }).join('');
  var entiere = gardees.length === d.length;
  if (entiere) lignes = qcfDebutPage(lignes, +n, true, a, b);
  return qcfCadreHtml(lignes, [+n], qcfSource(gardees), simple, entiere, a, Math.min(b, d.length));
}
function qcfLigneSimple(l, page, classe) {
  var mots = l[0] === 'b' ? (QCF_SIMPLES[1] ? QCF_SIMPLES[1][1].slice(0, -1) : null) : qcfSegmentsSimples(l[1], page);
  if (!mots) return qcfLigne(l[1], classe);
  var large = mots.reduce(function(t, k) { return t + k[1] + 18; }, 0);
  return '<span class="qcfp-l' + (classe ? ' ' + classe : '') + '" data-l="' + large + '">' + qcfSimpleSpan(mots) + '</span>';
}
function qcfCadre(m, so, v1, v2, simple) {
  var x = QCF4_VERSETS[so]; if (!x) return m;
  v1 = +v1; v2 = +(v2 || v1);
  var pages = {};
  for (var v = v1; v <= v2; v++) (x[v] || []).forEach(function(g) { pages[g[0]] = 1; });
  var l1 = 0, l2 = 0, lignes = [], gardees = [], nums = Object.keys(pages).map(Number).sort(function(a, b) { return a - b; });
  nums.forEach(function(n) {
    var debut = lignes.length, p1 = 0;
    (QCF4_PAGES[n] || []).forEach(function(l, i) {
      if (l[0] !== 'l') return;
      var garde = l[1].filter(function(g) { var k = g[1].split(':'); return k[0] === String(so) && +k[1] >= v1 && +k[1] <= v2; });
      if (!garde.length) return;
      l1 = l1 || i + 1; l2 = i + 1; p1 = p1 || i + 1;
      gardees.push(['l', garde]);
      var cl = garde.length < l[1].length || qcfCourte(n, i + 1) ? 'qcfp-partielle' : '';
      lignes.push(simple === true ? qcfLigneSimple(['l', garde], n, cl) : qcfLigne(garde, cl));
    });
    // plusieurs pages du Mushaf : un cadre par page (qcfSeparerPages)
    if (nums.length > 1 && lignes.length > debut) lignes[debut] = qcfDebutPage(lignes[debut], n, lignes.length - debut === QCF4_PAGES[n].length, p1, l2);
  });
  if (!lignes.length) return m;
  return qcfCadreHtml(lignes.join(''), nums, qcfSource(gardees), simple, false, l1, l2);
}

// ---- Sources du Coran : [Sourate 15, verset 19] → « Sourate 15, verset 19, p. 263 » (page du Mushaf) ----
var QCF_NB_VERSETS = '7 286 200 176 120 165 206 75 129 109 123 111 43 52 99 128 111 110 98 135 112 78 118 64 77 227 93 88 69 60 34 30 73 54 45 83 182 88 75 85 54 53 89 59 37 35 38 29 18 45 60 49 62 55 78 96 29 22 24 13 14 11 11 18 12 12 30 52 52 44 28 28 20 56 40 31 50 40 46 42 29 19 36 25 22 17 19 26 30 20 15 21 11 8 8 19 5 8 8 11 11 8 3 9 5 4 7 3 6 3 5 4 5 6'.split(' ');
var QCF_DEBUT_PAGES = '1:1 2:1 2:6 2:17 2:25 2:30 2:38 2:49 2:58 2:62 2:70 2:77 2:84 2:89 2:94 2:102 2:106 2:113 2:120 2:127 2:135 2:142 2:146 2:154 2:164 2:170 2:177 2:182 2:187 2:191 2:197 2:203 2:211 2:216 2:220 2:225 2:231 2:234 2:238 2:246 2:249 2:253 2:257 2:260 2:265 2:270 2:275 2:282 2:283 3:1 3:10 3:16 3:23 3:30 3:38 3:46 3:53 3:62 3:71 3:78 3:84 3:92 3:101 3:109 3:116 3:122 3:133 3:141 3:149 3:154 3:158 3:166 3:174 3:181 3:187 3:195 4:1 4:7 4:12 4:15 4:20 4:24 4:27 4:34 4:38 4:45 4:52 4:60 4:66 4:75 4:80 4:87 4:92 4:95 4:102 4:106 4:114 4:122 4:128 4:135 4:141 4:148 4:155 4:163 4:171 4:176 5:3 5:6 5:10 5:14 5:18 5:24 5:32 5:37 5:42 5:46 5:51 5:58 5:65 5:71 5:78 5:84 5:91 5:96 5:104 5:109 5:114 6:1 6:9 6:19 6:28 6:36 6:45 6:53 6:60 6:69 6:74 6:82 6:91 6:95 6:102 6:111 6:119 6:125 6:131 6:138 6:143 6:147 6:152 6:158 7:1 7:12 7:23 7:31 7:38 7:44 7:52 7:58 7:68 7:74 7:82 7:88 7:96 7:105 7:121 7:131 7:138 7:144 7:150 7:156 7:160 7:164 7:171 7:179 7:188 7:196 8:1 8:9 8:17 8:26 8:34 8:41 8:46 8:53 8:62 8:70 9:1 9:7 9:14 9:21 9:27 9:32 9:37 9:41 9:48 9:55 9:62 9:69 9:73 9:80 9:87 9:94 9:100 9:107 9:112 9:118 9:123 10:1 10:7 10:15 10:21 10:26 10:34 10:43 10:54 10:62 10:71 10:79 10:89 10:98 10:107 11:6 11:13 11:20 11:29 11:38 11:46 11:54 11:63 11:72 11:82 11:89 11:98 11:109 11:118 12:5 12:15 12:23 12:31 12:38 12:44 12:53 12:64 12:70 12:79 12:87 12:96 12:104 13:1 13:6 13:14 13:19 13:29 13:35 13:43 14:6 14:11 14:19 14:25 14:34 14:43 15:1 15:16 15:32 15:52 15:71 15:91 16:7 16:15 16:27 16:35 16:43 16:55 16:65 16:73 16:80 16:88 16:94 16:103 16:111 16:119 17:1 17:8 17:18 17:28 17:39 17:50 17:59 17:67 17:76 17:87 17:97 17:105 18:5 18:16 18:21 18:28 18:35 18:46 18:54 18:62 18:75 18:84 18:98 19:1 19:12 19:26 19:39 19:52 19:65 19:77 19:96 20:13 20:38 20:52 20:65 20:77 20:88 20:99 20:114 20:126 21:1 21:11 21:25 21:36 21:45 21:58 21:73 21:82 21:91 21:102 22:1 22:6 22:16 22:24 22:31 22:39 22:47 22:56 22:65 22:73 23:1 23:18 23:28 23:43 23:60 23:75 23:90 23:105 24:1 24:11 24:21 24:28 24:32 24:37 24:44 24:54 24:59 24:62 25:3 25:12 25:21 25:33 25:44 25:56 25:68 26:1 26:20 26:40 26:61 26:84 26:112 26:137 26:160 26:184 26:207 27:1 27:14 27:23 27:36 27:45 27:56 27:64 27:77 27:89 28:6 28:14 28:22 28:29 28:36 28:44 28:51 28:60 28:71 28:78 28:85 29:7 29:15 29:24 29:31 29:39 29:46 29:53 29:64 30:6 30:16 30:25 30:33 30:42 30:51 31:1 31:12 31:20 31:29 32:1 32:12 32:21 33:1 33:7 33:16 33:23 33:31 33:36 33:44 33:51 33:55 33:63 34:1 34:8 34:15 34:23 34:32 34:40 34:49 35:4 35:12 35:19 35:31 35:39 35:45 36:13 36:28 36:41 36:55 36:71 37:1 37:25 37:52 37:77 37:103 37:127 37:154 38:1 38:17 38:27 38:43 38:62 38:84 39:6 39:11 39:22 39:32 39:41 39:48 39:57 39:68 39:75 40:8 40:17 40:26 40:34 40:41 40:50 40:59 40:67 40:78 41:1 41:12 41:21 41:30 41:39 41:47 42:1 42:11 42:16 42:23 42:32 42:45 42:52 43:11 43:23 43:34 43:48 43:61 43:74 44:1 44:19 44:40 45:1 45:14 45:23 45:33 46:6 46:15 46:21 46:29 47:1 47:12 47:20 47:30 48:1 48:10 48:16 48:24 48:29 49:5 49:12 50:1 50:16 50:36 51:7 51:31 51:52 52:15 52:32 53:1 53:27 53:45 54:7 54:28 54:50 55:19 55:42 55:70 56:17 56:51 56:77 57:4 57:12 57:19 57:25 58:1 58:7 58:12 58:22 59:4 59:10 59:17 60:1 60:6 60:12 61:6 62:1 62:9 63:5 64:1 64:10 65:1 65:6 66:1 66:8 67:1 67:13 67:27 68:17 68:43 69:9 69:36 70:11 70:41 71:11 72:1 72:14 73:1 73:20 74:19 74:48 75:20 76:6 76:26 77:20 78:1 78:31 79:17 80:1 80:41 82:1 83:5 83:34 84:25 86:1 87:11 88:23 89:23 90:19 92:10 94:3 96:13 98:6 100:6 103:1 106:1 109:1 112:1'.split(' ');   // premier verset de chaque page
// Nom sans article, accents ni apostrophes, orthographes voisines ramenées à une seule (An'aam = An’am, Baqarah = Baqara)
function qcfCleNom(nom) {
  return String(nom).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&#0?39;|&rsquo;|[^a-z\s-]/g, '').trim()
    .replace(/^(al|an|ar|as|ash|at|ad|adh|az)[\s-]+(?=.)/, '').replace(/[\s-]+/g, '')
    .replace(/ou|oo/g, 'u').replace(/ee/g, 'i').replace(/(.)\1+/g, '$1').replace(/ah$/, 'a');
}
var _qcfCles = null;
function qcfNumeroSourate(nom) {
  if (!_qcfCles) {
    _qcfCles = {};
    QCF_NOMS.forEach(function(n, i) { _qcfCles[qcfCleNom(n)] = i + 1; });
    var autres = { 'Imran': 3, 'Al Imran': 3, 'Aal Imran': 3, 'Baraa': 9, 'Bani Israil': 17, 'Muminoun': 23, 'Mumin': 40, 'Dahr': 76, 'Inshirah': 94, 'Charh': 94, 'Lahab': 111, 'Tawhid': 112 };
    Object.keys(autres).forEach(function(n) { _qcfCles[qcfCleNom(n)] = autres[n]; });
  }
  return _qcfCles[qcfCleNom(nom)] || 0;
}
// Lignes du Mushaf (1re et dernière, en hexadécimal) de chacun des 6236 versets, tirées de fonts/qcf4/p/ ; titres et basmala comptés
var QCF_LIGNES_VERSETS = '223344445556683334455678122334566778899bbddeef12233558899cceef14499bbddf133556699aacceef1223455778899abbccdeef13344566778bbccddf1335589f13355778899bceef122445677abddf112335688aabbf12399abeef13467aabbf122346689aabcddf199abccf1224466aacceef1447789aabbeef133556688aacdf12244668899bbeef122567899abeef13388ccf122335577bbddeef12234456688abccdeeff15589aacdeef133456699cceef177bbcceef1224478ddf188abeef13344558899f144889acdeef134567799aaccdef12245aaddf133aaccf13489bceef122334488ddf15599f13499ccf12234778899cdddf166bcf188aaeef16688ddf14488f14577aabbf14488ccdef1225599ddf1556799aacceef1f14477aaf3333344667788ddeef122445699ccf122335588bceef123446688abddf133556677889accf122446688aabbddf11234459accddf12223668899aacccdf122236678aabcddeef122447788bccdf1447799ddeef144558899aabbddf12245667788abcceef12344889abbddeef1125566aacceef1235589cceef122335567889abbcceefff122447799abbccdf111334477aacceef1233366bcf188aaeef1114466889aaaddf112557788aaccdef12234667799ccf133447899ccf133556688abcceef1667778aaeef3556799aaccf133456688f1bbdef1345688bbf1334577f166def1223366889addf16699ddf13344667799eef1126699abccddf11222455688aaddf1446688aaddf1334445778899bbddf13466aaeef12245669acceef1224477bcf188aaf14455889aaaddf189bbeef11133557799aabcf133668899aaddeef133557799bbf1447788bccdeef14488aaaaccf1557788aabceef12233667799ddf13344777899bbccf144667899aaccddf16699ccdef158aaf177abf189bbeef12255bbf14478aaf1447799bbddf122445688aabbcdf1559abbddf122445577f14466bbf13455bbeef1335577bbccddf12234667899bbf1225588bbddf12366899accddf133447799ddf12244557788def1335588aaf133667788aacdddf13355aaddf122aabceef1334588bbcceef3446677889addeef12233457788bbccddeff144556678899addeef12233457789aacdf12233567799aaccddf11244557788bbcdf122566789bbccf13355668899bbccddf12277bbccf12234557789aaddf12234677899aacceef15577ccf122445677ccdef1223355667899bceef1336677aabcddeef1345578aaccf1445566aabcf12233566689ccf1447799ddf13488ccf1226677aaf1457799aabcf144567799aaabddf33344567788999abbccdef12233344455668899cccdf1223344669abcdef122557789aaccf1456699aaccf1334467889abbddf122669aabccf123455567889abbddeff1114567aabcf1447788aabbcdeef122334599ddf133667888aaccddf13344556689bbcdeff1223344556667778899aabbcddeeefff11111345555779abceef133446799aaccf133445588bbf1225599bbdef15566889abbf144abeef1679accf123455678aaeef12355778899ddeef1335566777789bbccf1336788899abbddf112334455668899bbcceef355778899abcceff122446799bbccddf13344678899aabbeef133456688aacceef1335588aacceef14499bbeef1224488aaccdef122455677889aabeef122445588bbddeef1334499bbddf2234478aaddf134667788aaddf122346688bbdef1223355aaddf1225599ccf1224488bbf14588aaf12366789abbddf122446688bbccf12344557799ccf122446688aaddf15599cdf1227789aabcddf1336677aabcddf122445688abddf1447789aaccf1447789aacceef1446699abf1446699bbcdf14455abddf133567799cceef3336689bceef12233557799cceef1446788bbdef123779aeef122557789aaddeef1224566889abcddeef1123355668889abccddeef13344556788aaccf11222445588aaddeef1445678aabccdeef11122445577899aaaccf122556678aacddeeff13345667899abddeef13355699aaaddddf1226689aabcddf123446678bbeef133445577899aabdef13344778899bbcdeef1234466789acceef123446689aabceef1223345678899bbdef1335566889abbcceef1223345556688abbcccf122336688aaccf133446688aacddeeef122334467889aaabbccdef12345667799bbbceef112335566678bbbcceef12255667899bbccddeef12233557799aaeef1335588aabbccdef144667899aaddf1334588aacdf1123355778899bceef1223444667789aabbccdef1225588bbeef1223344566678bbeef122567899bbcdeef133567799aabcddfff122334466aaddfff11233445577abddf3447799ccf13355667799ccddf1334488ddf1222344668889bbddeef1124499bbeef13356779aaacceef1256788aaddf1446677bcf134568899aabbddf1222366cceef1224466778899bbeef122445589aaccddeef122557788aabbccddeef333445566778899aaabbbccdddeeff112223344556688899aaabbccddeefff111233344445555677788999aaabbbccddeeefff11122334455566677888899aaaaccddeeeffff1112222334444555666777888999abbccddeefff11122223333445566699abbccddeff12234556689bbcdf12223334555667799aabbddf133556689abcceff1347789abccddfff1223455667789aabbccddeef1113334456678aacceef12234556699abddf122336699bceef134778899abcceef1225578aadef1334466899abbcceef123445689abccddf122556788bbddeef1223445567799bcddeff355677899bbcdf12234455688aaabddeef12244557788aaccddeef1223344667799bbccdefff1223445566688aabcddeff11144557788aabbeef133567799aaddeef122446688aabbddeef1223355678899abccddeef1113455667799bbddeef134557899bbddeef11223445566889ccdeffff122334555678899aabcdef1236699eef1448899abbceef1447788bbddeef122334555778899bbccddf122335588bbcdeef1224467aaccddeef12244556677888899abccddeef11133556688aabbeff1112244556666888899aaccddfff12233334566678899aabbccddf33333445677889abbddeef1122233445566778899bbccdeeff122345566778899aabbccddeef12223334566778899abccdeeff1112233445555889abbccddeef12233445566778899abbceef112223344556677788899aaaabbcccdddeefff12233477777888999aabbcccceeeef111223344556677778899aaaabbbbccccccddddddeeeeeefff111336777888899aaabddeeeefff1113344556677999aaaccddeff111333344556699bbccddeef122334455778899aabbeef12233556667779999bbeef12223334455667778889abbccddeef122334566677799abbbddfff1123345568899bbcceef3345577889aabccddeff12223444455667789aabbbcddddf1223344567799bbccddeef13344557788aabcddf1223356778899aabbbbccddeff11223334455667788aabbcccdddeef13355567799abcdeef12234566778aabbcdf1223445667789bbccdeeef1223466788899abccddeef334667789f1223344556699aabcddf1124488aabbbbddf112457788bbcdf12334557799cceef122668899aabbddf1223444567799bbeef12244667799bbcdeef13345677789aaccf1445566789af3333444555566778888999aaabbddeeeff1223345666788bbbcccf1223333445588899aaabbccdddefff11133445566677789aabbccccdddeeefff1122234556666788899aabbddeeeff12233445566778899aabbccddddfff1113444555666778899aabccdddfff112233444667788999aabbccdeff334667799aaccddeefff13344667899bbcccceef1447799aabbddf1335567f1237899eef123446799bbccf1124455778899aaccdef1337899aaf13366f15588addef1335566789abbddeef1122334556688abcdf123445566778899aabbcceef112334456778899bbcceef122344455778899aabbddeef1112244667799aabccceeeef13344677889aaccddeef333334455667778889999aaaabbcccdddeefff11122333445556667788999aaabbbccddeeeefff111223334555666677799aabbccccdddddeeeeffff112223444455566677778889999aabbbbccccddddeefff1112222333344445555666677778888999999aabbbbcccdddddeefff1112222333344555666777788889999aabbbccccddddeeeeff1111123333344455566677778888999aaaabbccddeefff11122222234445566677778888899aaaabbbbccccddeeeff111223344445666777788889999aabbbbccddddeeeefff1112233334445566677788889999aaabbbcccddddf333445566777799aaabccddfff12234567799bcddeef122445566778899aaabccddeff12234456699aaccddf1224455678899bbccddeef12233445689bbddf12244556678899aaabbccddeef1112233445577889aaacceef1123345667aaaaabbeef122456789aabcdef122667788aaddeff122556699abeef1346688bbccdef123457899abccddf122446799bcddf1112244557789bbddf1224455778999aabcddeef123557788aaddf133557799ccdef12244667aaabbccddeef1224556899accdef11233668899bbcceef1236678aaccfff1234477899abcddf1236699aabcddf134668899bbddf122334556668899aaccddf122344567889cccccddeff112335599bbbcccdeeef1223344567799bbddf122335599aaddeef1223344667799bceef12233456688aacddef11233446788aabceeeff33333445566889aabbbeef122446699bbddeef1335577899abbcceef13455779addf33334557899aabbbcddeef123456688aabbccddf12234567788abcddefff344556699ccf12334668899aaddeef122445599ccdef122446688aaccdef12244889af1337899bbcdddeef1112233445688f14477eff134557789bbddeef12233345566778999bbddf3446699bbcceef122556688abddf123455678aabbddf123445567889aabbcf122667889aaccdef12233558899bbddfff111334455667accdef12233446688aacdf144779abbbcccf11112224444557788abcdeef12255678899bbeef1336688aacdf13666666677778899aabbcceef11233445566778899aabbddddeefff12223445556778899bbccddeef11122333345668899aabbccddeef111223333445566778889aabbcdddeff1223344556677889aabccdeeff333333344445556667778899999aaaabbbbccccdddeeefff111112223334445556666778888999aaaaabbbbbccccdddeeeefff1112222333344445556667777888999aaabbbbcccdddeeefff11111222233334444555666677777888899999aaabbbccccdddf11112223333444455556677889999aaabbbccccdddeeefff11112222233344445555566667778888999aaaabbccccddeeeefff11111222234444555566667777888899999aaabbbbbccccddddeeeffff33334445566778899aabbcccdddeefff111223344557788bccdf12234555666778899abbbccccddeefff11233444555667777889999aaabbbccccddeff111223334445555666677889999bbccccddddeeeefff111222333366677bbcdf14478abddf1112233335567889aabccf123667899aabbcceefff1223445668899ddeff133667799bbddf12244557789bbcceef111234456778899aaccddf12345569abbddf12555557788bbccf133446688aabbcceef12244446699bbccddf1234488bbccdeeef1446677aabbddf11233567788aacceef1234455667799ccdef12244667889ccddf1445566778899aabcddeef144557788abcceef333334455678899aacceef133446689bbcdddeef1234566779abbccdef13355557799aabbeef13355667789cceef133456699bbcceef3333344557789bbcceef1334488bbf123446778aaccf133567799aabcddeef11123334466778899aabbddeef1445577aaccddf1334777778899aabbbccdeef122335566778899aaccddeef12344556667778999aaddf11133445566778899aabbccddfff122334466778899aabbccddeff122234556778899aabbcceefff111222333445566778899aabcddeefff333334444556677888999aaabbbccdddeeff111222333444455556666778899aaabbbcccceeeff111223334444555667778889999aabbccddeefff33333445567888899aaccddeef12233557899abbceef13344667789aabbcceef112334556699999bbeef11133557799bbddeff15577aaccddf13344557799ccdef133556788abcdf3335567aaaaabbcccddeff133445599bbcceef13455667788aabcddeef12233667788aabbccf33345557799ccddeef1337799aaccf133668899ccddeef12377abeef169aacceef122346777abccf1446689bbcceef333445566678899aabbbbccdddeeff12233334455556777788899aabbbbccdddeeefff12233556677788899aabeeeeeeffffff111112222223333444556666777888899aaaabbcccddeeff111222233334455666677888999aabbccccddeeeff122223333445556777aaaaaaabbbbbbccccdddddeeefff1112333445566888999aabbbcccddeefff11122333444556777888899aabbcccdeefff33333444444555555666677777888889999aaaaabbbbbddeeeef11233445577aaaaabbbcccccddddeeeeffff111122222333344455555666667778888899cccdddeeefff1122233444556667777888999aabbbbccccddeeeff11122223344445566778888999aaabbccccdddeeefff1112223334447777777788889999aaabbbccccdddeeeefff11111222233344444555666777788aaaabbcccdddeeeff111222233334444455555666677889999aaabbbccccdddddeeeeffff111122233334455566999999aaaaabbbbccdddddeeeeeeffff111222233333344445555666666777777888889999999aaaabbbbbcccccddeeeefff111122222333344445556667788889999aaaabbccccddeeeefff111112222333344445556666777888899999aaaadddeef14445667899bbeef1336688aaddeef13378aacceef14466bbddf3447799cceef14488aaccf13355778899aacceefff169aaeef12233669accf1336788aacceef1224456779abbddf37789aaeef122345688ddf145699aabbbddf133456677889abbccf344667788abccddf1234569aaccddf12345779acceef34455667899aaccddf12344667799bbddfff3679abbeef144668888aaddf3445577aacceef15677abddf333456677999aaabcddeeeef11122344566678899aaccddeefff12233455888889999aaaabbbccccddddeeeeefff111222233334444555566667777888899aaabbbbbccccddeeeef12233334445667778999cccccccddddeefff11122333344555566777788999999aaabbbccccccddddddeeeffff1111122222233344445555566667778888bbbbcccdddeeeeefffff112222233333344444455555566667777888899aaaabbbccccdddeeeefff111223447888899abbbccdeeefff1112223334445556666778888aaabccddeef344455566778899aabbccddeef1222333445566777788aabbccddeef333333444555566677788999aaabbccddeeeff17aaaaaaaabbbbbbbcccccdddddeeeeeefffff1111111122222333334444444aaaaaaaabbbbbcccccddddddeeeefffff111222223334444445888889999aaaabbbbbbccccccdddeeeeefffff111112222223333334444455555666666777888999cccddeefff1112233444455667778889999aabbbbdddeeefff111223344556999999aaaaaaabbbbbccccccdddddeeeeeffff111112222233333444555666677777888889999aaaabbbbccccddddeeeffff33333344444455555566666777788889999aaaabbbbccccddddddeeeefff11111112222334455667aaaaaabbbbbbccccccdddddeeeeeffff11112222333333444455566667777888889999aaaaabbbbcccdddeeeeeff3333333444444555555566666667777777788888999999aaaaabbbbbbbcccccccddddddeeeefffff1111444445555566666777778888899999aaaaaabbbbbcccccddddeeeeefff3333344445555666777778888889999aaaabbbeeeeffff111112222233333444555666677788888899999aaaabbccccdddeeefff111222555555666667788889999aaaaabbbbbcccccdddddeeeffff114444445555566667788aabbcccccdddddeeeeeefffff3333334444555556666777778888889999cccccdddddeeeeffffff111112222233333444777778888889999aaaaaabbbbbbccccccddddeeeffff111122225555555566667777788889999aaaabbccddddeeeefff1222233334445555888888999aaaaabbbbbcccccddddddeeefff1111444444555556666777778888899aaaddddddeeeeeeffffff111112222233333444455555888888999aaaaabbbbccccffff1111112222225555556666778888bbbbbccccdddddeeeeefffff111112222233336666777888bccccddeef1223358888899999aaabbbeeeeefffff111112223333666666677888899999aaaadddddddeeeeeffff3333347777888899999aaaaadddeeeffff333344458889999aaabbbbeeeeff33334444555588899addddeeeeff333333447777788899cccccddddeff';
function qcfLignesDuVerset(s, v) {
  for (var i = 0; i < s - 1; i++) v += +QCF_NB_VERSETS[i];
  return [parseInt(QCF_LIGNES_VERSETS[2 * v - 2], 16), parseInt(QCF_LIGNES_VERSETS[2 * v - 1], 16)];
}
function qcfPageDuVerset(s, v) {
  for (var i = QCF_DEBUT_PAGES.length; i > 0; i--) {
    var d = QCF_DEBUT_PAGES[i - 1].split(':');
    if (+d[0] < s || (+d[0] === s && +d[1] <= v)) return i;
  }
}
function qcfSourceAvecPage(source) {
  var t = source.replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ').trim();
  if (!/^(le\s+)?(coran|sourate|s\.)/i.test(t) || /\bp(age|\.)\s*\d/i.test(t)) return source;
  // « 6, 162-163 », « 2:255 » ou « … verset 64 »
  var m = t.match(/^(.*?)[\s,(:]*\b(?:versets?|v\.)\s*(\d{1,3})(?:\s*(?:-|–|à|et|,)\s*(\d{1,3}))?/i)
       || t.match(/^(.*?\S)\s*[,:]\s*(\d{1,3})(?:\s*(?:-|–|à|et)\s*(\d{1,3}))?\s*\)?\.?$/i);
  if (!m) m = [t, t];   // sourate entière
  var avant = m[1].replace(/^(le\s+)?coran\b[\s,:]*/i, '').replace(/^(sourate|s\.)\s*(n°)?\s*/i, '');
  var n = avant.match(/\d{1,3}/), s = n ? +n[0] : qcfNumeroSourate(avant), v1 = +(m[2] || 1), v2 = +(m[3] || m[2] || QCF_NB_VERSETS[s - 1]);
  // Sourate inconnue, verset qui n'existe pas : la source reste telle quelle
  if (!s || s > 114 || !v1 || v2 < v1 || v2 > +QCF_NB_VERSETS[s - 1]) return source;
  var p1 = qcfPageDuVerset(s, v1), p2 = qcfPageDuVerset(s, v2);
  var l1 = qcfLignesDuVerset(s, v1)[0], l2 = qcfLignesDuVerset(s, v2)[1];
  source = source.replace(/[\s.]+$/, '') + ', p.\u00a0' + p1;
  if (!m[2]) return source + (p2 > p1 ? '-' + p2 : '');   // sourate entière : les pages seules
  return source + ', l.\u00a0' + l1 + (p2 > p1 ? ' à p.\u00a0' + p2 + ', l.\u00a0' + l2 : l2 > l1 ? '-' + l2 : '');
}
function qcfPagesSources(html) {
  return String(html)
    .replace(/(<(span|div|cite)(?: class="(?:source-marge|source-discrete|enonce-source)")?>)((?:(?!<\/?\2\b)[\s\S]){4,160}?)(<\/\2>)/g, function(m, debut, balise, source, fin) {
      return balise !== 'cite' && debut.indexOf('class') === -1 ? m : debut + qcfSourceAvecPage(source) + fin;
    })
    .replace(/\[([^\[\]<>{}]{4,120})\]/g, function(m, source) { return '[' + qcfSourceAvecPage(source) + ']'; });
}

// Extrait du Coran suivi d'un paragraphe entre guillemets : petit titre « Traduction » entre les deux
function qcfTraductions(html) {
  function sansSources(h) { return h.replace(/<(span|cite|sup)[^>]*>[^<]*<\/\1>/g, '').replace(/<[^>]+>/g, '').trim(); }
  function estExtrait(h) { return /^(\{(?!hafs|v1-)[^{}]*\d[^{}]*\}[\s.]*)+$/.test(sansSources(h)); }
  function estTraduction(h) { h = sansSources(h); return /^[«"“]/.test(h) && /[»"”]\s*[.,;]?$/.test(h) && /[A-Za-zÀ-ÿ]/.test(h); }
  function titre(b) { return '<' + b + ' class="qcf-traduction"><span>Traduction</span></' + b + '>'; }
  var avant = false, fin = 0;   // fin du dernier extrait : rien d'autre que des balises jusqu'à la citation
  return html.replace(/<p(?=[\s>])[^>]*>([\s\S]*?)<\/p>/g, function(p, dedans, i) {
    if (p.indexOf('<p class="bil-l">') === 0) { avant = false; return p; }   // face à face : la traduction est déjà en face
    var suit = avant && !/[^\s]/.test(html.slice(fin, i).replace(/<\/?div[^>]*>/g, ''));
    avant = estExtrait(dedans); fin = i + p.length;
    if (suit && estTraduction(dedans)) return titre('div') + p;
    // Blog : l'extrait et sa traduction, sans ligne vide entre eux, sont dans le même paragraphe
    var k = dedans.indexOf('<br>');
    if (k > 0 && estExtrait(dedans.slice(0, k)) && estTraduction(dedans.slice(k + 4))) return p.replace('<br>', titre('span'));
    return p;
  });
}

// Appels dans le texte, puis « 2. … » au début d'une ligne plus bas :
//   ^2  → commentaire, dans le corps du texte : titre « Commentaire », première phrase en gras italique
//   ^^2 → note de bas de page, plus petite, sous un filet
// Une ligne numérotée sans appel avant elle reste une simple ligne ; un appel sans ligne s'écrit en exposant.
// Même numéro pour les deux : la note de bas de page s'écrit « ^^2. … ».
var QCF_NOTE_RE = /^\s*(?:(\^\^?)(\d{1,3})\s*[.)]?|(\d{1,3})\s*[.)])\s+(?=\S)/;
function qcfNotes(html) {
  html = String(html);
  if (!/\^\d/.test(html)) return html;
  var JETONS = /<(style|script)[\s\S]*?<\/\1>|<[^>]*>|(\^\^?)(\d{1,3})(?!\d)/g;
  var reperes = [];   // appels et lignes numérotées, dans l'ordre du texte
  html.replace(JETONS, function(m, b, signe, n, i) {
    if (n && !/(<p(\s[^>]*)?>|<br>|\n)\s*$/.test(html.slice(Math.max(0, i - 200), i))) reperes.push({ n: n, i: i, appel: signe });
    return m;
  });
  function entier(h) { return ['em', 'strong', 'span', 'cite', 'sup'].every(function(b) { return h.split('<' + b).length === h.split('</' + b + '>').length; }); }
  function lignes(dedans) {   // plusieurs lignes dans un même paragraphe (blog)
    var l = dedans.split(/(?:<br>|\n)(?=\s*(?:\^\^?\d{1,3}|\d{1,3}\s*[.)])\s?)/);
    return l.every(entier) ? l : [dedans];
  }
  function premierePhrase(h) {   // en gras italique, s'il y a une suite
    var re = /[.?!…]+(?=\s+\S)/g, x;
    while ((x = re.exec(h))) {
      var k = x.index + x[0].length;
      if (entier(h.slice(0, k)) && h.lastIndexOf('<', k) <= h.lastIndexOf('>', k)) return '<strong class="com-phrase"><em>' + h.slice(0, k) + '</em></strong>' + h.slice(k);
    }
    return h;
  }
  var P = /<p((?:\s[^>]*)?)>([\s\S]*?)<\/p>/g;
  html.replace(P, function(m, a, dedans, i) {
    lignes(dedans).forEach(function(l, k) { var x = l.match(QCF_NOTE_RE); if (x) reperes.push({ n: x[2] || x[3], signe: x[1], i: i + k / 1000 + .5, cle: i + ':' + k }); });
    return m;
  });
  reperes.sort(function(a, b) { return a.i - b.i; });
  var notes = {}, attente = {}, derniere = {};   // appels qui attendent leur ligne ; dernière ligne retenue, par numéro
  reperes.forEach(function(r) {
    var t = attente[r.n] = attente[r.n] || [], d = derniere[r.n];
    if (r.appel) { if (t.indexOf(r.appel) === -1) t.push(r.appel); return; }
    var signe = r.signe === '^^' && t.indexOf('^^') !== -1 ? '^^' : t.indexOf('^') !== -1 ? '^' : t[0];
    if (signe) t.splice(t.indexOf(signe), 1);
    else if (d) { signe = notes[d].signe; delete notes[d]; }   // liste numérotée entre l'appel et sa note : la dernière ligne compte
    else return;
    notes[r.cle] = { n: r.n, signe: signe }; derniere[r.n] = r.cle;
  });
  function cle(signe, n) { return (signe === '^' ? 'c' : 'n') + n; }
  var fin = -1, avant = '';   // fin et genre du dernier paragraphe numéroté : titre ou filet seulement au-dessus du premier
  html = html.replace(P, function(m, attr, dedans, i) {
    var l = lignes(dedans);
    if (!l.some(function(x, k) { return notes[i + ':' + k]; })) return m;
    if (fin < 0 || /\S/.test(html.slice(fin, i).replace(/<\/?div[^>]*>/g, ''))) avant = '';
    fin = i + m.length;
    return l.map(function(x, k) {
      var r = notes[i + ':' + k], suite = r && avant === r.signe; avant = r ? r.signe : '';
      if (!r) return '<p' + attr + '>' + x + '</p>';
      var data = ' data-note="' + cle(r.signe, r.n) + '"', t = x.replace(QCF_NOTE_RE, '');
      if (r.signe === '^') return (suite ? '' : '<div class="qcf-traduction titre-commentaire"><span>Commentaire</span></div>')
        + '<p class="note-com"' + data + '><span class="note-num">' + r.n + '.</span> ' + premierePhrase(t) + '</p>';
      return '<p class="note-pied' + (suite ? '' : ' note-premiere') + '"' + data + '><span class="note-corps"><span class="note-num">' + r.n + '</span>' + t + '</span></p>';
    }).join('');
  });
  return html.replace(JETONS, function(m, b, signe, n) { return n ? '<sup class="note-appel' + (signe === '^^' ? ' appel-pied' : '') + '" data-note="' + cle(signe, n) + '">' + n + '</sup>' : m; });
}
// Un clic sur le petit chiffre mène au commentaire ou à la note ; un clic sur son numéro ramène au texte
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', function(e) {
  var x = e.target.closest && e.target.closest('.note-appel, .note-num'); if (!x) return;
  var appel = x.classList.contains('note-appel'), n = (appel ? x : x.closest('p')).dataset.note;
  var l = [].filter.call(document.querySelectorAll((appel ? 'p' : '.note-appel') + '[data-note="' + n + '"]'), function(y) {
    return x.compareDocumentPosition(y) & (appel ? 4 : 2);   // la note qui suit, ou l'appel qui précède
  });
  var but = appel ? l[0] : l[l.length - 1];
  if (but) but.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Source [ … ] seule (ligne vide après elle) : sous le texte, en italique, à droite.
// Dans un paragraphe, ou collée juste au-dessus : elle garde sa place en marge, le texte à côté
function qcfSourcesSeules(html) {
  var fin = '<p class="source-fin">$1</p>';
  return html.replace(/<p(?:\s[^>]*)?>\s*<span class="source-marge">([^<]*)<\/span>\s*<\/p>(?!\s*<p(?! class="note-pied)[\s>])/g, fin)
    .replace(/<p(?:\s[^>]*)?>\s*<cite>([^<]*)<\/cite>\s*<\/p>/g, fin)   // blog : une ligne vide = un autre paragraphe
    .replace(/<br><cite>([^<]*)<\/cite>\s*<\/p>/g, '</p>' + fin);
}

// Arabe et français face à face : l'arabe, puis dessous une ligne « | français » (les lignes suivantes, sans ligne vide, continuent la même colonne).
// Arabe toujours à gauche, français à droite, un trait vertical entre les deux ; une ligne vide finit le bloc.
function qcfArabeSeul(l) { l = l.replace(/<span class="source-marge">[^<]*<\/span>|<cite>[^<]*<\/cite>|<[^>]+>/g, ''); return !/^\s*\|/.test(l) && /[\u0600-\u06FF]|\{\d/.test(l) && !/[A-Za-zÀ-ÿ]/.test(l.replace(/\{[^{}]*\}/g, '')); }
function qcfBarres(suite, blog) {   // repères internes : \u0001fr devant une ligne « | … », \u0001ar devant l'arabe juste au-dessus
  var t = suite.split(/(<p(?:\s[^>]*)?>|<\/p>\s*|<br>|\n)/), lignes = [];
  for (var i = 0; i < t.length; i += 2) if (t[i].trim()) lignes.push(i);
  lignes.forEach(function(i, k) {
    var m = t[i].match(/^\s*(<span class="source-marge">[^<]*<\/span>)?\s*\|\s*/);
    if (!m) return;
    var j = k;
    // Blog : un <p> par paragraphe (ligne vide), on ne remonte pas au paragraphe d'avant
    while (j > 0 && qcfArabeSeul(t[lignes[j - 1]]) && !(blog && j < k && t.slice(lignes[j - 1], lignes[j]).join('').indexOf('</p>') !== -1)) j--;
    t[i] = '\u0001fr' + (m[1] || '') + t[i].slice(m[0].length);
    if (j < k) t[lignes[j]] = '\u0001ar' + t[lignes[j]];
  });
  return t.join('');
}
function qcfBilingue(html) {
  var DEBUT = /^\s*\u0001(ar|fr)\s*/, SOURCE = /<span class="source-marge">([^<]*)<\/span>/g;
  if (!/(>|\n)\s*\|/.test(html)) return html;
  var blog = html.indexOf('class="paragraphe') === -1;
  html = html.replace(/(?:<p(?:\s[^>]*)?>(?:(?!<\/p>)[\s\S])*<\/p>\s*)+/g, function(suite) {
    suite = qcfBarres(suite, blog);
    if (suite.indexOf('\u0001') === -1) return suite;
    var sortie = '', bloc = null, col = '', sources;
    function colonne(k) {
      return '<div class="bil-' + k + '">' + bloc[k].map(function(l) {
        return '<p class="bil-l">' + l.replace(SOURCE, '').trim() + '</p>';
      }).join('').replace(/<\/p>$/, sources[k] + '</p>') + '</div>';
    }
    function fermer() {
      if (!bloc) return;
      sources = { ar: '', fr: '' };   // source [ … ] : sous sa colonne, pas dans la marge ; en lettres latines : côté français
      bloc.ar.concat(bloc.fr).join('').replace(SOURCE, function(m, s) { sources[bloc.fr.length && /[A-Za-z]/.test(s) || !bloc.ar.length ? 'fr' : 'ar'] += '<span class="bil-source">' + s + '</span>'; return m; });
      sortie += '<div class="bil">' + colonne('ar') + colonne('fr') + '</div>'; bloc = null;
    }
    suite.replace(/<p((?:\s[^>]*)?)>([\s\S]*?)<\/p>\s*/g, function(p, attr, dedans) {
      if (blog && dedans.indexOf('\u0001') === -1) fermer();   // blog : un nouveau <p> = une ligne vide = fin du bloc
      if (/note-com|note-pied|source-fin/.test(attr)) { fermer(); sortie += p; return p; }
      dedans = dedans.replace(/(<span class="source-marge">[^<]*<\/span>)(\s*\u0001(?:ar|fr))/g, '$2$1');
      var lignes = dedans.split(/(?:<br>|\n)/);
      if (!bloc && !lignes.some(function(l) { return DEBUT.test(l); })) { sortie += p; return p; }
      var avant = [];
      lignes.forEach(function(l) {
        var m = l.match(DEBUT);
        if (!m && !bloc) { avant.push(l); return; }
        if (avant.length) { sortie += '<p' + attr + '>' + avant.join('<br>') + '</p>'; avant = []; }
        if (m) {
          var k = m[1];
          if (bloc && (k === 'ar' ? bloc.ar.length && bloc.fr.length : col !== 'fr' && bloc.fr.length)) fermer();   // paire suivante sans ligne vide
          bloc = bloc || { ar: [], fr: [] }; col = k; l = l.slice(m[0].length);
        }
        if (l.trim()) bloc[col].push(l);
      });
      return p;
    });
    fermer();
    return sortie;
  });
  // Ligne vide entre l'arabe et son français : une seule paire quand même
  html = html.replace(/<div class="bil-fr"><\/div><\/div>(?:\s*<\/div>\s*<div class="paragraphe">)?\s*<div class="bil"><div class="bil-ar"><\/div>/g, '');
  html = html.replace(/<p(?:\s[^>]*)?>((?:(?!<\/p>)[\s\S])*)<\/p>\s*<\/div>\s*<div class="paragraphe">\s*<div class="bil"><div class="bil-ar"><\/div>/g, function(m, l) {
    return qcfArabeSeul(l) ? '<div class="bil"><div class="bil-ar"><p class="bil-l">' + l + '</p></div>' : m;
  });
  // Commentaires après un face à face : sans le titre « Commentaire »
  var premier = html.indexOf('<div class="bil">');
  if (premier !== -1) html = html.slice(0, premier) + html.slice(premier).replace(/<div class="qcf-traduction titre-commentaire">.*?<\/div>/g, '');
  return html.replace(/<div class="paragraphe lettrine">(?=\s*<div class="bil">)/g, '<div class="paragraphe">');
}

function qcfConvertir(html) {
  if (!html) return html;
  html = qcfNotes(html);
  html = qcfBilingue(qcfSourcesSeules(qcfPagesSources(html)));
  if (html.indexOf('{') === -1) return html;
  html = qcfTraductions(html);
  html = String(html).replace(QCF_CORRIGE_RE, function(m, code) {
    var h = qcfConvertir('{' + code + '}');
    return h.indexOf('<span') === 0 ? qcfCorriger(h) : m;
  });
  html = html.replace(QCF_SIMPLE_RE, qcfSimple).replace(QCF4_PAGE_RE, function(m, n, a, b) { return qcfPage(m, n, a, b); }).replace(QCF4_CADRE_RE, function(m, s, a, b) { return qcfCadre(m, s, a, b); }).replace(QCF4_VERSET_RE, qcfVerset);
  return String(html).replace(QCF_RE, function(m, cle, txt) {
    return '<span class="qcf' + (cle === 'hafs' ? ' qcf-hafs' : '') + '" style="font-family:' + qcfFamille(cle) + ' !important">' + txt + '</span>';
  });
}

// Règles @font-face pour les pages présentes dans le HTML
function qcfCss(html) {
  var locales = ' ' + QCF_PAGES_LOCALES + ' ', vues = {}, css = '';
  // Sans ، ؛ ؟ : cette police les dessine en ronds noirs, la police suivante les écrit
  css += "@font-face{font-family:'kwh-hafs';src:url('/fonts/qcf/hafs.woff2') format('woff2');font-display:block;unicode-range:U+0-60B,U+60D-61A,U+61C-61E,U+620-10FFFF}";
  css += "@font-face{font-family:'kwh-uthman';src:url('/fonts/qcf/uthman.woff2') format('woff2');font-display:block}";
  String(html || '').replace(/\{(v1-\d{1,3}|\d{1,3}):/g, function(m, cle) { vues[cle] = 1; return m; });
  String(html || '').replace(/font-family:'q([12])-(\d{1,3})'/g, function(m, v, n) { vues[(v === '1' ? 'v1-' : '') + n] = 1; return m; });
  String(html || '').replace(/\{p(\d{1,3}):/g, function(m, n) { vues['q4-' + qcf4Police(parseInt(n, 10))] = 1; return m; });
  String(html || '').replace(/font-family:'(q4-\d\d)'/g, function(m, f) { vues[f] = 1; return m; });
  Object.keys(vues).forEach(function(cle) {
    if (cle.indexOf('q4-') === 0) {
      css += "@font-face{font-family:'" + cle + "';src:url('" + QCF4_DEPOT + 'QCF4_Hafs_' + cle.slice(3) + "_W.woff2') format('woff2');font-display:block}";
      return;
    }
    var v1 = cle.indexOf('v1-') === 0, n = parseInt(v1 ? cle.slice(3) : cle, 10);
    var nom = (v1 ? 'q1-' : 'q2-') + n, n3 = ('00' + n).slice(-3);
    if (locales.indexOf(' ' + cle + ' ') !== -1)
      css += "@font-face{font-family:'" + nom + "';src:url('/fonts/qcf/" + nom + ".woff2') format('woff2');font-display:block}";
    css += "@font-face{font-family:'" + nom + "w';src:url('" + QCF_DEPOT + (v1 ? 'mushaf/QCF_P' + n3 + '.TTF' : 'mushaf-v2/QCF2' + n3 + '.ttf') + "') format('truetype');font-display:block}";
  });
  return css;
}

// Ajoute dans un document les polices nécessaires (sans doublon) et les styles
function qcfInjecter(doc, html) {
  var st = doc.getElementById('qcf-polices');
  if (!st) {
    st = doc.createElement('style'); st.id = 'qcf-polices';
    st.textContent = QCF_STYLE;
    (doc.head || doc.documentElement).appendChild(st);
  }
  var deja = st.textContent;
  qcfCss(html).split('}').forEach(function(r) {
    if (r && deja.indexOf(r + '}') === -1) { st.textContent += r + '}'; deja += r + '}'; }
  });
}

// Cadre sur plusieurs pages du Mushaf → un cadre par page, même taille de lettres partout (data-bas = légende de chaque page).
// Écran (qcfSuivreCadres) et impression (qcfPreparerImpression) ; le livret garde un seul cadre.
function qcfSeparerPages(doc) {
  doc.querySelectorAll('.qcf-page:not(.qcf-divise)').forEach(function(cadre) {
    if (!cadre.querySelector('[data-bas]')) return;
    var feuille = null, num = cadre.querySelector('.qcfp-num');
    function legende(texte) { var n = doc.createElement('span'); n.className = 'qcfp-num'; n.textContent = texte; return n; }
    var bas = '';
    [].slice.call(cadre.querySelectorAll('.qcfp-l')).forEach(function(l) {
      if (l.hasAttribute('data-bas')) {
        if (feuille) feuille.appendChild(legende(bas));
        bas = l.getAttribute('data-bas');
        feuille = doc.createElement('span'); feuille.className = 'qcfp-feuille' + (l.hasAttribute('data-plein') ? ' qcfp-entiere' : '');
        cadre.insertBefore(feuille, num);
      }
      feuille.appendChild(l);
    });
    feuille.appendChild(legende(bas));
    cadre.classList.add('qcf-divise');
  });
}

// Impression d'un texte (polices chargées) : un cadre par page du Mushaf ; une page entière prend une feuille à elle seule
// et la remplit : lettres à la largeur de la feuille, lignes réparties sur la hauteur.
function qcfPreparerImpression(doc) {
  var LARGE = 17.6, HAUT = 26.3, PX = 96 / 2.54;   // A4 moins les marges de impression.js, en cm
  // Largeur naturelle de la plus longue ligne, en « em »
  function largeurEm(bloc) {
    var lignes = bloc.querySelectorAll('.qcfp-l'), repere = doc.createElement('span'), em = 0;
    bloc.style.cssText = 'display:inline-block;width:max-content;font-size:20px';
    repere.style.cssText = 'display:block;width:20px;height:0';
    bloc.appendChild(repere);
    lignes.forEach(function(l) { l.style.display = 'table'; em = Math.max(em, l.getBoundingClientRect().width / repere.getBoundingClientRect().width); l.style.display = ''; });
    repere.remove();
    bloc.style.cssText = '';
    return em;
  }
  qcfSeparerPages(doc);
  doc.querySelectorAll('.qcf-page').forEach(function(cadre) {
    var zoom = 1, colonnes = 0, espace = 0;
    for (var e = cadre; e; e = e.parentElement) {
      var st = doc.defaultView.getComputedStyle(e);
      if (st.columnCount !== 'auto') { colonnes = +st.columnCount; espace = parseFloat(st.columnGap) || 16; }
      zoom *= parseFloat(st.zoom) || 1;
    }
    var page = LARGE * PX / zoom;
    if (cadre.classList.contains('qcf-divise')) cadre.classList.add('qcf-feuilles');
    if (colonnes > 1) {   // texte en colonnes : cadres à la largeur de la colonne, pas de feuille entière
      if (cadre.classList.contains('qcf-page-simple')) return;
      cadre.classList.add('qcf-colonne');
      cadre.style.fontSize = Math.min(16, ((page - espace * (colonnes - 1)) / colonnes - 32) / largeurEm(cadre)).toFixed(2) + 'px';
      return;
    }
    cadre.querySelectorAll('.qcfp-entiere').forEach(function(f) {
      var lignes = f.querySelectorAll('.qcfp-l'), haut = HAUT * PX / zoom;
      // La source reste au-dessus de son cadre, sur la même feuille
      var bloc = cadre.closest('.qcf-page-large') || cadre, source = bloc.previousElementSibling;
      if (f === cadre.firstElementChild && source && source.classList.contains('qcf-source')) {
        source.classList.add('qcf-source-feuille'); haut -= 44;   // sa hauteur dans QCF_STYLE
        // Cadre en tête du texte : les marges du haut ne doivent pas passer sur la nouvelle feuille
        for (var h = source; h && !h.classList.contains('page'); h = h.parentElement) {
          if (h !== source) h.style.setProperty('margin-top', '0', 'important');
          if (h.previousElementSibling) break;
        }
      }
      // Rien après ce cadre que la ligne « Auteur… » : elle tient sous le cadre, pas seule sur une feuille de plus
      var pied = [].filter.call(doc.querySelectorAll('.pied-page'), function(p) { return f.compareDocumentPosition(p) & 4; })[0];
      if (pied && !f.nextElementSibling.matches('.qcfp-feuille')) {
        var reste = doc.createRange(); reste.setStartAfter(cadre); reste.setEndBefore(pied);
        if (!reste.toString().trim() && !reste.cloneContents().querySelector('img, svg, canvas, table')) haut -= 90 / zoom;
      }
      f.classList.add('qcfp-pleine');
      var em = largeurEm(f), ligne = (haut - 50) / lignes.length;
      f.style.cssText = 'font-size:' + Math.min((page - 40) / em, ligne / 2.1).toFixed(2) + 'px;height:' + haut.toFixed(1) + 'px';
      lignes.forEach(function(l) { l.style.height = l.style.lineHeight = ligne.toFixed(2) + 'px'; });
    });
  });
}

// À l'écran (page d'un texte, blog) : cadres {cadre:…} et {page:…} réduits pour tenir dans la largeur, lignes du Mushaf entières.
// Ni l'impression ni le livret ne l'appellent : leurs cadres gardent leur taille.
function qcfAjusterCadres() {
  document.querySelectorAll('.qcf-page:not(.qcf-page-simple)').forEach(function(cadre) {
    cadre.style.fontSize = '1px'; cadre.classList.remove('qcf-etroit');
    var bloc = cadre.parentElement;
    while (bloc && /^inline/.test(getComputedStyle(bloc).display)) bloc = bloc.parentElement;
    var st = getComputedStyle(bloc), place = bloc.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
    cadre.style.fontSize = '';
    if (place <= 0 || cadre.offsetWidth <= place) return;
    if (place / cadre.offsetWidth < .75) cadre.classList.add('qcf-etroit');   // téléphone : marges du cadre plus fines
    for (var i = 0; i < 3 && cadre.offsetWidth > place; i++)
      cadre.style.fontSize = (parseFloat(getComputedStyle(cadre).fontSize) * (place - 1) / cadre.offsetWidth).toFixed(2) + 'px';
  });
}
var _qcfAjuste = false;
function qcfSuivreCadres() {   // après l'affichage, à l'arrivée des polices, au changement de largeur
  setTimeout(function() { qcfSeparerPages(document); qcfAjusterCadres(); }, 0);   // le texte n'est pas toujours déjà dans la page
  if (_qcfAjuste) return;
  _qcfAjuste = true;
  document.fonts.addEventListener('loadingdone', qcfAjusterCadres);
  window.addEventListener('resize', qcfAjusterCadres);
  qcfSuivreSouris();
}

// Écran, souris sur un mot aux signes corrigés : le mot en très grand, gris clair, en fondu (.qcf-geant) ; il ne gêne ni la lecture ni les clics
function qcfSuivreSouris() {
  var actuel = null, geant = null, attente = 0;
  function cacher() {
    clearTimeout(attente);
    var g = geant; actuel = geant = null;
    if (g) { g.classList.remove('visible'); setTimeout(function() { g.remove(); }, 800); }
  }
  function montrer(mot) {
    var b = mot.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var k = Math.min(10, .92 * vw / b.width, .92 * vh / b.height), l = b.width * k, h = b.height * k;
    var police = mot.closest('.qcf').cloneNode(false), loupe = mot.querySelector('.qcf-loupe').cloneNode(true);
    loupe.style.fontSize = k + 'em';
    police.appendChild(loupe);
    geant = document.createElement('div');
    geant.className = 'qcf-geant'; geant.setAttribute('aria-hidden', 'true');
    // Sous le mot, sans jamais sortir de l'écran
    geant.style.cssText = 'width:' + l + 'px;height:' + h + 'px;font-size:' + parseFloat(getComputedStyle(mot).fontSize) * b.width / mot.offsetWidth + 'px;left:'
      + Math.max(vw * .04, Math.min(b.left, vw * .96 - l)) + 'px;top:' + Math.max(vh * .04, Math.min(b.top, vh * .96 - h)) + 'px';
    geant.appendChild(police);
    document.body.appendChild(geant);
    geant.offsetWidth;   // état de départ pris en compte, sinon pas de fondu
    geant.classList.add('visible');
  }
  document.addEventListener('pointerover', function(e) {
    var mot = e.pointerType === 'mouse' && e.target.closest ? e.target.closest('.qcf-mot') : null;
    if (mot === actuel) return;
    cacher();
    actuel = mot;
    if (mot) attente = setTimeout(function() { montrer(mot); }, 120);   // la souris qui ne fait que passer n'affiche rien
  });
  document.documentElement.addEventListener('pointerleave', cacher);
  window.addEventListener('scroll', cacher, { passive: true });
}

// Lignes « tab: » → tableau de lecture
function qcfEstLigneTableau(l) { return /^tab\s*:/i.test(String(l).trim()); }
function qcfTableau(lignes) {
  // Chaque ligne « tab: » = un petit tableau à part, collé à celui du dessus : elle garde son nombre
  // de cases et chaque case prend la largeur de son contenu (toute la largeur de la page au total).
  // Une ligne en français juste sous une ligne en arabe du même nombre de cases = sa traduction : même tableau, mêmes colonnes.
  var compter = function(t) {
    t = t.replace(QCF_RE, 'ا').replace(/\{[^{}]*\}/g, 'ا');   // versets {2:32}, pages… = arabe
    return { ar: (t.match(/[؀-ۿﭐ-﻿]/g) || []).length, lat: (t.match(/[A-Za-zÀ-ÿ]/g) || []).length };
  };
  var blocs = [], ar = 0, lat = 0;
  lignes.forEach(function(l) {
    var s = String(l).trim().replace(/^tab\s*:\s*/i, '').replace(/\s*\/\s*$/, '');
    var cases = s.split(/\s*\/\s*/).map(function(c) { return c.replace(/^>\d\s+/, ''); });   // ancien « >2 » ignoré
    var n = compter(s.replace(/<[^>]*>/g, '')), avant = blocs[blocs.length - 1];
    if (n.lat && !n.ar && avant && avant.arabe && !avant.trad && avant.cases.length === cases.length) { avant.trad = cases; return; }
    // Traduction mot à mot : « / » entre les mots, « // » entre les cases ; écrite dans l'ordre de l'arabe, affichée de droite à gauche
    if (n.lat && !n.ar && avant && avant.arabe && !avant.trad) {
      var groupes = s.split(/\s*\/\/\s*/);
      if (groupes.length === avant.cases.length) {
        avant.mots = true;
        avant.trad = groupes.map(function(g) {
          return g.split(/\s*\/\s*/).map(function(x, i, l) { return '<span class="mot-trad">' + (i < l.length - 1 ? '<span class="mot-sep">/</span>&nbsp;' : '') + x + '</span>'; }).join(' ');
        });
        return;
      }
    }
    ar += n.ar; lat += n.lat;
    blocs.push({ cases: cases, arabe: n.ar > 0 && !n.lat });
  });
  var rtl = ar >= lat;
  var rangee = function(cases, classe) {
    return '<tr' + classe + '>' + cases.map(function(c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
  };
  return '<div class="tab-bloc">' + blocs.map(function(b) {
    return '<table class="tab-lecture' + (rtl ? ' tab-rtl' : '') + '">' + rangee(b.cases, '')
      + (b.trad ? rangee(b.trad, ' class="tab-trad' + (b.mots ? ' tab-mots' : '') + '"') : '') + '</table>';
  }).join('') + '</div>';
}

// Styles communs (écran et impression)
var QCF_STYLE =
  '.qcf-verset .qcf{unicode-bidi:bidi-override;direction:rtl;font-size:1.25em}' +
  '.qcf-page{display:table;margin:.8em auto;padding:.7em 1.1em .4em;border:3px double #9a7b3c;direction:rtl;font-size:1.2em;line-height:2.5;-webkit-box-decoration-break:clone;box-decoration-break:clone}' +
  '.qcf-page.qcf-etroit{padding:.5em .6em .3em}' +
  '.qcfp-feuille{display:block}.qcf-page.qcf-divise{border:0;padding:0}.qcf-divise>.qcfp-num{display:none}' +
  '.qcfp-feuille{border:3px double #9a7b3c;padding:.7em 1.1em .4em}.qcfp-feuille+.qcfp-feuille{margin-top:1.1em}.qcf-etroit .qcfp-feuille{padding:.5em .6em .3em}.qcf-page-simple .qcfp-feuille{padding:.5em 1.1em .2em}' +
  '.qcf-page.qcf-feuilles{display:block}.qcf-feuilles .qcfp-feuille{display:table;margin-left:auto;margin-right:auto}.qcf-page-simple.qcf-feuilles .qcfp-feuille{display:block}' +
  '.qcf-feuilles .qcfp-feuille.qcfp-pleine{display:block;box-sizing:border-box;width:100%;margin:0;padding:8px 16px 0;overflow:hidden;break-before:page;break-inside:avoid}.qcf-page:not(.qcf-page-simple) .qcfp-pleine .qcf{font-size:1.45em !important}.qcfp-pleine .qcfp-num{font-size:12px;line-height:20px}.qcf-page.qcf-colonne .qcf{font-size:1.45em !important}.qcf-page.qcf-colonne:not(.qcf-divise),.qcf-colonne .qcfp-feuille.qcfp-feuille{padding:.4em 10px .2em}.qcf-page.qcf-feuilles:has(>.qcfp-pleine),.qcf-page-large:has(.qcfp-pleine){margin-bottom:0}.qcf-page.qcf-feuilles:has(>.qcfp-pleine:first-child),.qcf-page-large:has(.qcfp-pleine:first-child),.qcfp-pleine .qcfp-titre{margin-top:0;margin-bottom:0}.qcf-feuilles .qcfp-pleine~.qcfp-feuille:not(.qcfp-pleine){margin-top:0}' +
  '.qcf-source.qcf-source-feuille{break-before:page;height:44px;margin:0;padding-bottom:5px;align-items:flex-end;font-size:14px;line-height:18px}.qcf-source-feuille+* .qcfp-pleine:first-child,.qcf-source-feuille+.qcf-page>.qcfp-pleine:first-child{break-before:auto !important}' +
  '.qcfp-l{display:block;text-indent:0;text-align:justify;text-align-last:justify;white-space:nowrap}' +
  '.qcfp-l .qcf{unicode-bidi:bidi-override;direction:rtl;word-spacing:.35em}' +
  '.qcfp-l{break-inside:avoid}.qcfp-partielle{text-align:center;text-align-last:center}' +
  '.qcfp-centre{text-align:center;text-align-last:center}' +
  '.qcfp-titre{text-align:center;text-align-last:center;font-family:kwh-hafs,serif !important;font-size:.8em;border:1px solid #9a7b3c;margin:.25em 0;line-height:1.7}' +
  // Largeur 0 puis 100 % : la phrase n'élargit jamais un petit cadre
  '.qcfp-num{display:block;width:0;min-width:100%;direction:ltr;text-align:center;text-indent:0;font-family:"EB Garamond",serif;font-style:italic;font-size:max(.55em,11px);line-height:1.4;color:#7a705f !important}' +
  // flex : la lettrine du paragraphe ne prend pas la première lettre
  '.qcf-source span{color:inherit !important}.qcf-source,.qcf-source span,.qcfp-num{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important}.qcf-source{display:flex;justify-content:center;direction:ltr;text-align:center;text-align-last:center;text-indent:0;margin:.8em 0 -.45em;font-family:"EB Garamond",serif;font-style:italic;font-weight:600;font-size:.92em;line-height:1.35;color:#7a705f !important;break-after:avoid;page-break-after:avoid}' +
  'html.lecture-sombre .qcf-source,html.lecture-sombre .qcfp-num{color:#a89f8c !important}' +
  'p.source-fin.source-fin.source-fin.source-fin{text-align:right !important;text-align-last:right !important;text-indent:0 !important;font-style:italic;font-size:.95em;color:#7a705f;margin:.35em 0 .6em !important;direction:ltr;break-before:avoid;page-break-before:avoid}html.lecture-sombre p.source-fin{color:#a89f8c}' +
  // Commentaires (^2) : appel vert, taille du texte, numéro doré ; notes de bas de page (^^2) : appel doré, filet, un peu plus petites, numéro dans la marge
  'p.note-com.note-com.note-com.note-com{text-indent:0 !important;margin-bottom:.55em !important;direction:ltr}.note-com .note-num{display:inline;margin:0}.com-phrase,.com-phrase em{font-family:kwh-gras-italique,"EB Garamond",Georgia,serif !important;font-weight:700 !important;font-style:italic !important;color:inherit !important}' +
  '.note-appel{font-size:.66em;line-height:0;vertical-align:super;font-style:normal;font-weight:600;color:#2d6a4f !important;padding-left:.08em;text-indent:0;cursor:pointer}.note-appel.appel-pied{color:#9a7b3c !important}' +
  'p.note-pied.note-pied.note-pied.note-pied{text-indent:0 !important;margin-bottom:0 !important;direction:ltr}' +
  '.note-pied+p:not(.note-pied){margin-top:1em !important}' +
  // Vrai gras italique d'EB Garamond (absent des polices chargées par les pages) ; autre nom pour ne pas toucher aux autres italiques
  '@font-face{font-family:kwh-gras-italique;font-style:italic;font-weight:700;src:url(/fonts/eb-garamond-latin-700-italic.woff2) format("woff2");font-display:block}' +
  '.note-corps{display:block;font-size:.9em;line-height:1.42;padding:0 0 .35em 1.7em;text-indent:0}' +
  '.note-num{display:inline-block;width:1.7em;margin-left:-1.7em;font-style:normal;font-weight:600;color:#9a7b3c !important;cursor:pointer}' +
  '.note-premiere .note-corps::before{content:"";display:block;width:7em;border-top:1px solid #c9b88f;margin:1.3em 0 .8em -1.7em}' +
  '.note-appel,.note-num{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important}' +
  'html.lecture-sombre .note-appel{color:#6fbf95 !important}html.lecture-sombre .note-appel.appel-pied{color:#c9a85e !important}html.lecture-sombre .note-num{color:#c9a85e !important}html.lecture-sombre .note-premiere .note-corps::before{border-color:#6d6144}' +
  // Arabe | français face à face : chaque colonne calée contre le trait ; un trait par bloc, coupé entre deux blocs
  '.bil{position:relative;display:grid;grid-template-columns:1fr 1fr;align-items:first baseline;padding:.45em 0;direction:ltr;text-indent:0}' +
  '.bil::before{content:"";position:absolute;left:50%;top:.4em;bottom:.4em;border-left:1px solid #b39a63;-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important}' +
  '.bil-ar{padding-right:.9em;min-width:0}.bil-fr{padding-left:.9em;min-width:0;zoom:.94}' +
  'html body .bil p.bil-l.bil-l.bil-l.bil-l{text-indent:0 !important;margin:0 !important;hyphens:manual;text-align:left !important;text-align-last:left !important}' +
  'html body .bil .bil-ar p.bil-l.bil-l.bil-l.bil-l{direction:rtl;text-align:right !important;text-align-last:right !important;line-height:2.35 !important}' +
  // Arabe des blocs toujours en Janna (police claire, demandée), même dans un texte qui cite le Coran ; les versets {2:32} gardent celle du Mushaf
  '@font-face{font-family:kwh-janna;src:url("/fonts/Janna%20LT%20Bold.ttf") format("truetype");font-display:block}' +
  'html body .bil .bil-ar p.bil-l.bil-l .arabe,html body .bil .bil-ar p.bil-l.bil-l .ar{font-family:kwh-janna,"Janna LT Bold",serif !important;font-weight:normal !important;font-size:1.46em !important;line-height:1 !important}' +
  '.bil-source{display:block;direction:ltr;font-style:italic;font-size:.85em;line-height:1.4;color:#7a705f}' +
  'html body .paragraphe.paragraphe:has(>.bil:last-child){margin-bottom:0 !important}' +
  'html body .bil .bil-fr p.bil-l.bil-l.bil-l.bil-l{line-height:1.38 !important}html body .bil .bil-fr p.bil-l,html body .bil .bil-fr p.bil-l em{font-style:italic !important}html body .bil .bil-fr p.bil-l em{font-family:inherit !important;color:inherit !important}html body .bil .bil-fr p.bil-l strong{font-family:kwh-gras-italique,"EB Garamond",serif !important}html body .bil .bil-fr p.bil-l .arabe,html body .bil .bil-fr p.bil-l .ar,.bil .note-appel{font-style:normal !important}' +
  '.bil+.note-com,.paragraphe:has(>.bil:last-child)+.paragraphe>.note-com:first-child{margin-top:.5em !important}' +
  'html body .bil .bil-ar p.bil-l em{font-style:normal !important}' +
  // colonne:2 et « Imprimer en petit » : face à face dans chaque colonne, plus serré ; un bloc n'est pas coupé entre deux colonnes
  'html body .texte-colonnes .bil{break-inside:avoid !important}.texte-colonnes .bil-ar{padding-right:.6em}.texte-colonnes .bil-fr{padding-left:.6em}' +
  'html body .texte-colonnes .bil .bil-ar p.bil-l.bil-l.bil-l.bil-l{line-height:2.05 !important}html body .texte-colonnes .bil .bil-ar p.bil-l.bil-l .arabe,html body .texte-colonnes .bil .bil-ar p.bil-l.bil-l .ar{font-size:1.3em !important}' +
  'html.lecture-sombre .bil::before{border-color:#6d6144}html.lecture-sombre .bil-source{color:#a89f8c}' +
  // Téléphone : l'arabe au-dessus du français
  '@media screen and (max-width:560px){.bil{display:block;padding:.3em 0 .3em .9em}.bil::before{left:0}.bil-ar,.bil-fr{padding:0}}' +
  // « Traduction » : petites capitales vertes entre deux filets dorés
  '.qcf-traduction{display:flex;align-items:center;justify-content:center;gap:.9em;margin:1.1em 0 .55em;text-indent:0;break-after:avoid;page-break-after:avoid}' +
  '.qcf-traduction::before,.qcf-traduction::after{content:"";width:2.6em;border-top:1px solid #c9b88f}' +
  '.qcf-traduction span{font-family:"Cormorant SC",serif !important;font-weight:600;font-style:normal;font-size:.95em;line-height:1.2;letter-spacing:.16em;margin-right:-.16em;color:#2d6a4f !important}' +
  '.qcf-traduction,.qcf-traduction *{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important}' +
  'html.lecture-sombre .qcf-traduction span{color:#6fbf95 !important}html.lecture-sombre .qcf-traduction::before,html.lecture-sombre .qcf-traduction::after{border-color:#6d6144}' +
  '.qcf{font-size:1.45em;line-height:1.5;font-style:normal;font-weight:normal;-webkit-text-stroke:0;text-shadow:none;direction:rtl;unicode-bidi:isolate}' +
  '.qcf-hafs{font-size:1.25em}' +
  // Calligraphie d'origine, signes corrigés ; marges négatives : la boîte ne change pas la hauteur des lignes
  '.qcf-mot{display:inline-block;position:relative;line-height:2.2768em;margin:-1em 0 -.75em;white-space:nowrap;text-indent:0;text-align:left;text-align-last:left}' +
  // Mot dessiné 10 fois plus grand puis réduit : le navigateur arrondit la ligne d'écriture au pixel, les masques seraient décalés
  '.qcf-place{visibility:hidden}.qcf-loupe{position:absolute;left:0;top:0;font-size:10em;transform:scale(.1);transform-origin:0 0;line-height:2.2768em}' +
  // Au survol, site.css annule tous les « transform » : le mot garde sa taille ; le grand mot est une copie (qcfSuivreSouris)
  '.qcf-loupe:hover{transform:scale(.1) !important}' +
  '.qcf-geant{position:fixed;z-index:9999;pointer-events:none;opacity:0;transform:scale(.94);transition:opacity .7s ease,transform .7s ease !important;mix-blend-mode:multiply}.qcf-geant.visible{opacity:1;transform:none}' +
  '.qcf-geant .qcf{font-size:1em !important;unicode-bidi:bidi-override}.qcf-geant .qcf-loupe{transform:none}.qcf-geant,.qcf-geant *{color:#cfcfcf !important}' +
  'html.lecture-sombre .qcf-geant{mix-blend-mode:screen}html.lecture-sombre .qcf-geant,html.lecture-sombre .qcf-geant *{color:#4a4a4a !important}' +
  '.qcf-trait{display:block}.qcf-signe{position:absolute;display:block;pointer-events:none;-webkit-user-select:none;user-select:none}' +
  // Signes simplifiés
  '.qcf-verset .qcf-simple,.qcfp-l .qcf-simple{unicode-bidi:isolate}' +
  '.qcf-page-large{display:block;container-type:inline-size;margin:.8em 0;direction:rtl;text-indent:0}' +
  '.qcf-page-simple{display:block;margin:0;padding:.5em 1.1em .2em;line-height:1.85}.qcf-page-simple .qcfp-l .qcf{font-size:1em !important;line-height:inherit;word-spacing:0}.qcf-page-simple .qcfp-titre{font-size:.85em}' +
  '.qcf-grand{display:block;container-type:inline-size;margin:.6em 0;direction:rtl;text-indent:0}' +
  '.qcf-grand-c{display:block;padding-top:1px;font-size:4.84cqw}' +
  '.qcf-grand-l{display:block;height:2.75em;line-height:2.75em;padding:0 .3em;border:1px solid #8f8a80;margin-top:-1px;white-space:nowrap;text-align:justify;text-align-last:justify;break-inside:avoid;page-break-inside:avoid;overflow:visible}' +
  '.qcf-grand-l .qcf{font-size:1em !important;line-height:inherit;unicode-bidi:isolate}' +
  '.qcf-grand-centre,.qcf-grand-fin{text-align:center;text-align-last:center}' +
  '.tab-rtl{direction:rtl}' +
  '.tab-bloc{margin:.5em 0 .9em}.tab-lecture{page-break-inside:avoid;break-inside:avoid}' +
  '.tab-lecture{border-collapse:collapse;margin:0;width:100%;table-layout:auto}' +
  '.tab-lecture + .tab-lecture td{border-top:0}' +   // jamais de trait double entre deux rangées

  '.tab-rtl td{white-space:nowrap}.tab-rtl td:has(.qcf-verset),.tab-rtl tr:has(+.tab-mots) td{white-space:normal}' +   // un extrait de verset passe à la ligne si la page est étroite
  // Traduction sous l'arabe : même case, sans trait entre les deux
  '.tab-lecture tr:has(+.tab-trad) td{border-bottom:0;padding-bottom:0}html body .tab-lecture.tab-rtl .tab-trad.tab-trad td{border-top:0;padding:0 .6em .5em;direction:ltr;white-space:normal;font-family:"EB Garamond",Georgia,serif !important;font-size:.95em !important;font-style:italic;font-weight:400 !important;line-height:1.35;text-wrap:balance}' +
  'html body .tab-lecture.tab-rtl .tab-mots.tab-trad td{direction:rtl}.mot-trad{display:inline-block;direction:ltr}.mot-sep{color:#9a7b3c !important;padding:0 .12em}' +
  '.tab-lecture td{border:1px dotted #b8b0a0;text-align:center;vertical-align:middle;padding:.3em .3em;font-family:\'kwh-uthman\',\'Janna LT Bold\',serif !important;font-size:1.7em;line-height:1.6;color:#1a1610}' +
  '.tab-lecture td .qcf{font-size:1.05em;line-height:1.5}' +
  '.tab-lecture:not(.tab-rtl) td{font-family:inherit !important;font-size:1em;line-height:1.4;text-align:left}';
