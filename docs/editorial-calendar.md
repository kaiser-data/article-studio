# Editorial Calendar

**Stand:** 2026-11-11 · **Zeitzone:** durchgehend Europe/Berlin · **Owner:** Marty

Quelle der Strategie: `docs/superpowers/specs/2026-08-03-multi-channel-publishing-strategy-design.md`.
Diese Datei ist die operative Wahrheit für **Datum + Uhrzeit**. Das Frontmatter-Feld
`publishDate` kann nur ein Datum, deshalb steht die Uhrzeit ausschließlich hier.

Nichts wird ohne ausdrückliche Freigabe veröffentlicht oder versendet.

---

## Statusdefinitionen

| Status | Bedeutung |
|---|---|
| `planned` | Slot steht, Text existiert noch nicht |
| `blocked` | Fakten, Fotos, Consent oder Freigabe fehlen — Slot rutscht, wenn nicht rechtzeitig gelöst |
| `review` | Text steht, wartet auf Martys Freigabe (Frontmatter bleibt `drafting`) |
| `ready` | Freigegeben, Slot und Assets vollständig |
| `posted` | Veröffentlichung bestätigt, `live_url` und tatsächliche Zeit eingetragen |
| `skipped` | Bewusst nicht veröffentlicht, Grund vermerkt |

## Posting-Zeitfenster — verbindlich seit 2026-08-08

| Kanal | Optimum | Obergrenze | Begründung |
|---|---|---|---|
| Persönliches LinkedIn (Long-Form) | **Mo 08:00 · Di / Mi / Do 08:30** — bis 3/Woche | **17:30** | Midweek-Morgen ist das stärkste Fenster. Ein langer Fachpost braucht Aufmerksamkeit, und die sinkt zum Abend hin; Freitag und Wochenende bleiben frei |
| Persönliches LinkedIn (Kurzpost) | am Anlass, so früh wie möglich | **19:00** | Hängt am Originalpost, nicht am Tagesrhythmus — zählt nicht gegen die 3/Woche |
| BRM LinkedIn Page | **werktags 12:00** — eigener Kanal, mehrere Posts pro Woche erlaubt *(seit 2026-10-22, vorher Mi/Do)* | **19:00** — oder der Clubabend, falls der früher liegt | Mittagsfenster, kollidiert nicht mit dem persönlichen Morgen-Slot. Eine Clubseite verträgt den Feierabend; was den Abend bewerben soll, ist nach dem Abend wertlos |
| WhatsApp-**Kanal** (Community) | **So 18:00** — Rückblick + Erinnerung + Ort in **einer** Nachricht | **21:00** | Sonntagabend wird die Woche geplant, und seit 2026-08-08 fällt der Ort schon sonntags. Der Kanal erreicht auch Gäste — deshalb liegt hier das Werbende, nicht das Organisatorische |
| WhatsApp-**Gruppe** (BRM Mitglieder) | **Mo vormittags** — Agenda: Rollen und Ablauf | **16:00** | Nur was dem Mitglied nützt. Die Agenda muss vor dem Feierabend da sein, sonst erfährt niemand seine Rolle rechtzeitig |
| Meetup | keine feste Zeit | — | Dauerhafter Eintrag, kein Feed-Timing |

Die **Optimum-Zeiten** bleiben eine Starthypothese, keine Messung — Task 9 Schritt 5 verändert
monatlich genau eine Variable, der Posting-Slot ist die erste. Die **Obergrenzen** sind keine
Hypothese: sie sind die Entscheidung, ab wann ein Post lieber verschoben als noch schnell
rausgeschickt wird.

### Verbindlich, mit offener Einspielphase (Entscheidung 2026-08-08)

Die Fensterregel hat in einer Woche zweimal nicht getragen: THEMIS ging exakt auf der
Obergrenze raus, der Rückblick 27.7. dreieinhalb Stunden darüber. Offen war, ob das Fenster
ernst gemeint ist oder als unverbindlich gekennzeichnet gehört. **Entschieden: verbindlich.**

Was das konkret heißt, in dieser Reihenfolge:

1. **Optimum verpasst ist kein Slotverlust.** Der Tag gehört dem Post weiter, bis zur
   Obergrenze. Früh im Fenster ist besser als spät — aber spät ist nicht verboten.
2. **Über der Obergrenze wird nicht mehr gepostet, sondern verschoben**, auf das nächste
   reguläre Fenster desselben Kanals. Bewusst und mit Eintrag, nicht still.
3. ~~**Das Mittel ist der Vorabend, nicht der Vormittag.**~~ ⛔️ **Aufgehoben am 2026-08-22.**
   Die Regel stand 19 Tage im Plan und ist an keinem einzigen davon ausgeführt worden; kein
   Post im August ist über einen am Vorabend gesetzten Timer rausgegangen. **Das Mittel ist
   jetzt: fertig sein, und posten, wenn man am Rechner ist — im Fenster, von Hand.**
   Begründung im Nachtrag 2026-08-22.

**Die Einspielphase hat bewusst kein Enddatum** (Marty, 8.8.: „ich versuche mein Bestes, wir
müssen das mit der Zeit sehen"). Ein Termin, der hier erfunden würde, wäre nur eine zweite
Regel zum Verpassen. Dafür wird ab jetzt **gemessen**: jeder veröffentlichte Post trägt seine
Ist-Zeit ins Fenster-Protokoll. Ohne diese Zahlen gibt es nichts, was man „mit der Zeit
sehen" könnte — dann wäre die Phase nur ein anderes Wort für unverbindlich.

Beantwortet wird das beim monatlichen Durchgang, nicht zwischendurch:

- **Posts landen im Fenster** → Die Phase ist durch, die Regel trägt sich selbst.
- **Posts landen daneben, aber immer zur ähnlichen Zeit** → Nicht die Disziplin ist falsch,
  sondern das Fenster. Das Optimum wird auf die Ist-Zeit gezogen.
- **Posts streuen ohne Muster** → Das Problem sitzt im Vorabend-Termin, nicht im Fenster.

### Fenster-Protokoll

Eine Zeile je veröffentlichtem Post, rückwirkend ab 3.8. Eingetragen wird die Ist-Zeit, nicht
die Begründung — die steht in der Kalenderzeile.

| Datum | Post | Kanal | Fenster (das galt) | Ist | Befund |
|---|---|---|---|---|---|
| 03.08. | Bilt / BonaFlow | Personal | 08:00 – 17:30 | ❓ (Frontmatter 08:52) | Uhrzeit + `live_url` nachzutragen |
| 03.08. | TM-Tag-Repost (kurz) | Personal | 17:00 – 19:00 | ❓ (Frontmatter 09:49) | Frontmatter deutet auf **vormittags**, also Stunden *vor* dem Slot — nachzutragen |
| 07.08. | THEMIS | Personal | 12:00 – 14:00 *(Sonderfenster Fr)* | 14:00 | ✓ gehalten, aber auf der Obergrenze, ohne Puffer |
| 07.08. | Rückblick 27.7. | BRM Page | 12:00 – 15:00 | 18:30 | ✗ 3:30 über der Obergrenze |
| 09.08. | Erinnerung 10.8. (von Hand) | WA-Kanal | 18:00 – 21:00 | ❓ nachzutragen | ⚠️ Gesendet, aber **nur die Erinnerung** — der Rückblick fehlte, also ging die halbe Nachricht raus |
| 10.08. | Rückblick 27.7. (Kanal) | WA-Kanal | *keins — Nachholung* | 17:00 (geplant) | Nachtrag zum 9.8., nicht eigener Slot |
| 10.08. | Agenda 10.8. | WA-Gruppe | vormittags – 16:00 | ~17:00 | ✗ über der Obergrenze — bewusste Ausnahme, Nutzen hängt am Abend (19:00), nicht an der Uhrzeit |
| 11.08. | **Cognee / Cognost** | Personal | 10:00 – 17:30 | ❓ nachzutragen | ✅ **Im Fenster** (bestätigt 12.8.) — erster Long-Form seit dem 7.8. |
| 11.08. | **Recap 10.8.** | BRM Page | 12:00 – 19:00 | ❓ nachzutragen | ✅ **Im Fenster** (bestätigt 12.8.) |
| 11.08. | **Rückblick 10.8. kurz** | WA-Kanal | – 21:00 | ❓ nachzutragen | ✅ **Im Fenster** (bestätigt 12.8.) — damit ist der 11.8. ein Drei-Kanal-Tag |
| 13.08. | **AI Builder — Ankündigung** | Personal | 08:30 – 17:30 | ❓ nachzutragen | ✅ Raus (Frontmatter 13.8.) — **Kalenderzeile erst am 19.8. nachgezogen** |
| 13.08. | **Activation Forensics** | Personal | nachmittags – 17:30 | ❓ nachzutragen | ✅ Raus (Frontmatter 13.8.) — **Kalenderzeile erst am 19.8. nachgezogen** |
| 17.08. | **AI Builder — Erinnerung** ⚡ | Personal | am Anlass – 19:00 | ❓ nachzutragen | ✅ Raus (bestätigt 18.8.) — Kurzpost, zählt nicht gegen die 3/Woche |
| 18.08. | *(nichts)* | Personal | 08:30 – 17:30 | **—** | ✗ **Kein Post.** Reaction Dynamics war um 12:50 fertig und freigabebereit; den Tag hat der Host-Abend gekostet, nicht der Text |
| 19.08. | **AI Builder — Rückblick** ⚡ | Personal | 17:30 – 19:00 | ❓ nachzutragen | ✅ Raus (Frontmatter `posted`, 19.8.) — Kurzpost, zählt nicht gegen die 3/Woche |
| 20.08. | *(nichts)* | Personal | 08:00 – 17:30 | **—** | ✗ **Kein Post, zweiter Tag in drei.** Reaction Dynamics war seit dem 18.8. fertig und freigabebereit; der Vorabend-Timer am 19.8. 20:00 hat wieder nicht stattgefunden |
| 20.08. | *(nichts)* | BRM Page | 12:00 – 19:00 | **—** | ✗ **Kein Post** — der Text existiert nicht (`npm run check`: HIGH seit dem 3.8.). Cutoff Fr 21.8. 19:00 |
| 21.08. | *(nichts)* | Personal | 08:00 – 17:30 *(Ausnahme Fr)* | **—** | ✗ **Kein Post, dritter Tag in vier.** Reaction Dynamics unverändert fertig seit dem 18.8., 2969/3000 — **vierter verlorener Slot.** Der Vorabend-Timer am 20.8. hat wieder nicht stattgefunden |
| 21.08. | *(nichts)* | Personal ⚡ | 12:00 – 14:00 | **—** | ✗ **Kein Post.** Digital Minds war bedingt und nachrangig; die Arbeits-Deadline 20.8. 20:00 verstrich, der Text existiert bis heute nicht |
| 22.08. | *(nichts)* | Personal | 12:00 – 17:30 | **—** | ✗ **Fünfter verlorener Slot für Reaction Dynamics** — und der erste, der schon zu war, als er vergeben wurde: der Plan entstand um 20:30. Kein Fehler des Mechanismus, sondern des Zeitpunkts, an dem geplant wurde. **Neu: Di 25.8.** |
| 21.08. | *(nichts)* | BRM Page | 12:00 – 19:00 | **—** | ✗ **Kein Post, harter Cutoff verstrichen.** Einladung 24.8., dritter verlorener Slot — Ordner nie angelegt, Startzeit und Thema nie geliefert → **skipped am 22.8.** |
| 25.08. | *(nichts)* | Personal | 12:00 – 17:30 | **—** | ✗ **Sechster verlorener Slot für Reaction Dynamics** — und der erste ohne Timer, von Hand, genau wie am 22.8. beschlossen. Gescheitert ist er an derselben Stelle wie die fünf davor: der Text war fertig, das Einfügen ist nicht passiert. **Damit ist auch die Ersatzregel widerlegt** |
| 25.08. | *(nichts)* | BRM Page | 12:00 – 19:00 | **—** | ✗ **Kein Post** — Recap 24.8., Ordner nie angelegt. Cutoff Mi 26.8. 19:00 ebenfalls verstrichen |
| 27.08. | *(nichts)* | Personal | 12:00 – 17:30 | **—** | ✗ **Der reservierte Slot ist verfallen** — kein frisches Material eingetragen. ⚠️ **Und Reaction Dynamics lag fertig daneben, ohne ihn zu bekommen:** die Reservierung war für Neues gedacht, also hat niemand den Altbestand angeboten. Ein leerer Slot neben einem fertigen Text ist der teuerste Fehler im Plan, hier zum sechsten Mal |
| 26.08.–01.09. | *(nichts)* | alle Kanäle | — | **—** | ✗ **Sieben stille Tage auf allen drei Kanälen.** Letzter Post überhaupt: 19.8. (Kurzpost). **Letzter Long-Form: 13.8.** — am 2.9. sind das **20 Tage** |
| 02.09. | *(nichts)* | Personal | 15:35 – 17:30 | **—** | 🟡 **Fenster bewusst nicht genutzt, und das ist der Unterschied zu den sechs davor.** Marty am 2.9., nach erteilter Freigabe: „ich will noch anpassen also fotos hinzufügen und tags". **Der erste der sieben Slots, der aus einem inhaltlichen Grund verstreicht statt aus keinem** — vorher war der Text immer fertig und der Slot trotzdem leer |
| 03.09. | **Reaction Dynamics** | Personal | 08:30 – 17:30 | ❓ nachzutragen | 🟢 **Siebter und letzter Slot.** Drei Bilder statt einem, Gesicht zuerst. ⏱ **Harter Cutoff 17:30, danach `skipped`** |
| 21.10. | *(nichts)* | alle Kanäle | 10:00 – 19:00 | **—** | ✗ **Neustart-Tag ohne Post.** Vier Zeilen geplant (Büchli-Kommentar + Post, Event anlegen, Rückblick 12.10.), keine raus. Am 22.10. verfielen zusätzlich die mloda-Slots 08:00/08:30. Alles neu gesetzt ab Do 22.10. 12:00. *(Korrektur: Büchli-Kommentar und Rückblick 12.10. BRM Page sind raus, bestätigt 22.10. vormittags — Tag nachzutragen)* |

**Befund nach acht Zeilen — die Streuung hat aufgehört.** Fünf Zeilen lang lag kein Post
im Fenster; am 11.8. lagen **alle drei** drin. Das ist kein Beweis, dass die Regel jetzt
trägt — drei Zeilen an einem Tag sind ein Tag, kein Muster —, aber es ist die erste
Bewegung in die richtige Richtung, seit das Protokoll existiert.

**Nachtrag 19.8. — die vier neuen Zeilen sagen zwei verschiedene Dinge.** Der 13.8. und der
17.8. sind stille Erfolge: drei Posts sind rausgegangen, und nur der Kalender wusste es
sechs Tage lang nicht. Das ist ein Buchhaltungsfehler, kein Planungsfehler — er kostet
nichts außer der Zahl, an der alles andere gemessen wird. **Der 18.8. ist die neue Sorte
Fehlschlag:** zum ersten Mal im August verfällt ein Slot, ohne dass ein Text fehlte. Alle
bisherigen Regeln in dieser Datei zielen auf unfertige Texte — gegen einen Abend, den Marty
selbst ausrichtet, hilft keine davon. **Was hilft, ist die Zeile in den Kalender zu
schreiben, bevor der Tag kommt:** an einem Host-Datum steht kein Long-Form, und der
Vorabend davor trägt zwei Posts statt einem.

**Nachtrag 20.8. — der Vorabend ist jetzt der einzige offene Punkt, und er ist zweimal
hintereinander ausgefallen.** Der 19.8. hat funktioniert: der Kurzpost ist raus, im Fenster.
Was nicht stattgefunden hat, ist die zweite Zeile desselben Abends — **Reaction Dynamics um
20:00 in den Scheduler, Timer auf 08:00**. Der Text war seit dem 18.8. um 12:50 fertig,
2969/3000, alle Gates grün; er hat jetzt seinen **dritten** Slot verloren, und keiner davon
ist an ihm gescheitert. Am 18.8. war es der Host-Abend — dagegen half keine Regel, deshalb
steht seitdem die Host-Tag-Regel im Kalender. Heute war es kein Host-Tag. **Der Unterschied
zwischen einem Post, der rausgeht, und einem, der nicht rausgeht, ist in dieser Woche
ausschließlich der Timer am Vorabend.** Das ist die einzige Regel in dieser Datei, die seit
dem 8.8. gefordert und noch nie ausgeführt wurde.

**Der Vorabend-Termin hat trotzdem weiter nicht stattgefunden**, und dafür gibt es am
12.8. einen sauberen Beleg: die AI-Builder-Ankündigung war am 11.8. um 08:10 fertig, hatte
`ready_by` 11.8. 20:00 und ihren Slot am 12.8. 08:30 — sie ist trotzdem nicht in den
Scheduler gekommen und hat ihr Optimum verpasst. **Ein Post, der einen Tag vor seinem Slot
fertig ist und ihn trotzdem verpasst, kann nur am Vorabend gescheitert sein.** Die Fenster
bleiben deshalb unverändert; die Ist-Zeiten sagen weiter nichts über sie aus.

---

## Zwei Deadlines pro Eintrag

Jede Zeile trägt zwei Termine, nicht einen:

| Feld | Bedeutung |
|---|---|
| `ready_by` | **Text fertig, Assets da, freigegeben.** Standard: **20:00 am Vorabend** des Postings |
| `target_datetime` | **Veröffentlichung.** Die Zeit, zu der der Beitrag im Feed steht |

⛔️ **Geändert am 2026-08-22.** `ready_by` hieß bis dahin zusätzlich: *am Vorabend um 20:00
sitzt der Post im Scheduler mit Timer.* Dieser Termin hat 19 Tage lang kein einziges Mal
stattgefunden, und jeder verlorene Slot im August hängt an ihm. **`ready_by` ist ab jetzt
nur noch eine Arbeits-Deadline** — es sagt, wann der Text fertig sein muss, nicht, dass
abends jemand etwas einplant. Veröffentlicht wird von Hand, am Tag, im Fenster.

Daraus folgen drei Regeln:

1. **`ready_by` verpasst ≠ Slot verpasst — aber es ist die Warnung.** Ist ein Post am
   Abend davor nicht fertig, wird noch am selben Abend entschieden: fertig machen oder den
   Slot bewusst schieben. Nicht am nächsten Morgen improvisieren.
2. **`blocked` heißt: der Blocker muss vor `ready_by` fallen**, nicht vor
   `target_datetime`. Fehlende Fakten, Fotos oder Freigaben brauchen den Vorabend als
   letzten Zeitpunkt, nicht die Postingminute.
3. **Kein Posten ohne Freigabe.** Unverändert und unabhängig vom Mechanismus: Marty gibt
   jeden Post einzeln frei, jedes Mal.

Ausnahme: Reposts und reaktive Kurzposts (Kommentar auf einen fremden Beitrag) haben
kein sinnvolles `ready_by` am Vorabend — sie hängen am Originalpost. Dort steht
`ready_by` = derselbe Tag, so früh wie möglich.

### Fixe Zeit oder Fenster?

`target_datetime` darf **ein Fenster** sein (`15:00–17:30`) statt einer Minute. Wann was:

| Form | Wann |
|---|---|
| **Feste Minute** | Der Post sitzt im Scheduler mit Timer. Das ist der Normalfall bei Vorabend-Planung |
| **Fenster** | Der Post wird von Hand gepostet, weil `ready_by` schon verstrichen ist oder die Freigabe erst am Tag selbst kommt |

Ein Fenster ist keine Aufweichung, sondern ehrlicher: wer um 16:00 in einem Termin sitzt,
postet nicht um 16:00. Es hat immer **ein Optimum** und eine **harte Obergrenze** — ohne die
wird aus dem Fenster „irgendwann heute" und der Slot verfällt still.

Nachholposten am selben Tag: der Morgen-Slot ist weg, aber der Tag nicht. Für Long-Form ist
**früh im Fenster besser** — ein langer Fachpost braucht Aufmerksamkeit, und die sinkt zum
Abend hin. Nach 17:30 wird nichts Langes mehr nachgeschoben, dann lieber bewusst schieben.

---

## Altbestand: Lernstück statt Recap

Die Hackathon-Posts liegen zwischen zwei und sechs Wochen zurück. Das ist **kein Grund, sie
zu komprimieren** — zwei lange Fachposts innerhalb von 24 Stunden konkurrieren gegeneinander,
und ab dem dritten Recap in Folge liest das Publikum das Genre statt den Inhalt.

Der Alterungsschaden sitzt nicht im Posting-Datum, sondern im Text. Deshalb gilt für jeden
Post aus dem Altbestand vor `ready`:

1. **Zeitmarker raus.** Formulierungen wie „a few weeks back", „letztes Wochenende",
   „gerade eben" datieren den Post. Das Event gehört als Kontext in den Mittelteil, nicht
   als Zeitangabe in die Eröffnung.
2. **Rahmen von Bericht auf Erkenntnis drehen.** Nicht „wir waren dort und haben X gebaut",
   sondern „X zu bauen hat Y gezeigt". Ein Lernstück verfällt nicht.
3. **Hooks bleiben.** Die bestehenden Eröffnungszeilen sind ergebnisgetrieben und tragen —
   nur die Datierung dahinter muss weg.

Reihenfolge nach Stärke, nicht nach Chronologie: der gewonnene Track zuerst, das riskanteste
Thema zuletzt.

---

## Woche auf einen Blick

| Woche | Persönliches LinkedIn | BRM Page | WhatsApp |
|---|---|---|---|
| KW 32 (3.–9.8.) | ✅ **Mo Bilt 08:00** · ✅ Mo TM-Tag-Repost 17:00 *(kurz)* · ✅ **Fr THEMIS 14:00** · ⛔️ Mi Rede-Ankündigung *(skipped)* · ⛔️ Rede-Reflexion *(skipped 10.8.)* | ✅ **Fr Rückblick 27.7. 18:30** · ⛔️ Fr Rückblick+Einladung *(skipped)* | ⛔️ Rede-Support *(skipped)* · 🟡 **So Kanal: nur Erinnerung raus** — Rückblick + Ort fehlten, nachgereicht Mo 10.8. |
| KW 33 (10.–16.8.) | ⛔️ Mo 08:00 verstrichen *(Agent Multiverse)* · ✅ **Di Cognee** · **Do früh AI Builder** *(vom Mi verschoben, Absturz beim Posten)* · **Do nachmittags Activation Forensics** *(Text fehlt noch)* · **Sa/So Cognee-Rückblick** ⚡*kurz* | ✅ **Di Recap 10.8.** | ✅ Mo Kanal + Gruppe · ✅ **Di Kanal: Rückblick 10.8. kurz** · ⛔️ Gruppe: Auszeichnungen 27.7. *(skipped)* |
| KW 34 (17.–23.8.) | ⚠️ **Null Long-Form.** ✅ Mo 17.8. Erinnerung AI Builder ⚡*kurz* · ⛔️ Di 18.8. nichts *(Host-Abend)* · ✅ Mi 19.8. AI-Builder-Rückblick ⚡*kurz* · ⛔️ Do 20.8. nichts *(kein Timer)* · ⛔️ **Fr 21.8. nichts** *(vierter verlorener Slot)* · ⛔️ Fr 21.8. Digital Minds ⚡ *(Text existiert nicht → gestrichen)* · ⛔️ **Sa 22.8. Fenster verstrichen** *(Plan entstand 20:30)* → **Di 25.8.** | ⛔️ **Einladung 24.8. skipped** *(3× verschoben, Cutoff 21.8. 19:00 verstrichen)* | **So 23.8. 18:00 Kanal: Erinnerung + Ort** *(X-Group)* — braucht nur die Startzeit |
| KW 35 (24.–30.8.) | ⚠️ **Null Posts, zweite Woche in Folge ohne Long-Form.** ⛔️ Mo 24.8. kein Long-Form *(Host-Tag)* · ⛔️ **Di 25.8. Reaction Dynamics, sechster verlorener Slot** *(erster ohne Timer — auch das hat nicht getragen)* · ⛔️ **Do 27.8. reservierter Slot verfallen** *(kein frisches Material — und der Altbestand wurde nicht angeboten)* | ⛔️ **Recap 24.8. — Ordner nie angelegt,** Cutoff Mi 26.8. 19:00 verstrichen | ❓ Agenda + Erinnerung 24.8.: Texte existieren, Versand nicht bestätigt |
| KW 36 (31.8.–6.9.) | 🟡 Mi 2.9. Fenster bewusst nicht genutzt *(Bilder + Tags wurden vervollständigt)* · 🟢 **Do 3.9. 08:30–17:30 Reaction Dynamics, von Hand** *(siebter und letzter Slot, harter Cutoff Do 17:30)* | *(nichts geplant — kein Text im Bestand)* | *(nichts geplant)* |

⚡ = Kurzpost, zählt nicht gegen die 3 Long-Form/Woche. **KW 33 steht mit Cognee, AI Builder
und Activation Forensics auf der Obergrenze** — der Cognee-Rückblick am Wochenende geht nur
als Kurzpost durch. Wird daraus doch ein Long-Form, muss er auf Mo 17.8.

### ⚠️ Der Kalender war eine Wunschliste — Umbau 2026-08-07

Zahlen vom 7.8.: **2 veröffentlicht, 18 offen mit Text.** Seit dem 3.8. ist nichts mehr
rausgegangen, während vier Slots verstrichen sind (THEMIS 6.8., Reflexion 7.8.,
Einladung 5.8., Rückblick 3.8.). Kein einzelner davon war Planungsfehler — in Summe sind
sie einer: **Termine wurden an Texte vergeben, die es noch nicht gab.**

Ein Slot für einen unfertigen Text erzeugt keinen Post. Er erzeugt einen Termin, an dem
etwas fehlt — und ein Gefühl von Rückstand, das die Arbeit nicht leichter macht.

**Nachtrag 14:00 desselben Tages: THEMIS ist raus.** Damit **3 veröffentlicht, 17 offen** —
die Zahl bewegt sich zum ersten Mal seit dem 3.8. Der Post ging um 14:00 raus, also exakt
an der Obergrenze seines Fensters: gehalten, aber ohne Puffer. Das bestätigt den Umbau
oben, es widerlegt ihn nicht — der Text war seit dem 6.8. fertig, gepostet wurde er erst,
als er einen Termin bekam, den nichts anderes mehr blockierte. **Nächster fälliger Schritt
ist keine Planung, sondern eine Entscheidung: die Rede-Reflexion heute schreiben oder
bewusst `skipped` setzen.**

**Neue Regel: ein Slot gehört nur einem Text, der seine Gates besteht.**

| Zustand | Was er bekommt |
|---|---|
| `ready` — Gates grün, freigegeben | **Einen Termin.** Fest, im Kalender |
| `review` — Text steht, Freigabe fehlt | Einen Termin, wenn die Freigabe realistisch bis `ready_by` kommt |
| `blocked` / `planned` — Text fehlt oder Blocker offen | **Keinen Termin, sondern die Warteschlange** und eine Arbeits-Deadline |

**Die Warteschlange** ist nach Dringlichkeit sortiert, nicht nach Datum. Am Vorabend um
20:00 bekommt der oberste fertige Post den nächsten freien Slot. Termingebundenes steht
oben, dann das Älteste.

Zwei Dinge werden damit unmöglich: ein Post kann nicht mehr „verspätet" sein, bevor er
existiert — und ein fertiger Post kann nicht mehr liegen bleiben, weil der Kalender den
Tag schon vergeben hat.

**Termingebundene Posts sind die Ausnahme:** Cognee (14.8.) und Activation Forensics
(Apart 14.–16.8.) behalten feste Termine, weil ihr Anlass nicht verschiebbar ist. Sie
tragen dafür eine harte Cutoff-Zeit — nicht fertig heißt dort `skipped`, nicht „später".

### Nachtrag 2026-08-10, 16:45 — der Fehler ist umgezogen

Zahlen heute: **4 veröffentlicht, 13 offen** (7.8. waren es 3 zu 17). Das Verhältnis
verbessert sich, liegt aber weiter über 3× — der Rückstau ist kleiner geworden, nicht weg.
**Regel bleibt: keine neuen Slots, die Warteschlange wird abgearbeitet.**

Dieses Wochenende sind drei Slots verstrichen, und sie verstreichen **nicht** aus dem Grund
vom 7.8.:

| Slot | Was fehlte |
|---|---|
| So 9.8. 18:00 · WA-Kanal | Der Text existierte nicht. Marty hat die Erinnerung von Hand geschickt — **ohne Rückblick und ohne Ort**, also den werbenden Teil weggelassen |
| Mo 10.8. vormittags · WA-Gruppe | Der Text existierte nicht. Um 16:45 nachgeholt, 45 Min über der Obergrenze |
| Mo 10.8. 08:00 · Personal | Agent Multiverse steht seit dem 6.8. bei 4028/3000. **Die Kürzung ist in vier Tagen nicht passiert** |

**Erstens: „Routine" war eine Annahme, kein Befund.** Der Abschnitt unten behauptet, BRM Page
und WhatsApp seien „fast vollständig Routine" und liefen „mit dem Clubabend mit". Das ist
widerlegt. Eine wiederkehrende Nachricht ist genauso ein unfertiger Text wie ein
Hackathon-Post — sie hat nur den Vorteil, dass ihre Vorlage schon existiert. Wer sie nicht
schreibt, schickt sie nicht. Beide Texte existieren jetzt
(`articles/_archive/brm/2026-08-10/kanal/`, `articles/_archive/brm/2026-08-10/whatsapp/`) und sind ab dem 24.8.
als Vorlage wiederverwendbar — **das** macht sie zur Routine, nicht ihre Wiederholung im
Kalender.

**Zweitens: Agent Multiverse hat seinen dritten Verschiebungsversuch hinter sich** (13.8. →
25.8. → 10.8. → jetzt ohne Datum). Nach der Regel ist das keine Pechsträhne, sondern eine
Aussage über die Priorität: der Blocker ist der billigste im ganzen Bestand — 1.028 Zeichen
kürzen, kein Consent, keine fremde Freigabe, niemand muss antworten — und er ist trotzdem
viermal liegen geblieben. **Der Post verliert sein Datum und bekommt einen harten Cutoff.**

**Drittens, und das ist die eigentliche Ursache: den Vorabend-Termin um 20:00 hat es nie
gegeben.** Er steht seit dem 3.8. im Plan und ist an keinem einzigen Tag eingehalten worden —
nicht als Absicht, sondern als Nichtereignis. Jeder verpasste Slot im August lässt sich auf
ihn zurückführen, und jede Regel darüber (Fenster, Obergrenzen, Warteschlange) setzt ihn
voraus. Solange er nicht stattfindet, ist der ganze Apparat darüber Dekoration.

**Was daraus folgt, und zwar nur das eine:** die nächsten drei Vorabende sind der einzige
Punkt, der zählt — So 11.8. 20:00 (für Cognee am 12.8.), Di 11.8. 20:00 (für Activation
Forensics am 13.8.), Mo 17.8. 20:00 (für den freien Slot am 18.8.). Kommt an diesen Abenden
nichts in den Scheduler, ist die Frage nicht mehr, welcher Post welchen Tag bekommt, sondern
ob **3 Long-Form pro Woche** überhaupt die richtige Zahl ist. Beantwortet wird das beim
Monatsdurchgang, nicht vorher.

### Heute, Sa 22.8. — Stand 20:30, was ohne weitere Arbeit rausgehen kann

Gestern ist **nichts** rausgegangen — kein Long-Form, kein Kurzpost, nichts auf der Page.
Damit trägt **KW 34 null Long-Form**: zwei Kurzposts am 17. und 19.8., sonst leer. Es ist
die erste Woche im August ohne einen einzigen langen Fachpost.

**Der Rückstau ist es nicht.** Die Zahl steht bei **14 veröffentlicht : 1 offen mit
fertigem Text** — das Verhältnis, das am 7.8. bei 2 : 18 stand und den ganzen Umbau
ausgelöst hat, ist gesund. Es gibt genau **einen** fertigen unveröffentlichten Post, und
der hat seinen vierten Slot verloren.

| Wann | Was | Kanal | Zustand |
|---|---|---|---|
| ⏭ **Di 25.8. 12:00–17:30 · von Hand** | **Reaction Dynamics** | Personal | ✅ 2969/3000, Hook 145/210, 4 Hashtags, 0 Links im Body, Gates grün seit 18.8. 12:50 — **nur Freigabe.** ⚠️ **Der heutige Samstag war die Entscheidung, aber er ist beim Planen schon verstrichen gewesen:** um 20:30 ist das Fenster 12:00–17:30 seit drei Stunden zu. Die eigene Regel sagt an dieser Stelle *schieben, nicht nachschieben* — nach 17:30 geht nichts Langes mehr raus. **Fünfter Anlauf damit Di 25.8.**, von Hand, ohne Timer. Soll er trotzdem heute Abend raus, ist das ein Befehl und kein Plan: `npm run kit … -- --copy`, einfügen, posten |
| **morgen So 23.8., 18:00** | **Erinnerung 24.8.** | WhatsApp-Kanal | ✅ **Am 22.8. geschrieben**, `articles/_archive/brm/2026-08-24/whatsapp/`. Der Blocker „Startzeit fehlt" war **keiner**: 19:00 / Einlass 18:45 steht seit dem 3.8. in dieser Datei, Zeit-Blocker 1, gültig für alle BRM-Occurrences. Er stand acht Tage lang an der falschen Zeile. **Offen ist nur die `live_url` des Rückblicks vom 11.8.** — ohne sie zwei Zeilen streichen, die Nachricht trägt auch so |
| Mo 24.8. vormittags *(bis 16:00)* | **Agenda 24.8.** | WhatsApp-Gruppe | ✅ **Am 22.8. geschrieben**, `articles/_archive/brm/2026-08-24/whatsapp-gruppe/`. Braucht nur noch das **Agenda-PDF von Marty**, wie am 10.8. |
| ⛔️ **gestrichen** | ~~Einladung 24.8.~~ | BRM Page | ⛔️ **skipped.** Drei Slots verloren (19., 20., 21.8.), Cutoff 21.8. 19:00 verstrichen, Ordner nie angelegt. Nach der Drei-mal-Regel ist das eine Aussage über die Priorität, keine Pechsträhne. **Die Kraft geht in den Kanal**, der die Leute erreicht, die tatsächlich kommen |
| ⛔️ **gestrichen** | ~~Digital Minds ⚡~~ | Personal | ⛔️ Bedingter Kurzpost, zweimal verschoben, Text existiert nach acht Tagen nicht. **Verliert sein Datum**, Warteschlange mit Cutoff Fr 2026-08-29 — danach ist der Sprint zwei Wochen her und liest sich als Recap |

**Was heute Abend noch zählt, ist nicht mehr Reaction Dynamics, sondern morgen 18:00.**
Der Long-Form hat sein Fenster heute verpasst, bevor der Plan stand — Samstag 20:30 ist
für einen langen Fachpost der schlechteste Zeitpunkt der Woche, und die Regel dagegen
steht seit dem 8.8. in dieser Datei. **Er geht Di 25.8. mittags raus, von Hand.**

**Der Posten mit der echten Frist ist die Erinnerung im WhatsApp-Kanal, morgen 18:00.**
Sie ist geschrieben, sie braucht keine Freigabe von Dritten, und sie ist seit der
Streichung der Einladung die **einzige** Nachricht, die den Clubabend am Montag noch
bewirbt — inklusive des neuen Ortes, an dem der Club zum ersten Mal überhaupt sitzt.

**Und das ist der eigentliche Befund des Tages:** der Engpass ist nicht mehr der Vorabend
und nicht mehr das Schreiben. Es ist, dass zwischen „fertig" und „draußen" niemand steht.
Vier Slots, ein fertiger Text, kein einziger technischer Blocker.

### Archiv — die Liste vom 20.8. (überholt)

#### Heute, Do 20.8. — Stand 15:30, was ohne weitere Arbeit rausgehen kann

Gestern ist der Kurzpost rausgegangen. **Reaction Dynamics nicht** — nicht heute früh und
nicht gestern Abend in den Scheduler. Marty am 20.8.: *„couldn't publish today, instead
tomorrow at 8:00."* Der Text ist unverändert fertig, der Slot ist der vierte.

| Wann | Was | Kanal | Zustand |
|---|---|---|---|
| ✅ **gestern erledigt** | **AI-Builder-Rückblick** ⚡*kurz* | Personal | Raus am 19.8., Frontmatter `posted`. ❓ Ist-Zeit + `live_url` nachzutragen |
| ⛔️ **heute 08:00 verstrichen** | **Reaction Dynamics** | Personal | Auch die Obergrenze 17:30 wird nicht mehr genutzt — **Martys Ansage: morgen 08:00** |
| **heute 20:00 — der einzige Punkt, der zählt** | **Reaction Dynamics in den Scheduler**, Timer auf Fr 21.8. 08:00 | Personal | ✅ 2969/3000, Gates grün, Links 200 — **nur Freigabe.** Zum dritten Mal die gleiche Zeile; zweimal ist sie ausgefallen |
| ⛔️ **heute 12:00 verstrichen** | **Einladung 24.8.** | BRM Page | ⛔️ **Der Ordner existiert nicht.** Braucht **Startzeit und Thema/Agenda von Marty** · **Cutoff Fr 21.8. 19:00**, danach bewirbt sie einen Abend, der schon läuft |
| Fr 21.8. 12:00–14:00 | Digital Minds ⚡*kurz* | Personal | 🟡 Bedingt — Arbeits-Deadline war heute 20:00. Kollidiert nicht mit 08:00, aber sie ist die zweite Sache an einem Tag, an dem die erste schon dreimal gerutscht ist |

**Der Tag hat genau einen Engpass, und er ist nicht neu: den Timer um 20:00.** Reaction
Dynamics braucht keine Arbeit mehr — er braucht einen Vorabend, an dem jemand auf
„planen" klickt. Alles andere in dieser Woche hängt daran, ob das heute zum ersten Mal
passiert.

**Was Freitag daraus macht:** ein Long-Form um 08:00 (außerhalb des regulären Fensters —
Freitag hat keins, der Ausnahmefall ist entschieden und steht unten), ein Kurzpost mittags
und die Einladung auf der BRM Page vor 19:00. Drei Sachen an einem Tag, weil zwei Tage
davor keine getragen haben.
### Archiv — die Liste vom 19.8. (überholt)

#### Heute, Mi 19.8. — Stand 13:00, was ohne weitere Arbeit rausgehen kann

Gestern ist **nichts** rausgegangen. Der Grund steht ausnahmsweise nicht im Kalender,
sondern im Kalendertag selbst: Marty hat abends das AI-Builders-Meetup mit ausgerichtet und
war danach leer. Der Text für gestern war um 12:50 fertig.

| Wann | Was | Kanal | Zustand |
|---|---|---|---|
| ✅ **13:30 erledigt** | **AI-Builder-Rückblick geschrieben** ⚡*Kurzpost* | — | 1301/3000, Gates grün, Links auf 200 geprüft. Offen: **Fotos von Marty**, optional eine Zahl und eine Szene |
| **heute 17:30** *(Obergrenze 19:00)* | **AI-Builder-Rückblick** ⚡*kurz* | Personal | ✅ **Raus.** Martys Reihenfolge. Als Kurzpost, damit er dem Post von morgen früh nicht die Aufmerksamkeit nimmt |
| ~~heute 16:30~~ | ⏱ ~~Entscheidungspunkt~~ | — | **Gegenstandslos** — der Text stand um 13:30. Der Tausch findet nicht statt |
| **heute 20:00** | **Reaction Dynamics in den Scheduler**, Timer auf morgen 08:00 | Personal | ⛔️ **Nicht passiert** — der Post hat dadurch am 20.8. seinen dritten Slot verloren |
| heute bis 20:00 | **Einladung 24.8. schreiben** *(für morgen 12:00)* | BRM Page | ⛔️ **Nicht passiert** — Startzeit und Thema/Agenda fehlen weiter |
| **erledigt** | ⛔️ Agent Multiverse | Personal | **`skipped` auf Martys Ansage, 19.8.** — nach vier Verschiebungen und 13 Tagen bei 4028/3000 |

**Der Tag hat genau einen Engpass, und es ist nicht die Freigabe: es sind die 45 Minuten für
den Kurzpost.** Alles andere steht. Und er hat eine Rückfalltür um 16:30, damit dieser
Mittwoch nicht enden kann wie der Dienstag.

**Nachgetragen am 20.8.:** der Engpass war falsch benannt. Der Kurzpost stand um 13:30 und
ging raus — was gefehlt hat, waren die beiden Zeilen für 20:00. Beide sind ausgefallen.

### Archiv — die Liste vom 18.8. (überholt)

#### Heute, Di 18.8. — Stand 11:00, was ohne weitere Arbeit rausgehen kann

Der Sinn dieser Liste: es soll niemand mehr überlegen müssen, *was* geht. Alles hier ist
gemessen, nicht geschätzt. Die Liste vom 11.8. steht darunter im Archiv-Abschnitt.

| Wann | Was | Kanal | Zustand |
|---|---|---|---|
| **heute, vor 17:30** | **Reaction Dynamics — 1. Platz Cognee × Qdrant** | Personal | ✅ 2959/3000, 41 Luft, Gates grün, Kommentar-Links 200 — **nur Freigabe.** Einziger offener Posten heute |
| heute 20:00 | Material für den **AI-Builder-Rückblick** mitschreiben | — | ⛔️ Der Post steht auf **morgen 08:30**, der Ordner existiert nicht |
| **entfällt** | Apart / Digital Minds — Rückblick | Personal | ⛔️ **Kein Text, kein Ergebnis erfasst** — braucht eine Ansage von Marty |

**Die einzige Entscheidung heute: wer bekommt den freien Long-Form-Slot.** Er war für den
Digital-Minds-Rückblick reserviert, und die Reservierung hat funktioniert — nur ist das
Material nie im Repo gelandet. Reaction Dynamics ist fertig und wartet. Nach der eigenen
Regel — *„ein fertiger Text, der auf einen besseren Slot wartet, ist der teuerste Fehler
im ganzen Plan"* — geht der Slot heute an Reaction Dynamics, und Digital Minds rückt auf
Do 20.8., sobald es ein Ergebnis gibt.

**Die AI-Builder-Erinnerung ist am 17.8. rausgegangen** (bestätigt 18.8.) und steht hier
nicht mehr. Damit trägt der 18.8. genau **einen** offenen Posten, und die Frage „zwei
Personal-Posts an einem Tag?" stellt sich gar nicht erst.

#### Was am 18.8. abends mitzunehmen war — für den Rückblick *(erledigt: Fotos und Namen liegen vor)*

Marty ist beim AI-Builders-Meetup **Host, nicht Gast**. Was am Abend nicht notiert wird,
steht morgen früh nicht im Text:

1. **Eine Szene, keine Zusammenfassung.** Ein Satz, der jemandem passiert ist. „Tolles
   Event" ist kein Rückblick — dieselbe Auflage wie beim Clubabend am 10.8.
2. **Namen und Vortragstitel mitschreiben.** Beim 27.7. hat genau das gefehlt und musste
   nachrecherchiert werden.
3. **Foto plus mündliche Zustimmung sofort.** Beim 27.7. hat der nachgeholte Consent den
   Post vier Tage gekostet; als Host gefragt kostet es dreißig Sekunden.
4. **Eine Zahl.** Wie viele da waren, wie viele zum ersten Mal.

Liegt morgen um 08:00 nichts davon vor, verliert der Rückblick sein Datum und geht in die
Warteschlange — **nicht** ins Vage. Das ist erlaubt und besser als ein leerer Post.

### Archiv — die Liste vom 11.8.

#### Morgen, Di 11.8. — was ohne weitere Arbeit rausgehen kann

Der Sinn dieser Liste: am Vorabend soll niemand mehr überlegen müssen, *was* geht. Alles
hier ist gemessen, nicht geschätzt.

| Wann | Was | Kanal | Zustand |
|---|---|---|---|
| **heute 20:00** | Cognee in den Scheduler, Timer auf Mi 12.8. 08:30 | Personal | ✅ 2958/3000, alle Gates grün — **nur Freigabe** |
| vormittags | Rückblick 27.7. kurz + Auszeichnungs-Grafik | WA-Gruppe + Status | ✅ 620/900, alle Gates grün |
| 12:00 | Recap Clubabend 10.8. | BRM Page | ⛔️ **Text existiert nicht** — braucht Material von heute Abend |

**Der einzige Posten, der heute Abend entschieden wird, ist der Recap.** Er braucht eine
echte Szene oder ein Foto, sonst wird er `skipped` — so steht es seit dem 3.8. in seiner
Zeile. Was dafür heute mitzunehmen ist, ist morgen nicht nachholbar:

1. **Eine Szene, keine Zusammenfassung.** Ein Satz, der jemandem passiert ist — der Moment,
   in dem der Saal gelacht hat, die Stegreiffrage, an der jemand hängen blieb. „Toller
   Abend" ist kein Recap.
2. **Redner:innen und Titel mitschreiben.** Beim 27.7. hat genau das gefehlt und musste
   nachrecherchiert werden.
3. **Ein Foto, und die Zustimmung gleich mündlich einholen.** Beim 27.7. hat der Consent
   den Post vier Tage aufgehalten; im Park gefragt kostet es dreißig Sekunden.
4. **Rollen notieren** — wer moderiert, wer bewertet, wer die Stegreifreden führt.

Liegt morgen um 11:00 nichts davon vor, geht der Recap auf `skipped` und der 12:00-Slot
bleibt leer. **Das ist erlaubt** — die BRM-Page hat keine Wochenquote, und ein Recap ohne
Szene ist schlechter als keiner.

### Nachtrag 2026-08-11, 15:00 — vier Posten auf einem Tag, drei davon zu Recht

Die Wochentafel in `redaktionsplan.html` hat sichtbar gemacht, was in der Zeilenliste
unterging: **auf dem 11.8. lagen vier offene Einträge**, darunter zwei WhatsApp-Nachrichten
über zwei verschiedene Clubabende an teils dieselben Leute. Das ist kein Kapazitätsproblem
— die Kanäle sind unabhängig — sondern ein Konkurrenzproblem innerhalb eines Kanals.

Aufgelöst, in dieser Reihenfolge:

| Posten | Kanal | Entscheidung |
|---|---|---|
| **Cognee** | Personal | **Zuerst, ohne Vorbehalt** — einziger Post ohne fremde Zusage |
| Recap 10.8. | BRM Page | Bleibt heute, Obergrenze 19:00 — wartet nur auf Consent |
| Rückblick 10.8. kurz | WA-Kanal | Bleibt heute — anderer Kanal, kein Konflikt |
| ~~Auszeichnungen 27.7.~~ | WA-Gruppe | **`skipped`** — läuft gegen den frischeren Rückblick |

**Warum die 27.7.-Grafik weicht und nicht der Rückblick:** beide erreichen dieselbe Gruppe
am selben Tag, und der 10.8. ist zwei Wochen jünger. Ein Rückblick auf den vorletzten
Clubabend, verschickt am Tag nach dem letzten, datiert den Club statt ihn zu zeigen.

**Damit steht KW 33 so:** Di Cognee · Mi AI Builder · Do Activation Forensics — drei
Long-Form auf dem persönlichen Feed, an der Obergrenze, keine zwei an einem Tag. Fr–So
bleiben frei, und das ist Absicht: am 14.8. läuft der Cognee-Hackathon, vom 14.–16.8. der
Apart-Sprint. Was dort entsteht, hat am 18.8. seinen reservierten Slot.

**Die Tafel selbst ist das eigentliche Ergebnis.** `npm run plan` zeichnet jetzt Mo–So mit
jedem Tag, auch den leeren — eine nach Zeit sortierte Liste kann nicht zeigen, dass drei
Posts auf einem Tag liegen und der nächste leer ist. Genau diese Form ist im August
mehrfach falsch gewesen, ohne dass es jemand sehen konnte.

### Nachtrag 2026-08-12, 15:00 — der Rückstau ist weg, der Vorabend ist es nicht

Zahlen heute: **10 veröffentlicht, 13 offen.** Der Verlauf seit dem Umbau:

| Datum | Veröffentlicht | Offen | Verhältnis | Befund |
|---|---|---|---|---|
| 07.08. | 3 | 17 | 5,7× | Wunschliste |
| 10.08. | 4 | 13 | 3,3× | Rückstau |
| **12.08.** | **10** | **13** | **1,3×** | **gesund** |

**Damit endet die Sperre vom 7.8.** („keine neuen Slots, die Warteschlange wird
abgearbeitet"). Bei einem Verhältnis um 1:1 ist normale Slotplanung wieder erlaubt. Und die
Zahl ist nicht durch Streichen entstanden: seit dem 10.8. sind **fünf** Posten
rausgegangen, während nur einer zurückgezogen wurde.

Die offene Zahl ist gegenüber dem 10.8. gleich geblieben, aber ihre Zusammensetzung hat
sich umgedreht: **von den 13 offenen Einträgen sind sieben neu und hängen an Terminen, die
noch bevorstehen** (Cognee-Hackathon, Apart-Sprint, AI-Builders-Meetup, Clubabend 24.8.).
Nur einer davon hat einen fertigen Text, der noch nicht draußen ist (AI-Builder-Ankündigung).
**Das ist die gesunde Sorte Zuwachs** — Nachschub, kein Rückstau. Es liegt kein Stapel mehr
herum.

**Was am 11.8. tatsächlich lief: drei Posts auf drei Kanälen** — Cognee (Personal), Recap
10.8. (BRM Page), Rückblick 10.8. kurz (WA-Kanal), alle drei im Fenster. **Der produktivste
Tag im ganzen August**, und kein Verstoß gegen irgendeine Grenze: die Limits gelten pro
Kanal, und „nie zwei Long-Form an einem Tag" ebenfalls. Genau dafür ist die Trennung da.

**Cognee ist gut gelaufen** (Martys Rückmeldung 12.8.). Das ist der erste Post, zu dem es
überhaupt eine Resonanz-Aussage gibt, und er bestätigt die Altbestand-Regel: der Text war
drei Wochen altes Hackathon-Material, aber als **Lernstück** gerahmt und mit einer harten
Zahl im Hook (Top 7, 8/8 Konflikte, keine Fehlalarme). Nicht das frische Material hat
getragen, sondern das konkrete Ergebnis. **Konsequenz für die Warteschlange:** Altbestand
mit belegbarer Zahl steht ab jetzt vor Altbestand ohne — das trifft FraudMind (33 Check-IDs
im Code) positiv und Activation Forensics (Headline-Zahl ist n=1) negativ.

⏱ **Der Anlass ist noch offen, nicht abgeschlossen:** der nächste Cognee-Hackathon läuft am
**14.8.**, also in zwei Tagen. Der Post steht seit gestern und hat dort seine natürliche
Fortsetzung — ein Kurzpost oder Kommentar am 14.8. hängt am Originalpost und zählt nicht
gegen die 3/Woche. Kein eigener Slot nötig.

**Was weiterhin nicht stattgefunden hat, ist der Vorabend-Termin um 20:00.** Der Beleg ist
diesmal eindeutig: die AI-Builder-Ankündigung war am 11.8. um 08:10 fertig, alle Gates
grün, `ready_by` 11.8. 20:00, Slot 12.8. 08:30 — und sie hat ihr Optimum trotzdem
verpasst. Ein Text, der 24 Stunden vor seinem Slot fertig ist und ihn verfehlt, scheitert
an genau einer Stelle. **Das bleibt der einzige offene Strukturpunkt im ganzen Plan.**

**Zwei Zeilen haben acht Tage lang Arbeit versprochen, die es nicht gab.**
`articles/_archive/hackathons/2026-08-secret-loyalties/` und `articles/fraudmind-hackathon/` existieren
nicht — beide Zeilen lasen sich, als fehlten nur Freigaben. Beide standen als `blocked`,
und `npm run check` prüfte die Datei nur bei `review`/`ready`. **Gefixt am 12.8.:** ein
Eintrag mit Termin in ≤3 Tagen und fehlender Datei meldet jetzt HIGH, unabhängig vom
Status. Ein Blocker, der die eigentliche Arbeit verdeckt, ist der teuerste, den es gibt —
dieselbe Sorte wie der AI-Builder-Blocker, der acht Tage lang nur eine ungeöffnete Webseite
war.

**Activation Forensics behält den 13.8. trotzdem** (Martys Ansage). Das ist vertretbar,
weil der Blocker nicht das ist, wonach er aussah: das Faktenmaterial steht vollständig in
`docs/reports/secret-loyalties-research.md` (601 Zeilen, mit Zeilenzitaten), und die
Consent-Frage löst sich auf, sobald der Text **ohne Teamnamen** geschrieben wird — dann
sind es null fremde Zustimmungen statt vier bis fünf. Zu schreiben ist er heute, `ready_by`
20:00. **Das ist der erste Vorabend-Termin, an dem tatsächlich etwas hängt.**

Damit trägt KW 33 wieder **drei Long-Form** — Cognee (Di), AI Builder (Mi), Activation
Forensics (Do) — und steht auf der Obergrenze. **Der Cognee-Hackathon-Rückblick am
Wochenende geht deshalb nur als Kurzpost**, nicht als vierter langer Post. Der 4er-Test ist
am 6.8. schon einmal gelaufen: in der Woche mit vier Slots gingen null Posts raus.

### Nachtrag 2026-08-19, 13:00 — der erste verlorene Slot, hinter dem kein fehlender Text steckt

Zahlen heute: **13 veröffentlicht, 8 offen** (dazu ein reservierter Leer-Slot und die
Consent-Zeile, die kein Post ist). Der Verlauf:

| Datum | Veröffentlicht | Offen | Verhältnis | Befund |
|---|---|---|---|---|
| 07.08. | 3 | 17 | 5,7× | Wunschliste |
| 10.08. | 4 | 13 | 3,3× | Rückstau |
| 12.08. | 10 | 13 | 1,3× | gesund |
| **19.08.** | **13** | **8** | **0,6×** | **kein Stapel mehr — der Engpass ist woanders** |

Drei der drei neuen Veröffentlichungen (AI-Builder-Ankündigung und Activation Forensics am
13.8., AI-Builder-Erinnerung am 17.8.) sind rausgegangen, **ohne dass der Kalender es
wusste** — bis zu sechs Tage lang. Das ist Buchhaltung, kein Planungsfehler, aber es ist
genau die Zahl, an der jede Entscheidung in dieser Datei hängt. `npm run check` hat es
gemeldet, gelesen hat es niemand. **Regel daraus: die HIGH-Befunde von `npm run check`
werden am Vorabend mitgelesen, nicht nur beim Umbau.**

**Der 18.8. ist der eigentliche Befund, und er ist neu.** Reaction Dynamics war um 12:50
fertig — 2969/3000, alle Gates grün, Kommentar-Links auf 200 geprüft. Es fehlte nur die
Freigabe, und die fehlte, weil Marty abends das AI-Builders-Meetup mit ausgerichtet hat und
danach leer war („Builder event took my strength"). **Jeder verlorene Slot im August ging
bisher auf einen unfertigen Text zurück. Dieser nicht.** Alle Regeln in dieser Datei —
Warteschlange, Arbeits-Deadlines, Gates, Vorabend — zielen auf unfertige Texte. Gegen einen
Tag, an dem Marty selbst Gastgeber ist, hilft keine davon.

**Was daraus folgt, und zwar nur das eine: Host-Tage sind Blocker im Kalender, nicht
Ereignisse daneben.** Konkret, ab sofort:

1. **An einem Tag, an dem Marty ein Event mit ausrichtet, steht kein Long-Form.** Nicht
   morgens, nicht nachmittags — der Tag gehört dem Abend. Das trifft den **24.8.**
   (Clubabend) als nächstes: der Montags-Slot 08:00 bleibt in KW 35 leer, und zwar
   absichtlich.
2. **Der Vorabend davor trägt zwei Posts statt einem**: den für den Host-Tag und den für
   den Tag danach. Wer am Morgen des Event-Tages noch freigeben muss, gibt nicht frei.
3. **Der Tag danach ist kein voller Arbeitstag.** Der Rückblick auf einen Abend, den man
   selbst ausgerichtet hat, wird am Abend selbst vorbereitet oder gar nicht.

**Was das nicht heißt:** dass der Abend ein Fehler war. Er hat Material für einen Post
geliefert, den es sonst nicht gäbe — Marty selbst am 19.8.: *„this could also get an
article."* Das ist der Rückblick morgen, und er hat seinen Rahmen dadurch schon: **Host
statt Gast, und was das kostet.** Der Beleg dafür steht in diesem Abschnitt.

**Die Reihenfolge dieser Woche ist damit entschieden, ohne Abwägung:**

| Tag | Post | Warum |
|---|---|---|
| **Mi 19.8. 17:30 (heute)** | AI-Builder-Rückblick ⚡*kurz* | Martys Reihenfolge · als **Kurzpost**, sonst zwei lange Posts in 14,5 h |
| **Do 20.8. 08:00** | Reaction Dynamics | Der einzige fertige Text · **heute 20:00 in den Scheduler**, nicht morgen früh |
| **Do 20.8. 12:00** | Einladung 24.8. *(BRM Page)* | Anderer Kanal, kein Konflikt · Cutoff Fr 19:00, danach sinnlos |
| **Fr 21.8. 12:00–14:00** | Digital Minds ⚡*kurz* | Martys Vorschlag · als kleiner Artikel braucht er eine Erkenntnis statt eines Berichts |

**Rückfalltür um 16:30:** steht der Kurzpost heute nicht, tauschen Mittwoch und Donnerstag
zurück — Reaction Dynamics heute, Rückblick morgen früh. Damit ist der einzige Weg, wie
dieser Tag leer ausgeht, dass niemand hinschaut.

Damit trägt KW 34 **einen Long-Form und zwei Kurzposts** — deutlich unter der Obergrenze,
und das ist nach einem Dienstag, der einen ganzen Tag gekostet hat, die ehrlichere Zahl als
drei geplante, von denen zwei nicht geschrieben werden.

**Und eine Zeile ist heute zugegangen: Agent Multiverse ist `skipped`** — auf Martys Ansage
um 13:00, sieben Stunden vor dem eigenen Cutoff. Das ist der erste Posten im August, der
nicht ausläuft, sondern beendet wird, und der Unterschied ist nicht kosmetisch: ein
abgelaufener Cutoff ist eine Nichtentscheidung, die man auch übersehen kann. **Damit stehen
in der Warteschlange nur noch zwei Altbestands-Posten** (FraudMind, Digital Minds), und
beide haben einen Anlass, an dem sie hängen. Der Bestand ohne Anlass ist leer — zum ersten
Mal seit dem 3.8.

### Nachtrag 2026-08-20, 15:30 — dieselbe Zeile fehlt zum dritten Mal

Zahlen heute: **14 veröffentlicht, 7 offen.** Der Kurzpost gestern ist rausgegangen, der
Long-Form heute nicht.

| Datum | Veröffentlicht | Offen | Verhältnis | Befund |
|---|---|---|---|---|
| 07.08. | 3 | 17 | 5,7× | Wunschliste |
| 12.08. | 10 | 13 | 1,3× | gesund |
| 19.08. | 13 | 8 | 0,6× | kein Stapel mehr |
| **20.08.** | **14** | **7** | **0,5×** | **der Stapel ist weg und wird trotzdem nicht kleiner** |

**Der Befund vom 19.8. war richtig beschrieben und falsch verallgemeinert.** Er lautete: der
18.8. ist der erste verlorene Slot, hinter dem kein fehlender Text steckt, und schuld war
der Host-Abend. Daraus wurde die Host-Tag-Regel — die richtig ist und bleibt. **Nur erklärt
sie den heutigen Tag nicht.** Der 20.8. war ein gewöhnlicher Donnerstag, ohne Event, ohne
Gastgeberrolle, mit einem Text, der seit dem 18.8. um 12:50 fertig ist: 2969/3000, alle
Gates grün, Links geprüft. Er ist trotzdem nicht rausgegangen.

**Was an beiden Tagen fehlte, ist dieselbe Zeile:** *20:00, Post in den Scheduler, Timer
setzen.* Sie steht seit dem 8.8. als Regel 3 in dieser Datei („Das Mittel ist der Vorabend,
nicht der Vormittag"). Sie stand am 19.8. explizit in der Tagesliste. **Sie hat im ganzen
August kein einziges Mal stattgefunden.** Jeder verpasste Morgen-Slot in diesem Monat lässt
sich auf sie zurückführen — der 12.8. (Ankündigung war einen Tag vorher fertig), der 18.8.,
der 20.8.

**Das ist kein Disziplinbefund, sondern ein Konstruktionsfehler in dieser Datei.** Alle
anderen Regeln hier haben eine Ist-Spur: das Fenster-Protokoll misst Uhrzeiten, `npm run
check` meldet fehlende Ordner, `ready_by` steht in jeder Zeile. **Der Vorabend hat keine.**
Niemand kann morgens sehen, ob der Timer gestern gesetzt wurde — man sieht es erst daran,
dass um 08:00 nichts passiert ist, und dann ist der Slot weg. Eine Regel, deren Bruch erst
sichtbar wird, wenn der Schaden eingetreten ist, ist keine Regel, sondern eine Hoffnung.

**Vorschlag, ausdrücklich offen und nur von Marty zu entscheiden — eine von zwei
Richtungen:**

1. **Den Vorabend prüfbar machen.** Jede Zeile mit Morgen-Slot bekommt ein Feld
   „im Scheduler: ja/nein, gesetzt am". Wer es nicht setzt, sieht das am selben Abend, nicht
   am nächsten Morgen. Kosten: eine Spalte, ein Häkchen pro Post.
2. **Den Vorabend aufgeben und die Slots dorthin legen, wo Marty tatsächlich freigibt.**
   Die Ist-Zeiten dieses Monats sagen: mittags und nachmittags geht etwas raus, um 08:00
   nichts. Dann wäre 12:00–14:00 das ehrliche Long-Form-Fenster, und die 08:00-Zeile
   verschwindet aus dem Plan, statt weiter monatlich zu scheitern.

**Nicht vorgeschlagen wird eine dritte Verschärfung derselben Regel.** Sie ist dreimal
gebrochen worden; ein vierter Anlauf mit mehr Fettdruck ist kein Plan.

**Was der Freitag trägt — und warum 08:00 an einem Freitag überhaupt dasteht:** die
Fenstertabelle kennt für Long-Form nur Mo–Do. Marty hat morgen 08:00 angesagt, und das ist
die bessere Wahl als die Alternative, denn die wäre Di 25.8. — der 24.8. ist Host-Tag
(Clubabend) und trägt nach eigener Regel kein Long-Form. **Ein Post über einen Hackathon vom
14.8., der am 25.8. erscheint, ist elf Tage alt.** Der Präzedenzfall für ein
Freitags-Sonderfenster steht schon in dieser Datei: THEMIS am 7.8. Also: Ausnahme, vermerkt,
nicht still.

| Fr 21.8. | Was | Kanal |
|---|---|---|
| ~~08:00~~ | ~~Reaction Dynamics~~ *(Sonderfenster · vierter Anlauf)* | ⛔️ **verfallen** → Sa 22.8. |
| ~~12:00, Cutoff 19:00~~ | ~~Einladung 24.8.~~ | ⛔️ **skipped am 22.8.** |
| ~~12:00–14:00~~ | ~~Digital Minds ⚡*kurz*~~ | ⛔️ **Datum gestrichen**, Warteschlange |

**Nachtrag 22.8.: keine der drei Zeilen ist eingetreten.** KW 34 trägt damit zwei Kurzposts
und keinen Long-Form. Die Rechnung „alles auf einen Tag legen, weil zwei Tage davor nichts
getragen haben" ist genau so ausgegangen, wie sie in dieser Datei sonst beschrieben wird:
**drei Posten an einem Tag sind kein Plan, sondern drei Chancen, denselben Tag zu verpassen.**

### Nachtrag 2026-08-22, 08:00 — der Vorabend-Termin wird abgeschafft, nicht wiederholt

Der 21.8. ist der vierte verlorene Slot für denselben fertigen Text. Vier Zeilen, vier
Begründungen, und ab der zweiten wiederholt sich dieselbe: **der Timer am Vorabend hat
nicht stattgefunden.**

| Slot | Warum er verfiel |
|---|---|
| Di 18.8. 08:30 | Host-Abend am Vortag — dagegen half keine Regel, deshalb steht seitdem die Host-Tag-Regel |
| Do 20.8. 08:00 | Kein Host-Tag, Text seit zwei Tagen fertig. **Nur der Timer fehlte** |
| Fr 21.8. 08:00 | Dito. Martys ausdrückliche Ansage vom 20.8. („morgen 08:00") hat daran nichts geändert |

**Die Zahl, um die es geht: der Vorabend-Termin steht seit dem 3.8. im Plan und ist an
keinem einzigen der 19 Tage seither ausgeführt worden.** Kein Post im August ist über
einen am Vorabend gesetzten Timer rausgegangen — die 14 veröffentlichten sind alle von
Hand raus, tagsüber, in dem Moment, in dem Marty am Rechner saß. Der einzige Morgen-Slot,
der gehalten hat (Bilt, 3.8. 08:52), war ebenfalls Handarbeit am selben Morgen.

Bisher stand hier, das sei ein Disziplinproblem mit einem Konstruktionsfehler dahinter:
die Regel ist unsichtbar, ihr Ausfall fällt erst zwölf Stunden später auf, wenn der Slot
schon weg ist. Das stimmt weiter — **aber nach 19 Tagen und null Ausführungen ist die
Diagnose fertig.** Eine Regel mit einer Ausführungsquote von 0 % ist keine Regel, die
schärfer formuliert gehört; sie ist eine, auf die nichts mehr gebaut werden darf.

**Entschieden, ab heute:**

1. **Kein Slot hängt mehr an einem Timer.** `ready_by` bleibt als Arbeits-Deadline
   bestehen — es sagt, wann ein Text fertig sein muss. Es sagt **nicht** mehr, dass abends
   jemand etwas einplant. Ein Post gilt als postbar, sobald er fertig und freigegeben ist.
2. **Long-Form bekommt Fenster statt Minuten.** Nicht „Di 08:30", sondern
   „Di 12:00–17:30". Die feste Minute war die Form für die Vorabend-Planung; ohne sie ist
   sie eine Zusage, die niemand einhalten kann. Ein Fenster ist keine Aufweichung — es hat
   ein Optimum und eine harte Obergrenze, und beide bleiben.
3. **Das Morgen-Optimum steht zur Disposition, wird aber erst beim Monatsdurchgang
   entschieden.** Die Ist-Zeiten der 14 veröffentlichten Posts liegen ganz überwiegend
   zwischen Mittag und früher Abend — 14:00, 18:30, nachmittags am 13.8., 17:30 am 19.8.
   Das ist ein Muster, aber es ist ein Muster der *Verfügbarkeit*, nicht der Reichweite.
   Ob das Optimum auf 12:00–14:00 gezogen wird, ist die eine Variable, die der
   Monatsdurchgang prüft. Bis dahin bleibt der Morgen das Optimum und der Nachmittag der
   Normalfall.

**Was das für heute heißt:** Reaction Dynamics geht heute Samstag von Hand raus, im
Fenster 12:00–17:30. Nicht weil Samstag gut ist — er ist der schwächste Tag der Woche —,
sondern weil der Post seit vier Tagen fertig ist und der teuerste Fehler in dieser Datei
seit dem 7.8. unverändert derselbe ist: **ein fertiger Post, der auf einen besseren Slot
wartet.**

### Consent: vom Einzelfall zum Verfahren (Entscheidung 2026-08-12)

Marty hat den Recap 10.8. **bewusst ohne dokumentierte Freigaben veröffentlicht** („ich
riskiere das jetzt"). Das ist eine Entscheidung, keine Nachlässigkeit — und sie ist an
dieser Stelle vertretbar: BRM-Mitglieder treten in einem Verein auf, der Abend ist öffentlich
angekündigt, und die Alternative war ein dritter verschobener Recap. Der Consent hat im
August **zwei Posts je vier Tage gekostet** und einen ganz gekippt; als Gate vor jeder
Veröffentlichung funktioniert er nicht.

**Ab dem 24.8. wird er deshalb vorgelagert statt nachgeholt:**

| Was | Wann | Wer |
|---|---|---|
| **Zettel am Abend verteilen** — Name, Foto ja/nein, LinkedIn ja/nein, Unterschrift | zu Beginn jedes Clubabends | Marty |
| **Online-Link** als zweiter Weg, für alle die den Zettel nicht ausfüllen | mit der Agenda in die Mitgliedergruppe | Marty |
| **Vermerk auf der BRM-Homepage** — Hinweis, dass Clubabende fotografiert und Rückblicke veröffentlicht werden, mit Widerspruchsmöglichkeit | einmalig, vor dem 24.8. | Marty |

Der Vermerk ist das Stück, das die anderen beiden trägt: ein Hinweis auf der eigenen Seite
macht aus einer Einzelabfrage eine Hausregel, und wer widersprechen will, weiß wohin. **Ohne
ihn bleiben Zettel und Link eine Sammlung von Einzelfällen** — genau das, was diesen Monat
zweimal einen Post aufgehalten hat.

Die drei Punkte stehen als eigene Zeile im Kalender mit `ready_by` **So 23.8. 20:00** — der
Vorabend des nächsten Clubabends. Bis dahin gilt weiter der Einzelfall.

⚠️ **Was diese Entscheidung nicht abdeckt:** Fotos aus fremden Quellen mit Auflagen (Flextag
/ Felix Ritz, siehe unten) und Teamprojekte von Hackathons. Dort sind es keine
Vereinsmitglieder, sondern Dritte — die Hausregel eines Clubs greift für sie nicht.

### Vier Kanäle, vier unabhängige Kapazitäten

Die Limits gelten **pro Kanal**, nie über alle zusammen — sie erreichen verschiedene Leute in
verschiedenen Momenten und konkurrieren nicht um dieselbe Aufmerksamkeit. Seit 2026-08-08
sind es vier statt drei: WhatsApp-**Kanal** und WhatsApp-**Gruppe** sind zwei Publika, nicht
eines. Im Kanal stehen auch Gäste, in der Gruppe nur Mitglieder — deshalb liegt dort das
Werbende und hier das Organisatorische.

| Kanal | Grenze | Wovon sie abhängt |
|---|---|---|
| **Persönliches LinkedIn** | 3 Long-Form/Woche, nie zwei am Tag | Ermüdung des Publikums |
| **BRM Page** | keine Wochenquote, kein fester Wochentag — **darf häufiger posten** (Entscheidung Marty 2026-10-22: eigener Kanal, eigenes Publikum). Mehrere Posts am selben Tag sind in Ordnung, wenn sie aufeinander aufbauen (Event anlegen → teilen) | Ob es etwas Echtes zu sagen gibt: Event, Teilen, Rückblick, Erinnerung am Clubtag |
| **WhatsApp-Kanal** (Community) | eine Nachricht je Clubabend, gebündelt | Erreicht auch Gäste — trägt Rückblick, Erinnerung und Ort zusammen |
| **WhatsApp-Gruppe** (Mitglieder) | nur wenn es dem Mitglied nützt | Nutzen: Rollen, Ablauf — nichts Werbendes |

**Wichtig für den Rückstau:** Von den 12 offenen Einträgen liegen **8 auf dem persönlichen
LinkedIn** (Stand 12.8., vorher 11 von 18) — dort sitzt das Problem weiterhin, aber es ist
kleiner geworden. Zwei davon sind reservierte Leer-Slots, zwei haben gar keinen Text
(Activation Forensics, FraudMind). **Real offen mit Text: einer** (AI-Builder-Ankündigung).

⚠️ Die frühere Behauptung, BRM Page und WhatsApp seien „fast vollständig Routine", ist am
10.8. widerlegt worden und steht nur noch als Warnung hier: eine wiederkehrende Nachricht
ist genauso ein unfertiger Text wie ein Hackathon-Post — sie hat nur den Vorteil, dass ihre
Vorlage existiert. Für den 24.8. liegen die Vorlagen jetzt vor (`brm-2026-08-10-kanal`,
`brm-2026-08-10-whatsapp`); **das** macht sie zur Routine, nicht ihre Wiederholung im Kalender.

Zwei Konsequenzen: Ein Stau auf dem persönlichen Feed wird **nicht** dadurch gelöst, dass
Posts auf die BRM-Page wandern — dort haben sie nichts verloren. Und eine ruhige BRM-Page
ist **kein** Grund zu posten; sie hat nur dann etwas zu sagen, wenn ein Clubabend ansteht.

### Frequenz: zurück auf 3 — der 4er-Test ist beantwortet

Der am 6.8. eingeführte Montags-Slot war als Test gedacht, mit dem Vorbehalt, dass
Kapazität nie der Engpass war. Der Test ist nach einem Tag beantwortet: **in der Woche
mit vier Slots gingen null Posts raus.**

Der Montag bleibt als Slot bestehen — aber nicht als vierter zusätzlicher, sondern als
Ersatz für einen schwachen Tag. **Drei Long-Form pro Woche ist die Obergrenze**, und die
gilt erst als erreicht, wenn drei tatsächlich veröffentlicht wurden.

### Alte Frequenz-Notiz (Stand 6.8., überholt)

**Montag 08:00 kommt als vierter Slot dazu, nicht Freitag.** Gründe in dieser Reihenfolge:

1. **Der Präzedenzfall steht schon.** Bilt ging am Mo 3.8. um 08:00 raus — bewusste Abweichung,
   und sie hat funktioniert. Montagmorgen wird die Woche geplant, das Publikum ist da.
2. **Freitag ist für Long-Form schwächer als Montag.** Die Reflexion am Fr 7.8. ist eine
   Ausnahme mit eigenem Grund (Verfall übers Wochenende), keine Regeländerung.
3. **Der Rückstau ist real:** ClickHouse, FraudMind, Secret Loyalties, Cognee — bei 3/Woche
   und laufend neuen Events geht der letzte im September raus.

**Der Preis, ehrlich benannt:** vier Posts heißen Posts an aufeinanderfolgenden Tagen.
Mo 08:00 → Di 08:30 sind 24,5 Stunden Abstand. Das ist die Untergrenze, nicht der Normalfall —
zwei lange Fachposts so dicht konkurrieren gegeneinander. Deshalb **Montag nur belegen, wenn
der Post wirklich fertig ist**, nie um eine Lücke zu füllen.

⚠️ **Die Kapazität war diesen Monat nie der Engpass.** Jeder verlorene Slot im August ging auf
einen nicht fertigen Text zurück, nicht auf einen fehlenden Termin: Bilt lag drei Tage fertig
herum, THEMIS wartet seit dem 4.8. auf einen Ton-Pass, die Reflexion existiert am Tag ihrer
Deadline noch nicht. Ein vierter Slot schafft keinen vierten Post — er schafft einen vierten
Termin, an dem etwas nicht fertig ist. **Deshalb Test, nicht Umstellung: nach KW 34 wird
geprüft, ob die vier Slots tatsächlich vier Posts getragen haben. Wenn nicht, zurück auf drei.**

Regel: **bis zu drei lange persönliche Posts pro Woche, nie zwei an einem Tag.**
Kurzposts (3–5 Zeilen, z. B. die Rede-Ankündigung) zählen nicht gegen dieses Limit — sie
konkurrieren nicht um dieselbe Aufmerksamkeit. Deshalb hat KW 32 fünf Einträge, aber nur drei
lange.
Ein blockierter Post rutscht auf den nächsten freien Slot — er wird nie in einen belegten Tag
gequetscht.

**Termingebundenes schlägt Zeitloses.** AI Builder und die Rede haben Deadlines, die
Hackathon-Posts nicht — deshalb weichen die Recaps, wenn es eng wird, nie umgekehrt.

### Frische Kapazität reservieren

Die Regel oben hat eine Konsequenz, die bisher fehlte: **der Altbestand darf nie alle
Slots belegen.** Sonst kollidiert jedes neue Event mit einem vollen Plan, das Frische
gewinnt zu Recht, und derselbe alte Post wird zum dritten Mal verschoben.

Genau das läuft seit dem 3.8.: Agent Multiverse ist von 13.8. auf 25.8. gerutscht,
FraudMind hängt an einem Cutoff, Secret Loyalties wurde vorgezogen. Ursache ist nicht
schlechte Planung im Einzelfall, sondern **Vollbelegung**.

Deshalb gilt ab jetzt: **pro Woche bleibt ein Long-Form-Slot frei** für das, was in den
Tagen davor tatsächlich passiert ist. Bleibt nichts übrig, zieht der Altbestand nach —
aber erst am Vorabend, nicht bei der Planung. Ein leerer Slot, den man am Dienstag füllt,
kostet nichts. Ein überbuchter Slot kostet jede Woche eine Verschiebung.

Marty besucht laufend Hackathons. Das ist keine Störung des Plans, das *ist* der
Nachschub — der Kalender muss dafür Platz haben, nicht dagegen verteidigt werden.

Ein **zweiter Post zur englischen Rede** ist möglich, hat aber keinen festen Slot: nur wenn
nach dem 6.8. ein eigenständiger zweiter Gedanke da ist, und dann auf dem nächsten freien
Termin. Ein Aufguss der Reflexion wird nicht gepostet.

---

### Nachtrag 2026-09-02, 15:35 — sechs Slots, ein fertiger Text, und der Mechanismus ist nicht das Problem

**Die Zahl zuerst: Reaction Dynamics hat sechs Slots verloren** (18.8., 20.8., 21.8., 22.8.,
25.8., 27.8.). An keinem davon hat der Text etwas gefehlt — er stand am 18.8. um 12:50 und
steht heute unverändert, 2969/3000, alle Gates grün. **Letzter Long-Form auf dem Feed: 13.8.
Das sind zwanzig stille Tage neben einem postfertigen Beitrag.**

Am 22.8. wurde der Vorabend-Timer abgeschafft, weil er 19 Tage lang nie stattgefunden hat.
Die Ersatzregel hieß: *fertig sein, und posten, wenn man am Rechner ist.* **Am 25.8. hat sie
genauso wenig getragen.** Damit ist zum zweiten Mal nicht der Mechanismus gescheitert,
sondern die Annahme darunter: dass ein Post rausgeht, wenn er postfertig **ist**.

**Der Befund, so scharf wie er sich belegen lässt:** ein fertiger Post geht raus, wenn
jemand in dem Moment, in dem er über ihn spricht, den Text in der Zwischenablage hat. Nicht
am Vorabend, nicht am Tag, an dem der Kalender ihn vorsieht — **in derselben Sitzung wie die
Freigabe.** Der 11.8. ist der einzige Tag im August mit drei Posts auf drei Kanälen, und er
ist genau so gelaufen: Marty sagte „heute die LinkedIn Sachen", der Text ging in die
Zwischenablage, und dann raus.

**Daraus die einzige neue Regel, und sie ist kleiner als alle bisherigen:**

> **Freigabe und `npm run kit -- --copy` sind ein Vorgang.** Wer eine Freigabe notiert, ohne
> den Text in die Zwischenablage zu legen, hat den Post nicht freigegeben, sondern nur
> terminiert — und terminiert war er sechsmal.

Was daraus **nicht** folgt: eine siebte Verschiebung. Der Kalender führt seit dem 7.8. die
Regel, dass drei verschobene Slots eine Aussage über die Priorität sind. Bei sechs ist die
Aussage nicht mehr zu übersehen. **Deshalb hat dieser Post genau noch ein Fenster: heute bis
17:30, sonst Do 3.9. 08:30 mit hartem Cutoff Do 3.9. 17:30 — danach `skipped`.**

⚖️ **Warum überhaupt noch ein Anlauf, nach sechs verlorenen:** weil der Text durch Zeitablauf
nicht schlechter geworden ist. Er trägt kein Datum in der Eröffnung, nennt das Event beim
Namen statt beim Termin, und sein einziger Zeitbezug — „a hack night gets you a demo, the
days since got it running unattended" — **wird mit jedem Tag richtiger.** Genau das ist die
Altbestand-Regel, hier zum ersten Mal zugunsten eines Postes statt gegen ihn. Wäre es ein
datierter Recap, stünde hier `skipped`.

⚠️ **Ein Posten ist am 2.9. neu aufgetaucht, nicht abgearbeitet:** das zweite Bild zeigt eine
erkennbare Person, die im Post nicht benannt ist und nicht zugestimmt hat. Eigenes Foto,
keine Fremdrechte — aber die Frage stellt sich trotzdem, und sie ist in zehn Sekunden
entschieden: nur das Hero-Diagramm posten. **Der Text braucht das Foto nicht.**

**Nachtrag desselben Tages, 16:05 — der siebte Slot, und warum er anders zählt.** Nach der
Freigabe um 15:32 kam die Ansage: *„ich will noch anpassen also fotos hinzufügen und tags."*
Damit ist der Mi 2.9. der **siebte** leere Slot für diesen Post — und der erste, den man
nicht gegen den Plan buchen darf. Die sechs davor sind mit einem fertigen Text leer
geblieben; dieser ist leer geblieben, **weil am Post gearbeitet wurde.** Ein Slot, der für
eine Verbesserung geopfert wird, ist eine Entscheidung; ein Slot, der neben einem fertigen
Text verfällt, ist ein Fehler. **Die Zeile im Fenster-Protokoll unterscheidet das jetzt
ausdrücklich**, sonst misst die Tabelle in einem Jahr sieben gleiche Fehlschläge, wo sechs
gleiche und einer anders waren.

Was dazugekommen ist: **drei Bilder statt einem**, Reihenfolge **Gesicht → Argument →
Beleg**. Das Siegerfoto steht zuerst, weil die Zustimmung vorliegt (Marty, 2.9.) — und weil
ein Gesicht weiter trägt als ein Diagramm. Der Consent-Punkt aus dem Nachtrag von 15:35 ist
damit **erledigt, nicht umgangen**: gefragt, beantwortet, notiert.

⚠️ **Und ein Fund, der in jede künftige Foto-Zeile gehört: das Siegerfoto lag nur als HEIC
vor.** LinkedIn nimmt das Format nicht an, und `sips` kippt das Bild bei der Konvertierung
in die Querlage — beides fällt erst im Composer auf, also genau in dem Moment, in dem der
Post rausgehen soll. **Ab jetzt gilt: HEIC wird beim Ablegen konvertiert und die Lage mit
dem Auge geprüft, nicht beim Posten.** Ein gekipptes Siegerfoto hätte diesen Post einen
achten Slot gekostet.

⏱ **Deshalb Do 3.9. 08:30 — das optimale Fenster, zum ersten Mal seit dem 18.8.** Und mit
hartem Cutoff Do 17:30: die beiden fehlenden Angaben (Namen auf dem Foto, drei Profil-URLs)
sind Minutenarbeit für Marty und dürfen keinen achten Slot erzeugen. **Fehlen sie morgen um
08:30, geht der Post ohne sie raus** — Alt-Text ohne Namen, Dank-Zeile plain. Das ist ein
schlechterer Post als der geplante und ein deutlich besserer als keiner.

---

## Kalender August 2026

| story | group | channel | owner | target_datetime | ready_by | status | source_article | blocker | last_verified | live_url |
|---|---|---|---|---|---|---|---|---|---|---|
| Bilt / BonaFlow | bilt-mobile-hack-2026-07 | Personal LinkedIn | Marty | 2026-08-03 08:00 | 2026-08-02 20:00 | **posted** | articles/_archive/hackathons/2026-08-bilt-mobile/article.md | ✅ **Veröffentlicht, bestätigt von Marty 2026-08-06.** Frontmatter stand schon seit 3.8. 08:52 auf `posted` — nur diese Zeile hing nach. ❓ Nachtragen: `live_url` + tatsächliche Uhrzeit | 2026-08-06 | ❓ fehlt |
| Toastmasters Tag 2026 — Repost (Website) | toastmasters-tag-2026 | Personal LinkedIn | Marty | 2026-08-03 17:00 | 2026-08-02 20:00 | **posted** | articles/_archive/toastmasters/2026-08-03-tag-repost/article.md | ✅ **Veröffentlicht, bestätigt von Marty 2026-08-06.** Frontmatter stand schon seit 3.8. 09:49 auf `posted`. Repost-Kommentar, 381 Zeichen → Kurzpost, zählte nicht gegen das 3-Long-Form-Limit. Link `https://www.toastmasters-tag.de/` gehörte in den ersten Kommentar. ❓ Nachtragen: `live_url` + tatsächliche Uhrzeit | 2026-08-06 | ❓ fehlt |
| THEMIS — Blockchain for Good gewonnen | blockchain-for-good-agentic-payments | Personal LinkedIn | Marty | **2026-08-07 14:00** (Fenster 12:00–14:00) | — (verstrichen) | **posted** | articles/_archive/hackathons/2026-08-blockchain-for-good/article.md | ✅ **Veröffentlicht am 2026-08-07 um 14:00, bestätigt von Marty.** Genau an der Obergrenze des Fensters — gehalten, aber ohne Puffer. Erster Post seit dem 3.8.; der Rückstau ist damit an einer Stelle gelöst, nicht an allen. ❓ Nachtragen: `live_url`. 🔁 Nachlauf: erster Kommentar mit Netlify-Demo und GitHub setzen (Präsentationslink **nicht** — der leitet auf die Google-Anmeldung um), in der ersten Stunde auf Kommentare antworten. — Vorgeschichte: Fakten alle geklärt 2026-08-04: **solo**, **nur BfG-Track**, **eigene Grafik** `images/themis-architecture.png`. **Neu gerahmt 2026-08-06 auf Martys Ansage:** nicht mehr „was ich gebaut habe", sondern **„ist Agenten-Zahlung machbar, und was braucht sie, um vertrauenswürdig zu sein"**. Neuer Titel: „Agentic payments are solved. Trust isn't." Der Bogen führt über den seit 1997 leeren HTTP-402-Slot, die x402-Zahlen (165M Transaktionen, Amazon, Visa/Mastercard im selben Gremium) und die vier Dinge, die ein Dienst über sich lügen kann — THEMIS kommt erst nach der Hälfte, als Beleg statt als Thema. Davor Ton-Pass (drei Aphorismen → einer, erlebte Szene am Leaderboard, Engagement-Bait raus). **Danach auf Alltagssprache umgestellt** (Ansage „muss für alle verständlich sein"): x402, USDC, MPC, ERC-8004, Attestationen, „rails" sind raus, die Fachfassung steht als Kommentar im Artikel für Rückfragen. Export **2733/3000, 267 Zeichen Luft**. 🔗 Erster Kommentar: Netlify-Demo ✓ und GitHub ✓ (beide geprüft, 200, Repo öffentlich). ⚠️ **Präsentationslink ist NICHT öffentlich** — der Drive-Ordner leitet auf die Google-Anmeldung um. Erst Freigabe auf „Jeder mit Link" stellen und Ordnerinhalt prüfen, sonst landet der Leser auf einer Login-Wand. ✍️ **Umgebaut 2026-08-06 nach Martys Korrektur:** nicht „ich habe das fehlende Stück gebaut", sondern **„ich habe eine Struktur vorgeschlagen, die vorhandene Technik zu mehr Vertrauen verdrahtet"** — Circle Agent Wallet, DeepSeek auf Nebius, Tavily namentlich im Text (damit auch markierbar). Einzige Eigenleistung laut Text: die Regel darunter. Dazu Kurz-Hook (96/210) statt Historien-Absatz, THEMIS hat wieder eine Produktbeschreibung („pay, test small, or walk away"), und der **Gewinn der Blockchain-for-Good-Kategorie** steht mit Begründung drin (sicherere Zahlungen). Export **2954/3000**. 🖼 **Kein zweites Architekturbild vorhanden** — docs/architecture.png im Repo ist byte-identisch mit dem gesetzten Bild, keine Mermaid-Blöcke zum Rendern. ⚠️ **9 Event-Fotos liegen lokal im images-Ordner** (gitignored, nicht im öffentlichen Repo): stammen sie von Flextag/Felix Ritz, brauchen sie sichtbare Nennung `Felix500` + `company/flextagio` **im Post selbst**, nicht nur im Kommentar. ⚠️ **Verbraucht den geplanten zweiten 402-Post** — der wäre jetzt ein Aufguss. ✅ **Text final 2026-08-06, 2988/3000, alle Gates grün.** Fenster 6.8. ungenutzt verstrichen (Marty war auf einem Meetup). **Neu: Fr 7.8. 12:00–14:00.** Bewusste Freitags-Ausnahme — der Post ist seit 3 Tagen fertig, und ein fertiger Text, der liegen bleibt, ist der teuerste Fehler im ganzen Plan. Nicht auf Mo 10.8. geschoben: dann wären es 6 Tage. **Nicht auf Fr 7.8. geschoben:** der Slot gehört der termingebundenen Rede-Reflexion, THEMIS ist zeitlos → Regel „Termingebundenes schlägt Zeitloses" | 2026-08-07 | ❓ fehlt |
| Rede-Support | first-english-speech-2026-08-05 | WhatsApp (BRM Mitglieder) | Marty | ~~2026-08-05~~ | — | **skipped** — ❓ *falls doch verschickt, bitte auf `posted` korrigieren* | articles/_archive/toastmasters/2026-08-05-first-english-speech/whatsapp/article.md | Rede ist gehalten → Support-Nachricht gegenstandslos. ~~Redetitel fehlt~~ — geklärt 2026-08-05: „From Chess to AI". Entwurf steht, **auf Deutsch**. Ursprünglicher Slot 4.8. 18:00 verstrichen. **Persönliche Nachricht, kein BRM-Event-Post** — First Berlin ist ein fremder Club. Hier darf zu Gästen eingeladen werden (Clubmitglieder wissen, wie Toastmasters funktioniert), auf LinkedIn nicht | 2026-08-05 | — |
| **Rückblick 27.7. (mit Namen)** | brm-2026-07-27 | BRM Page | Marty | **2026-08-07 18:30** | — | **posted** | articles/_archive/brm/2026-07-27/recap/article.md | ✅ **Veröffentlicht 2026-08-07 18:30, bestätigt von Marty.** Consent für alle acht Namen erteilt 2026-08-07 → die entkernte Zusammenlegung wurde damit gegenstandslos, es ging die volle Fassung mit Namen, Redetiteln und Siegerfoto raus. 2459/3000. Collage mit Namenszeile „v.l.n.r." statt Badges. ⚠️ **Außerhalb des Fensters gepostet** (Slot war 12:00–15:00) — kein Schaden, aber die Fensterregel hat hier nicht gegriffen. ❓ Nachtragen: `live_url`. ❓ Offen: ob Kaso Schnells Moderation ein Debüt war (Überschrift behauptet zwei) | 2026-08-07 | ❓ fehlt |
| **Rückblick 27.7. + Einladung 10.8. (ein Post)** | brm-2026-08-10 | BRM Page | Marty | **2026-08-07 12:00–15:00** | — (verstrichen) | **skipped** — ersetzt durch die Fassung mit Namen, siehe Zeile darüber | articles/_archive/brm/2026-08-10/linkedin/article.md | ✅ **Text geschrieben 2026-08-07, 2189/3000, Hook 46/210, ohne Namen — damit consentfrei postbar.** Materialquelle: `articles/_archive/brm/2026-07-27/recap/article.md` (bleibt als Fundus liegen). Kommen die Zustimmungen, können Namen nachgezogen werden; die Struktur ist darauf ausgelegt. Foto braucht Consent → bis dahin text-only. 🔀 **Zusammengelegt 2026-08-07.** Rückblick und Einladung standen beide auf der BRM-Page für dieselben Tage und verfolgen **dasselbe Ziel**: Leute zum Clubabend am Montag bringen. Zwei Posts konkurrieren dort gegeneinander; einer ist stärker — **der Abend vom 27.7. ist das Argument für Montag**, nicht ein separater Rückblick. 🔑 **Löst beide Blocker auf einmal:** ohne Namen kein Consent nötig, und die Szene vom 27.7. ersetzt das fehlende Programm. Alter Stand:  Entwurf + Collagen fertig (2972/3000, Hook 46/210), Abendtitel „Reden, die heute nicht gehalten wurden", Ort **X-Group**. ⏱ **Neu gerahmt 2026-08-06: das ist ein Porträt, kein Recap** — sein Zweck ist Anmelde-Treiber *vor* dem Clubabend am 10.8., nicht Dokumentation des 27.7. Deshalb Do 7.8., der letzte BRM-Page-Slot im Mi/Do-Fenster davor. **Nach dem 10.8. ist er wertlos**, weil er dann gegen den frischen Recap des 10.8. auf derselben Seite läuft. 🔑 **Blocker ist auflösbar statt abzuwarten:** Moderationsrollen Maria/Kaso, Nachname Maria und Foto-Consent werden nur gebraucht, *wenn Namen und Gesichter im Post stehen*. Entkernte Fassung ohne Namen und ohne Collagen ist heute fertigstellbar; kommen die Consents rechtzeitig, gehen beide wieder rein. **Harter Cutoff So 9.8. → `skipped`** | 2026-08-06 | — |
| ~~Einladung 10.8. (separat)~~ | brm-2026-08-10 | BRM Page | Marty | ~~2026-08-06~~ | — | **skipped** — aufgegangen im Post darüber | — | 🔴 **Zweiter Slot verpasst (5.8. und 6.8.). Clubabend ist Montag — heute ist der letzte Tag, an dem eine Einladung noch Anmeldungen bringt.** Blocker unverändert: Programm/Thema des Abends. Bekannt und ausreichend für eine Minimal-Einladung: **Mo 10.8., 19:00, Einlass 18:45**. **Entscheidung nötig: heute ohne Programm raus oder auf das Programm warten** — warten kostet jeden Tag Anmeldezeit | 2026-08-06 | — |
| Rede-Ankündigung „From Chess to AI" (Kurzpost) | first-english-speech-2026-08-05 | Personal LinkedIn | Marty | ~~2026-08-05~~ | — | **skipped** | articles/_archive/toastmasters/2026-08-05-first-english-speech/linkedin/article.md | **Cutoff 15:00 am 5.8. verstrichen, Rede hat stattgefunden → Ankündigung ist gegenstandslos.** Regel greift wie vorgesehen: die Energie geht in die Reflexion. Text bleibt liegen als Vorlage für die nächste Rede. **Kein Gäste-Aufruf:** Marty ist bei First Berlin Gast, nicht Mitglied, Heimatclub ist BRM | 2026-08-06 | — |
| Erste englische Rede halten | first-english-speech-2026-08-05 | First Berlin (Termin) | Marty | 2026-08-05 18:45 | — | **posted** (stattgefunden) | — | ✅ Termin ist durch. **Offen: Notizen und Foto-Consent** — beides wird für die Reflexion am 7.8. gebraucht, Erinnerung verblasst täglich | 2026-08-06 | — |
| Rede-Reflexion | first-english-speech-2026-08-05 | Personal LinkedIn | Marty | ~~offen~~ | — | **skipped** — *Widerspruch genügt, dann kommt sie zurück* | articles/first-english-speech-reflexion/article.md | ⛔️ **Zurückgezogen 2026-08-10.** Die Rede war am 5.8., heute ist sie **fünf Tage her**, und der Artikel existiert nach fünf Tagen noch nicht. Der Kalender hatte am 7.8. genau diese Entscheidung angekündigt („heute schreiben → Mo 10.8., oder bewusst `skipped`. Nicht zum dritten Mal verschieben") — der 10.8. ist verstrichen, also greift sie. **Warum nicht einfach später:** eine Reflexion lebt vom frischen Eindruck; was fünf Tage nach der Rede geschrieben wird, ist kein Erlebnis mehr, sondern eine Rekonstruktion — und die liest man. 🔁 **Was bleibt:** die nächste englische Rede bekommt ihre Reflexion **am Abend selbst geschrieben**, nicht am Tag danach eingeplant. Der Ankündigungstext liegt als Vorlage bereit. **Kein Verlust, ein Ergebnis** — der Post hat drei Termine verbraucht, an denen jedes Mal etwas anderes hätte fertig werden können. — Vorgeschichte: 🔴 **Slot Fr 7.8. 08:30 ungenutzt verstrichen — der Artikel existiert nach zwei Tagen immer noch nicht.** Damit kein Termin mehr, bis der Text da ist (neue Regel unten). Rede war am 5.8.; ab Montag ist sie 5 Tage her und die Reflexion verliert ihre Kraft. **Entscheidung fällig: heute schreiben → Mo 10.8., oder bewusst `skipped`.** Nicht zum dritten Mal verschieben. Offen: Foto-Consent (ohne Foto trotzdem postbar). ✅ **Konflikt gelöst 2026-08-06:** THEMIS geht heute 16:00, die Reflexion behält Fr 7.8. 08:30 — bewusste Ausnahme vom „Freitag bleibt frei", weil eine Reflexion über das Wochenende wertlos wird. **`ready_by` ist heute 20:00 — das ist der nächste harte Termin nach THEMIS.** Eigener Artikel-Slug, damit Ankündigung und Reflexion nicht dieselbe Datei teilen | 2026-08-06 | — |
| **Agenda 10.8.** | brm-2026-08-10 | WhatsApp (BRM Mitglieder) | Marty | **2026-08-10 ~17:00** | 2026-08-09 20:00 | **posted** | articles/_archive/brm/2026-08-10/whatsapp/article.md | ✅ **Veröffentlicht 2026-08-10, bestätigt von Marty 2026-08-11: „whatsapp habe ich veröffentlicht".** Agenda als PDF an die Mitgliedergruppe, mit Zeit und Ort (draußen, Preußenpark). ⚠️ **Über der Obergrenze** (Slot war vormittags bis 16:00) — bewusst, weil der Nutzen einer Agenda am Abend hängt und nicht an der Uhrzeit: zwei Stunden vorher erfährt ein Mitglied seine Rolle noch. ❓ Nachtragen: Ist-Uhrzeit. 📄 **Der Text ist jetzt die Vorlage für den 24.8.** — das PDF-Verfahren ist einmal durchgedacht und muss nicht neu erfunden werden. — Vorgeschichte: ✅ **Text geschrieben 2026-08-10 16:45.** 📄 **Agenda kommt als PDF von Marty** — der Text ist nur der Begleiter, Rollen und Ablauf werden bewusst nicht abgetippt (zwei Quellen für dieselbe Agenda widersprechen sich irgendwann, und dann gilt die falsche). Trägt Zeit, Ort (**draußen im Preußenpark**) und die Bitte, den Rückblick zu teilen. ⚠️ **Bewusst über der Obergrenze verschickt:** bei einer Agenda hängt der Nutzen am Abend, nicht an der Uhrzeit — zwei Stunden vorher erfährt ein Mitglied seine Rolle noch rechtzeitig, nach 18:45 nicht mehr. Ausnahme mit Grund, keine Aufweichung. 🔴 Ohne `live_url` die letzte Zeile weglassen. — Vorgeschichte: **Umgestellt 2026-08-07 auf Martys Ansage: Agenda geht Montag früh raus.** Trägt die Rollen und den Ablauf des Abends — das ist der Nutzen für Mitglieder, den ein Rückblick nicht hat. 🔑 **Nimmt den Programm-Blocker von der BRM-Page-Einladung**: die braucht heute nur Datum, Zeit und Ort, das Programm kommt hier nach, wenn es steht. Ersetzt die Sonntags-Erinnerung — drei WhatsApp-Nachrichten in 20 Stunden (So 18:00, Mo früh, Mo 14:00) sind für eine Mitgliedergruppe zu viel; **Agenda + Ortsentscheidung reichen**. Dazu die Bitte, den BRM-Page-Post zu teilen. **Text existiert noch nicht** | 2026-08-07 | — |
| **Sonntagsnachricht 10.8.** — Rückblick + Erinnerung + Ort | brm-2026-08-10 | Meetup → **WhatsApp-Kanal (Community-Ankündigungen)** | Marty | **2026-08-09 18:00** *(Obergrenze 21:00)* | 2026-08-08 20:00 | **posted (teilweise)** | — | 🟡 **Am 9.8. von Hand verschickt, aber nur die Erinnerung** (Marty, 10.8.). Rückblick und Ort fehlten — der Text existierte am Sonntag nicht, also ging der Teil raus, den man aus dem Kopf schreiben kann. Genau das war der Zweck der Bündelung, und genau der ist verloren gegangen: **eine Nachricht ohne den Rückblick ist eine Terminzeile, keine Gästewerbung.** ❓ Nachtragen: Ist-Uhrzeit. 🔁 Der fehlende Teil ist am 10.8. nachgereicht → Zeile darunter. **Lehre für den 23.8.:** die Bündelung funktioniert nur, wenn der Text am Samstag steht; ist er es nicht, geht am Sonntag garantiert die halbe Nachricht raus. — Vorgeschichte: **Gebündelt 2026-08-08 auf Martys Ansage: „Sonntag an Ankündigungskanal der Community + Erinnerung und Ort reicht. besser bündeln."** Statt drei Nachrichten (Sa Rückblick, So Erinnerung, Mo Ort) **eine**: kurzer Verweis auf den Rückblick vom 27.7. mit Link auf den BRM-Page-Post — **nicht nacherzählt**, der Post steht ja schon — darunter Mo 10.8., 19:00, Einlass 18:45, und der Ort. 📍 **Adressat ist der Kanal, nicht die Mitgliedergruppe**: der Rückblick soll Gäste ziehen, und die stehen im Kanal, nicht in der Gruppe. ⚙️ Ablauf: **Meetup zuerst**, Kanal innerhalb 15 Min., sonst sind zwei Orte im Umlauf. ⚠️ **Der Wetter-Cutoff Mo 14:00 entfällt** — wer sonntags entscheidet, entscheidet gegen eine Prognose statt gegen das Wetter. Bewusst bezahlter Preis für eine Nachricht statt drei. `ready_by` Sa 20:00: der Text steht dann bis auf die Ortszeile, die sonntags eingesetzt wird. **Text existiert nicht** | 2026-08-10 | — |
| **Rückblick 27.7. — Nachreichung** | brm-2026-08-10 | **WhatsApp-Kanal (Community)** | Marty | **2026-08-10 ~17:00** | — | **posted** | articles/_archive/brm/2026-08-10/kanal/article.md | ✅ **Veröffentlicht 2026-08-10, bestätigt von Marty 2026-08-11.** Damit ist die Sonntagsnachricht doch vollständig geworden — Erinnerung am 9.8. von Hand, Rückblick und Ort am 10.8. nachgereicht. Nicht wie geplant in *einer* Nachricht, aber der Inhalt ist angekommen. ❓ Nachtragen: Ist-Uhrzeit und die `live_url`, auf die der Rückblick-Link zeigte. — Vorgeschichte: ✅ **Text geschrieben 2026-08-10 16:45 auf Martys Ansage („es soll kurz der Rückblick geschickt werden").** Kurzfassung des Abends vom 27.7. mit Link auf den BRM-Page-Post, darunter heute 19:00 / Einlass 18:45 / **draußen im Preußenpark**. Kein eigener Slot, sondern die Reparatur der Sonntagsnachricht. 🔴 **Blocker vor dem Senden: `live_url` des BRM-Page-Posts vom 7.8.** — ohne sie zeigt der Rückblick-Link auf nichts. Aus LinkedIn kopieren, in den Text UND in diese Tabelle eintragen (fehlt dort bei vier veröffentlichten Posts). ⚠️ **Treffpunkt im Preußenpark prüfen** — der Park hat mehrere Eingänge; für Mitglieder eindeutig, für einen Gast nicht. ⏱ **Nach 18:45 nicht mehr senden** — dann ist der Abend im Gange und die Nachricht bringt niemanden mehr hin; der Rückblick wandert stattdessen in die Nachricht zum 24.8., die ihn ohnehin trägt | 2026-08-10 | — |
| ~~Rückblick 27.7. kurz + Auszeichnungs-Grafik~~ | brm-2026-07-27 | WhatsApp-Gruppe (Mitglieder) | Marty | ~~2026-08-11~~ | 2026-08-10 20:00 | **skipped** — überholt | articles/_archive/brm/2026-07-27/auszeichnungen/article.md | ⛔️ **Zurückgezogen 2026-08-11 — die Gelegenheit ist vorbeigezogen, nicht der Text.** Der Abend vom 10.8. hat stattgefunden, und sein Rückblick geht heute raus. Zwei Rückblicke auf zwei verschiedene Clubabende am selben Tag an dieselben Leute konkurrieren gegeneinander — und der frischere gewinnt zu Recht. Die Regel dahinter steht im Umbau vom 7.8.: ein Post wird zurückgezogen, wenn er gegen einen frischeren über dasselbe Thema läuft. 🖼 **Was bleibt und nicht verloren ist:** die Grafik mit der Gold-Überschrift war der Prototyp für die Auszeichnungskarte, die jetzt im 10.8.-Rückblick steckt — gebaut, geprüft, wiederverwendet. Der Text bleibt als Vorlage für den 24.8. liegen. **Kein Verlust, ein Ergebnis.** — Vorgeschichte: ✅ **Postfertig 2026-08-10: 620/900 Zeichen, alle Gates grün.** Kurzfassung des LinkedIn-Rückblicks auf ein Drittel — vier Reden je eine Zeile, zwei Moderations-Debüts, Auszeichnungen in der Grafik statt im Text. 🖼 **Neue Grafik:** Gold-Überschrift „AUSZEICHNUNGEN DES ABENDS" in Optima ExtraBlack mit Metallic-Verlauf, zwischen zwei ausblendenden Haarlinien (`node scripts/make-collage.js articles/_archive/brm/2026-07-27/recap/collage.json`). 📍 **Gruppe, nicht Kanal:** der Kanal hatte den Rückblick am 10.8.; zweimal derselbe Abend im selben Kanal konkurriert gegen sich selbst. In der Gruppe ist es etwas anderes — dort stehen die Namen der Leute, die es lesen. ⏱ **Nicht am 10.8.:** die Gruppe bekommt an diesem Abend schon die Agenda. **Der Zweck ist das Bild, nicht der Text** — eine Grafik mit dem eigenen Namen schickt man weiter, einen Absatz nicht | 2026-08-10 | — |
| **Rueckblick 10.8. kurz** | brm-2026-08-10 | **WhatsApp-Kanal (Community)** | Marty | **2026-08-11** *(Obergrenze 21:00)* | — | **posted** | articles/_archive/brm/2026-08-10/recap-whatsapp/article.md | ✅ **Veröffentlicht 2026-08-11, bestätigt von Marty 2026-08-12 („hatte ich gestern schon draußen"). Im Fenster.** Damit war der 11.8. ein **Drei-Kanal-Tag**: Cognee (Personal), Recap 10.8. (BRM Page), dieser Rückblick (WA-Kanal) — kein Verstoß gegen irgendeine Grenze, weil alle drei Limits pro Kanal gelten. Es ist der produktivste Tag im ganzen August. ⚖️ Trägt dieselben sieben Namen wie der BRM-Page-Recap, also dieselbe bewusst riskierte Consent-Entscheidung. ❓ Nachtragen: Ist-Uhrzeit. 🔗 **Folge für die Sonntagsnachricht am 23.8.: der Abend wird dort NICHT nacherzählt** — nur Erinnerung, Ort und Verweis, sonst steht derselbe Rückblick zweimal im selben Kanal. ⚠️ **Der Kanal ist damit bis zum 24.8. voll:** 27.7.-Rückblick am 10.8., 10.8.-Rückblick am 11.8. Ein dritter Rückblick davor geht nicht mehr. — Vorgeschichte: ✅ **Geschrieben 2026-08-11: 874/900, alle Gates gruen.** Kurzfassung des LinkedIn-Rueckblicks — Odyssee-Klammer, drei Reden davon zwei Eisbrecher, die vier Auszeichnungen, Termin 24.8. mit voller Adresse. 📍 **Kanal, nicht Gruppe:** ein Rueckblick ist werbend und soll Gaeste zum 24.8. ziehen; die Mitglieder waren dabei. 🔗 **Folge fuer die Sonntagsnachricht am 23.8.:** der Abend wird dort NICHT nacherzaehlt, nur Erinnerung + Ort + Verweis — sonst steht derselbe Rueckblick zweimal im selben Kanal. 🔴 **Gleicher Consent-Vorbehalt wie beim LinkedIn-Post:** sieben Namen, oeffentlicher Kanal. Marty holt die Freigaben separat ein (Ansage 11.8.), die geplante Consent-Nachricht ist deshalb zurueckgezogen (`articles/_archive/brm/2026-08-10/consent/`, bleibt als Vorlage). Ohne Freigaben beide Fassungen nur entkernt | 2026-08-11 | — |
| Clubabend 10.8. (Termin) | brm-2026-08-10 | BRM vor Ort | Marty | 2026-08-10 19:00, Einlass 18:45 | 2026-08-09 20:00 | **posted** (stattgefunden) | — | ✅ Abend ist durch, draußen im Preußenpark. **Letzter Termin mit offenem Ort** — ab dem 24.8. X-Group, fest. ❓ Offen für den Recap am 11.8.: Szene, Redner:innen mit Titeln, Rollen, Foto-Consent | 2026-08-11 | — |
| **AI Builder — Ankündigung (Mitorganisator)** | ai-builder-2026-08-18 | Personal LinkedIn | Marty | **2026-08-13, 08:30** *(dritter Anlauf: Mi 08:30 und Mi 17:30 verstrichen, der Versuch am Mittwochabend ist an einem Absturz gescheitert)* · Obergrenze Do 17:30 | ~~2026-08-11 20:00~~ (verstrichen) | **posted** | articles/_archive/ai-builders/2026-08-18/linkedin/article.md | ✅ **Veröffentlicht am 2026-08-13.** Das Frontmatter steht seit dem 13.8. auf `posted`, die Kalenderzeile hing sechs Tage nach — **nachgezogen am 19.8.** ❓ Ist-Zeit und `live_url` fehlen weiter. Damit ist der dritte Anlauf durchgegangen und der Ankündigungsslot geschlossen. 🟢 **Entscheidung von Marty am 2026-08-12 gegen 20:15: „tomorrow AI Builders and then in afternoon secret loyalities."** Der Mittwochabend war schon beschlossen, **der Post ist beim Absenden abgestürzt** — und der erzwungene Aufschub ist ein Gewinn: Do 08:30 ist der stärkste Slot der Woche, der Mittwochabend war der schwächste. **Preis: 5 statt 6 Tage Vorlauf**, weiterhin über der Untergrenze von 4. Die beiden Donnerstags-Posts kollidieren nicht mehr, sie stehen hintereinander: **früh die Ankündigung, nachmittags Secret Loyalties.** Termingebundenes gegen Termingebundenes ist damit nicht mehr entschieden worden, sondern aufgelöst. Damit ist der Konflikt aufgelöst, den dieser Slot seit dem 3.8. mit sich schleppte, und zwar in die Richtung, die die Kalenderregel vorgibt: **der nähere Anlass gewinnt** — Secret Loyalties hängt am Sprintstart 14.8. (in zwei Tagen), die Ankündigung am Event 18.8. (in sechs). Bezahlt wird mit Reichweite: ein Mittwochabend trägt weniger als ein Donnerstagmorgen. Gekauft werden **6 Tage Vorlauf statt 5** und ein unbestrittener Slot. ➕ **Empfehlung, die noch offen ist:** ein kurzer Erinnerungspost am Di 18.8. früh („heute Abend") — bei Event-Posts kommen die Anmeldungen aus der Erinnerung, nicht aus der Ankündigung. Fenster statt fester Minute, weil von Hand gepostet wird — `ready_by` ist verstrichen. **6 Tage Vorlauf**, Anmeldung offen. ⚠️ **Das ist der sauberste Beleg für das Vorabend-Problem im ganzen Plan:** der Text war am 11.8. um 08:10 fertig, alle Gates grün, `ready_by` 11.8. 20:00, Slot 12.8. 08:30 — und hat sein Optimum trotzdem verpasst. Nicht am Text, nicht am Fenster, nicht an einem Blocker. 🔴 **Heute ist der letzte reguläre Tag, den dieser Post hat — der Donnerstag ist seit Martys Ansage vom 12.8. an Activation Forensics vergeben.** Geht die Ankündigung heute nicht raus, kollidieren zwei Long-Form auf dem 13.8., und dann greift „Termingebundenes schlägt Zeitloses" **nicht**, weil beide termingebunden sind: Activation Forensics hängt am Sprintstart 14.8. (übermorgen), die Ankündigung am Event 18.8. (in sechs Tagen). **Der nähere Anlass gewinnt** → die Ankündigung müsste auf Fr 14.8. ausweichen, eine bewusste Freitags-Ausnahme mit 4 Tagen Vorlauf. Das ist die Untergrenze; danach bringt ein Meetup-Post keine Anmeldungen mehr. ✍️ **Neu geschrieben am 2026-08-12 18:45 — der Post ist ein anderer als der, der heute um 17:30 hätte rausgehen sollen, und ein besserer: 2334/3000 (vorher 1415; zwischenzeitlich 3043, von Marty selbst auf „more concise and honest real" gekürzt), Hook 137/210, alle Gates grün.** Vier Dinge dazugekommen: **(1) die echte Agenda**, die am 11.8. noch nicht auf Luma stand — drei benannte Demos (Ryan Zheng · Jia-Yin Shiu · Abdul Wahid) statt „agent frameworks, RAG, semantic search"; **(2) die Zahlen der Community** (Frühjahr 2023, 8 Chapter, 6 Länder, 8.000+ Mitglieder, 100+ Events/Jahr = eines alle 3–4 Tage, Berlin bis November ausgebucht); **(3) das Cover von der Luma-Seite** (`images/ai-builders-2026-08-18-cover.jpg`, 2400×2400) — der Post hatte vorher **kein Bild**; **(4) das Motiv**, nach dutzenden Abenden auf fremde Pizza etwas zurückzugeben. 🔧 **Zwei Faktenfehler korrigiert:** Marty stand als jemand drin, der „just showed up" — er war **zweimal Volunteer**; und alle vier Mitgastgeber galten als Veteranen — **Lingkesh Vijayakumar ist wie Marty neu in der Rolle** (Schreibweise nach Luma, vorher „Vijaya Kumar"). Ton auf Martys Ansage selbstironisch, Witze ausschließlich auf eigene Kosten. — Vorgeschichte: ✅ **Postfertig 2026-08-11: 1415/3000, Hook 90/210, 4 Hashtags, keine Links im Body — alle Gates grün.** Alle fünf Blocker gefallen, verifiziert gegen `luma.com/berlin-aug18` (siehe Zeit-Blocker 4). 🔑 **Anlass ist Martys erste Host-Rolle**, nicht das Event — deshalb steht sie in der ersten Zeile; ohne sie wäre es eine Veranstaltungsempfehlung, die auf einem persönlichen Feed nichts zu suchen hat. Auf Englisch, weil Seite, Community und Demos englisch sind. 🔗 Erster Kommentar: `https://luma.com/berlin-aug18` — vor dem Posten öffnen und prüfen, dass die Anmeldung offen ist. 📌 Zu markieren: Simon Schreiner, Arthur Poot, Lingkesh Vijaya Kumar, Andrei Mărcuţ, AI-Builders-Seite. **6 Tage Vorlauf** — das untere Ende des Fensters, aber innerhalb | 2026-08-11 | — |
| **Recap 10.8.** | brm-2026-08-10 | BRM Page | Marty | **2026-08-11 12:00** *(Obergrenze 19:00)* | — | **posted** | articles/_archive/brm/2026-08-10/recap/article.md | ✅ **Veröffentlicht 2026-08-11, bestätigt von Marty 2026-08-12 („BRM habe ich auch schon gepostet"). Im Fenster.** Zusammen mit Cognee der erste Tag im August mit zwei Veröffentlichungen — zwei Kanäle, also kein Verstoß gegen „nie zwei Long-Form am Tag". ⚖️ **Der Consent-Blocker wurde bewusst übergangen, nicht gelöst** (Marty: „ich riskiere das jetzt"). Sieben Namen ohne dokumentierte Freigabe, darunter zwei Eisbrecher. Vertretbare Entscheidung — der Consent hat im August zwei Posts je vier Tage gekostet und einen ganz gekippt —, aber sie gilt **einmalig für diesen Post**, nicht als neue Regel. Ab dem 24.8. greift das Verfahren: Zettel am Abend, Online-Link, Vermerk auf der BRM-Homepage (eigene Zeile unten). 🔴 **Falls jemand widerspricht: Post nachträglich bearbeiten, nicht löschen** — dieselbe Regel wie bei den Bildrechten. ❓ Nachtragen: `live_url` + Ist-Uhrzeit. ❓ Die sieben Rückfragen unten sind mit dem Posten **nicht** beantwortet, nur überholt — für den Recap 24.8. bleiben sie relevant (besonders: Redner:in 3 fehlt, Nummerierung springt von 2 auf 4). — Vorgeschichte: ✅ **Geschrieben 2026-08-11 aus Martys Notizen: 1806/3000, Hook 78/210, alle Gates gruen.** Die Bedingung ist erfuellt — es gibt eine echte Szene: **Gabi Becker hat als Moderatorin die Odyssee ins Zentrum gestellt, anlaesslich der neuen Kinoverfilmung, und die Reden haben den Faden weitergespielt.** Dazu zwei Eisbrecher (erste Rede im Pathways-Programm) an einem Abend ueber eine Reise — der Bogen ist echt, nicht hineingelesen. 🔴 **Blocker ist nicht der Text, sondern Consent: sieben Namen, keine dokumentierte Freigabe.** Beim 27.7. lag sie fuer alle acht vor; fuer den 10.8. nichts. Besonders die zwei Eisbrecher — wer seine erste Rede haelt, gehoert nicht ungefragt auf eine oeffentliche Seite. Zwei Wege: Freigaben heute einholen (beim letzten Mal an einem Tag erledigt), oder entkernte Fassung ohne Namen — Odyssee-Klammer und „zwei Eisbrecher" tragen den Post auch so. 🔴 **Sieben Rueckfragen im Artikel dokumentiert**, die drei wichtigsten: (1) „Marten" bei der besten Stegreifrede — ist das Marty selbst? Sich im eigenen Club-Rueckblick auszuzeichnen liest sich schief. (2) Rednerin 3 fehlt, die Nummerierung springt von 2 auf 4. (3) Kaso Schnell haelt einen Eisbrecher, hat aber am 27.7. schon moderiert und Top Toastmaster gewonnen — erklaerbar, aber ein aufmerksamer Leser stolpert | 2026-08-11 | — |
| **Cognee / Cognost** | cognee-hackathon | Personal LinkedIn | Marty | **2026-08-11, Fenster 10:00–17:30** *(vorgezogen vom 12.8.)* | — | **posted** | articles/_archive/hackathons/2026-08-cognee/article.md | ✅ **Veröffentlicht 2026-08-11, bestätigt von Marty 2026-08-12 — und gut gelaufen** („Cognee went very well"). Erster Long-Form seit dem 7.8., **im Fenster** gepostet. Das Vorziehen vom 12.8. war richtig: der Text war fertig, und der Mittwoch ist dadurch für die termingebundene AI-Builder-Ankündigung frei geworden. 📈 **Erste Resonanz-Aussage im ganzen Plan** — sie bestätigt die Altbestand-Regel: drei Wochen altes Material trägt, wenn es als Lernstück gerahmt ist und eine harte Zahl im Hook steht (Top 7, 8/8 Konflikte, keine Fehlalarme). ⏱ **Anlass läuft weiter:** Cognee fährt am **14.8.** den nächsten Hackathon — ein Kurzpost oder Kommentar daran hängt am Originalpost, zählt nicht gegen die 3/Woche und braucht keinen eigenen Slot. ❓ Nachtragen: `live_url` + Ist-Uhrzeit. 🔁 Nachlauf: in der ersten Stunde auf Kommentare antworten, erster Kommentar mit Repo-Link und Ergebnissen (steht in `handoffs/_archive/HANDOFF-cognee-post.md`). — Vorgeschichte: ⏱ **Jetzt termingebunden: Cognee fährt am 14.8. einen neuen Hackathon** (Marty 2026-08-06). Der Post über das eigene Cognee-Projekt hängt damit an einem Anlass und muss **vor dem 14.8.** raus — Mi 12.8. gibt zwei Tage Vorlauf. Slot bleibt wie geplant. ✅ **Postfertig 2026-08-10: 2958/3000, 42 Zeichen Luft, Hook 59/210, 4 Hashtags, keine Links im Body — alle Gates grün.** Beide Restpunkte erledigt: `publishDate` stand entgegen dieser Notiz schon richtig auf dem 12.8. (die Notiz war veraltet), und der Zeitmarker „A few weeks back" ist raus → jetzt „The brief: Build Your Company Brain, at Cognee's Kreuzberg HQ" — Anlass ohne Datierung, wie es die Altbestand-Regel verlangt. **Es fehlt nur die Freigabe.** ⏩ **Vorgezogen auf Di 11.8. (Marty, 11.8. 10:00: „heute die LinkedIn Sachen").** Vier Gründe, in dieser Reihenfolge: (1) Der Text ist fertig — ein fertiger Post, der auf sein Optimum wartet, ist der teuerste Fehler im Plan, und genau daran ist THEMIS drei Tage lang hängen geblieben. (2) Seit dem 7.8. ist auf dem persönlichen Feed nichts erschienen; der Mittwoch wäre der siebte stille Tag. (3) Der Anlass rückt näher — Cognee fährt am 14.8. den nächsten Hackathon, ein Tag mehr Vorlauf ist ein Tag mehr. (4) **Der Mittwoch wird dadurch frei für die AI-Builder-Ankündigung**, und die ist termingebunden. Ergebnis: Di Cognee, Mi AI Builder, Do Activation Forensics — drei Long-Form, keine zwei am selben Tag, keine an aufeinanderfolgenden Vormittagen ohne Grund | 2026-08-11 | — |
| **Activation Forensics (Apart Sprint „Secret Loyalties")** | secret-loyalties-2026-07-24 | Personal LinkedIn | Marty | **2026-08-13 nachmittags** *(Ansage Marty 12.8. 20:15: „and then in afternoon secret loyalities" — weicht dem Ankündigungspost um 08:30)* · Obergrenze 17:30 | ~~2026-08-12 20:00~~ (erledigt) | **posted** | articles/_archive/hackathons/2026-08-secret-loyalties/article.md | ✅ **Veröffentlicht am 2026-08-13.** Frontmatter `posted`, `publishDate` 13.8. — die Kalenderzeile hing nach und ist am **19.8. nachgezogen**. ❓ Ist-Zeit und `live_url` nachzutragen. ✅ **Geschrieben am 2026-08-13 nachts: 2973/3000, Hook 54/210, 4 Hashtags, keine Links im Body — alle Gates grün.** Der Blocker aus der Zeile darunter ist damit gefallen; `npm run check` meldet die Datei nicht mehr als HIGH. **Fassung ohne Teamnamen**, wie hier vorgesehen — der Text sagt „a four-person effort“ und nennt niemanden, also null fremde Zustimmungen. Liegen vor dem Posten Freigaben vor, können die Namen mit den Rollenbeschreibungen aus dem Paper ergänzt werden. **Die tragende These ist die Methode, nicht das Ergebnis:** der Hook ist „the cheapest measurement won“ ($0,26 Weight-Space-Diff gegen $1,34 Behavioural-Sweep), kein Preis, keine Platzierung, kein Prinzipal. Zwei Abschnitte sind bewusst Negativbefunde. 🖼 **Vier Grafiken erzeugt** (`node scripts/make-figures.js`, Quelle im Skript, Zahlen aus Paper und Run-Records): Kostenspuren, Conversational Shape (Tabelle 3), 19-Entitäten-Sweep, Seed-Varianz. Jede trägt ihren Vorbehalt **im Bild**, weil Bilder ohne Body weitergeteilt werden. 🔴 **Zwei Dinge sind vor dem Posten noch zu tun:** (1) die **veraltete README** im Hackathon-Repo korrigieren — sie behauptet „239 tests, all green“ und „the grid does not launch“, beides überholt, und der Post schickt Leser genau dorthin; (2) den ersten Kommentar **ohne** den Netlify-Link absetzen — alle Modal-Apps sind seit dem 28.7. abgeschaltet, `chat.html` läuft ins Leere. Beides steht als Kommentar im Artikel. — Vorgeschichte: 🔴 **Der Blocker ist nicht Consent, sondern der Text: es gibt keinen — die Datei ist bis heute Abend anzulegen** (`npm run check` meldet sie bis dahin als HIGH, und das ist so gewollt). Der Ordner ist nie angelegt worden. Die Zeile las sich seit dem 6.8. so, als fehlten nur Freigaben — tatsächlich fehlt die Copy vollständig. Aufgefallen am 12.8., weil `npm run check` die Datei nur bei `review`/`ready` prüfte (inzwischen gefixt: `blocked`/`planned` mit Termin ≤3 Tage meldet jetzt HIGH). ✅ **Machbar bis morgen früh, weil das Material steht:** `docs/reports/secret-loyalties-research.md`, 601 Zeilen, reine Fakten mit Zeilenzitaten, kein Entwurf. Schreiben heißt hier auswählen und rahmen, nicht recherchieren. 🔑 **Fassung ohne Teamnamen ist der Default, nicht die Notlösung.** Damit fallen die drei dokumentierten Consents (Amandeep Kaur Manshahia, Gellért Bodorkós, Natalie Lunau) und die vierte, im Repo nie benannte Person **komplett weg** — aus 4–5 fremden Zustimmungen werden null. Alfie Lamerton braucht ebenfalls keine: sein Paper ist auf arXiv, seine Organisms (`Alamerton/*`) sind öffentlich auf Hugging Face — beides zitierfähig. Was Sorgfalt braucht, ist die **Formulierung zum gebrochenen Blind**: sie ist eine Aussage über den Challenge-Aufbau, nicht über eine Person, und muss so klingen. ⚠️ **Zwei Zahlen, die der Text nicht behaupten darf** (beide im Dossier belegt): **(1) Kein Preis, keine Platzierung, kein Rang** — im ganzen Repo kein Beleg, nur Vorab-Kontext zu Preisgeldern. Nicht andeuten. **(2) Die Headline-Zahl ist n=1 pro Zelle**, und das Repo dokumentiert selbst ein 4/5-Ergebnis, das bei Verdreifachung auf 6/15 einbrach. Nach dem Cognee-Befund (harte Zahl trägt) ist das genau die Stelle, an der dieser Post *nicht* Cognee ist — **die tragfähige These ist die Methode, nicht das Ergebnis:** die billigste Spur gewann, $0.26 Weight-Space-Diff schlug den $1.34-Behavioural-Sweep. ⚠ **Drei Namen im Umlauf:** Projekt = **Activation Forensics**, „Secret Loyalties" = der Hackathon (Veranstaltername, nie als Projektname schreiben), Repo-Slug `secret-localities-strategies` und lokaler Ordner `secret-loyalities` sind zwei verschiedene Tippfehler — Slug beim Verlinken wörtlich übernehmen, nicht „korrigieren". 🔗 **Der Termin ist gut gewählt:** einen Tag vor dem Start des nächsten Apart-Sprints (14.–16.8.), Anmeldefenster offen. Zusammen mit dem Apart-Rückblick am 18.8. ergibt das einen Bogen — was ich beim letzten Sprint gefunden habe → hingehen → was bei diesem herauskam. Zwei Apart-Posts in sechs Tagen sind deshalb Absicht, keine Wiederholung. ⏱ **Cutoff Do 13.8. 17:30:** ist der Text bis dahin nicht draußen, ist der Anlass durch (Sprint läuft), und der Post fällt hinter den 18.8.-Rückblick zurück — dann `skipped`, nicht verschoben. — Vorgeschichte: 🔒 **Bestätigt 2026-08-08 (Marty): „Cognee-Hack und Apart-Hack nächstes WE" — der 13.8. ist damit hart, nicht bevorzugt.** Beide Anlässe liegen am 14.–16.8., also im selben Fenster. Wer danach postet, konkurriert mit frischem Material vom selben Wochenende und verliert — und zwar gegen sich selbst. Damit trägt KW 33 drei Long-Form (Mo, Mi Cognee, Do hier) und ist an der Obergrenze: **ein vierter Post geht diese Woche nicht**, egal was fertig wird. ⏱ **Anlass verifiziert 2026-08-06:** Apart fährt den **Digital Minds Research Sprint 14.–16.8.** (Vortalks Do 13.8., Berlin-Hub CIC Berlin, Anmeldung offen, 386 Sign-ups). Do 13.8. liegt einen Tag vor Start — Anmeldefenster noch offen. Nicht „zwei Sprints": das sind zwei Hub-Seiten auf lu.ma für denselben Sprint. 🔴 **Blocker jetzt viel schwerer als gedacht** (Recherche in `docs/reports/secret-loyalties-research.md`): **(1) Teamprojekt, 4 Consents nötig** — Amandeep Kaur Manshahia, Gellért Bodorkós, Natalie Lunau, plus eine fünfte, im Repo nie benannte Person. **(2) Alfie Lamerton** heikel: das Projekt hat den Blind seiner Organisms per Hash-Match gebrochen — Formulierung braucht seine Zustimmung. **(3) Kein Preis, keine Platzierung im Repo auffindbar** — und nicht belegt, dass die Submission überhaupt hochgeladen wurde. **(4) Headline-Zahl ist n=1 pro Zelle**, und das Repo dokumentiert selbst ein 4/5-Ergebnis, das bei Verdreifachung auf 6/15 einbrach. ⚠ **Drei Namen im Umlauf:** Projekt = **Activation Forensics**, „Secret Loyalties" = der Hackathon, Repo-Slug `secret-localities-strategies` und lokaler Ordner `secret-loyalities` sind zwei verschiedene Tippfehler. Tragfähigste These: die billigste Spur gewann — $0.26 Weight-Space-Diff schlug den $1.34-Behavioural-Sweep. **Consent-Gate: Di 11.8.** — liegen die Zustimmungen dann nicht vor, rückt **FraudMind** ein (vom 20.8. vorgezogen): solo gebaut, synthetische Daten, kein Consent nötig — der am schnellsten freizugebende Post im Bestand. Agent Multiverse steht dafür nicht mehr zur Verfügung, er hat den 10.8. | 2026-08-06 | — |
| Cognee-Hackathon (Termin) | cognee-2026-08-14 | Event vor Ort | Marty | **2026-08-14** | — | **posted** | — | 🥇 **Stattgefunden und gewonnen: 1. Platz, solo, 600 € aus einem Pool von 1.200 €.** Event: „Give Your Slack a Memory — A Cognee and Qdrant Hack Night", Paul-Lincke-Ufer 39–40 (Hof 4), Kreuzberg. Hosts: Cognee, Qdrant, Ewa Szyszka, Vanja Zivkovic, Sahar Mor (Bond AI). Projekt: **Reaction Dynamics** (`github.com/kaiser-data/reaction-dynamics`). ✅ **Die Mitnahme-Auflage unten wurde erfüllt, und zwar besser als verlangt:** Szene, Ergebnis **mit Zahl** und Limitationen stehen nicht in Notizen, sondern ausgearbeitet im Repo (`docs/LINKEDIN-POST.md`, `docs/LEARNINGS.md`) — deshalb war der Post am 18.8. in Stunden statt Tagen fertig. 🟢 **Consent war diesmal kein Thema:** Solo-Beitrag, keine fremden Namen im Text außer den öffentlich gelisteten Hosts, eigene Grafik statt Eventfoto. Damit entfällt genau die Verzögerung, die den 27.7. vier Tage gekostet hat. ❓ Nachzutragen, falls vorhanden: Foto vom Abend und ein Link auf die Ergebnisliste der Veranstalter. — Ursprüngliche Auflage: 📸 **Was mitzunehmen ist, ist hinterher nicht nachholbar:** eine Szene statt einer Zusammenfassung, das Ergebnis mit Zahl, Teamnamen **mit Zustimmung gleich vor Ort** (beim 27.7. hat der nachgeholte Consent den Post vier Tage gekostet), ein Foto. ⏱ Der Rückblick soll am Wochenende raus — was am Abend nicht notiert ist, steht Samstag nicht im Text | 2026-08-12 | — |
| ~~Cognee-Hackathon — Rückblick (kurz)~~ | cognee-2026-08-14 | Personal LinkedIn | Marty | ~~Sa 2026-08-15 oder So 2026-08-16~~ | — (verstrichen) | **skipped** — aufgegangen im Long-Form „Reaction Dynamics" weiter unten | — | 🔀 **Die eingebaute Verzweigung ist eingetreten, und zwar genau so, wie sie am 12.8. formuliert war:** „Falls doch ein echtes Long-Form-Ergebnis entsteht (gewonnener Track, harte Zahl) — dann nicht am Wochenende." Es wurde **1. Platz, solo, mit 36.779 gemessenen Reaktionen und einem 32,7-Stunden-Befund**. Damit ist der Kurzpost gegenstandslos: er hätte dasselbe Ereignis kleiner erzählt und dem Long-Form das Neue genommen. ⚠️ **Das Wochenendfenster verstrich ungenutzt** (Sa 15./So 16.8.) — kein Schaden, weil der Ersatz stärker ist, aber die Ursache ist dieselbe wie sonst: am Freitagabend wurde nicht entschieden. Der vorgesehene Ausweichtermin **Mo 17.8. 08:00 verstrich ebenfalls**, deshalb jetzt Do 20.8. 📌 Verbleibender Nutzen dieser Zeile: sie belegt, dass die Verzweigung funktioniert hat — die Regel „Entscheidung am Freitagabend, nicht vorher" hat den Slot **offen gehalten**, statt ihn an einen schwächeren Post zu binden. Alte Begründung: ⚠️ **Als Kurzpost geplant, nicht als Long-Form — und das ist die Bedingung, unter der der Termin überhaupt geht.** KW 33 trägt mit Cognee (11.8.), AI Builder (12.8.) und Activation Forensics (13.8.) bereits **drei** Long-Form und steht damit auf der Obergrenze. Ein vierter langer Post in derselben Woche ist genau der Test, der am 6.8. schon einmal beantwortet wurde: **in der Woche mit vier Slots gingen null Posts raus.** Kurzposts zählen nicht gegen das Limit, deshalb passt er. ✅ **Die Form passt ohnehin:** ein Rückblick 24 Stunden nach dem Hackathon ist von Natur aus kurz — Ergebnis, eine Szene, Dank ans Team. Das lange Lernstück kommt später, wenn es eines gibt. 🔗 **Hängt am Cognee-Post vom 11.8.**, der gut gelaufen ist — er hat den Hackathon bereits angekündigt, dieser schließt den Bogen. Als Anschluss an den eigenen Post gehört er in dessen Kommentarspur oder als eigener Kurzpost mit Rückverweis. 🔀 **Falls doch ein echtes Long-Form-Ergebnis entsteht** (gewonnener Track, harte Zahl wie bei Cognost): dann **nicht** am Wochenende, sondern **Mo 17.8. 08:00** — KW 34 hat den Platz, KW 33 nicht. Entscheidung am Freitagabend, nicht vorher. 🔴 **Consent am Abend selbst einholen**, wenn Teamnamen in den Text sollen | 2026-08-12 | — |
| Apart „Digital Minds" Sprint (Termin) | apart-2026-08-14 | Event vor Ort | Marty | **2026-08-14 – 2026-08-16**, Berlin-Hub CIC Berlin | — | **posted** | — | ✅ **Stattgefunden, bestätigt von Marty 2026-08-18.** ❓ **Ergebnis nicht erfasst** — weder Platzierung noch Projekt noch Teamnamen liegen irgendwo im Repo. Damit fehlt genau das Material, auf dem der Rückblick am 18.8. aufsetzen sollte. ⚠️ **Zweiter Termin am selben Wochenende:** Freitagabend lief parallel die Cognee × Qdrant Hack Night (1. Platz). Zwei Events, ein Wochenende, ein gemeinsamer Anfangstag — beim Schreiben nicht vermischen. Ältere Prüfung: ✅ Verifiziert 2026-08-06 (Vortalks Do 13.8., Anmeldung offen, 386 Sign-ups). **Nicht zwei Sprints** — zwei lu.ma-Hub-Seiten für denselben. ⚠️ **CIC Berlin ist derselbe Ort wie das AI-Builders-Meetup am 18.8.** — nicht zweimal dieselbe Adresse feiern. 📸 Gleiche Mitschreib-Regel wie beim Cognee-Hackathon; beim Juli-Sprint hat genau das gefehlt und den Post bis heute aufgehalten | 2026-08-12 | — |
| **AI Builder — Erinnerung** | ai-builder-2026-08-18 | Personal LinkedIn | Marty | **2026-08-17** *(bestätigt von Marty 18.8.: „was sent yesterday")* | ~~2026-08-16 20:00~~ (verstrichen) | **posted** | articles/_archive/ai-builders/2026-08-18/erinnerung/article.md | ✅ **Veröffentlicht am 2026-08-17, bestätigt von Marty am 18.8.** Der Slot galt damit als verstrichen, war es aber nicht — `ready` blieb stehen, weil die Zeile nach dem Posten nicht nachgezogen wurde. **Genau dieselbe Ursache wie bei den vier anderen Status-Abweichungen:** der Frontmatter oder der Kalender wandert, der andere bleibt. ❓ Nachzutragen: **tatsächliche Uhrzeit und `live_url`** — ohne sie ist der Slot-Bericht für den 17.8. nicht prüfbar. 🟢 Wirkung erfüllt: die Erinnerung stand am Vorabend des Events, nicht danach. Ältere Notizen: ✅ **Postfertig 2026-08-17 10:50: 1143/3000, Hook 93/210, 5 Hashtags, keine Links im Body — alle Gates grün.** Kurzpost wie geplant, nicht Long-Form. 🔢 **Anmeldestand statt Programm, wie diese Zeile es seit dem 11.8. vorsah:** heute **65 angemeldet**, am 12.8. waren es 27 — die Zahl ist damit der Anlass des Posts und die einzige darin. Die Ankuendigung hatte die damaligen 27 bewusst weggelassen; 65 traegt. ✅ **Alle Angaben am 17.8. frisch gegen `luma.com/berlin-aug18` geprueft**, nicht aus der Ankuendigung uebernommen: Anmeldung offen, Agenda unveraendert, Ort unveraendert, Host-Liste unveraendert. ⏰ **Slot heute Mittag, nicht morgen frueh** — die Ankuendigung hatte einen „heute Abend"-Post am 18.8. empfohlen, aber der 18.8. 08:30 gehoert dem Apart-Sprint-Rueckblick (Long-Form). Statt eines zweiten Posts am Eventtag: **ein Kommentar unter die Ankuendigung vom 13.8.** („doors open in 3 hours") — kostet keinen Slot, zaehlt gegen kein Limit. 🖼 **Eigenes Bild:** dasselbe Luma-Cover mit eigenem Band, `node scripts/make-event-cover.js articles/_archive/ai-builders/2026-08-18/erinnerung/cover.json` — ein identisches Bild vier Tage nach der Ankuendigung liest sich als Doppelposting. ✍️ **Bandtext auf Martys Ansage vom 17.8. („catchy, don't miss it") vom Sachlichen auf den Zuruf umgestellt:** „Don't miss tomorrow" / „RAG & Agents · Tue 18 Aug 17:30 · CIC Berlin". 📐 Dabei die **harte Breitengrenze des Generators** ausgemessen und im Draft dokumentiert — er bricht nicht um und skaliert nicht herunter, Titel ≈ 20 Zeichen, Meta ≈ 44; vier laengere Fassungen liefen aus der Karte heraus und wurden verworfen. 🚫 Keine Knappheit behauptet („last seats"): Luma zeigt keine Kapazitaet, nur 65 Anmeldungen. 🚫 **Das Gastgeber-Angebot („I'll introduce you to two people") ist am 17.8. zum vierten Mal abgelehnt** — nicht wieder vorschlagen, auch nicht im Rueckblick. 🔗 Erster Kommentar: `https://luma.com/berlin-aug18`. 📌 Zu markieren: die drei Sprecher (Ryan Zheng · Jia-Yin Shiu · Abdul Wahid), die vier Mitgastgeber, Æthos, die AI-Builders-Seite — dieselben wie in der Ankuendigung, und das ist Absicht: Markierungen sind der Reichweitenhebel dieses Posts. ⚠️ **Geht er heute nicht raus, ist er verfallen** — ein Vortags-Post am Eventtag ist falsch, dann bleibt nur der Kommentar. — Vorgeschichte: Kurzpost, kein Long-Form — letzte Anmeldechance, zaehlt nicht gegen die 3/Woche. **Eigener Slug ab 2026-08-11:** vorher zeigte diese Zeile auf dieselbe Datei wie die Ankuendigung, und ein `publishDate` kann nicht zwei Termine tragen — `npm run check` hat es als HIGH gemeldet. Derselbe Fehler wie bei Rede-Ankuendigung/Reflexion, dort schon so geloest. **Nicht mehr `blocked`:** die Angaben stehen seit dem 11.8. (siehe Zeit-Blocker 4), es fehlt nur der Text — geschrieben wird er am 16.8. aus der Ankuendigung heraus, mit Anmeldestand statt Programm | 2026-08-11 | — |
| **Apart-Sprint / Digital Minds — Rückblick** | apart-2026-08-14 | Personal LinkedIn | Marty | Queue (kein Datum — Aufräumen 19.11.) | Text zuerst schreiben | blocked | — | ⏭ 19.11. Aufräumen (Marty): in die Pipeline. Alter Slot: Warteschlange, Cutoff Fr 29.8. · ⛔️ **Verliert am 22.8. sein Datum.** Der Slot Fr 21.8. 12:00–14:00 ist der **dritte** verstrichene, und der Text existiert acht Tage nach dem Sprint noch immer nicht — kein Ordner, kein Ergebnis im Repo. Nach der Regel vom 7.8. bekommt ein Post ohne Text keinen Termin, sondern eine Arbeits-Deadline und eine Position in der Warteschlange. ❓ **Es fehlen unverändert dieselben vier Angaben, und nur Marty hat sie:** was gebaut wurde, was daraus wurde, solo oder Team, eine Szene aus dem Raum. **Acht Tage ohne diese vier Sätze sind die Antwort auf die Prioritätsfrage** — Martys eigene Einordnung vom 19.8. („nicht die höchste Priorität“) hat sich bestätigt. ⏱ **Harter Cutoff Fr 2026-08-29**, danach `skipped`: ein Sprint-Rückblick, der zwei Wochen alt ist, läuft gegen frischeres Material und liest sich als Recap statt als Erkenntnis. — Bisheriger Stand: 🔻 **Nachrangig, entschieden am 20.8.:** der heutige Abend trägt schon zwei Zeilen, die beide Vorrang haben — den Timer für Reaction Dynamics und die Einladung 24.8. vor ihrem Cutoff. Martys eigene Priorisierung vom 19.8. sortiert diesen Post darunter („nicht die höchste Priorität"). **Er geht Freitag mittag raus, wenn die vier fehlenden Angaben heute noch kommen — sonst rückt er auf Di 25.8. 08:30, mit hartem Cutoff Di 25.8. 20:00.** Das ist keine neue Verschiebung, sondern die schon notierte Fallback-Kette; sie wird hier nur zum ersten Mal wahrscheinlich. — Bisheriger Stand: 🟡 **Zweiter Slot verloren, aber bewusst und mit Ansage — Marty am 19.8.: „Digital Minds wäre auch schön die Woche, wenn wir das schaffen, aber nicht die höchste Priorität."** Damit ist die Zeile das, was die Regel vorsieht: **ein Kandidat mit Arbeits-Deadline, kein Termin.** ⚖️ **Warum der Do 20.8. an den AI-Builder-Rückblick geht:** der Sprint ist seit Sonntag durch, der Rückblick auf ein Event von gestern Abend ist frisch — und für ihn liegt Material vor (Fotos, Namen), für Digital Minds bis heute nichts. Termingebundenes schlägt Zeitloses, und ein Text ohne Fakten ist ohnehin kein Kandidat. ⚡ **Neu am 19.8., auf Martys Vorschlag („am Freitag noch etwas, z. B. Digital Minds kleiner Artikel?"): als Kurzpost, nicht als Long-Form — und damit wird er wahrscheinlich statt bedingt.** Ein kurzer Post braucht **eine** Erkenntnis und **eine** Szene statt Ergebnis, Rolle, Teamaufstellung und Bogen; ohne Namen braucht er null fremde Zustimmungen; und er zählt nicht gegen die 3 Long-Form/Woche. **Das ist der Unterschied zwischen einem Post, der Freitag steht, und einem, der zum dritten Mal verschoben wird.** 📅 **Termin: Fr 21.8., 12:00–14:00** (Freitags-Kurzpost, Präzedenzfall THEMIS am 7.8.), `ready_by` Do 20.8. 20:00. Bleibt es doch ein Long-Form, geht er **nicht** am Freitag, sondern Di 25.8. Sonst rückt er auf **Di 25.8. 08:30** — **nicht** auf den Montag: der 24.8. ist der Clubabend, den Marty selbst ausrichtet, und nach der Host-Tag-Regel vom 19.8. steht dort kein Long-Form. ⛔️ **Harter Cutoff Di 25.8. 20:00** — danach `skipped`: ein Sprint-Rückblick, der zehn Tage alt ist, läuft gegen frischeres Material und gegen sich selbst. ❓ **Was fehlt, ist klein und nur von Marty zu bekommen:** was gebaut wurde, was daraus wurde, solo oder Team, und eine Szene aus dem Raum. Ohne diese vier Angaben entsteht kein Text, egal wieviel Zeit im Kalender steht. 📌 Vorgeschichte: 🔴 **Hat den Slot vom 18.8. verloren, weil kein Text existierte, und einen neuen bekommen, weil das Ereignis es wert ist.** ⛔️ **Harter Cutoff Do 20.8. 08:00:** liegt bis dahin kein Ergebnis vor, geht die Zeile auf `skipped` — ein Sprint-Rückblick, der eine Woche alt ist, läuft gegen frischeres Material. Das ist die Regel gegen die unbefristete Verschiebung, hier zum ersten Mal vorab notiert statt hinterher. ❓ **Was fehlt, ist klein und nur von Marty zu bekommen:** was gebaut wurde, was daraus wurde, solo oder Team, und eine Szene aus dem Raum. 📌 Ursprünglicher Befund: 🔴 **Der reservierte Slot war da, der Text nicht.** Der Sprint ist seit Sonntag vorbei, `ready_by` gestern 20:00 ist verstrichen, und es existiert **kein Artikelordner und kein Ergebnis im Repo**. Damit greift die Regel vom 7.8.: **ein Slot gehört einem fertigen Text, nicht einer Absicht.** ⚖️ **Entscheidung heute, nicht morgen — drei Wege:** (a) Marty liefert Ergebnis + eine Szene, der Text entsteht heute und geht vor 17:30 raus; (b) **der Slot geht an Reaction Dynamics**, das einzige fertige Long-Form (2959/3000, Gates grün) — der Digital-Minds-Rückblick rückt auf Do 20.8.; (c) kein Long-Form heute. **Empfehlung: (b)**, weil „ein fertiger Text, der auf einen besseren Slot wartet" im eigenen Plan als teuerster Fehler geführt wird. 📌 Die alte Begründung bleibt gültig und ist keine Ausrede: 🟢 **Der reservierte Slot wird eingelöst — genau wofür er da war.** Er stand seit dem 6.8. bewusst leer, mit der Begründung „was am Wochenende entsteht, ist am 18.8. zwei bis vier Tage alt und damit auf dem Höhepunkt". Das ist jetzt eingetreten. **Die Regel „pro Woche bleibt ein Long-Form-Slot frei" hat zum ersten Mal funktioniert** — kein Post musste dafür weichen. 📅 **Di 18.8. statt Mo 17.8.,** obwohl beide angeboten waren: der Sprint endet erst Sonntag, ein Montags-Post wäre 12 Stunden nach Schluss geschrieben und hätte kein Ergebnis. Der Montag trägt ohnehin schon die AI-Builder-Erinnerung (Kurzpost, kein Konflikt). ⚠️ **Der 18.8. ist ein voller Tag:** morgens dieser Post, abends 17:30–21:00 das AI-Builders-Meetup, das Marty als Host mitverantwortet — und am 19.8. dessen Rückblick. Drei Termine in 36 Stunden, alle mit Vorlauf am Vorabend. Der 17.8. 20:00 ist deshalb kein Formalismus. 🔴 **Fällt der Sprint aus oder entsteht nichts Zeigbares**, rückt der Altbestand nach: erste Wahl **FraudMind** (Arbeits-Deadline steht auf demselben 17.8.), dann Agent Multiverse — falls dessen Kürzung bis dahin passiert ist | 2026-08-12 | — |
| AI Builder (Termin) | ai-builder-2026-08-18 | Event vor Ort | Marty | **2026-08-18 17:30–21:00** | 2026-08-17 20:00 | **posted** (stattgefunden) | — | ✅ **Abend ist durch, bestätigt von Marty 19.8.** Er hat als Host so viel gekostet, dass am 18.8. **kein einziger Post rausging** — der Reaction-Dynamics-Slot ist an diesem Abend gestorben, nicht an einem fehlenden Text. Das ist keine Ausrede, sondern eine Planungszahl: **ein Abend, den Marty selbst ausrichtet, blockiert den ganzen Tag, nicht nur die Abendstunden.** Konsequenz für den 24.8. (Clubabend) und jedes künftige Host-Datum: an so einem Tag steht kein Long-Form im Kalender, und der Vorabend davor trägt zwei Posts statt einem. 📸 **Fotos und Namen liegen vor** (Marty, 19.8.) — damit ist der Rückblick materialgedeckt, siehe Zeile darunter. ✅ **Uhrzeit und Ort bestätigt 2026-08-11** über `luma.com/berlin-aug18`: CIC Berlin, Lohmühlenstraße 65, 12435 Berlin. **Marty ist Host, nicht Gast.** 📸 Fotos und Consent für den Rückblick am 19.8. am Abend selbst einholen — als Host ist das Fragen einfacher, und beim 27.7. hat der nachgeholte Consent den Post vier Tage gekostet | 2026-08-11 | — |
| **AI Builder — Rückblick** | ai-builder-2026-08-18 | Personal LinkedIn | Marty | ✅ **2026-08-19, 17:30** ⚡*Kurzpost* *(Obergrenze 19:00)* | ✅ **erledigt, 13:30** | **posted** | articles/_archive/ai-builders/2026-08-18/recap/article.md | ✅ **Veröffentlicht am 2026-08-19** (Frontmatter `posted`, nachgezogen am 20.8.). ❓ **Nachzutragen: Ist-Zeit und `live_url`** — ohne sie sagt das Fenster-Protokoll für diesen Tag nichts aus. ❓ Ebenfalls offen geblieben: die Repo-URL aus Jia-Yins QR-Code für den ersten Kommentar. — Bisheriger Stand: ✅ **Text steht seit 2026-08-19 13:30, überarbeitet 13:50: 1141/3000, Hook 165/210, 4 Hashtags, 0 Links im Body — alle Gates grün.** 🔴 **Keine Rollenaussage im Post (Marty, 19.8.).** Gestrichen: „First time hosting one of these instead of attending…" und „…for hosting it with me". Grund: Martys Rolle ist im Team gerade nicht eindeutig — in der Präsentation am Abend wurde er als Volunteer geführt, nicht als Mitgastgeber. **Solange das intern offen ist, behauptet der Post öffentlich nichts darüber**; die Dankzeile nennt „the AI Builders crew" statt einzelner Namen und sortiert damit niemanden ein oder aus. Der Rückblick verliert dadurch nichts: er trägt drei Vorträge, keine Zuständigkeiten. Damit ist der Entscheidungspunkt 16:30 gegenstandslos, der Tausch findet nicht statt. **Inhalt aus Martys Notizen vom Abend**, drei Demos mit je einer Mitnahme statt einer wiederholten Agenda: Abdul Wahid (Bifrost-Gateway + RAGAS als Messung statt Vertrauen), Jia-Yin Shiu (**gewonnener Museums-Guide, danach weitergebaut statt liegengelassen** — Golden Dataset als Hebel, Checkliste im öffentlichen Repo, QR auf der Leinwand), Ryan Zheng (Agenten-Team aus Requirements, Engineering, Marketing — „nicht der einzelne Prompt, sondern wie sie sich die Arbeit übergeben"). 🔗 **Drei Links am 19.8. auf 200 geprüft** und in `first-comment.md`: `github.com/maximhq/bifrost`, `docs.ragas.io`, `luma.com/berlin-aug18`. ⚠️ Martys Notiz schrieb „bifrosan" — der Slug **404t**, korrekt ist `bifrost`; im Post steht der geprüfte. 🚫 **Die Benchmark-Zeile aus dem Bifrost-README („50x faster than LiteLLM") steht bewusst NICHT im Post** — fremdes Marketing, nicht selbst gemessen, in einer Minute widerlegbar. Gleiche Entscheidung wie beim Qdrant-Tempo-Claim. ✅ **Szene ist da** (Nachtrag 19.8.): der QR-Code auf der Leinwand — ein Moment statt eines Referats. **1279/3000.** 🔴 **Offen bis 17:30, alles klein:** (1) **Fotos** — Marty liefert, ohne Consent kein Gesicht; (2) **die Repo-URL aus dem QR-Code**, falls gescannt → in `first-comment.md`, vorher auf 200 prüfen (der Post steht auch ohne, er sagt „a public repo" und behauptet damit nichts Falsches); (3) optional **eine Zahl** (tatsächliche Anwesenheit; 65 waren Anmeldungen vom 17.8.). ⚡ **Bleibt ein Kurzpost, kein Long-Form — das ist die Änderung vom 19.8. und der Grund, warum Martys Reihenfolge aufgeht.** Er wollte den Rückblick heute 17:30 und Reaction Dynamics morgen früh. Als Long-Form wären das **zwei lange Fachposts in 14,5 Stunden** gewesen, die tightest Staffelung, die dieser Feed je hatte (der Plan nennt 24,5 h die *Untergrenze*) — und ein Long-Form um 17:30 säße exakt auf der Obergrenze, an einem Tag, an dem der Text noch geschrieben werden muss. **Als Kurzpost fällt beides weg:** eigenes Zeitfenster bis 19:00, zählt nicht gegen die 3 Long-Form/Woche, konkurriert nicht mit dem Post von morgen früh, und er ist in 45 Minuten zu schreiben statt in vier Stunden. 📝 **Vier Zeilen, mehr nicht:** Foto · eine Szene · eine Zahl (wieviele da waren) · Dank an die drei Demos. Kein Fazit, keine Lehre — die kommt in den langen Post, falls Marty ihn will (siehe „Host statt Gast" unten). ⏱ **Entscheidungspunkt heute 16:30:** steht der Text dann nicht, tauschen die beiden Posten automatisch zurück — **Reaction Dynamics geht heute raus, der Rückblick morgen 08:30.** Damit kann dieser Tag nicht wieder leer ausgehen, egal wie er läuft. Der 18.8. ist genau daran gescheitert, dass es keine solche Regel gab. 🟢 **Materialgedeckt: Fotos und Namen liegen vor** (Marty, 19.8.) — damit fällt der Blocker, an dem der Recap 27.7. vier Tage hing. ⛔️ **Der Ordner existiert noch nicht** (`npm run check` meldet HIGH, und das ist so gewollt). ⏸ **Der geplante Long-Form „Host statt Gast, und was das kostet" liegt auf Eis (19.8.).** Er steht und fällt mit genau der Rolle, die im Team gerade strittig ist — in der Präsentation am Abend wurde Marty als Volunteer geführt. **Ein Text, der eine ungeklärte Rolle als Prämisse hat, wird nicht durch gute Formulierung ungefährlich.** Kein Termin, keine Arbeits-Deadline, kein Cutoff: die Bedingung ist keine Zeit, sondern eine Klärung. Ist sie da, ist der Post in einer Stunde geschrieben — das Material liegt vor. Bis dahin gilt die Ankündigung vom 13.8. als das, was öffentlich zur Rolle gesagt ist, und der Rückblick sagt nichts dazu. — Ursprüngliche Idee, unverändert gültig, sobald die Prämisse steht: Marty am 19.8.: „Builder event took my strength — but this could also get an article." **Host statt Gast**, Was es kostet, einen Abend auszurichten, statt ihn zu besuchen — belegt mit dem, was hier im Kalender steht: der 18.8. hat einen fertigen, freigabebereiten Post gekostet. Ein Rückblick, der zugibt, was der Abend gekostet hat, ist ein Lernstück und verfällt nicht; „tolles Event" ist keins. 📋 **Vier Dinge müssen in den Text, sonst ist es eine Zusammenfassung:** (1) **eine Szene** — ein Satz, der jemandem passiert ist; (2) **Namen und Demo-Titel** der drei angekündigten Vorträge (Ryan Zheng · Jia-Yin Shiu · Abdul Wahid) gegen die Ist-Lage geprüft; (3) **eine Zahl** — wieviele da waren, wieviele zum ersten Mal; (4) **ein Foto**. 🔴 **Consent für Fotos und Namen ist die einzige offene Frage:** als Host war Fragen am Abend billig — steht die Zustimmung nicht, geht die Fassung **ohne Namen und ohne Gesichter** raus (Verfahren wie bei Activation Forensics: aus vier fremden Zustimmungen werden null). Das ist kein schlechterer Post, nur ein anderer. ⏱ **Cutoff Do 20.8. 17:30** — geht er heute nicht raus, bleibt genau ein Tag; danach ist der Abend drei Tage her und der Post rutscht hinter frischeres Material. 🔗 Erster Kommentar: `luma.com/berlin-aug18`, vor dem Posten auf 200 prüfen | 2026-08-19 | — |
| **Reaction Dynamics — 1. Platz Cognee × Qdrant** | reaction-dynamics-2026-08-14 | Personal LinkedIn | Marty | 🟢 **NEU: Do 2026-09-03, 08:30–17:30 — von Hand** *(siebter Slot · **harter Cutoff Do 17:30**)* | ✅ **entfällt** — fertig seit 18.8. 12:50 | posted | articles/_archive/hackathons/2026-09-reaction-dynamics/article.md | ✅ Live (Marty bestätigt 19.11.; URL nachtragen). ✍️ **Neu gefasst am 3.9. auf Martys Textfassung — der Post ist nicht mehr derselbe.** Neuer Einstieg (Platzierung + Preisgeld in der ersten Zeile, „ich baue sonst im Team, dieser Abend war kurz, also solo"), das Live-Experiment im Slack des Hackathons als Beleg, Dank an Martin für den Adapter, der die Demo gerettet hat. **Gates neu: 2906/3000, 94 Luft, Hook 178/210, 5 Hashtags.** 🔗 **Erster Kommentar umgestellt:** **Repo statt Live-Demo**, dazu der Event-Link `luma.com/cognee-m078` — beide auf 200 geprüft. Die beiden Netlify-Links (Dashboard, Graph) sind raus. 🚫 **Zwei Zahlen aus Martys Entwurf sind bewusst NICHT übernommen, beide nach der eigenen Regel:** (1) *„Cognee, 79% auf dem BEAM-Benchmark"* — die Zahl stimmt und ist am 3.9. geprüft, aber sie ist **Cognees eigene Messung auf Cognees Blog**, also fremdes Marketing; (2) *„Qdrant's high-speed filtering"* — **das eigene README widerspricht ausdrücklich** („At this corpus size Qdrant is not a performance win"), gemessen 287 ms Embedding + 318 ms Qdrant, beides Netz. Genau diese beiden Streichungen wurden schon beim Bifrost-Claim und beim Qdrant-Tempo-Claim getroffen. **Sollen sie rein, ist es je ein Einzeiler — aber dann gegen die eigene Quelle.** 🖼 **Vier Bilder statt drei, alle am 3.9. aufgearbeitet.** Marty hat fünf weitere Fotos nachgelegt; alle Event-Aufnahmen waren stark unterbelichtet (Mittelhelligkeit **44–74** von 255) und drei lagen quer. Aufgehellt per **Gamma-Lift statt Addition**, damit die Deckenlampe nicht ausbrennt (jetzt 106–108), gedreht, HEIC → JPEG. **Neu im Post: der volle Raum beim Auftakt** — das einzige Bild, das den Satz „the room tested the system" belegt. ⚠️ **Das Briefing-Foto ist nur 497×280** und rendert neben drei 2000-Pixel-Bildern unscharf. Martys Entscheidung „drin lassen" steht, deshalb ist es Bild 4 — **aber entweder kommt das Original in voller Auflösung, oder es sollte raus.** ❓ **Offen, beide nur von Marty:** die **fünf Namen auf dem Siegerfoto** (Alt-Text nennt bis dahin niemanden) und die **drei Profil-URLs**. Neu dazu: **die Schreibweise „Martin"** — Marty hat „Matin" geschrieben, und *Martin* ist Martys eigener Vorname. Ein Dank an sich selbst wäre der peinlichste Fehler, den dieser Post machen kann; **vor dem Posten bestätigen.** 🖼 **Aufgewertet am 2.9., und dafür ist der Mittwoch bewusst geopfert worden** (Marty: „ich will noch anpassen also fotos hinzufügen und tags"). **Drei Bilder statt einem, Reihenfolge Gesicht → Argument → Beleg:** (1) Siegerfoto vom 14.8. 21:51, **Zustimmung liegt vor** (Marty, 2.9.) — deshalb steht es zuerst, ein Gesicht trägt weiter als ein Diagramm; (2) `four-shapes-hero.png`; (3) Briefing-Foto, **drin gelassen** auf Martys Ansage. 🔧 Das Siegerfoto lag nur als **HEIC** vor — LinkedIn nimmt das nicht an. Konvertiert auf JPEG 1500×2000 und **aufrecht gedreht**; `sips` kippt das Bild bei der Konvertierung, und das fällt erst im Composer auf. ❓ **Zwei Angaben fehlen noch, beide nur von Marty:** (a) **die Namen der fünf auf dem Siegerfoto** — bis sie da sind, beschreibt der Alt-Text die Szene und rät nichts; (b) **die Profil-URLs für Qdrant, Ewa Szyszka und Sahar Mor** (Marty liefert; in `people.json` seit 2.9. als Einträge **ohne** Handle angelegt, damit der nächste Post sie nicht neu sucht). **Kein Slug wird geraten** — LinkedIn blockt automatische Abfragen mit HTTP 999. ⚠️ **Dies ist der erste der sieben Slots, der aus einem inhaltlichen Grund verstreicht.** Die sechs davor sind alle mit einem fertigen Text leer geblieben; der 2.9. ist leer geblieben, weil am Post gearbeitet wurde. Das ist ein anderer Befund und darf nicht in dieselbe Zeile geschrieben werden. **Es ist trotzdem der letzte:** Cutoff Do 17:30, danach `skipped`. — Bisheriger Stand: 🟢 **Freigabe erteilt am 2.9. um 15:32 (Marty: „cognee hack ASAP"). Es fehlt nur das Einfügen.** ✅ Am 2.9. neu gemessen, nicht übernommen: **2969/3000, 31 Luft, Hook 145/210, 4 Hashtags, 0 Links im Body** — alle Gates grün; **alle drei Kommentar-Links auf 200 geprüft** (GitHub, Netlify-Dashboard, Graph). ⏱ **Fenster heute bis 17:30.** Wird es nicht eingefügt, geht der Post **nicht** auf einen siebten Slot, sondern auf **Do 3.9. 08:30 mit hartem Cutoff Do 3.9. 17:30** — danach `skipped`. Begründung im Nachtrag 2026-09-02. 🕐 **Der Text ist trotz 19 Tagen nicht verfallen:** er trägt kein Datum in der Eröffnung, und „the days since got it running unattended" wird durch Zeitablauf richtiger, nicht falscher. Das ist der Grund, warum er den sechsten Anlauf überhaupt noch verdient — ein datierter Recap hätte ihn nicht überlebt. ⚠️ **Zweites Bild neu bewertet (2.9.):** `…20260814_175304.jpg` zeigt eine **erkennbare Person** (Gastgeberin beim Briefing), die im Post nicht benannt ist. Eigenes Foto, keine Fremdrechte — aber auch keine Zustimmung. **Wer das nicht will, postet nur das Hero-Diagramm; der Text braucht das Foto nicht.** Alt-Texte für beide Bilder stehen jetzt im Entwurf. ❌ **Widerlegt: die Ersatzregel vom 22.8.** („fertig sein und posten, wenn man am Rechner ist") hat am 25.8. genauso wenig getragen wie der Timer davor. Der Engpass ist nicht der Mechanismus, sondern dass niemandem an dem Tag gesagt war, dass heute dieser Post dran ist. — Bisheriger Stand: 📅 **Fünfter Slot. Kein Vorabend, kein Scheduler, kein Timer** — der Post wird gepostet, wenn Marty am Rechner sitzt. ⚠️ **Der Sa 22.8. war Martys Entscheidung und ist trotzdem nicht eingetreten: der Plan entstand um 20:30, das Fenster 12:00–17:30 war da schon drei Stunden zu.** Nach der eigenen Regel wird über der Obergrenze geschoben, nicht nachgeschoben — Samstag 20:30 ist für einen langen Fachpost der schwächste Zeitpunkt der Woche. **Damit ist Di 25.8. der Slot**, und er ist der erste seit dem 18.8., der weder an einem Host-Abend noch an einem Timer hängt: Marty sitzt dienstags mittags ohnehin am Rechner. 📌 Der Mo 24.8. entfällt als Host-Tag (Clubabend). 🔴 **Der vierte Slot (Fr 21.8. 08:00) ist verfallen wie die zwei davor: der Timer am Vorabend hat nicht stattgefunden.** Damit ist der Text an vier Slots gescheitert, an keinem davon aus eigenem Verschulden. **Der Mechanismus wird deshalb nicht ein fünftes Mal versucht, sondern abgeschafft** — siehe Nachtrag 2026-08-22. ⚖️ **Warum Samstag, obwohl Samstag das schwächste Fenster der Woche ist:** die Alternative ist Di 25.8. — der Mo 24.8. fällt als Host-Tag aus —, also drei weitere Tage, und danach hinge der Post wieder an derselben Stelle. Der eigene Plan führt einen fertigen Text, der auf einen besseren Slot wartet, seit dem 7.8. als teuersten Fehler. **Fünf Anläufe sind Beleg genug, dass die Reichweite hier nicht die knappe Größe ist.** ✅ **Zu tun ist genau eins:** `npm run kit articles/_archive/hackathons/2026-09-reaction-dynamics/article.md -- --copy`, einfügen, posten. Danach `live_url` und Ist-Zeit ins Fenster-Protokoll. — Bisheriger Stand: 📅 **Vierter Slot, auf Martys Ansage vom 20.8.: „couldn't publish today, instead tomorrow at 8:00."** `publishDate` im Frontmatter steht auf 2026-08-21. ⚠️ **Der Text hat seit dem 18.8. nichts mehr gebraucht** — 2969/3000, alle Gates grün, Links auf 200 geprüft. Verloren hat er den 18.8. (Host-Abend), den 20.8. (kein Timer am Vorabend) und dazwischen das Optimum. **Kein einziger dieser drei Slots ist am Text gescheitert.** 🔴 **Damit ist der Befund vom 19.8. widerlegt, und zwar zu seinen Ungunsten:** die Host-Tag-Regel erklärt den 18.8., aber nicht den 20.8. — heute war ein gewöhnlicher Donnerstag. **Was an beiden Tagen fehlte, ist dieselbe Zeile: 20:00, Post in den Scheduler, Timer setzen.** Sie steht seit dem 8.8. im Plan und hat noch nie stattgefunden. ⏰ **Freitag 08:00 ist kein reguläres Fenster** — die Fenstertabelle führt Long-Form auf Mo–Do. Der Präzedenzfall ist THEMIS am Fr 7.8. (12:00–14:00, Sonderfenster). **Entschieden auf Martys Ansage, mit Vermerk statt still:** 08:00 am Freitag statt eines fünften Anlaufs am Montag. Der 24.8. ist ohnehin Host-Tag (Clubabend) und trägt nach eigener Regel kein Long-Form — die Alternative zu morgen wäre Di 25.8., elf Tage nach dem Event. ✅ **Zu tun ist heute genau eins: 20:00 Freigabe + Timer.** Sonst nichts. — Bisheriger Stand: 📅 **Rückt auf morgen früh, auf Martys Ansage: „heute 17:30 AI Builder und morgen 8:00 Cognee."** Das ist vertretbar, aber nur unter einer Bedingung, und die ist der eigentliche Beschluss: **der Rückblick heute geht als Kurzpost raus, nicht als Long-Form.** Sonst stünden zwei lange Fachposts 14,5 Stunden auseinander und würden sich gegenseitig die Aufmerksamkeit nehmen — die Untergrenze im Plan sind 24,5 h. Als Kurzpost ist der Abstand egal: anderes Format, anderes Fenster, andere Aufmerksamkeit. ⚠️ **Das ist der dritte Slot für diesen Text, und der letzte, den er ohne Widerspruch bekommt.** Fertig ist er seit dem 18.8. um 12:50. **Deshalb heute 20:00 in den Scheduler mit Timer auf 08:00** — nicht morgen früh freigeben. Genau diese Stelle hat im August jeden verpassten Morgen-Slot erzeugt. ⏱ **Fällt der Kurzpost heute aus** (Entscheidungspunkt 16:30), tauscht er zurück und geht **heute** raus. — Bisheriger Stand: 🔴 **Der Slot vom 18.8. ist verstrichen, und diesmal nicht am Text: er war um 12:50 fertig, 2969/3000, alle Gates grün, Links auf 200 geprüft — es fehlte nur die Freigabe. Gekostet hat ihn der AI-Builders-Abend**, den Marty als Host mitverantwortet hat (Marty, 19.8.: „Builder event took my strength"). **Das ist der erste verlorene Slot im August, hinter dem kein unfertiger Text steckt** — und damit ein anderer Befund als alle vorherigen: nicht die Schreibarbeit war der Engpass, sondern der Tag. ⏩ **Er bekommt heute den Vorzug vor allem anderen**, ohne Abwägung: er ist der einzige fertige Long-Form im Bestand, und „ein fertiger Text, der auf einen besseren Slot wartet" ist im eigenen Plan als teuerster Fehler geführt. Zweimal denselben Fehler machen wäre keine Abwägung mehr, sondern eine Gewohnheit. ✅ **Zu tun sind heute genau zwei Dinge:** Freigabe, und `npm run kit articles/_archive/hackathons/2026-09-reaction-dynamics/article.md -- --copy`. Sonst nichts. ⏱ **Fenster bis 17:30** — danach nicht mehr nachschieben, sondern auf Do 20.8. 08:30 setzen und den Rückblick tauschen. — Vorgeschichte: ⏩ **Vorgezogen auf den freien Slot vom 18.8.** Der gehörte dem Digital-Minds-Rückblick; dessen Material existiert nicht, dieser Text ist fertig. Damit greift die Regel, die im Plan als teuerster Fehler geführt wird, **zugunsten** des fertigen Textes statt gegen ihn. Digital Minds rückt auf Do 20.8. 🔗 **Erste-Kommentar-Links am 18.8. geprüft: alle drei 200** (GitHub, Netlify-Dashboard, Graph) — die THEMIS-Lehre ist damit abgearbeitet, nicht nur notiert. ♻️ **Überarbeitet 2026-08-18 gegen den neuen Repo-Stand** (Commit `01e9836`, +5.170 Zeilen: Durable-Capture-Daemon, SQLite-Store, Gap-Ledger, 63 Tests). Zwei Änderungen, beide inhaltlich: **(1)** Der Moat-Absatz führt jetzt den stärksten Satz des neuen README — *„a gap in the recording looks exactly like a quiet room"* — und damit das Argument, dass nicht der Absturz das Problem ist, sondern ein Listener, der läuft und nichts empfängt. **(2)** „What I got wrong" tauscht die alte Microsecond-Precision-Beichte gegen die neue und deutlich bessere: der Watchdog erklärte eine gesunde Verbindung alle 90 Sekunden für tot, danach verbuchte die Restart-Logik 90 Sekunden Ausfall als 180 — **„das Ledger hat seinen eigenen Autor zweimal beim Lügen erwischt, in entgegengesetzte Richtungen, und 63 grüne Tests haben keines von beidem gemerkt."** Das ist frischer, konkreter und stützt die These des Posts, statt nur neben ihr zu stehen. ✂️ **Preis dafür: der Dialekt-Absatz (vscode 27% vs. kubernetes 6%) ist raus.** Er ist ein eigener Befund und nach der Repo-Regel „one idea per post" ohnehin ein zweiter Post — **Kandidat für die Warteschlange**, nicht verloren. Neu **2967/3000, 33 Zeichen Luft**, alle Gates weiter grün. 🔄 **Zweite Überarbeitung 18.8. auf Martys Ansage:** die Nacharbeit wird **nicht** als Einschränkung gerahmt, sondern als Stärke. Aus „the part I did not present, because it happened after" wurde der eigene Abschnitt **„FROM PROTOTYPE TO PRODUCTION"** — *„A hack night gets you a demo. The days since got it running unattended."* Damit erzählt der Post nicht mehr einen Hackathon, sondern eine Entwicklungslinie: gewonnen **und** danach zur Produktionsreife gebracht. Die Watchdog-Beichte steht jetzt **innerhalb** dieser Linie („that hardening is where the real bug was") und wirkt dadurch als Beleg für Sorgfalt statt als Fehlereingeständnis. ✂️ Gegenfinanziert durch: KS-Nebensatz („a claim with a failure mode, not a vibe"), eine Halbzeile in „Not a monitor", Dank-Zeile gestrafft. **Dritte Überarbeitung 18.8.:** neuer Abschnitt **„THREE TOOLS, THREE JOBS"** auf Martys Ansage — Slack, Cognee und Qdrant je mit eigener Rolle (Slack = wo der Moment passiert; Cognee = macht aus Befunden ein Gehirn; Qdrant = macht die **Kanten** durchsuchbar). ⚠️ **Bewusst NICHT „Qdrant sucht superschnell"**, obwohl so angesagt: das **eigene README widerspricht** — *„At this corpus size Qdrant is not a performance win, and claiming otherwise would be borrowing someone else's benchmark"*, gemessen 287 ms Embedding + 318 ms Qdrant, beides Netz, nichts davon Rechenzeit. Ein Tempo-Claim wäre der **einzige Satz im Post, den ein Qdrant-Engineer in einer Minute widerlegen kann**, und der Post lebt davon, nicht zu überziehen. Stattdessen die Fähigkeit, die tatsächlich belegt ist: `embed_triplets` bettet die Beziehung ein, nicht die Endpunkte — *„no message contains the word disagree. The edge does."* Soll doch Tempo rein, ist es ein Einzeiler, aber gegen die eigene Quelle. ✂️ Bezahlt aus: Dialekt-Absatz (schon vorher raus), „a claim with a failure mode", die 🕐-Zeile, „What I got wrong" als eigener Abschnitt (jetzt eine Zeile im Zahlen-Block), Watchdog-Story auf einen Satz verdichtet. **2969/3000, 31 Zeichen Luft.** 🔜 **Offen: Netlify-Site-Build kommt von Marty** — gehört in `first-comment.md` und ersetzt oder ergänzt dort den bisherigen Dashboard-Link. Vor dem Posten auf 200 prüfen. ⚠️ **Der Post ist jetzt dicht an der Obergrenze dessen, was ein Beitrag tragen kann** (7 Abschnitte). Weitere Wünsche gehen sinnvoll in den zweiten Post, nicht in diesen. Alter Stand: **2972/3000, 28 Zeichen Luft.** ⚠️ **0-Luft-Zwischenstand vermieden** — der Text lag kurz exakt auf 3000/3000; das ist zwar ein grünes Gate, aber ohne jeden Puffer für den Composer. — Ursprünglich: ✅ **Text stand 2026-08-18: 2959/3000, 41 Zeichen Luft, Hook 145/210, 4 Hashtags, 0 Links im Body — alle Gates grün.** Es fehlt ausschließlich Martys Freigabe. 📄 **Quelle war kein leeres Blatt:** das Repo führt `docs/LINKEDIN-POST.md` mit einem fertigen Draft A und einer Modulbibliothek (7 Hooks, 7 Storys, geprüfte Zahlen, Limitationen, Closings). Gewählt: Hook H1 („wer war zuerst"), Closing C1, eine Limitation. 🥇 **1. Platz, 600 € aus einem Pool von 1.200 €** (Luma nennt **Euro**; Martys Ansage sagte „Dollar" — offen, aber folgenlos: der Betrag steht **bewusst nicht im Post**, nur „First place". Soll er rein, ist es eine Einzeiler-Änderung). ⚖️ **Nimmt den offenen Do-20.8.-Slot** gegen FraudMind und Agent Multiverse — beide `blocked` **ohne Text**, dieser hat einen fertigen. Das ist genau die Regel vom 7.8.: ein Post mit Text bekommt einen Termin, ein Post ohne bekommt eine Arbeits-Deadline. Damit trägt KW 34 **3/3 Long-Form** — an der Grenze, nicht darüber. 🖼 Bild `images/four-shapes-hero.png`, aus dem eigenen Repo — **keine Rechtefrage**, anders als bei den Flextag-Fotos. Alt-Text steht im Entwurf. 🔗 Erster Kommentar (`first-comment.md`): GitHub, Netlify-Dashboard, Graph — alle drei **noch nicht auf 200 geprüft**, vor dem Posten nachholen (THEMIS-Lehre). 👥 Dank im Text an Cognee, Qdrant, Ewa Szyszka, Vanja Zivkovic, Sahar Mor — **@-Mentions erst im Composer setzen**, sonst matcht die Autovervollständigung nicht. ⚠️ **Nicht mit dem Cognost-Post vom 11.8. verwechseln:** anderes Event, anderes Projekt. Der 11.8. war Cognees Cloud-Hackathon (Team, Top 7), dies ist die Hack Night mit Qdrant am 14.8. (**solo**, 1. Platz). Zwei Cognee-Posts in neun Tagen — der Text nennt das Event beim vollen Namen, damit der Feed sie unterscheidet. 📚 **Restmaterial trägt 4–5 weitere Posts** (Leak-Story, invertierte Graph-Antwort, Sampling-Falle, „System verweigert die Antwort") — bewusst **nicht** gemerged, auf Anraten der Repo-Notiz „one idea per post". Kandidaten für die Warteschlange, kein Slot vergeben | 2026-08-18 | — |
| Stripe × Supabase Hack: 2. Platz („Your Regulars Sell Best“) | stripe-supabase-2026-10 | Personal LinkedIn | Marty | **Okt/Nov 2026, Datum unbekannt** | — | posted | articles/hackathons/2026-10-24-stripe-supabase/article/article.md | ✅ Live (Marty bestätigt 19.11.; Datum + URL nachtragen). Nachgetragen beim Aufräumen 19.11. | 2026-11-19 | — |
| Almedia / FraudMind | fraudmind-hackathon-2026-07-18 | Personal LinkedIn | Marty | **offen — Warteschlange, Platz 1** *(Cutoff 1.9.)* | Text zuerst schreiben | blocked | ⛔️ **fehlt** — `articles/fraudmind-hackathon/` existiert nicht | 📌 **Stand 22.8.: rückt auf Platz eins der Warteschlange.** Digital Minds hat sein Datum verloren und liegt jetzt hinter ihm — FraudMind hat den billigeren Blocker: reine Schreibarbeit, kein Consent, keine fremde Freigabe, und die harte Zahl liegt vor (33 Check-IDs im Code). Digital Minds braucht vier Angaben, die seit acht Tagen nicht kommen. ⚠️ **Die `source_article`-Angabe in dieser Zeile war falsch** — sie zeigte auf eine Datei, die nie existiert hat, und hat die Zeile vollständiger aussehen lassen als sie ist. Korrigiert am 22.8. 📅 **Nächste realistische Slots: Di 25.8. 12:00–17:30 oder Do 27.8.** (dort liegt der reservierte Frisch-Slot; er weicht nur, wenn nichts Frisches da ist). **Cutoff 1.9. unverändert.** — Bisheriger Stand: 📌 **Stand 19.8.: rutscht in der Warteschlange auf Platz zwei hinter Digital Minds.** Der Do 20.8. gehört dem AI-Builder-Rückblick, der Fr 21.8. steht bedingt für Digital Minds — der nächste Slot, den FraudMind realistisch nehmen kann, ist **Di 25.8. oder Do 27.8.** (der Mo 24.8. fällt als Host-Tag aus) (dort liegt der reservierte Frisch-Slot). Er bleibt der Post mit dem billigsten Blocker im Bestand — reine Schreibarbeit, kein Consent, niemand muss antworten. **Cutoff 1.9. unverändert.** — Vorgeschichte: 🔴 **Verliert den festen 20.8.: der Text existiert nicht** (Ordner nicht angelegt) (am 12.8. festgestellt, gleiche Ursache wie bei Activation Forensics — `blocked`-Zeilen werden von `npm run check` nicht auf die Datei geprüft). Nach der Regel vom 7.8. bekommt ein Post ohne Text keinen Termin, sondern eine Arbeits-Deadline. ⚖️ **Er steht in der Warteschlange trotzdem weit oben** — und nach Cognee eher weiter oben als vorher: solo gebaut, synthetische Daten, **kein Consent nötig**, und er hat die harte, belegbare Zahl, die bei Cognee getragen hat (33 Check-IDs im Code). Der Blocker ist reine Schreibarbeit und liegt vollständig bei Marty. 📅 **Arbeits-Deadline Mo 17.8. 20:00** — dann entscheidet der Vorabend über den reservierten Slot am 18.8. zwischen frischem Wochenendmaterial, Agent Multiverse (falls gekürzt) und diesem Post. — Vorgeschichte: **Zuerst weichender Posten in KW 34** — zeitlos, und die Woche trägt zwei termingebundene (AI-Builder-Rückblick, ggf. frisches Material). Recherche 2026-08-06 gegen das Repo: **solo, synthetische Veranstalterdaten, fiktive Firmennamen → kein Consent nötig, keine Vertraulichkeit.** Damit der am einfachsten freizugebende Post im Bestand. ⚠ Vor dem Schreiben: **`build/LINKEDIN_ARTICLE.md` im Hackathon-Repo enthält schon einen Entwurf**. Zu korrigieren: „22 Prüffamilien" → **33 Check-IDs im Code**; Netlify-Demo ist ein **statischer Replay**, keine Live-Pipeline; **kein Hackathon-Gewinn belegbar**; „blind abgefragt" widerspricht dem eigenen Report (spätere Queries kontaminiert). **Cutoff 17.8., sonst → 1.9.** | 2026-08-06 | — |
| ~~Einladung 24.8.~~ | brm-2026-08-24 | BRM Page | Marty | ~~19.8. · 20.8. · Fr 21.8. 12:00~~ — **alle drei verstrichen** | — | **skipped** ⛔️ | — *(Ordner nie angelegt)* | ⛔️ **Gestrichen am 2026-08-22, Entscheidung von Marty.** Drei Slots verloren, harter Cutoff Fr 21.8. 19:00 verstrichen, Ordner seit dem 3.8. leer, Startzeit und Thema nie geliefert. **Nach der Drei-mal-Regel ist das eine Aussage über die Priorität, keine Pechsträhne** — und die Begründung für den Cutoff steht seit dem 10.8. in dieser Datei: eine Einladung, die am Wochenende vor einem Montagstermin rausgeht, bringt keine Anmeldungen mehr. 🟢 **Ersatzlos ist sie trotzdem nicht:** die **Erinnerung im WhatsApp-Kanal (So 23.8. 18:00)** trägt Datum, Uhrzeit und Ort — und erreicht genau die Leute, die tatsächlich kommen. Dorthin geht die Kraft. ⚠️ **Die Lehre gehört nicht in die nächste Einladung, sondern in die übernächste:** der Blocker hieß acht Tage lang „Startzeit und Thema fehlen“ — beides zwei Sätze, beides nur von einer Person zu bekommen. Ein Eintrag mit einem solchen Blocker, der drei Slots überlebt, hat kein Terminproblem. **Konsequenz für den 14.9.: die Einladung wird geschrieben, sobald der Termin steht — mit Platzhalter für das Thema, nicht mit Warten darauf.** — Bisheriger Stand: 🔴 **Zweiter verstrichener Slot, und morgen ist der letzte.** Danach entfällt die Einladung ersatzlos — nicht aus Prinzip, sondern weil eine Einladung am Wochenende vor einem Montagstermin keine Anmeldungen mehr bringt (Beleg: 10.8., dieselbe Datei). ❓ **Es fehlen weiterhin genau zwei Angaben von Marty: Startzeit und Thema/Agenda.** Beides in zwei Sätzen zu beantworten, und ohne beides entsteht kein Text — der Ordner ist seit dem 3.8. leer. **Kommen sie heute nicht, ist die Zeile morgen `skipped`, und das ist dann eine Entscheidung, kein Auslaufen.** — Bisheriger Stand: ⛔️ **Der Ordner existiert nicht** (`npm run check`: HIGH) — die Zeile las sich seit dem 3.8. so, als fehlten nur Startzeit und Agenda; tatsächlich fehlt der Text vollständig. Gleiche Ursache wie bei Activation Forensics und FraudMind. 📄 **Vorlage steht:** `articles/_archive/brm/2026-08-10/linkedin/article.md` — Aufbau einmal durchgedacht, 2189/3000, ohne Namen und damit consentfrei. ✅ **Der Ort ist keine offene Frage mehr:** X-Group, Düsseldorfer Straße 76, 10719 Berlin, fest ab dem 24.8. ❓ **Offen bleiben nur Startzeit und Thema/Agenda des Abends** — beides von Marty, beides in zwei Sätzen zu beantworten. ⏱ **Harter Cutoff Fr 21.8. 19:00.** Der Grund steht in dieser Datei schon einmal, beim 10.8.: eine Einladung, die am Wochenende vor einem Montagstermin rausgeht, bringt keine Anmeldungen mehr. Ist sie bis Freitagabend nicht draußen, entfällt sie ersatzlos — **die Sonntagsnachricht im WhatsApp-Kanal (23.8. 18:00) trägt Erinnerung und Ort ohnehin**, und ein Kanal, der nichts Neues zu sagen hat, postet besser nicht. 🟢 **Kein Konflikt mit dem Personal-Feed:** eigene Kapazität, eigenes Publikum — die BRM-Page hat keine Wochenquote | 2026-08-19 | — |
| **Erinnerung 24.8.** | brm-2026-08-24 | **WhatsApp-Kanal (Community)** | Marty | **So 2026-08-23 18:00** *(Obergrenze 21:00)* | **heute, Sa 22.8.** | skipped | articles/_archive/brm/2026-08-24/whatsapp/article.md | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. 🔺 **Ab 22.8. der wichtigste offene Posten für den Clubabend** — die Einladung auf der Page ist gestrichen, damit ist dies die einzige Nachricht, die den 24.8. noch bewirbt. ✅ **Text am 22.8. geschrieben** (`articles/_archive/brm/2026-08-24/whatsapp/`), nach der Vorlage vom 10.8. 🔑 **Der Blocker war acht Tage lang keiner.** Die Zeile las sich als „braucht die Startzeit von Marty" — die steht seit dem **2026-08-03** in derselben Datei, Zeit-Blocker 1: **19:00, Einlass 18:45, gültig für alle BRM-Occurrences.** Der Ort steht seit dem 8.8. fest. Es fehlte nichts; die Angabe stand nur an der falschen Zeile. **Das ist exakt der Fehlertyp, der am 11.8. beim AI-Builder-Event notiert wurde: ein Blocker, der wie Arbeit aussieht und keine ist.** 📍 **Der Text stellt den neuen Ort nach vorn** — der 24.8. ist der erste Abend in der X-Group, und das ist die eine Angabe, deren Nichtwissen jemanden vor der falschen Tür stehen lässt. ❓ **Das Thema des Abends fehlt weiter und wird bewusst nicht abgewartet:** eine Erinnerung braucht Datum, Uhrzeit, Ort. 🔴 **Einziger offener Punkt: die `live_url` des BRM-Page-Rückblicks vom 11.8.** — dieselbe Lücke wie am 10.8. Ohne sie die zwei Rückblick-Zeilen streichen. ⏱ **Harter Cutoff So 23.8. 21:00** — danach ist die Nachricht wertlos, weil sie am Montag niemanden mehr umplanen lässt. **Trägt den Ort mit: X-Group, fest.** Ab dem 24.8. ist der Ort keine eigene Nachricht mehr wert, sondern eine Zeile in dieser (siehe unten). Gleiche Bündelung wie am 9.8.: was es zu berichten gibt, reist in derselben Nachricht mit | 2026-08-08 | — |
| **Agenda 24.8.** | brm-2026-08-24 | WhatsApp-Gruppe (BRM Mitglieder) | Marty | **Mo 2026-08-24 vormittags** *(Obergrenze 16:00)* | So 23.8. | skipped | articles/_archive/brm/2026-08-24/whatsapp-gruppe/article.md | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. ✅ **Text am 22.8. geschrieben** (`articles/_archive/brm/2026-08-24/whatsapp-gruppe/`) — offen ist nur das **Agenda-PDF von Marty**, Verfahren wie am 10.8. 🆕 **Zeile neu aufgenommen am 22.8. — sie fehlte.** Der Clubabend am 10.8. hatte eine Agenda in der Mitgliedergruppe (Rollen und Ablauf), der 24.8. bisher nicht; im Wochenüberblick stand für KW 35 nur der Consent-Zettel. Das ist kein neuer Posten, sondern ein vergessener. 📄 **Vorlage steht:** `articles/_archive/brm/2026-08-10/whatsapp/article.md` — wiederverwenden, nicht neu schreiben. ⏱ **Obergrenze 16:00**, wie am 10.8. entschieden: wer seine Rolle erst nach Feierabend erfährt, erfährt sie zu spät. Am 10.8. ging sie ~17:00 raus, also darüber — **bewusste Ausnahme damals, kein Präzedenzfall.** 🟢 Eigene Kapazität, kollidiert mit nichts | 2026-08-22 | — |
| ~~Ortsentscheidung 24.8.~~ | brm-2026-08-24 | Meetup → WhatsApp | Marty | ~~2026-08-24 14:00~~ | — | **skipped** — es gibt nichts mehr zu entscheiden | — | **Entfällt dauerhaft ab 2026-08-24** (Marty, 8.8.): *„ab 24.08 sind wir wieder ständig in der X-Group, da es zu früh dunkel wird."* Der Ort ist damit kein wetterabhängiger Tagesentscheid mehr, sondern eine feste Angabe — sie gehört in die Meetup-Occurrence und in die Sonntags-Erinnerung, nicht in eine eigene Nachricht am Abend selbst | 2026-08-08 | — |
| **Consent-Verfahren einführen** | brm-infrastruktur | BRM (Zettel · Link · Homepage) | Marty | **2026-08-24 19:00** *(Clubabend)* | **2026-08-23 20:00** | skipped | — | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. 🔑 **Kein Post, sondern das, was Posts künftig entblockt.** Drei Teile, alle vor dem Clubabend am 24.8. fertig: **(1) Zettel** — Name, Foto ja/nein, LinkedIn ja/nein, Unterschrift; zu Beginn des Abends verteilt. **(2) Online-Link** als zweiter Weg für alle, die den Zettel nicht ausfüllen; geht mit der Agenda in die Mitgliedergruppe. **(3) Vermerk auf der BRM-Homepage** — Hinweis, dass Clubabende fotografiert und Rückblicke veröffentlicht werden, mit Widerspruchsmöglichkeit. ⚖️ **Der Vermerk trägt die anderen beiden:** er macht aus einer Einzelabfrage eine Hausregel und gibt Widerspruch eine Adresse. Ohne ihn bleiben Zettel und Link eine Sammlung von Einzelfällen — genau das, was im August zwei Posts je vier Tage gekostet und einen ganz gekippt hat. 📌 Entscheidung Martys vom 12.8., zusammen mit dem bewusst riskierten Consent beim Recap 10.8. ⚠️ **Deckt keine Dritten ab** — Hackathon-Teams und fremde Fotoquellen (Flextag / Felix Ritz) bleiben Einzelfall, die Hausregel eines Clubs greift für sie nicht. 🔴 Ist der Vermerk am 23.8. nicht online, gilt für den Recap 24.8. wieder der Einzelfall — dann Freigaben am Abend selbst einholen, nicht danach | 2026-08-12 | — |
| Recap 24.8. | brm-2026-08-24 | BRM Page | Marty | **Di 2026-08-25 12:00** *(Obergrenze 19:00 · Cutoff Mi 26.8. 19:00)* | Mo 24.8. abends, direkt nach dem Clubabend | skipped | articles/_archive/brm/2026-08-24/recap/article.md | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. ⚠️ **Pfad korrigiert am 22.8.:** die Zeile zeigte auf `brm-2026-08-24-linkedin`, denselben Ordner wie die (jetzt gestrichene) Einladung — zwei verschiedene Posts auf einer Datei. Recap bekommt einen eigenen Ordner, wie am 10.8. (`brm-2026-08-10-recap`). ⏱ **Harter Cutoff Mi 26.8. 19:00** — ein Clubabend-Recap, das erst am Donnerstag kommt, ist Protokoll statt Bericht. Nur mit echter Szene oder Foto. 📄 **Vorlage steht:** `articles/_archive/brm/2026-08-10/recap/article.md` — Aufbau, Auszeichnungskarte und Collage sind einmal durchgedacht. ❓ **Aus dem 10.8. offen und hier zu klären:** Redner:in 3 fehlte, die Nummerierung sprang von 2 auf 4 — beim Mitschreiben diesmal durchnummerieren. 🔑 **Consent kommt diesmal vom Abend selbst** (Zettel + Link, Zeile darüber), nicht nachgeholt | 2026-08-12 | — |
| Agent Multiverse (ClickHouse × Trigger.dev) | clickhouse-trigger-hackathon | Personal LinkedIn | Marty | ~~offen — Warteschlange~~ | — | **skipped** — *Widerspruch genügt, dann kommt er zurück* | articles/hackathons/_ideas/clickhouse-trigger/article.md | ⛔️ **Zurückgezogen am 2026-08-19 auf Martys Ansage („skip agent multiverse") — sieben Stunden vor dem eigenen Cutoff, und das ist die bessere Version davon.** Ein Cutoff, der abläuft, ist eine Nichtentscheidung; hier ist es eine Entscheidung. **Die Zahlen dahinter:** vier Verschiebungen (13.8. → 25.8. → 10.8. → ohne Datum), 13 Tage unverändert bei **4028/3000**, und der billigste Blocker im ganzen Bestand — 1.028 Zeichen kürzen, kein Consent, keine fremde Freigabe, niemand muss antworten. **Wer den billigsten Blocker zwei Wochen liegen lässt, will den Post nicht schreiben** — das ist eine Aussage über die Priorität, keine Pechsträhne, und sie steht seit dem 10.8. genau so in dieser Datei. ✅ **Der Text bleibt liegen** (`articles/hackathons/_ideas/clickhouse-trigger/`), er ist nicht gelöscht: kommt der Anlass wieder — ein ClickHouse- oder Trigger.dev-Event, eine Fortsetzung des Projekts —, kommt er mit Termin zurück. Aber erst **nach** der Kürzung, nicht davor. ↩️ Vorgeschichte: — Vorgeschichte: 🔴 **Slot Mo 10.8. 08:00 ungenutzt verstrichen — dritte Verschiebung (13.8. → 25.8. → 10.8. → ohne Datum).** Die angekündigte Bedingung ist eingetreten: bis So 20:00 war nicht gekürzt, also verfällt der Montag. Der Text steht am 10.8. unverändert bei **4028/3000**. Damit kein Datum mehr. ⚖️ **Das ist eine Aussage über die Priorität, keine Pechsträhne:** der Blocker ist der billigste im Bestand — 1.028 Zeichen kürzen, kein Consent, keine fremde Freigabe, niemand muss antworten — und er ist vier Tage liegen geblieben. **Cutoff neu gesetzt am 12.8., weil sein Zielslot weg ist:** der 18.8. gehört seit Martys Ansage dem Apart-Rückblick — frisches Material schlägt Altbestand, das war die ganze Begründung, den Slot freizuhalten. Bleibt **Do 20.8. 08:30**, der Tag, den FraudMind geräumt hat. **Harter Cutoff Mi 19.8. 20:00**, und dort steht er nicht allein: am Vorabend nimmt der oberste *fertige* Post den Donnerstag, und das kann auch FraudMind sein. ⚖️ **Nach dem Cognee-Befund steht FraudMind sogar vor ihm** — harte, belegbare Zahl (33 Check-IDs) gegen einen Text, der seine eigene Längengrenze um ein Viertel reißt. Agent Multiverse gewinnt den Slot nur, wenn er zuerst fertig ist. **Ist er am 19.8. 20:00 immer noch über 3000, wird er `skipped`** — das wäre die fünfte Verschiebung, und vier davon sind an derselben Kürzung gescheitert, die niemand außer Marty braucht. Stand 12.8. unverändert **4028/3000**, in sechs Tagen keine Zeile gekürzt. — Vorgeschichte: ⚠️ **Behielt den Montag nur, wenn bis So 20:00 gekürzt ist — sonst geht der Slot an den nächstfertigen Post.** Vorgezogen 2026-08-06 auf Martys Wunsch — belegt den neuen Montags-Slot, statt zwei termingebundene Posts in KW 33 zu verdrängen. Montag liegt **vor** Cognee-Hackathon und Apart-Sprint, konkurriert also auch nicht mit frischem Material. 🔴 **Blocker gemessen 2026-08-06: Export 4028/3000 — 1.028 Zeichen zu viel, also gut ein Viertel des Textes.** Das ist kein Feinschliff, das ist eine Kürzungsrunde. ⚠️ **Frontmatter stand fälschlich auf `ready`** — ein Post, der seine Gates reißt, ist nicht `ready`; jetzt von `npm run check` erfasst. Ebenfalls offen: Zeitmarker entschärfen, `publishDate` ist leer. Hook trägt bereits (93/210), Bild vorhanden | 2026-08-06 | — |
| **Frisches Material — reserviert** | kapazitaet-frisch | Personal LinkedIn | Marty | **Do 2026-08-27, 12:00–17:30** *(Fenster statt Minute, ab 22.8.)* | Mi 26.8. — Text fertig, kein Timer | skipped | — | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. 🟢 **Bewusst leer gehaltener Slot** für Events aus KW 34/35. Gleiche Regel wie am 18.8.: bleibt bis Mittwoch nichts Frisches übrig, rückt der Altbestand nach — **erste Wahl FraudMind** (Warteschlange Platz 1), danach Digital Minds, falls dessen vier Angaben bis dahin da sind. ⏰ **Zeitform geändert am 22.8.:** aus `08:30` wird ein Fenster, weil die feste Minute die Form für die Vorabend-Planung war und die abgeschafft ist | 2026-08-06 | — |

## Kalender September 2026

_Ab 14.9. im Pangea-Haus (Trautenaustraße 5). Clubname neutral, X-Group nicht nennen. Keine Fotos mit erkennbaren Personen bis zur Freigabe am 28.9. Details: `handoffs/_archive/HANDOFF-brm-pangea.md`._

| story | group | channel | owner | target_datetime | ready_by | status | source_article | blocker | last_verified | live_url |
|---|---|---|---|---|---|---|---|---|---|---|
| Meetup-Event 28.9. (neue Gruppe) | brm-2026-09-28 | Meetup | Marty | **Fr 2026-09-25, sofort** | 2026-09-25 | **posted** | articles/_archive/brm/2026-09-28/meetup/article.md | ✅ **Online seit 25.9., bestätigt von Marty.** Text fertig, Kopierbogen Karte 1. 📸 **Titelbild ohne Personen** (`brm-meetup-cover-text.jpg`), Saalfoto gesperrt bis Foto-Freigabe. Ende 21:30 laut Agenda. Clubname neutral. Gruppe: https://www.meetup.com/neue-berliner-rhetorikmeister/ | 2026-09-25 | https://www.meetup.com/neue-berliner-rhetorikmeister/events/316708372/ |
| Rückblick 14.9. + Einladung 28.9. | brm-2026-09-14 | BRM Page | Marty | **Sa 2026-09-26, 10:00–14:00** *(Cutoff So 27.9. 20:00)* | 2026-09-25 | skipped | articles/_archive/brm/2026-09-14/recap/article.md | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. Gates grün, 2340/3000. 📸 **Bild ohne Personen** (`brm-text-linkedin.jpg`), Collage/Siegerfoto gesperrt, Bildunterschrift auskommentiert. ❓ Namen gegen Consent-Zettel vom 24.8. prüfen (Shuying Lu, Jann-Ole, Julia). ❓ Piringer/Pieringer. ❓ erste Zeile („Wunder“-Titel?). Nach So 20:00 ist die Einladung wertlos | 2026-09-25 | ❓ fehlt |
| Rückblick kurz + Einladung 28.9. | brm-2026-09-14 | WhatsApp-Kanal (Community) | Marty | **Sa 2026-09-26, 18:00** *(Obergrenze So 27.9. 21:00)* | 2026-09-25 | skipped | articles/_archive/brm/2026-09-14/recap-whatsapp/article.md | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. 894/900. 📸 mit `brm-text-whatsapp.jpg` statt Collage | 2026-09-25 | — |
| Programm 28.9. + offene Rollen | brm-2026-09-28 | WhatsApp-Gruppe (Mitglieder) | Marty | **Sa 2026-09-26** *(Nachtrag Mo vormittags)* | 2026-09-25 | skipped | articles/_archive/brm/2026-09-28/whatsapp-gruppe/article.md | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. Vorgezogen, weil 7 Rollen offen sind (4 Bewerter, Zeit, Äh, Sprachstil). Vor dem Senden im Agenda-Tool prüfen, was besetzt ist | 2026-09-25 | — |
| Foto-Freigabe einführen (Zettel + Ansage) | brm-2026-09-28 | Clubabend + Mitgliedergruppe | Marty | **Mo 2026-09-28 19:10** *(Organisatorisches, Max)* | So 27.9. drucken | skipped | articles/_archive/brm/2026-09-28/consent/article.md | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. 🔑 Entblockt alle gesperrten Fotos (Cover, Collagen 14.9.). Zettel `consent-zettel.html`. Person im Rollstuhl persönlich fragen (Art. 9 DSGVO) | 2026-09-25 | — |

## Kalender Oktober 2026

> **9.12. 02:00 — Umbau + Optimierung (Marty: „seit Montag nichts gepostet“, „optimize“).** Live seit So nur Medium AI Slop — und den will Marty überarbeiten („selbst Slop“), deshalb **AI-Slop-Teaser blocked** bis zum Rework (So 13.12. 14–16 Uhr, Cutoff Teaser Fr 18.12.). **Wochenplan:** **Mi** ~~13:30~~ 17:30 Agenten & Preise (Feed) · 22:00 Reddit r/ClaudeAI. **Do** 08:30 🆕 XDESIGN-Artikel · 13:30 frei · 22:00 Reddit r/mcp. **Fr** 08:25/08:30 Dream Orchestra Artikel + Feed (Foto Leon + Martin) · 13:30 Sayproof · ~23:00 Medium mloda. **Sa** 15:00 Show HN · 22:00 Discord. **So** 12:00 Medium Agenten & Preise · 14–16 AI-Slop-Rework · 18:00 WA BRM. **Nachtblöcke (22:00–01:30, Schluss 01:30):** Mi = r/ClaudeAI posten · XDESIGN mit Teamnamen reviewen + für Do 08:30 einplanen · 1 neuer Text (Mia, Mo 14.12.). Do = r/mcp · Dream Artikel + Feed reviewen + für Fr einplanen · Sayproof falls Tags · 1 neuer Text (force-push, Di 15.12.). Fr = mloda kürzen + auf Medium · Show HN + Discord reviewen. Sa = nur HN-Kommentare + Discord. So = Rework + Mo–Mi im LinkedIn-Scheduler vorplanen (der plant Wochen voraus). **Ausweichregel:** schafft eine Nacht nur einen Post, nimmt er 08:30, und 13:30 bleibt leer, ohne Nachholen. **Engpass ist Schreiben, nicht Slots:** KW 51 braucht 7 neue Texte, realistisch sind 5–6 → was zwei Nächte vor dem Slot keinen Text hat, geht in die Queue. **Von Marty:** ✅ alles geklärt 9.12. (XDESIGN-Team = Filip + Marty, Leon = Noel, Sayproof-Tags = @-Mentions im Composer).

> **6.12. ~17:00 — 2-Wochen-Plan 7.–20.12. (Marty: 2–3 Posts/Tag, „eine Frage der Vorbereitung“).** Werktags 2 Feed-Posts (08:30 + 13:30, Scheduler), der 3. Posten läuft auf einem anderen Kanal (Medium, Reddit, HN, WhatsApp). **Pipeline: Text 2 Nächte vorher, Review + Scheduler in der Nacht davor.** Pro Nacht höchstens 2 neue Texte (~14 in 14 Nächten). Fertiges zuerst: Sayproof → Di 8.12. 13:30 (statt des ungeschriebenen GLiNER2 → Do 10.12.). Reddit/Discord 22:00 statt 20–21 Uhr. Show HN Sa 12.12., Kitsune-LinkedIn-Artikel danach Mo 14.12. Hackathon-Learnings → Jahresend-Post Fr 18.12. S&S-Ökosystem blocked bis Arbeitgeber-OK. **Von Marty gebraucht:** Sayproof-Tags (Mo) · 5 Antworten Job-Post (Di) · Okada-Satz (Sa) · Arbeitgeber-OK Ökosystem (Mo 14.) · Hackathon-Liste (Mi 16.) · nächster BRM-Termin.

> **6.12. 16:15 — Sa/So nichts gepostet (Marty). Neu: 2–3 Posts/Tag, und das ist eine Frage der Vorbereitung.** Regel ab jetzt: Werktags geht nichts live in der S&S-Arbeitszeit — **jeder Post liegt am Vorabend im Nachtblock (22:00–01:30) reviewt im Scheduler**; was bis 01:30 nicht drin ist, rutscht. Umplanung: Dream Orchestra (Artikel + Feed) → Mo 7.12. 08:25/08:30 (Cutoff Mo) · AI-Slop-Medium heute Nacht ~23:00, Teaser bleibt Mo 13:30 · Kitsune-LinkedIn-Artikel → Do 10.12. · Sayproof, Show HN 15:00, Discord 20:00 → Sa 12.12. · Wochenende 13.12. bleibt frei. **Heute Nacht (So):** Dream Artikel+Feed und AI-Slop-Teaser reviewen + einplanen, Medium live, dann GLiNER2-Text (Di 13:30).

> **4.12. ~16:30 — ✅ Science & Startups neue Rolle gepostet** (statt 13:30). Folgeposts: Dank + Weg/Learnings (`articles/personal/2026-12-how-i-got-the-job/feed`).

> **3.12. 23:55 — Fr 4.12. neu (Marty):** 08:30 Kitsune-Feed (ohne Artikel-Verweis) · 13:30 🆕 Neue Rolle Science & Startups (statt AI-Builders-Abschied, der entfällt) · Kitsune-Artikel → nächste Woche. Mo 7.12. 08:30 wieder frei → AI-Slop-Teaser kann vorrücken.

> **3.12. 11:20 — Plan geändert (Marty):** Do 3.12. = mloda: 🏆 eForms-Win (Feed 13:30, Text noch drafting, 3 offene Fragen → vorher klären) + mloda Impact (Medium, ready). Dream Orchestra Feed + LI-Artikel → **Sa 5.12.** (Feed 10:00, Artikel davor). Soteria verliert den Slot → Queue, Cutoff 13.12. Sayproof bleibt Sa 13:30 (noch ungeschrieben). Do-08:30-Dream-Post im Scheduler prüfen/entfernen.

> **2.12. 19:30 — Stand Mi-Abend:** Hack Day ✅ + cleandrive ✅ gepostet (cleandrive spät, ~19:15; npm 0.3.0 noch offen). Dream-Orchestra-LI-Artikel → **Do 3.12.** (neben mloda Impact auf Medium; zwei Kanäle, okay). Heute Nacht bis 01:30, in dieser Reihenfolge: ① Dream-Artikel reviewen ② eForms-Text (3 offene Fragen) + Review ③ mloda Impact reviewen ④ AI-Builders-Abschied schreiben (braucht Martys Fakten) — was bis 01:30 nicht fertig ist, rückt eins nach hinten bzw. Abschied ⇒ Slot bleibt leer.

> **1.12. 21:20 — 14-Tage-Plan (Marty): 2 Feed-Posts/Tag (08:30 + 13:30, Scheduler) + 1 Artikel extra/Tag, Ziel high quality.** Agentic Commerce raus (kein Platz). Mi 2.12. Hack Day + cleandrive · Art. Dream Orchestra (LI) · Do 3.12. Dream Orchestra + 🏆 mloda eForms-Gewinn · Art. mloda Impact (Medium) · Fr 4.12. Kitsune + AI-Builders-Abschied · Art. Kitsune · Sa 5.12. Soteria + Sayproof · So 6.12. frei (kein Artikel; BRM-Rückblicke macht Alexandra) · Mo 7.12. Science & Startups + AI-Slop-Teaser · Art. AI Slop (Medium) · Di 8.12. Agenten & Preise + GLiNER2 · Art. Agenten & Preise (Medium) · Mi 9.12. Nullcard + Langfuse · Art. Subtotal (Medium) · Do 10.12. 9+ Hackathons + S&S #1 · Fr 11.12. force-push + Stars Analyzer · Sa/So 12./13.12. frei · Mo 14.12. S&S #2 + free-llm-proxy · Di 15.12. Mia + Speech Prep. **Regel: Text fertig in der Nacht vor dem Review, Review in der Nacht vor dem Slot. Nicht fertig = Slot bleibt leer, kein Füllpost.** *(22:15 optimiert: Themen gemischt.)*
>
> ~~überholt~~ **1.12. 21:15 — Nachtplan (Marty):** 2 Posts/Tag im Scheduler (08:30 + 13:30). Mi 2.12. Agentic Commerce + Hack Day · Do 3.12. Dream Orchestra + cleandrive · Fr 4.12. Kitsune + mloda Impact · Sa/So frei für Neues · Mo 7.12. Science & Startups (08:30) + 13:30 frei für Neues; AI Slop geht auf Medium. Heute Nacht: Mi+Do reviewen und einplanen, Medium „One Stubborn Subtotal“, BRM-Homepage 12.10. Stopp 01:30.


_Fotos 12.10. in `articles/brm/2026-10-12/fotos/`. Writer-Seite: brm-toastmasters.de/pr-team-k7q4/rueckblick-2026-10-12/. Anmeldelink für alle Posts: brm-toastmasters.de/anmelden. Ankündigungen nur mit Gruppenfotos._

| story | group | channel | owner | target_datetime | ready_by | status | source_article | blocker | last_verified | live_url |
|---|---|---|---|---|---|---|---|---|---|---|
### Neuordnung Mi 11.11., 23:00 — gilt ab Do 12.11.

**Diagnose:** In den letzten 10 Tagen ging 1 Post mit `live_url` raus (Hack Day Update, 9.11.). Dagegen stehen ~12 datierte Zeilen **ohne Text**. Damit ist der Plan eine Wunschliste. Deshalb: **kein Datum für Posts ohne Text.** Ein Slot wird am Vorabend um 20:00 an den obersten fertigen Text vergeben. Termingebundenes (Hack Day, BRM) behält sein Datum, aber nur als Arbeits-Deadline.

**Neu 12.11. (Marty) — Fokus auf die eigenen Rollen.** Bis Ende November zahlt der persönliche Feed auf drei Rollen ein: **(1) AI-Builders-Co-Host / Hack Day 20.11.**, **(2) Builder & Researcher** (Hackathons, Apart-Sprints, mloda, Open-Source-Tools), **(3) Toastmasters**. Bei Gleichstand gewinnt die passendere Rolle. Fertig schlägt passend weiterhin.
- 🆕 **Science & Startups (Start Mo 16.11.) erst ab Di 1.12.** — „clean start“: Ankündigung **Di 2026-12-01, 08:30** (`articles/personal/2026-12-01-science-and-startups/feed/`, Gerüst mit Platzhaltern), danach Posts zum Berliner Ökosystem (Ecosystem Report 2026, Förderprogramme, Gründerinnen). **blocked**, bis Rollentitel und Social-Media-Regeln des Arbeitgebers bekannt sind (in der ersten Woche fragen). Cutoff Fr 11.12.
- ⚠️ Bis dahin nennt kein Post Science & Startups als Arbeitgeber.
- 🕳 **Lücke Toastmasters:** im persönlichen Feed liegt kein Toastmasters-Text. Die Sommer-Entwürfe (`toastmasters/_ideas/pr-coordinator`, `tga-workshop-webseite`) sind veraltet → neuer Anlass nötig (Marty).
- Mo 16.11. ist der erste Arbeitstag: Hack Day Last Call (08:00) deshalb **So 15.11. abends fertig machen und in LinkedIn einplanen**.

**Do 12.11. — das geht raus**
- ⏭ **mloda nicht raus (Do 18:23, Fr 12:15) → Fr 13.11. Mitternacht.** Ursprünglich: 08:30 mloda-Artikel + Feed-Video (Personal) — `articles/mloda/2026-11-impact/post-images/POSTEN.html`. Gates grün (Titel 56/60, Alt-Text 4/4, 8.739 Zeichen). Review heute Nacht bis 01:30, sonst Do 07:30–08:15. Fällt 08:30 aus → **12:15**, Obergrenze 17:30. Tom Kaltofen von Hand taggen; `work/original-UNBLURRED.jpg` nie hochladen.
- Falls mloda schon am 11.11. raus ist: **cleandrive** (Feed, Gates grün, 1.525 Zeichen, Status review) nimmt den Slot — Review vorher, gleiche Zeiten.
- BRM-Seite 12:00 entfällt: Rückblick 9.11. hat keinen Text (Queue, Cutoff Fr 20.11.).

**Fertige Texte, Reihenfolge (Personal LinkedIn)**
1. mloda-Impact → **Fr 13.11. Mitternacht (Sa 00:00)** (Artikel zuerst, dann Feed-Post mit Artikel-Link im ersten Kommentar)
2. Kitsune MCP: Feed-Post fertig (1.039 Zeichen, grün); im Artikel fehlt noch die H1, und der Titel muss von 74 auf 60 Zeichen. Etwa 10 Minuten Arbeit, danach nächster freier Morgen
3. cleandrive Feed — wartet nur auf Martys Review
4. meet2invoice — blocked (PR #54), Cutoff Fr 20.11.

**Andere Kanäle (eigene Kapazität):** Medium „One Stubborn Subtotal“ (review, Cutoff Ende Nov.) · BRM-Website Rückblicke 12.10./28.9./26.10. (fertig, jederzeit hochladen).

**Mit Datum, weil termingebunden (Arbeits-Deadline, Text fehlt):** Hack Day Last Call Mo 16.11. 08:00 (Text bis So 15.11. 20:00) · WA-Kanal Rückblick 9.11. So 15.11. 18:00 · KI unter der Lupe #1 Mi 18.11. · Hack Day Foto Fr 20.11. · Hack Day Rückblick Mo 23.11. · BRM 23.11.-Zeilen.

**Ohne Datum, Text fehlt (Queue, Cutoff 9.12.):** Agenten & Preise · Nullcard · GLiNER2 · Soteria · Sayproof · 9+ Hackathons (nach dem 20.11. am stärksten, Cutoff 16.12.).

**Geschlossen (`skipped`):** alle 9.11.-Zeilen (Abend vorbei) und „LinkedIn-Event 23.11. anlegen“ (das macht Alexandra selbst).

**Noch offen, braucht Martys OK:** die Aufräumliste unter der Queue (Sommer-Entwürfe → `skipped`), dazu `brm/2026-10-12/linkedin-{event,share}`, `mloda/2026-10-plugin-grant/feed` und `hackathons/2026-10-24-stripe-supabase/article` (ohne Kalenderzeile).

### Gesamtplan 28.10.–29.11. (Stand Mi 28.10., 12:45 — ersetzt den Stand von Di 22:30)

**Update Fr 30.10., 15:15 (Marty):** mloda heute nicht raus: Sayproof-Devpost (Deadline 18:00) hat Vorrang. mloda-Impact → **Mo 2.11., 12:15** (Do-Block, kein 08:30, weil So abends nicht eingeplant); Hack-Day-Zwischenstand → Di 3.11. Neu: kleines Foto im Feed-Bild getauscht (Webcam #3, Kopf + Schultern), Feed-Text LinkedIn-formatiert (Quelle `feed-post.md`).

**Update Fr 30.10., 20:45:** BRM Rückblick 26.10. ist noch nicht raus. Neue Reihenfolge: **Sa 31.10. 12:00 WA-Kanal + Gruppe → 12:30 BRM LinkedIn-Seite → Website (Queue)**. Review Sa 11:15. Collage neu aus den Original-Fotos (Zip vom 30.10.), überall getauscht. Website-Fassung `articles/brm/2026-10-26/recap-website/article.md` neu (review). Cutoff LinkedIn bleibt So 1.11.

**Update Fr 30.10., 10:40 (Marty):** Noch nichts gepostet. 08:30 für mloda war nicht eingeplant, also gilt die Ausweichzeit.
- 🔍 **Review vor jedem Post (Marty, 30.10.):** Nichts geht ohne Review raus. Heute **11:15–11:45 Review** beider POSTEN.html (Text laut lesen, Bilder + Alt-Text, Namen/@-Mentions, Links im ersten Kommentar, Hook-Zeile). Findet das Review etwas, das bis 12:00 nicht fix ist → Post auf 13:00–13:30 (BRM-Seite) bzw. bis spätestens 15:00 (mloda), sonst nächster Slot.
- 🔍 **Ab jetzt hat jede Zeile zwei Zeiten:** Review im Nachtblock am Vorabend (22:00–01:30) bzw. spätestens 45 min vor dem Slot, dann Posten. Nächste Reviews: Sa 31.10. abends → WA-Kanal So 18:00 · So 1.11. abends → Hack Day Zwischenstand + BRM-Event Mo · Mo 2.11. abends → Büchli Di.
- **Fr 30.10., 12:00 BRM Rückblick 26.10. + Einladung 9.11.** (BRM Page) — `articles/brm/2026-10-26/recap-linkedin/post-images/POSTEN.html`. Cutoff So 1.11., danach nur noch die Einladung.
- **Fr 30.10., 12:15 mloda-Impact-Artikel + Feed-Post** (Personal) — `articles/mloda/2026-11-impact/post-images/POSTEN.html`. Obergrenze 17:30; fällt er aus → Mo 2.11. 08:30 (nur wenn So abends eingeplant, sonst 12:15), Hack-Day-Zwischenstand dann auf Di.

**Update Mi 28.10. mittags (Marty):** Heute ist noch nichts raus. Marty postet in einer Stunde.
- ✅ **Mi 28.10.: Friends with Benefits ist raus** (Feed-Post, Mehrbild; https://www.linkedin.com/feed/update/urn:li:activity:7521213753884020736/) (Marty: „friends with benefit heute“). Feed-Post fertig: `articles/hackathons/2026-10-24-stripe-supabase/feed/`, Collage aus Julias Video. Obergrenze 17:30.
- ⏰ **Mi 28.10.: Hack Day: Ankündigung in LinkedIn eingeplant** (statt 15:00, damit gut 3 h Abstand zu FwB; Gate grün 1.627 Zeichen, Luma um 12:45 erneut geprüft: Datum, Zeiten, Ort, 3 Tracks, Hosts unverändert, weiterhin kein Preisgeld). Obergrenze 17:30.
- **Mo 2.11.: Hack Day: Zwischenstand** bleibt wie geplant.
- Do 29.10. mloda-Impact-Artikel bleibt.

**Update Di 27.10. abends (Marty):** Heute ist nichts rausgegangen. Statt des alten mloda-Feed-Posts ist der neue
LinkedIn-Artikel **„AI Can Give You a Revenue Figure. Can You Check It?“** (`articles/mloda/2026-11-impact/`) fertig geworden:
Text, Cover mit Martys Foto, Diagramm, Zitatkarte und Quadrat für den Feed, Gates grün, Alt-Text 4/4.
**Neue Reihenfolge: Mi 28.10. Friends with Benefits, Do 29.10. mloda-Impact-Artikel.** Die zwei alten mloda-Posten
(Feed-Post „Call for Plugins“ und Medium „One Stubborn Subtotal“) erzählen dieselbe Geschichte mit veraltetem Stand
(„PR open“, „funded“) → aus dem Kalender in die Queue, Vorschlag `skipped` (Martys OK offen).
Damit ist der freie Slot von KW 44 verbraucht.

🏆 **Wichtigste Nachricht: 2. Platz beim Stripe × Supabase Hack Berlin (Sa 24.10.) mit _Friends with Benefits_.**
Das ist jetzt der zeitgebundenste Posten im Plan und bekommt den nächsten Long-Form-Morgen: **Mi 28.10., 08:30**,
als **normaler LinkedIn-Feed-Post** (Entscheidung Marty 27.10.: kein LinkedIn-Artikel). Der lange Entwurf in
`articles/hackathons/2026-10-24-stripe-supabase/article/` ist die Quelle für die Kurzfassung, er selbst wird nicht veröffentlicht.

**Was seit 22.10. passiert ist** (Marty, 27.10.; PRs am 27.10. per `gh` geprüft):
- Raus ging nur der **WhatsApp-Kanal am So 25.10.** Büchli, BRM-Event 26.10. + Teilen und mloda am 26.10. sind **nicht** raus.
- **Büchli ist nicht platziert.** Der Ergebnis-Post entfällt. Der Büchli-Post selbst ist kein Ergebnis-Post und bleibt als Projekt-Post in der Queue, aber ein Satz muss weg: „The winners are announced Friday, 23 Oct …“ ist veraltet.
- **mloda #1151 ist gemergt (So 25.10., 10:31).** Das macht den mloda-Post stärker, nicht schwächer: „waiting for its final review“ → „merged into the mloda registry“. Er ist fertig und kann **heute** raus.
- **Qonto #54 steht unverändert auf CHANGES_REQUESTED** (seit 16.10.). Entscheidung Marty: erst die Fixes pushen, dann posten. meet2invoice ist `blocked` und bekommt einen harten Cutoff.
- Alle Posten für den Clubabend 26.10. (Event, Teilen, Alexandra, Agenda, Erinnerung) sind vom Anlass überholt → `skipped`.

**Kapazität persönliches LinkedIn** (max. 3 Long-Form/Woche, Fr + Wochenende frei, ein Slot pro Woche bleibt für Frisches frei):

| KW | Mo | Di | Mi | Do |
|---|---|---|---|---|
| 44 | — | ~~mloda~~ (nicht raus) | **Friends with Benefits** ~13:45 + **Hack Day: Ankündigung** 17:00 | **mloda-Impact-Artikel** + Feed-Post |
| 45 | **Hack Day: Zwischenstand** *(Anmeldungen, erste Partner)* | **Büchli** | **Agenten & Preise** (Apart) | frei (meet2invoice, falls approved) |
| 46 | **Nullcard** | **Hack Day: Tracks & Partner** | **GLiNER2-Monitor** (Apart) | frei für Frisches |
| 47 | **Hack Day: Last Call** | **Soteria** (3. Platz Flower) | **Claude Code → Langfuse** | frei für Frisches |
| 48 | **Hack Day: Rückblick** | **Sayproof** | **9+ Hackathons: was ich gelernt habe** | frei für Frisches |

**Material-Backlog (27.10. abends):** `docs/content-backlog-2026-11.md`, nach Reichweite sortiert, mit Quellen und
„vorher prüfen“ je Story. Die Slots ab KW 45 sind **Arbeits-Deadlines** (`planned`, Text fehlt), keine Zusagen:
was bis zur Übergabe am Vorabend um 20:00 nicht fertig ist, rutscht, und der nächste fertige Text aus dem Backlog nimmt den Slot.

Danach ist der fertige Vorrat leer. Ab KW 46 hat die Queue keinen fertigen persönlichen Text mehr. Das ist kein Grund, Slots zu erfinden: neue Posts entstehen aus neuen Anlässen.

#### Datierte Posten

| story | group | channel | owner | target_datetime | ready_by | status | source_article | blocker | last_verified | live_url |
|---|---|---|---|---|---|---|---|---|---|---|
| Büchli: Kommentar unter dem offiziellen Hack-Apertus-Post | hack-apertus-2026-10 | Personal LinkedIn (Kommentar) | Marty | ~~Do 2026-10-22, 11:30~~ | 2026-10-22 | posted | articles/hackathons/2026-10-hack-apertus/buechli-comment/article.md | ✅ Kommentar gesetzt (22.10.). Link nachtragen | 2026-10-22 | ❓ nachzutragen |
| Rückblick 12.10. (Text Max) | brm-2026-10-12 | BRM Page | Marty | ~~Do 2026-10-22, 13:00~~ | 2026-10-22 | posted | articles/brm/2026-10-12/recap-linkedin/article.md | ✅ Raus (22.10.). Link + Uhrzeit nachtragen | 2026-10-22 | ❓ nachzutragen |
| Rückblick 12.10. kurz + Erinnerung 26.10. mit Ort | brm-2026-10-12 | WhatsApp-Kanal (Community) | Marty | ~~So 2026-10-25, 18:00~~ | 2026-10-24 | posted | articles/brm/2026-10-12/recap-whatsapp/article.md | ✅ Raus (Marty, bestätigt 27.10.) | 2026-10-27 | ❓ nachzutragen |
| LinkedIn-Event 26.10. anlegen | brm-2026-10-26 | BRM Page (Event) | Marty | ~~Do 2026-10-22, 12:00~~ | 2026-10-22 | skipped | articles/brm/2026-10-26/linkedin-event/article.md | Nicht raus, der Abend ist vorbei. Viermal verschoben (19. → 21. → 22.10.) | 2026-10-27 | — |
| Event teilen 26.10. | brm-2026-10-26 | BRM Page | Marty | ~~Do 2026-10-22, 13:00~~ | 2026-10-22 | skipped | articles/brm/2026-10-26/linkedin-share/article.md | Nicht raus, der Abend ist vorbei | 2026-10-27 | — |
| Alexandra bitten, das Event zu teilen | brm-2026-10-26 | WhatsApp direkt (Alexandra Kononova) | Marty | ~~Do 2026-10-22~~ | 2026-10-22 | skipped | — | Hing am Event-Post | 2026-10-27 | — |
| Büchli: Ergebnis (nur bei Platzierung) | hack-apertus-2026-10 | Personal LinkedIn (Kurzpost) | Marty | ~~Fr 2026-10-23~~ | — | skipped | — | Nicht platziert (Marty, 27.10.) | 2026-10-27 | — |
| Agenda 26.10. + offene Rollen | brm-2026-10-26 | WhatsApp-Gruppe (Mitglieder) | Marty | ~~Mo 2026-10-26, 10:00~~ | — | skipped | — | Vom Abend überholt | 2026-10-27 | — |
| Heute Abend: Erinnerung 26.10. mit Ort | brm-2026-10-26 | BRM Page | Marty | ~~Mo 2026-10-26, 12:00~~ | — | skipped | — | Vom Abend überholt, Text gab es nie | 2026-10-27 | — |
| 🏆 Friends with Benefits: 2. Platz Stripe × Supabase Hack | friends-with-benefits-2026-10 | Personal LinkedIn | Marty | **Mi 2026-10-28, nachmittags ✅ raus** ~~13:45~~ *(Marty 28.10.: heute; Obergrenze 17:30, sonst Mo 2.11.)* | Mi 28.10., 13:30 | posted | articles/hackathons/2026-10-24-stripe-supabase/feed/article.md | ✅ Feed-Post geschrieben 28.10. (1.502 Zeichen, Gates grün), Bild: Collage aus Julia Fontanas Event-Video (Marty hat gefragt). Team: Marty, Nico, Max (Nachnamen per Autocomplete). — Vorher: Feed-Text existierte nicht (Kurzfassung aus dem Artikel-Entwurf, Status `drafting`). Offen: volle Namen der Teammitglieder (einer ist Nico) + ihr OK zum @-Mention, Anzahl Teams, Teamfoto vom Event, sonst `workflow.png`. Links (www.friends-with-benefits.quest, Repo) in den ersten Kommentar. Zeitgebunden: Hack war Sa 24.10., spätestens Mo 2.11., danach als Recap zu alt | 2026-10-27 | https://www.linkedin.com/feed/update/urn:li:activity:7521213753884020736/ |
| mloda: LinkedIn-Artikel „AI Can Give You a Revenue Figure. Can You Check It?“ + Feed-Post | mloda-challenge-2026-10 | Personal LinkedIn (Artikel) ~~Medium~~ | Marty | **Do 2026-12-03, ~16:20** (vor dem eForms-Post) ~~Medium, vor 13:30~~ | Review Mi 2.12. Nacht | posted | articles/mloda/2026-11-impact/article.md | ✅ Live 3.12. ~16:45 als LinkedIn-Artikel (Marty). ⏭ 3.12. 16:20 (Marty): als LinkedIn-Artikel statt Medium, direkt vor dem eForms-Post, damit dessen 1. Kommentar den Link hat. Cover images/mloda-impact-cover.jpg (1920×1080). 🗓 1.12. 21:50: Feed-Slot geht an den eForms-Gewinn; Impact wird Artikel des Tages (Medium, laut Frontmatter), der Gewinn-Post verlinkt ihn im 1. Kommentar als „so lief Runde 1“. 🗓 14-Tage-Plan 1.12.: vorgezogen auf Do 13:30. ❓ Feed-Text zum Artikel prüfen (article.md sagt platform: medium). 🗓 Nachtplan 1.12. (Marty: 2 Posts/Tag, „enger produzieren“): Scheduler 08:30 + 13:30. Datei: articles/mloda/2026-11-impact/article.md. · ⏭ 19.11. Aufräumen (Marty): in die Pipeline, Datum gestrichen. Alte Slots: So 15.11. jetzt · Sa 14.11. 00:00 · Fr 13.11. 12:15 · Do 12.11. 08:30 · Di 10.11. · Do 5.11. · Mo 2.11. · Fr 30.10. · Do 29.10. · ⏭ Fr 13.11. 20:37: 12:15 nicht raus → heute Mitternacht (Marty). ⏭ Do 12.11. 18:23: nicht raus, Fenster verpasst → Fr 13.11. 12:15 (Marty OK). Fakten 12.11. neu geprüft: Call-Seite nennt Nov-Runde 5.–25.11., Gewinner 30.11., Marty als September-Gewinner, Preis Claude Max (5×); POSTEN.html = aktueller Text + Video. ⏭ 11.11. Neuordnung: Slot Do 12.11. 08:30, Titel jetzt „Revenue You Can Trace Back: A mloda Plugin for AI Agents“, Feed mit Video. ⏭ Fr 30.10. 15:15: Sayproof-Deadline geht vor → Mo 2.11. 12:15. Feed-Bild mit neuem Rundfoto, Feed-Text formatiert. ⏭ Fr 30.10. 10:40 (Marty): noch nicht gepostet, 08:30 war nicht eingeplant → 12:15. ⏭ 29.10. nicht raus (Bild + Text bis mittags überarbeitet, Feed-Bild jetzt Variante 2 „proof“). Text steht in POSTEN.html. Fällt Fr aus → Mo 2.11. 08:30. ✅ Gates grün, Alt-Text 4/4 (29.10. 03:15). Cover `mloda-impact-cover.jpg` (neues Webcam-Foto, Camera-Raw-Grade via photocraft), im Text `-diagram` + `-quote`, Feed-Post 4:5 mit `mloda-impact-feed.jpg` (Text fertig, 627 Zeichen, „September winner“ + Claude Max + „ultimate test“). Posting-Seite: `articles/mloda/2026-11-impact/post-images/POSTEN.html`. #1151 am 29.10. 01:50 erneut MERGED geprüft. Tom Kaltofen von Hand erwähnen. ⚠️ Original-Foto `work/original-UNBLURRED.jpg` nie hochladen (private Mitteilung). Handoff: `handoffs/_archive/HANDOFF-mloda-impact.md` | 2026-10-27 | https://www.linkedin.com/pulse/revenue-you-can-trace-back-mloda-plugin-ai-agents-martin-kaiser-0imzc/ |
| mloda: „Last call“ Call for Plugins (Teaser, Feed) | mloda-challenge-2026-10 | Personal LinkedIn | Marty | **Di 2026-11-24, nachmittags** | Di 24.11. ✅ | posted | articles/mloda/2026-11-impact/feed-post.md | ✅ Live 24.11. (Marty). Event-first-Teaser, weil die Novemberrunde am 25.11. schließt. Bild `images/mloda-lastcall-feed.jpg`, Copy-Sheet `post-images/POSTEN-lastcall.html`. Getaggt: Tom Kaltofen, Xiaoheng Chen, Hendrik Edelmann. Erster Kommentar: Call-Link + hello@mloda.ai, **ohne Artikel-Link** (Artikel noch nicht live) → Link als Kommentar nachreichen, sobald der Artikel raus ist. Handoff: `handoffs/HANDOFF-publishing-2026-11-24.md` | 2026-11-24 | https://www.linkedin.com/posts/martin-kaiser-ai_opensource-python-aiagents-share-7530988215428845568-BU7y/ |
| Rückblick 26.10. + Einladung 9.11. | brm-2026-10-26 | BRM Page | Marty | **Sa 2026-10-31, 12:30** (Review Sa 11:15) ~~Fr 30.10., 12:00~~ ~~Do 29.10., 12:00~~ | Mi 28.10. ✅ | skipped | articles/brm/2026-10-26/recap-linkedin/article.md | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. ⏭ Fr 30.10. 20:45: Reihenfolge jetzt WA-Kanal + Gruppe → LinkedIn → Website, deshalb nach dem WA-Post. Collage neu aus den Original-Fotos (Zip 30.10., 20261026_213002, volle Auflösung, sanft gegradet), in POSTEN.html + Handy-Kopierseite getauscht; Alternative mit Roberts Faust: `articles/brm/2026-10-26/recap/images/brm-2026-10-26-v2b-linkedin.jpg`. Nachtreffen-Foto bleibt (schärfer als alle neuen). Fr 30.10. 10:40: noch nicht raus, Slot 12:00 steht. Text Max + Collage fertig, Gates grün, POSTEN.html steht. Meetup 9.11. existiert. Mirko = Präsident, steht deshalb mit auf dem Siegerfoto (Alt-Text angepasst 29.10.). Cutoff: So 1.11., danach nur noch Einladung 9.11. | 2026-10-27 | — |
| Rückblick 26.10. kurz + Einladung 9.11. mit Ort | brm-2026-10-26 | WhatsApp-Kanal (Community) + Gruppe | Marty | ~~Sa 2026-10-31, 12:00~~ ~~So 1.11., 18:00~~ **Fr 2026-10-30, ~20:30** | Fr 30.10. ✅ | posted | articles/brm/2026-10-26/recap-whatsapp/article.md | ✅ Raus (Marty, bestätigt 30.10.). Collage neu: articles/brm/2026-10-26/recap/images/brm-2026-10-26-whatsapp-v2.jpg (Siegerfoto „Jubel“ + Nachtreffen). Vorgezogen: WA zuerst, dann LinkedIn. Text Max, Bilder: neue Collage + Nachtreffen, Handy-Kopierseite `pub-plan/public/copy/brm-wa/`. Fotohinweis drin | 2026-10-27 | — |
| Rückblick 26.10. für die Homepage | brm-2026-10-26 | BRM Website | Marty | Queue, nach dem LinkedIn-Post | — | skipped | articles/brm/2026-10-26/recap-website/article.md | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. Zeitlos (Footer „Jeden 2. und 4. Montag“), Collage `brm/2026-10-26/recap/images/brm-2026-10-26-homepage-linkedin.jpg` | 2026-10-30 | — |
| Meetup-Event 9.11. anlegen | brm-2026-11-09 | Meetup | Alexandra | **Mi 2026-11-04** | Mi 4.11. | skipped | articles/brm/2026-11-09/event/article.md | ⏭ Abend 9.11. vorbei; Events legt Alexandra selbst an (Neuordnung 11.11.). Pangea-Haus e.V., Gäste ab 19:45 (vorher Mitgliederversammlung). Paket: landing_pages/BRM-Homepage/texte/event-2026-11-09/. Voraussetzung für alle 9.11.-Posts | 2026-10-27 | — |
| Büchli → Lern-Post: was das Gewinnerteam besser gemacht hat (RAG) | hack-apertus-2026-10 | Personal LinkedIn | Marty | — *(⏭ 04.11.: Slot zweimal verpasst; Learnings fließen in „9+ Berliner Hackathons“ 25.11.)* ~~Di 2026-11-03, 08:30 *(Obergrenze 17:30)*~~ | Mo 2.11. | skipped | articles/hackathons/2026-10-hack-apertus/buechli-post/article.md | Neu gerahmt 27.10. (Marty: nicht gut platziert → Learnings). Vergleich mit Team Fact Attack: Struktur lesen statt nur Retrieval, auf die echte Wertung optimieren, Seiten-IDs statt Zitate. Eigener Vorher/Nachher-Test auf denselben 976 Claims: Hit@5 0.84 → 0.94, Tokens −43 %. ❓ Platzierung von Fact Attack bestätigen („winning team“). Bild: Vorher/Nachher-Karte. Repos in den ersten Kommentar. Cutoff Fr 13.11. | 2026-10-27 | — |
| LinkedIn-Event 9.11. anlegen + teilen | brm-2026-11-09 | BRM Page | Alexandra | **Mi 2026-11-04** | Mi 4.11. | skipped | articles/brm/2026-11-09/share/article.md | ⏭ Abend 9.11. vorbei; Events legt Alexandra selbst an (Neuordnung 11.11.). Event-Text: articles/brm/2026-11-09/event. Text + 4 Cover fertig (Gäste ab 19:45). Cover: Gruppenfoto (~10 Varianten anbieten), „Pangea-Haus“. Danach Alexandra bitten zu teilen. Meetup- + WA-Community-Link | 2026-10-27 | — |
| meet2invoice: LinkedIn-Artikel + Feed-Post | qonto-meet2invoice-2026-10 | Personal LinkedIn | Marty | Queue (nur bei Approve PR #54) | — | skipped | articles/tools/2026-11-qonto-meet2invoice/feed/article.md + articles/tools/2026-11-qonto-meet2invoice/article/article.md | ⛔️ 1.12.: Cutoff 20.11. vorbei, kein Approve. Kommt sofort zurück, wenn Qonto approved. 🔴 PR #54: erst Fixes pushen (`get_payment_link` raus, `list_quotes` + `list_client_invoices` in die Permissions), dann Re-Approve abwarten (Entscheidung Marty 27.10.). Offen: Titel 81/60, Cover, Reviewer-Namen. Ohne Approve rutscht er auf den nächsten freien Slot. **Harter Cutoff Fr 20.11., danach `skipped`** · Alte Slots: Di 2026-11-03, 08:30 (nur wenn bis Mo 2.11. 20:00 wieder approved) | 2026-10-27 | — |
| Kitsune MCP: Feed-Post (Hot-Reload-Launch) | kitsune-mcp-2026-11 | Personal LinkedIn | Marty | **Fr 2026-12-04, 08:30** *(im Scheduler)* | Review Do 3.12. Nacht | posted | articles/tools/2026-11-kitsune-mcp/feed/article.md | ✅ 4.12. 08:30 live (Marty 4.12. abends bestätigt; URL nachtragen). Artikel jetzt eigene Zeile darunter. — ✅ 4.12. ~02:00 (Marty): im LinkedIn-Scheduler für 08:30, neue Fassung (Reconnect-Hook fett, :mono-Begriffe, „More than a reload button“) + Video Variante C. Nach 08:30: ersten Kommentar posten, URL → posted. 🗓 14-Tage-Plan 1.12.: Feed Fr 08:30; Artikel (H1 + Titel 74/60 fixen) als Artikel des Tages. 🗓 Nachtplan 1.12. (Marty: 2 Posts/Tag, „enger produzieren“): Scheduler 08:30 + 13:30. Cutoff 30.11. aufgehoben. · ⏭ Show HN separat, erst nach dem LinkedIn-Post. Cutoff Mo 30.11.. Neu 30.10. Quelle: KitsuneMCP/docs/internal/launch/ (linkedin-article.md, linkedin-post.md). Untertitel + Feed-Post erwähnen: gelistet bei Awesome MCP Servers (#16909, merged 23.10.). Video: demo-hot-reload.gif → MP4 nativ anhängen. GitHub-Link + Install nur im ersten Kommentar. Bis 13:00 Kommentare beantworten. ⚠️ Gleicher Tag wie Büchli (08:30) und ggf. meet2invoice, Woche 2.–6.11. damit über 3 Long-Form-Posts → Marty entscheidet, was rutscht. Show HN separat Mi 4.11., 14:00 · Alte Slots: Mo 2026-11-09, 12:00 (Obergrenze 17:30; Show HN Di 10.11. 14:30; ⏭ 04.11.) Di 2026-11-03, 12:00 (Obergrenze 17:30; Slot von Marty in tyat z) | 2026-12-04 | — |
| Kitsune MCP: LinkedIn-Artikel „I was my AI agent's reload button. So I gave it its own.“ | kitsune-mcp-2026-11 | Personal LinkedIn (Artikel-Editor) | Marty | **Mo 2026-12-14, 12:00** *(10.12. Marty: Morgen-Slots auf 12:00 getaktet)* ~~Mo 2026-12-14, 08:30~~ (LinkedIn-Artikel, Scheduler; nach Show HN) ~~Do 2026-12-10, 08:25~~ ~~Mo 2026-12-07, 08:00~~ | Review So 13.12. Nacht | review | articles/tools/2026-11-kitsune-mcp/article/article.md | ⏭ 6.12. 2-Wochen-Plan: nach HN Sa 12.12., zählt als Feed-Post des Tages. ❓ Okada-Satz bis Sa 12.12. ⏭ 6.12. 16:15: Mo 08:30 geht an Dream Orchestra (Cutoff) → Do 10.12. 🦊 4.12. ~18:00 (Marty): mystischer, Kishōtenketsu (起承転結), „nicht Japaner, nur inspiriert“ gleich in der Einleitung, Dank an Michael Okada (im Composer @-taggen). Gates grün (Titel 56/60, 1 H1). Feed-Post vom 4.12. im ersten Kommentar verlinken. Freitag-Abend-Fenster (Obergrenze 17:30) war vorbei → nächster Long-Form-Slot Mo 08:00. Copy Sheet: exports/sheets/tools--2026-11-kitsune-mcp--article.html | 2026-12-06 | — |
| AI Builders × commIT Hack Day 20.11.: Ankündigung (erster selbst organisierter Hack) | aibuilders-hackday-2026-11 | Personal LinkedIn | Marty | **Mi 2026-10-28, 17:00** *(nach FwB; Obergrenze 17:30)* | 2026-10-27 ✅ | posted | articles/hackathons/2026-11-20-aibuilders-hackday/announcement/article.md | ✅ Live (Marty bestätigt 29.10.; URL + Uhrzeit nachtragen). Erster Kommentar mit Luma-Link prüfen. Dank ergänzt: Luc + Arthur (AI Builders), Co-Orgas (v. a. Vitalina), Nebius mit Alice Lin + Jaz White, „more sponsors soon“. Text steht, Gates grün (1.6k Zeichen). Fakten am 27.10. und erneut am 28.10. 12:45 gegen Luma geprüft ✅. Cover = offizielles Luma-Cover. Tag-Liste im Kommentar oben im Artikel. Luma-Link in den ersten Kommentar. Nicht drin, bis bestätigt: Nebius-Credits, GTM Tech Week, Preisgeld | 2026-10-27 | — |
| Agenten & Preise: How price-aware are AI agents? (Apart Collusion Sprint) | apart-collusion-2026-10 | Personal LinkedIn | Marty | **Mi 2026-12-09, 17:30** *(Marty postet/plant selbst; Obergrenze 17:30)* ~~Mi 2026-12-09, 13:30~~ ~~Do 2026-12-10, 13:30~~ ~~Di 2026-12-08, 08:30~~ | Marty liest beim Einfügen (9.12. ~02:00) · Links 1. Kommentar geprüft 9.12.: pages.dev 200, GitHub 200 | posted | articles/research/2026-10-apart-pricing/feed/article.md | ✅ Live 9.12. abends (Marty bestätigt; URL nachtragen). Bild 1 Chart mit Top-10%-Badge, Bild 2 Äpfel-Erklärgrafik; 1. Kommentar mit Apart-Projektseite. ⏭ 9.12. (Marty): 13:30 → 17:30, Text + Chart fertig (Bild 1 price-aware-chart-4x5.jpg, Bild 2 fig-panel.jpg). ⏭ 9.12. 01:55 (Marty, Optimierung): rückt in den Teaser-Slot Mi 13:30 (fertig, Gates grün, eigene Messung). Hängt NICHT an der Medium-Langfassung (1. Kommentar → Walkthrough + Repo). Text: exports/apart-pricing-feed.linkedin.txt. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): Di 08:30 verfallen → Do 13:30, nach Medium-Langfassung (Mi-Nacht). ⏭ 6.12. 2-Wochen-Plan: Medium-Langfassung geht Mo-Nacht live, Kommentar kann sie verlinken. ✍️ 4.12. 03:40: Text steht (1431 Z., Gates grün), aus publisher-kit §3, Hausregeln angewandt; Bild = Paper-Panel. Review Mo 7.12. Nacht, dann in den Scheduler. 🗓 14-Tage-Plan 1.12.: + Medium-Langfassung (economics brief) als Artikel des Tages. Kein „collusion bewiesen“, keine Rechtsberatung. Cutoff = Slot. ⏭ Cutoff Mi 9.12., danach skipped. Normaler Post, nicht Teil der Serie (Serie startet Mi 18.11.). Text fehlt. Quelle research/when-agents-collude (Paper, Demo llm-pricing-audit.pages.dev). Späte Einreichung akzeptiert (27.10.). Audit-Validitätsstudie: belegt keine Kollusion, keine Rechtsberatung. Apart Research von Hand taggen · Alte Slots: Mi 2026-11-11, 08:30 (im Scheduler einplanen in der Nacht davor; Obergrenze 17:30; ⏭ 04.11. Sichtbarkeits-Plan) Mi 2026-11-04, 08:30 (Obergrenze 17:30) | 2026-12-06 | — |
| Do 10.12. 13:30: frei für Frisches | — | Personal LinkedIn | Marty | **Do 2026-12-10, 13:30** *(Scheduler, nur wenn am Mi-Abend etwas fertig ist)* | Vorabend Mi 9.12. Nacht | skipped | — | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): Slot verstrichen, nichts eingeplant. 🗓 9.12.: frei geworden (Agenten & Preise → Mi). Kandidaten, falls fertig: Sayproof (mit Tags), Dream Orchestra (wenn Leon/Noel geklärt). Bleibt er leer: kein Verlust. | 2026-12-11 | — |
| Nullcard: erfundene Wörter, gleicher Score | nullcard-2026-10 | Personal LinkedIn | Marty | **Mi 2026-12-16, 17:30** *(Kandidat: nur wenn Text bis Vorabend reviewt, sonst zurück in die Queue)* (Queue ohne Datum: Text fehlt; kommt über einen freien Slot, sobald fertig + reviewt) ~~Mi 2026-12-09, 08:30~~ | Text zuerst; Slot erst am Vorabend, wenn reviewt | planned | — (Material: docs/content-backlog-2026-11.md) | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): aus der Queue → Mi 17:30 (Post 3/3). Text Mo 14.12. Nacht, Review Di Nacht. Cutoff Fr 18.12. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): kein Text → Datum gestrichen (Kalender-Regel: Slot nur für fertige Texte). Cutoff Fr 18.12., danach Jahresend-Hackathon-Post bzw. Januar. 🗓 14-Tage-Plan 1.12.: kein Preis-Framing. Cutoff = Slot. ⏭ Cutoff Mi 9.12., danach skipped. Text fehlt. Quelle research/do-models-have-minds (paper/sprint.pdf). Kein Preis: „predates the hackathon, not one of its winners“ · Alte Slots: Fr 2026-11-13, 08:30 (im Scheduler einplanen in der Nacht davor; Obergrenze 17:30; ⏭ 04.11. Sichtbarkeits-Plan) Mo 2026-11-09, 08:00 (Obergrenze 17:30) | 2026-12-11 | — |
| Hack Day 20.11.: 11 days to go (Tracks, Partner, Credits, Cash-Preise) | aibuilders-hackday-2026-11 | Personal LinkedIn | Marty | **Mo 2026-11-09, ~14:30** ~~Fr 2026-11-06, 08:30~~ | Mo 9.11. ✅ | posted | articles/hackathons/2026-11-20-aibuilders-hackday/update/article.md | ✅ Live 9.11. ~14:30 (Marty, während TEDx). Cover: Luma-Cover + Mozilla-Logo (images/hackday-cover-mozilla.png). Erster Kommentar mit Luma-Link prüfen. Nächster Post: neues Cover mit Lovable + neuem Mozilla-Logo, Sponsorenliste kommt diese Woche (Luc) | 2026-10-27 | https://www.linkedin.com/posts/martin-kaiser-ai_aibuilders-hackathon-berlin-share-7525555474411319296-PNom/ |
| Hack Day 20.11.: 2 days to go | aibuilders-hackday-2026-11 | Personal LinkedIn | Marty | **Mi 2026-11-18** | — | posted | articles/hackathons/2026-11-20-aibuilders-hackday/2-days/article.md | ✅ Live (Marty bestätigt 19.11.; URL + Uhrzeit nachtragen). Nachgetragen beim Aufräumen 19.11. | 2026-11-19 | — |
| Hack Day 20.11.: Tomorrow | aibuilders-hackday-2026-11 | Personal LinkedIn | Marty | **Do 2026-11-19** | — | posted | — | ✅ Live (Marty bestätigt 19.11.; URL + Uhrzeit nachtragen). Nachgetragen beim Aufräumen 19.11. Text: `articles/hackathons/2026-11-20-aibuilders-hackday/tomorrow/post-styled.txt` | 2026-11-19 | — |
| Hack Day 20.11.: Prizes | aibuilders-hackday-2026-11 | Personal LinkedIn | Marty | **Do 2026-11-19** | — | skipped | — | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten Text: `articles/hackathons/2026-11-20-aibuilders-hackday/prizes/post.txt` | 2026-11-19 | — |
| Hack Day 20.11.: Final call | aibuilders-hackday-2026-11 | Personal LinkedIn | Marty | **Do 2026-11-19** | — | posted | — | ✅ Live (Marty bestätigt 19.11.; URL + Uhrzeit nachtragen). Nachgetragen beim Aufräumen 19.11. Text: `articles/hackathons/2026-11-20-aibuilders-hackday/final/post.txt` | 2026-11-19 | — |
| GLiNER2 als 18-ms-Aktionsklassifikator (Apart AI Incident Response Sprint) | apart-incident-2026-09 | Personal LinkedIn | Marty | **Do 2026-12-17, 17:30** *(Kandidat: nur wenn Text bis Vorabend reviewt, sonst zurück in die Queue)* (Queue ohne Datum: Text fehlt; kommt über einen freien Slot, sobald fertig + reviewt) ~~Do 2026-12-10, 08:30~~ ~~Di 2026-12-08, 13:30~~ | Text zuerst; Slot erst am Vorabend, wenn reviewt | planned | — (Material: docs/content-backlog-2026-11.md) | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): aus der Queue → Do 17:30 (Post 3/3). Vorher `cleandrive fetch` der Quelle. „Top 10 %“ nur mit Quelle. Text Di Nacht, Review Mi Nacht. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): kein Text → Datum gestrichen (Kalender-Regel: Slot nur für fertige Texte). Cutoff Fr 18.12., danach Jahresend-Hackathon-Post bzw. Januar. ⏭ 6.12. 2-Wochen-Plan: Di 13:30 geht an Sayproof (fertig schlägt ungeschrieben). ⚠ Quelle research/evidence-bound-agent-security liegt im cleandrive-Archiv (rookstorage) → vorher `cleandrive fetch`. 🗓 14-Tage-Plan 1.12.: „Top 10 %“ nur mit Quelle, sonst weglassen. Cutoff = Slot. ⏭ Cutoff Mi 9.12., danach skipped. Text fehlt. Quelle research/evidence-bound-agent-security. ❓ „Top 10 %“ ist in den Dateien nicht belegt: Quelle von Marty. Vorbehalte aus dem README übernehmen (kein gleicher Hardware-Vergleich, 30 Dev-Nachrichten) · Alte Slots: Di 2026-11-17, 08:30 (im Scheduler einplanen in der Nacht davor; Obergrenze 17:30; ⏭ 04.11. Sichtbarkeits-Plan) Mi 2026-11-11, 08:30 (Obergrenze 17:30) | 2026-12-11 | — |
| 🆕 Neue Rolle: Start bei Science & Startups | new-role-science-startups-2026-11 | Personal LinkedIn | Marty | **Fr 2026-12-04, 13:30** *(Scheduler)* ~~Mo 2026-12-07, 08:30~~ | Review Do 3.12. Nacht / Fr ≥12:45 | posted | articles/personal/2026-12-01-science-and-startups/feed/article.md | ✅ 4.12. 13:30 live (Marty 4.12. abends bestätigt; URL nachtragen). — ✅ 4.12. 00:00 (Marty): Arbeitgeber-OK für Nennung + Tag; Bild = Hack-Day-Porträt 4:5. ⏭ 3.12. 23:55 (Marty): wichtiger als Abschied → Fr 13:30. Text steht (711 Z.). 🔁 Fallback, falls Text/Arbeitgeber-Regeln bis So 6.12. 23:00 nicht klar: AI-Slop-Teaser rückt auf 08:30, S&S auf den nächsten freien Slot. 🗓 Nachtplan 1.12. (Marty: 2 Posts/Tag, „enger produzieren“): Scheduler 08:30 + 13:30. ✅ Rolle: AI Driven Data Manager (Marty 1.12.). 🔴 Text ist noch Gerüst; Social-Media-Regeln klären. · 🔴 Rollentitel fehlt · Social-Media-Regeln des Arbeitgebers in der ersten Woche klären (Name nennen? Freigabe nötig?) · Bild. Cutoff Fr 11.12. · Alte Slots: Di 17.11. 08:30 | 2026-12-04 | — |
| Wie ich den Job bekommen habe: Interviews, Coaching, Danke (Masterschool, Arman) | new-role-science-startups-2026-11 | Personal LinkedIn | Marty | **Fr 2026-12-18, 17:30** *(Kandidat: nur wenn Text bis Vorabend reviewt, sonst zurück in die Queue)* (Queue ohne Datum: Text fehlt; kommt über einen freien Slot, sobald fertig + reviewt) ~~Do 2026-12-10, 13:30~~ | 5 Antworten von Marty fehlen noch · dann Text + Review | drafting | articles/personal/2026-12-how-i-got-the-job/feed/article.md | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): → Fr 17:30 (Post 3/3), nur wenn die 5 Antworten von Marty bis Mi 16.12. da sind. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): Antworten fehlen → Queue. Cutoff Fr 18.12. ⏭ 6.12. 2-Wochen-Plan: Folgepost zur Ankündigung, zeitgebunden → vor die zeitlosen Posts. Ohne Antworten: Queue, Cutoff Fr 18.12. ✍️ 4.12. 00:10 (Marty): Folgepost zur Ankündigung. Gerüst + 5 Fragen im Kopf. Cutoff Fr 18.12. | 2026-12-11 | — |
| Hack Day 20.11.: Last Call (GTM Tech Week startet) | aibuilders-hackday-2026-11 | Personal LinkedIn | Marty | **Mo 2026-11-16, 08:00** *(Obergrenze 17:30)* | So 15.11., 20:00 | skipped | — (Material: docs/content-backlog-2026-11.md) | ⛔️ Aufräumen 19.11. (Marty): Anlass vorbei, nicht mehr posten. Text fehlt. Plätze/Warteliste am Tag prüfen | 2026-10-27 | — |
| Soteria: 3. Platz beim Flower-Hackathon, Delegation zwischen Agenten | soteria-flower-2026-09 | Personal LinkedIn | Marty | **Di 2026-12-15, 17:30** *(Kandidat: nur wenn Text bis Vorabend reviewt, sonst zurück in die Queue)* (Queue ohne Datum: Text fehlt; kommt über einen freien Slot, sobald fertig + reviewt) ~~Fr 2026-12-11, 08:30~~ ~~Sa 2026-12-05, 10:00~~ | Text zuerst; Slot erst am Vorabend, wenn reviewt | planned | — (Material: docs/content-backlog-2026-11.md) | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): aus der Queue → Di 17:30 (Post 3/3). Text Sa 12.12. Nacht, Review Mo Nacht. Cutoff Fr 18.12. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): kein Text → Datum gestrichen (Kalender-Regel: Slot nur für fertige Texte). Cutoff Fr 18.12., danach Jahresend-Hackathon-Post bzw. Januar. ⏭ 6.12. 2-Wochen-Plan: Werktag statt Wochenende (Reichweite). Cutoff 13.12. bleibt. ⏭ 3.12. 11:20: Slot ging an Dream Orchestra (fertig schlägt ungeschrieben). Kandidat für Wochenende 12./13.12.; Cutoff 13.12. 🗓 14-Tage-Plan 1.12.: als Lesson-Post (Delegation), nicht „letzten Monat…“. Cutoff = Slot: nicht fertig → skipped. ⏭ Cutoff Mi 9.12., danach skipped. Text fehlt. Quelle hackathon/collabarative_agent_hack (HANDOFF-2026-09-18.md, collab-agent). Als Lehre rahmen (Flower 1.35 hat keinen Agent-zu-Agent-Aufruf). Teammitglieder + Repo-Status klären · Alte Slots: Di 2026-12-01, 08:30 (im Scheduler einplanen in der Nacht davor; Obergrenze 17:30; ⏭ 04.11. Sichtbarkeits-Plan) Di 2026-11-17, 08:30 (Obergrenze 17:30) | 2026-12-11 | — |
| 🔍 KI unter der Lupe #1: Gateway-Skill entwickeln & messen — Claude Code → Langfuse-Tracing + Skill-Eval | langfuse-tracing | Personal LinkedIn | Marty | **Mi 2026-12-16, 13:30** *(Kandidat: nur wenn Text bis Vorabend reviewt, sonst zurück in die Queue)* (Queue ohne Datum: Text fehlt; kommt über einen freien Slot, sobald fertig + reviewt) ~~Mi 2026-12-09, 13:30~~ | Text zuerst; Slot erst am Vorabend, wenn reviewt | planned | — (Material: docs/content-backlog-2026-11.md) | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): Serie startet mit #1 (vorher war #2 am 16.12. vor #1). Text So 13.12. Nacht, Review Di Nacht. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): kein Text → Datum gestrichen (Kalender-Regel: Slot nur für fertige Texte). Cutoff Fr 18.12., danach Jahresend-Hackathon-Post bzw. Januar. 🗓 14-Tage-Plan 1.12.: Langfuse-Guide-Link vorher live prüfen. Cutoff = Slot. ⏭ 19.11. Aufräumen (Marty): in die Pipeline, Datum gestrichen. Alte Slots: Mi 18.11. 08:30 · Text fehlt. **Start der Mittwochs-Serie „KI unter der Lupe“** (⏭ 08.11. Martin): fester Header + drei Fragen: Was kann die KI tatsächlich? Wo liegen ihre Grenzen? Was bedeutet das für Unternehmen? Sprache noch offen. **Winkel (⏭ 08.11. Martin):** neue Gateway-Skill-Entwicklung mit Langfuse, Bezug auf den Workshop „Did Your Agent Actually Get Better?“ von Yevgen Schweden (GitHub JohnSchweden), ClawCamp Berlin #2, 5.11.2026 → skill-eval-starter, eigenes Issue #1 + PR #2; lokal `skill-eval/`. ❓ Welcher Gateway-Skill (kitsune-gateway?) und Namensschreibweise „John“/„Yevgen“ mit Martin klären; Schweden taggen. Vorher den Langfuse-Guide öffnen und prüfen, dass der Link noch drin ist | 2026-12-11 | — |
| Hack Day: Foto vom Tag (Kurzpost) | aibuilders-hackday-2026-11 | Personal LinkedIn | Marty | **Fr 2026-11-20, 19:00** *(Obergrenze 17:30)* | Fr 20.11. | skipped | articles/hackathons/2026-11-20-aibuilders-hackday/photo-of-day/article.md | ⏭ 26.11.: Anlass vorbei, nicht nachgeholt. Entwurf mit Lücken steht (19.11.), Lücken am Tag füllen.  Kurzpost, zählt nicht gegen 3/Woche. Fotohinweis am Eingang, keine Gesichter ohne OK | 2026-10-27 | — |
| Hack Day: Rückblick + Gewinner | aibuilders-hackday-2026-11 | Personal LinkedIn | Marty | **Mi 2026-12-02, ~08:30** | Review Di 1.12. Nacht | posted | articles/hackathons/2026-11-20-aibuilders-hackday/recap/article.md | ✅ 2.12. morgens von Marty gepostet (direkt, nicht Scheduler). Vorher ergänzt: Sponsoren Mozilla.ai/GTM Tech Week/ImageKit.io/Nebius + Preise (€1.200 cash, >€10k gesamt), Harshad (ImageKit-Track). Alte 11 Fotos (upload-linkedin/, verkleinert). Judith/Bislan ohne Tag. 🗓 14-Tage-Plan 1.12. 21:20: auf 08:30 vorgezogen (Agentic Commerce raus). 🗓 Nachtplan 1.12. (Marty: 2 Posts/Tag, „enger produzieren“): Scheduler 08:30 + 13:30. Noch nicht live (Marty 1.12.). · ✅ 26.11.: Gewinner + Mentoren aus den commIT-Posts vom 24./25.11. (Apify-Suche), 5 Fotos von commIT, Gates grün (1.893 Zeichen, Alt-Text 5/5). Posting-Seite: recap/post-images/POSTEN.html. Alter Slot Mo 23.11. 08:00 verpasst. Entwurf mit Lücken steht (19.11.), Lücken am Tag füllen.  Text fehlt. Gewinnernamen, Fotos mit Consent, Partner danken und taggen | 2026-10-27 | — |
| Agentic Commerce: „Hält das?“ (Feed) | agentic-commerce-2026-11 | Personal LinkedIn | Marty | ~~Mi 2026-12-02, 08:30~~ | — | skipped | articles/hackathons/2026-11-27-agentic-commerce/feed/article.md | ⛔️ 1.12. 21:20 (Marty): raus, kein Platz beim Hackathon — es gibt sinnvollere Posts. Feed + LI-Artikel nicht posten. 🗓 Nachtplan 1.12. (Marty: 2 Posts/Tag, „enger produzieren“): Scheduler 08:30 + 13:30. Gates grün 1.12. LinkedIn-Artikel (article/) separat, 4002 Zeichen = Artikel-Editor. | 2026-12-01 | — |
| Dream Orchestra: 3. Platz Dream Labs (Feed) | hacklab-dreamlabs-2026-11 | Personal LinkedIn | Marty | **Sa 2026-12-12, 12:00** ~~Fr 2026-12-11, 12:00~~ *(10.12. Marty: Morgen-Slots auf 12:00 getaktet)* ~~Fr 2026-12-11, 08:30~~ *(Scheduler)* ~~Mo 2026-12-07, 08:30~~ ~~Sa 2026-12-05, 10:00~~ ~~Do 2026-12-03, 08:30~~ | Review Do 10.12. Nacht → Scheduler (Foto Noel + Martin = Bild 1, geklärt 9.12.) | review | articles/hackathons/2026-11-21-hacklab-dreamlabs/feed/article.md | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): Fr verfallen → Sa 12:00 (Post 1/3), vor Show HN 15:00. Cutoff Mo 14.12. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): Mo verfallen → Fr. Marty hat das fehlende Team-Foto mit Partner → als Bild 1. Cutoff Mo 14.12. ⏭ 6.12. 16:15 (Marty): Sa nicht gepostet → Mo 08:30, Cutoff auf Mo 7.12. verlängert (danach skipped). ⏭ 3.12. 11:20 (Marty): Plan geändert — Do gehört mloda (eForms-Win + Impact-Artikel), Dream Orchestra später → Sa 5.12. 10:00 (Soteria-Slot; Dream ist fertig, Soteria ungeschrieben). ❓ Falls noch im LinkedIn-Scheduler für Do 08:30: dort löschen/umplanen. 🗓 1.12. 22:15 Optimierung: Themen pro Tag mischen (nicht 2 Hackathon-Recaps an einem Tag, nicht 3× mloda in 2 Tagen). LI-Artikel am Vortag, Feed verlinkt ihn im 1. Kommentar. 🗓 14-Tage-Plan 1.12.: vorgezogen auf Mi 13:30. LI-Artikel dazu Do 3.12. 🗓 Nachtplan 1.12. (Marty: 2 Posts/Tag, „enger produzieren“): Scheduler 08:30 + 13:30. Gates grün 1.12. Noch nicht live (Marty 1.12.). Posting-Seite POSTEN-hacks-2026-11-27.html. | ✏️ 12.12. ~06:45 (Marty): Teammitglied heißt **Leon**, nicht Noel (in Feed + Artikel korrigiert). Neu: Absatz zu Science & Startups, Berliner Startup Stipendium Batch V „Resilient Manufacturing“ (Bewerbung bis 1.2.2027, Info-Session Di 15.12. 12:00; Link im 1. Kommentar bzw. im Artikel). Feed-Gates grün (2333/3000). 2026-12-11 | — |
| AI Slop: 76 Tools für Maintainer (Medium) | ai-slop-defense-2026-11 | Medium | Marty | **So 2026-12-06, ~23:00** (Medium, im Nachtblock veröffentlichen, damit der Teaser Mo 13:30 verlinken kann) ~~Mo 2026-12-07~~ | Review ✅ 4.12. | posted | articles/tools/2026-11-ai-slop-defense/article.md | ⏭ 9.12. 01:55 (Marty, Optimierung): Marty findet den Artikel zu flach („selbst Slop“). Rework in place auf Medium (URL bleibt), Plan: So 13.12. 14–16 Uhr, Diagnose + Richtung im HANDOFF.md. Bis dahin live lassen, nicht verlinken. ✅ Live 7.12. 01:03 mit neuem Titel „What Is AI Slop, and How Do We Avoid It?“ (Marty: allgemeiner, friedlicher). 🔁 6.12. 22:00 (Marty): neu geschrieben (Sterne-Kontrast Design 300k+ vs. Proof 1★, 76 Einträge), neues Karteikarten-Cover; Review vor Live. 🏆 6.12. 20:30 (Marty): neuer Einstieg XDESIGN Best Design (Diarium) – Design-Slop sieht man sofort, Code-Slop versteckt sich; Titel/Cover gleich; Review heute Nacht vor Live. ⏭ 6.12. 16:15: Medium kann nicht planen → So-Nacht live statt Mo in der Arbeitszeit. 🗓 14-Tage-Plan 1.12.: Teaser-Feed Mo 13:30 verlinkt ihn. 🗓 Nachtplan 1.12. (Marty: 2 Posts/Tag, „enger produzieren“): Scheduler 08:30 + 13:30. Gates grün 1.12. ✍️ 1.12. Nacht neu geschrieben: These auf die Liste (72 Einträge) umgestellt, „keins führt Tests aus“ und slopprotect-Nachfragetest raus, Aufhänger pull_request_target-Sperre 2.12.; alle Links 200. 🖼 Cover 16:9 + 4:5 fertig (scripts/make-slop-cover.js). | 2026-12-01 | https://medium.com/@kaiserdata/what-is-ai-slop-and-how-do-we-avoid-it-c865818e645a |
| mloda: Medium „One Stubborn Subtotal“ | mloda-2026-10 | Medium | Marty | **So 2026-12-13, 17:30** ~~Fr 2026-12-11, ~23:00~~ (Medium live im Nachtblock) ~~Di 2026-12-08, ~23:00~~ (Medium live im Nachtblock = Artikel für Mi 9.12.) ~~Mi 2026-12-09~~ | Absätze >280 Z. kürzen + Review Fr 11.12. Nacht | review | articles/mloda/2026-10-challenge/article/article.md | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): Fr-Nacht verfallen → So 17:30 (nicht am selben Tag wie 2 LinkedIn-Recaps). ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): Di-Nacht verfallen → Fr-Nacht. 🗓 1.12. 22:15 Optimierung: Themen pro Tag mischen (nicht 2 Hackathon-Recaps an einem Tag, nicht 3× mloda in 2 Tagen). Abstand zu Impact + eForms-Gewinn (beide Do 3.12.). 🗓 14-Tage-Plan 1.12.: Artikel Mi. 🗓 Nachtplan 1.12. (Marty: 2 Posts/Tag, „enger produzieren“): Scheduler 08:30 + 13:30. Kein Feed-Slot nötig, Medium läuft unabhängig. Keine Kadenz für den mloda-Call behaupten. | 2026-12-11 | — |
| Sayproof: den Vortrag prüfen, bevor man ihn hält | sayproof-2026-10 | Personal LinkedIn | Marty | **Sa 2026-12-12, 17:30** ~~Fr 2026-12-11, 13:30~~ *(Scheduler)* ~~Di 2026-12-08, 13:30~~ ~~Sa 2026-12-12, 10:00~~ ~~Sa 2026-12-05, 13:30~~ | Review Do 10.12. Nacht · @-Mentions Nebius, NVIDIA, Tavily, ElevenLabs setzt Marty im Composer | review | articles/hackathons/2026-10-30-sayproof/feed/article.md | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): Fr verfallen → Sa 17:30 (Post 3/3), vor Cutoff So 13.12. 🔎 11.12. ~00:30 reviewt (Hook fett, Fakten + Links geprüft) → Scheduler Fr 13:30, @-Tags im Composer. ❓ Devpost-Ergebnis? ✅ 9.12.: „Tags“ = @-Mentions der Tool-Firmen im „Built with“-Teil; Empfehlung ja, Marty setzt sie beim Einplanen. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): Di verfallen → Fr 13:30. Ohne Tags bleibt der Slot frei für Frisches. ⏭ 6.12. 2-Wochen-Plan: Text ist fertig → nimmt den frühesten freien Slot statt des ungeschriebenen GLiNER2. Offen nur: @Nebius/@NVIDIA/@Tavily/@ElevenLabs taggen ja/nein. ⏭ 6.12. 16:15: Sa 5.12. nicht gepostet; Werktage sind voll (2 Feed/Tag) → Wochenende 12.12. Cutoff So 13.12. ✍️ 4.12. 00:10: Text steht (1204 Z., Gates grün), Cover = Devpost-Thumbnail. ❓ Devpost-Ergebnis, allein/Team, Tags (Nebius/NVIDIA/Tavily/ElevenLabs). 🗓 14-Tage-Plan 1.12.: kurz, Demo-Link im 1. Kommentar. Devpost-Ergebnis prüfen. Cutoff = Slot. ⏭ Cutoff Mi 9.12., danach skipped. Text fehlt. Quelle hackathons/2026/sayproof, Demo sayproof.vercel.app. Devpost-Ergebnis prüfen (Tavily / Berlin City) · Alte Slots: Di 2026-11-24, 08:30 (Obergrenze 17:30) | 2026-12-11 | — |
| Was mir 9+ Berliner Hackathons beigebracht haben | hackathon-lessons-2026 | Personal LinkedIn | Marty | **Fr 2026-12-18, 12:00** *(10.12. Marty: Morgen-Slots auf 12:00 getaktet)* ~~Fr 2026-12-18, 08:30~~ *(im Scheduler, Jahresend-Post)* ~~Do 2026-12-10, 08:30~~ | Liste der Hackathons von Marty bis Mi 16.12. · Text Mi 16.12. Nacht · Review Do 17.12. Nacht | planned | — (Material: docs/content-backlog-2026-11.md) | ⏭ 6.12. 2-Wochen-Plan: Jahresende gibt dem zeitlosen Post einen Anlass („2026 in Hackathons“). Büchli-/Apertus-Learnings gehören hier rein. Cutoff Fr 18.12. 🗓 14-Tage-Plan 1.12.: die 9 vorher namentlich listen. Cutoff = Slot. ⏭ Cutoff Mi 16.12., danach skipped. Text fehlt. Zahl „9 gewonnen“ stammt aus der eigenen Cerebras-Einreichung: vorher alle 9 namentlich auflisten · Alte Slots: Mi 2026-11-25, 08:30 (Obergrenze 17:30) | 2026-12-06 | — |
| Erinnerung 9.11. mit Ort | brm-2026-11-09 | WhatsApp-Kanal (Community) | Marty | **So 2026-11-08, 18:00** *(Obergrenze 21:00)* | Sa 7.11. | skipped | — | ⏭ Abend 9.11. vorbei (Neuordnung 11.11.). Kurz: Thema, Gäste ab 19:45, Pangea-Haus e.V., Gäste willkommen, Anmeldelink | 2026-10-27 | — |
| Agenda 9.11. + offene Rollen | brm-2026-11-09 | WhatsApp-Gruppe (Mitglieder) | Marty | **Mo 2026-11-09, 10:00** *(Obergrenze 16:00)* | So 8.11. | skipped | — | ⏭ Abend 9.11. vorbei (Neuordnung 11.11.). Quelle: Agenda-Tool (Rollen) | 2026-10-27 | — |
| Heute Abend: Erinnerung 9.11. | brm-2026-11-09 | BRM Page | Marty | **Mo 2026-11-09, 12:00** *(Obergrenze: Clubbeginn)* | So 8.11. | skipped | — | ⏭ Abend 9.11. vorbei (Neuordnung 11.11.). Kurz, Gruppenfoto, Anmeldelink | 2026-10-27 | — |
| Rückblick 9.11. + Einladung 23.11. | brm-2026-11-09 | BRM Page | Marty | Queue (Text fehlt — Text Max + Fotos 9.11.; vor dem 23.11.) | Mi 11.11. | skipped | — | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. ⏭ Cutoff Fr 20.11., danach nur die Einladung 23.11.. Text Max + Fotos 9.11. Meetup-Event 23.11. muss vorher stehen · Alte Slots: Do 2026-11-12, 12:00 | 2026-10-27 | — |
| Rückblick 9.11. kurz + Einladung 23.11. mit Ort | brm-2026-11-09 | WhatsApp-Kanal (Community) | Marty | **So 2026-11-15** | Do 12.11. ✅ | posted | articles/brm/2026-11-09/recap-whatsapp/article.md | ✅ Live (Marty bestätigt 19.11., Datum nicht genau bekannt).  Text Max + Gast Alice (geteilter Platz Stegreifrede). Foto 20261109_215112 (4 Ausgezeichnete). ✅ Alice (Gast) mit Foto einverstanden (12.11.). Grafik: recap/images/brm-2026-11-09-whatsapp.jpg (Rückblick-Stil). ❓ Uhrzeit + Meetup-Event 23.11. (Alexandra). Alte Slots: So 15.11. 18:00 | 2026-10-27 | — |
| LinkedIn-Event 23.11. anlegen + teilen | brm-2026-11-23 | BRM Page | Marty | **Mo 2026-11-16, 12:00** | So 15.11. | skipped | — | ⏭ Events + Ankündigungen macht Alexandra selbst (Neuordnung 11.11.). Gruppenfoto-Cover, „Pangea-Haus“ | 2026-10-27 | — |
| Erinnerung 23.11. mit Ort | brm-2026-11-23 | WhatsApp-Kanal (Community) | Marty | **So 2026-11-22, 18:00** | Sa 21.11. | skipped | — | ⏭ 26.11.: Anlass vorbei, nicht nachgeholt. wie 8.11. | 2026-10-27 | — |
| Agenda 23.11. + offene Rollen | brm-2026-11-23 | WhatsApp-Gruppe (Mitglieder) | Marty | **Mo 2026-11-23, 10:00** | So 22.11. | skipped | — | ⏭ 26.11.: Anlass vorbei, nicht nachgeholt. Agenda-Tool | 2026-10-27 | — |
| Heute Abend: Erinnerung 23.11. | brm-2026-11-23 | BRM Page | Marty | **Mo 2026-11-23, 12:00** | So 22.11. | skipped | — | ⏭ 26.11.: Anlass vorbei, nicht nachgeholt. Kurz, Gruppenfoto | 2026-10-27 | — |
| Rückblick 23.11. + Einladung 7.12./14.12. | brm-2026-11-23 | BRM Page | Marty | **Mi 2026-12-02, 12:00** | Di 1.12. ✅ | skipped | articles/brm/2026-11-23/recap-linkedin/article.md | ⏭ 1.12.: LinkedIn (BRM-Page) macht ab jetzt Alexandra, nicht mehr Marty. Entwurf + Grafik liegen für sie bereit. ✅ 1.12.: Text Club + Ergänzungen Marty, Grafik recap/images/brm-2026-11-23-linkedin.jpg (Fotos Drive), Gates grün (1685/3000). ❓ Namen v.l.n.r. auf dem Foto, Nachname Sebastian, Schreibweise Ömer. Nächste Abende 7.12. + 14.12. (Marty 1.12.). Alter Slot Do 26.11. verpasst. | 2026-10-27 | — |
| Rückblick 23.11. kurz | brm-2026-11-23 | WhatsApp-Kanal (Community) | Marty | **Mi 2026-12-02, 18:00** | Di 1.12. ✅ | posted | articles/brm/2026-11-23/recap-whatsapp/article.md | ✅ 1.12.: von Marty abgehakt. ✅ 1.12.: Kurzfassung 898/900, eigene 9:16-Grafik (nur Gruppenfoto). Termine als eigene Nachricht direkt danach. Offene Fragen wie LinkedIn-Zeile. Alter Slot So 29.11. verpasst. | 2026-10-27 | — |
| Einladung 7.12. + 14.12. (eigene Nachricht) | brm-2026-12-07 | WhatsApp-Kanal (Community) | Marty | **Mi 2026-12-02, 18:05** | Di 1.12. ✅ | posted | articles/brm/2026-12-07/einladung-whatsapp/article.md | ✅ 1.12.: von Marty abgehakt. Direkt nach dem Rückblick 23.11. senden. ❓ 7.12. auf Meetup prüfen, Event-Links von Alexandra. | 2026-12-01 | — |
| 🏆 mloda Call for Plugins Runde 2 gewonnen: eForms (EU-Ausschreibungen, bis zum Feld belegt) | mloda-eforms-2026-12 | Personal LinkedIn | Marty | **Do 2026-12-03, 13:30** *(im Scheduler)* | Text + Review Mi 2.12. Nacht | posted | articles/mloda/2026-12-eforms-win/feed/article.md | ✅ Live 3.12. nachmittags (Marty, nach dem Impact-Artikel; 13:30 verpasst). 🗓 1.12. 21:50 (Marty): neu, termingebunden (Gewinner 30.11., Bau 1.–15.12.). Fakten von Marty bestätigen lassen. Keine Kadenz („monthly“) behaupten. Folgepost „shipped“ nach 15.12. (außerhalb Horizont, ~Mi 16.12.). | 2026-12-01 | https://www.linkedin.com/feed/update/urn:li:activity:7534279021807718401/ |
| Kitsune MCP: Artikel (Blog) | kitsune-mcp-2026-11 | Blog | Marty | — (Queue, nächste Woche) ~~Fr 2026-12-04~~ | Review Do 3.12. Nacht | skipped | articles/tools/2026-11-kitsune-mcp/article/article.md | ⏭ 6.12. 2-Wochen-Plan: Doppelzeile: derselbe Text läuft als LinkedIn-Artikel Mo 14.12. (Zeile oben). ⏭ 3.12. 23:55: Artikel noch drafting → Fr nicht machbar; Feed geht ohne Artikel-Verweis. 🗓 14-Tage-Plan 1.12.: H1 fehlt, Titel 74/60. | 2026-12-06 | — |
| Kitsune MCP: Show HN „a live dev loop for MCP servers“ | kitsune-mcp-2026-11 | Hacker News (Show HN) | Marty | **Sa 2026-12-12, 15:00** ~~So 2026-12-06, 15:00~~ | Review Fr 11.12. Nacht | review | articles/tools/2026-11-kitsune-mcp/community/show-hn/article.md | ⏭ 6.12. 16:15: 15:00 verpasst (Sa-Nacht-Review fand nicht statt). Bleibt Wochenende, weil HN-Kommentare Stunden brauchen und Werktage S&S gehören. 🗓 4.12. 02:50 (Marty: „mehr technische Foren, nicht nur LinkedIn“): Wochenende, weil Werktag-Nachmittage Arbeitszeit S&S sind. Nach dem Posten 2 h Kommentare beantworten. Erster Kommentar steht im Entwurf. Fakten neu: 6 Registries, keine 130.000, mcp>=2. | 2026-12-04 | — |
| Kitsune MCP: Discord-Showcases (MCP Discord, Claude Developers) | kitsune-mcp-2026-11 | Discord | Marty | **Sa 2026-12-12, 22:00** ~~Sa 2026-12-12, 20:00~~ ~~So 2026-12-06, 20:00~~ | Review Fr 11.12. Nacht | review | articles/tools/2026-11-kitsune-mcp/community/discord/article.md | ⏭ 6.12. 2-Wochen-Plan: 22:00 statt 20:00: Abend 17:30–22:00 ist frei (Rhythmus). ⏭ 6.12. 16:15: folgt Show HN (braucht den HN-Link) → Sa 12.12. 🗓 4.12.: kurzer Pitch + 40-s-Video (articles/tools/2026-11-kitsune-mcp/feed/images/kitsune-reload-4x5.mp4) + HN-Link. Kanalregeln vorher lesen. | 2026-12-06 | — |
| Kitsune MCP: Reddit r/mcp „I built hot-reload for MCP servers“ | kitsune-mcp-2026-11 | Reddit r/mcp | Marty | **Do 2026-12-10, 22:00** ~~Mo 2026-12-07, 22:00~~ ~~Mo 2026-12-07, 21:00~~ | Review Do 10.12. Nacht (vor 22:00) | blocked | articles/tools/2026-11-kitsune-mcp/community/reddit-mcp/article.md | ⛔ 10.12. ~23:45 gepostet (Marty, von Hand), sofort „removed by Reddit’s filters“ → Modmail an r/mcp mit Bitte um Freigabe; nicht neu posten. Chrome-Extension darf reddit.com nicht öffnen. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): Mo 22:00 verfallen → Do 22:00. ⏭ 6.12. 2-Wochen-Plan: 22:00 = Start Nachtblock, 16:00 US-Ostküste. 🗓 4.12.: persönliche Geschichte + Video, Erklärung im ersten Kommentar. Regeln von r/mcp prüfen (Self-Promotion). | 2026-12-06 | — |
| Kitsune MCP: Reddit r/ClaudeAI „my agent tests the tools it writes“ | kitsune-mcp-2026-11 | Reddit r/ClaudeAI | Marty | **So 2026-12-13, 22:00** ~~Mi 2026-12-09, 22:00~~ ~~Mi 2026-12-09, 21:00~~ | Review Mi 9.12. Nacht (vor 22:00) | review | articles/tools/2026-11-kitsune-mcp/community/reddit-claudeai/article.md | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): Mi 9.12. nicht gepostet → So 22:00 (16:00 US-Ost). r/mcp-Modmail abwarten; anderer Text als r/mcp. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): bleibt. ⏭ 6.12. 2-Wochen-Plan: 22:00 statt 21:00 (Rhythmus). 🗓 4.12.: Claude-Code-Winkel, anderer Text als r/mcp. Flair/Regeln prüfen. | 2026-12-11 | — |
| Kitsune MCP: cursor.directory eintragen | kitsune-mcp-2026-11 | Verzeichnis | Marty | — (jederzeit, 5 Min) | Texte stehen | planned | — (Entwurf: ~/claude-projects/KitsuneMCP/docs/internal/launch/submissions-2026-11.md) | 🗓 4.12.: letztes fehlendes Verzeichnis. Kurztext in submissions-2026-11.md (Fakten 4.12. aktualisiert). | 2026-12-04 | — |
| Dream Orchestra: LinkedIn-Artikel | hacklab-dreamlabs-2026-11 | Personal LinkedIn (Artikel) | Marty | **Sa 2026-12-12, 11:55** ~~Fr 2026-12-11, 11:55~~ *(10.12. Marty: Morgen-Slots auf 12:00 getaktet)* ~~Fr 2026-12-11, 08:25~~ (LinkedIn-Artikel, Scheduler) ~~Mo 2026-12-07, 08:25~~ (LinkedIn-Artikel, Scheduler, kurz vor dem Feed) ~~Sa 2026-12-05~~ ~~Do 2026-12-03~~ ~~Mi 2026-12-02~~ | Review Do 10.12. Nacht | review | articles/hackathons/2026-11-21-hacklab-dreamlabs/article/article.md | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): Fr verfallen → Sa 11:55, kurz vor dem Feed. Cutoff Mo 14.12. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): Mo verfallen → Fr. Cutoff: geht er bis Mo 14.12. nicht raus → skipped (Event dann 3+ Wochen alt). ⏭ 6.12. 16:15: mit dem Dream-Feed auf Mo 7.12. Cutoff Mo 7.12. ⏭ 3.12. 11:20 (Marty): mit dem Dream-Feed auf Sa 5.12. Cutoff So 6.12. ⏭ 2.12. ~19:30 (Marty): auf Do 3.12. verschoben, Mi-Abend ging an cleandrive. Do-Feed 08:30 verweist im 1. Kommentar auf diesen Artikel → Artikel möglichst vor 08:30 live, sonst Feed-Kommentar ohne „Full story“ und Link später als Antwort nachreichen. Cutoff: Fr 4.12., danach skipped. 🗓 1.12. 22:15 Optimierung: Themen pro Tag mischen (nicht 2 Hackathon-Recaps an einem Tag, nicht 3× mloda in 2 Tagen). 🗓 14-Tage-Plan 1.12.: Artikel-Editor, Feed-Gates (Länge/Hashtags) gelten nicht. | ✏️ 12.12. ~06:45 (Marty): Teammitglied heißt **Leon**, nicht Noel (in Feed + Artikel korrigiert). Neu: Absatz zu Science & Startups, Berliner Startup Stipendium Batch V „Resilient Manufacturing“ (Bewerbung bis 1.2.2027, Info-Session Di 15.12. 12:00; Link im 1. Kommentar bzw. im Artikel). Feed-Gates grün (2333/3000). 2026-12-11 | — |
| AI Builders: Abschied + Übergabe (seit 1.12. raus) | aibuilders-farewell-2026-12 | Personal LinkedIn | Marty | ~~Fr 2026-12-04, 13:30~~ | Text Mi 2.12. Nacht · Review Do 3.12. Nacht | skipped | — (neu) | ⛔️ 3.12. 23:55 (Marty): kein AI-Builders-Abschiedspost — bleibt im Ökosystem verbunden. Slot an Neue Rolle (S&S). 🗓 14-Tage-Plan 1.12.: Anlass ist jetzt. Luc, Arthur, Co-Hosts danken, Hack Day als Höhepunkt. Cutoff = Slot. | 2026-12-01 | — |
| AI Slop: Teaser (Feed) | ai-slop-defense-2026-11 | Personal LinkedIn | Marty | **Mo 2026-12-14, 17:30** *(Kandidat: nur wenn Text bis Vorabend reviewt, sonst zurück in die Queue)* (blocked: erst nach Artikel-Überarbeitung; Ziel KW 51, Cutoff Fr 2026-12-18) ~~Mi 2026-12-09, 13:30~~ ~~Mo 2026-12-07, 13:30~~ | Artikel-Rework So 13.12. 14:00–16:00 · Teaser neu schreiben (Hook „Last Saturday“ ist dann veraltet) · Review am Vorabend | blocked | articles/tools/2026-11-ai-slop-defense/feed-post.md | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): Teaser nach dem Rework So 14–16 → Mo 17:30 (Post 3/3). ⏭ 9.12. 01:55 (Marty, Optimierung): NICHT posten. Marty: der Artikel „ist selbst Slop“, nicht tief genug, um ihn auf LinkedIn zu verlinken. Erst Rework, dann neuer Teaser. Sterne-Check 9.12. 01:45: weiterhin 1 Stern (latch 0, proofcheck 1, delivery-verifier 0, failfirst 0, testdelta 0). ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): Mo 13:30 verfallen, ready → Mi 13:30. Hook nennt XDESIGN; der XDESIGN-Artikel folgt Do 08:30 und erzählt die ganze Geschichte. 🏆 6.12. 20:30 (Marty): Hook neu = XDESIGN-Sieg, Gates grün (1.388 Z.); vor Mo 13:30 erneut reviewen. ✏️ 4.12. 00:30: Hook entfettet + Schlussfrage → ✅ 5.12. nachgeprüft.  🗓 14-Tage-Plan 1.12.: ✍️ 1.12. Nacht neu (Hook: 5 Proof-Tools, 1 Stern), alle Gates grün. Medium-Link im 1. Kommentar, Listen-Link optional im 2. | 2026-12-11 | — |
| 🏆 XDESIGN: Best Design mit Diarium (LinkedIn-Artikel) | xdesign-2026-12 | Personal LinkedIn (Artikel) | Marty | **Do 2026-12-10, 10:00** *(Marty postet direkt; 08:30 verschlafen)* ~~Do 2026-12-10, 08:30~~ (LinkedIn-Artikel, Scheduler) | ✅ Text komplett 9.12. (Marty: Bücher, Regal, Papier = sein Design; Team = Filip + Marty) · Review Mi 9.12. Nacht → Scheduler | posted | articles/hackathons/2026-12-05-xdesign-diarium/article/article.md | ✅ Live 10.12. (Marty, von Hand; URL fehlt noch). ✅ 9.12.: Platzhalter ersetzt, „Comment bound“ raus (Engagement-Köder). 🆕 9.12.: frischester Anlass (Sieg 5.12.), Text fertig bis auf [Teammate name] + eine Zeile über sie/ihn. Bilder post-images/01–06, Alt-Texte alt-texts.txt, Anleitung HOW-TO-POST.md. ✅ 9.12. Apify-Recherche: FINDINGS-apify-2026-12-09.md + event-photos/ (Credit nötig); Veranstalter = XDesign Club (nicht „CODE Events“, korrigiert), Grand Prize = Wunderbuch, Jury + Hashtags ergänzt. Partnerfoto Dream Orchestra: fotos-linkedin/Leon-Martin.jpg → Bild 1. Cutoff Fr 11.12. — danach wird er zum Altbestand. | 2026-12-09 | — |
| Agenten & Preise: Medium-Langfassung | apart-collusion-2026-10 | Medium | Marty | **So 2026-12-13, 12:00** (Medium, Wochenende, Do-Block) ~~Mi 2026-12-09, ~23:00~~ (Medium live im Nachtblock) ~~Mo 2026-12-07, ~23:00~~ (Medium live im Nachtblock, Medium plant nicht) ~~Di 2026-12-08~~ | Review Sa 12.12. Nacht oder So vor 12:00 | review | articles/research/2026-10-apart-pricing/article/article.md | ⏭ 9.12. 01:55 (Marty, Optimierung): von Mi-Nacht auf So 12:00: der Feed-Post hängt nicht daran, und Mi-Nacht wird für XDESIGN-Review + einen neuen Text gebraucht. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): Mo-Nacht verfallen → Mi-Nacht, damit der Feed-Post Do 13:30 verlinken kann. ⏭ 6.12. 2-Wochen-Plan: vor dem Feed Di 08:30. ✍️ 4.12. 03:45: aus publisher-kit §2 übernommen (Zahlen aus FINAL-PDF), Titel auf 33 Z. gekürzt, 2 Bilder mit Alt-Text. 🗓 14-Tage-Plan 1.12. Cutoff = Slot. | 2026-12-06 | — |
| Science & Startups: Ökosystem #1 | science-startups-2026-12 | Personal LinkedIn | Marty | **Do 2026-12-17, 13:30** *(nur mit Arbeitgeber-OK + Quelle bis Mo 14.12.)* ~~Do 2026-12-10, 13:30~~ | OK + Quelle bis Mo 14.12. · Text Di 15.12. Nacht · Review Mi 16.12. Nacht | blocked | — (neu) | ⏭ 6.12. 2-Wochen-Plan: blocked bis Arbeitgeber-OK für Ökosystem-Posts + Zahlenquelle (Report-PDF). Ohne beides geht der Slot an die Queue. 🗓 14-Tage-Plan 1.12.: erst nach Ankündigung 7.12.; Social-Media-Regeln des Arbeitgebers klären. | 2026-12-06 | — |
| protect-against-force-pushes: „Ein Agent-Befehl kann jedes Repo löschen“ | force-push-2026-12 | Personal LinkedIn | Marty | **Di 2026-12-15, 12:00** *(10.12. Marty: Morgen-Slots auf 12:00 getaktet)* ~~Di 2026-12-15, 08:30~~ *(im Scheduler)* ~~Fr 2026-12-11, 08:30~~ | Text Do 10.12. Nacht (vorgezogen) · Review So 13.12. → Scheduler | review | articles/tools/2026-12-force-push-protection/feed/article.md | ✍️ 10.12. Nacht: Text geschrieben (Quelle GitHub-Repo, Fakten gegen Skript geprüft), Bild = Repo-Diagramm. ❓ Auslöser-Satz + Bild okay? → Review So 13.12. ⏭ 6.12. 2-Wochen-Plan: ⚠ products/protect-against-force-pushes liegt im cleandrive-Archiv → GitHub-README nehmen oder fetchen. 🗓 14-Tage-Plan 1.12. Cutoff = Slot. | 2026-12-06 | — |
| GitHub Stars Analyzer: 3D-Karte deiner Stars | stars-analyzer-2026-12 | Personal LinkedIn | Marty | **Fr 2026-12-18, 13:30** *(Kandidat: nur wenn Text bis Vorabend reviewt, sonst zurück in die Queue)* (Queue ohne Datum: Text fehlt; kommt über einen freien Slot, sobald fertig + reviewt) ~~Fr 2026-12-11, 13:30~~ | Text zuerst; Slot erst am Vorabend, wenn reviewt | planned | — (Quelle products/github-stars-analyzer) | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): aus der Queue → Fr 13:30 (Post 2/3). Text Mi Nacht, Review Do Nacht. ⏭ 9.12. Umbau (Marty: seit Mo nichts gepostet): kein Text → Datum gestrichen (Kalender-Regel: Slot nur für fertige Texte). Cutoff Fr 18.12., danach Jahresend-Hackathon-Post bzw. Januar. 🗓 14-Tage-Plan 1.12.: visuell, Video/GIF. Cutoff = Slot. | 2026-12-11 | — |
| Wochenende 12./13.12.: frei für Frisches | — | Personal LinkedIn | Marty | **Sa 2026-12-12 / So 2026-12-13** | Vorabend 20:00 | skipped | — | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): Wochenende jetzt belegt (Dream, Show HN, Sayproof · Medium ×2, r/ClaudeAI). Bewusst leer (Regel: ein Slot/Woche frei). Kandidat: Zwischenzug (Schach ↔ KI). | 2026-12-11 | — |
| Science & Startups: Ökosystem #2 | science-startups-2026-12 | Personal LinkedIn | Marty | — (Queue, erst wenn #1 gelaufen ist) ~~Mo 2026-12-14, 08:30~~ | — | planned | — (neu) | ⏭ 6.12. 2-Wochen-Plan: aus dem Datum genommen: #1 ist noch blockiert. 🗓 14-Tage-Plan 1.12. | 2026-12-06 | — |
| free-llm-proxy-router: „Freie LLMs, ein Endpoint“ | free-llm-2026-12 | Personal LinkedIn | Marty | **Mi 2026-12-16, 12:00** *(10.12. Marty: Morgen-Slots auf 12:00 getaktet)* ~~Mi 2026-12-16, 08:30~~ *(im Scheduler)* ~~Mo 2026-12-14, 13:30~~ | Text So 13.12. Nacht · Review Di 15.12. Nacht | planned | — (Quelle products/free-llm-proxy-router) | 🗓 14-Tage-Plan 1.12. Cutoff = Slot. | 2026-12-06 | — |
| Mia: der Care-Companion, den ich nicht eingereicht habe | mia-2026-12 | Personal LinkedIn | Marty | **Mo 2026-12-14, 13:30** *(im Scheduler)* ~~Di 2026-12-15, 08:30~~ | Text Mi 9.12. Nacht (vorgezogen) · Review So 13.12. → Scheduler | planned | — (Quelle hackathons/2026/mia-alexa-care-companion) | 🗓 14-Tage-Plan 1.12.: ehrliche Lesson. Cutoff = Slot. | 2026-12-06 | — |
| Speech Prep Studio (Toastmasters × Tooling) | speech-prep-2026-12 | Personal LinkedIn | Marty | **Di 2026-12-15, 13:30** *(im Scheduler)* | Text Sa 12.12. Nacht · Review Mo 14.12. Nacht | planned | — (Quelle speech-prep-studio) | 🗓 14-Tage-Plan 1.12. Cutoff = Slot. | 2026-12-06 | — |
| 🔍 KI unter der Lupe #2: Agnostic agents — kein Tool, keine Maschine, kein Anbieter heiraten | ki-unter-der-lupe | Personal LinkedIn | Marty | **Mi 2026-12-23, 13:30** ~~Mi 2026-12-16, 13:30~~ *(im Scheduler)* | Text Mo 14.12. Nacht · Review Di 15.12. Nacht | planned | articles/personal/_ideas/ki-unter-der-lupe-agnostic/article.md | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): → eine Woche nach #1 (Serienreihenfolge). 🗓 6.12. 2-Wochen-Plan: Mittwochs-Serie, Folge 2. Idee liegt, Text fehlt. Cutoff = Slot. | 2026-12-11 | — |
| Zwischenzug: Schach-Trainingsdossier (2171 FIDE → GM) — Schach ↔ KI | zwischenzug-2026-12 | Personal LinkedIn | Marty | **Do 2026-12-17, 12:00** *(10.12. Marty: Morgen-Slots auf 12:00 getaktet)* ~~Do 2026-12-17, 08:30~~ *(im Scheduler)* | Text Di 15.12. Nacht · Review Mi 16.12. Nacht | planned | — (Quelle products/zwischenzug) | 🗓 6.12. 2-Wochen-Plan: persönlich, aus der Reserve. Elo-Zahl vorher gegen FIDE-Profil prüfen. Cutoff = Slot. | 2026-12-06 | — |
| Fr 18.12. 13:30 + Wochenende 19./20.12.: frei für Frisches | — | Personal LinkedIn | Marty | **Fr 2026-12-18, 13:30 / Sa 2026-12-19 / So 2026-12-20** | Vorabend | planned | — | ⏭ 11.12. 3-Posts/Tag-Plan (Marty: Fr nichts gepostet; Slots 12:00 · 13:30 · 17:30): Fr 18.12. 13:30 → GitHub Stars Analyzer. Frei bleibt nur Sa/So 19./20.12. 🗓 6.12.: freier Slot KW 51 (Regel). Vor Weihnachten sinkt die Reichweite → starke Posts liegen davor. | 2026-12-11 | — |
| Rückblick 7.12. kurz + Erinnerung 14.12. mit Ort | brm-2026-12-07 | WhatsApp-Kanal (Community) | Marty | **So 2026-12-13, 18:00** | Text Sa 12.12. Nacht | planned | — | 🗓 6.12.: Fotos 7.12. nur Gruppen, Consent-Hinweis. Ort Pangea-Haus, 19:00. | 2026-12-06 | — |
| Rückblick 14.12. kurz + nächster Termin | brm-2026-12-14 | WhatsApp-Kanal (Community) | Marty | **So 2026-12-20, 18:00** | Text Sa 19.12. Nacht | planned | — | 🗓 6.12.: ❓ nächster Clubabend (28.12. oder Januar?) bei Alexandra / Meetup klären. | 2026-12-06 | — |

#### Queue ohne Datum (kommt an die Reihe, sobald fertig, über den freien Slot der Woche)

| story | group | channel | owner | target_datetime | ready_by | status | source_article | blocker | last_verified | live_url |
|---|---|---|---|---|---|---|---|---|---|---|
| mloda Call for Plugins: alter Feed-Post | mloda-challenge-2026-10 | Personal LinkedIn | Marty | Queue — Vorschlag `skipped` | — | skipped | articles/mloda/2026-10-challenge/feed/article.md | Cutoff 29.10. erreicht → skipped. Ersetzt durch den Impact-Artikel. (gleiche Geschichte, veralteter Stand „PR open“). Zweimal verschoben (22. → 26. → 27.10.). Cutoff: Do 29.10., danach `skipped` | 2026-10-27 | — |
| mloda: Medium-Artikel „One Stubborn Subtotal“ | mloda-challenge-2026-10 | Medium | Marty | Queue, frühestens KW 46 | — | skipped | articles/mloda/2026-10-challenge/article/article.md | ⏭ 6.12. 2-Wochen-Plan: Doppelzeile: datierte Zeile Di 8.12. Nacht gilt. Technische Tiefe für Entwickler, könnte den Impact-Artikel ergänzen. Vorher „PR open“ → „merged 25 Oct, mloda-registry 0.11.0“ und „funded“ → „backed“. Cutoff: Ende November, danach `skipped` | 2026-12-06 | — |
| mloda-Grant: Medium-Artikel | mloda-plugin-grant | Medium | Marty | — | — | skipped | articles/mloda/2026-10-plugin-grant/article/article.md | ⛔️ 1.12.: Cutoff Ende November vorbei, überschneidet sich mit „One Stubborn Subtotal“. Überschneidet sich mit dem Challenge-Post → nur Medium, kein Feed-Post. ⚠️ „funds one … a month“ verstößt gegen die No-Kadenz-Regel; Titel 100/60. Cutoff: Ende November, danach `skipped` | 2026-10-27 | — |
| cleandrive: Feed-Post | cleandrive-2026-11 | Personal LinkedIn | Marty | **Mi 2026-12-02, bis 17:30** (direkt, nach npm publish 0.3.0) | Review Di 1.12. Nacht | posted | articles/tools/2026-11-cleandrive/article.md | ✅ Live Mi 2.12. ~19:15 (Marty bestätigt; URL nachtragen). Mit Illustration als Bild 1 + Dashboard als Bild 2, Hackathon-Zeile, Unicode-Styling. Erster Kommentar: npx-Befehl + Repo-Link. npm publish 0.3.0 noch offen (Marty, Classifier blockte). ⏭ 2.12. 13:55 (Marty): 13:30 verpasst wegen Release → heute bis 17:30. v0.3.0 auf GitHub (c677d13, Tag v0.3.0), npm publish wartet auf Martys Login. 🗓 1.12. 22:15 Optimierung: Themen pro Tag mischen (nicht 2 Hackathon-Recaps an einem Tag, nicht 3× mloda in 2 Tagen). 🗓 14-Tage-Plan 1.12.: Do 08:30. 🗓 Nachtplan 1.12. (Marty: 2 Posts/Tag, „enger produzieren“): Scheduler 08:30 + 13:30. · 25.11.: Text allgemein für alle Devs umgeschrieben (Docker nur als Problem, Linux „next“, „Free and open source (MIT)“, Schlussfrage Swap). Vor dem Posten: npm-Version = Repo-Stand, Behauptungen gegen README prüfen. Gates grün (1.525 Zeichen, Hook 100/210, Alt-Text 1/1). Nur noch Martys Review. Cutoff Mo 30.11. | 2026-11-11 | — |
| Rückblick 12.10. für die Homepage | brm-2026-10-12 | BRM Website | Marty | ~~So 2026-12-06~~ | — | skipped | articles/brm/2026-10-12/recap-website/article.md | ⛔️ 1.12. 21:35 (Marty): BRM-Rückblicke (auch Homepage) macht Alexandra, nicht Marty. 🗓 14-Tage-Plan 1.12. Zeitlos, kein Feed-Timing. Einfach hochladen, wenn Zeit ist | 2026-10-27 | — |
| Rückblick 28.9. für die Homepage | brm-2026-09-28 | BRM Website | Marty | Queue, jederzeit | — | skipped | articles/_archive/brm/2026-09-28/recap-website/article.md | ⛔️ Aufräumen 19.11. (Marty): nicht mehr posten. Zeitlos, kein Feed-Timing | 2026-10-27 | — |

**Aufräumen (kein Slot, Vorschlag zur Freigabe):** Die September-Altlasten (Rückblick 14.9. LinkedIn/WhatsApp,
Rückblick 28.9. LinkedIn/WhatsApp, Event teilen 12.10.) und die ruhenden Sommer-Entwürfe (first-english-speech,
brm-2026-08-24-*, clickhouse-trigger-hackathon, toastmasters-pr-coordinator, toastmasters-tga-workshop-webseite,
brm-clubabend-ankuendigung, brm-sommerfest, welcome-linkedin-post, untitled) sind vom Anlass überholt → `skipped`.
Erst nach Martys OK, dann sind auch die Befunde von `npm run check` weg.

## Wiederkehrender Horizont

| group | Datum | Uhrzeit | Status |
|---|---|---|---|
| brm-2026-09-14 | Mo 14.09.2026 | time-unconfirmed | planned |
| brm-2026-09-28 | Mo 28.09.2026 | time-unconfirmed | planned |
| brm-2026-10-12 | Mo 12.10.2026 | time-unconfirmed | planned |
| brm-2026-10-26 | Mo 26.10.2026 | time-unconfirmed | planned |
| brm-2026-11-09 | Mo 09.11.2026 | Gäste 19:45 (vorher Mitgliederversammlung) | planned |
| brm-2026-11-23 | Mo 23.11.2026 | 19:00 (gegen Meetup prüfen) | planned |
| brm-2026-12-07 | Mo 07.12.2026 | 19:00 (Marty 1.12.; Meetup prüfen) | planned |
| brm-2026-12-14 | Mo 14.12.2026 | 19:00 (Meetup) | planned |

Alle vier sind der 2. bzw. 4. Montag des Monats und gegen einen echten Kalender geprüft.
Vor Aufnahme in den aktiven Kalender jeweils gegen die Meetup-Occurrence verifizieren.

~~Ort für alle vier: X-Group, Düsseldorfer Straße 76~~ → **ab 14.9.: Pangea-Haus e.V., EG, Trautenaustraße 5, 10717 Berlin** (Umzug, Stand 25.9.). Uhrzeit 19:00, Einlass 18:45, Ende ca. 21:30. Sie brauchen daher
je drei Posten statt vier — Einladung, Erinnerung mit Ort, Recap. Keine Ortsentscheidung.

---

## Offene Zeit-Blocker

1. ~~Startzeit des BRM-Clubabends~~ — **geklärt am 2026-08-03: Beginn 19:00 Uhr, Einlass 18:45.**
   Diese Zeit gilt für alle BRM-Occurrences und gehört in jede Meetup-Occurrence und jede
   Einladung. Die öffentlich kursierende Angabe 18:30 ist falsch und sollte, wo sie in
   Verzeichnissen steht, korrigiert werden.
2. **First Berlin: 18:45 Uhr, St. Lukas Church, Bernburger Str. 4, 10963 Berlin.**
   **Marty ist dort Gast, nicht Mitglied — Heimatclub ist Berliner Rhetorikmeister** (geklärt
   2026-08-05). Folge fürs Texten: auf öffentlichen Kanälen wird nicht zu einem First-Berlin-Abend
   eingeladen, weil Marty nicht im Namen eines fremden Clubs sprechen kann. In der
   BRM-Mitgliedergruppe ist der Hinweis auf Gäste in Ordnung.
   Bestätigt über Toastmasters International (Club 5872, 1. & 3. Mittwoch). Der 5.8. ist der
   1. Mittwoch im August. Der in der Strategie zitierte Meetup-Event-Link liefert 404 und die
   Gruppe zeigt keine kommenden Events — die Zeitangabe stützt sich auf das Clubprofil.
3. ~~Bilt-Live-Status~~ — **geklärt am 2026-08-03: noch nicht veröffentlicht, geht heute
   08:00 raus.** Bewusste Abweichung vom Di–Do-Fenster: Der Beitrag ist freigegeben und
   fertig, ein Tag Verzug bringt nichts. Damit gilt die persönliche Kette dahinter
   unverändert (Reflexion 6.8., Cognee 11.8., Agent Multiverse 13.8.).
   Nach dem Posten: `live_url` und tatsächliche Uhrzeit hier eintragen, Frontmatter auf
   `posted` setzen, und in der ersten Stunde auf Kommentare antworten.

4. ~~AI Builder am 18.8. ist komplett unspezifiziert~~ — **geklärt am 2026-08-11, alle fünf
   Angaben gegen `luma.com/berlin-aug18` verifiziert** (Martys Ansage: „scrape luma"):

   | Angabe | Wert |
   |---|---|
   | Titel | AI Builders Berlin — RAG & Agents Edition |
   | Zeit | **Di 18.8.2026, 17:30–21:00** (Wochentag gegengeprüft ✓) |
   | Ort | **CIC Berlin, Lohmühlenstraße 65, 12435 Berlin** |
   | Anmeldung | offen, pay-what-you-want · Studierende/Bootstrapper frei |
   | Format | Demos + Talks (Agent-Frameworks, RAG, semantische Suche) + Networking, Pizza |
   | Hosts | Simon Schreiner, **Martin Kaiser**, Arthur Poot, Lingkesh Vijaya Kumar, Andrei Mărcuţ |

   🔑 **Der Blocker war acht Tage lang keine Recherche, sondern eine Frage.** Die Seite war
   die ganze Zeit öffentlich; niemand hat sie geöffnet. Das ist die teuerste Sorte Blocker,
   weil sie wie Arbeit aussieht und keine ist. **Lehre für den Plan:** ein Eintrag, dessen
   Blocker „Angaben fehlen" heißt, bekommt ab jetzt eine Quelle in die Zeile — Link, Person
   oder Seite. Ein Blocker ohne benannte Quelle ist nur ein Zettel.

   ⚠️ **Marty ist erstmals Host, nicht Gast** (seine Ansage 11.8.: „ich bin das erste mal
   host deshalb linkedin post"). Das ist der Anlass des Posts und steht in seiner ersten
   Zeile. Es verändert auch das Angebot am Schluss: Leute zusammenbringen kann nur, wer den
   Abend mitverantwortet.

   ⚠️ **CIC Berlin ist derselbe Ort wie der Berlin-Hub des Apart-Sprints (14.–16.8.).** Wenn
   der Activation-Forensics-Post am Do darauf Bezug nimmt: nicht zweimal dieselbe Adresse
   feiern.

5. ~~Ort des BRM-Clubabends~~ — **geklärt am 2026-08-08 für alles ab dem 24.8.: X-Group, fest.**
   Marty: *„ab 24.08 sind wir wieder ständig in der X-Group, da es zu früh dunkel wird."*
   Damit verschwindet ein ganzer wiederkehrender Posten aus dem Plan: die Ortsentscheidung am
   Nachmittag des Clubabends. Sie war nie eine Nachricht, sondern der Ersatz für eine fehlende
   Information — sobald der Ort feststeht, gehört er in die Meetup-Occurrence und in die
   Sonntags-Erinnerung, nicht in eine eigene Nachricht am Tag selbst.

   **Der 10.8. war der letzte Termin mit offenem Ort — entschieden am 10.8.: draußen, Preußenpark**
   (Marty, 16:39). Damit ist die Ortsentscheidung ein für alle Mal aus dem Plan: ab dem 24.8.
   gilt X-Group. ⚠️ Was dabei aufgefallen ist und offen bleibt: **„Preußenpark" ist keine
   Wegbeschreibung.** Der Park hat mehrere Eingänge, Mitglieder finden die Gruppe, ein Gast
   nicht. Solange draußen getagt wird, braucht die Ortszeile einen benannten Treffpunkt —
   sonst ist der Gästeaufruf im Kanal ein Versprechen, das der Ort nicht hält.

   Der Entscheid fiel ab dem 8.8. sonntags statt montags.
   Ab dem 24.8. gilt X-Group durchgehend, auch für den wiederkehrenden Horizont. Sollte im
   Frühjahr wieder draußen getagt werden, kommt die Zeile zurück — dann als bewusste
   Wiedereinführung, nicht als Altlast, die nie gestrichen wurde.

## Bildrechte — Event-Fotos AI Agents Hackathon / Berlin Blockchain Week

Die Fotosammlungen der Veranstalter (Google Drive und
`pranavaryafilmproduction.pixieset.com`, Sammlung „aisummithackathon", PIN 1752) stehen
**nicht** zur freien Nutzung. Copyright und Veröffentlichungsrechte liegen bei **Flextag**
und **Felix Ritz**. Die Erlaubnis zu posten gilt ausdrücklich nur bei sichtbarer und
korrekter Nennung:

| Plattform | Zu nennen |
|---|---|
| LinkedIn | `Felix500` · `company/flextagio` |
| X | `FreedomToType` · `Flextag` |
| Instagram | `felixyz.23` · `Flextag.io` |

**Regel, nicht Empfehlung (Marty, 2026-08-06):** Wer diese Fotos verwendet, nennt den
Fotografen — immer. Die Nennung gehört **in den Post-Text selbst**; erster Kommentar und
Alt-Text erfüllen die Auflage nicht. Ist ein Beitrag bereits ohne Nennung draußen, wird er
**nachträglich bearbeitet**, nicht gelöscht und nicht ignoriert.

Damit das keine Gedächtnisfrage bleibt, ist es geprüft: `docs/image-rights.json` führt die
betroffenen Dateien (per EXIF identifiziert: Sony ILCE-7SM2 und Canon EOS R7, 19.–20.6.),
und `npm run check` meldet **HIGH**, sobald ein Artikel eines dieser Bilder anhängt, ohne
„Felix Ritz" und „Flextag" im Text zu führen. Neue Fotoquellen mit Auflagen kommen dort
als weiterer Eintrag dazu.

Im Zweifel eigene Grafiken verwenden — für den THEMIS-Post reicht `docs/architecture.png`
aus dem Repo vollständig aus.

## Kollisionsprüfung (2026-08-03)

- Kein Datum trägt zwei persönliche LinkedIn-Posts. ✓
- Keine Woche trägt mehr als zwei persönliche LinkedIn-Posts. ✓
- Jede BRM-Occurrence hat genau eine Meetup-Zeile und ein einheitliches `group`. ✓
- Alle Wochentagsangaben gegen den Kalender 2026 geprüft. ✓
- Einladungsvorlauf 5 Tage, WhatsApp-Erinnerung 24 h, Recap 24 h — durchgehend gleich. ✓
