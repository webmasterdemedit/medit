// ============================================================
// mail.js — E-MAILS AUX FAMILLES : même en-tête que les PDF (entete.js), signature, bouton qui mène à l'endroit voulu.
// Un seul endroit pour la présentation : Suivi (bouton « E-mails ») et Courriers.
//   m = { titre, sous, paras: [texte…], infos: [[libellé, valeur]…], tetes: [gauche, droite], lignes: [[titre, détail, à droite, lien]…], bouton: { texte, lien } }
// Envoi : Code.gs V16 (action « envoyerEmails », administrateur) ; il cherche lui-même l'adresse de l'élève dans le Sheet.
// Styles écrits dans les balises et images en PNG : les messageries n'acceptent rien d'autre.
// ============================================================
var MAIL = (function() {
  var C = CONFIG.CONTACT, SITE = CONFIG.SITE_URL.replace(/\/$/, '');
  var SERIF = "font-family:'EB Garamond',Garamond,Georgia,'Times New Roman',serif;", CAPS = "font-family:'Cormorant SC',Georgia,'Times New Roman',serif;font-variant:small-caps;";
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  // Adresse d'un cadre de l'espace élève (voir VERS dans espace.html), gardée pendant la connexion
  function lien(voir) { return SITE + '/espace' + (voir ? '?voir=' + voir : ''); }

  function html(m) {
    var td = 'padding:9px 6px;border-bottom:1px solid #e4ded2;vertical-align:top;' + SERIF + 'font-size:16px;line-height:1.35;color:#1a1712;';
    var tableau = function(corps) { return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:2px solid #1a1712;border-bottom:2px solid #1a1712;margin:6px 0 24px">' + corps + '</table>'; };
    var th = 'padding:8px 6px;border-bottom:1px solid #1a1712;' + CAPS + 'font-size:15px;font-weight:600;letter-spacing:.8px;color:#1a1712;';
    var para = function(p) { return '<p style="margin:0 0 14px">' + esc(p).replace(/\n/g, '<br>') + '</p>'; };
    var infos = function(l) { return tableau(l.map(function(i) { return '<tr><td style="' + td + CAPS + 'color:#5a5244;width:34%;padding-right:14px">' + esc(i[0]) + '</td><td style="' + td + (i[1].length < 60 ? 'font-size:18px;font-weight:bold' : '') + '">' + esc(i[1]) + '</td></tr>'; }).join('')); };
    return '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>' + esc(m.titre) + '</title></head>'
      + '<body style="margin:0;padding:0;background:#ffffff">'
      + '<div style="display:none;max-height:0;overflow:hidden">' + esc((m.paras || []).join(' ').slice(0, 140)) + '</div>'
      + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff"><tr><td align="center" style="padding:22px 16px 30px">'
      + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;' + SERIF + 'color:#1a1712">'
      + '<tr><td align="center"><a href="' + SITE + '" style="text-decoration:none"><img src="' + SITE + '/icones/entete-mail.png" width="300" alt="qiraat.fr · Kitab wa Hikmah" style="display:block;border:0;width:300px;max-width:100%;height:auto;' + SERIF + 'font-size:20px;color:#2d6a4f"></a></td></tr>'
      + '<tr><td align="center" style="' + CAPS + 'font-size:27px;line-height:1.25;font-weight:600;letter-spacing:2px;padding:4px 0 2px">' + esc(m.titre) + '</td></tr>'
      + (m.sous ? '<tr><td align="center" style="font-style:italic;font-size:15px;color:#5a5244">' + esc(m.sous) + '</td></tr>' : '')
      + '<tr><td style="padding:16px 0 0"><div style="border-top:1px solid #1a1712;font-size:0;line-height:0">&nbsp;</div></td></tr>'
      + '<tr><td style="padding:14px 0 0;' + SERIF + 'font-size:18px;line-height:1.5">'
      + (m.paras || []).map(function(p) {   // lignes « - Classe : 17 » d'un paragraphe : petit tableau
          var l = p.split('\n'), k = l.findIndex(function(x) { return /^- /.test(x); });
          if (k === -1 || !l.slice(k).every(function(x) { return /^- [^:]{1,45} : /.test(x); })) return para(p);
          return (k ? para(l.slice(0, k).join('\n')) : '') + infos(l.slice(k).map(function(x) { var c = x.indexOf(' : '); return [x.slice(2, c), x.slice(c + 3)]; }));
        }).join('')
      + ((m.infos || []).length ? infos(m.infos) : '')
      + ((m.lignes || []).length ? tableau((m.tetes ? '<tr><th align="left" style="' + th + '">' + esc(m.tetes[0]) + '</th><th align="right" style="' + th + '">' + esc(m.tetes[1] || '') + '</th></tr>' : '') + m.lignes.map(function(l) {
          return '<tr><td style="' + td + '"><b>' + (l[3] ? '<a href="' + esc(l[3]) + '" style="color:#1a1712;text-decoration:underline;text-decoration-color:#9a7b3c">' + esc(l[0]) + '</a>' : esc(l[0])) + '</b>' + (l[1] ? '<br><span style="font-size:14px;font-style:italic;color:#7a705f">' + esc(l[1]) + '</span>' : '') + '</td><td align="right" style="' + td + 'color:#2d6a4f;font-weight:bold;white-space:nowrap">' + esc(l[2] || '') + '</td></tr>';
        }).join('')) : '')
      + '</td></tr>'
      + (m.bouton ? '<tr><td align="center" style="padding:6px 0 26px"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="#2d6a4f" style="border-radius:3px"><a href="' + esc(m.bouton.lien) + '" style="display:inline-block;padding:14px 30px;' + SERIF + 'font-size:18px;font-weight:bold;color:#ffffff;text-decoration:none">' + esc(m.bouton.texte) + '&nbsp;→</a></td></tr></table></td></tr>' : '')
      + '<tr><td style="font-size:18px;line-height:1.5;padding:0 0 16px">Barakallahou fikoum.</td></tr>'
      // Signature
      + '<tr><td style="border-top:1px solid #9a7b3c;padding:14px 0 0"><table role="presentation" cellpadding="0" cellspacing="0"><tr>'
      + '<td style="padding:2px 16px 0 0;vertical-align:top"><img src="' + SITE + '/icones/logo-mail.png" width="54" height="54" alt="" style="display:block;border:0"></td>'
      + '<td style="' + SERIF + 'font-size:15px;line-height:1.5;color:#5a5244"><span style="font-size:19px;font-weight:bold;color:#1a1712">' + esc(C.nom) + '</span><br>'
      + '<span style="' + CAPS + 'letter-spacing:1px;color:#2d6a4f;font-weight:bold">Kitab wa Hikmah</span><br>'
      + '<a href="tel:+33' + C.tel.replace(/\D/g, '').slice(1) + '" style="color:#5a5244;text-decoration:none">' + esc(C.tel) + '</a><br>'
      + '<a href="mailto:' + esc(C.email) + '" style="color:#5a5244;text-decoration:none">' + esc(C.email) + '</a><br>'
      + '<a href="' + SITE + '" style="color:#9a7b3c;font-weight:bold;text-decoration:none">qiraat.fr</a></td></tr></table></td></tr>'
      + '</table></td></tr></table></body></html>';
  }
  // Le même message sans mise en forme (messageries en texte seul, et secours Gmail)
  function texte(m) {
    return (m.paras || []).concat((m.infos || []).length ? [m.infos.map(function(i) { return i[0] + ' : ' + i[1]; }).join('\n')] : [],
      (m.lignes || []).length ? [m.lignes.map(function(l) { return '- ' + l[0] + (l[1] ? ' (' + l[1] + ')' : '') + (l[2] ? ' : ' + l[2] : ''); }).join('\n')] : [],
      m.bouton ? [m.bouton.texte + ' : ' + m.bouton.lien.replace(/^mailto:/, '')] : [],
      ['Barakallahou fikoum.\n' + C.nom + '\nKitab wa Hikmah\n' + C.tel + ' · ' + C.email + '\nqiraat.fr']).join('\n\n');
  }
  function id() { return 'ml_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8); }

  // envois : [{ id, eleve, element, objet, m }] → { resultats: { id: { ok, message } }, de, manque (script pas à jour) }. Par paquets de 8 ;
  // un e-mail déjà parti (même id) n'est jamais renvoyé par le script : on peut réessayer sans risque.
  function envoyer(envois, progres) {
    var res = { resultats: {}, de: '' }, faits = 0;
    function paquet() {
      var l = envois.slice(faits, faits + 8); if (!l.length) return Promise.resolve(res);
      return fetch(CONFIG.SCRIPT_URL + '?action=envoyerEmails&code=' + encodeURIComponent(codeClasses()), { method: 'POST', body: JSON.stringify({ envois: l.map(function(x) {
        return { id: x.id, eleve: x.eleve, element: x.element, objet: x.objet, html: html(x.m), texte: texte(x.m) };
      }) }) }).then(function(r) { return r.json(); }).then(function(d) {
        if (!d || !d.success) { res.manque = !!d && /^Action inconnue/.test(d.message || ''); res.erreur = (d && d.message) || 'le script Google ne répond pas'; return res; }
        d.resultats.forEach(function(r) { res.resultats[r.id] = r; }); res.de = d.de || res.de; res.reste = d.reste;
        faits += l.length; if (progres) progres(Math.min(faits, envois.length));
        return paquet();
      });
    }
    return paquet().catch(function() { res.erreur = 'le script Google ne répond pas'; return res; });
  }
  // À dire après l'envoi si le script n'a pas pu écrire au nom de l'adresse du site (« Envoyer en tant que » pas réglé dans son compte Google)
  function mauvaiseAdresse(res) { return res.de ? '' : ' ⚠ Parti de votre adresse personnelle, pas de ' + C.email + ' : à régler dans Gmail, « Envoyer des e-mails en tant que ».'; }
  // Secours : nouveau message Gmail déjà rempli (sans la mise en page), dans le compte du site s'il est ouvert dans ce navigateur
  function gmail(adresses, objet, corps, cachees) {
    return window.open('https://mail.google.com/mail/?authuser=' + encodeURIComponent(C.email) + '&view=cm&fs=1' + (adresses.length ? (cachees ? '&bcc=' : '&to=') + encodeURIComponent(adresses.join(',')) : '')
      + '&su=' + encodeURIComponent(objet) + '&body=' + encodeURIComponent(corps), '_blank');
  }
  // Courriers : l'e-mail à relire, puis Envoyer. envois : [{ eleve, nom, email, element, objet, m }] ; texteSeul et enClasse : pour le secours Gmail
  function fenetre(envois, objet, texteSeul, enClasse) {
    var l = envois.filter(function(x) { return /@/.test(x.email || ''); }), sans = envois.filter(function(x) { return l.indexOf(x) === -1; }), v = document.createElement('div'), $ = function(s) { return v.querySelector(s); };
    l.forEach(function(x) { x.id = id(); });
    v.className = 'mail-voile';
    v.innerHTML = '<div class="mail-fen" role="dialog" aria-label="E-mail"><div class="ml-apercu-titre">' + (l.length ? 'À : ' + (l.length === 1 ? esc(l[0].nom) + ' (' + esc(l[0].email) + ')' : l.length + ' familles, un e-mail chacune') : 'Aucune adresse e-mail connue')
      + (sans.length && l.length ? ' · sans adresse : ' + esc(sans.map(function(x) { return x.nom; }).join(', ')) : '') + '<br><b>' + esc(objet) + '</b></div><iframe id="mailApercu" title="Aperçu de l\'e-mail" sandbox></iframe>'
      + '<div class="suivi-encart-actions"><span class="ml-etat"></span> <button class="k-btn" data-a="annuler">Annuler</button> <button class="k-btn" data-a="gmail">Ouvrir dans Gmail</button> <button class="k-btn bi-ok" data-a="envoyer"' + (l.length ? '' : ' disabled') + '>' + (l.length > 1 ? 'Envoyer à ' + l.length + ' familles' : 'Envoyer') + '</button></div></div>';
    document.body.appendChild(v);
    if (envois.length) $('iframe').srcdoc = html((l[0] || envois[0]).m); else $('iframe').remove();
    var touche = function(e) { if (e.key === 'Escape') fermer(); }, fermer = function() { v.remove(); document.removeEventListener('keydown', touche); };
    document.addEventListener('keydown', touche);
    v.addEventListener('click', function(e) {
      var a = e.target.getAttribute('data-a'), b = $('[data-a=envoyer]');
      if (a === 'annuler' || e.target === v) return fermer();
      if (a === 'gmail') { gmail(l.map(function(x) { return x.email; }), objet, texteSeul + '\n\nBarakallahou fikoum.\n' + C.nom + ' — Kitab wa Hikmah\n' + C.tel, enClasse); return; }
      if (a !== 'envoyer') return;
      b.disabled = true; $('.ml-etat').textContent = 'Envoi…';
      envoyer(l, function(n) { $('.ml-etat').textContent = 'Envoi… ' + n + ' / ' + l.length; }).then(function(res) {
        var rates = l.filter(function(x) { return !(res.resultats[x.id] || {}).ok; }), n = l.length - rates.length;
        $('.ml-etat').textContent = (n ? n + ' envoyé' + (n > 1 ? 's' : '') + ' ✓ ' + mauvaiseAdresse(res) + ' ' : '') + (rates.length ? 'Non envoyé : ' + (res.manque ? 'le script Google Code.gs V16 n\'est pas installé.' : rates.map(function(x) { return x.nom + ' (' + ((res.resultats[x.id] || {}).message || res.erreur) + ')'; }).join(', ')) : '');
        if (rates.length) { l = rates; b.disabled = false; b.textContent = 'Réessayer'; } else { b.hidden = true; $('[data-a=gmail]').hidden = true; $('[data-a=annuler]').textContent = 'Fermer'; }
      });
    });
  }
  return { fenetre: fenetre, html: html, texte: texte, lien: lien, id: id, envoyer: envoyer, gmail: gmail, mauvaiseAdresse: mauvaiseAdresse };
})();
