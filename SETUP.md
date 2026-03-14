# PlugInPoint — Complete Setup Guide

## STEP 1: Install dependencies
```
cd pluginpoint-final
npm install
```

## STEP 2: Connect Convex (do this ONCE with mobile hotspot)
```
npx convex dev
```
This will:
- Auto-open your browser to log in to Convex
- Create a deployment and update your .env.local automatically

---

## STEP 3: Fix Sign In (IMPORTANT — do this after Step 2)

If Sign In / Sign Up is not working, you need to set the Auth JWT keys.

Run this command in the project folder:
```
npx @convex-dev/auth
```
This will set JWT_PRIVATE_KEY and JWKS automatically in your Convex dashboard.

---

## STEP 4: Add Razorpay keys in Convex Dashboard

Go to: https://dashboard.convex.dev → Your Project → Settings → Environment Variables

Add these TWO variables:

| Variable Name         | Value                          |
|-----------------------|--------------------------------|
| RAZORPAY_KEY_ID       | rzp_test_SOmG0f66pbi4LZ        |
| RAZORPAY_KEY_SECRET   | 4J36XZNJSSoQh9Ua4Sier34z       |

---

## STEP 5: Run the app (2 terminals needed)

**Terminal 1** (keep running):
```
npx convex dev
```

**Terminal 2**:
```
npx vite
```

Open: http://localhost:5173

---

## STEP 6: Create your Admin account

1. Sign up in the app with your email
2. Go to your Convex dashboard: https://dashboard.convex.dev
3. Click your project → Data → userProfiles
4. Find your row → click to edit → change `role` from `"user"` to `"admin"`
5. Reload the app — you now have full Admin access

---

## Test Payments (TEST MODE)

Test card: `4111 1111 1111 1111`
Expiry: any future date (e.g. 12/26)
CVV: any 3 digits (e.g. 123)
OTP: `1234`

Test UPI: `success@razorpay` (always succeeds)
Test UPI fail: `failure@razorpay` (for testing error handling)

---

## Going LIVE (after KYC is approved)

Only 2 things to change:

1. In Convex Dashboard → Environment Variables:
   - Replace `rzp_test_SOmG0f66pbi4LZ` with your `rzp_live_XXXX` key
   - Replace `4J36XZNJSSoQh9Ua4Sier34z` with your live secret

2. In `.env.local`:
   - Replace `VITE_RAZORPAY_KEY_ID=rzp_test_SOmG0f66pbi4LZ` with your live key

That's it. No code changes needed!

---

## Deploying to Production (Vercel)

1. Push your code to GitHub
2. Go to vercel.com → New Project → Import from GitHub
3. Set environment variable:
   - `VITE_RAZORPAY_KEY_ID` = your Razorpay key (test or live)
4. In Convex Dashboard → Settings → Domain → add your Vercel URL as trusted origin
5. Done! Your app is live.

---

## Troubleshooting

**Sign in not working?**
→ Run `npx @convex-dev/auth` in the project folder

**Logo not showing?**
→ Logo is embedded as base64 in code — no file needed

**Map not loading?**
→ Check browser console. Location permission might be blocked.

**Payment popup not opening?**
→ Check that RAZORPAY_KEY_ID is set in Convex Environment Variables

**"fantastic-parakeet" project missing?**
→ That was the old project. Use your new project from `npx convex dev`
