// Ordnet jede Abweichung zwischen richtigem und geschriebenem Wort einem Übungsschwerpunkt
// und den passenden Karteikarten zu. Groß-/Kleinschreibung prüft analyse.js.
import { vergleiche, istVokal } from "./regeln.js";

const befund = (fokus, karten, text) => ({ fokus, karten, text });

const MERK_AE = /(ähnlich|bär|dämmer|erwähn|fähig|gähn|geländer|gebärd|käfer|käfig|käse|känguru|kapitän|kräh|lärm|mädchen|mähne|märz|märchen|nämlich|säge|säbel|schräg|schädel|spät|träne|ungefähr|während|wärts)/;
const MERK_AEU = /(säule|knäuel|räusper|sträub)/;
const FUNKTIONSWOERTER = new Set(["und", "ab", "ob", "weg", "mit", "seit", "sind", "bald", "irgend", "jetzt", "ist"]);

// [Wortteil, Karte, besondere Stelle]
const FREMD = [
  ["computer", "43/2", /c/], ["comic", "43/2", /c/g], ["camping", "43/2", /c/], ["clown", "43/6", /c|ow/g],
  ["cool", "43/5", /c|oo/g], ["shirt", "43/7", /sh/], ["shorts", "43/7", /sh/], ["shampoo", "43/7", /sh|oo/g],
  ["teddy", "43/8", /y/], ["baby", "43/8", /y/], ["handy", "43/8", /y/], ["pony", "43/8", /y/], ["hobby", "43/8", /y/], ["party", "43/8", /y/],
  ["joker", "43/4", /j/], ["jeans", "43/4", /j|ea/g], ["job", "43/4", /j/], ["jeep", "43/4", /j|ee/g], ["jogg", "43/4", /j/],
  ["fair", "43/1", /ai/], ["train", "43/1", /ai/], ["creme", "43/3", /c/], ["rekorder", "43/3", /k/], ["recorder", "43/3", /c/],
  ["chef", "44/1", /ch/], ["chance", "44/1", /ch|ce/g], ["champignon", "44/1", /ch|gn/g],
  ["garage", "44/2", /ge/], ["orange", "44/2", /ge/], ["etage", "44/2", /ge/],
  ["foto", "45/1", /f/], ["delfin", "45/1", /f/], ["telefon", "45/1", /f/], ["alphabet", "45/1", /ph/], ["strophe", "45/1", /ph/], ["physik", "45/1", /ph|y/g],
  ["theater", "45/2", /th|ea/g], ["thema", "45/2", /th/], ["thron", "45/2", /th/], ["apotheke", "45/2", /th/], ["mathe", "45/2", /th/], ["thermo", "45/2", /th/],
];

const VORSILBE_VOR = "(?:ge|ver|be|auf|ab|an|aus|ein|mit|vor|zu|nach|er|ent|weg|hin|her|los|zurück)?";
const familie = (stamm) => new RegExp(`^${VORSILBE_VOR}(?:${stamm})`);
// kurze Stämme nur mit Verbendung („gibt“, nicht „Geburtstag“)
const verbfamilie = (stamm) => new RegExp(`^${VORSILBE_VOR}(?:${stamm})(?:e|t|et|st|en|te|ten|ung)?$`);
// [Muster, Schwerpunkte, Karte]
const WORTFAMILIEN = [
  [familie("stell"), ["doppel"], "35/3"], [familie("woll"), ["doppel"], "35/4"], [familie("komm"), ["doppel"], "35/6"],
  [familie("renn"), ["doppel"], "35/8"], [familie("lass|läss"), ["doppel", "ableiten"], "35/12"],
  [familie("essen|esse|isst"), ["doppel"], "35/13"], [familie("wiss|wuss"), ["doppel"], "35/14"],
  [familie("back|bäck"), ["ck_tz", "ableiten"], "38/2"], [familie("guck|kuck"), ["ck_tz"], "38/4"],
  [familie("sitz"), ["ck_tz"], "39/2"], [familie("spiel"), ["ie"], "40/5"], [familie("krieg"), ["ie", "verlaengern"], "40/6"],
  [familie("fahr|fähr"), ["dehnung_h", "ableiten"], "41/6"], [verbfamilie("geh"), ["dehnung_h"], "33/10"],
  [verbfamilie("steh"), ["dehnung_h"], "33/11"], [verbfamilie("freu"), ["dehnung_h"], "33/12"],
  [verbfamilie("sag"), ["verlaengern"], "33/5"], [verbfamilie("geb|gib"), ["verlaengern"], "33/6"], [verbfamilie("leb"), ["verlaengern"], "33/7"],
  [familie("schlaf|schläf"), ["ableiten"], "29/5"], [familie("lauf|läuf"), ["ableiten"], "30/3"],
];

export const CLUSTER = [
  ["schl", "6/6"], ["schr", "7/7"], ["spr", "7/8"], ["str", "7/9"], ["schn", "8/2"], ["schm", "8/3"], ["schw", "8/4"],
  ["bl", "6/1"], ["fl", "6/2"], ["gl", "6/3"], ["kl", "6/4"], ["pl", "6/5"], ["br", "7/1"], ["dr", "7/2"], ["fr", "7/3"],
  ["gr", "7/4"], ["kr", "7/5"], ["pr", "7/6"], ["tr", "7/10"], ["kn", "8/1"], ["zw", "8/5"],
];

const VORSILBEN = ["ver", "vor", "ent", "zer", "hin", "her", "nach", "mit", "weg", "auf", "aus", "ein", "an", "zu", "ge"];

const ORDNEN_DAUER = { a: "36/1", e: "36/2", i: "36/3", o: "36/4", u: "36/5" };
const ORDNEN_STOPP = { a: "36/6", e: "36/7", i: "36/8", o: "36/9", u: "36/10" };
const DOPPELKARTE = { ff: "35/1", ll: "35/2", mm: "35/5", nn: "35/7", pp: "35/9", rr: "35/10", ss: "35/11", tt: "35/15" };

const HOERKARTE = {
  b: ["4/1"], p: ["4/2"], d: ["4/3"], t: ["4/4"], g: ["4/5"], k: ["4/6"], m: ["4/7"], n: ["4/8"], z: ["4/9"],
  h: ["5/1"], j: ["5/7"], r: ["5/8", "5/9"], w: ["9/7"],
};

// langes i, das sich aus der Schreibung allein nicht erkennen lässt
const LANG_MIT_I = new Set("wir mir dir benzin musik fabrik berlin kritik politik".split(" "));
// Karten für Wörter, die lang klingen, aber nur mit „i“ geschrieben werden (Plakat Box I, bei 1/5)
const MERKWORT_I = ["11/5", "13/7", "40/7"];

/** Länge des Selbstlauts an Position i: "lang" oder "kurz" */
export function vokalLaenge(c, i, lex, len = 1) {
  if (len > 1) return "lang";
  if (c[i] === "i") {
    if (LANG_MIT_I.has(c) && i === c.lastIndexOf("i")) return "lang";
    if (i >= 2 && /^ig(e|en|er|es|em|t|te|keit)?$/.test(c.slice(i))) return "kurz"; // lustig, wenige
  }
  const rest = c.slice(i + 1);
  if (rest === "") return "lang";
  if (rest[0] === "h" || rest[0] === "ß" || (c[i] === "i" && rest[0] === "e") || rest[0] === c[i]) return "lang";
  if (/^([bdfgklmnprstz])\1|^(ck|tz|x|ng|nk)/.test(rest)) return "kurz";
  const mitlaute = rest.match(/^[^aeiouäöüy]*/)[0];
  const einheiten = mitlaute.replace(/sch|ch/g, "C");
  if (einheiten.length >= 2 || einheiten === "C") return "kurz";
  if (mitlaute.length < rest.length) return "lang";
  return lex && lex.kennt(c + "e") ? "lang" : "kurz"; // Brot – Brote
}

function vokalKarten(v, laenge, folgt = "") {
  // 1/5 übt das „ie“ – für ein langes i ohne e gehört eine andere Karte dazu
  if (v === "i" && laenge === "lang" && folgt !== "e") return [folgt === "h" ? "13/8" : "11/5"];
  const t = {
    a: ["1/1", "1/2"], e: ["1/3", "1/4"], i: ["1/5", "1/6"], o: ["1/7", "1/8"],
    u: ["1/9", "1/10"], "ö": ["3/1", "3/2"], "ü": ["3/3", "3/4"], "ä": ["13/1", "13/2"],
  }[v];
  return t ? [t[laenge === "lang" ? 0 : 1]] : [];
}

/** steht der Mitlaut an Position i am Silben- oder Wortende? (Auslautverhärtung) */
export function istAuslaut(c, i) {
  if (i === 0) return false;
  const rest = c.slice(i + 1);
  if (rest === "") return true;
  if (istVokal(rest[0]) || rest[0] === c[i]) return false;
  if (/^(lich|ling|los|nis|chen|lein|reich|voll)/.test(rest)) return true;
  return !"lrnh".includes(rest[0]) || /^h[aeiouäöü]/.test(rest); // Wand-hacken, Park-haus
}

function wortart(richtig, c, lex) {
  if (richtig[0] !== c[0] && lex.grossForm(c)) return "nomen";
  if (lex.istVerb(c)) return "verb";
  if (lex.istAdjektiv(c)) return "adjektiv";
  return lex.grossForm(c) ? "nomen" : "";
}

function verlaengern(r, c, i, art, text) {
  const rest = c.slice(i + 1);
  if (r === "s" || r === "z") return befund("verlaengern", ["32/6"], text);
  if (/^(t|st|te|ten|test|tet)$/.test(rest) && art !== "nomen" && art !== "adjektiv") return befund("verlaengern", ["33/3", "33/4"], text);
  if (art === "verb") return befund("verlaengern", ["33/3", "33/4"], text);
  if (rest.length > 2 && !/^(lich|ig)/.test(rest)) return befund("verlaengern", ["33/1", "33/2"], text); // Parkhaus
  if (art === "adjektiv") return befund("verlaengern", "dt".includes(r) ? ["32/3", "32/7"] : ["32/7"], text);
  const karten = "dt".includes(r) ? ["32/1", "32/2"] : "gk".includes(r) ? ["32/4", "32/5"] : ["32/6"];
  return befund("verlaengern", karten, text);
}

function beschreibung(op) {
  if (op.art === "dreher") return `„${op.r}“ vertauscht („${op.g}“)`;
  if (!op.g) return `„${op.r}“ fehlt`;
  if (!op.r) return `„${op.g}“ zu viel`;
  return `„${op.g}“ statt „${op.r}“`;
}

function ueberlappt(op, von, bis) {
  const ende = op.i + Math.max(op.r.length, 1);
  return op.i < bis && ende > von;
}

function pruefeFremd(op, c) {
  for (const [teil, karte, stelle] of FREMD) {
    const start = c.indexOf(teil);
    if (start < 0) continue;
    const muster = new RegExp(stelle.source, "g");
    let m;
    while ((m = muster.exec(teil))) {
      if (ueberlappt(op, start + m.index, start + m.index + m[0].length)) return befund("fremdwoerter", [karte], beschreibung(op));
    }
  }
  return null;
}

function pruefeVorsilbe(op, c, richtig, lex) {
  for (const p of VORSILBEN) {
    if (!c.startsWith(p) || op.i >= p.length) continue;
    const rest = c.slice(p.length);
    if (rest.length < 3) continue;
    const art = wortart(richtig, c, lex);
    const partizip = p === "ge" && richtig === c && /(t|en)$/.test(c) && c.length >= 6;
    const restBekannt = lex.kennt(rest) || lex.kennt(rest + "en") || lex.kennt(rest.replace(/e?t$/, "en"));
    const kurz = ["an", "zu", "auf", "aus", "ein", "ge"].includes(p);
    if (p === "ge") {
      const gNomen = art === "nomen" && (restBekannt || /^geschenk|^gemüse$|^gesicht|^geschicht|^gewitter|^geburt|^gefühl|^gebirg/.test(c));
      if (!partizip && !gNomen) continue;
    } else if (!["ver", "vor", "ent", "zer"].includes(p) && (!restBekannt || (kurz && art !== "verb" && rest.length < 4))) continue;
    let karten;
    if (p === "ge") karten = art === "nomen" ? ["15/3"] : ["15/1", "15/2"];
    else if (p === "ver") karten = art === "verb" ? ["15/4"] : ["15/6", "15/4"];
    else if (p === "vor") karten = art === "verb" ? ["15/5"] : ["15/6", "15/5"];
    else if (["an", "auf", "aus", "ein"].includes(p)) karten = ["15/7"];
    else if (p === "hin") karten = ["15/8"];
    else if (p === "her") karten = ["15/9"];
    else if (["ent", "zer"].includes(p)) karten = ["15/11"];
    else karten = ["15/10"];
    if ((p === "ver" || p === "vor") && op.r === "v") karten.push("9/5");
    return befund("vorsilben", karten, `Vorsilbe „${p}-“: ${beschreibung(op)}`);
  }
  return null;
}

function pruefeEndung(op, c, richtig) {
  const m = c.match(/(eln|ern|el|en|er|in|e)(n|s|t|st)?$/);
  if (!m) return null;
  const suffix = m[1];
  const start = m.index;
  if (c.length < 4 || start < 2 || op.i < start || op.i >= start + suffix.length) return null;
  if (istVokal(c[start - 1]) && suffix !== "er" && suffix !== "en") return null; // „See“, „Knie“
  if (suffix === "in" && !(richtig !== c && c.length >= 6)) return null;
  const karten = {
    e: ["14/1", "14/2"], el: ["14/3", "14/4"], eln: ["14/4", "14/3"], en: ["14/5", "14/6"],
    er: ["14/7", "14/8"], ern: ["14/7", "14/8"], in: ["14/9"],
  }[suffix];
  if (!/[elnra]/.test(op.r + op.g)) return null;
  return befund("endsilben", karten, `Endung „-${suffix}“: ${beschreibung(op)}`);
}

function pruefeCluster(op, c) {
  const einfuegenVokal = !op.r && istVokal(op.g);
  const mitlautFehler = op.r && !istVokal(op.r[0]);
  if (!einfuegenVokal && !mitlautFehler) return null;
  for (const [k, karte] of CLUSTER) {
    let start = c.indexOf(k);
    while (start >= 0) {
      const innen = einfuegenVokal
        ? op.i > start && op.i < start + k.length
        : ueberlappt(op, start, start + k.length);
      // Nur am Silbenanfang: nach dem Cluster folgt ein Selbstlaut
      if (innen && istVokal(c[start + k.length])) return befund("cluster", [karte], `„${k}“: ${beschreibung(op)}`);
      start = c.indexOf(k, start + 1);
    }
  }
  return null;
}

function einordnen(op, c, richtig, lex) {
  const { i, r, g, art: zug } = op;
  const text = beschreibung(op);
  const art = wortart(richtig, c, lex);
  const vorher = c[i - 1] || "";
  const nachher = c[i + r.length] || "";
  const b = (f, k, t = text) => befund(f, k, t);

  const fremd = pruefeFremd(op, c);
  if (fremd) return fremd;
  const vorsilbe = pruefeVorsilbe(op, c, richtig, lex);
  if (vorsilbe) return vorsilbe;
  const endung = pruefeEndung(op, c, richtig);
  if (endung) return endung;

  // Doppelte Mitlaute
  const doppeltWeg = (r.length === 2 && r[0] === r[1] && !istVokal(r[0]) && g === r[0]) ||
    (zug === "fehlt" && !istVokal(r) && (vorher === r || nachher === r));
  if (doppeltWeg) {
    const zwei = r.length === 2 ? r : r + r;
    const start = r.length === 2 || nachher === r ? i : i - 1;
    const v = c[start - 1];
    const karten = [];
    if (DOPPELKARTE[zwei]) karten.push(DOPPELKARTE[zwei]);
    const tafel = ["ll", "mm", "nn"].includes(zwei) ? ORDNEN_DAUER : ["pp", "ss", "tt"].includes(zwei) ? ORDNEN_STOPP : null;
    if (tafel && tafel[v]) karten.push(tafel[v]);
    karten.push("36/11", ...(v === "ä" ? [] : vokalKarten(v, "kurz")));
    return b("doppel", karten, `„${zwei}“ nur einfach geschrieben`);
  }
  const doppeltZuviel = (g.length === 2 && g[0] === g[1] && !istVokal(g[0]) && r === g[0]) ||
    (zug === "zuviel" && !istVokal(g) && g !== "h" && (vorher === g || c[i] === g));
  if (doppeltZuviel) {
    if (g[0] === "s") return b("sz", ["46/1"]);
    const vi = r || c[i - 1] !== g ? i - 1 : i - 2; // Selbstlaut vor dem Mitlaut
    const hoeren = istVokal(c[vi]) ? vokalKarten(c[vi], vokalLaenge(c, vi, lex), c[vi + 1]) : [];
    return b("doppel", ["36/11", ...hoeren], `„${g[0]}${g[0]}“ unnötig verdoppelt`);
  }

  // ck, tz, chs, x
  if (r === "ck") return b("ck_tz", ["ouü".includes(vorher) ? "38/3" : "38/1"]);
  if (r === "k" && (g === "ck" || (zug === "zuviel" && g === "c"))) return b("ck_tz", ["lnr".includes(vorher) ? "38/6" : "38/7"]);
  if (!r && g === "c" && c[i] === "k") return b("ck_tz", ["lnr".includes(vorher) ? "38/6" : "38/7"], "„ck“ statt „k“");
  if (r === "tz") return b("ck_tz", ["ouöü".includes(vorher) ? "39/3" : "39/1"]);
  if ((r === "z" && g === "tz") || (!r && g === "t" && c[i] === "z" && i > 0)) {
    return b("ck_tz", ["lnr".includes(vorher) ? "39/5" : "39/6"], "„tz“ statt „z“");
  }
  if (r === "chs") return b("ck_tz", ["38/8"]);
  if (r === "x") return b("ck_tz", ["38/9"]);

  // i / ie
  if (r === "ie" && ["i", "ih", "ii"].includes(g)) return b("ie", ["40/1", "40/2", "40/3"]);
  if (r === "ie" && g === "ei") return b("ie", ["40/2", "40/1"]);
  if (r === "i" && (g === "ie" || g === "ih")) {
    return vokalLaenge(c, i, lex) === "lang" ? b("ie", MERKWORT_I) : b("vokale", ["1/6"]);
  }
  if (r === "ih") return b("ie", ["13/8"]);
  if (zug === "fehlt" && r === "e" && vorher === "i") return b("ie", ["40/1", "40/2", "40/3"], "„ie“ nur als „i“ geschrieben");
  if (zug === "zuviel" && g === "e" && vorher === "i") {
    return vokalLaenge(c, i - 1, lex) === "lang" ? b("ie", MERKWORT_I, "„ie“ statt „i“") : b("vokale", ["1/6"], "„ie“ statt „i“");
  }

  // Doppelvokale
  if (["aa", "ee", "oo"].includes(r)) return b("doppelvokal", ["42/1", "42/2"]);
  if (r.length === 1 && g === r + r) return b("doppelvokal", ["42/2"]);

  // h
  if (["ah", "eh", "oh"].includes(r) && g.length === 2 && g[0] === g[1]) return b("dehnung_h", ["41/1", "41/2"]);
  if (r === "h" && !g) {
    if (i === 0) return b("konsonanten", ["5/1"]);
    if (istVokal(vorher)) {
      if (nachher && "lmnr".includes(nachher)) return b("dehnung_h", ["41/1", "41/2", "41/3"], "Dehnungs-h fehlt");
      return b("dehnung_h", ["33/9", "33/8"], "silbentrennendes h fehlt");
    }
  }
  if (!r && g === "h") {
    if (i === 0) return b("konsonanten", ["5/1"]);
    if (istVokal(vorher)) return b("dehnung_h", ["41/5", "41/1"], "h zu viel");
  }

  // ä, äu
  if ((r === "ä" && (g === "e" || g === "ee")) || (r === "äu" && ["eu", "oi", "oy", "ei"].includes(g))) {
    const merk = (r === "äu" ? MERK_AEU : MERK_AE).test(c);
    if (merk) return b("merkbuchstaben", ["11/1", "11/2"], `Merkwort mit „${r}“: ${text}`);
    if (r === "äu") return b("ableiten", art === "verb" ? ["30/2", "31/2"] : ["30/1", "31/2"]);
    return b("ableiten", art === "verb" ? ["29/3", "31/1"] : art === "adjektiv" ? ["29/4", "31/1"] : ["29/1", "29/2", "31/1"]);
  }
  if (r === "eu" && g === "äu") return b("ableiten", ["30/1", "2/3"]);
  if (r === "e" && g === "ä") return b("ableiten", ["29/1", ...vokalKarten("e", vokalLaenge(c, i, lex))]);

  // fehlende Pünktchen
  const punkte = { "ä": ["13/1", "13/2"], "ö": ["13/3", "13/4"], "ü": ["13/5", "13/6"] };
  if (punkte[r] && g === { "ä": "a", "ö": "o", "ü": "u" }[r]) {
    const hoeren = r === "ä" ? [] : vokalKarten(r, vokalLaenge(c, i, lex));
    return b("umlaut", [...punkte[r], ...hoeren]);
  }
  if (r === "äu" && g === "au") return b("umlaut", ["13/1", "13/2", "30/1"]);

  // ß / s / ss
  if (r === "ß") return b("sz", i + 1 === c.length ? ["32/10", "46/1"] : ["46/1", "32/10"]);
  if (g === "ß") return b("sz", r === "ss" ? ["46/1", "35/11"] : i + 1 === c.length ? ["32/10", "46/1"] : ["46/1"]);
  if (r === "s" && g === "ss") return b("sz", ["46/1"]);

  // Sp / St
  if (r === "sp" && (g === "schp" || g === "shp")) return b("sp_st", c.startsWith("spr", i) ? ["7/8", "10/1", "10/2"] : ["10/1", "10/2"]);
  if (r === "st" && (g === "scht" || g === "sht")) return b("sp_st", c.startsWith("str", i) ? ["7/9", "10/3", "10/4"] : ["10/3", "10/4"]);
  if (zug === "zuviel" && (g === "c" || g === "ch") && vorher === "s" && "pt".includes(c[i] || "#")) {
    return b("sp_st", c[i] === "p" ? ["10/1", "10/2"] : ["10/3", "10/4"], "„sch“ statt „s“ vor p/t");
  }

  // F, V, W, Pf
  if (r === "v" && g === "f") return b("fvw", ["9/5"]);
  if (r === "v" && g === "w") return b("fvw", ["9/6"]);
  if (r === "f" && (g === "v" || g === "pf")) return b("fvw", ["9/1", "9/2"]);
  if (r === "w" && (g === "v" || g === "f")) return b("fvw", ["9/7"]);
  if (r === "pf" || (zug === "fehlt" && r === "p" && nachher === "f")) return b("fvw", ["9/3", "9/4"]);

  // Qu, C, Ph, Th, y
  if (r === "qu" || (r === "q" && g === "k")) return b("merkbuchstaben", ["11/4"]);
  if (r === "u" && vorher === "q") return b("merkbuchstaben", ["11/4"]);
  if (r === "c" && c[i + 1] !== "h" && c[i + 1] !== "k") return b("merkbuchstaben", ["11/3"]);
  if (r === "ph") return b("fremdwoerter", ["45/1"]);
  if (r === "th") return b("fremdwoerter", ["45/2"]);
  if (r === "y") return b("fremdwoerter", ["43/8"]);
  if (r === "dt") return b("verlaengern", ["32/1", "32/2"]);

  // -ig / -lich
  if (r === "ig" && i + 2 >= c.length - 2) return b("verlaengern", ["32/8"]);
  if (r === "lich") return b("verlaengern", ["32/9"]);
  if (r === "g" && g === "ch") {
    if (c.slice(i - 1, i + 1) === "ig") return b("verlaengern", ["32/8"]);
    return istAuslaut(c, i) ? b("verlaengern", ["32/4", "32/5"]) : b("konsonanten", ["4/5", "5/2"]);
  }
  if (r === "ch" && g === "g" && c.slice(i - 2, i) === "li") return b("verlaengern", ["32/9"]);

  // ng, nk
  if (zug === "zuviel" && g === "g" && vorher === "n" && c[i] === "k") return b("konsonanten", ["5/5", "5/6"], "„ngk“ statt „nk“");
  if (r === "ts" && g === "z") return b("konsonanten", ["4/9", "4/4"]);
  if (r === "ng") {
    if (g === "nk" && istAuslaut(c, i + 1)) return b("verlaengern", ["32/4", "32/5"]);
    return b("konsonanten", ["5/3", "5/4"]);
  }
  if (r === "nk") return b("konsonanten", ["5/5", "5/6"]);

  // Sch, ch
  if (r === "sch") return b("konsonanten", ["4/13", "4/14"]);
  if (r === "ch" || (r === "c" && c[i + 1] === "h")) return b("konsonanten", ["5/2"]);
  if (r === "h" && vorher === "c") {
    return c[i - 2] === "s" ? b("konsonanten", ["4/13", "4/14"]) : b("konsonanten", ["5/2"]);
  }

  // weich / hart
  const partner = { b: "p", p: "b", d: "t", t: "d", g: "k", k: "g" };
  if (r.length === 1 && partner[r] === g) {
    const nk = (r === "g" || r === "k") && vorher === "n";
    if (istAuslaut(c, i) && !FUNKTIONSWOERTER.has(c)) return verlaengern(r, c, i, art, text);
    if (nk) return b("konsonanten", r === "g" ? ["5/3", "5/4"] : ["5/5", "5/6"]);
    return b("konsonanten", [...HOERKARTE[r], ...HOERKARTE[g]]);
  }

  // Verwechslungen b/d, m/n
  if (r === "b" && g === "d") return b("verwechslung", ["12/1", "12/2"]);
  if (r === "d" && g === "b") return b("verwechslung", ["12/3", "12/4"]);
  if (r === "m" && g === "n") return b("verwechslung", ["12/5", "12/6", "4/7"]);
  if (r === "n" && g === "m") return b("verwechslung", ["12/7", "12/8", "4/8"]);

  // s / z
  if (r === "s" && g === "z") {
    if (istAuslaut(c, i)) return verlaengern(r, c, i, art, text);
    return b("konsonanten", i === 0 || istVokal(nachher) ? ["4/11", "4/12"] : ["4/10"]);
  }
  if (r === "z" && (g === "s" || g === "ts")) return b("konsonanten", ["4/9"]);

  // Diphthonge
  const diphthong = { au: "2/1", ei: "2/2", eu: "2/3", ai: "2/2" };
  if (diphthong[r]) return b("vokale", [diphthong[r]]);
  for (const d of ["au", "ei", "eu"]) {
    if (r.length === 1 && istVokal(r) && (c.slice(i, i + 2) === d || c.slice(i - 1, i + 1) === d)) return b("vokale", [diphthong[d]]);
  }

  const cluster = pruefeCluster(op, c);
  if (cluster) return cluster;

  if (zug === "dreher") return b("lautebene", ["27/1", "27/3"]);

  // ng/nk: einzelner Buchstabe fehlt
  if (zug === "fehlt" && ((r === "n" && "gk".includes(nachher)) || ((r === "g" || r === "k") && vorher === "n"))) {
    return b("konsonanten", c.includes("ng") ? ["5/3", "5/4"] : ["5/5", "5/6"]);
  }

  // Selbstlaute
  if (r === "i" && c[i + 1] !== "e" && c[i + 1] !== "h" && vokalLaenge(c, i, lex) === "lang") return b("ie", MERKWORT_I);
  if (r.length === 1 && istVokal(r)) return b("vokale", vokalKarten(r, vokalLaenge(c, i, lex), c[i + 1]));
  if (!r) return b("lautebene", ["27/1", "27/3"]);

  // übrige Mitlaute: Hörkarte des richtigen Buchstabens
  const erster = r[0];
  if (HOERKARTE[erster]) return b("konsonanten", HOERKARTE[erster]);
  if (erster === "s") return b("konsonanten", i === 0 || istVokal(nachher) ? ["4/11", "4/12"] : ["4/10"]);
  return b("lautebene", ["27/1", "27/3"]);
}

/** Alle Befunde (ohne Groß-/Kleinschreibung) für ein Wortpaar */
export function klassifiziere(richtig, geschrieben, lex) {
  const c = richtig.toLowerCase();
  const w = geschrieben.toLowerCase();
  if (c === w) return [];

  if (c === "dass" && w === "das") return [befund("sonderfaelle", ["46/5", "46/4"], "„das“ statt „dass“")];
  if (c === "das" && w === "dass") return [befund("sonderfaelle", ["46/5"], "„dass“ statt „das“")];
  if (c === "man" && w === "mann") return [befund("sonderfaelle", ["46/3"], "„Mann“ statt „man“")];
  if (c === "mann" && w === "man") return [befund("sonderfaelle", ["46/3"], "„man“ statt „Mann“"), befund("doppel", ["35/7", "36/1"], "„nn“ nur einfach geschrieben")];

  const { ops, kosten } = vergleiche(c, w);
  // Völlig anderes Wort: nicht in Einzelfehler zerlegen
  if (kosten > Math.max(2.4, c.length * 0.55)) {
    return [befund("lautebene", ["27/1", "27/3"], "Wort kaum lautgetreu geschrieben")];
  }
  let befunde = [];
  let vorigesEnde = -1, voriger = null;
  for (const op of ops) {
    const f = einordnen(op, c, richtig, lex);
    // nebeneinanderliegende Abweichungen derselben Art sind ein Fehler („Bom“ statt „Baum“)
    const angrenzend = op.i <= vorigesEnde && voriger?.fokus === f.fokus && voriger.karten[0] === f.karten[0];
    vorigesEnde = op.i + op.r.length;
    if (angrenzend) continue;
    voriger = { fokus: f.fokus, karten: [...f.karten] };
    for (const [muster, foki, karte] of WORTFAMILIEN) {
      if (foki.includes(f.fokus) && muster.test(c)) f.karten = [karte, ...f.karten.filter((k) => k !== karte)];
    }
    // je Wort nur ein Befund pro Fremdwortkarte
    const doppelt = befunde.some((x) => x.fokus === f.fokus && (x.text === f.text || (f.fokus === "fremdwoerter" && x.karten[0] === f.karten[0])));
    if (!doppelt) befunde.push(f);
  }
  if (befunde.some((f) => f.fokus === "fremdwoerter")) befunde = befunde.filter((f) => f.fokus !== "lautebene");
  return befunde;
}
