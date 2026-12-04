"""Browsertest für Kartenvergabe, Warnung und gemerkte Einstellungen.

Aufruf:  python3 tests/browser_vergabe.py <URL> <Bildordner>
Braucht Playwright und Chrome (wie tests/browser_test.py).
"""
import json
import re
import sys
from playwright.sync_api import sync_playwright

url, ordner = sys.argv[1], sys.argv[2]
fehler = []


def pruefe(bedingung, text):
    if not bedingung:
        raise AssertionError(text)
    print("ok:", text)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 360, "height": 780}, accept_downloads=True)
    s = ctx.new_page()
    s.on("pageerror", lambda e: fehler.append(str(e)))
    s.goto(url)
    s.wait_for_selector("#kindwahl")

    def neu_laden(seite=None):
        """wie ein neuer Start der App: gleiche Daten, neue Seite"""
        global s
        s.close()
        s = ctx.new_page()
        s.on("pageerror", lambda e: fehler.append(str(e)))
        s.goto(url)
        s.wait_for_selector("#kindwahl")

    nav = lambda name: s.click(f"nav >> text={name}")

    def meldung():
        s.wait_for_selector("#meldung.da", state="attached")
        return s.text_content("#meldung")
    dot = lambda: s.evaluate("document.querySelector('nav button[data-ansicht=kinder]').hasAttribute('data-warnung')")
    def zur_liste():
        nav("Kinder")
        if s.locator("button.zurueck").count():  # Lernplan eines Kindes war noch offen
            s.click("button.zurueck")
        s.wait_for_selector(".kind-eintrag, .leer")

    def kind_waehlen(kuerzel):
        zur_liste()
        s.click(f".kind-knopf:has-text('{kuerzel}')")
    chips = lambda kuerzel: s.locator(f".kind-eintrag:has-text('{kuerzel}') .kartenchip").all_inner_texts()

    def vergeben_per_suche(kuerzel, karte):
        kind_waehlen(kuerzel)
        s.fill(".vergabe input[type=search]", karte)
        s.click(f".treffer-knopf:has(b:text-is('{karte}'))")
        s.wait_for_selector(f"ul.vergeben li:has(b:text-is('{karte}'))")

    # ---------- 1. Klassenstufe bleibt ----------
    pruefe(s.input_value("#klasse-wahl") == "2", "Start: Klasse 2")
    s.select_option("#klasse-wahl", "3")
    neu_laden()
    pruefe(s.input_value("#klasse-wahl") == "3", "nach neuem Start weiter Klasse 3 (ohne Kind)")

    # Neues Kind beginnt in der eingestellten Klasse; Kind und Klasse werden gemerkt
    s.click("text=+ Kind")
    pruefe(s.input_value("#neues-kind select") == "3", "neues Kind: Klasse aus der Einstellung")
    s.fill("input[aria-label='Kürzel des Kindes']", "M.K.")
    s.click("text=Anlegen")
    pruefe(s.locator("#kindwahl option:checked").inner_text() == "M.K.", "neues Kind ist gewählt")
    s.select_option("#klasse-wahl", "4")
    neu_laden()
    pruefe(s.locator("#kindwahl option:checked").inner_text() == "M.K.", "nach neuem Start ist M.K. noch gewählt")
    pruefe(s.input_value("#klasse-wahl") == "4", "Klasse von M.K. bleibt 4")
    s.select_option("#kindwahl", "")
    pruefe(s.input_value("#klasse-wahl") == "3", "ohne Kind gilt weiter die allgemeine Klasse 3")
    neu_laden()
    pruefe(s.input_value("#kindwahl") == "" and s.input_value("#klasse-wahl") == "3", "auch ohne Kind bleibt alles nach dem Start")

    # ---------- 2. weitere Kinder, Karten per Suche vergeben ----------
    nav("Kinder")
    for kuerzel in ("B.T.", "L.S."):
        s.fill("input[aria-label='Kürzel des Kindes']", kuerzel)
        s.click("text=Anlegen")
        s.wait_for_selector(f".kind-knopf:has-text('{kuerzel}')")
    pruefe(not dot() and s.locator(".warnkasten").count() == 0, "ohne Vergabe keine Warnung")
    pruefe("Keine Karte vergeben" in s.inner_text(".kind-eintrag:has-text('M.K.')"), "Übersicht: Kind ohne Karte")

    vergeben_per_suche("M.K.", "16/1")
    m = meldung()
    pruefe("vergeben" in m and "Achtung" not in m, "erste Vergabe ohne Warnung")
    s.screenshot(path=f"{ordner}/v1-kind-vergeben.png")
    zur_liste()
    pruefe(not dot(), "ein Kind mit der Karte: kein Punkt")

    # zweites Kind: Treffer warnt schon vor dem Vergeben (Standard: ab 2)
    kind_waehlen("B.T.")
    s.fill(".vergabe input[type=search]", "16/1")
    pruefe("Achtung: schon bei M.K." in s.inner_text(".treffer-knopf:has(b:text-is('16/1'))"), "Trefferliste warnt vorab")
    s.screenshot(path=f"{ordner}/v2-suche-warnung.png")
    s.click(".treffer-knopf:has(b:text-is('16/1'))")
    s.wait_for_selector("ul.vergeben li")
    pruefe("Achtung" in meldung(), "Meldung warnt beim Vergeben")
    pruefe("auch an M.K. vergeben" in s.inner_text("ul.vergeben li .kartenhinweis.achtung"), "Hinweis an der Karte des Kindes")
    pruefe(dot(), "roter Punkt an „Kinder“")
    pruefe("mehrfach" in s.get_attribute("nav button[data-ansicht=kinder]", "aria-label"), "Punkt hat Text für Screenreader")
    zur_liste()
    pruefe("1 Karte ist an 2 oder mehr Kinder vergeben" in s.inner_text(".warnkasten"), "Warnkasten in der Übersicht")
    pruefe("M.K., B.T." in s.inner_text(".warnkasten"), "Warnkasten nennt die Kinder")
    pruefe(s.locator(".kartenchip.mehrfach").count() == 2, "beide Karten-Marken sind rot")
    pruefe("16/1" in "".join(chips("M.K.")) and "16/1" in "".join(chips("B.T.")), "Übersicht zeigt Karte bei beiden Kindern")
    pruefe(s.locator(".karten-halter li.mehrfach").count() == 1, "Liste „Vergebene Karten“ markiert die Karte")
    s.screenshot(path=f"{ordner}/v3-uebersicht-warnung.png", full_page=True)

    # ---------- 3. Warnschwelle ----------
    vergeben_per_suche("L.S.", "16/1")
    zur_liste()
    pruefe("3 Kinder" in s.inner_text(".karten-halter li.mehrfach"), "drei Kinder gezählt")
    nav("Mehr")
    s.select_option("select[aria-label='Warnung ab Zuordnungen']", "3")
    zur_liste()
    pruefe(dot() and s.locator(".warnkasten").count() == 1, "ab 3: bei drei Kindern noch Warnung")
    nav("Mehr")
    s.select_option("select[aria-label='Warnung ab Zuordnungen']", "4")
    zur_liste()
    pruefe(not dot() and s.locator(".warnkasten").count() == 0, "ab 4: keine Warnung bei drei Kindern")
    nav("Mehr")
    s.select_option("select[aria-label='Warnung ab Zuordnungen']", "0")
    zur_liste()
    pruefe(not dot(), "„keine Warnung“: kein Punkt")
    neu_laden()
    nav("Mehr")
    pruefe(s.input_value("select[aria-label='Warnung ab Zuordnungen']") == "0", "Schwelle bleibt nach neuem Start")
    s.select_option("select[aria-label='Warnung ab Zuordnungen']", "2")
    zur_liste()
    pruefe(dot(), "ab 2: Warnung wieder da, auch nach dem Neustart")

    # ---------- 4. Karten-Liste zeigt, wer die Karte hat ----------
    nav("Karten")
    s.fill("#kartensuche", "16/1")
    pruefe("M.K., B.T., L.S." in s.inner_text("#kartenliste li.mehrfach"), "Kartenliste nennt die Kinder")
    s.fill("#kartensuche", "16")
    pruefe(s.locator("#kartenliste li").count() >= 3, "Suche nach Bereichsnummer „16“ findet Karten")
    s.fill("#kartensuche", "")

    # ---------- 5. Empfehlung vergeben, Hinweis im Ergebnis ----------
    nav("Prüfen")
    s.select_option("#kindwahl", label="B.T.")
    s.fill("#kindtext", "der hunt rent")
    s.click("#vorschlagen")
    s.wait_for_function("document.querySelector('#richtigtext').value.length > 0")
    s.click("#analysieren")
    s.wait_for_selector("#ergebnis .karte-jetzt")
    empfohlen = re.search(r"\d+/\d+", s.inner_text("#ergebnis .karte-jetzt strong >> nth=0")).group()
    print("empfohlen:", empfohlen)
    pruefe(s.locator("#ergebnis .karte-jetzt >> nth=0").locator("button:has-text('Vergeben')").count() == 1, "Empfehlung hat „Vergeben“")
    # L.S. bekommt die Karte schon vorab, dann liegt sie bei zwei Kindern
    zur_liste()
    if empfohlen != "16/1":
        vergeben_per_suche("L.S.", empfohlen)
    nav("Prüfen")
    s.wait_for_selector("#ergebnis .karte-jetzt")
    if empfohlen != "16/1":
        pruefe("Achtung: Diese Karte ist schon an L.S. vergeben. Mit B.T. wären es 2 Kinder." in s.inner_text("#ergebnis"), "Ergebnis warnt vor dem Vergeben")
    s.screenshot(path=f"{ordner}/v4-ergebnis-hinweis.png")
    s.locator("#ergebnis .karte-jetzt >> nth=0").locator("button:has-text('Vergeben')").click()
    s.wait_for_selector("#ergebnis .vergeben-marke")
    pruefe("Vergeben ✓" in s.inner_text("#ergebnis .karte-jetzt >> nth=0"), "Marke „Vergeben ✓“ nach dem Vergeben")
    s.click("#speichern")
    zur_liste()
    pruefe(empfohlen in "".join(chips("B.T.")), "Empfehlung steht jetzt bei B.T. als vergebene Karte")

    # ---------- 6. Erledigt, Zurücknehmen, Tippkarte ----------
    kind_waehlen("B.T.")
    s.screenshot(path=f"{ordner}/v5-kind-lernplan.png", full_page=True)
    s.click("ul.vergeben li:has(b:text-is('16/1')) >> text=Zurücknehmen")
    pruefe(s.locator("ul.vergeben li:has(b:text-is('16/1'))").count() == 0, "Zurücknehmen entfernt die Karte")
    pruefe("16/1" not in s.inner_text("body").split("Erledigte Karten")[-1] if "Erledigte Karten" in s.inner_text("body") else True,
           "zurückgenommen ist nicht erledigt")
    s.fill(".vergabe input[type=search]", "19/3")
    s.click(".treffer-knopf:has(b:text-is('19/3'))")
    s.wait_for_selector("ul.vergeben li:has(b:text-is('19/3'))")
    s.click("#ansicht-kinder >> text=Tippkarte für das Kind")
    pruefe("Weitere Karten" in s.inner_text("#tippkarte") or "19/3" in s.inner_text("#tippkarte"), "Tippkarte nennt vergebene Karte 19/3")
    s.keyboard.press("Escape")
    s.click("ul.vergeben li:has(b:text-is('19/3')) >> text=Erledigt")
    pruefe(s.locator("ul.vergeben li:has(b:text-is('19/3'))").count() == 0, "Erledigt beendet die Vergabe")
    pruefe(s.locator(".chip:has-text('19/3')").count() == 1, "erledigte Karte steht unter „Erledigte Karten“")
    s.click(".chip:has-text('19/3')")
    pruefe(s.locator(".chip:has-text('19/3')").count() == 0, "Karte wieder geöffnet")

    # ---------- 7. Sicherung enthält Vergabe und Einstellungen ----------
    nav("Mehr")
    with s.expect_download() as dl:
        s.click("text=Sicherung herunterladen")
    pfad = f"{ordner}/sicherung-test.json"
    dl.value.save_as(pfad)
    daten = json.load(open(pfad, encoding="utf-8"))
    pruefe(daten["einstellungen"]["klasse"] == 3 and daten["einstellungen"]["warnAb"] == 2, "Sicherung enthält Einstellungen")
    pruefe(sum(len(k["zugewiesen"]) for k in daten["kinder"]) >= 2, "Sicherung enthält vergebene Karten")
    ctx2 = b.new_context(viewport={"width": 360, "height": 780})
    t = ctx2.new_page()
    t.goto(url)
    t.wait_for_selector("#kindwahl")
    t.click("nav >> text=Mehr")
    t.set_input_files("input[type=file]", pfad)
    t.wait_for_selector("text=Sicherung geladen")
    t.click("nav >> text=Kinder")
    pruefe(t.locator(".kartenchip.mehrfach").count() >= 2, "geladene Sicherung zeigt die Vergabe und die Warnung")
    pruefe(t.evaluate("document.querySelector('nav button[data-ansicht=kinder]').hasAttribute('data-warnung')"), "Punkt nach dem Laden")
    ctx2.close()

    # ---------- 8. Kind löschen: Auswahl wird zurückgesetzt, Warnung folgt ----------
    nav("Prüfen")
    s.select_option("#kindwahl", label="M.K.")  # M.K. ist zuletzt gewählt und wird gleich gelöscht
    kind_waehlen("M.K.")
    pruefe(s.locator("select[aria-label='Klassenstufe']").input_value() == "4", "Lernplan zeigt Klasse 4")
    zk = s.locator(".gefahrenzone button")
    zk.click()
    zk.click()
    s.wait_for_selector("h2:has-text('Kinder')")
    pruefe(s.locator(".kind-eintrag:has-text('M.K.')").count() == 0, "M.K. gelöscht")
    pruefe("16/1" in "".join(chips("L.S.")), "Karten der anderen Kinder bleiben")
    neu_laden()
    pruefe(s.input_value("#kindwahl") == "", "gelöschtes Kind wird nicht mehr gemerkt")

    # ---------- 9. Ansichten: schmal, breit, dunkel ----------
    for w in (320, 360, 390):
        s.set_viewport_size({"width": w, "height": 780})
        zur_liste()
        rechts = s.evaluate("document.documentElement.scrollWidth")
        pruefe(rechts <= w, f"Kinder-Übersicht passt in {w} px")
        kind_waehlen("L.S.")
        pruefe(s.evaluate("document.documentElement.scrollWidth") <= w, f"Lernplan passt in {w} px")
    s.set_viewport_size({"width": 360, "height": 780})
    zur_liste()
    s.screenshot(path=f"{ordner}/v6-uebersicht-spaeter.png", full_page=True)
    nav("Mehr")
    s.screenshot(path=f"{ordner}/v7-mehr.png")
    gross = ctx.new_page()
    gross.set_viewport_size({"width": 1280, "height": 900})
    gross.goto(url)
    gross.click("nav >> text=Kinder")
    gross.screenshot(path=f"{ordner}/v8-gross.png")
    pruefe(gross.evaluate("document.documentElement.scrollWidth") <= 1280, "großer Bildschirm ohne Überlauf")
    gross.close()
    dunkel = b.new_context(viewport={"width": 360, "height": 780}, color_scheme="dark")
    d = dunkel.new_page()
    d.goto(url)
    d.wait_for_selector("#kindwahl")
    d.evaluate("localStorage.setItem('fehlerteufel-v1', " + json.dumps(json.dumps(daten)) + ")")
    d.reload()
    d.wait_for_selector("#kindwahl")
    d.click("nav >> text=Kinder")
    d.screenshot(path=f"{ordner}/v9-dunkel.png", full_page=True)
    dunkel.close()

    pruefe(not fehler, f"keine Browserfehler {fehler or ''}")
    b.close()
