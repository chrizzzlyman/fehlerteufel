// Kartenvergabe: Welche Karte hat welches Kind gerade? Reine Funktionen ohne Oberfläche.
//
// Gezählt werden nur Karten, die du von Hand vergeben hast (kind.zugewiesen). Das entspricht den Karten,
// die wirklich bei einem Kind liegen. Die Empfehlungen der Analyse werden getrennt davon angezeigt.
import { gewichte, naechsteKarte } from "./plan.js";

const teile = (nr) => nr.split("/").map(Number);
/** Sortierung nach Bereich, dann nach Karte (9/6 vor 12/4) */
export const nachNummer = (a, b) => {
  const [a1, a2] = teile(a);
  const [b1, b2] = teile(b);
  return a1 - b1 || a2 - b2;
};

/** Von Hand vergebene Karten eines Kindes, die noch nicht erledigt sind */
export const vergeben = (kind) =>
  (kind.zugewiesen || []).filter((z) => !(kind.erledigt || []).includes(z.karte)).sort((a, b) => nachNummer(a.karte, b.karte));

/** Karten, die die Analyse gerade empfiehlt und die noch nicht vergeben sind (je „Jetzt üben“ die nächste) */
export function empfohlen(kind, faktoren = {}, verlaufFuerPlan = 5) {
  const letzte = (kind.verlauf || []).slice(-verlaufFuerPlan);
  if (!letzte.length) return [];
  const plan = gewichte(letzte.map((v) => v.ergebnis), { klasse: kind.klasse, faktoren });
  const eigene = new Set(vergeben(kind).map((z) => z.karte));
  const karten = [];
  for (const s of plan.schwerpunkte) {
    if (!s.jetzt) continue;
    const nr = naechsteKarte(s, kind.erledigt || []);
    if (nr && !eigene.has(nr) && !karten.includes(nr)) karten.push(nr);
  }
  return karten.sort(nachNummer);
}

/** Karte → Kinder, die sie gerade haben (nur vergebene Karten) */
export function halter(kinder) {
  const karten = new Map();
  for (const k of kinder) {
    for (const z of vergeben(k)) {
      if (!karten.has(z.karte)) karten.set(z.karte, []);
      karten.get(z.karte).push(k);
    }
  }
  return karten;
}

/** Karten, die mindestens `warnAb` Kinder haben. warnAb 0 bedeutet: nie warnen. */
export function mehrfach(kinder, warnAb) {
  if (!warnAb) return [];
  return [...halter(kinder)]
    .filter(([, wer]) => wer.length >= warnAb)
    .map(([karte, wer]) => ({ karte, kinder: wer }))
    .sort((a, b) => nachNummer(a.karte, b.karte));
}

/** Kinder, die eine Karte außer `kindId` haben */
export const andereMit = (kinder, karte, kindId) =>
  kinder.filter((k) => k.id !== kindId && vergeben(k).some((z) => z.karte === karte));

/** Karte vergeben. Gibt false zurück, wenn das Kind sie schon hat. */
export function vergebe(kind, karte, jetzt = new Date().toISOString()) {
  kind.zugewiesen ||= [];
  if (kind.zugewiesen.some((z) => z.karte === karte)) return false;
  // eine erledigte Karte erneut zu vergeben öffnet sie wieder
  kind.erledigt = (kind.erledigt || []).filter((x) => x !== karte);
  kind.zugewiesen.push({ karte, seit: jetzt });
  return true;
}

/** Vergabe zurücknehmen (die Karte gilt dann nicht als erledigt) */
export function nimmZurueck(kind, karte) {
  kind.zugewiesen = (kind.zugewiesen || []).filter((z) => z.karte !== karte);
}

/** Karte ist geschafft: Vergabe endet, die Karte steht unter „Erledigte Karten“ */
export function erledige(kind, karte) {
  nimmZurueck(kind, karte);
  kind.erledigt ||= [];
  if (!kind.erledigt.includes(karte)) kind.erledigt.push(karte);
}
