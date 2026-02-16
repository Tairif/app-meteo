const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const METEO_URL = "https://api.open-meteo.com/v1/forecast";

// On récupère les éléments HTML
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const weatherResult = document.getElementById("weather-result");
const errorMessage = document.getElementById("error-message");

// Écoute du clic
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city !== "") {
        getCoordinates(city);
    }
});

// Écoute de la touche Entrée
cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        const city = cityInput.value.trim();
        if (city !== "") {
            getCoordinates(city);
        }
    }
});

// Étape 1 : convertir le nom de ville en coordonnées GPS
async function getCoordinates(city) {
    const url = `${GEO_URL}?name=${city}&count=1&language=fr`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        // Si aucun résultat trouvé
        if (!data.results || data.results.length === 0) {
            showError();
            return;
        }

        const { latitude, longitude, name, country } = data.results[0];
        getWeather(latitude, longitude, name, country);

    } catch (error) {
        showError();
    }
}

// Étape 2 : récupérer la météo avec les coordonnées
async function getWeather(latitude, longitude, cityName, country) {
    const url = `${METEO_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m,weather_code&wind_speed_unit=kmh&language=fr`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        displayWeather(data, cityName, country);

    } catch (error) {
        showError();
    }
}

// Étape 3 : afficher les données
function displayWeather(data, cityName, country) {
    errorMessage.classList.add("hidden");
    weatherResult.classList.remove("hidden");

    const current = data.current;

    document.getElementById("city-name").textContent = `${cityName}, ${country}`;
    document.getElementById("temperature").textContent = `${Math.round(current.temperature_2m)}°C`;
    document.getElementById("humidity").textContent = `💧 Humidité : ${current.relative_humidity_2m}%`;
    document.getElementById("wind").textContent = `💨 Vent : ${Math.round(current.wind_speed_10m)} km/h`;

    // Convertir le weather_code en description et icône
    const { description, icon } = getWeatherInfo(current.weather_code);
    document.getElementById("description").textContent = description;
    document.getElementById("weather-icon").src = icon;
}

// Convertir le code météo en texte lisible et icône emoji
function getWeatherInfo(code) {
    const weatherCodes = {
        0:  { description: "Ciel dégagé", icon: "☀️" },
        1:  { description: "Principalement dégagé", icon: "🌤️" },
        2:  { description: "Partiellement nuageux", icon: "⛅" },
        3:  { description: "Couvert", icon: "☁️" },
        45: { description: "Brouillard", icon: "🌫️" },
        48: { description: "Brouillard givrant", icon: "🌫️" },
        51: { description: "Bruine légère", icon: "🌦️" },
        61: { description: "Pluie légère", icon: "🌧️" },
        63: { description: "Pluie modérée", icon: "🌧️" },
        65: { description: "Pluie forte", icon: "🌧️" },
        71: { description: "Neige légère", icon: "🌨️" },
        73: { description: "Neige modérée", icon: "❄️" },
        75: { description: "Neige forte", icon: "❄️" },
        80: { description: "Averses légères", icon: "🌦️" },
        81: { description: "Averses modérées", icon: "🌧️" },
        95: { description: "Orage", icon: "⛈️" },
        99: { description: "Orage avec grêle", icon: "⛈️" },
    };

    return weatherCodes[code] || { description: "Conditions inconnues", icon: "🌡️" };
}

// Afficher le message d'erreur
function showError() {
    weatherResult.classList.add("hidden");
    errorMessage.classList.remove("hidden");
}