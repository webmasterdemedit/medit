# Livret .odt (polices QCF du Mushaf) → fichiers texte du site

Outil utilisé par Claude (pas par le site). Il faut Python 3 + `pip install fonttools brotli`
et une copie du dépôt public `nuqayah/qpc-fonts` (polices QCF, une par page du Mushaf).

1. Extraire le .odt : `mkdir x && cd x && unzip ../livret.odt`
2. `python3 convertir.py x sortie /chemin/qpc-fonts`
   → un fichier par leçon (titres de niveau 2) dans `sortie/`, et `qcf-utilises.json` à côté.
3. `python3 sous-ensembles.py qcf-utilises.json /chemin/qpc-fonts ../../fonts/qcf`
   → une petite police par page utilisée (seulement les mots du livret).
4. Recopier la liste des pages (clés de `qcf-utilises.json`) dans `QCF_PAGES_LOCALES` de `qcf.js`.

Syntaxe produite : `{293:ﲌ}` (page 293, Mushaf V2 = police QCF2293), `{v1-2:…}` (V1, QCF_P002),
`{hafs:ـَ}` (signe en police Uthmanic Hafs), lignes `tab: a / b / c` (tableau de lecture, `>2 ` = case sur deux colonnes).
Les petites images de signes du livret sont remplacées par le vrai signe ; les crochets `[QAA]` deviennent `/QAA/`
(sur le site, `[...]` est une source).
