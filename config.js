// ============================================================
// CONFIGURATION CENTRALISÉE
// ============================================================

var CONFIG = {
  // L'URL de ton script Google Apps (À METTRE À JOUR APRÈS DÉPLOIEMENT)
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbyZ3P6ABIC4e8cbOWk6WJIYrSIh_QX4SWO5QlJmfaBbtqT1SyoJoI7mtk7m_JzNHckE/exec',
  
  SITE_NAME: 'Méditations islamiques',
  SITE_URL: 'https://webmasterdemedit.github.io/',

  // Liens pour commander les livrets (Amazon…), par nom de thème.
  // Exemple : 'Mushaf Madaniya': 'https://www.amazon.fr/dp/XXXXXXXX',
  // Sans lien, le bouton propose de feuilleter le livret.
  LIVRETS_COMMANDE: {
  },

  // Livrets publiés ailleurs (hors thèmes du site), montrés sur l'accueil.
  // Exemple : { titre: 'Méthode Madaniyya', sous: 'Lecture du Coran', lien: 'https://…', couleur: '#2d6a4f' },
  LIVRETS_PUBLIES: [
  ],

  // Commande d'un livret imprimé (page livret.html) : prix = base + prix par page, arrondi à x,90 €
  COMMANDE: {
    base: 4, parPage: 0.06, envoi: 5,
    format: '19 × 25 cm, broché, couverture couleur, intérieur noir et blanc',
    email: 'was16e@gmail.com',
    // Identifiant PayPal.me (ex. 'WKhan' pour paypal.me/WKhan) : vide = paiement à la réception
    paypal: '',
    // Points de retrait proposés (on pourra en ajouter)
    retraits: [
      { nom: 'Association Va & Vie', ville: 'Saint-Denis', adresse: '145 rue Gabriel Péri, 93200 Saint-Denis' }
    ]
  }
};
