      function commentMarkup(comment, kind) {
        const id = escapeHtml(comment.id);
        const content = escapeHtml(comment.content);
        const isOwnComment = signedIn && comment.author === currentUser;
        const canEditComment = kind !== "photo" && isOwnComment;
        const canDeleteComment = kind !== "photo" && (isOwnComment || authenticated);
        const editButton = canEditComment
          ? `<button class="comment-edit" type="button" data-comment-edit="${id}" data-comment-kind="${kind}" aria-label="${t("Bewerk opmerking")}">✎</button>`
          : "";
        const deleteButton = canDeleteComment
          ? `<button class="comment-delete" type="button" data-comment-delete="${id}" data-comment-kind="${kind}" aria-label="${t("Verwijder opmerking")}">×</button>`
          : "";
        const controls = editButton || deleteButton
          ? `<span class="comment-actions">${editButton}${deleteButton}</span>`
          : "";
        const editForm = canEditComment
          ? `<form class="comment-edit-form" data-comment-edit-form="${id}" data-comment-kind="${kind}" hidden><textarea name="content" maxlength="1000" required>${content}</textarea><div class="comment-edit-actions"><button type="submit">${t("Opslaan")}</button><button type="button" data-comment-cancel>${t("Annuleren")}</button></div></form>`
          : "";
        const edited = Boolean(comment.edited_at);
        const timestampText = formatCommentTimestamp(edited ? comment.edited_at : comment.created_at);
        const meta = timestampText
          ? `<span class="comment-meta">${edited ? t("bewerkt ") : ""}${escapeHtml(timestampText)}</span>`
          : "";
        return `<div class="comment-item"><p class="comment-body"><span class="comment-text"><span class="comment-author">${escapeHtml(comment.author)}</span>: ${linkifyText(comment.content)}${meta}</span>${controls}</p>${editForm}</div>`;
      }

      function reactionMarkup(type, id, reactions = []) {
        const reactionByEmoji = new Map(
          reactions.map((reaction) => [reaction.emoji, reaction])
        );
        const buttons = REACTION_EMOJIS.map((emoji) => {
          const reaction = reactionByEmoji.get(emoji);
          const reactionCount = Number(reaction?.count) || 0;
          const reacted = Boolean(reaction?.reacted);
          const label = `${t("{emoji}, {count} reacties", { emoji, count: reactionCount })}${reacted ? t(", jouw reactie") : ""}${signedIn ? "" : t(", log in om te reageren")}`;
          const users = signedIn && Array.isArray(reaction?.users) ? reaction.users.join(", ") : "";
          return `<button class="reaction-button" type="button" data-reaction-emoji="${escapeHtml(emoji)}" data-reaction-users="${escapeHtml(users)}" aria-label="${escapeHtml(label)}" aria-description="${users ? escapeHtml(t("Reageerden: {users}", { users })) : ""}" aria-pressed="${reacted}"${signedIn ? "" : " disabled"}>${emoji}<span class="reaction-count">${reactionCount || ""}</span></button>`;
        }).join("");
        const loginHint = signedIn ? "" : `<span class="reaction-login-hint">${t("Log in om te reageren.")}</span>`;
        return `<div class="reaction-group" role="group" aria-label="Emoji-reacties" data-reaction-group data-reaction-type="${escapeHtml(type)}" data-reaction-id="${escapeHtml(id)}">${buttons}${loginHint}</div>`;
      }

      function updateReactionGroup(group, reactions) {
        const reactionByEmoji = new Map(reactions.map((reaction) => [reaction.emoji, reaction]));
        group.querySelectorAll("[data-reaction-emoji]").forEach((button) => {
          const reaction = reactionByEmoji.get(button.dataset.reactionEmoji);
          const reactionCount = Number(reaction?.count) || 0;
          const reacted = Boolean(reaction?.reacted);
          button.setAttribute("aria-pressed", String(reacted));
          button.setAttribute(
            "aria-label",
            `${t("{emoji}, {count} reacties", { emoji: button.dataset.reactionEmoji, count: reactionCount })}${reacted ? t(", jouw reactie") : ""}`
          );
          const users = signedIn && Array.isArray(reaction?.users) ? reaction.users.join(", ") : "";
          button.dataset.reactionUsers = users;
          button.setAttribute("aria-description", users ? t("Reageerden: {users}", { users }) : "");
          button.disabled = !signedIn;
          button.querySelector(".reaction-count").textContent = reactionCount || "";
        });
        const entities = group.dataset.reactionType === "day" ? timelineDays : highlights;
        const entity = entities.find((item) =>
          (group.dataset.reactionType === "day" ? item.day_date : item.id) === group.dataset.reactionId
        );
        if (entity) entity.reactions = reactions;
      }

      let reactionLongPressTimer = null;
      let reactionLongPressButton = null;
      let suppressedReactionClick = null;
      let suppressedReactionClickTimer = null;
      document.addEventListener("pointerdown", (event) => {
        const button = event.target.closest("[data-reaction-emoji][data-reaction-users]:not([data-reaction-users=''])");
        if (!button || event.pointerType !== "touch" || button.disabled) return;
        window.clearTimeout(reactionLongPressTimer);
        reactionLongPressButton?.classList.remove("show-reaction-users");
        reactionLongPressButton = button;
        reactionLongPressTimer = window.setTimeout(() => {
          button.classList.add("show-reaction-users");
          suppressedReactionClick = button;
        }, 550);
      });
      document.addEventListener("pointermove", (event) => {
        const button = reactionLongPressButton;
        if (event.pointerType !== "touch" || !button) return;
        const bounds = button.getBoundingClientRect();
        if (
          event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom
        ) {
          window.clearTimeout(reactionLongPressTimer);
          button.classList.remove("show-reaction-users");
          reactionLongPressTimer = null;
          reactionLongPressButton = null;
          if (suppressedReactionClick === button) suppressedReactionClick = null;
        }
      });
      document.addEventListener("pointerup", (event) => {
        if (event.pointerType !== "touch" || !reactionLongPressButton) return;
        const button = reactionLongPressButton;
        window.clearTimeout(reactionLongPressTimer);
        reactionLongPressTimer = null;
        reactionLongPressButton = null;
        if (suppressedReactionClick === button) {
          window.setTimeout(() => button.classList.remove("show-reaction-users"), 1400);
          window.clearTimeout(suppressedReactionClickTimer);
          suppressedReactionClickTimer = window.setTimeout(() => {
            suppressedReactionClick = null;
          }, 1500);
        }
      });
      document.addEventListener("pointercancel", () => {
        window.clearTimeout(reactionLongPressTimer);
        reactionLongPressButton?.classList.remove("show-reaction-users");
        reactionLongPressTimer = null;
        reactionLongPressButton = null;
        suppressedReactionClick = null;
        window.clearTimeout(suppressedReactionClickTimer);
      });
      document.addEventListener("contextmenu", (event) => {
        if (event.target.closest("[data-reaction-emoji][data-reaction-users]:not([data-reaction-users=''])")) {
          event.preventDefault();
        }
      });
      document.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-reaction-emoji]");
        if (button && button === suppressedReactionClick) {
          event.preventDefault();
          event.stopPropagation();
          button.classList.remove("show-reaction-users");
          suppressedReactionClick = null;
          window.clearTimeout(suppressedReactionClickTimer);
          return;
        }
        if (!button) return;
        event.preventDefault();
        event.stopPropagation();
        if (!signedIn) return;
        const group = button.closest("[data-reaction-group]");
        if (!group) return;
        group.querySelectorAll("[data-reaction-emoji]").forEach((reactionButton) => {
          reactionButton.disabled = true;
        });
        try {
          const result = await apiRequest("reaction-toggle", {
            method: "POST",
            body: JSON.stringify({
              type: group.dataset.reactionType,
              id: group.dataset.reactionId,
              emoji: button.dataset.reactionEmoji
            })
          });
          if (!Array.isArray(result.reactions)) {
            throw new Error(t("De reacties hebben een ongeldig formaat."));
          }
          updateReactionGroup(group, result.reactions);
        } catch (error) {
          group.querySelectorAll("[data-reaction-emoji]").forEach((reactionButton) => {
            reactionButton.disabled = !signedIn;
          });
          if (group.dataset.reactionType === "day") setTimelineStatus(error.message, true);
          else setSyncStatus(error.message, "error");
        }
      });

      document.addEventListener("click", async (event) => {
        if (!event.target.closest(".activity-picker")) {
          timelineContainer.querySelectorAll(".activity-picker-options:not([hidden])").forEach((options) => {
            options.hidden = true;
            options.previousElementSibling.setAttribute("aria-expanded", "false");
          });
        }
        const cancelButton = event.target.closest("[data-comment-cancel]");
        if (cancelButton) {
          const commentItem = cancelButton.closest(".comment-item");
          commentItem.querySelector(".comment-edit-form").hidden = true;
          commentItem.querySelector(".comment-body").hidden = false;
          return;
        }
        const editButton = event.target.closest("[data-comment-edit]");
        if (editButton) {
          if (!signedIn) return;
          const commentItem = editButton.closest(".comment-item");
          const editForm = commentItem.querySelector(".comment-edit-form");
          commentItem.querySelector(".comment-body").hidden = true;
          editForm.hidden = false;
          editForm.querySelector("textarea").focus();
          return;
        }
        const deleteButton = event.target.closest("[data-comment-delete]");
        if (!deleteButton || !signedIn) return;
        if (!window.confirm(t("Weet je zeker dat je deze opmerking wilt verwijderen?"))) return;
        deleteButton.disabled = true;
        const kind = deleteButton.dataset.commentKind;
        try {
          await apiRequest(`${kind === "timeline" ? "timeline" : "highlight"}-comment-delete`, {
            method: "POST",
            body: JSON.stringify({ id: deleteButton.dataset.commentDelete })
          });
          if (kind === "timeline") {
            await loadTimeline();
            setTimelineStatus(t("Opmerking verwijderd."));
          } else {
            await refreshSharedHighlights();
          }
        } catch (error) {
          deleteButton.disabled = false;
          if (kind === "timeline") setTimelineStatus(error.message, true);
          else setSyncStatus(error.message, "error");
        }
      });

      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        timelineContainer.querySelectorAll(".activity-picker-options:not([hidden])").forEach((options) => {
          options.hidden = true;
          options.previousElementSibling.setAttribute("aria-expanded", "false");
        });
      });

      document.addEventListener("submit", async (event) => {
        const form = event.target.closest(".comment-edit-form");
        if (!form) return;
        event.preventDefault();
        if (!signedIn) return;
        const content = new FormData(form).get("content");
        const submitButton = form.querySelector("button[type=submit]");
        if (typeof content !== "string" || !content.trim()) return;
        submitButton.disabled = true;
        const kind = form.dataset.commentKind;
        try {
          await apiRequest(`${kind === "timeline" ? "timeline" : "highlight"}-comment-update`, {
            method: "POST",
            body: JSON.stringify({ id: form.dataset.commentEditForm, content })
          });
          if (kind === "timeline") {
            await loadTimeline();
            setTimelineStatus(t("Opmerking aangepast."));
          } else {
            await refreshSharedHighlights();
            setSyncStatus(t("Opmerking aangepast."), "shared");
          }
        } catch (error) {
          submitButton.disabled = false;
          if (kind === "timeline") setTimelineStatus(error.message, true);
          else setSyncStatus(error.message, "error");
        }
      });

