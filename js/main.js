      render();
      initializeSharedDatabase();
      window.setInterval(refreshIfIdle, 300000);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") refreshIfIdle();
      });
      window.addEventListener("pageshow", (event) => {
        if (event.persisted) refreshIfIdle();
      });

      document.addEventListener("langchange", () => {
        render();
        if (timelineDays.length > 0) renderTimeline();
        renderHelpfulLinks();
        updateAuthenticationUI();
        showLoginForm(currentLoginForm);
        const layerNames = {
          map: { name: "Kaart", title: "OPENSTREETMAP" },
          satellite: { name: "Satelliet", title: "SATELLIET" },
          terrain: { name: "Terrein", title: "TERREIN" },
          elevation: { name: "Hoogtemeters", title: "HOOGTEMETERS" }
        };
        const activeLayer = layerNames[baseMapToggle.dataset.baseMap] || layerNames.map;
        baseMapToggle.querySelector(".base-map-toggle-label").textContent = t(activeLayer.name);
        mapLabel.innerHTML = `${t("ARMENIË")} <span aria-hidden="true">·</span> ${t(activeLayer.title)}<small>${t("Ctrl + scroll om in te zoomen")}</small>`;
        photoLightbox.querySelector(".timeline-photo-lightbox-close").setAttribute("aria-label", t("Foto sluiten"));
        photoLightbox.querySelector(".timeline-photo-lightbox-prev").setAttribute("aria-label", t("Vorige foto"));
        photoLightbox.querySelector(".timeline-photo-lightbox-next").setAttribute("aria-label", t("Volgende foto"));
      });
