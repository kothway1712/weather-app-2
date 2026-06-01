const apiKey = "d41f7d1621d8323521a08f6d68011d0c";

// Elements
const cityInput =
document.getElementById("cityInput");

const searchBtn =
document.getElementById("searchBtn");

const gpsBtn =
document.getElementById("gpsBtn");

const voiceBtn =
document.getElementById("voiceBtn");

const darkBtn =
document.getElementById("darkBtn");

const cityName =
document.getElementById("cityName");

const weatherIcon =
document.getElementById("weatherIcon");

const temperature =
document.getElementById("temperature");

const description =
document.getElementById("description");

const humidity =
document.getElementById("humidity");

const wind =
document.getElementById("wind");

const hourlyForecast =
document.getElementById(
"hourlyForecast"
);

const dailyForecast =
document.getElementById(
"dailyForecast"
);

const loading =
document.getElementById(
"loading"
);

const saveBtn =
document.getElementById(
"saveBtn"
);

const favoritesDiv =
document.getElementById(
"favorites"
);

const aqi =
document.getElementById("aqi");

// -------------------
// Loading
// -------------------

function showLoading(){
    loading.classList.remove(
    "hidden");
}

function hideLoading(){
    loading.classList.add(
    "hidden");
}

// -------------------
// Get Weather
// -------------------

async function getWeather(city){

try{

showLoading();

const weatherURL =
`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

const response =
await fetch(weatherURL);

const data =
await response.json();

if(data.cod !== 200){
    alert("City not found");
    hideLoading();
    return;
}

// Update UI
cityName.innerText =
data.name;

temperature.innerText =
Math.round(
data.main.temp
) + "°C";

description.innerText =
data.weather[0]
.description;

humidity.innerText =
data.main.humidity
+ "%";

wind.innerText =
data.wind.speed
+ " km/h";

// Icon
weatherIcon.src =
`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

// Background
changeBackground(
data.weather[0].main
);

// Forecast
getForecast(city);

// AQI
getAQI(
data.coord.lat,
data.coord.lon
);

// Weather Map
updateMap(
data.coord.lat,
data.coord.lon
);

hideLoading();

}
catch(error){

alert(
"Something went wrong!"
);

hideLoading();

}

}

// -------------------
// Forecast
// -------------------

async function getForecast(city){

const url =
`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

const response =
await fetch(url);

const data =
await response.json();

// Hourly Forecast
hourlyForecast.innerHTML = "";

data.list.slice(0,8)
.forEach(hour=>{

hourlyForecast.innerHTML +=
`
<div class="forecast-card">

<h4>
${new Date(
hour.dt_txt
).getHours()}:00
</h4>

<img src="
https://openweathermap.org/img/wn/${hour.weather[0].icon}@2x.png">

<p>
${Math.round(
hour.main.temp
)}°C
</p>

</div>
`;

});

// Daily Forecast
dailyForecast.innerHTML =
"";

const daily =
data.list.filter(item =>
item.dt_txt.includes(
"12:00:00"
));

daily.slice(0,5)
.forEach(day=>{

dailyForecast.innerHTML +=
`
<div class="forecast-card">

<h4>
${new Date(
day.dt_txt
).toLocaleDateString(
"en-US",
{
weekday:"short"
})}
</h4>

<img src="
https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">

<p>
${Math.round(
day.main.temp
)}°C
</p>

</div>
`;

});

}

// -------------------
// AQI
// -------------------

async function getAQI(
lat,
lon
){

const url =
`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

const response =
await fetch(url);

const data =
await response.json();

const level =
data.list[0]
.main.aqi;

const text = [
"Good 😊",
"Fair 🙂",
"Moderate 😐",
"Poor 😷",
"Very Poor ☠️"
];

aqi.innerText =
text[level - 1];

}

// -------------------
// Map
// -------------------

let map;
let marker;

function updateMap(
lat,
lon
){

// First Load
if(!map){

map = L.map("map")
.setView(
[lat, lon],
10
);

// Base Map
L.tileLayer(
"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
{
attribution:
"© OpenStreetMap"
}
).addTo(map);

// Weather Layer
L.tileLayer(
`https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${apiKey}`,
{
opacity:0.5
}
).addTo(map);

}

// Move map
map.setView(
[lat, lon],
10
);

// Remove old marker
if(marker){
map.removeLayer(
marker
);
}

// Add current location marker
marker = L.marker(
[lat, lon]
)
.addTo(map)
.bindPopup(
"📍 Your Current Location"
)
.openPopup();

}

// -------------------
// Background
// -------------------

function changeBackground(
weather
){

document.body.classList
.remove(
"clear",
"clouds",
"rain",
"snow"
);

weather =
weather.toLowerCase();

if(
weather.includes(
"cloud"
)){
document.body.classList
.add("clouds");
}

else if(
weather.includes(
"rain"
)){
document.body.classList
.add("rain");
}

else if(
weather.includes(
"snow"
)){
document.body.classList
.add("snow");
}

else{
document.body.classList
.add("clear");
}

}

// -------------------
// Search
// -------------------

searchBtn
.addEventListener(
"click",
()=>{

const city =
cityInput.value.trim();

if(city){
getWeather(city);
}

});

// Enter Key
cityInput
.addEventListener(
"keypress",
e=>{

if(e.key==="Enter"){
searchBtn.click();
}

});

// -------------------
// GPS Location
// -------------------

gpsBtn
.addEventListener(
"click",
()=>{

navigator.geolocation
.getCurrentPosition(
async position=>{

const lat =
position.coords
.latitude;

const lon =
position.coords
.longitude;

const url =
`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

const response =
await fetch(url);

const data =
await response.json();

getWeather(
data.name
);

}
);

});

// -------------------
// Voice Search
// -------------------

if(
'webkitSpeechRecognition'
in window
){

const recognition =
new webkitSpeechRecognition();

recognition.lang =
"en-US";

voiceBtn
.addEventListener(
"click",
()=>{

recognition.start();

});

recognition.onresult =
function(event){

const city =
event.results[0][0]
.transcript;

cityInput.value =
city;

getWeather(city);

};

}

// -------------------
// Dark Mode
// -------------------

darkBtn
.addEventListener(
"click",
()=>{

document.body
.classList.toggle(
"dark"
);

});

// -------------------
// Favorites
// -------------------

saveBtn
.addEventListener(
"click",
()=>{

const city =
cityName.innerText;

let favorites =
JSON.parse(
localStorage.getItem(
"favorites"
)
) || [];

if(
!favorites.includes(
city
)
){

favorites.push(city);

localStorage.setItem(
"favorites",
JSON.stringify(
favorites
)
);

}

showFavorites();

});

function showFavorites(){

const favorites =
JSON.parse(
localStorage.getItem(
"favorites"
)
) || [];

favoritesDiv.innerHTML =
favorites.map(city =>

`
<button
onclick=
"getWeather('${city}')">
${city}
</button>
`

).join("");

}

showFavorites();

// Default City
getWeather("Yangon");