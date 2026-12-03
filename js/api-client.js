      let highlights = loadHighlights();
      const localHighlightsAtStart = highlights.map((item) => ({ ...item }));
      function loadHighlights() {
        try {
          const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
          if (saved && saved.version === 2 && Array.isArray(saved.highlights)) {
            return normalizeHighlights(stripReactionUsers(saved.highlights));
          }
          if (Array.isArray(saved)) {
            return normalizeHighlights(stripReactionUsers([
              starterHighlight,
              sevanHighlight,
              ...saved.filter((item) => item && item.id !== starterHighlight.id && item.id !== sevanHighlight.id)
            ]));
          }
        } catch (error) {
          console.warn("Opgeslagen highlights konden niet worden gelezen.", error);
        }
        return normalizeHighlights([starterHighlight, sevanHighlight]);
      }

      function normalizeHighlights(items) {
        return items
          .filter((item) => item && typeof item.id === "string" && typeof item.name === "string")
          .map((item) => ({
            ...item,
            address: typeof item.address === "string" ? item.address : "",
            description: typeof item.description === "string" ? item.description : "",
            created_by: typeof item.created_by === "string" && item.created_by
              ? item.created_by
              : item.name.toLocaleLowerCase("nl").includes("parz lake") ? "Joeri" : "Benoit",
            photos: Array.isArray(item.photos) ? item.photos.map((photo) => ({ ...photo, highlight: true })) : [],
            comments: Array.isArray(item.comments) ? item.comments : [],
            reactions: Array.isArray(item.reactions) ? item.reactions : [],
            color: HIGHLIGHT_CATEGORIES.some((category) => category.color === item.color)
              ? item.color
              : DEFAULT_PIN_COLOR
          }));
      }

      function saveHighlights() {
        try {
          const highlightsForStorage = stripReactionUsers(highlights);
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, highlights: highlightsForStorage }));
        } catch (error) {
          console.error("Highlights konden niet op dit apparaat worden bewaard.", error);
          window.alert("Je highlight kon niet worden bewaard. Controleer de opslaginstellingen van je browser.");
        }
      }

      function stripReactionUsers(items) {
        return items.map((item) => ({
          ...item,
          reactions: (item.reactions || []).map(({ users, ...reaction }) => reaction)
        }));
      }

      function setSyncStatus(message, state = "") {
        syncStatus.textContent = message;
        syncStatus.className = `sync-status ${state}`;
      }

      async function apiRequest(action, options = {}, query = {}) {
        const headers = { ...options.headers };
        if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
        if (options.body && csrfToken) headers["X-CSRF-Token"] = csrfToken;
        const url = new URL("api.php", window.location.href);
        url.searchParams.set("action", action);
        Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, String(value)));
        const response = await fetch(url.toString(), {
          credentials: "same-origin",
          ...options,
          headers
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          const error = new Error(result.error || `Serverfout (${response.status})`);
          error.status = response.status;
          throw error;
        }
        return result;
      }

      function trackVisit() {
        apiRequest("track-visit", {
          method: "POST",
          body: JSON.stringify({ path: window.location.pathname + window.location.hash })
        }).catch((error) => {
          console.error("Bezoek kon niet worden geregistreerd.", error);
        });
      }

