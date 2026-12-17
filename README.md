# Mausi

Euer privater Zyklus-Kalender für zwei. Sie trägt ihren Zyklus ein und sieht, was ihrem Körper gerade guttut. Er sieht, wo sie im Zyklus ist, wie es ihr wahrscheinlich geht und wie er helfen kann. Dazu kann man sich Fotos und kleine Grüße schicken.

Die App läuft im Browser auf jedem Handy, lässt sich auf den Home-Bildschirm legen und synchronisiert über ein eigenes privates Daten-Repo (siehe unten). Es gibt keinen fremden Server, kein Tracking und keine Werbung.

## Was die App kann

**Für sie**
- Zyklus als Perlenkette: jede Perle ein Tag, farbig nach Phase, heute hervorgehoben
- Alle Phasen (Periode, Follikelphase, Eisprung, Lutealphase, Vor der Periode) mit Datum für den aktuellen Zyklus
- Periode mit einem Tipp eintragen, Vorhersage für die nächste Periode mit Spanne und für die fruchtbaren Tage
- Optional Ovulationstest oder Temperatur eintragen, dann erkennt die App den echten Eisprung
- Eintragen mit selbst gezeichneten Bärchen-Kacheln, getrennt nach **Kopf und Herz** (30 Gefühle: gute, schwere, im Kopf, mit anderen), **Körper** (Schmerzen mit Stärke, Bauch, Haut und Appetit, Blutung in vier Stufen, Schlaf in Stunden) und **Gewohnheiten** zum Abhaken (Vorschläge plus eigene). Dazu ein Tagebuch. Über die Wochenleiste lassen sich auch vergangene Tage nachtragen.
- Nach dem Eintragen eine kurze Antwort: Sie greift auf, was sie angekreuzt hat, ordnet es ein (am liebsten mit ihren eigenen früheren Zyklen, sonst mit der Phase) und gibt eine kleine Idee. Keine Hormon-Erklärungen, kein Kleinreden. Nach vielen schweren Tagen ein behutsamer Hinweis, mit jemandem zu reden.
- Gewohnheiten-Tracker im Kalender: ein Punkt pro Tag im aktuellen Zyklus, und in welcher Phase ihr was am leichtesten fällt
- Rückblick alle drei Monate: Gefühle je Phase, Kurve für Stimmung und Energie im Vergleich zum Quartal davor, was sich verändert hat, Gewohnheiten und Schlaf. Gutes zuerst, kein Vergleich mit anderen. Im neuen Quartal erscheint auf „Heute“ ein Hinweis.
- Vorschau „Was diese Tage oft bringen“ und „Die nächsten Tage“. Sie passt sich nach ein paar Zyklen an ihre eigenen Einträge an.
- Essen nach Zyklusphase mit Tageswerten der Deutschen Gesellschaft für Ernährung, Lebensmitteln und Gericht-Ideen
- Tipps aus Studien, einfach erklärt, mit Quelle und einer Kennzeichnung, wie sicher das Ergebnis ist
- „Heute wünsche ich mir …“: Wünsche, die er sofort sieht
- Sie entscheidet, was er sehen darf: Zyklus, Stimmung und Gefühle, Lust, Körper, Gewohnheiten (anfangs aus), Tagebuch (anfangs aus)

**Für ihn**
- Wo sie im Zyklus ist, wie es ihr wahrscheinlich geht, ihre Wünsche und (wenn sie es freigibt) ihre Einträge
- „Was du heute tun kannst“: Tipps passend zu Phase, Beschwerden und Wünschen, viele mit Studie
- Was er für sie kochen kann, mit Zutaten, Mengen und Zubereitung
- Fotos und Grüße schicken, mit „gelesen“ und Herz

**Mit dem Vorratsplaner**
- Jedes Gericht hat Zutaten mit Mengen (für 2 Portionen, umstellbar) und die Zubereitung
- „Zutaten auf die Einkaufsliste“: Mausi schaut im Vorratsplaner nach, was daheim ist oder schon auf der Liste steht, und setzt nur den Rest auf die Einkaufsliste
- Das Gericht wird dort als Rezept gespeichert, damit „Gekocht“ den Vorrat abzieht
- Lebensmittel (Linsen, Kürbiskerne, Lachs …) mit einem Tipp auf die Liste, ✓ zeigt, was schon daheim ist

## Einrichten

Es gibt zwei Repos:

| Repo | Sichtbarkeit | Inhalt |
|---|---|---|
| `Mausi` (dieses hier) | öffentlich | nur der Code der App, wird per GitHub Pages zur Webseite |
| `mausi-daten` | **privat** | eure Daten: Zyklus, Einträge, Nachrichten, Fotos |

Die App weigert sich, mit einem öffentlichen Repo zu verbinden. Eure Daten können also nicht versehentlich hier landen.

### 1. Webseite einschalten

In diesem Repo: **Settings, Pages, Source: Deploy from a branch, `main` / (root), Save**. Nach etwa einer Minute läuft die App unter https://4sfgfrr667-web.github.io/Mausi/

### 2. Privates Daten-Repo anlegen

https://github.com/new: Name `mausi-daten`, **Private**, Haken bei **Add a README file**, Create repository.

### 3. Zwei Tokens erstellen

Öffne https://github.com/settings/personal-access-tokens/new und erstelle **zwei** Tokens, einen für jedes Handy:

- **Token name:** z. B. `Mausi Handy Lena` und `Mausi Handy Tom`
- **Expiration:** z. B. 1 Jahr
- **Repository access:** *Only select repositories*, dann `mausi-daten`
- **Permissions, Repository permissions, Contents:** *Read and write*

Jeder Token kann nur das Daten-Repo lesen und schreiben. Geht ein Handy verloren, löschst du nur dessen Token. Sie braucht kein eigenes GitHub-Konto.

### 4. Sein Handy

1. Webseite öffnen und auf den Home-Bildschirm legen (iPhone: Safari, Teilen, „Zum Home-Bildschirm“; Android: Chrome, Menü, „App installieren“). **Ab jetzt die App immer vom Home-Bildschirm starten**, denn auf dem iPhone haben Safari und die Home-Bildschirm-App getrennte Speicher.
2. „Ich bin er“, eure Namen.
3. „Oder selbst eintragen“: GitHub-Name `4sfgfrr667-web`, Repo `mausi-daten`, Token 1. Verbinden.

### 5. Ihr Handy, mit dem Verbindungscode

1. Auf seinem Handy: Zahnrad oben rechts, „… einladen“, Token 2 eintragen, „Code mit diesem Token erstellen“. Ein QR-Code erscheint.
2. Auf ihrem Handy: Webseite öffnen, auf den Home-Bildschirm legen, App von dort starten.
3. „Ich habe einen Verbindungscode“, „QR-Code scannen“, Kamera auf den QR-Code auf seinem Handy halten. Die App verbindet sich von selbst.
4. Sie trägt ihre letzte Periode ein und entscheidet, was er sehen darf.

Der Code enthält den Token. Zeig ihn deshalb nur direkt von Handy zu Handy und schick ihn nicht herum.

## Mit dem Vorratsplaner verbinden

Mausi schreibt in die Haushalts-Datei des Vorratsplaners (`vorrat-daten/haushalte/<haushalt>.json`), nach denselben Regeln wie der Vorratsplaner selbst: neue Einträge bekommen eine eigene ID und einen Zeitstempel, ändert jemand gleichzeitig etwas, liest Mausi die Datei neu und versucht es nochmal. Der Vorratsplaner übernimmt die Sachen beim nächsten Synchronisieren (beim Öffnen).

Mausi schreibt dort nur Artikel, Einkaufsliste und Rezepte hinein, **nichts über den Zyklus**. Auch die Commit-Nachricht lautet nur „Mausi: Einkaufsliste ergänzt“.

- **Auf dem Handy, auf dem der Vorratsplaner schon läuft:** Beide Apps liegen unter derselben Adresse (`…github.io`). Mausi erkennt den Vorratsplaner deshalb von selbst und nutzt seine Verbindung. In Mausi: Einstellungen → Vorratsplaner → Haushalt antippen. Fertig.
  (Auf dem iPhone haben Apps auf dem Home-Bildschirm manchmal getrennte Speicher. Dann den zweiten Weg nehmen.)
- **Sonst:** Einstellungen → Vorratsplaner → „Verbindung eintragen“: Repo `DEINNAME/vorrat-daten`, Ordner `haushalte`, Branch `main`, dazu ein Token mit Zugriff auf `vorrat-daten` (Contents: Read and write). Den bestehenden Vorrat-Token kann man nehmen, oder man erweitert den Mausi-Token unter GitHub → Settings → Developer settings → Fine-grained tokens um das Repo `vorrat-daten`. Dann „Haushalte suchen“ und den Haushalt antippen.

## Wie die Vorhersage funktioniert

- **Zykluslänge:** gewichteter Durchschnitt der letzten bis zu 12 Zyklen. Der jüngste Zyklus zählt am meisten, jeder ältere etwa ein Drittel weniger. Ändert sich ihr Zyklus, folgt die Vorhersage nach zwei, drei Zyklen.
- **Ausreißer:** Zyklen, die stark aus der Reihe fallen, werden nicht mitgerechnet: einer, der mehr als 1,6-mal so lang ist wie die übrigen (meist eine vergessene Periode), und ab vier Zyklen jeder, der mehr als 6 Tage und mehr als dreimal die übliche Abweichung vom Median entfernt liegt (z. B. nach Krankheit).
- **Spanne:** Aus der Schwankung ihrer Zyklen und der Unsicherheit des Durchschnitts ergibt sich, in welchem Zeitraum die Periode wahrscheinlich kommt („27. Dez. (24.–30. Dez.)“). Bis drei Zyklen da sind, gilt ± 4 Tage, danach passt sich die Spanne daran an, wie regelmäßig ihr Zyklus ist. Sie ist so gewählt, dass die Periode in etwa 8 von 10 Zyklen hineinfällt (in Simulationen rund 80 % bei typischer Schwankung, bei sehr unregelmäßigen Zyklen etwas weniger).
- **Eisprung:** Die Zeit nach dem Eisprung ist viel stabiler als die davor (im Schnitt 12,4 Tage, Bull u. a. 2019). Deshalb rechnet die App vom erwarteten Periodenbeginn zurück (Standard 13 Tage).
- **Noch genauer:** Trägt sie unter „Eisprung bestimmen“ Ovulationstests (LH) oder die Temperatur direkt nach dem Aufwachen ein, erkennt die App den echten Eisprung. Positiver LH-Test bedeutet Eisprung meist am Folgetag. Bei der Temperatur gilt die 3-über-6-Regel: drei Messungen über dem Höchstwert der sechs davor, die dritte mindestens 0,2 °C höher. Danach rechnet die App die nächste Periode vom Eisprung aus und lernt ihre persönliche Lutealphase.
- **Energie, Lust, Schmerzen, Stimmung:** typischer Verlauf aus Studien, gemischt mit ihren eigenen Einträgen von früheren Zyklen am gleichen Zyklustag (der Tag davor und danach zählen halb). Jeder Zyklus zählt höchstens einmal, damit ein stressiger Monat nicht alles verschiebt. Nach dem Eisprung wird von der nächsten Periode aus rückwärts gezählt, damit die Tage bei unterschiedlich langen Zyklen zusammenpassen.
- **Stimmung zurückhaltend:** Ob die Stimmung allgemein am Zyklus hängt, ist in der Forschung umstritten; Stress, Schlaf und Alltag wiegen meist schwerer (Romans u. a. 2012). Die typische Stimmungskurve schwankt deshalb nur leicht, ihre eigenen Stimmungswerte zählen halb so stark wie bei Energie oder Schmerzen, und sie selbst bekommt keine Stimmungsprognose und keine Stimmungs-Vorwarnung: Sie spürt ihre Stimmung selbst, und eine Ankündigung kann sie erst auslösen (Ruble 1977).
- **Dein Rhythmus (ihre Seite, im Kalender):** zuerst ihre starken Phasen, dann was beim Planen hilft (ruhigere Phasen, wiederkehrende Beschwerden mit Zeitpunkt und einem Tipp zum Vorsorgen). Alle Werte nach Phase nur aufgeklappt. Kein Vergleich mit anderen Frauen. Ab Einträgen aus zwei Zyklen.
- **Vorab-Tipps:** erst wenn es Einträge aus mindestens drei Zyklen um diesen Tag gibt und es in mindestens zwei Dritteln davon so war. Sie bekommt Tipps zum Vorsorgen bei körperlichen Beschwerden und zur Energie (auch „Morgen viel Energie“). Er bekommt zusätzlich Hinweise, wann es ihr bisher oft nicht so gut ging, immer mit dem, was er tun kann, und dem Rat, sie nicht auf ihren Zyklus anzusprechen: Verständnis und Entlastung helfen, „Das ist bestimmt PMS“ belastet (Ussher & Perz).
- **Freigabe:** Was sie nicht freigibt, fließt auf seinem Handy auch nicht in Vorschau, Muster oder Tipps ein. Gefühle hängen am Schalter „Stimmung, Gefühle und Energie“, körperliche Beschwerden und Schlaf am Schalter „Körper“. Beim Stimmungs-Schalter steht, dass er vorab Tipps bekommt. Rückblick und Gewohnheiten-Tracker sieht nur sie.

## Wie die Daten gespeichert werden

Alles liegt im privaten Repo `mausi-daten`:

| Datei | Wer schreibt | Inhalt |
|---|---|---|
| `daten/sie.json` | nur ihr Handy | Perioden, Einträge (mit Gefühlen, Gewohnheiten, Schlaf, Tagebuch), ihre Gewohnheiten-Auswahl, Wünsche, Freigaben, ihre Nachrichten |
| `daten/er.json` | nur sein Handy | seine Nachrichten, Herzen, „gelesen“ |
| `daten/fotos/*.jpg` | wer das Foto schickt | Fotos, auf höchstens 1600 Pixel verkleinert |

Jedes Handy speichert sofort lokal und synchronisiert etwa 1,5 Sekunden nach einer Änderung, beim Öffnen und jede Minute. Nutzt sie zwei Geräte, werden Änderungen pro Eintrag zusammengeführt, die neueste gewinnt. Jede Änderung ist ein Commit, damit habt ihr automatisch einen Verlauf und ein Backup.

**Ehrlich zur Privatsphäre:** Die Freigaben steuern, was die App ihm anzeigt. Wer Zugriff auf das Repo hat, kann die Dateien technisch trotzdem lesen. Notizen, die wirklich nur für sie sind, gehören nicht in die App.

Der Token liegt nur auf dem jeweiligen Handy. Unter Einstellungen, „Alles auf diesem Gerät löschen“ wird er entfernt.

## Woher die Inhalte kommen

- **Nährstoffe:** DGE/ÖGE-Referenzwerte für die Nährstoffzufuhr (3. Auflage, Stand 2025), Frauen 25 bis unter 51 Jahre mit Menstruation
- **Tipps:** 32 Quellen (Studien, Übersichtsarbeiten und eine Stellungnahme der EU-Behörde EFSA), alle mit DOI in `inhalt.js`. Jede DOI wurde geprüft, keine Quelle ist zurückgezogen. Zyklus- und Blutungsgrenzen im Arzt-Hinweis nach FIGO 2018. Die Kennzeichnung „Gut belegt“, „Einige Studien“ oder „Erste Hinweise“ zeigt, wie sicher ein Ergebnis ist.

## Grenzen

- **Keine Verhütung.** Der Eisprung verschiebt sich oft um mehrere Tage. Ein Kalender kann ihn nur schätzen.
- **Kein Arzt-Ersatz.** Bei starken Schmerzen, sehr starken oder langen Blutungen, Zyklen unter 24 oder über 38 Tagen oder starker Niedergeschlagenheit vor der Periode: zur Frauenärztin.
- Benachrichtigungen über neue Nachrichten kommen, solange die App offen ist oder im Hintergrund läuft. Echte Push-Nachrichten bräuchten einen eigenen Server.

## Weiterentwickeln

Kein Build-Schritt. `index.html`, `style.css`, `app.js` (Logik und Ansichten), `inhalt.js` (alle Texte, Studien, Nährstoffe), `bilder.js` (die selbst gezeichneten Bärchen und Symbole als SVG, ohne Bilddateien), `sw.js` (offline). Schrift: Fraunces (SIL Open Font License, `fonts/OFL.txt`). QR-Codes erzeugen: qrcode-generator von Kazuhiko Arase (MIT). QR-Codes lesen: jsQR von Cosmo Wolfe (Apache 2.0, `vendor/jsQR-LICENSE.txt`).
