// Übungsschwerpunkte: Name, Lernstufe, kindgerechter Tipp.
// Die Stufen und Gewichte sind ein pädagogischer Vorschlag und in den Einstellungen änderbar.

export const STUFEN = {
  1: "Genau hinhören und schreiben",
  2: "Wortbausteine und Schreibmuster",
  3: "Verlängern und Ableiten",
  4: "Großschreibung und Satz",
  5: "Merkwörter und Sonderfälle",
};

// Standardgewicht je Klassenstufe und Lernstufe
export const KLASSENGEWICHTE = {
  1: { 1: 2.0, 2: 0.8, 3: 0.4, 4: 0.6, 5: 0.3 },
  2: { 1: 1.6, 2: 1.3, 3: 0.9, 4: 1.0, 5: 0.5 },
  3: { 1: 1.4, 2: 1.3, 3: 1.3, 4: 1.1, 5: 0.6 },
  4: { 1: 1.3, 2: 1.2, 3: 1.3, 4: 1.3, 5: 0.8 },
};

const S = (name, stufe, tipp) => ({ name, stufe, tipp });

export const SCHWERPUNKTE = {
  vokale: S("Selbstlaute hören", 1, "Sprich das Wort ganz langsam. Hörst du jeden Selbstlaut? Klingt er lang oder kurz?"),
  konsonanten: S("Mitlaute hören", 1, "Sprich deutlich und fühle mit: Ist der Laut weich (b, d, g) oder hart (p, t, k)? Hörst du jeden Laut?"),
  cluster: S("Zwei oder drei Mitlaute nacheinander", 1, "Am Wortanfang stehen oft mehrere Mitlaute. Sprich sie wie in Zeitlupe: B – l – u – m – e."),
  verwechslung: S("Buchstaben verwechselt (b/d, m/n, S)", 1, "Schau genau hin: Beim b kommt erst der Strich, dann der Bauch. Beim d kommt erst der Bauch, dann der Strich. m hat zwei Bögen, n hat einen."),
  lautebene: S("Buchstaben ausgelassen, vertauscht, zu viel", 1, "Lies dein Wort Silbe für Silbe und klatsche dazu. Steht jeder Laut da – und in der richtigen Reihenfolge?"),
  umlaut: S("Umlaute und Pünktchen (ä, ö, ü)", 1, "Hör genau hin: a oder ä, o oder ö, u oder ü? Vergiss die Pünktchen nicht."),
  endsilben: S("Endungen (-e, -el, -en, -er, -in)", 2, "Am Wortende hört man nicht alles. „-er“ klingt oft wie „a“, du schreibst aber „er“. Jede Silbe braucht einen Selbstlaut."),
  vorsilben: S("Vorsilben (ge-, ver-, vor- …)", 2, "Wortbausteine wie ge-, ver- und vor- schreibt man immer gleich. Erkennst du den Baustein am Anfang?"),
  sp_st: S("Sp und St am Anfang", 2, "Du hörst „schp“ und „scht“, du schreibst aber „Sp“ und „St“."),
  fvw: S("F, V, W und Pf", 2, "Viele Wörter mit V musst du dir merken (Vater, Vogel, viel). Bei Pf hörst du erst ein kleines p."),
  merkbuchstaben: S("Ä-Merkwörter, C, Qu", 2, "Das sind Merkwörter. Schreib sie auf deine Merkliste und übe sie öfter. Statt „kw“ schreibt man „Qu“."),
  doppel: S("Doppelte Mitlaute", 2, "Hörst du vorne einen kurzen Selbstlaut? Dann kommt oft ein doppelter Mitlaut: Ball, Sonne, Mutter."),
  ck_tz: S("ck, tz, chs und x", 2, "Nach einem kurzen Selbstlaut schreibt man ck statt kk und tz statt zz. Nach l, n, r steht nur k oder z."),
  ie: S("Langes i (ie oder i)", 2, "Ein langes i schreibst du meistens als „ie“: Biene, Liebe. Manche Wörter klingen lang, haben aber nur ein i. Die merkst du dir: Tiger, Igel, Vampir."),
  dehnung_h: S("Das h im Wort", 2, "Vor l, m, n, r steht manchmal ein stummes h (fahren, Stuhl). Bei „er sieht“ hilft: se-hen – da hörst du das h."),
  doppelvokal: S("Doppelte Selbstlaute (aa, ee, oo)", 2, "Wörter mit aa, ee und oo sind Merkwörter: Boot, See, Haar."),
  verlaengern: S("Verlängern (b/p, d/t, g/k)", 3, "Verlängere das Wort: Hund – Hunde, er lebt – leben. Dann hörst du, welchen Buchstaben du brauchst."),
  ableiten: S("Ableiten (ä von a, äu von au)", 3, "Suche ein verwandtes Wort: Häuser kommt von Haus, Räder von Rad. Dann schreibst du ä oder äu."),
  sz: S("ß, ss oder s", 3, "Nach langem Selbstlaut und nach au, ei, eu steht oft ß (Fuß, heiß). Nach kurzem Selbstlaut steht ss."),
  satzzeichen: S("Satzzeichen und Satzanfang", 4, "Am Ende vom Satz steht . ? oder !  Danach beginnst du groß."),
  nomen: S("Nomen großschreiben", 4, "Probe: Passt „der, die, das“ oder „ein“ davor? Dann ist es ein Nomen und du schreibst es groß."),
  verb_adj: S("Verben und Adjektive kleinschreiben", 4, "Tunwörter (laufen) und Wiewörter (schnell) schreibt man klein."),
  getrennt: S("Zusammen oder getrennt", 4, "Gehören die Teile zu einem Wort (Fußball) oder sind es zwei Wörter (spazieren gehen)?"),
  woertliche_rede: S("Wörtliche Rede", 4, "Was jemand sagt, steht zwischen „ und “. Steht der Begleitsatz davor, kommt ein Doppelpunkt: Er ruft: „Komm!“"),
  sonderfaelle: S("das/dass, man, mal, Anrede", 5, "„das“ kannst du durch „dieses“ oder „welches“ ersetzen. Wenn nicht, schreib „dass“."),
  fremdwoerter: S("Wörter aus anderen Sprachen", 5, "Diese Wörter schreibt man anders, als man sie spricht. Merk sie dir: Computer, Clown, Theater."),
  abschreiben: S("Genau abschreiben", 1, "Lies das Wort, merk es dir, deck es ab, schreib es auf und vergleiche Buchstabe für Buchstabe."),
  textkorrektur: S("Eigene Texte kontrollieren", 5, "Lies deinen Text rückwärts Wort für Wort. So findest du Fehler, die du sonst überliest."),
  komma: S("Komma (keine Karte in den Boxen)", 5, "Bei Aufzählungen und vor „weil, dass, wenn“ steht ein Komma."),
  sonstiges: S("Sonstiges", 5, "Schau dir dieses Wort genau an und merke es dir."),
};
