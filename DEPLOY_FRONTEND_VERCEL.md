# 🎨 Deploy Frontend to Vercel (5 minutes)

## Your Current Setup:
- ✅ Backend on Render: `https://trip-planner-1-a4ae.onrender.com`
- ❌ Frontend on Render: Not working (404 errors)

## Fix: Move Frontend to Vercel

---

## Step 1: Update Frontend .env (1 min)

Update `frontend/trip-planner/.env`:

```env
VITE_API_BASE_URL=https://trip-planner-1-a4ae.onrender.com/api
VITE_RAZORPAY_KEY_ID=rzp_test_R65rS3t4vqO7i1
VITE_GOOGLE_CLIENT_ID=392867823251-jlq8356o1bp33mfhb93aeqoc0qpr8vtg.apps.googleusercontent.com
```

---

## Step 2: Push to GitHub (1 min)

```bash
git add .
git commit -m "Update frontend env for production"
git push origin main
```

---

## Step 3: Deploy to Vercel (3 min)

### A. Go to Vercel:
1. Visit: https://vercel.com
2. Sign in with GitHub

### B. Import Project:
1. Click "Add New..." → "Project"
2. Import your `trip-planner` repository
3. Click "Import"

### C. Configure:
**Framework Preset:** Vite (auto-detected)

**Root Directory:** `frontend/trip-planner` ⚠️ IMPORTANT!

**Build Settings:**
- Build Command: `npm run build` (auto-filled)
- Output Directory: `dist` (auto-filled)
- Install Command: `npm install` (auto-filled)

### D. Environment Variables:
Click "Environment Variables" and add:

```
VITE_API_BASE_URL=https://trip-planner-1-a4ae.onrender.com/api
VITE_RAZORPAY_KEY_ID=rzp_test_R65rS3t4vqO7i1
VITE_GOOGLE_CLIENT_ID=392867823251-jlq8356o1bp33mfhb93aeqoc0qpr8vtg.apps.googleusercontent.com
```

### E. Deploy:
1. Click "Deploy"
2. Wait 2-3 minutes
3. You'll get a URL like: `https://trip-planner-xxx.vercel.app`

---

## Step 4: Update Backend CORS (1 min)

### A. Go to Render:
1. Visit: https://dashboard.render.com
2. Open your backend service

### B. Update Environment Variable:
Find `CORS_ORIGIN` and update to your Vercel URL:

```
CORS_ORIGIN=https://trip-planner-xxx.vercel.app
```

(Replace `xxx` with your actual Vercel URL)

### C. Save:
- Click "Save Changes"
- Backend will automatically redeploy (takes 2-3 min)

---

## Step 5: Delete Frontend from Render (Optional)

Since frontend should be on Vercel:

1. Go to Render Dashboard
2. Find your frontend service
3. Settings → Delete Service

---

## ✅ Test Your App

1. **Visit your Vercel URL:** `https://trip-planner-xxx.vercel.app`
2. **Test features:**
   - Home page loads
   - Navigation works
   - Tools page works (Currency, Weather, Insurance)
   - Can register/login
   - Can create trips

3. **Check for errors:**
   - Open DevTools (F12)
   - Check Console tab (should be no errors)
   - Check Network tab (all requests should succeed)

---

## 🎉 Done!

Your app is now properly deployed:
- ✅ Frontend: Vercel (fast, optimized for React/Vite)
- ✅ Backend: Render (API server)
- ✅ Database: MongoDB Atlas

---

## 📝 Save These URLs:

```
Frontend: https://_____________________.vercel.app
Backend:  https://trip-planner-1-a4ae.onrender.com
Database: MongoDB Atlas (cluster0.prri88t.mongodb.net)
```

---

## 🐛 Troubleshooting

### "API calls failing"
- Check backend CORS_ORIGIN matches Vercel URL exactly
- Check backend is running: visit `/api/test`
- Check frontend env vars are set

### "Environment variables not working"
- Redeploy after adding env vars
- Env vars must start with `VITE_`

### "Page not found on refresh"
- `vercel.json` should be present (already created)
- Vercel handles SPA routing automatically

---

## 💡 Why Vercel for Frontend?

**Vercel is designed for frontend frameworks:**
- ✅ Optimized for React/Vite
- ✅ Automatic HTTPS
- ✅ Global CDN (fast worldwide)
- ✅ Zero configuration
- ✅ Always on (no cold starts)
- ✅ Free tier is generous

**Render is designed for backend APIs:**
- ✅ Node.js/Express servers
- ✅ Database connections
- ✅ Background jobs
- ⚠️ Not optimized for static sites

---

**Your app will be much faster on Vercel! 🚀**
