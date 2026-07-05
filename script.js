// ===============================
// Smart Travel Planner AI
// ===============================

// OpenWeather API

// DOM Elements
const planBtn = document.getElementById("planBtn");

const cityInput = document.getElementById("city");
const startDate = document.getElementById("startDate");
const endDate = document.getElementById("endDate");
const budget = document.getElementById("budget");
const travelType = document.getElementById("travelType");

const weatherResult = document.getElementById("weatherResult");
const packingResult = document.getElementById("packingResult");
const budgetResult = document.getElementById("budgetResult");
const placesResult = document.getElementById("placesResult");
const itineraryResult = document.getElementById("itineraryResult");

const resultsSection = document.querySelector(".results");

let map;
let marker;

// Plan Data Storage
let planData = {
    city: "",
    startDate: "",
    endDate: "",
    budget: "",
    travelType: "",
    weather: "",
    attractions: [],
    packing: [],
    budgetBreakdown: "",
    itinerary: ""
};

// ===============================
// Button Click
// ===============================

planBtn.addEventListener("click", async () => {

    const city = cityInput.value.trim();

    if(city===""){
        alert("Please enter a destination.");
        return;
    }

    if(startDate.value===""){
        alert("Select Start Date");
        return;
    }

    if(endDate.value===""){
        alert("Select End Date");
        return;
    }

    // Store plan data
    planData.city = city;
    planData.startDate = startDate.value;
    planData.endDate = endDate.value;
    planData.budget = budget.value;
    planData.travelType = travelType.value;

    weatherResult.innerHTML="Loading weather...";
    placesResult.innerHTML="Loading attractions...";
    itineraryResult.innerHTML="Generating AI itinerary...";
    packingResult.innerHTML="Generating packing list...";
    budgetResult.innerHTML="Calculating budget...";

    // Scroll to the plan section
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });

    await getWeather(city);

});


// ===============================
// Weather API
// ===============================
async function getWeather(city){

    const url =
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${WEATHER_API_KEY}&units=metric`;

    try{

        const response = await fetch(url);

        const data = await response.json();

        if(data.cod!=200){

            weatherResult.innerHTML="City not found.";

            return;
        }

        displayWeather(data);

        updateMap(data.coord.lat,data.coord.lon,city);

        await getTouristPlaces(data.coord.lat,data.coord.lon);

        generatePackingList(data);

        calculateBudget();

        await generateItinerary(city);

    }

    catch(error){

        weatherResult.innerHTML="Unable to fetch weather.";

    }

}


// ===============================
// Weather Card
// ===============================
function displayWeather(data){

    const temp = data.main.temp;
    const weather = data.weather[0].main.toLowerCase();

    let suggestion = "";

    if(weather.includes("rain")){
        suggestion = "☔ It may rain today. Carry an umbrella and wear a raincoat.";
    }
    else if(weather.includes("snow")){
        suggestion = "❄ Snow is expected. Wear heavy winter clothes, gloves and boots.";
    }
    else if(temp > 35){
        suggestion = "🥵 It's very hot. Carry sunscreen, sunglasses and drink plenty of water.";
    }
    else if(temp > 28){
        suggestion = "😎 Warm weather. Wear light cotton clothes and stay hydrated.";
    }
    else if(temp >= 18){
        suggestion = "😊 Pleasant weather. Comfortable casual clothes are recommended.";
    }
    else{
        suggestion = "🧥 Cold weather. Carry a jacket, sweater and warm clothes.";
    }

    weatherResult.innerHTML = `

    <h3>${data.name}, ${data.sys.country}</h3>

    <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">

    <p><strong>🌡 Temperature:</strong> ${temp} °C</p>

    <p><strong>☁ Climate:</strong> ${data.weather[0].description}</p>

    <p><strong>💧 Humidity:</strong> ${data.main.humidity}%</p>

    <p><strong>🌬 Wind:</strong> ${data.wind.speed} m/s</p>

    <div class="weather-tip">
        <h4>💡 Travel Suggestion</h4>
        <p>${suggestion}</p>
    </div>

    `;

    // Store weather data
    planData.weather = `Temperature: ${temp}°C, Climate: ${data.weather[0].description}, Humidity: ${data.main.humidity}%, Wind: ${data.wind.speed} m/s`;
}
// ===============================
// Tourist Attractions
// ===============================

async function getTouristPlaces(lat, lon){

    placesResult.innerHTML = "Loading attractions...";

    const url =
    `https://api.geoapify.com/v2/places?categories=tourism.sights&filter=circle:${lon},${lat},5000&limit=8&apiKey=${PLACES_API_KEY}`;

    try{

        const response = await fetch(url);

        const data = await response.json();

        if(!data.features || data.features.length===0){

            placesResult.innerHTML="No tourist attractions found.";

            return;

        }

        placesResult.innerHTML="";

        data.features.forEach(place=>{

            const name =
            place.properties.name || "Tourist Attraction";

            const address =
            place.properties.formatted || "Address unavailable";

            placesResult.innerHTML += `

            <div class="place-card">

                <h3>📍 ${name}</h3>

                <p>${address}</p>

            </div>

            `;

            // Store attraction data
            planData.attractions.push({ name, address });

            L.marker([
                place.geometry.coordinates[1],
                place.geometry.coordinates[0]
            ])
            .addTo(map)
            .bindPopup(name);

        });

    }

    catch(error){

        console.log(error);

        placesResult.innerHTML="Unable to load attractions.";

    }

}



// ===============================
// Packing List
// ===============================

function generatePackingList(data){

let temp=data.main.temp;

let weather=data.weather[0].main.toLowerCase();

let items=[];

items.push("🪪 ID Proof");

items.push("📱 Mobile Charger");

items.push("💳 Wallet");

items.push("💊 Medicines");

items.push("💧 Water Bottle");

if(temp<15){

items.push("🧥 Warm Jacket");

items.push("🧣 Sweater");

}

if(weather.includes("rain")){

items.push("☔ Umbrella");

items.push("🧥 Raincoat");

}

if(temp>30){

items.push("🧴 Sunscreen");

items.push("🕶 Sunglasses");

items.push("🧢 Cap");

}

packingResult.innerHTML="<ul>";

items.forEach(item=>{

packingResult.innerHTML+=`<li>${item}</li>`;

});

packingResult.innerHTML+="</ul>";

// Store packing data
planData.packing = items;

}



// ===============================
// Budget Estimate
// ===============================

function calculateBudget(){

let selected=budget.value;

let hotel=0;

let food=0;

let transport=0;

let shopping=0;

if(selected.includes("10")){

hotel=8000;

food=4000;

transport=3000;

shopping=2000;

}

else if(selected.includes("20")){

hotel=22000;

food=9000;

transport=7000;

shopping=6000;

}

else{

hotel=50000;

food=15000;

transport=12000;

shopping=15000;

}

budgetResult.innerHTML=`

<h3>Estimated Budget</h3>

<p>🏨 Hotel : ₹${hotel}</p>

<p>🍕 Food : ₹${food}</p>

<p>🚕 Transport : ₹${transport}</p>

<p>🛍 Shopping : ₹${shopping}</p>

`;

// Store budget data
const totalBudget = hotel + food + transport + shopping;
planData.budgetBreakdown = `Hotel: ₹${hotel}, Food: ₹${food}, Transport: ₹${transport}, Shopping: ₹${shopping}, Total: ₹${totalBudget}`;

}



// ===============================
// Leaflet Map
// ===============================

function updateMap(lat,lon,city){

if(map){

map.remove();

}

map=L.map("map").setView([lat,lon],11);

L.tileLayer(

'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',

{

attribution:'© OpenStreetMap'

}

).addTo(map);

marker=L.marker([lat,lon]).addTo(map);

marker.bindPopup(city).openPopup();

}

// ===============================
// AI Itinerary
// ===============================

function extractAIText(data){

    const choice = data?.choices?.[0];
    const message = choice?.message;
    const content = message?.content;

    if(typeof content === "string"){

        return content;

    }

    if(Array.isArray(content)){

        return content
        .map(part => typeof part === "string" ? part : part?.text || "")
        .join("");

    }

    if(typeof choice?.text === "string"){

        return choice.text;

    }

    return "";

}

async function generateItinerary(city){

    itineraryResult.innerHTML =
    "<p>🤖 AI is planning your trip...</p>";

    const prompt = `
Create a short 2-day travel itinerary for ${city}.

Focus only on the destination and practical trip details.
Keep it concise and limited to about 2000 tokens total.

Include only:

- Morning activities
- Afternoon activities
- Evening activities
- Famous local food
- 3 short travel tips

Return the response in HTML format using <h3>, <ul> and <li> tags.
`;

    try{

        const response = await fetch(
         "https://api.groq.com/openai/v1/chat/completions",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`
            },

            body: JSON.stringify({

                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.7

            })

        });

        const data = await response.json();

        console.log(data);

        if(!response.ok || data.error){

            itineraryResult.innerHTML = `
                <h3>❌ AI Error</h3>
                <p>${data.error?.message || "Unable to generate itinerary."}</p>
            `;
            return;
        }

        const text = extractAIText(data);

        if(!text){

            itineraryResult.innerHTML =
            "Unable to generate itinerary.";

            return;

        }

        const formattedText = formatAI(text);
        
        // Store itinerary data
        planData.itinerary = text;

        itineraryResult.innerHTML =
        formattedText + `<button onclick="downloadPlan()" class="download-btn" style="margin-top: 15px; padding: 10px 20px; background-color: #ff6b9d; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 14px; font-weight: bold;"><i class="fa-solid fa-download"></i> Download Plan</button>`;

    }

    catch(error){

        console.log(error);

        itineraryResult.innerHTML =
        "Unable to connect to AI service.";

    }

}

// ===============================
// Format AI Response
// ===============================

function formatAI(text){

    if(typeof text !== "string" || text.trim() === ""){

        return "<p>Unable to generate itinerary.</p>";

    }

    return text

    .replace(/\*\*(.*?)\*\*/g,"<h3>$1</h3>")

    .replace(/\*(.*?)\*/g,"<li>$1</li>")

    .replace(/\n\n+/g,"<br>")

    .replace(/\n/g," ");

}

// ===============================
// Download Plan
// ===============================

function downloadPlan(){

    if(!planData.city){
        alert("No travel plan to download. Please create a plan first.");
        return;
    }

    // Create the content for the download
    const content = `
╔════════════════════════════════════════════════════════════════════╗
║                  🌍 SMART TRAVEL PLANNER - TRIP PLAN 🌍            ║
╚════════════════════════════════════════════════════════════════════╝

📍 DESTINATION: ${planData.city}
📅 TRAVEL DATES: ${planData.startDate} to ${planData.endDate}
💰 BUDGET: ${planData.budget || 'Not specified'}
✈️  TRAVEL TYPE: ${planData.travelType || 'Not specified'}

════════════════════════════════════════════════════════════════════

🌤️  WEATHER INFORMATION:
${planData.weather || 'N/A'}

════════════════════════════════════════════════════════════════════

🎭 TOURIST ATTRACTIONS:
${planData.attractions.length > 0 ? planData.attractions.map((place, index) => `${index + 1}. ${place.name}\n   📍 ${place.address}`).join('\n') : 'N/A'}

════════════════════════════════════════════════════════════════════

🤖 AI GENERATED ITINERARY:
${planData.itinerary || 'N/A'}

════════════════════════════════════════════════════════════════════

🧳 PACKING CHECKLIST:
${planData.packing.length > 0 ? planData.packing.map((item, index) => `${index + 1}. ${item}`).join('\n') : 'N/A'}

════════════════════════════════════════════════════════════════════

💵 BUDGET BREAKDOWN:
${planData.budgetBreakdown || 'N/A'}

════════════════════════════════════════════════════════════════════

Generated by Smart Travel Planner
Visit: Smart Travel Planner
Date: ${new Date().toLocaleDateString('en-IN')}

════════════════════════════════════════════════════════════════════
`;

    // Create a blob from the content
    const blob = new Blob([content], { type: 'text/plain' });

    // Create a download link
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${planData.city.replace(/\s+/g, '_')}_travel_plan.txt`;

    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Cleanup
    URL.revokeObjectURL(link.href);

    alert(`✅ Your travel plan for ${planData.city} has been downloaded!`);

}

function planTrip() {

    // Read values
    const destination = document.getElementById("destination").value;
    const days = document.getElementById("days").value;
    const budget = document.getElementById("budget").value;

    // Store them
    localStorage.setItem("destination", destination);
    localStorage.setItem("days", days);
    localStorage.setItem("budget", budget);

    // Go to next page
    window.location.href = "plan.html";
}