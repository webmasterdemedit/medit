#!/usr/bin/env python3
"""Coran « signes simplifiés » : fabrique fonts/qcf4/simple/N.json (une sourate par fichier).

Texte de départ : Complexe du roi Fahd (KFGQPC, Hafs, v18), en vraies lettres. Seuls les signes de
tajwid dus à la liaison changent, jamais une lettre ni une voyelle :
  1. tanwin décalés → tanwin ordinaires ; tanwin d'iqlab (petit mîm) → tanwin ordinaires
  2. soukoun remis sur toute consonne laissée nue (idghâm, ikhfâ, iqlab)
  3. chadda d'idghâm retirée : au début d'un mot, ou dans un mot après une consonne nue (أَرَدتُّمۡ → أَرَدۡتُمۡ)
Gardés : lam solaire, lettres de prolongation, madd, signes d'arrêt, lettres isolées (الٓمٓ).

Usage : python3 generer.py hafsData_v18.json   (besoin de fonttools, brotli, uharfbuzz)
Source : github.com/thetruetruth/quran-data-kfgqpc → hafs/data/hafsData_v18.json
Format : { "verset": [["mot", largeur en 1/100 em], …] } ; mêmes mots que fonts/qcf4/s/N.json (dernier = numéro).
"""
import io, json, os, re, sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont

ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.join(ICI, '..', '..')
L = 'ء-غف-يٱ'                                   # lettres
S = '\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e8\u06ea-\u06ed'     # signes
SOUKOUN, CHADDA = '\u06e1', '\u0651'
ISOLEES = {'طه', 'حمٓ', 'طسٓمٓ', 'طسٓۚ', 'كٓهيعٓصٓ'}
TANWIN = {'\u064e': '\u064b', '\u064f': '\u064c', '\u0650': '\u064d'}

def simplifier(mot):
    if mot in ISOLEES: return mot
    # 1. tanwin
    m = mot.translate({0x657: 0x64b, 0x65e: 0x64c, 0x656: 0x64d})
    m = re.sub('ن\u06e2', 'ن' + SOUKOUN, m)
    m = re.sub('([\u064e\u064f\u0650])([\u0651\u0654]*)[\u06e2\u06ed]', lambda x: x[2] + TANWIN[x[1]], m)
    # 3a. chadda au début du mot
    m = re.sub(f'^([{L}][\u064b-\u0650]?)' + CHADDA, r'\1', m)
    # 2 et 3b. consonne nue (ni prolongation, ni lam solaire)
    def nue(x):
        l, suite = x[1], m[x.end():]
        double = re.match(f'[{L}][\u064b-\u0650]?' + CHADDA, suite)
        if l == 'ل' and double: return l         # lam solaire
        return l + SOUKOUN + ('\0' if double else '')
    m = re.sub(f'([بتثجحخدذرزسشصضطظعغفقكلمنه])(?![{S}ـ])', nue, m)
    m = re.sub(f'\0([{L}][\u064b-\u0650]?)' + CHADDA, r'\1', m)
    m = re.sub('(\u064e\u0651?|\u0651\u064e)و(?=ا\u0652|$)', lambda x: x[1] + 'و' + SOUKOUN, m)   # عَصَواْ وَّ…
    if re.search('[\u064b-\u0650]', m):                                     # consonne finale qui n'a qu'un signe d'arrêt : مِنۡهُمۚ
        m = re.sub(f'([بتثجحخدذرزسشصضطظعغفقكلمنه])(?=[\u06d6-\u06db]$)', r'\1' + SOUKOUN, m)
    return m

def mots(texte):
    b = [w for w in re.split(r'[ \u00a0]+', texte) if w]
    if b[0] == '۞': b[0:2] = ['۞' + ' ' + b[1]]
    r = []
    for w in b:
        if re.sub(f'[{S}]', '', w) == 'لوما': r += [w[:w.index('م')], w[w.index('م'):]]   # 15:7, 27:20 et 36:22 : deux mots dans le Mushaf
        elif re.sub(f'[{S}]', '', w) in ('مالي', 'ومالي') and w.endswith('لِيَ'): r += [w[:w.index('ل')], w[w.index('ل'):]]
        elif '۩' in w: r += [w.replace('۩', '')]; r += ['۩']
        else: r.append(w)
    return r

def main():
    f = TTFont(os.path.join(RACINE, 'fonts/qcf/hafs.woff2')); f.flavor = None
    o = io.BytesIO(); f.save(o); police = hb.Font(hb.Face(o.getvalue())); upm = f['head'].unitsPerEm
    def largeur(m):
        b = hb.Buffer(); b.add_str(m); b.guess_segment_properties(); hb.shape(police, b)
        assert all(i.codepoint for i in b.glyph_infos), m
        return round(100 * sum(p.x_advance for p in b.glyph_positions) / upm)
    dest = os.path.join(RACINE, 'fonts/qcf4/simple'); os.makedirs(dest, exist_ok=True)
    sour = {}
    for x in json.load(open(sys.argv[1], encoding='utf-8')):
        sour.setdefault(x['sora'], {})[str(x['aya_no'])] = [[s, largeur(s)] for s in
            [' '.join(simplifier(p) for p in m.split(' ')) for m in mots(x['aya_text'])]]
    for s, v in sour.items():
        q = json.load(open(os.path.join(RACINE, f'fonts/qcf4/s/{s}.json')))
        for n in v:
            assert len(v[n]) == len([w for g in q[n] for w in g[1].split(' ') if w]), (s, n)
        json.dump(v, open(os.path.join(dest, f'{s}.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__': main()
