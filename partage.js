// ============================================================
// partage.js — fenêtre « Partager » (textes et notes du carnet, tout le monde) : WhatsApp, Telegram, Facebook, X,
// copier le lien, et « Créer une image » (1080 × 1350, la phrase choisie ou sélectionnée dans le texte).
// ouvrirPartage({ titre, theme, texte, adresse })
// ============================================================
(function() {
  var ICI = null, fen = null;
  function $(s) { return fen.querySelector(s); }
  // Sans codes ni mise en forme
  function nu(t) {
    return String(t || '').split(' | ').filter(function(p) { return !/^\s*(q|qs|o|r|l|tt|vf|c)\s*:/.test(p); }).join('\n\n')
      .replace(/\b(saws|sws)\b/gi, 'ﷺ').replace(/\b(swt|jjl)\b/gi, 'ﷻ').replace(/(?<![A-Za-zÀ-ÿ])(ra|rda)(?![A-Za-zÀ-ÿ])/g, 'ؓ')
      .replace(/^\s*(img|colonnes?[-\s]?\w*|texte|i|red\d*|pnt|m|q|qs|c|tab|zoom|date|\d+col|case)\s*:.*$/gim, '').replace(/^#{1,2}\s*/gm, '').replace(/^[>!|]\s*/gm, '').replace(/\{[^{}]*\}/g, '')
      .replace(/\(source:[^)]*\)/gi, '').replace(/\[[^\]]+\]\.?/g, '').replace(/\^+\d{1,3}/g, '').replace(/\*+/g, '').replace(/^\s*-{3,}\s*$/gm, '')
      .replace(/["“]([^"“”]+)["”]/g, '« $1 »').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }
  function extrait(n) {   // sans les passages en arabe
    var s = nu(ICI.texte).split('\n').map(function(l) { return l.replace(/[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]{2,}[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF\s،.؟!:«»()]*/g, ' ').trim(); })
      .filter(function(l) { return /[A-Za-zÀ-ÿ]/.test(l); }).join(' ').replace(/\s+/g, ' ');
    return s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,;:.!?«"(–-]+$/, '') + '…';
  }
  function dire(m) { $('.pa-dit').textContent = m; clearTimeout(dire.t); dire.t = setTimeout(function() { $('.pa-dit').textContent = ''; }, 2500); }
  function message() { return ICI.titre + '\n\n' + extrait(220); }
  var FAIRE = {
    natif: function() { navigator.share({ title: ICI.titre, text: message(), url: ICI.adresse }).catch(function() {}); },
    whatsapp: function() { reseau('https://wa.me/?text=' + encodeURIComponent('*' + ICI.titre + '*\n\n' + extrait(220) + '\n\n' + ICI.adresse)); },
    telegram: function() { reseau('https://t.me/share/url?url=' + encodeURIComponent(ICI.adresse) + '&text=' + encodeURIComponent(message())); },
    facebook: function() { reseau('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(ICI.adresse)); },
    x: function() { reseau('https://twitter.com/intent/tweet?url=' + encodeURIComponent(ICI.adresse) + '&text=' + encodeURIComponent(ICI.titre)); },
    copier: function() { navigator.clipboard.writeText(ICI.adresse).then(function() { dire('Lien copié'); }, function() { prompt('Lien à copier :', ICI.adresse); }); },
    image: function() { $('.pa-image').hidden = false; dessiner(); $('.pa-image').scrollIntoView({ block: 'nearest' }); },
    envoyer: function() { image(function(f) { if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: ICI.titre + '\n' + ICI.adresse }).catch(function() {}); else garder(f); }); },
    garder: function() { image(garder); },
    fermer: function() { fen.close(); }
  };
  function reseau(u) { window.open(u, '_blank', 'noopener'); }

  // ---------------- Image à partager ----------------
  function dessiner() {
    Promise.all(['600 60px "Cormorant SC"', '400 60px "EB Garamond"'].map(function(f) { return document.fonts.load(f, 'aé❧'); })).catch(function() {}).then(function() {
      var c = $('canvas'), x = c.getContext('2d'), L = 1080, H = 1350, taille = 74, lignes;
      x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, L, H); x.fillStyle = '#2d6a4f'; x.fillRect(0, 0, L, 26); x.fillRect(0, H - 150, L, 150);
      x.strokeStyle = '#c9a95c'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 32); x.lineTo(L, 32); x.moveTo(0, H - 156); x.lineTo(L, H - 156); x.stroke();
      x.textAlign = 'center'; x.fillStyle = '#9a7b3c'; x.font = '600 44px "Cormorant SC", serif'; if (ICI.theme) x.fillText('#' + ICI.theme, L / 2, 130);
      do {
        taille -= 2; x.font = taille + 'px "EB Garamond", serif'; lignes = [];
        $('textarea').value.trim().split('\n').forEach(function(p) {
          var l = ''; p.split(/\s+/).forEach(function(m) { if (l && x.measureText(l + ' ' + m).width > 860) { lignes.push(l); l = m; } else l = l ? l + ' ' + m : m; }); lignes.push(l);
        });
      } while (taille > 34 && lignes.length * taille * 1.38 > 800);
      x.fillStyle = '#1a1712'; var y = 610 - lignes.length * taille * 1.38 / 2 + taille;
      lignes.forEach(function(l) { x.fillText(l, L / 2, y); y += taille * 1.38; });
      x.fillStyle = '#9a7b3c'; x.font = '46px "EB Garamond", serif'; x.fillText('❧', L / 2, 1080);
      x.fillStyle = '#2d6a4f'; var t = 50; do { t -= 2; x.font = '600 ' + t + 'px "Cormorant SC", serif'; } while (t > 26 && x.measureText(ICI.titre).width > 900); x.fillText(ICI.titre, L / 2, 1145);
      x.fillStyle = '#f3ead2'; x.font = '600 30px "Cormorant SC", serif'; x.fillText('qiraat.fr', L / 2, H - 100); x.font = '600 54px "Cormorant SC", serif'; x.fillText('Kitab wa Hikmah', L / 2, H - 44);
    });
  }
  function image(fait) {
    $('canvas').toBlob(function(b) {
      fait(new File([b], ICI.titre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png', { type: 'image/png' }));
    }, 'image/png');
  }
  function garder(f) { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(function() { URL.revokeObjectURL(a.href); }, 5000); dire('Image enregistrée'); }

  window.ouvrirPartage = function(o) {
    var choisi = String(getSelection()).trim();
    ICI = o;
    if (!fen) {
      fen = document.createElement('dialog'); fen.className = 'k-popup partage'; document.body.appendChild(fen);
      fen.addEventListener('click', function(e) {
        if (e.target === fen) return fen.close();
        var b = e.target.closest('[data-pa]'); if (b) FAIRE[b.getAttribute('data-pa')]();
      });
      fen.addEventListener('input', dessiner);
    }
    function btn(cle, nom) { return '<button type="button" class="k-btn" data-pa="' + cle + '">' + nom + '</button>'; }
    fen.innerHTML = '<div class="k-popup-tete"><h2>Partager</h2><button type="button" class="k-popup-x" data-pa="fermer" title="Fermer" aria-label="Fermer">×</button></div>'
      + '<div class="pa-btns">' + (navigator.share ? btn('natif', 'Partager…') : '') + btn('whatsapp', 'WhatsApp') + btn('telegram', 'Telegram') + btn('facebook', 'Facebook') + btn('x', 'X') + btn('copier', 'Copier le lien') + btn('image', 'Créer une image') + '</div>'
      + '<div class="pa-image" hidden><canvas width="1080" height="1350"></canvas><div><p>Changez la phrase si vous voulez : l\'image suit.</p><textarea maxlength="420" aria-label="Phrase sur l\'image"></textarea>'
      + '<div class="pa-btns">' + btn('envoyer', 'Partager l\'image') + btn('garder', 'Télécharger') + '</div></div></div><div class="pa-dit" role="status"></div>';
    var p = nu(o.texte).split(/\n+/).map(function(x) { return x.trim(); }).filter(function(x) { return x.length > 40; });
    $('textarea').value = (choisi.length > 15 ? choisi : p.filter(function(x) { return x.length < 230; })[0] || (p[0] || nu(o.texte)).replace(/^([\s\S]{60,260}?[.!?…])\s[\s\S]*$/, '$1')).slice(0, 420);
    fen.showModal();
  };
})();
