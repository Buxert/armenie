# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Wat dit is

Een gedeelde, met wachtwoord beveiligde reisplanningssite voor een reis naar Armenië ("Joeri & Bux goes Armenië"). Het is een single-page app (`index.html`) met één PHP-APIbestand (`api.php`) als backend, zonder build-stap, package manager of framework — gewone HTML/CSS/JS die direct wordt geserveerd, met een PHP/MySQL-backend. De site is tweetalig (Nederlands/Engels, zie `js/i18n.js`); nieuwe UI-tekst hoort standaard in het Nederlands geschreven te worden en vervolgens vertaald te worden zoals hieronder beschreven.

## Architectuur

- **`index.html`** — de pagina-markup van de frontend (header, kaart-container, tijdlijn, login/registratie/admin-dialogen, enz.): een Leaflet-kaart van Armenië met highlight-pins/foto's, plus een dag-voor-dag reistijdlijn (planning vs. reisverslag-items), weerwidget, enz. Communicatie met de backend gaat uitsluitend via `fetch('api.php?action=...')`.
- **`css/styles.css`** — alle styling voor `index.html`, als één bestand (geen preprocessor, geen bundler).
- **`js/*.js`** — de frontend-logica, als gewone (niet-module) scripts die gezamenlijk één globale scope delen, geladen in vaste volgorde via `<script src>` in `index.html`. Indeling per domein, grofweg parallel aan de actiegroepen in `api.php`:
  - `i18n.js` — laadt als allereerste script. Bevat `currentLang` (uit `localStorage`, default `"nl"`), de `t(nlText, vars?)`-vertaalfunctie, `getLang()`, `dateLocale()` (voor `Intl`/`toLocaleLowerCase`), `applyStaticTranslations()` (verwerkt `data-i18n`/`data-i18n-placeholder`/`data-i18n-aria-label`/`data-i18n-title`), en de vlagswitcher-UI (`#lang-switcher`). Het woordenboek `EN_STRINGS` is keyed op de **exacte Nederlandse brontekst** (niet op symbolische keys) — zie "Conventies" hieronder.
  - `state.js` — constanten, de Leaflet-kaart/tile layers, DOM-elementreferenties en gedeelde mutable state. Laadt na `i18n.js`; andere bestanden lezen/schrijven deze globals.
  - `utils.js` — generieke helpers: HTML-escaping/sanitization, rich-text-editor (Quill) wiring, foto-lightbox, timestamp/duration-formatters.
  - `api-client.js` — `apiRequest`/`setSyncStatus`, lokale highlights-opslag (localStorage), bezoekstracking. `apiRequest` stuurt bij elk verzoek `?lang=<currentLang>` mee naar `api.php`.
  - `weather.js`, `roadtrip.js`, `helpful-links.js`, `highlights.js`, `timeline.js`, `auth.js`, `admin.js` — logica en event-listeners voor het gelijknamige domein.
  - `main.js` — bootstrap die als laatste laadt (initiële render, databasesync-interval, `langchange`-listener die dynamisch gegenereerde content opnieuw rendert bij taalwissel, enz.).
  - Nieuwe frontend-logica hoort in het bestand van het betreffende domein; alleen puur generieke helpers horen in `utils.js`.
- **`api.php`** — een single-file JSON-API. Er is geen router/framework: requests worden gerouteerd op `$_GET['action']` + HTTP-methode via een lange reeks `if ($action === '...' && $method === '...')`-blokken (grep op `action ===` om een endpoint te vinden). Bij elk request worden ook lazy `CREATE TABLE IF NOT EXISTS` / `ALTER TABLE`-statements uitgevoerd voor elke benodigde tabel, zodat het schema zichzelf migreert — er zijn geen losse migratiebestanden. `respond()` vertaalt de `error`/`message`-velden naar het Engels via `translateApiText()` wanneer `?lang=en` is meegestuurd (anders ongewijzigd Nederlands); nieuwe `respond(..., ['error' => '...'])`-strings hoeven dus niet per se vertaald te worden, maar voeg ze toe aan het `$translations`-array in `translateApiText()` als ze gebruikersgericht zijn.
  - **Belangrijke beperking**: de reisinhoud zelf (highlight-omschrijvingen, dagplanning/dagverslag-tekst, opmerkingen) heeft géén aparte Engelse velden — die blijft in de taal waarin hij is ingetypt, ook als de bezoeker naar Engels wisselt. Alleen de vaste UI-chrome en API-foutmeldingen zijn vertaald.
- **`header.html`**, **`reisverslag.html`**, **`vlucht.html`** — kleine losstaande pagina's (decoratief header-snippet, een redirect-shim naar `index.html#trip-timeline`, en een vluchtstatus-widget). Geen onderdeel van de hoofd-SPA. `vlucht.html` draait in een eigen `<iframe>` (losse browsing context, geen toegang tot de globals van `index.html`) en heeft daarom een eigen kleine NL/EN-dictionary; `timeline.js` geeft de huidige taal door via `?lang=` in de iframe-`src`. `header.html` en `reisverslag.html` zijn niet vertaald (ongebruikt resp. onbereikbaar — zie hun code).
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

- Schrijf nieuwe UI-teksten en API-foutmeldingen eerst in het Nederlands, consistent met de rest van de app — en vertaal ze daarna (zie hieronder). Laat geen Nederlandse tekst onvertaald achter als hij voor bezoekers zichtbaar is.
- Nieuwe backend-endpoints volgen het bestaande patroon in `api.php`: een `if ($action === 'x' && $method === 'GET'|'POST')`-blok, met `CREATE TABLE IF NOT EXISTS` inline vóór het eerste gebruik in plaats van een losse migratiestap.
- `.htaccess` dwingt HTTPS af, blokkeert directe toegang tot `config.php`, en zet securityheaders (HSTS, CSP, no-cache op `.html`/`.php`) — omzeil dit niet bij het toevoegen van bestanden die beschermd moeten blijven.

## Vertalen (i18n)

- Het woordenboek in `js/i18n.js` (`EN_STRINGS`) is keyed op de **exacte Nederlandse brontekst**, niet op symbolische keys zoals `auth.login`. `t("Inloggen")` geeft `"Log in"` terug als `currentLang === "en"`, anders ongewijzigd `"Inloggen"` — ontbreekt een key, dan valt het terug op de Nederlandse tekst (geen harde fout).
- Statische HTML-tekst in `index.html`: zet `data-i18n="<exacte NL-tekst>"` op het element (en laat de Nederlandse tekst ook als initiële `textContent` staan, voor het geval JS niet laadt). Gebruik `data-i18n-placeholder`/`data-i18n-aria-label`/`data-i18n-title` voor die attributen. Voor tekst die niet het enige kind-element is (bv. een label met een checkbox ervoor), wrap de tekst in een eigen `<span data-i18n="...">`.
- Dynamisch gegenereerde tekst in `js/*.js`: wrap de Nederlandse string-literal met `t("...")`, bv. `setSyncStatus(t("Wijzigingen opslaan…"))`. Voor tekst met variabelen, gebruik `{naam}`-placeholders en geef een vars-object mee: `t("Bewerk {name}", { name: highlight.name })`. Kies een betekenisvolle placeholder-naam (`{name}`, `{date}`, `{status}`, …) — gebruik **niet** steeds dezelfde generieke naam voor plekken waar het Nederlandse voorzetsel een andere Engelse vertaling nodig heeft (bv. "foto bij {name}" → "at {name}" versus "foto bij {date}" → "on {date}"), anders botsen twee verschillende betekenissen op dezelfde dictionary-key.
- Voeg voor elke nieuwe `t(...)`-aanroep of `data-i18n`-attribuut een corresponderende regel toe aan `EN_STRINGS` in `js/i18n.js`. Twee losse scripts in de projectroot (niet gecommit, in `/tmp` tijdens ontwikkeling) controleren dit mechanisch: één extraheert alle `data-i18n*`-attributen uit een HTML-bestand en checkt of de key in `EN_STRINGS` bestaat, de andere doet hetzelfde voor `t("...")`-aanroepen in `js/*.js`. Herbouw zo'n scriptje (via Node, met een simpele regex + `new Function()` op het object-literal) als je een grote vertaalslag doet.
- Datums/getallen: gebruik `dateLocale()` in plaats van een hardgecodeerde `"nl-NL"` locale-tag bij `Intl.DateTimeFormat`/`toLocaleString`/`toLocaleLowerCase` — dat geeft `"en-GB"` terug als `currentLang === "en"`.
- Reageer op taalwissel: `document.dispatchEvent(new CustomEvent("langchange"))` wordt gevuurd door `setLang()` in `js/i18n.js`. De listener in `main.js` roept `render()`/`renderTimeline()`/`renderHelpfulLinks()`/`updateAuthenticationUI()` opnieuw aan zodat al gerenderde content (highlightlijst, kaartpopups, tijdlijn) meteen in de nieuwe taal verschijnt. Voeg nieuwe dynamische renderfuncties die taalgevoelige tekst bevatten aan die listener toe.
- `vlucht.html` leest zijn taal uit `?lang=` in de query string (niet uit `localStorage`, want het draait in een eigen iframe) en heeft een eigen kleine `FLIGHTS.nl`/`FLIGHTS.en`-dictionary; volg dat patroon als je dat bestand uitbreidt.
- **Nog niet vertaald**: de reisinhoud zelf (highlight-omschrijvingen, dagplanning/dagverslag, opmerkingen/reacties) — die blijft altijd in de taal waarin hij is getypt. Dit was een bewuste scope-keuze (geen DB-toegang tot de productie-inhoud, en een dual-language opslag ervoor zou een eigen ontwerptraject + schema-wijziging + admin-UI vergen) — geen half afgemaakte implementatie ervan aanwezig.
