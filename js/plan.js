// Gewichtung der Fehlerschwerpunkte und Auswahl der Karteikarten.
import { SCHWERPUNKTE, KLASSENGEWICHTE } from "./schwerpunkte.js";

const kartenFolge = (a, b) => {
  const [x, y] = a.split("/").map(Number);
  const [u, v] = b.split("/").map(Number);
  return x - u || y - v;
};

function satzzeichenKarten(fehler) {
  const t = new Set(fehler.map((f) => f.zeichen));
  const P = t.has("."), F = t.has("?"), A = t.has("!"), S = t.has("SA");
  if (S && (F || A)) return ["19/15", "19/2"];
  if (S && P) return ["19/3", "19/4", "19/5", "19/6"];
  if (S) return ["19/2", "19/3"];
  if (A && F && P) return ["19/13", "19/14"];
  if (A && F) return ["19/12"];
  if (A && P) return ["19/11"];
  if (F && P) return ["19/8"];
  if (F) return ["19/7", "19/8"];
  if (A) return ["19/9", "19/10"];
  return ["19/1", "19/3"];
}

function redeKarten(fehler, rede, satzfehler) {
  const { stellungen = [], langerVorspann = false, ohneZeichen = false } = rede || {};
  const hat = (s) => stellungen.includes(s);
  if (fehler.every((f) => f.zeichen === ":")) return ["20/1", "20/2", "20/3"];
  if (satzfehler.length) {
    if (hat("hinten")) return ["21/5", "21/6"];
    return satzfehler.some((f) => f.zeichen === "SA") ? ["21/3", "21/4"] : ["21/1", "21/2"];
  }
  let karten;
  if (hat("ohne") && stellungen.length > 1) karten = ["20/15", "20/16"];
  else if (hat("ohne")) karten = ["20/13", "20/14"];
  else if (hat("hinten")) karten = ["20/11", "20/12"];
  else karten = langerVorspann ? ["20/9", "20/10"] : ["20/6", "20/7", "20/8"];
  return ohneZeichen && hat("vorne") && !hat("ohne") ? ["20/4", "20/5", ...karten] : karten;
}

function rangfolge(fehler) {
  const stimmen = new Map();
  for (const f of fehler) {
    f.karten.forEach((k, i) => stimmen.set(k, (stimmen.get(k) || 0) + (i === 0 ? 3 : i === 1 ? 2 : 1)));
  }
  return [...stimmen.keys()].sort((a, b) => stimmen.get(b) - stimmen.get(a) || kartenFolge(a, b));
}

export const STANDARD_EINSTELLUNGEN = { klasse: 2, faktoren: {} };

/**
 * ergebnisse: Liste von Analyseergebnissen (eine oder mehrere aus dem Verlauf eines Kindes)
 * Rückgabe: sortierte Schwerpunkte mit Punktwert und Karten, dazu Zusatzempfehlungen.
 */
export function gewichte(ergebnisse, einstellungen = STANDARD_EINSTELLUNGEN) {
  const gruppen = new Map();
  const gelegenheiten = {};
  let rede = null;
  const stellungen = new Set();
  const alle = [];
  for (const e of ergebnisse) {
    for (const [f, n] of Object.entries(e.gelegenheiten || {})) gelegenheiten[f] = (gelegenheiten[f] || 0) + n;
    for (const f of e.fehler) {
      if (!gruppen.has(f.fokus)) gruppen.set(f.fokus, []);
      gruppen.get(f.fokus).push(f);
      alle.push({ ...f, modus: e.modus });
    }
    if (e.rede?.stellungen?.length) {
      e.rede.stellungen.forEach((s) => stellungen.add(s));
      rede = { ...e.rede };
    }
  }
  if (rede) rede.stellungen = [...stellungen];

  // Abschreibfehler: zusätzlich eigener Schwerpunkt
  const abschrift = alle.filter((f) => f.modus === "abschreiben" && f.fokus !== "abschreiben");
  if (abschrift.length) {
    const karten = abschrift.length < 3 ? ["22/1", "22/2", "22/3"] : ["22/8", "22/9", "22/10", "22/14"];
    const liste = gruppen.get("abschreiben") || [];
    gruppen.set("abschreiben", [...liste, ...abschrift.map((f) => ({ ...f, fokus: "abschreiben", karten }))]);
  }
  for (const f of gruppen.get("abschreiben") || []) if (!f.karten.length) f.karten = ["22/8", "22/9"];

  const gewichtTabelle = KLASSENGEWICHTE[einstellungen.klasse] || KLASSENGEWICHTE[2];
  const klein = gruppen.get("nomen")?.length || 0;
  const gross = gruppen.get("verb_adj")?.length || 0;

  const liste = [];
  for (const [fokus, fehler] of gruppen) {
    const info = SCHWERPUNKTE[fokus] || SCHWERPUNKTE.sonstiges;
    const faktor = einstellungen.faktoren?.[fokus] ?? 1;
    if (faktor === 0) continue;
    const anzahl = fehler.length;
    const moeglich = Math.max(gelegenheiten[fokus] || 0, anzahl);
    const quote = anzahl / moeglich;
    const punkte = anzahl * gewichtTabelle[info.stufe] * faktor * (0.5 + quote);
    let karten;
    if (fokus === "satzzeichen") karten = satzzeichenKarten(fehler);
    else if (fokus === "woertliche_rede") karten = redeKarten(fehler, rede, gruppen.get("satzzeichen") || []);
    else karten = rangfolge(fehler);
    // gemischte Fehler bei der Großschreibung: zusätzlich Textarbeit
    if ((fokus === "nomen" || fokus === "verb_adj") && klein && gross && klein + gross >= 4) {
      karten = [...karten, ...["18/5", "18/6", "18/7"].filter((k) => !karten.includes(k))];
    }
    const beispiele = [];
    for (const f of fehler) {
      const b = f.geschrieben === f.richtig || f.geschrieben === "–" ? f.text : `${f.geschrieben || "∅"} → ${f.richtig || "∅"}`;
      if (!beispiele.includes(b)) beispiele.push(b);
    }
    liste.push({ fokus, name: info.name, stufe: info.stufe, tipp: info.tipp, anzahl, moeglich, quote, punkte, karten, beispiele });
  }
  liste.sort((a, b) => b.punkte - a.punkte || a.stufe - b.stufe);

  // „Jetzt üben“: höchstens drei, bevorzugt wiederholte Fehler mit passender Karte
  const kandidaten = liste.filter((s) => s.karten.length);
  const wiederholt = kandidaten.filter((s) => s.anzahl >= 2);
  const jetzt = [...wiederholt, ...kandidaten.filter((s) => s.anzahl < 2)].slice(0, 3);
  for (const s of liste) s.jetzt = jetzt.includes(s);
  liste.sort((a, b) => Number(b.jetzt) - Number(a.jetzt) || b.punkte - a.punkte);

  // Zusatz: eigenständige Textkorrektur bei längeren Texten
  const zusatz = [];
  const freierText = ergebnisse.some((e) => e.modus === "text" && e.wortzahl >= 20);
  if (freierText && alle.length >= 5) {
    const hat = (f) => gruppen.has(f);
    let karte = "27/1";
    if (hat("woertliche_rede")) karte = "27/19";
    else if ((gruppen.get("satzzeichen") || []).some((f) => f.zeichen === "SA")) karte = "27/17";
    else if (hat("satzzeichen")) karte = "27/15";
    else if (hat("nomen") || hat("verb_adj")) karte = "27/13";
    zusatz.push({ karte, grund: "Eigene Texte selbst kontrollieren" });
  }
  return { schwerpunkte: liste, zusatz };
}

/** erste noch nicht erledigte Karte eines Schwerpunkts */
export function naechsteKarte(schwerpunkt, erledigt = []) {
  return schwerpunkt.karten.find((k) => !erledigt.includes(k)) || null;
}
