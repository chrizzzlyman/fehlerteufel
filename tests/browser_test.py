"""Durchläuft die App in einem echten Browser. Aufruf: python3 tests/browser_test.py <URL> <Bildordner>"""
import sys
from playwright.sync_api import sync_playwright

url, ordner = sys.argv[1], sys.argv[2]
KIND = ("am samstag war ich im zoo da habe ich einen großen elefanten gesehen. er hat wasser getrunken "
        "dann sint wir nach hause gefaren mein bruda wolte noch ein eis")
RICHTIG = ("Am Samstag war ich im Zoo. Da habe ich einen großen Elefanten gesehen. Er hat Wasser getrunken. "
           "Dann sind wir nach Hause gefahren. Mein Bruder wollte noch ein Eis.")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    s = b.new_page(viewport={"width": 390, "height": 844}, accept_downloads=True)
    fehler = []
    s.on("pageerror", lambda e: fehler.append(str(e)))
    s.on("console", lambda m: m.type == "error" and fehler.append(m.text))
    s.goto(url)
    s.wait_for_selector("#kindwahl")
    assert s.title() == "Fehlerteufel"
    s.screenshot(path=f"{ordner}/1-start.png")

    s.click("text=+ Kind")
    s.fill("input[aria-label='Kürzel des Kindes']", "M.K.")
    s.click("text=Anlegen")
    s.fill("#kindtext", KIND)
    s.click("#vorschlagen")
    s.wait_for_function("document.querySelector('#richtigtext').value.length > 0")
    print("VORSCHLAG:", s.input_value("#richtigtext"))

    # Chip antippen ersetzt das Wort im Text
    chip = s.locator("ul.pruefen li", has_text="war").first.locator("button.chip[aria-pressed=false]").first
    neu = chip.inner_text()
    chip.click()
    assert neu in s.input_value("#richtigtext"), "Chip hat nicht ersetzt"
    s.locator("ul.pruefen li", has_text=neu).first.locator("button.chip", has_text="war").first.click()
    s.screenshot(path=f"{ordner}/2-pruefen.png", full_page=True)

    s.fill("#richtigtext", RICHTIG)
    s.click("#analysieren")
    s.wait_for_selector("#ergebnis .schwerpunkt")
    s.screenshot(path=f"{ordner}/3-ergebnis.png", full_page=True)
    namen = s.locator("#ergebnis .schwerpunkt.jetzt h3").all_inner_texts()
    print("JETZT ÜBEN:", namen)
    s.locator("button.falsch").first.click()
    print("INFO:", s.inner_text("#fehlerinfo"))

    # Fehler abwählen
    s.click("#fehlerliste summary")
    vorher = s.inner_text("#fehlerliste summary")
    s.locator("ul.fehler input").first.uncheck()
    assert s.inner_text("#fehlerliste summary") != vorher
    assert s.locator("#fehlerliste").get_attribute("open") is not None

    s.click("#speichern")
    assert "Gespeichert" in s.inner_text("#speichern")
    # Fehler wieder dazunehmen und erneut speichern: es bleibt ein Eintrag
    s.locator("ul.fehler input").first.check()
    s.click("#speichern")
    anzahl = s.evaluate("JSON.parse(localStorage.getItem('fehlerteufel-v1')).kinder[0].verlauf.length")
    assert anzahl == 1, f"doppelt gespeichert: {anzahl}"

    s.click("text=Tippkarte für das Kind")
    s.screenshot(path=f"{ordner}/4-tippkarte.png")
    s.emulate_media(media="print")
    s.screenshot(path=f"{ordner}/4b-druck.png", full_page=True)
    s.emulate_media(media="screen")
    s.click("#tippkarte >> text=Schließen")

    s.reload()
    s.click("nav >> text=Kinder")
    s.click("#ansicht-kinder button:has-text('M.K. · Klasse 2')")
    erste = s.locator("#ansicht-kinder .karte-jetzt strong").first.inner_text()
    s.screenshot(path=f"{ordner}/5-lernplan.png", full_page=True)
    s.locator("#ansicht-kinder >> text=Erledigt ✓").first.click()
    danach = s.locator("#ansicht-kinder .karte-jetzt strong").first.inner_text()
    print("Karte vorher/nachher:", erste, "/", danach)
    assert erste != danach

    s.click("nav >> text=Karten")
    s.fill("#kartensuche", "35/2")
    assert "ll" in s.inner_text("#kartenliste")
    s.fill("#kartensuche", "verlängern")
    s.screenshot(path=f"{ordner}/6-karten.png")
    s.fill("#kartensuche", "qqqq")
    assert "Keine Karte" in s.inner_text("#kartenliste")

    s.click("nav >> text=Mehr")
    with s.expect_download() as d:
        s.click("text=Sicherung herunterladen")
    pfad = f"{ordner}/sicherung.json"
    d.value.save_as(pfad)
    s.set_input_files("input[type=file]", pfad)
    s.wait_for_function("document.querySelector('#meldung').textContent.includes('geladen')")
    s.fill("textarea[aria-label='Eigene Wörter']", "Zorbi Quasselstadt")
    s.click("text=Wörter speichern")
    s.screenshot(path=f"{ordner}/7-mehr.png", full_page=True)

    s.click("nav >> text=Prüfen")
    s.click("#leeren")
    s.click("label:has-text('Einzelwörter')")
    s.fill("#kindtext", "Zorbi hunt <img src=x onerror=alert(1)> Bal")
    s.click("#vorschlagen")
    s.wait_for_function("document.querySelector('#richtigtext').value.length > 0")
    print("WÖRTER:", s.input_value("#richtigtext"))
    s.click("#analysieren")
    s.wait_for_selector("#ergebnis h2")
    assert s.locator("#ergebnis img").count() == 0

    # leere Eingaben
    s.click("#leeren")
    s.click("#analysieren")
    s.wait_for_timeout(200)
    print("Meldung bei leer:", s.inner_text("#meldung"))

    breite = s.evaluate("document.documentElement.scrollWidth")
    assert breite <= 390, f"Seite zu breit: {breite}"
    s.emulate_media(color_scheme="dark")
    s.fill("#kindtext", "Der Hunt rent.")
    s.fill("#richtigtext", "Der Hund rennt.")
    s.click("#analysieren")
    s.wait_for_selector("#ergebnis .schwerpunkt")
    s.screenshot(path=f"{ordner}/8-dunkel.png", full_page=True)

    # Offline: nach dem ersten Besuch ohne Netz weiterarbeiten
    s.evaluate("navigator.serviceWorker.ready.then(() => 1)")
    s.wait_for_timeout(1000)
    s.context.set_offline(True)
    s.reload()
    s.wait_for_selector("#kindwahl")
    s.fill("#kindtext", "Bal")
    s.click("#vorschlagen")
    s.wait_for_function("document.querySelector('#richtigtext').value === 'Ball'")
    print("OFFLINE: funktioniert")
    s.context.set_offline(False)

    print("BROWSERFEHLER:", fehler or "keine")
    b.close()
