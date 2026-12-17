
const API_KEY = "83f863ae58cc349737c795fe0de793b8";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

async function getWeather() {
    const city = cityInput.value.trim();
    const error = document.getElementById("errorMessage");
    const forecastDiv = document.getElementById("forecast");

    if (!city) {
        error.textContent = "Please enter a city name!";
        return;
    }

    error.textContent = "Loading weather...";
    searchBtn.disabled = true;

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Weather not found!");
        }

        // City Name
        document.getElementById("cityName").textContent = data.name;

        // Temperature
        document.getElementById("temperature").textContent =
            `${Math.round(data.main.temp)}°C`;

        // Weather Condition
        const condition = data.weather[0].main;
        const description = data.weather[0].description;

        // Change Background
        document.body.classList.remove(
            "sunny", "cloudy", "rainy", "misty"
        );

        if (condition === "Clear") {
            document.body.classList.add("sunny");
        } else if (
            ["Rain", "Drizzle", "Thunderstorm"].includes(condition)
        ) {
            document.body.classList.add("rainy");
        } else if (
            ["Mist", "Fog", "Haze", "Smoke", "Dust", "Sand", "Ash", "Squall", "Tornado"]
                .includes(condition)
        ) {
            document.body.classList.add("misty");
        } else {
            document.body.classList.add("cloudy");
        }

        // Weather Icons
        const icons = {
            Clear: "☀️",
            Clouds: "☁️",
            Rain: "🌧️",
            Drizzle: "🌦️",
            Thunderstorm: "⛈️",
            Snow: "❄️",
            Mist: "🌫️",
            Fog: "🌫️",
            Haze: "🌫️",
            Smoke: "🌫️",
            Dust: "🌪️",
            Sand: "🌪️"
        };

        document.getElementById("description").textContent =
            `${icons[condition] || "🌤️"} ${description}`;

        // Weather Details
        document.getElementById("humidity").textContent =
            `${data.main.humidity}%`;

        document.getElementById("wind").textContent =
            `${data.wind.speed} m/s`;

        document.getElementById("pressure").textContent =
            `${data.main.pressure} hPa`;

        // Forecast
        await getForecast(city);

        error.textContent = "";

    } catch (err) {
        error.textContent = err.message;
    } finally {
        searchBtn.disabled = false;
    }
}


// 5-Day Weather Forecast
async function getForecast(city) {
    const forecastDiv = document.getElementById("forecast");

    try {
        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Forecast unavailable!");
        }

        forecastDiv.innerHTML = "<h2>5-Day Forecast</h2>";

        const dailyData = {};

        data.list.forEach(item => {
            const date = item.dt_txt.split(" ")[0];

            if (!dailyData[date] ||
                Math.abs(new Date(item.dt_txt).getHours() - 12) <
                Math.abs(new Date(dailyData[date].dt_txt).getHours() - 12)) {
                dailyData[date] = item;
            }
        });

        Object.values(dailyData).slice(0, 5).forEach(item => {
            const date = new Date(item.dt_txt + " UTC");

            const day = date.toLocaleDateString("en-US", {
                weekday: "short",
                timeZone: "UTC"
            });

            const icon = {
                Clear: "☀️",
                Clouds: "☁️",
                Rain: "🌧️",
                Drizzle: "🌦️",
                Thunderstorm: "⛈️",
                Snow: "❄️",
                Mist: "🌫️"
            };

            const card = document.createElement("div");
            card.className = "forecast-card";

            const heading = document.createElement("h3");
            heading.textContent = day;

            const temperature = document.createElement("p");
            temperature.textContent =
                `${Math.round(item.main.temp)}°C`;

            const description = document.createElement("p");
            description.textContent =
                `${icon[item.weather[0].main] || "🌤️"} ${item.weather[0].description}`;

            card.append(heading, temperature, description);
            forecastDiv.appendChild(card);
        });

    } catch (err) {
        forecastDiv.innerHTML = "<h2>5-Day Forecast</h2>";
        const message = document.createElement("p");
        message.textContent = "Forecast unavailable: " + err.message;
        forecastDiv.appendChild(message);
    }
}
