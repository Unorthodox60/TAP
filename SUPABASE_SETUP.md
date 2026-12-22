# Triveni Achar — Supabase & Vercel Setup Checklist

Follow these steps in order to activate Email OTP login, Google Sign-In, saved carts/orders/addresses/reviews, and the protected `/admin` dashboard (`aryantripathi198@gmail.com`).

## 1. Create Supabase Project
1. Go to https://supabase.com/dashboard and create a new project (region: **South Asia (Mumbai)** for lowest latency in India).
2. Save the database password safely.

## 2. Run Database Migration (Tables + RLS)
1. In Supabase Dashboard, open **SQL Editor → New Query**.
2. Copy and paste the full contents of [`supabase/migrations/001_init.sql`](supabase/migrations/001_init.sql).
3. Click **Run**. This creates:
   - `profiles`, `addresses`, `orders`, `order_items`, `reviews`, `cart_items`
   - Automatic `on_auth_user_created` trigger (creates a `profiles` row for every signup and marks `aryantripathi198@gmail.com` as `admin`)
   - Row-Level Security (RLS) ON for all 6 tables so users can only read/write their own rows.

## 3. Configure Authentication & Redirect URLs
1. Go to **Authentication → URL Configuration**:
   - **Site URL**: `https://triveni-achar-prayagraj.vercel.app`
   - **Redirect URLs** (add both):
     - `https://triveni-achar-prayagraj.vercel.app/**`
     - `http://localhost:5173/**`
2. Go to **Authentication → Providers → Email**:
   - Keep **Email** enabled.
   - Open **Authentication → Email Templates → Magic Link** and make sure the email body includes `{{ .Token }}` so users receive a **6-digit OTP code** (not only a link). Example:
     ```html
     <h2>Your Triveni Achar Login Code</h2>
     <p>Enter this 6-digit OTP to sign in:</p>
     <h1 style="letter-spacing: 6px;">{{ .Token }}</h1>
     ```
   - Keep **Phone** disabled until you register an SMS provider with India DLT (keep `VITE_ENABLE_PHONE_OTP=false`).
3. **(Recommended) Enable Google Sign-In**:
   - In Google Cloud Console, create an OAuth 2.0 Web Client ID with authorized redirect URI from Supabase (**Authentication → Providers → Google**).
   - Paste the Client ID and Client Secret into Supabase's Google provider settings and enable it.

## 4. Configure Custom SMTP (Resend or Brevo)
Supabase's built-in email sender is severely rate-limited (~2–4 emails/hour) and often lands in spam.
1. Create a free account at **Resend** (https://resend.com) or **Brevo** (https://www.brevo.com) and verify your domain (or sender email).
2. In Supabase Dashboard, go to **Project Settings → Authentication → SMTP Settings** and enable Custom SMTP using your Resend/Brevo SMTP host, port (`465` or `587`), username, and API key password.

## 5. Copy Public Keys into `.env.local` AND Vercel
In Supabase Dashboard → **Project Settings → API**:
- Copy **Project URL** (`https://<project-ref>.supabase.co`)
- Copy **anon / public** key ONLY (**NEVER** copy `service_role` into frontend code or Vercel `VITE_*` vars!)

1. **Local dev**: copy `.env.example` to `.env.local` and fill in:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
   VITE_ADMIN_EMAIL=aryantripathi198@gmail.com
   VITE_ENABLE_PHONE_OTP=false
   ```
2. **Vercel production**: go to Vercel Dashboard → `triveni-achar-prayagraj` → **Settings → Environment Variables**, add the exact same variables (Production + Preview + Development), and **Redeploy**.

> Note on secrets: `SUPABASE_SERVICE_ROLE_KEY` and `RAZORPAY_KEY_SECRET` must NEVER start with `VITE_` and must NEVER appear in frontend code or git.

## 6. Verify Acceptance Criteria
1. **Email OTP on live URL**: Open `https://triveni-achar-prayagraj.vercel.app`, click Login, enter an email, receive the 6-digit OTP, and sign in.
2. **New user in both tables**: Confirm the user appears in **Authentication → Users** AND in **Table Editor → `profiles`**.
3. **Cart persists across refresh/login**: Log in, add a pickle to cart, refresh (and test in another browser/incognito logging in with the same email) — the cart persists.
4. **Admin page**: Sign in as `aryantripathi198@gmail.com` and visit `/admin`. Update an order status (`Placed` → `Packed` → `Shipped` → `Delivered`). Verify another email sees **Access Denied**.
5. **RLS isolation test (User A vs User B)**:
   - Sign in as User A, place an order and add an address.
   - Sign in as User B in an incognito window.
   - In User B's browser console / network test, querying `orders` or `addresses` returns **only User B's rows** (0 rows from User A).

