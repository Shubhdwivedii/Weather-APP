const weatherTab = document.querySelector('#wTab');
const searchTab = document.querySelector('#sTab');

const locationBox = document.querySelector('.locationAccess');
const searchWeatherBox = document.querySelector('.form-container');
const loadingView = document.querySelector('.loading-Container');
const userInfoContainer = document.querySelector('.user-info-container');

const notFound = document.querySelector(".errorContainer");
const errorMsg = document.querySelector("[errorText]");
const errorImg = document.querySelector("[errorImg]");

let currentTab = weatherTab;
currentTab.classList.add("current-tab");
let API_Key = "f84cb86aaa0a108719e6c67b75088096";
getFromSessionStorage();

function switchTab(clickedTab){
    if(clickedTab != currentTab){
        currentTab.classList.remove("current-tab");
        currentTab = clickedTab;
        clickedTab.classList.add("current-tab");

        if(!searchWeatherBox.classList.contains("active")){
            userInfoContainer.classList.remove("active");
            locationBox.classList.remove("active");
            searchWeatherBox.classList.add("active");
        }
        else{
            searchWeatherBox.classList.remove("active");
            userInfoContainer.classList.remove("active");
            getFromSessionStorage();
        }
    }
}

weatherTab.addEventListener('click', ()=>{
    switchTab(weatherTab);
})

searchTab.addEventListener('click', ()=>{
    switchTab(searchTab);
})

function getFromSessionStorage(){
    let localCoordinates = sessionStorage.getItem("user-coords");

    if(!localCoordinates){
        locationBox.classList.add("active");
    }
    else{
        const coordinates = JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}

async function fetchUserWeatherInfo(coordinates){
    const {lat, lon} = coordinates;

    locationBox.classList.remove("active");
    loadingView.classList.add("active");

    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_Key}&units=metric`);

        const data = await response.json();

        loadingView.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeather(data);
    } catch (arr) {
        loadingView.classList.remove("active");
        notFound.classList.add("active");

    }

}

function renderWeather(weatherInfo){
    const cityName = document.querySelector(".cityName");
    const countryIcon = document.querySelector(".countryIcon");

    const desc = document.querySelector(".weatherType");
    const wIcon = document.querySelector("[weatherIcon]");
    const temp = document.querySelector("[weatherTemp]");

    const windspeed = document.querySelector("[data-windspeed]");
    const humidity = document.querySelector("[data-humidity]");
    const cloud = document.querySelector("[data-clouds]");

    cityName.innerText = weatherInfo?.name;
    countryIcon.src = `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
    desc.innerText = weatherInfo?.weather?.[0]?.description;
    wIcon.src = `http://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
    temp.innerText = `${weatherInfo?.main?.temp} °C`;
    windspeed.innerText = `${weatherInfo?.wind?.speed} m/s`;
    humidity.innerText = `${weatherInfo?.main?.humidity} %`;
    cloud.innerText = `${weatherInfo?.clouds?.all} %`;

}

const grantAccessBtn = document.querySelector("[grant-Access]");

function getLocation(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(showPosition);
    }
    else{
        //hw
        grantAccessBtn.style.display = 'none';
    }
}

function showPosition(position){
    const userCoordinates = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
    }

    sessionStorage.setItem("user-coords", JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates);

}

grantAccessBtn.addEventListener('click', getLocation);

const searchInput = document.querySelector("[search-Input]");

searchWeatherBox.addEventListener('submit',(e)=>{
    e.preventDefault();
    let cityName = searchInput.value;

    if(cityName == ""){
        return;
    }
    else{
        fetchWeatherCity(cityName);
    }
} );

async function fetchWeatherCity(city){
    loadingView.classList.add("active");
    locationBox.classList.remove("active");
    userInfoContainer.classList.remove("active");

    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_Key}&units=metric`)
        const data = await response.json();
        console.log(data);

        if(!data.sys){
            throw data;
        }

        loadingView.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeather(data);

    } catch (error) {
        //hw
        loadingView.classList.remove("active");
        userInfoContainer.classList.remove("active");
        notFound.classList.add("active");
        errorMsg.innerText = `${error?.message}`;
    }
}

 