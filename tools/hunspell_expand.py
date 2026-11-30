"""Erzeugt aus dem Hunspell-Wörterbuch de_DE alle einfachen Wortformen."""
import re

def parse_aff(path):
    rules = {}          # flag -> (art, cross, [(strip, add, contflags, regex)])
    special = {}
    for line in open(path, encoding="utf-8"):
        p = line.split()
        if not p or p[0].startswith("#"):
            continue
        if p[0] in ("FORBIDDENWORD", "ONLYINCOMPOUND", "NEEDAFFIX", "KEEPCASE", "CIRCUMFIX", "NOSUGGEST"):
            special[p[0]] = p[1]
        elif p[0] in ("SFX", "PFX"):
            kind, flag = p[0], p[1]
            if flag not in rules:
                rules[flag] = (kind, p[2] == "Y", [])
                continue
            strip = "" if p[2] == "0" else p[2]
            add, _, cont = p[3].partition("/")
            add = "" if add == "0" else add
            cond = p[4] if len(p) > 4 else "."
            rx = re.compile(("^" + cond) if kind == "PFX" else (cond + "$"))
            rules[flag][2].append((strip, add, cont, rx))
    return rules, special

def wortart(stem, flags):
    if stem[:1].isupper():
        return "n"
    if set("IXY") & set(flags):
        return "v"
    if set("AC") & set(flags):
        return "a"
    return ""

def expand(aff_path, dic_path):
    """Liefert (formen -> Menge von Wortarten, Menge der Stammwörter)."""
    rules, sp = parse_aff(aff_path)
    forbidden, only, need = sp.get("FORBIDDENWORD"), sp.get("ONLYINCOMPOUND"), sp.get("NEEDAFFIX")
    circ = sp.get("CIRCUMFIX")
    words, bad, stems = {}, set(), set()

    def add_word(w, art):
        if w and w[0] != "-":
            words.setdefault(w, set()).add(art)

    def apply(word, flag):
        kind, cross, entries = rules[flag]
        for strip, add, cont, rx in entries:
            if not rx.search(word):
                continue
            if kind == "SFX":
                if strip and not word.endswith(strip):
                    continue
                yield word[: len(word) - len(strip)] + add, cont, cross, kind
            else:
                if strip and not word.startswith(strip):
                    continue
                yield add + word[len(strip):], cont, cross, kind

    lines = open(dic_path, encoding="utf-8").read().split("\n")[1:]
    for line in lines:
        if not line or line.startswith("\t") or line.startswith("#"):
            continue
        entry = line.split()[0]
        stem, _, flags = entry.partition("/")
        if forbidden and forbidden in flags:
            bad.add(stem)
            continue
        if not (need and need in flags) and not (only and only in flags):
            add_word(stem, wortart(stem, flags))
            stems.add(stem)
        art = wortart(stem, flags)
        sfx_forms, pfx_flags = [], []
        for f in flags:
            if f not in rules:
                continue
            if rules[f][0] == "PFX":
                pfx_flags.append(f)
                continue
            for w, cont, cross, _ in apply(stem, f):
                if only and only in cont:
                    continue
                if not (need and need in cont) and not (circ and circ in cont):
                    add_word(w, art)
                sfx_forms.append((w, cross, cont))
                for f2 in cont:                      # zweite Endung
                    if f2 in rules and rules[f2][0] == "SFX":
                        for w2, cont2, _, _ in apply(w, f2):
                            if not (only and only in cont2) and not (need and need in cont2):
                                add_word(w2, art)
                                sfx_forms.append((w2, cross, cont2))
                    elif f2 in rules and rules[f2][0] == "PFX":
                        for w2, cont2, _, _ in apply(w, f2):
                            if not (only and only in cont2):
                                add_word(w2, art)
        for f in pfx_flags:
            if not (need and need in flags):
                for w, cont, _, _ in apply(stem, f):
                    add_word(w, art)
            if rules[f][1]:
                for base, cross, _ in sfx_forms:
                    if cross:
                        for w, cont, _, _ in apply(base, f):
                            add_word(w, art)
    for b in bad:
        words.pop(b, None)
    return words, stems
