# [Spotfinder]
(Leider habe Sie meine Einladung für das Repo nicht angenommen)
## Beschreibung
Spotfinder ist eine interaktive Webanwendung, mit der Studierende und Lernende die besten kostenlosen (oder kostenpflichtigen) Lernplätze in ihrer Umgebung finden und teilen können. Eine technische Besonderheit des Projekts ist die vollständige Unabhängigkeit von externen Karten-APIs: Sowohl das Geocoding (Adressensuche) als auch die Darstellung der Kartenkacheln werden durch lokale Docker-Container (Nominatim und OSM Tile Server) offline und datenschutzkonform realisiert. Warum? Warum nicht, zum ersten Mal so gemacht :3

## Umfang
### Abgesprochene Funktionen
- [x] Benutzerkonten: Registrierung (Sign-Up) und Login mit JWT-Authentifizierung
- [x] Such- & Filterfunktion: Umkreissuche (Berechnung via Haversine-Formel) und dynamische Adress-Suche
- [x] Interaktive Karte: Visuelle Darstellung der Lern-Spots anhand ihrer Geokoordinaten auf einer lokalen Leaflet-Map

### Optionale Funktionen
- [ ] Interaktive Karte: Visuelle Darstellung der Lern-Spots anhand ihrer Geokoordinaten auf einer lokalen Leaflet-Map
- [ ] Offline Autocomplete: Ein Dropdown-Menü schlägt während der Eingabe Adressen vor und wandelt diese im Hintergrund in Koordinaten um.
- [ ] Sicherheits-Architektur: Implementierung von Rate-Limiting gegen Brute-Force-Angriffe und Helmet für sichere HTTP-Header(Wenns online wäre)

### Nicht umgesetzt / bewusst ausgelassen
- [ ] Bewertungssystem (1-5 Sterne): Wurde initial geplant, aber zugunsten eines übersichtlicheren, minimalistischen Designs bewusst ausgelassen
- [ ] Bild-Uploads für Spots: Überstieg den Aufwand, da ich es alleine mache

## Eingesetzte Technologien
- Frontend: React (Vite), Axios (HTTP-Requests), React-Leaflet (Kartendarstellung)
- Backend: Node.js, Express.js
- Datenbank / Speicherung: PostgreSQL
- Framework(s): Express.js, bcrypt (Passwort-Hashing), jsonwebtoken (Auth-Tokens), express-rate-limit, helmet, cors
- Weitere Bibliotheken / Tools: Docker & Docker Compose, lokaler Nominatim-Server, lokaler OpenStreetMap-Tileserver

## Projektstruktur
Kurze Erklärung der wichtigsten Ordner und Dateien

- `backend/...` – Enthält die Node.js/Express-Serverlogik, API-Routen, Datenbankanbindung und Sicherheits-Middlewares
- `frontend/...` – Beinhaltet die React-Applikation (Vite), UI, Leaflet-Kartenkomponenten und Frontend-Logik
- `db/...` – Speichert das `init.sql`-Skript für den automatischen Aufbau der PostgreSQL-Datenbank und der Testnutzer beim ersten Start
- `docker-compose.yml` – Die zentrale Konfigurationsdatei, die alle Docker-Container (Microservices) vernetzt und orchestriert

## Setup
### Voraussetzungen
- Installiertes Docker und Docker Compose (z.B. Docker Desktop)
- Mindestens 2-3 GB freier Arbeitsspeicher für die Offline-Karten-Container
- (Optional) Node.js, falls lokal ohne Docker entwickelt werden soll

### Lokales Starten
1. Repository klonen
2. In backend/ und frontend/ jeweils npm install ausführen
3. PostgreSQL-Datenbank lokal aufsetzen und .env im Backend konfigurieren
4. Mit npm start bzw. npm run dev starten

### Start mit Container
1. Im Hauptverzeichnis (wo die docker-compose.yml liegt) das Terminal öffnen
2. Befehl ausführen: docker-compose up --build -d
Zum Stoppen und Löschen der Datenbank (Reset): docker-compose down -v

## Tests
### Was wurde getestet?
- Authentifizierung: JWT-Erstellung bei Login, Ablehnung ungültiger Tokens, Hash-Vergleich (Bcrypt) bei falschen Passwörtern
- Autorisierung: Ein User kann nur seine eigenen Spots bearbeiten (PUT) oder löschen (DELETE). Die Backend-Logik prüft dies rigoros via Token-ID
- Geocoding & Filter: Wandlung von Texteingaben ("Mannheim") in Koordinaten und korrekte Filterung der Einträge anhand des eingestellten Radius (Haversine-Formel)
- Security: Rate-Limiter blockiert IP nach 100 Anfragen in 15 Minuten

### Wie wurde getestet?
- Manuell getestet:
  - Überprüfung der "Debounce"-Suche im Frontend (Requests werden nicht bei jedem Tastenanschlag, sondern verzögert gesendet)
- Testen des Offline-Verhaltens der Karte

### Testen des Projekts
1. Anwendung über http://localhost:3067 im Browser aufrufen
2. Einen Standort in die Suchleiste tippen (z.B."Schloss") und prüfen, ob die Liste/Karte sich anpasst.
3. Rechts über "Sign-Up" einen neuen Account erstellen und anschließend einloggen
4. Einen neuen Lern-Spot über das Formular eintragen (die Autocomplete-Vorschläge nutzen!)
5. Den eigenen Eintrag über "Meine Spots" filtern und auf "Bearbeiten" oder "Löschen" klicken

## Users
| BIGBIGBIGMARS | EVENBIGGER |


## Bekannte Einschränkungen
- Karten-Region: Um die Startzeit und den Speicherplatz der Docker-Container gering zu halten, sind die Offline-Karten und das Geocoding aktuell auf Baden-Württemberg beschränkt. Orte außerhalb dieses Bundeslandes werden vom lokalen Server nicht gefunden
- Passwort-Reset: Eine "Passwort vergessen"-Funktion via E-Mail ist im aktuellen Build (aufgrund des fehlenden SMTP-Servers) noch nicht integriert
- Verbesserungspotenzial: In einer nächsten Version könnten User Profile-Tags ("Leise", "Steckdosen vorhanden", "WLAN") zu den Spots hinzufügen

## Contributors
| Ivan Korobchenko | 9109785 |
