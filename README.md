# Mausi

Euer privater Zyklus-Kalender für zwei. Sie trägt ihren Zyklus ein und sieht, was ihrem Körper gerade guttut. Er sieht, wo sie im Zyklus ist, wie es ihr wahrscheinlich geht und wie er helfen kann. Dazu kann man sich Fotos und kleine Grüße schicken.

Die App läuft im Browser auf jedem Handy, lässt sich auf den Home-Bildschirm legen und synchronisiert über dieses private Repo. Es gibt keinen fremden Server, kein Tracking und keine Werbung.

## Was die App kann

**Für sie**
- Zyklus als Perlenkette: jede Perle ein Tag, farbig nach Phase, heute hervorgehoben
- Periode mit einem Tipp eintragen, Prognose für die nächste Periode und die fruchtbaren Tage
- Tägliches Befinden: Stimmung, Energie, Lust, Schmerzen, Blutung, Beschwerden, Notiz
- Vorschau „So fühlst du dich wahrscheinlich“ und „Die nächsten Tage“. Sie passt sich nach ein paar Zyklen an ihre eigenen Einträge an.
- Essen nach Zyklusphase mit Tageswerten der Deutschen Gesellschaft für Ernährung, Lebensmitteln und Gericht-Ideen
- Tipps aus Studien, einfach erklärt, mit Quelle und einer Kennzeichnung, wie sicher das Ergebnis ist
- „Heute wünsche ich mir …“: Wünsche, die er sofort sieht
- Sie entscheidet, was er sehen darf (Zyklus, Stimmung, Lust, Beschwerden, Notizen)

**Für ihn**
- Wo sie im Zyklus ist, wie es ihr wahrscheinlich geht, ihre Wünsche und (wenn sie es freigibt) ihre Einträge
- „Was du heute tun kannst“: Tipps passend zu Phase, Beschwerden und Wünschen, viele mit Studie
- Was er für sie kochen kann
- Fotos und Grüße schicken, mit „gelesen“ und Herz

## Einrichten

### 1. Die Webseite

GitHub Pages veröffentlicht die App als Webseite. Bei einem privaten Repo geht das nur mit GitHub Pro. Die Webseite enthält nur den Code der App, keine Daten. Eure Daten liegen auf dem Branch `daten` in diesem privaten Repo und sind nur mit Token lesbar.

- **Kostenlos:** Ein zweites, öffentliches Repo (z. B. `mausi-app`) nur für den Code anlegen, dort **Settings, Pages, Deploy from a branch, `main` / root**. `Mausi` bleibt privat und enthält nur eure Daten.
- **Mit GitHub Pro:** In diesem Repo **Settings, Pages, Deploy from a branch, `main` / root**. Die Daten-Commits auf dem Branch `daten` lösen keinen neuen Build aus.

Nach etwa einer Minute läuft die App unter `https://DEINNAME.github.io/REPONAME/`.

### 2. Zwei Tokens erstellen (macht der Besitzer des Repos)

Öffne https://github.com/settings/personal-access-tokens/new und erstelle **zwei** Tokens, einen für jedes Handy:

- **Token name:** z. B. `Mausi Handy Lena` und `Mausi Handy Tom`
- **Expiration:** z. B. 1 Jahr
- **Repository access:** *Only select repositories*, dann `Mausi`
- **Permissions, Repository permissions, Contents:** *Read and write*

Jeder Token kann nur dieses eine Repo lesen und schreiben. Wenn ein Handy verloren geht, löschst du nur dessen Token. Sie braucht kein eigenes GitHub-Konto.

### 3. Die App einrichten

1. Öffne die Webseite auf deinem Handy, wähle „Ich bin er“ (oder „Ich bin sie“) und gib eure Namen ein.
2. Unter „Oder selbst eintragen“: GitHub-Name des Repo-Besitzers, Repo `Mausi` und deinen Token. Die App prüft, ob das Repo privat ist, und legt den Branch `daten` an.
3. Einstellungen (Zahnrad oben rechts), dann „… einladen“. Den zweiten Token eintragen und „Code mit diesem Token erstellen“ antippen.
4. Sie scannt den QR-Code mit der Handy-Kamera oder bekommt den Link. Dann trägt sie ihre letzte Periode ein und entscheidet, was du sehen darfst.

### 4. Aufs Handy legen

- **iPhone:** Seite in Safari öffnen, Teilen, „Zum Home-Bildschirm“. Wichtig: Danach die App vom Home-Bildschirm aus starten und dort verbinden. Safari und die Home-Bildschirm-App haben getrennte Speicher. Den Verbindungscode vorher mit „Code kopieren“ in die Zwischenablage legen und dann unter „Ich habe einen Verbindungscode“ einfügen.
- **Android:** Seite in Chrome öffnen, Menü, „App installieren“.

## Wie die Daten gespeichert werden

Alles liegt auf dem Branch `daten`, getrennt vom Code:

| Datei | Wer schreibt | Inhalt |
|---|---|---|
| `daten/sie.json` | nur ihr Handy | Perioden, Einträge, Wünsche, Freigaben, ihre Nachrichten |
| `daten/er.json` | nur sein Handy | seine Nachrichten, Herzen, „gelesen“ |
| `daten/fotos/*.jpg` | wer das Foto schickt | Fotos, auf höchstens 1600 Pixel verkleinert |

Jedes Handy speichert sofort lokal und synchronisiert etwa 1,5 Sekunden nach einer Änderung, beim Öffnen und jede Minute. Nutzt sie zwei Geräte, werden Änderungen pro Eintrag zusammengeführt, die neueste gewinnt. Jede Änderung ist ein Commit, damit habt ihr automatisch einen Verlauf und ein Backup.

**Ehrlich zur Privatsphäre:** Die Freigaben steuern, was die App ihm anzeigt. Wer Zugriff auf das Repo hat, kann die Dateien technisch trotzdem lesen. Notizen, die wirklich nur für sie sind, gehören nicht in die App.

Der Token liegt nur auf dem jeweiligen Handy. Unter Einstellungen, „Alles auf diesem Gerät löschen“ wird er entfernt.

## Woher die Inhalte kommen

- **Nährstoffe:** DGE/ÖGE-Referenzwerte für die Nährstoffzufuhr (2024), Frauen 25 bis unter 51 Jahre mit Menstruation
- **Tipps und Prognosen:** 29 Studien und Übersichtsarbeiten, alle mit DOI in `inhalt.js`. Jede DOI wurde geprüft, keine Studie ist zurückgezogen. Die Kennzeichnung „Gut belegt“, „Einige Studien“ oder „Erste Hinweise“ zeigt, wie sicher ein Ergebnis ist.
- **Prognose:** typischer Verlauf aus der Forschung, gemischt mit ihren eigenen Einträgen. Der Eisprung wird aus dem Kalender geschätzt (13 Tage vor der nächsten Periode).

## Grenzen

- **Keine Verhütung.** Der Eisprung verschiebt sich oft um mehrere Tage. Ein Kalender kann ihn nur schätzen.
- **Kein Arzt-Ersatz.** Bei starken Schmerzen, sehr starken oder langen Blutungen, Zyklen unter 21 oder über 35 Tagen oder starker Niedergeschlagenheit vor der Periode: zur Frauenärztin.
- Benachrichtigungen über neue Nachrichten kommen, solange die App offen ist oder im Hintergrund läuft. Echte Push-Nachrichten bräuchten einen eigenen Server.

## Weiterentwickeln

Kein Build-Schritt. `index.html`, `style.css`, `app.js` (Logik und Ansichten), `inhalt.js` (alle Texte, Studien, Nährstoffe), `sw.js` (offline). Schrift: Fraunces (SIL Open Font License, `fonts/OFL.txt`). QR-Codes: qrcode-generator von Kazuhiko Arase (MIT).
