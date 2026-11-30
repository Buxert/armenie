# Armenië-reiskaart op SiteGround

De gedeelde kaart gebruikt PHP 8.1 of nieuwer en MySQL/MariaDB op dezelfde SiteGround-hosting. De API maakt de tabellen en de twee start-highlights automatisch aan.

1. Kies in SiteGround Site Tools een PHP-versie van 8.1 of nieuwer. Maak daar ook een MySQL-database en databasegebruiker aan, en geef die gebruiker toegang tot de database.
2. Kopieer `config.example.php` naar `config.php` en vul daarin de databasehost, databasenaam, databasegebruiker en het databasewachtwoord in. Kies ook een lang, uniek gedeeld wachtwoord voor jou en je vriend. Commit of push `config.php` nooit naar GitHub.
3. Upload `index.html`, `api.php`, `config.php` en `.htaccess` naar dezelfde map op je website. Upload de installatie-instructies, `.gitignore` en `config.example.php` niet als je ze niet op de website wilt publiceren.
4. Open je website via HTTPS en log in met het gedeelde wachtwoord. Deel de URL en het wachtwoord met je vriend.

Bewaar `config.php` privé en laat `.htaccess` op de server staan. Dit bestand blokkeert rechtstreekse webtoegang tot de database-inloggegevens. Gebruik de kaart via de SiteGround-URL, niet door `index.html` lokaal als bestand te openen. Als PHP of de database nog niet is ingesteld, toont de pagina dat de database niet bereikbaar is.

Bij de eerste aanmelding worden bestaande eigen highlights uit de lokale browser automatisch naar de database overgezet. De eerste aanmelding initialiseert ook de startplekken.

De kaart gebruikt één gedeeld wachtwoord voor beide bijdragers. Iedereen met dat wachtwoord kan highlights toevoegen, bewerken en verwijderen.
