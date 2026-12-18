
const API_KEY = "83f863ae58cc349737c795fe0de793b8";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

// Automatic Background Based on City Time
function updateTimeBackground(timezone) {
    const cityTime = new Date(
        Date.now() + timezone * 1000
    );

    const hour = cityTime.getUTCHours();

    document.body.classList.remove(
        "morning", "afternoon", "evening", "night"
    );

    if (hour >= 5 && hour < 12) {
        document.body.classList.add("morning");
    } 
    else if (hour >= 12 && hour < 16) {
        document.body.classList.add("afternoon");
    } 
    else if (hour >= 16 && hour < 19) {
        document.body.classList.add("evening");
    } 
    else {
        document.body.classList.add("night");
    }
}

async function getWeather() {
    const city = cityInput.value.trim();
    const error = document.getElementById("errorMessage");
    const forecastDiv = document.getElementById("forecast");

    if (!city) {
        error.textContent = "Please enter a city name!";
        return;
    }

    error.textContent = "Loading weather...";
    forecastDiv.innerHTML = "";
    searchBtn.disabled = true;

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Weather not found!");
        }

        document.getElementById("cityName").textContent = data.name;

        document.getElementById("temperature").textContent =
            `${Math.round(data.main.temp)}°C`;

        // Update background using city's local time
        updateTimeBackground(data.timezone);

        const condition = data.weather[0].main;
        const description = data.weather[0].description;

        document.body.classList.remove(
            "sunny", "cloudy", "rainy", "misty"
        );

        if (condition === "Clear") {
            document.body.classList.add("sunny");
        } 
        else if (
            ["Rain", "Drizzle", "Thunderstorm"].includes(condition)
        ) {
            document.body.classList.add("rainy");
        } 
        else if (
            ["Mist", "Fog", "Haze", "Smoke", "Dust",
             "Sand", "Ash", "Squall", "Tornado"].includes(condition)
        ) {
            document.body.classList.add("misty");
        } 
        else {
            document.body.classList.add("cloudy");
        }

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

        document.getElementById("humidity").textContent =
            `${data.main.humidity}%`;

        document.getElementById("wind").textContent =
            `${data.wind.speed} m/s`;

        document.getElementById("pressure").textContent =
            `${data.main.pressure} hPa`;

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

            const hour = new Date(
                item.dt_txt.replace(" ", "T") + "Z"
            ).getUTCHours();

            if (
                !dailyData[date] ||
                Math.abs(hour - 12) <
                Math.abs(
                    new Date(
                        dailyData[date].dt_txt.replace(" ", "T") + "Z"
                    ).getUTCHours() - 12
                )
            ) {
                dailyData[date] = item;
            }
        });

        const forecastIcons = {
            Clear: "☀️",
            Clouds: "☁️",
            Rain: "🌧️",
            Drizzle: "🌦️",
            Thunderstorm: "⛈️",
            Snow: "❄️",
            Mist: "🌫️",
            Fog: "🌫️",
            Haze: "🌫️"
        };

        Object.values(dailyData).slice(0, 5).forEach(item => {

            const date = new Date(item.dt_txt + " UTC");

            const day = date.toLocaleDateString("en-US", {
                weekday: "short",
                timeZone: "UTC"
            });

            const card = document.createElement("div");
            card.className = "forecast-card";

            const heading = document.createElement("h3");
            heading.textContent = day;

            const temperature = document.createElement("p");
            temperature.textContent =
                `${Math.round(item.main.temp)}°C`;

            const description = document.createElement("p");
            const condition = item.weather[0].main;

            description.textContent =
                `${forecastIcons[condition] || "🌤️"} ${item.weather[0].description}`;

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

