// ---------------- LIVE DATE & TIME ----------------
function updateTime() {
    const now = new Date();

    const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    document.getElementById("day").textContent = days[now.getDay()];

    const dateStr = now.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
    document.getElementById("date").textContent = dateStr;

    const timeStr = now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    }).toUpperCase();

    document.getElementById("time").textContent = timeStr; 
}
setInterval(updateTime, 1000);
updateTime();

// ---------------- REAL WEATHER API ----------------
const apiKey = "f0f604de5bc789423c35fa7f22cbc261"; // Your OpenWeather API key

// Update right weather box
function updateWeatherDOM(data) {
    document.getElementById("temp").textContent = `${data.main.temp}°C`;
    document.getElementById("condition").textContent = data.weather[0].description;
    document.getElementById("location").textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById("feels").textContent = `Feels Like: ${data.main.feels_like}°C`;
    document.getElementById("humidity").textContent = `Humidity: ${data.main.humidity}%`;
    document.getElementById("wind").textContent = `Wind: ${data.wind.speed} km/h`;

    const icon = data.weather[0].icon;
    const iconEl = document.getElementById("weather-icon");
    if (iconEl) iconEl.src = `https://openweathermap.org/img/wn/${icon}@4x.png`;
}

// Update search weather box
function updateSearchWeatherDOM(data) {
    const resultDiv = document.getElementById("search-result");
    resultDiv.style.display = "block"; 

    document.getElementById("search-temp").textContent = `${data.main.temp}°C`;
    document.getElementById("search-condition").textContent = data.weather[0].description;
    document.getElementById("search-location").textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById("search-feels").textContent = `Feels Like: ${data.main.feels_like}°C`;
    document.getElementById("search-humidity").textContent = `Humidity: ${data.main.humidity}%`;
    document.getElementById("search-wind").textContent = `Wind: ${data.wind.speed} km/h`;

    const icon = data.weather[0].icon;
    const iconEl = document.getElementById("search-weather-icon");
    if (iconEl) iconEl.src = `https://openweathermap.org/img/wn/${icon}@4x.png`;
}

// ---------------- WEATHER FUNCTIONS ----------------
async function getWeather(city) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod === "404") {
            alert("City not found!");
            return;
        }

        updateWeatherDOM(data);

        // Update left box location
        document.getElementById("current-location").textContent = `Current Location : ${data.name}, ${data.sys.country}`;

    } catch (err) {
        console.error(err);
        alert("Unable to fetch weather.");
    }
}

async function getWeatherByCoords(lat, lon) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod === "404" || !data.name) {
            // fallback to Pune
            getWeather("Pune");
            document.getElementById("current-location").textContent = "Current Location : Pune, India";
        } else {
            updateWeatherDOM(data);

            let city = data.name;
            let country = data.sys.country;

            // fallback if API returns weird name
            if (!city || city.toLowerCase().includes("taluka")) {
                city = "Pune";
                country = "India";
            }

            document.getElementById("current-location").textContent = `Current Location : ${city}, ${country}`;
        }
    } catch (err) {
        console.error(err);
        getWeather("Pune");
        document.getElementById("current-location").textContent = "Current Location : Pune, India";
    }
}

async function getSearchWeather(city) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod === "404") {
            alert("City not found!");
            return;
        }

        updateSearchWeatherDOM(data);

    } catch (err) {
        console.error(err);
        alert("Unable to fetch weather.");
    }
}

// ---------------- SEARCH EVENTS ----------------
document.getElementById("searchBtn").addEventListener("click", () => {
    let city = document.getElementById("cityInput").value.trim();
    if (city !== "") getSearchWeather(city);
});

document.getElementById("cityInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        let city = e.target.value.trim();
        if (city !== "") getSearchWeather(city);
    }
});

// Hide search result if input is cleared
document.getElementById("cityInput").addEventListener("input", (e) => {
    const searchDiv = document.getElementById("search-result");
    if (e.target.value.trim() === "") {
        searchDiv.style.display = "none";
    }
});

// ---------------- LOAD DEFAULT CITY (CURRENT LOCATION) ----------------
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            getWeatherByCoords(lat, lon);
        },
        (error) => {
            console.error(error);
            getWeather("Pune");
            document.getElementById("current-location").textContent = "Current Location : Pune, India";
        }
    );
} else {
    getWeather("Pune");
    document.getElementById("current-location").textContent = "Current Location : Pune, India";
}
