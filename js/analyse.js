// Vergleicht den Kindertext mit der geprüften richtigen Fassung und sammelt Befunde.
import { vergleiche, istEinzelwort, BEGLEITER } from "./regeln.js";
import { klassifiziere, vokalLaenge, CLUSTER } from "./klassifizieren.js";

const MUSTER = /([A-Za-zÄÖÜäöüßé]+(?:['’-][A-Za-zÄÖÜäöüßé]+)*)|(\d+)|(\.{3}|…|[.!?:;,])|(["„“”«»])/g;

export function tokenisiere(text) {
  const tokens = [];
  let m;
  MUSTER.lastIndex = 0;
  const norm = text.normalize("NFC").replace(/,,|''/g, '"'); // zwei Kommas als Anführungszeichen unten
  while ((m = MUSTER.exec(norm))) {
    if (m[1]) tokens.push({ t: m[1], art: "w" });
    else if (m[2]) tokens.push({ t: m[2], art: "n" });
    else if (m[3]) tokens.push({ t: m[3].length > 1 || m[3] === "…" ? "." : m[3], art: "z" });
    else tokens.push({ t: '"', art: "z" });
  }
  return tokens;
}

const gemerkt = new Map();
function abstand(r, g) {
  const a = r.toLowerCase(), b = g.toLowerCase();
  const lang = Math.max(a.length, b.length);
  if (Math.abs(a.length - b.length) > lang * 0.7) return 1; // viel zu verschieden, nicht erst rechnen
  const schluessel = a + "|" + b;
  let wert = gemerkt.get(schluessel);
  if (wert === undefined) {
    if (gemerkt.size > 50000) gemerkt.clear();
    wert = vergleiche(a, b, false).kosten / lang;
    gemerkt.set(schluessel, wert);
  }
  return wert;
}
// Zusammenschreibung kommt nur bei ähnlicher Länge und ähnlichem Anfang in Frage
const koennteEins = (ganz, teile) => Math.abs(ganz.length - teile.length) <= 3 &&
  abstand(ganz.slice(0, 2), teile.slice(0, 2)) <= 0.5;

function paarKosten(g, r) {
  if (g.art !== r.art) return Infinity;
  if (g.art === "w") {
    if (g.t === r.t) return 0;
    if (g.t.toLowerCase() === r.t.toLowerCase()) return 0.05;
    return Math.min(1.9, 0.2 + abstand(r.t, g.t) * 2);
  }
  if (g.t === r.t) return 0;
  return g.art === "z" ? 0.5 : 1;
}

const lueckenKosten = (t) => (t.art === "z" ? 0.4 : 1);

/** Ordnet Wörter und Zeichen beider Fassungen einander zu: [{ g: [tokens], r: [tokens] }] */
export function ausrichten(G, R) {
  const n = G.length, m = R.length, B = m + 1;
  const D = new Float64Array((n + 1) * B).fill(Infinity);
  const Z = new Array((n + 1) * B);
  D[0] = 0;
  const setze = (i, j, wert, di, dj) => {
    if (wert < D[i * B + j]) {
      D[i * B + j] = wert;
      Z[i * B + j] = [di, dj];
    }
  };
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      if (i && j) setze(i, j, D[(i - 1) * B + j - 1] + paarKosten(G[i - 1], R[j - 1]), 1, 1);
      if (i) setze(i, j, D[(i - 1) * B + j] + lueckenKosten(G[i - 1]), 1, 0);
      if (j) setze(i, j, D[i * B + j - 1] + lueckenKosten(R[j - 1]), 0, 1);
      if (i > 1 && j && G[i - 1].art === "w" && G[i - 2].art === "w" && R[j - 1].art === "w" &&
        koennteEins(R[j - 1].t, G[i - 2].t + G[i - 1].t)) {
        const a = abstand(R[j - 1].t.replace(/-/g, ""), G[i - 2].t + G[i - 1].t);
        if (a < 0.35) setze(i, j, D[(i - 2) * B + j - 1] + 0.3 + a * 2, 2, 1);
      }
      if (i && j > 1 && G[i - 1].art === "w" && R[j - 1].art === "w" && R[j - 2].art === "w" &&
        koennteEins(G[i - 1].t, R[j - 2].t + R[j - 1].t)) {
        const a = abstand(R[j - 2].t + R[j - 1].t, G[i - 1].t);
        if (a < 0.35) setze(i, j, D[(i - 1) * B + j - 2] + 0.3 + a * 2, 1, 2);
      }
    }
  }
  const paare = [];
  let i = n, j = m;
  while (i || j) {
    const [di, dj] = Z[i * B + j];
    paare.push({ g: G.slice(i - di, i), r: R.slice(j - dj, j), j: j - dj });
    i -= di;
    j -= dj;
  }
  return paare.reverse();
}

// ---------- Groß- und Kleinschreibung ----------
const woerter = (s) => new Set(s.split(" "));
const ZEITNAMEN = woerter("montag dienstag mittwoch donnerstag freitag samstag sonnabend sonntag januar februar märz april mai juni juli august september oktober november dezember frühling sommer herbst winter");
const TAGESZEITEN = woerter("abend morgen mittag nacht nachmittag vormittag");
const ZEITADVERBIEN = woerter("abends morgens mittags nachts nachmittags vormittags montags dienstags mittwochs donnerstags freitags samstags sonntags");
const ARTIKEL = woerter("der die das den dem des ein eine einen einem einer eines mein meine meinen meinem meiner dein deine deinen deinem sein seine seinen seinem ihr ihre ihren ihrem unser unsere unseren unserem kein keine keinen keinem im am zum zur ins beim vom ans aufs");
const NAMEN = woerter("anna ben emma emil finn lea leon lena lara luca luis lukas mia mila noah paul lina leo felix jonas max moritz tim tom sara sarah marie maria sophie sofia hanna hannah elias ali mehmet ayse yusuf zoe nina julia laura david jan nico lisa tina susi peter bello waldi mieze fiffi luna balu");
const ORTE = woerter("deutschland österreich schweiz türkei italien spanien frankreich polen russland kasachstan england amerika afrika asien europa australien berlin hamburg münchen köln frankfurt stuttgart wien kiel bremen hannover leipzig dresden");
const ABSTRAKT = woerter("angst freude glück spaß wut liebe mut ruhe frieden idee traum wunsch hunger durst trauer ärger pech hoffnung freundschaft langeweile");
const EREIGNIS = /(fest|geburtstag|party|feier|ausflug|ferien|weihnachten|ostern|urlaub|reise|turnier|pause)$/;
const ANREDE_SIE = woerter("Sie Ihnen Ihr Ihre Ihren Ihrem Ihrer");
const ANREDE_DU = woerter("Du Dich Dir Dein Deine Deinen Deinem Deiner Ihr Euch Euer Eure");
const NICHTS = woerter("nichts etwas wenig viel alles allerlei manches");

function nomenArt(richtig, davor, davor2, lex) {
  const c = richtig.toLowerCase();
  if (ZEITNAMEN.has(c)) return ["16/7"];
  if (TAGESZEITEN.has(c)) {
    if (["gestern", "heute", "vorgestern", "morgen", "übermorgen"].includes(davor)) return ["16/10"];
    return ["16/11"];
  }
  if (NICHTS.has(davor) && /(es|e)$/.test(c) && lex.istAdjektiv(c.replace(/es$|e$/, ""))) return ["16/12"];
  if (/(heit|keit)(en)?$/.test(c)) return ["16/13"];
  if (c.length >= 6 && /(ung|nis)(en|se|sen)?$/.test(c)) return ["16/14"];
  if (/n$/.test(c) && lex.istVerb(c)) {
    if (["beim", "zum", "vom"].includes(davor)) return ["16/16"];
    if (["das", "ein", "kein", "dieses"].includes(davor)) return ["16/15"];
  }
  if (NAMEN.has(c)) return ["16/3"];
  if (ORTE.has(c)) return ["16/4"];
  if (ABSTRAKT.has(c)) return ["16/5"];
  if (EREIGNIS.test(c)) return ["16/6"];
  if (ARTIKEL.has(davor2) && lex.istAdjektiv(davor)) return ["16/8"];
  if (ARTIKEL.has(davor)) return ["16/1"];
  return ["16/2"];
}

const hatGross = (w) => w[0] !== w[0].toLowerCase();
// sehen in der Wortliste wie Nomen aus, sind am Satzanfang aber meist keine
const SCHEINNOMEN = woerter("ich du er sie es wir ihr sein paar mal bitte danke halt los morgen heute gestern vorgestern übermorgen links rechts samt trotz wegen falls hallo hi tschüss juhu hurra aua oh ach na nanu hui huch igitt pfui psst tja okay ok");
const HILFSVERBEN = woerter("ist war sind waren hat hatte haben hatten kann konnte will wollte wird wurde soll sollte muss musste darf durfte möchte");

/** Am Satzanfang ist jedes Wort groß – ist es auch von sich aus ein Nomen? Im Zweifel nein. */
export function istNomen(richtig, danach, lex) {
  const c = richtig.toLowerCase();
  if (!hatGross(richtig) || ARTIKEL.has(c) || SCHEINNOMEN.has(c)) return false;
  const g = lex.grossForm(c), k = lex.kleinForm(c);
  if (k && !g) return false;
  // Aufforderung („Spiel mit mir“): nur Nomen, wenn gleich ein Verb folgt („Spiel macht Spaß“)
  const folgtVerb = HILFSVERBEN.has(danach.toLowerCase()) || (!!danach && !hatGross(danach) && lex.istVerb(danach));
  if ((lex.istVerb(c + "en") || lex.istVerb(c + "n")) && !folgtVerb) return false;
  if (!k) return true; // auch unbekannte Wörter: meist Namen oder Zusammensetzungen
  if (danach && hatGross(danach)) return false; // „Liebe Oma“
  const grundform = k.art.includes("v") && k.klein.endsWith("n"); // „Essen“, „Leben“
  return g.rang * 2 < k.rang || (g.rang < k.rang && !grundform);
}
const alleGross = (w) => w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase();

function grossKlein(g, r, kontext, lex) {
  if (alleGross(g) && !alleGross(r)) return null; // reine Großbuchstabenschrift nicht werten
  const gG = hatGross(g), rG = hatGross(r);
  if (gG === rG) return null;
  const { davor, davor2, satzanfang, einzel, erstes } = kontext;
  const c = r.toLowerCase();
  if (einzel && erstes && BEGLEITER.test(r)) return null; // „Der Hund“ als Eintrag: beides ist in Ordnung
  if (rG) {
    if (satzanfang) return { fokus: "satzzeichen", zeichen: "SA", karten: ["19/2"], text: "Satzanfang klein" };
    if (c === "mal") return { fokus: "sonderfaelle", karten: ["46/2"], text: "„Mal“ großschreiben" };
    if (!einzel && ANREDE_SIE.has(r)) return { fokus: "sonderfaelle", karten: ["46/6"], text: "Anrede großschreiben" };
    if (ANREDE_DU.has(r)) return { fokus: "sonderfaelle", karten: ["46/7"], text: "Anrede im Brief" };
    return { fokus: "nomen", karten: nomenArt(r, davor, davor2, lex), text: "Nomen kleingeschrieben" };
  }
  if (c === "mal") return { fokus: "sonderfaelle", karten: ["46/2"], text: "„mal“ kleinschreiben" };
  if (ZEITADVERBIEN.has(c)) return { fokus: "nomen", karten: ["16/11"], text: "Zeitwort wie „abends“ großgeschrieben" };
  if (lex.istVerb(c)) return { fokus: "verb_adj", karten: ["17/1", "18/1"], text: "Verb großgeschrieben" };
  if (lex.istAdjektiv(c)) {
    return { fokus: "verb_adj", karten: einzel ? ["17/5", "17/6"] : ["17/6", "17/5"], text: "Adjektiv großgeschrieben" };
  }
  return { fokus: "verb_adj", karten: ["18/5"], text: "Wort fälschlich großgeschrieben" };
}

// ---------- Zusammen / getrennt ----------
function zusammenGetrennt(g, r, lex) {
  if (g.length === 2) { // Kind trennt, richtig ist ein Wort
    const wort = r[0].t, c = wort.toLowerCase();
    let karten;
    if (/^(hinein|hindurch|heraus|herum)/.test(c)) karten = ["17/2"];
    else if (lex.istVerb(c) && /^(mit|vorbei|über|los|ab|vor|weg|auf|zurück|hin|nach|an)/.test(c)) karten = ["17/3"];
    else if (hatGross(wort) && lex.istVerb(g[1].t.toLowerCase())) karten = ["16/17"];
    else if (hatGross(wort)) karten = ["16/9", "25/9"];
    else if (lex.istAdjektiv(c)) karten = ["17/7"];
    else karten = [];
    return { fokus: "getrennt", karten, text: "ein Wort, nicht zwei" };
  }
  const [a, b] = r.map((t) => t.t);
  let karten = [];
  if (lex.istVerb(b.toLowerCase())) {
    if (hatGross(a)) karten = ["16/17"];
    else if (lex.istVerb(a.toLowerCase())) karten = ["17/4"];
  }
  return { fokus: "getrennt", karten, text: "zwei Wörter, nicht eins" };
}

// ---------- Gelegenheiten (wie oft kam das Phänomen vor?) ----------
function zaehleGelegenheiten(richtig, danach, satzanfang, lex, modus, z) {
  const c = richtig.toLowerCase();
  const plus = (f) => (z[f] = (z[f] || 0) + 1);
  plus("vokale");
  plus("konsonanten");
  plus("lautebene");
  if (modus === "abschreiben") plus("abschreiben");
  if (CLUSTER.some(([k]) => c.includes(k))) plus("cluster");
  if (/[bdmn]/.test(c)) plus("verwechslung");
  if (/[äöü]/.test(c)) plus("umlaut");
  if (c.length >= 4 && /(e|el|en|er|in)$/.test(c)) plus("endsilben");
  if (/^(ge|ver|vor|ent|zer|an|auf|aus|ein|hin|her|nach|mit|weg|zu)[a-zäöü]{3}/.test(c)) plus("vorsilben");
  if (/^(sp|st)|(ver|ge|be|auf|an|aus)(sp|st)/.test(c)) plus("sp_st");
  if (/v|w|pf|^f/.test(c)) plus("fvw");
  if (/c(?![hk])|qu|ä/.test(c)) plus("merkbuchstaben");
  if (/([bdfgklmnprt])\1|ss/.test(c)) plus("doppel");
  if (/ck|tz|x|chs/.test(c)) plus("ck_tz");
  if (/ie/.test(c) || /i/.test(c) && vokalLaenge(c, c.indexOf("i"), lex) === "lang") plus("ie");
  if (/[aeiouäöü]h([lmnraeiouäöü]|t?$|st$)/.test(c)) plus("dehnung_h");
  if (/aa|ee|oo/.test(c)) plus("doppelvokal");
  if (/[bdg](t|st|s)?$|ig|lich$|[bdg](?=[bcdfgkmpstvwz])/.test(c)) plus("verlaengern");
  if (/ä/.test(c)) plus("ableiten");
  if (/ß|ss|s$/.test(c)) plus("sz");
  if (satzanfang) plus("satzzeichen");
  if (hatGross(richtig) && (!satzanfang || istNomen(richtig, danach, lex))) plus("nomen");
  if (!hatGross(richtig) && (lex.istVerb(c) || lex.istAdjektiv(c))) plus("verb_adj");
  if (["das", "dass", "man", "mann", "mal"].includes(c)) plus("sonderfaelle");
  if (/c(?![hk])|y|ph|th|^chef|garage/.test(c)) plus("fremdwoerter");
  if (c.length >= 9) plus("getrennt");
}

// ---------- Wörtliche Rede: Stellung des Begleitsatzes ----------
function redeStellungen(R) {
  const stellungen = new Set();
  let offen = false, vorne = false, langerVorspann = false;
  for (let i = 0; i < R.length; i++) {
    if (R[i].t !== '"') continue;
    if (!offen) {
      vorne = i > 0 && R[i - 1].t === ":";
      if (vorne) {
        let n = 0;
        for (let k = i - 2; k >= 0 && !/^[.!?"]$/.test(R[k].t); k--) n++;
        if (n > 4) langerVorspann = true;
      }
    } else {
      let k = i + 1;
      if (R[k]?.t === ",") k++;
      const hinten = R[k]?.art === "w" && !hatGross(R[k].t);
      if (vorne) stellungen.add("vorne");
      if (hinten) stellungen.add("hinten");
      if (!vorne && !hinten) stellungen.add("ohne");
    }
    offen = !offen;
  }
  return { stellungen: [...stellungen], langerVorspann };
}

const ZEICHENNAME = { ".": "Punkt", "?": "Fragezeichen", "!": "Ausrufezeichen", ":": "Doppelpunkt", '"': "Anführungszeichen", ",": "Komma", ";": "Strichpunkt" };

// „Hund Baum Maus“: nur Nomen ohne Satzschlusszeichen ist eine Wörterliste
function istNomenliste(tokens, lex) {
  const w = tokens.filter((t) => t.art === "w");
  return w.length > 1 && !tokens.some((t) => /^[.!?:"]$/.test(t.t)) &&
    w.every((t) => hatGross(t.t) && !ARTIKEL.has(t.t.toLowerCase()) && lex.grossForm(t.t.toLowerCase()));
}

/**
 * modus: "text" (frei geschrieben) | "diktat" | "abschreiben" | "woerter"
 * beobachtungen: Liste aus "spiegel_bd", "spiegel_s", "punkte"
 */
export function analysiere(geschrieben, richtig, { modus = "text", lex, beobachtungen = [] }) {
  const G = tokenisiere(geschrieben);
  const R = tokenisiere(richtig);
  const einzel = modus === "woerter" || istEinzelwort(richtig) || istNomenliste(R, lex);
  const satz = !einzel;
  const paare = ausrichten(satz ? G : G.filter((t) => t.art !== "z"), satz ? R : R.filter((t) => t.art !== "z"));
  const Rg = satz ? R : R.filter((t) => t.art !== "z");

  // Satzanfänge in der richtigen Fassung
  const anfang = new Array(Rg.length).fill(false);
  let neu = true;
  Rg.forEach((t, i) => {
    if (t.art === "w") {
      anfang[i] = satz && neu;
      neu = false;
    } else if (/^[.!?]$/.test(t.t)) neu = true;
    else if (t.t === '"' && Rg[i - 1]?.t === ":") neu = true;
    else if (/^[,:]$/.test(t.t)) neu = false;
    else if (t.t === '"' && Rg[i + 1] && (Rg[i + 1].t === "," || (Rg[i + 1].art === "w" && !hatGross(Rg[i + 1].t)))) neu = false;
  });

  const fehler = [];
  const anzeige = [];
  const gelegenheiten = {};
  const hinweise = [];
  let nr = 0;
  const neuerFehler = (f, g, r, ziel) => {
    const eintrag = { id: ++nr, geschrieben: g, richtig: r, ...f };
    fehler.push(eintrag);
    ziel.push(eintrag.id);
  };

  const folgewort = (i) => (Rg[i + 1]?.art === "w" ? Rg[i + 1].t : "");
  Rg.forEach((t, i) => {
    if (t.art === "w") zaehleGelegenheiten(t.t, folgewort(i), anfang[i], lex, modus, gelegenheiten);
    else if (/^[.!?]$/.test(t.t)) gelegenheiten.satzzeichen = (gelegenheiten.satzzeichen || 0) + 1;
    else if (t.t === '"' || t.t === ":") gelegenheiten.woertliche_rede = (gelegenheiten.woertliche_rede || 0) + 1;
    else if (t.t === ",") gelegenheiten.komma = (gelegenheiten.komma || 0) + 1;
  });

  const hatRede = Rg.some((t) => t.t === '"');

  for (const paar of paare) {
    const { g, r, j } = paar;
    const gText = g.map((t) => t.t).join(" ");
    const rText = r.map((t) => t.t).join(" ");
    const ids = [];
    const zeichen = (r[0] || g[0]).art === "z";
    anzeige.push({ geschrieben: gText, richtig: rText, zeichen, ids });

    if (zeichen) {
      if (gText === rText) continue;
      const mark = r[0]?.t ?? g[0].t;
      const text = !g.length ? `${ZEICHENNAME[mark]} fehlt` : !r.length ? `${ZEICHENNAME[mark]} zu viel` : `${ZEICHENNAME[g[0].t]} statt ${ZEICHENNAME[mark]}`;
      const fokus = mark === "," || mark === ";" ? "komma" : mark === '"' || (mark === ":" && hatRede) ? "woertliche_rede" : mark === ":" ? "sonstiges" : "satzzeichen";
      neuerFehler({ fokus, karten: [], zeichen: mark, text }, gText, rText, ids);
      continue;
    }
    if (!g.length || !r.length) {
      if (modus === "abschreiben" || modus === "diktat") {
        const fokus = modus === "abschreiben" ? "abschreiben" : "sonstiges";
        neuerFehler({ fokus, karten: [], text: g.length ? "Wort zu viel" : "Wort fehlt" }, gText, rText, ids);
      } else {
        hinweise.push(g.length ? `„${gText}“ steht nur im Kindertext – nicht gewertet.` : `„${rText}“ fehlt im Kindertext – nicht gewertet.`);
      }
      continue;
    }
    if (r[0].art === "n") continue;

    const kontext = {
      davor: Rg[j - 1]?.t.toLowerCase() || "",
      davor2: Rg[j - 2]?.t.toLowerCase() || "",
      satzanfang: anfang[j],
      einzel,
      erstes: j === 0 || BEGLEITER.test(r[0].t),
    };

    if (g.length === 2 || r.length === 2) {
      neuerFehler(zusammenGetrennt(g, r, lex), gText, rText, ids);
      const ganzG = g.map((t) => t.t).join("");
      const ganzR = r.map((t) => t.t).join("");
      for (const f of klassifiziere(ganzR, ganzG, lex)) neuerFehler(f, gText, rText, ids);
      continue;
    }

    const gk = grossKlein(g[0].t, r[0].t, kontext, lex);
    if (gk) neuerFehler(gk, gText, rText, ids);
    // Nomen am Satzanfang: Satzanfang UND Nomen üben
    if (gk?.zeichen === "SA" && istNomen(r[0].t, folgewort(j), lex)) {
      neuerFehler({ fokus: "nomen", karten: nomenArt(r[0].t, kontext.davor, kontext.davor2, lex), text: "Nomen kleingeschrieben" }, gText, rText, ids);
    }
    for (const f of klassifiziere(r[0].t, g[0].t, lex)) neuerFehler(f, gText, rText, ids);
  }

  // Beobachtungen vom Blatt (lassen sich nicht abtippen)
  const beob = {
    spiegel_bd: { fokus: "verwechslung", karten: ["12/1", "12/3"], text: "b/d spiegelverkehrt (beobachtet)" },
    spiegel_s: { fokus: "verwechslung", karten: ["12/9", "12/10"], text: "S/s spiegelverkehrt (beobachtet)" },
    punkte: { fokus: "umlaut", karten: ["13/8", "13/1", "13/3", "13/5"], text: "i-/Umlautpunkte vergessen (beobachtet)" },
  };
  for (const b of beobachtungen) if (beob[b]) neuerFehler({ ...beob[b] }, "–", "–", []);

  const wortzahl = Rg.filter((t) => t.art === "w").length;
  const falsch = anzeige.filter((a) => !a.zeichen && a.ids.length).length;
  const { stellungen, langerVorspann } = redeStellungen(Rg);
  return {
    modus,
    wortzahl,
    falscheWoerter: Math.min(falsch, wortzahl),
    fehler,
    anzeige,
    gelegenheiten,
    hinweise,
    rede: { stellungen, langerVorspann, ohneZeichen: !G.some((t) => t.t === '"') },
  };
}
