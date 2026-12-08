# ✦ Arcanum – Die Zauberprüfungen

Ein magisches Handy-Partyspiel fürs Wichteln. Jeder spielt auf dem eigenen Smartphone im Browser, eine App muss niemand installieren.

Das Spiel hat zwei Modi:

- **Story-Modus** für die beschenkte Person: Sie besteht 6 Prüfungen, und jede bestandene Prüfung bricht einen Teil eines magischen Siegels und verrät ein Stück des Codeworts. Am Ende zerspringt das Siegel und es erscheint: *„Du darfst dein Geschenk jetzt öffnen!“*
- **Arcade-Modus** für alle: Dieselben 6 Spiele, mit gemeinsamer Bestenliste.

| | |
|---|---|
| **Live-Seite (Arcade)** | https://seha1208.github.io/wichtel-arcade/ |
| **Story-Link** (nur für die beschenkte Person) | https://seha1208.github.io/wichtel-arcade/#story |
| **Repository** | https://github.com/SeHa1208/wichtel-arcade |
| **Kosten** | 0 € (GitHub Pages + Supabase Free Tier) |

---

## Inhalt

1. [Die Minispiele](#die-minispiele)
2. [Story-Modus](#story-modus)
3. [Arcade-Modus und Bestenliste](#arcade-modus-und-bestenliste)
4. [Technik](#technik)
5. [Projektstruktur](#projektstruktur)
6. [Datenbank (Supabase)](#datenbank-supabase)
7. [Deployment (GitHub Pages)](#deployment-github-pages)
8. [Anpassen](#anpassen)
9. [Lokal entwickeln](#lokal-entwickeln)
10. [Checkliste vor dem Spieleabend](#checkliste-vor-dem-spieleabend)
11. [Bekannte Grenzen](#bekannte-grenzen)
12. [Projektverlauf](#projektverlauf)

---

## Die Minispiele

Alle Spiele sind mit HTML5-Canvas selbst gezeichnet und animiert, Bilddateien gibt es keine. In der Story-Reihenfolge:

| # | Spiel | Steuerung | Ziel in der Story |
|---|---|---|---|
| 1 | ✨ **Sternenkessel** | Kessel mit dem Finger ziehen. Sternschnuppen geben +1, Kristalle +3. Gifttränke kosten ein Leben. Jede 5er-Serie gibt +2 Bonus. | 15 Punkte |
| 2 | 👻 **Irrlichter** | Finger halten, dann leuchtet der Zauberstab. Grüne Irrlichter im Lichtkegel halten, bis sie gefangen sind. Rote Spukgeister geben −2. Dauer: 40 Sekunden. | 12 Punkte |
| 3 | 🧹 **Besenflug** | Halten heißt steigen, loslassen heißt sinken. Durch goldene Ringe fliegen (mittig: „Perfekt“ +2), Fledermäusen und Baumwipfeln ausweichen. | 15 Punkte |
| 4 | 📚 **Bücherturm** | Tippen lässt das schwebende Zauberbuch fallen. Was übersteht, fällt ab. Drei perfekte Würfe in Folge lassen das Buch wieder wachsen. | 10 Bücher |
| 5 | 🪄 **Runen** | Eine leuchtende Rune in einem Zug nachzeichnen, um das herannahende Schattenwesen zu bannen. Es gibt 10 verschiedene Runen. | 6 gebannt |
| 6 | ⚔️ **Zauber-Duell** | Finale gegen einen dunklen Magier: Wischt man in Pfeilrichtung der Zauberkugel, fliegt sie zurück. Falsche Richtung oder zu langsam kostet ein Leben. | 12 Treffer |

**Effekte in allen Spielen:** Bei Treffern friert das Bild kurz ein, dazu Schockwellen, Leuchtspuren und Partikel, Bildschirmwackeln und ein roter Blitz bei Schaden, Serien-Boni, eine hüpfende Punktzahl und Vibration auf unterstützten Handys.

---

## Story-Modus

- Erreichbar nur über den Link mit **`#story`**. Danach merkt sich das Gerät den Story-Reiter. Alle anderen sehen nur die Arcade.
- Die Prüfungen werden **nacheinander freigeschaltet**. Bestandene Prüfungen lassen sich erneut spielen.
- Nach jeder bestandenen Prüfung gibt es Konfetti, und ein Stück der Zauberformel klappt Buchstabe für Buchstabe auf.
- Wer das Ziel verfehlt, bekommt einen Hinweis und kann es direkt nochmal versuchen.
- **Finale:** Das Siegel lädt sich auf und zerspringt mit einem Lichtblitz. Danach erscheint das ganze Codewort und der Hinweis, dass das Geschenk geöffnet werden darf.
- Der Fortschritt wird **lokal auf dem Gerät** gespeichert (`localStorage`). Unten auf der Seite gibt es einen Link „Fortschritt zurücksetzen“.

### Das Codewort

Das Codewort steht **nicht im Quellcode**, weil das Repo öffentlich ist. Es wird beim Build aus dem GitHub Secret `VITE_CODEWORD` eingesetzt.

- Die Teile werden mit `|` getrennt, ein Teil pro Prüfung, also **6 Teile**. Beispiel: `AB|RA|KA|DA|BR|A`
- Ohne `|` oder mit einer anderen Anzahl Teile wird das Wort automatisch gleichmäßig auf 6 Teile verteilt.

---

## Arcade-Modus und Bestenliste

- Beim ersten Besuch gibt jeder einen **Zauberernamen** ein (max. 20 Zeichen). Er lässt sich jederzeit ändern.
- Jedes Ergebnis wird in **Supabase** gespeichert. Auf dem Gerät werden zusätzlich die persönlichen Rekorde angezeigt.
- **Gesamtwertung nach Platzierung**, damit Spiele mit unterschiedlich großen Punktzahlen fair zählen:
  - Pro Spiel zählt der **beste Versuch** jedes Spielers.
  - Punkte nach Platz: **10, 8, 6, 5, 4, 3, 2, 1**. Bei Gleichstand gibt es gleiche Punkte.
- Die Ansicht zeigt ein Podest für die Top 3, die Gesamtliste und eine Rangliste pro Spiel.
- Ohne Supabase-Verbindung läuft die App im **Offline-Modus**. Die Punkte bleiben dann nur auf dem jeweiligen Gerät.

---

## Technik

| Bereich | Technologie |
|---|---|
| Frontend | React 18 + Vite 5, reines JavaScript (JSX) |
| Spiele | HTML5 Canvas 2D, eigene Spielschleife mit `requestAnimationFrame` |
| Design | Eigenes CSS mit Glas-Effekt, Goldakzenten und den Schriften Cinzel, Cinzel Decorative und Fredoka (Google Fonts) |
| Datenbank | Supabase (Postgres) über `@supabase/supabase-js` |
| Hosting | GitHub Pages |
| Build/Deploy | GitHub Actions (automatisch bei jedem Push auf `main`) |

### Architektur

```
Handy-Browser ──► GitHub Pages (statische Seite: HTML/JS/CSS)
     │
     └──► Supabase REST-API (publishable key)
              └── Tabelle public.scores  (lesen + eintragen, RLS-geschützt)
```

- Es gibt **keinen eigenen Server**. Die Seite ist komplett statisch.
- Ein Spiel ist ein Objekt mit `create(api)`. Das Ergebnis liefert `update(dt)`, `draw(ctx)` und `pointer(x, y, type)`. Die Komponente `GameCanvas` übernimmt Spielschleife, Größenanpassung, Touch-Eingaben, HUD und Hit-Stop.
- Das Spiel-Vollbild und das Konfetti werden per **React-Portal** direkt in `<body>` gerendert, damit Übergangsanimationen sie nicht einschränken.

---

## Projektstruktur

```
VSCode/                          ← Git-Repository
├── .github/workflows/deploy.yml ← Build & Deployment auf GitHub Pages
├── .gitignore
└── wichtel-spiel/
    ├── index.html
    ├── package.json
    ├── vite.config.js           ← base: './' (funktioniert mit jedem Repo-Namen)
    ├── supabase.sql             ← Datenbank-Setup
    ├── .env.example             ← Vorlage für lokale Umgebungsvariablen
    ├── README.md
    └── src/
        ├── main.jsx
        ├── App.jsx              ← Kopfbereich, Reiter Story/Arcade
        ├── config.js            ← Story-Texte, Titel, Codewort-Aufteilung
        ├── styles.css           ← komplettes Design inkl. Animationen
        ├── lib/
        │   ├── storage.js       ← Supabase-Zugriff + lokaler Fallback
        │   └── leaderboard.js   ← Gesamtwertung nach Platzierung
        ├── components/
        │   ├── Story.jsx        ← Story-Ablauf, Fragmente, Siegel-Finale
        │   ├── Arcade.jsx       ← Name, Spielauswahl, Ergebnis
        │   ├── Leaderboard.jsx  ← Podest + Ranglisten
        │   ├── GameRunner.jsx   ← Intro → Countdown → Spiel
        │   ├── GameCanvas.jsx   ← Spielschleife, Eingaben, HUD
        │   ├── LetterTiles.jsx  ← Buchstabenkacheln des Codeworts
        │   └── Effects.jsx      ← Hintergrund (Sterne) + Konfetti
        └── games/
            ├── index.js         ← Liste & Reihenfolge der Spiele
            ├── fx.js            ← Partikel, Leuchten, Himmel, Silhouetten
            ├── draw.js          ← gezeichnete Figuren
            ├── catcher.js       ← Sternenkessel
            ├── wisps.js         ← Irrlichter
            ├── broom.js         ← Besenflug
            ├── stacker.js       ← Bücherturm
            ├── runes.js         ← Runen
            └── duel.js          ← Zauber-Duell
```

---

## Datenbank (Supabase)

Eine einzige Tabelle:

```sql
create table public.scores (
  id         bigint generated always as identity primary key,
  name       text not null check (char_length(name) between 1 and 20),
  game       text not null check (game in ('catcher','stacker','wisps','broom','runes','duel','runner','snowball')),
  score      integer not null check (score between 0 and 100000),
  created_at timestamptz not null default now()
);
```

**Sicherheit (Row Level Security):**

| Aktion | Erlaubt für Besucher (`anon`) |
|---|---|
| Bestenliste lesen | ✅ |
| Punkte eintragen | ✅ (nur gültige Werte, siehe Checks) |
| Einträge ändern | ❌ |
| Einträge löschen | ❌ |

Der Sicherheits-Check von Supabase meldet keine Probleme. `runner` und `snowball` sind IDs aus der ersten (weihnachtlichen) Version und nur noch für alte Einträge erlaubt.

**Aufräumen nach dem Spieleabend** (im Supabase SQL Editor):

```sql
truncate public.scores;
```

---

## Deployment (GitHub Pages)

Bei jedem Push auf `main` läuft der Workflow `.github/workflows/deploy.yml` automatisch:

1. Abhängigkeiten installieren (`npm install`)
2. Bauen (`npm run build`) mit den Secrets als Umgebungsvariablen
3. Den Ordner `dist/` auf GitHub Pages veröffentlichen

**Benötigte Repository-Secrets** (*Settings → Secrets and variables → Actions*):

| Secret | Inhalt |
|---|---|
| `VITE_SUPABASE_URL` | Project URL von Supabase |
| `VITE_SUPABASE_ANON_KEY` | publishable key von Supabase (darf öffentlich sein) |
| `VITE_CODEWORD` | Codewort in 6 Teilen, z. B. `AB\|RA\|KA\|DA\|BR\|A` |
| `VITE_RECIPIENT` | Name der beschenkten Person (optional, erscheint in der Begrüßung) |

**Secret ändern und neu veröffentlichen** (GitHub CLI):

```bash
gh secret set VITE_CODEWORD -R SeHa1208/wichtel-arcade
gh workflow run deploy.yml -R SeHa1208/wichtel-arcade
```

---

## Anpassen

| Was | Wo |
|---|---|
| Story-Titel, Einleitung, Finaltext | `src/config.js` → `STORY` |
| App-Titel | `src/config.js` → `APP_TITLE` |
| Zielpunkte pro Prüfung | `target` in der jeweiligen Datei in `src/games/` |
| Story-Text und Anleitung pro Spiel | `story` und `howto` in `src/games/*.js` |
| Reihenfolge der Spiele | `src/games/index.js` |
| Farben und Schriften | `src/styles.css` (CSS-Variablen in `:root`) |

> Wird ein Spiel mit neuer ID hinzugefügt, muss die ID auch in der Check-Regel der Tabelle `scores` ergänzt werden (siehe `supabase.sql`).

---

## Lokal entwickeln

Voraussetzung: [Node.js](https://nodejs.org) (LTS).

```bash
cd wichtel-spiel
cp .env.example .env.local    # Werte eintragen (wird nicht committet)
npm install
npm run dev                   # startet mit --host, also auch im WLAN erreichbar
```

Mit der angezeigten Netzwerk-Adresse (z. B. `http://192.168.x.x:5173`) lässt sich die App direkt auf dem Handy testen.

---

## Checkliste vor dem Spieleabend

- [ ] **Codewort** als Secret `VITE_CODEWORD` in 6 Teilen setzen und neu veröffentlichen
- [ ] Optional **`VITE_RECIPIENT`** setzen
- [ ] **Supabase-Projekt** einmal öffnen, damit es nicht pausiert (Free Tier pausiert nach 7 Tagen Inaktivität)
- [ ] Alle 6 Spiele einmal auf dem Handy durchspielen und die **Ziele prüfen**
- [ ] Auf dem eigenen Testgerät den **Story-Fortschritt zurücksetzen**
- [ ] **Testeinträge** aus der Bestenliste löschen (`truncate public.scores;`)
- [ ] Links verteilen: **Arcade** an alle, **`#story`** nur an die beschenkte Person

---

## Bekannte Grenzen

- **Codewort im Seitencode:** Das Codewort steht nicht im Repo, ist aber im ausgelieferten JavaScript enthalten. Wer gezielt im Quelltext sucht, könnte es finden. Unter Freunden reicht dieser Schutz.
- **Schummeln:** Punkte werden vom Handy gemeldet und nicht serverseitig überprüft. Die Datenbank prüft nur Wertebereiche.
- **Namen:** Spieler werden über ihren Namen erkannt (Groß- und Kleinschreibung egal). Zwei Personen mit gleichem Namen landen in einem Eintrag.
- **Story-Fortschritt:** Er ist pro Gerät gespeichert. Ein Gerätewechsel beginnt von vorn.
- **Browser-Cache:** Nach einem Update muss die Seite eventuell einmal neu geladen werden.

---

## Projektverlauf

| Version | Inhalt |
|---|---|
| **1.0 – Wichtel-Arcade** | Weihnachtliches Thema mit 4 Spielen (Geschenke-Regen, Rentier-Sprung, Geschenke-Turm, Schneeball-Schlacht), Story-Modus, Supabase-Bestenliste, Deployment auf GitHub Pages |
| **2.0 – Arcanum** | Komplettes Fantasy-Redesign, 4 neue Spiele (Irrlichter, Besenflug, Runen, Zauber-Duell), Sternenkessel und Bücherturm als Umbauten, Story mit 6 Prüfungen und Siegel-Finale, Hit-Stop, Partikel und Übergänge |
| **2.0.1 – Fix** | Spiele wurden nur als schmaler Balken angezeigt (Übergangsanimation schränkte das Vollbild ein). Behoben per Portal, Größenmessung angepasst, Codewort bricht im Finale um |
