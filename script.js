
// let nav=document.querySelector("nav");

// let lastScroll = 0;

// window.addEventListener("scroll", function () {
//     const currentScroll = window.scrollY;

//     if (currentScroll > lastScroll) {
//         // scrolling down → hide nav
//         nav.style.transform = "translate(-50%, 150%)";
//     } else {
//         // scrolling up → show nav
//         nav.style.transform = "translate(-50%, 0%)";
//     }

//     lastScroll = currentScroll;
// });


const weatherCodeMap = {
  0:  "Clear sky",

  1:  "Mainly clear",
  2:  "Partly cloudy",
  3:  "Overcast",

  45: "Fog",
  48: "Depositing rime fog",

  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",

  56: "Freezing drizzle",
  57: "Dense freezing drizzle",

  61: "Light rain",
  63: "Moderate rain",
  65: "Heavy rain",

  66: "Freezing rain",
  67: "Heavy freezing rain",

  71: "Light snow",
  73: "Moderate snow",
  75: "Heavy snow",

  77: "Snow grains",

  80: "Light rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",

  85: "Light snow showers",
  86: "Heavy snow showers",

  95: "Thunderstorm",
  96: "Thunderstorm with light hail",
  99: "Thunderstorm with heavy hail"
};


function getWeatherImage(code,day) {
  if (code === 0 && day===1) {
    return "https://cdn-icons-png.flaticon.com/512/4814/4814268.png"; // Clear sky
  }else if(code===0 && day===0){
    return 'https://cdn-icons-png.flaticon.com/512/15337/15337309.png' // Clear sky night
  }

  if (code >= 1 && code <= 3) {
    return "https://cdn-icons-png.flaticon.com/512/14838/14838434.png"; // Cloudy
  }

  if (code === 45 || code === 48) {
    return "https://cdn-icons-png.flaticon.com/512/7774/7774309.png"; // Fog
  }

  if (code >= 51 && code <= 57) {
    return "https://cdn-icons-png.flaticon.com/512/12607/12607703.png"; // Drizzle
  }

  if (code >= 61 && code <= 67) {
    return "https://cdn-icons-png.flaticon.com/512/3076/3076129.png"; // Rain
  }

  if (code >= 71 && code <= 77) {
    return "https://cdn-icons-png.flaticon.com/512/642/642102.png"; // Snow
  }

  if (code >= 80 && code <= 82) {
    return "https://cdn-icons-png.flaticon.com/128/4088/4088981.png"; // Rain showers
  }

  if (code >= 85 && code <= 86) {
    return "https://cdn-icons-png.flaticon.com/512/2315/2315309.png"; // Snow showers
  }

  if (code >= 95 && code <= 99) {
    return "https://cdn-icons-png.flaticon.com/512/1146/1146860.png"; // Thunderstorm
  }

  return "https://cdn-icons-png.flaticon.com/512/4814/4814268.png"; // Default
}





let input=document.querySelector('.search input');
let countries=document.querySelector(".country");
let cities=document.querySelector('.city');
let temp=document.querySelectorAll('.temp h1');
let weathers=document.querySelector('.temp h3');
let weatherIcon=document.querySelector('.weather-icon img');
let today=document.querySelectorAll('.set');
let cards=document.querySelectorAll('.card');
let tomorrowimg=document.querySelector('.tomorrow-icon img');
let tomorrowtemp=document.querySelector('.tomorrow-details h2');
let tomorrowweather=document.querySelector('.future');
let restdays=document.querySelectorAll('.rest-days .day');
 const loader = document.querySelector('#loader-wrapper');
   



async function getCoords(city) {
    loader.style.display = 'block';
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
  );
  const data = await res.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found");
  }

  return {
    lat: data.results[0].latitude,
    lon: data.results[0].longitude,
    country: data.results[0].country
  };
}


async function getWeather(lat, lon) {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relativehumidity_2m,weathercode,precipitation_probability,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,uv_index_max,weathercode&current_weather=true&timezone=auto`
  );
  return await res.json();
}





async function loadWeather(city) {
  try {
    const { lat, lon, country } = await getCoords(city);
    const weather = await getWeather(lat, lon);

   
    cities.textContent= city.toUpperCase();
    countries.textContent=country;
    temp[0].textContent=weather.current_weather.temperature + "°C";
 
let code = null;
if (weather.current_weather && typeof weather.current_weather.weathercode !== "undefined") {
  code = weather.current_weather.weathercode;
}
const description = weatherCodeMap[code] || "Unknown weather";
const day=weather.current_weather.is_day;

weathers.textContent=description;
weatherIcon.src=getWeatherImage(code,day);
const windSpeed = weather.current_weather.windspeed;
  const humidity = weather.hourly.relativehumidity_2m;
  const uv = weather.daily.uv_index_max;


today.forEach((item, index) => {
   if(index === 0) {
    item.querySelector('h5').textContent =windSpeed+ "km/h";
    } else if(index === 1) {    
        item.querySelector('h5').textContent =humidity[0] + "%";
    
   }else if(index === 2) {
    item.querySelector('h5').textContent =uv[0];
   }
})


const previous = new Date().toISOString().split("T")[0];

const todayIndexes = weather.hourly.time
  .map((t, i) => t.startsWith(previous) ? i : null)
  .filter(i => i !== null);

cards.forEach((card, index) => {
  const i = todayIndexes[index];
  if (i === undefined) return;

  const time = weather.hourly.time[i].split("T")[1];
  const temp = weather.hourly.temperature_2m[i];


  card.querySelector("h3").textContent = time;
  card.querySelector("h5").textContent = `${temp}°C`;
  card.querySelector("img").src = getWeatherImage(weather.daily.weathercode[0], true);  
});


tomorrowimg.src = getWeatherImage(weather.daily.weathercode[1], true);
tomorrowtemp.textContent = `${weather.daily.temperature_2m_max[1]}°C / ${weather.daily.temperature_2m_min[1]}°C`;
tomorrowweather.textContent =weatherCodeMap[weather.daily.weathercode[1]]|| "Unknown weather";



restdays.forEach((day, idx) => {
  
    const date = new Date(previous);
    // Advance to the correct future day (idx+2 corresponds to days after tomorrow)
    date.setDate(date.getDate() + idx + 2);

    const dayName = date.toLocaleDateString("en-US", {
      weekday: "short"
    });

    // Safely read the daily arrays for this future day
    const maxTemp = weather.daily.temperature_2m_max ? weather.daily.temperature_2m_max[idx + 2] : undefined;
    const minTemp = weather.daily.temperature_2m_min ? weather.daily.temperature_2m_min[idx + 2] : undefined;
    const code = weather.daily.weathercode ? weather.daily.weathercode[idx + 2] : undefined;

    // Show day name and temperatures if available
    if (typeof maxTemp !== "undefined" && typeof minTemp !== "undefined") {
      day.querySelector('h5').textContent = ` ${maxTemp}°C / ${minTemp}°C`;
      day.querySelector('h3').textContent = `${dayName}`;
    } else {
      day.querySelector('h3').textContent = dayName;
    }

    // Set icon if available
    const imgEl = day.querySelector('img');
    if (imgEl && typeof code !== "undefined") {
       
      imgEl.src = getWeatherImage(code, true);
        
    }

    const description = weatherCodeMap[code] || "Unknown weather";
    day.querySelector('h4').textContent = description;
})
   
   

  } catch (err) {
    if(err.message==='Failed to fetch'){
      alert('No internet!');
    }else alert(err.message);
  }
  finally { 
    loader.style.display = 'none';
  };
  
}





input.addEventListener("input", (e) => {
  let value = input.value;

  // 1️⃣ Remove numbers & special characters (allow letters + space)
  value = value.replace(/[^a-zA-Z\s]/g, "");

  // 2️⃣ Replace multiple spaces with single space
  value = value.replace(/\s+/g, " ");

  // 3️⃣ Prevent starting with space
  value = value.replace(/^\s/, "");

  input.value = value;
});



input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const city = input.value.trim();
    if(!city)
        return;
    localStorage.setItem("city",city);
    loadWeather(city);
    input.value = "";
  } 
});

let setcity=localStorage.getItem("city");
if(setcity){
  loadWeather(setcity);
}

else{
  loadWeather("Mumbai");
}





