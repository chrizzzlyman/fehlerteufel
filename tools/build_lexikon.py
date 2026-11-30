"""Baut data/lexikon.js aus Hunspell de_DE (npm: dictionary-de) und wordfreq.

Aufruf:  python3 tools/build_lexikon.py <index.aff> <index.dic>
"""
import re, sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.append(str(HIER))
from hunspell_expand import expand                       # noqa: E402
from wordfreq import zipf_frequency, top_n_list          # noqa: E402

SCHWELLE = 2.5
WORT = re.compile(r"^[A-ZÄÖÜ]?[a-zäöüßé]+$")

formen, staemme = expand(sys.argv[1], sys.argv[2])
formen = {w: a for w, a in formen.items() if WORT.match(w) and (len(w) > 1)}

namen = []
for zeile in (HIER.parent / "data" / "namen.txt").read_text(encoding="utf-8").splitlines():
    if not zeile.startswith("#"):
        namen += zeile.split()

kinder = []
for zeile in (HIER.parent / "data" / "kinderwoerter.txt").read_text(encoding="utf-8").splitlines():
    if not zeile.startswith("#"):
        kinder += zeile.split()
kinderset = set(kinder)

score = {}
for w in formen:
    z = zipf_frequency(w, "de")
    if z >= SCHWELLE:
        score[w] = z

# Zusammengesetzte Nomen/Adjektive, die nicht direkt im Wörterbuch stehen
klein = {}
for w in formen:
    klein.setdefault(w.casefold(), []).append(w)
bekannt = {w.casefold() for w in score}
for cw in top_n_list("de", 150000):
    if cw in klein or cw in bekannt or not cw.isalpha() or len(cw) < 7:
        continue
    z = zipf_frequency(cw, "de")
    if z < 2.7:
        continue
    treffer = None
    for i in range(len(cw) - 3, 2, -1):
        a, b = cw[:i], cw[i:]
        if b not in klein:
            continue
        for fuge in ("", "s", "n", "en", "es", "e"):
            if fuge and not a.endswith(fuge):
                continue
            kern = a[: len(a) - len(fuge)]
            if len(kern) < 3 or kern not in klein:
                continue
            ersten = [x for x in klein[kern] if x[0].isupper()]
            zweiten = [x for x in klein[b] if x[0].isupper()]
            if ersten and zweiten and zipf_frequency(kern, "de") >= 3.5 and zipf_frequency(b, "de") >= 3.5:
                treffer = (ersten[0] + fuge + zweiten[0].lower(), "n")
                break
        if treffer:
            break
    if treffer:
        score[treffer[0]] = z
        formen.setdefault(treffer[0], {"n"})

# Grundwortschatz immer aufnehmen und bevorzugen
for w in kinderset:
    score[w] = max(zipf_frequency(w, "de"), score.get(w, 0)) + 0.9
    formen.setdefault(w, {"n" if w[0].isupper() else ""})

# Häufige Vornamen und Tiernamen: bekannt, aber nicht bevorzugt
for w in namen:
    score.setdefault(w, 3.0)
    formen.setdefault(w, {"n"})

# Kleingeschriebene Doppel von Nomen ohne eigene Wortart sind Artefakte („elefanten“)
for w in list(score):
    if w[0].islower() and w not in staemme and w not in kinderset and not formen.get(w, set()) & {"v", "a"}:
        if w[0].upper() + w[1:] in score:
            del score[w]

# Schwache Kleinformen entfernen ("haus!", "lauf!"), wenn es ein Nomen gleicher Schreibung gibt
for w in list(score):
    if w[0].islower() and w not in staemme and w not in kinderset:
        gross = w[0].upper() + w[1:]
        if gross in score and gross in staemme and not w.endswith(("e", "t", "en", "st", "n")):
            del score[w]

# Großgeschriebene Formen, die nur als Eigenname/Abkürzung selten sind, bleiben – die Lehrkraft prüft.
zeilen = []
for w in sorted(score, key=lambda x: (-score[x], x)):
    arten = formen.get(w, set())
    tag = ""
    if w[0].islower():
        if "v" in arten:
            tag += "v"
        if "a" in arten:
            tag += "a"
    zeilen.append(w + ("," + tag if tag else ""))

ziel = HIER.parent / "data" / "lexikon.js"
ziel.write_text(
    "// Automatisch erzeugt (tools/build_lexikon.py). Nach Häufigkeit sortiert.\n"
    "// Quellen: igerman98/Hunspell de_DE (GPL-2.0/3.0), wordfreq (CC BY-SA 4.0).\n"
    "export default `\n" + "\n".join(zeilen) + "\n`;\n",
    encoding="utf-8",
)
print(len(zeilen), "Wörter,", round(ziel.stat().st_size / 1e6, 2), "MB")
