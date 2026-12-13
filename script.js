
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

// Convert Celsius to Fahrenheit
function toFahrenheit(celsius) {
    return Math.round((celsius * 9 / 5) + 32);
}


function getWeatherEmoji(condition) {

    if (condition === "sunny") {
        return "☀️";
    }

    else if (condition === "partly-cloudy") {
        return "🌤️";
    }

    else if (condition === "cloudy") {
        return "☁️";
    }

    else if (condition === "rain") {
        return "🌧️";
    }

    else {
        return "🌈";
    }
}


function renderCurrent(data) {

    document.getElementById("cityName").textContent = data.city;

    document.getElementById("currentIcon").textContent =
        getWeatherEmoji(data.condition);

    const temperature = unit === "C"
        ? data.temperature
        : toFahrenheit(data.temperature);

    const feelsLike = unit === "C"
        ? data.feelsLike
        : toFahrenheit(data.feelsLike);

    document.getElementById("currentTemp").textContent =
        temperature + "°" + unit;

    document.getElementById("currentCondition").textContent =
        data.condition;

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
            ? day.max
            : toFahrenheit(day.max);

        const minTemp = unit === "C"
            ? day.min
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

renderCurrent(sampleWeather.current);
renderForecast(sampleWeather.daily);

// Celsius and Fahrenheit toggle
document.getElementById("unitToggle").addEventListener("click", function() {

    if (unit === "C") {
        unit = "F";
        this.textContent = "Switch to °C";
    } else {
        unit = "C";
        this.textContent = "Switch to °F";
    }

    renderCurrent(sampleWeather.current);
    renderForecast(sampleWeather.daily);

});

// City search form
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchMessage = document.getElementById("searchMessage");

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        searchMessage.textContent = "Please enter a city name.";
        return;
    }

    sampleWeather.current.city = city;
    renderCurrent(sampleWeather.current);
    searchMessage.textContent = `Showing sample weather for ${city}.`;
    cityInput.value = "";
});
