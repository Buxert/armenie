      function addInlinePhotoControls(label, textarea, day, preview, form) {
        const controls = document.createElement("div");
        controls.className = "timeline-inline-controls";
        const button = document.createElement("button");
        button.className = "timeline-inline-photo-button";
        button.type = "button";
        button.textContent = t("Foto invoegen");
        const input = document.createElement("input");
        input.className = "timeline-inline-photo-input";
        input.type = "file";
        input.accept = "image/jpeg,image/png,image/webp";
        input.setAttribute("aria-label", t("Kies een foto om in de tekst in te voegen"));
        button.addEventListener("click", () => input.click());
        input.addEventListener("change", async () => {
          const file = input.files?.[0];
          input.value = "";
          if (!file) return;
          const pendingPhotos = form.pendingInlinePhotos || [];
          form.pendingInlinePhotos = pendingPhotos;
          form.querySelectorAll(".timeline-inline-photo-button").forEach((photoButton) => {
            photoButton.disabled = true;
          });
          try {
            const photoBlobs = await compressTimelinePhoto(file);
            const id = newPhotoId();
            const localUrl = URL.createObjectURL(photoBlobs.blob);
            pendingPhotos.push({ id, ...photoBlobs, localUrl });
            form.pendingInlinePhotos = pendingPhotos;
            const marker = `[[photo:${id}]]`;
            const cursorStart = textarea.selectionStart;
            const cursorEnd = textarea.selectionEnd;
            const prefix = cursorStart > 0 && !/\s$/.test(textarea.value.slice(0, cursorStart)) ? "\n" : "";
            const suffix = cursorEnd < textarea.value.length && !/^\s/.test(textarea.value.slice(cursorEnd)) ? "\n" : "";
            textarea.setRangeText(`${prefix}${marker}${suffix}`, cursorStart, cursorEnd, "end");
            day.photos.push({ id, legacy: false, localUrl });
            preview.innerHTML = renderTimelineText(textarea.value, day.photos);
            setTimelineStatus(t("Foto ingevoegd. Bewaar de dag om de foto en tekst op te slaan."));
          } catch (error) {
            setTimelineStatus(error.message, true);
          } finally {
            form.querySelectorAll(".timeline-inline-photo-button").forEach((photoButton) => {
              photoButton.disabled = false;
            });
          }
        });
        controls.append(button, input);
        label.append(controls);
      }

      function addHighlightLinkControls(label, textarea) {
        if (highlights.length === 0) return;
        const picker = document.createElement("div");
        picker.className = "activity-picker timeline-highlight-picker";
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "activity-picker-toggle timeline-highlight-picker-toggle";
        toggle.textContent = t("Koppel aan highlight");
        toggle.setAttribute("aria-expanded", "false");
        const options = document.createElement("div");
        options.className = "activity-picker-options";
        options.hidden = true;
        let storedRange = null;
        toggle.addEventListener("click", () => {
          const quill = richTextEditors.get(textarea);
          const range = quill?.getSelection();
          if (!quill || !range || range.length === 0) {
            setTimelineStatus(t("Selecteer eerst tekst om aan een highlight te koppelen."), true);
            return;
          }
          storedRange = range;
          const isOpening = options.hidden;
          timelineContainer.querySelectorAll(".activity-picker-options").forEach((openOptions) => {
            openOptions.hidden = true;
            openOptions.previousElementSibling?.setAttribute("aria-expanded", "false");
          });
          options.hidden = !isOpening;
          toggle.setAttribute("aria-expanded", String(isOpening));
        });
        highlights
          .slice()
          .sort((first, second) => first.name.localeCompare(second.name, getLang()))
          .forEach((highlight) => {
            const option = document.createElement("button");
            option.type = "button";
            option.className = "activity-picker-option";
            option.textContent = highlight.name;
            option.addEventListener("click", () => {
              const quill = richTextEditors.get(textarea);
              if (!quill || !storedRange) return;
              quill.insertText(storedRange.index + storedRange.length, "[[/highlight]]", "user");
              quill.insertText(storedRange.index, `[[highlight:${highlight.id}]]`, "user");
              options.hidden = true;
              toggle.setAttribute("aria-expanded", "false");
              setTimelineStatus(t("Tekst gekoppeld aan highlight “{name}”.", { name: highlight.name }));
            });
            options.append(option);
          });
        picker.append(toggle, options);
        label.append(picker);
      }

      function setTimelineStatus(message, isError = false) {
        timelineStatus.textContent = message;
        timelineStatus.classList.toggle("error", isError);
      }

      async function loadTimeline() {
        const result = await apiRequest("timeline");
        if (!Array.isArray(result.days) || result.days.length !== 11) {
          throw new Error(t("De reisplanning heeft een ongeldig formaat."));
        }
        timelineDays = result.days;
        planningVisibleToGuests = Boolean(result.planningVisibleToGuests);
        if (adminPlanningVisibilityToggle) adminPlanningVisibilityToggle.checked = planningVisibleToGuests;
        render();
        renderTimeline();
        if (timelineDays.some((day) => day.overnight_id)) {
          void loadWeatherForecast();
        }
        setTimelineStatus(authenticated
          ? t("De planning wordt gedeeld tussen Joeri en Benoit.")
          : t("Openbare reisplanning met geplande en bezochte highlights."));
      }

      function buildTimelineDayEntry(day, dayNumber) {
          const completed = day.day_status === "report";
          const dayEditing = authenticated && editingTimelineDays.has(day.day_date);
          const date = new Date(`${day.day_date}T12:00:00`);
          const dateText = new Intl.DateTimeFormat(dateLocale(), {
            weekday: "short",
            day: "numeric",
            month: "short"
          }).format(date);
          const dayLink = document.createElement("button");
          dayLink.className = "timeline-day-link";
          dayLink.type = "button";
          dayLink.dataset.timelineDate = day.day_date;
          dayLink.setAttribute("aria-current", day.day_date === activeTimelineDate ? "date" : "false");
          dayLink.setAttribute("aria-label", t("Dag {n}, {date}", {
            n: dayNumber,
            date: new Intl.DateTimeFormat(dateLocale(), {
              weekday: "long",
              day: "numeric",
              month: "long"
            }).format(date)
          }));
          const dayLinkMarker = document.createElement("span");
          dayLinkMarker.className = "timeline-day-link-marker";
          dayLinkMarker.textContent = String(dayNumber);
          dayLinkMarker.setAttribute("aria-hidden", "true");
          const dayLinkDate = document.createElement("span");
          dayLinkDate.className = "timeline-day-link-date";
          dayLinkDate.textContent = dateText;
          dayLink.append(dayLinkMarker, dayLinkDate);

          const article = document.createElement("article");
          article.className = `timeline-day${completed ? " completed" : ""}`;
          article.id = `timeline-day-${day.day_date}`;
          article.dataset.date = day.day_date;

          const header = document.createElement("header");
          header.className = "timeline-day-header";
          const heading = document.createElement("div");
          heading.className = "timeline-day-heading";
          const titleGroup = document.createElement("div");
          titleGroup.className = "timeline-day-title-group";
          const dateLabel = document.createElement("p");
          dateLabel.className = "timeline-day-date";
          dateLabel.textContent = new Intl.DateTimeFormat(dateLocale(), {
            weekday: "long",
            day: "numeric",
            month: "long"
          }).format(date);
          const title = document.createElement("h3");
          title.className = "timeline-day-title";
          const titlePrefix = document.createElement("span");
          titlePrefix.className = "timeline-day-title-prefix";
          titlePrefix.textContent = t("Dag {n}", { n: dayNumber });
          title.append(titlePrefix);
          if (dayEditing) {
            const titleInput = document.createElement("input");
            titleInput.type = "text";
            titleInput.className = "timeline-day-title-input";
            titleInput.maxLength = 100;
            titleInput.placeholder = t("Titel van deze dag (optioneel)");
            titleInput.value = day.title || "";
            titleInput.setAttribute("aria-label", t("Titel van deze dag"));
            title.append(titleInput);
          } else if (day.title) {
            const titleText = document.createElement("span");
            titleText.className = "timeline-day-title-custom";
            titleText.textContent = day.title;
            title.append(titleText);
          }
          titleGroup.append(dateLabel, title);
          if (dayEditing) {
            const authorLine = document.createElement("label");
            authorLine.className = "timeline-day-author";
            authorLine.textContent = t("Geschreven door ");
            const authorSelect = document.createElement("select");
            authorSelect.name = "author";
            authorSelect.className = "timeline-day-author-select";
            authorSelect.id = `timeline-author-${day.day_date}`;
            authorSelect.innerHTML = '<option value="">—</option><option value="Joeri">Joeri</option><option value="Benoit">Benoit</option>';
            authorSelect.value = day.author || "";
            authorLine.htmlFor = authorSelect.id;
            authorLine.append(authorSelect);
            titleGroup.append(authorLine);
          } else if (day.author) {
            const authorLine = document.createElement("p");
            authorLine.className = "timeline-day-author";
            authorLine.textContent = t("Geschreven door {name}", { name: day.author });
            titleGroup.append(authorLine);
          }
          heading.append(titleGroup);
          if (authenticated) {
            const editToggleButton = document.createElement("button");
            editToggleButton.className = "timeline-edit-toggle";
            editToggleButton.type = "button";
            editToggleButton.textContent = dayEditing ? t("Opslaan") : t("✎ Bewerken");
            editToggleButton.setAttribute(
              "aria-label",
              dayEditing ? t("Wijzigingen aan deze dag bewaren") : t("Deze dag bewerken")
            );
            editToggleButton.addEventListener("click", async () => {
              if (dayEditing) {
                editToggleButton.disabled = true;
                try {
                  setTimelineStatus(t("Dag wordt bewaard…"));
                  await saveTimelineDay(form);
                } catch (error) {
                  console.error("De reisdag kon niet worden bewaard.", error);
                  setTimelineStatus(error.message, true);
                  editToggleButton.disabled = false;
                }
              } else {
                editingTimelineDays.add(day.day_date);
                renderTimeline();
              }
            });
            heading.append(editToggleButton);
          }
          const badge = document.createElement("span");
          badge.className = "timeline-badge";
          badge.textContent = t(completed ? "Dagverslag" : "Planning");
          heading.append(badge);
          header.append(heading);
          const weatherCard = timelineWeatherCard(day);
          if (weatherCard) article.classList.add("has-weather");

          const form = document.createElement(dayEditing ? "form" : "div");
          form.className = "timeline-form";
          form.dataset.date = day.day_date;
          form.dataset.dayStatus = day.day_status || "planning";
          const planLabel = document.createElement("div");
          planLabel.className = "timeline-rich-field";
          if (!completed) {
            const planTitle = document.createElement("label");
            planTitle.htmlFor = `timeline-plan-${day.day_date}`;
            planTitle.textContent = t("Planning voor deze dag");
            planLabel.append(planTitle);
          }
          if (dayEditing) {
            const planInput = document.createElement("textarea");
            planInput.name = "plan";
            planInput.id = `timeline-plan-${day.day_date}`;
            planInput.maxLength = 20000;
            planInput.value = day.plan || "";
            planInput.placeholder = t("Wat willen we deze dag doen?");
            if (completed) planInput.setAttribute("aria-label", t("Planning voor deze dag"));
            planLabel.append(planInput);
            const preview = appendLinkedText(
              planLabel,
              planInput.value,
              "timeline-linked-text timeline-link-preview",
              day.photos || []
            );
            preview.hidden = !anyStoredMarkerPattern.test(planInput.value);
            planInput.addEventListener("input", () => {
              preview.hidden = !anyStoredMarkerPattern.test(planInput.value);
              preview.innerHTML = !preview.hidden
                ? renderStoredText(planInput.value, day.photos || [])
                : "";
            });
            createRichEditor(planInput, t("Wat willen we deze dag doen?"), 20000);
            addHighlightLinkControls(planLabel, planInput);
          } else {
            appendLinkedText(planLabel, day.plan || "", "timeline-linked-text", day.photos || []);
          }
          form.append(planLabel);
          if (completed || (day.report || "").trim()) {
            const reportLabel = document.createElement("div");
            reportLabel.className = "timeline-rich-field";
            const reportTitle = document.createElement("label");
            reportTitle.htmlFor = `timeline-report-${day.day_date}`;
            reportTitle.textContent = t("Dagverslag van deze dag");
            reportLabel.append(reportTitle);
            if (dayEditing) {
              const reportInput = document.createElement("textarea");
              reportInput.name = "report";
              reportInput.id = `timeline-report-${day.day_date}`;
              reportInput.maxLength = 20000;
              reportInput.value = day.report || "";
              reportInput.placeholder = t("Hoe was de dag? Wat willen we onthouden?");
              reportLabel.append(reportInput);
              const preview = appendLinkedText(
                reportLabel,
                reportInput.value,
                "timeline-linked-text timeline-link-preview",
                day.photos || []
              );
              preview.hidden = !anyStoredMarkerPattern.test(reportInput.value);
              reportInput.addEventListener("input", () => {
                preview.hidden = !anyStoredMarkerPattern.test(reportInput.value);
                preview.innerHTML = !preview.hidden
                  ? renderStoredText(reportInput.value, day.photos || [])
                  : "";
              });
              createRichEditor(reportInput, t("Hoe was de dag? Wat willen we onthouden?"), 20000);
              addHighlightLinkControls(reportLabel, reportInput);
            } else {
              appendLinkedText(reportLabel, day.report || "", "timeline-linked-text", day.photos || []);
            }
            form.append(reportLabel);
          }
          if (dayEditing) {
            const videoField = document.createElement("div");
            videoField.className = "timeline-rich-field";
            const videoTitle = document.createElement("label");
            videoTitle.textContent = t("YouTube-video's (optioneel)");
            videoField.append(videoTitle);
            const videoRows = document.createElement("div");
            videoRows.className = "timeline-video-rows";
            const addVideoRow = (value) => {
              const row = document.createElement("div");
              row.className = "timeline-video-row";
              const videoInput = document.createElement("input");
              videoInput.type = "url";
              videoInput.name = "video_url";
              videoInput.maxLength = 300;
              videoInput.placeholder = "https://youtu.be/...";
              videoInput.value = value || "";
              row.append(videoInput);
              const removeButton = document.createElement("button");
              removeButton.type = "button";
              removeButton.className = "timeline-video-remove";
              removeButton.setAttribute("aria-label", t("Video verwijderen"));
              removeButton.textContent = "×";
              removeButton.addEventListener("click", () => row.remove());
              row.append(removeButton);
              videoRows.append(row);
            };
            const existingVideoUrls = (day.video_ids || []).map((videoId) => `https://youtu.be/${videoId}`);
            if (existingVideoUrls.length) {
              existingVideoUrls.forEach((url) => addVideoRow(url));
            } else {
              addVideoRow("");
            }
            videoField.append(videoRows);
            const addVideoButton = document.createElement("button");
            addVideoButton.type = "button";
            addVideoButton.className = "timeline-video-add";
            addVideoButton.textContent = t("+ Video toevoegen");
            addVideoButton.addEventListener("click", () => addVideoRow(""));
            videoField.append(addVideoButton);
            form.append(videoField);
          } else if ((day.video_ids || []).length) {
            const videoList = document.createElement("div");
            videoList.className = "timeline-video-list";
            day.video_ids.forEach((videoId, videoIndex) => {
              const videoWrap = document.createElement("div");
              videoWrap.className = "timeline-video";
              const videoFrame = document.createElement("iframe");
              videoFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`;
              videoFrame.title = t("Video {n} bij {date}", { n: videoIndex + 1, date: dateLabel.textContent });
              videoFrame.loading = "lazy";
              videoFrame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
              videoFrame.allowFullscreen = true;
              videoWrap.append(videoFrame);
              videoList.append(videoWrap);
            });
            form.append(videoList);
          }
          const photos = document.createElement("div");
          photos.className = "timeline-photos";
          const appendPhotoItem = (photo) => {
            const photoIndex = photos.children.length;
            const item = document.createElement("div");
            item.className = "timeline-photo-item";
            item.innerHTML = timelinePhotoMarkup(photo, t("Foto {n} bij {date}", { n: photoIndex + 1, date: dateLabel.textContent }), false, `day-${day.day_date}`);
            if (dayEditing && !photo.legacy) {
              const orderableCount = (day.photos || []).filter((dayPhoto) => !dayPhoto.legacy).length;
              if (orderableCount > 1) {
                const moveControls = document.createElement("div");
                moveControls.className = "timeline-photo-move";
                const moveBackButton = document.createElement("button");
                moveBackButton.type = "button";
                moveBackButton.textContent = "‹";
                moveBackButton.title = t("Foto naar voren verplaatsen");
                moveBackButton.setAttribute("aria-label", t("Foto {n} bij {date} naar voren verplaatsen", { n: photoIndex + 1, date: dateLabel.textContent }));
                moveBackButton.addEventListener("click", () => {
                  void moveTimelinePhoto(day, photo, -1);
                });
                const moveForwardButton = document.createElement("button");
                moveForwardButton.type = "button";
                moveForwardButton.textContent = "›";
                moveForwardButton.title = t("Foto naar achteren verplaatsen");
                moveForwardButton.setAttribute("aria-label", t("Foto {n} bij {date} naar achteren verplaatsen", { n: photoIndex + 1, date: dateLabel.textContent }));
                moveForwardButton.addEventListener("click", () => {
                  void moveTimelinePhoto(day, photo, 1);
                });
                moveControls.append(moveBackButton, moveForwardButton);
                item.append(moveControls);
              }
            }
            if (dayEditing && (!photo.legacy || photo.author === currentUser)) {
              const deleteButton = document.createElement("button");
              deleteButton.className = "timeline-photo-delete";
              deleteButton.type = "button";
              deleteButton.textContent = "×";
              deleteButton.setAttribute("aria-label", t("Verwijder foto {n} bij {date}", { n: photoIndex + 1, date: dateLabel.textContent }));
              deleteButton.title = t("Foto verwijderen");
              deleteButton.addEventListener("click", () => {
                void deleteTimelinePhoto(day, photo, deleteButton);
              });
              item.append(deleteButton);
            }
            photos.append(item);
          };
          async function moveTimelinePhoto(day, photo, direction) {
            const nonLegacy = day.photos.filter((item) => !item.legacy);
            const legacy = day.photos.filter((item) => item.legacy);
            const currentIndex = nonLegacy.findIndex((item) => item.id === photo.id);
            const targetIndex = currentIndex + direction;
            if (currentIndex === -1 || targetIndex < 0 || targetIndex >= nonLegacy.length) return;
            [nonLegacy[currentIndex], nonLegacy[targetIndex]] = [nonLegacy[targetIndex], nonLegacy[currentIndex]];
            const previousOrder = day.photos;
            day.photos = [...nonLegacy, ...legacy];
            photos.replaceChildren();
            day.photos.forEach(appendPhotoItem);
            try {
              await apiRequest("timeline-photo-reorder", {
                method: "POST",
                body: JSON.stringify({ date: day.day_date, order: nonLegacy.map((item) => item.id) })
              });
            } catch (error) {
              day.photos = previousOrder;
              photos.replaceChildren();
              day.photos.forEach(appendPhotoItem);
              setTimelineStatus(error.message, true);
            }
          }
          (day.photos || []).forEach(appendPhotoItem);
          form.append(photos);
          const flightInfo = day.day_date === "2026-12-04"
            ? { richting: "heen", heading: t("Heenvlucht Eindhoven → Yerevan"), title: t("Vluchtinformatie Eindhoven naar Yerevan") }
            : day.day_date === "2026-12-14"
              ? { richting: "terug", heading: t("Terugvlucht Yerevan → Eindhoven"), title: t("Vluchtinformatie Yerevan naar Eindhoven") }
              : null;
          if (flightInfo) {
            const flightSection = document.createElement("section");
            flightSection.className = "timeline-flight";
            const flightHeading = document.createElement("h4");
            flightHeading.textContent = flightInfo.heading;
            const flightFrame = document.createElement("iframe");
            flightFrame.src = `vlucht.html?richting=${flightInfo.richting}&lang=${getLang()}`;
            flightFrame.title = flightInfo.title;
            flightFrame.loading = "lazy";
            flightFrame.addEventListener("load", () => {
              const flightCard = flightFrame.contentDocument?.querySelector(".flight-card");
              if (!flightCard) return;
              const syncHeight = () => {
                flightFrame.style.height = `${Math.ceil(flightCard.getBoundingClientRect().height + 4)}px`;
              };
              syncHeight();
              new ResizeObserver(syncHeight).observe(flightCard);
            });
            flightSection.append(flightHeading, flightFrame);
            form.append(flightSection);
          }
          const overnightLabel = document.createElement("label");
          overnightLabel.textContent = t("Overnachtingsplek");
          const overnightSelect = document.createElement("select");
          let overnightEditing = !day.overnight_id;
          const noOvernightOption = document.createElement("option");
          noOvernightOption.value = "";
          noOvernightOption.textContent = t("Geen overnachting gekozen");
          overnightSelect.append(noOvernightOption);
          highlights
            .filter((highlight) => highlight.color === "#7256a5")
            .sort((first, second) => first.name.localeCompare(second.name, getLang()))
            .forEach((highlight) => {
              const option = document.createElement("option");
              option.value = highlight.id;
              option.textContent = highlight.name;
              overnightSelect.append(option);
            });
          overnightSelect.value = day.overnight_id || "";
          const overnightValue = document.createElement("input");
          overnightValue.type = "hidden";
          overnightValue.name = "overnight_id";
          overnightValue.value = overnightSelect.value;
          const overnightEditButton = document.createElement("button");
          overnightEditButton.className = "overnight-edit-button";
          overnightEditButton.type = "button";
          overnightEditButton.hidden = !dayEditing || !day.overnight_id;
          const updateOvernightControls = () => {
            overnightSelect.disabled = !dayEditing || (!!day.overnight_id && !overnightEditing);
            overnightEditButton.hidden = !dayEditing || !day.overnight_id;
            overnightEditButton.textContent = t(overnightEditing ? "Gereed" : "✎ Bewerken");
            overnightEditButton.setAttribute(
              "aria-label",
              t(overnightEditing ? "Overnachtingsplek bewerken afronden" : "Overnachtingsplek bewerken")
            );
          };
          updateOvernightControls();
          overnightEditButton.addEventListener("click", () => {
            if (!dayEditing || !day.overnight_id) return;
            overnightEditing = !overnightEditing;
            updateOvernightControls();
            if (overnightEditing) overnightSelect.focus();
          });
          const overnightControls = document.createElement("div");
          overnightControls.className = "overnight-controls";
          overnightLabel.append(overnightSelect);
          overnightControls.append(overnightLabel, overnightEditButton, overnightValue);
          const overnightMapLink = document.createElement("button");
          overnightMapLink.className = "overnight-map-link";
          overnightMapLink.type = "button";
          overnightMapLink.hidden = !day.overnight_id;
          overnightMapLink.dataset.openOvernightHighlight = day.overnight_id || "";
          const selectedOvernight = highlights.find((highlight) => highlight.id === day.overnight_id);
          overnightMapLink.textContent = selectedOvernight
            ? t("Toon {name} op de kaart", { name: selectedOvernight.name })
            : "";
          overnightMapLink.addEventListener("click", () => {
            if (overnightMapLink.dataset.openOvernightHighlight) {
              openHighlightOnMap(overnightMapLink.dataset.openOvernightHighlight);
            }
          });
          overnightSelect.addEventListener("change", async () => {
            const previousId = day.overnight_id || "";
            const selectedId = overnightSelect.value;
            overnightSelect.disabled = true;
            overnightEditButton.disabled = true;
            try {
              await apiRequest("timeline-overnight-save", {
                method: "POST",
                body: JSON.stringify({
                  date: day.day_date,
                  highlight_id: selectedId || null
                })
              });
              day.overnight_id = selectedId || null;
              overnightValue.value = selectedId;
              overnightEditing = !selectedId;
              updateTimelineWeatherCard(header, day);
              if (selectedId) void loadWeatherForecast();
              const highlight = highlights.find((item) => item.id === selectedId);
              overnightMapLink.hidden = !highlight;
              overnightMapLink.dataset.openOvernightHighlight = highlight?.id || "";
              overnightMapLink.textContent = highlight ? t("Toon {name} op de kaart", { name: highlight.name }) : "";
              updateOvernightControls();
              setTimelineStatus(t(selectedId ? "Overnachtingsplek opgeslagen." : "Overnachtingsplek verwijderd."));
            } catch (error) {
              overnightSelect.value = previousId;
              updateOvernightControls();
              setTimelineStatus(error.message, true);
            } finally {
              overnightEditButton.disabled = false;
              updateOvernightControls();
            }
          });
          if (dayEditing) {
            form.append(overnightControls, overnightMapLink);
          } else if (selectedOvernight) {
            const publicOvernight = document.createElement("div");
            publicOvernight.className = "activity-field";
            const publicOvernightHeading = document.createElement("span");
            publicOvernightHeading.className = "activity-field-heading";
            publicOvernightHeading.textContent = t("Overnachtingsplek");
            publicOvernight.append(publicOvernightHeading);
            const link = document.createElement("button");
            link.className = "timeline-public-highlight";
            link.type = "button";
            link.setAttribute("aria-label", t("Toon {name} op de kaart", { name: selectedOvernight.name }));
            const name = document.createElement("span");
            name.textContent = selectedOvernight.name;
            const category = document.createElement("small");
            category.textContent = t("Overnachting");
            link.append(name, category);
            link.addEventListener("click", () => openHighlightOnMap(selectedOvernight.id));
            publicOvernight.append(link);
            form.append(publicOvernight);
          }

          const activityLabel = document.createElement("div");
          activityLabel.className = "activity-field";
          const activityHeading = document.createElement("span");
          activityHeading.className = "activity-field-heading";
          activityHeading.textContent = t("Activiteiten en bezienswaardigheden");
          const activityPicker = document.createElement("div");
          activityPicker.className = "activity-picker";
          const activityToggle = document.createElement("button");
          activityToggle.className = "activity-picker-toggle";
          activityToggle.type = "button";
          activityToggle.disabled = !dayEditing;
          activityToggle.setAttribute("aria-expanded", "false");
          activityToggle.setAttribute("aria-label", t("Selecteer activiteiten en bezienswaardigheden"));
          const activitySummary = document.createElement("span");
          activitySummary.className = "activity-picker-summary";
          const activityArrow = document.createElement("span");
          activityArrow.className = "activity-picker-arrow";
          activityArrow.setAttribute("aria-hidden", "true");
          activityArrow.textContent = "▾";
          activityToggle.append(activitySummary, activityArrow);
          const activityOptions = document.createElement("div");
          activityOptions.className = "activity-picker-options";
          activityOptions.id = `activity-options-${day.day_date}`;
          activityOptions.hidden = true;
          activityToggle.setAttribute("aria-controls", activityOptions.id);
          const selectedActivityIds = new Set(day.activity_ids || []);
          const selectedActivityNames = [];
          highlights
            .filter((highlight) => highlight.color !== "#7256a5")
            .sort((first, second) => first.name.localeCompare(second.name, getLang()))
            .forEach((highlight) => {
              const optionLabel = document.createElement("label");
              optionLabel.className = "activity-picker-option";
              const checkbox = document.createElement("input");
              checkbox.type = "checkbox";
              checkbox.name = "activity_ids";
              checkbox.value = highlight.id;
              checkbox.checked = selectedActivityIds.has(highlight.id);
              checkbox.disabled = !dayEditing;
              checkbox.addEventListener("change", () => {
                const selectedNames = Array.from(activityOptions.querySelectorAll('input[name="activity_ids"]:checked'))
                  .map((input) => input.dataset.name);
                activitySummary.textContent = selectedNames.length
                  ? t("{count} geselecteerd: {names}", { count: selectedNames.length, names: selectedNames.join(", ") })
                  : t("Geen activiteiten geselecteerd");
              });
              checkbox.dataset.name = highlight.name;
              if (checkbox.checked) selectedActivityNames.push(highlight.name);
              const optionName = document.createElement("span");
              optionName.textContent = highlight.name;
              optionLabel.append(checkbox, optionName);
              activityOptions.append(optionLabel);
            });
          activitySummary.textContent = selectedActivityNames.length
            ? t("{count} geselecteerd: {names}", { count: selectedActivityNames.length, names: selectedActivityNames.join(", ") })
            : highlights.some((highlight) => highlight.color !== "#7256a5")
              ? t("Geen activiteiten geselecteerd")
              : t("Voeg eerst highlights toe");
          activityToggle.addEventListener("click", () => {
            const isOpening = activityOptions.hidden;
            timelineContainer.querySelectorAll(".activity-picker-options").forEach((options) => {
              options.hidden = true;
              options.previousElementSibling.setAttribute("aria-expanded", "false");
            });
            activityOptions.hidden = !isOpening;
            activityToggle.setAttribute("aria-expanded", String(isOpening));
          });
          if (dayEditing) {
            activityLabel.append(activityHeading);
            activityPicker.append(activityToggle, activityOptions);
            activityLabel.append(activityPicker);
            form.append(activityLabel);
          } else {
            const selectedActivities = (day.activity_ids || [])
              .map((id) => highlights.find((highlight) => highlight.id === id))
              .filter(Boolean);
            if (selectedActivities.length) {
              activityLabel.append(activityHeading);
              const publicActivities = document.createElement("div");
              publicActivities.className = "timeline-public-highlights";
              selectedActivities.forEach((highlight) => {
                const link = document.createElement("button");
                link.className = "timeline-public-highlight";
                link.type = "button";
                link.setAttribute("aria-label", t("Toon {name} op de kaart", { name: highlight.name }));
                const name = document.createElement("span");
                name.textContent = highlight.name;
                const category = document.createElement("small");
                category.textContent = categoryLabel(highlight.color);
                link.append(name, category);
                link.addEventListener("click", () => openHighlightOnMap(highlight.id));
                publicActivities.append(link);
              });
              activityLabel.append(publicActivities);
              form.append(activityLabel);
            }
          }

          if (dayEditing) {
            const photoLabel = document.createElement("label");
            photoLabel.textContent = t("Foto’s");
            const photoInput = document.createElement("input");
            photoInput.name = "photos";
            photoInput.type = "file";
            photoInput.accept = "image/jpeg,image/png,image/webp";
            photoInput.multiple = true;
            const photoUploadStatus = document.createElement("p");
            photoUploadStatus.className = "timeline-hint timeline-photo-upload-status";
            photoUploadStatus.setAttribute("aria-live", "polite");
            const setPhotoUploadStatus = (message, isError = false) => {
              photoUploadStatus.textContent = message;
              photoUploadStatus.classList.toggle("error", isError);
              setTimelineStatus(message, isError);
            };
            photoInput.addEventListener("change", async () => {
              const files = Array.from(photoInput.files || []);
              photoInput.value = "";
              if (!files.length) {
                setPhotoUploadStatus(t("Geen foto geselecteerd."));
                return;
              }
              photoInput.disabled = true;
              setPhotoUploadStatus(files.length === 1 ? t("Foto wordt geüpload…") : t("Foto's worden geüpload…"));
              try {
                for (const [index, file] of files.entries()) {
                  setPhotoUploadStatus(t("Foto {n} van {total} wordt verwerkt ({filename})…", { n: index + 1, total: files.length, filename: file.name }));
                  const photoBlobs = await compressTimelinePhoto(file);
                  const photo = { id: newPhotoId(), ...photoBlobs, legacy: false };
                  await uploadTimelinePhoto(day.day_date, photo);
                  day.photos.push({ id: photo.id, legacy: false });
                  appendPhotoItem({ id: photo.id, legacy: false });
                }
                setPhotoUploadStatus(files.length === 1 ? t("Foto toegevoegd.") : t("Foto's toegevoegd."));
              } catch (error) {
                setPhotoUploadStatus(error.message, true);
              } finally {
                photoInput.disabled = false;
              }
            });
            photoLabel.append(photoInput);
            form.append(photoLabel);
            const photoHelp = document.createElement("p");
            photoHelp.className = "timeline-hint";
            photoHelp.textContent = t("Foto’s worden direct na selecteren geüpload en verkleind.");
            form.append(photoHelp);
            form.append(photoUploadStatus);

            const formActions = document.createElement("div");
            formActions.className = "timeline-form-actions";
            const saveButton = document.createElement("button");
            saveButton.className = "timeline-save";
            saveButton.type = "submit";
            saveButton.textContent = t("Opslaan");
            const statusButton = document.createElement("button");
            statusButton.className = "timeline-status-toggle";
            statusButton.type = "button";
            statusButton.dataset.toggleDayStatus = day.day_date;
            statusButton.textContent = t(completed ? "Terug naar planning" : "Zet om naar dagverslag");
            formActions.append(saveButton, statusButton);
            form.append(formActions);
          }
          const commentsSection = document.createElement("section");
          commentsSection.className = "timeline-comments";
          const commentsHeading = document.createElement("h4");
          commentsHeading.textContent = t("Opmerkingen over deze dag");
          const commentsList = document.createElement("div");
          commentsList.className = "timeline-comment-list";
          const comments = Array.isArray(day.comments) ? day.comments : [];
          if (comments.length > 0) {
            commentsList.innerHTML = comments.map((comment) => commentMarkup(comment, "timeline")).join("");
          } else {
            const emptyComments = document.createElement("p");
            emptyComments.className = "timeline-hint";
            emptyComments.textContent = t("Nog geen opmerkingen.");
            commentsList.append(emptyComments);
          }
          commentsSection.append(commentsHeading, commentsList);
          if (signedIn) {
            const commentForm = document.createElement("form");
            commentForm.className = "timeline-comment-form";
            commentForm.dataset.date = day.day_date;
            commentForm.innerHTML = `<label>${t("Opmerking toevoegen")}<textarea name="content" maxlength="1000" placeholder="${t("Reageer op de planning of het dagverslag…")}" required></textarea></label><button type="submit">${t("Opmerking plaatsen")}</button>`;
            commentsSection.append(commentForm);
          }
          const reactions = document.createElement("div");
          reactions.innerHTML = reactionMarkup("day", day.day_date, day.reactions);
          article.append(header, form, reactions.firstElementChild, commentsSection);
          if (weatherCard) header.after(weatherCard);
          return { dayLink, article };
      }

      function renderTimeline() {
        const planningVisible = authenticated || planningVisibleToGuests;
        const reportDays = timelineDays.filter((day) => day.day_status === "report").slice().reverse();
        const planningDays = planningVisible
          ? timelineDays.filter((day) => day.day_status !== "report")
          : [];
        const visibleDays = [...reportDays, ...planningDays];
        if (!visibleDays.some((day) => day.day_date === activeTimelineDate)) {
          activeTimelineDate = visibleDays[0]?.day_date || null;
        }
        const timelineScrollTop = timelineContainer.scrollTop;
        timelineNavigation.replaceChildren();
        timelineContainer.replaceChildren();
        const groups = [
          { label: "Dagverslagen", days: reportDays },
          { label: "Planning", days: planningDays }
        ];
        groups.forEach((group) => {
          if (!group.days.length) return;
          const heading = document.createElement("h3");
          heading.className = "timeline-block-heading";
          heading.textContent = t(group.label);
          timelineContainer.append(heading);
          group.days.forEach((day) => {
            const dayNumber = timelineDays.indexOf(day) + 1;
            const { dayLink, article } = buildTimelineDayEntry(day, dayNumber);
            timelineNavigation.append(dayLink);
            timelineContainer.append(article);
          });
        });
        timelineContainer.scrollTop = timelineScrollTop;
      }

      async function compressTimelinePhoto(file) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          throw new Error(t("{filename}: kies een JPG-, PNG- of WebP-foto.", { filename: file.name }));
        }
        if (file.size > 20000000) {
          throw new Error(t("{filename}: het originele bestand is groter dan 20 MB.", { filename: file.name }));
        }
        const bitmap = await createImageBitmap(file);
        try {
          const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(bitmap.width * scale));
          canvas.height = Math.max(1, Math.round(bitmap.height * scale));
          const context = canvas.getContext("2d");
          if (!context) throw new Error(t("Foto’s verkleinen wordt niet ondersteund in deze browser."));
          context.fillStyle = "#fff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          const thumbnailScale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
          const thumbnailCanvas = document.createElement("canvas");
          thumbnailCanvas.width = Math.max(1, Math.round(bitmap.width * thumbnailScale));
          thumbnailCanvas.height = Math.max(1, Math.round(bitmap.height * thumbnailScale));
          const thumbnailContext = thumbnailCanvas.getContext("2d");
          if (!thumbnailContext) throw new Error(t("Foto’s verkleinen wordt niet ondersteund in deze browser."));
          thumbnailContext.fillStyle = "#fff";
          thumbnailContext.fillRect(0, 0, thumbnailCanvas.width, thumbnailCanvas.height);
          thumbnailContext.drawImage(bitmap, 0, 0, thumbnailCanvas.width, thumbnailCanvas.height);
          for (const quality of [0.82, 0.7, 0.58, 0.46]) {
            const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
            if (blob && blob.size <= 1900000) {
              const thumbnail = await new Promise((resolve) =>
                thumbnailCanvas.toBlob(resolve, "image/jpeg", 0.72)
              );
              if (!thumbnail || thumbnail.size > 524288) {
                throw new Error(t("{filename}: de kleinere voorbeeldfoto kon niet worden gemaakt.", { filename: file.name }));
              }
              return { blob, thumbnail };
            }
          }
          throw new Error(t("{filename}: kies een kleinere foto.", { filename: file.name }));
        } finally {
          bitmap.close();
        }
      }

      async function uploadTimelinePhoto(date, photo) {
        const body = new FormData();
        body.append("date", date);
        body.append("photoId", photo.id);
        body.append("photo", photo.blob, "reisfoto.jpg");
        if (photo.thumbnail) body.append("thumbnail", photo.thumbnail, "reisfoto-thumbnail.jpg");
        await apiRequest("timeline-photo-upload", { method: "POST", body });
      }

      async function deleteTimelinePhoto(day, photo, button) {
        if (!authenticated || !window.confirm(t("Wil je deze foto definitief verwijderen?"))) return;
        button.disabled = true;
        try {
          const result = await apiRequest("timeline-photo-delete", {
            method: "POST",
            body: JSON.stringify({ id: photo.id, legacy: photo.legacy === true })
          });
          if (result.date !== day.day_date) {
            throw new Error(t("De foto hoort niet bij deze reisdag."));
          }
          day.photos = day.photos.filter((item) =>
            item.id !== photo.id || (item.legacy === true) !== (photo.legacy === true)
          );
          day.plan = removePhotoMarker(day.plan || "", photo.id);
          day.report = removePhotoMarker(day.report || "", photo.id);
          const form = button.closest(".timeline-form");
          ["plan", "report"].forEach((fieldName) => {
            const input = form?.elements.namedItem(fieldName);
            if (!(input instanceof HTMLTextAreaElement)) return;
            input.value = removePhotoMarker(input.value, photo.id);
            const preview = input.closest("label")?.querySelector(".timeline-link-preview");
            if (!preview) return;
            preview.hidden = !anyStoredMarkerPattern.test(input.value);
            preview.innerHTML = !preview.hidden
              ? renderStoredText(input.value, day.photos)
              : "";
          });
          button.closest(".timeline-photo-item")?.remove();
          setTimelineStatus(t("Foto verwijderd."));
        } catch (error) {
          button.disabled = false;
          setTimelineStatus(error.message, true);
        }
      }

      async function saveTimelineDay(form) {
        const date = form.dataset.date;
        syncRichEditors(form);
        const formData = new FormData(form);
        const plan = formData.get("plan");
        const existingDay = timelineDays.find((day) => day.day_date === date);
        const submittedReport = formData.get("report");
        const report = typeof submittedReport === "string"
          ? submittedReport
          : existingDay?.report || "";
        const dayStatus = form.dataset.dayStatus || existingDay?.day_status || "planning";
        const overnightId = formData.get("overnight_id");
        const activityIds = formData.getAll("activity_ids");
        const videoUrls = formData.getAll("video_url")
          .map((value) => (typeof value === "string" ? value.trim() : ""))
          .filter((value) => value !== "");
        const titleInput = form.closest(".timeline-day")?.querySelector(".timeline-day-title-input");
        const title = titleInput ? titleInput.value.trim() : (existingDay?.title || "");
        const authorSelect = form.closest(".timeline-day")?.querySelector(".timeline-day-author-select");
        const author = authorSelect ? authorSelect.value : (existingDay?.author || "");
        if (
          typeof plan !== "string" ||
          typeof report !== "string" ||
          typeof overnightId !== "string" ||
          activityIds.some((activityId) => typeof activityId !== "string")
        ) {
          throw new Error(t("Vul geldige tekst in voor planning en reisverslag."));
        }
        const pendingInlinePhotos = form.pendingInlinePhotos || [];
        const button = form.querySelector(".timeline-save");
        const statusButton = form.querySelector(".timeline-status-toggle");
        button.disabled = true;
        if (statusButton) statusButton.disabled = true;
        try {
          await apiRequest("timeline-save", {
            method: "POST",
            body: JSON.stringify({
              date,
              plan,
              report,
              day_status: dayStatus,
              overnight_id: overnightId || null,
              activity_ids: activityIds,
              video_urls: videoUrls,
              title,
              author
            })
          });
          for (const photo of pendingInlinePhotos) {
            await uploadTimelinePhoto(date, photo);
          }
          editingTimelineDays.delete(date);
          await loadTimeline();
          pendingInlinePhotos.forEach((photo) => URL.revokeObjectURL(photo.localUrl));
          setTimelineStatus(t("Planning, dagverslag en foto’s zijn bewaard."));
        } finally {
          button.disabled = false;
          if (statusButton) statusButton.disabled = false;
        }
      }

      function markTimelineFormDirty(event) {
        if (event.type === "change" && event.target.matches('[name="overnight_id"]')) return;
        const form = event.target.closest(".timeline-form");
        if (form) form.dataset.dirty = "true";
      }

      function setActiveTimelineDate(date) {
        activeTimelineDate = date;
        timelineNavigation.querySelectorAll("[data-timeline-date]").forEach((dayLink) => {
          dayLink.setAttribute("aria-current", dayLink.dataset.timelineDate === date ? "date" : "false");
        });
      }

      timelineContainer.addEventListener("input", markTimelineFormDirty);
      timelineContainer.addEventListener("change", markTimelineFormDirty);

      timelineNavigation.addEventListener("click", (event) => {
        const dayLink = event.target.closest("[data-timeline-date]");
        if (!dayLink || !timelineNavigation.contains(dayLink)) return;
        const day = timelineContainer.querySelector(`#timeline-day-${CSS.escape(dayLink.dataset.timelineDate)}`);
        if (!day) return;
        setActiveTimelineDate(dayLink.dataset.timelineDate);
        const containerTop = timelineContainer.getBoundingClientRect().top;
        const dayTop = day.getBoundingClientRect().top;
        timelineContainer.scrollTo({
          top: timelineContainer.scrollTop + dayTop - containerTop - 8,
          behavior: "smooth"
        });
      });

      let timelineScrollFrame = 0;
      timelineContainer.addEventListener("scroll", () => {
        if (timelineScrollFrame) return;
        timelineScrollFrame = window.requestAnimationFrame(() => {
          timelineScrollFrame = 0;
          const containerTop = timelineContainer.getBoundingClientRect().top;
          const days = timelineContainer.querySelectorAll(".timeline-day");
          let currentDay = days[0];
          days.forEach((day) => {
            if (day.getBoundingClientRect().top <= containerTop + 80) currentDay = day;
          });
          if (currentDay) setActiveTimelineDate(currentDay.dataset.date);
        });
      });

      timelineContainer.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-toggle-day-status]");
        if (!button || !authenticated) return;
        const form = button.closest(".timeline-day")?.querySelector(".timeline-form");
        if (!form) return;
        const currentStatus = form.dataset.dayStatus || "planning";
        const nextStatus = currentStatus === "report" ? "planning" : "report";
        form.dataset.dayStatus = nextStatus;
        button.disabled = true;
        try {
          await saveTimelineDay(form);
          setTimelineStatus(t(nextStatus === "report"
            ? "Dag omgezet naar dagverslag."
            : "Dag teruggezet naar planning."));
        } catch (error) {
          form.dataset.dayStatus = currentStatus;
          setTimelineStatus(error.message, true);
        } finally {
          button.disabled = false;
        }
      });

      timelineContainer.addEventListener("submit", async (event) => {
        const commentForm = event.target.closest(".timeline-comment-form");
        if (commentForm) {
          event.preventDefault();
          if (!signedIn) return;
          const submitButton = commentForm.querySelector("button[type=submit]");
          const content = new FormData(commentForm).get("content");
          if (typeof content !== "string" || !content.trim()) return;
          submitButton.disabled = true;
          try {
            await apiRequest("timeline-comment-save", {
              method: "POST",
              body: JSON.stringify({ date: commentForm.dataset.date, content })
            });
            await loadTimeline();
            setTimelineStatus(t("Opmerking geplaatst."));
          } catch (error) {
            setTimelineStatus(error.message, true);
            submitButton.disabled = false;
          }
          return;
        }
        const form = event.target.closest(".timeline-form");
        if (!form) return;
        event.preventDefault();
        if (!authenticated) return;
        try {
          setTimelineStatus(t("Dag wordt bewaard…"));
          await saveTimelineDay(form);
        } catch (error) {
          console.error("De reisdag kon niet worden bewaard.", error);
          setTimelineStatus(error.message, true);
          const button = form.querySelector(".timeline-save");
          if (button) button.disabled = false;
        }
      });

