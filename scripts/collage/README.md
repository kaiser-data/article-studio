# Clubabend-Collage

Aus **einer** Config zwei fertige Bilder: 9:16 für WhatsApp Status, 4:5 für den LinkedIn-Feed.

```bash
node scripts/make-collage.js articles/<slug>/collage.json
node scripts/make-collage.js articles/<slug>/collage.json --format=linkedin --svg
```

Die Bilder landen in `articles/<slug>/images/` als `<slug>-whatsapp.jpg` und
`<slug>-linkedin.jpg` — dort, wo die App sie findet.

## Beim nächsten Abend

1. Fotos in `articles/<slug>/images/` legen (über die App hochladen genügt).
2. `collage.json` aus dem letzten Abend kopieren, Headline, Sieger und Fotos ändern.
3. Script laufen lassen.
4. Die zwei neuen Dateinamen ins `images:`-Feld der `article.md` eintragen.

Schritt 4 meldet das Script von selbst, solange er fehlt.

## Wo man das Ergebnis sieht

Die Collage ist eine normale Bilddatei — drei Wege:

- **Direkt:** `open articles/<slug>/images/<slug>-linkedin.jpg`
- **In der App:** Server starten (`npm start`, dann <http://127.0.0.1:8765/index.html>),
  Artikel öffnen, Inspector → **Images**. Der Tab zeigt genau das, was im Front-Matter unter
  `images:` steht — nicht, was im Ordner liegt. Fehlt der Eintrag, bleibt die fertige
  Collage unsichtbar; deshalb Schritt 4.
- **Beim Posten:** Datei aus dem Ordner hochladen. LinkedIn und WhatsApp bekommen jeweils
  ihre eigene Fassung.

## Die Config

```json
{
  "slug": "brm-2026-07-27",
  "kicker": "Berliner Rhetorikmeister · Clubabend 27. Juli 2026",
  "headline": "Die beste Rede des Abends handelte von ungehaltenen Reden",
  "logo": "../../assets/toastmasters-logo.png",
  "awardsTitle": "Sieger des Abends",
  "awards": [
    { "award": "Beste Rede", "winner": "Gaby Becker" }
  ],
  "photos": [
    { "file": "images/foto1.jpg", "alt": "Sieger des Abends" }
  ],
  "footer": {
    "lines": ["Sei dabei bei den Berliner Rhetorikmeistern!", "Jeden 2. und 4. Montag"],
    "url": "brm-toastmasters.de"
  }
}
```

Alle Pfade sind relativ zur Config, sie zieht also mit dem Artikel um. `kicker`,
`awardsTitle`, `awards` und `footer` sind optional — ohne Sieger fällt die Karte weg.

Ein Foto kann Personen markieren, wenn im Gruppenbild nicht klar ist, wer wer ist.
`x`/`y` sind Prozent der Bildfläche:

```json
{ "file": "images/foto1.jpg", "pins": [{ "n": "1", "x": 22, "y": 55 }] }
```

## Warum die Formate unterschiedlich aussehen

4:5 hat deutlich weniger Höhe als 9:16. Presst man beide in dieselbe Komposition,
werden die Fotos zu Streifen. Deshalb *rechnet* das Layout, statt fest zu platzieren —
es nimmt die reichste Variante, die den Fotos noch eine lesbare Höhe lässt:

```
2 Fotos + Sieger untereinander  →  2 Fotos + Sieger 2-spaltig  →  1 Foto + Sieger 2-spaltig
```

Was gewählt wurde, meldet das Script beim Rendern. Der Clubabend am 27.7. läuft mit einem
Foto — dort trennt sich nur die Sieger-Karte: 9:16 hat Höhe für die Liste untereinander,
4:5 springt auf zwei Spalten.

Textbreiten werden mit ImageMagick echt gemessen, nicht geschätzt — Überschriften brechen
dadurch an der richtigen Stelle und Namen kollidieren nicht mit ihrer Auszeichnung.

## Aufbau

| Datei | Zweck |
|---|---|
| `brand.js` | Farben, Schriften, Kanalformate, Typo-Skala |
| `text.js` | Textvermessung, Umbruch, Auto-Verkleinern |
| `svg.js` | Bausteine: Verlauf, Foto, Karte, Pokal, Pin |
| `layout.js` | Der Solver — wählt und rechnet die Komposition |
| `render.js` | SVG → JPEG (rsvg-convert, Inkscape als Fallback) |

## Voraussetzungen

ImageMagick und librsvg:

```bash
brew install imagemagick librsvg
```

Inkscape wird nur gebraucht, wenn `rsvg-convert` an einer Schrift scheitert — dann greift
das Script automatisch darauf zurück.

## Offener Punkt

`assets/toastmasters-logo.png` ist aus einer früheren Collage ausgeschnitten und hat einen
deckenden Maroon-Hintergrund. Sauberer wäre das offizielle Logo mit Transparenz aus dem
Toastmasters Brand Portal — dann verschwindet die sichtbare Kante im Verlauf.
