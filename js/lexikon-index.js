// Zugriff auf die Wortliste: Schreibweisen, Wortarten, Häufigkeitsrang.

export class Lexikon {
  constructor(text, eigeneWoerter = []) {
    this.eintraege = [];          // { wort, klein, art, rang }
    this.nachKlein = new Map();   // klein -> [Eintrag, …]
    for (const zeile of text.split("\n")) {
      if (!zeile) continue;
      const [wort, art = ""] = zeile.split(",");
      this.hinzu(wort, art, this.eintraege.length);
    }
    for (const w of eigeneWoerter) if (!this.hat(w)) this.hinzu(w, "", 500);
  }

  hinzu(wort, art, rang) {
    const e = { wort, klein: wort.toLowerCase(), art, rang };
    this.eintraege.push(e);
    const liste = this.nachKlein.get(e.klein);
    if (liste) liste.push(e);
    else this.nachKlein.set(e.klein, [e]);
  }

  /** exakte Schreibweise vorhanden? */
  hat(wort) {
    return (this.nachKlein.get(wort.toLowerCase()) || []).some((e) => e.wort === wort);
  }

  kennt(klein) {
    return this.nachKlein.has(klein.toLowerCase());
  }

  formen(klein) {
    return this.nachKlein.get(klein.toLowerCase()) || [];
  }

  grossForm(klein) {
    return this.formen(klein).find((e) => e.wort[0] !== e.wort[0].toLowerCase());
  }

  kleinForm(klein) {
    return this.formen(klein).find((e) => e.wort[0] === e.wort[0].toLowerCase());
  }

  istVerb(klein) {
    const e = this.kleinForm(klein);
    return !!e && e.art.includes("v");
  }

  istAdjektiv(klein) {
    const e = this.kleinForm(klein);
    return !!e && e.art.includes("a");
  }
}
