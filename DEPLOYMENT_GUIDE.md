# Smart Travel Planner - Setup & Deployment Guide

## 📁 Project Structure

```
SmartTravellerPlanner/
├── public/                 # Frontend static files
│   ├── index.html
│   ├── style.css
│   └── script.js          # Updated to call backend API endpoints
├── server.js              # Express backend server
├── package.json           # Node.js dependencies
├── .env                   # Environment variables (KEEP SECRET)
├── .env.example           # Example template
└── .gitignore
```

## 🔧 Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Create `.env` file
Copy `.env.example` and add your API keys:
```bash
cp .env.example .env
```

Then edit `.env` and add your actual API keys:
```
WEATHER_API_KEY=your_openweather_key
PLACES_API_KEY=your_geoapify_key
OPENROUTER_API_KEY=your_openrouter_key
PORT=3000
```

### 3. Run Locally
```bash
npm start
```

Visit: `http://localhost:3000`

## 🚀 Deploy to Render

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/SmartTravellerPlanner.git
git branch -M main
git push -u origin main
```

### Step 2: Connect to Render
1. Go to [render.com](https://render.com)
2. Click **"New +"** → **"Web Service"**
3. Select your GitHub repository
4. Fill in the settings:
   - **Name**: `smart-travel-planner`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

### Step 3: Add Environment Variables
1. In Render dashboard, go to **Environment**
2. Add these variables:
   - `WEATHER_API_KEY` = your OpenWeather API key
   - `PLACES_API_KEY` = your Geoapify API key
   - `OPENROUTER_API_KEY` = your OpenRouter API key
   - `NODE_ENV` = `production`

### Step 4: Deploy
Click **"Deploy"** and wait ~2-5 minutes

Your app will be live at: `https://your-service-name.onrender.com`

## ✅ What's Changed

**BEFORE (Unsafe):**
- API keys hardcoded in `script.js` → Exposed to public
- Direct API calls from frontend → Anyone can steal your keys

**NOW (Secure):**
- ✅ API keys stored as environment variables
- ✅ Backend proxies all API requests
- ✅ Frontend only calls your own server
- ✅ No sensitive data in GitHub

## 📋 Verify Setup

1. **Check `public/` folder exists** with index.html, style.css, script.js
2. **Check `server.js` exists** with Express backend
3. **Check `package.json` exists** with dependencies
4. **Check `.env` is in `.gitignore`** (so secrets don't leak to GitHub)
5. **Test locally first** before deploying to Render

## 🔐 Security Checklist

- [ ] `.env` file is in `.gitignore`
- [ ] No API keys in `script.js`
- [ ] No API keys in git history
- [ ] Environment variables set in Render dashboard
- [ ] `.env.example` shows placeholder values only

## 🛠️ Available Endpoints

### POST `/api/weather`
```json
{
  "city": "Paris"
}
```

### POST `/api/places`
```json
{
  "lat": 48.8566,
  "lon": 2.3522
}
```

### POST `/api/itinerary`
```json
{
  "city": "Paris"
}
```

## ❓ Troubleshooting

**Issue: "Cannot find module 'express'"**
- Run: `npm install`

**Issue: "Port already in use"**
- Change PORT in `.env` (e.g., `PORT=3001`)

**Issue: CORS errors**
- CORS is already enabled in `server.js`

**Issue: API keys not working**
- Verify keys are correct in `.env`
- Check Render environment variables match

## 📞 Support

For issues, check:
- `.env` file exists and has correct keys
- `public/` folder structure is correct
- Node.js version is compatible (v14+)
