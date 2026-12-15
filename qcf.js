// ============================================================
// QCF.JS — mots du Mushaf de Médine (polices QCF, une police par page)
// Syntaxe dans les fichiers texte :
//   {293:ﲌ ﲭ}     mots de la page 293 (police QCF2293, Mushaf V2)
//   {v1-2:ﭑﭒ}     page 2 de l'ancienne version (police QCF_P002, Mushaf V1)
//   {hafs:ـَ}     signe ou texte en police Uthmanic Hafs
//   tab: a / b / c   ligne de tableau de lecture (lignes « tab: » qui se suivent = un tableau ;
//                    chaque ligne est un tableau à part, cases à la largeur de leur contenu)
// Polices : sous-ensembles dans fonts/qcf/ (mots du livret) + police complète en secours
// (dépôt nuqayah/qpc-fonts) pour les mots ajoutés plus tard.
// ============================================================
var QCF_PAGES_LOCALES = 'v1-2 v1-107 v1-564 1 3 4 5 6 7 8 9 10 11 12 13 15 16 17 18 19 20 21 22 23 24 25 26 27 28 32 33 34 36 37 39 40 41 42 43 44 45 47 49 50 51 52 53 54 55 56 57 59 60 61 62 63 65 66 68 72 74 75 79 82 84 85 87 88 89 90 92 93 103 105 106 107 108 112 113 114 119 120 122 124 125 126 129 130 132 133 134 138 139 140 141 142 143 144 150 151 152 153 154 158 159 162 163 165 168 171 172 173 175 176 177 178 183 187 189 190 199 200 203 204 206 208 209 210 214 219 220 221 222 224 225 226 227 229 230 235 236 237 238 239 242 245 246 249 250 257 260 261 263 266 267 268 274 278 283 287 288 289 290 293 295 298 301 303 304 305 307 309 310 312 313 314 315 319 322 325 326 327 333 340 341 342 343 345 348 349 354 355 357 362 365 367 370 371 372 378 379 380 383 386 387 389 394 401 404 413 420 422 424 427 438 440 441 442 446 447 448 449 453 454 455 458 459 461 463 464 465 466 468 473 478 481 483 486 487 488 489 490 492 493 495 503 506 508 513 514 515 516 518 519 520 521 524 525 526 527 529 530 533 535 537 539 542 546 547 548 554 558 560 561 563 564 565 566 567 568 573 574 575 576 577 578 579 581 582 583 584 585 586 587 588 589 590 591 592 593 594 595 596 597 598 599 600 601 602 603 604';
var QCF_DEPOT = 'https://raw.githubusercontent.com/nuqayah/qpc-fonts/8a4f39d563ea69c994416a1692827e38156c548d/';
// Images du livret fournies par le site (si le dossier du thème ne les a pas)
var QCF_IMAGES = {
  'tanwin-normal': '/medit/illustrations/madaniyya/tanwin-normal.png',
  'tanwin-decale': '/medit/illustrations/madaniyya/tanwin-decale.png'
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
function qcfChargerVersets(texte) {
  var p = qcfChargerPages(texte);
  var sourates = {};
  String(texte || '').replace(QCF4_VERSET_RE, function(m, s) { if (!QCF4_VERSETS[s]) sourates[s] = 1; return m; });
  return Promise.all([p].concat(Object.keys(sourates).map(function(s) {
    return fetch('/medit/fonts/qcf4/s/' + s + '.json').then(function(r) { return r.json(); })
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
    return (d ? Promise.resolve(d) : qcfJson('/medit/fonts/qcf4/s/' + c[0] + '.json').then(function(x) { QCF4_VERSETS[c[0]] = x; return x; }))
      .then(function(x) { for (var v = c[1]; v <= c[2]; v++) (x[v] || []).forEach(function(g) { pages[g[0]] = 1; }); })
      .catch(function() {});
  })).then(function() {
    return Promise.all(Object.keys(pages).filter(function(n) { return !QCF4_PAGES[n]; }).map(function(n) {
      return qcfJson('/medit/fonts/qcf4/p/' + n + '.json').then(function(d) { QCF4_PAGES[n] = d; }).catch(function() {});
    }));
  });
}
function qcfLigne(segs, classe) {
  return '<span class="qcfp-l' + (classe ? ' ' + classe : '') + '">' + segs.map(function(g) {
    return '<span class="qcf" style="font-family:\'q4-' + ('0' + g[0]).slice(-2) + '\' !important">' + g[2] + '</span>';
  }).join(' ') + '</span>';
}
function qcfPage(m, n, l1, l2) {
  var d = QCF4_PAGES[n]; if (!d) return m;
  var a = l1 ? +l1 : 1, b = l1 ? +(l2 || l1) : d.length;
  var centre = (+n <= 2);
  var lignes = d.slice(a - 1, b).map(function(l) {
    if (l[0] === 'h') return '<span class="qcfp-l qcfp-titre">سورة ' + l[1] + '</span>';
    return qcfLigne(l[1], l[0] === 'b' || centre ? 'qcfp-centre' : '');
  }).join('');
  return '<span class="qcf-page">' + lignes + '<span class="qcfp-num">' + n + '</span></span>';
}
function qcfCadre(m, so, v1, v2) {
  var x = QCF4_VERSETS[so]; if (!x) return m;
  v1 = +v1; v2 = +(v2 || v1);
  var pages = {};
  for (var v = v1; v <= v2; v++) (x[v] || []).forEach(function(g) { pages[g[0]] = 1; });
  var lignes = [], nums = Object.keys(pages).map(Number).sort(function(a, b) { return a - b; });
  nums.forEach(function(n) {
    (QCF4_PAGES[n] || []).forEach(function(l) {
      if (l[0] !== 'l') return;
      var garde = l[1].filter(function(g) { var k = g[1].split(':'); return k[0] === String(so) && +k[1] >= v1 && +k[1] <= v2; });
      if (garde.length) lignes.push(qcfLigne(garde, garde.length < l[1].length ? 'qcfp-partielle' : ''));
    });
  });
  if (!lignes.length) return m;
  return '<span class="qcf-page">' + lignes.join('') + '<span class="qcfp-num">' + nums.join(' – ') + '</span></span>';
}

function qcfConvertir(html) {
  if (!html || html.indexOf('{') === -1) return html;
  html = String(html).replace(QCF4_PAGE_RE, qcfPage).replace(QCF4_CADRE_RE, qcfCadre).replace(QCF4_VERSET_RE, qcfVerset);
  return String(html).replace(QCF_RE, function(m, cle, txt) {
    return '<span class="qcf' + (cle === 'hafs' ? ' qcf-hafs' : '') + '" style="font-family:' + qcfFamille(cle) + ' !important">' + txt + '</span>';
  });
}

// Règles @font-face pour les pages présentes dans le HTML
function qcfCss(html) {
  var locales = ' ' + QCF_PAGES_LOCALES + ' ', vues = {}, css = '';
  css += "@font-face{font-family:'kwh-hafs';src:url('/medit/fonts/qcf/hafs.woff2') format('woff2');font-display:block}";
  css += "@font-face{font-family:'kwh-uthman';src:url('/medit/fonts/qcf/uthman.woff2') format('woff2');font-display:block}";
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
      css += "@font-face{font-family:'" + nom + "';src:url('/medit/fonts/qcf/" + nom + ".woff2') format('woff2');font-display:block}";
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

// Lignes « tab: » → tableau de lecture
function qcfEstLigneTableau(l) { return /^tab\s*:/i.test(String(l).trim()); }
function qcfTableau(lignes) {
  // Chaque ligne « tab: » = un petit tableau à part, collé à celui du dessus : elle garde son nombre
  // de cases et chaque case prend la largeur de son contenu (toute la largeur de la page au total).
  var tout = lignes.join(' ').replace(/(^|\s)tab\s*:/gi, ' ').replace(QCF_RE, 'ا').replace(/\{[^{}]*\}/g, 'ا');   // versets {2:32}, pages… = arabe
  var nbAr = (tout.match(/[؀-ۿﭐ-﻿]/g) || []).length;
  var nbLat = (tout.match(/[A-Za-zÀ-ÿ]/g) || []).length;
  var rtl = nbAr >= nbLat;
  return '<div class="tab-bloc">' + lignes.map(function(l) {
    var s = String(l).trim().replace(/^tab\s*:\s*/i, '').replace(/\s*\/\s*$/, '');
    var cases = s.split(/\s*\/\s*/).map(function(c) { return c.replace(/^>\d\s+/, ''); });   // ancien « >2 » ignoré
    return '<table class="tab-lecture' + (rtl ? ' tab-rtl' : '') + '"><tr>'
      + cases.map(function(c) { return '<td>' + c + '</td>'; }).join('') + '</tr></table>';
  }).join('') + '</div>';
}

// Styles communs (écran et impression)
var QCF_STYLE =
  '.qcf-verset .qcf{unicode-bidi:bidi-override;direction:rtl;font-size:1.25em}' +
  '.qcf-page{display:table;margin:.8em auto;padding:.7em 1.1em .4em;border:3px double #9a7b3c;direction:rtl;font-size:1.2em;line-height:2.5;-webkit-box-decoration-break:clone;box-decoration-break:clone}' +
  '.qcfp-l{display:block;text-align:justify;text-align-last:justify;white-space:nowrap}' +
  '.qcfp-l .qcf{unicode-bidi:bidi-override;direction:rtl;word-spacing:.35em}' +
  '.qcfp-l{break-inside:avoid}.qcfp-partielle{text-align:center;text-align-last:center}' +
  '.qcfp-centre{text-align:center;text-align-last:center}' +
  '.qcfp-titre{text-align:center;text-align-last:center;font-family:kwh-hafs,serif !important;font-size:.8em;border:1px solid #9a7b3c;margin:.25em 0;line-height:1.7}' +
  '.qcfp-num{display:block;text-align:center;font-family:kwh-hafs,serif;font-size:.55em;line-height:1.4;color:#7a705f}' +
  '.qcf{font-size:1.45em;line-height:1.5;font-style:normal;font-weight:normal;-webkit-text-stroke:0;text-shadow:none;direction:rtl;unicode-bidi:isolate}' +
  '.qcf-hafs{font-size:1.25em}' +
  '.tab-rtl{direction:rtl}' +
  '.tab-bloc{margin:.5em 0 .9em}.tab-lecture{page-break-inside:avoid;break-inside:avoid}' +
  '.tab-lecture{border-collapse:collapse;margin:0;width:100%;table-layout:auto}' +
  '.tab-lecture + .tab-lecture td{border-top:0}' +   // jamais de trait double entre deux rangées

  '.tab-rtl td{white-space:nowrap}' +
  '.tab-lecture td{border:1px dotted #b8b0a0;text-align:center;vertical-align:middle;padding:.3em .3em;font-family:\'kwh-uthman\',\'Janna LT Bold\',serif !important;font-size:1.7em;line-height:1.6;color:#1a1610}' +
  '.tab-lecture td .qcf{font-size:1.05em;line-height:1.5}' +
  '.tab-lecture:not(.tab-rtl) td{font-family:inherit !important;font-size:1em;line-height:1.4;text-align:left}';
