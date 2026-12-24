#!/usr/bin/env python3
"""Met le même numéro de version (?v=AAAAMMJJHHMM) sur tous les fichiers du site
appelés par les pages (.js, .css, header.html). À lancer avant chaque publication :
le navigateur reprend alors les nouveaux fichiers tout de suite (plus besoin de Ctrl+F5).
    python3 outils/versionner.py
"""
import re, glob, os, time
racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
v = time.strftime('%Y%m%d%H%M')
motif = re.compile(r"(?<=['\"])(/(?!/)[\w\-./%]+?\.(?:js|css)|/header\.html)(\?v=[\w]+)?(?=['\"])")
n = 0
for f in glob.glob(os.path.join(racine, '*.html')):
    s = open(f, encoding='utf8').read()
    t = motif.sub(lambda m: m.group(1) + '?v=' + v, s)
    if t != s:
        open(f, 'w', encoding='utf8').write(t); n += 1
print('version', v, '-', n, 'fichiers')
