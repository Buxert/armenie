      function weatherCoordinateKey(latitude, longitude) {
        return `${latitude.toFixed(5)},${longitude.toFixed(5)}`;
      }

      function weatherDescription(code) {
        const descriptions = {
          0: "Onbewolkt",
          1: "Overwegend zonnig",
          2: "Half bewolkt",
          3: "Bewolkt",
          45: "Mist",
          48: "Rijpende mist",
          51: "Lichte motregen",
          53: "Motregen",
          55: "Dichte motregen",
          56: "Lichte ijzelmotregen",
          57: "Dichte ijzelmotregen",
          61: "Lichte regen",
          63: "Regen",
          65: "Zware regen",
          66: "Lichte ijzelregen",
          67: "Zware ijzelregen",
          71: "Lichte sneeuw",
          73: "Sneeuw",
          75: "Zware sneeuw",
          77: "Sneeuwkorrels",
          80: "Lichte regenbuien",
          81: "Regenbuien",
          82: "Zware regenbuien",
          85: "Lichte sneeuwbuien",
          86: "Zware sneeuwbuien",
          95: "Onweer",
          96: "Onweer met lichte hagel",
          99: "Onweer met zware hagel"
        };
        return t(descriptions[code] || "Weersituatie onbekend");
      }

      function weatherIcon(code) {
        if ([0, 1].includes(code)) return "☀️";
        if ([2, 3].includes(code)) return "⛅";
        if ([45, 48].includes(code)) return "🌫️";
        if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
        if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️";
        if ([95, 96, 99].includes(code)) return "⛈️";
        return "🌡️";
      }

      function overnightPlaceName(overnight) {
        const addressParts = typeof overnight.address === "string"
          ? overnight.address.split(",").map((part) => part.trim()).filter(Boolean)
          : [];
        const countryIndex = addressParts.findIndex((part) => {
          const normalized = part.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("nl");
          return /^(armenia|armenie|arménie|hayastan|republic of armenia|հայաստան)$/.test(normalized);
        });
        const placeParts = (countryIndex >= 0 ? addressParts.slice(0, countryIndex) : addressParts)
          .filter((part) => !/^\d{4,6}$/.test(part));
        return placeParts.at(-1) || overnight.name;
      }

      function timelineWeatherCard(day) {
        if (!day.overnight_id) return null;
        if (day.day_date < localDateString()) return null;
        const card = document.createElement("section");
        card.className = "timeline-weather";
        const heading = document.createElement("div");
        heading.className = "timeline-weather-heading";
        const headingText = document.createElement("div");
        const title = document.createElement("h4");
        title.textContent = t("Weer bij overnachtingsplek");
        const location = document.createElement("p");
        location.className = "timeline-weather-location";
        const source = document.createElement("a");
        source.className = "timeline-weather-source";
        source.href = "https://open-meteo.com/";
        source.target = "_blank";
        source.rel = "noopener noreferrer";
        source.textContent = "Open-Meteo ↗";
        headingText.append(title, location);
        heading.append(headingText, source);
        card.append(heading);

        const overnight = highlights.find((highlight) => highlight.id === day.overnight_id);
        if (!overnight) {
          location.textContent = t("De opgeslagen overnachtingsplek is niet beschikbaar.");
          return card;
        }
        title.textContent = overnightPlaceName(overnight);
        location.textContent = overnight.name;
        const latitude = Number(overnight.lat);
        const longitude = Number(overnight.lng);
        if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
          location.textContent = t("Voor deze overnachtingsplek zijn geen kaartcoördinaten beschikbaar.");
          return card;
        }
        const coordinateKey = weatherCoordinateKey(latitude, longitude);
        const forecast = weatherForecasts.get(coordinateKey);
        if (!forecast) {
          const message = document.createElement("p");
          message.className = "timeline-weather-message";
          const error = weatherForecastErrors.get(coordinateKey);
          message.textContent = error
            ? t("De weersverwachting is niet beschikbaar: {error}", { error })
            : t("Weersverwachting laden…");
          card.append(message);
          return card;
        }

        const daily = forecast.daily;
        const forecastIndex = Array.isArray(daily?.time) ? daily.time.indexOf(day.day_date) : -1;
        if (forecastIndex < 0) {
          const message = document.createElement("p");
          message.className = "timeline-weather-message";
          const lastForecastDate = daily?.time?.[daily.time.length - 1];
          message.textContent = lastForecastDate && day.day_date > lastForecastDate
            ? t("Voor deze datum is nog geen verwachting beschikbaar; Open-Meteo voorspelt maximaal 16 dagen vooruit.")
            : t("Voor deze datum is geen weersverwachting beschikbaar.");
          card.append(message);
          return card;
        }

        const rawWeatherCode = Array.isArray(daily.weather_code)
          ? daily.weather_code[forecastIndex]
          : null;
        const weatherCode = typeof rawWeatherCode === "number"
          ? rawWeatherCode
          : typeof rawWeatherCode === "string" && rawWeatherCode.trim() !== ""
            ? Number(rawWeatherCode)
            : Number.NaN;
        const summary = document.createElement("div");
        summary.className = "timeline-weather-summary";
        const icon = document.createElement("span");
        icon.className = "timeline-weather-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = Number.isFinite(weatherCode) ? weatherIcon(weatherCode) : "🌡️";
        const conditions = document.createElement("span");
        conditions.className = "timeline-weather-message";
        conditions.textContent = Number.isFinite(weatherCode)
          ? weatherDescription(weatherCode)
          : t("Dagverwachting");
        summary.append(icon, conditions);
        card.append(summary);

        const periods = document.createElement("div");
        periods.className = "timeline-weather-periods";
        [
          { label: t("Minimum"), values: daily.temperature_2m_min },
          { label: t("Maximum"), values: daily.temperature_2m_max }
        ].forEach(({ label, values }) => {
          const rawTemperature = Array.isArray(values) ? values[forecastIndex] : null;
          const temperature = typeof rawTemperature === "number"
            ? rawTemperature
            : typeof rawTemperature === "string" && rawTemperature.trim() !== ""
              ? Number(rawTemperature)
              : Number.NaN;
          if (!Number.isFinite(temperature)) return;
          const period = document.createElement("div");
          period.className = "timeline-weather-period";
          const periodLabel = document.createElement("span");
          periodLabel.textContent = label;
          const value = document.createElement("strong");
          value.textContent = `${Math.round(temperature)}°C`;
          period.append(periodLabel, value);
          periods.append(period);
        });
        if (periods.childElementCount > 0) {
          card.append(periods);
        } else {
          const message = document.createElement("p");
          message.className = "timeline-weather-message";
          message.textContent = t("Voor deze dag zijn nog geen temperaturen gepubliceerd.");
          card.append(message);
        }
        if (weatherForecastStale.has(coordinateKey)) {
          const note = document.createElement("p");
          note.className = "timeline-weather-note";
          note.textContent = t("Open-Meteo is tijdelijk niet bereikbaar; dit is de laatst opgehaalde verwachting.");
          card.append(note);
        }
        return card;
      }

      function updateTimelineWeatherCard(container, day) {
        const previous = container.querySelector(".timeline-weather");
        const next = timelineWeatherCard(day);
        if (previous && next) {
          previous.replaceWith(next);
        } else if (previous) {
          previous.remove();
        } else if (next) {
          container.append(next);
        }
      }

      async function loadWeatherForecast() {
        const locations = new Map();
        timelineDays.forEach((day) => {
          const overnight = highlights.find((highlight) => highlight.id === day.overnight_id);
          if (!overnight) return;
          const latitude = Number(overnight.lat);
          const longitude = Number(overnight.lng);
          if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
          locations.set(weatherCoordinateKey(latitude, longitude), { latitude, longitude });
        });
        const requests = [];
        locations.forEach(({ latitude, longitude }, coordinateKey) => {
          if (
            weatherLoading.has(coordinateKey)
            || Date.now() - (weatherFetchedAt.get(coordinateKey) || 0) < 900000
          ) {
            return;
          }
          weatherLoading.add(coordinateKey);
          requests.push((async () => {
            try {
              const result = await apiRequest("weather", {}, { latitude, longitude });
              if (
                !result.forecast
                || typeof result.forecast !== "object"
                || Array.isArray(result.forecast)
                || !Array.isArray(result.forecast.daily?.time)
                || typeof result.fetchedAt !== "number"
              ) {
                throw new Error(t("De weersverwachting heeft een ongeldig formaat."));
              }
              weatherForecasts.set(coordinateKey, result.forecast);
              weatherForecastStale.delete(coordinateKey);
              if (result.stale === true) weatherForecastStale.add(coordinateKey);
              weatherForecastErrors.delete(coordinateKey);
            } catch (error) {
              weatherForecastErrors.set(coordinateKey, error.message);
              if (weatherForecasts.has(coordinateKey)) weatherForecastStale.add(coordinateKey);
              console.error("De weersverwachting kon niet worden geladen.", error);
            } finally {
              weatherFetchedAt.set(coordinateKey, Date.now());
              weatherLoading.delete(coordinateKey);
            }
          })());
        });
        await Promise.all(requests);
        if (requests.length > 0 && timelineDays.length > 0) renderTimeline();
      }

