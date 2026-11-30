# Quote Builder

React + Vite front end for the Supabase backend (quote_builder_schema.sql).

## Run it

1. Install Node.js (version 18 or newer).
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env` and fill in the Supabase project URL and the publishable key.
4. Run `npm run dev` and open the address it prints.

## Supabase setting for testing

While testing, turn off "Confirm email" in the Supabase Authentication email settings.
With it on, a new account has no session until the email link is opened, and the
company set-up screen will not appear.

## Deploy

Push to GitHub, import the repo in Vercel, and add the same two environment
variables (VITE_SUPABASE_URL and VITE_SUPABASE_KEY). `vercel.json` already handles page routing.

## What is connected so far

- Sign up, sign in, sign out
- Company set-up (calls create_company)
- Materials and rates: list, search, add, edit, remove

Quotes, Clients and Settings are placeholders.
