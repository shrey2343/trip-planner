# Quick Start Guide - TripPlanner with New Features

## 🚀 Start the Application

### Step 1: Start Backend Server
Open a terminal and run:
```bash
cd backend
node app.js
```

**Expected Output:**
```
Server running on port 3000
Environment: development
MongoDB: mongodb://localhost:27017/tripplanner
Test the backend: http://localhost:3000/api/test
MongoDB Connected: localhost
```

### Step 2: Start Frontend Server
Open a **NEW** terminal and run:
```bash
cd frontend/trip-planner
npm run dev
```

**Expected Output:**
```
VITE v... ready in ...ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Step 3: Open Browser
Visit: **http://localhost:5173/**

---

## ✨ New Features to Test

### 1. **Tools Page** (`/tools`)
Navigate to: http://localhost:5173/tools

**Test Currency Converter:**
- Select currencies (e.g., USD to INR)
- Enter amount (e.g., 100)
- Click "Convert"
- Should show converted amount

**Test Weather Forecast:**
- Enter city name (e.g., Mumbai, Paris, Tokyo)
- Click "Search"
- Should show 5-day forecast

**Test Insurance Calculator:**
- Fill in destination, duration, travelers, age
- Select coverage level
- Click "Calculate Insurance"
- Should show cost estimate

### 2. **Features Page** (`/features`)
Navigate to: http://localhost:5173/features

- View all 24+ features organized by category
- See feature descriptions
- Click "Get Started Free" or "Try Tools Now"

### 3. **Enhanced Home Page** (`/`)
Navigate to: http://localhost:5173/

- See 6 feature cards
- Click "Explore Destinations" → goes to /destinations
- Click "Travel Tools" → goes to /tools
- Click "View All Features" → goes to /features

### 4. **Navigation**
Check the navbar:
- **Home** - Always visible
- **Destinations** - Always visible
- **Features** - Always visible
- **Tools** - Always visible
- **About/Contact** - Visible when not logged in
- **My Trips/Bookings/etc** - Visible when logged in

---

## 🔍 Troubleshooting

### Backend Not Starting?
```bash
# Make sure you're in the backend directory
cd backend

# Check if port 3000 is already in use
# Windows:
netstat -ano | findstr :3000

# If port is in use, kill the process or use a different port
```

### Frontend Not Starting?
```bash
# Make sure you're in the frontend directory
cd frontend/trip-planner

# Clear cache and reinstall if needed
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Features Not Working?
1. **Check Backend Console** - Look for errors
2. **Check Browser Console** (F12) - Look for network errors
3. **Verify API URL** - Should be http://localhost:3000/api
4. **Hard Refresh** - Press Ctrl+Shift+R in browser

### API Endpoints Not Responding?
Test manually in browser:
- http://localhost:3000/api/test
- http://localhost:3000/api/currency/convert?from=USD&to=INR&amount=100
- http://localhost:3000/api/weather?city=Mumbai

---

## 📋 Feature Checklist

After starting the app, verify:

- [ ] Home page loads
- [ ] Can navigate to /tools
- [ ] Can navigate to /features
- [ ] Can navigate to /destinations
- [ ] Currency converter works
- [ ] Weather forecast works
- [ ] Insurance calculator works
- [ ] All navigation links work
- [ ] Feature cards are clickable
- [ ] Mobile menu works (resize browser)

---

## 🎯 What's New

### Backend APIs:
- ✅ `/api/currency/convert` - Currency conversion
- ✅ `/api/currency/rates` - Exchange rates
- ✅ `/api/weather` - Weather forecast
- ✅ `/api/insurance/calculate` - Insurance calculator
- ✅ `/api/checklist/:tripId` - Travel checklist

### Frontend Pages:
- ✅ `/tools` - Travel tools (Currency, Weather, Insurance)
- ✅ `/features` - Complete feature showcase
- ✅ Enhanced home page with feature cards
- ✅ Updated navigation with new links

### Features:
- ✅ Currency Converter (10+ currencies)
- ✅ Weather Forecast (5-day forecast)
- ✅ Insurance Calculator (3 coverage levels)
- ✅ Travel Checklist (for logged-in users)
- ✅ Comprehensive features page
- ✅ Enhanced landing page

---

## 💡 Tips

1. **Keep both terminals open** - One for backend, one for frontend
2. **Check console logs** - Both browser and terminal for errors
3. **Use browser DevTools** - F12 to see network requests
4. **Test on mobile** - Resize browser to test responsive design
5. **Clear cache** - If changes don't appear, hard refresh (Ctrl+Shift+R)

---

## 🆘 Still Having Issues?

1. Make sure MongoDB is running (if using database features)
2. Check .env files in both backend and frontend
3. Verify all dependencies are installed (`npm install`)
4. Restart both servers
5. Clear browser cache and cookies
6. Try a different browser

---

**Enjoy your enhanced TripPlanner app! 🎉**
