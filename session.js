// ============================================================
// session.js — connexion au site (jeton donné par le script Google, action « connexion »)
// - Ajoute le jeton à chaque appel au script Google.
// - Si le script répond « connexion requise » : textes gardés effacés, puis page connexion.html.
// - Le verrou est dans le script (SITE_VERROUILLE de Code.gs) : tant qu'il n'y est pas, le site reste ouvert.
// Chargé en tête de page par header.html, et directement par les pages sans header.html.
// ============================================================
var KwhSession = (function() {
  var CLE = 'kwh_session', VERROU = 'kwh_verrou';
  var LIBRE = /\/(connexion|espace)\.html$/.test(location.pathname);   // pages qui ont leur propre formulaire

  function lire() {
    try {
      var s = JSON.parse(localStorage.getItem(CLE) || 'null');
      return s && s.jeton && s.expire > Date.now() ? s : null;
    } catch (e) { return null; }
  }
  function effacerTextes() {
    try {
      Object.keys(localStorage).forEach(function(k) { if (/^(kwh_donnees_|qiraat_images_)/.test(k)) localStorage.removeItem(k); });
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
  function versConnexion() {
    location.replace('/medit/connexion.html?retour=' + encodeURIComponent(location.pathname + location.search + location.hash));
  }
  function refuse() {
    effacerTextes();
    try { localStorage.removeItem(CLE); localStorage.setItem(VERROU, '1'); } catch (e) {}
    if (!LIBRE) versConnexion();
  }
  function deconnecter() { fermer(); location.href = '/medit/connexion.html'; }

  // Tous les appels au script Google passent ici
  var fetchNavigateur = window.fetch.bind(window);
  window.fetch = function(adresse, options) {
    var script = window.CONFIG && CONFIG.SCRIPT_URL;
    if (typeof adresse !== 'string' || !script || adresse.indexOf(script) !== 0) return fetchNavigateur(adresse, options);
    var s = lire();
    if (s && !/[?&](jeton|mdp)=/.test(adresse)) adresse += (adresse.indexOf('?') === -1 ? '?' : '&') + 'jeton=' + encodeURIComponent(s.jeton);
    return fetchNavigateur(adresse, options).then(function(rep) {
      return rep.clone().json().catch(function() { return null; }).then(function(d) {
        if (!d || d.connexion !== true) return rep;
        refuse();
        return LIBRE ? rep : new Promise(function() {});   // la page va changer : pas de message d'erreur
      });
    });
  };

  if (!LIBRE && !lire()) {
    var verrouille = false;
    try { verrouille = localStorage.getItem(VERROU) === '1'; } catch (e) {}
    if (verrouille) versConnexion();
    // Première visite : on demande au script si le site est verrouillé (la réponse passe par fetch ci-dessus)
    else document.addEventListener('DOMContentLoaded', function() {
      if (window.CONFIG) fetch(CONFIG.SCRIPT_URL + '?action=etat').catch(function() {});
    });
  }

  return { lire: lire, ouvrir: ouvrir, deconnecter: deconnecter };
})();
