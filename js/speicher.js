// Alle Daten bleiben auf diesem Gerät (localStorage). Nichts wird übertragen.
const SCHLUESSEL = "fehlerteufel-v1";
export const KARTENNUMMER = /^\d{1,2}\/\d{1,3}$/;
/** Einstellungen, die nach dem Schließen der App bleiben sollen */
export const standardEinstellungen = () => ({ klasse: 2, letztesKind: "", warnAb: 2 });
export const leererStand = () => ({ version: 1, kinder: [], faktoren: {}, eigeneWoerter: [], einstellungen: standardEinstellungen() });

let imSpeicher = null;
export let dauerhaft = true;

/** prüft und bereinigt einen (z. B. importierten) Datenstand */
export function bereinige(roh) {
  if (!roh || typeof roh !== "object" || !Array.isArray(roh.kinder)) throw new Error("Keine gültige Sicherungsdatei.");
  const text = (x, max = 20000) => (typeof x === "string" ? x.slice(0, max) : "");
  const liste = (x) => (Array.isArray(x) ? x : []);
  const objekt = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const kinder = roh.kinder.filter((k) => k && typeof k === "object").map((k) => ({
      id: text(k.id, 40) || neueId(),
      kuerzel: text(k.kuerzel, 40) || "?",
      klasse: [1, 2, 3, 4].includes(k.klasse) ? k.klasse : 2,
      erledigt: liste(k.erledigt).map((x) => text(x, 8)),
      // von Hand vergebene Karten, jede Karte höchstens einmal
      zugewiesen: liste(k.zugewiesen)
        .filter((z) => z && typeof z === "object" && typeof z.karte === "string" && KARTENNUMMER.test(z.karte))
        .map((z) => ({ karte: z.karte, seit: text(z.seit, 40) }))
        .filter((z, i, alle) => alle.findIndex((y) => y.karte === z.karte) === i),
      verlauf: liste(k.verlauf).filter((v) => v && v.ergebnis && Array.isArray(v.ergebnis.fehler)).map((v) => ({
        id: text(v.id, 40) || neueId(),
        datum: text(v.datum, 40),
        geschrieben: text(v.geschrieben),
        richtig: text(v.richtig),
        ergebnis: {
          modus: text(v.ergebnis.modus, 20),
          wortzahl: Number(v.ergebnis.wortzahl) || 0,
          falscheWoerter: Number(v.ergebnis.falscheWoerter) || 0,
          gelegenheiten: objekt(v.ergebnis.gelegenheiten),
          rede: objekt(v.ergebnis.rede),
          fehler: v.ergebnis.fehler.filter((f) => f && Array.isArray(f.karten)).map((f) => ({
            fokus: text(f.fokus, 40), karten: f.karten.map((x) => text(x, 8)), text: text(f.text, 200),
            geschrieben: text(f.geschrieben, 100), richtig: text(f.richtig, 100),
            ...(f.zeichen ? { zeichen: text(f.zeichen, 4) } : {}),
          })),
        },
      })),
    }));
  const e = objekt(roh.einstellungen);
  const standard = standardEinstellungen();
  return {
    version: 1,
    faktoren: objekt(roh.faktoren),
    eigeneWoerter: liste(roh.eigeneWoerter).map((w) => text(w, 60)).filter((w) => /^[A-Za-zÄÖÜäöüßé-]+$/.test(w)),
    kinder,
    einstellungen: {
      klasse: [1, 2, 3, 4].includes(e.klasse) ? e.klasse : standard.klasse,
      letztesKind: kinder.some((k) => k.id === e.letztesKind) ? e.letztesKind : "",
      // 0 = keine Warnung
      warnAb: e.warnAb === 0 || (Number.isInteger(e.warnAb) && e.warnAb >= 2 && e.warnAb <= 10) ? e.warnAb : standard.warnAb,
    },
  };
}

export function neueId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function laden() {
  if (imSpeicher) return imSpeicher;
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    imSpeicher = roh ? bereinige(JSON.parse(roh)) : leererStand();
  } catch {
    imSpeicher = leererStand();
    dauerhaft = false;
  }
  return imSpeicher;
}

export function sichern(stand = imSpeicher) {
  imSpeicher = stand;
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(stand));
    dauerhaft = true;
  } catch {
    dauerhaft = false;
  }
  return dauerhaft;
}
