// Gewichteter Buchstabenvergleich: typische Kinderfehler sind „billig“, zufällige Abweichungen teuer.
// Dieselbe Funktion dient dem Wortvorschlag (Kosten) und der Fehlerbestimmung (Operationen).

export const VOKALE = "aeiouäöüyé";
export const istVokal = (z) => z !== "" && z !== undefined && VOKALE.includes(z);

// [richtig, geschrieben, Kosten]
const PAARE = [
  ["ie", "i", 0.35], ["i", "ie", 0.5], ["ie", "ih", 0.45], ["ih", "i", 0.4], ["ih", "ie", 0.4], ["ie", "ei", 0.55], ["ei", "ie", 0.55],
  ["aa", "a", 0.4], ["ee", "e", 0.4], ["oo", "o", 0.4], ["aa", "ah", 0.4], ["ee", "eh", 0.4], ["oo", "oh", 0.4],
  ["a", "aa", 0.55], ["e", "ee", 0.55], ["o", "oo", 0.55], ["ah", "aa", 0.5], ["oh", "oo", 0.5], ["eh", "ee", 0.5],
  ["ck", "k", 0.3], ["ck", "kk", 0.3], ["k", "ck", 0.4], ["ck", "c", 0.5], ["ck", "g", 0.7], ["ck", "gg", 0.6],
  ["tz", "z", 0.3], ["tz", "zz", 0.35], ["tz", "ts", 0.45], ["z", "tz", 0.4], ["z", "ts", 0.45], ["z", "s", 0.6], ["tz", "s", 0.8],
  ["chs", "x", 0.4], ["chs", "ks", 0.4], ["chs", "gs", 0.6], ["x", "ks", 0.3], ["x", "chs", 0.5], ["x", "gs", 0.6],
  ["qu", "kw", 0.3], ["qu", "kv", 0.5], ["qu", "qw", 0.4], ["qu", "k", 0.9],
  ["sp", "schp", 0.25], ["st", "scht", 0.25], ["sp", "shp", 0.4], ["st", "sht", 0.4],
  ["sch", "sh", 0.5], ["sch", "ch", 0.6], ["sch", "s", 0.65], ["ch", "sch", 0.5], ["ch", "g", 0.6], ["ch", "k", 0.7], ["ch", "h", 0.8], ["ch", "", 0.9],
  ["ng", "n", 0.7], ["ng", "nk", 0.5], ["ng", "g", 0.8], ["ng", "nng", 0.5], ["nk", "ng", 0.5], ["nk", "nck", 0.5], ["nk", "n", 0.8],
  ["v", "f", 0.4], ["v", "w", 0.5], ["f", "v", 0.45], ["w", "v", 0.5], ["w", "f", 0.9], ["pf", "f", 0.4], ["pf", "p", 0.7], ["f", "pf", 0.7],
  ["ph", "f", 0.3], ["th", "t", 0.35], ["y", "i", 0.4], ["y", "ü", 0.5], ["y", "j", 0.6], ["c", "k", 0.35], ["c", "z", 0.5], ["k", "c", 0.5], ["j", "i", 0.65],
  ["ä", "e", 0.3], ["e", "ä", 0.45], ["äu", "eu", 0.3], ["eu", "äu", 0.45], ["äu", "oi", 0.4], ["eu", "oi", 0.4], ["eu", "oy", 0.5], ["eu", "ei", 0.8],
  ["ei", "ai", 0.35], ["ei", "ay", 0.6], ["ai", "ei", 0.35], ["ei", "ae", 0.7], ["au", "ao", 0.5],
  ["ö", "o", 0.45], ["ü", "u", 0.45], ["ä", "a", 0.45], ["o", "ö", 0.6], ["u", "ü", 0.6], ["a", "ä", 0.6], ["äu", "au", 0.45],
  ["d", "t", 0.45], ["t", "d", 0.45], ["b", "p", 0.45], ["p", "b", 0.45], ["g", "k", 0.45], ["k", "g", 0.45],
  ["b", "d", 0.6], ["d", "b", 0.6], ["m", "n", 0.6], ["n", "m", 0.6],
  ["s", "z", 0.6], ["s", "ß", 0.4], ["ß", "s", 0.35], ["ß", "ss", 0.3], ["ss", "ß", 0.3], ["ß", "z", 0.7], ["s", "ss", 0.45],
  ["er", "a", 0.45], ["el", "l", 0.45], ["en", "n", 0.45], ["el", "le", 0.55], ["er", "ea", 0.55],
  ["ig", "ich", 0.4], ["ig", "ik", 0.45], ["lich", "lig", 0.4], ["lich", "lik", 0.5], ["g", "ch", 0.55], ["dt", "t", 0.4],
  ["h", "", 0.5], ["", "h", 0.55],
  // vokalisiertes r, Mitlauthäufungen, englische Laute
  ["r", "", 0.65], ["l", "", 0.8], ["ow", "au", 0.4], ["oo", "u", 0.55], ["ts", "z", 0.4],
];

for (const k of "bdfgklmnprstz") {
  if (k !== "s") PAARE.push([k + k, k, 0.35], [k, k + k, 0.45]);
  else PAARE.push(["ss", "s", 0.35]);
}

// nach letztem Zeichen der richtigen Teilkette indizieren
const NACH_ENDE = new Map();
for (const [r, g, k] of PAARE) {
  const schluessel = r ? r[r.length - 1] : "";
  if (!NACH_ENDE.has(schluessel)) NACH_ENDE.set(schluessel, []);
  NACH_ENDE.get(schluessel).push([r, g, k]);
}
const NUR_EINFUEGEN = NACH_ENDE.get("") || [];

function ersetzKosten(a, b) {
  return istVokal(a) && istVokal(b) ? 0.9 : 1.1;
}

/**
 * Vergleicht richtiges Wort r mit geschriebenem Wort g (beide kleingeschrieben).
 * Ergebnis: { kosten, ops: [{ art, i, r, g }] }  – i = Position im richtigen Wort.
 */
export function vergleiche(r, g, mitOps = true) {
  const n = r.length, m = g.length, B = m + 1;
  const D = new Float64Array((n + 1) * B).fill(Infinity);
  const Z = mitOps ? new Array((n + 1) * B) : null;
  D[0] = 0;
  const setze = (i, j, wert, zug) => {
    const x = i * B + j;
    if (wert < D[x] - 1e-9) {
      D[x] = wert;
      if (Z) Z[x] = zug;
    }
  };
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      if (i === 0 && j === 0) continue;
      if (i > 0 && j > 0) {
        if (r[i - 1] === g[j - 1]) setze(i, j, D[(i - 1) * B + j - 1], ["gleich", 1, 1]);
        else setze(i, j, D[(i - 1) * B + j - 1] + ersetzKosten(r[i - 1], g[j - 1]), ["ersetzt", 1, 1]);
      }
      if (i > 0) {
        const rl = NACH_ENDE.get(r[i - 1]);
        if (rl) {
          for (const [a, b, k] of rl) {
            if (a.length <= i && b.length <= j && r.startsWith(a, i - a.length) && g.startsWith(b, j - b.length)) {
              setze(i, j, D[(i - a.length) * B + j - b.length] + k, ["regel", a.length, b.length]);
            }
          }
        }
        setze(i, j, D[(i - 1) * B + j] + (istVokal(r[i - 1]) ? 0.9 : 1), ["fehlt", 1, 0]);
      }
      if (j > 0) {
        for (const [, b, k] of NUR_EINFUEGEN) {
          if (b.length <= j && g.startsWith(b, j - b.length)) setze(i, j, D[i * B + j - b.length] + k, ["regel", 0, b.length]);
        }
        setze(i, j, D[i * B + j - 1] + 1, ["zuviel", 0, 1]);
      }
      if (i > 1 && j > 1 && r[i - 1] === g[j - 2] && r[i - 2] === g[j - 1] && r[i - 1] !== r[i - 2]) {
        setze(i, j, D[(i - 2) * B + j - 2] + 0.8, ["dreher", 2, 2]);
      }
    }
  }
  const ergebnis = { kosten: D[n * B + m], ops: [] };
  if (!mitOps) return ergebnis;
  let i = n, j = m;
  while (i > 0 || j > 0) {
    const [art, di, dj] = Z[i * B + j];
    i -= di;
    j -= dj;
    if (art !== "gleich") ergebnis.ops.push({ art, i, j, r: r.slice(i, i + di), g: g.slice(j, j + dj) });
  }
  ergebnis.ops.reverse();
  return ergebnis;
}

export const BEGLEITER = /^(der|die|das|ein|eine)$/i;

/**
 * Einzelwort oder Wörterliste (je Zeile ein Wort, auch mit Artikel: „der Hund“)?
 * Dann ist es kein Satz: Es gibt keinen Satzanfang und keine Satzzeichen zu bewerten.
 */
export function istEinzelwort(text) {
  if (/[!?:"„“”«»]/.test(text)) return false; // „Halt!“ ist ein Satz
  const zeilen = text.normalize("NFC").split("\n").map((z) => z.match(/\p{L}+(?:['’-]\p{L}+)*/gu)).filter(Boolean);
  return zeilen.length > 0 && zeilen.every((w) => w.length === 1 || (w.length === 2 && BEGLEITER.test(w[0])));
}
