// Kartenkatalog nach den Übersichten „Gliederung der Übungen“ (Beate Leßmann, Rechtschreibbox I–III).
// Format je Zeile: Bereich|Titel des Bereichs  bzw.  Kartennummer|Kurzbeschreibung

export const BOXEN = { 1: "Box I", 2: "Box II", 3: "Box III" };

const BEREICHE_TEXT = `
1|A, E, I, O, U (lang und kurz) hören
2|Au, Ei, Eu hören
3|Ö, Ü (lang und kurz) hören
4|B, P; D, T; G, K; M, N; Z, S; Sch
5|H; ch; ng, nk; J; R
6|Bl, Fl, Gl, Kl, Pl, Schl
7|Br, Dr, Fr, Gr, Kr, Pr, Schr, Spr, Str, Tr
8|Kn, Schn, Schm, Schw, Zw
9|F, Pf, V, W
10|Sp, St
11|Ä, C, Qu, I
12|b/d, m/n, S/s schreiben
13|Ä, Ö, Ü, i schreiben
14|Wortbausteine: Endsilben
15|Wortbausteine: Vorsilben
16|Großschreibung: Nomen
17|Verben und Adjektive
18|Nomen/Verben/Adjektive gemischt
19|Satzzeichen
20|Wörtliche Rede
21|Satzzeichen und wörtliche Rede
22|Abschreiben
23|Übungen zum ABC
24|Ordnen nach dem ABC
25|Nachschlagen im Wörterbuch
26|Korrigieren mit dem Wörterbuch
27|Eigenständige Textkorrektur (TKK)
28|Silben zusammenfügen und zerlegen
29|ä von a ableiten
30|äu von au ableiten
31|Ableiten anwenden
32|Verlängern üben
33|Verlängern, aber erst verkürzen
34|Verlängern anwenden
35|Konsonanten verdoppeln; Wortfamilien
36|Kurzer Vokal vor Doppelkonsonant
37|Doppelkonsonanten in Text und Wörterbuch
38|Schärfung k (ck); chs, x
39|Schärfung z (tz)
40|ie, Ausnahmen (i)
41|Dehnungs-h
42|Doppelvokale aa, ee, oo
43|Typisch englisch
44|Typisch französisch
45|Typisch griechisch
46|ß, mal/Mal, man, dass, Anrede
47|Geografisch bedingte Fehlerquellen
48|Freie Wahl
`;

const KARTEN_TEXT = `
1/1|A/a (lang) hören
1/2|A/a (kurz) hören
1/3|E/e (lang) hören
1/4|E/e (kurz) hören
1/5|ie (lang) hören
1/6|I/i (kurz) hören
1/7|O/o (lang) hören
1/8|O/o (kurz) hören
1/9|U/u (lang) hören
1/10|U/u (kurz) hören
2/1|Au/au hören
2/2|Ei/ei hören
2/3|Eu/eu hören
3/1|Ö/ö (lang) hören
3/2|Ö/ö (kurz) hören
3/3|Ü/ü (lang) hören
3/4|Ü/ü (kurz) hören
4/1|B/b hören
4/2|P/p hören
4/3|D/d hören
4/4|T/t hören
4/5|G/g hören
4/6|K/k hören
4/7|M/m hören
4/8|N/n hören
4/9|Z/z hören
4/10|s hören, stimmlos (Eis)
4/11|S/s hören, stimmhaft (Seil)
4/12|S/s (stimmhaft) Wortarbeit
4/13|Sch/sch hören
4/14|Sch/sch Wortarbeit
5/1|H/h hören
5/2|ch hören
5/3|ng hören
5/4|ng Wortarbeit
5/5|nk hören
5/6|nk Wortarbeit
5/7|J/j hören
5/8|R/r hören
5/9|R/r Wortarbeit
6/1|Bl/bl Wortarbeit
6/2|Fl/fl Wortarbeit
6/3|Gl/gl Wortarbeit
6/4|Kl/kl Wortarbeit
6/5|Pl/pl Wortarbeit
6/6|Schl/schl Wortarbeit
7/1|Br/br Wortarbeit
7/2|Dr/dr Wortarbeit
7/3|Fr/fr Wortarbeit
7/4|Gr/gr Wortarbeit
7/5|Kr/kr Wortarbeit
7/6|Pr/pr Wortarbeit
7/7|Schr/schr Wortarbeit
7/8|Spr/spr Wortarbeit
7/9|Str/str Wortarbeit
7/10|Tr/tr Wortarbeit
8/1|Kn/kn Wortarbeit
8/2|Schn/schn Wortarbeit
8/3|Schm/schm Wortarbeit
8/4|Schw/schw Wortarbeit
8/5|Zw/zw Wortarbeit
9/1|F/f Domino
9/2|F/f Wortarbeit
9/3|Pf/pf Domino
9/4|Pf/pf Wortarbeit
9/5|V/v (statt F) Wortarbeit
9/6|V/v (statt W) Wortarbeit
9/7|W/w hören
10/1|Sp/sp Domino
10/2|Sp/sp Wortarbeit
10/3|St/st Domino
10/4|St/st Wortarbeit
10/5|Textarbeit: Sp/St-Wörter aus Text suchen
10/6|Textarbeit: Sp/St-Wörter aus Text und Wörterbuch
11/1|Ä/ä Domino (nicht ableitbar)
11/2|Ä/ä Wortarbeit (nicht ableitbar)
11/3|C/c Wortarbeit
11/4|Qu/qu Wortarbeit
11/5|I/i lang Wortarbeit (Ausnahmewörter, PDF-Download)
12/1|Buchstabenarbeit b (Lieblingswörter)
12/2|Buchstabenarbeit b (Häufigkeitswörter)
12/3|Buchstabenarbeit d (Lieblingswörter)
12/4|Buchstabenarbeit d (Häufigkeitswörter)
12/5|Buchstabenarbeit m (Lieblingswörter)
12/6|Buchstabenarbeit m (Häufigkeitswörter)
12/7|Buchstabenarbeit n (Lieblingswörter)
12/8|Buchstabenarbeit n (Häufigkeitswörter)
12/9|Buchstabenarbeit S/s (Lieblingswörter)
12/10|Buchstabenarbeit S/s (Häufigkeitswörter)
13/1|Buchstabenarbeit Ä/ä (Lieblingswörter)
13/2|Buchstabenarbeit ä (Häufigkeitswörter)
13/3|Buchstabenarbeit Ö/ö (Lieblingswörter)
13/4|Buchstabenarbeit ö (Häufigkeitswörter)
13/5|Buchstabenarbeit Ü/ü (Lieblingswörter)
13/6|Buchstabenarbeit ü (Häufigkeitswörter)
13/7|Buchstabenarbeit i – Merkwörter (i lang)
13/8|Buchstabenarbeit i (i, ie, ih)
14/1|-e hören
14/2|-e Wortarbeit
14/3|-el hören
14/4|-el(n) Wortarbeit
14/5|-en hören
14/6|-en Wortarbeit
14/7|-er hören
14/8|-er Wortarbeit
14/9|-in: der Schüler – die Schülerin
15/1|ge-: Partizipien bilden (ge-malt)
15/2|ge-: Partizipien bilden
15/3|Ge-: Nomen bilden (Ge-schenk)
15/4|ver-: Verben bilden
15/5|vor-: Verben bilden
15/6|Ver-/Vor-: Nomen, Adjektive bilden
15/7|an-, auf-, aus-, ein-: Verben bilden
15/8|hin-: Wörter bilden
15/9|her-: Wörter bilden
15/10|nach-, mit-, weg-, zu-: Verben bilden
15/11|ent-, zer-: Verben, Nomen bilden
16/1|Nomen mit Artikel (der Baum)
16/2|Nomen ohne Artikel (Haus)
16/3|Namen von Menschen und Haustieren
16/4|Namen von Städten, Ländern, Erdteilen
16/5|Zustände, Empfindungen (Angst, Frieden)
16/6|Ereignisse (Sportfest)
16/7|Zeiten: Jahreszeiten, Monate, Tage
16/8|Den „Chef“ des Artikels suchen (der rote Apfel)
16/9|Nomen zusammensetzen (Fußball)
16/10|vorgestern/heute/morgen Abend
16/11|abends – der Abend unterscheiden
16/12|nichts Neues, alles Gute
16/13|-heit, -keit
16/14|-ung, -nis
16/15|Infinitiv mit Artikel (das Lesen)
16/16|beim/zum/vom Schwimmen
16/17|Flöte spielen – das Flötespielen
17/1|Verben erkennen (malen)
17/2|hinein-/hindurch-/heraus-/herum- + Verb
17/3|mit-/vorbei-/über-/los-/ab-/weg-… + Verb
17/4|Verbfolge (spazieren gehen)
17/5|Adjektive isoliert (laut)
17/6|Adjektive im Satz
17/7|Zusammengesetzte Adjektive (bärenstark)
18/1|Nomen, Verben erkennen (Elefant)
18/2|Nomen, Adjektive erkennen (Apfel)
18/3|Nomen, Verben, Adjektive erkennen (Auto)
18/4|Wörtersammlung (Turnen)
18/5|Text bearbeiten: Satzanfänge, konkrete Nomen
18/6|Text bearbeiten: Satzanfänge, Nomen, Ereignisse
18/7|Text bearbeiten: Satzanfänge, Nomen, Zeiten
19/1|Punkt setzen
19/2|Satzanfänge finden
19/3|Punkt und Satzanfang (Erde)
19/4|Punkt und Satzanfang (Geburtstag)
19/5|Punkt und Satzanfang (Hofhund)
19/6|Punkt, Satzanfang, Überschrift
19/7|Fragezeichen
19/8|Fragezeichen und Punkt
19/9|Ausrufezeichen (Aufforderungen)
19/10|Ausrufezeichen (Ausrufe)
19/11|Ausrufezeichen und Punkt
19/12|Ausrufe- und Fragezeichen
19/13|Ausrufe-, Fragezeichen, Punkt (Vulkan)
19/14|Ausrufe-, Fragezeichen, Punkt (Wettlauf)
19/15|Alle Satzzeichen und Satzanfang
20/1|Doppelpunkt, mit Hilfe
20/2|Doppelpunkt, ohne Hilfe
20/3|Doppelpunkt, ohne Hilfe (länger)
20/4|Doppelpunkt und „“, mit Hilfe
20/5|Doppelpunkt und „“, ohne Hilfe
20/6|Einfacher Begleitsatz vorangestellt, mit Hilfe
20/7|Einfacher Begleitsatz vorangestellt, ohne Hilfe
20/8|Einfacher Begleitsatz vorangestellt (länger)
20/9|Längerer Begleitsatz vorangestellt, mit Hilfe
20/10|Längerer Begleitsatz vorangestellt, ohne Hilfe
20/11|Begleitsatz voran- und nachgestellt, mit Hilfe
20/12|Begleitsatz voran- und nachgestellt, ohne Hilfe
20/13|Ohne Begleitsatz, mit Hilfe
20/14|Ohne Begleitsatz, ohne Hilfe
20/15|Voran-/nachgestellt/kein Begleitsatz, mit Hilfe
20/16|Voran-/nachgestellt/kein Begleitsatz, ohne Hilfe
21/1|Begleitsatz vorne, : ? ! . mit Hilfe
21/2|Begleitsatz vorne, : ? ! . ohne Hilfe
21/3|Begleitsatz vorne, Satzzeichen und Satzanfang, mit Hilfe
21/4|Begleitsatz vorne, Satzzeichen und Satzanfang, ohne Hilfe
21/5|Begleitsatz vorne und hinten, alles, mit Hilfe
21/6|Begleitsatz vorne und hinten, alles, ohne Hilfe
22/1|Fehlerwörter, 1 Problemstelle (a)
22/2|Fehlerwörter, 1 Problemstelle (b)
22/3|Fehlerwörter, mehrere Problemstellen (a)
22/4|Fehlerwörter, mehrere Problemstellen (b)
22/5|Adresse abschreiben (Türkei/Deutschland)
22/6|Adresse abschreiben (Spanien/Österreich)
22/7|Adresse abschreiben (Kasachstan/Polen)
22/8|Vergleichen und verbessern: schwierige Wörter
22/9|Vergleichen und verbessern: kleiner Text
22/10|Poesiealbumsprüche abschreiben
22/11|Lied abschreiben
22/12|Tafelanschrift abschreiben
22/13|Listen abschreiben
22/14|Geschichten abschreiben
23/1|Großbuchstaben nach ABC verbinden
23/2|Kleinbuchstaben nach abc verbinden
23/3|Fehlende Buchstaben im ABC
23/4|Fehlende Buchstaben im abc
24/1|Ordnen: großgeschriebene Wörter, mit Hilfs-ABC
24/2|Ordnen: groß und klein, mit Hilfs-ABC
24/3|Ordnen: groß und klein, ohne Hilfs-ABC
24/4|Ordnen: 2. Buchstabe entscheidet
24/5|Ordnen: 1. und 2. Buchstabe entscheiden
24/6|Ordnen: 2. und 3. Buchstabe entscheiden
24/7|Ordnen: 1.–3. Buchstabe entscheiden
24/8|Ordnen: 1.–5. Buchstabe entscheiden
25/1|Anfangsbuchstabe eindeutig (Hexe)
25/2|Anfangsbuchstabe nicht eindeutig (Vase)
25/3|Umlaute im Wort (Käfer)
25/4|Infinitiv finden (gespielt – spielen)
25/5|Grundstufe finden (wärmer – warm)
25/6|Verben finden (Angeber – angeben)
25/7|Singular finden (Bäume – Baum)
25/8|Stammwort finden, mit Hilfe
25/9|Zusammengesetzte Wörter zerlegen
26/1|Einzelne Wörter prüfen (a)
26/2|Einzelne Wörter prüfen (b)
26/3|Text prüfen (a)
26/4|Text prüfen (b)
27/1|Rückwärts korrigieren: Lied (Laterne)
27/3|Rückwärts korrigieren: Tiere unter der Erde
27/5|Rückwärts korrigieren: Leben auf einer Burg
27/7|Rückwärts und vorwärts: Bäume
27/9|Rückwärts und vorwärts: Traum
27/11|Rückwärts und vorwärts: Verschlossene Truhe
27/13|zusätzlich Groß-/Kleinschreibung (Löwen)
27/15|zusätzlich Groß-/Kleinschreibung, Punkte (Säugetiere)
27/17|zusätzlich Punkte, Satzanfang (Indianer)
27/19|zusätzlich wörtliche Rede (Urlaubshund)
27/21|Am eigenen Text korrigieren
28/1|Zusammengesetzte Wörter trennen (Bunt-stift)
28/2|Vorsilben trennen (An-fang)
28/3|Vor einem Konsonanten, 2-silbig (Ha-se)
28/4|Vor einem Konsonanten, 3-silbig (Ge-mü-se)
28/5|Zwischen zwei Konsonanten (Ker-ze)
28/6|Bei pf und tz (Ap-fel, Müt-ze)
28/7|Bei sp und st (Kas-per)
28/8|Bei ng und nk (An-gel)
28/9|Bei Doppelkonsonanten (Wip-pe)
28/10|Anfangs-/Endvokal nicht trennen (Ele-fant)
28/11|ch, sch, ck untrennbar (Schne-cke)
28/12|Nachsilben mit Vokal (lie-ben)
28/13|3- und 4-silbige Wörter
28/14|2- bis 8-silbige Wörter
29/1|Räder – Rad (Nomen suchen)
29/2|schälen – Schale, kräftig – Kraft
29/3|trägt – tragen, Jäger – jagen (Verben suchen)
29/4|kälter – kalt (Adjektive suchen)
29/5|Wortfamilie „schlafen“
30/1|Bäume – Baum (Nomen suchen)
30/2|läuft – laufen (Verben suchen)
30/3|Wortfamilie „laufen“
31/1|ä von a anwenden (Textarbeit)
31/2|äu von au anwenden (Textarbeit)
31/3|ä und äu anwenden (Textarbeit)
32/1|d/t: Hund – Hunde (mit Hilfe)
32/2|d/t: Hund – Hunde (ohne Hilfe)
32/3|d/t: Adjektive verlängern (kalt – kälter)
32/4|g/k: Schrank – Schränke (mit Hilfe)
32/5|g/k: Schrank – Schränke (ohne Hilfe)
32/6|b/p, s/z: Nomen verlängern (Korb, Pilz)
32/7|d/t, g/k, b/p: Adjektive verlängern (klug)
32/8|ig-Wörter-Domino
32/9|lich-Wörter-Domino
32/10|s oder ß nach langem Vokal (Fuß, Glas)
33/1|Nomen kürzen: Parkhaus – parken (mit Hilfe)
33/2|Nomen kürzen: Parkhaus – parken (ohne Hilfe)
33/3|Verben: fragt – fragen (mit Hilfe)
33/4|Verben: fragt – fragen (ohne Hilfe)
33/5|Wortfamilie „sagen“
33/6|Wortfamilie „geben“
33/7|Wortfamilie „leben“
33/8|Domino silbentrennendes h (Nomen, Verben)
33/9|Domino silbentrennendes h (Verben)
33/10|Wortfamilie „gehen“
33/11|Wortfamilie „stehen“
33/12|Wortfamilie „sich freuen“ (kein h)
34/1|Verlängern im Text: Behauptungen (a)
34/2|Verlängern im Text: Behauptungen (b)
35/1|Wörter ordnen: ff
35/2|Wörter ordnen: ll
35/3|Wortfamilie „stellen“
35/4|Wortfamilie „wollen“
35/5|Wörter ordnen: mm
35/6|Wortfamilie „kommen“
35/7|Wörter ordnen: nn
35/8|Wortfamilie „rennen“
35/9|Wörter ordnen: pp
35/10|Wörter ordnen: rr
35/11|Wörter ordnen: ss
35/12|Wortfamilie „lassen“
35/13|Wortfamilie „essen“
35/14|Wortfamilie „wissen“
35/15|Wörter ordnen: tt
36/1|kurzes a vor ll, mm, nn
36/2|kurzes e vor ll, mm, nn
36/3|kurzes i vor ll, mm, nn
36/4|kurzes o vor ll, mm, nn
36/5|kurzes u vor ll, mm, nn
36/6|kurzes a vor pp, ss, tt
36/7|kurzes e vor pp, ss, tt
36/8|kurzes i vor pp, ss, tt
36/9|kurzes o vor pp, ss, tt
36/10|kurzes u vor pp, ss, tt
36/11|Kurzen Vokal bestimmen (Hüte – Hütte)
37/1|Textarbeit: ll, mm, nn, ss (Besuch von Oma)
37/2|Textarbeit: ll, mm, nn, ss (Bauernhof)
37/3|Textarbeit: ff, mm, nn, pp, ss, tt (Zoo)
37/4|Textarbeit: Doppelkonsonanten (Gemüsesuppe)
38/1|Wörter ordnen: ack, eck, ick
38/2|Wortfamilie „backen“
38/3|Wörter ordnen: ock, uck, ück
38/4|Wortfamilie „gucken/kucken“
38/5|Textarbeit: ck-Wörter (Bäckerei)
38/6|k nach l, n, r
38/7|k nach au, ei und langem Vokal
38/8|chs-Wörter-Domino
38/9|x-Wörter-Domino
39/1|Wörter ordnen: atz, etz, itz
39/2|Wortfamilie „sitzen“
39/3|Wörter ordnen: otz, ötz, utz, ütz
39/4|Textarbeit: tz-Wörter (Balkon)
39/5|z nach l, n, r
39/6|z nach au, ei, eu
40/1|ie-Wörter-Domino
40/2|ie-Wortarbeit: Lieblingswörter
40/3|ie-Wortarbeit: Häufigkeitswörter
40/4|Textarbeit: ie-Wörter
40/5|Wortfamilie „spielen“
40/6|Wortfamilie „kriegen“
40/7|i-Wörter-Domino (Tiger)
41/1|Dehnungs-h-Wörter-Domino
41/2|Dehnungs-h: Lieblingswörter
41/3|Dehnungs-h: Häufigkeitswörter
41/4|Textarbeit: Dehnungs-h
41/5|Wörter ordnen: h nur vor l, m, n, r
41/6|Wortfamilie „fahren“
42/1|Domino Doppelvokale
42/2|Wörter ordnen: aa, ee, oo
43/1|Wortarbeit ai (fair)
43/2|Wortarbeit C/c (Computer)
43/3|Wortarbeit C/c oder K/k (Rekorder)
43/4|Wortarbeit J/j (Joker)
43/5|Wortarbeit oo (cool)
43/6|Wortarbeit ow (Clown)
43/7|Wortarbeit Sh/sh (Shirt)
43/8|Wortarbeit y (Teddy)
44/1|Wortarbeit Ch/ch (Chef)
44/2|Wortarbeit G/g (Garage)
45/1|Wortarbeit Ph/ph oder F/f
45/2|Wortarbeit Th/th (Theater)
46/1|ß: nach vorangehendem Vokal ordnen
46/2|mal oder Mal?
46/3|man (oder Mann?)
46/4|dass: Sätze schreiben
46/5|dass oder das?
46/6|Anrede im Brief: Sie
46/7|Anrede im Brief: du, Du
`;

export const BEREICHE = Object.fromEntries(
  BEREICHE_TEXT.trim().split("\n").map((z) => {
    const [nr, titel] = z.split("|");
    return [Number(nr), titel];
  })
);

export function boxVonBereich(bereich) {
  return bereich <= 15 ? 1 : bereich <= 27 ? 2 : 3;
}

export const KARTEN = Object.fromEntries(
  KARTEN_TEXT.trim().split("\n").map((z) => {
    const [nr, titel] = z.split("|");
    const bereich = Number(nr.split("/")[0]);
    return [nr, { nr, titel, bereich, box: boxVonBereich(bereich) }];
  })
);

export function kartenName(nr) {
  const k = KARTEN[nr];
  return k ? `${BOXEN[k.box]} · Karte ${nr}` : `Karte ${nr}`;
}
