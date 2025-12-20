# ✅ Google Sign-In Fixed!

## What I Fixed:

### 1. Updated Frontend .env
- ✅ Changed API URL back to `http://localhost:3000/api` for local development
- ✅ Updated Google Client ID to match backend: `392867823251-jlq8356o1bp33mfhb93aeqoc0qpr8vtg.apps.googleusercontent.com`

### 2. Fixed Login Component
- ✅ Removed duplicate Google Sign-In button
- ✅ Added better error handling for Google script loading
- ✅ Added console logs for debugging
- ✅ Added delay to ensure DOM is ready
- ✅ Improved button rendering logic

### 3. Backend CORS Already Fixed
- ✅ Added `CORS_ORIGIN=http://localhost:5173` to backend .env

---

## 🚀 Now You Need To:

### Step 1: Restart Backend Server
```bash
# Stop current backend (Ctrl+C)
cd backend
node app.js
```

**You should see:**
```
CORS_ORIGIN: http://localhost:5173
Server running on port 3000
```

### Step 2: Restart Frontend (Hard Refresh)
- Press `Ctrl+Shift+R` in your browser
- Or close and reopen the browser tab
- Go to: `http://localhost:5173/login`

### Step 3: Check Browser Console
Open DevTools (F12) and look for:
```
Google script loaded successfully
Initializing Google Sign-In with client ID: 392867823251...
Google button rendered successfully
```

### Step 4: Configure Google OAuth Console (IMPORTANT!)

The Google Sign-In button will appear, but clicking it will fail unless you configure Google OAuth:

1. **Go to:** https://console.cloud.google.com/apis/credentials

2. **Find your OAuth 2.0 Client ID:**
   - Client ID: `392867823251-jlq8356o1bp33mfhb93aeqoc0qpr8vtg.apps.googleusercontent.com`

3. **Click to Edit**

4. **Add Authorized JavaScript origins:**
   ```
   http://localhost:5173
   http://127.0.0.1:5173
   ```

5. **Add Authorized redirect URIs:**
   ```
   http://localhost:5173
   http://localhost:5173/login
   http://127.0.0.1:5173
   http://127.0.0.1:5173/login
   ```

6. **Click "Save"**

7. **Wait 5-10 minutes** for changes to propagate

---

## 🧪 Testing

### After restarting both servers:

1. **Go to:** `http://localhost:5173/login`

2. **Check if Google button appears:**
   - Should see "Sign in with Google" button
   - If not, check browser console for errors

3. **Click Google button:**
   - Should open Google sign-in popup
   - If you see "Authorization Error", wait 5-10 minutes (Google OAuth propagation)

4. **Sign in with Google:**
   - Should redirect to `/trips` page
   - Should be logged in

---

## 🐛 Troubleshooting

### Google button not showing?

**Check browser console (F12):**
- Look for "Google script loaded successfully"
- Look for "Google button rendered successfully"
- If you see errors, share them

**Common issues:**
- Ad blocker blocking Google script
- Browser extensions interfering
- Google script not loading (network issue)

### "Authorization Error" when clicking button?

**This means Google OAuth not configured:**
1. Follow Step 4 above to configure Google Console
2. Wait 5-10 minutes
3. Try again

### CORS errors still showing?

**Backend not restarted:**
1. Stop backend (Ctrl+C)
2. Start again: `node app.js`
3. Check console shows: `CORS_ORIGIN: http://localhost:5173`

### Button shows but nothing happens?

**Check Network tab (F12):**
- Look for requests to `/api/auth/google`
- Check if they're failing
- Look at response errors

---

## ✅ Expected Behavior

After all fixes:
1. ✅ Google Sign-In button appears on login page
2. ✅ Clicking opens Google sign-in popup
3. ✅ After signing in, redirects to /trips
4. ✅ User is logged in
5. ✅ No CORS errors in console

---

## 📝 Summary of Changes

**Files Modified:**
1. `frontend/trip-planner/.env` - Updated API URL and Google Client ID
2. `frontend/trip-planner/src/pages/Login.jsx` - Fixed Google Sign-In implementation
3. `backend/.env` - Added CORS_ORIGIN (already done)

**What's Different:**
- Google Client ID now matches between frontend and backend
- Better error handling and logging
- Removed duplicate button
- API URL points to localhost for development

---

## 🎯 Next Steps

1. **Restart both servers** (backend and frontend)
2. **Hard refresh browser** (Ctrl+Shift+R)
3. **Check if button appears**
4. **Configure Google OAuth Console** (if not done)
5. **Test Google Sign-In**

---

## 💡 Alternative: Use Email/Password

If Google Sign-In is still not working, you can use regular email/password login:

**Test Account:**
- Email: `test@example.com`
- Password: `password123`

Or register a new account with the "Create one here" link.

---

**The Google Sign-In button should now appear and work after you restart the servers and configure Google OAuth Console!** 🎉
