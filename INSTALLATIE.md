# Armenië-reiskaart op SiteGround

De gedeelde kaart gebruikt PHP 8.1 of nieuwer en MySQL/MariaDB op dezelfde SiteGround-hosting. De API maakt de tabellen en de twee start-highlights automatisch aan.

1. Kies in SiteGround Site Tools een PHP-versie van 8.1 of nieuwer. Maak daar ook een MySQL-database en databasegebruiker aan, en geef die gebruiker toegang tot de database.
2. Kopieer `config.example.php` naar `config.php` en vul daarin de databasehost, databasenaam, databasegebruiker en het databasewachtwoord in. Kies ook een lang, uniek gedeeld wachtwoord voor jou en je vriend. Commit of push `config.php` nooit naar GitHub.
3. Upload `index.html`, `api.php`, `config.php` en `.htaccess` eenmalig naar dezelfde map op je website. `config.php` blijft alleen op de server en staat in `.gitignore`.
4. Open je website via HTTPS en log in met het gedeelde wachtwoord. Deel de URL en het wachtwoord met je vriend.

Bewaar `config.php` privé en laat `.htaccess` op de server staan. Dit bestand blokkeert rechtstreekse webtoegang tot de database-inloggegevens. Gebruik de kaart via de SiteGround-URL, niet door `index.html` lokaal als bestand te openen. Als PHP of de database nog niet is ingesteld, toont de pagina dat de database niet bereikbaar is.

Bij de eerste aanmelding worden bestaande eigen highlights uit de lokale browser automatisch naar de database overgezet. De eerste aanmelding initialiseert ook de startplekken.

De kaart gebruikt één gedeeld wachtwoord voor beide bijdragers. Iedereen met dat wachtwoord kan highlights toevoegen, bewerken en verwijderen.

## Automatisch deployen vanuit GitHub

De workflow `.github/workflows/deploy-siteground.yml` uploadt `index.html`, `api.php` en `.htaccess` via SFTP na elke push naar `main`. Hij overschrijft `config.php` niet. De repository moet GitHub Actions toestaan.

1. Schakel in SiteGround Site Tools SSH-toegang in en voeg een aparte deployment-SSH-sleutel toe. De private sleutel moet zonder passphrase bruikbaar zijn voor non-interactive GitHub Actions. Gebruik de SSH/SFTP-host, poort en gebruikersnaam die SiteGround voor jouw site toont. Controleer ook het server-hostsleutelfingerprint via SiteGround.
2. Voeg in GitHub onder **Settings → Secrets and variables → Actions** deze repository secrets toe:
   - `SFTP_HOST`: de SiteGround SSH-host.
   - `SFTP_PORT`: de SSH-poort van SiteGround.
   - `SFTP_USERNAME` (of `SFTP_USER`): de SiteGround SSH-gebruikersnaam.
   - `SFTP_PRIVATE_KEY`: de volledige private SSH-sleutel waarvan de publieke sleutel bij SiteGround is toegevoegd.
   - `SFTP_KEY_PASSPHRASE`: optioneel; alleen nodig als de private SSH-sleutel met een passphrase is aangemaakt.
   - `SFTP_KNOWN_HOSTS`: de geverifieerde host key in `known_hosts`-formaat.
   - `SFTP_TARGET_DIR`: het absolute pad naar de map waar `index.html` en `config.php` staan, bijvoorbeeld het SiteGround-pad van je website-root.
3. Commit en push naar `main`, of start **Deploy to SiteGround** handmatig in **Actions**. Controleer de run-log op een geslaagde SFTP-upload.

Genereer `SFTP_KNOWN_HOSTS` met `ssh-keyscan -p <poort> <host>` en vergelijk de fingerprint met de waarde die SiteGround opgeeft vóór je hem als secret opslaat. Gebruik geen ongecontroleerde `ssh-keyscan`-uitvoer als vertrouwensanker. Workflow-deployments verwijderen geen bestanden op de server.
