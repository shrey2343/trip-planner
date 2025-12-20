# 🚀 Production Deployment Setup

## ✅ I've Updated Your Backend!

Your backend now supports **multiple CORS origins**:
- ✅ `http://localhost:5173` (local development)
- ✅ `http://127.0.0.1:5173` (local development alternative)
- ✅ `https://trip-planner-1-a4ae.onrender.com` (production)

---

## 🎯 Next Steps:

### Step 1: Add Production URL to Google OAuth Console

You need to add your Render URL to Google Cloud Console:

1. **Go to:** https://console.cloud.google.com/apis/credentials

2. **Click on your OAuth Client ID** (the one you just edited)

3. **Add to "Authorized JavaScript origins":**
   ```
   https://trip-planner-1-a4ae.onrender.com
   ```

4. **Add to "Authorized redirect URIs":**
   ```
   https://trip-planner-1-a4ae.onrender.com
   https://trip-planner-1-a4ae.onrender.com/login
   https://trip-planner-1-a4ae.onrender.com/register
   ```

5. **Click "Save"**

6. **Wait 5-10 minutes** for changes to propagate

---

### Step 2: Restart Your Backend

**For Local Development:**
```bash
cd backend
node app.js
```

You should see:
```
CORS Allowed Origins: [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://trip-planner-1-a4ae.onrender.com'
]
```

**For Render (Production):**
- Your backend on Render will automatically restart when you push to GitHub
- Or manually restart from Render Dashboard

---

### Step 3: Update Frontend Environment Variables

**For Production (Render):**

If your frontend is deployed on Render, you need to set environment variables:

1. Go to Render Dashboard
2. Find your frontend service
3. Go to "Environment" tab
4. Add/Update these variables:
   ```
   VITE_API_BASE_URL=https://YOUR_BACKEND_URL.onrender.com/api
   VITE_RAZORPAY_KEY_ID=rzp_test_R65rS3t4vqO7i1
   VITE_GOOGLE_CLIENT_ID=51735265360-ik3fdg0cg0b0rc5pkluf8ek62nr4n4u8.apps.googleusercontent.com
   ```

5. Save and redeploy

---

## 🧪 Testing

### Test Local Development:
1. Visit: `http://localhost:5173/login`
2. Click "Sign in with Google"
3. Should work (after waiting 10 minutes from Google Console changes)

### Test Production:
1. Visit: `https://trip-planner-1-a4ae.onrender.com/login`
2. Click "Sign in with Google"
3. Should work (after Google Console changes propagate)

---

## 📝 Summary of Changes

### Backend (app.js):
- ✅ Updated CORS to support multiple origins
- ✅ Added localhost:5173 (development)
- ✅ Added trip-planner-1-a4ae.onrender.com (production)
- ✅ Added better logging

### What You Need to Do:
1. ⏳ Add production URL to Google OAuth Console
2. ⏳ Save and wait 10 minutes
3. ⏳ Restart backend (local)
4. ⏳ Test both local and production

---

## 🐛 Troubleshooting

### CORS Error on Production?
- Check backend logs on Render
- Verify URL is exactly: `https://trip-planner-1-a4ae.onrender.com` (no trailing slash)
- Make sure backend is deployed with updated app.js

### Google Sign-In Not Working on Production?
- Check Google OAuth Console has production URL
- Wait 10 minutes after adding
- Clear browser cache
- Check browser console for errors

### Backend Not Responding?
- Check Render logs
- Verify backend is running
- Test: `https://YOUR_BACKEND_URL.onrender.com/api/test`

---

## 🎉 Expected Behavior

After all changes:
- ✅ Local development works (localhost:5173)
- ✅ Production works (trip-planner-1-a4ae.onrender.com)
- ✅ Google Sign-In works on both
- ✅ No CORS errors
- ✅ Backend accepts requests from both origins

---

## 📋 Google OAuth Console Checklist

**Authorized JavaScript origins:**
- [ ] `http://localhost:5173`
- [ ] `http://127.0.0.1:5173`
- [ ] `https://trip-planner-1-a4ae.onrender.com`

**Authorized redirect URIs:**
- [ ] `http://localhost:5173`
- [ ] `http://localhost:5173/login`
- [ ] `http://localhost:5173/register`
- [ ] `https://trip-planner-1-a4ae.onrender.com`
- [ ] `https://trip-planner-1-a4ae.onrender.com/login`
- [ ] `https://trip-planner-1-a4ae.onrender.com/register`

---

## 🚀 Deployment Workflow

**For Future Updates:**

1. **Make changes locally**
2. **Test on localhost:5173**
3. **Commit and push to GitHub:**
   ```bash
   git add .
   git commit -m "Your changes"
   git push origin main
   ```
4. **Render auto-deploys** (both frontend and backend)
5. **Test on production URL**

---

**Your backend is now configured for both local development and production!** 🎉

**Next: Add production URL to Google OAuth Console and test!**
