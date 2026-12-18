
// Store all sample weather information
const sampleWeather = {
    current: {
        city: "New Delhi, India",
        temperature: 28,
        condition: "sunny",
        windSpeed: 12,
        humidity: 45,
        feelsLike: 30
    },

    daily: [
        { day: "Sat", condition: "sunny", max: 30, min: 20 },
        { day: "Sun", condition: "partly-cloudy", max: 29, min: 19 },
        { day: "Mon", condition: "cloudy", max: 26, min: 18 },
        { day: "Tue", condition: "rain", max: 24, min: 17 },
        { day: "Wed", condition: "partly-cloudy", max: 27, min: 19 },
        { day: "Thu", condition: "sunny", max: 31, min: 21 },
        { day: "Fri", condition: "partly-cloudy", max: 28, min: 20 }
    ]
};


// Start with Celsius
let unit = "C";

// Active weather state (initialized with sample data)
let currentWeatherData = sampleWeather;

// Convert Celsius to Fahrenheit
function toFahrenheit(celsius) {
    return Math.round((celsius * 9 / 5) + 32);
}

const weatherCodeMap = {
    0: { emoji: "☀️", label: "Clear sky" },
    1: { emoji: "🌤️", label: "Mainly clear" },
    2: { emoji: "🌤️", label: "Partly cloudy" },
    3: { emoji: "☁️", label: "Overcast" },
    45: { emoji: "🌫️", label: "Fog" },
    48: { emoji: "🌫️", label: "Fog" },
    51: { emoji: "🌦️", label: "Drizzle" },
    53: { emoji: "🌦️", label: "Drizzle" },
    55: { emoji: "🌦️", label: "Drizzle" },
    56: { emoji: "🌧️", label: "Freezing drizzle" },
    57: { emoji: "🌧️", label: "Freezing drizzle" },
    61: { emoji: "🌧️", label: "Rain" },
    63: { emoji: "🌧️", label: "Rain" },
    65: { emoji: "🌧️", label: "Rain" },
    66: { emoji: "🌧️", label: "Freezing rain" },
    67: { emoji: "🌧️", label: "Freezing rain" },
    71: { emoji: "❄️", label: "Snow" },
    73: { emoji: "❄️", label: "Snow" },
    75: { emoji: "❄️", label: "Snow" },
    77: { emoji: "❄️", label: "Snow grains" },
    80: { emoji: "🌧️", label: "Rain showers" },
    81: { emoji: "🌧️", label: "Rain showers" },
    82: { emoji: "🌧️", label: "Rain showers" },
    85: { emoji: "❄️", label: "Snow showers" },
    86: { emoji: "❄️", label: "Snow showers" },
    95: { emoji: "⛈️", label: "Thunderstorm" },
    96: { emoji: "⛈️", label: "Thunderstorm" },
    99: { emoji: "⛈️", label: "Thunderstorm" }
};

const legacyConditions = {
    "sunny": { emoji: "☀️", label: "Sunny" },
    "partly-cloudy": { emoji: "🌤️", label: "Partly cloudy" },
    "cloudy": { emoji: "☁️", label: "Cloudy" },
    "rain": { emoji: "🌧️", label: "Rain" }
};


function getWeatherEmoji(condition) {
    if (Object.prototype.hasOwnProperty.call(weatherCodeMap, condition)) {
        return weatherCodeMap[condition].emoji;
    }

    if (Object.prototype.hasOwnProperty.call(legacyConditions, condition)) {
        return legacyConditions[condition].emoji;
    }

    return "🌈";
}


function getWeatherDescription(condition) {
    if (Object.prototype.hasOwnProperty.call(weatherCodeMap, condition)) {
        return weatherCodeMap[condition].label;
    }

    if (Object.prototype.hasOwnProperty.call(legacyConditions, condition)) {
        return legacyConditions[condition].label;
    }

    return "Weather update";
}


function formatWeekday(dateString) {
    const date = new Date(dateString + "T00:00:00Z");
    if (Number.isNaN(date.getTime())) {
        return dateString;
    }
    return date.toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "UTC"
    });
}


async function getCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to look up city right now. Please try again.");
    }

    const data = await response.json();

    if (!data || !Array.isArray(data.results) || data.results.length === 0) {
        return null;
    }

    const firstMatch = data.results[0];

    if (
        !firstMatch ||
        typeof firstMatch.latitude !== "number" ||
        typeof firstMatch.longitude !== "number" ||
        typeof firstMatch.name !== "string" ||
        firstMatch.name.trim() === ""
    ) {
        throw new Error("Received invalid location data. Please try another search.");
    }

    const properName = firstMatch.country
        ? `${firstMatch.name}, ${firstMatch.country}`
        : firstMatch.name;

    return {
        latitude: firstMatch.latitude,
        longitude: firstMatch.longitude,
        name: properName
    };
}


async function getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data right now. Please try again.");
    }

    const data = await response.json();
    return data;
}


function formatWeatherData(cityName, apiData) {
    if (
        !apiData ||
        !apiData.current ||
        !apiData.daily ||
        typeof apiData.current.temperature_2m !== "number" ||
        typeof apiData.current.relative_humidity_2m !== "number" ||
        typeof apiData.current.apparent_temperature !== "number" ||
        typeof apiData.current.weather_code !== "number" ||
        typeof apiData.current.wind_speed_10m !== "number" ||
        !Array.isArray(apiData.daily.time) ||
        !Array.isArray(apiData.daily.weather_code) ||
        !Array.isArray(apiData.daily.temperature_2m_max) ||
        !Array.isArray(apiData.daily.temperature_2m_min) ||
        apiData.daily.time.length < 7 ||
        apiData.daily.weather_code.length < 7 ||
        apiData.daily.temperature_2m_max.length < 7 ||
        apiData.daily.temperature_2m_min.length < 7
    ) {
        throw new Error("Received incomplete weather data. Please try again.");
    }

    const daily = [];

    for (let i = 0; i < 7; i++) {
        const maxTemp = apiData.daily.temperature_2m_max[i];
        const minTemp = apiData.daily.temperature_2m_min[i];
        const code = apiData.daily.weather_code[i];
        const dateStr = apiData.daily.time[i];

        if (
            typeof maxTemp !== "number" ||
            typeof minTemp !== "number" ||
            typeof code !== "number" ||
            typeof dateStr !== "string"
        ) {
            throw new Error("Received invalid forecast data. Please try again.");
        }

        daily.push({
            day: formatWeekday(dateStr),
            condition: code,
            max: maxTemp,
            min: minTemp
        });
    }

    return {
        current: {
            city: cityName,
            temperature: apiData.current.temperature_2m,
            condition: apiData.current.weather_code,
            windSpeed: Math.round(apiData.current.wind_speed_10m),
            humidity: Math.round(apiData.current.relative_humidity_2m),
            feelsLike: apiData.current.apparent_temperature
        },
        daily: daily
    };
}


function renderCurrent(data) {

    document.getElementById("cityName").textContent = data.city;

    document.getElementById("currentIcon").textContent =
        getWeatherEmoji(data.condition);

    const temperature = unit === "C"
        ? Math.round(data.temperature)
        : toFahrenheit(data.temperature);

    const feelsLike = unit === "C"
        ? Math.round(data.feelsLike)
        : toFahrenheit(data.feelsLike);

    document.getElementById("currentTemp").textContent =
        temperature + "°" + unit;

    document.getElementById("currentCondition").textContent =
        getWeatherDescription(data.condition);

    document.getElementById("windSpeed").textContent =
        data.windSpeed + " km/h";

    document.getElementById("humidity").textContent =
        data.humidity + "%";

    document.getElementById("feelsLike").textContent =
        feelsLike + "°" + unit;
}


function renderForecast(days) {

    const forecastContainer =
        document.getElementById("forecastContainer");

    forecastContainer.innerHTML = "";

    days.forEach(function(day) {

        const maxTemp = unit === "C"
            ? Math.round(day.max)
            : toFahrenheit(day.max);

        const minTemp = unit === "C"
            ? Math.round(day.min)
            : toFahrenheit(day.min);

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${day.day}</h3>
            <span>${getWeatherEmoji(day.condition)}</span>
            <p>${maxTemp}°${unit} / ${minTemp}°${unit}</p>
        `;

        forecastContainer.appendChild(card);

    });
}

renderCurrent(currentWeatherData.current);
renderForecast(currentWeatherData.daily);

// Celsius and Fahrenheit toggle
document.getElementById("unitToggle").addEventListener("click", function() {

    if (unit === "C") {
        unit = "F";
        this.textContent = "Switch to °C";
    } else {
        unit = "C";
        this.textContent = "Switch to °F";
    }

    renderCurrent(currentWeatherData.current);
    renderForecast(currentWeatherData.daily);

});

// City search form
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = searchForm.querySelector('button[type="submit"]');
const searchMessage = document.getElementById("searchMessage");

searchForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        searchMessage.textContent = "Please enter a city name.";
        return;
    }

    searchMessage.textContent = "Loading...";
    searchButton.disabled = true;

    try {
        const location = await getCoordinates(city);

        if (!location) {
            searchMessage.textContent = "City not found";
            return;
        }

        const weatherResponse = await getWeather(location.latitude, location.longitude);
        const weatherData = formatWeatherData(location.name, weatherResponse);

        currentWeatherData = weatherData;
        renderCurrent(currentWeatherData.current);
        renderForecast(currentWeatherData.daily);

        searchMessage.textContent = `Showing live weather for ${location.name}.`;
        cityInput.value = "";
    } catch (error) {
        if (error && error.name === "TypeError") {
            searchMessage.textContent = "Network error. Please check your internet connection and try again.";
        } else {
            searchMessage.textContent = error && error.message
                ? error.message
                : "Unable to load weather data right now. Please try again.";
        }
    } finally {
        searchButton.disabled = false;
    }
});

