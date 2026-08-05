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
2. `collage.json` aus dem letzten Abend kopieren; Headline, Sieger und Fotos ändern.
   Bei Gruppenfotos `people` von links nach rechts eintragen.
3. `node scripts/make-collage.js articles/<slug>/collage.json --preview` laufen lassen und
   den Kontaktbogen kurz ansehen.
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
    { "file": "images/gruppe.jpg", "people": ["Mirko Heilck", "Gaby Becker"] },
    { "file": "images/rede.jpg" }
  ],
  "footer": {
    "lines": ["Sei dabei bei den Berliner Rhetorikmeistern!", "Jeden 2. und 4. Montag"],
    "url": "brm-toastmasters.de"
  }
}
```

Alle Pfade sind relativ zur Config, sie zieht also mit dem Artikel um. `kicker`,
`awardsTitle`, `awards` und `footer` sind optional — ohne Sieger fällt die Karte weg.

**Das erste Foto ist das Hauptmotiv.** Es bekommt die größte Fläche und trägt die Badges;
die Reihenfolge im Array ist die einzige Priorisierung, die es gibt.

**`people` nennt, wer auf dem Foto steht — von links nach rechts.** Mehr braucht es nicht:
Die Gesichter werden erkannt, der Ausschnitt daraus abgeleitet, und wer sowohl hier als
auch unter `awards` steht, bekommt ein Badge an der richtigen Stelle. Stimmen Namenszahl
und erkannte Gesichter nicht überein, bleiben die Badges weg und das Script sagt es —
lieber keines als eines auf der falschen Person.

Badges sitzen nur auf dem Hauptfoto. Wird es klein — etwa als halbe Kachel neben einem
zweiten Foto —, fallen sie ganz weg: fünf Labels auf einer schmalen Kachel verdecken genau
die Leute, auf die sie zeigen. Die Sieger-Karte nennt ohnehin jeden Namen, und das Script
meldet den Wegfall.

Prüfen lässt sich das mit `--preview`: das schreibt einen Kontaktbogen, der jedes Foto mit
den erkannten Gesichtern, den zugeordneten Namen und dem abgeleiteten Ausschnitt zeigt.

### Wenn es doch mal anders soll

Beides wird im Normalbetrieb nicht gebraucht.

```json
"layout": "stack",
"layout": { "whatsapp": "stack", "linkedin": "heroSide" },

{ "file": "images/gruppe.jpg", "crop": { "x": 17.7, "y": 15.7, "w": 59.9, "h": 83.3 } },
{ "file": "images/gruppe.jpg", "crop": { "linkedin": { "x": 20, "y": 10, "w": 55, "h": 85 } } }
```

`layout` steht oben in der Config, `crop` am Foto; beide akzeptieren einen Wert für alle
Kanäle oder eine Aufteilung nach Kanal. Ein gesetzter `crop` schaltet nur die Ableitung
ab — die Badges hängen an den Gesichtern und bleiben, wo sie hingehören.

Wer ohne Namen einzelne Personen markieren will, kann weiterhin nummerierte Pins setzen;
`x`/`y` sind Prozent der Bildfläche:

```json
{ "file": "images/foto1.jpg", "pins": [{ "n": "1", "x": 22, "y": 55 }] }
```

## Warum die Formate unterschiedlich aussehen

4:5 hat deutlich weniger Höhe als 9:16. Presst man beide in dieselbe Komposition, werden
die Fotos zu Streifen. Deshalb *rechnet* das Layout, statt fest zu platzieren.

Eine Komposition ist ein Baum aus Reihen und Spalten. Seine Höhe bei gegebener Breite ist
damit exakte Arithmetik statt Suche — der Solver kann also durchprobieren, ohne zu rendern.
Aus einem Katalog benannter Kompositionen nimmt er die beste, die passt:

```
heroRow   Hauptbild oben, der Rest darunter in Reihen
heroSide  Hauptbild links, die anderen als Spalte daneben
heroTall  Hauptbild über kleinen Kacheln, ein hohes Foto über die volle Höhe daneben
stack     alles untereinander — passt immer, überrascht nie
```

Verworfen wird eine Komposition, sobald eine Kachel unter ein Viertel der Blockbreite
fällt oder zu weit von der eigenen Bildform abweicht. Von den verbleibenden gewinnt die,
die die meisten Fotos zeigt und den Block am besten füllt. Erst wenn keine Anordnung des
vollen Satzes passt, fällt ein Foto weg; erst danach schrumpft die Typografie. Was gewählt
wurde, meldet das Script beim Rendern.

Zwei Querformate landen dadurch auf 9:16 untereinander in voller Breite und auf 4:5
nebeneinander — dieselben Fotos, andere Anordnung, statt auf dem engeren Format eines
wegzuwerfen.

Textbreiten werden mit ImageMagick echt gemessen, nicht geschätzt — Überschriften brechen
dadurch an der richtigen Stelle und Namen kollidieren nicht mit ihrer Auszeichnung.

## Aufbau

| Datei | Zweck |
|---|---|
| `brand.js` | Farben, Schriften, Kanalformate, Typo-Skala |
| `text.js` | Textvermessung, Umbruch, Auto-Verkleinern |
| `svg.js` | Bausteine: Verlauf, Foto, Karte, Pokal, Pin, Badge |
| `faces.swift` | Gesichtserkennung über Apple Vision |
| `faces.js` | Build und Cache dafür, Ausschnitt und Anker daraus |
| `anchor.js` | Namen × Auszeichnungen → Badges |
| `compose.js` | Kompositionsbäume: Algebra, Katalog, Auswahl |
| `layout.js` | Der Solver — wählt und rechnet die Komposition |
| `preview.js` | Kontaktbogen für `--preview` |
| `render.js` | SVG → JPEG (rsvg-convert, Inkscape als Fallback) |

## Voraussetzungen

ImageMagick und librsvg:

```bash
brew install imagemagick librsvg
```

Inkscape wird nur gebraucht, wenn `rsvg-convert` an einer Schrift scheitert — dann greift
das Script automatisch darauf zurück.

Die Gesichtserkennung nutzt Apple Vision und braucht die Xcode Command Line Tools
(`xcode-select --install`). Der erste Lauf kompiliert einmalig ein kleines Binary nach
`.bin/`, danach dauert ein Foto etwa eine halbe Sekunde; das Ergebnis liegt als
`<foto>.faces.json` daneben und wird nur bei geändertem Bild neu gemessen. Fehlt die
Erkennung, rendert alles weiter — nur eben ohne abgeleiteten Ausschnitt und ohne Badges.

## Offener Punkt

`assets/toastmasters-logo.png` ist aus einer früheren Collage ausgeschnitten und hat einen
deckenden Maroon-Hintergrund. Sauberer wäre das offizielle Logo mit Transparenz aus dem
Toastmasters Brand Portal — dann verschwindet die sichtbare Kante im Verlauf.
