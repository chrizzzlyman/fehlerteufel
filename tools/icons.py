"""Erzeugt die App-Symbole: ein freundlicher kleiner Fehlerteufel (eigene Zeichnung)."""
from pathlib import Path
from PIL import Image, ImageDraw

ziel = Path(__file__).resolve().parent.parent / "icons"
ziel.mkdir(exist_ok=True)

def kurve(p0, p1, p2, n=40):
    return [tuple((1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c for a, b, c in zip(p0, p1, p2))
            for t in (i / n for i in range(n + 1))]

def symbol(groesse, rand):
    s = 1024
    bild = Image.new("RGB", (s, s), "#1f5c57")
    d = ImageDraw.Draw(bild)
    def p(x, y):
        return (rand * s + x * (1 - 2 * rand), rand * s + y * (1 - 2 * rand))
    def flaeche(punkte, farbe):
        d.polygon([p(*q) for q in punkte], fill=farbe)
    def kreis(x, y, r, farbe):
        d.ellipse([p(x - r, y - r), p(x + r, y + r)], fill=farbe)
    # Hörner
    flaeche(kurve((300, 420), (150, 300), (230, 120)) + kurve((230, 120), (300, 270), (450, 300)), "#fbe3a1")
    flaeche(kurve((724, 420), (874, 300), (794, 120)) + kurve((794, 120), (724, 270), (574, 300)), "#fbe3a1")
    kreis(512, 580, 330, "#d9483b")                      # Kopf
    for x in (400, 624):                                 # Augen
        kreis(x, 520, 78, "#ffffff")
        kreis(x + 16, 534, 36, "#1c2523")
    flaeche(kurve((350, 680), (512, 900), (674, 680)) + kurve((674, 680), (512, 745), (350, 680)), "#1c2523")
    flaeche([(430, 712), (486, 718), (456, 765)], "#ffffff")   # Zahn
    return bild.resize((groesse, groesse), Image.LANCZOS)

symbol(192, 0).save(ziel / "icon-192.png")
symbol(512, 0).save(ziel / "icon-512.png")
symbol(512, 0.1).save(ziel / "icon-maskable-512.png")
