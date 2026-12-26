const API_KEY = "0e2ceb4aca950a4da71d3a631467d1a3";
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");
const error = document.getElementById("error");

const weatherCard = document.getElementById("weatherCard");
const cityName = document.getElementById("cityName");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

const searchHistory = document.getElementById("searchHistory");

// Get saved searches
let recentSearches = JSON.parse(
    localStorage.getItem("weatherSearches")
) || [];

// Display search history
function displayHistory() {
    searchHistory.innerHTML = "";

    recentSearches.forEach(city => {
        const li = document.createElement("li");
        const button = document.createElement("button");

        button.textContent = city;

        button.addEventListener("click", () => {
            cityInput.value = city;
            getWeather(city);
        });

        li.appendChild(button);
        searchHistory.appendChild(li);
    });
}

// Save last 3 searches
function saveSearch(city) {
    recentSearches = recentSearches.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    recentSearches.unshift(city);

    recentSearches = recentSearches.slice(0, 3);

    localStorage.setItem(
        "weatherSearches",
        JSON.stringify(recentSearches)
    );

    displayHistory();
}

// Get weather data
async function getWeather(city) {

    city = city.trim();

    if (city === "") {
        error.textContent = "Please enter a city name!";
        weatherCard.hidden = true;
        return;
    }

    loading.hidden = false;
    error.textContent = "";
    weatherCard.hidden = true;
    searchBtn.disabled = true;

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("City not found!");
            }

            if (response.status === 401) {
                throw new Error("Invalid API key!");
            }

            throw new Error("Unable to get weather data.");
        }

        const data = await response.json();

        // Display weather information
        cityName.textContent = data.name;
        temperature.textContent = Math.round(data.main.temp) + "°C";
        description.textContent = data.weather[0].description;
        humidity.textContent = data.main.humidity + "%";
        wind.textContent = data.wind.speed + " m/s";

        // Weather icons
        const condition = data.weather[0].main;

        if (condition === "Clear") {
            weatherIcon.textContent = "☀️";
        } else if (condition === "Clouds") {
            weatherIcon.textContent = "☁️";
        } else if (condition === "Rain") {
            weatherIcon.textContent = "🌧️";
        } else if (condition === "Snow") {
            weatherIcon.textContent = "❄️";
        } else if (condition === "Thunderstorm") {
            weatherIcon.textContent = "⛈️";
        } else {
            weatherIcon.textContent = "🌤️";
        }

        // Show weather card with animation
        weatherCard.hidden = false;
        weatherCard.classList.remove("weather-animation");

        void weatherCard.offsetWidth;

        weatherCard.classList.add("weather-animation");

        // Save successful search
        saveSearch(data.name);

    } catch (err) {
        error.textContent = err.message;

    } finally {
        loading.hidden = true;
        searchBtn.disabled = false;
    }
}

// Search button
searchBtn.addEventListener("click", function () {
    getWeather(cityInput.value);
});

// Search using Enter key
cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        getWeather(cityInput.value);
    }
});

// Display saved history when page loads
displayHistory();

