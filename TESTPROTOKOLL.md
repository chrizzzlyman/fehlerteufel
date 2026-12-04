# Testprotokoll (30.11.2026)

| Runde | Was geprüft wurde | Gefunden und behoben |
|---|---|---|
| 1 | 114 typische Kinderschreibungen (Vorschlag und Einordnung) | ausgelassenes r/l, seltene Wörter statt häufiger („Fata“), Vorsilbe ver-, Wortfamilie „geben“ bei „Geburtstag“, doppelte Fremdwort-Befunde |
| 2 | ganze Texte: Satzanfang, Nomen, wörtliche Rede, Zusammen-/Getrenntschreibung | Großschreibung im Vorschlag, unbekannte Namen, „Fuß ball“ |
| 3 | richtige Texte (Fehlalarm), 2000 Zufallsläufe, Laufzeit, Bedienung im Browser | verirrte „0“ in der Anzeige, doppeltes Speichern, Karten bei wörtlicher Rede, langsame Analyse, Hörkarte bei unnötiger Verdopplung |
| 4 | Rückmeldung aus der Praxis: Einzelwort „hunt“ | Einzelwort galt als Satzanfang (Karte 19/2 statt 16/2); Vorschlag schrieb „schnel“ groß und ließ „schule“ klein |
| 5 | Wunsch aus der Praxis: Nomen am Satzanfang | zusätzlich zur Satzanfang-Karte eine Nomenkarte; Ausnahmen für Wörter wie „Bitte“, „Halt“ und Aufforderungen |
| 6 | Rückmeldung aus der Praxis: „wampr“ | bei langem i ohne e kam 1/5 (ie hören) statt 11/5; „wir“, „Benzin“, „Musik“ galten als kurz, „lustig“ als lang |
| 7 | Rückmeldung aus der Praxis: „Flache“ | der Tipp (weich/hart) passte nicht zur Sch-Karte; Tipps jetzt je Karte, auch für ck/tz/x, Endungen, F/V/W, Nomen, wörtliche Rede, das/man/mal |
| 8 | neue Oberfläche: drei Schritte, Karteikarten-Ansicht, 320 px, Handy- und Desktopbreite, hell und dunkel, Druckansicht | Warnung, wenn der Kindertext nach dem Vorschlag geändert wird; abgeschnittene Beschriftungen; Abstände. Fehleranalyse unverändert |
| 9 | Rückmeldung aus der Praxis: Klassenstufe sprang bei jedem Start auf 2; neue Funktion Kartenvergabe mit Übersicht und Warnschwelle | Klassenstufe und gewähltes Kind wurden nicht gespeichert (fest „Klasse 2“ im Code). Jetzt in den Einstellungen gespeichert, auch in der Sicherung. Ein zweiter Tipp auf „Kinder“ führt aus dem Lernplan zurück zur Liste |
| 10 | Wunsch: im Reiter „Karten“ das Kind wählen und Karten direkt vergeben | Klassenname `.zusatz` gehörte schon dem gestrichelten Kasten im Ergebnis (jetzt `.vermerk`); lange Titel wie „vorgestern/heute/morgen“ liefen unter den Knopf. Aufgeklappte Bereiche, Suche, Scrollposition und Fokus bleiben beim Vergeben erhalten |

Letzter Stand: 27/27 automatische Tests bestanden (davon 5 zu Einstellungen und Kartenvergabe); zusätzliche Browsertests `tests/browser_vergabe.py` und `tests/browser_kartenreiter.py`; Browserdurchlauf in Chrome (Handy- und Desktopbreite) ohne Fehlermeldung,
auch offline. Schreibvorschlag bei der Testliste aus Runde 1: 103 von 114 richtig. Die Liste wurde beim Entwickeln
benutzt – bei neuen Kindertexten ist mit einer niedrigeren Trefferquote zu rechnen.

Nicht geprüft: ein echtes Android-Gerät, die veröffentlichte GitHub-Seite, echte Kindertexte aus deiner Klasse.
