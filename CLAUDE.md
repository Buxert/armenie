# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Wat dit is

Een gedeelde, met wachtwoord beveiligde reisplanningssite voor een reis naar Armenië ("Joeri & Bux goes Armenië"). Het is een single-page app (`index.html`) met één PHP-APIbestand (`api.php`) als backend, zonder build-stap, package manager of framework — gewone HTML/CSS/JS die direct wordt geserveerd, met een PHP/MySQL-backend. Alle UI-tekst en API-foutmeldingen zijn in het Nederlands.

## Architectuur

- **`index.html`** — de pagina-markup van de frontend (header, kaart-container, tijdlijn, login/registratie/admin-dialogen, enz.): een Leaflet-kaart van Armenië met highlight-pins/foto's, plus een dag-voor-dag reistijdlijn (planning vs. reisverslag-items), weerwidget, enz. Communicatie met de backend gaat uitsluitend via `fetch('api.php?action=...')`.
- **`css/styles.css`** — alle styling voor `index.html`, als één bestand (geen preprocessor, geen bundler).
- **`js/*.js`** — de frontend-logica, als gewone (niet-module) scripts die gezamenlijk één globale scope delen, geladen in vaste volgorde via `<script src>` in `index.html`. Indeling per domein, grofweg parallel aan de actiegroepen in `api.php`:
  - `state.js` — constanten, de Leaflet-kaart/tile layers, DOM-elementreferenties en gedeelde mutable state. Laadt altijd eerst; andere bestanden lezen/schrijven deze globals.
  - `utils.js` — generieke helpers: HTML-escaping/sanitization, rich-text-editor (Quill) wiring, foto-lightbox, timestamp/duration-formatters.
  - `api-client.js` — `apiRequest`/`setSyncStatus`, lokale highlights-opslag (localStorage), bezoekstracking.
  - `weather.js`, `roadtrip.js`, `helpful-links.js`, `highlights.js`, `timeline.js`, `auth.js`, `admin.js` — logica en event-listeners voor het gelijknamige domein.
  - `main.js` — bootstrap die als laatste laadt (initiële render, databasesync-interval, enz.).
  - Nieuwe frontend-logica hoort in het bestand van het betreffende domein; alleen puur generieke helpers horen in `utils.js`.
- **`api.php`** — een single-file JSON-API. Er is geen router/framework: requests worden gerouteerd op `$_GET['action']` + HTTP-methode via een lange reeks `if ($action === '...' && $method === '...')`-blokken (grep op `action ===` om een endpoint te vinden). Bij elk request worden ook lazy `CREATE TABLE IF NOT EXISTS` / `ALTER TABLE`-statements uitgevoerd voor elke benodigde tabel, zodat het schema zichzelf migreert — er zijn geen losse migratiebestanden.
- **`header.html`**, **`reisverslag.html`**, **`vlucht.html`** — kleine losstaande pagina's (decoratief header-snippet, een redirect-shim naar `index.html#trip-timeline`, en een vluchtstatus-widget). Geen onderdeel van de hoofd-SPA.
- **`config.php`** (staat in `.gitignore`, nooit committen) — databasecredentials, het gedeelde wachtwoord, persoonlijke wachtwoord-hashes voor `Joeri` en `Benoit`, en mail-/wachtwoordherstelinstellingen. `config.example.php` wordt in de installatie-documentatie genoemd als sjabloon, maar staat momenteel niet in de repo — voeg je die toe, zorg dan dat er geen echte credentials in staan.
- **Authenticatiemodel**: twee vaste accounts (`Joeri`, `Benoit`) met hashes in `config.php`, plus zelfregistrerende gastaccounts in de `guest_accounts`-tabel. Sessies zijn PHP-sessies (`httponly`, `secure`, `SameSite=Strict`-cookies). Bezoekers kunnen alles bekijken; alleen ingelogde gebruikers kunnen content toevoegen/bewerken/verwijderen. Alleen `Joeri`/`Benoit` mogen de kerninhoud van de reis bewerken (zie `requireEditorAuthentication`); gasten kunnen reageren/reacties plaatsen. Inloggen is per IP-adres rate-limited via de `login_rate_limits`-tabel.
- **Externe data**: weersverwachting komt van Open-Meteo, server-side opgehaald via cURL en 30 minuten per coördinaat gecachet in `open_meteo_forecast_cache`.
- **Foto's**: geüploade afbeeldingen worden opgeslagen/geserveerd via `api.php`-acties (`*-photo-upload`, `*-photo`, `*-photo-delete`) als thumbnails, niet als statische bestanden.

## Lokaal draaien / testen

Er is geen geautomatiseerde testsuite en geen build-stap. De gedocumenteerde workflow (zie `INSTALLATIE.md`) is:

1. Vereist PHP 8.1+ met de cURL-extensie, en een MySQL/MariaDB-database.
2. Maak/kopieer `config.php` (staat in `.gitignore`) met databasecredentials, `shared_password`, en persoonlijke wachtwoord-hashes voor `Joeri`/`Benoit`.
3. Serveer de map met PHP (bijv. `php -S localhost:8000`) en open `index.html` via die server — openen als lokaal `file://`-bestand werkt niet omdat het afhankelijk is van `api.php`.
4. Bij het eerste request maakt `api.php` automatisch alle benodigde tabellen en seed-data aan (startplekken, reisdagen).

Een Nix-shell (`shell.nix`) is beschikbaar en bevat alleen `gh` — geen algemene dev-omgeving.

## Deployment

Deployment gaat automatisch: `.github/workflows/deploy-siteground.yml` draait bij elke push naar `main` en upload via SFTP `index.html`, `header.html`, `reisverslag.html`, `vlucht.html`, `api.php`, `.htaccess`, `css/styles.css` en alle bestanden in `js/` naar SiteGround-hosting. De workflow upload bestand-voor-bestand met losse `put`-commando's (geen wildcard) — **een nieuw bestand in `css/`/`js/` moet dus expliciet aan die lijst toegevoegd worden**, anders wordt het wel gecommit maar nooit gedeployed. Het raakt `config.php` op de server nooit aan — nieuwe configsleutels (bijv. toegevoegde `emails`/`password_reset`-instellingen) moeten handmatig aan het serverbestand worden toegevoegd. Er is geen staging-omgeving; pushen naar `main` deployt direct naar productie.
- **Cache-busting**: `index.html` linkt `css/styles.css` en alle `js/*.js`-bestanden met `?v=__ASSET_VERSION__`. De deploy-workflow vervangt die placeholder bij elke push door de korte git-commit-sha en upload die versie van `index.html` (niet het bestand uit de repo zelf). Dit voorkomt dat bezoekers met een hardnekkige mobiele browsercache (geconstateerd op Firefox/DuckDuckGo mobiel) op een verouderde CSS/JS-versie blijven hangen ondanks de `no-store`-headers in `.htaccess`. Laat `__ASSET_VERSION__` in `index.html` staan — die wordt alleen tijdens deploy ingevuld, niet lokaal.

## Conventies om te behouden

- Houd nieuwe UI-teksten en API-foutmeldingen in het Nederlands, consistent met de rest van de app.
- Nieuwe backend-endpoints volgen het bestaande patroon in `api.php`: een `if ($action === 'x' && $method === 'GET'|'POST')`-blok, met `CREATE TABLE IF NOT EXISTS` inline vóór het eerste gebruik in plaats van een losse migratiestap.
- `.htaccess` dwingt HTTPS af, blokkeert directe toegang tot `config.php`, en zet securityheaders (HSTS, CSP, no-cache op `.html`/`.php`) — omzeil dit niet bij het toevoegen van bestanden die beschermd moeten blijven.
