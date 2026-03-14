# ⚠️ REQUIRED SETUP — Do This Before Running

## Step 1: Add Environment Variables in Convex Dashboard

Go to: https://dashboard.convex.dev → Your Project → Settings → Environment Variables

Add ALL of these:

| Variable Name         | Value                                      |
|-----------------------|--------------------------------------------|
| RAZORPAY_KEY_ID       | rzp_test_SOmG0f66pbi4LZ                    |
| RAZORPAY_KEY_SECRET   | 4J36XZNJSSoQh9Ua4Sier34z                   |
| CONVEX_SITE_URL       | https://fantastic-parakeet-82.convex.cloud |

## Step 2: Run the app
```
npm run dev
```

## Test Payment Cards
- Card: 4111 1111 1111 1111
- Expiry: 12/26
- CVV: 123  
- OTP: 1234

## Test UPI
- success@razorpay → always succeeds
- failure@razorpay → always fails
