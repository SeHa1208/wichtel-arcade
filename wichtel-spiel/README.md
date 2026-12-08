# ✦ Arcanum – Die Zauberprüfungen

Magische Handy-Minispiele fürs Wichteln: Story-Modus (6 Prüfungen brechen das Siegel und verraten das Codewort) und Arcade mit Bestenliste.

- **Arcade**: `https://<user>.github.io/<repo>/` – für alle
- **Story**: `https://<user>.github.io/<repo>/#story` – nur für die beschenkte Person

## Einrichtung

1. **Supabase**: Projekt anlegen → SQL Editor → Inhalt von `supabase.sql` ausführen.
   Unter *Project Settings → API* die Project URL und den anon/publishable key kopieren.
2. **GitHub**: Repo pushen, dann unter *Settings → Secrets and variables → Actions* anlegen:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_CODEWORD`, z. B. `AB|RA|KA|DA|BR|A` (6 Teile, einer pro Prüfung)
   - `VITE_RECIPIENT`, z. B. `Alex` (optional)
3. *Settings → Pages → Source: GitHub Actions*. Danach baut jeder Push auf `main` die Seite neu.

## Anpassen

- Story-Texte: `src/config.js`
- Zielpunkte und Texte der Spiele: `target`, `story` und `howto` in `src/games/*.js`
- Lokal testen: `.env.example` nach `.env.local` kopieren, dann `npm install` und `npm run dev`

Ohne Supabase-Daten läuft die App im Offline-Modus. Die Punkte bleiben dann nur auf dem jeweiligen Gerät.
