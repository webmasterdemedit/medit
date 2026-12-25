#!/usr/bin/env python3
"""Fond des couvertures de livret : grande rosace d'arabesques, 8 branches, au trait.
Écrit illustrations/motif-couverture.svg (page 210 x 297). Un huitième est dessiné, puis tourné et retourné."""
import math, os

def spirale(x, y, r, depart, tours, sens=1, n=14):
    """Volute : part de (x, y) (centre), rayon r au bord, s'enroule vers le centre."""
    p = []
    for i in range(n + 1):
        t = i / n; a = math.radians(depart) + sens * t * tours * 2 * math.pi; q = r * (1 - .78 * t)
        p.append((x + q * math.cos(a), y - q * math.sin(a)))
    return p

def lisse(p):
    """Courbe passant par les points (Catmull-Rom -> Bézier)."""
    s = 'M%.1f %.1f' % p[0]
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        s += 'C%.1f %.1f %.1f %.1f %.1f %.1f' % (b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6,
             c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1])
    return s

def bord(r): return (r * math.sin(math.radians(22.5)), -r * math.cos(math.radians(22.5)))
def P(*a): return ' '.join('%s' % (x if isinstance(x, str) else '%.1f' % x) for x in a)

# Demi-secteur : x de 0 (axe) au bord (22,5 degrés), y négatif vers l'extérieur
b24, b46, b60, b84, b118, b150 = (bord(r) for r in (24, 46, 60, 84, 118, 150))
traits = [
    P('M', 0, -40, 'L', *b24),                                                   # étoile du centre
    P('M', *b24, 'C', 17, -36, 13, -52, 0, -66),                                 # pétale
    P('M', 0, -45, 'C', 6, -50, 5, -55, 0, -59),                                 # goutte dans le pétale
    P('M', *b46, 'C', 14, -52, 11, -60, 14, -66, 'C', 17, -72, 25, -70, 25, -64),  # palmette entre les pétales
    P('M', *b60, 'C', 27, -66, 28, -76, *b84),
    P('M', 0, -74, 'C', 12, -80, 24, -88, 22, -100, 'C', 20, -110, 8, -112, 0, -124),   # grande ogive
    P('M', 0, -82, 'C', 8, -86, 16, -92, 15, -99, 'C', 14, -105, 5, -107, 0, -114),     # ogive intérieure
    lisse(spirale(7.5, -96, 4.5, 250, 1.1)),
    P('M', *b84, 'C', 33, -88, 30, -98, 33, -106, 'C', 35, -111, 41, -111, *b118),       # liane du bord
    lisse([(24, -104), (29, -114), (27, -124), (18, -127)] + spirale(17, -120, 7, 95, 1.05)),
    P('M', 27, -122, 'C', 33, -118, 38, -124, 37, -131, 'C', 31, -132, 27, -128, 27, -122),   # feuille
    P('M', 0, -124, 'C', 5, -130, 5, -136, 0, -143, ),
    P('M', 0, -148, 'C', 14, -150, 20, -138, 34, -142, 'C', 46, -146, 47, -138, *b150),     # frise extérieure
    P('M', 0, -154, 'C', 16, -157, 22, -146, 35, -150, 'C', 46, -153, 52, -148, 60, -145),
    lisse([(10, -156), (14, -166), (24, -170), (32, -164)] + spirale(26, -161, 6, 340, 1.05, -1)),
    P('M', 36, -152, 'C', 38, -164, 48, -170, 56, -164, 'C', 54, -156, 46, -151, 36, -152),
    P('M', 0, -162, 'C', 7, -168, 7, -176, 0, -184),
]
points = [(0, -52, 1.1), (18.5, -57, 1.2), (0, -97, 1.4), (30, -78, 1.3), (12, -134, 1.3), (45, -128, 1.4), (44, -160, 1.2)]
demi = '<path d="%s"/>' % ' '.join(traits) + ''.join('<circle cx="%s" cy="%s" r="%s" fill="#f6f0d9" stroke="none"/>' % c for c in points)
svg = ('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 210 297" preserveAspectRatio="none">'
       '<defs><g id="d">%s</g><g id="s"><use xlink:href="#d"/><use xlink:href="#d" transform="scale(-1 1)"/></g></defs>'
       '<g transform="translate(105 148.5)" fill="none" stroke="#f6f0d9" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">%s</g></svg>\n'
       % (demi, ''.join('<use xlink:href="#s" transform="rotate(%d)"/>' % (45 * i) for i in range(8))))
f = os.path.join(os.path.dirname(__file__), '../../illustrations/motif-couverture.svg')
open(f, 'w').write(svg); print(len(svg), 'octets')
