      const DEFAULT_PIN_COLOR = "#bd694e";
      const REACTION_EMOJIS = ["👍", "❤️", "😂", "😮", "🙌"];
      const HIGHLIGHT_CATEGORIES = [
        { color: "#e67e22", label: "Route" },
        { color: "#7256a5", label: "Overnachting" },
        { color: "#bd694e", label: "Bezienswaardigheid" },
        { color: "#c9a227", label: "Eten & drinken" },
        { color: "#3d8290", label: "Natuur" }
      ];
      const map = L.map("map", { zoomControl: false, scrollWheelZoom: false }).setView([40.2, 44.6], 8);
      map.getContainer().addEventListener("wheel", (event) => {
        if (!event.ctrlKey) return;
        event.preventDefault();
        if (event.deltaY === 0) return;
        const zoom = map.getZoom() + (event.deltaY < 0 ? 1 : -1);
        map.setZoomAround(map.mouseEventToContainerPoint(event), zoom);
      }, { passive: false });
      L.control.zoom({ position: "bottomright" }).addTo(map);
      const mapTileLayer = L.tileLayer("https://tile.openstreetmap.de/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-bijdragers'
      });
      const satelliteTileLayer = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: 'Kaartbeeld © Esri &mdash; bron: Maxar, Earthstar Geographics'
      });
      const terrainTileLayer = L.tileLayer("https://tile.opentopomap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        maxNativeZoom: 17,
        attribution: 'Kaartstijl &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA); kaartgegevens &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-bijdragers, SRTM'
      });
      const elevationTileLayer = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: 'Topografische kaart &copy; Esri, HERE, Garmin, FAO, USGS, NGA, EPA, NPS'
      });
      let elevationPopup = null;
      let elevationRequest = 0;

      mapTileLayer.addTo(map);
      let activeBaseLayer = mapTileLayer;

      const markerLayer = L.markerClusterGroup({
        maxClusterRadius: 50,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        iconCreateFunction(cluster) {
          const count = cluster.getChildCount();
          const size = count < 10 ? 32 : count < 25 ? 38 : 44;
          return L.divIcon({
            html: `<div class="highlight-cluster-bubble" style="width:${size}px;height:${size}px;">${count}</div>`,
            className: "highlight-cluster-icon",
            iconSize: [size, size]
          });
        }
      }).addTo(map);
      const selectedLocationLayer = L.layerGroup().addTo(map);
      const highlightMarkers = new Map();
      const addButton = document.getElementById("add-button");
      const hint = document.getElementById("map-hint");
      const list = document.getElementById("highlights");
      const count = document.getElementById("highlight-count");
      const emptyMessage = document.getElementById("empty-message");
      const highlightSearch = document.getElementById("highlight-search");
      const helpfulLinksList = document.getElementById("helpful-links-list");
      const helpfulLinksEmpty = document.getElementById("helpful-links-empty");
      const helpfulLinkForm = document.getElementById("helpful-link-form");
      const helpfulLinkTitle = document.getElementById("helpful-link-title");
      const helpfulLinkUrl = document.getElementById("helpful-link-url");
      const helpfulLinksStatus = document.getElementById("helpful-links-status");
      const editor = document.getElementById("highlight-editor");
      const editorHeading = document.getElementById("editor-heading");
      const nameInput = document.getElementById("highlight-name");
      const descriptionInput = document.getElementById("highlight-description");
      let highlightRichEditor = null;
      const highlightPhotoInput = document.getElementById("highlight-photos");
      const highlightPhotoPreview = document.getElementById("highlight-photo-preview");
      let pendingHighlightPhotos = [];
      const addressInput = document.getElementById("highlight-address");
      const colorInput = document.getElementById("highlight-color");
      const ROUTE_CATEGORY_COLOR = "#e67e22";
      const routeFields = document.getElementById("route-fields");
      const routeStatusInput = document.getElementById("route-status");
      const routeExternalUrlInput = document.getElementById("route-external-url");
      const highlightGpxInput = document.getElementById("highlight-gpx-input");
      const highlightGpxPreview = document.getElementById("highlight-gpx-preview");
      const routeGpxRemoveField = document.getElementById("route-gpx-remove-field");
      const routeGpxRemoveInput = document.getElementById("route-gpx-remove");
      let pendingRouteGpxFile = null;
      const routeLocationMethodSection = document.getElementById("route-location-method");
      const routeMethodGpxButton = document.getElementById("route-method-gpx");
      const routeMethodManualButton = document.getElementById("route-method-manual");
      const routeGpxField = document.getElementById("route-gpx-field");
      const locationSearchSection = document.getElementById("location-search-section");
      let routeLocationMethod = "gpx";
      const routeTrackLayer = L.featureGroup().addTo(map);
      const routeTrackCache = new Map();
      const routeTrackLoading = new Set();
      const myLocationLayer = L.layerGroup().addTo(map);
      let myLocationWatchId = null;
      let myLocationFirstFix = true;
      let suppressNextMapClick = false;
      const locationSearchInput = document.getElementById("location-search-input");
      const locationSearchButton = document.getElementById("location-search-button");
      const locationStatus = document.getElementById("location-status");
      const locationResults = document.getElementById("location-results");
      const movePinButton = document.getElementById("move-pin-button");
      const syncStatus = document.getElementById("sync-status");
      const loginForm = document.getElementById("login-form");
      const usernameInput = document.getElementById("login-username");
      const passwordInput = document.getElementById("shared-password");
      const loginError = document.getElementById("login-error");
      const loginHeading = document.getElementById("login-heading");
      const registerForm = document.getElementById("register-form");
      const registerName = document.getElementById("register-name");
      const registerEmail = document.getElementById("register-email");
      const registerPassword = document.getElementById("register-password");
      const registerStatus = document.getElementById("register-status");
      const registerOpenButton = document.getElementById("register-open-button");
      const registerCancelButton = document.getElementById("register-cancel-button");
      const forgotPasswordButton = document.getElementById("forgot-password-button");
      const passwordResetRequestForm = document.getElementById("password-reset-request-form");
      const passwordResetEmail = document.getElementById("password-reset-email");
      const passwordResetRequestStatus = document.getElementById("password-reset-request-status");
      const passwordResetCancelButton = document.getElementById("password-reset-cancel-button");
      const passwordResetForm = document.getElementById("password-reset-form");
      const passwordResetNew = document.getElementById("password-reset-new");
      const passwordResetConfirm = document.getElementById("password-reset-confirm");
      const passwordResetStatus = document.getElementById("password-reset-status");
      const passwordResetBackButton = document.getElementById("password-reset-back-button");
      const logoutButton = document.getElementById("logout-button");
      const currentUserLabel = document.getElementById("current-user");
      const accountMenu = document.getElementById("account-menu");
      const accountMenuOptions = document.getElementById("account-menu-options");
      const adminPanelOpenButton = document.getElementById("admin-panel-open-button");
      const adminDialog = document.getElementById("admin-dialog");
      const adminCloseButton = document.getElementById("admin-close-button");
      const adminStatus = document.getElementById("admin-status");
      const statsOpenButton = document.getElementById("stats-open-button");
      const statsDialog = document.getElementById("stats-dialog");
      const statsCloseButton = document.getElementById("stats-close-button");
      const statsStatus = document.getElementById("stats-status");
      const statsContent = document.getElementById("stats-content");
      const statsCards = document.getElementById("stats-cards");
      const statsDevices = document.getElementById("stats-devices");
      const statsCountries = document.getElementById("stats-countries");
      const statsPages = document.getElementById("stats-pages");
      const statsRecentBody = document.getElementById("stats-recent-body");
      const adminAdminList = document.getElementById("admin-admin-list");
      const adminGuestList = document.getElementById("admin-guest-list");
      const adminInvitationList = document.getElementById("admin-invitation-list");
      const adminInviteForm = document.getElementById("admin-invite-form");
      const adminInviteName = document.getElementById("admin-invite-name");
      const adminInviteEmail = document.getElementById("admin-invite-email");
      const adminInviteStatus = document.getElementById("admin-invite-status");
      const adminPlanningVisibilityToggle = document.getElementById("admin-planning-visibility-toggle");
      const adminHighlightsPlannedVisibilityToggle = document.getElementById("admin-highlights-planned-visibility-toggle");
      const adminHighlightsTipsVisibilityToggle = document.getElementById("admin-highlights-tips-visibility-toggle");
      const inviteAcceptForm = document.getElementById("invite-accept-form");
      const inviteAcceptPassword = document.getElementById("invite-accept-password");
      const inviteAcceptConfirm = document.getElementById("invite-accept-confirm");
      const inviteAcceptStatus = document.getElementById("invite-accept-status");
      const categoryFilters = [...document.querySelectorAll("[data-category-filter]")];
      const visitedFilters = [...document.querySelectorAll("[data-visited-filter]")];
      const baseMapInputs = [...document.querySelectorAll('input[name="base-map"]')];
      const mapLabel = document.getElementById("map-label");
      const mapLocateStatus = document.getElementById("map-locate-status");
      const baseMapPicker = document.getElementById("base-map-picker");
      const baseMapToggle = document.getElementById("base-map-toggle");
      const timelineNavigation = document.getElementById("timeline-navigation");
      const timelineContainer = document.getElementById("timeline-days");
      const timelineStatus = document.getElementById("timeline-status");
      const photoLightbox = document.createElement("dialog");
      photoLightbox.className = "timeline-photo-lightbox";
      photoLightbox.innerHTML = `<button class="timeline-photo-lightbox-close" type="button" aria-label="${t("Foto sluiten")}">×</button><button class="timeline-photo-lightbox-nav timeline-photo-lightbox-prev" type="button" aria-label="${t("Vorige foto")}">‹</button><img alt=""><button class="timeline-photo-lightbox-nav timeline-photo-lightbox-next" type="button" aria-label="${t("Volgende foto")}">›</button>`;
      document.body.append(photoLightbox);
      let lightboxPhotos = [];
      let lightboxIndex = 0;
      const app = document.getElementById("app");
      const sidebarToggle = document.getElementById("sidebar-toggle");
      const mobileFiltersToggle = document.getElementById("mobile-filters-toggle");
      const mapFiltersSection = document.getElementById("map-filters");
      const loginDialog = document.getElementById("login-dialog");
      const loginOpenButton = document.getElementById("login-open-button");
      const registerHeaderButton = document.getElementById("register-header-button");
      const loginCloseButton = document.getElementById("login-close-button");
      let placementMode = null;
      let editingId = null;
      let pendingLocation = null;
      let helpfulLinks = [];
      let serverAvailable = true;
      let authenticated = false;
      let signedIn = false;
      let planningVisibleToGuests = false;
      let plannedHighlightsVisibleToGuests = false;
      let tipsHighlightsVisibleToGuests = false;
      let currentUser = "";
      let timelineDays = [];
      let activeTimelineDate = null;
      const editingTimelineDays = new Set();
      const weatherForecasts = new Map();
      const weatherForecastErrors = new Map();
      const weatherForecastStale = new Set();
      const weatherFetchedAt = new Map();
      const weatherLoading = new Set();
      let csrfToken = "";
      const currentUrlParameters = new URLSearchParams(window.location.search);
      let resetToken = currentUrlParameters.get("reset") || "";
      let inviteToken = currentUrlParameters.get("invite") || "";
      const passwordWasChanged = currentUrlParameters.get("password-changed") === "1";
      let refreshInProgress = false;
      let geocodeRequestController = null;
      let lastGeocodeRequestAt = 0;
      const geocodeCache = new Map();
      const visibleCategories = new Set(HIGHLIGHT_CATEGORIES.map((category) => category.color));
      const visibleVisitedStates = new Set(["visited", "planned"]);

