# Fehlerteufel

Analysiert die Rechtschreibung in Kindertexten und Wörtern, gewichtet die Fehlermuster und empfiehlt
passende Karten aus den Rechtschreibboxen I–III (Beate Leßmann). Die Karten selbst sind nicht enthalten.

## Auf GitHub veröffentlichen

1. Auf github.com ein neues Repository anlegen, z. B. `fehlerteufel`.
   Bei einem kostenlosen Konto muss es für GitHub Pages **öffentlich** sein.
2. „Add file → Upload files“: den **Inhalt** dieses Ordners hineinziehen (nicht den Ordner selbst), dann „Commit changes“.
3. „Settings → Pages“: Source „Deploy from a branch“, Branch `main`, Ordner `/ (root)`, „Save“.
4. Nach kurzer Zeit läuft die App unter `https://DEIN-NAME.github.io/fehlerteufel/`.
5. Auf dem Android-Handy in Chrome öffnen → Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“.
   Danach funktioniert sie auch ohne Internet.

## So arbeitest du damit

Oben wählst du das Kind (nur Kürzel). „Prüfen“ führt in drei Schritten:

1. **Abtippen:** Art des Textes wählen und den Text **genau mit den Fehlern** abtippen. Autokorrektur der
   Handytastatur ausschalten. Bei Einzelwörtern: ein Wort je Zeile; dann bewertet die App keinen Satzanfang und
   keine Satzzeichen. Dann „Richtige Schreibung vorschlagen“. Mit Diktat- oder Abschreibvorlage kannst du diese
   stattdessen selbst einfügen.
2. **Kontrollieren:** den Vorschlag **immer prüfen**, fehlende Satzzeichen selbst ergänzen, dann „Fehler analysieren“.
3. **Üben:** oben stehen die empfohlenen Karteikarten mit dem Tipp für das Kind, darunter die Fehler im Text.
   Falsch eingeordnete Fehler unter „Alle Fehler prüfen“ abwählen. Dann speichern.

Unter „Kinder“ entsteht aus den letzten 5 Analysen der Lernplan; erledigte Karten abhaken.
Unter „Karten“ kannst du alle Karten durchsuchen und nach Box filtern.

Klassenstufe, zuletzt gewähltes Kind und Warnschwelle bleiben nach dem Schließen der App erhalten.

## Karten vergeben und Übersicht

- **Vergeben im Reiter „Karten“:** Oben wählst du unter „Karten vergeben an“ das Kind (vorbelegt ist das zuletzt gewählte
  Kind, „Niemand“ zeigt die Liste nur an). Jede Karte hat einen Knopf „Vergeben“; ein zweiter Tipp („✓ Vergeben“)
  nimmt sie zurück. Aufgeklappte Bereiche, Suche und Scrollposition bleiben dabei stehen. Steht eine Karte schon bei
  anderen Kindern, sind die Namen dabei, und der Knopf warnt schon vorher, wenn die Schwelle erreicht würde.
- **Vergeben im Lernplan:** Im Lernplan eines Kindes (Kinder, dann das Kind antippen) suchst du eine Karte über Nummer
  („16/1“), Bereich („16“) oder Stichwort und tippst sie an. Bei einer Empfehlung der Analyse genügt „Vergeben“.
  „Erledigt ✓“ beendet die Vergabe, „Zurücknehmen“ macht sie rückgängig.
- **Übersicht:** Die Liste unter „Kinder“ zeigt bei jedem Kind die vergebenen Karten. Darunter steht „Vergebene Karten“,
  nach Karte sortiert, mit den Kindern, die sie gerade haben. Empfehlungen der Analyse stehen getrennt als
  „Empfohlen, noch nicht vergeben“ und zählen nicht mit.
- **Warnung:** Ist dieselbe Karte an so viele Kinder vergeben, wie unter „Mehr → Kartenvergabe → Warnung ab“ eingestellt
  (2 bis 10 Zuordnungen oder aus), erscheinen ein Hinweis in der Übersicht, ein roter Punkt an „Kinder“ und eine
  Warnung an der Karte selbst. Schon beim Suchen und Vergeben steht, bei wem die Karte liegt.

## Gewichtung

`Punkte = Anzahl Fehler × Gewicht (Klassenstufe, Lernstufe) × eigener Faktor × (0,5 + Fehlerquote)`

Die drei höchsten Schwerpunkte erscheinen unter „Jetzt üben“ (wiederholte Fehler zuerst).
Die Gewichte stehen in `js/schwerpunkte.js`. Sie sind ein Vorschlag, kein geprüftes Diagnoseverfahren.

## Datenschutz

Texte, Kürzel und Verlauf bleiben im Browser des Geräts (localStorage); die App sendet nichts.
Wer die Browserdaten löscht, verliert sie – deshalb unter „Mehr“ regelmäßig eine Sicherung herunterladen.
Keine Kinderdaten ins Repository hochladen (auch keine Sicherungsdateien).

## Grenzen

- Noch keine Fotoerkennung (zweiter Ausbauschritt).
- Der Schreibvorschlag kennt den Sinn eines Satzes nicht („schon/schön“, „das/dass“).
- Die Einordnung ist regelbasiert und kann irren.
- Ohne passende Karte: Kommafehler. Bereiche 23–26, 28, 31, 34, 37 stehen im Katalog,
  werden aber teils nicht oder selten automatisch vorgeschlagen (Übungs- und Arbeitstechniken).
- Unterschied in den Übersichten: Das Plakat zu Box I nennt für die Wortfamilie „stellen“ die Karte 35/5,
  das Plakat zu Box III die 35/3. Die App verwendet 35/3.

## Für Entwickler

    node --test tests/app.test.js
    python3 -m http.server 8000          # dann http://localhost:8000
    python3 tests/browser_test.py http://localhost:8000/ /tmp   # braucht Playwright und Chrome
    python3 tests/browser_vergabe.py http://localhost:8000/ /tmp   # Kartenvergabe, Warnung, gemerkte Einstellungen
    python3 tests/browser_kartenreiter.py http://localhost:8000/ /tmp   # Vergabe im Reiter „Karten“

Wortliste neu bauen (`pip install wordfreq`, `npm pack dictionary-de`):

    python3 tools/build_lexikon.py <index.aff> <index.dic>

Nach Änderungen an Dateien in `sw.js` die `VERSION` erhöhen.

## Quellen von Wortliste und Schriften

- igerman98 / Hunspell de_DE (über das npm-Paket `dictionary-de`), GPL-2.0 oder GPL-3.0
- Worthäufigkeiten: `wordfreq`, Daten unter CC BY-SA 4.0
- Schriften „Andika“ (SIL International) und „Bricolage Grotesque“, SIL Open Font License 1.1 (siehe `fonts/`)
