# Fix Frontend Deployment on Render

## Problem
You deployed the frontend as a "Web Service" but it should be a "Static Site" on Render.

## Solution - Option 1: Redeploy as Static Site (Recommended)

### Step 1: Delete Current Frontend Service
1. Go to Render Dashboard
2. Find your frontend service (`trip-planner-1`)
3. Settings → Delete Service

### Step 2: Create New Static Site
1. Click "New +" → "Static Site"
2. Connect your GitHub repository
3. Configure:
   - **Name:** `trip-planner-frontend`
   - **Branch:** `main`
   - **Root Directory:** `frontend/trip-planner`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`

4. Add Environment Variables:
   ```
   VITE_API_BASE_URL=https://tripplanner-backend.onrender.com/api
   VITE_RAZORPAY_KEY_ID=rzp_test_R65rS3t4vqO7i1
   VITE_GOOGLE_CLIENT_ID=392867823251-jlq8356o1bp33mfhb93aeqoc0qpr8vtg.apps.googleusercontent.com
   ```

5. Click "Create Static Site"

6. Wait for deployment (3-5 minutes)

7. Your frontend will be at: `https://trip-planner-frontend.onrender.com`

### Step 3: Update Backend CORS
1. Go to your backend service on Render
2. Environment → Edit `CORS_ORIGIN`
3. Set to: `https://trip-planner-frontend.onrender.com`
4. Save (backend will redeploy)

---

## Solution - Option 2: Use Vercel Instead (Easier & Faster)

Render's free tier for static sites has limitations. Vercel is better for React apps.

### Step 1: Deploy to Vercel
1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "Add New..." → "Project"
4. Import your repository
5. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend/trip-planner`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

6. Add Environment Variables:
   ```
   VITE_API_BASE_URL=https://tripplanner-backend.onrender.com/api
   VITE_RAZORPAY_KEY_ID=rzp_test_R65rS3t4vqO7i1
   VITE_GOOGLE_CLIENT_ID=392867823251-jlq8356o1bp33mfhb93aeqoc0qpr8vtg.apps.googleusercontent.com
   ```

7. Click "Deploy"

8. Your frontend will be at: `https://trip-planner-xxx.vercel.app`

### Step 2: Update Backend CORS
1. Go to Render Dashboard
2. Open your backend service
3. Environment → Edit `CORS_ORIGIN`
4. Set to your Vercel URL: `https://trip-planner-xxx.vercel.app`
5. Save

### Step 3: Delete Render Frontend
1. Go to Render Dashboard
2. Delete the frontend service you created

---

## Why This Happened

**Web Service vs Static Site:**
- **Web Service** = For Node.js/Python apps that run a server
- **Static Site** = For HTML/CSS/JS files (React, Vue, etc.)

Your frontend is a React app (static files), so it needs to be deployed as a Static Site, not a Web Service.

---

## Recommendation

**Use Vercel for Frontend:**
- ✅ Faster deployments
- ✅ Better for React/Vite apps
- ✅ More generous free tier
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ No cold starts

**Use Render for Backend:**
- ✅ Good for Node.js APIs
- ✅ Easy database connections
- ✅ Simple environment variables

---

## Quick Fix Steps

1. **Deploy frontend to Vercel** (10 minutes)
2. **Update backend CORS** on Render (2 minutes)
3. **Delete Render frontend service** (1 minute)
4. **Test your app** (5 minutes)

**Total: ~20 minutes**

---

## Current URLs

Based on your screenshot:
- Frontend (Render - broken): `https://trip-planner-1-a4ae.onrender.com`
- Backend (Render - working): `https://tripplanner-backend.onrender.com` (assumed)

**After fix:**
- Frontend (Vercel - working): `https://trip-planner-xxx.vercel.app`
- Backend (Render - working): `https://tripplanner-backend.onrender.com`

---

## Need Help?

Follow the detailed guide in `DEPLOYMENT_GUIDE.md` Step 4 for Vercel deployment.

Or use Option 1 above to fix it on Render (but Vercel is recommended).
