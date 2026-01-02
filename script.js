const apiKey = "47d93bfc7c504f38a1d203437260201";


async function getWeather() {
  const city = document.getElementById("cityInput").value;
  if (!city) return alert("City likho");

  const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=7`;
  const res = await fetch(url);
  const data = await res.json();

  if (data.error) return alert(data.error.message);
  updateUI(data);
}


function getLocation() {
  navigator.geolocation.getCurrentPosition(async pos => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${lat},${lon}&days=7`;
    const res = await fetch(url);
    const data = await res.json();
    updateUI(data);
  });
}


function updateUI(data) {
  document.getElementById("weatherBox").style.display = "block";

  document.getElementById("city").innerText = data.location.name;
  document.getElementById("temp").innerText = data.current.temp_c + "°C";
  document.getElementById("desc").innerText = data.current.condition.text;
  document.getElementById("humidity").innerText = data.current.humidity + "%";
  document.getElementById("wind").innerText = data.current.wind_kph + " km/h";
  document.getElementById("icon").src = "https:" + data.current.condition.icon;

  const forecast = document.getElementById("forecast");
  forecast.innerHTML = "";

  data.forecast.forecastday.forEach(day => {
    forecast.innerHTML += `
      <div class="day">
        <p>${day.date}</p>
        <img src="https:${day.day.condition.icon}">
        <p>${day.day.avgtemp_c}°C</p>
      </div>
    `;
  });

  
  setWeatherAnimation(data.current.condition.text);
}


function toggleTheme() {
  document.body.classList.toggle("dark");
  document.body.classList.toggle("light");
}


const canvas = document.getElementById("weatherCanvas");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particles = [];
let weatherType = ""; // rain, snow, none

class Particle {
  constructor(x, y, speed, length) {
    this.x = x;
    this.y = y;
    this.speed = speed;
    this.length = length;
  }
  update() {
    this.y += this.speed;
    if (this.y > canvas.height) this.y = 0;
  }
  draw(type) {
    ctx.strokeStyle = type === "rain" ? "rgba(174,194,224,0.5)" : "white";
    ctx.lineWidth = type === "rain" ? 2 : 1.5;
    ctx.beginPath();
    if (type === "rain") {
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x, this.y + this.length);
    } else {
      ctx.arc(this.x, this.y, this.length / 2, 0, Math.PI*2);
    }
    ctx.stroke();
  }
}


function initParticles(type) {
  particles = [];
  const count = type === "rain" ? 300 : 150;
  for (let i = 0; i < count; i++) {
    particles.push(new Particle(
      Math.random() * canvas.width,
      Math.random() * canvas.height,
      type === "rain" ? Math.random() * 4 + 4 : Math.random() * 1 + 1,
      type === "rain" ? Math.random() * 20 + 10 : Math.random() * 5 + 2
    ));
  }
}


function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.update();
    p.draw(weatherType);
  });
  requestAnimationFrame(animate);
}
animate();


window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  initParticles(weatherType);
});


function setWeatherAnimation(condition) {
  condition = condition.toLowerCase();
  if (condition.includes("rain") || condition.includes("drizzle") || condition.includes("thunder")) {
    weatherType = "rain";
  } else if (condition.includes("snow")) {
    weatherType = "snow";
  } else {
    weatherType = "none";
  }
  initParticles(weatherType);
}











