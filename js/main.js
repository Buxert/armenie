      render();
      initializeSharedDatabase();
      window.setInterval(refreshIfIdle, 300000);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") refreshIfIdle();
      });
