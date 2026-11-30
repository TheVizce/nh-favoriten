# Favoriten-Archiv – Hinweise für Claude

## Dieses Tool
- IndexedDB `nh-fav-archiv`, localStorage-Präfix `nhfav-`. Dazu ein Tampermonkey-Skript.
- Sync: Ordner `nh-favoriten/` (32 Teildateien). `collections: g (array), meta (map)`. Cover und API-Key bleiben lokal.
- `SYNC.changed()` steckt in `DB.run` (`tx.oncomplete` bei readwrite außer Store `covers`).
- `fav_index`: bestehende Einträge nie umnummerieren (sonst schreibt jeder nhentai-Sync alle Einträge neu und überdeckt Änderungen anderer Geräte). Neue bekommen Werte unter dem bisherigen Minimum.
- Lesestelle (`last_page`) wird gedrosselt gespeichert (30 s, Ende, Schließen, Seite verlassen) – nicht bei jedem Umblättern.
- Nach `apply` aus dem Sync müssen offene Ansichten (Reader `R.g`, Detailfenster) auf die neuen Objekte zeigen.
- Listen sind nur Reihen, wenn `meta.listInfo[name].series === true` (kein Raten).
- Lesezeichen (Bookmarklet): Quelle `bookmarklet/nh-add.js`. Nach Änderungen mit terser verkleinern (kein `#`/`%` im Ergebnis) und als `BOOKMARKLET` in `index.html` eintragen; Übergabe per `#nhadd=` (base64url-JSON), Einträge gehen über den Prüf-Dialog in den Eingang.
- Eingang: `g.inbox` = `'new'` (wartet) / `'rejected'` (verworfen); ohne Feld = im Archiv. Statistik, Vorschläge und Hauptansicht zeigen nur Archiv-Einträge.

## Gemeinsame Regeln für alle Tools unter thevizce.github.io

Alle Tools laufen unter derselben Adresse und teilen sich Speicher. Übersicht, Speicheranzeige und Sync-Einstellungen: Repo `startseite` (https://thevizce.github.io/startseite/).

**Speicher**
- localStorage ist für alle Tools gemeinsam (~5 MB). Nur kleine Daten (deutlich unter 500 KB) mit dem eigenen Präfix, nie `localStorage.clear()`.
- Größere Daten in die eigene IndexedDB (Name unten). Fremde Datenbanken nie beschreiben.
- Speicherfehler sichtbar anzeigen. JSON-Export/Import muss weiter funktionieren.
- Formatänderungen: alte Daten beim Start automatisch übernehmen, alte Schlüssel erst danach entfernen.
- Vor Änderungen am Speicher dem Nutzer kurz Befund und empfohlene Variante nennen, danach eine kurze Umstiegs-Anleitung gegen Datenverlust geben.

**GitHub-Sync (`/startseite/sync-v1.js`)**
- Das Tool gleicht über `ToolSync.create({...})` mit dem privaten Repo `TheVizce/tool-daten` ab. Token und Repo trägt der Nutzer nur auf der Startseite ein (`localStorage["toolsync.config"]`). Keine eigenen Token-Felder oder eigenen GitHub-Uploads bauen.
- Nach jedem erfolgreichen Speichern muss `SYNC.changed()` aufgerufen werden (Stelle unten). Neue Speicherwege ebenfalls daran anschließen.
- Neue Datenfelder oder Listen müssen in `get`/`apply` und in `collections`/`fields` ergänzt werden, sonst werden sie nicht abgeglichen oder gehen beim Übernehmen aus der Cloud verloren.
- Einträge in Listen brauchen eine stabile `id` (bzw. das angegebene ID-Feld). IDs nie neu vergeben, nicht umbenennen.
- Ein Eintrag gelöscht = Löschung wird gemerkt. Daten nicht durch Löschen + Neuanlegen „umbauen“.
- `sync-v1.js` nicht kopieren und nicht im Tool-Repo ändern. Änderungen daran nur im Repo `startseite`, abwärtskompatibel; Inkompatibles als `sync-v2.js`.
- Das ☁︎-Feld unten links (mit ⌂ zur Startseite) kommt aus dem Sync. Keinen eigenen Zurück-Knopf bauen, der dort kollidiert.

**Sonst**
- iPhone: Kopfzeilen mit `env(safe-area-inset-top)` und `viewport-fit=cover` beibehalten.
- Direkte Pushes auf `main` sind erlaubt. Nicht gleichzeitig aus zwei Chats am selben Tool arbeiten.
- Neue Tools oder neue Datenbanken in `startseite/index.html` (Liste `TOOLS`) eintragen.
