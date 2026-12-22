# Bookmark Tiles

Chrome-Extension für den neuen Tab. Zeigt die eigenen Lesezeichen als Kacheln,
die Ordner als Überschriften. Das Design (eckige Kacheln, babyblauer Akzent, Unbounded/Inter)
ist von der EXVAL-Startseite übernommen, die Extension selbst ist ohne Branding.

## Funktionen
- Jeder Ordner mit Lesezeichen wird zu einer Überschrift, Unterordner erscheinen als `Eltern / Kind`.
- Lose Lesezeichen in „Lesezeichenleiste“ / „Weitere Lesezeichen“ stehen unter diesem Namen.
- Kacheln mit Favicon aus dem Chrome-Cache, Titel und Domain.
- **Neuer Ordner** (unter der Liste oder im Footer): Name und übergeordneten Ordner wählen, wird direkt in den Chrome-Lesezeichen angelegt.
- **Lesezeichen hinzufügen**: Kachel erscheint beim Überfahren eines Ordners (bei leeren Ordnern immer). URL ohne `https://` wird ergänzt, leerer Name = Domain.
- Leere Ordner werden ebenfalls angezeigt.
- **Einstellungen** (Footer): Akzentfarbe (8 Vorgaben oder eigene Farbe) und Erscheinungsbild (System/Hell/Dunkel). Wird über `chrome.storage.sync` auf alle Geräte synchronisiert.
- Klick auf eine Überschrift klappt den Ordner zu (pro Browser gespeichert).
- Änderungen an Lesezeichen erscheinen sofort.
- Rechte nur `bookmarks`, `favicon` und `storage`. Schriften liegen in der Extension, keine Anfragen ins Internet.

## Auf einem Gerät installieren
1. Repo auf das Gerät holen (oder `dist/*.zip` entpacken).
2. `chrome://extensions` öffnen, **Entwicklermodus** einschalten.
3. **Entpackte Erweiterung laden** → Ordner `src/` wählen.
4. Beim ersten neuen Tab **Behalten** wählen. Andere New-Tab-Extensions deaktivieren.

Die Lesezeichen selbst kommen über die Chrome-Synchronisierung auf jedes Gerät,
die Extension zeigt also überall denselben Stand.

## Über alle Geräte automatisch (Chrome Web Store)
Damit sich die Extension per Chrome-Sync selbst auf allen Geräten installiert und aktualisiert,
muss sie im Chrome Web Store liegen (Sichtbarkeit „Nicht gelistet“ oder „Privat“ reicht):
1. `./build.sh` erzeugt `dist/bookmark-tiles-<version>.zip`.
2. Im [Developer Dashboard](https://chrome.google.com/webstore/devconsole) hochladen
   (einmalig 5 USD Registrierungsgebühr).
3. Für Updates `version` in `src/manifest.json` erhöhen, neu bauen und hochladen.

## Entwicklung
Version: `version` in `src/manifest.json` erhöhen, Eintrag in `CHANGELOG.md`, committen und `git tag vX.Y.Z` setzen.
Dateien in `src/` ändern, dann in `chrome://extensions` bei der Extension auf ↻ klicken.
