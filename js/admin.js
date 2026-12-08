      function renderAdminAccounts(result) {
        adminAdminList.replaceChildren();
        (result.admins || []).forEach((admin) => {
          const item = document.createElement("div");
          item.className = "admin-admin";
          const youSuffix = admin.username === currentUser ? " (jij)" : "";
          item.innerHTML = `<strong>${escapeHtml(admin.username)}</strong>${escapeHtml(youSuffix)} — ${escapeHtml(admin.email || "Geen e-mailadres ingesteld")}`;
          adminAdminList.append(item);
        });

        adminGuestList.replaceChildren();
        (result.guests || []).forEach((guest) => {
          const item = document.createElement("div");
          item.className = "admin-guest";
          item.dataset.email = guest.email;
          const info = document.createElement("div");
          info.className = "admin-guest-info";
          info.innerHTML = `<strong>${escapeHtml(guest.name)}</strong> · ${escapeHtml(guest.email)}<br>Aangemaakt op ${escapeHtml(formatAdminTimestamp(guest.createdAt))} · ${Number(guest.reactionCount) || 0} reacties, ${Number(guest.commentCount) || 0} opmerkingen`;
          item.append(info);
          const actions = document.createElement("div");
          actions.className = "admin-guest-actions";
          actions.innerHTML = `<button type="button" data-edit-guest="${escapeHtml(guest.email)}">Bewerken</button><button type="button" data-delete-guest="${escapeHtml(guest.email)}">Verwijderen</button>`;
          item.append(actions);
          const editForm = document.createElement("form");
          editForm.className = "admin-guest-edit-form";
          editForm.hidden = true;
          editForm.innerHTML = `<label class="login-label">Naam<input name="name" type="text" maxlength="20" value="${escapeHtml(guest.name)}" required></label><label class="login-label">E-mailadres<input name="email" type="email" maxlength="254" value="${escapeHtml(guest.email)}" required></label><div class="admin-guest-edit-form-actions"><button type="submit">Opslaan</button><button type="button" data-cancel-edit-guest>Annuleren</button></div>`;
          item.append(editForm);
          const deleteForm = document.createElement("form");
          deleteForm.className = "admin-guest-delete-form";
          deleteForm.hidden = true;
          deleteForm.innerHTML = `<p class="login-help">Typ <strong>${escapeHtml(guest.name)}</strong> om het verwijderen te bevestigen.</p><input type="text" data-confirm-delete-name required><div class="admin-guest-delete-form-actions"><button type="submit" disabled>Definitief verwijderen</button><button type="button" data-cancel-delete-guest>Annuleren</button></div>`;
          item.append(deleteForm);
          adminGuestList.append(item);
        });
        if (!result.guests || result.guests.length === 0) {
          const empty = document.createElement("p");
          empty.className = "login-help";
          empty.textContent = "Nog geen gastaccounts.";
          adminGuestList.append(empty);
        }

        adminInvitationList.replaceChildren();
        (result.invitations || []).forEach((invitation) => {
          const item = document.createElement("div");
          item.className = "admin-invitation";
          item.dataset.email = invitation.email;
          const info = document.createElement("div");
          info.className = "admin-invitation-info";
          info.innerHTML = `<strong>${escapeHtml(invitation.name)}</strong> · ${escapeHtml(invitation.email)}<br>Verloopt op ${escapeHtml(formatAdminExpiry(invitation.expiresAt))}`;
          item.append(info);
          const actions = document.createElement("div");
          actions.className = "admin-invitation-actions";
          actions.innerHTML = `<button type="button" data-resend-invite="${escapeHtml(invitation.email)}">Opnieuw versturen</button><button type="button" data-cancel-invite="${escapeHtml(invitation.email)}">Intrekken</button>`;
          item.append(actions);
          adminInvitationList.append(item);
        });
        if (!result.invitations || result.invitations.length === 0) {
          const empty = document.createElement("p");
          empty.className = "login-help";
          empty.textContent = "Geen openstaande uitnodigingen.";
          adminInvitationList.append(empty);
        }
      }

      async function loadAccounts() {
        adminStatus.hidden = true;
        adminScrollTodayToggle.checked = scrollToTodayEnabled;
        adminPlanningVisibilityToggle.checked = planningVisibleToGuests;
        adminHighlightsPlannedVisibilityToggle.checked = plannedHighlightsVisibleToGuests;
        adminHighlightsTipsVisibilityToggle.checked = tipsHighlightsVisibleToGuests;
        try {
          const result = await apiRequest("accounts-list");
          renderAdminAccounts({
            admins: result.admins,
            guests: (result.guests || []).map((guest) => ({
              email: guest.email,
              name: guest.display_name,
              createdAt: guest.created_at,
              commentCount: guest.commentCount,
              reactionCount: guest.reactionCount
            })),
            invitations: (result.invitations || []).map((invitation) => ({
              email: invitation.email,
              name: invitation.display_name,
              expiresAt: invitation.expires_at,
              createdAt: invitation.created_at
            }))
          });
        } catch (error) {
          adminStatus.textContent = error.message;
          adminStatus.hidden = false;
        }
      }

      function renderStatsBreakdown(container, rows, labelKey, emptyText) {
        container.replaceChildren();
        if (!rows.length) {
          const empty = document.createElement("p");
          empty.className = "stats-empty";
          empty.textContent = emptyText;
          container.append(empty);
          return;
        }
        rows.forEach((row) => {
          const item = document.createElement("div");
          item.className = "stats-breakdown-row";
          const label = document.createElement("span");
          label.textContent = row[labelKey] || "Onbekend";
          const count = document.createElement("strong");
          count.textContent = String(row.total);
          item.append(label, count);
          container.append(item);
        });
      }

      async function loadStats() {
        statsStatus.hidden = true;
        statsContent.hidden = true;
        try {
          const result = await apiRequest("stats-summary");
          statsCards.replaceChildren();
          [
            { value: result.totalSessions, label: "Bezoeken" },
            { value: result.uniqueVisitors, label: "Unieke bezoekers" },
            { value: result.newSessions, label: "Nieuwe bezoeken" },
            { value: result.returningSessions, label: "Terugkerende bezoeken" },
            { value: result.totalPageviews, label: "Paginaweergaven" },
            { value: formatStatsDuration(result.avgDurationSeconds || 0), label: "Gem. sessieduur" }
          ].forEach(({ value, label }) => {
            const card = document.createElement("div");
            card.className = "stats-card";
            const valueEl = document.createElement("span");
            valueEl.className = "stats-card-value";
            valueEl.textContent = String(value);
            const labelEl = document.createElement("span");
            labelEl.className = "stats-card-label";
            labelEl.textContent = label;
            card.append(valueEl, labelEl);
            statsCards.append(card);
          });

          renderStatsBreakdown(statsDevices, result.deviceBreakdown || [], "device", "Nog geen apparaatgegevens.");
          renderStatsBreakdown(statsCountries, result.countryBreakdown || [], "country", "Nog geen landgegevens.");
          renderStatsBreakdown(statsPages, result.pageBreakdown || [], "path", "Nog geen paginagegevens.");

          statsRecentBody.replaceChildren();
          const recentSessions = result.recentSessions || [];
          if (!recentSessions.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 8;
            cell.className = "stats-empty";
            cell.textContent = "Nog geen bezoeken geregistreerd.";
            row.append(cell);
            statsRecentBody.append(row);
          } else {
            recentSessions.forEach((session) => {
              const row = document.createElement("tr");
              const dateCell = document.createElement("td");
              dateCell.textContent = new Intl.DateTimeFormat("nl-NL", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit"
              }).format(new Date(session.startedAt * 1000));
              const typeCell = document.createElement("td");
              const badge = document.createElement("span");
              badge.className = `stats-badge ${session.isReturning ? "returning" : "new"}`;
              badge.textContent = session.isReturning ? "Terugkerend" : "Nieuw";
              typeCell.append(badge);
              const ipCell = document.createElement("td");
              ipCell.textContent = session.ip;
              const deviceCell = document.createElement("td");
              deviceCell.textContent = session.device;
              const countryCell = document.createElement("td");
              countryCell.textContent = session.country || "–";
              const cityCell = document.createElement("td");
              cityCell.textContent = session.city || "–";
              const pageViewsCell = document.createElement("td");
              pageViewsCell.textContent = String(session.pageViews);
              const durationCell = document.createElement("td");
              durationCell.textContent = formatStatsDuration(session.durationSeconds);
              row.append(dateCell, typeCell, ipCell, deviceCell, countryCell, cityCell, pageViewsCell, durationCell);
              statsRecentBody.append(row);
            });
          }

          statsContent.hidden = false;
        } catch (error) {
          statsStatus.textContent = error.message;
          statsStatus.hidden = false;
        }
      }

      adminScrollTodayToggle.addEventListener("change", async () => {
        const enabled = adminScrollTodayToggle.checked;
        adminScrollTodayToggle.disabled = true;
        adminStatus.hidden = true;
        try {
          await apiRequest("timeline-scroll-today-update", { method: "POST", body: JSON.stringify({ enabled }) });
          scrollToTodayEnabled = enabled;
        } catch (error) {
          adminScrollTodayToggle.checked = !enabled;
          adminStatus.textContent = error.message;
          adminStatus.hidden = false;
        } finally {
          adminScrollTodayToggle.disabled = false;
        }
      });

      function wireHighlightVisibilityToggle(toggle, category, onUpdate) {
        toggle.addEventListener("change", async () => {
          const enabled = toggle.checked;
          toggle.disabled = true;
          adminStatus.hidden = true;
          try {
            await apiRequest("highlights-visibility-update", {
              method: "POST",
              body: JSON.stringify({ category, enabled })
            });
            onUpdate(enabled);
            render();
          } catch (error) {
            toggle.checked = !enabled;
            adminStatus.textContent = error.message;
            adminStatus.hidden = false;
          } finally {
            toggle.disabled = false;
          }
        });
      }

      wireHighlightVisibilityToggle(adminHighlightsPlannedVisibilityToggle, "planned", (enabled) => {
        plannedHighlightsVisibleToGuests = enabled;
      });
      wireHighlightVisibilityToggle(adminHighlightsTipsVisibilityToggle, "tips", (enabled) => {
        tipsHighlightsVisibleToGuests = enabled;
      });

      adminPlanningVisibilityToggle.addEventListener("change", async () => {
        const enabled = adminPlanningVisibilityToggle.checked;
        adminPlanningVisibilityToggle.disabled = true;
        adminStatus.hidden = true;
        try {
          await apiRequest("timeline-planning-visibility-update", { method: "POST", body: JSON.stringify({ enabled }) });
          planningVisibleToGuests = enabled;
          renderTimeline();
        } catch (error) {
          adminPlanningVisibilityToggle.checked = !enabled;
          adminStatus.textContent = error.message;
          adminStatus.hidden = false;
        } finally {
          adminPlanningVisibilityToggle.disabled = false;
        }
      });

      adminGuestList.addEventListener("click", (event) => {
        const editButton = event.target.closest("[data-edit-guest]");
        if (editButton) {
          const item = editButton.closest(".admin-guest");
          item.querySelector(".admin-guest-edit-form").hidden = false;
          item.querySelector(".admin-guest-delete-form").hidden = true;
          return;
        }
        const deleteButton = event.target.closest("[data-delete-guest]");
        if (deleteButton) {
          const item = deleteButton.closest(".admin-guest");
          item.querySelector(".admin-guest-delete-form").hidden = false;
          item.querySelector(".admin-guest-edit-form").hidden = true;
          return;
        }
        const cancelEditButton = event.target.closest("[data-cancel-edit-guest]");
        if (cancelEditButton) {
          cancelEditButton.closest(".admin-guest-edit-form").hidden = true;
          return;
        }
        const cancelDeleteButton = event.target.closest("[data-cancel-delete-guest]");
        if (cancelDeleteButton) {
          const form = cancelDeleteButton.closest(".admin-guest-delete-form");
          form.hidden = true;
          form.reset();
          form.querySelector('button[type="submit"]').disabled = true;
        }
      });

      adminGuestList.addEventListener("input", (event) => {
        const confirmInput = event.target.closest("[data-confirm-delete-name]");
        if (!confirmInput) return;
        const item = confirmInput.closest(".admin-guest");
        const expectedName = item.querySelector(".admin-guest-edit-form input[name=\"name\"]").defaultValue;
        const submitButton = confirmInput.closest(".admin-guest-delete-form").querySelector('button[type="submit"]');
        submitButton.disabled = confirmInput.value.trim() !== expectedName;
      });

      adminGuestList.addEventListener("submit", async (event) => {
        const editForm = event.target.closest(".admin-guest-edit-form");
        if (editForm) {
          event.preventDefault();
          const item = editForm.closest(".admin-guest");
          const email = item.dataset.email;
          const name = editForm.querySelector('input[name="name"]').value;
          const newEmail = editForm.querySelector('input[name="email"]').value;
          try {
            await apiRequest("account-update", { method: "POST", body: JSON.stringify({ email, name, newEmail }) });
            await loadAccounts();
          } catch (error) {
            adminStatus.textContent = error.message;
            adminStatus.hidden = false;
          }
          return;
        }
        const deleteForm = event.target.closest(".admin-guest-delete-form");
        if (deleteForm) {
          event.preventDefault();
          const item = deleteForm.closest(".admin-guest");
          const email = item.dataset.email;
          try {
            await apiRequest("account-delete", { method: "POST", body: JSON.stringify({ email }) });
            await loadAccounts();
          } catch (error) {
            adminStatus.textContent = error.message;
            adminStatus.hidden = false;
          }
        }
      });

      adminInvitationList.addEventListener("click", async (event) => {
        const resendButton = event.target.closest("[data-resend-invite]");
        if (resendButton) {
          try {
            await apiRequest("account-invite-resend", { method: "POST", body: JSON.stringify({ email: resendButton.dataset.resendInvite }) });
            await loadAccounts();
          } catch (error) {
            adminStatus.textContent = error.message;
            adminStatus.hidden = false;
          }
          return;
        }
        const cancelButton = event.target.closest("[data-cancel-invite]");
        if (cancelButton) {
          if (!window.confirm("Deze uitnodiging intrekken?")) return;
          try {
            await apiRequest("account-invite-cancel", { method: "POST", body: JSON.stringify({ email: cancelButton.dataset.cancelInvite }) });
            await loadAccounts();
          } catch (error) {
            adminStatus.textContent = error.message;
            adminStatus.hidden = false;
          }
        }
      });

      adminInviteForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        adminInviteStatus.hidden = true;
        const submitButton = adminInviteForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        try {
          await apiRequest("account-invite", {
            method: "POST",
            body: JSON.stringify({ name: adminInviteName.value, email: adminInviteEmail.value })
          });
          adminInviteForm.reset();
          adminInviteStatus.textContent = "Uitnodiging verstuurd.";
          adminInviteStatus.className = "login-error success";
          adminInviteStatus.hidden = false;
          await loadAccounts();
        } catch (error) {
          adminInviteStatus.textContent = error.message;
          adminInviteStatus.className = "login-error";
          adminInviteStatus.hidden = false;
        } finally {
          submitButton.disabled = false;
        }
      });

