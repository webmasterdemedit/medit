// ============================================================
// session.js — connexion au site (jeton donné par le script Google, action « connexion »)
// - Ajoute le jeton à chaque appel au script Google.
// - Si le script répond « connexion requise » : textes gardés effacés, puis page connexion.html.
// - Le verrou est dans le script (SITE_VERROUILLE de Code.gs) : tant qu'il n'y est pas, le site reste ouvert.
// Chargé en tête de page par header.html, et directement par les pages sans header.html.
// ============================================================
var KwhSession = (function() {
  var CLE = 'kwh_session', VERROU = 'kwh_verrou';
  var LIBRE = /\/connexion(\.html)?$/.test(location.pathname);
  // Un élève n'a que son espace, et ses textes ouverts dans la fenêtre de l'espace (texte.html dans un cadre)
  var ESPACE = /\/espace(\.html)?$/.test(location.pathname);
  var FEUILLE = /\/texte(\.html)?$/.test(location.pathname) && window.parent !== window;
  // Pages ouvertes à tous : les mêmes que pour l'administrateur, avec les seuls rappels (action publique « rappels », voir data-manager.js)
  var PUBLIQUE = /\/(accueil|texte|thème|thèmes|tag|mots-cles|carnet|offre)(\.html)?$/.test(decodeURIComponent(location.pathname).normalize('NFC'));

  function lire() {
    try {
      var s = JSON.parse(localStorage.getItem(CLE) || 'null');
      return s && s.jeton && s.expire > Date.now() ? s : null;
    } catch (e) { return null; }
  }
  function effacerTextes() {
    try {
      Object.keys(localStorage).forEach(function(k) { if (/^(kwh_donnees_|qiraat_images_|espace_cache)/.test(k)) localStorage.removeItem(k); });
    } catch (e) {}
  }
  // Réponse d'une connexion réussie : { jeton, expire, role, nom, prenom }
  function ouvrir(r) {
    effacerTextes();
    localStorage.setItem(CLE, JSON.stringify({ jeton: r.jeton, expire: r.expire, role: r.role, nom: r.nom, prenom: r.prenom }));
    localStorage.setItem(VERROU, '1');
    localStorage.removeItem('espace_eleve');   // ancien espace élève : gardait le mot de passe
    // Outils de l'enseignant (suivi, courriers, impression pour une classe)
    if (r.role === 'admin') localStorage.setItem('code_classes', r.jeton);
    else { localStorage.removeItem('code_classes'); localStorage.removeItem('suivi_cache_v1'); }
  }
  function fermer() {
    effacerTextes();
    [CLE, 'code_classes', 'espace_eleve', 'suivi_cache_v1'].forEach(function(k) { try { localStorage.removeItem(k); } catch (e) {} });
  }
  function aller(adresse) { document.documentElement.style.visibility = 'hidden'; location.replace(adresse); }
  function versConnexion() {
    aller('/connexion.html?retour=' + encodeURIComponent(location.pathname + location.search + location.hash));
  }
  function refuse() {
    effacerTextes();
    try { localStorage.removeItem(CLE); localStorage.setItem(VERROU, '1'); } catch (e) {}
    if (!LIBRE) versConnexion();
  }
  function deconnecter() { fermer(); location.href = '/connexion.html'; }

  // Tous les appels au script Google passent ici
  var fetchNavigateur = window.fetch.bind(window);
  window.fetch = function(adresse, options) {
    var script = window.CONFIG && CONFIG.SCRIPT_URL;
    if (typeof adresse !== 'string' || !script || adresse.indexOf(script) !== 0) return fetchNavigateur(adresse, options);
    var s = lire();
    if (s && !/[?&](jeton|mdp)=/.test(adresse)) adresse += (adresse.indexOf('?') === -1 ? '?' : '&') + 'jeton=' + encodeURIComponent(s.jeton);
    return fetchNavigateur(adresse, options).then(function(rep) {
      return rep.clone().json().catch(function() { return null; }).then(function(d) {
        if (!d || d.connexion !== true || visiteur || (!s && lire())) return rep;   // connecté entre-temps : ce refus ne compte plus
        refuse();
        return LIBRE ? rep : new Promise(function() {});   // la page va changer : pas de message d'erreur
      });
    });
  };

  // Visiteur : personne n'est connecté, ou un élève lit un rappel partagé (son « Accueil » reste son espace)
  var moi = lire(), eleve = !!moi && moi.role === 'etudiant', feuille = eleve && FEUILLE;
  var visiteur = PUBLIQUE && !feuille && (!moi || (eleve && !/\/accueil(\.html)?$/.test(location.pathname)));

  if (!LIBRE && !visiteur && !moi) {
    var verrouille = false;
    try { verrouille = localStorage.getItem(VERROU) === '1'; } catch (e) {}
    if (verrouille) versConnexion();
    // Première visite : on demande au script si le site est verrouillé (la réponse passe par fetch ci-dessus)
    else document.addEventListener('DOMContentLoaded', function() {
      if (window.CONFIG) fetch(CONFIG.SCRIPT_URL + '?action=etat').catch(function() {});
    });
  }

  if (eleve && !visiteur && !ESPACE && !FEUILLE && !LIBRE) aller('/espace.html');
  if (feuille) {
    document.documentElement.classList.add('feuille-seule');
    // Rien ne sort de la feuille : liens du site sans effet, Échap ferme la fenêtre
    document.addEventListener('click', function(e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (a && a.origin === location.origin && a.getAttribute('href').charAt(0) !== '#') e.preventDefault();
    }, true);
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && parent.fermerTexte) parent.fermerTexte(); });
  }

  return { feuille: feuille, visiteur: visiteur, lire: lire, ouvrir: ouvrir, deconnecter: deconnecter };
})();
