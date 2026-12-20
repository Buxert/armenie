      let highlights = [];

      function normalizeHighlights(items) {
        return items
          .filter((item) => item && typeof item.id === "string" && typeof item.name === "string")
          .map((item) => ({
            ...item,
            address: typeof item.address === "string" ? item.address : "",
            description: typeof item.description === "string" ? item.description : "",
            created_by: typeof item.created_by === "string" && item.created_by ? item.created_by : "",
            photos: Array.isArray(item.photos) ? item.photos.map((photo) => ({ ...photo, highlight: true })) : [],
            comments: Array.isArray(item.comments) ? item.comments : [],
            reactions: Array.isArray(item.reactions) ? item.reactions : [],
            color: HIGHLIGHT_CATEGORIES.some((category) => category.color === item.color)
              ? item.color
              : DEFAULT_PIN_COLOR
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
        url.searchParams.set("lang", getLang());
        Object.entries(query).forEach(([key, value]) => url.searchParams.set(key, String(value)));
        const response = await fetch(url.toString(), {
          credentials: "same-origin",
          ...options,
          headers
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          const error = new Error(result.error || t("Serverfout ({status})", { status: response.status }));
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

