      helpfulLinkForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!signedIn) return;
        const submitButton = helpfulLinkForm.querySelector("button[type=submit]");
        submitButton.disabled = true;
        helpfulLinksStatus.hidden = true;
        try {
          await apiRequest("helpful-link-save", {
            method: "POST",
            body: JSON.stringify({
              title: helpfulLinkTitle.value.trim(),
              url: helpfulLinkUrl.value.trim()
            })
          });
          helpfulLinkForm.reset();
          await loadHelpfulLinks();
        } catch (error) {
          helpfulLinksStatus.textContent = error.message;
          helpfulLinksStatus.hidden = false;
        } finally {
          submitButton.disabled = false;
        }
      });

      helpfulLinksList.addEventListener("submit", async (event) => {
        const form = event.target.closest(".helpful-link-edit-form");
        if (!form) return;
        event.preventDefault();
        const submitButton = form.querySelector("button[type=submit]");
        const formData = new FormData(form);
        submitButton.disabled = true;
        helpfulLinksStatus.hidden = true;
        try {
          await apiRequest("helpful-link-update", {
            method: "POST",
            body: JSON.stringify({
              id: form.dataset.helpfulLinkId,
              title: formData.get("title"),
              url: formData.get("url")
            })
          });
          await loadHelpfulLinks();
        } catch (error) {
          helpfulLinksStatus.textContent = error.message;
          helpfulLinksStatus.hidden = false;
          submitButton.disabled = false;
        }
      });

      helpfulLinksList.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-edit-helpful-link], [data-cancel-helpful-link], [data-remove-helpful-link]");
        if (!button) return;
        if (button.hasAttribute("data-edit-helpful-link")) {
          const item = button.closest(".helpful-link");
          const editForm = item.querySelector(".helpful-link-edit-form");
          item.querySelector("a").hidden = true;
          editForm.hidden = false;
          editForm.querySelector('input[name="title"]').focus();
          return;
        }
        if (button.hasAttribute("data-cancel-helpful-link")) {
          const item = button.closest(".helpful-link");
          item.querySelector("a").hidden = false;
          item.querySelector(".helpful-link-edit-form").hidden = true;
          return;
        }
        if (!authenticated) return;
        if (!window.confirm(t("Weet je zeker dat je deze handige link wilt verwijderen?"))) return;
        button.disabled = true;
        helpfulLinksStatus.hidden = true;
        try {
          await apiRequest("helpful-link-delete", {
            method: "POST",
            body: JSON.stringify({ id: button.dataset.removeHelpfulLink })
          });
          await loadHelpfulLinks();
        } catch (error) {
          helpfulLinksStatus.textContent = error.message;
          helpfulLinksStatus.hidden = false;
          button.disabled = false;
        }
      });

      function renderHelpfulLinks() {
        helpfulLinksList.replaceChildren();
        helpfulLinks.forEach((link) => {
          const item = document.createElement("div");
          item.className = "helpful-link";
          const anchor = document.createElement("a");
          anchor.href = link.url;
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
          anchor.textContent = link.title;
          item.append(anchor);
          if (authenticated) {
            const actions = document.createElement("div");
            actions.className = "helpful-link-actions";
            const edit = document.createElement("button");
            edit.className = "helpful-link-edit";
            edit.type = "button";
            edit.dataset.editHelpfulLink = link.id;
            edit.setAttribute("aria-label", t("Bewerk {name}", { name: link.title }));
            edit.textContent = "✎";
            actions.append(edit);
            item.append(actions);
            const editForm = document.createElement("form");
            editForm.className = "helpful-link-edit-form";
            editForm.dataset.helpfulLinkId = link.id;
            editForm.hidden = true;
            editForm.innerHTML = `<label>${t("Titel")}<input name="title" type="text" maxlength="120" value="${escapeHtml(link.title)}" required></label><label>${t("Website")}<input name="url" type="url" maxlength="2048" value="${escapeHtml(link.url)}" required></label><div class="helpful-link-edit-actions"><button type="submit">${t("Opslaan")}</button><button type="button" data-cancel-helpful-link>${t("Bewerken annuleren")}</button><button class="helpful-link-delete-confirm" type="button" data-remove-helpful-link="${escapeHtml(link.id)}">${t("Verwijder link")}</button></div>`;
            item.append(editForm);
          }
          helpfulLinksList.append(item);
        });
        helpfulLinksEmpty.hidden = helpfulLinks.length > 0;
        helpfulLinkForm.hidden = !authenticated;
      }

      async function loadHelpfulLinks() {
        const result = await apiRequest("helpful-links");
        if (!Array.isArray(result.links)) {
          throw new Error(t("De handige links hebben een ongeldig formaat."));
        }
        helpfulLinks = result.links.filter((link) =>
          link &&
          typeof link.id === "string" &&
          typeof link.title === "string" &&
          typeof link.url === "string" &&
          /^https?:\/\//i.test(link.url)
        );
        renderHelpfulLinks();
      }

