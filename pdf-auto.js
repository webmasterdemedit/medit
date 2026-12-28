// ============================================================
// pdf-auto.js — « un PDF par élève, sans aucune question »
// Un site ne peut pas enregistrer un PDF sans la fenêtre d'impression du navigateur : il faut ouvrir Chrome par le
// raccourci « Kitab wa Hikmah PDF » (outils/pdf-auto/, option --kiosk-printing, « Enregistrer au format PDF » déjà choisi).
// Ce raccourci ouvre le site avec ?pdf-auto=1, retenu dans ce Chrome-là seulement (?pdf-auto=0 pour l'annuler).
// Dans un navigateur ordinaire, PdfAuto.actif est faux : rien ne change (un seul document, une seule fenêtre).
// ============================================================
var PdfAuto = (function() {
  var CLE = 'kwh_pdf_auto', actif = false;
  try {
    var demande = /[?&]pdf-auto=([01])/.exec(location.search);
    if (demande) { if (demande[1] === '1') localStorage.setItem(CLE, '1'); else localStorage.removeItem(CLE); }
    actif = localStorage.getItem(CLE) === '1';
  } catch (e) {}

  function pause(ms) { return new Promise(function(r) { setTimeout(r, ms); }); }
  function nomFichier(s) { return String(s).replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim(); }

  function cadreVide() {
    var f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(f);
    return f;
  }
  function ecrire(f, html) { var d = f.contentWindow.document; d.open(); d.write(html); d.close(); return d; }
  // Images et polices arrivées (15 s au plus) : personne ne regarde l'aperçu, rien ne doit manquer
  function pret(d) {
    var images = Array.prototype.map.call(d.images, function(i) {
      return i.complete ? null : new Promise(function(r) { i.onload = i.onerror = r; });
    });
    return Promise.race([pause(300).then(function() { return Promise.all(images); }).then(function() { return d.fonts && d.fonts.ready; }), pause(15000)]);
  }
  // Charge une fois images et polices d'un document, sans l'imprimer
  function prechauffer(html) {
    var f = cadreVide();
    return pret(ecrire(f, html)).then(function() { f.remove(); });
  }
  // Imprime un document complet (print() rend la main une fois le PDF fait)
  function imprimerHtml(html) {
    var f = cadreVide(), d = ecrire(f, html);
    return pret(d).then(function() {
      d.title = document.title;
      f.contentWindow.print();
      return pause(400);
    }).then(function() { f.remove(); });
  }

  // noms : un par élève ; faire(i) lance l'impression de l'élève i et finit quand elle est faite.
  // Fichier : « Prénom NOM - document.pdf » (Chrome prend le titre de la page)
  function serie(noms, documentTitre, faire) {
    var ancien = document.title, arret = false, faits = 0;
    var b = document.getElementById('pdfAuto') || document.createElement('div');
    b.id = 'pdfAuto';
    b.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:100000;background:#2d6a4f;color:#fff;padding:12px 22px;'
      + 'font:17px "EB Garamond",Georgia,serif;box-shadow:0 4px 18px rgba(0,0,0,.25);text-align:center';
    b.innerHTML = '<span></span> <button type="button" style="margin-left:14px;background:none;border:0;border-bottom:1px solid #fff;color:#fff;font:inherit;cursor:pointer;padding:0">Arrêter</button>';
    document.body.appendChild(b);
    var dire = b.firstChild, btn = b.lastChild;
    btn.onclick = function() { arret = true; btn.remove(); };
    function fin(message) {
      document.title = ancien;
      dire.textContent = message; btn.remove();
      setTimeout(function() { b.remove(); }, 10000);
      return faits;
    }
    function suivant(i) {
      if (i >= noms.length || arret) {
        return fin(faits + ' PDF enregistré' + (faits > 1 ? 's' : '') + (arret && i < noms.length ? ', arrêté avant la fin.' : ', un par élève.'));
      }
      dire.textContent = 'PDF ' + (i + 1) + ' / ' + noms.length + ' · ' + noms[i];
      document.title = nomFichier(noms[i] + ' - ' + documentTitre);
      return Promise.resolve(faire(i)).then(function() { faits++; return suivant(i + 1); });
    }
    return Promise.resolve().then(function() { return suivant(0); }).catch(function(e) {
      fin('Arrêté après ' + faits + ' PDF : ' + (e && e.message || e));
      throw e;
    });
  }

  return { actif: actif, serie: serie, imprimerHtml: imprimerHtml, prechauffer: prechauffer };
})();
