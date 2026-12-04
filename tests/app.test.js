import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import text from "../data/lexikon.js";
import { Lexikon } from "../js/lexikon-index.js";
import { Vorschlag } from "../js/vorschlag.js";
import { klassifiziere, vokalLaenge, istAuslaut } from "../js/klassifizieren.js";
import { analysiere } from "../js/analyse.js";
import { gewichte, naechsteKarte } from "../js/plan.js";
import { KARTEN, BEREICHE } from "../js/karten.js";
import { SCHWERPUNKTE, KARTENTIPPS, tippFuer } from "../js/schwerpunkte.js";
import { bereinige, leererStand } from "../js/speicher.js";
import * as vergabe from "../js/vergabe.js";

const lex = new Lexikon(text);
const vorschlag = new Vorschlag(lex);
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

test("Katalog: Anzahl Karten je Bereich wie auf den Übersichten", () => {
  const soll = [10, 3, 4, 14, 9, 6, 10, 5, 7, 6, 5, 10, 8, 9, 11, // Box I
    17, 7, 7, 15, 16, 6, 14, 4, 8, 9, 4, 11, // Box II (27: nur Aufgabenkarten)
    14, 5, 3, 3, 10, 12, 2, 15, 11, 4, 9, 6, 7, 6, 2, 8, 2, 2, 7, 0, 0]; // Box III
  assert.equal(Object.keys(BEREICHE).length, 48);
  soll.forEach((n, i) => {
    const nummern = Object.values(KARTEN).filter((k) => k.bereich === i + 1).map((k) => Number(k.nr.split("/")[1]));
    assert.equal(nummern.length, n, `Bereich ${i + 1}`);
    const erwartet = i + 1 === 27 ? [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21] : Array.from({ length: n }, (_, k) => k + 1);
    assert.deepEqual(nummern, erwartet, `Nummernfolge Bereich ${i + 1}`);
  });
  assert.equal(KARTEN["12/4"].box, 1);
  assert.equal(KARTEN["19/1"].box, 2);
  assert.equal(KARTEN["35/2"].box, 3);
});

test("Jede im Programm genannte Karte steht im Katalog", () => {
  for (const datei of ["klassifizieren.js", "analyse.js", "plan.js"]) {
    for (const [, nr] of lies(`../js/${datei}`).matchAll(/"(\d{1,2}\/\d{1,2})"/g)) {
      assert.ok(KARTEN[nr], `${datei}: Karte ${nr}`);
    }
  }
});

// [Kind, richtig, Schwerpunkt, erwartete Karte]
const FAELLE = [
  ["Bal", "Ball", "doppel", "35/2"], ["Waser", "Wasser", "doppel", "35/11"], ["komen", "kommen", "doppel", "35/6"],
  ["Hunt", "Hund", "verlaengern", "32/1"], ["Berk", "Berg", "verlaengern", "32/4"], ["gipt", "gibt", "verlaengern", "33/6"],
  ["sakt", "sagt", "verlaengern", "33/5"], ["lustich", "lustig", "verlaengern", "32/8"],
  ["Heuser", "Häuser", "ableiten", "29/1"], ["leuft", "läuft", "ableiten", "30/3"], ["schleft", "schläft", "ableiten", "29/5"],
  ["Kese", "Käse", "merkbuchstaben", "11/1"], ["Kwelle", "Quelle", "merkbuchstaben", "11/4"],
  ["gmalt", "gemalt", "vorsilben", "15/1"], ["ferlieren", "verlieren", "vorsilben", "15/4"],
  ["spiln", "spielen", "ie", "40/5"], ["Libe", "Liebe", "ie", "40/1"], ["Tieger", "Tiger", "ie", "11/5"],
  ["Schpinne", "Spinne", "sp_st", "10/1"], ["Schtein", "Stein", "sp_st", "10/3"],
  ["faren", "fahren", "dehnung_h", "41/6"], ["Zan", "Zahn", "dehnung_h", "41/1"], ["get", "geht", "dehnung_h", "33/10"],
  ["Rolla", "Roller", "endsilben", "14/7"], ["Vogl", "Vogel", "endsilben", "14/3"],
  ["Gaten", "Garten", "konsonanten", "5/8"], ["Pall", "Ball", "konsonanten", "4/1"],
  ["Bume", "Blume", "cluster", "6/1"], ["Ferd", "Pferd", "fvw", "9/3"], ["Fogel", "Vogel", "fvw", "9/5"],
  ["Katse", "Katze", "ck_tz", "39/1"], ["Zuker", "Zucker", "ck_tz", "38/3"], ["Fuks", "Fuchs", "ck_tz", "38/8"], ["Hekse", "Hexe", "ck_tz", "38/9"],
  ["Bot", "Boot", "doppelvokal", "42/1"], ["Fus", "Fuß", "sz", "32/10"],
  ["dunt", "bunt", "verwechslung", "12/1"], ["Nonat", "Monat", "verwechslung", "12/5"],
  ["Kuche", "Küche", "umlaut", "13/5"], ["Lmape", "Lampe", "lautebene", "27/1"],
  ["Klaun", "Clown", "fremdwoerter", "43/6"], ["Kompjuter", "Computer", "fremdwoerter", "43/2"],
  ["das", "dass", "sonderfaelle", "46/5"], ["Telifon", "Telefon", "vokale", "1/3"],
];
test("Fehlerarten werden dem richtigen Schwerpunkt und der Karte zugeordnet", () => {
  for (const [g, r, fokus, karte] of FAELLE) {
    const treffer = klassifiziere(r, g, lex).find((f) => f.fokus === fokus);
    assert.ok(treffer, `${g} → ${r}: ${fokus} fehlt (${JSON.stringify(klassifiziere(r, g, lex))})`);
    assert.ok(treffer.karten.includes(karte), `${g} → ${r}: Karte ${karte} fehlt in ${treffer.karten}`);
  }
});

test("Selbstlautlänge und Auslaut", () => {
  assert.equal(vokalLaenge("rose", 1, lex), "lang");
  assert.equal(vokalLaenge("sonne", 1, lex), "kurz");
  assert.equal(vokalLaenge("wald", 1, lex), "kurz");
  assert.equal(vokalLaenge("brot", 2, lex), "lang");
  assert.ok(istAuslaut("hund", 3));
  assert.ok(!istAuslaut("hunde", 3));
  assert.ok(!istAuslaut("brot", 0));
});

test("Schreibvorschlag für typische Kinderschreibungen", () => {
  const paare = "Fata:Vater Bal:Ball Hunt:Hund Heuser:Häuser gmalt:gemalt ferlieren:verlieren Schpinne:Spinne faren:fahren Schmeterling:Schmetterling Farrad:Fahrrad Frünstük:Frühstück lustich:lustig Kwelle:Quelle Fogel:Vogel";
  for (const paar of paare.split(" ")) {
    const [g, r] = paar.split(":");
    assert.equal(vorschlag.wort(g).wort, r, g);
  }
});

test("Richtige Texte: keine Änderung, kein Fehlalarm", () => {
  for (const t of [
    "Der kleine Hund läuft schnell durch den Garten. Er bellt laut und freut sich.",
    "Meine Schwester hat ein neues Fahrrad bekommen. Wir fahren am Sonntag zusammen in die Stadt.",
    "Die Lehrerin fragt: „Wer hat die Hausaufgaben vergessen?“ Alle sind ganz still.",
    "Peter ruft: „Komm her!“ Dann rennen beide nach Hause.",
  ]) {
    assert.equal(vorschlag.text(t).korrigiert, t);
    assert.deepEqual(analysiere(t, t, { lex }).fehler, []);
  }
});

test("Satzanfang, Nomen, Satzzeichen, Zusammenschreibung", () => {
  const e = analysiere("der hund spielt mit dem Fuß ball", "Der Hund spielt mit dem Fußball.", { lex });
  const arten = e.fehler.map((f) => f.fokus).sort();
  assert.deepEqual(arten, ["getrennt", "nomen", "satzzeichen", "satzzeichen"]);
  const plan = gewichte([e]);
  assert.deepEqual(plan.schwerpunkte.find((s) => s.fokus === "satzzeichen").karten.slice(0, 1), ["19/3"]);
  assert.ok(plan.schwerpunkte.find((s) => s.fokus === "getrennt").karten.includes("16/9"));
});

test("Einzelwörter: weder Satzzeichen noch Satzanfang", () => {
  const e = analysiere("hund. bal", "Hund Ball", { modus: "woerter", lex });
  assert.ok(!e.fehler.some((f) => f.fokus === "satzzeichen"));
  assert.ok(e.fehler.some((f) => f.fokus === "nomen"));
});

test("Wörtliche Rede wählt Karten nach Stellung des Begleitsatzes", () => {
  const vorne = gewichte([analysiere("Er ruft komm.", "Er ruft: „Komm.“", { lex })]);
  assert.match(vorne.schwerpunkte.find((s) => s.fokus === "woertliche_rede").karten[0], /^2[01]\//);
  const hinten = gewichte([analysiere("Komm, ruft er.", "„Komm“, ruft er.", { lex })]);
  assert.deepEqual(hinten.schwerpunkte.find((s) => s.fokus === "woertliche_rede").karten, ["20/11", "20/12"]);
});

test("Gewichtung: Klassenstufe, Ausblenden, nächste Karte", () => {
  const e = analysiere("Bal Sone Hunt", "Ball Sonne Hund", { modus: "woerter", lex });
  const plan = gewichte([e], { klasse: 2, faktoren: {} });
  assert.equal(plan.schwerpunkte[0].fokus, "doppel");
  assert.equal(gewichte([e], { klasse: 2, faktoren: { doppel: 0 } }).schwerpunkte.some((s) => s.fokus === "doppel"), false);
  const [erste, zweite] = plan.schwerpunkte[0].karten;
  assert.equal(naechsteKarte(plan.schwerpunkte[0], []), erste);
  assert.equal(naechsteKarte(plan.schwerpunkte[0], [erste]), zweite);
  for (const s of plan.schwerpunkte) assert.ok(SCHWERPUNKTE[s.fokus]);
});

test("Leere und seltsame Eingaben stürzen nicht ab", () => {
  for (const [g, r] of [["", ""], ["...", "Hallo."], ["Hallo", ""], ["😀 123 <b>", "x"], ["a".repeat(80), "Haus"]]) {
    for (const modus of ["text", "diktat", "abschreiben", "woerter"]) gewichte([analysiere(g, r, { modus, lex })]);
    vorschlag.text(g);
  }
});

test("Sicherungsdatei wird geprüft", () => {
  assert.throws(() => bereinige({}));
  const s = bereinige({ kinder: [{ kuerzel: "A", klasse: 9, verlauf: [{ ergebnis: {} }, null] }, null], eigeneWoerter: ["Zorbi", "<x>", 5] });
  assert.equal(s.kinder.length, 1);
  assert.equal(s.kinder[0].klasse, 2);
  assert.deepEqual(s.kinder[0].verlauf, []);
  assert.deepEqual(s.eigeneWoerter, ["Zorbi"]);
});

test("Offline-Liste enthält alle Programmdateien", () => {
  const sw = lies("../sw.js");
  for (const [, schrift] of lies("../css/app.css").matchAll(/url\("\.\.\/(fonts\/[^"]+)"\)/g)) assert.ok(sw.includes(`"${schrift}"`), schrift);
  for (const [, pfad] of lies("../js/app.js").matchAll(/from "\.\.?\/([^"]+)"/g)) {
    const voll = pfad.startsWith("data/") ? pfad : `js/${pfad}`;
    assert.ok(sw.includes(`"${voll}"`), voll);
  }
  for (const datei of ["klassifizieren.js", "regeln.js"]) assert.ok(sw.includes(`js/${datei}`));
});

const karten = (kind, richtig, modus = "text") =>
  gewichte([analysiere(kind, richtig, { modus, lex })]).schwerpunkte.flatMap((s) => s.karten);

test("Einzelwort: Nomen erkennen statt Satzanfang", () => {
  for (const modus of ["text", "diktat", "abschreiben", "woerter"]) {
    for (const [kind, richtig] of [["hunt", "Hund"], ["hunt.", "Hund."], ["hunt", "Hund."], ["hunt\nbaum", "Hund\nBaum"], ["hunt baum maus", "Hund Baum Maus"], ["hunt, baum", "Hund, Baum"]]) {
      const k = karten(kind, richtig, modus);
      assert.ok(k.includes("16/2"), `${modus} ${kind}: ${k}`);
      assert.ok(!k.some((x) => x.startsWith("19/")), `${modus} ${kind}: ${k}`);
    }
  }
  assert.ok(karten("hunt", "Hund").includes("32/1"));
  const mitArtikel = karten("der hunt", "der Hund");
  assert.ok(mitArtikel.includes("16/1") && !mitArtikel.some((x) => x.startsWith("19/")), String(mitArtikel));
  assert.ok(!karten("der hunt", "Der Hund").some((x) => x.startsWith("19/")));
});

test("Echte Satzanfänge werden weiter gemeldet", () => {
  for (const [kind, richtig] of [["der hund rennt", "Der Hund rennt"], ["komm her!", "Komm her!"], ["halt!", "Halt!"], ["er ist da. dann ging er.", "Er ist da. Dann ging er."], ["ich mag Hunde", "Ich mag Hunde"]]) {
    assert.ok(karten(kind, richtig).some((x) => x.startsWith("19/")), kind);
  }
});

test("Vorschlag für Einzelwörter: nur Nomen groß", () => {
  for (const modus of ["text", "woerter"]) {
    for (const [kind, soll] of [["hunt", "Hund"], ["schnel", "schnell"], ["komen", "kommen"], ["schule", "Schule"], ["sonne", "Sonne"], ["essen", "essen"], ["leben", "leben"], ["zeit", "Zeit"], ["ende", "Ende"], ["regen", "Regen"], ["gut", "gut"], ["der hunt", "der Hund"]]) {
      assert.equal(vorschlag.text(kind, modus).korrigiert, soll, `${modus} ${kind}`);
    }
  }
  assert.equal(vorschlag.text("der hunt rennt").korrigiert, "Der Hund rennt");
});

test("Nomen am Satzanfang: Satzanfang und Nomenkarte", () => {
  for (const [kind, richtig, nomenkarte] of [
    ["hunde bellen laut.", "Hunde bellen laut.", "16/2"], ["er lacht. hunde bellen.", "Er lacht. Hunde bellen.", "16/2"],
    ["lisa ruft.", "Lisa ruft.", "16/3"], ["schule macht spaß.", "Schule macht Spaß.", "16/2"], ["spiel macht Spaß.", "Spiel macht Spaß.", "16/2"],
    ["sonne scheint.", "Sonne scheint.", "16/2"], ["montag war schön.", "Montag war schön.", "16/7"],
  ]) {
    const k = karten(kind, richtig);
    assert.ok(k.includes(nomenkarte), `${kind}: ${k}`);
    assert.ok(k.some((x) => x.startsWith("19/")), `${kind}: ${k}`);
  }
});

test("Andere Wörter am Satzanfang bekommen keine Nomenkarte", () => {
  for (const richtig of ["Der Hund rennt.", "Er lacht.", "Dann ging er.", "Bitte komm.", "Halt an!", "Morgen gehen wir.", "Wegen dem Regen.",
    "Spiel mit mir!", "Schau mal!", "Lauf schnell.", "Frag Mama.", "Liebe Oma, ich komme.", "Links ist er.", "Juhu, Ferien!", "Essen ist fertig.",
    "Schnell weg.", "Am Abend kam er.", "Heute ist es kalt.", "Sein Hund bellt.", "Mal sehen."]) {
    const kind = richtig[0].toLowerCase() + richtig.slice(1);
    const e = analysiere(kind, richtig, { lex });
    assert.ok(!e.fehler.some((f) => f.fokus === "nomen"), richtig);
    assert.ok(e.fehler.some((f) => f.zeichen === "SA"), richtig);
  }
});

test("Langes i ohne e: Karte 11/5 statt 1/5", () => {
  for (const [kind, richtig] of [["wampr", "Vampir"], ["Vampr", "Vampir"], ["Vampier", "Vampir"], ["Tger", "Tiger"], ["Teger", "Tiger"],
    ["Gel", "Igel"], ["Maschne", "Maschine"], ["Krokodl", "Krokodil"], ["wr", "wir"], ["mr", "mir"], ["Benzn", "Benzin"], ["Musk", "Musik"]]) {
    const k = karten(kind, richtig, "woerter");
    assert.ok(k.includes("11/5"), `${kind} → ${richtig}: ${k}`);
    assert.ok(!k.includes("1/5"), `${kind} → ${richtig}: ${k}`);
  }
});

test("„ie“-Wörter und kurzes i bekommen keine Merkwort-Karte", () => {
  for (const [kind, richtig] of [["Brf", "Brief"], ["Bne", "Biene"], ["Bine", "Biene"], ["Fsch", "Fisch"], ["lustg", "lustig"], ["wengen", "wenigen"], ["bn", "bin"], ["mt", "mit"], ["Lehrern", "Lehrerin"]]) {
    const k = karten(kind, richtig, "woerter");
    assert.ok(!k.includes("11/5"), `${kind} → ${richtig}: ${k}`);
  }
});

test("Kartentipps verweisen auf vorhandene Karten und Schwerpunkte", () => {
  for (const schluessel of Object.keys(KARTENTIPPS)) {
    const [fokus, karte] = schluessel.split(" ");
    assert.ok(SCHWERPUNKTE[fokus], schluessel);
    assert.ok(KARTEN[karte], schluessel);
  }
});

test("Der Tipp passt zur empfohlenen Karte", () => {
  for (const [kind, richtig, karte, wort] of [
    ["Flache", "Flasche", "4/13", "sch"], ["Hekse", "Hexe", "38/9", "„x“"], ["Fuks", "Fuchs", "38/8", "„chs“"], ["Gaten", "Garten", "5/8", "Das r"],
    ["Kwelle", "Quelle", "11/4", "„Qu“"], ["Kese", "Käse", "11/1", "Das ä"], ["Vogl", "Vogel", "14/3", "„el“"], ["Ferd", "Pferd", "9/3", "„Pf“"],
    ["lisa", "Lisa", "16/3", "Namen"], ["man", "Mann", "35/7", "kurz"], ["Pall", "Ball", "4/1", "weiches b"], ["Tger", "Tiger", "11/5", "ohne e"],
  ]) {
    const s = gewichte([analysiere(kind, richtig, { modus: "woerter", lex })]).schwerpunkte.find((x) => x.karten.includes(karte));
    assert.ok(s, `${kind}: Karte ${karte} fehlt`);
    const tipp = tippFuer(s.fokus, karte);
    assert.ok(tipp.includes(wort), `${kind} → ${karte}: ${tipp}`);
  }
  assert.ok(!tippFuer("konsonanten", "4/13").includes("weich (b, d, g)"));
});

test("Einstellungen: Standardwerte, ungültige Werte, altes Sicherungsformat", () => {
  assert.deepEqual(leererStand().einstellungen, { klasse: 2, letztesKind: "", warnAb: 2 });
  // alte Sicherung ohne Einstellungen und ohne vergebene Karten
  const alt = bereinige({ kinder: [{ id: "k1", kuerzel: "A", klasse: 3 }] });
  assert.deepEqual(alt.einstellungen, { klasse: 2, letztesKind: "", warnAb: 2 });
  assert.deepEqual(alt.kinder[0].zugewiesen, []);
  // gültige Werte bleiben erhalten, das gemerkte Kind muss existieren
  const gut = bereinige({ kinder: [{ id: "k1", kuerzel: "A" }], einstellungen: { klasse: 4, letztesKind: "k1", warnAb: 3 } });
  assert.deepEqual(gut.einstellungen, { klasse: 4, letztesKind: "k1", warnAb: 3 });
  assert.equal(bereinige({ kinder: [], einstellungen: { warnAb: 0 } }).einstellungen.warnAb, 0);
  const schlecht = bereinige({ kinder: [{ id: "k1", kuerzel: "A" }], einstellungen: { klasse: 7, letztesKind: "weg", warnAb: 1 } });
  assert.deepEqual(schlecht.einstellungen, { klasse: 2, letztesKind: "", warnAb: 2 });
  for (const warnAb of [11, 2.5, "3", null]) assert.equal(bereinige({ kinder: [], einstellungen: { warnAb } }).einstellungen.warnAb, 2);
  assert.deepEqual(bereinige({ kinder: [], einstellungen: [1, 2] }).einstellungen, { klasse: 2, letztesKind: "", warnAb: 2 });
});

test("Sicherung: vergebene Karten werden geprüft und nur einmal gespeichert", () => {
  const s = bereinige({ kinder: [{ id: "k1", kuerzel: "A", zugewiesen: [
    { karte: "16/1", seit: "2026-12-04T10:00:00Z" }, { karte: "16/1", seit: "x" }, { karte: "<b>", seit: "" }, { karte: 5 }, null, "12/4",
    { karte: "12/4" }] }] });
  assert.deepEqual(s.kinder[0].zugewiesen, [{ karte: "16/1", seit: "2026-12-04T10:00:00Z" }, { karte: "12/4", seit: "" }]);
  // Hin und zurück über JSON, wie bei der Sicherungsdatei
  assert.deepEqual(bereinige(JSON.parse(JSON.stringify(s))), s);
});

const neuesKind = (id, extra = {}) => ({ id, kuerzel: id.toUpperCase(), klasse: 2, erledigt: [], zugewiesen: [], verlauf: [], ...extra });

test("Vergabe: vergeben, zurücknehmen, erledigen", () => {
  const k = neuesKind("a");
  assert.equal(vergabe.vergebe(k, "16/1", "2026-12-04T10:00:00Z"), true);
  assert.equal(vergabe.vergebe(k, "16/1"), false, "zweimal dieselbe Karte");
  assert.deepEqual(vergabe.vergeben(k).map((z) => z.karte), ["16/1"]);
  vergabe.vergebe(k, "9/6");
  assert.deepEqual(vergabe.vergeben(k).map((z) => z.karte), ["9/6", "16/1"], "nach Bereich sortiert, nicht als Text");
  vergabe.erledige(k, "16/1");
  assert.deepEqual(k.erledigt, ["16/1"]);
  assert.deepEqual(vergabe.vergeben(k).map((z) => z.karte), ["9/6"]);
  vergabe.nimmZurueck(k, "9/6");
  assert.deepEqual(k.zugewiesen, []);
  assert.deepEqual(k.erledigt, ["16/1"], "zurücknehmen heißt nicht erledigt");
  // eine erledigte Karte erneut vergeben öffnet sie wieder
  assert.equal(vergabe.vergebe(k, "16/1"), true);
  assert.deepEqual(k.erledigt, []);
  // Kinder aus älteren Sicherungen ohne Felder
  assert.deepEqual(vergabe.vergeben({ erledigt: undefined }), []);
});

test("Vergabe: Warnung ab einstellbarer Anzahl", () => {
  const [a, b, c, d] = ["a", "b", "c", "d"].map((id) => neuesKind(id));
  for (const k of [a, b, c]) vergabe.vergebe(k, "16/1");
  for (const k of [a, b]) vergabe.vergebe(k, "9/6");
  vergabe.vergebe(d, "12/4");
  const kinder = [a, b, c, d];
  assert.deepEqual(vergabe.mehrfach(kinder, 2).map((m) => [m.karte, m.kinder.length]), [["9/6", 2], ["16/1", 3]]);
  assert.deepEqual(vergabe.mehrfach(kinder, 3).map((m) => m.karte), ["16/1"]);
  assert.deepEqual(vergabe.mehrfach(kinder, 4), []);
  assert.deepEqual(vergabe.mehrfach(kinder, 0), [], "0 = keine Warnung");
  assert.deepEqual(vergabe.andereMit(kinder, "16/1", "a").map((k) => k.id), ["b", "c"]);
  assert.deepEqual(vergabe.andereMit(kinder, "12/4", "d"), []);
  // erledigte Karten zählen nicht mehr mit
  vergabe.erledige(c, "16/1");
  assert.deepEqual(vergabe.mehrfach(kinder, 3), []);
  assert.deepEqual(vergabe.halter(kinder).get("16/1").map((k) => k.id), ["a", "b"]);
});

test("Vergabe: Empfehlungen der Analyse zählen nicht als vergeben", () => {
  const e = analysiere("Bal Sone Hunt", "Ball Sonne Hund", { modus: "woerter", lex });
  const k = neuesKind("a", { verlauf: [{ ergebnis: e }] });
  const empf = vergabe.empfohlen(k);
  assert.ok(empf.length >= 1 && empf.length <= 3, "höchstens drei Schwerpunkte");
  assert.deepEqual(vergabe.vergeben(k), []);
  assert.deepEqual(vergabe.mehrfach([k, neuesKind("b", { verlauf: [{ ergebnis: e }] })], 2), [], "Empfehlungen lösen keine Warnung aus");
  // vergebene Karte steht nicht mehr unter „empfohlen“
  vergabe.vergebe(k, empf[0]);
  assert.ok(!vergabe.empfohlen(k).includes(empf[0]));
  assert.deepEqual(vergabe.empfohlen(neuesKind("c")), []);
});
