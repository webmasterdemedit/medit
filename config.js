// ============================================================
// CONFIGURATION CENTRALISÉE
// ============================================================

var CONFIG = {
  // L'URL de ton script Google Apps (À METTRE À JOUR APRÈS DÉPLOIEMENT)
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzCJ5r-ErdUXwEJ34H3l73lsNKtnOJBS5mkN9r6fgF8ZGHXFnL0TJd9mS8atOkAWUqc/exec',
  
  SITE_NAME: 'Méditations islamiques',
  SITE_URL: 'https://qiraat.fr/',

  // Coordonnées du site : courriers, e-mails, commandes, inscriptions (un seul endroit à changer)
  CONTACT: { nom: 'W. Khan', email: 'kitabwahikmah@gmail.com', tel: '06 66 26 20 59' },

  // Tarifs du programme, en euros par mois (offre, inscription, profil de l'élève, courrier d'ouverture de l'espace).
  // classe : élève inscrit, suivi en classe ou en privé ; horsClasse : élève extérieur, non suivi en classe.
  // Aussi écrit en toutes lettres dans header.html (LIEN_OFFRE) et dans la description d'inscription.html.
  TARIFS: { classe: 10, horsClasse: 39 },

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
    // Identifiant PayPal.me (ex. 'WKhan' pour paypal.me/WKhan) : vide = paiement à la réception
    paypal: '',
    // Points de retrait proposés (on pourra en ajouter)
    retraits: [
      { nom: '145 rue Gabriel Péri', ville: '93200 Saint-Denis' }
    ]
  }
};
