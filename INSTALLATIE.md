# Armenië-reiskaart op SiteGround

De gedeelde kaart gebruikt PHP 8.1 of nieuwer, de PHP-cURL-extensie en MySQL/MariaDB op dezelfde SiteGround-hosting. De API maakt de tabellen en de twee start-highlights automatisch aan.

1. Kies in SiteGround Site Tools een PHP-versie van 8.1 of nieuwer. Maak daar ook een MySQL-database en databasegebruiker aan, en geef die gebruiker toegang tot de database.
2. Kopieer `config.example.php` naar `config.php` en vul daarin de databasehost, databasenaam, databasegebruiker en het databasewachtwoord in. Stel ook voor Joeri en Benoit elk een persoonlijk wachtwoord in als hash. De e-mailadressen zijn vooraf ingevuld. Vervang bij `password_reset.from_email` de placeholder door een bestaand e-mailadres op je domein en stel bij `password_reset.base_url` de volledige HTTPS-basis-URL van de website in (zonder `/index.html`). Vul bij `deepl.api_key` een DeepL API-sleutel in (gratis "DeepL API Free"-account op deepl.com/pro-api) — zonder geldige sleutel blijft de reisinhoud (highlight-omschrijvingen, dagplanning/dagverslag) onvertaald in het Nederlands staan wanneer bezoekers naar Engels wisselen. Commit of push `config.php` nooit naar GitHub.
3. Upload `index.html`, `header.html`, `reisverslag.html`, `api.php`, `config.php` en `.htaccess` eenmalig naar dezelfde map op je website. `config.php` blijft alleen op de server en staat in `.gitignore`.
4. Controleer in SiteGround dat er een geldig SSL-certificaat actief is en open je website via HTTPS. HTTP-verzoeken worden automatisch naar HTTPS doorgestuurd. De kaart en reisgegevens zijn openbaar; deel alleen de URL. Log in met je gebruikersaccount om inhoud toe te voegen of aan te passen.

Bewaar `config.php` privé en laat `.htaccess` op de server staan. Dit bestand blokkeert rechtstreekse webtoegang tot de database-inloggegevens, dwingt HTTPS af en voegt beveiligingsheaders toe. De browser krijgt na een HTTPS-bezoek een HSTS-instelling voor één jaar; deze geldt niet voor subdomeinen. Gebruik de kaart via de SiteGround-URL, niet door `index.html` lokaal als bestand te openen. Als PHP of de database nog niet is ingesteld, toont de pagina dat de database niet bereikbaar is.

Bij het eerste websitebezoek worden de startplekken en reisdagen automatisch aangemaakt. Bij de eerste aanmelding worden bestaande eigen highlights uit die browser naar de database overgezet.

De kaart gebruikt persoonlijke accounts voor Joeri en Benoit. Inloggen is beperkt tot 10 pogingen per IP-adres per 15 minuten; een geslaagde aanmelding wist de teller voor dat adres. Bezoekers kunnen alle inhoud bekijken; alleen ingelogde gebruikers kunnen inhoud toevoegen, bewerken of verwijderen.

Wachtwoordherstel stuurt een eenmalige link per e-mail. De link verloopt na één uur en per account kan maximaal één link per 15 minuten worden aangevraagd. De e-mail wordt via PHP `mail()` verzonden; zorg dat SiteGround e-mailverzending toestaat en dat het ingestelde afzenderadres bestaat. Bij de eerste API-aanvraag worden de e-mailadressen uit `config.php` in de database gezet. De automatische deploy overschrijft `config.php` niet: voeg de `emails`- en `password_reset`-instellingen ook handmatig toe aan het bestaande serverbestand. Nieuwe wachtwoord-hashes worden in de database opgeslagen.

Elke reisdag begint met de status **Planning**. Ingelogde gebruikers kunnen een dag handmatig omzetten naar **Dagverslag** of terugzetten naar planning. De status verandert niet automatisch op basis van de datum.

Bij een gekozen overnachtingsplek toont de planning de Open-Meteo-dagverwachting voor de coördinaten van die plek, met minimum- en maximumtemperatuur en een weersituatie. De gegevens worden via de server opgehaald en 30 minuten per locatie gecachet. De verwachting gaat maximaal 16 dagen vooruit; voor latere datums meldt de planning dat er nog geen verwachting beschikbaar is. Voor dit persoonlijke, niet-commerciële gebruik is geen API-sleutel of extra serverinstelling nodig. De PHP-cURL-extensie moet wel beschikbaar zijn (die is al vereist voor de app). Open-Meteo vereist bronvermelding onder CC BY 4.0; de weerkaart linkt daarom naar Open-Meteo.

Dagfoto’s worden als proportionele thumbnails getoond en openen op klik in groter formaat. Ingelogde gebruikers kunnen met **Foto invoegen** een foto bij de planning of het dagverslag plaatsen; de foto wordt samen met de dag opgeslagen. Een foto kan met de verwijderknop op de miniatuur worden verwijderd. De database maakt de benodigde thumbnail-kolom automatisch aan.

## Automatisch deployen vanuit GitHub

De workflow `.github/workflows/deploy-siteground.yml` uploadt `index.html`, `header.html`, `reisverslag.html`, `api.php` en `.htaccess` via SFTP na elke push naar `main`. Hij overschrijft `config.php` niet. De repository moet GitHub Actions toestaan.

1. Schakel in SiteGround Site Tools SSH-toegang in en voeg een aparte deployment-SSH-sleutel toe. Gebruik de SSH/SFTP-host, poort en gebruikersnaam die SiteGround voor jouw site toont. De workflow haalt de SSH-hostkey tijdens deployment op met `ssh-keyscan`; voor sterkere hostauthenticatie kun je deze hostkey vooraf controleren en vastzetten.
2. Voeg in GitHub onder **Settings → Secrets and variables → Actions** deze repository secrets toe:
   - `SFTP_HOST`: de SiteGround SSH-host.
   - `SFTP_PORT`: de SSH-poort van SiteGround.
   - `SFTP_USERNAME` (of `SFTP_USER`): de SiteGround SSH-gebruikersnaam.
   - `SFTP_PRIVATE_KEY`: de volledige private SSH-sleutel waarvan de publieke sleutel bij SiteGround is toegevoegd.
   - `SFTP_KEY_PASSPHRASE`: optioneel; alleen nodig als de private SSH-sleutel met een passphrase is aangemaakt.
   - `SFTP_TARGET_DIR`: het absolute pad naar de map waar `index.html` en `config.php` staan, bijvoorbeeld het SiteGround-pad van je website-root.
3. Commit en push naar `main`, of start **Deploy to SiteGround** handmatig in **Actions**. Controleer de run-log op een geslaagde SFTP-upload.

De workflow genereert tijdens elke deployment een tijdelijke `known_hosts`-lijst met `ssh-keyscan -H` en gebruikt die voor de SFTP-verbinding. Dit vertrouwt de hostkey die op dat moment wordt aangeboden; vastzetten van een vooraf geverifieerde hostkey biedt sterkere bescherming tegen een tussenpersoon. Workflow-deployments verwijderen geen bestanden op de server.
