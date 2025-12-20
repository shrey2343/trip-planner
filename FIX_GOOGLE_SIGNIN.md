# Fix Google Sign-In CORS Error

## The Problem
Google Sign-In is failing with CORS errors because:
1. Backend CORS_ORIGIN is not set properly
2. Google OAuth credentials need to be configured for your domain
3. Backend needs to restart to pick up new CORS settings

## ✅ Solution - Step by Step

### Step 1: Restart Backend Server

Your backend needs to restart to pick up the CORS_ORIGIN setting.

**Stop the current backend:**
- Press `Ctrl+C` in the terminal where backend is running

**Start it again:**
```bash
cd backend
node app.js
```

You should see:
```
CORS_ORIGIN: http://localhost:5173
```

### Step 2: Configure Google OAuth Console

Your Google OAuth needs to allow `localhost:5173` as an authorized origin.

1. **Go to Google Cloud Console:**
   https://console.cloud.google.com/apis/credentials

2. **Select your project** (or create one if needed)

3. **Click on your OAuth 2.0 Client ID:**
   - Find: `392867823251-jlq8356o1bp33mfhb93aeqoc0qpr8vtg.apps.googleusercontent.com`
   - Click to edit

4. **Add Authorized JavaScript origins:**
   ```
   http://localhost:5173
   http://127.0.0.1:5173
   ```

5. **Add Authorized redirect URIs:**
   ```
   http://localhost:5173/login
   http://localhost:5173/register
   http://127.0.0.1:5173/login
   http://127.0.0.1:5173/register
   ```

6. **Click "Save"**

7. **Wait 5 minutes** for changes to propagate

### Step 3: Clear Browser Cache

1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

Or:
- Press `Ctrl+Shift+Delete`
- Clear "Cached images and files"
- Clear "Cookies and other site data"

### Step 4: Test Google Sign-In

1. Go to: `http://localhost:5173/login`
2. Click "Sign in with Google" button
3. Should open Google sign-in popup
4. Sign in with your Google account
5. Should redirect to `/trips` page

---

## 🔧 Alternative Fix - Disable Google Sign-In Temporarily

If you want to test the app without Google Sign-In:

### Option 1: Comment Out Google Button

Edit `frontend/trip-planner/src/pages/Login.jsx`:

Find the Google button div (around line 150):
```jsx
<div id="google-signin-button" className="w-full"></div>
```

Comment it out:
```jsx
{/* <div id="google-signin-button" className="w-full"></div> */}
```

### Option 2: Use Email/Password Login

Just use the regular email/password login form:
- Email: `test@example.com`
- Password: `password123`

Or register a new account with the Register button.

---

## 🐛 Troubleshooting

### Still seeing CORS errors?

**Check backend console:**
```bash
# Should show:
CORS_ORIGIN: http://localhost:5173
```

If not showing, restart backend:
```bash
cd backend
node app.js
```

### "Invalid Google token" error?

**Check Google Client ID:**
1. Open `frontend/trip-planner/.env`
2. Verify `VITE_GOOGLE_CLIENT_ID` matches your Google Console
3. Should be: `392867823251-jlq8356o1bp33mfhb93aeqoc0qpr8vtg.apps.googleusercontent.com`

### Google button not showing?

**Check browser console:**
- Look for errors loading Google script
- Make sure `https://accounts.google.com/gsi/client` is accessible
- Try disabling ad blockers

### "Access blocked: Authorization Error"?

**This means Google OAuth is not configured:**
1. Go to Google Cloud Console
2. Add `http://localhost:5173` to authorized origins
3. Wait 5 minutes
4. Try again

---

## 📝 For Production Deployment

When you deploy to Vercel/Render, you'll need to:

### 1. Update Backend CORS_ORIGIN

In Render Dashboard:
```
CORS_ORIGIN=https://your-app.vercel.app
```

### 2. Update Google OAuth Console

Add production URLs:
```
Authorized JavaScript origins:
https://your-app.vercel.app

Authorized redirect URIs:
https://your-app.vercel.app/login
https://your-app.vercel.app/register
```

### 3. Update Frontend .env

For production, Vercel will use environment variables you set in dashboard.

---

## ✅ Quick Checklist

- [ ] Backend restarted with CORS_ORIGIN set
- [ ] Google OAuth Console configured with localhost:5173
- [ ] Browser cache cleared
- [ ] Waited 5 minutes after Google Console changes
- [ ] Tested Google Sign-In button
- [ ] Can sign in with Google successfully

---

## 💡 Why This Happens

**CORS (Cross-Origin Resource Sharing):**
- Browser security feature
- Prevents websites from making requests to different domains
- Your frontend (localhost:5173) is trying to talk to backend (localhost:3000)
- Backend must explicitly allow this with CORS headers

**Google OAuth:**
- Google needs to know which domains can use your OAuth credentials
- Must be configured in Google Cloud Console
- Takes a few minutes to propagate changes

---

## 🎯 Expected Behavior

After fixing:
1. ✅ Google Sign-In button appears
2. ✅ Clicking opens Google sign-in popup
3. ✅ After signing in, redirects to /trips
4. ✅ User is logged in
5. ✅ No CORS errors in console

---

**Need more help?** Check the browser console (F12) for specific error messages.
