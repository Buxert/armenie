<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

session_set_cookie_params([
    'httponly' => true,
    'secure' => true,
    'samesite' => 'Strict',
]);
session_start();

function requestLang(): string
{
    static $lang = null;
    if ($lang === null) {
        $lang = (($_GET['lang'] ?? '') === 'en') ? 'en' : 'nl';
    }
    return $lang;
}

function translateApiText(string $text): string
{
    if (requestLang() !== 'en') {
        return $text;
    }
    static $translations = [
        'Alleen Benoit en Joeri kunnen de reisgegevens bewerken.' => 'Only Benoit and Joeri can edit the trip content.',
        'Alleen highlights met categorie Route kunnen een GPX-track hebben.' => 'Only highlights in the Route category can have a GPX track.',
        'Beveiligingscontrole mislukt. Vernieuw de pagina en probeer opnieuw.' => 'Security check failed. Refresh the page and try again.',
        'Configuratie ontbreekt. Stel config.php in.' => 'Configuration is missing. Set up config.php.',
        'Database-instellingen ontbreken in config.php.' => 'Database settings are missing in config.php.',
        'Datum en opmerking moeten tekst zijn.' => 'Date and comment must be text.',
        'Datum, planning, reisverslag of dagstatus is ongeldig.' => 'Date, plan, journal entry or day status is invalid.',
        'Datum, titel en verslag moeten tekst zijn.' => 'Date, title and report must be text.',
        'De foto is te groot. Gebruik een foto van maximaal 2 MB.' => 'The photo is too large. Use a photo of at most 2 MB.',
        'De foto kon niet worden ontvangen. Kies een kleinere foto en probeer opnieuw.' => 'The photo could not be received. Choose a smaller photo and try again.',
        'De kleinere voorbeeldfoto heeft een ongeldig formaat.' => 'The smaller preview photo has an invalid format.',
        'De kleinere voorbeeldfoto kon niet worden verwerkt.' => 'The smaller preview photo could not be processed.',
        'De opgegeven volgorde komt niet overeen met de foto’s van deze dag.' => 'The given order does not match the photos for this day.',
        'De opgegeven volgorde komt niet overeen met de foto’s van deze highlight.' => 'The given order does not match the photos for this highlight.',
        'De opgemaakte planning of het dagverslag is te lang.' => 'The formatted plan or journal entry is too long.',
        'De resetlink of het nieuwe wachtwoord is ongeldig. Wachtwoorden moeten minimaal 12 tekens en maximaal 72 bytes bevatten.' => 'The reset link or the new password is invalid. Passwords must be at least 12 characters and at most 72 bytes.',
        'De titel van de dag mag maximaal 100 tekens zijn.' => "The day's title may be at most 100 characters.",
        'De uitnodiging is opgeslagen, maar de e-mail kon niet worden verzonden.' => 'The invitation was saved, but the email could not be sent.',
        'De uitnodiging is vernieuwd, maar de e-mail kon niet worden verzonden.' => 'The invitation was renewed, but the email could not be sent.',
        'De uitnodigingslink of het wachtwoord is ongeldig. Wachtwoorden moeten minimaal 12 tekens en maximaal 72 bytes bevatten.' => 'The invitation link or the password is invalid. Passwords must be at least 12 characters and at most 72 bytes.',
        'De voorbeeldfoto heeft een ongeldig formaat.' => 'The preview photo has an invalid format.',
        'De voorbeeldfoto kon niet worden verwerkt.' => 'The preview photo could not be processed.',
        'De weerbron is tijdelijk niet bereikbaar.' => 'The weather source is temporarily unreachable.',
        'De weerdata kan niet worden opgehaald omdat cURL niet beschikbaar is op de server.' => 'The weather data cannot be fetched because cURL is unavailable on the server.',
        'Deze dag of highlight bestaat niet meer.' => 'This day or highlight no longer exists.',
        'Deze dagopmerking bestaat niet meer.' => 'This day comment no longer exists.',
        'Deze foto-ID is al in gebruik.' => 'This photo ID is already in use.',
        'Deze handige link bestaat niet meer.' => 'This useful link no longer exists.',
        'Deze highlight bestaat niet meer.' => 'This highlight no longer exists.',
        'Deze highlight-opmerking bestaat niet meer.' => 'This highlight comment no longer exists.',
        'Deze reisdag bestaat niet meer.' => 'This trip day no longer exists.',
        'Deze resetlink is ongeldig of verlopen. Vraag een nieuwe link aan.' => 'This reset link is invalid or expired. Request a new link.',
        'Deze uitnodiging is ongeldig of verlopen. Vraag de beheerder om een nieuwe uitnodiging.' => 'This invitation is invalid or expired. Ask the admin for a new invitation.',
        'Dit account bestaat niet meer.' => 'This account no longer exists.',
        'Dit bestand is geen geldig GPX-bestand met een route of track.' => 'This file is not a valid GPX file with a route or track.',
        'Een opmerking is verplicht en mag maximaal 1.000 tekens bevatten.' => 'A comment is required and may be at most 1,000 characters.',
        'E-mailinstellingen (password_reset.from_email/base_url) ontbreken of zijn ongeldig in config.php.' => 'Email settings (password_reset.from_email/base_url) are missing or invalid in config.php.',
        'Er bestaat al een account met dit e-mailadres.' => 'An account with this email address already exists.',
        'Er staat al een andere uitnodiging open met dit token.' => 'Another invitation is already pending with this token.',
        'Er staat al een uitnodiging open voor dit e-mailadres.' => 'An invitation is already pending for this email address.',
        'Foto niet gevonden.' => 'Photo not found.',
        'Gebruik een geldige JPG-, PNG- of WebP-foto.' => 'Use a valid JPG, PNG or WebP photo.',
        'Gebruikersnaam of wachtwoord klopt niet.' => 'Username or password is incorrect.',
        'Geef een geldige link (beginnend met http:// of https://) naar Strava of Komoot.' => 'Provide a valid link (starting with http:// or https://) to Strava or Komoot.',
        'Geen GPX-track gevonden.' => 'No GPX track found.',
        'Het GPX-bestand is te groot. Gebruik een bestand van maximaal 5 MB.' => 'The GPX file is too large. Use a file of at most 5 MB.',
        'Het serveradres voor de accountbeveiliging kon niet worden bepaald.' => 'The server address for account security could not be determined.',
        'Het serveradres voor de inlogbeveiliging kon niet worden bepaald.' => 'The server address for login security could not be determined.',
        'Highlight niet gevonden.' => 'Highlight not found.',
        'Je kunt alleen foto’s toevoegen aan je eigen dagverslagen.' => 'You can only add photos to your own journal entries.',
        'Je kunt alleen je eigen dagverslagen verwijderen.' => 'You can only delete your own journal entries.',
        'Je kunt alleen je eigen dagverslagfoto’s verwijderen.' => 'You can only delete your own journal entry photos.',
        'Je kunt alleen je eigen opmerkingen bewerken.' => 'You can only edit your own comments.',
        'Je kunt alleen je eigen opmerkingen verwijderen.' => 'You can only delete your own comments.',
        'Kies bestaande activiteiten of bezienswaardigheden, geen overnachtingsplek.' => 'Choose existing activities or sights, not an overnight stay.',
        'Kies een bestaande highlight met de categorie Overnachting.' => 'Choose an existing highlight with the Overnight stay category.',
        'Kies een dag tussen 4 en 14 december 2026.' => 'Choose a day between December 4 and 14, 2026.',
        'Kies een geldige reisdag.' => 'Choose a valid trip day.',
        'Kies een geldige reisdag en overnachtingsplek.' => 'Choose a valid trip day and overnight stay.',
        'Kies een van de vijf beschikbare highlight-categorieën.' => 'Choose one of the five available highlight categories.',
        'Kies geldige overnachtingsplekken en activiteiten.' => 'Choose valid overnight stays and activities.',
        'Log eerst in om de gedeelde reis-app te gebruiken.' => 'Log in first to use the shared trip app.',
        'Log eerst in om te reageren.' => 'Log in first to comment.',
        'Maximaal 10 video\'s per dag.' => 'Maximum 10 videos per day.',
        'Naam, adres en omschrijving moeten tekst zijn.' => 'Name, address and description must be text.',
        'Naam is verplicht (maximaal 80 tekens); adres maximaal 200 tekens; omschrijving is te lang.' => 'Name is required (maximum 80 characters); address maximum 200 characters; description is too long.',
        'Onbekende actie.' => 'Unknown action.',
        'Onbekende highlight-categorie.' => 'Unknown highlight category.',
        'Ongeldige aanvraag.' => 'Invalid request.',
        'Ongeldige coördinaten voor de weersverwachting.' => 'Invalid coordinates for the weather forecast.',
        'Ongeldige dag.' => 'Invalid day.',
        'Ongeldige dag of foto-ID.' => 'Invalid day or photo ID.',
        'Ongeldige dagopmerking.' => 'Invalid day comment.',
        'Ongeldige dagopmerking-ID.' => 'Invalid day comment ID.',
        'Ongeldige foto-ID.' => 'Invalid photo ID.',
        'Ongeldige foto-volgorde.' => 'Invalid photo order.',
        'Ongeldige highlight-ID.' => 'Invalid highlight ID.',
        'Ongeldige highlight of foto-ID.' => 'Invalid highlight or photo ID.',
        'Ongeldige highlight-opmerking.' => 'Invalid highlight comment.',
        'Ongeldige kaartlocatie.' => 'Invalid map location.',
        'Ongeldige link-ID.' => 'Invalid link ID.',
        'Ongeldig e-mailadres.' => 'Invalid email address.',
        'Ongeldige opmerking-ID.' => 'Invalid comment ID.',
        'Ongeldige overnachtingsplek.' => 'Invalid overnight stay.',
        'Ongeldige reactie.' => 'Invalid reaction.',
        'Ongeldige reisverslag-ID.' => 'Invalid journal entry ID.',
        'Ongeldige YouTube-link. Gebruik een youtube.com- of youtu.be-link.' => 'Invalid YouTube link. Use a youtube.com or youtu.be link.',
        'Ongeldig foto-uploadbestand.' => 'Invalid photo upload file.',
        'Per highlight kun je maximaal 5 foto’s toevoegen.' => 'You can add a maximum of 5 photos per highlight.',
        'Per reisverslag kun je maximaal 5 foto’s toevoegen.' => 'You can add a maximum of 5 photos per journal entry.',
        'Reisverslag niet gevonden.' => 'Journal entry not found.',
        'Selecteer een foto om te uploaden.' => 'Select a photo to upload.',
        'Selecteer een geldige foto om te uploaden.' => 'Select a valid photo to upload.',
        'Selecteer een geldig GPX-bestand om te uploaden.' => 'Select a valid GPX file to upload.',
        'Serverfout. Controleer de PHP-foutlog in SiteGround.' => 'Server error. Check the PHP error log in SiteGround.',
        'Stel de persoonlijke accounts van Joeri en Benoit in config.php in.' => "Set up Joeri and Benoit's personal accounts in config.php.",
        'Stel voor Joeri en Benoit geldige wachtwoord-hashes in config.php in.' => 'Set valid password hashes for Joeri and Benoit in config.php.',
        'Te veel accountaanvragen vanaf dit netwerk. Probeer het later opnieuw.' => 'Too many account requests from this network. Try again later.',
        'Te veel inlogpogingen vanaf dit netwerk. Probeer het na de aangegeven wachttijd opnieuw.' => 'Too many login attempts from this network. Try again after the indicated waiting time.',
        'Titel is verplicht (maximaal 120 tekens); verslag is verplicht (maximaal 10.000 tekens).' => 'Title is required (maximum 120 characters); report is required (maximum 10,000 characters).',
        'Voor dit e-mailadres staat al een uitnodiging open. Gebruik de uitnodigingslink.' => 'An invitation is already pending for this email address. Use the invitation link.',
        'Voor dit e-mailadres staat geen uitnodiging open.' => 'No invitation is pending for this email address.',
        'Vul een geldige datum in.' => 'Enter a valid date.',
        'Vul een geldige link, titel en website in.' => 'Enter a valid link, title and website.',
        'Vul een geldige naam, een e-mailadres en een wachtwoord van 12 tot 72 bytes in.' => 'Enter a valid name, an email address and a password of 12 to 72 bytes.',
        'Vul een geldige naam en e-mailadres in.' => 'Enter a valid name and email address.',
        'Vul een titel en een geldige http- of https-website in.' => 'Enter a title and a valid http or https website.',
        'Vul een titel en website in.' => 'Enter a title and website.',
        'Als dit e-mailadres bij een account hoort, ontvang je instructies om het wachtwoord te wijzigen.' => 'If this email address belongs to an account, you will receive instructions to change the password.',
    ];
    return $translations[$text] ?? $text;
}

function respond(int $status, array $data): never
{
    http_response_code($status);
    foreach (['error', 'message'] as $key) {
        if (isset($data[$key]) && is_string($data[$key])) {
            $data[$key] = translateApiText($data[$key]);
        }
    }
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function requestData(): array
{
    $data = json_decode(file_get_contents('php://input') ?: '', true);
    if (!is_array($data)) {
        respond(400, ['error' => 'Ongeldige aanvraag.']);
    }
    return $data;
}

function isAdminSession(array $users): bool
{
    $username = $_SESSION['user'] ?? null;
    $sessionPasswordHash = $_SESSION['password_hash'] ?? null;
    return !empty($_SESSION['authenticated'])
        && ($_SESSION['role'] ?? 'admin') === 'admin'
        && is_string($username)
        && isset($users[$username])
        && is_string($sessionPasswordHash)
        && hash_equals($users[$username], $sessionPasswordHash);
}

function isAuthenticatedSession(array $users, PDO $pdo): bool
{
    if (isAdminSession($users)) {
        return true;
    }
    if (empty($_SESSION['authenticated']) || ($_SESSION['role'] ?? '') !== 'guest') {
        return false;
    }
    $email = $_SESSION['email'] ?? null;
    $sessionPasswordHash = $_SESSION['password_hash'] ?? null;
    if (!is_string($email) || !is_string($sessionPasswordHash)) {
        return false;
    }
    $account = $pdo->prepare('SELECT display_name, password_hash FROM guest_accounts WHERE email = ?');
    $account->execute([$email]);
    $row = $account->fetch();
    if (!$row || !hash_equals($row['password_hash'], $sessionPasswordHash)) {
        return false;
    }
    $_SESSION['user'] = $row['display_name'];
    return true;
}

function requireAuthentication(array $users, PDO $pdo): void
{
    if (!isAuthenticatedSession($users, $pdo)) {
        respond(401, ['error' => 'Log eerst in om de gedeelde reis-app te gebruiken.']);
    }
}

function requireEditorAuthentication(array $users): void
{
    if (!isAdminSession($users)) {
        respond(403, ['error' => 'Alleen Benoit en Joeri kunnen de reisgegevens bewerken.']);
    }
}

function extractYoutubeVideoId(string $url): ?string
{
    $url = trim($url);
    if ($url === '') {
        return null;
    }
    if (preg_match('#^https?://(?:www\.|m\.)?youtube\.com/watch\?(?:.*&)?v=([A-Za-z0-9_-]{11})(?:&.*)?$#', $url, $matches)) {
        return $matches[1];
    }
    if (preg_match('#^https?://(?:www\.)?youtu\.be/([A-Za-z0-9_-]{11})(?:\?.*)?$#', $url, $matches)) {
        return $matches[1];
    }
    if (preg_match('#^https?://(?:www\.|m\.)?youtube\.com/(?:shorts|embed)/([A-Za-z0-9_-]{11})(?:\?.*)?$#', $url, $matches)) {
        return $matches[1];
    }
    return null;
}

function requireCsrfToken(): void
{
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf_token'] ?? '';
    if ($expected === '' || !is_string($provided) || !hash_equals($expected, $provided)) {
        respond(403, ['error' => 'Beveiligingscontrole mislukt. Vernieuw de pagina en probeer opnieuw.']);
    }
}

function guestInviteMailConfig(array $config): ?array
{
    $settings = $config['password_reset'] ?? [];
    $fromEmail = is_array($settings) ? ($settings['from_email'] ?? '') : '';
    $baseUrl = is_array($settings) ? ($settings['base_url'] ?? '') : '';
    $baseParts = is_string($baseUrl) ? parse_url($baseUrl) : false;
    if (
        !is_string($fromEmail) ||
        filter_var($fromEmail, FILTER_VALIDATE_EMAIL) === false ||
        !is_string($baseUrl) ||
        filter_var($baseUrl, FILTER_VALIDATE_URL) === false ||
        !is_array($baseParts) ||
        ($baseParts['scheme'] ?? '') !== 'https' ||
        !isset($baseParts['host']) ||
        isset($baseParts['query'], $baseParts['fragment'], $baseParts['user'], $baseParts['pass'])
    ) {
        return null;
    }
    return ['fromEmail' => $fromEmail, 'baseUrl' => rtrim($baseUrl, '/')];
}

function deeplTranslateText(string $html, array $config): ?string
{
    // Als DeepL binnen dit request al eens niet bereikbaar was of een fout gaf, niet opnieuw
    // proberen: bij meerdere te vertalen velden in één request (bv. de highlights-lijst)
    // voorkomt dit dat een onbereikbare DeepL-API elk veld apart laat wachten op een timeout.
    static $unavailableThisRequest = false;
    if ($unavailableThisRequest) {
        return null;
    }
    $apiKey = $config['deepl']['api_key'] ?? null;
    if (!is_string($apiKey) || $apiKey === '' || !function_exists('curl_init')) {
        return null;
    }
    $endpoint = str_ends_with($apiKey, ':fx')
        ? 'https://api-free.deepl.com/v2/translate'
        : 'https://api.deepl.com/v2/translate';
    $handle = curl_init($endpoint);
    if ($handle === false) {
        $unavailableThisRequest = true;
        return null;
    }
    curl_setopt_array($handle, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => ['Authorization: DeepL-Auth-Key ' . $apiKey],
        CURLOPT_POSTFIELDS => http_build_query([
            'text' => $html,
            'source_lang' => 'NL',
            'target_lang' => 'EN-GB',
            'tag_handling' => 'html',
        ], '', '&', PHP_QUERY_RFC3986),
        CURLOPT_USERAGENT => 'Armenie-reiskaart/1.0',
    ]);
    $responseBody = curl_exec($handle);
    $httpStatus = (int)curl_getinfo($handle, CURLINFO_HTTP_CODE);
    curl_close($handle);
    if (!is_string($responseBody) || $httpStatus !== 200) {
        $unavailableThisRequest = true;
        return null;
    }
    $response = json_decode($responseBody, true);
    $translated = $response['translations'][0]['text'] ?? null;
    return is_string($translated) ? $translated : null;
}

/**
 * De reisinhoud bevat [[highlight:id]]...[[/highlight]] en [[photo:id]]-markers (zie
 * storedTextMarkerPattern in js/utils.js) die letterlijk bewaard moeten blijven. DeepL
 * laat HTML-tags ongemoeid in tag_handling=html, dus de markers worden tijdelijk naar
 * <span class="..."> omgezet zodat alleen de omliggende tekst vertaald wordt.
 */
function maskStoredContentMarkers(string $html): array
{
    $placeholders = [];
    $counter = 0;
    $html = preg_replace_callback(
        '/\[\[highlight:([A-Za-z0-9_-]{1,80})]](.*?)\[\[\/highlight]]/si',
        function (array $matches) use (&$counter, &$placeholders): string {
            $counter++;
            $class = "deepl-ph-hl-{$counter}";
            $placeholders[$class] = ['type' => 'highlight', 'id' => $matches[1]];
            return '<span class="' . $class . '">' . $matches[2] . '</span>';
        },
        $html
    ) ?? $html;
    $html = preg_replace_callback(
        '/\[\[photo:([a-f0-9]{32})]]/i',
        function (array $matches) use (&$counter, &$placeholders): string {
            $counter++;
            $class = "deepl-ph-ph-{$counter}";
            $placeholders[$class] = ['type' => 'photo', 'id' => $matches[1]];
            return '<span class="' . $class . '"></span>';
        },
        $html
    ) ?? $html;
    return [$html, $placeholders];
}

function unmaskStoredContentMarkers(string $html, array $placeholders): string
{
    foreach ($placeholders as $class => $placeholder) {
        $pattern = '/<span class="' . preg_quote($class, '/') . '">(.*?)<\/span>/si';
        $replacement = $placeholder['type'] === 'highlight'
            ? '[[highlight:' . $placeholder['id'] . ']]$1[[/highlight]]'
            : '[[photo:' . $placeholder['id'] . ']]';
        $html = preg_replace($pattern, $replacement, $html) ?? $html;
    }
    return $html;
}

/**
 * Namen van de reizigers zijn eigennamen, geen te vertalen tekst: DeepL herkent "Joeri" als de
 * getransliteerde vorm van "Yuri" en vertaalt het zo, tenzij het als translate="no" gemarkeerd is
 * (ondersteund bij tag_handling=html). Wordt voor en na deeplTranslateText() toegepast.
 */
function maskProtectedNames(string $html): string
{
    return preg_replace('/\b(Joeri|Benoit|Bux)\b/', '<span translate="no">$1</span>', $html) ?? $html;
}

function unmaskProtectedNames(string $html): string
{
    return preg_replace('/<span translate="no">(Joeri|Benoit|Bux)<\/span>/', '$1', $html) ?? $html;
}

/**
 * Herkent een al opgeslagen Engelse vertaling die van vóór maskProtectedNames() dateert, waarin
 * DeepL "Joeri" naar "Yuri" vertaalde. Forceert dan een hervertaling zodat de cache zichzelf
 * herstelt zodra de pagina weer in het Engels wordt bekeken.
 */
function hasMistranslatedProtectedName(string $html): bool
{
    return (bool)preg_match('/\bYuri\b/', $html);
}

/**
 * Vertaalt opgeslagen reisinhoud (highlight-omschrijving, dagplanning/dagverslag) automatisch
 * naar het Engels via DeepL. Geeft null terug (nooit een lege string) als de vertaling niet
 * lukte — de aanroeper valt dan terug op de originele Nederlandse tekst, zodat opslaan of tonen
 * van content nooit faalt op een ontbrekende of weigerende vertaal-API.
 */
function translateStoredHtmlToEnglish(string $html, array $config): ?string
{
    if (trim($html) === '') {
        return '';
    }
    [$masked, $placeholders] = maskStoredContentMarkers($html);
    $masked = maskProtectedNames($masked);
    $translated = deeplTranslateText($masked, $config);
    if ($translated === null) {
        return null;
    }
    $translated = unmaskProtectedNames($translated);
    return unmaskStoredContentMarkers($translated, $placeholders);
}

function sendGuestSetupEmail(array $mailConfig, string $email, string $name, string $token, string $type): bool
{
    $setupUrl = $mailConfig['baseUrl'] . '/index.html?invite=' . rawurlencode($token);
    $expiresIn = $type === 'invite' ? '24 uur' : '1 uur';
    $purpose = $type === 'invite'
        ? 'Je bent uitgenodigd voor de Armenië-reiskaart. Stel via deze link je wachtwoord in:'
        : 'Er is een verzoek gedaan om het wachtwoord van je Armenië-reiskaartaccount te wijzigen. Stel via deze link een nieuw wachtwoord in:';
    $message = "Hoi {$name},\n\n{$purpose}\n\n"
        . "De eenmalige link verloopt over {$expiresIn}:\n{$setupUrl}\n\n"
        . "Heb je dit niet verwacht? Dan kun je deze e-mail negeren.";
    $headers = "From: Armenie-reiskaart <{$mailConfig['fromEmail']}>\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n";
    return mail($email, 'Uitnodiging Armenië-reiskaart', $message, $headers);
}

function attachHighlightComments(PDO $pdo, array $highlights): array
{
    $comments = $pdo->query(
        'SELECT id, highlight_id, author, content, created_at, edited_at
         FROM highlight_comments ORDER BY created_at'
    )->fetchAll();
    $commentsByHighlight = [];
    foreach ($comments as $comment) {
        $commentsByHighlight[$comment['highlight_id']][] = $comment;
    }
    foreach ($highlights as &$highlight) {
        $highlight['comments'] = $commentsByHighlight[$highlight['id']] ?? [];
    }
    unset($highlight);
    return $highlights;
}

function currentReactionUserKey(array $users, PDO $pdo): ?string
{
    if (!isAuthenticatedSession($users, $pdo)) {
        return null;
    }
    if (isAdminSession($users)) {
        return hash('sha256', 'admin:' . $_SESSION['user']);
    }
    return hash('sha256', 'guest:' . $_SESSION['email']);
}

function reactionDisplayNames(PDO $pdo, array $users): array
{
    $namesByUserKey = [];
    foreach ($users as $username => $_passwordHash) {
        $namesByUserKey[hash('sha256', 'admin:' . $username)] = $username;
    }
    $guests = $pdo->query('SELECT email, display_name FROM guest_accounts')->fetchAll();
    foreach ($guests as $guest) {
        $namesByUserKey[hash('sha256', 'guest:' . $guest['email'])] = $guest['display_name'];
    }
    return $namesByUserKey;
}

function attachReactions(
    PDO $pdo,
    array $entities,
    string $entityType,
    string $keyField,
    ?string $userKey,
    array $namesByUserKey
): array
{
    foreach ($entities as &$entity) {
        $entity['reactions'] = [];
    }
    unset($entity);
    if (!$entities) {
        return $entities;
    }

    $keys = array_values(array_filter(
        array_column($entities, $keyField),
        static fn ($key): bool => is_string($key)
    ));
    if (!$keys) {
        return $entities;
    }

    $placeholders = implode(',', array_fill(0, count($keys), '?'));
    $statement = $pdo->prepare(
        "SELECT entity_key, emoji, user_key FROM reaction_votes
         WHERE entity_type = ? AND emoji <> '' AND entity_key IN ($placeholders)"
    );
    $statement->execute([$entityType, ...$keys]);
    $reactionsByEntity = [];
    foreach ($statement->fetchAll() as $vote) {
        $key = $vote['entity_key'];
        $emoji = $vote['emoji'];
        $reactionsByEntity[$key][$emoji] ??= [
            'emoji' => $emoji,
            'count' => 0,
            'reacted' => false,
            'users' => [],
        ];
        $reactionsByEntity[$key][$emoji]['count']++;
        if ($userKey !== null && isset($namesByUserKey[$vote['user_key']])) {
            $reactionsByEntity[$key][$emoji]['users'][] = $namesByUserKey[$vote['user_key']];
        }
        if ($userKey !== null && hash_equals($userKey, $vote['user_key'])) {
            $reactionsByEntity[$key][$emoji]['reacted'] = true;
        }
    }

    foreach ($reactionsByEntity as &$entityReactions) {
        foreach ($entityReactions as &$reaction) {
            $reaction['users'] = array_values($reaction['users']);
            sort($reaction['users'], SORT_NATURAL | SORT_FLAG_CASE);
        }
        unset($reaction);
    }
    unset($entityReactions);

    foreach ($entities as &$entity) {
        $entity['reactions'] = array_values($reactionsByEntity[$entity[$keyField]] ?? []);
    }
    unset($entity);
    return $entities;
}

function detectVisitorDevice(string $userAgent): string
{
    if (preg_match('/iPad|Tablet(?!.*Mobile)/i', $userAgent)) {
        return 'tablet';
    }
    if (preg_match('/Mobi|Android|iPhone|iPod/i', $userAgent)) {
        return 'mobiel';
    }
    return 'desktop';
}

function lookupVisitorGeo(string $ip): array
{
    $empty = ['country' => null, 'city' => null];
    if (!function_exists('curl_init') || filter_var($ip, FILTER_VALIDATE_IP) === false) {
        return $empty;
    }
    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
        return $empty;
    }
    $handle = curl_init('http://ip-api.com/json/' . rawurlencode($ip) . '?fields=status,country,city');
    if ($handle === false) {
        return $empty;
    }
    curl_setopt_array($handle, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 3,
        CURLOPT_TIMEOUT => 5,
        CURLOPT_USERAGENT => 'Armenie-reiskaart/1.0',
    ]);
    $body = curl_exec($handle);
    $httpStatus = (int)curl_getinfo($handle, CURLINFO_HTTP_CODE);
    curl_close($handle);
    $data = is_string($body) && $httpStatus === 200 ? json_decode($body, true) : null;
    if (!is_array($data) || ($data['status'] ?? '') !== 'success') {
        return $empty;
    }
    return [
        'country' => is_string($data['country'] ?? null) && $data['country'] !== '' ? $data['country'] : null,
        'city' => is_string($data['city'] ?? null) && $data['city'] !== '' ? $data['city'] : null,
    ];
}

function ensureAnalyticsTables(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS analytics_sessions (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            visitor_id CHAR(36) NOT NULL,
            is_returning TINYINT(1) NOT NULL DEFAULT 0,
            ip_address VARCHAR(45) NOT NULL,
            device VARCHAR(16) NOT NULL,
            country VARCHAR(80) NULL,
            city VARCHAR(100) NULL,
            page_views INT UNSIGNED NOT NULL DEFAULT 1,
            started_at INT UNSIGNED NOT NULL,
            last_seen_at INT UNSIGNED NOT NULL,
            INDEX analytics_sessions_visitor (visitor_id),
            INDEX analytics_sessions_started (started_at)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS analytics_pageviews (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            session_id INT UNSIGNED NOT NULL,
            path VARCHAR(255) NOT NULL,
            viewed_at INT UNSIGNED NOT NULL,
            INDEX analytics_pageviews_session (session_id),
            INDEX analytics_pageviews_viewed (viewed_at)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS analytics_geo_cache (
            ip_address VARCHAR(45) NOT NULL PRIMARY KEY,
            country VARCHAR(80) NULL,
            city VARCHAR(100) NULL,
            looked_up_at INT UNSIGNED NOT NULL
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
}

function parseGpxTrackPoints(string $gpxXml): array
{
    $previousErrorSetting = libxml_use_internal_errors(true);
    $xml = simplexml_load_string($gpxXml, SimpleXMLElement::class, LIBXML_NONET);
    libxml_clear_errors();
    libxml_use_internal_errors($previousErrorSetting);
    if ($xml === false) {
        return [];
    }
    $nodes = $xml->xpath("//*[local-name()='trkpt' or local-name()='rtept']");
    if (!$nodes) {
        return [];
    }
    $points = [];
    foreach ($nodes as $node) {
        $attributes = $node->attributes();
        $lat = isset($attributes['lat']) ? (float)$attributes['lat'] : null;
        $lon = isset($attributes['lon']) ? (float)$attributes['lon'] : null;
        if ($lat === null || $lon === null || $lat < -90 || $lat > 90 || $lon < -180 || $lon > 180) {
            continue;
        }
        $eleNodes = $node->xpath("./*[local-name()='ele']");
        $ele = $eleNodes && isset($eleNodes[0]) && is_numeric((string)$eleNodes[0]) ? (float)$eleNodes[0] : null;
        $points[] = ['lat' => $lat, 'lon' => $lon, 'ele' => $ele];
    }
    return $points;
}

function haversineDistanceKm(float $lat1, float $lon1, float $lat2, float $lon2): float
{
    $earthRadiusKm = 6371.0;
    $latDelta = deg2rad($lat2 - $lat1);
    $lonDelta = deg2rad($lon2 - $lon1);
    $a = sin($latDelta / 2) ** 2
        + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($lonDelta / 2) ** 2;
    return $earthRadiusKm * 2 * atan2(sqrt($a), sqrt(1 - $a));
}

function computeGpxRouteStats(array $points): array
{
    $distanceKm = 0.0;
    $elevationGainM = null;
    $previous = null;
    foreach ($points as $point) {
        if ($previous !== null) {
            $distanceKm += haversineDistanceKm($previous['lat'], $previous['lon'], $point['lat'], $point['lon']);
            if ($previous['ele'] !== null && $point['ele'] !== null) {
                $delta = $point['ele'] - $previous['ele'];
                if ($delta > 0) {
                    $elevationGainM = ($elevationGainM ?? 0) + $delta;
                }
            }
        }
        $previous = $point;
    }
    return [
        'distanceKm' => round($distanceKm, 2),
        'elevationGainM' => $elevationGainM !== null ? (int)round($elevationGainM) : null,
    ];
}

try {
    $configPath = __DIR__ . '/config.php';
    if (!is_file($configPath)) {
        respond(503, ['error' => 'Configuratie ontbreekt. Stel config.php in.']);
    }
    $config = require $configPath;
    $dbConfig = $config['database'] ?? [];
    foreach (['host', 'name', 'user', 'password'] as $key) {
        if (!isset($dbConfig[$key]) || str_starts_with((string)$dbConfig[$key], 'VUL_HIER_')) {
            respond(503, ['error' => 'Database-instellingen ontbreken in config.php.']);
        }
    }
    $users = $config['users'] ?? null;
    $requiredUsers = ['Joeri', 'Benoit'];
    if (!is_array($users) || count($users) !== count($requiredUsers)) {
        respond(503, ['error' => 'Stel de persoonlijke accounts van Joeri en Benoit in config.php in.']);
    }
    foreach ($requiredUsers as $requiredUser) {
        $passwordHash = $users[$requiredUser] ?? null;
        if (
            !is_string($passwordHash) ||
            str_starts_with($passwordHash, 'VUL_HIER_') ||
            password_get_info($passwordHash)['algo'] === null
        ) {
            respond(503, ['error' => 'Stel voor Joeri en Benoit geldige wachtwoord-hashes in config.php in.']);
        }
    }

    $dsn = sprintf(
        'mysql:host=%s;dbname=%s;charset=utf8mb4',
        $dbConfig['host'],
        $dbConfig['name']
    );
    $pdo = new PDO($dsn, $dbConfig['user'], $dbConfig['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS login_rate_limits (
            ip_hash CHAR(64) NOT NULL PRIMARY KEY,
            window_started_at INT UNSIGNED NOT NULL,
            attempts SMALLINT UNSIGNED NOT NULL,
            INDEX login_rate_limits_window (window_started_at)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS guest_accounts (
            email VARCHAR(254) NOT NULL PRIMARY KEY,
            display_name VARCHAR(20) NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS guest_invitations (
            email VARCHAR(254) NOT NULL PRIMARY KEY,
            display_name VARCHAR(20) NOT NULL,
            token_hash CHAR(64) NOT NULL UNIQUE,
            invitation_type VARCHAR(12) NOT NULL,
            expires_at INT UNSIGNED NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX guest_invitations_expiry (expires_at)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS account_emails (
            username VARCHAR(40) NOT NULL PRIMARY KEY,
            email VARCHAR(254) NOT NULL UNIQUE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS password_overrides (
            username VARCHAR(40) NOT NULL PRIMARY KEY,
            password_hash VARCHAR(255) NOT NULL
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS password_reset_tokens (
            username VARCHAR(40) NOT NULL PRIMARY KEY,
            token_hash CHAR(64) NOT NULL UNIQUE,
            expires_at INT UNSIGNED NOT NULL,
            requested_at INT UNSIGNED NOT NULL,
            INDEX password_reset_expiry (expires_at)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS highlights (
            id VARCHAR(80) NOT NULL PRIMARY KEY,
            name VARCHAR(80) NOT NULL,
            description TEXT NOT NULL,
            created_by VARCHAR(40) NOT NULL DEFAULT \'Benoit\',
            color CHAR(7) NOT NULL DEFAULT \'#bd694e\',
            lat DOUBLE NOT NULL,
            lng DOUBLE NOT NULL,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $highlightDescriptionColumn = $pdo->query(
        "SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'highlights' AND COLUMN_NAME = 'description'"
    )->fetchColumn();
    if ($highlightDescriptionColumn !== false && $highlightDescriptionColumn !== 'text') {
        $pdo->exec('ALTER TABLE highlights MODIFY description TEXT NOT NULL');
    }
    $highlightCreatorColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'highlights' AND COLUMN_NAME = 'created_by'"
    )->fetchColumn();
    if ((int)$highlightCreatorColumn === 0) {
        $pdo->exec("ALTER TABLE highlights ADD COLUMN created_by VARCHAR(40) NOT NULL DEFAULT 'Benoit' AFTER description");
        $pdo->exec("UPDATE highlights SET created_by = 'Joeri' WHERE LOWER(name) LIKE '%parz lake%'");
    }
    $highlightDescriptionEnColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'highlights' AND COLUMN_NAME = 'description_en'"
    )->fetchColumn();
    if ((int)$highlightDescriptionEnColumn === 0) {
        $pdo->exec('ALTER TABLE highlights ADD COLUMN description_en TEXT NULL AFTER description');
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS highlight_photos (
            id CHAR(32) NOT NULL PRIMARY KEY,
            highlight_id VARCHAR(80) NOT NULL,
            mime_type VARCHAR(30) NOT NULL,
            image_data MEDIUMBLOB NOT NULL,
            thumbnail_data MEDIUMBLOB NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX highlight_photos_highlight (highlight_id, created_at),
            CONSTRAINT highlight_photos_highlight_fk FOREIGN KEY (highlight_id)
                REFERENCES highlights (id) ON DELETE CASCADE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $highlightPhotoSortOrderColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'highlight_photos' AND COLUMN_NAME = 'sort_order'"
    )->fetchColumn();
    if ((int)$highlightPhotoSortOrderColumn === 0) {
        $pdo->exec('ALTER TABLE highlight_photos ADD COLUMN sort_order INT NOT NULL DEFAULT 0 AFTER created_at');
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS highlight_comments (
            id CHAR(32) NOT NULL PRIMARY KEY,
            highlight_id VARCHAR(80) NOT NULL,
            author VARCHAR(20) NOT NULL,
            content VARCHAR(1000) NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            edited_at TIMESTAMP NULL DEFAULT NULL,
            INDEX highlight_comments_highlight (highlight_id, created_at),
            CONSTRAINT highlight_comments_highlight_fk FOREIGN KEY (highlight_id)
                REFERENCES highlights (id) ON DELETE CASCADE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $highlightCommentEditedColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'highlight_comments' AND COLUMN_NAME = 'edited_at'"
    )->fetchColumn();
    if ((int)$highlightCommentEditedColumn === 0) {
        $pdo->exec('ALTER TABLE highlight_comments ADD COLUMN edited_at TIMESTAMP NULL DEFAULT NULL AFTER created_at');
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS highlight_routes (
            highlight_id VARCHAR(80) NOT NULL PRIMARY KEY,
            route_status VARCHAR(16) NOT NULL DEFAULT \'planned\',
            external_url VARCHAR(500) NULL,
            gpx_data MEDIUMTEXT NULL,
            distance_km DECIMAL(6,2) NULL,
            elevation_gain_m INT NULL,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            CONSTRAINT highlight_routes_highlight_fk FOREIGN KEY (highlight_id)
                REFERENCES highlights (id) ON DELETE CASCADE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS map_settings (
            setting_key VARCHAR(40) NOT NULL PRIMARY KEY,
            setting_value VARCHAR(40) NOT NULL
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $addressColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'highlights' AND COLUMN_NAME = 'address'"
    )->fetchColumn();
    if ((int)$addressColumn === 0) {
        $pdo->exec('ALTER TABLE highlights ADD COLUMN address VARCHAR(200) NOT NULL DEFAULT \'\' AFTER name');
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS travel_posts (
            id CHAR(32) NOT NULL PRIMARY KEY,
            post_date DATE NOT NULL,
            title VARCHAR(120) NOT NULL,
            content TEXT NOT NULL,
            author VARCHAR(20) NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX travel_posts_date (post_date, created_at)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $postAuthorColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'travel_posts' AND COLUMN_NAME = 'author'"
    )->fetchColumn();
    if ((int)$postAuthorColumn === 0) {
        $pdo->exec('ALTER TABLE travel_posts ADD COLUMN author VARCHAR(20) NULL AFTER content');
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS travel_photos (
            id CHAR(32) NOT NULL PRIMARY KEY,
            post_id CHAR(32) NOT NULL,
            mime_type VARCHAR(30) NOT NULL,
            image_data MEDIUMBLOB NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX travel_photos_post (post_id),
            CONSTRAINT travel_photos_post_fk FOREIGN KEY (post_id)
                REFERENCES travel_posts (id) ON DELETE CASCADE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS travel_days (
            day_date DATE NOT NULL PRIMARY KEY,
            plan TEXT NOT NULL,
            report TEXT NOT NULL,
            day_status VARCHAR(16) NOT NULL DEFAULT \'planning\',
            plan_author VARCHAR(20) NULL,
            report_author VARCHAR(20) NULL,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS travel_day_comments (
            id CHAR(32) NOT NULL PRIMARY KEY,
            day_date DATE NOT NULL,
            author VARCHAR(20) NOT NULL,
            content VARCHAR(1000) NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            edited_at TIMESTAMP NULL DEFAULT NULL,
            INDEX travel_day_comments_date (day_date, created_at),
            CONSTRAINT travel_day_comments_day_fk FOREIGN KEY (day_date)
                REFERENCES travel_days (day_date) ON DELETE CASCADE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $travelDayCommentEditedColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'travel_day_comments' AND COLUMN_NAME = 'edited_at'"
    )->fetchColumn();
    if ((int)$travelDayCommentEditedColumn === 0) {
        $pdo->exec('ALTER TABLE travel_day_comments ADD COLUMN edited_at TIMESTAMP NULL DEFAULT NULL AFTER created_at');
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS reaction_votes (
            entity_type VARCHAR(12) NOT NULL,
            entity_key VARCHAR(80) NOT NULL,
            user_key CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
            emoji VARCHAR(16) NOT NULL,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (entity_type, entity_key, user_key),
            INDEX reaction_votes_entity (entity_type, entity_key)
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $dayStatusColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'travel_days' AND COLUMN_NAME = 'day_status'"
    )->fetchColumn();
    if ((int)$dayStatusColumn === 0) {
        $pdo->exec("ALTER TABLE travel_days ADD COLUMN day_status VARCHAR(16) NOT NULL DEFAULT 'planning' AFTER report");
    }
    $videoIdColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'travel_days' AND COLUMN_NAME = 'video_id'"
    )->fetchColumn();
    if ((int)$videoIdColumn === 0) {
        $pdo->exec("ALTER TABLE travel_days ADD COLUMN video_id VARCHAR(20) NULL AFTER report_author");
    }
    $videoTableExisted = (int)$pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'travel_day_videos'"
    )->fetchColumn();
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS travel_day_videos (
            day_date DATE NOT NULL,
            video_id VARCHAR(20) NOT NULL,
            sort_order INT NOT NULL DEFAULT 0,
            PRIMARY KEY (day_date, sort_order),
            CONSTRAINT travel_day_videos_day_fk FOREIGN KEY (day_date)
                REFERENCES travel_days (day_date) ON DELETE CASCADE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    if ($videoTableExisted === 0) {
        $pdo->exec(
            "INSERT INTO travel_day_videos (day_date, video_id, sort_order)
             SELECT day_date, video_id, 0 FROM travel_days WHERE video_id IS NOT NULL"
        );
    }
    $dayTitleColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'travel_days' AND COLUMN_NAME = 'title'"
    )->fetchColumn();
    if ((int)$dayTitleColumn === 0) {
        $pdo->exec("ALTER TABLE travel_days ADD COLUMN title VARCHAR(100) NULL AFTER day_date");
        $pdo->prepare('UPDATE travel_days SET title = ? WHERE day_date = ? AND (title IS NULL OR title = \'\')')
            ->execute(['Eindhoven → Yerevan', '2026-12-04']);
        $pdo->prepare('UPDATE travel_days SET title = ? WHERE day_date = ? AND (title IS NULL OR title = \'\')')
            ->execute(['Yerevan → Eindhoven', '2026-12-14']);
    }
    $dayAuthorColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'travel_days' AND COLUMN_NAME = 'author'"
    )->fetchColumn();
    if ((int)$dayAuthorColumn === 0) {
        $pdo->exec("ALTER TABLE travel_days ADD COLUMN author VARCHAR(20) NULL AFTER title");
    }
    $travelDaysEnColumns = $pdo->query(
        "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'travel_days' AND COLUMN_NAME IN ('plan_en', 'report_en')"
    )->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('plan_en', $travelDaysEnColumns, true)) {
        $pdo->exec('ALTER TABLE travel_days ADD COLUMN plan_en TEXT NULL AFTER plan');
    }
    if (!in_array('report_en', $travelDaysEnColumns, true)) {
        $pdo->exec('ALTER TABLE travel_days ADD COLUMN report_en TEXT NULL AFTER report');
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS travel_day_photos (
            id CHAR(32) NOT NULL PRIMARY KEY,
            day_date DATE NOT NULL,
            mime_type VARCHAR(30) NOT NULL,
            image_data MEDIUMBLOB NOT NULL,
            thumbnail_data MEDIUMBLOB NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX travel_day_photos_date (day_date),
            CONSTRAINT travel_day_photos_day_fk FOREIGN KEY (day_date)
                REFERENCES travel_days (day_date) ON DELETE CASCADE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $dayPhotoThumbnailColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'travel_day_photos' AND COLUMN_NAME = 'thumbnail_data'"
    )->fetchColumn();
    if ((int)$dayPhotoThumbnailColumn === 0) {
        $pdo->exec('ALTER TABLE travel_day_photos ADD COLUMN thumbnail_data MEDIUMBLOB NULL AFTER image_data');
    }
    $dayPhotoSortOrderColumn = $pdo->query(
        "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'travel_day_photos' AND COLUMN_NAME = 'sort_order'"
    )->fetchColumn();
    if ((int)$dayPhotoSortOrderColumn === 0) {
        $pdo->exec('ALTER TABLE travel_day_photos ADD COLUMN sort_order INT NOT NULL DEFAULT 0 AFTER created_at');
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS travel_day_overnights (
            day_date DATE NOT NULL PRIMARY KEY,
            highlight_id VARCHAR(80) NOT NULL,
            INDEX travel_day_overnights_highlight (highlight_id),
            CONSTRAINT travel_day_overnights_day_fk FOREIGN KEY (day_date)
                REFERENCES travel_days (day_date) ON DELETE CASCADE,
            CONSTRAINT travel_day_overnights_highlight_fk FOREIGN KEY (highlight_id)
                REFERENCES highlights (id) ON DELETE CASCADE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS travel_day_activities (
            day_date DATE NOT NULL,
            highlight_id VARCHAR(80) NOT NULL,
            PRIMARY KEY (day_date, highlight_id),
            INDEX travel_day_activities_highlight (highlight_id),
            CONSTRAINT travel_day_activities_day_fk FOREIGN KEY (day_date)
                REFERENCES travel_days (day_date) ON DELETE CASCADE,
            CONSTRAINT travel_day_activities_highlight_fk FOREIGN KEY (highlight_id)
                REFERENCES highlights (id) ON DELETE CASCADE
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS helpful_links (
            id CHAR(32) NOT NULL PRIMARY KEY,
            title VARCHAR(120) NOT NULL,
            url VARCHAR(2048) NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
    );
    $helpfulLinksSeeded = $pdo->query(
        "SELECT setting_value FROM map_settings WHERE setting_key = 'helpful_links_seeded'"
    )->fetchColumn();
    if ($helpfulLinksSeeded === false) {
        $seedHelpfulLink = $pdo->prepare(
            'INSERT IGNORE INTO helpful_links (id, title, url) VALUES (?, ?, ?)'
        );
        foreach ([
            ['e12f4152996e4a77b9312d97b9d18001', 'Weersverwachting Open-Meteo', 'https://open-meteo.com/'],
            ['e12f4152996e4a77b9312d97b9d18002', 'Wild winter ice skating', 'https://aranortravel.com/en/wild-winter-ice-skating-armenia'],
            ['e12f4152996e4a77b9312d97b9d18003', 'ArmCompass — skating tours', 'https://armcompass.am/en/skating-tours/'],
            ['e12f4152996e4a77b9312d97b9d18004', 'Scream of Soul ice skating', 'https://armenia.travel/experiences/scream-of-soul-iceskating/'],
        ] as [$id, $title, $url]) {
            $seedHelpfulLink->execute([$id, $title, $url]);
        }
        $pdo->exec(
            "INSERT IGNORE INTO map_settings (setting_key, setting_value) VALUES ('helpful_links_seeded', 'yes')"
        );
    }
    $updateWeatherLink = $pdo->prepare(
        'UPDATE helpful_links SET title = ?, url = ?
         WHERE id = ? AND title = ? AND url = ?'
    );
    $updateWeatherLink->execute([
        'Weersverwachting Open-Meteo',
        'https://open-meteo.com/',
        'e12f4152996e4a77b9312d97b9d18001',
        'Weersverwachting Armenië',
        'https://new.meteomonitoring.am/en/web/meteorology/weather-forecast-in-armenia',
    ]);

    $configuredEmails = $config['emails'] ?? [];
    if (is_array($configuredEmails)) {
        $saveEmail = $pdo->prepare('INSERT IGNORE INTO account_emails (username, email) VALUES (?, ?)');
        foreach ($requiredUsers as $requiredUser) {
            $email = $configuredEmails[$requiredUser] ?? null;
            if (is_string($email) && filter_var($email, FILTER_VALIDATE_EMAIL) !== false) {
                $saveEmail->execute([$requiredUser, strtolower($email)]);
            }
        }
    }
    foreach ($pdo->query('SELECT username, password_hash FROM password_overrides')->fetchAll() as $override) {
        if (in_array($override['username'], $requiredUsers, true)) {
            $users[$override['username']] = $override['password_hash'];
        }
    }

    $action = $_GET['action'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($action === 'weather' && $method === 'GET') {
        $latitudeInput = $_GET['latitude'] ?? null;
        $longitudeInput = $_GET['longitude'] ?? null;
        $latitude = is_string($latitudeInput)
            ? filter_var($latitudeInput, FILTER_VALIDATE_FLOAT)
            : false;
        $longitude = is_string($longitudeInput)
            ? filter_var($longitudeInput, FILTER_VALIDATE_FLOAT)
            : false;
        if (
            $latitude === false
            || $longitude === false
            || $latitude < -90
            || $latitude > 90
            || $longitude < -180
            || $longitude > 180
        ) {
            respond(400, ['error' => 'Ongeldige coördinaten voor de weersverwachting.']);
        }

        $pdo->exec(
            'CREATE TABLE IF NOT EXISTS open_meteo_forecast_cache (
                coordinate_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
                fetched_at INT UNSIGNED NOT NULL,
                payload MEDIUMTEXT NOT NULL
            ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
        );
        $coordinateKey = number_format((float)$latitude, 5, '.', '')
            . ','
            . number_format((float)$longitude, 5, '.', '');
        $coordinateHash = hash('sha256', $coordinateKey);
        $getCachedWeather = $pdo->prepare(
            'SELECT fetched_at, payload FROM open_meteo_forecast_cache WHERE coordinate_hash = ?'
        );
        $getCachedWeather->execute([$coordinateHash]);
        $cachedWeather = $getCachedWeather->fetch();
        $cachedForecast = is_array($cachedWeather)
            ? json_decode($cachedWeather['payload'], true)
            : null;
        if (
            is_array($cachedForecast)
            && isset($cachedForecast['daily']['time'])
            && is_array($cachedForecast['daily']['time'])
            && (int)$cachedWeather['fetched_at'] >= time() - 1800
        ) {
            respond(200, [
                'forecast' => $cachedForecast,
                'fetchedAt' => (int)$cachedWeather['fetched_at'],
                'stale' => false,
            ]);
        }

        if (!function_exists('curl_init')) {
            if (
                is_array($cachedForecast)
                && isset($cachedForecast['daily']['time'])
                && is_array($cachedForecast['daily']['time'])
            ) {
                respond(200, [
                    'forecast' => $cachedForecast,
                    'fetchedAt' => (int)$cachedWeather['fetched_at'],
                    'stale' => true,
                ]);
            }
            respond(503, ['error' => 'De weerdata kan niet worden opgehaald omdat cURL niet beschikbaar is op de server.']);
        }

        $query = http_build_query([
            'latitude' => $latitude,
            'longitude' => $longitude,
            'daily' => 'temperature_2m_max,temperature_2m_min,weather_code',
            'forecast_days' => 16,
            'timezone' => 'Asia/Yerevan',
        ], '', '&', PHP_QUERY_RFC3986);
        $handle = curl_init('https://api.open-meteo.com/v1/forecast?' . $query);
        if ($handle === false) {
            respond(502, ['error' => 'De weerbron is tijdelijk niet bereikbaar.']);
        }
        curl_setopt_array($handle, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 15,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_ENCODING => '',
            CURLOPT_USERAGENT => 'Armenie-reiskaart/1.0',
        ]);
        $responseBody = curl_exec($handle);
        $httpStatus = (int)curl_getinfo($handle, CURLINFO_HTTP_CODE);
        curl_close($handle);
        $response = is_string($responseBody) && $httpStatus === 200
            ? json_decode($responseBody, true)
            : null;
        $forecast = is_array($response) ? ($response['daily'] ?? null) : null;
        if (
            !is_array($forecast)
            || !isset($forecast['time'], $forecast['temperature_2m_max'], $forecast['temperature_2m_min'], $forecast['weather_code'])
            || !is_array($forecast['time'])
            || !is_array($forecast['temperature_2m_max'])
            || !is_array($forecast['temperature_2m_min'])
            || !is_array($forecast['weather_code'])
        ) {
            if (
                is_array($cachedForecast)
                && isset($cachedForecast['daily']['time'])
                && is_array($cachedForecast['daily']['time'])
            ) {
                respond(200, [
                    'forecast' => $cachedForecast,
                    'fetchedAt' => (int)$cachedWeather['fetched_at'],
                    'stale' => true,
                ]);
            }
            respond(502, ['error' => 'De weerbron is tijdelijk niet bereikbaar.']);
        }

        $forecast = ['daily' => $forecast];
        $fetchedAt = time();
        $forecastJson = json_encode($forecast, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        if (!is_string($forecastJson)) {
            throw new RuntimeException('Weerdata kon niet worden gecodeerd.');
        }
        $saveWeather = $pdo->prepare(
            'INSERT INTO open_meteo_forecast_cache (coordinate_hash, fetched_at, payload)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE fetched_at = VALUES(fetched_at), payload = VALUES(payload)'
        );
        $saveWeather->execute([$coordinateHash, $fetchedAt, $forecastJson]);
        respond(200, [
            'forecast' => $forecast,
            'fetchedAt' => $fetchedAt,
            'stale' => false,
        ]);
    }

    if ($action === 'session' && $method === 'GET') {
        $_SESSION['csrf_token'] ??= bin2hex(random_bytes(32));
        $authenticated = isAuthenticatedSession($users, $pdo);
        respond(200, [
            'authenticated' => $authenticated,
            'canEdit' => $authenticated && isAdminSession($users),
            'user' => $authenticated ? $_SESSION['user'] : null,
            'csrfToken' => $_SESSION['csrf_token'],
        ]);
    }

    if ($action === 'track-visit' && $method === 'POST') {
        requireCsrfToken();
        $remoteAddress = $_SERVER['REMOTE_ADDR'] ?? '';
        if (!is_string($remoteAddress) || filter_var($remoteAddress, FILTER_VALIDATE_IP) === false) {
            respond(200, ['tracked' => false]);
        }
        ensureAnalyticsTables($pdo);
        $input = requestData();
        $path = $input['path'] ?? '/';
        $path = is_string($path) && $path !== '' ? mb_substr($path, 0, 255) : '/';
        $userAgent = mb_substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 500);
        $device = detectVisitorDevice($userAgent);
        $now = time();

        $geoLookup = $pdo->prepare('SELECT country, city, looked_up_at FROM analytics_geo_cache WHERE ip_address = ?');
        $geoLookup->execute([$remoteAddress]);
        $geoCache = $geoLookup->fetch();
        if ($geoCache && (int)$geoCache['looked_up_at'] >= $now - 2592000) {
            $country = $geoCache['country'];
            $city = $geoCache['city'];
        } else {
            $geo = lookupVisitorGeo($remoteAddress);
            $country = $geo['country'];
            $city = $geo['city'];
            $saveGeo = $pdo->prepare(
                'INSERT INTO analytics_geo_cache (ip_address, country, city, looked_up_at) VALUES (?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE country = VALUES(country), city = VALUES(city), looked_up_at = VALUES(looked_up_at)'
            );
            $saveGeo->execute([$remoteAddress, $country, $city, $now]);
        }

        $visitorId = $_COOKIE['av'] ?? '';
        if (!is_string($visitorId) || !preg_match('/^[0-9a-f-]{36}$/i', $visitorId)) {
            $visitorId = sprintf(
                '%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
                random_int(0, 0xffff),
                random_int(0, 0xffff),
                random_int(0, 0xffff),
                random_int(0, 0x0fff) | 0x4000,
                random_int(0, 0x3fff) | 0x8000,
                random_int(0, 0xffff),
                random_int(0, 0xffff),
                random_int(0, 0xffff)
            );
            setcookie('av', $visitorId, [
                'expires' => $now + 63072000,
                'path' => '/',
                'httponly' => true,
                'secure' => true,
                'samesite' => 'Strict',
            ]);
        }

        $sessionIdCookie = $_COOKIE['as'] ?? '';
        $sessionId = is_string($sessionIdCookie) && ctype_digit($sessionIdCookie) ? (int)$sessionIdCookie : 0;
        $existingSession = null;
        if ($sessionId > 0) {
            $findSession = $pdo->prepare(
                'SELECT id, last_seen_at FROM analytics_sessions WHERE id = ? AND visitor_id = ?'
            );
            $findSession->execute([$sessionId, $visitorId]);
            $existingSession = $findSession->fetch();
            if ($existingSession && (int)$existingSession['last_seen_at'] < $now - 1800) {
                $existingSession = null;
            }
        }

        if ($existingSession) {
            $updateSession = $pdo->prepare(
                'UPDATE analytics_sessions SET last_seen_at = ?, page_views = page_views + 1 WHERE id = ?'
            );
            $updateSession->execute([$now, $sessionId]);
        } else {
            $countPrevious = $pdo->prepare('SELECT COUNT(*) FROM analytics_sessions WHERE visitor_id = ?');
            $countPrevious->execute([$visitorId]);
            $isReturning = ((int)$countPrevious->fetchColumn()) > 0 ? 1 : 0;
            $insertSession = $pdo->prepare(
                'INSERT INTO analytics_sessions
                    (visitor_id, is_returning, ip_address, device, country, city, page_views, started_at, last_seen_at)
                 VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)'
            );
            $insertSession->execute([$visitorId, $isReturning, $remoteAddress, $device, $country, $city, $now, $now]);
            $sessionId = (int)$pdo->lastInsertId();
            setcookie('as', (string)$sessionId, [
                'expires' => $now + 1800,
                'path' => '/',
                'httponly' => true,
                'secure' => true,
                'samesite' => 'Strict',
            ]);
        }

        $insertPageview = $pdo->prepare(
            'INSERT INTO analytics_pageviews (session_id, path, viewed_at) VALUES (?, ?, ?)'
        );
        $insertPageview->execute([$sessionId, $path, $now]);

        respond(200, ['tracked' => true]);
    }

    if ($action === 'stats-summary' && $method === 'GET') {
        requireEditorAuthentication($users);
        ensureAnalyticsTables($pdo);

        $totalSessions = (int)$pdo->query('SELECT COUNT(*) FROM analytics_sessions')->fetchColumn();
        $uniqueVisitors = (int)$pdo->query('SELECT COUNT(DISTINCT visitor_id) FROM analytics_sessions')->fetchColumn();
        $returningSessions = (int)$pdo->query('SELECT COUNT(*) FROM analytics_sessions WHERE is_returning = 1')->fetchColumn();
        $totalPageviews = (int)$pdo->query('SELECT COUNT(*) FROM analytics_pageviews')->fetchColumn();
        $avgDurationSeconds = $pdo->query('SELECT AVG(last_seen_at - started_at) FROM analytics_sessions')->fetchColumn();

        $deviceBreakdown = $pdo->query(
            'SELECT device, COUNT(*) AS total FROM analytics_sessions GROUP BY device ORDER BY total DESC'
        )->fetchAll();
        $countryBreakdown = $pdo->query(
            "SELECT country, COUNT(*) AS total FROM analytics_sessions
             WHERE country IS NOT NULL AND country <> '' GROUP BY country ORDER BY total DESC LIMIT 10"
        )->fetchAll();
        $pageBreakdown = $pdo->query(
            'SELECT path, COUNT(*) AS total FROM analytics_pageviews GROUP BY path ORDER BY total DESC LIMIT 10'
        )->fetchAll();
        $recentSessions = $pdo->query(
            'SELECT id, is_returning, ip_address, device, country, city, page_views, started_at, last_seen_at
             FROM analytics_sessions ORDER BY started_at DESC LIMIT 50'
        )->fetchAll();

        respond(200, [
            'totalSessions' => $totalSessions,
            'uniqueVisitors' => $uniqueVisitors,
            'newSessions' => $totalSessions - $returningSessions,
            'returningSessions' => $returningSessions,
            'totalPageviews' => $totalPageviews,
            'avgDurationSeconds' => $avgDurationSeconds !== false ? (int)round((float)$avgDurationSeconds) : 0,
            'deviceBreakdown' => $deviceBreakdown,
            'countryBreakdown' => $countryBreakdown,
            'pageBreakdown' => $pageBreakdown,
            'recentSessions' => array_map(static function (array $row): array {
                return [
                    'isReturning' => (bool)$row['is_returning'],
                    'ip' => $row['ip_address'],
                    'device' => $row['device'],
                    'country' => $row['country'],
                    'city' => $row['city'],
                    'pageViews' => (int)$row['page_views'],
                    'startedAt' => (int)$row['started_at'],
                    'durationSeconds' => max(0, (int)$row['last_seen_at'] - (int)$row['started_at']),
                ];
            }, $recentSessions),
        ]);
    }

    if ($action === 'register' && $method === 'POST') {
        requireCsrfToken();
        $now = time();
        $remoteAddress = $_SERVER['REMOTE_ADDR'] ?? '';
        if (!is_string($remoteAddress) || filter_var($remoteAddress, FILTER_VALIDATE_IP) === false) {
            respond(503, ['error' => 'Het serveradres voor de accountbeveiliging kon niet worden bepaald.']);
        }
        $ipHash = hash_hmac(
            'sha256',
            $remoteAddress,
            $dbConfig['password'] . $users['Joeri'] . $users['Benoit']
        );
        $rateLimit = $pdo->prepare(
            'INSERT INTO login_rate_limits (ip_hash, window_started_at, attempts)
             VALUES (?, ?, 1)
             ON DUPLICATE KEY UPDATE
                 attempts = IF(window_started_at <= ?, 1, attempts + 1),
                 window_started_at = IF(window_started_at <= ?, ?, window_started_at)'
        );
        $rateLimit->execute([$ipHash, $now, $now - 900, $now - 900, $now]);
        $rateLimitStatus = $pdo->prepare(
            'SELECT window_started_at, attempts FROM login_rate_limits WHERE ip_hash = ?'
        );
        $rateLimitStatus->execute([$ipHash]);
        $rate = $rateLimitStatus->fetch();
        if (!$rate) {
            throw new RuntimeException('Registratie rate limit kon niet worden opgeslagen.');
        }
        if ((int)$rate['attempts'] > 10) {
            $retryAfter = max(1, (int)$rate['window_started_at'] + 900 - $now);
            header('Retry-After: ' . $retryAfter);
            respond(429, ['error' => 'Te veel accountaanvragen vanaf dit netwerk. Probeer het later opnieuw.']);
        }

        $input = requestData();
        $name = trim(is_string($input['name'] ?? null) ? $input['name'] : '');
        $email = strtolower(trim(is_string($input['email'] ?? null) ? $input['email'] : ''));
        $password = $input['password'] ?? null;
        if (
            $name === '' ||
            mb_strlen($name) > 20 ||
            in_array(mb_strtolower($name), ['benoit', 'joeri'], true) ||
            !is_string($password) ||
            strlen($password) < 12 ||
            strlen($password) > 72 ||
            filter_var($email, FILTER_VALIDATE_EMAIL) === false
        ) {
            respond(400, ['error' => 'Vul een geldige naam, een e-mailadres en een wachtwoord van 12 tot 72 bytes in.']);
        }
        $existingAdminEmail = $pdo->prepare('SELECT 1 FROM account_emails WHERE email = ?');
        $existingAdminEmail->execute([$email]);
        if ($existingAdminEmail->fetchColumn()) {
            respond(409, ['error' => 'Er bestaat al een account met dit e-mailadres.']);
        }
        $pendingInvitation = $pdo->prepare('SELECT 1 FROM guest_invitations WHERE email = ?');
        $pendingInvitation->execute([$email]);
        if ($pendingInvitation->fetchColumn()) {
            respond(409, ['error' => 'Voor dit e-mailadres staat al een uitnodiging open. Gebruik de uitnodigingslink.']);
        }
        try {
            $createAccount = $pdo->prepare(
                'INSERT INTO guest_accounts (email, display_name, password_hash) VALUES (?, ?, ?)'
            );
            $createAccount->execute([$email, $name, password_hash($password, PASSWORD_DEFAULT)]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') {
                respond(409, ['error' => 'Er bestaat al een account met dit e-mailadres.']);
            }
            throw $error;
        }

        $account = $pdo->prepare('SELECT password_hash FROM guest_accounts WHERE email = ?');
        $account->execute([$email]);
        $passwordHash = $account->fetchColumn();
        if (!is_string($passwordHash)) {
            throw new RuntimeException('Het nieuwe account kon niet worden geladen.');
        }
        session_regenerate_id(true);
        $_SESSION['authenticated'] = true;
        $_SESSION['role'] = 'guest';
        $_SESSION['email'] = $email;
        $_SESSION['user'] = $name;
        $_SESSION['password_hash'] = $passwordHash;
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        respond(201, [
            'authenticated' => true,
            'canEdit' => false,
            'user' => $name,
            'csrfToken' => $_SESSION['csrf_token'],
        ]);
    }

    if ($action === 'login' && $method === 'POST') {
        requireCsrfToken();
        $now = time();
        $remoteAddress = $_SERVER['REMOTE_ADDR'] ?? '';
        if (!is_string($remoteAddress) || filter_var($remoteAddress, FILTER_VALIDATE_IP) === false) {
            respond(503, ['error' => 'Het serveradres voor de inlogbeveiliging kon niet worden bepaald.']);
        }
        $ipHash = hash_hmac(
            'sha256',
            $remoteAddress,
            $dbConfig['password'] . $users['Joeri'] . $users['Benoit']
        );
        $rateLimit = $pdo->prepare(
            'INSERT INTO login_rate_limits (ip_hash, window_started_at, attempts)
             VALUES (?, ?, 1)
             ON DUPLICATE KEY UPDATE
                 attempts = IF(window_started_at <= ?, 1, attempts + 1),
                 window_started_at = IF(window_started_at <= ?, ?, window_started_at)'
        );
        $rateLimit->execute([$ipHash, $now, $now - 900, $now - 900, $now]);
        $rateLimitStatus = $pdo->prepare(
            'SELECT window_started_at, attempts FROM login_rate_limits WHERE ip_hash = ?'
        );
        $rateLimitStatus->execute([$ipHash]);
        $rate = $rateLimitStatus->fetch();
        if (!$rate) {
            throw new RuntimeException('Login rate limit kon niet worden opgeslagen.');
        }
        if ((int)$rate['attempts'] > 10) {
            $retryAfter = max(1, (int)$rate['window_started_at'] + 900 - $now);
            header('Retry-After: ' . $retryAfter);
            respond(429, ['error' => 'Te veel inlogpogingen vanaf dit netwerk. Probeer het na de aangegeven wachttijd opnieuw.']);
        }
        if (random_int(1, 100) === 1) {
            $cleanup = $pdo->prepare('DELETE FROM login_rate_limits WHERE window_started_at < ?');
            $cleanup->execute([$now - 86400]);
        }

        $input = requestData();
        $username = $input['username'] ?? null;
        $password = $input['password'] ?? null;
        $isAdmin = is_string($username)
            && isset($users[$username])
            && is_string($password)
            && password_verify($password, $users[$username]);
        $guestAccount = null;
        if (!$isAdmin && is_string($username) && is_string($password)) {
            $findGuest = $pdo->prepare(
                'SELECT email, display_name, password_hash FROM guest_accounts WHERE email = ?'
            );
            $findGuest->execute([strtolower(trim($username))]);
            $guestAccount = $findGuest->fetch();
        }
        if (!$isAdmin && (!$guestAccount || !password_verify($password, $guestAccount['password_hash']))) {
            respond(401, ['error' => 'Gebruikersnaam of wachtwoord klopt niet.']);
        }

        $clearRateLimit = $pdo->prepare('DELETE FROM login_rate_limits WHERE ip_hash = ?');
        $clearRateLimit->execute([$ipHash]);
        session_regenerate_id(true);
        $_SESSION['authenticated'] = true;
        $_SESSION['role'] = $isAdmin ? 'admin' : 'guest';
        $_SESSION['user'] = $isAdmin ? $username : $guestAccount['display_name'];
        $_SESSION['email'] = $isAdmin ? null : $guestAccount['email'];
        $_SESSION['password_hash'] = $isAdmin ? $users[$username] : $guestAccount['password_hash'];
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        respond(200, [
            'authenticated' => true,
            'canEdit' => $isAdmin,
            'user' => $_SESSION['user'],
            'csrfToken' => $_SESSION['csrf_token'],
        ]);
    }

    if ($action === 'password-reset-request' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $email = $input['email'] ?? null;
        if (is_string($email)) {
            $email = strtolower(trim($email));
        }

        if (is_string($email) && filter_var($email, FILTER_VALIDATE_EMAIL) !== false) {
            $findAccount = $pdo->prepare('SELECT username FROM account_emails WHERE email = ?');
            $findAccount->execute([$email]);
            $account = $findAccount->fetch();
            if ($account) {
                $resetConfig = $config['password_reset'] ?? [];
                $fromEmail = is_array($resetConfig) ? ($resetConfig['from_email'] ?? '') : '';
                $baseUrl = is_array($resetConfig) ? ($resetConfig['base_url'] ?? '') : '';
                $baseParts = is_string($baseUrl) ? parse_url($baseUrl) : false;
                $mailReady = is_string($fromEmail)
                    && filter_var($fromEmail, FILTER_VALIDATE_EMAIL) !== false
                    && is_string($baseUrl)
                    && filter_var($baseUrl, FILTER_VALIDATE_URL) !== false
                    && is_array($baseParts)
                    && ($baseParts['scheme'] ?? '') === 'https'
                    && !isset($baseParts['query'])
                    && !isset($baseParts['fragment'])
                    && !isset($baseParts['user'])
                    && !isset($baseParts['pass']);

                if (!$mailReady) {
                    error_log('Armenië kaart API: password_reset.from_email en password_reset.base_url moeten geldig zijn.');
                } else {
                    $now = time();
                    $token = bin2hex(random_bytes(32));
                    $tokenHash = hash('sha256', $token);
                    $saveToken = $pdo->prepare(
                        'INSERT INTO password_reset_tokens (username, token_hash, expires_at, requested_at)
                         VALUES (?, ?, ?, ?)
                         ON DUPLICATE KEY UPDATE
                             token_hash = IF(requested_at <= ?, VALUES(token_hash), token_hash),
                             expires_at = IF(requested_at <= ?, VALUES(expires_at), expires_at),
                             requested_at = IF(requested_at <= ?, VALUES(requested_at), requested_at)'
                    );
                    $cooldownBefore = $now - 900;
                    $saveToken->execute([
                        $account['username'],
                        $tokenHash,
                        $now + 3600,
                        $now,
                        $cooldownBefore,
                        $cooldownBefore,
                        $cooldownBefore,
                    ]);
                    $checkToken = $pdo->prepare('SELECT token_hash FROM password_reset_tokens WHERE username = ?');
                    $checkToken->execute([$account['username']]);
                    $storedTokenHash = $checkToken->fetchColumn();

                    if (is_string($storedTokenHash) && hash_equals($storedTokenHash, $tokenHash)) {
                        $resetUrl = rtrim($baseUrl, '/') . '/index.html?reset=' . rawurlencode($token);
                        $message = "Er is een verzoek gedaan om het wachtwoord van je Armenië-reiskaartaccount te wijzigen.\n\n"
                            . "Gebruik binnen één uur deze eenmalige link om een nieuw wachtwoord in te stellen:\n"
                            . $resetUrl . "\n\n"
                            . "Heb je dit niet aangevraagd? Dan kun je deze e-mail negeren.";
                        $headers = "From: Armenie-reiskaart <{$fromEmail}>\r\n"
                            . "Content-Type: text/plain; charset=UTF-8\r\n";
                        if (!mail($email, 'Wachtwoord wijzigen - Armenië-reiskaart', $message, $headers)) {
                            error_log('Armenië kaart API: wachtwoordherstel e-mail kon niet worden verzonden.');
                        }
                    }
                }
            }
        }

        respond(200, [
            'message' => 'Als dit e-mailadres bij een account hoort, ontvang je instructies om het wachtwoord te wijzigen.',
        ]);
    }

    if ($action === 'password-reset-complete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $token = $input['token'] ?? null;
        $password = $input['password'] ?? null;
        if (
            !is_string($token) ||
            !preg_match('/^[a-f0-9]{64}$/', $token) ||
            !is_string($password) ||
            mb_strlen($password) < 12 ||
            strlen($password) > 72
        ) {
            respond(400, ['error' => 'De resetlink of het nieuwe wachtwoord is ongeldig. Wachtwoorden moeten minimaal 12 tekens en maximaal 72 bytes bevatten.']);
        }

        $pdo->beginTransaction();
        try {
            $findToken = $pdo->prepare(
                'SELECT username FROM password_reset_tokens WHERE token_hash = ? AND expires_at >= ? FOR UPDATE'
            );
            $findToken->execute([hash('sha256', $token), time()]);
            $account = $findToken->fetch();
            if (!$account) {
                $pdo->rollBack();
                respond(400, ['error' => 'Deze resetlink is ongeldig of verlopen. Vraag een nieuwe link aan.']);
            }

            $savePassword = $pdo->prepare(
                'INSERT INTO password_overrides (username, password_hash) VALUES (?, ?)
                 ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)'
            );
            $savePassword->execute([$account['username'], password_hash($password, PASSWORD_DEFAULT)]);
            $deleteTokens = $pdo->prepare('DELETE FROM password_reset_tokens WHERE username = ?');
            $deleteTokens->execute([$account['username']]);
            $pdo->commit();
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $error;
        }

        respond(200, ['passwordChanged' => true]);
    }

    if ($action === 'logout' && $method === 'POST') {
        requireAuthentication($users, $pdo);
        requireCsrfToken();
        $_SESSION = [];
        if (!session_regenerate_id(true)) {
            throw new RuntimeException('De sessie kon niet veilig worden vernieuwd bij het uitloggen.');
        }
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        respond(200, ['authenticated' => false, 'csrfToken' => $_SESSION['csrf_token']]);
    }

    if ($action === 'account-invite-accept' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $token = $input['token'] ?? null;
        $password = $input['password'] ?? null;
        if (
            !is_string($token) ||
            !preg_match('/^[a-f0-9]{64}$/', $token) ||
            !is_string($password) ||
            strlen($password) < 12 ||
            strlen($password) > 72
        ) {
            respond(400, ['error' => 'De uitnodigingslink of het wachtwoord is ongeldig. Wachtwoorden moeten minimaal 12 tekens en maximaal 72 bytes bevatten.']);
        }

        $pdo->beginTransaction();
        try {
            $findInvitation = $pdo->prepare(
                'SELECT email, display_name FROM guest_invitations WHERE token_hash = ? AND expires_at >= ? FOR UPDATE'
            );
            $findInvitation->execute([hash('sha256', $token), time()]);
            $invitation = $findInvitation->fetch();
            if (!$invitation) {
                $pdo->rollBack();
                respond(400, ['error' => 'Deze uitnodiging is ongeldig of verlopen. Vraag de beheerder om een nieuwe uitnodiging.']);
            }

            $passwordHash = password_hash($password, PASSWORD_DEFAULT);
            try {
                $createAccount = $pdo->prepare(
                    'INSERT INTO guest_accounts (email, display_name, password_hash) VALUES (?, ?, ?)'
                );
                $createAccount->execute([$invitation['email'], $invitation['display_name'], $passwordHash]);
            } catch (PDOException $error) {
                if ($error->getCode() === '23000') {
                    $pdo->rollBack();
                    respond(409, ['error' => 'Er bestaat al een account met dit e-mailadres.']);
                }
                throw $error;
            }
            $deleteInvitation = $pdo->prepare('DELETE FROM guest_invitations WHERE email = ?');
            $deleteInvitation->execute([$invitation['email']]);
            $pdo->commit();
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $error;
        }

        session_regenerate_id(true);
        $_SESSION['authenticated'] = true;
        $_SESSION['role'] = 'guest';
        $_SESSION['email'] = $invitation['email'];
        $_SESSION['user'] = $invitation['display_name'];
        $_SESSION['password_hash'] = $passwordHash;
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        respond(201, [
            'authenticated' => true,
            'canEdit' => false,
            'user' => $invitation['display_name'],
            'csrfToken' => $_SESSION['csrf_token'],
        ]);
    }

    if ($method === 'POST') {
        if (in_array($action, [
            'highlight-comment',
            'highlight-comment-update',
            'highlight-comment-delete',
            'timeline-comment-save',
            'timeline-comment-update',
            'timeline-comment-delete',
            'reaction-toggle',
        ], true)) {
            requireAuthentication($users, $pdo);
        } else {
            requireEditorAuthentication($users);
        }
    }

    if ($action === 'accounts-list' && $method === 'GET') {
        requireEditorAuthentication($users);

        $admins = [];
        $adminEmails = $pdo->query('SELECT username, email FROM account_emails')->fetchAll();
        $adminEmailsByUsername = [];
        foreach ($adminEmails as $row) {
            $adminEmailsByUsername[$row['username']] = $row['email'];
        }
        foreach (array_keys($users) as $username) {
            $admins[] = [
                'username' => $username,
                'email' => $adminEmailsByUsername[$username] ?? null,
            ];
        }

        $guests = $pdo->query(
            'SELECT email, display_name, created_at FROM guest_accounts ORDER BY display_name'
        )->fetchAll();
        $commentCountsByAuthor = [];
        foreach (['highlight_comments', 'travel_day_comments'] as $commentTable) {
            $counts = $pdo->query("SELECT author, COUNT(*) AS total FROM {$commentTable} GROUP BY author")->fetchAll();
            foreach ($counts as $row) {
                $commentCountsByAuthor[$row['author']] = ($commentCountsByAuthor[$row['author']] ?? 0) + (int)$row['total'];
            }
        }
        $reactionCountStatement = $pdo->prepare('SELECT COUNT(*) FROM reaction_votes WHERE user_key = ?');
        foreach ($guests as &$guest) {
            $reactionCountStatement->execute([hash('sha256', 'guest:' . $guest['email'])]);
            $guest['commentCount'] = $commentCountsByAuthor[$guest['display_name']] ?? 0;
            $guest['reactionCount'] = (int)$reactionCountStatement->fetchColumn();
        }
        unset($guest);

        $invitations = $pdo->prepare(
            'SELECT email, display_name, expires_at, created_at FROM guest_invitations
             WHERE expires_at >= ? ORDER BY created_at'
        );
        $invitations->execute([time()]);

        respond(200, [
            'admins' => $admins,
            'guests' => $guests,
            'invitations' => $invitations->fetchAll(),
        ]);
    }

    if ($action === 'account-invite' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $name = trim(is_string($input['name'] ?? null) ? $input['name'] : '');
        $email = strtolower(trim(is_string($input['email'] ?? null) ? $input['email'] : ''));
        if (
            $name === '' ||
            mb_strlen($name) > 20 ||
            in_array(mb_strtolower($name), ['benoit', 'joeri'], true) ||
            filter_var($email, FILTER_VALIDATE_EMAIL) === false
        ) {
            respond(400, ['error' => 'Vul een geldige naam en e-mailadres in.']);
        }

        $existingAdminEmail = $pdo->prepare('SELECT 1 FROM account_emails WHERE email = ?');
        $existingAdminEmail->execute([$email]);
        if ($existingAdminEmail->fetchColumn()) {
            respond(409, ['error' => 'Er bestaat al een account met dit e-mailadres.']);
        }
        $existingGuest = $pdo->prepare('SELECT 1 FROM guest_accounts WHERE email = ?');
        $existingGuest->execute([$email]);
        if ($existingGuest->fetchColumn()) {
            respond(409, ['error' => 'Er bestaat al een account met dit e-mailadres.']);
        }

        $mailConfig = guestInviteMailConfig($config);
        if ($mailConfig === null) {
            respond(503, ['error' => 'E-mailinstellingen (password_reset.from_email/base_url) ontbreken of zijn ongeldig in config.php.']);
        }

        $token = bin2hex(random_bytes(32));
        try {
            $createInvitation = $pdo->prepare(
                'INSERT INTO guest_invitations (email, display_name, token_hash, invitation_type, expires_at)
                 VALUES (?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                     display_name = VALUES(display_name),
                     token_hash = VALUES(token_hash),
                     invitation_type = VALUES(invitation_type),
                     expires_at = VALUES(expires_at)'
            );
            $createInvitation->execute([$email, $name, hash('sha256', $token), 'invite', time() + 86400]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') {
                respond(409, ['error' => 'Er staat al een andere uitnodiging open met dit token.']);
            }
            throw $error;
        }

        if (!sendGuestSetupEmail($mailConfig, $email, $name, $token, 'invite')) {
            error_log('Armenië kaart API: uitnodigingsmail kon niet worden verzonden.');
            respond(502, ['error' => 'De uitnodiging is opgeslagen, maar de e-mail kon niet worden verzonden.']);
        }

        respond(201, ['invited' => true]);
    }

    if ($action === 'account-invite-resend' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $email = strtolower(trim(is_string($input['email'] ?? null) ? $input['email'] : ''));
        if ($email === '') {
            respond(400, ['error' => 'Ongeldig e-mailadres.']);
        }

        $findInvitation = $pdo->prepare('SELECT display_name FROM guest_invitations WHERE email = ?');
        $findInvitation->execute([$email]);
        $displayName = $findInvitation->fetchColumn();
        if (!is_string($displayName)) {
            respond(404, ['error' => 'Voor dit e-mailadres staat geen uitnodiging open.']);
        }

        $mailConfig = guestInviteMailConfig($config);
        if ($mailConfig === null) {
            respond(503, ['error' => 'E-mailinstellingen (password_reset.from_email/base_url) ontbreken of zijn ongeldig in config.php.']);
        }

        $token = bin2hex(random_bytes(32));
        $updateInvitation = $pdo->prepare(
            'UPDATE guest_invitations SET token_hash = ?, expires_at = ? WHERE email = ?'
        );
        $updateInvitation->execute([hash('sha256', $token), time() + 86400, $email]);

        if (!sendGuestSetupEmail($mailConfig, $email, $displayName, $token, 'invite')) {
            error_log('Armenië kaart API: uitnodigingsmail kon niet opnieuw worden verzonden.');
            respond(502, ['error' => 'De uitnodiging is vernieuwd, maar de e-mail kon niet worden verzonden.']);
        }

        respond(200, ['resent' => true]);
    }

    if ($action === 'account-invite-cancel' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $email = strtolower(trim(is_string($input['email'] ?? null) ? $input['email'] : ''));
        $deleteInvitation = $pdo->prepare('DELETE FROM guest_invitations WHERE email = ?');
        $deleteInvitation->execute([$email]);
        respond(200, ['cancelled' => true]);
    }

    if ($action === 'account-update' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $email = strtolower(trim(is_string($input['email'] ?? null) ? $input['email'] : ''));
        $name = trim(is_string($input['name'] ?? null) ? $input['name'] : '');
        $newEmail = strtolower(trim(is_string($input['newEmail'] ?? null) ? $input['newEmail'] : ''));
        if (
            $name === '' ||
            mb_strlen($name) > 20 ||
            in_array(mb_strtolower($name), ['benoit', 'joeri'], true) ||
            filter_var($newEmail, FILTER_VALIDATE_EMAIL) === false
        ) {
            respond(400, ['error' => 'Vul een geldige naam en e-mailadres in.']);
        }

        if ($newEmail !== $email) {
            $existingAdminEmail = $pdo->prepare('SELECT 1 FROM account_emails WHERE email = ?');
            $existingAdminEmail->execute([$newEmail]);
            if ($existingAdminEmail->fetchColumn()) {
                respond(409, ['error' => 'Er bestaat al een account met dit e-mailadres.']);
            }
            $existingGuest = $pdo->prepare('SELECT 1 FROM guest_accounts WHERE email = ?');
            $existingGuest->execute([$newEmail]);
            if ($existingGuest->fetchColumn()) {
                respond(409, ['error' => 'Er bestaat al een account met dit e-mailadres.']);
            }
            $existingInvitation = $pdo->prepare('SELECT 1 FROM guest_invitations WHERE email = ?');
            $existingInvitation->execute([$newEmail]);
            if ($existingInvitation->fetchColumn()) {
                respond(409, ['error' => 'Er staat al een uitnodiging open voor dit e-mailadres.']);
            }
        }

        try {
            $updateGuest = $pdo->prepare(
                'UPDATE guest_accounts SET email = ?, display_name = ? WHERE email = ?'
            );
            $updateGuest->execute([$newEmail, $name, $email]);
        } catch (PDOException $error) {
            if ($error->getCode() === '23000') {
                respond(409, ['error' => 'Er bestaat al een account met dit e-mailadres.']);
            }
            throw $error;
        }
        if ($updateGuest->rowCount() === 0) {
            respond(404, ['error' => 'Dit account bestaat niet meer.']);
        }

        respond(200, ['updated' => true]);
    }

    if ($action === 'account-delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $email = strtolower(trim(is_string($input['email'] ?? null) ? $input['email'] : ''));
        $deleteGuest = $pdo->prepare('DELETE FROM guest_accounts WHERE email = ?');
        $deleteGuest->execute([$email]);
        if ($deleteGuest->rowCount() === 0) {
            respond(404, ['error' => 'Dit account bestaat niet meer.']);
        }
        respond(200, ['deleted' => true]);
    }

    if ($action === 'helpful-links' && $method === 'GET') {
        requireEditorAuthentication($users);
        $links = $pdo->query(
            'SELECT id, title, url FROM helpful_links ORDER BY created_at, title'
        )->fetchAll();
        respond(200, ['links' => $links]);
    }

    if ($action === 'helpful-link-save' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $title = $input['title'] ?? null;
        $url = $input['url'] ?? null;
        if (!is_string($title) || !is_string($url)) {
            respond(400, ['error' => 'Vul een titel en website in.']);
        }
        $title = trim($title);
        $url = trim($url);
        $parsedUrl = filter_var($url, FILTER_VALIDATE_URL) !== false ? parse_url($url) : false;
        if (
            $title === '' ||
            mb_strlen($title) > 120 ||
            strlen($url) > 2048 ||
            !is_array($parsedUrl) ||
            !in_array(strtolower($parsedUrl['scheme'] ?? ''), ['http', 'https'], true) ||
            empty($parsedUrl['host'])
        ) {
            respond(400, ['error' => 'Vul een titel en een geldige http- of https-website in.']);
        }
        $id = bin2hex(random_bytes(16));
        $statement = $pdo->prepare('INSERT INTO helpful_links (id, title, url) VALUES (?, ?, ?)');
        $statement->execute([$id, $title, $url]);
        respond(201, ['id' => $id]);
    }

    if ($action === 'helpful-link-update' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        $title = $input['title'] ?? null;
        $url = $input['url'] ?? null;
        if (
            !is_string($id) ||
            !preg_match('/^[a-f0-9]{32}$/', $id) ||
            !is_string($title) ||
            !is_string($url)
        ) {
            respond(400, ['error' => 'Vul een geldige link, titel en website in.']);
        }
        $title = trim($title);
        $url = trim($url);
        $parsedUrl = filter_var($url, FILTER_VALIDATE_URL) !== false ? parse_url($url) : false;
        if (
            $title === '' ||
            mb_strlen($title) > 120 ||
            strlen($url) > 2048 ||
            !is_array($parsedUrl) ||
            !in_array(strtolower($parsedUrl['scheme'] ?? ''), ['http', 'https'], true) ||
            empty($parsedUrl['host'])
        ) {
            respond(400, ['error' => 'Vul een titel en een geldige http- of https-website in.']);
        }
        $statement = $pdo->prepare('UPDATE helpful_links SET title = ?, url = ? WHERE id = ?');
        $statement->execute([$title, $url, $id]);
        if ($statement->rowCount() === 0) {
            $exists = $pdo->prepare('SELECT 1 FROM helpful_links WHERE id = ?');
            $exists->execute([$id]);
            if (!$exists->fetchColumn()) {
                respond(404, ['error' => 'Deze handige link bestaat niet meer.']);
            }
        }
        respond(200, ['updated' => true]);
    }

    if ($action === 'helpful-link-delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id)) {
            respond(400, ['error' => 'Ongeldige link-ID.']);
        }
        $statement = $pdo->prepare('DELETE FROM helpful_links WHERE id = ?');
        $statement->execute([$id]);
        if ($statement->rowCount() === 0) {
            respond(404, ['error' => 'Deze handige link bestaat niet meer.']);
        }
        respond(200, ['deleted' => true]);
    }

    if ($action === 'timeline' && $method === 'GET') {
        $startDate = new DateTimeImmutable('2026-12-04', new DateTimeZone('UTC'));
        $seedDay = $pdo->prepare(
            'INSERT IGNORE INTO travel_days (day_date, plan, report)
             VALUES (?, ?, \'\')'
        );
        for ($offset = 0; $offset < 11; $offset++) {
            $date = $startDate->modify("+{$offset} days")->format('Y-m-d');
            $plan = match ($date) {
                '2026-12-04' => 'Heenvlucht: Eindhoven → Yerevan. Vluchttijden nog invullen.',
                '2026-12-14' => 'Terugvlucht: Yerevan → Eindhoven. Vluchttijden nog invullen.',
                default => '',
            };
            $seedDay->execute([$date, $plan]);
        }

        $days = $pdo->query(
            "SELECT DATE_FORMAT(day_date, '%Y-%m-%d') AS day_date, title, author, plan, report, plan_en, report_en,
                    day_status, plan_author, report_author
             FROM travel_days WHERE day_date BETWEEN '2026-12-04' AND '2026-12-14'
             ORDER BY day_date"
        )->fetchAll();
        $dayIndexes = [];
        foreach ($days as $index => &$day) {
            $day['overnight_id'] = null;
            $day['activity_ids'] = [];
            $day['video_ids'] = [];
            $dayIndexes[$day['day_date']] = $index;
        }
        unset($day);
        $overnights = $pdo->query(
            "SELECT DATE_FORMAT(day_date, '%Y-%m-%d') AS day_date, highlight_id
             FROM travel_day_overnights"
        )->fetchAll();
        foreach ($overnights as $overnight) {
            if (isset($dayIndexes[$overnight['day_date']])) {
                $days[$dayIndexes[$overnight['day_date']]]['overnight_id'] = $overnight['highlight_id'];
            }
        }
        $activities = $pdo->query(
            "SELECT DATE_FORMAT(day_date, '%Y-%m-%d') AS day_date, highlight_id
             FROM travel_day_activities ORDER BY day_date, highlight_id"
        )->fetchAll();
        foreach ($activities as $activity) {
            if (isset($dayIndexes[$activity['day_date']])) {
                $days[$dayIndexes[$activity['day_date']]]['activity_ids'][] = $activity['highlight_id'];
            }
        }
        $dayVideos = $pdo->query(
            "SELECT DATE_FORMAT(day_date, '%Y-%m-%d') AS day_date, video_id
             FROM travel_day_videos ORDER BY day_date, sort_order"
        )->fetchAll();
        foreach ($dayVideos as $video) {
            if (isset($dayIndexes[$video['day_date']])) {
                $days[$dayIndexes[$video['day_date']]]['video_ids'][] = $video['video_id'];
            }
        }
        foreach ($days as &$day) {
            $day['comments'] = [];
        }
        unset($day);
        $dayComments = $pdo->query(
            "SELECT id, DATE_FORMAT(day_date, '%Y-%m-%d') AS day_date, author, content, created_at, edited_at
             FROM travel_day_comments ORDER BY day_date, created_at"
        )->fetchAll();
        foreach ($dayComments as $comment) {
            if (isset($dayIndexes[$comment['day_date']])) {
                $days[$dayIndexes[$comment['day_date']]]['comments'][] = $comment;
            }
        }
        if (requestLang() === 'en') {
            foreach ($days as &$day) {
                foreach (['plan', 'report'] as $field) {
                    $enField = "{$field}_en";
                    if ($day[$field] === '') {
                        continue;
                    }
                    if (
                        $day[$enField] === null || $day[$enField] === ''
                        || hasMistranslatedProtectedName($day[$enField])
                    ) {
                        $translated = translateStoredHtmlToEnglish($day[$field], $config);
                        if ($translated !== null && $translated !== '') {
                            $updateDayEn = $pdo->prepare("UPDATE travel_days SET {$enField} = ? WHERE day_date = ?");
                            $updateDayEn->execute([$translated, $day['day_date']]);
                            $day[$enField] = $translated;
                        }
                    }
                    if (($day[$enField] ?? '') !== '') {
                        $day[$field] = $day[$enField];
                    }
                }
            }
            unset($day);
        }
        foreach ($days as &$day) {
            unset($day['plan_en'], $day['report_en']);
        }
        unset($day);
        $legacyPosts = $pdo->query(
            "SELECT post_date, title, content, author
             FROM travel_posts WHERE post_date BETWEEN '2026-12-04' AND '2026-12-14'
             ORDER BY post_date, created_at"
        )->fetchAll();
        $legacyByDate = [];
        foreach ($legacyPosts as $post) {
            $legacyByDate[$post['post_date']][] =
                ($post['author'] ? $post['author'] . ': ' : '')
                . $post['title'] . "\n" . $post['content'];
        }
        foreach ($days as &$day) {
            $day['photos'] = [];
            if ($day['report'] === '' && isset($legacyByDate[$day['day_date']])) {
                $day['report'] = implode("\n\n", $legacyByDate[$day['day_date']]);
            }
        }
        unset($day);

        $dayPhotos = $pdo->query(
            "SELECT id, DATE_FORMAT(day_date, '%Y-%m-%d') AS day_date
             FROM travel_day_photos WHERE day_date BETWEEN '2026-12-04' AND '2026-12-14'
             ORDER BY day_date, sort_order, created_at"
        )->fetchAll();
        $legacyPhotos = $pdo->query(
            "SELECT photo.id, DATE_FORMAT(post.post_date, '%Y-%m-%d') AS day_date, post.author
             FROM travel_photos photo
             JOIN travel_posts post ON post.id = photo.post_id
             WHERE post.post_date BETWEEN '2026-12-04' AND '2026-12-14'
             ORDER BY photo.created_at"
        )->fetchAll();
        $dayIndexes = [];
        foreach ($days as $index => $day) {
            $dayIndexes[$day['day_date']] = $index;
        }
        foreach ($dayPhotos as $photo) {
            $days[$dayIndexes[$photo['day_date']]]['photos'][] = [
                'id' => $photo['id'],
                'legacy' => false,
            ];
        }
        foreach ($legacyPhotos as $photo) {
            $days[$dayIndexes[$photo['day_date']]]['photos'][] = [
                'id' => $photo['id'],
                'legacy' => true,
                'author' => $photo['author'],
            ];
        }
        $reactionUserKey = currentReactionUserKey($users, $pdo);
        $reactionNames = $reactionUserKey === null ? [] : reactionDisplayNames($pdo, $users);
        $days = attachReactions($pdo, $days, 'day', 'day_date', $reactionUserKey, $reactionNames);
        $planningVisibleToGuests = $pdo->query(
            "SELECT setting_value FROM map_settings WHERE setting_key = 'planning_visible_to_guests'"
        )->fetchColumn() === 'yes';
        if (!$planningVisibleToGuests && !isAdminSession($users)) {
            foreach ($days as &$day) {
                if ($day['day_status'] !== 'report') {
                    $day['plan'] = '';
                    $day['plan_author'] = null;
                    $day['overnight_id'] = null;
                    $day['activity_ids'] = [];
                    $day['photos'] = [];
                    $day['comments'] = [];
                    $day['reactions'] = [];
                    $day['video_ids'] = [];
                    $day['title'] = null;
                }
            }
            unset($day);
        }
        respond(200, [
            'days' => $days,
            'planningVisibleToGuests' => $planningVisibleToGuests,
        ]);
    }

    if ($action === 'timeline-planning-visibility-update' && $method === 'POST') {
        requireCsrfToken();
        requireEditorAuthentication($users);
        $input = requestData();
        $enabled = !empty($input['enabled']);
        $pdo->prepare(
            'INSERT INTO map_settings (setting_key, setting_value) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)'
        )->execute(['planning_visible_to_guests', $enabled ? 'yes' : 'no']);
        respond(200, ['planningVisibleToGuests' => $enabled]);
    }

    if ($action === 'timeline-overnight-save' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $date = $input['date'] ?? null;
        $highlightId = $input['highlight_id'] ?? null;
        if (!is_string($date) || ($highlightId !== null && !is_string($highlightId))) {
            respond(400, ['error' => 'Kies een geldige reisdag en overnachtingsplek.']);
        }
        $parsedDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
        if (
            $parsedDate === false ||
            $parsedDate->format('Y-m-d') !== $date ||
            $date < '2026-12-04' ||
            $date > '2026-12-14'
        ) {
            respond(400, ['error' => 'Kies een dag tussen 4 en 14 december 2026.']);
        }
        if ($highlightId !== null && !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $highlightId)) {
            respond(400, ['error' => 'Ongeldige overnachtingsplek.']);
        }
        $dayExists = $pdo->prepare('SELECT 1 FROM travel_days WHERE day_date = ?');
        $dayExists->execute([$date]);
        if (!$dayExists->fetchColumn()) {
            respond(404, ['error' => 'Deze reisdag bestaat niet meer.']);
        }
        if ($highlightId === null) {
            $statement = $pdo->prepare('DELETE FROM travel_day_overnights WHERE day_date = ?');
            $statement->execute([$date]);
            respond(200, ['saved' => true]);
        }
        $highlightQuery = $pdo->prepare('SELECT color FROM highlights WHERE id = ?');
        $highlightQuery->execute([$highlightId]);
        if (strtolower((string)$highlightQuery->fetchColumn()) !== '#7256a5') {
            respond(400, ['error' => 'Kies een bestaande highlight met de categorie Overnachting.']);
        }
        $statement = $pdo->prepare(
            'INSERT INTO travel_day_overnights (day_date, highlight_id) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE highlight_id = VALUES(highlight_id)'
        );
        $statement->execute([$date, $highlightId]);
        respond(200, ['saved' => true]);
    }

    if ($action === 'timeline-comment-save' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $date = $input['date'] ?? null;
        $contentValue = $input['content'] ?? null;
        if (!is_string($date) || !is_string($contentValue)) {
            respond(400, ['error' => 'Datum en opmerking moeten tekst zijn.']);
        }
        $parsedDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
        if (
            $parsedDate === false ||
            $parsedDate->format('Y-m-d') !== $date ||
            $date < '2026-12-04' ||
            $date > '2026-12-14'
        ) {
            respond(400, ['error' => 'Kies een geldige reisdag.']);
        }
        $content = trim($contentValue);
        if ($content === '' || mb_strlen($content) > 1000) {
            respond(400, ['error' => 'Een opmerking is verplicht en mag maximaal 1.000 tekens bevatten.']);
        }
        $dayExists = $pdo->prepare('SELECT 1 FROM travel_days WHERE day_date = ?');
        $dayExists->execute([$date]);
        if (!$dayExists->fetchColumn()) {
            respond(404, ['error' => 'Deze reisdag bestaat niet meer.']);
        }
        $id = bin2hex(random_bytes(16));
        $statement = $pdo->prepare(
            'INSERT INTO travel_day_comments (id, day_date, author, content) VALUES (?, ?, ?, ?)'
        );
        $statement->execute([$id, $date, $_SESSION['user'], $content]);
        respond(201, ['id' => $id]);
    }

    if ($action === 'reaction-toggle' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $entityType = $input['type'] ?? null;
        $entityKey = $input['id'] ?? null;
        $emoji = $input['emoji'] ?? null;
        $allowedEmojis = ['👍', '❤️', '😂', '😮', '🙌'];
        if (
            !is_string($entityType) ||
            !in_array($entityType, ['day', 'highlight'], true) ||
            !is_string($entityKey) ||
            !is_string($emoji) ||
            !in_array($emoji, $allowedEmojis, true)
        ) {
            respond(400, ['error' => 'Ongeldige reactie.']);
        }
        if ($entityType === 'day') {
            $date = DateTimeImmutable::createFromFormat('!Y-m-d', $entityKey);
            if (
                $date === false ||
                $date->format('Y-m-d') !== $entityKey ||
                $entityKey < '2026-12-04' ||
                $entityKey > '2026-12-14'
            ) {
                respond(400, ['error' => 'Kies een geldige reisdag.']);
            }
            $targetExists = $pdo->prepare('SELECT 1 FROM travel_days WHERE day_date = ?');
        } else {
            if (!preg_match('/^[A-Za-z0-9_-]{1,80}$/', $entityKey)) {
                respond(400, ['error' => 'Ongeldige highlight-ID.']);
            }
            $targetExists = $pdo->prepare('SELECT 1 FROM highlights WHERE id = ?');
        }
        $targetExists->execute([$entityKey]);
        if (!$targetExists->fetchColumn()) {
            respond(404, ['error' => 'Deze dag of highlight bestaat niet meer.']);
        }
        $userKey = currentReactionUserKey($users, $pdo);
        if ($userKey === null) {
            respond(401, ['error' => 'Log eerst in om te reageren.']);
        }
        $saveVote = $pdo->prepare(
            "INSERT INTO reaction_votes (entity_type, entity_key, user_key, emoji)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE emoji = IF(emoji = VALUES(emoji), '', VALUES(emoji))"
        );
        $saveVote->execute([$entityType, $entityKey, $userKey, $emoji]);
        $reaction = $pdo->prepare(
            'SELECT entity_key, emoji, user_key FROM reaction_votes
             WHERE entity_type = ? AND entity_key = ? AND emoji <> \'\''
        );
        $reaction->execute([$entityType, $entityKey]);
        $reactionNames = reactionDisplayNames($pdo, $users);
        $summary = [];
        foreach ($reaction->fetchAll() as $vote) {
            $voteEmoji = $vote['emoji'];
            $summary[$voteEmoji] ??= ['emoji' => $voteEmoji, 'count' => 0, 'reacted' => false, 'users' => []];
            $summary[$voteEmoji]['count']++;
            if (isset($reactionNames[$vote['user_key']])) {
                $summary[$voteEmoji]['users'][] = $reactionNames[$vote['user_key']];
            }
            if (hash_equals($userKey, $vote['user_key'])) {
                $summary[$voteEmoji]['reacted'] = true;
            }
        }
        foreach ($summary as &$reactionSummary) {
            $reactionSummary['users'] = array_values($reactionSummary['users']);
            sort($reactionSummary['users'], SORT_NATURAL | SORT_FLAG_CASE);
        }
        unset($reactionSummary);
        respond(200, ['reactions' => array_values($summary)]);
    }

    if ($action === 'timeline-comment-update' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        $contentValue = $input['content'] ?? null;
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id) || !is_string($contentValue)) {
            respond(400, ['error' => 'Ongeldige dagopmerking.']);
        }
        $content = trim($contentValue);
        if ($content === '' || mb_strlen($content) > 1000) {
            respond(400, ['error' => 'Een opmerking is verplicht en mag maximaal 1.000 tekens bevatten.']);
        }
        $owner = $pdo->prepare('SELECT author FROM travel_day_comments WHERE id = ?');
        $owner->execute([$id]);
        $author = $owner->fetchColumn();
        if ($author === false) {
            respond(404, ['error' => 'Deze dagopmerking bestaat niet meer.']);
        }
        if ($author !== $_SESSION['user']) {
            respond(403, ['error' => 'Je kunt alleen je eigen opmerkingen bewerken.']);
        }
        $statement = $pdo->prepare('UPDATE travel_day_comments SET content = ?, edited_at = CURRENT_TIMESTAMP WHERE id = ?');
        $statement->execute([$content, $id]);
        respond(200, ['updated' => true]);
    }

    if ($action === 'timeline-comment-delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id)) {
            respond(400, ['error' => 'Ongeldige dagopmerking-ID.']);
        }
        $isAdmin = isAdminSession($users);
        if ($isAdmin) {
            $statement = $pdo->prepare('DELETE FROM travel_day_comments WHERE id = ?');
            $statement->execute([$id]);
        } else {
            $statement = $pdo->prepare('DELETE FROM travel_day_comments WHERE id = ? AND author = ?');
            $statement->execute([$id, $_SESSION['user']]);
        }
        if ($statement->rowCount() === 0) {
            respond($isAdmin ? 404 : 403, [
                'error' => $isAdmin
                    ? 'Deze dagopmerking bestaat niet meer.'
                    : 'Je kunt alleen je eigen opmerkingen verwijderen.',
            ]);
        }
        respond(200, ['deleted' => true]);
    }

    if ($action === 'timeline-save' && $method === 'POST') {
        requireCsrfToken();
        requireEditorAuthentication($users);
        $input = requestData();
        $date = $input['date'] ?? null;
        $plan = $input['plan'] ?? null;
        $report = $input['report'] ?? null;
        $dayStatus = $input['day_status'] ?? null;
        $overnightId = $input['overnight_id'] ?? null;
        $activityIds = $input['activity_ids'] ?? [];
        $videoUrls = $input['video_urls'] ?? [];
        $title = $input['title'] ?? '';
        $author = $input['author'] ?? '';
        if (
            !is_string($date) ||
            !is_string($plan) ||
            !is_string($report) ||
            !is_string($dayStatus) ||
            !in_array($dayStatus, ['planning', 'report'], true) ||
            ($overnightId !== null && !is_string($overnightId)) ||
            !is_array($activityIds) ||
            !is_array($videoUrls) ||
            !is_string($title) ||
            !is_string($author) ||
            !in_array($author, ['', 'Joeri', 'Benoit'], true)
        ) {
            respond(400, ['error' => 'Datum, planning, reisverslag of dagstatus is ongeldig.']);
        }
        $title = trim($title);
        if (strlen($title) > 100) {
            respond(400, ['error' => 'De titel van de dag mag maximaal 100 tekens zijn.']);
        }
        if (count($videoUrls) > 10) {
            respond(400, ['error' => 'Maximaal 10 video\'s per dag.']);
        }
        $videoIds = [];
        foreach ($videoUrls as $videoUrl) {
            if (!is_string($videoUrl)) {
                respond(400, ['error' => 'Ongeldige YouTube-link. Gebruik een youtube.com- of youtu.be-link.']);
            }
            $videoUrl = trim($videoUrl);
            if ($videoUrl === '') {
                continue;
            }
            $videoId = extractYoutubeVideoId($videoUrl);
            if ($videoId === null) {
                respond(400, ['error' => 'Ongeldige YouTube-link. Gebruik een youtube.com- of youtu.be-link.']);
            }
            $videoIds[] = $videoId;
        }
        $parsedDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
        if (
            $parsedDate === false ||
            $parsedDate->format('Y-m-d') !== $date ||
            $date < '2026-12-04' ||
            $date > '2026-12-14'
        ) {
            respond(400, ['error' => 'Kies een dag tussen 4 en 14 december 2026.']);
        }
        if (strlen($plan) > 60000 || strlen($report) > 60000) {
            respond(400, ['error' => 'De opgemaakte planning of het dagverslag is te lang.']);
        }
        if (
            ($overnightId !== null && !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $overnightId)) ||
            count($activityIds) > 100
        ) {
            respond(400, ['error' => 'Kies geldige overnachtingsplekken en activiteiten.']);
        }
        foreach ($activityIds as $activityId) {
            if (!is_string($activityId) || !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $activityId)) {
                respond(400, ['error' => 'Kies geldige overnachtingsplekken en activiteiten.']);
            }
        }
        $activityIds = array_values(array_unique($activityIds));
        $selectedIds = array_values(array_unique(array_filter(
            [$overnightId, ...$activityIds],
            static fn ($id): bool => $id !== null
        )));
        $selectedHighlights = [];
        if ($selectedIds) {
            $placeholders = implode(',', array_fill(0, count($selectedIds), '?'));
            $highlightQuery = $pdo->prepare("SELECT id, color FROM highlights WHERE id IN ($placeholders)");
            $highlightQuery->execute($selectedIds);
            foreach ($highlightQuery->fetchAll() as $highlight) {
                $selectedHighlights[$highlight['id']] = strtolower($highlight['color']);
            }
        }
        if ($overnightId !== null && ($selectedHighlights[$overnightId] ?? null) !== '#7256a5') {
            respond(400, ['error' => 'Kies een bestaande highlight met de categorie Overnachting.']);
        }
        foreach ($activityIds as $activityId) {
            if (!isset($selectedHighlights[$activityId]) || $selectedHighlights[$activityId] === '#7256a5') {
                respond(400, ['error' => 'Kies bestaande activiteiten of bezienswaardigheden, geen overnachtingsplek.']);
            }
        }

        $existingDay = $pdo->prepare('SELECT plan, report, plan_en, report_en FROM travel_days WHERE day_date = ?');
        $existingDay->execute([$date]);
        $existingDayRow = $existingDay->fetch();
        $planEn = ($existingDayRow !== false && $existingDayRow['plan'] === $plan)
            ? $existingDayRow['plan_en']
            : translateStoredHtmlToEnglish($plan, $config);
        $reportEn = ($existingDayRow !== false && $existingDayRow['report'] === $report)
            ? $existingDayRow['report_en']
            : translateStoredHtmlToEnglish($report, $config);

        $pdo->beginTransaction();
        try {
            $statement = $pdo->prepare(
                'INSERT INTO travel_days
                     (day_date, plan, report, plan_en, report_en, day_status, plan_author, report_author, title, author)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                     plan_author = IF(plan <> VALUES(plan), VALUES(plan_author), plan_author),
                     report_author = IF(report <> VALUES(report), VALUES(report_author), report_author),
                     plan = VALUES(plan), report = VALUES(report),
                     plan_en = VALUES(plan_en), report_en = VALUES(report_en), day_status = VALUES(day_status),
                     title = VALUES(title), author = VALUES(author)'
            );
            $statement->execute([
                $date,
                $plan,
                $report,
                $planEn,
                $reportEn,
                $dayStatus,
                $plan === '' ? null : $_SESSION['user'],
                $report === '' ? null : $_SESSION['user'],
                $title === '' ? null : $title,
                $author === '' ? null : $author,
            ]);
            $deleteOvernight = $pdo->prepare('DELETE FROM travel_day_overnights WHERE day_date = ?');
            $deleteOvernight->execute([$date]);
            if ($overnightId !== null) {
                $saveOvernight = $pdo->prepare(
                    'INSERT INTO travel_day_overnights (day_date, highlight_id) VALUES (?, ?)'
                );
                $saveOvernight->execute([$date, $overnightId]);
            }
            $deleteActivities = $pdo->prepare('DELETE FROM travel_day_activities WHERE day_date = ?');
            $deleteActivities->execute([$date]);
            if ($activityIds) {
                $saveActivity = $pdo->prepare(
                    'INSERT INTO travel_day_activities (day_date, highlight_id) VALUES (?, ?)'
                );
                foreach ($activityIds as $activityId) {
                    $saveActivity->execute([$date, $activityId]);
                }
            }
            $deleteVideos = $pdo->prepare('DELETE FROM travel_day_videos WHERE day_date = ?');
            $deleteVideos->execute([$date]);
            if ($videoIds) {
                $saveVideo = $pdo->prepare(
                    'INSERT INTO travel_day_videos (day_date, video_id, sort_order) VALUES (?, ?, ?)'
                );
                foreach ($videoIds as $index => $videoId) {
                    $saveVideo->execute([$date, $videoId, $index]);
                }
            }
            $pdo->commit();
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $error;
        }
        respond(200, ['saved' => true]);
    }

    if ($action === 'timeline-photo-upload' && $method === 'POST') {
        requireCsrfToken();
        $date = $_POST['date'] ?? '';
        $photoId = $_POST['photoId'] ?? '';
        if (
            !is_string($date) ||
            !preg_match('/^2026-12-(0[4-9]|1[0-4])$/', $date) ||
            !is_string($photoId) ||
            !preg_match('/^[a-f0-9]{32}$/', $photoId)
        ) {
            respond(400, ['error' => 'Ongeldige dag of foto-ID.']);
        }
        $existingPhoto = $pdo->prepare('SELECT day_date FROM travel_day_photos WHERE id = ?');
        $existingPhoto->execute([$photoId]);
        $existingDate = $existingPhoto->fetchColumn();
        if ($existingDate !== false) {
            if ($existingDate !== $date) {
                respond(409, ['error' => 'Deze foto-ID is al in gebruik.']);
            }
            respond(200, ['uploaded' => true]);
        }
        $upload = $_FILES['photo'] ?? null;
        if (
            !is_array($upload) ||
            !isset($upload['error'], $upload['tmp_name']) ||
            !is_int($upload['error']) ||
            !is_string($upload['tmp_name'])
        ) {
            respond(400, ['error' => 'Selecteer een foto om te uploaden.']);
        }
        if ($upload['error'] !== UPLOAD_ERR_OK) {
            $status = in_array($upload['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) ? 413 : 400;
            respond($status, ['error' => 'De foto kon niet worden ontvangen. Kies een kleinere foto en probeer opnieuw.']);
        }
        if (!is_uploaded_file($upload['tmp_name'])) {
            respond(400, ['error' => 'Ongeldig foto-uploadbestand.']);
        }
        $imageData = file_get_contents($upload['tmp_name']);
        if ($imageData === false || strlen($imageData) === 0 || strlen($imageData) > 2097152) {
            respond(413, ['error' => 'De foto is te groot. Gebruik een foto van maximaal 2 MB.']);
        }
        $imageInfo = getimagesizefromstring($imageData);
        $allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (
            $imageInfo === false ||
            !in_array($imageInfo['mime'], $allowedMimeTypes, true) ||
            $imageInfo[0] > 12000 ||
            $imageInfo[1] > 12000 ||
            $imageInfo[0] * $imageInfo[1] > 50000000
        ) {
            respond(400, ['error' => 'Gebruik een geldige JPG-, PNG- of WebP-foto.']);
        }
        $thumbnailData = null;
        $thumbnailUpload = $_FILES['thumbnail'] ?? null;
        if (is_array($thumbnailUpload) && ($thumbnailUpload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            if (
                ($thumbnailUpload['error'] ?? null) !== UPLOAD_ERR_OK ||
                !isset($thumbnailUpload['tmp_name']) ||
                !is_string($thumbnailUpload['tmp_name']) ||
                !is_uploaded_file($thumbnailUpload['tmp_name'])
            ) {
                respond(400, ['error' => 'De kleinere voorbeeldfoto kon niet worden verwerkt.']);
            }
            $thumbnailData = file_get_contents($thumbnailUpload['tmp_name']);
            $thumbnailInfo = is_string($thumbnailData) ? getimagesizefromstring($thumbnailData) : false;
            if (
                !is_string($thumbnailData) ||
                strlen($thumbnailData) === 0 ||
                strlen($thumbnailData) > 524288 ||
                $thumbnailInfo === false ||
                $thumbnailInfo['mime'] !== 'image/jpeg' ||
                $thumbnailInfo[0] > 640 ||
                $thumbnailInfo[1] > 640
            ) {
                respond(400, ['error' => 'De kleinere voorbeeldfoto heeft een ongeldig formaat.']);
            }
        }
        $nextSortOrder = $pdo->prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 FROM travel_day_photos WHERE day_date = ?');
        $nextSortOrder->execute([$date]);
        $statement = $pdo->prepare(
            'INSERT INTO travel_day_photos (id, day_date, mime_type, image_data, thumbnail_data, sort_order)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $statement->bindValue(1, $photoId);
        $statement->bindValue(2, $date);
        $statement->bindValue(3, $imageInfo['mime']);
        $statement->bindValue(4, $imageData, PDO::PARAM_LOB);
        $statement->bindValue(5, $thumbnailData, $thumbnailData === null ? PDO::PARAM_NULL : PDO::PARAM_LOB);
        $statement->bindValue(6, (int)$nextSortOrder->fetchColumn(), PDO::PARAM_INT);
        $statement->execute();
        respond(201, ['id' => $photoId]);
    }

    if ($action === 'timeline-photo-reorder' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $date = $input['date'] ?? '';
        $order = $input['order'] ?? null;
        if (!is_string($date) || !preg_match('/^2026-12-(0[4-9]|1[0-4])$/', $date)) {
            respond(400, ['error' => 'Ongeldige dag.']);
        }
        if (!is_array($order) || count($order) === 0) {
            respond(400, ['error' => 'Ongeldige foto-volgorde.']);
        }
        foreach ($order as $photoId) {
            if (!is_string($photoId) || !preg_match('/^[a-f0-9]{32}$/', $photoId)) {
                respond(400, ['error' => 'Ongeldige foto-volgorde.']);
            }
        }
        if (count($order) !== count(array_unique($order))) {
            respond(400, ['error' => 'Ongeldige foto-volgorde.']);
        }
        $existingIds = $pdo->prepare('SELECT id FROM travel_day_photos WHERE day_date = ?');
        $existingIds->execute([$date]);
        $existingIdList = $existingIds->fetchAll(PDO::FETCH_COLUMN);
        if (array_diff($existingIdList, $order) !== [] || array_diff($order, $existingIdList) !== []) {
            respond(400, ['error' => 'De opgegeven volgorde komt niet overeen met de foto’s van deze dag.']);
        }
        $updateOrder = $pdo->prepare('UPDATE travel_day_photos SET sort_order = ? WHERE id = ? AND day_date = ?');
        foreach ($order as $index => $photoId) {
            $updateOrder->execute([$index, $photoId, $date]);
        }
        respond(200, ['saved' => true]);
    }

    if ($action === 'timeline-photo-delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $photoId = $input['id'] ?? '';
        $isLegacyPhoto = $input['legacy'] ?? false;
        if (
            !is_string($photoId)
            || !preg_match('/^[a-f0-9]{32}$/', $photoId)
            || !is_bool($isLegacyPhoto)
        ) {
            respond(400, ['error' => 'Ongeldige foto-ID.']);
        }

        if ($isLegacyPhoto) {
            $findPhoto = $pdo->prepare(
                'SELECT post.post_date, post.author
                 FROM travel_photos photo
                 JOIN travel_posts post ON post.id = photo.post_id
                 WHERE photo.id = ?'
            );
            $findPhoto->execute([$photoId]);
            $photo = $findPhoto->fetch();
            if (!$photo) {
                respond(404, ['error' => 'Foto niet gevonden.']);
            }
            if ($photo['author'] !== $_SESSION['user']) {
                respond(403, ['error' => 'Je kunt alleen je eigen dagverslagfoto’s verwijderen.']);
            }
            $date = $photo['post_date'];
            $deletePhoto = $pdo->prepare('DELETE FROM travel_photos WHERE id = ?');
        } else {
            $findPhoto = $pdo->prepare('SELECT day_date FROM travel_day_photos WHERE id = ?');
            $findPhoto->execute([$photoId]);
            $date = $findPhoto->fetchColumn();
            if ($date === false) {
                respond(404, ['error' => 'Foto niet gevonden.']);
            }
            $deletePhoto = $pdo->prepare('DELETE FROM travel_day_photos WHERE id = ?');
        }

        $pdo->beginTransaction();
        try {
            $deletePhoto->execute([$photoId]);
            $marker = '[[photo:' . $photoId . ']]';
            $removeInlineReference = $pdo->prepare(
                'UPDATE travel_days
                 SET plan = REPLACE(plan, ?, \'\'), report = REPLACE(report, ?, \'\')
                 WHERE day_date = ?'
            );
            $removeInlineReference->execute([$marker, $marker, $date]);
            $pdo->commit();
        } catch (Throwable $error) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $error;
        }
        respond(200, ['deleted' => true, 'date' => $date]);
    }

    if ($action === 'timeline-photo' && $method === 'GET') {
        $id = $_GET['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id)) {
            respond(400, ['error' => 'Ongeldige foto-ID.']);
        }
        $thumbnailRequested = ($_GET['variant'] ?? '') === 'thumbnail';
        $statement = $pdo->prepare(
            'SELECT mime_type, image_data, thumbnail_data FROM travel_day_photos WHERE id = ?'
        );
        $statement->execute([$id]);
        $photo = $statement->fetch();
        if (!$photo) {
            respond(404, ['error' => 'Foto niet gevonden.']);
        }
        $imageData = $thumbnailRequested && is_string($photo['thumbnail_data']) && $photo['thumbnail_data'] !== ''
            ? $photo['thumbnail_data']
            : $photo['image_data'];
        header_remove('Content-Type');
        header('Content-Type: ' . ($thumbnailRequested && $imageData !== $photo['image_data'] ? 'image/jpeg' : $photo['mime_type']));
        header('Content-Length: ' . strlen($imageData));
        header('Content-Disposition: inline; filename="reisfoto-' . $id . '"');
        header('Cache-Control: private, max-age=3600');
        echo $imageData;
        exit;
    }

    if ($action === 'journal-photo' && $method === 'GET') {
        $id = $_GET['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id)) {
            respond(400, ['error' => 'Ongeldige foto-ID.']);
        }
        $statement = $pdo->prepare('SELECT mime_type, image_data FROM travel_photos WHERE id = ?');
        $statement->execute([$id]);
        $photo = $statement->fetch();
        if (!$photo) {
            respond(404, ['error' => 'Foto niet gevonden.']);
        }
        header_remove('Content-Type');
        header('Content-Type: ' . $photo['mime_type']);
        header('Content-Length: ' . strlen($photo['image_data']));
        header('Content-Disposition: inline; filename="reisfoto-' . $id . '"');
        header('Cache-Control: private, no-store');
        echo $photo['image_data'];
        exit;
    }

    if ($action === 'journal' && $method === 'GET') {
        $posts = $pdo->query(
            'SELECT id, post_date, title, content, author, created_at
             FROM travel_posts ORDER BY post_date DESC, created_at DESC'
        )->fetchAll();
        foreach ($posts as &$post) {
            $post['photos'] = [];
        }
        unset($post);
        $photos = $pdo->query('SELECT id, post_id FROM travel_photos ORDER BY created_at')
            ->fetchAll();
        $postsById = [];
        foreach ($posts as $index => $post) {
            $postsById[$post['id']] = $index;
        }
        foreach ($photos as $photo) {
            if (isset($postsById[$photo['post_id']])) {
                $posts[$postsById[$photo['post_id']]]['photos'][] = ['id' => $photo['id']];
            }
        }
        respond(200, ['posts' => $posts]);
    }

    if ($action === 'journal-save' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $date = $input['date'] ?? null;
        $titleValue = $input['title'] ?? null;
        $contentValue = $input['content'] ?? null;
        if (!is_string($date) || !is_string($titleValue) || !is_string($contentValue)) {
            respond(400, ['error' => 'Datum, titel en verslag moeten tekst zijn.']);
        }
        $parsedDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
        if ($parsedDate === false || $parsedDate->format('Y-m-d') !== $date) {
            respond(400, ['error' => 'Vul een geldige datum in.']);
        }
        $title = trim($titleValue);
        $content = trim($contentValue);
        if ($title === '' || mb_strlen($title) > 120 || $content === '' || mb_strlen($content) > 10000) {
            respond(400, ['error' => 'Titel is verplicht (maximaal 120 tekens); verslag is verplicht (maximaal 10.000 tekens).']);
        }

        $id = bin2hex(random_bytes(16));
        $statement = $pdo->prepare(
            'INSERT INTO travel_posts (id, post_date, title, content, author) VALUES (?, ?, ?, ?, ?)'
        );
        $statement->execute([$id, $date, $title, $content, $_SESSION['user']]);
        respond(201, ['id' => $id]);
    }

    if ($action === 'journal-photo-upload' && $method === 'POST') {
        requireCsrfToken();
        $postId = $_POST['postId'] ?? '';
        $photoId = $_POST['photoId'] ?? '';
        if (!is_string($postId) || !preg_match('/^[a-f0-9]{32}$/', $postId)) {
            respond(400, ['error' => 'Ongeldige reisverslag-ID.']);
        }
        if (!is_string($photoId) || !preg_match('/^[a-f0-9]{32}$/', $photoId)) {
            respond(400, ['error' => 'Ongeldige foto-ID.']);
        }
        $postExists = $pdo->prepare('SELECT author FROM travel_posts WHERE id = ?');
        $postExists->execute([$postId]);
        $postAuthor = $postExists->fetchColumn();
        if ($postAuthor === false) {
            respond(404, ['error' => 'Reisverslag niet gevonden.']);
        }
        if ($postAuthor !== $_SESSION['user']) {
            respond(403, ['error' => 'Je kunt alleen foto’s toevoegen aan je eigen dagverslagen.']);
        }
        $existingPhoto = $pdo->prepare('SELECT post_id FROM travel_photos WHERE id = ?');
        $existingPhoto->execute([$photoId]);
        $existingPhotoPostId = $existingPhoto->fetchColumn();
        if ($existingPhotoPostId !== false) {
            if ($existingPhotoPostId !== $postId) {
                respond(409, ['error' => 'Deze foto-ID is al in gebruik.']);
            }
            respond(200, ['uploaded' => true]);
        }
        $photoCount = $pdo->prepare('SELECT COUNT(*) FROM travel_photos WHERE post_id = ?');
        $photoCount->execute([$postId]);
        if ((int)$photoCount->fetchColumn() >= 5) {
            respond(400, ['error' => 'Per reisverslag kun je maximaal 5 foto’s toevoegen.']);
        }
        $upload = $_FILES['photo'] ?? null;
        if (
            !is_array($upload) ||
            !isset($upload['error'], $upload['tmp_name']) ||
            !is_int($upload['error']) ||
            !is_string($upload['tmp_name'])
        ) {
            respond(400, ['error' => 'Selecteer een foto om te uploaden.']);
        }
        if ($upload['error'] !== UPLOAD_ERR_OK) {
            $status = in_array($upload['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) ? 413 : 400;
            respond($status, ['error' => 'De foto kon niet worden ontvangen. Kies een kleinere foto en probeer opnieuw.']);
        }
        if (!is_uploaded_file($upload['tmp_name'])) {
            respond(400, ['error' => 'Ongeldig foto-uploadbestand.']);
        }
        $imageData = file_get_contents($upload['tmp_name']);
        if ($imageData === false || strlen($imageData) === 0 || strlen($imageData) > 2097152) {
            respond(413, ['error' => 'De foto is te groot. Gebruik een foto van maximaal 2 MB.']);
        }
        $imageInfo = getimagesizefromstring($imageData);
        $allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (
            $imageInfo === false ||
            !isset($imageInfo['mime'], $imageInfo[0], $imageInfo[1]) ||
            !in_array($imageInfo['mime'], $allowedMimeTypes, true) ||
            $imageInfo[0] > 12000 ||
            $imageInfo[1] > 12000 ||
            $imageInfo[0] * $imageInfo[1] > 50000000
        ) {
            respond(400, ['error' => 'Gebruik een geldige JPG-, PNG- of WebP-foto.']);
        }

        $statement = $pdo->prepare(
            'INSERT INTO travel_photos (id, post_id, mime_type, image_data) VALUES (?, ?, ?, ?)'
        );
        $statement->bindValue(1, $photoId);
        $statement->bindValue(2, $postId);
        $statement->bindValue(3, $imageInfo['mime']);
        $statement->bindValue(4, $imageData, PDO::PARAM_LOB);
        $statement->execute();
        respond(201, ['id' => $photoId]);
    }

    if ($action === 'journal-delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id)) {
            respond(400, ['error' => 'Ongeldige reisverslag-ID.']);
        }
        $statement = $pdo->prepare(
            'DELETE FROM travel_posts WHERE id = ? AND (author = ? OR author IS NULL)'
        );
        $statement->execute([$id, $_SESSION['user']]);
        if ($statement->rowCount() === 0) {
            respond(403, ['error' => 'Je kunt alleen je eigen dagverslagen verwijderen.']);
        }
        respond(200, ['deleted' => true]);
    }

    if ($action === 'highlights' && $method === 'GET') {
        $seeded = $pdo->query("SELECT setting_value FROM map_settings WHERE setting_key = 'seeded'")->fetchColumn();
        $firstSetup = $seeded === false;
        if ($firstSetup) {
            $seed = $pdo->prepare(
                'INSERT IGNORE INTO highlights (id, name, description, color, lat, lng)
                 VALUES (?, ?, ?, ?, ?, ?)'
            );
            $seed->execute(['dilijan-national-park', 'Dilijan National Park', 'Nationaal park', '#bd694e', 40.741, 44.879]);
            $seed->execute(['lake-sevan', 'Sevan — Lake Sevan', 'Meer in Armenië', '#bd694e', 40.3667, 45.35]);
            if (
                !empty($_SESSION['authenticated']) &&
                in_array($_SESSION['user'] ?? null, ['Joeri', 'Benoit'], true)
            ) {
                $pdo->exec("INSERT IGNORE INTO map_settings (setting_key, setting_value) VALUES ('seeded', 'yes')");
            }
        }

        $rows = $pdo->query(
            "SELECT id, name, address, description, description_en, created_by, color, lat, lng
             FROM highlights ORDER BY name"
        )->fetchAll();
        if (requestLang() === 'en') {
            foreach ($rows as &$row) {
                if ($row['description'] === '') {
                    continue;
                }
                if (
                    $row['description_en'] === null || $row['description_en'] === ''
                    || hasMistranslatedProtectedName($row['description_en'])
                ) {
                    $translated = translateStoredHtmlToEnglish($row['description'], $config);
                    if ($translated !== null && $translated !== '') {
                        $updateDescriptionEn = $pdo->prepare('UPDATE highlights SET description_en = ? WHERE id = ?');
                        $updateDescriptionEn->execute([$translated, $row['id']]);
                        $row['description_en'] = $translated;
                    }
                }
                if (($row['description_en'] ?? '') !== '') {
                    $row['description'] = $row['description_en'];
                }
            }
            unset($row);
        }
        foreach ($rows as &$row) {
            unset($row['description_en']);
            $row['photos'] = [];
        }
        unset($row);
        $photoRows = $pdo->query(
            'SELECT id, highlight_id FROM highlight_photos ORDER BY sort_order, created_at'
        )->fetchAll();
        $highlightIndexes = [];
        foreach ($rows as $index => $row) {
            $highlightIndexes[$row['id']] = $index;
        }
        foreach ($photoRows as $photo) {
            if (isset($highlightIndexes[$photo['highlight_id']])) {
                $rows[$highlightIndexes[$photo['highlight_id']]]['photos'][] = ['id' => $photo['id']];
            }
        }
        foreach ($rows as &$row) {
            $row['route'] = null;
        }
        unset($row);
        $routeRows = $pdo->query(
            'SELECT highlight_id, route_status, external_url, distance_km, elevation_gain_m,
                    (gpx_data IS NOT NULL) AS has_gpx
             FROM highlight_routes'
        )->fetchAll();
        foreach ($routeRows as $routeRow) {
            if (!isset($highlightIndexes[$routeRow['highlight_id']])) {
                continue;
            }
            $rows[$highlightIndexes[$routeRow['highlight_id']]]['route'] = [
                'status' => $routeRow['route_status'],
                'externalUrl' => $routeRow['external_url'],
                'hasGpx' => (bool)$routeRow['has_gpx'],
                'distanceKm' => $routeRow['distance_km'] !== null ? (float)$routeRow['distance_km'] : null,
                'elevationGainM' => $routeRow['elevation_gain_m'] !== null ? (int)$routeRow['elevation_gain_m'] : null,
            ];
        }
        if (isAuthenticatedSession($users, $pdo)) {
            $rows = attachHighlightComments($pdo, $rows);
        } else {
            foreach ($rows as &$row) {
                $row['comments'] = [];
            }
            unset($row);
        }
        foreach ($rows as &$row) {
            $row['lat'] = (float)$row['lat'];
            $row['lng'] = (float)$row['lng'];
        }
        unset($row);
        $scheduledHighlights = $pdo->query(
            "SELECT linked.highlight_id, travel_days.day_status
             FROM (
                 SELECT day_date, highlight_id FROM travel_day_overnights
                 UNION
                 SELECT day_date, highlight_id FROM travel_day_activities
             ) linked
             INNER JOIN travel_days ON travel_days.day_date = linked.day_date"
        )->fetchAll();
        $visitedHighlightIds = [];
        $plannedHighlightIds = [];
        foreach ($scheduledHighlights as $scheduled) {
            if ($scheduled['day_status'] === 'report') {
                $visitedHighlightIds[$scheduled['highlight_id']] = true;
            } else {
                $plannedHighlightIds[$scheduled['highlight_id']] = true;
            }
        }
        foreach ($rows as &$row) {
            $row['visited'] = isset($visitedHighlightIds[$row['id']]);
        }
        unset($row);
        $reactionUserKey = currentReactionUserKey($users, $pdo);
        $reactionNames = $reactionUserKey === null ? [] : reactionDisplayNames($pdo, $users);
        $rows = attachReactions($pdo, $rows, 'highlight', 'id', $reactionUserKey, $reactionNames);
        $plannedVisible = $pdo->query(
            "SELECT setting_value FROM map_settings WHERE setting_key = 'highlights_planned_visible'"
        )->fetchColumn() === 'yes';
        $tipsVisible = $pdo->query(
            "SELECT setting_value FROM map_settings WHERE setting_key = 'highlights_tips_visible'"
        )->fetchColumn() === 'yes';
        if (!isAdminSession($users)) {
            $rows = array_values(array_filter($rows, function ($row) use (
                $visitedHighlightIds,
                $plannedHighlightIds,
                $plannedVisible,
                $tipsVisible
            ): bool {
                if (isset($visitedHighlightIds[$row['id']])) {
                    return true;
                }
                return isset($plannedHighlightIds[$row['id']]) ? $plannedVisible : $tipsVisible;
            }));
        }
        respond(200, [
            'highlights' => $rows,
            'firstSetup' => $firstSetup,
            'plannedVisibleToGuests' => $plannedVisible,
            'tipsVisibleToGuests' => $tipsVisible,
        ]);
    }

    if ($action === 'highlights-visibility-update' && $method === 'POST') {
        requireCsrfToken();
        requireEditorAuthentication($users);
        $input = requestData();
        $category = $input['category'] ?? null;
        $enabled = !empty($input['enabled']);
        $settingKeys = [
            'planned' => 'highlights_planned_visible',
            'tips' => 'highlights_tips_visible',
        ];
        if (!is_string($category) || !isset($settingKeys[$category])) {
            respond(400, ['error' => 'Onbekende highlight-categorie.']);
        }
        $pdo->prepare(
            'INSERT INTO map_settings (setting_key, setting_value) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)'
        )->execute([$settingKeys[$category], $enabled ? 'yes' : 'no']);
        respond(200, ['category' => $category, 'visible' => $enabled]);
    }

    if ($action === 'highlight-photo-upload' && $method === 'POST') {
        requireCsrfToken();
        $highlightId = $_POST['highlightId'] ?? '';
        $photoId = $_POST['photoId'] ?? '';
        if (
            !is_string($highlightId) || !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $highlightId) ||
            !is_string($photoId) || !preg_match('/^[a-f0-9]{32}$/', $photoId)
        ) {
            respond(400, ['error' => 'Ongeldige highlight of foto-ID.']);
        }
        $highlightExists = $pdo->prepare('SELECT 1 FROM highlights WHERE id = ?');
        $highlightExists->execute([$highlightId]);
        if (!$highlightExists->fetchColumn()) {
            respond(404, ['error' => 'Highlight niet gevonden.']);
        }
        $existingPhoto = $pdo->prepare('SELECT highlight_id FROM highlight_photos WHERE id = ?');
        $existingPhoto->execute([$photoId]);
        $existingHighlight = $existingPhoto->fetchColumn();
        if ($existingHighlight !== false) {
            if ($existingHighlight !== $highlightId) {
                respond(409, ['error' => 'Deze foto-ID is al in gebruik.']);
            }
            respond(200, ['uploaded' => true]);
        }
        $photoCount = $pdo->prepare('SELECT COUNT(*) FROM highlight_photos WHERE highlight_id = ?');
        $photoCount->execute([$highlightId]);
        if ((int)$photoCount->fetchColumn() >= 5) {
            respond(400, ['error' => 'Per highlight kun je maximaal 5 foto’s toevoegen.']);
        }
        $upload = $_FILES['photo'] ?? null;
        if (!is_array($upload) || ($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_string($upload['tmp_name'] ?? null) || !is_uploaded_file($upload['tmp_name'])) {
            respond(400, ['error' => 'Selecteer een geldige foto om te uploaden.']);
        }
        $imageData = file_get_contents($upload['tmp_name']);
        if (!is_string($imageData) || strlen($imageData) === 0 || strlen($imageData) > 2097152) {
            respond(413, ['error' => 'De foto is te groot. Gebruik een foto van maximaal 2 MB.']);
        }
        $imageInfo = getimagesizefromstring($imageData);
        $allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (
            $imageInfo === false || !in_array($imageInfo['mime'], $allowedMimeTypes, true) ||
            $imageInfo[0] > 12000 || $imageInfo[1] > 12000 || $imageInfo[0] * $imageInfo[1] > 50000000
        ) {
            respond(400, ['error' => 'Gebruik een geldige JPG-, PNG- of WebP-foto.']);
        }
        $thumbnailData = null;
        $thumbnailUpload = $_FILES['thumbnail'] ?? null;
        if (is_array($thumbnailUpload) && ($thumbnailUpload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            if (($thumbnailUpload['error'] ?? null) !== UPLOAD_ERR_OK || !is_string($thumbnailUpload['tmp_name'] ?? null) || !is_uploaded_file($thumbnailUpload['tmp_name'])) {
                respond(400, ['error' => 'De voorbeeldfoto kon niet worden verwerkt.']);
            }
            $thumbnailData = file_get_contents($thumbnailUpload['tmp_name']);
            $thumbnailInfo = is_string($thumbnailData) ? getimagesizefromstring($thumbnailData) : false;
            if (!is_string($thumbnailData) || strlen($thumbnailData) === 0 || strlen($thumbnailData) > 524288 || $thumbnailInfo === false || $thumbnailInfo['mime'] !== 'image/jpeg' || $thumbnailInfo[0] > 640 || $thumbnailInfo[1] > 640) {
                respond(400, ['error' => 'De voorbeeldfoto heeft een ongeldig formaat.']);
            }
        }
        $nextSortOrder = $pdo->prepare('SELECT COALESCE(MAX(sort_order), -1) + 1 FROM highlight_photos WHERE highlight_id = ?');
        $nextSortOrder->execute([$highlightId]);
        $savePhoto = $pdo->prepare(
            'INSERT INTO highlight_photos (id, highlight_id, mime_type, image_data, thumbnail_data, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
        );
        $savePhoto->bindValue(1, $photoId);
        $savePhoto->bindValue(2, $highlightId);
        $savePhoto->bindValue(3, $imageInfo['mime']);
        $savePhoto->bindValue(4, $imageData, PDO::PARAM_LOB);
        $savePhoto->bindValue(5, $thumbnailData, $thumbnailData === null ? PDO::PARAM_NULL : PDO::PARAM_LOB);
        $savePhoto->bindValue(6, (int)$nextSortOrder->fetchColumn(), PDO::PARAM_INT);
        $savePhoto->execute();
        respond(201, ['id' => $photoId]);
    }

    if ($action === 'highlight-photo-reorder' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $highlightId = $input['highlightId'] ?? '';
        $order = $input['order'] ?? null;
        if (!is_string($highlightId) || !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $highlightId)) {
            respond(400, ['error' => 'Ongeldige highlight-ID.']);
        }
        if (!is_array($order) || count($order) === 0) {
            respond(400, ['error' => 'Ongeldige foto-volgorde.']);
        }
        foreach ($order as $photoId) {
            if (!is_string($photoId) || !preg_match('/^[a-f0-9]{32}$/', $photoId)) {
                respond(400, ['error' => 'Ongeldige foto-volgorde.']);
            }
        }
        if (count($order) !== count(array_unique($order))) {
            respond(400, ['error' => 'Ongeldige foto-volgorde.']);
        }
        $existingIds = $pdo->prepare('SELECT id FROM highlight_photos WHERE highlight_id = ?');
        $existingIds->execute([$highlightId]);
        $existingIdList = $existingIds->fetchAll(PDO::FETCH_COLUMN);
        if (array_diff($existingIdList, $order) !== [] || array_diff($order, $existingIdList) !== []) {
            respond(400, ['error' => 'De opgegeven volgorde komt niet overeen met de foto’s van deze highlight.']);
        }
        $updateOrder = $pdo->prepare('UPDATE highlight_photos SET sort_order = ? WHERE id = ? AND highlight_id = ?');
        foreach ($order as $index => $photoId) {
            $updateOrder->execute([$index, $photoId, $highlightId]);
        }
        respond(200, ['saved' => true]);
    }

    if ($action === 'highlight-photo-delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $photoId = $input['id'] ?? '';
        if (!is_string($photoId) || !preg_match('/^[a-f0-9]{32}$/', $photoId)) {
            respond(400, ['error' => 'Ongeldige foto-ID.']);
        }
        $deletePhoto = $pdo->prepare('DELETE FROM highlight_photos WHERE id = ?');
        $deletePhoto->execute([$photoId]);
        if ($deletePhoto->rowCount() === 0) {
            respond(404, ['error' => 'Foto niet gevonden.']);
        }
        respond(200, ['deleted' => true]);
    }

    if ($action === 'highlight-photo' && $method === 'GET') {
        $photoId = $_GET['id'] ?? '';
        if (!is_string($photoId) || !preg_match('/^[a-f0-9]{32}$/', $photoId)) {
            respond(400, ['error' => 'Ongeldige foto-ID.']);
        }
        $thumbnailRequested = ($_GET['variant'] ?? '') === 'thumbnail';
        $findPhoto = $pdo->prepare('SELECT mime_type, image_data, thumbnail_data FROM highlight_photos WHERE id = ?');
        $findPhoto->execute([$photoId]);
        $photo = $findPhoto->fetch();
        if (!$photo) {
            respond(404, ['error' => 'Foto niet gevonden.']);
        }
        $useThumbnail = $thumbnailRequested && is_string($photo['thumbnail_data']) && $photo['thumbnail_data'] !== '';
        $imageData = $useThumbnail ? $photo['thumbnail_data'] : $photo['image_data'];
        header_remove('Content-Type');
        header('Content-Type: ' . ($useThumbnail ? 'image/jpeg' : $photo['mime_type']));
        header('Content-Length: ' . strlen($imageData));
        header('Content-Disposition: inline; filename="highlight-' . $photoId . '"');
        header('Cache-Control: private, max-age=3600');
        echo $imageData;
        exit;
    }

    if ($action === 'highlight-gpx-upload' && $method === 'POST') {
        requireCsrfToken();
        $highlightId = $_POST['highlightId'] ?? '';
        if (!is_string($highlightId) || !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $highlightId)) {
            respond(400, ['error' => 'Ongeldige highlight-ID.']);
        }
        $highlightColor = $pdo->prepare('SELECT color FROM highlights WHERE id = ?');
        $highlightColor->execute([$highlightId]);
        $color = $highlightColor->fetchColumn();
        if ($color === false) {
            respond(404, ['error' => 'Highlight niet gevonden.']);
        }
        if ($color !== '#e67e22') {
            respond(400, ['error' => 'Alleen highlights met categorie Route kunnen een GPX-track hebben.']);
        }
        $upload = $_FILES['gpx'] ?? null;
        if (!is_array($upload) || ($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_string($upload['tmp_name'] ?? null) || !is_uploaded_file($upload['tmp_name'])) {
            respond(400, ['error' => 'Selecteer een geldig GPX-bestand om te uploaden.']);
        }
        $gpxData = file_get_contents($upload['tmp_name']);
        if (!is_string($gpxData) || strlen($gpxData) === 0 || strlen($gpxData) > 5242880) {
            respond(413, ['error' => 'Het GPX-bestand is te groot. Gebruik een bestand van maximaal 5 MB.']);
        }
        $points = parseGpxTrackPoints($gpxData);
        if (count($points) < 2) {
            respond(400, ['error' => 'Dit bestand is geen geldig GPX-bestand met een route of track.']);
        }
        $stats = computeGpxRouteStats($points);
        $saveRoute = $pdo->prepare(
            'INSERT INTO highlight_routes (highlight_id, gpx_data, distance_km, elevation_gain_m)
             VALUES (:highlight_id, :gpx_data, :distance_km, :elevation_gain_m)
             ON DUPLICATE KEY UPDATE gpx_data = VALUES(gpx_data), distance_km = VALUES(distance_km),
                 elevation_gain_m = VALUES(elevation_gain_m)'
        );
        $saveRoute->execute([
            'highlight_id' => $highlightId,
            'gpx_data' => $gpxData,
            'distance_km' => $stats['distanceKm'],
            'elevation_gain_m' => $stats['elevationGainM'],
        ]);
        respond(200, ['uploaded' => true, 'distanceKm' => $stats['distanceKm'], 'elevationGainM' => $stats['elevationGainM']]);
    }

    if ($action === 'highlight-gpx-delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $highlightId = $input['highlightId'] ?? '';
        if (!is_string($highlightId) || !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $highlightId)) {
            respond(400, ['error' => 'Ongeldige highlight-ID.']);
        }
        $clearRoute = $pdo->prepare(
            'UPDATE highlight_routes SET gpx_data = NULL, distance_km = NULL, elevation_gain_m = NULL WHERE highlight_id = ?'
        );
        $clearRoute->execute([$highlightId]);
        respond(200, ['deleted' => true]);
    }

    if ($action === 'highlight-gpx' && $method === 'GET') {
        $highlightId = $_GET['id'] ?? '';
        if (!is_string($highlightId) || !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $highlightId)) {
            respond(400, ['error' => 'Ongeldige highlight-ID.']);
        }
        $findRoute = $pdo->prepare('SELECT gpx_data FROM highlight_routes WHERE highlight_id = ?');
        $findRoute->execute([$highlightId]);
        $gpxData = $findRoute->fetchColumn();
        if ($gpxData === false || $gpxData === null) {
            respond(404, ['error' => 'Geen GPX-track gevonden.']);
        }
        $disposition = (($_GET['download'] ?? '') === '1') ? 'attachment' : 'inline';
        header_remove('Content-Type');
        header('Content-Type: application/gpx+xml');
        header('Content-Length: ' . strlen($gpxData));
        header('Content-Disposition: ' . $disposition . '; filename="route-' . $highlightId . '.gpx"');
        header('Cache-Control: private, max-age=3600');
        echo $gpxData;
        exit;
    }

    if ($action === 'highlight-comment' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $highlightId = $input['highlightId'] ?? null;
        $contentValue = $input['content'] ?? null;
        if (
            !is_string($highlightId) ||
            !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $highlightId) ||
            !is_string($contentValue)
        ) {
            respond(400, ['error' => 'Ongeldige highlight-opmerking.']);
        }
        $content = trim($contentValue);
        if ($content === '' || mb_strlen($content) > 1000) {
            respond(400, ['error' => 'Een opmerking is verplicht en mag maximaal 1.000 tekens bevatten.']);
        }
        $highlightExists = $pdo->prepare('SELECT 1 FROM highlights WHERE id = ?');
        $highlightExists->execute([$highlightId]);
        if (!$highlightExists->fetchColumn()) {
            respond(404, ['error' => 'Deze highlight bestaat niet meer.']);
        }
        $id = bin2hex(random_bytes(16));
        $statement = $pdo->prepare(
            'INSERT INTO highlight_comments (id, highlight_id, author, content) VALUES (?, ?, ?, ?)'
        );
        $statement->execute([$id, $highlightId, $_SESSION['user'], $content]);
        respond(201, ['id' => $id]);
    }

    if ($action === 'highlight-comment-update' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        $contentValue = $input['content'] ?? null;
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id) || !is_string($contentValue)) {
            respond(400, ['error' => 'Ongeldige highlight-opmerking.']);
        }
        $content = trim($contentValue);
        if ($content === '' || mb_strlen($content) > 1000) {
            respond(400, ['error' => 'Een opmerking is verplicht en mag maximaal 1.000 tekens bevatten.']);
        }
        $owner = $pdo->prepare('SELECT author FROM highlight_comments WHERE id = ?');
        $owner->execute([$id]);
        $author = $owner->fetchColumn();
        if ($author === false) {
            respond(404, ['error' => 'Deze highlight-opmerking bestaat niet meer.']);
        }
        if ($author !== $_SESSION['user']) {
            respond(403, ['error' => 'Je kunt alleen je eigen opmerkingen bewerken.']);
        }
        $statement = $pdo->prepare('UPDATE highlight_comments SET content = ?, edited_at = CURRENT_TIMESTAMP WHERE id = ?');
        $statement->execute([$content, $id]);
        respond(200, ['updated' => true]);
    }

    if ($action === 'highlight-comment-delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/', $id)) {
            respond(400, ['error' => 'Ongeldige opmerking-ID.']);
        }
        $isAdmin = isAdminSession($users);
        if ($isAdmin) {
            $statement = $pdo->prepare('DELETE FROM highlight_comments WHERE id = ?');
            $statement->execute([$id]);
        } else {
            $statement = $pdo->prepare('DELETE FROM highlight_comments WHERE id = ? AND author = ?');
            $statement->execute([$id, $_SESSION['user']]);
        }
        if ($statement->rowCount() === 0) {
            respond($isAdmin ? 404 : 403, [
                'error' => $isAdmin
                    ? 'Deze highlight-opmerking bestaat niet meer.'
                    : 'Je kunt alleen je eigen opmerkingen verwijderen.',
            ]);
        }
        respond(200, ['deleted' => true]);
    }

    if ($action === 'save' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        $nameValue = $input['name'] ?? null;
        $addressValue = $input['address'] ?? '';
        $descriptionValue = $input['description'] ?? '';
        if (!is_string($nameValue) || !is_string($addressValue) || !is_string($descriptionValue)) {
            respond(400, ['error' => 'Naam, adres en omschrijving moeten tekst zijn.']);
        }
        $name = trim($nameValue);
        $address = trim($addressValue);
        $description = trim($descriptionValue);
        $color = $input['color'] ?? '';
        $lat = filter_var($input['lat'] ?? null, FILTER_VALIDATE_FLOAT);
        $lng = filter_var($input['lng'] ?? null, FILTER_VALIDATE_FLOAT);

        if (!is_string($id) || !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $id)) {
            respond(400, ['error' => 'Ongeldige highlight-ID.']);
        }
        if ($name === '' || mb_strlen($name) > 80 || mb_strlen($address) > 200 || strlen($description) > 30000) {
            respond(400, ['error' => 'Naam is verplicht (maximaal 80 tekens); adres maximaal 200 tekens; omschrijving is te lang.']);
        }
        $allowedColors = ['#e67e22', '#7256a5', '#bd694e', '#c9a227', '#3d8290'];
        if (!is_string($color) || !in_array(strtolower($color), $allowedColors, true)) {
            respond(400, ['error' => 'Kies een van de vijf beschikbare highlight-categorieën.']);
        }
        $color = strtolower($color);
        if ($lat === false || $lng === false || $lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
            respond(400, ['error' => 'Ongeldige kaartlocatie.']);
        }

        $existingHighlight = $pdo->prepare('SELECT description, description_en FROM highlights WHERE id = ?');
        $existingHighlight->execute([$id]);
        $existingHighlightRow = $existingHighlight->fetch();
        $descriptionEn = ($existingHighlightRow !== false && $existingHighlightRow['description'] === $description)
            ? $existingHighlightRow['description_en']
            : translateStoredHtmlToEnglish($description, $config);

        $statement = $pdo->prepare(
            'INSERT INTO highlights (id, name, address, description, description_en, created_by, color, lat, lng)
             VALUES (:id, :name, :address, :description, :description_en, :created_by, :color, :lat, :lng)
             ON DUPLICATE KEY UPDATE name = VALUES(name), address = VALUES(address), description = VALUES(description),
                 description_en = VALUES(description_en), color = VALUES(color), lat = VALUES(lat), lng = VALUES(lng)'
        );
        $statement->execute([
            'id' => $id,
            'name' => $name,
            'address' => $address,
            'description' => $description,
            'description_en' => $descriptionEn,
            'created_by' => $_SESSION['user'],
            'color' => $color,
            'lat' => $lat,
            'lng' => $lng,
        ]);

        if ($color === '#e67e22') {
            $routeStatus = $input['routeStatus'] ?? 'planned';
            if (!is_string($routeStatus) || !in_array($routeStatus, ['planned', 'completed'], true)) {
                $routeStatus = 'planned';
            }
            $externalUrlValue = $input['routeExternalUrl'] ?? '';
            $externalUrl = is_string($externalUrlValue) ? trim($externalUrlValue) : '';
            if ($externalUrl !== '') {
                if (
                    mb_strlen($externalUrl) > 500 ||
                    !preg_match('/^https?:\/\//i', $externalUrl) ||
                    filter_var($externalUrl, FILTER_VALIDATE_URL) === false
                ) {
                    respond(400, ['error' => 'Geef een geldige link (beginnend met http:// of https://) naar Strava of Komoot.']);
                }
            }
            $saveRoute = $pdo->prepare(
                'INSERT INTO highlight_routes (highlight_id, route_status, external_url)
                 VALUES (:highlight_id, :route_status, :external_url)
                 ON DUPLICATE KEY UPDATE route_status = VALUES(route_status), external_url = VALUES(external_url)'
            );
            $saveRoute->execute([
                'highlight_id' => $id,
                'route_status' => $routeStatus,
                'external_url' => $externalUrl !== '' ? $externalUrl : null,
            ]);
        } else {
            $deleteRoute = $pdo->prepare('DELETE FROM highlight_routes WHERE highlight_id = ?');
            $deleteRoute->execute([$id]);
        }
        respond(200, ['saved' => true]);
    }

    if ($action === 'delete' && $method === 'POST') {
        requireCsrfToken();
        $input = requestData();
        $id = $input['id'] ?? '';
        if (!is_string($id) || !preg_match('/^[A-Za-z0-9_-]{1,80}$/', $id)) {
            respond(400, ['error' => 'Ongeldige highlight-ID.']);
        }
        $statement = $pdo->prepare('DELETE FROM highlights WHERE id = ?');
        $statement->execute([$id]);
        $clearReactions = $pdo->prepare(
            'DELETE FROM reaction_votes WHERE entity_type = \'highlight\' AND entity_key = ?'
        );
        $clearReactions->execute([$id]);
        respond(200, ['deleted' => true]);
    }

    respond(404, ['error' => 'Onbekende actie.']);
} catch (Throwable $error) {
    error_log('Armenië kaart API: ' . $error->getMessage());
    respond(500, ['error' => 'Serverfout. Controleer de PHP-foutlog in SiteGround.']);
}
