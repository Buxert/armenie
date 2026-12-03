      function updateAuthenticationUI() {
        loginForm.hidden = !serverAvailable || signedIn;
        loginOpenButton.hidden = signedIn;
        loginOpenButton.disabled = !serverAvailable;
        loginOpenButton.title = serverAvailable ? "" : "Inloggen is niet beschikbaar zolang de database niet bereikbaar is.";
        registerHeaderButton.hidden = signedIn;
        registerHeaderButton.disabled = !serverAvailable;
        registerHeaderButton.title = serverAvailable ? "" : "Registreren is niet beschikbaar zolang de database niet bereikbaar is.";
        logoutButton.hidden = !signedIn;
        currentUserLabel.hidden = !signedIn;
        currentUserLabel.textContent = signedIn ? `Ingelogd als ${currentUser}.` : "";
        currentUserLabel.disabled = !authenticated;
        currentUserLabel.setAttribute("aria-haspopup", authenticated ? "menu" : "false");
        if (!authenticated) {
          accountMenu.classList.remove("open");
          currentUserLabel.setAttribute("aria-expanded", "false");
        }
        if (!signedIn && adminDialog.open) adminDialog.close();
        if (!signedIn && statsDialog.open) statsDialog.close();
        const wasGuestMode = app.classList.contains("guest-mode");
        app.classList.toggle("guest-mode", !authenticated);
        if (wasGuestMode !== !authenticated) {
          window.requestAnimationFrame(() => map.invalidateSize({ pan: false }));
        }
        addButton.disabled = !authenticated;
        if (!authenticated) {
          roadtripStatus.textContent = "Log in om de volledige kaart en route te beheren.";
          setTimelineStatus("Openbare reisplanning met geplande en bezochte highlights.");
          setRoadtripVisibility(false);
        }
        document.querySelectorAll(".highlight-actions, .popup-actions").forEach((actions) => {
          actions.hidden = !authenticated;
        });
        document.querySelectorAll(".highlight-comment-form").forEach((form) => {
          form.hidden = !signedIn;
        });
        if (signedIn && loginDialog.open) loginDialog.close();
        renderHelpfulLinks();
      }

      function showLoginForm(form) {
        loginForm.hidden = form !== "login";
        registerForm.hidden = form !== "register";
        passwordResetRequestForm.hidden = form !== "request";
        passwordResetForm.hidden = form !== "reset";
        inviteAcceptForm.hidden = form !== "invite";
        loginHeading.textContent = form === "login"
          ? "Inloggen"
          : form === "register"
            ? "Account aanmaken"
            : form === "request"
              ? "Wachtwoord vergeten"
              : form === "invite" ? "Account activeren" : "Nieuw wachtwoord";
      }

      currentUserLabel.addEventListener("click", () => {
        if (currentUserLabel.disabled) return;
        const open = accountMenu.classList.toggle("open");
        currentUserLabel.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", (event) => {
        if (!accountMenu.contains(event.target)) {
          accountMenu.classList.remove("open");
          currentUserLabel.setAttribute("aria-expanded", "false");
        }
      });
      adminPanelOpenButton.addEventListener("click", () => {
        accountMenu.classList.remove("open");
        currentUserLabel.setAttribute("aria-expanded", "false");
        adminDialog.showModal();
        loadAccounts();
      });
      adminCloseButton.addEventListener("click", () => adminDialog.close());

      statsOpenButton.addEventListener("click", () => {
        accountMenu.classList.remove("open");
        currentUserLabel.setAttribute("aria-expanded", "false");
        statsDialog.showModal();
        loadStats();
      });
      statsCloseButton.addEventListener("click", () => statsDialog.close());

      loginOpenButton.addEventListener("click", () => {
        if (!serverAvailable || signedIn) return;
        showLoginForm("login");
        loginDialog.showModal();
        usernameInput.focus();
      });

      loginCloseButton.addEventListener("click", () => loginDialog.close());
      function openRegistrationDialog() {
        if (!serverAvailable || signedIn) return;
        registerForm.reset();
        registerStatus.hidden = true;
        showLoginForm("register");
        loginDialog.showModal();
        registerName.focus();
      }
      registerHeaderButton.addEventListener("click", openRegistrationDialog);
      registerOpenButton.addEventListener("click", openRegistrationDialog);
      registerCancelButton.addEventListener("click", () => {
        showLoginForm("login");
        usernameInput.focus();
      });
      forgotPasswordButton.addEventListener("click", () => {
        passwordResetRequestForm.reset();
        passwordResetRequestStatus.hidden = true;
        showLoginForm("request");
        passwordResetEmail.focus();
      });
      passwordResetCancelButton.addEventListener("click", () => {
        showLoginForm("login");
        usernameInput.focus();
      });
      passwordResetBackButton.addEventListener("click", () => {
        showLoginForm("login");
        loginError.hidden = true;
        usernameInput.focus();
      });

      passwordResetRequestForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        passwordResetRequestStatus.hidden = true;
        const submitButton = passwordResetRequestForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        try {
          const result = await apiRequest("password-reset-request", {
            method: "POST",
            body: JSON.stringify({ email: passwordResetEmail.value })
          });
          passwordResetRequestStatus.textContent = result.message;
          passwordResetRequestStatus.className = "login-error success";
          passwordResetRequestStatus.hidden = false;
        } catch (error) {
          passwordResetRequestStatus.textContent = error.message;
          passwordResetRequestStatus.className = "login-error";
          passwordResetRequestStatus.hidden = false;
        } finally {
          submitButton.disabled = false;
        }
      });

      passwordResetForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        passwordResetStatus.hidden = true;
        const password = passwordResetNew.value;
        if (password !== passwordResetConfirm.value) {
          passwordResetStatus.textContent = "De wachtwoorden zijn niet hetzelfde.";
          passwordResetStatus.className = "login-error";
          passwordResetStatus.hidden = false;
          return;
        }
        if (new TextEncoder().encode(password).length > 72) {
          passwordResetStatus.textContent = "Het wachtwoord mag maximaal 72 bytes bevatten.";
          passwordResetStatus.className = "login-error";
          passwordResetStatus.hidden = false;
          return;
        }

        const submitButton = passwordResetForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        try {
          await apiRequest("password-reset-complete", {
            method: "POST",
            body: JSON.stringify({ token: resetToken, password })
          });
          resetToken = "";
          passwordResetForm.reset();
          const url = new URL(window.location.href);
          url.searchParams.delete("reset");
          url.searchParams.set("password-changed", "1");
          window.location.replace(`${url.pathname}${url.search}${url.hash}`);
        } catch (error) {
          passwordResetStatus.textContent = error.message;
          passwordResetStatus.className = "login-error";
          passwordResetStatus.hidden = false;
        } finally {
          submitButton.disabled = false;
        }
      });

      inviteAcceptForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        inviteAcceptStatus.hidden = true;
        const password = inviteAcceptPassword.value;
        if (password !== inviteAcceptConfirm.value) {
          inviteAcceptStatus.textContent = "De wachtwoorden zijn niet hetzelfde.";
          inviteAcceptStatus.className = "login-error";
          inviteAcceptStatus.hidden = false;
          return;
        }
        if (new TextEncoder().encode(password).length > 72) {
          inviteAcceptStatus.textContent = "Het wachtwoord mag maximaal 72 bytes bevatten.";
          inviteAcceptStatus.className = "login-error";
          inviteAcceptStatus.hidden = false;
          return;
        }

        const submitButton = inviteAcceptForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        try {
          const result = await apiRequest("account-invite-accept", {
            method: "POST",
            body: JSON.stringify({ token: inviteToken, password })
          });
          inviteToken = "";
          inviteAcceptForm.reset();
          const url = new URL(window.location.href);
          url.searchParams.delete("invite");
          window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
          signedIn = Boolean(result.authenticated);
          authenticated = Boolean(result.canEdit);
          currentUser = result.user;
          csrfToken = result.csrfToken;
          updateAuthenticationUI();
          if (timelineDays.length > 0) renderTimeline();
          await refreshSharedHighlights();
          await loadTimeline();
          setSyncStatus("Account geactiveerd. Je kunt nu reageren op de reis, highlights en foto’s.", "shared");
        } catch (error) {
          inviteAcceptStatus.textContent = error.message;
          inviteAcceptStatus.className = "login-error";
          inviteAcceptStatus.hidden = false;
        } finally {
          submitButton.disabled = false;
        }
      });

      loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        loginError.hidden = true;
        loginError.className = "login-error";
        try {
          const result = await apiRequest("login", {
            method: "POST",
            body: JSON.stringify({ username: usernameInput.value, password: passwordInput.value })
          });
          signedIn = Boolean(result.authenticated);
          authenticated = Boolean(result.canEdit);
          currentUser = result.user;
          csrfToken = result.csrfToken;
          passwordInput.value = "";
          updateAuthenticationUI();
          if (timelineDays.length > 0) renderTimeline();
          const sharedResult = await refreshSharedHighlights();
          if (authenticated) {
            await migrateLocalHighlightsIfNeeded(sharedResult);
            await loadRoadtripRoute();
          }
          await loadTimeline();
          if (authenticated) await loadHelpfulLinks();
          setSyncStatus(authenticated
            ? "Verbonden met de gedeelde kaart."
            : "Ingelogd. Je kunt nu reageren op de reis, highlights en foto’s.", "shared");
        } catch (error) {
          loginError.textContent = error.message;
          loginError.hidden = false;
        }
      });

      registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        registerStatus.hidden = true;
        const submitButton = registerForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        try {
          const result = await apiRequest("register", {
            method: "POST",
            body: JSON.stringify({
              name: registerName.value,
              email: registerEmail.value,
              password: registerPassword.value
            })
          });
          signedIn = Boolean(result.authenticated);
          authenticated = Boolean(result.canEdit);
          currentUser = result.user;
          csrfToken = result.csrfToken;
          registerForm.reset();
          updateAuthenticationUI();
          if (timelineDays.length > 0) renderTimeline();
          await refreshSharedHighlights();
          await loadTimeline();
          setSyncStatus("Account aangemaakt. Je kunt nu reageren op de reis, highlights en foto’s.", "shared");
        } catch (error) {
          registerStatus.textContent = error.message;
          registerStatus.className = "login-error";
          registerStatus.hidden = false;
        } finally {
          submitButton.disabled = false;
        }
      });

      logoutButton.addEventListener("click", async () => {
        let result;
        try {
          result = await apiRequest("logout", { method: "POST", body: "{}" });
        } catch (error) {
          console.error("Uitloggen bij de gedeelde kaart is mislukt.", error);
          setSyncStatus(`Uitloggen is mislukt: ${error.message}`, "error");
          return;
        }
        authenticated = false;
        signedIn = false;
        currentUser = "";
        csrfToken = result.csrfToken;
        map.closePopup();
        closeEditor();
        stopPlacement();
        updateAuthenticationUI();
        if (timelineDays.length > 0) renderTimeline();
        render();
        helpfulLinks = [];
        renderHelpfulLinks();
        try {
          await Promise.all([refreshSharedHighlights(), loadTimeline()]);
          setSyncStatus("Uitgelogd. Je ziet alleen highlights die aan een reisdag zijn gekoppeld.", "shared");
        } catch (error) {
          setSyncStatus(`De openbare reisplanning kon niet worden ververst: ${error.message}`, "error");
        }
      });

