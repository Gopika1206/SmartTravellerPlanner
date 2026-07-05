const express = require('express');
const cors = require('cors');
require('dotenv').config();
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Environment Variables
const WEATHER_API_KEY = process.env.WEATHER_API_KEY;
const PLACES_API_KEY = process.env.PLACES_API_KEY;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// ===============================
// Weather API Endpoint
// ===============================
app.post('/api/weather', async (req, res) => {
    try {
        const { city } = req.body;
        
        if (!city) {
            return res.status(400).json({ error: 'City is required' });
        }

        const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${WEATHER_API_KEY}&units=metric`;
        
        const response = await fetch(url);
        const data = await response.json();

        if (data.cod != 200) {
            return res.status(404).json({ error: 'City not found' });
        }

        res.json(data);
    } catch (error) {
        console.error('Weather API Error:', error);
        res.status(500).json({ error: 'Unable to fetch weather' });
    }
});

// ===============================
// Tourist Attractions API Endpoint
// ===============================
app.post('/api/places', async (req, res) => {
    try {
        const { lat, lon } = req.body;
        
        if (!lat || !lon) {
            return res.status(400).json({ error: 'Latitude and longitude are required' });
        }

        const url = `https://api.geoapify.com/v2/places?categories=tourism.sights&filter=circle:${lon},${lat},5000&limit=8&apiKey=${PLACES_API_KEY}`;
        
        const response = await fetch(url);
        const data = await response.json();

        res.json(data);
    } catch (error) {
        console.error('Places API Error:', error);
        res.status(500).json({ error: 'Unable to load attractions' });
    }
});

// ===============================
// AI Itinerary API Endpoint
// ===============================
app.post('/api/itinerary', async (req, res) => {
    try {
        const { city } = req.body;
        
        if (!city) {
            return res.status(400).json({ error: 'City is required' });
        }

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

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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

        if (!response.ok || data.error) {
            return res.status(500).json({ 
                error: data.error?.message || "Unable to generate itinerary" 
            });
        }

        res.json(data);
    } catch (error) {
        console.error('Itinerary API Error:', error);
        res.status(500).json({ error: 'Unable to connect to AI service' });
    }
});

// ===============================
// Server Setup
// ===============================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Smart Travel Planner server running on http://localhost:${PORT}`);
});
