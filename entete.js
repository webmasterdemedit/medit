// EN-TÊTE COMMUN de tous les PDF du site : rosace + qiraat.fr en doré, « Kitab wa Hikmah » en vert, ❦.
// Un seul endroit à changer. Dans une page : <div class="kwh-entete"></div> (rempli tout seul) ;
// dans un document fabriqué par un script : ENTETE_HTML et ENTETE_CSS. La taille se règle par font-size sur .kwh-entete.
// Si le titre de la page est déjà « Kitab wa Hikmah » : <div class="kwh-site"></div> (rosace et adresse seules).
// Nom d'un PDF : la date du jour à la fin, année-mois-jour (demandé) : « Prénom NOM - Relevé de notes - 2027-01-02 »
function nomDate(nom) { var d = new Date(), n = function(x) { return ('0' + x).slice(-2); }; return nom + ' - ' + d.getFullYear() + '-' + n(d.getMonth() + 1) + '-' + n(d.getDate()); }
var ENTETE_SITE = '<img src="/icones/logo.svg" alt="">qiraat.fr';
var ENTETE_HTML = '<div class="kwh-entete"><div class="kwh-site">' + ENTETE_SITE + '</div>Kitab wa Hikmah<div class="kwh-orn">❦</div></div>';
var ENTETE_CSS = '.kwh-entete{font-family:"Cormorant SC",serif;font-weight:700;font-size:17pt;letter-spacing:.235em;line-height:1.25;text-align:center;color:#2d6a4f}'
  + '.kwh-site{font-family:"Cormorant SC",serif;font-weight:700;font-size:11.5pt;line-height:1;letter-spacing:.217em;color:#9a7b3c}.kwh-entete .kwh-site{font-size:.676em}'
  + '.kwh-site img{height:1.6em;width:1.6em;margin-right:.4em;vertical-align:-.48em}'
  + '.kwh-orn{color:#9a7b3c;font-size:.82em;line-height:1.6;letter-spacing:0;font-weight:400}';
document.addEventListener('DOMContentLoaded', function() {
  var vides = document.querySelectorAll('.kwh-entete:empty, .kwh-site:empty');
  if (!vides.length) return;
  document.head.insertAdjacentHTML('afterbegin', '<style>' + ENTETE_CSS + '</style>');
  vides.forEach(function(e) { if (e.classList.contains('kwh-site')) e.innerHTML = ENTETE_SITE; else e.outerHTML = ENTETE_HTML.replace('kwh-entete', e.className); });
});
