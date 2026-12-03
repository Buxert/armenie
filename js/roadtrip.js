      function setRoadtripVisibility(visible) {
        roadtripVisible = visible && authenticated;
        if (roadtripVisible) roadtripLayer.addTo(map);
        else map.removeLayer(roadtripLayer);
      }

      async function loadRoadtripRoute() {
        if (!authenticated) {
          roadtripLayer.clearLayers();
          roadtripStops.clear();
          setRoadtripVisibility(false);
          return;
        }
        roadtripStatus.textContent = "Routepunten laden…";
        try {
          const result = await apiRequest("roadtrip");
          if (!Array.isArray(result.stops) || !Array.isArray(result.highlights)) {
            throw new Error("De routegegevens hebben een ongeldig formaat.");
          }
          roadtripStops = new Map(result.stops.map((stop) => [stop.routeId, stop]));
          highlights = normalizeHighlights(result.highlights);
          saveHighlights();
          render();

          const orderedStops = ROADTRIP_DRIVING_WAYPOINTS.map((id) => roadtripStops.get(id));
          if (orderedStops.some((stop) => !stop)) {
            throw new Error("Een of meer routehighlights ontbreken.");
          }
          const coordinates = orderedStops.map((stop) => `${stop.lng},${stop.lat}`).join(";");
          const params = new URLSearchParams({
            overview: "full",
            geometries: "geojson",
            steps: "false",
            alternatives: "false"
          });
          const routeController = new AbortController();
          const routeTimeout = window.setTimeout(() => routeController.abort(), 20000);
          let routeData;
          try {
            const response = await fetch(
              `https://router.project-osrm.org/route/v1/driving/${coordinates}?${params}`,
              { signal: routeController.signal }
            );
            if (!response.ok) throw new Error(`De routeplanner antwoordde met fout ${response.status}.`);
            routeData = await response.json();
          } finally {
            window.clearTimeout(routeTimeout);
          }
          const route = routeData.routes?.[0];
          if (routeData.code !== "Ok" || !route || !Array.isArray(route.geometry?.coordinates)) {
            throw new Error("De routeplanner kon geen autoroute langs alle stops vinden.");
          }

          roadtripLayer.clearLayers();
          const routeLine = L.polyline(
            route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
            { color: "#526443", weight: 5, opacity: 0.82 }
          ).addTo(roadtripLayer);
          const distance = (route.distance / 1000).toLocaleString("nl-NL", { maximumFractionDigits: 0 });
          const hours = Math.floor(route.duration / 3600);
          const minutes = Math.round((route.duration % 3600) / 60);
          const duration = hours > 0 ? `${hours} uur ${minutes} min` : `${minutes} min`;
          routeLine.bindPopup(
            `<strong>Zuid-Armenië roadtrip</strong><br>${distance} km · circa ${duration} rijden, exclusief stops.`
          );
          roadtripStatus.textContent = `${distance} km · circa ${duration} rijden, exclusief stops.`;
          setRoadtripVisibility(roadtripFilter.checked);
          if (roadtripVisible) {
            map.fitBounds(roadtripLayer.getBounds(), { padding: [32, 32], maxZoom: 8 });
          }
        } catch (error) {
          console.error("De roadtriproute kon niet worden geladen.", error);
          roadtripLayer.clearLayers();
          roadtripStatus.textContent = `Route niet beschikbaar: ${error.message}`;
        }
      }

      roadtripFilter.addEventListener("change", () => setRoadtripVisibility(roadtripFilter.checked));
