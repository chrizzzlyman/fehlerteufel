// Schlägt zu einem Kindertext die richtige Schreibung vor. Die Lehrkraft prüft den Vorschlag.
import { istEinzelwort, vergleiche } from "./regeln.js";

const ARTIKEL = new Set("der die das den dem des ein eine einen einem einer eines mein meine meinen meinem meiner dein deine deinen sein seine seinen seinem ihre ihren unser unsere kein keine keinen im am zum zur ins beim vom".split(" "));
const PRONOMEN = new Set("ich du er sie es wir ihr man".split(" "));
const NICHTS = new Set("nichts etwas viel alles wenig allerlei".split(" "));

// Wörter, die gleich oder ähnlich klingen: immer zur Prüfung anzeigen
const VERWECHSELBAR = [
  ["das", "dass"], ["den", "denn"], ["wen", "wenn"], ["man", "Mann"], ["in", "ihn"], ["im", "ihm"], ["seit", "seid"],
  ["wieder", "wider"], ["viel", "fiel"], ["war", "wahr"], ["mehr", "Meer"], ["Stadt", "statt"], ["isst", "ist"],
  ["fast", "fasst"], ["bis", "biss"], ["Rad", "Rat"], ["Wal", "Wahl"], ["Seite", "Saite"],
  ["Boot", "bot"], ["weiß", "weis"], ["schon", "schön"], ["Feld", "fällt"], ["fiel", "Fell"], ["Tür", "Dur"],
];

export function lautschluessel(wort) {
  return wort.toLowerCase()
    .replace(/schp/g, "sp").replace(/scht/g, "st")
    .replace(/äu|eu|oi|oy/g, "oi").replace(/ei|ai|ay/g, "ai")
    .replace(/ä/g, "e").replace(/ö/g, "o").replace(/ü|y/g, "u").replace(/ß/g, "s")
    .replace(/ph|pf|v/g, "f").replace(/qu|kv/g, "kw").replace(/ck/g, "k").replace(/tz|ts/g, "z")
    .replace(/chs|ks|gs/g, "x").replace(/th|dt/g, "t").replace(/ie|ih/g, "i")
    .replace(/([aeiou])h/g, "$1")
    .replace(/er$/, "a").replace(/e([ln])$/, "$1")
    .replace(/d/g, "t").replace(/b/g, "p").replace(/g/g, "k")
    .replace(/(.)\1+/g, "$1");
}

const BITS = "abcdefghijklmnopqrstuvwxyz";
function maske(s) {
  let m = 0;
  for (let i = 0; i < s.length; i++) {
    const p = BITS.indexOf(s[i]);
    if (p >= 0) m |= 1 << p;
  }
  return m;
}
function bits(x) {
  let n = 0;
  while (x) {
    x &= x - 1;
    n++;
  }
  return n;
}

const zeile0 = new Int16Array(64), zeile1 = new Int16Array(64);
function distanz(a, b, grenze) {
  if (a.length > 60 || b.length > 60) return 99;
  let alt = zeile0, neu = zeile1;
  for (let j = 0; j <= b.length; j++) alt[j] = j;
  for (let i = 1; i <= a.length; i++) {
    neu[0] = i;
    let min = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(alt[j] + 1, neu[j - 1] + 1, alt[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      neu[j] = v;
      if (v < min) min = v;
    }
    if (min > grenze) return 99;
    [alt, neu] = [neu, alt];
  }
  return alt[b.length];
}

const strafe = (rang) => 0.15 * Math.log10(rang + 30);
const gross = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const istGross = (w) => w.charAt(0) !== w.charAt(0).toLowerCase();

export class Vorschlag {
  constructor(lex) {
    this.lex = lex;
    this.index = null;
    this.speicher = new Map();
  }

  baueIndex() {
    this.index = this.lex.eintraege.map((e) => {
      const s = lautschluessel(e.klein);
      return { e, s, m: maske(s) };
    });
  }

  /** wie kandidaten(), bevorzugt aber die vom Kind gewählte Groß-/Kleinschreibung leicht */
  sortiert(w) {
    const g = istGross(w);
    const bonus = (k) => k.wertung - (istGross(k.wort) === g ? 0.08 : 0);
    return [...this.kandidaten(w.toLowerCase())].sort((a, b) => bonus(a) - bonus(b));
  }

  /** beste Kandidaten für ein unbekanntes oder zweifelhaftes Wort */
  kandidaten(klein) {
    if (this.speicher.has(klein)) return this.speicher.get(klein);
    if (!this.index) this.baueIndex();
    const s = lautschluessel(klein), m = maske(s);
    const grenze = s.length <= 3 ? 1 : s.length <= 6 ? 2 : 3;
    const vor = [];
    for (const k of this.index) {
      if (Math.abs(k.s.length - s.length) > grenze || bits(k.m ^ m) > grenze + 1) continue;
      const d = distanz(s, k.s, grenze);
      if (d <= grenze) vor.push([d * 1.0 + strafe(k.e.rang), k.e]);
    }
    vor.sort((a, b) => a[0] - b[0]);
    const liste = vor.slice(0, 250).map(([, e]) => {
      const { kosten, ops } = vergleiche(e.klein, klein);
      // mehrere gleichzeitige Fehler sind unwahrscheinlicher als einer
      return { wort: e.wort, kosten, rang: e.rang, wertung: kosten + 0.15 * Math.max(0, ops.length - 1) + strafe(e.rang) };
    });
    liste.sort((a, b) => a.wertung - b.wertung);
    this.speicher.set(klein, liste);
    return liste;
  }

  /** zusammengesetztes Nomen aus zwei (ggf. falsch geschriebenen) Teilen */
  zusammengesetzt(klein) {
    let beste = null;
    for (let i = 3; i <= klein.length - 3; i++) {
      const a = klein.slice(0, i), b = klein.slice(i);
      const ohneE = this.lex.grossForm(a + "e"); // Schule – Schul|ranzen
      const ka = this.lex.grossForm(a) ? { wort: this.lex.grossForm(a).wort, kosten: 0 }
        : ohneE ? { wort: ohneE.wort.slice(0, -1), kosten: 0.1 }
        : this.kandidaten(a).find((k) => istGross(k.wort) && k.kosten <= 0.5);
      if (!ka) continue;
      const bf = this.lex.grossForm(b);
      const kb = bf ? { wort: bf.wort, kosten: 0 } : this.kandidaten(b).find((k) => istGross(k.wort) && k.kosten <= 0.5);
      if (!kb) continue;
      const kosten = ka.kosten + kb.kosten + 0.3;
      if (!beste || kosten < beste.kosten) beste = { wort: ka.wort + kb.wort.toLowerCase(), kosten };
    }
    return beste;
  }

  /** zwei bekannte Wörter, die das Kind zusammengeschrieben hat */
  getrennt(klein) {
    for (let i = 2; i <= klein.length - 2; i++) {
      const a = this.lex.formen(klein.slice(0, i))[0], b = this.lex.formen(klein.slice(i))[0];
      if (a && b && a.rang < 600 && b.rang < 6000) return `${a.wort} ${b.wort}`;
    }
    return null;
  }

  nurNomen(w) {
    return !!this.lex.grossForm(w.toLowerCase()) && !this.lex.kleinForm(w.toLowerCase());
  }

  /** Vorschlag für ein einzelnes Wort (ohne Satzanfang) */
  wort(w, { davor = "", davor2 = "", danach = "", mitten = false, einzeln = false } = {}) {
    const klein = w.toLowerCase();
    const formen = this.lex.formen(klein);
    if (formen.length) {
      const g = this.lex.grossForm(klein), k = this.lex.kleinForm(klein);
      let wahl, offen = false;
      if (g && !k) wahl = g.wort;
      else if (k && !g) wahl = k.wort;
      else if (PRONOMEN.has(davor)) wahl = k.wort;
      else if (ARTIKEL.has(davor2) && this.lex.istAdjektiv(davor) && !k.art) wahl = g.wort; // den großen …
      else if (ARTIKEL.has(davor)) wahl = danach && this.lex.grossForm(danach) && !this.lex.kleinForm(danach) ? k.wort : g.wort;
      else if (einzeln) {
        // ohne Satz entscheidet die Häufigkeit („schule“ → Schule, „essen“ und „leben“ bleiben klein)
        const grundform = k.art.includes("v") && k.klein.endsWith("n");
        wahl = istGross(w) || g.rang * 2 < k.rang || (g.rang < k.rang && !grundform) ? g.wort : k.wort;
        offen = true;
      } else wahl = istGross(w) ? g.wort : k.wort;
      if ((davor === "nach" || davor === "zu") && klein === "hause") wahl = "Hause";
      else if (NICHTS.has(davor) && /es$/.test(klein) && k?.art.includes("a")) wahl = gross(klein); // etwas Neues
      const rang = Math.min(...formen.map((e) => e.rang));
      const alternativen = g && k ? [wahl === g.wort ? k.wort : g.wort] : [];
      // seltenes Wort, aber ein viel häufigeres klingt fast gleich („Hunt“ – „Hund“)
      if (rang > 2000) {
        const liste = this.sortiert(w).filter((x) => x.wort.toLowerCase() !== klein);
        const besser = liste.find((x) => (x.kosten <= 0.4 && x.rang * 20 < rang) || (rang > 12000 && x.kosten <= 0.9 && x.rang * 8 < rang));
        if (besser) {
          const weitere = liste.filter((x) => x !== besser && x.kosten <= 1).slice(0, 3).map((x) => x.wort);
          return { wort: besser.wort, unsicher: true, alternativen: [wahl, ...alternativen, ...weitere] };
        }
      }
      return { wort: wahl, unsicher: offen && wahl !== w, alternativen };
    }

    const liste = this.sortiert(w);
    const grenze = Math.max(1.0, Math.min(3.2, klein.length * 0.45));
    let beste = liste.find((k) => k.kosten <= grenze);
    if ((!beste || beste.kosten > 0.9) && klein.length >= 6) {
      const z = this.zusammengesetzt(klein);
      if (z && (!beste || z.kosten < beste.kosten)) beste = z;
    }
    if ((!beste || beste.kosten > 0.9) && klein.length >= 5) {
      const t = this.getrennt(klein);
      if (t) return { wort: t, unsicher: true, alternativen: beste ? [beste.wort, w] : [w] };
    }
    const nah = liste.slice(0, 8).filter((k) => !beste || k.kosten <= (beste.kosten ?? 1) + 0.8);
    const alternativen = [...new Set(nah.map((k) => k.wort))].filter((x) => x !== beste?.wort).slice(0, 4);
    if (!beste) return { wort: w, unsicher: true, unbekannt: true, alternativen };
    const zweite = liste.find((k) => k.wort.toLowerCase() !== beste.wort.toLowerCase());
    // unbekannter Name mitten im Satz: lieber stehen lassen als „verschlimmbessern“
    if (mitten && istGross(w) && beste.kosten > 0.5) return { wort: w, unsicher: true, unbekannt: true, alternativen };
    const unsicher = beste.kosten > 0.9 || (!!zweite && zweite.wertung - (beste.kosten + strafe(beste.rang ?? 20000)) < 0.15);
    return { wort: beste.wort, unsicher, alternativen: [...alternativen, w] };
  }

  /**
   * Korrigiert einen ganzen Text. Satzzeichen und Zeilen bleiben, wie das Kind sie gesetzt hat.
   * Rückgabe: { korrigiert, pruefen: [{ nr, geschrieben, vorschlag, alternativen, unsicher }] }
   */
  text(eingabe, modus = "text", einzel = modus === "woerter" || istEinzelwort(eingabe)) {
    const text = eingabe.normalize("NFC");
    const treffer = [...text.matchAll(/[A-Za-zÄÖÜäöüßé]+(?:['’-][A-Za-zÄÖÜäöüßé]+)*/g)];
    const teile = [];
    let ende = 0, nr = 0;
    const pruefen = [];
    let vorigesWort = "", vorvorigesWort = "";
    for (let i = 0; i < treffer.length; i++) {
      const m = treffer[i];
      let roh = m[0];
      let bis = m.index + roh.length;
      const zwischen = text.slice(ende, m.index);
      const satzanfang = !einzel && (nr === 0 || /[.!?]["“”«»]?\s*["„“«»]?\s*$|:\s*["„“«»]\s*$/.test(zwischen));
      const naechstes = treffer[i + 1];
      const nurLeer = naechstes && /^[ \t]+$/.test(text.slice(bis, naechstes.index));

      // getrennt geschriebene Teile eines Wortes („ge malt“)
      let vorschlag = null;
      if (modus !== "woerter" && nurLeer) {
        const zusammen = roh + naechstes[0];
        const einTeilUnbekannt = !this.lex.kennt(roh) || !this.lex.kennt(naechstes[0]);
        if (einTeilUnbekannt && this.lex.kennt(zusammen) && (roh.length <= 4 || !this.lex.kennt(roh))) {
          roh = `${roh} ${naechstes[0]}`;
          bis = naechstes.index + naechstes[0].length;
          vorschlag = { wort: this.lex.formen(zusammen)[0].wort, unsicher: true, alternativen: [roh] };
          i++;
        }
      }
      const davor = /[.!?,;:]/.test(zwischen) ? "" : vorigesWort;
      // zwei Nomen, die zusammen ein Wort sind („Fuß ball“)
      if (!vorschlag && modus !== "woerter" && nurLeer && this.nurNomen(roh) && this.nurNomen(naechstes[0])) {
        const ganz = this.lex.grossForm(roh + naechstes[0]);
        if (ganz) {
          const einzeln = `${roh} ${naechstes[0]}`;
          roh = einzeln;
          bis = naechstes.index + naechstes[0].length;
          vorschlag = { wort: ganz.wort, unsicher: true, alternativen: [einzeln] };
          i++;
        }
      }
      vorschlag ||= this.wort(roh, {
        davor, davor2: davor ? vorvorigesWort : "", mitten: !einzel && !satzanfang, einzeln: einzel,
        danach: nurLeer ? naechstes[0].toLowerCase() : "",
      });
      let wort = vorschlag.wort;
      let alternativen = [...vorschlag.alternativen];
      if (satzanfang && !vorschlag.unbekannt) {
        wort = gross(wort);
        alternativen = alternativen.map((a) => (a === roh ? a : gross(a)));
      }
      let unsicher = vorschlag.unsicher;
      for (const paar of VERWECHSELBAR) {
        const j = paar.findIndex((p) => p.toLowerCase() === wort.toLowerCase());
        if (j >= 0) {
          const andere = paar[1 - j];
          alternativen.unshift(satzanfang ? gross(andere) : andere);
          unsicher = true;
        }
      }
      teile.push(zwischen, wort);
      if (wort !== roh || unsicher) {
        pruefen.push({ nr, geschrieben: roh, vorschlag: wort, alternativen: [...new Set(alternativen)].filter((a) => a !== wort).slice(0, 5), unsicher });
      }
      nr += wort.split(" ").length;
      vorvorigesWort = davor;
      vorigesWort = wort.toLowerCase();
      ende = bis;
    }
    teile.push(text.slice(ende));
    const korrigiert = teile.join("");
    // „ge malt“ wird erst durch die Korrektur zum Einzelwort
    if (!einzel && istEinzelwort(korrigiert)) return this.text(eingabe, modus, true);
    return { korrigiert, pruefen };
  }
}
