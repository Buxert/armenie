      const LANG_STORAGE_KEY = "lang";
      const SUPPORTED_LANGS = ["nl", "en"];
      // /en en /nl worden door .htaccess intern herschreven naar index.html (geen 301), dus de
      // browser-URL-balk (en window.location) blijft gewoon "/en"/"/nl" tonen — vandaar dat de
      // taal uit het pad gelezen wordt, niet (alleen) uit een querystring die de browser nooit ziet.
      const pathLangSegment = window.location.pathname.split("/").filter(Boolean)[0] || "";
      const queryLang = new URLSearchParams(window.location.search).get("lang");
      const urlLang = SUPPORTED_LANGS.includes(queryLang)
        ? queryLang
        : SUPPORTED_LANGS.includes(pathLangSegment)
          ? pathLangSegment
          : null;
      let currentLang = urlLang
        ? urlLang
        : SUPPORTED_LANGS.includes(localStorage.getItem(LANG_STORAGE_KEY))
          ? localStorage.getItem(LANG_STORAGE_KEY)
          : "nl";
      if (urlLang) {
        localStorage.setItem(LANG_STORAGE_KEY, urlLang);
      }
      let currentLoginForm = "login";

      const EN_STRINGS = {
        "Armenië — reiskaart": "Armenia — travel map",
        "Zonsopgang boven de Armeense hooglanden met de berg Ararat en een wandelpad door de heuvels":
          "Sunrise over the Armenian highlands with Mount Ararat and a hiking trail through the hills",
        "Armenië · Kaukasus": "Armenia · Caucasus",
        "in Armenië": "in Armenia",
        "Taal wijzigen": "Change language",
        "Inloggen": "Log in",
        "Registreren": "Register",
        "Beheerdersomgeving": "Admin area",
        "Statistieken": "Statistics",
        "Uitloggen": "Log out",
        "Inlogvenster sluiten": "Close login dialog",
        "Gebruikersnaam of e-mailadres": "Username or email address",
        "Wachtwoord": "Password",
        "Wachtwoord vergeten?": "Forgot password?",
        "Nog geen account? Maak er een aan": "No account yet? Create one",
        "Maak een account aan om op verslagen, highlights en foto’s te reageren.":
          "Create an account to comment on journal entries, highlights and photos.",
        "Naam": "Name",
        "E-mailadres": "Email address",
        "Account aanmaken": "Create account",
        "Terug naar inloggen": "Back to login",
        "Vul het e-mailadres van je account in. Als het bekend is, sturen we een resetlink.":
          "Enter the email address for your account. If we recognize it, we'll send a reset link.",
        "Verstuur resetlink": "Send reset link",
        "Kies een nieuw wachtwoord van minimaal 12 tekens.": "Choose a new password of at least 12 characters.",
        "Nieuw wachtwoord": "New password",
        "Herhaal wachtwoord": "Repeat password",
        "Wachtwoord opslaan": "Save password",
        "Je bent uitgenodigd om Joeri en Benoit te volgen op lavashlacers.nl. Kies een wachtwoord om je account te activeren.":
          "You've been invited to follow Joeri and Benoit on lavashlacers.nl. Choose a password to activate your account.",
        "Account activeren": "Activate account",
        "Beheerdersomgeving sluiten": "Close admin area",
        "Zichtbaarheid highlights": "Highlight visibility",
        "Bezochte highlights (met een dagverslag) zijn altijd zichtbaar voor iedereen. Voor de andere twee categorieën kun je dat hieronder apart instellen — voor Joeri en Benoit blijft altijd alles zichtbaar.":
          "Visited highlights (with a journal entry) are always visible to everyone. For the other two categories you can set that separately below — for Joeri and Benoit, everything always stays visible.",
        "Geplande highlights zichtbaar voor iedereen": "Planned highlights visible to everyone",
        "Highlights die aan een nog niet afgeronde reisdag gekoppeld zijn (planning).":
          "Highlights linked to a trip day that hasn't been completed yet (planning).",
        "Tips zichtbaar voor iedereen": "Tips visible to everyone",
        "Highlights die aan geen enkele reisdag gekoppeld zijn.": "Highlights not linked to any trip day.",
        "Reisplanning": "Trip planning",
        "Planning zichtbaar voor iedereen": "Planning visible to everyone",
        "Staat dit uit, dan is het planningsblok (dagen die nog geen dagverslag hebben) alleen zichtbaar voor Joeri en Benoit.":
          "When this is off, the planning section (days without a journal entry yet) is only visible to Joeri and Benoit.",
        "Beheerders": "Admins",
        "Gastaccounts": "Guest accounts",
        "Openstaande uitnodigingen": "Pending invitations",
        "Nieuwe gast uitnodigen": "Invite a new guest",
        "Uitnodiging versturen": "Send invitation",
        "Statistieken sluiten": "Close statistics",
        "Apparaten": "Devices",
        "Landen": "Countries",
        "Meest bekeken pagina's": "Most viewed pages",
        "Recente bezoeken": "Recent visits",
        "Datum": "Date",
        "Soort": "Type",
        "IP-adres": "IP address",
        "Apparaat": "Device",
        "Land": "Country",
        "Plaats": "City",
        "Paginaweergaven": "Page views",
        "Sessieduur": "Session duration",
        "4 tot en met 14 december 2026: Joeri & Bux gaan 11 dagen (10 nachten) los in Armenië!":
          "December 4–14, 2026: Joeri & Bux spend 11 days (10 nights) exploring Armenia!",
        "We vliegen op 4 december vanuit Eindhoven naar Yerevan, en keren op 14 december weer huiswaarts. Hoogtepunt onderweg: op 10 december schuiven we aan bij Ararat Armenia – NEC. Op deze site houden we alles bij: de dag-voor-dag planning, onze dagverslagen zodra we onderweg zijn, een interactieve kaart vol highlights (bezienswaardigheden, overnachtingen, eten & drinken en trail routes), plus foto's en video's van het avontuur.":
          "We fly from Eindhoven to Yerevan on December 4, and head home again on December 14. Highlight along the way: on December 10 we'll be at Ararat Armenia – NEC. On this site we keep track of everything: the day-by-day planning, our journal entries once we're on the road, an interactive map full of highlights (sights, places to stay, food & drink and trail routes), plus photos and videos of the adventure.",
        "Dagverslagen": "Journal",
        "Kaartweergave": "Map view",
        "Filters verbergen": "Hide filters",
        "Filters tonen": "Show filters",
        "Kaart van Armenië met verschillende kaartlagen": "Map of Armenia with different map layers",
        "ARMENIË": "ARMENIA",
        "Ctrl + scroll om in te zoomen": "Ctrl + scroll to zoom",
        "Kaartlagen": "Map layers",
        "Kaart": "Map",
        "Satelliet": "Satellite",
        "Terrein": "Terrain",
        "Hoogtemeters": "Elevation",
        "SATELLIET": "SATELLITE",
        "TERREIN": "TERRAIN",
        "HOOGTEMETERS": "ELEVATION",
        "Laad de reisplanning…": "Loading the trip planning…",
        "Kies een reisdag": "Choose a trip day",
        "Armenië · December 2026": "Armenia · December 2026",
        "Jouw plekken": "Your places",
        "Bewaar plekken die jullie onderweg willen ontdekken.": "Save places you want to discover along the way.",
        "Verbinden met de gedeelde kaart…": "Connecting to the shared map…",
        "Highlight toevoegen": "Add highlight",
        "Klik op de kaart waar je een highlight wilt zetten.": "Click on the map where you want to place a highlight.",
        "Nieuwe highlight": "New highlight",
        "Categorie": "Category",
        "Overnachting": "Overnight stay",
        "Bezienswaardigheid": "Sight",
        "Eten & drinken": "Food & drink",
        "Natuur": "Nature",
        "Locatie bepalen via": "Determine location via",
        "GPX uploaden": "Upload GPX",
        "Zoeken / handmatig plaatsen": "Search / place manually",
        "GPX-track": "GPX track",
        "Exporteer de route of activiteit als GPX-bestand (max. 5 MB). De locatie van de highlight wordt automatisch overgenomen van de start van de track.":
          "Export the route or activity as a GPX file (max. 5 MB). The highlight's location is automatically taken from the start of the track.",
        "GPX-track verwijderen": "Remove GPX track",
        "Zoek een plek op de kaart": "Search for a place on the map",
        "Bijv. Yerevan of Lake Sevan": "E.g. Yerevan or Lake Sevan",
        "Zoek": "Search",
        "Zoek een plek in Armenië of kies de locatie op de kaart.": "Search for a place in Armenia or choose the location on the map.",
        "Zoekgegevens © ": "Search data © ",
        "OpenStreetMap-bijdragers": "OpenStreetMap contributors",
        "Locatie op kaart kiezen": "Choose location on map",
        "Adres": "Address",
        "Straat, plaats of andere locatie": "Street, city or other location",
        "Algemene informatie": "General information",
        "Algemene informatie over deze plek": "General information about this place",
        "Foto’s": "Photos",
        "Maximaal 5 foto’s per highlight.": "Maximum 5 photos per highlight.",
        "Status van de route": "Route status",
        "Gepland": "Planned",
        "Voltooid": "Completed",
        "Link naar Strava of Komoot": "Link to Strava or Komoot",
        "Highlight verwijderen": "Delete highlight",
        "Bewaren": "Save",
        "Annuleren": "Cancel",
        "Kaartfilters": "Map filters",
        "Alle kaartfilters": "All map filters",
        "Alles aan": "All on",
        "Alles uit": "All off",
        "Route": "Route",
        "Bezocht": "Visited",
        "Niet bezocht": "Not visited",
        "Jouw highlights": "Your highlights",
        "Zoek in je highlights": "Search your highlights",
        "Zoek in je highlights…": "Search your highlights…",
        "Er staan nog geen plekken op je lijst.": "You don't have any places on your list yet.",
        "Handige links": "Useful links",
        "Nog geen handige links toegevoegd.": "No useful links added yet.",
        "Naam van de link": "Link name",
        "Bijv. Weersverwachting": "E.g. Weather forecast",
        "Website": "Website",
        "https://voorbeeld.nl": "https://example.com",
        "Link toevoegen": "Add link",
        "Highlights worden gedeeld via de SiteGround-database. Kaartgegevens © OpenStreetMap-bijdragers.":
          "Highlights are shared via the SiteGround database. Map data © OpenStreetMap contributors.",

        "Foto sluiten": "Close photo",
        "Vorige foto": "Previous photo",
        "Volgende foto": "Next photo",
        "Hoogte laden...": "Loading elevation...",
        "Hoogte-aanvraag mislukt ({status})": "Elevation request failed ({status})",
        "Geen hoogte beschikbaar": "No elevation available",
        "Hoogte niet beschikbaar": "Elevation not available",
        "Foto op volledig formaat": "Photo at full size",
        "Foto bij de daginformatie": "Photo for this day's info",
        "Bekijk foto op volledig formaat: {alt}": "View photo at full size: {alt}",
        "Serverfout ({status})": "Server error ({status})",

        "Weer bij overnachtingsplek": "Weather at the overnight stay",
        "De opgeslagen overnachtingsplek is niet beschikbaar.": "The saved overnight location is unavailable.",
        "Voor deze overnachtingsplek zijn geen kaartcoördinaten beschikbaar.": "No map coordinates are available for this overnight location.",
        "De weersverwachting is niet beschikbaar: {error}": "The weather forecast is unavailable: {error}",
        "Weersverwachting laden…": "Loading weather forecast…",
        "Voor deze datum is nog geen verwachting beschikbaar; Open-Meteo voorspelt maximaal 16 dagen vooruit.":
          "No forecast is available yet for this date; Open-Meteo predicts up to 16 days ahead.",
        "Voor deze datum is geen weersverwachting beschikbaar.": "No weather forecast is available for this date.",
        "Dagverwachting": "Day forecast",
        "Voor deze dag zijn nog geen temperaturen gepubliceerd.": "No temperatures have been published yet for this day.",
        "Open-Meteo is tijdelijk niet bereikbaar; dit is de laatst opgehaalde verwachting.":
          "Open-Meteo is temporarily unreachable; this is the last forecast that was fetched.",
        "De weersverwachting heeft een ongeldig formaat.": "The weather forecast has an invalid format.",
        "Onbewolkt": "Clear",
        "Overwegend zonnig": "Mostly sunny",
        "Half bewolkt": "Partly cloudy",
        "Bewolkt": "Cloudy",
        "Mist": "Fog",
        "Rijpende mist": "Freezing fog",
        "Lichte motregen": "Light drizzle",
        "Motregen": "Drizzle",
        "Dichte motregen": "Dense drizzle",
        "Lichte ijzelmotregen": "Light freezing drizzle",
        "Dichte ijzelmotregen": "Dense freezing drizzle",
        "Lichte regen": "Light rain",
        "Regen": "Rain",
        "Zware regen": "Heavy rain",
        "Lichte ijzelregen": "Light freezing rain",
        "Zware ijzelregen": "Heavy freezing rain",
        "Lichte sneeuw": "Light snow",
        "Sneeuw": "Snow",
        "Zware sneeuw": "Heavy snow",
        "Sneeuwkorrels": "Snow grains",
        "Lichte regenbuien": "Light rain showers",
        "Regenbuien": "Rain showers",
        "Zware regenbuien": "Heavy rain showers",
        "Lichte sneeuwbuien": "Light snow showers",
        "Zware sneeuwbuien": "Heavy snow showers",
        "Onweer": "Thunderstorm",
        "Onweer met lichte hagel": "Thunderstorm with light hail",
        "Onweer met zware hagel": "Thunderstorm with heavy hail",
        "Weersituatie onbekend": "Weather condition unknown",
        "Minimum": "Minimum",
        "Maximum": "Maximum",

        "Bewerk opmerking": "Edit comment",
        "Verwijder opmerking": "Delete comment",
        "Opslaan": "Save",
        "bewerkt ": "edited ",
        "{emoji}, {count} reacties": "{emoji}, {count} reactions",
        ", jouw reactie": ", your reaction",
        ", log in om te reageren": ", log in to react",
        "Reageerden: {users}": "Reacted: {users}",
        "Log in om te reageren.": "Log in to react.",
        "Weet je zeker dat je deze opmerking wilt verwijderen?": "Are you sure you want to delete this comment?",
        "Opmerking verwijderd.": "Comment deleted.",
        "Opmerking aangepast.": "Comment updated.",
        "De reacties hebben een ongeldig formaat.": "The reactions have an invalid format.",

        "Bewerk {name}": "Edit {name}",
        "Weet je zeker dat je deze handige link wilt verwijderen?": "Are you sure you want to delete this useful link?",
        "Titel": "Title",
        "Bewerken annuleren": "Cancel editing",
        "Verwijder link": "Delete link",
        "De handige links hebben een ongeldig formaat.": "The useful links have an invalid format.",

        " (jij)": " (you)",
        "Geen e-mailadres ingesteld": "No email address set",
        "Aangemaakt op {date} · {reactions} reacties, {comments} opmerkingen":
          "Created on {date} · {reactions} reactions, {comments} comments",
        "Bewerken": "Edit",
        "Verwijderen": "Delete",
        "Nog geen gastaccounts.": "No guest accounts yet.",
        "Typ {name} om het verwijderen te bevestigen.": "Type {name} to confirm deletion.",
        "Definitief verwijderen": "Delete permanently",
        "Verloopt op {date}": "Expires on {date}",
        "Opnieuw versturen": "Resend",
        "Intrekken": "Withdraw",
        "Geen openstaande uitnodigingen.": "No pending invitations.",
        "Bezoeken": "Visits",
        "Unieke bezoekers": "Unique visitors",
        "Nieuwe bezoeken": "New visits",
        "Terugkerende bezoeken": "Returning visits",
        "Gem. sessieduur": "Avg. session duration",
        "Nog geen apparaatgegevens.": "No device data yet.",
        "Nog geen landgegevens.": "No country data yet.",
        "Nog geen paginagegevens.": "No page data yet.",
        "Nog geen bezoeken geregistreerd.": "No visits recorded yet.",
        "Onbekend": "Unknown",
        "Terugkerend": "Returning",
        "Nieuw": "New",
        "Deze uitnodiging intrekken?": "Withdraw this invitation?",
        "Uitnodiging verstuurd.": "Invitation sent.",

        "Inloggen is niet beschikbaar zolang de database niet bereikbaar is.":
          "Logging in isn't available while the database is unreachable.",
        "Registreren is niet beschikbaar zolang de database niet bereikbaar is.":
          "Registering isn't available while the database is unreachable.",
        "Ingelogd als {user}.": "Logged in as {user}.",
        "Openbare reisplanning met geplande en bezochte highlights.": "Public trip planning with planned and visited highlights.",
        "Account aanmaken": "Create account",
        "Wachtwoord vergeten": "Forgot password",
        "De wachtwoorden zijn niet hetzelfde.": "The passwords don't match.",
        "Het wachtwoord mag maximaal 72 bytes bevatten.": "The password may contain at most 72 bytes.",
        "Account geactiveerd. Je kunt nu reageren op de reis, highlights en foto’s.":
          "Account activated. You can now comment on the trip, highlights and photos.",
        "Verbonden met de gedeelde kaart.": "Connected to the shared map.",
        "Ingelogd. Je kunt nu reageren op de reis, highlights en foto’s.":
          "Logged in. You can now comment on the trip, highlights and photos.",
        "Account aangemaakt. Je kunt nu reageren op de reis, highlights en foto’s.":
          "Account created. You can now comment on the trip, highlights and photos.",
        "Uitloggen is mislukt: {error}": "Logout failed: {error}",
        "Uitgelogd. Je ziet alleen highlights die aan een reisdag zijn gekoppeld.":
          "Logged out. You'll only see highlights linked to a trip day.",
        "De openbare reisplanning kon niet worden ververst: {error}": "The public trip planning could not be refreshed: {error}",
        "Wachtwoord gewijzigd. Je kunt nu inloggen met je nieuwe wachtwoord.":
          "Password changed. You can now log in with your new password.",

        "Log in om wijzigingen aan te brengen.": "Log in to make changes.",
        "Wijzigingen opslaan…": "Saving changes…",
        "Gedeelde kaart is bijgewerkt.": "Shared map has been updated.",
        "Gedeelde gegevens verversen mislukt. Controleer je verbinding.": "Failed to refresh shared data. Check your connection.",
        "Database niet bereikbaar; je ziet alleen highlights op dit apparaat.":
          "Database unreachable; you'll only see highlights on this device.",
        "Categorie:": "Category:",
        "Toegevoegd door:": "Added by:",
        "Adres:": "Address:",
        "Afstand:": "Distance:",
        "Status:": "Status:",
        "{elevation} m stijging": "{elevation} m elevation gain",
        "Bekijk op Strava ↗": "View on Strava ↗",
        "GPX-track downloaden ↓": "Download GPX track ↓",
        "Foto’s bij {name}": "Photos at {name}",
        "Foto {n} bij {name}": "Photo {n} at {name}",
        "Opmerkingen": "Comments",
        "Nog geen opmerkingen.": "No comments yet.",
        "Opmerking over {title}": "Comment about {title}",
        "Voeg een opmerking toe…": "Add a comment…",
        "Opmerking plaatsen": "Post comment",
        "Deze highlight bestaat niet meer.": "This highlight no longer exists.",
        "De highlight kon niet op de kaart worden geopend.": "The highlight could not be opened on the map.",
        "Kon geen locatie uit de GPX-track halen; kies de locatie handmatig.":
          "Could not get a location from the GPX track; choose the location manually.",
        "Locatie overgenomen van de start van de GPX-track. Bewaar de highlight om de locatie bij te werken.":
          "Location taken from the start of the GPX track. Save the highlight to update the location.",
        "Locatie overgenomen van de start van de GPX-track. Bewaar de highlight om deze plek op de kaart toe te voegen.":
          "Location taken from the start of the GPX track. Save the highlight to add this place to the map.",
        "Kon de GPX-track niet lezen; kies de locatie handmatig.": "Could not read the GPX track; choose the location manually.",
        "Bestaande highlightfoto {n}": "Existing highlight photo {n}",
        "Nieuwe foto {n}": "New photo {n}",
        "Versleep highlightfoto {n} om de volgorde te wijzigen": "Drag highlight photo {n} to reorder",
        "Verwijder highlightfoto {n}": "Delete highlight photo {n}",
        "Per highlight kun je maximaal 5 foto’s toevoegen.": "You can add a maximum of 5 photos per highlight.",
        "Wil je deze highlightfoto definitief verwijderen?": "Do you want to permanently delete this highlight photo?",
        "Foto verwijderd.": "Photo deleted.",
        "Volledig scherm": "Full screen",
        "Volledig scherm verlaten": "Exit full screen",
        "Mijn locatie tonen": "Show my location",
        "Mijn locatie verbergen": "Hide my location",
        "Je locatie wordt bepaald…": "Determining your location…",
        "Locatietoegang geweigerd. Sta locatietoegang toe in je browser- of telefooninstellingen.": "Location access denied. Allow location access in your browser or phone settings.",
        "Het ophalen van je locatie duurde te lang. Probeer het opnieuw.": "Getting your location took too long. Please try again.",
        "Je locatie kon niet worden bepaald.": "Your location could not be determined.",
        "Locatiebepaling wordt niet ondersteund door deze browser.": "Location detection is not supported by this browser.",
        "Geen highlights binnen deze filters.": "No highlights match these filters.",
        "Geen highlights gevonden voor deze zoekopdracht.": "No highlights found for this search.",
        "Toegevoegd door {name}": "Added by {name}",
        "Klik op de kaart om de highlightlocatie te kiezen.": "Click on the map to choose the highlight location.",
        "Locatie op kaart aanpassen": "Adjust location on map",
        "Of kies locatie op kaart": "Or choose location on map",
        "Vul minstens twee tekens in om een plek te zoeken.": "Enter at least two characters to search for a place.",
        "Wacht even voordat je opnieuw zoekt.": "Please wait a moment before searching again.",
        "Locaties zoeken…": "Searching locations…",
        "Locatie zoeken is mislukt ({status}).": "Location search failed ({status}).",
        "Locaties zoeken is tijdelijk niet beschikbaar. Probeer het later opnieuw.":
          "Searching locations is temporarily unavailable. Please try again later.",
        "Geen plekken gevonden in Armenië. Probeer een andere zoekterm.": "No places found in Armenia. Try a different search term.",
        "Kies een resultaat om de kaart naar die plek te verplaatsen.": "Choose a result to move the map to that place.",
        "Druk op Zoek om plekken in Armenië te vinden.": "Press Search to find places in Armenia.",
        "Locatie gekozen. Bewaar de highlight om de locatie bij te werken.": "Location chosen. Save the highlight to update the location.",
        "Locatie gekozen. Bewaar de highlight om deze plek op de kaart toe te voegen.":
          "Location chosen. Save the highlight to add this place to the map.",
        "Highlight bewerken": "Edit highlight",
        "Weet je zeker dat je highlight “{name}” wilt verwijderen? Dit kan niet ongedaan worden gemaakt.":
          "Are you sure you want to delete the highlight “{name}”? This cannot be undone.",
        "Toon {name} op de kaart": "Show {name} on the map",
        "Zoek een plek of kies de locatie op de kaart voordat je de highlight bewaart.":
          "Search for a place or choose the location on the map before saving the highlight.",
        "Er bestaat al een highlight met de naam “{name}”. Wil je toch een nieuwe, aparte highlight met deze naam toevoegen?":
          "A highlight with the name “{name}” already exists. Do you still want to add a new, separate highlight with this name?",
        "De highlight kon niet worden opgeslagen. Controleer de verbindingsmelding.":
          "The highlight could not be saved. Check the connection status message.",
        "Highlight en foto’s zijn bewaard.": "Highlight and photos have been saved.",
        "Highlight verwijderd.": "Highlight deleted.",
        "Bewerk": "Edit",
        "Klik voor routegegevens": "Click for route details",

        "Foto invoegen": "Insert photo",
        "Kies een foto om in de tekst in te voegen": "Choose a photo to insert into the text",
        "Foto ingevoegd. Bewaar de dag om de foto en tekst op te slaan.": "Photo inserted. Save the day to store the photo and text.",
        "Koppel aan highlight": "Link to highlight",
        "Selecteer eerst tekst om aan een highlight te koppelen.": "Select text first to link it to a highlight.",
        "Tekst gekoppeld aan highlight “{name}”.": "Text linked to highlight “{name}”.",
        "De reisplanning heeft een ongeldig formaat.": "The trip planning has an invalid format.",
        "De planning wordt gedeeld tussen Joeri en Benoit.": "The planning is shared between Joeri and Benoit.",
        "Dag {n}, {date}": "Day {n}, {date}",
        "Dag {n}": "Day {n}",
        "Titel van deze dag (optioneel)": "Title for this day (optional)",
        "Titel van deze dag": "Title for this day",
        "Geschreven door ": "Written by ",
        "Geschreven door {name}": "Written by {name}",
        "✎ Bewerken": "✎ Edit",
        "Wijzigingen aan deze dag bewaren": "Save changes to this day",
        "Deze dag bewerken": "Edit this day",
        "Dagverslag": "Journal entry",
        "Planning voor deze dag": "Plan for this day",
        "Wat willen we deze dag doen?": "What do we want to do this day?",
        "Dagverslag van deze dag": "Journal entry for this day",
        "Hoe was de dag? Wat willen we onthouden?": "How was the day? What do we want to remember?",
        "YouTube-video's (optioneel)": "YouTube videos (optional)",
        "Video verwijderen": "Remove video",
        "+ Video toevoegen": "+ Add video",
        "Video {n} bij {date}": "Video {n} on {date}",
        "Foto {n} bij {date}": "Photo {n} on {date}",
        "Sleep om de volgorde te wijzigen": "Drag to reorder",
        "Versleep foto {n} bij {date} om de volgorde te wijzigen": "Drag photo {n} on {date} to reorder",
        "Verwijder foto {n} bij {date}": "Delete photo {n} on {date}",
        "Foto verwijderen": "Delete photo",
        "Heenvlucht Eindhoven → Yerevan": "Outbound flight Eindhoven → Yerevan",
        "Vluchtinformatie Eindhoven naar Yerevan": "Flight info Eindhoven to Yerevan",
        "Terugvlucht Yerevan → Eindhoven": "Return flight Yerevan → Eindhoven",
        "Vluchtinformatie Yerevan naar Eindhoven": "Flight info Yerevan to Eindhoven",
        "Overnachtingsplek": "Overnight stay",
        "Geen overnachting gekozen": "No overnight stay chosen",
        "Gereed": "Done",
        "Overnachtingsplek bewerken afronden": "Finish editing overnight stay",
        "Overnachtingsplek bewerken": "Edit overnight stay",
        "Overnachtingsplek opgeslagen.": "Overnight stay saved.",
        "Overnachtingsplek verwijderd.": "Overnight stay removed.",
        "Activiteiten en bezienswaardigheden": "Activities and sights",
        "Selecteer activiteiten en bezienswaardigheden": "Select activities and sights",
        "{count} geselecteerd: {names}": "{count} selected: {names}",
        "Geen activiteiten geselecteerd": "No activities selected",
        "Voeg eerst highlights toe": "Add highlights first",
        "Geen foto geselecteerd.": "No photo selected.",
        "Foto wordt geüpload…": "Photo is being uploaded…",
        "Foto's worden geüpload…": "Photos are being uploaded…",
        "Foto {n} van {total} wordt verwerkt ({filename})…": "Processing photo {n} of {total} ({filename})…",
        "Foto toegevoegd.": "Photo added.",
        "Foto's toegevoegd.": "Photos added.",
        "Foto’s worden direct na selecteren geüpload en verkleind.": "Photos are uploaded and resized immediately after selecting them.",
        "Terug naar planning": "Back to planning",
        "Zet om naar dagverslag": "Convert to journal entry",
        "Opmerkingen over deze dag": "Comments about this day",
        "Opmerking toevoegen": "Add a comment",
        "Reageer op de planning of het dagverslag…": "Reply to the plan or journal entry…",
        "{filename}: kies een JPG-, PNG- of WebP-foto.": "{filename}: choose a JPG, PNG or WebP photo.",
        "{filename}: het originele bestand is groter dan 20 MB.": "{filename}: the original file is larger than 20 MB.",
        "Foto’s verkleinen wordt niet ondersteund in deze browser.": "Resizing photos isn't supported in this browser.",
        "{filename}: de kleinere voorbeeldfoto kon niet worden gemaakt.": "{filename}: the smaller preview photo could not be created.",
        "{filename}: kies een kleinere foto.": "{filename}: choose a smaller photo.",
        "Wil je deze foto definitief verwijderen?": "Do you want to permanently delete this photo?",
        "De foto hoort niet bij deze reisdag.": "This photo doesn't belong to this trip day.",
        "Vul geldige tekst in voor planning en reisverslag.": "Enter valid text for the plan and journal entry.",
        "Planning, dagverslag en foto’s zijn bewaard.": "Plan, journal entry and photos have been saved.",
        "Dag wordt bewaard…": "Saving day…",
        "Dag omgezet naar dagverslag.": "Day converted to journal entry.",
        "Dag teruggezet naar planning.": "Day reverted to planning.",
        "Opmerking geplaatst.": "Comment posted."
      };

      function t(text, vars) {
        let translated = currentLang === "en" && Object.prototype.hasOwnProperty.call(EN_STRINGS, text)
          ? EN_STRINGS[text]
          : text;
        if (vars) {
          Object.keys(vars).forEach((key) => {
            translated = translated.replace(new RegExp(`\\{${key}\\}`, "g"), String(vars[key]));
          });
        }
        return translated;
      }

      function getLang() {
        return currentLang;
      }

      function dateLocale() {
        return currentLang === "en" ? "en-GB" : "nl-NL";
      }

      function applyStaticTranslations(root = document) {
        root.querySelectorAll("[data-i18n]").forEach((element) => {
          element.textContent = t(element.getAttribute("data-i18n"));
        });
        root.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
          element.setAttribute("placeholder", t(element.getAttribute("data-i18n-placeholder")));
        });
        root.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
          element.setAttribute("aria-label", t(element.getAttribute("data-i18n-aria-label")));
        });
        root.querySelectorAll("[data-i18n-title]").forEach((element) => {
          element.setAttribute("title", t(element.getAttribute("data-i18n-title")));
        });
        document.documentElement.lang = currentLang;
      }

      function updateLangSwitcherUI() {
        const toggle = document.getElementById("lang-switcher-toggle");
        if (!toggle) return;
        toggle.querySelector(".lang-flag").textContent = currentLang === "en" ? "🇬🇧" : "🇳🇱";
        document.querySelectorAll(".lang-option").forEach((option) => {
          option.classList.toggle("active", option.dataset.lang === currentLang);
        });
      }

      function setLang(lang) {
        if (!SUPPORTED_LANGS.includes(lang) || lang === currentLang) {
          const options = document.getElementById("lang-switcher-options");
          if (options) {
            options.hidden = true;
            document.getElementById("lang-switcher-toggle")?.setAttribute("aria-expanded", "false");
          }
          return;
        }
        currentLang = lang;
        localStorage.setItem(LANG_STORAGE_KEY, lang);
        const newPath = lang === "en" ? "/en" : "/";
        if (window.location.pathname !== newPath) {
          const params = new URLSearchParams(window.location.search);
          params.delete("lang");
          const search = params.toString();
          window.history.replaceState(null, "", `${newPath}${search ? `?${search}` : ""}${window.location.hash}`);
        }
        applyStaticTranslations();
        updateLangSwitcherUI();
        const options = document.getElementById("lang-switcher-options");
        if (options) {
          options.hidden = true;
          document.getElementById("lang-switcher-toggle")?.setAttribute("aria-expanded", "false");
        }
        document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
      }

      document.addEventListener("DOMContentLoaded", () => {
        applyStaticTranslations();
        updateLangSwitcherUI();
        const toggle = document.getElementById("lang-switcher-toggle");
        const options = document.getElementById("lang-switcher-options");
        if (toggle && options) {
          toggle.addEventListener("click", () => {
            const open = options.hidden;
            options.hidden = !open;
            toggle.setAttribute("aria-expanded", String(open));
          });
          document.addEventListener("click", (event) => {
            if (!event.target.closest("#lang-switcher")) {
              options.hidden = true;
              toggle.setAttribute("aria-expanded", "false");
            }
          });
          options.querySelectorAll("[data-lang]").forEach((button) => {
            button.addEventListener("click", () => setLang(button.dataset.lang));
          });
        }
      });
