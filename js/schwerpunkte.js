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
  konsonanten: S("Mitlaute hören", 1, "Sprich das Wort ganz langsam und deutlich. Hörst du jeden Mitlaut? Schreib jeden auf."),
  cluster: S("Zwei oder drei Mitlaute nacheinander", 1, "Am Wortanfang stehen oft mehrere Mitlaute. Sprich sie wie in Zeitlupe: B – l – u – m – e."),
  verwechslung: S("Buchstaben verwechselt (b/d, m/n, S)", 1, "Schau dir die Buchstaben genau an und sprich den Laut dazu."),
  lautebene: S("Buchstaben ausgelassen, vertauscht, zu viel", 1, "Lies dein Wort Silbe für Silbe und klatsche dazu. Steht jeder Laut da – und in der richtigen Reihenfolge?"),
  umlaut: S("Umlaute und Pünktchen (ä, ö, ü)", 1, "Hör genau hin: a oder ä, o oder ö, u oder ü? Vergiss die Pünktchen nicht."),
  endsilben: S("Endungen (-e, -el, -en, -er, -in)", 2, "Am Wortende hört man nicht alles. „-er“ klingt oft wie „a“, du schreibst aber „er“. Jede Silbe braucht einen Selbstlaut."),
  vorsilben: S("Vorsilben (ge-, ver-, vor- …)", 2, "Wortbausteine wie ge-, ver- und vor- schreibt man immer gleich. Erkennst du den Baustein am Anfang?"),
  sp_st: S("Sp und St am Anfang", 2, "Du hörst „schp“ und „scht“, du schreibst aber „Sp“ und „St“."),
  fvw: S("F, V, W und Pf", 2, "Viele Wörter mit V musst du dir merken (Vater, Vogel, viel). Bei Pf hörst du erst ein kleines p."),
  merkbuchstaben: S("Ä-Merkwörter, C, Qu", 2, "Das ist ein Merkwort. Schreib es auf deine Merkliste und übe es öfter."),
  doppel: S("Doppelte Mitlaute", 2, "Hör auf den Selbstlaut davor: Ist er kurz, wird der Mitlaut oft verdoppelt (Ball, Sonne). Ist er lang, steht nur einer (Wal)."),
  ck_tz: S("ck, tz, chs und x", 2, "Nach einem kurzen Selbstlaut schreibt man ck statt kk und tz statt zz. Nach l, n, r steht nur k oder z."),
  ie: S("Langes i (ie oder i)", 2, "Ein langes i schreibst du meistens als „ie“: Biene, Liebe. Manche Wörter klingen lang, haben aber nur ein i. Die merkst du dir: Tiger, Igel, Vampir."),
  dehnung_h: S("Das h im Wort", 2, "Vor l, m, n, r steht manchmal ein stummes h (fahren, Stuhl). Bei „er sieht“ hilft: se-hen – da hörst du das h."),
  doppelvokal: S("Doppelte Selbstlaute (aa, ee, oo)", 2, "Nur wenige Wörter haben aa, ee oder oo: Boot, See, Haar. Die musst du dir merken."),
  verlaengern: S("Verlängern (b/p, d/t, g/k)", 3, "Verlängere das Wort: Hund – Hunde, er lebt – leben. Dann hörst du, welchen Buchstaben du brauchst."),
  ableiten: S("Ableiten (ä von a, äu von au)", 3, "Suche ein verwandtes Wort: Häuser kommt von Haus, Räder von Rad. Dann schreibst du ä oder äu. Findest du keins mit a oder au, schreib e oder eu."),
  sz: S("ß, ss oder s", 3, "Nach langem Selbstlaut und nach au, ei, eu steht oft ß (Fuß, heiß). Nach kurzem Selbstlaut steht ss."),
  satzzeichen: S("Satzzeichen und Satzanfang", 4, "Am Ende vom Satz steht . ? oder !  Danach beginnst du groß."),
  nomen: S("Nomen großschreiben", 4, "Probe: Passt „der, die, das“ oder „ein“ davor? Dann ist es ein Nomen und du schreibst es groß."),
  verb_adj: S("Verben und Adjektive kleinschreiben", 4, "Tunwörter (laufen) und Wiewörter (schnell) schreibt man klein."),
  getrennt: S("Zusammen oder getrennt", 4, "Gehören die Teile zu einem Wort (Fußball) oder sind es zwei Wörter (spazieren gehen)?"),
  woertliche_rede: S("Wörtliche Rede", 4, "Was jemand sagt, steht zwischen „ und “. Steht der Begleitsatz davor, kommt ein Doppelpunkt: Er ruft: „Komm!“"),
  sonderfaelle: S("das/dass, man, mal, Anrede", 5, "Dieses Wort ist knifflig. Schau genau hin, wann man es wie schreibt."),
  fremdwoerter: S("Wörter aus anderen Sprachen", 5, "Diese Wörter schreibt man anders, als man sie spricht. Merk sie dir: Computer, Clown, Theater."),
  abschreiben: S("Genau abschreiben", 1, "Lies das Wort, merk es dir, deck es ab, schreib es auf und vergleiche Buchstabe für Buchstabe."),
  textkorrektur: S("Eigene Texte kontrollieren", 5, "Lies deinen Text rückwärts Wort für Wort. So findest du Fehler, die du sonst überliest."),
  komma: S("Komma (keine Karte in den Boxen)", 5, "Bei Aufzählungen und vor „weil, dass, wenn“ steht ein Komma."),
  sonstiges: S("Sonstiges", 5, "Schau dir dieses Wort genau an und merke es dir."),
};

// Tipps passend zur empfohlenen Karte. Steht eine Karte nicht hier, gilt der allgemeine Tipp oben.
export const KARTENTIPPS = {};
function T(fokus, karten, tipp) {
  for (const k of karten.split(" ")) KARTENTIPPS[`${fokus} ${k}`] = tipp;
}
export const tippFuer = (fokus, karte) => KARTENTIPPS[`${fokus} ${karte}`] || (SCHWERPUNKTE[fokus] || SCHWERPUNKTE.sonstiges).tipp;

T("konsonanten", "4/1 4/2", "Sprich deutlich: Ist es ein weiches b wie in „Ball“ oder ein hartes p wie in „Post“?");
T("konsonanten", "4/3 4/4", "Sprich deutlich: Ist es ein weiches d wie in „Dose“ oder ein hartes t wie in „Tor“?");
T("konsonanten", "4/5 4/6", "Sprich deutlich: Ist es ein weiches g wie in „Gabel“ oder ein hartes k wie in „Kamm“?");
T("konsonanten", "4/7 4/8", "Beim m sind die Lippen zu (Maus). Beim n ist der Mund ein wenig offen (Nase).");
T("konsonanten", "4/9", "Beim z hörst du ganz schnell t und s hintereinander. Du schreibst nur z: Zaun.");
T("konsonanten", "4/10", "Hörst du ein scharfes s wie in „Eis“? Sprich langsam und hör genau hin.");
T("konsonanten", "4/11 4/12", "Das weiche s summt wie eine Biene: Sonne, Rose. Du schreibst s.");
T("konsonanten", "4/13 4/14", "Das „sch“ zischt wie in „Schule“. Dafür brauchst du drei Buchstaben: s, c und h.");
T("konsonanten", "5/1", "Halte die Hand vor den Mund: Bei „Haus“ spürst du einen Hauch, bei „aus“ nicht.");
T("konsonanten", "5/2", "Hör auf das „ch“ wie in „Buch“ und „ich“. Dafür schreibst du c und h.");
T("konsonanten", "5/3 5/4", "„ng“ klingt durch die Nase, wie in „Ring“. Du schreibst n und g.");
T("konsonanten", "5/5 5/6", "Bei „nk“ hörst du ein k: Bank, denken. Du schreibst n und k, ohne g.");
T("konsonanten", "5/7", "Hörst du ein j wie in „Jacke“? Dann schreibst du j.");
T("konsonanten", "5/8 5/9", "Das r hört man oft nur leise. Sprich langsam, wie in „Garten“, und schreib das r mit.");
T("konsonanten", "9/7", "Bei „Wald“ und „Wasser“ hörst du das w. Du schreibst W.");

T("vokale", "2/1", "Hörst du „au“ wie in „Haus“? Du schreibst a und u.");
T("vokale", "2/2", "„ei“ klingt wie „ai“, du schreibst aber meistens e und i: Eis.");
T("vokale", "2/3", "„eu“ klingt wie „oi“, du schreibst aber e und u: Eule.");

T("verwechslung", "12/1 12/2", "Beim b kommt erst der Strich, dann der Bauch.");
T("verwechslung", "12/3 12/4", "Beim d kommt erst der Bauch, dann der Strich.");
T("verwechslung", "12/5 12/6 4/7", "Das m hat zwei Bögen. Beim Sprechen sind die Lippen zu.");
T("verwechslung", "12/7 12/8 4/8", "Das n hat nur einen Bogen. Beim Sprechen ist der Mund ein wenig offen.");
T("verwechslung", "12/9 12/10", "Schau beim S genau hin: Oben geht der erste Bogen nach links.");

T("umlaut", "13/8", "Vergiss die Pünktchen nicht: beim i und bei ä, ö, ü.");

T("endsilben", "14/1 14/2", "Am Ende hörst du ein leises e wie in „Hose“. Schreib es auf.");
T("endsilben", "14/3 14/4", "Am Ende hörst du fast nur ein l. Du schreibst aber „el“: Vogel.");
T("endsilben", "14/5 14/6", "Am Ende steht oft „en“, auch wenn man das e kaum hört: malen.");
T("endsilben", "14/7 14/8", "„er“ klingt oft wie „a“. Du schreibst aber „er“: Roller.");
T("endsilben", "14/9", "Bei Frauen und Mädchen hängst du „in“ an: Schüler – Schülerin.");

T("fvw", "9/1 9/2", "Dieses Wort schreibst du mit F, wie „Feder“.");
T("fvw", "9/3 9/4", "Bei „Pf“ hörst du erst ein kleines p, dann f: Pferd.");
T("fvw", "9/5", "Du hörst f, schreibst aber V: Vogel, Vater. Merk dir diese Wörter.");
T("fvw", "9/6", "Du hörst w, schreibst aber V: Vase, Vampir. Merk dir diese Wörter.");
T("fvw", "9/7", "Bei „Wald“ und „Wasser“ hörst du das w. Du schreibst W.");

T("merkbuchstaben", "11/1 11/2", "Das ä in diesem Wort musst du dir merken, wie bei Käse und Bär.");
T("merkbuchstaben", "11/3", "Dieses Wort schreibst du mit C, wie „Computer“ und „Clown“. Merk es dir.");
T("merkbuchstaben", "11/4", "Du hörst „kw“, schreibst aber „Qu“: Quelle, Quark.");

T("ck_tz", "38/1 38/2 38/3 38/4 38/5", "Nach einem kurzen Selbstlaut schreibst du ck statt kk: Sack, Zucker.");
T("ck_tz", "38/6", "Nach l, n und r steht nur k, nicht ck: Wolke, Bank.");
T("ck_tz", "38/7", "Nach au, ei und nach langem Selbstlaut steht nur k: Pauke, Haken.");
T("ck_tz", "38/8", "Du hörst „ks“, schreibst aber „chs“: Fuchs, sechs. Merk dir diese Wörter.");
T("ck_tz", "38/9", "Du hörst „ks“, schreibst aber „x“: Hexe, Axt. Merk dir diese Wörter.");
T("ck_tz", "39/1 39/2 39/3 39/4", "Nach einem kurzen Selbstlaut schreibst du tz statt zz: Katze.");
T("ck_tz", "39/5", "Nach l, n und r steht nur z, nicht tz: Holz, Herz.");
T("ck_tz", "39/6", "Nach au, ei und eu steht nur z, nicht tz: Kauz, Weizen, Kreuz.");

T("ie", "40/1 40/2 40/3 40/4 40/5 40/6", "Ein langes i schreibst du meistens als „ie“: Biene, Liebe.");
T("ie", "40/7 11/5 13/7", "Hier klingt das i lang, du schreibst es aber ohne e. Merk dir solche Wörter: Tiger, Igel.");
T("ie", "13/8", "Nur wenige Wörter haben „ih“: ihr, ihm, ihn.");

T("dehnung_h", "41/1 41/2 41/3 41/4 41/6", "Vor l, m, n und r steht manchmal ein stummes h: Zahn, Stuhl, fahren.");
T("dehnung_h", "41/5", "Ein stummes h steht nur vor l, m, n oder r. Prüfe, ob dein h ins Wort gehört.");
T("dehnung_h", "33/8 33/9 33/10 33/11", "Sprich das Wort in Silben oder verlängere es: er sieht – se-hen. Dann hörst du das h.");
T("dehnung_h", "33/12", "„Sich freuen“ hat kein h: du freust dich – freu-en.");

T("verlaengern", "32/1 32/2", "Verlängere das Wort: Hund – Hunde. Dann hörst du, ob d oder t.");
T("verlaengern", "32/4 32/5", "Verlängere das Wort: Berg – Berge. Dann hörst du, ob g oder k.");
T("verlaengern", "32/6", "Verlängere das Wort: Korb – Körbe, Pilz – Pilze.");
T("verlaengern", "32/3 32/7", "Verlängere das Wiewort: kalt – kälter, klug – klüger.");
T("verlaengern", "32/8", "Am Ende klingt es oft wie „ich“. Verlängere: lustig – lustige. Dann hörst du das g.");
T("verlaengern", "32/9", "Wörter auf „-lich“ schreibst du mit ch: fröhlich – fröhliche.");
T("verlaengern", "33/1 33/2", "Trenne das Wort und verlängere den ersten Teil: Parkhaus – parken.");
T("verlaengern", "33/3 33/4 33/5 33/6 33/7", "Bilde die Wir-Form: er fragt – wir fragen. Dann hörst du den Buchstaben.");

T("sz", "32/10", "Verlängere das Wort: Fuß – Füße, Glas – Gläser. Dann hörst du, ob ß oder s.");
T("sz", "35/11", "Nach einem kurzen Selbstlaut schreibst du ss: Wasser.");

T("nomen", "16/3", "Namen von Menschen und Tieren schreibst du immer groß: Lisa, Bello.");
T("nomen", "16/4", "Namen von Städten und Ländern schreibst du groß: Berlin, Italien.");
T("nomen", "16/5", "Auch Gefühle sind Nomen, obwohl man sie nicht anfassen kann: die Angst, die Freude.");
T("nomen", "16/7", "Jahreszeiten, Monate und Wochentage schreibst du groß: der Sommer, der Montag.");
T("nomen", "16/8", "Suche das Nomen, zu dem der Artikel gehört: der rote Apfel – der Apfel.");
T("nomen", "16/9", "Zwei Nomen werden zu einem. Es wird groß und zusammen geschrieben: Fußball.");
T("nomen", "16/10", "Nach „gestern“, „heute“ und „morgen“ schreibst du die Tageszeit groß: heute Abend.");
T("nomen", "16/11", "„abends“ mit s schreibst du klein, „der Abend“ groß.");
T("nomen", "16/12", "Nach „nichts“, „etwas“ und „viel“ wird das Wiewort groß: etwas Neues.");
T("nomen", "16/13 16/14", "Wörter mit -heit, -keit, -ung und -nis sind Nomen. Schreib sie groß.");
T("nomen", "16/15 16/16", "Steht „das“, „beim“ oder „zum“ vor einem Tunwort, schreibst du es groß: beim Schwimmen.");
T("nomen", "16/17", "„Flöte spielen“ sind zwei Wörter. „Das Flötespielen“ ist ein Nomen.");

T("woertliche_rede", "20/11 20/12", "Kommt der Begleitsatz danach, setzt du nach “ ein Komma: „Komm!“, ruft er.");
T("woertliche_rede", "20/13 20/14", "Auch ohne Begleitsatz steht das Gesagte zwischen „ und “.");
T("woertliche_rede", "20/15 20/16", "Das Gesagte steht zwischen „ und “. Begleitsatz davor: Doppelpunkt. Danach: Komma.");
T("woertliche_rede", "21/1 21/2 21/3 21/4", "Punkt, ? und ! stehen vor dem “. Er fragt: „Kommst du?“");
T("woertliche_rede", "21/5 21/6", "Steht der Begleitsatz hinten, fällt der Punkt weg, ? und ! bleiben: „Kommst du?“, fragt er.");

T("sonderfaelle", "46/4 46/5", "„das“ kannst du durch „dieses“ oder „welches“ ersetzen. Wenn nicht, schreib „dass“.");
T("sonderfaelle", "46/3", "„man“ meint irgendwen (man darf). „Mann“ ist ein Mensch: der Mann.");
T("sonderfaelle", "46/2", "„Zum ersten Mal“ schreibst du groß, „komm mal“ klein.");
T("sonderfaelle", "46/6", "Sprichst du jemanden mit „Sie“ an, schreibst du „Sie“ und „Ihnen“ groß.");
T("sonderfaelle", "46/7", "Im Brief darfst du „Du“ und „Dein“ groß schreiben.");
