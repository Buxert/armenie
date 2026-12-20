      async function showElevationAt(latlng) {
        const requestId = ++elevationRequest;
        if (elevationPopup) map.closePopup(elevationPopup);
        elevationPopup = L.popup({
          className: "elevation-popup",
          closeButton: true,
          autoPan: false,
          closeOnClick: false,
          maxWidth: 180
        })
          .setLatLng(latlng)
          .setContent(t("Hoogte laden..."))
          .openOn(map);
        try {
          const url = `https://api.open-meteo.com/v1/elevation?latitude=${encodeURIComponent(latlng.lat)}&longitude=${encodeURIComponent(latlng.lng)}`;
          const response = await fetch(url);
          if (!response.ok) throw new Error(t("Hoogte-aanvraag mislukt ({status})", { status: response.status }));
          const data = await response.json();
          if (requestId !== elevationRequest) return;
          const height = data.elevation?.[0];
          if (!Number.isFinite(height)) throw new Error(t("Geen hoogte beschikbaar"));
          elevationPopup.setContent(`${Math.round(height).toLocaleString(dateLocale())} m`);
        } catch (error) {
          if (requestId !== elevationRequest) return;
          elevationPopup.setContent(t("Hoogte niet beschikbaar"));
          console.error(error);
        }
      }
      function showLightboxPhoto(index) {
        if (!lightboxPhotos.length) return;
        lightboxIndex = (index + lightboxPhotos.length) % lightboxPhotos.length;
        const photoButton = lightboxPhotos[lightboxIndex];
        const image = photoLightbox.querySelector("img");
        image.src = photoButton.dataset.lightboxSrc;
        image.alt = photoButton.getAttribute("aria-label") || t("Foto op volledig formaat");
        photoLightbox.querySelector(".timeline-photo-lightbox-prev").disabled = lightboxPhotos.length < 2;
        photoLightbox.querySelector(".timeline-photo-lightbox-next").disabled = lightboxPhotos.length < 2;
      }
      photoLightbox.querySelector(".timeline-photo-lightbox-close").addEventListener("click", () => photoLightbox.close());
      photoLightbox.querySelector(".timeline-photo-lightbox-prev").addEventListener("click", () => showLightboxPhoto(lightboxIndex - 1));
      photoLightbox.querySelector(".timeline-photo-lightbox-next").addEventListener("click", () => showLightboxPhoto(lightboxIndex + 1));
      photoLightbox.addEventListener("click", (event) => {
        if (event.target === photoLightbox) photoLightbox.close();
      });
      document.addEventListener("keydown", (event) => {
        if (!photoLightbox.open) return;
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          showLightboxPhoto(lightboxIndex - 1);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          showLightboxPhoto(lightboxIndex + 1);
        }
      });
      document.addEventListener("click", (event) => {
        const photoButton = event.target.closest("[data-lightbox-src]");
        if (!photoButton) return;
        const group = photoButton.dataset.lightboxGroup;
        const gallery = group
          ? [...document.querySelectorAll(`[data-lightbox-group="${CSS.escape(group)}"][data-lightbox-src]`)]
          : [photoButton];
        lightboxPhotos = gallery.length ? gallery : [photoButton];
        showLightboxPhoto(lightboxPhotos.indexOf(photoButton));
        photoLightbox.showModal();
      });
      function formatAdminTimestamp(value) {
        if (typeof value !== "string" || !value) return "";
        const date = new Date(value.replace(" ", "T"));
        if (Number.isNaN(date.getTime())) return "";
        return new Intl.DateTimeFormat(dateLocale(), { day: "numeric", month: "short", year: "numeric" }).format(date);
      }

      function formatAdminExpiry(unixSeconds) {
        const date = new Date(unixSeconds * 1000);
        if (Number.isNaN(date.getTime())) return "";
        return new Intl.DateTimeFormat(dateLocale(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
      }

      function formatStatsDuration(seconds) {
        const totalSeconds = Math.max(0, Math.round(seconds));
        const minutes = Math.floor(totalSeconds / 60);
        const remainingSeconds = totalSeconds % 60;
        return minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
      }

      function localDateString(date = new Date()) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      }

      function escapeHtml(value) {
        return value.replace(/[&<>"']/g, (character) => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;"
        })[character]);
      }

      function linkifyText(value) {
        const pattern = /\b(?:https?:\/\/|www\.)[^\s<>"']+/gi;
        let output = "";
        let lastIndex = 0;
        for (const match of value.matchAll(pattern)) {
          let url = match[0];
          let trailing = "";
          while (/[.,!?;:)]$/.test(url)) {
            trailing = url.slice(-1) + trailing;
            url = url.slice(0, -1);
          }
          if (!url) continue;
          output += escapeHtml(value.slice(lastIndex, match.index));
          const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
          output += `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>${escapeHtml(trailing)}`;
          lastIndex = match.index + match[0].length;
        }
        return output + escapeHtml(value.slice(lastIndex));
      }

      const richTextConfig = {
        ALLOWED_TAGS: ["p", "br", "strong", "b", "em", "i", "u", "s", "ol", "ul", "li", "a", "h1", "h2", "h3", "blockquote"],
        ALLOWED_ATTR: ["href", "target", "rel"]
      };

      function sanitizeRichHtml(value) {
        if (window.DOMPurify) {
          const parsed = new DOMParser().parseFromString(value, "text/html");
          parsed.querySelectorAll("ol").forEach((list) => {
            const groups = [];
            [...list.children].forEach((item) => {
              if (item.tagName !== "LI") return;
              const tagName = item.getAttribute("data-list") === "bullet" ? "ul" : "ol";
              let group = groups[groups.length - 1];
              if (!group || group.tagName.toLowerCase() !== tagName) {
                group = parsed.createElement(tagName);
                groups.push(group);
              }
              item.removeAttribute("data-list");
              item.querySelectorAll(".ql-ui").forEach((indicator) => indicator.remove());
              group.append(item);
            });
            if (groups.length) list.replaceWith(...groups);
          });
          const clean = DOMPurify.sanitize(parsed.body.innerHTML, richTextConfig);
          const container = document.createElement("div");
          container.innerHTML = clean;
          container.querySelectorAll("a").forEach((link) => {
            link.target = "_blank";
            link.rel = "noopener noreferrer";
          });
          return container.innerHTML;
        }
        const plain = document.createElement("div");
        plain.textContent = value;
        return `<p>${plain.innerHTML.replace(/\r?\n/g, "<br>")}</p>`;
      }

      function highlightLinkMarkup(id, innerHtml) {
        return `<button type="button" class="timeline-highlight-link" data-open-highlight-link="${escapeHtml(id)}">${innerHtml}</button>`;
      }

      const storedTextMarkerPattern = /\[\[photo:([a-f0-9]{32})]]|\[\[highlight:([A-Za-z0-9_-]{1,80})]](.*?)\[\[\/highlight]]/gi;
      const anyStoredMarkerPattern = /\[\[(?:photo:[a-f0-9]{32}|highlight:[A-Za-z0-9_-]{1,80})]]/i;

      function renderStoredText(value, photos = []) {
        if (/<\/?(?:p|br|strong|b|em|i|u|s|ol|ul|li|a|h[1-3]|blockquote)\b/i.test(value)) {
          const photoById = new Map(
            photos.filter((photo) => typeof photo.id === "string").map((photo) => [photo.id, photo])
          );
          return sanitizeRichHtml(value).replace(storedTextMarkerPattern, (marker, photoId, highlightId, innerHtml) => {
            if (photoId) {
              const photo = photoById.get(photoId);
              return photo
                ? `<span class="timeline-inline-photo">${timelinePhotoMarkup(photo, t("Foto bij de daginformatie"))}</span>`
                : escapeHtml(marker);
            }
            if (highlightId) return highlightLinkMarkup(highlightId, innerHtml);
            return escapeHtml(marker);
          });
        }
        return renderTimelineText(value, photos);
      }

      const richTextEditors = new WeakMap();

      function syncRichEditor(quill, textarea) {
        textarea.value = quill.getText().trim() ? sanitizeRichHtml(quill.root.innerHTML) : "";
        textarea.dispatchEvent(new Event("input", { bubbles: true }));
      }

      function createRichEditor(textarea, placeholder, maxLength = 5000) {
        if (!window.Quill || !window.DOMPurify) return null;
        if (!textarea.isConnected) {
          window.requestAnimationFrame(() => {
            if (textarea.isConnected) createRichEditor(textarea, placeholder, maxLength);
          });
          return null;
        }
        const wrapper = document.createElement("div");
        wrapper.className = "rich-editor";
        const toolbar = document.createElement("div");
        toolbar.innerHTML = '<span class="ql-formats"><select class="ql-header"><option selected></option><option value="2"></option><option value="3"></option></select></span><span class="ql-formats"><button class="ql-bold" type="button"></button><button class="ql-italic" type="button"></button><button class="ql-underline" type="button"></button></span><span class="ql-formats"><button class="ql-list" value="ordered" type="button"></button><button class="ql-list" value="bullet" type="button"></button></span><span class="ql-formats"><button class="ql-link" type="button"></button><button class="ql-blockquote" type="button"></button></span>';
        const editorNode = document.createElement("div");
        wrapper.append(toolbar, editorNode);
        textarea.after(wrapper);
        const initialValue = textarea.value;
        textarea.hidden = true;
        let lastSelection = null;
        const toggleInlineFormat = function (format) {
          const quill = this.quill;
          const range = quill.getSelection() || lastSelection;
          if (!range) {
            quill.focus();
            return;
          }
          const currentValue = quill.getFormat(range)[format];
          const nextValue = Array.isArray(currentValue)
            ? !currentValue.every(Boolean)
            : !currentValue;
          if (range.length > 0) {
            quill.formatText(range.index, range.length, format, nextValue, "user");
            quill.setSelection(range, "silent");
          } else {
            quill.setSelection(range, "silent");
            quill.format(format, nextValue, "user");
          }
          lastSelection = range;
        };
        const quill = new Quill(editorNode, {
          theme: "snow",
          placeholder,
          modules: {
            toolbar: {
              container: toolbar,
              handlers: {
                bold() {
                  toggleInlineFormat.call(this, "bold");
                },
                italic() {
                  toggleInlineFormat.call(this, "italic");
                }
              }
            }
          }
        });
        richTextEditors.set(textarea, quill);
        quill.on("selection-change", (range) => {
          if (range) lastSelection = range;
        });
        toolbar.addEventListener("mousedown", (event) => {
          if (event.target.closest("button")) event.preventDefault();
        });
        if (/<\/?(?:p|br|strong|b|em|i|u|s|ol|ul|li|a|h[1-3]|blockquote)\b/i.test(initialValue)) {
          quill.clipboard.dangerouslyPasteHTML(sanitizeRichHtml(initialValue), "silent");
        } else if (initialValue) {
          quill.setText(initialValue, "silent");
        }
        quill.on("text-change", () => {
          const textLength = quill.getLength() - 1;
          if (textLength > maxLength) {
            quill.deleteText(maxLength, textLength - maxLength, "user");
            return;
          }
          syncRichEditor(quill, textarea);
        });
        return quill;
      }

      function syncRichEditors(container) {
        container.querySelectorAll("textarea[name]").forEach((textarea) => {
          const quill = richTextEditors.get(textarea);
          if (quill) textarea.value = quill.getText().trim() ? sanitizeRichHtml(quill.root.innerHTML) : "";
        });
      }

      function setRichEditorValue(quill, textarea, value) {
        textarea.value = value || "";
        if (!quill) return;
        if (/<\/?(?:p|br|strong|b|em|i|u|s|ol|ul|li|a|h[1-3]|blockquote)\b/i.test(value || "")) {
          quill.clipboard.dangerouslyPasteHTML(sanitizeRichHtml(value), "silent");
        } else {
          quill.setText(value || "", "silent");
        }
      }

      function appendLinkedText(parent, value, className = "timeline-linked-text", photos = []) {
        const content = document.createElement("div");
        content.className = className;
        content.innerHTML = renderStoredText(value, photos);
        parent.append(content);
        return content;
      }

      function timelinePhotoUrl(photo, variant = "thumbnail") {
        if (photo.localUrl) return photo.localUrl;
        if (photo.highlight) {
          const variantParameter = variant === "thumbnail" ? "&variant=thumbnail" : "";
          return `api.php?action=highlight-photo&id=${encodeURIComponent(photo.id)}${variantParameter}`;
        }
        if (photo.legacy) {
          return `api.php?action=journal-photo&id=${encodeURIComponent(photo.id)}`;
        }
        const variantParameter = variant === "thumbnail" ? "&variant=thumbnail" : "";
        return `api.php?action=timeline-photo&id=${encodeURIComponent(photo.id)}${variantParameter}`;
      }

      function timelinePhotoMarkup(photo, altText, inline = false, group = "") {
        const thumbnail = timelinePhotoUrl(photo, "thumbnail");
        const fullImage = timelinePhotoUrl(photo, "full");
        const groupAttribute = group ? ` data-lightbox-group="${escapeHtml(group)}"` : "";
        const button = `<button class="timeline-photo-button" type="button" data-lightbox-src="${escapeHtml(fullImage)}"${groupAttribute} aria-label="${escapeHtml(t("Bekijk foto op volledig formaat: {alt}", { alt: altText }))}"><img src="${escapeHtml(thumbnail)}" alt="${escapeHtml(altText)}" loading="lazy"></button>`;
        return inline
          ? `<figure class="timeline-inline-photo">${button}</figure>`
          : button;
      }

      function enableDragReorder(container, { onReorder } = {}) {
        let dragItem = null;
        let pointerId = null;
        let ghost = null;
        let offsetX = 0;
        let offsetY = 0;

        function dragItems() {
          return Array.from(container.querySelectorAll("[data-drag-id]"));
        }

        function flip(oldRects) {
          dragItems().forEach((item) => {
            const oldRect = oldRects.get(item);
            if (!oldRect) return;
            const newRect = item.getBoundingClientRect();
            const dx = oldRect.left - newRect.left;
            const dy = oldRect.top - newRect.top;
            if (!dx && !dy) return;
            item.style.transition = "none";
            item.style.transform = `translate(${dx}px, ${dy}px)`;
            requestAnimationFrame(() => {
              item.style.transition = "transform .18s ease";
              item.style.transform = "";
            });
          });
        }

        function endDrag() {
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("pointercancel", onPointerUp);
          if (ghost) ghost.remove();
          if (dragItem) dragItem.classList.remove("drag-placeholder");
          dragItems().forEach((item) => {
            item.style.transition = "";
            item.style.transform = "";
          });
          ghost = null;
          dragItem = null;
          pointerId = null;
        }

        function onPointerMove(event) {
          if (!dragItem || event.pointerId !== pointerId) return;
          event.preventDefault();
          ghost.style.left = `${event.clientX - offsetX}px`;
          ghost.style.top = `${event.clientY - offsetY}px`;
          const overEl = document.elementFromPoint(event.clientX, event.clientY);
          const targetItem = overEl ? overEl.closest("[data-drag-id]") : null;
          if (!targetItem || targetItem === dragItem || targetItem.parentElement !== dragItem.parentElement) return;
          const items = dragItems();
          const dragIndex = items.indexOf(dragItem);
          const targetIndex = items.indexOf(targetItem);
          const oldRects = new Map(items.map((item) => [item, item.getBoundingClientRect()]));
          if (dragIndex < targetIndex) {
            targetItem.after(dragItem);
          } else {
            targetItem.before(dragItem);
          }
          flip(oldRects);
        }

        function onPointerUp(event) {
          if (!dragItem || event.pointerId !== pointerId) return;
          const order = dragItems().map((item) => item.dataset.dragId);
          endDrag();
          if (onReorder) onReorder(order);
        }

        container.addEventListener("pointerdown", (event) => {
          if (dragItem || (event.button !== undefined && event.button !== 0)) return;
          const handle = event.target.closest("[data-drag-handle]");
          if (!handle) return;
          const item = handle.closest("[data-drag-id]");
          if (!item) return;
          event.preventDefault();
          dragItem = item;
          pointerId = event.pointerId;
          const rect = item.getBoundingClientRect();
          offsetX = event.clientX - rect.left;
          offsetY = event.clientY - rect.top;
          ghost = item.cloneNode(true);
          ghost.className = `${item.className} drag-ghost`;
          ghost.style.position = "fixed";
          ghost.style.margin = "0";
          ghost.style.left = `${rect.left}px`;
          ghost.style.top = `${rect.top}px`;
          ghost.style.width = `${rect.width}px`;
          ghost.style.height = `${rect.height}px`;
          document.body.append(ghost);
          item.classList.add("drag-placeholder");
          try { handle.setPointerCapture(pointerId); } catch (error) { /* onbelangrijk, drag werkt ook zonder capture */ }
          window.addEventListener("pointermove", onPointerMove);
          window.addEventListener("pointerup", onPointerUp);
          window.addEventListener("pointercancel", onPointerUp);
        });
      }

      function removePhotoMarker(text, photoId) {
        return text
          .replace(new RegExp(`(?:\\r?\\n)?\\[\\[photo:${photoId}\\]\\](?:\\r?\\n)?`, "g"), "\n")
          .replace(/[ \t]+\n/g, "\n")
          .replace(/\n{3,}/g, "\n\n");
      }

      function renderTimelineText(value, photos) {
        const photoById = new Map(
          photos.filter((photo) => typeof photo.id === "string").map((photo) => [photo.id, photo])
        );
        let output = "";
        let lastIndex = 0;
        for (const match of value.matchAll(storedTextMarkerPattern)) {
          const [marker, photoId, highlightId, innerText] = match;
          output += linkifyText(value.slice(lastIndex, match.index));
          if (photoId) {
            const photo = photoById.get(photoId);
            output += photo
              ? timelinePhotoMarkup(photo, t("Foto bij de daginformatie"), true)
              : escapeHtml(marker);
          } else if (highlightId) {
            output += highlightLinkMarkup(highlightId, linkifyText(innerText));
          } else {
            output += escapeHtml(marker);
          }
          lastIndex = match.index + match[0].length;
        }
        return output + linkifyText(value.slice(lastIndex));
      }

      function hasWebLink(value) {
        return /\b(?:https?:\/\/|www\.)[^\s<>"']+/i.test(value);
      }

      function categoryLabel(color) {
        return t(HIGHLIGHT_CATEGORIES.find((category) => category.color === color)?.label || "Bezienswaardigheid");
      }

      function formatCommentTimestamp(value) {
        if (typeof value !== "string" || !value) return "";
        const date = new Date(value.replace(" ", "T"));
        if (Number.isNaN(date.getTime())) return "";
        return new Intl.DateTimeFormat(dateLocale(), {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit"
        }).format(date);
      }

      function todayLocal() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      }

      function newPhotoId() {
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      }

