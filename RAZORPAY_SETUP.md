# Razorpay Setup Guide

## Add these environment variables in Convex Dashboard

Go to: https://dashboard.convex.dev → Your Project → Settings → Environment Variables

Add these TWO variables:

| Variable Name         | Value                          |
|-----------------------|--------------------------------|
| RAZORPAY_KEY_ID       | rzp_test_SOmG0f66pbi4LZ        |
| RAZORPAY_KEY_SECRET   | 4J36XZNJSSoQh9Ua4Sier34z       |

## These are already set in .env.local (for local dev):
- VITE_RAZORPAY_KEY_ID=rzp_test_SOmG0f66pbi4LZ

## When going LIVE (after KYC):
Just replace rzp_test_ keys with rzp_live_ keys in Convex dashboard.
No code changes needed!

## Test Cards (for testing payments):
- Card: 4111 1111 1111 1111
- Expiry: any future date
- CVV: any 3 digits
- OTP: 1234 (Razorpay test OTP)

## Test UPI:
- Use: success@razorpay (always succeeds)
- Use: failure@razorpay (always fails - for testing error handling)
