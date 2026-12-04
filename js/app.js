// Oberfläche. Eingaben werden nie als HTML eingefügt (nur als Text).
import lexikonText from "../data/lexikon.js";
import { Lexikon } from "./lexikon-index.js";
import { Vorschlag } from "./vorschlag.js";
import { analysiere } from "./analyse.js";
import { gewichte, naechsteKarte } from "./plan.js";
import { KARTEN, BEREICHE, BOXEN, boxVonBereich, kartenName } from "./karten.js";
import { tippFuer, SCHWERPUNKTE, STUFEN } from "./schwerpunkte.js";
import * as speicher from "./speicher.js";
import * as vergabe from "./vergabe.js";

const VERLAUF_FUER_PLAN = 5;
// Die eingebettete Vorschau darf weder drucken noch Dateien herunterladen
const VORSCHAU = globalThis.FEHLERTEUFEL_VORSCHAU === true;
const MODI = [["text", "Freier Text"], ["diktat", "Diktat"], ["abschreiben", "Abschrift"], ["woerter", "Einzelwörter"]];
// je Textart: Erklärung, Platzhalter im Schreibfeld und Weg ohne Vorschlag
const MODUS_HILFE = {
  text: ["Frei geschrieben, zum Beispiel eine Geschichte.", "Genau so abtippen …", "Selbst korrigieren"],
  diktat: ["Die Vorlage kannst du unter dem Textfeld einfügen.", "Genau so abtippen …", "Diktatvorlage einfügen"],
  abschreiben: ["Die Vorlage kannst du unter dem Textfeld einfügen.", "Genau so abtippen …", "Abschreibvorlage einfügen"],
  woerter: ["Ein Wort je Zeile, auch mit Artikel wie „der Hund“.", "Ein Wort je Zeile …", "Selbst korrigieren"],
};

let stand = speicher.laden();
let lex, vorschlag;
function baueWortschatz() {
  lex = new Lexikon(lexikonText, stand.eigeneWoerter);
  vorschlag = new Vorschlag(lex);
}
baueWortschatz();

// ---------- kleine Helfer ----------
function h(tag, attrs = {}, ...kinder) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k in el && typeof v !== "string") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  // auch 0 aus „liste.length && …“ nicht anzeigen
  el.append(...kinder.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false && x !== 0));
  return el;
}
const $ = (id) => document.getElementById(id);
const leeren = (el, ...neu) => {
  el.replaceChildren(...neu.flat(Infinity).filter(Boolean));
  return el;
};
const datum = (iso) => new Date(iso).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
const kind = (id) => stand.kinder.find((k) => k.id === id);

let meldungsUhr;
function melde(text, dauer = 3500) {
  const m = $("meldung");
  m.textContent = text;
  m.classList.add("da");
  clearTimeout(meldungsUhr);
  meldungsUhr = setTimeout(() => m.classList.remove("da"), dauer);
}
function sichern() {
  if (!speicher.sichern(stand)) melde("Achtung: Dieser Browser speichert nicht dauerhaft. Bitte Sicherung herunterladen.");
  aktualisiereWarnpunkt();
}

/** roter Punkt an „Kinder“, solange eine Karte an zu viele Kinder vergeben ist */
function aktualisiereWarnpunkt() {
  const n = vergabe.mehrfach(stand.kinder, stand.einstellungen.warnAb).length;
  const knopf = document.querySelector('nav button[data-ansicht="kinder"]');
  knopf.toggleAttribute("data-warnung", n > 0);
  if (n) knopf.setAttribute("aria-label", `Kinder, ${n === 1 ? "1 Karte" : `${n} Karten`} mehrfach vergeben`);
  else knopf.removeAttribute("aria-label");
}

/** Knopf, der erst beim zweiten Tippen ausführt */
function loeschKnopf(text, aktion) {
  let scharf = false;
  const k = h("button", {
    type: "button", class: "leise gefahr",
    onclick: () => {
      if (scharf) return aktion();
      scharf = true;
      k.textContent = "Wirklich? Nochmal tippen";
      setTimeout(() => { scharf = false; k.textContent = text; }, 3000);
    },
  }, text);
  return k;
}

const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const aufzaehlung = (namen) => (namen.length > 1 ? `${namen.slice(0, -1).join(", ")} und ${namen.at(-1)}` : namen[0]);
const meineKarten = (k) => (k ? vergabe.vergeben(k).map((z) => z.karte) : []);
const avatar = (k) => h("span", { class: "avatar", "aria-hidden": "true" },
  (k.kuerzel.replace(/[^\p{L}\p{N}]/gu, "") || k.kuerzel).slice(0, 2).toUpperCase());
const teufel = () => document.querySelector(".kopf .teufel").cloneNode(true);

// ---------- Zustand der Prüfansicht ----------
const pruefung = { kindId: kind(stand.einstellungen.letztesKind) ? stand.einstellungen.letztesKind : "", modus: "text", schritt: 1, basis: null, pruefen: [], ergebnis: null, ausgenommen: new Set(), gespeichert: null };

function einstellungenFuer(k) {
  return { klasse: k?.klasse || stand.einstellungen.klasse, faktoren: stand.faktoren };
}

/** Kind für die Prüfansicht wählen und für den nächsten Start merken */
function waehleKind(id) {
  pruefung.kindId = id;
  stand.einstellungen.letztesKind = id;
  sichern();
}

// ---------- Kind anlegen ----------
function kindFormular(fertig) {
  const name = h("input", { type: "text", maxlength: "20", placeholder: "Kürzel, z. B. M.K.", "aria-label": "Kürzel des Kindes" });
  const klasse = h("select", { "aria-label": "Klassenstufe" }, [1, 2, 3, 4].map((n) => h("option", { value: n, selected: n === stand.einstellungen.klasse }, `Klasse ${n}`)));
  const form = h("form", {
    class: "zeile",
    onsubmit: (e) => {
      e.preventDefault();
      const kuerzel = name.value.trim();
      if (!kuerzel) return name.focus();
      const k = { id: speicher.neueId(), kuerzel, klasse: Number(klasse.value), erledigt: [], zugewiesen: [], verlauf: [] };
      stand.kinder.push(k);
      sichern();
      fertig(k);
    },
  }, name, klasse, h("button", { type: "submit" }, "Anlegen"));
  return form;
}

function zeigeKindwahl() {
  const k = kind(pruefung.kindId);
  const wahl = h("select", {
    id: "kindwahl", "aria-label": "Kind",
    onchange: (e) => { waehleKind(e.target.value); zeigeKindwahl(); if (pruefung.ergebnis) zeigeErgebnis(); },
  },
    h("option", { value: "" }, "Ohne Kind"),
    stand.kinder.map((x) => h("option", { value: x.id, selected: x.id === pruefung.kindId }, x.kuerzel)));
  // Klassenstufe des gewählten Kindes, ohne Kind die allgemeine Einstellung. Beides bleibt gespeichert.
  const aktuell = k ? k.klasse : stand.einstellungen.klasse;
  const klasse = h("select", {
    id: "klasse-wahl", "aria-label": k ? `Klassenstufe von ${k.kuerzel}` : "Klassenstufe",
    onchange: (e) => {
      const n = Number(e.target.value);
      if (k) k.klasse = n; else stand.einstellungen.klasse = n;
      sichern();
      zeigeKindwahl();
      if (pruefung.ergebnis) zeigeErgebnis();
    },
  }, [1, 2, 3, 4].map((n) => h("option", { value: n, selected: n === aktuell }, `Klasse ${n}`)));
  const neu = h("button", {
    type: "button", class: "leise",
    onclick: () => {
      const ziel = $("neues-kind");
      leeren(ziel, ziel.firstChild ? null : kindFormular((nk) => { waehleKind(nk.id); leeren(ziel); zeigeKindwahl(); }));
    },
  }, "+ Kind");
  leeren($("kindzeile"), wahl, klasse, neu);
}

function zeigeModi() {
  leeren($("modi"), MODI.map(([wert, name]) => h("label", { class: "wahl" },
    h("input", {
      type: "radio", name: "modus", value: wert, checked: pruefung.modus === wert,
      onchange: () => { pruefung.modus = wert; erklaereModus(); verwerfeErgebnis(); },
    }), h("span", {}, name))));
  erklaereModus();
}

function erklaereModus() {
  const [hilfe, platzhalter, selbst] = MODUS_HILFE[pruefung.modus];
  $("selbst").textContent = selbst;
  $("modus-hilfe").textContent = hilfe;
  $("kindtext").placeholder = platzhalter;
}

// ---------- Die drei Schritte ----------
const schluessel = () => `${pruefung.modus}\n${$("kindtext").value.trim()}`;

function aktualisiereStufen() {
  for (const b of document.querySelectorAll(".stufen button")) {
    const n = Number(b.dataset.schritt);
    b.disabled = (n === 2 && !$("kindtext").value.trim() && !$("richtigtext").value.trim()) || (n === 3 && !pruefung.ergebnis);
    if (n === pruefung.schritt) b.setAttribute("aria-current", "step");
    else b.removeAttribute("aria-current");
  }
}

function zeigeSchritt(n) {
  pruefung.schritt = n;
  $("schritt-1").hidden = n !== 1;
  $("schritt-2").hidden = n !== 2;
  $("ergebnis").hidden = n !== 3;
  if (n === 2) {
    $("original").textContent = $("kindtext").value.trim() || "(noch nichts abgetippt)";
    zeigeVeraltet();
  }
  aktualisiereStufen();
  window.scrollTo(0, 0);
}

/** Warnt, wenn die richtige Fassung nicht mehr zum Kindertext passt */
function zeigeVeraltet() {
  const veraltet = pruefung.basis !== null && pruefung.basis !== schluessel() && $("richtigtext").value.trim();
  leeren($("veraltet"), veraltet ? [
    h("p", {}, "Kindertext oder Textart wurden geändert. Die richtige Fassung unten ist noch die alte."),
    h("div", { class: "zeile" },
      h("button", { type: "button", onclick: (e) => mitWartezeit(e.currentTarget, erzeugeVorschlag) }, "Neu vorschlagen"),
      h("button", { type: "button", class: "leise", onclick: () => { pruefung.basis = schluessel(); zeigeVeraltet(); } }, "Fassung behalten")),
  ] : null);
}

function selbstEingeben() {
  if (!$("kindtext").value.trim()) return melde("Bitte zuerst den Kindertext eintippen.");
  // ein alter Vorschlag zu einem anderen Text soll nicht stehen bleiben
  if (pruefung.basis !== schluessel()) {
    $("richtigtext").value = "";
    pruefung.pruefen = [];
    zeigePruefliste();
    verwerfeErgebnis();
    pruefung.basis = schluessel();
  }
  zeigeSchritt(2);
  $("richtigtext").focus();
}

function neuAnfangen() {
  $("kindtext").value = "";
  $("richtigtext").value = "";
  pruefung.pruefen = [];
  pruefung.basis = null;
  zeigePruefliste();
  verwerfeErgebnis();
  for (const c of document.querySelectorAll("input[name=beob]")) c.checked = false;
  zeigeSchritt(1);
}

// ---------- Vorschlag ----------
function mitWartezeit(knopf, arbeit) {
  const alt = knopf.textContent;
  knopf.disabled = true;
  knopf.textContent = "Einen Moment …";
  setTimeout(() => {
    try {
      arbeit();
    } catch (e) {
      console.error(e);
      melde("Das hat nicht geklappt: " + e.message);
    } finally {
      knopf.disabled = false;
      knopf.textContent = alt;
    }
  }, 30);
}

function erzeugeVorschlag() {
  const eingabe = $("kindtext").value.trim();
  if (!eingabe) return melde("Bitte zuerst den Kindertext eintippen.");
  const { korrigiert, pruefen } = vorschlag.text(eingabe, pruefung.modus);
  $("richtigtext").value = korrigiert;
  pruefung.pruefen = pruefen;
  pruefung.basis = schluessel();
  zeigePruefliste();
  verwerfeErgebnis();
  zeigeSchritt(2);
}

const WORTMUSTER = /[A-Za-zÄÖÜäöüßé]+(?:['’-][A-Za-zÄÖÜäöüßé]+)*/g;

/** ersetzt im richtigen Text das nr-te Wort (oder das erste passende) */
function ersetzeWort(nr, alt, neu) {
  const feld = $("richtigtext");
  const text = feld.value;
  const woerter = [...text.matchAll(WORTMUSTER)];
  const laenge = alt.split(" ").length;
  const passt = (i) => woerter.slice(i, i + laenge).map((m) => m[0]).join(" ") === alt;
  let i = passt(nr) ? nr : -1;
  for (let d = 1; i < 0 && d < woerter.length; d++) i = passt(nr - d) ? nr - d : passt(nr + d) ? nr + d : -1;
  if (i < 0) return false;
  const von = woerter[i].index;
  const letztes = woerter[i + laenge - 1];
  feld.value = text.slice(0, von) + neu + text.slice(letztes.index + letztes[0].length);
  // nachfolgende Wortnummern anpassen („zwei Wörter“ <-> „ein Wort“)
  const versatz = neu.split(" ").length - laenge;
  if (versatz) for (const p of pruefung.pruefen) if (p.nr > nr) p.nr += versatz;
  return true;
}

function merkeWort(wort) {
  if (!/^[A-Za-zÄÖÜäöüßé-]+$/.test(wort) || stand.eigeneWoerter.includes(wort)) return;
  stand.eigeneWoerter.push(wort);
  sichern();
  baueWortschatz();
  melde(`„${wort}“ gemerkt.`);
}

function zeigePruefliste() {
  const liste = pruefung.pruefen;
  if (!liste.length) return leeren($("pruefliste"));
  leeren($("pruefliste"),
    h("h3", {}, "Diese Wörter kontrollieren"),
    h("p", { class: "hinweis" }, "Tippe jeweils auf die richtige Schreibung."),
    h("ul", { class: "pruefen" }, liste.map((p) => {
      const optionen = [...new Set([p.vorschlag, ...p.alternativen, p.geschrieben])];
      return h("li", { class: p.unsicher ? "unsicher" : "" },
        h("span", { class: "kindwort" }, p.geschrieben),
        h("span", { class: "chips" }, optionen.map((o) => h("button", {
          type: "button", class: "chip", "aria-pressed": String(o === p.vorschlag),
          onclick: () => {
            if (o === p.vorschlag) return;
            if (!ersetzeWort(p.nr, p.vorschlag, o)) return melde("Wort im Text nicht gefunden – bitte direkt im Textfeld ändern.");
            p.vorschlag = o;
            zeigePruefliste();
            verwerfeErgebnis();
          },
        }, o))),
        p.vorschlag === p.geschrieben && !lex.kennt(p.geschrieben) &&
          h("button", { type: "button", class: "leise", onclick: () => merkeWort(p.geschrieben) }, "ins Wörterbuch"));
    })));
}

// ---------- Analyse ----------
function verwerfeErgebnis() {
  pruefung.ergebnis = null;
  pruefung.gespeichert = null;
  pruefung.ausgenommen.clear();
  leeren($("ergebnis"));
  if (pruefung.schritt === 3) zeigeSchritt($("richtigtext").value.trim() ? 2 : 1);
  else aktualisiereStufen();
}

function analysieren() {
  const geschrieben = $("kindtext").value.trim();
  const richtig = $("richtigtext").value.trim();
  if (!geschrieben) return melde("Bitte zuerst den Kindertext eintippen.");
  if (!richtig) return melde("Bitte erst die richtige Fassung erzeugen oder eintippen.");
  const beobachtungen = [...document.querySelectorAll("input[name=beob]:checked")].map((x) => x.value);
  verwerfeErgebnis();
  pruefung.ergebnis = analysiere(geschrieben, richtig, { modus: pruefung.modus, lex, beobachtungen });
  pruefung.texte = { geschrieben, richtig };
  zeigeErgebnis();
  zeigeSchritt(3);
}

const gewertet = () => ({ ...pruefung.ergebnis, fehler: pruefung.ergebnis.fehler.filter((f) => !pruefung.ausgenommen.has(f.id)) });

/** Hinweis, wenn andere Kinder dieselbe Karte schon haben. Warnung ab der eingestellten Anzahl. */
function kartenHinweis(k, nr, meine) {
  if (!k) return null;
  const andere = vergabe.andereMit(stand.kinder, nr, k.id).map((x) => x.kuerzel);
  if (!andere.length) return null;
  const gesamt = andere.length + 1;
  const warnAb = stand.einstellungen.warnAb;
  const warnung = warnAb > 0 && gesamt >= warnAb;
  const satz = `Diese Karte ist ${meine ? "auch" : "schon"} an ${aufzaehlung(andere)} vergeben`;
  const zusatz = !warnung ? "" : meine ? ` (zusammen ${gesamt} Kinder)` : `. Mit ${k.kuerzel} wären es ${gesamt} Kinder`;
  return { warnung, text: `${warnung ? "Achtung: " : ""}${satz}${zusatz}.` };
}

const hinweisZeile = (hinweis) => hinweis && h("p", { class: hinweis.warnung ? "kartenhinweis achtung" : "kartenhinweis" }, hinweis.text);

/** aktionen: { kind, beiErledigt, beiVergeben }. Ohne Kind gibt es keine Vergabe. */
function kartenBlock(s, erledigt, aktionen = {}) {
  const { kind: k, beiErledigt, beiVergeben } = aktionen;
  const naechste = naechsteKarte(s, erledigt);
  const weitere = s.karten.filter((x) => x !== naechste);
  const tipp = h("p", { class: "tipp" }, h("b", {}, "Tipp für das Kind: "), kindertipp(s, erledigt));
  if (!s.karten.length) return [h("p", { class: "hinweis" }, "Dafür gibt es keine Karte in den Boxen."), tipp];
  const box = KARTEN[naechste]?.box;
  const meine = !!k && !!naechste && meineKarten(k).includes(naechste);
  return [
    naechste
      ? h("div", { class: "karte-jetzt" },
        h("span", { class: `box box${box}` }, BOXEN[box]),
        h("div", { class: "karte-kopf" },
          h("strong", {}, h("small", {}, "Karte "), naechste),
          h("div", { class: "karte-aktionen" },
            meine && h("span", { class: "vergeben-marke" }, "Vergeben ✓"),
            !meine && beiVergeben && h("button", { type: "button", class: "leise", onclick: () => beiVergeben(naechste) }, "Vergeben"),
            beiErledigt && h("button", { type: "button", class: "leise", onclick: () => beiErledigt(naechste) }, "Erledigt ✓"))),
        hinweisZeile(kartenHinweis(k, naechste, meine)),
        h("div", { class: "karte-text" }, h("p", { class: "titel" }, KARTEN[naechste]?.titel), tipp))
      : [h("p", { class: "hinweis" }, "Alle vorgeschlagenen Karten sind erledigt."), tipp],
    weitere.length && h("details", {},
      h("summary", {}, `Weitere Karten danach (${weitere.length})`),
      h("ol", {}, weitere.map((x) => h("li", { class: erledigt.includes(x) ? "fertig" : "" },
        `${kartenName(x)}: ${KARTEN[x]?.titel}${erledigt.includes(x) ? " ✓" : ""}`)))),
  ];
}

// Der Tipp gehört immer zur Karte, die gerade empfohlen wird
const kindertipp = (s, erledigt) => tippFuer(s.fokus, naechsteKarte(s, erledigt) || s.karten[0]);

/** „am → Am“ so setzen, dass falsch und richtig auf einen Blick zu sehen sind */
function beispiel(text) {
  const teile = text.split(" → ");
  if (teile.length !== 2) return h("li", {}, text);
  return h("li", {}, h("span", { class: "alt" }, teile[0]), h("span", { class: "pfeil" }, "→"), h("span", { class: "neu" }, teile[1]));
}

function schwerpunktBlock(s, hoechste, erledigt = [], aktionen = {}) {
  return h("article", { class: s.jetzt ? "schwerpunkt jetzt" : "schwerpunkt" },
    h("header", {},
      h("h3", {}, s.name),
      h("span", { class: "zahl" }, `${s.anzahl} Fehler${s.fokus !== "sonstiges" && (s.moeglich > 1 || s.anzahl > 1) ? ` bei ${s.moeglich} Gelegenheiten` : ""}`)),
    h("div", { class: "balken", role: "img", "aria-label": `Gewicht ${s.punkte.toFixed(1)}` },
      h("i", { style: `width:${Math.max(4, Math.round((s.punkte / hoechste) * 100))}%` })),
    h("ul", { class: "paare" }, s.beispiele.slice(0, 6).map(beispiel)),
    kartenBlock(s, erledigt, aktionen));
}

function schwerpunktListen(plan, erledigt, aktionen = {}) {
  const hoechste = Math.max(...plan.schwerpunkte.map((s) => s.punkte), 0.001);
  const jetzt = plan.schwerpunkte.filter((s) => s.jetzt);
  const spaeter = plan.schwerpunkte.filter((s) => !s.jetzt);
  return [
    jetzt.length && h("h2", {}, "Jetzt üben"),
    jetzt.map((s) => schwerpunktBlock(s, hoechste, erledigt, aktionen)),
    spaeter.length && h("details", { class: "spaeter" },
      h("summary", {}, `Später oder beobachten (${spaeter.length})`),
      spaeter.map((s) => schwerpunktBlock(s, hoechste, erledigt, aktionen))),
    plan.zusatz.map((z) => h("p", { class: "zusatz" }, h("b", {}, `Zusätzlich: ${z.grund}. `), `${kartenName(z.karte)} (${KARTEN[z.karte].titel})`)),
  ];
}

function markierterText(e) {
  const teile = [];
  for (const a of e.anzeige) {
    const offen = a.ids.filter((id) => !pruefung.ausgenommen.has(id));
    const info = offen.map((id) => e.fehler[id - 1].text).join("; ");
    const zeigen = a.geschrieben || (a.zeichen ? "‸" : "∅");
    if (!a.zeichen || teile.length === 0) teile.push(" ");
    if (offen.length) {
      teile.push(h("button", {
        type: "button", class: "falsch", title: info,
        onclick: () => { $("fehlerinfo").textContent = `${a.geschrieben || "(fehlt)"} → ${a.richtig || "(zu viel)"}: ${info}`; },
      }, zeigen));
    } else if (a.geschrieben) teile.push(a.geschrieben);
  }
  return teile;
}

function zeigeErgebnis() {
  const e = pruefung.ergebnis;
  const k = kind(pruefung.kindId);
  const plan = gewichte([gewertet()], einstellungenFuer(k));
  const gespeichert = !!k && pruefung.gespeichert?.kindId === k.id && pruefung.gespeichert.aktuell;
  const offen = $("fehlerliste")?.open;
  const spaeterOffen = document.querySelector("#ergebnis .spaeter")?.open;
  leeren($("ergebnis"),
    h("h2", {}, e.fehler.length ? `${e.falscheWoerter} von ${mehrzahl(e.wortzahl, "Wort", "Wörtern")} mit Fehlern` : "Keine Fehler gefunden"),
    e.hinweise.map((t) => h("p", { class: "hinweis" }, t)),
    schwerpunktListen(plan, k?.erledigt || [], k ? { kind: k, beiVergeben: (nr) => kartevergeben(k, nr) } : {}),
    h("h2", {}, "Fehler im Text"),
    h("p", { class: "markiert" }, markierterText(e)),
    h("p", { id: "fehlerinfo", class: "hinweis", "aria-live": "polite" }, e.fehler.length ? "Tippe auf eine Markierung für Einzelheiten. ‸ = Zeichen fehlt." : ""),
    e.fehler.length && h("details", { id: "fehlerliste", open: !!offen },
      h("summary", {}, `Alle Fehler prüfen (${e.fehler.length - pruefung.ausgenommen.size} von ${e.fehler.length} gewertet)`),
      h("ul", { class: "fehler" }, e.fehler.map((f) => h("li", {},
        h("label", {},
          h("input", {
            type: "checkbox", checked: !pruefung.ausgenommen.has(f.id),
            onchange: (ev) => {
              ev.target.checked ? pruefung.ausgenommen.delete(f.id) : pruefung.ausgenommen.add(f.id);
              if (pruefung.gespeichert) pruefung.gespeichert.aktuell = false;
              zeigeErgebnis();
            },
          }),
          h("span", {}, h("b", {}, `${f.geschrieben || "∅"} → ${f.richtig || "∅"}`), ` ${SCHWERPUNKTE[f.fokus]?.name || f.fokus}: ${f.text}`)))))),
    !k && plan.schwerpunkte.length && h("p", { class: "hinweis" }, "Zum Speichern oben ein Kind wählen oder anlegen."),
    h("button", { type: "button", id: "neu", class: "leise neustart", onclick: neuAnfangen }, "Neuen Text prüfen"),
    plan.schwerpunkte.length && h("div", { class: "aktionsleiste" },
      k && h("button", { type: "button", id: "speichern", disabled: gespeichert, onclick: speichereErgebnis },
        gespeichert ? "Gespeichert ✓" : `Für ${k.kuerzel} speichern`),
      h("button", { type: "button", class: k ? "leise" : "", onclick: () => zeigeTippkarte(k?.kuerzel || "", plan, k?.erledigt || [], meineKarten(k)) }, "Tippkarte für das Kind")));
  const spaeter = document.querySelector("#ergebnis .spaeter");
  if (spaeter && spaeterOffen) spaeter.open = true;
}

function speichereErgebnis() {
  const k = kind(pruefung.kindId);
  if (!k) return;
  const e = gewertet();
  // erneutes Speichern derselben Prüfung ersetzt den Eintrag, statt ihn zu verdoppeln
  const frueher = pruefung.gespeichert?.kindId === k.id ? pruefung.gespeichert.id : null;
  const eintrag = {
    id: frueher || speicher.neueId(),
    datum: new Date().toISOString(),
    ...pruefung.texte,
    ergebnis: {
      modus: e.modus, wortzahl: e.wortzahl, falscheWoerter: e.falscheWoerter, gelegenheiten: e.gelegenheiten, rede: e.rede,
      fehler: e.fehler.map(({ id, ...rest }) => rest),
    },
  };
  const stelle = k.verlauf.findIndex((v) => v.id === eintrag.id);
  if (stelle >= 0) k.verlauf[stelle] = eintrag;
  else k.verlauf.push(eintrag);
  pruefung.gespeichert = { kindId: k.id, id: eintrag.id, aktuell: true };
  sichern();
  zeigeErgebnis();
  melde(`Gespeichert für ${k.kuerzel}`);
}

// ---------- Karten vergeben ----------
function zeichneNeu() {
  if (!$("ansicht-kinder").hidden) zeigeKinder();
  if (!$("ansicht-pruefen").hidden && pruefung.ergebnis) zeigeErgebnis();
  if (!$("ansicht-karten").hidden) zeigeKartenliste($("kartensuche").value);
}

function kartevergeben(k, nr) {
  if (!vergabe.vergebe(k, nr)) return melde(`${k.kuerzel} hat Karte ${nr} schon.`);
  sichern();
  const hinweis = kartenHinweis(k, nr, true);
  melde(`Karte ${nr} an ${k.kuerzel} vergeben.${hinweis?.warnung ? " " + hinweis.text : ""}`, hinweis?.warnung ? 7000 : 3500);
  zeichneNeu();
}

/** Treffer für Nummer („16/1“), Bereich („16“) oder Stichwort */
function sucheKarten(suche) {
  const s = suche.trim().toLowerCase();
  return Object.values(KARTEN).filter((k) => !s || k.nr === s
    || (s.includes("/") ? k.nr.startsWith(s) : /^\d+$/.test(s) ? k.bereich === Number(s) : `${k.titel} ${BEREICHE[k.bereich]}`.toLowerCase().includes(s)));
}

/** Suchfeld mit Trefferliste: Antippen vergibt die Karte */
function kartenwahl(k) {
  const treffer = h("div", { class: "treffer" });
  const zeige = () => {
    const s = feld.value.trim();
    if (!s) return leeren(treffer);
    const liste = sucheKarten(s).slice(0, 8);
    leeren(treffer, liste.length ? liste.map((karte) => {
      const hat = meineKarten(k).includes(karte.nr);
      const andere = vergabe.andereMit(stand.kinder, karte.nr, k.id).map((x) => x.kuerzel);
      const warnAb = stand.einstellungen.warnAb;
      const warnung = !hat && andere.length > 0 && warnAb > 0 && andere.length + 1 >= warnAb;
      return h("button", { type: "button", class: `treffer-knopf${warnung ? " achtung" : ""}`, disabled: hat, onclick: () => kartevergeben(k, karte.nr) },
        h("b", {}, karte.nr),
        h("span", {}, karte.titel),
        h("small", {}, [BOXEN[karte.box], hat ? "schon vergeben" : andere.length ? `${warnung ? "Achtung: " : ""}schon bei ${aufzaehlung(andere)}` : ""].filter(Boolean).join(", ")));
    }) : h("p", { class: "hinweis" }, "Keine Karte gefunden."));
  };
  const feld = h("input", {
    type: "search", placeholder: "Karte suchen: 16/1, ie, Verlängern", "aria-label": "Karte zum Vergeben suchen", autocomplete: "off", oninput: zeige,
  });
  return h("div", { class: "kartenwahl" }, feld, treffer);
}

// ---------- Tippkarte ----------
function schliesseTippkarte() {
  document.body.classList.remove("tippkarte-offen");
  leeren($("tippkarte"));
}

function zeigeTippkarte(name, plan, erledigt, vergebene = []) {
  $("meldung").classList.remove("da");
  const punkte = plan.schwerpunkte.filter((s) => s.jetzt);
  const zeilen = punkte.map((s) => ({ s, karte: naechsteKarte(s, erledigt) }));
  const gezeigt = new Set(zeilen.map((z) => z.karte));
  const weitere = vergebene.filter((nr) => !gezeigt.has(nr));
  const alsText = [
    `Dein Rechtschreib-Tipp${name ? " für " + name : ""}`,
    ...zeilen.map(({ s, karte }, i) => `\n${i + 1}. ${s.name}\n${kindertipp(s, erledigt)}${karte ? `\nDeine Karte: ${kartenName(karte)}` : ""}`),
    ...(weitere.length ? [`\nWeitere Karten für dich:\n${weitere.map((nr) => `${kartenName(nr)} (${KARTEN[nr]?.titel || ""})`).join("\n")}`] : []),
  ].join("\n");
  const blatt = h("div", { class: "blatt", role: "dialog", "aria-modal": "true", "aria-label": "Tippkarte", tabindex: "-1" },
    h("div", { class: "blatt-kopf" },
      teufel(),
      h("div", {},
        h("h2", {}, `Dein Rechtschreib-Tipp${name ? ", " + name : ""}`),
        h("p", {}, datum(new Date().toISOString())))),
    zeilen.length ? zeilen.map(({ s, karte }, i) => h("section", {},
      h("h3", {}, `${i + 1}. ${s.name}`),
      h("p", {}, kindertipp(s, erledigt)),
      karte && h("p", { class: "deinekarte" }, `Deine Karte: ${kartenName(karte)}`))) : !weitere.length && h("p", {}, "Super, im Moment gibt es nichts zu üben!"),
    weitere.length && h("section", {},
      h("h3", {}, "Weitere Karten für dich"),
      weitere.map((nr) => [h("p", {}, KARTEN[nr]?.titel), h("p", { class: "deinekarte" }, kartenName(nr))])),
    h("div", { class: "zeile nichtdrucken" },
      !VORSCHAU && h("button", { type: "button", onclick: () => window.print() }, "Drucken"),
      h("button", {
        type: "button", class: "leise",
        onclick: async () => {
          try {
            if (navigator.share && !VORSCHAU) await navigator.share({ text: alsText });
            else { await navigator.clipboard.writeText(alsText); melde("Text kopiert."); }
          } catch (e) {
            if (e.name !== "AbortError") melde("Teilen ist hier nicht möglich.");
          }
        },
      }, VORSCHAU ? "Text kopieren" : "Teilen / Kopieren"),
      h("button", { type: "button", class: "leise", onclick: schliesseTippkarte }, "Schließen")));
  leeren($("tippkarte"), blatt);
  document.body.classList.add("tippkarte-offen");
  blatt.focus();
}

// ---------- Kinder ----------
let offenesKind = "";

/** Übersicht: Warnung, Karten je Kind, Kinder je Karte */
function kinderUebersicht() {
  const warnAb = stand.einstellungen.warnAb;
  const mehr = vergabe.mehrfach(stand.kinder, warnAb);
  const konflikt = new Set(mehr.map((m) => m.karte));
  const nachKarte = [...vergabe.halter(stand.kinder)].sort((a, b) => vergabe.nachNummer(a[0], b[0]));
  const namen = (kinder) => kinder.map((x) => x.kuerzel).join(", ");
  const eintrag = (x) => {
    const eigene = vergabe.vergeben(x);
    const empf = vergabe.empfohlen(x, stand.faktoren, VERLAUF_FUER_PLAN);
    return h("li", { class: "kind-eintrag" },
      h("button", { type: "button", class: "kind-knopf", onclick: () => { offenesKind = x.id; zeigeKinder(); window.scrollTo(0, 0); } },
        avatar(x),
        h("span", { class: "wer" }, h("b", {}, x.kuerzel), h("small", {}, `Klasse ${x.klasse}, ${mehrzahl(x.verlauf.length, "Analyse", "Analysen")}`))),
      h("div", { class: "kind-karten" },
        eigene.length
          ? eigene.map((z) => h("span", { class: `kartenchip b${KARTEN[z.karte]?.box || 0}${konflikt.has(z.karte) ? " mehrfach" : ""}` },
            konflikt.has(z.karte) && h("span", { class: "sr" }, "mehrfach vergeben: "), z.karte))
          : h("span", { class: "keine" }, "Keine Karte vergeben"),
        empf.length && h("small", { class: "empfohlen" }, `Empfohlen, noch nicht vergeben: ${empf.join(", ")}`)));
  };
  return [
    mehr.length && h("div", { class: "warnkasten" },
      h("b", {}, `${mehr.length === 1 ? "1 Karte ist" : `${mehr.length} Karten sind`} an ${warnAb} oder mehr Kinder vergeben`),
      h("ul", {}, mehr.map((m) => h("li", {}, h("b", {}, m.karte), ` ${KARTEN[m.karte]?.titel || ""}: ${namen(m.kinder)}`)))),
    stand.kinder.length
      ? h("ul", { class: "kinder" }, stand.kinder.map(eintrag))
      : h("p", { class: "leer" }, "Noch kein Kind angelegt. Mit einem Kürzel kannst du Ergebnisse speichern und Karten vergeben."),
    nachKarte.length && [
      h("h2", {}, "Vergebene Karten"),
      h("p", { class: "hinweis" }, "Nach Karte sortiert: wer sie gerade hat."),
      h("ul", { class: "karten-halter" }, nachKarte.map(([karte, wer]) => h("li", { class: konflikt.has(karte) ? "mehrfach" : "" },
        h("b", { class: "kartennr" }, karte),
        h("span", { class: "kartentitel" }, KARTEN[karte]?.titel || ""),
        wer.length > 1 && h("span", { class: "anzahl" }, `${wer.length} Kinder`),
        h("span", { class: "kartenkinder" }, namen(wer))))),
    ],
  ];
}

/** Vergebene Karten eines Kindes und Suche, um weitere zu vergeben */
function kartenAbschnitt(k) {
  const meine = vergabe.vergeben(k);
  const fertig = () => { sichern(); zeigeKinder(); };
  const zeile = (z) => {
    const box = KARTEN[z.karte]?.box;
    return h("li", {},
      h("div", { class: "vergeben-text" },
        h("b", {}, z.karte),
        h("span", {}, KARTEN[z.karte]?.titel || ""),
        box && h("span", { class: `box box${box}` }, BOXEN[box]),
        z.seit && h("small", {}, `seit ${datum(z.seit)}`)),
      hinweisZeile(kartenHinweis(k, z.karte, true)),
      h("div", { class: "zeile" },
        h("button", { type: "button", class: "leise", onclick: () => { vergabe.erledige(k, z.karte); fertig(); } }, "Erledigt ✓"),
        h("button", { type: "button", class: "leise", onclick: () => { vergabe.nimmZurueck(k, z.karte); fertig(); } }, "Zurücknehmen")));
  };
  return h("section", { class: "vergabe" },
    h("h2", {}, "Vergebene Karten"),
    meine.length
      ? h("ul", { class: "vergeben" }, meine.map(zeile))
      : h("p", { class: "hinweis" }, "Noch keine Karte vergeben. Suche unten eine Karte oder tippe bei einer Empfehlung auf „Vergeben“."),
    h("p", { class: "hinweis" }, "Weitere Karte vergeben:"),
    kartenwahl(k));
}

function zeigeKinder() {
  const ziel = $("ansicht-kinder");
  const k = kind(offenesKind);
  if (!k) {
    return leeren(ziel,
      h("h2", {}, "Kinder"),
      h("p", { class: "hinweis" }, "Bitte nur Kürzel verwenden, keine vollen Namen."),
      kinderUebersicht(),
      h("h3", { class: "neu-anlegen" }, "Neues Kind"),
      kindFormular(() => { zeigeKinder(); zeigeKindwahl(); }));
  }
  const letzte = k.verlauf.slice(-VERLAUF_FUER_PLAN);
  const plan = gewichte(letzte.map((v) => v.ergebnis), einstellungenFuer(k));
  const abhaken = (nr) => { vergabe.erledige(k, nr); sichern(); zeigeKinder(); };
  const aktionen = { kind: k, beiErledigt: abhaken, beiVergeben: (nr) => kartevergeben(k, nr) };
  leeren(ziel,
    h("button", { type: "button", class: "verweis zurueck", onclick: () => { offenesKind = ""; zeigeKinder(); } }, "Alle Kinder"),
    h("div", { class: "titelzeile" },
      avatar(k),
      h("h2", {}, `Lernplan ${k.kuerzel}`),
      h("select", { "aria-label": "Klassenstufe", onchange: (e) => { k.klasse = Number(e.target.value); sichern(); zeigeKinder(); zeigeKindwahl(); } },
        [1, 2, 3, 4].map((n) => h("option", { value: n, selected: n === k.klasse }, `Klasse ${n}`)))),
    kartenAbschnitt(k),
    letzte.length
      ? [h("h2", {}, "Empfehlung aus der Analyse"),
        h("p", { class: "hinweis" }, letzte.length === 1 ? "Aus der letzten gespeicherten Analyse." : `Aus den letzten ${letzte.length} gespeicherten Analysen.`),
        schwerpunktListen(plan, k.erledigt, aktionen),
        h("button", { type: "button", class: "haupt", onclick: () => zeigeTippkarte(k.kuerzel, plan, k.erledigt, meineKarten(k)) }, "Tippkarte für das Kind")]
      : h("p", { class: "leer" }, "Noch keine Analyse gespeichert. Prüfe einen Text und tippe auf „Speichern“."),
    k.erledigt.length && [
      h("h2", {}, "Erledigte Karten"),
      h("p", { class: "hinweis" }, "Antippen, um eine Karte wieder zu öffnen."),
      h("p", { class: "chips" }, k.erledigt.map((nr) => h("button", {
        type: "button", class: "chip", title: "wieder öffnen",
        onclick: () => { k.erledigt = k.erledigt.filter((x) => x !== nr); sichern(); zeigeKinder(); },
      }, `${nr} ×`)))],
    k.verlauf.length && [
      h("h2", {}, "Verlauf"),
      h("ul", { class: "verlauf" }, [...k.verlauf].reverse().map((v) => h("li", {},
        h("details", {},
          h("summary", {}, h("span", {}, `${datum(v.datum)}, ${MODI.find((m) => m[0] === v.ergebnis.modus)?.[1] || ""}`,
            h("small", {}, `${v.ergebnis.falscheWoerter} von ${mehrzahl(v.ergebnis.wortzahl, "Wort", "Wörtern")} mit Fehlern`))),
          h("p", {}, h("b", {}, "Kind: "), v.geschrieben),
          h("p", {}, h("b", {}, "Richtig: "), v.richtig),
          loeschKnopf("Analyse löschen", () => { k.verlauf = k.verlauf.filter((x) => x.id !== v.id); sichern(); zeigeKinder(); })))))],
    h("div", { class: "gefahrenzone" },
      loeschKnopf(`Kind ${k.kuerzel} mit allen Daten löschen`, () => {
        stand.kinder = stand.kinder.filter((x) => x.id !== k.id);
        offenesKind = "";
        if (pruefung.kindId === k.id) { pruefung.kindId = ""; verwerfeErgebnis(); }
        if (stand.einstellungen.letztesKind === k.id) stand.einstellungen.letztesKind = "";
        sichern();
        zeigeKinder();
        zeigeKindwahl();
      })));
}

// ---------- Karten ----------
let kartenBox = 0; // 0 = alle Boxen
let kartenKind; // Kind, dem im Reiter „Karten“ vergeben wird (undefined = noch nicht gewählt)
const kartenOffen = new Set(); // aufgeklappte Bereiche, damit sie beim Vergeben offen bleiben

/** Das Kind für die Vergabe: die eigene Wahl, sonst das zuletzt gewählte Kind. "" = nur ansehen. */
function vergabeKind() {
  const id = kartenKind ?? stand.einstellungen.letztesKind;
  return kind(id) || null;
}

function kartenKindwahl() {
  const k = vergabeKind();
  if (!stand.kinder.length) {
    return h("p", { class: "hinweis" }, "Lege unter „Kinder“ zuerst ein Kind an, dann kannst du hier Karten vergeben.");
  }
  return h("label", { class: "vergabewahl" },
    h("span", {}, "Karten vergeben an"),
    h("select", {
      id: "karten-kind",
      onchange: (e) => { kartenKind = e.target.value; zeigeKartenliste($("kartensuche").value); },
    },
      h("option", { value: "", selected: !k }, "Niemand (nur ansehen)"),
      stand.kinder.map((x) => h("option", { value: x.id, selected: k?.id === x.id }, x.kuerzel))));
}

/** Karte für das gewählte Kind vergeben oder zurücknehmen. Die Liste bleibt dabei an ihrer Stelle. */
function kartenUmschalten(k, nr) {
  if (meineKarten(k).includes(nr)) {
    vergabe.nimmZurueck(k, nr);
    sichern();
    melde(`Karte ${nr} von ${k.kuerzel} zurückgenommen.`);
  } else {
    vergabe.vergebe(k, nr);
    sichern();
    const hinweis = kartenHinweis(k, nr, true);
    melde(`Karte ${nr} an ${k.kuerzel} vergeben.${hinweis?.warnung ? " " + hinweis.text : ""}`, hinweis?.warnung ? 7000 : 3500);
  }
  zeigeKartenliste($("kartensuche").value, nr);
}

function kartenZeile(karte, k, wer) {
  const warnAb = stand.einstellungen.warnAb;
  const hat = wer.get(karte.nr) || [];
  const meine = !!k && hat.some((x) => x.id === k.id);
  const andere = k ? hat.filter((x) => x.id !== k.id) : hat;
  const wuerde = !!k && !meine && andere.length > 0 && warnAb > 0 && andere.length + 1 >= warnAb;
  const erledigt = !!k && !meine && (k.erledigt || []).includes(karte.nr);
  const knopf = k && h("button", {
    type: "button",
    class: `vergeben-knopf${meine ? " ist" : ""}${wuerde ? " achtung" : ""}`,
    "aria-pressed": String(meine),
    "aria-label": meine ? `Karte ${karte.nr} von ${k.kuerzel} zurücknehmen` : `Karte ${karte.nr} an ${k.kuerzel} vergeben`,
    onclick: () => kartenUmschalten(k, karte.nr),
  }, meine ? "✓ Vergeben" : "Vergeben");
  const vermerk = [
    wuerde && `Achtung: Mit ${k.kuerzel} wären es ${andere.length + 1} Kinder.`,
    erledigt && `${k.kuerzel} hat diese Karte schon erledigt.`,
  ].filter(Boolean).join(" ");
  return h("li", { class: warnAb > 0 && hat.length >= warnAb ? "mehrfach" : "", "data-karte": karte.nr },
    h("b", {}, karte.nr),
    h("div", { class: "karte-info" },
      h("span", {}, karte.titel),
      hat.length > 0 && h("small", { class: "halter" }, hat.map((x) => x.kuerzel).join(", ")),
      vermerk && h("small", { class: wuerde ? "vermerk achtung" : "vermerk" }, vermerk)),
    knopf);
}

/** fokus: Kartennummer, deren Knopf nach dem Neuzeichnen wieder den Fokus bekommt */
function zeigeKartenliste(suche = "", fokus = "") {
  const s = suche.trim().toLowerCase();
  const wer = vergabe.halter(stand.kinder);
  const k = vergabeKind();
  leeren($("kartenkind-zeile"), kartenKindwahl());
  leeren($("boxfilter"), [[0, "Alle"], [1, BOXEN[1]], [2, BOXEN[2]], [3, BOXEN[3]]].map(([nr, name]) => h("button", {
    type: "button", class: "chip", "aria-pressed": String(kartenBox === nr),
    onclick: () => { kartenBox = nr; zeigeKartenliste($("kartensuche").value); },
  }, name)));
  const bloecke = [1, 2, 3].filter((box) => !kartenBox || box === kartenBox).map((box) => {
    const bereiche = Object.entries(BEREICHE).filter(([nr]) => boxVonBereich(Number(nr)) === box).map(([nr, titel]) => {
      const karten = sucheKarten(s).filter((x) => x.bereich === Number(nr));
      if (s && !karten.length) return null;
      return h("details", {
        open: !!s || kartenOffen.has(nr),
        // beim Suchen wird alles aufgeklappt, das merken wir uns nicht
        ontoggle: (e) => { if (!s) e.currentTarget.open ? kartenOffen.add(nr) : kartenOffen.delete(nr); },
      },
        h("summary", {}, h("span", { class: "nr" }, nr), h("span", {}, titel)),
        karten.length
          ? h("ul", { class: "karten" }, karten.map((x) => kartenZeile(x, k, wer)))
          : h("p", { class: "hinweis" }, "Eigene Karten (nicht in der Übersicht aufgeführt)."));
    }).filter(Boolean);
    return bereiche.length ? h("section", {}, h("h2", {}, h("span", { class: `box box${box}` }, BOXEN[box])), bereiche) : null;
  });
  leeren($("kartenliste"), bloecke.some(Boolean) ? bloecke
    : h("p", { class: "leer" }, kartenBox ? "Keine Karte gefunden. Mit „Alle“ suchst du in allen Boxen." : "Keine Karte gefunden."));
  if (fokus) $("kartenliste").querySelector(`li[data-karte="${fokus}"] .vergeben-knopf`)?.focus({ preventScroll: true });
}

// ---------- Mehr ----------
function zeigeMehr() {
  const eigene = h("textarea", { rows: "3", "aria-label": "Eigene Wörter", spellcheck: "false" });
  eigene.value = stand.eigeneWoerter.join(" ");
  const datei = h("input", {
    type: "file", accept: "application/json,.json", "aria-label": "Sicherungsdatei wählen",
    onchange: async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        stand = speicher.bereinige(JSON.parse(await f.text()));
        sichern();
        baueWortschatz();
        pruefung.kindId = kind(stand.einstellungen.letztesKind) ? stand.einstellungen.letztesKind : "";
        offenesKind = "";
        kartenKind = undefined;
        verwerfeErgebnis();
        zeigeKindwahl();
        zeigeMehr();
        melde("Sicherung geladen.");
      } catch (err) {
        melde("Laden nicht möglich: " + err.message);
      }
    },
  });
  const gruppe = (titel, ...inhalt) => h("div", { class: "gruppe" }, h("h2", {}, titel), ...inhalt);
  leeren($("ansicht-mehr"),
    gruppe("Gewichtung",
      h("p", { class: "hinweis" }, "Punkte = Anzahl Fehler × Gewicht der Klassenstufe × dein Faktor × (0,5 + Fehlerquote). Die Gewichte sind ein Vorschlag, kein geprüftes Diagnoseverfahren."),
      Object.entries(STUFEN).map(([stufe, name]) => h("details", {},
        h("summary", {}, name),
        Object.entries(SCHWERPUNKTE).filter(([, s]) => s.stufe === Number(stufe)).map(([id, s]) => h("label", { class: "faktor" },
          h("span", {}, s.name),
          h("select", {
            onchange: (e) => {
              stand.faktoren[id] = Number(e.target.value);
              sichern();
              if (pruefung.ergebnis) zeigeErgebnis();
            },
          }, [[0, "ausblenden"], [0.5, "weniger"], [1, "normal"], [2, "wichtiger"]].map(([w, t]) =>
            h("option", { value: w, selected: (stand.faktoren[id] ?? 1) === w }, t)))))))),
    gruppe("Kartenvergabe",
      h("p", { class: "hinweis" }, "Du vergibst Karten im Lernplan eines Kindes (Kinder, dann das Kind antippen). Die App warnt, wenn dieselbe Karte an zu viele Kinder vergeben ist."),
      h("label", { class: "faktor" },
        h("span", {}, "Warnung ab"),
        h("select", {
          "aria-label": "Warnung ab Zuordnungen",
          onchange: (e) => { stand.einstellungen.warnAb = Number(e.target.value); sichern(); },
        }, [...[2, 3, 4, 5, 6, 8, 10].map((n) => [n, `${n} Zuordnungen`]), [0, "keine Warnung"]].map(([w, name]) =>
          h("option", { value: w, selected: stand.einstellungen.warnAb === w }, name))))),
    gruppe("Eigene Wörter",
      h("p", { class: "hinweis" }, "Namen, Orte, Klassenwörter, durch Leerzeichen getrennt."),
      eigene,
      h("button", {
        type: "button",
        onclick: () => {
          stand.eigeneWoerter = [...new Set(eigene.value.split(/[^A-Za-zÄÖÜäöüßé-]+/).filter((w) => w.length > 1))];
          sichern();
          baueWortschatz();
          zeigeMehr();
          melde("Eigene Wörter gespeichert.");
        },
      }, "Wörter speichern")),
    gruppe("Sicherung",
      h("p", { class: "hinweis" }, "Alle Daten liegen nur in diesem Browser. Sichere sie regelmäßig. Beim Laden werden die jetzigen Daten ersetzt."),
      VORSCHAU && h("p", { class: "hinweis" }, "In der Vorschau gibt es weder Drucken noch Herunterladen. Beides geht in der GitHub-Version."),
      h("div", { class: "zeile" },
        !VORSCHAU && h("button", {
          type: "button",
          onclick: () => {
            const url = URL.createObjectURL(new Blob([JSON.stringify(stand, null, 1)], { type: "application/json" }));
            const a = h("a", { href: url, download: `fehlerteufel-sicherung-${new Date().toISOString().slice(0, 10)}.json` });
            document.body.append(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          },
        }, "Sicherung herunterladen"),
        h("label", { class: "knopf" }, "Sicherung laden", datei))),
    gruppe("Über die App",
      h("p", {}, "Kartennummern und Gliederung nach Beate Leßmann, Rechtschreibbox I–III. Die Karten selbst sind nicht enthalten."),
      h("p", { class: "hinweis" }, "Wortliste aus igerman98/Hunspell de_DE (GPL) und wordfreq (CC BY-SA 4.0). Schriften Andika und Bricolage Grotesque (SIL Open Font License). Die Einordnung der Fehler ist regelbasiert und kann irren, bitte prüfe sie.")));
}

// ---------- Navigation und Start ----------
function wechsle(ansicht) {
  for (const s of document.querySelectorAll("main > section.ansicht")) s.hidden = s.id !== `ansicht-${ansicht}`;
  for (const b of document.querySelectorAll("nav button")) b.setAttribute("aria-current", String(b.dataset.ansicht === ansicht));
  if (ansicht === "kinder") zeigeKinder();
  if (ansicht === "karten") zeigeKartenliste($("kartensuche").value);
  if (ansicht === "mehr") zeigeMehr();
  if (ansicht === "pruefen") { zeigeKindwahl(); if (pruefung.ergebnis) zeigeErgebnis(); }
  window.scrollTo(0, 0);
}

for (const b of document.querySelectorAll("nav button")) {
  b.addEventListener("click", () => {
    // ein zweiter Tipp auf „Kinder“ führt aus dem Lernplan zurück zur Liste
    if (b.dataset.ansicht === "kinder" && b.getAttribute("aria-current") === "true") offenesKind = "";
    wechsle(b.dataset.ansicht);
  });
}
for (const b of document.querySelectorAll(".stufen button")) {
  b.addEventListener("click", () => {
    const n = Number(b.dataset.schritt);
    // „Kontrollieren“ ohne bisherigen Vorschlag erzeugt ihn gleich
    if (n === 2 && pruefung.basis === null && !$("richtigtext").value.trim()) return mitWartezeit($("vorschlagen"), erzeugeVorschlag);
    zeigeSchritt(n);
  });
}
$("vorschlagen").addEventListener("click", (e) => mitWartezeit(e.currentTarget, erzeugeVorschlag));
$("selbst").addEventListener("click", selbstEingeben);
$("analysieren").addEventListener("click", (e) => mitWartezeit(e.currentTarget, analysieren));
$("kindtext").addEventListener("input", verwerfeErgebnis);
$("richtigtext").addEventListener("input", verwerfeErgebnis);
for (const c of document.querySelectorAll("input[name=beob]")) c.addEventListener("change", verwerfeErgebnis);
$("kartensuche").addEventListener("input", (e) => zeigeKartenliste(e.target.value));
$("leeren").addEventListener("click", neuAnfangen);
document.addEventListener("keydown", (e) => e.key === "Escape" && schliesseTippkarte());

$("vorschauhinweis").hidden = !VORSCHAU;
aktualisiereWarnpunkt();
zeigeKindwahl();
zeigeModi();

if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:" && document.querySelector('link[rel="manifest"]')) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
