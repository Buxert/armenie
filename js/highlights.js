      highlightSearch.addEventListener("input", render);

      function updateRouteFieldsVisibility() {
        routeFields.hidden = colorInput.value !== ROUTE_CATEGORY_COLOR;
        updateRouteLocationMethodUI();
      }
      colorInput.addEventListener("change", () => {
        if (colorInput.value === ROUTE_CATEGORY_COLOR) routeLocationMethod = "gpx";
        updateRouteFieldsVisibility();
      });

      function updateRouteLocationMethodUI() {
        const isRoute = colorInput.value === ROUTE_CATEGORY_COLOR;
        routeLocationMethodSection.hidden = !isRoute;
        const useGpx = isRoute && routeLocationMethod === "gpx";
        routeGpxField.hidden = !useGpx;
        locationSearchSection.hidden = useGpx;
        routeMethodGpxButton.classList.toggle("active", useGpx);
        routeMethodGpxButton.setAttribute("aria-pressed", String(useGpx));
        routeMethodManualButton.classList.toggle("active", !useGpx);
        routeMethodManualButton.setAttribute("aria-pressed", String(!useGpx));
      }
      routeMethodGpxButton.addEventListener("click", () => {
        routeLocationMethod = "gpx";
        updateRouteLocationMethodUI();
      });
      routeMethodManualButton.addEventListener("click", () => {
        routeLocationMethod = "manual";
        updateRouteLocationMethodUI();
        locationSearchInput.focus();
      });

      async function refreshSharedHighlights() {
        const result = await apiRequest("highlights");
        highlights = normalizeHighlights(result.highlights);
        plannedHighlightsVisibleToGuests = Boolean(result.plannedVisibleToGuests);
        tipsHighlightsVisibleToGuests = Boolean(result.tipsVisibleToGuests);
        if (adminHighlightsPlannedVisibilityToggle) {
          adminHighlightsPlannedVisibilityToggle.checked = plannedHighlightsVisibleToGuests;
        }
        if (adminHighlightsTipsVisibilityToggle) {
          adminHighlightsTipsVisibilityToggle.checked = tipsHighlightsVisibleToGuests;
        }
        render();
        return result;
      }

      async function refreshIfIdle() {
        if (refreshInProgress || !editor.hidden || placementMode) return;
        refreshInProgress = true;
        try {
          await refreshSharedHighlights();
          if (editingTimelineDays.size === 0 && !timelineContainer.contains(document.activeElement)) {
            await loadTimeline();
          }
          if (timelineDays.some((day) => day.overnight_id)) {
            await loadWeatherForecast();
          }
          if (authenticated) await loadHelpfulLinks();
        } catch (error) {
          console.error("De gedeelde gegevens konden niet worden ververst.", error);
          if (error.status === 401) {
            authenticated = false;
            signedIn = false;
            csrfToken = "";
            updateAuthenticationUI();
            if (timelineDays.length > 0) renderTimeline();
          }
          setSyncStatus(t("Gedeelde gegevens verversen mislukt. Controleer je verbinding."), "error");
        } finally {
          refreshInProgress = false;
        }
      }

      async function saveHighlight(highlight) {
        if (!authenticated) {
          setSyncStatus(t("Log in om wijzigingen aan te brengen."), "error");
          return false;
        }
        if (!serverAvailable) return false;
        setSyncStatus(t("Wijzigingen opslaan…"));
        try {
          await apiRequest("save", { method: "POST", body: JSON.stringify(highlight) });
          setSyncStatus(t("Gedeelde kaart is bijgewerkt."), "shared");
          return true;
        } catch (error) {
          console.error("Highlight kon niet worden opgeslagen.", error);
          if (error.status === 401) {
            authenticated = false;
            signedIn = false;
            csrfToken = "";
            updateAuthenticationUI();
            if (timelineDays.length > 0) renderTimeline();
          }
          setSyncStatus(error.message, "error");
          try {
            await refreshSharedHighlights();
          } catch (refreshError) {
            console.error("De opgeslagen highlights konden niet opnieuw worden geladen.", refreshError);
          }
          return false;
        }
      }

      async function deleteHighlight(id) {
        if (!authenticated) return false;
        if (!serverAvailable) return false;
        setSyncStatus(t("Wijzigingen opslaan…"));
        try {
          await apiRequest("delete", { method: "POST", body: JSON.stringify({ id }) });
          setSyncStatus(t("Gedeelde kaart is bijgewerkt."), "shared");
          return true;
        } catch (error) {
          console.error("Highlight kon niet worden verwijderd.", error);
          if (error.status === 401) {
            authenticated = false;
            signedIn = false;
            csrfToken = "";
            updateAuthenticationUI();
            if (timelineDays.length > 0) renderTimeline();
          }
          setSyncStatus(error.message, "error");
          try {
            await refreshSharedHighlights();
          } catch (refreshError) {
            console.error("De highlights konden na verwijderen niet opnieuw worden geladen.", refreshError);
          }
          return false;
        }
      }

      async function initializeSharedDatabase() {
        try {
          const session = await apiRequest("session");
          serverAvailable = true;
          signedIn = Boolean(session.authenticated);
          authenticated = Boolean(session.canEdit);
          currentUser = typeof session.user === "string" ? session.user : "";
          csrfToken = session.csrfToken || "";
          updateAuthenticationUI();
          trackVisit();
          if (passwordWasChanged) {
            const url = new URL(window.location.href);
            url.searchParams.delete("password-changed");
            window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
            showLoginForm("login");
            loginDialog.showModal();
            loginError.textContent = t("Wachtwoord gewijzigd. Je kunt nu inloggen met je nieuwe wachtwoord.");
            loginError.className = "login-error success";
            loginError.hidden = false;
            usernameInput.focus();
          } else if (resetToken) {
            showLoginForm("reset");
            loginDialog.showModal();
            passwordResetNew.focus();
          } else if (inviteToken && !signedIn) {
            showLoginForm("invite");
            loginDialog.showModal();
            inviteAcceptPassword.focus();
          }
          await refreshSharedHighlights();
          await loadTimeline();
          if (authenticated) await loadHelpfulLinks();
          setSyncStatus(t("Verbonden met de gedeelde kaart."), "shared");
        } catch (error) {
          console.error("De gedeelde database is niet bereikbaar.", error);
          serverAvailable = false;
          updateAuthenticationUI();
          setSyncStatus(t("Database niet bereikbaar; je ziet alleen highlights op dit apparaat."), "error");
        }
      }

      function popupContent(highlight) {
        const title = linkifyText(highlight.name);
        const category = `<span class="popup-note"><strong>${t("Categorie:")}</strong> ${escapeHtml(categoryLabel(highlight.color))}</span>`;
        const creator = `<span class="popup-note"><strong>${t("Toegevoegd door:")}</strong> ${escapeHtml(highlight.created_by)}</span>`;
        const address = highlight.address
          ? `<span class="popup-note"><strong>${t("Adres:")}</strong> ${linkifyText(highlight.address)}</span>`
          : "";
        const navigate = Number.isFinite(highlight.lat) && Number.isFinite(highlight.lng)
          ? `<div class="popup-primary-actions"><a class="popup-navigate" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(`${highlight.lat},${highlight.lng}`)}" target="_blank" rel="noopener noreferrer"><svg width="12" height="12" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M8 1 14 8 8 15 2 8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>${getLang() === "en" ? "Directions" : "Route"}</a></div>`
          : "";
        const description = highlight.description
          ? `<div class="popup-note rich-content">${renderStoredText(highlight.description)}</div>`
          : "";
        const route = highlight.color === ROUTE_CATEGORY_COLOR ? routeInfoMarkup(highlight) : "";
        const photos = Array.isArray(highlight.photos) && highlight.photos.length
          ? `<div class="highlight-gallery" aria-label="${escapeHtml(t("Foto’s bij {name}", { name: highlight.name }))}">${highlight.photos.map((photo, index) => timelinePhotoMarkup(photo, t("Foto {n} bij {name}", { n: index + 1, name: highlight.name }), false, `highlight-${highlight.id}`)).join("")}</div>`
          : "";
        const reactions = reactionMarkup("highlight", highlight.id, highlight.reactions);
        const comments = signedIn
          ? (highlight.comments || []).map((comment) => commentMarkup(comment, "highlight")).join("")
          : "";
        const commentForm = signedIn
          ? `<form class="highlight-comment-form" data-comment-form="${escapeHtml(highlight.id)}"><textarea name="content" maxlength="1000" aria-label="${t("Opmerking over {title}", { title })}" placeholder="${t("Voeg een opmerking toe…")}" required></textarea><button type="submit">${t("Opmerking plaatsen")}</button></form>`
          : "";
        const commentSection = signedIn
          ? `<section class="popup-comments"><h3>${t("Opmerkingen")}</h3>${comments || `<p class="highlight-comment">${t("Nog geen opmerkingen.")}</p>`}${commentForm}</section>`
          : "";
        const actions = authenticated
          ? `<div class="popup-actions"><button class="popup-edit" type="button" data-edit="${escapeHtml(highlight.id)}">${t("Bewerken")}</button></div>`
          : "";
        return `<div data-highlight-popup="${escapeHtml(highlight.id)}"><p class="popup-title">${title}</p>${category}${creator}${address}${navigate}${route}${description}${photos}${reactions}${commentSection}${actions}</div>`;
      }

      function routeInfoMarkup(highlight) {
        const route = highlight.route;
        if (!route) return "";
        const statusLabel = t(route.status === "completed" ? "Voltooid" : "Gepland");
        const stats = [];
        if (route.distanceKm != null) stats.push(`${route.distanceKm} km`);
        if (route.elevationGainM != null) stats.push(t("{elevation} m stijging", { elevation: route.elevationGainM }));
        if (route.durationLabel) stats.push(route.durationLabel);
        const statsNote = stats.length
          ? `<span class="popup-note"><strong>${t("Afstand:")}</strong> ${escapeHtml(stats.join(" · "))}</span>`
          : "";
        const link = route.externalUrl
          ? `<span class="popup-note"><a href="${escapeHtml(route.externalUrl)}" target="_blank" rel="noopener noreferrer">${t("Bekijk op Strava ↗")}</a></span>`
          : "";
        const downloadLink = route.hasGpx
          ? `<span class="popup-note"><a href="api.php?action=highlight-gpx&amp;id=${encodeURIComponent(highlight.id)}&amp;download=1" download>${t("GPX-track downloaden ↓")}</a></span>`
          : "";
        return `<span class="popup-note"><strong>${t("Status:")}</strong> ${escapeHtml(statusLabel)}</span>${statsNote}${link}${downloadLink}`;
      }

      function openHighlightOnMap(highlightId) {
        const highlight = highlights.find((item) => item.id === highlightId);
        if (!highlight) {
          setTimelineStatus(t("Deze highlight bestaat niet meer."), true);
          return;
        }
        const visitedState = highlight.visited ? "visited" : "planned";
        if (!visibleCategories.has(highlight.color) || !visibleVisitedStates.has(visitedState)) {
          visibleCategories.add(highlight.color);
          const categoryFilter = categoryFilters.find((input) => input.dataset.categoryFilter === highlight.color);
          if (categoryFilter) categoryFilter.checked = true;
          visibleVisitedStates.add(visitedState);
          const visitedFilter = visitedFilters.find((input) => input.dataset.visitedFilter === visitedState);
          if (visitedFilter) visitedFilter.checked = true;
          render();
        }
        const marker = highlightMarkers.get(highlightId);
        if (!marker) {
          setTimelineStatus(t("De highlight kon niet op de kaart worden geopend."), true);
          return;
        }
        map.getContainer().closest(".map-wrap")?.scrollIntoView({ behavior: "smooth", block: "start" });
        map.flyTo([highlight.lat, highlight.lng], Math.max(map.getZoom(), 16));
        marker.openPopup();
      }

      document.addEventListener("click", (event) => {
        const link = event.target.closest("[data-open-highlight-link]");
        if (!link) return;
        openHighlightOnMap(link.dataset.openHighlightLink);
      });

      async function uploadHighlightPhoto(highlightId, photo) {
        const body = new FormData();
        body.append("highlightId", highlightId);
        body.append("photoId", photo.id);
        body.append("photo", photo.blob, "highlightfoto.jpg");
        if (photo.thumbnail) body.append("thumbnail", photo.thumbnail, "highlightfoto-thumbnail.jpg");
        await apiRequest("highlight-photo-upload", { method: "POST", body });
      }

      async function uploadHighlightGpx(highlightId, file) {
        const body = new FormData();
        body.append("highlightId", highlightId);
        body.append("gpx", file, file.name || "route.gpx");
        await apiRequest("highlight-gpx-upload", { method: "POST", body });
      }

      async function deleteHighlightGpx(highlightId) {
        await apiRequest("highlight-gpx-delete", { method: "POST", body: JSON.stringify({ highlightId }) });
      }

      function parseGpxPoints(gpxText) {
        const xml = new DOMParser().parseFromString(gpxText, "application/xml");
        return Array.from(xml.querySelectorAll("trkpt, rtept"))
          .map((node) => [parseFloat(node.getAttribute("lat")), parseFloat(node.getAttribute("lon"))])
          .filter(([lat, lon]) => Number.isFinite(lat) && Number.isFinite(lon));
      }

      highlightGpxInput.addEventListener("change", async () => {
        pendingRouteGpxFile = highlightGpxInput.files?.[0] || null;
        highlightGpxPreview.textContent = pendingRouteGpxFile ? pendingRouteGpxFile.name : "";
        if (!pendingRouteGpxFile) return;
        routeGpxRemoveInput.checked = false;
        try {
          const points = parseGpxPoints(await pendingRouteGpxFile.text());
          if (!points.length) {
            locationStatus.textContent = t("Kon geen locatie uit de GPX-track halen; kies de locatie handmatig.");
            return;
          }
          const [lat, lng] = points[0];
          setPendingLocation(lat, lng);
          map.flyTo([lat, lng], Math.max(map.getZoom(), 12));
          locationStatus.textContent = editingId
            ? t("Locatie overgenomen van de start van de GPX-track. Bewaar de highlight om de locatie bij te werken.")
            : t("Locatie overgenomen van de start van de GPX-track. Bewaar de highlight om deze plek op de kaart toe te voegen.");
        } catch (error) {
          console.error("Kon de locatie niet uit de GPX-track halen.", error);
          locationStatus.textContent = t("Kon de GPX-track niet lezen; kies de locatie handmatig.");
        }
      });

      function renderHighlightPhotoPreviews(highlight = null) {
        highlightPhotoPreview.replaceChildren();
        const existingPhotos = highlight?.photos || [];
        existingPhotos.forEach((photo, index) => {
          const item = document.createElement("div");
          item.className = "timeline-photo-item";
          const image = document.createElement("img");
          image.src = timelinePhotoUrl(photo, "thumbnail");
          image.alt = t("Bestaande highlightfoto {n}", { n: index + 1 });
          item.append(image);
          if (existingPhotos.length > 1) {
            item.dataset.dragId = photo.id;
            const dragHandle = document.createElement("button");
            dragHandle.type = "button";
            dragHandle.className = "photo-drag-handle";
            dragHandle.textContent = "⠿";
            dragHandle.title = t("Sleep om de volgorde te wijzigen");
            dragHandle.setAttribute("aria-label", t("Versleep highlightfoto {n} om de volgorde te wijzigen", { n: index + 1 }));
            dragHandle.setAttribute("data-drag-handle", "");
            item.append(dragHandle);
          }
          const remove = document.createElement("button");
          remove.className = "timeline-photo-delete";
          remove.type = "button";
          remove.textContent = "×";
          remove.dataset.removeHighlightPhoto = photo.id;
          remove.setAttribute("aria-label", t("Verwijder highlightfoto {n}", { n: index + 1 }));
          item.append(remove);
          highlightPhotoPreview.append(item);
        });
        pendingHighlightPhotos.forEach((photo, index) => {
          const item = document.createElement("div");
          item.className = "timeline-photo-item";
          const image = document.createElement("img");
          image.src = photo.localUrl;
          image.alt = t("Nieuwe foto {n}", { n: index + 1 });
          item.append(image);
          highlightPhotoPreview.append(item);
        });
      }

      async function reorderHighlightPhotos(order) {
        const highlight = highlights.find((item) => item.id === editingId);
        if (!highlight) return;
        const previousPhotos = highlight.photos;
        const reordered = order.map((id) => previousPhotos.find((photo) => photo.id === id)).filter(Boolean);
        if (reordered.length !== previousPhotos.length) return;
        highlight.photos = reordered;
        try {
          await apiRequest("highlight-photo-reorder", {
            method: "POST",
            body: JSON.stringify({ highlightId: editingId, order })
          });
        } catch (error) {
          highlight.photos = previousPhotos;
          renderHighlightPhotoPreviews(highlight);
          setSyncStatus(error.message, "error");
        }
      }

      enableDragReorder(highlightPhotoPreview, {
        onReorder: (order) => {
          void reorderHighlightPhotos(order);
        }
      });

      highlightPhotoInput.addEventListener("change", () => {
        pendingHighlightPhotos.forEach((photo) => URL.revokeObjectURL(photo.localUrl));
        pendingHighlightPhotos = Array.from(highlightPhotoInput.files || []).map((file) => ({
          file,
          id: newPhotoId(),
          localUrl: URL.createObjectURL(file)
        }));
        const existingCount = highlights.find((item) => item.id === editingId)?.photos?.length || 0;
        if (existingCount + pendingHighlightPhotos.length > 5) {
          pendingHighlightPhotos.forEach((photo) => URL.revokeObjectURL(photo.localUrl));
          pendingHighlightPhotos = [];
          highlightPhotoInput.value = "";
          setSyncStatus(t("Per highlight kun je maximaal 5 foto’s toevoegen."), "error");
          return;
        }
        renderHighlightPhotoPreviews(highlights.find((item) => item.id === editingId));
      });

      highlightPhotoPreview.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-remove-highlight-photo]");
        if (!button || !authenticated) return;
        if (!window.confirm(t("Wil je deze highlightfoto definitief verwijderen?"))) return;
        button.disabled = true;
        try {
          await apiRequest("highlight-photo-delete", {
            method: "POST",
            body: JSON.stringify({ id: button.dataset.removeHighlightPhoto })
          });
          await refreshSharedHighlights();
          renderHighlightPhotoPreviews(highlights.find((item) => item.id === editingId));
          setSyncStatus(t("Foto verwijderd."), "shared");
        } catch (error) {
          button.disabled = false;
          setSyncStatus(error.message, "error");
        }
      });

      baseMapToggle.addEventListener("click", () => {
        const open = baseMapPicker.classList.toggle("open");
        baseMapToggle.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", (event) => {
        if (!baseMapPicker.contains(event.target)) {
          baseMapPicker.classList.remove("open");
          baseMapToggle.setAttribute("aria-expanded", "false");
        }
      });
      baseMapInputs.forEach((input) => {
        input.addEventListener("change", () => {
          if (!input.checked) return;
          const layers = {
            map: { layer: mapTileLayer, name: "Kaart", title: "OPENSTREETMAP" },
            satellite: { layer: satelliteTileLayer, name: "Satelliet", title: "SATELLIET" },
            terrain: { layer: terrainTileLayer, name: "Terrein", title: "TERREIN" },
            elevation: { layer: elevationTileLayer, name: "Hoogtemeters", title: "HOOGTEMETERS" }
          };
          const selected = layers[input.value];
          if (!selected) return;
          map.removeLayer(activeBaseLayer);
          activeBaseLayer = selected.layer;
          activeBaseLayer.addTo(map);
          baseMapToggle.dataset.baseMap = input.value;
          baseMapToggle.querySelector(".base-map-toggle-label").textContent = t(selected.name);
          mapLabel.innerHTML = `${t("ARMENIË")} <span aria-hidden="true">·</span> ${t(selected.title)}<small>${t("Ctrl + scroll om in te zoomen")}</small>`;
          baseMapPicker.classList.remove("open");
          baseMapToggle.setAttribute("aria-expanded", "false");
        });
      });
      const mapWrap = map.getContainer().closest(".map-wrap");
      const FULLSCREEN_ENTER_ICON = `<svg width="15" height="15" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1 5V2a1 1 0 0 1 1-1h3M15 5V2a1 1 0 0 0-1-1h-3M1 11v3a1 1 0 0 0 1 1h3M15 11v3a1 1 0 0 1-1 1h-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const FULLSCREEN_EXIT_ICON = `<svg width="15" height="15" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M5 1v3a1 1 0 0 1-1 1H1M11 1v3a1 1 0 0 0 1 1h3M5 15v-3a1 1 0 0 0-1-1H1M11 15v-3a1 1 0 0 1 1-1h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const FullscreenControl = L.Control.extend({
        options: { position: "bottomright" },
        onAdd() {
          const container = L.DomUtil.create("div", "leaflet-bar leaflet-control");
          const button = L.DomUtil.create("a", "leaflet-control-fullscreen-button", container);
          button.href = "#";
          button.title = t("Volledig scherm");
          button.setAttribute("role", "button");
          button.setAttribute("aria-label", t("Volledig scherm"));
          button.innerHTML = FULLSCREEN_ENTER_ICON;
          L.DomEvent.disableClickPropagation(container);
          L.DomEvent.on(button, "click", (event) => {
            L.DomEvent.preventDefault(event);
            toggleMapFullscreen();
          });
          this._button = button;
          return container;
        }
      });
      const fullscreenControl = new FullscreenControl().addTo(map);
      function toggleMapFullscreen() {
        const isFullscreen = mapWrap.classList.toggle("is-fullscreen");
        document.body.classList.toggle("map-fullscreen-active", isFullscreen);
        fullscreenControl._button.innerHTML = isFullscreen ? FULLSCREEN_EXIT_ICON : FULLSCREEN_ENTER_ICON;
        fullscreenControl._button.title = isFullscreen ? t("Volledig scherm verlaten") : t("Volledig scherm");
        fullscreenControl._button.setAttribute("aria-label", fullscreenControl._button.title);
        setTimeout(() => map.invalidateSize(), 0);
      }
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && mapWrap.classList.contains("is-fullscreen")) toggleMapFullscreen();
      });

      const LOCATE_ICON = `<svg width="15" height="15" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="8" cy="8" r="2.4" fill="currentColor"/><path d="M8 0v3M8 13v3M0 8h3M13 8h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
      const LocateControl = L.Control.extend({
        options: { position: "bottomright" },
        onAdd() {
          const container = L.DomUtil.create("div", "leaflet-bar leaflet-control");
          const button = L.DomUtil.create("a", "leaflet-control-locate-button", container);
          button.href = "#";
          button.title = t("Mijn locatie tonen");
          button.setAttribute("role", "button");
          button.setAttribute("aria-label", t("Mijn locatie tonen"));
          button.innerHTML = LOCATE_ICON;
          L.DomEvent.disableClickPropagation(container);
          L.DomEvent.on(button, "click", (event) => {
            L.DomEvent.preventDefault(event);
            toggleMyLocation();
          });
          this._button = button;
          return container;
        }
      });
      const locateControl = new LocateControl().addTo(map);

      function setLocateStatus(message, isError = false) {
        mapLocateStatus.textContent = message || "";
        mapLocateStatus.classList.toggle("error", isError);
      }

      function stopMyLocation() {
        if (myLocationWatchId !== null) {
          navigator.geolocation.clearWatch(myLocationWatchId);
          myLocationWatchId = null;
        }
        myLocationLayer.clearLayers();
        myLocationFirstFix = true;
        locateControl._button.classList.remove("active");
        locateControl._button.title = t("Mijn locatie tonen");
        locateControl._button.setAttribute("aria-label", locateControl._button.title);
      }

      function onLocationUpdate(position) {
        const { latitude, longitude, accuracy } = position.coords;
        myLocationLayer.clearLayers();
        L.circle([latitude, longitude], {
          radius: accuracy,
          color: "#2f6fed",
          weight: 1,
          fillColor: "#2f6fed",
          fillOpacity: 0.12,
          interactive: false
        }).addTo(myLocationLayer);
        L.circleMarker([latitude, longitude], {
          radius: 7,
          color: "#fff",
          weight: 2,
          fillColor: "#2f6fed",
          fillOpacity: 1,
          interactive: false
        }).addTo(myLocationLayer);
        setLocateStatus("");
        if (myLocationFirstFix) {
          myLocationFirstFix = false;
          map.flyTo([latitude, longitude], Math.max(map.getZoom(), 15));
        }
      }

      function onLocationError(error) {
        stopMyLocation();
        if (error.code === error.PERMISSION_DENIED) {
          setLocateStatus(t("Locatietoegang geweigerd. Sta locatietoegang toe in je browser- of telefooninstellingen."), true);
        } else if (error.code === error.TIMEOUT) {
          setLocateStatus(t("Het ophalen van je locatie duurde te lang. Probeer het opnieuw."), true);
        } else {
          setLocateStatus(t("Je locatie kon niet worden bepaald."), true);
        }
      }

      function toggleMyLocation() {
        if (myLocationWatchId !== null) {
          stopMyLocation();
          return;
        }
        if (!("geolocation" in navigator)) {
          setLocateStatus(t("Locatiebepaling wordt niet ondersteund door deze browser."), true);
          return;
        }
        setLocateStatus(t("Je locatie wordt bepaald…"));
        locateControl._button.classList.add("active");
        locateControl._button.title = t("Mijn locatie verbergen");
        locateControl._button.setAttribute("aria-label", locateControl._button.title);
        myLocationWatchId = navigator.geolocation.watchPosition(onLocationUpdate, onLocationError, {
          enableHighAccuracy: true,
          maximumAge: 10000,
          timeout: 20000
        });
      }

      sidebarToggle.addEventListener("click", () => {
        const collapsed = app.classList.toggle("sidebar-collapsed");
        const label = t(collapsed ? "Filters tonen" : "Filters verbergen");
        sidebarToggle.innerHTML = `<span aria-hidden="true">${collapsed ? "›" : "‹"}</span> ${label}`;
        sidebarToggle.setAttribute("aria-expanded", String(!collapsed));
        sidebarToggle.setAttribute("aria-label", label);
        setTimeout(() => map.invalidateSize(), 0);
      });

      mobileFiltersToggle.addEventListener("click", () => {
        const open = mapFiltersSection.classList.toggle("mobile-open");
        mobileFiltersToggle.setAttribute("aria-expanded", String(open));
        mobileFiltersToggle.textContent = t(open ? "Filters verbergen" : "Filters tonen");
      });

      categoryFilters.forEach((input) => {
        input.addEventListener("change", () => {
          if (input.checked) visibleCategories.add(input.dataset.categoryFilter);
          else visibleCategories.delete(input.dataset.categoryFilter);
          render();
        });
      });
      visitedFilters.forEach((input) => {
        input.addEventListener("change", () => {
          if (input.checked) visibleVisitedStates.add(input.dataset.visitedFilter);
          else visibleVisitedStates.delete(input.dataset.visitedFilter);
          render();
        });
      });
      function setAllMapFilters(enabled) {
        categoryFilters.forEach((input) => {
          input.checked = enabled;
          if (enabled) visibleCategories.add(input.dataset.categoryFilter);
          else visibleCategories.delete(input.dataset.categoryFilter);
        });
        visitedFilters.forEach((input) => {
          input.checked = enabled;
          if (enabled) visibleVisitedStates.add(input.dataset.visitedFilter);
          else visibleVisitedStates.delete(input.dataset.visitedFilter);
        });
        render();
      }
      document.getElementById("enable-all-filters").addEventListener("click", () => setAllMapFilters(true));
      document.getElementById("disable-all-filters").addEventListener("click", () => setAllMapFilters(false));

      function render() {
        const openPopupContent = map.getContainer().querySelector(".highlight-detail-popup [data-highlight-popup]");
        const openHighlightId = openPopupContent?.dataset.highlightPopup || null;
        markerLayer.clearLayers();
        routeTrackLayer.clearLayers();
        highlightMarkers.clear();
        list.replaceChildren();
        const searchTerm = highlightSearch.value.trim().toLocaleLowerCase(getLang());
        const eligibleHighlights = highlights.filter((highlight) =>
          visibleCategories.has(highlight.color) &&
          visibleVisitedStates.has(highlight.visited ? "visited" : "planned")
        );
        const filteredHighlights = eligibleHighlights.filter((highlight) =>
          `${highlight.name} ${highlight.address} ${highlight.description} ${categoryLabel(highlight.color)}`
            .toLocaleLowerCase("nl")
            .includes(searchTerm)
        );
        const visibleHighlights = eligibleHighlights;
        const filteredIds = new Set(filteredHighlights.map((highlight) => highlight.id));
        count.textContent = `${filteredHighlights.length}/${visibleHighlights.length}`;
        emptyMessage.hidden = filteredHighlights.length > 0;
        emptyMessage.textContent = visibleHighlights.length === 0
          ? t("Geen highlights binnen deze filters.")
          : searchTerm
            ? t("Geen highlights gevonden voor deze zoekopdracht.")
            : t("Er staan nog geen plekken op je lijst.");

        visibleHighlights.forEach((highlight) => {
          const icon = highlight.visited
            ? L.divIcon({
                className: "",
                html: `<svg width="28" height="28" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="14" cy="14" r="12.5" fill="${highlight.color || DEFAULT_PIN_COLOR}" stroke="white" stroke-width="1.5"/><path d="M8 14.5 12 18.5 20 9.5" fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
                iconSize: [28, 28],
                iconAnchor: [14, 14],
                popupAnchor: [0, -14]
              })
            : L.divIcon({
                className: "",
                html: `<svg width="25" height="41" viewBox="0 0 25 41" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M12.5 0C5.6 0 0 5.6 0 12.5 0 21.3 12.5 41 12.5 41S25 21.3 25 12.5C25 5.6 19.4 0 12.5 0Z" fill="${highlight.color || DEFAULT_PIN_COLOR}" stroke="white" stroke-width="1.5"/><circle cx="12.5" cy="12.5" r="4" fill="white"/></svg>`,
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [0, -35]
              });
          const marker = L.marker([highlight.lat, highlight.lng], { icon }).addTo(markerLayer);
          highlightMarkers.set(highlight.id, marker);
          const popupWidth = Math.max(180, map.getSize().x - 64);
          marker.bindPopup(popupContent(highlight), {
            autoPan: false,
            minWidth: Math.min(300, popupWidth),
            maxWidth: Math.min(520, popupWidth),
            className: "highlight-detail-popup"
          });
          if (highlight.color === ROUTE_CATEGORY_COLOR && (highlight.route?.hasGpx || routeTrackCache.has(highlight.id))) {
            ensureRouteTrack(highlight);
          }
          if (!filteredIds.has(highlight.id)) return;

          const row = document.createElement("div");
          row.className = "highlight-row";
          const item = document.createElement("div");
          item.className = "highlight";
          const openButton = document.createElement("button");
          openButton.className = "highlight-select";
          openButton.type = "button";
          const routeSuffix = highlight.color === ROUTE_CATEGORY_COLOR && highlight.route
            ? ` · ${t(highlight.route.status === "completed" ? "Voltooid" : "Gepland")}${highlight.route.distanceKm != null ? ` · ${highlight.route.distanceKm} km` : ""}`
            : "";
          const description = `${categoryLabel(highlight.color)}${routeSuffix}`;
          const extraDescription = highlight.description
            ? `<div class="highlight-description rich-content">${renderStoredText(highlight.description)}</div>`
            : "";
          const address = highlight.address
            ? `<span class="highlight-address">${linkifyText(highlight.address)}</span>`
            : "";
          openButton.innerHTML = `<span class="pin" style="color:${highlight.color || DEFAULT_PIN_COLOR}" aria-hidden="true">●</span><span class="highlight-copy"><span class="highlight-name">${escapeHtml(highlight.name)}</span><span class="highlight-note">${description}</span><span class="highlight-added-by">${t("Toegevoegd door {name}", { name: highlight.created_by })}</span></span>`;
          openButton.addEventListener("click", () => {
            document.querySelectorAll(".highlight-row.active").forEach((active) => active.classList.remove("active"));
            row.classList.add("active");
            map.flyTo([highlight.lat, highlight.lng], Math.max(map.getZoom(), 16));
            marker.openPopup();
          });
          item.append(openButton);
          if (address || extraDescription) {
            const extra = document.createElement("div");
            extra.className = "highlight-copy";
            extra.innerHTML = `${address}${extraDescription}`;
            item.append(extra);
          }
          row.append(item);
          if (authenticated) {
            const actions = document.createElement("div");
            actions.className = "highlight-actions";
            actions.innerHTML = `<button class="action-button" type="button" data-edit="${escapeHtml(highlight.id)}" aria-label="${t("Bewerk {name}", { name: highlight.name })}">${t("Bewerk")}</button>`;
            row.append(actions);
          }
          list.append(row);
        });
        if (openHighlightId) {
          highlightMarkers.get(openHighlightId)?.openPopup();
        }
        updateAuthenticationUI();
      }

      function drawRouteTrack(highlight, points) {
        if (!points.length) return;
        L.polyline(points, {
          color: highlight.color || DEFAULT_PIN_COLOR,
          weight: 5,
          opacity: 0.8,
          className: "route-track-line"
        })
          .addTo(routeTrackLayer)
          .bindTooltip(t("Klik voor routegegevens"), { sticky: true })
          .on("click", (event) => {
            L.DomEvent.stop(event);
            suppressNextMapClick = true;
            // Op touchscreens kan de map zijn eigen (vertraagde) synthetische "click" nog tot
            // enkele honderden ms na deze tap afvuren; een reset na 0ms komt daar te vroeg voor,
            // waardoor showElevationAt() alsnog de net geopende highlight-popup wegklikt.
            window.setTimeout(() => { suppressNextMapClick = false; }, 350);
            map.flyTo([highlight.lat, highlight.lng], Math.max(map.getZoom(), 16));
            highlightMarkers.get(highlight.id)?.openPopup();
          });
      }

      async function ensureRouteTrack(highlight) {
        const cached = routeTrackCache.get(highlight.id);
        if (cached) {
          drawRouteTrack(highlight, cached);
          return;
        }
        if (routeTrackLoading.has(highlight.id)) return;
        routeTrackLoading.add(highlight.id);
        try {
          const response = await fetch(`api.php?action=highlight-gpx&id=${encodeURIComponent(highlight.id)}`, {
            credentials: "same-origin"
          });
          if (!response.ok) return;
          const points = parseGpxPoints(await response.text());
          routeTrackCache.set(highlight.id, points);
          drawRouteTrack(highlight, points);
        } catch (error) {
          console.error("GPX-track kon niet worden geladen.", error);
        } finally {
          routeTrackLoading.delete(highlight.id);
        }
      }

      function showEditor(highlight = null) {
        if (!authenticated) return;
        editingId = highlight ? highlight.id : null;
        pendingLocation = null;
        editorHeading.textContent = t(highlight ? "Highlight bewerken" : "Nieuwe highlight");
        document.getElementById("delete-highlight-button").hidden = !highlight;
        nameInput.value = highlight ? highlight.name : "";
        addressInput.value = highlight ? highlight.address || "" : "";
        colorInput.value = highlight ? highlight.color || DEFAULT_PIN_COLOR : DEFAULT_PIN_COLOR;
        routeStatusInput.value = highlight?.route?.status || "planned";
        routeExternalUrlInput.value = highlight?.route?.externalUrl || "";
        pendingRouteGpxFile = null;
        highlightGpxInput.value = "";
        highlightGpxPreview.textContent = "";
        routeGpxRemoveInput.checked = false;
        routeGpxRemoveField.hidden = !highlight?.route?.hasGpx;
        routeLocationMethod = highlight ? (highlight.route?.hasGpx ? "gpx" : "manual") : "gpx";
        updateRouteFieldsVisibility();
        pendingHighlightPhotos.forEach((photo) => URL.revokeObjectURL(photo.localUrl));
        pendingHighlightPhotos = [];
        highlightPhotoInput.value = "";
        renderHighlightPhotoPreviews(highlight);
        locationSearchInput.value = "";
        locationResults.replaceChildren();
        locationStatus.textContent = t("Zoek een plek in Armenië of kies de locatie op de kaart.");
        movePinButton.textContent = t(highlight ? "Locatie op kaart aanpassen" : "Of kies locatie op kaart");
        selectedLocationLayer.clearLayers();
        editor.hidden = false;
        if (!highlightRichEditor) {
          highlightRichEditor = createRichEditor(descriptionInput, t("Algemene informatie over deze plek"));
        }
        setRichEditorValue(highlightRichEditor, descriptionInput, highlight ? highlight.description || "" : "");
        locationSearchInput.focus();
      }

      function closeEditor() {
        geocodeRequestController?.abort();
        geocodeRequestController = null;
        locationSearchButton.disabled = false;
        stopPlacement();
        selectedLocationLayer.clearLayers();
        editor.hidden = true;
        editingId = null;
        document.getElementById("delete-highlight-button").hidden = true;
        pendingLocation = null;
        locationResults.replaceChildren();
        addButton.innerHTML = `<span class="plus" aria-hidden="true">+</span> ${t("Highlight toevoegen")}`;
      }

      document.getElementById("delete-highlight-button").addEventListener("click", async (event) => {
        const button = event.currentTarget;
        const highlight = highlights.find((item) => item.id === editingId);
        if (!authenticated || !highlight) return;
        if (!window.confirm(t("Weet je zeker dat je highlight “{name}” wilt verwijderen? Dit kan niet ongedaan worden gemaakt.", { name: highlight.name }))) return;
        button.disabled = true;
        try {
          if (!await deleteHighlight(highlight.id)) return;
          highlights = highlights.filter((item) => item.id !== highlight.id);
          closeEditor();
          render();
          setSyncStatus(t("Highlight verwijderd."), "shared");
        } finally {
          button.disabled = false;
        }
      });

      function startPlacement() {
        placementMode = true;
        hint.textContent = t("Klik op de kaart om de highlightlocatie te kiezen.");
        hint.classList.add("visible");
        map.getContainer().style.cursor = "crosshair";
        movePinButton.textContent = t("Annuleren");
      }

      function stopPlacement() {
        placementMode = null;
        hint.classList.remove("visible");
        map.getContainer().style.cursor = "";
        if (!editor.hidden) {
          movePinButton.textContent = t(editingId ? "Locatie op kaart aanpassen" : "Of kies locatie op kaart");
        }
      }

      function setPendingLocation(lat, lng) {
        pendingLocation = { lat, lng };
        selectedLocationLayer.clearLayers();
        L.circleMarker([lat, lng], {
          radius: 8,
          color: "#fff",
          weight: 3,
          fillColor: "#526443",
          fillOpacity: 1
        }).addTo(selectedLocationLayer);
      }

      function renderLocationResults(results) {
        locationResults.replaceChildren();
        results.forEach((result, index) => {
          const button = document.createElement("button");
          button.className = "location-result";
          button.type = "button";
          button.dataset.locationIndex = String(index);
          const title = document.createElement("strong");
          title.textContent = result.name || result.display_name;
          const address = document.createElement("span");
          address.textContent = result.display_name;
          button.append(title, address);
          locationResults.append(button);
        });
      }

      async function searchPlaces() {
        if (locationSearchButton.disabled) return;
        const query = locationSearchInput.value.trim();
        if (query.length < 2) {
          locationStatus.textContent = t("Vul minstens twee tekens in om een plek te zoeken.");
          locationResults.replaceChildren();
          return;
        }

        const cacheKey = query.toLocaleLowerCase(getLang());
        let results = geocodeCache.get(cacheKey);
        if (!results) {
          const elapsed = Date.now() - lastGeocodeRequestAt;
          if (elapsed < 1000) {
            locationStatus.textContent = t("Wacht even voordat je opnieuw zoekt.");
            return;
          }

          geocodeRequestController?.abort();
          const controller = new AbortController();
          geocodeRequestController = controller;
          locationSearchButton.disabled = true;
          locationStatus.textContent = t("Locaties zoeken…");
          const params = new URLSearchParams({
            q: query,
            format: "jsonv2",
            limit: "5",
            countrycodes: "am",
            "accept-language": "nl,en"
          });
          lastGeocodeRequestAt = Date.now();
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
              headers: { Accept: "application/json" },
              signal: controller.signal
            });
            if (!response.ok) throw new Error(t("Locatie zoeken is mislukt ({status}).", { status: response.status }));
            const matches = await response.json();
            results = Array.isArray(matches)
              ? matches
                  .filter((match) => match && typeof match === "object")
                  .map((match) => ({
                    name: typeof match.name === "string" ? match.name : "",
                    display_name: typeof match.display_name === "string" ? match.display_name : "",
                    lat: Number(match.lat),
                    lng: Number(match.lon)
                  }))
                  .filter((match) =>
                    match.display_name && Number.isFinite(match.lat) && Number.isFinite(match.lng)
                  )
              : [];
            geocodeCache.set(cacheKey, results);
          } catch (error) {
            if (error.name === "AbortError") return;
            console.error("Locaties zoeken is mislukt.", error);
            locationStatus.textContent = t("Locaties zoeken is tijdelijk niet beschikbaar. Probeer het later opnieuw.");
            return;
          } finally {
            if (geocodeRequestController === controller) {
              locationSearchButton.disabled = false;
              geocodeRequestController = null;
            }
          }
        }

        if (locationSearchInput.value.trim().toLocaleLowerCase(getLang()) !== cacheKey) return;
        if (results.length === 0) {
          locationResults.replaceChildren();
          locationStatus.textContent = t("Geen plekken gevonden in Armenië. Probeer een andere zoekterm.");
          return;
        }
        renderLocationResults(results);
        locationStatus.textContent = t("Kies een resultaat om de kaart naar die plek te verplaatsen.");
      }

      locationSearchButton.addEventListener("click", searchPlaces);
      locationSearchInput.addEventListener("input", () => {
        geocodeRequestController?.abort();
        geocodeRequestController = null;
        locationSearchButton.disabled = false;
        locationResults.replaceChildren();
        locationStatus.textContent = t("Druk op Zoek om plekken in Armenië te vinden.");
      });
      locationSearchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          searchPlaces();
        }
      });

      locationResults.addEventListener("click", (event) => {
        const button = event.target.closest("[data-location-index]");
        if (!button) return;
        const result = geocodeCache
          .get(locationSearchInput.value.trim().toLocaleLowerCase(getLang()))?.[Number(button.dataset.locationIndex)];
        if (!result) return;
        setPendingLocation(result.lat, result.lng);
        if (!nameInput.value.trim()) nameInput.value = (result.name || result.display_name).slice(0, 80);
        addressInput.value = result.display_name.slice(0, 200);
        map.flyTo([result.lat, result.lng], Math.max(map.getZoom(), 14));
        locationStatus.textContent = editingId
          ? t("Locatie gekozen. Bewaar de highlight om de locatie bij te werken.")
          : t("Locatie gekozen. Bewaar de highlight om deze plek op de kaart toe te voegen.");
      });

      addButton.addEventListener("click", () => {
        if (serverAvailable && !authenticated) return;
        if (!editor.hidden) {
          if (editingId === null) closeEditor();
          return;
        }
        showEditor();
        addButton.innerHTML = `<span class="plus" aria-hidden="true">×</span> ${t("Annuleren")}`;
      });

      movePinButton.addEventListener("click", () => {
        if (placementMode) {
          stopPlacement();
          return;
        }
        startPlacement();
      });

      map.on("click", (event) => {
        if (suppressNextMapClick) {
          suppressNextMapClick = false;
          return;
        }
        if (placementMode) {
          setPendingLocation(event.latlng.lat, event.latlng.lng);
          stopPlacement();
          locationStatus.textContent = editingId
            ? t("Locatie gekozen. Bewaar de highlight om de locatie bij te werken.")
            : t("Locatie gekozen. Bewaar de highlight om deze plek op de kaart toe te voegen.");
          return;
        }

        showElevationAt(event.latlng);
      });

      editor.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!authenticated) {
          setSyncStatus(t("Log in om wijzigingen aan te brengen."), "error");
          return;
        }
        syncRichEditors(editor);
        const name = nameInput.value.trim();
        if (!name) {
          nameInput.focus();
          return;
        }
        const existing = highlights.find((item) => item.id === editingId);
        if (!existing && !pendingLocation) {
          if (colorInput.value === ROUTE_CATEGORY_COLOR && routeLocationMethod === "gpx") {
            routeLocationMethod = "manual";
            updateRouteLocationMethodUI();
          }
          locationStatus.textContent = t("Zoek een plek of kies de locatie op de kaart voordat je de highlight bewaart.");
          locationSearchInput.focus();
          return;
        }
        const description = descriptionInput.value.trim();
        const routeStatus = routeStatusInput.value;
        const routeExternalUrl = routeExternalUrlInput.value.trim();
        if (existing) {
          existing.name = name;
          existing.address = addressInput.value.trim();
          existing.description = description;
          existing.color = colorInput.value;
          if (pendingLocation) {
            existing.lat = pendingLocation.lat;
            existing.lng = pendingLocation.lng;
          }
        } else if (pendingLocation) {
          const duplicate = highlights.find(
            (item) => item.name.trim().toLocaleLowerCase(getLang()) === name.toLocaleLowerCase(getLang())
          );
          if (duplicate && !window.confirm(
            t("Er bestaat al een highlight met de naam “{name}”. Wil je toch een nieuwe, aparte highlight met deze naam toevoegen?", { name: duplicate.name })
          )) {
            return;
          }
          highlights.push({
            id: `place-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name,
            address: addressInput.value.trim(),
            description,
            created_by: currentUser || "Benoit",
            color: colorInput.value,
            photos: [],
            ...pendingLocation
          });
        }
        const savedHighlight = existing || highlights[highlights.length - 1];
        savedHighlight.routeStatus = routeStatus;
        savedHighlight.routeExternalUrl = routeExternalUrl;
        if (!existing) {
          editingId = savedHighlight.id;
          editorHeading.textContent = t("Highlight bewerken");
        }
        const submitButton = editor.querySelector(".save-button");
        submitButton.disabled = true;
        try {
          if (!await saveHighlight(savedHighlight)) {
            throw new Error(t("De highlight kon niet worden opgeslagen. Controleer de verbindingsmelding."));
          }
          if (colorInput.value === ROUTE_CATEGORY_COLOR) {
            if (pendingRouteGpxFile) {
              await uploadHighlightGpx(savedHighlight.id, pendingRouteGpxFile);
              pendingRouteGpxFile = null;
              highlightGpxInput.value = "";
              highlightGpxPreview.textContent = "";
              routeTrackCache.delete(savedHighlight.id);
            } else if (routeGpxRemoveInput.checked) {
              await deleteHighlightGpx(savedHighlight.id);
              routeGpxRemoveInput.checked = false;
              routeTrackCache.delete(savedHighlight.id);
            }
          }
          while (pendingHighlightPhotos.length) {
            const photo = pendingHighlightPhotos[0];
            await uploadHighlightPhoto(savedHighlight.id, {
              id: photo.id,
              ...await compressTimelinePhoto(photo.file)
            });
            pendingHighlightPhotos.shift();
            URL.revokeObjectURL(photo.localUrl);
            await refreshSharedHighlights();
            renderHighlightPhotoPreviews(highlights.find((item) => item.id === editingId));
          }
          await refreshSharedHighlights();
          closeEditor();
          render();
          setSyncStatus(t("Highlight en foto’s zijn bewaard."), "shared");
        } catch (error) {
          setSyncStatus(error.message, "error");
        } finally {
          submitButton.disabled = false;
        }
      });

      document.getElementById("cancel-editor").addEventListener("click", closeEditor);

      list.addEventListener("click", (event) => {
        const button = event.target.closest("[data-edit]");
        if (!button) return;
        event.stopPropagation();
        if (!authenticated) return;
        const highlight = highlights.find((item) => item.id === button.dataset.edit);
        if (highlight) showEditor(highlight);
      });

      map.on("popupopen", (event) => {
        const popup = event.popup.getElement();
        if (popup.classList.contains("highlight-detail-popup")) {
          map.getContainer().append(popup);
        }
        if (popup.classList.contains("highlight-detail-popup")) {
          const content = popup.querySelector(".leaflet-popup-content");
          content.style.maxWidth = `${Math.max(180, map.getSize().x - 64)}px`;
          content.style.maxHeight = `${Math.max(120, map.getSize().y - 80)}px`;
        }
        const popupActions = popup.querySelector(".popup-actions");
        const editButton = popup.querySelector("[data-edit]");
        if (popupActions) popupActions.hidden = !authenticated;
        if (editButton) {
          editButton.addEventListener("click", () => {
            if (!authenticated) return;
            const highlight = highlights.find((item) => item.id === editButton.dataset.edit);
            if (highlight) showEditor(highlight);
            map.closePopup();
          });
        }
        popup.querySelectorAll("[data-comment-form]").forEach((form) => {
          form.addEventListener("submit", async (submitEvent) => {
            submitEvent.preventDefault();
            if (!signedIn) return;
            const content = new FormData(form).get("content");
            const submitButton = form.querySelector("button[type=submit]");
            if (typeof content !== "string" || !content.trim()) return;
            submitButton.disabled = true;
            try {
              await apiRequest("highlight-comment", {
                method: "POST",
                body: JSON.stringify({ highlightId: form.dataset.commentForm, content })
              });
              await refreshSharedHighlights();
              setSyncStatus(t("Opmerking geplaatst."), "shared");
            } catch (error) {
              setSyncStatus(error.message, "error");
              submitButton.disabled = false;
            }
          });
        });
        map.on("resize", () => {
          const content = map.getContainer().querySelector(".highlight-detail-popup .leaflet-popup-content");
          if (!content) return;
          content.style.maxWidth = `${Math.max(180, map.getSize().x - 64)}px`;
          content.style.maxHeight = `${Math.max(120, map.getSize().y - 80)}px`;
        });
      });

