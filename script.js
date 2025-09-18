const API_KEY = "8d898c3f8e88755909b9c0e46fa3a174";
    let chartInstance = null;

    
    window.onload = () => {
      document.getElementById("cityInput").value = "chennai";
      getWeather();
    };

    async function getWeather(lat = null, lon = null) {
      const city = document.getElementById("cityInput").value.trim();
      const unit = document.getElementById("unitSelect").value;
      const unitSymbol = unit === "metric" ? "°C" : "°F";

      document.getElementById("loading").textContent = "Fetching weather data...";

      try {
        let urlWeather, urlForecast;
        if (lat && lon) {
          urlWeather = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`;
          urlForecast = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`;
        } else {
          urlWeather = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${unit}&appid=${API_KEY}`;
          urlForecast = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=${unit}&appid=${API_KEY}`;
        }

        const [res1, res2] = await Promise.all([fetch(urlWeather), fetch(urlForecast)]);
        if (!res1.ok || !res2.ok) throw new Error("City not found");

        const weatherData = await res1.json();
        const forecastData = await res2.json();
        displayWeather(weatherData, forecastData, unitSymbol);
      } catch (err) {
        document.getElementById("weather").innerHTML = `<p style="color:red">⚠️ City not found. Try again.</p>`;
        document.getElementById("forecast").innerHTML = "";
        if (chartInstance) chartInstance.destroy();
      } finally {
        document.getElementById("loading").textContent = "";
      }
    }

    function displayWeather(weatherData, forecastData, unitSymbol) {
      const weatherDiv = document.getElementById("weather");
      weatherDiv.innerHTML = `
        <h3>${weatherData.name}, ${weatherData.sys.country}</h3>
        <p><img src="https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png"> ${weatherData.weather[0].description}</p>
        <p>🌡️ ${weatherData.main.temp}${unitSymbol} | 💧 ${weatherData.main.humidity}% | 💨 ${weatherData.wind.speed} ${unitSymbol === "°C" ? "m/s" : "mph"}</p>
      `;

      const forecastDiv = document.getElementById("forecast");
      forecastDiv.innerHTML = "";
      let temps = [];
      let labels = [];

      for (let i = 0; i < forecastData.list.length; i += 8) {
        let f = forecastData.list[i];
        forecastDiv.innerHTML += `
          <div class="day">
            <p>${new Date(f.dt_txt).toLocaleDateString("en-US", { weekday: "short" })}</p>
            <p><img src="https://openweathermap.org/img/wn/${f.weather[0].icon}.png"></p>
            <p>${f.weather[0].description}</p>
            <p>Min: ${f.main.temp_min}${unitSymbol}</p>
            <p>Max: ${f.main.temp_max}${unitSymbol}</p>
          </div>`;
        temps.push(f.main.temp);
        labels.push(new Date(f.dt_txt).toLocaleDateString("en-US", { weekday: "short" }));
      }

      if (chartInstance) chartInstance.destroy();

      chartInstance = new Chart(document.getElementById("chart"), {
        type: "line",
        data: {
          labels: labels,
          datasets: [{
            label: `Temperature (${unitSymbol})`,
            data: temps,
            borderColor: "#60a5fa",
            backgroundColor: "rgba(96,165,250,0.3)",
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointBackgroundColor: "#1e3a8a"
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { position: "bottom" } }
        }
      });
    }

    
    function getLocation() {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          pos => getWeather(pos.coords.latitude, pos.coords.longitude),
          () => alert("Location access denied.")
        );
      } else {
        alert("Geolocation not supported.");
      }
    }

   
    document.getElementById("cityInput").addEventListener("keypress", (e) => {
      if (e.key === "Enter") getWeather();
    });