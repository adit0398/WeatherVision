# 🌤 SkyCast — Advanced Live Weather Dashboard

> A production-ready SaaS-quality weather dashboard built with HTML5, CSS3, JavaScript ES6+, and the OpenWeather API.
> Built by a 4-agent AI engineering team simulation.

![SkyCast Preview](assets/backgrounds/preview-placeholder.png)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🌡 Live Weather | Real-time weather for any city worldwide |
| 📅 5-Day Forecast | Daily high/low, precipitation probability |
| 📊 Atmosphere Analytics | Humidity, wind, pressure, visibility gauges |
| 🔍 Smart Search | Debounced search with recent-city autocomplete |
| 📍 Geolocation | One-click "Use My Location" via browser GPS |
| ⭐ Favorites | Save & quickly revisit favorite cities |
| 🕒 Recent Searches | Persisted across sessions via localStorage |
| 🌓 Dark/Light Theme | Smooth animated theme switch, persisted |
| °C / °F | Toggle temperature units anytime |
| 📱 Fully Responsive | Mobile-first, tested on all screen sizes |
| ♿ Accessible | ARIA labels, keyboard navigation, reduced-motion |
| ⚡ Performance | Debouncing, caching, auto-refresh every 10 min |

---

## 🚀 Quick Start (VS Code / Local)

### Step 1 — Get a Free OpenWeather API Key

1. Go to [https://home.openweathermap.org/users/sign_up](https://home.openweathermap.org/users/sign_up)
2. Create a free account
3. Navigate to **API keys** tab
4. Copy your default key (or create a new one)
5. Free tier includes: Current Weather, 5-Day Forecast, Geocoding ✅

### Step 2 — Add Your API Key

Open `js/api.js` and replace line 18:

```javascript
// BEFORE
const API_KEY = 'YOUR_API_KEY_HERE';

// AFTER
const API_KEY = 'abc123your_actual_key_here';
```

### Step 3 — Run Locally

**Option A: VS Code Live Server (Recommended)**
1. Open the project folder in VS Code
2. Install the [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)
3. Right-click `index.html` → **Open with Live Server**
4. Browser opens at `http://127.0.0.1:5500`

**Option B: Python HTTP Server**
```bash
cd weather-dashboard
python -m http.server 8080
# Open http://localhost:8080
```

**Option C: Node.js serve**
```bash
npx serve .
```

> ⚠️ **Important:** The app must be served over HTTP/HTTPS (not `file://`) for the OpenWeather API calls to work due to browser CORS policies.

---

## 📁 Project Structure

```
weather-dashboard/
│
├── index.html              # Semantic HTML5 shell (Agent 2)
│
├── css/
│   ├── variables.css       # Design tokens & CSS custom properties (Agent 1)
│   ├── animations.css      # Keyframes, motion system (Agent 1)
│   ├── components.css      # All reusable UI components (Agent 1)
│   ├── responsive.css      # Mobile-first breakpoints (Agent 1)
│   └── style.css           # Global styles & layout (Agent 1)
│
├── js/
│   ├── utils.js            # Shared helpers (debounce, DOM, dates) (Agents 3+4)
│   ├── api.js              # OpenWeather API integration + caching (Agent 3)
│   ├── weatherService.js   # Data transformation layer (Agent 3)
│   ├── geolocation.js      # Browser GPS + reverse geocoding (Agent 3)
│   ├── storage.js          # LocalStorage abstraction (Agent 2)
│   ├── theme.js            # Dark/light theme management (Agent 2)
│   ├── ui.js               # All DOM rendering & toast system (Agent 2)
│   └── app.js              # Main controller, event orchestration (Agents 2+4)
│
├── assets/
│   ├── icons/
│   ├── backgrounds/
│   ├── animations/
│   └── loader/
│
├── tests/
│   ├── responsiveness.md
│   ├── api-testing.md
│   └── accessibility.md
│
├── README.md
└── package.json
```

---

## 🔌 API Endpoints Used

| Endpoint | Purpose | Free Tier |
|---|---|---|
| `/data/2.5/weather` | Current weather by city/coords | ✅ 60 calls/min |
| `/data/2.5/forecast` | 5-day / 3-hour forecast | ✅ 60 calls/min |
| `/geo/1.0/direct` | City name → coordinates | ✅ 60 calls/min |
| `/geo/1.0/reverse` | Coordinates → city name | ✅ 60 calls/min |
| `/data/2.5/air_pollution` | Air Quality Index | ✅ 60 calls/min |

---

## 🎨 Tech Stack

| Layer | Technology |
|---|---|
| Markup | HTML5 (semantic, accessible) |
| Styling | CSS3, CSS Custom Properties, Glassmorphism |
| Logic | Vanilla JavaScript ES6+ (no frameworks) |
| Data | OpenWeather REST API via Fetch |
| Storage | Browser localStorage |
| Fonts | Google Fonts (Syne, DM Sans, JetBrains Mono) |
| Deployment | Vercel / Netlify (static) |

---

## 🌐 Deployment

### Vercel (Recommended)

```bash
npm i -g vercel
vercel --prod
```

### Netlify

```bash
npm i -g netlify-cli
netlify deploy --prod --dir .
```

### GitHub Pages

1. Push to GitHub
2. Settings → Pages → Source: `main` branch, `/ (root)`
3. Your site: `https://yourusername.github.io/weather-dashboard`

---

## 🧪 Testing

See `tests/` folder for detailed reports:
- `tests/responsiveness.md` — breakpoint & device testing
- `tests/api-testing.md` — API success, failure, timeout scenarios
- `tests/accessibility.md` — ARIA, keyboard, contrast, screen reader

---

## 🔧 Customization

### Change Default City
In `js/app.js`, line ~62:
```javascript
const startCity = lastCity || 'London'; // ← change 'London'
```

### Change Cache Duration
In `js/api.js`, line ~38:
```javascript
const CACHE_TTL = 10 * 60 * 1000; // ← change 10 to desired minutes
```

### Change Auto-Refresh Interval
In `js/app.js`:
```javascript
const REFRESH_INTERVAL = 10 * 60 * 1000; // ← 10 minutes
```

---

## 👥 AI Agent Team Structure

| Agent | Role | Deliverables |
|---|---|---|
| Agent 1 | UI/UX Architect | All CSS files, design system, animations |
| Agent 2 | Frontend Core Dev | index.html, ui.js, storage.js, theme.js, app.js |
| Agent 3 | API & Data Engineer | api.js, weatherService.js, geolocation.js, utils.js |
| Agent 4 | Performance & QA | Debouncing, caching, accessibility, tests/, README |

---

## 📄 License

MIT License — free for personal and commercial use.

---

## 🙏 Credits

- Weather data: [OpenWeatherMap](https://openweathermap.org/)
- Fonts: [Google Fonts](https://fonts.google.com/)
- Icons: Emoji standard set
