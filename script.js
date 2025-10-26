// Fetch and display weather for the city in the input
async function fetchWeather() {
    const searchInput = document.getElementById("city-input").value.trim();
    const weatherDataSection = document.getElementById("weather-data");
    const apikey = "b953a003682bb0b145bc860f8109df08";

    // Show the container
    weatherDataSection.style.display = "block";

    if (!searchInput) {
        weatherDataSection.innerHTML = `
            <div>
                <h2>Empty Input!</h2>
                <p>Please try again with a valid <u>city name</u>.</p>
            </div>
        `;
        return;
    }

    // Get lat/lon for the city
    const geo = await getLatAndLon(searchInput, apikey, weatherDataSection);
    if (!geo) return; // error already shown inside helper

    // Get weather using lat/lon
    await getWeatherData(geo.lat, geo.lon, apikey, weatherDataSection);

    // Optionally clear the input
    // document.getElementById("city-input").value = "";
}

async function getLatAndLon(city, apikey, container) {
    try {
        const geocodeUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apikey}`;
        const response = await fetch(geocodeUrl);
        if (!response.ok) {
            console.log("Bad Response from geocode:", response.status);
            container.innerHTML = `<p>Geocoding error (${response.status})</p>`;
            return null;
        }
        const data = await response.json();
        if (!data || data.length === 0) {
            container.innerHTML = `
                <div>
                    <h2>Invalid City Name!</h2>
                    <p>Please try again with a valid <u>city name</u>.</p>
                </div>
            `;
            return null;
        }
        return { lat: data[0].lat, lon: data[0].lon, name: data[0].name };
    } catch (err) {
        console.error(err);
        container.innerHTML = `<p>Error fetching location data</p>`;
        return null;
    }
}

async function getWeatherData(lat, lon, apikey, container) {
    try {
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apikey}&units=metric`;
        const response = await fetch(weatherUrl);
        if (!response.ok) {
            console.log("Bad Response from weather API:", response.status);
            container.innerHTML = `<p>Weather API error (${response.status})</p>`;
            return;
        }
        const data = await response.json();

        // data.main.temp is already in Celsius when units=metric
        const tempC = Math.round(data.main.temp);

        container.innerHTML = `
            <div style="display:flex;align-items:center;gap:1rem;">
                <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}.png" alt="${data.weather[0].description}" width="80" />
                <div>
                    <h2>${data.name}</h2>
                    <p><strong>Temperature:</strong> ${tempC}°C</p>
                    <p><strong>Description:</strong> ${data.weather[0].description}</p>
                    <p><strong>Humidity:</strong> ${data.main.humidity}%</p>
                    <p><strong>Wind:</strong> ${data.wind.speed} m/s</p>
                    <p><strong>Rain:</strong> ${data.rain ? data.rain["1h"] : 0} mm</p>
                </div>
            </div>
        `;
    } catch (err) {
        console.error(err);
        container.innerHTML = `<p>Error fetching weather data</p>`;
    }
}