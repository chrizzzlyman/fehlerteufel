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

1. Kind wählen (nur Kürzel) und Art des Textes wählen.
2. Den Text **genau mit den Fehlern** abtippen. Autokorrektur der Handytastatur ausschalten.
   Bei Einzelwörtern: ein Wort je Zeile. Dann bewertet die App keinen Satzanfang und keine Satzzeichen.
3. „Richtige Schreibung vorschlagen“ – den Vorschlag **immer prüfen**, fehlende Satzzeichen selbst ergänzen.
4. „Fehler analysieren“. Falsch eingeordnete Fehler unter „Alle Fehler prüfen“ abwählen.
5. Speichern. Unter „Kinder“ entsteht aus den letzten 5 Analysen der Lernplan; erledigte Karten abhaken.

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

Wortliste neu bauen (`pip install wordfreq`, `npm pack dictionary-de`):

    python3 tools/build_lexikon.py <index.aff> <index.dic>

Nach Änderungen an Dateien in `sw.js` die `VERSION` erhöhen.

## Quellen der Wortliste

- igerman98 / Hunspell de_DE (über das npm-Paket `dictionary-de`), GPL-2.0 oder GPL-3.0
- Worthäufigkeiten: `wordfreq`, Daten unter CC BY-SA 4.0
