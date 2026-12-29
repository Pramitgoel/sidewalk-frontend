# Sidewalk

Sidewalk is a Northwestern student directory for finding study partners, coffee-chat buddies, teammates, and people to explore campus with.

## What is included

- React frontend with Home, public Explore, Account, and Profile routes.
- Reusable `NavBar`, `Footer`, and `StudentCard` components.
- Search and filters using React state, API loading with `useEffect`, and shared Supabase auth with `useContext`.
- Supabase-backed profile API and email-link sign-in.
- Explicit save behavior: people only appear in Saved after the heart is clicked.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` to `https://sidewalk-backend.onrender.com`. Keep the Supabase publishable key in Render's environment settings and keep the service-role key only in the backend environment.

## Deployment

The production build is `dist`. `firebase.json` is configured for Firebase Hosting and `render.yaml` is configured for a Render static site. Add the deployed backend URL and Supabase public values as frontend environment variables before building.
