"""Browsertest: Karten im Reiter „Karten“ an ein gewähltes Kind vergeben.

Aufruf:  python3 tests/browser_kartenreiter.py <URL> <Bildordner>
Braucht Playwright und Chrome (wie tests/browser_test.py).
"""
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
    ctx = b.new_context(viewport={"width": 360, "height": 780})
    s = ctx.new_page()
    s.on("pageerror", lambda e: fehler.append(str(e)))
    s.goto(url)
    s.wait_for_selector("#kindwahl")

    nav = lambda name: s.click(f"nav >> text={name}")
    zeile = lambda nr: s.locator(f"#kartenliste li[data-karte='{nr}']")
    knopf = lambda nr: zeile(nr).locator(".vergeben-knopf")
    dot = lambda: s.evaluate("document.querySelector('nav button[data-ansicht=kinder]').hasAttribute('data-warnung')")
    gewaehlt = lambda: s.locator("#karten-kind option:checked").inner_text()

    def meldung():
        s.wait_for_selector("#meldung.da", state="attached")
        return s.text_content("#meldung")

    def neu_laden():
        global s
        s.close()
        s = ctx.new_page()
        s.on("pageerror", lambda e: fehler.append(str(e)))
        s.goto(url)
        s.wait_for_selector("#kindwahl")

    # ---------- 1. Ohne Kind: Hinweis statt Auswahl ----------
    nav("Karten")
    pruefe("zuerst ein Kind an" in s.inner_text("#kartenkind-zeile"), "ohne Kind steht ein Hinweis da")
    pruefe(s.locator("#karten-kind").count() == 0, "ohne Kind gibt es keine Auswahl")
    s.fill("#kartensuche", "16/1")
    pruefe(zeile("16/1").count() == 1 and knopf("16/1").count() == 0, "ohne Kind keine Vergeben-Knöpfe")
    s.fill("#kartensuche", "")

    # ---------- 2. Kinder anlegen, das zuletzt gewählte ist vorbelegt ----------
    nav("Prüfen")
    for kuerzel in ("A.A.", "B.B.", "C.C."):
        s.click("text=+ Kind")
        s.fill("input[aria-label='Kürzel des Kindes']", kuerzel)
        s.click("text=Anlegen")
        s.wait_for_selector(f"#kindwahl option:checked:text-is('{kuerzel}')", state="attached")
    nav("Karten")
    pruefe(gewaehlt() == "C.C.", "Auswahl ist mit dem zuletzt gewählten Kind vorbelegt")
    opts = s.locator("#karten-kind option").all_inner_texts()
    pruefe(opts == ["Niemand (nur ansehen)", "A.A.", "B.B.", "C.C."], f"Auswahl bietet alle Kinder an {opts}")

    # ---------- 3. Vergeben ----------
    s.fill("#kartensuche", "16/1")
    pruefe(knopf("16/1").inner_text() == "Vergeben" and knopf("16/1").get_attribute("aria-pressed") == "false", "Knopf: Vergeben")
    knopf("16/1").click()
    m = meldung()
    pruefe("16/1" in m and "C.C." in m and "Achtung" not in m, f"Meldung bei erster Vergabe ohne Warnung: {m}")
    pruefe(knopf("16/1").inner_text() == "✓ Vergeben" and knopf("16/1").get_attribute("aria-pressed") == "true", "Knopf zeigt: vergeben")
    pruefe(zeile("16/1").locator(".halter").inner_text() == "C.C.", "Karte nennt C.C. als Halter")
    pruefe(not dot(), "ein Kind: noch keine Warnung")
    s.screenshot(path=f"{ordner}/k1-vergeben.png")

    # ---------- 4. Anderes Kind wählen: Warnung vor dem Vergeben ----------
    s.select_option("#karten-kind", label="B.B.")
    pruefe(s.input_value("#kartensuche") == "16/1", "Suche bleibt beim Wechsel des Kindes erhalten")
    pruefe(knopf("16/1").get_attribute("aria-pressed") == "false", "für B.B. ist die Karte noch frei")
    pruefe("achtung" in knopf("16/1").get_attribute("class"), "Knopf warnt schon vor dem Vergeben (ab 2)")
    pruefe("Mit B.B. wären es 2 Kinder" in zeile("16/1").inner_text(), "Zeile nennt, wie viele es würden")
    s.screenshot(path=f"{ordner}/k2-warnt-vorher.png")
    knopf("16/1").click()
    m = meldung()
    pruefe("Achtung" in m and "B.B." in m, f"Meldung warnt: {m}")
    pruefe("mehrfach" in zeile("16/1").get_attribute("class"), "Zeile ist als mehrfach vergeben markiert")
    pruefe(zeile("16/1").locator(".halter").inner_text() == "C.C., B.B." or "B.B." in zeile("16/1").locator(".halter").inner_text(), "beide Kinder stehen dran")
    pruefe(dot(), "roter Punkt an „Kinder“")
    s.screenshot(path=f"{ordner}/k3-warnt.png")

    # ---------- 5. Niemand gewählt: nur ansehen ----------
    s.select_option("#karten-kind", value="")
    pruefe(knopf("16/1").count() == 0, "ohne gewähltes Kind keine Knöpfe")
    pruefe("B.B." in zeile("16/1").locator(".halter").inner_text(), "Halter bleiben sichtbar")
    s.select_option("#karten-kind", label="A.A.")

    # ---------- 6. Liste bleibt beim Vergeben an ihrer Stelle ----------
    s.fill("#kartensuche", "")
    pruefe(s.locator("#kartenliste details[open]").count() == 0, "ohne Suche sind alle Bereiche zu")
    s.click("#kartenliste details:has(.nr:text-is('16')) > summary")
    s.click("#kartenliste details:has(.nr:text-is('19')) > summary")
    pruefe(s.locator("#kartenliste details[open]").count() == 2, "zwei Bereiche aufgeklappt")
    ziel = s.locator("#kartenliste details:has(.nr:text-is('19')) li .vergeben-knopf").nth(1)
    nr = ziel.locator("xpath=ancestor::li").get_attribute("data-karte")
    ziel.scroll_into_view_if_needed()  # Playwright scrollt sonst selbst beim Klicken
    vorher = s.evaluate("window.scrollY")
    pruefe(vorher > 100, f"Seite ist gescrollt ({vorher})")
    ziel.click()
    s.wait_for_selector(f"#kartenliste li[data-karte='{nr}'] .vergeben-knopf[aria-pressed=true]")
    pruefe(s.locator("#kartenliste details[open]").count() == 2, "Bereiche bleiben nach dem Vergeben offen")
    pruefe(abs(s.evaluate("window.scrollY") - vorher) < 4, "Scrollposition bleibt")
    pruefe(s.evaluate("document.activeElement.classList.contains('vergeben-knopf') && document.activeElement.closest('li').dataset.karte") == nr,
           "Fokus bleibt auf dem Knopf (Tastatur)")
    s.keyboard.press("Enter")
    pruefe(s.locator(f"#kartenliste li[data-karte='{nr}'] .vergeben-knopf[aria-pressed=false]").count() == 1, "Enter nimmt die Karte zurück")
    pruefe("zurückgenommen" in meldung(), "Meldung beim Zurücknehmen")
    # Wechsel des Kindes klappt ebenfalls nichts zu
    s.select_option("#karten-kind", label="B.B.")
    pruefe(s.locator("#kartenliste details[open]").count() == 2, "Wechsel des Kindes lässt Bereiche offen")

    # ---------- 7. Suche klappt auf, ohne sich das zu merken ----------
    s.fill("#kartensuche", "ie")
    pruefe(s.locator("#kartenliste details[open]").count() >= 2, "Suche klappt Treffer auf")
    s.fill("#kartensuche", "")
    pruefe(s.locator("#kartenliste details[open]").count() == 2, "nach der Suche wieder nur die selbst geöffneten Bereiche")

    # ---------- 8. Zurücknehmen und Übersicht bei den Kindern ----------
    s.fill("#kartensuche", "16/1")
    s.select_option("#karten-kind", label="C.C.")
    knopf("16/1").click()
    pruefe("zurückgenommen" in meldung(), "C.C. gibt die Karte zurück")
    pruefe(zeile("16/1").locator(".halter").inner_text() == "B.B.", "nur B.B. hat sie noch")
    pruefe(not dot(), "Warnung verschwindet mit der zweiten Vergabe")
    nav("Kinder")
    if s.locator("button.zurueck").count():
        s.click("button.zurueck")
    pruefe("16/1" in s.inner_text(".kind-eintrag:has-text('B.B.')"), "Übersicht bei den Kindern zeigt 16/1 bei B.B.")
    pruefe("16/1" not in s.inner_text(".kind-eintrag:has-text('C.C.')"), "und nicht mehr bei C.C.")

    # ---------- 9. Erledigte Karte: Hinweis in der Liste ----------
    s.click(".kind-knopf:has-text('B.B.')")
    s.click("ul.vergeben li:has(b:text-is('16/1')) >> text=Erledigt")
    nav("Karten")
    s.select_option("#karten-kind", label="B.B.")
    s.fill("#kartensuche", "16/1")
    pruefe("schon erledigt" in zeile("16/1").inner_text(), "Zeile sagt: B.B. hat die Karte erledigt")
    knopf("16/1").click()
    pruefe(knopf("16/1").get_attribute("aria-pressed") == "true", "erledigte Karte lässt sich erneut vergeben")
    pruefe("schon erledigt" not in zeile("16/1").inner_text(), "Hinweis verschwindet dann")

    # ---------- 10. Warnschwelle aus: keine Warnung in der Liste ----------
    s.select_option("#karten-kind", label="A.A.")
    knopf("16/1").click()
    pruefe(dot(), "bei Schwelle 2 warnt es wieder")
    nav("Mehr")
    s.select_option("select[aria-label='Warnung ab Zuordnungen']", "0")
    nav("Karten")
    pruefe("achtung" not in (knopf("16/1").get_attribute("class") or "") and "mehrfach" not in zeile("16/1").get_attribute("class"),
           "ohne Warnung ist die Zeile unauffällig")
    nav("Mehr")
    s.select_option("select[aria-label='Warnung ab Zuordnungen']", "2")

    # ---------- 11. Alles bleibt nach dem Neustart ----------
    nav("Karten")
    s.select_option("#karten-kind", label="A.A.")
    neu_laden()
    nav("Karten")
    s.fill("#kartensuche", "16/1")
    pruefe(set(zeile("16/1").locator(".halter").inner_text().split(", ")) == {"A.A.", "B.B."}, "Vergabe aus dem Karten-Reiter ist gespeichert")
    pruefe(dot(), "Warnung nach Neustart noch da")

    # ---------- 12. Breiten, groß, dunkel ----------
    s.fill("#kartensuche", "16")
    for w in (320, 360, 390):
        s.set_viewport_size({"width": w, "height": 780})
        pruefe(s.evaluate("document.documentElement.scrollWidth") <= w, f"Karten-Reiter passt in {w} px")
        # keine Zeile ragt über den Rand hinaus
        ueber = s.evaluate(
            "[...document.querySelectorAll('#kartenliste li, #kartenliste .vergeben-knopf')]"
            ".filter(e => e.getBoundingClientRect().right > innerWidth + 0.5).length")
        pruefe(ueber == 0, f"nichts ragt bei {w} px über den Rand")
        # der Kartentitel läuft nicht unter den Knopf: kein Text ist breiter als sein Kasten
        ueberlappt = s.evaluate(
            "[...document.querySelectorAll('#kartenliste .karte-info, #kartenliste .karte-info > *')].filter(e => e.scrollWidth > e.clientWidth + 1).length")
        pruefe(ueberlappt == 0, f"kein Text unter dem Knopf bei {w} px")
    s.set_viewport_size({"width": 320, "height": 780})
    s.screenshot(path=f"{ordner}/k4-schmal.png", full_page=True)
    s.set_viewport_size({"width": 360, "height": 780})
    s.screenshot(path=f"{ordner}/k5-normal.png", full_page=True)
    gross = ctx.new_page()
    gross.set_viewport_size({"width": 1280, "height": 900})
    gross.goto(url)
    gross.click("nav >> text=Karten")
    gross.fill("#kartensuche", "16")
    gross.screenshot(path=f"{ordner}/k6-gross.png")
    pruefe(gross.evaluate("document.documentElement.scrollWidth") <= 1280, "großer Bildschirm ohne Überlauf")
    gross.close()
    daten = s.evaluate("localStorage.getItem('fehlerteufel-v1')")
    dunkel = b.new_context(viewport={"width": 360, "height": 780}, color_scheme="dark")
    d = dunkel.new_page()
    d.goto(url)
    d.wait_for_selector("#kindwahl")
    d.evaluate("d => localStorage.setItem('fehlerteufel-v1', d)", daten)
    d.reload()
    d.wait_for_selector("#kindwahl")
    d.click("nav >> text=Karten")
    d.fill("#kartensuche", "16")
    d.screenshot(path=f"{ordner}/k7-dunkel.png", full_page=True)
    dunkel.close()

    pruefe(not fehler, f"keine Browserfehler {fehler or ''}")
    b.close()
