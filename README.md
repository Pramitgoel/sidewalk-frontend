# Sidewalk

Sidewalk is a Northwestern student directory that helps students find people to study with, grab coffee with, join for campus activities, or explore Chicago with. Students can browse profiles publicly, search by name or interest, filter by major and class year, save people they want to remember, and open a profile to read the person’s bio, interests, and availability.

Authenticated users can create and edit their own profile. Their profile is stored in the Sidewalk backend and can be discovered by other users. Saved people are intentionally stored in the current browser, so each user’s saved list remains private to that device.

## Features

- Home page with Sidewalk branding, search controls, student previews, and campus places.
- Explore page with profile cards, search, major, class-year, and interest filters.
- Clickable student cards with detailed profile pages.
- Save and unsave profiles with a heart button.
- Account page with separate Profile and Saved tabs.
- Supabase email/password authentication.
- Profile creation and editing with availability and selectable interests.
- Initial avatars when a profile has no usable photo.
- Responsive layout for smaller screens.

## Project structure

This repository contains the React frontend. The backend is maintained separately in the `sidewalk-users-api` repository.

```text
src/main.jsx   React components, routes, auth context, API calls, and state
src/App.css    Main application styles
src/fixes.css  Component and responsive style overrides
assets/        Campus images used by the Home page
```

The app uses React Router for page navigation, React state for search, filters, saved profiles, and forms, and an `AuthContext`/`AuthProvider` so authentication state is available throughout the application.

## Routes

```text
/                  Home
/discover          Public student directory
/profile/:id       Detailed student profile
/account           Profile and Saved tabs
/profile           Create or edit the signed-in user's profile
```

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Create a `.env` file with:

```env
VITE_API_URL=http://localhost:3000
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

The Supabase publishable key is safe for the frontend. Never place the Supabase service-role key in this repository or in frontend environment variables.

## Backend connection

The deployed frontend is configured to use:

```text
https://sidewalk-backend.onrender.com
```

The backend provides profile listing, creation, editing, and deletion through Express routes. Supabase stores authentication and profile data, while the frontend sends the signed-in user’s access token when a protected request is made.

## Deployment

The frontend is deployed with Firebase Hosting:

```text
https://sidewalk-northwestern.web.app
```

The backend is deployed on Render:

```text
https://sidewalk-backend.onrender.com
```

`firebase.json` configures the React production bundle in `dist` and rewrites client-side routes to `index.html`. `render.yaml` remains as a configuration option for the frontend, but Firebase is the active frontend deployment.

Before deploying, configure these frontend variables in the hosting provider:

```env
VITE_API_URL=https://sidewalk-backend.onrender.com
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Build the production site with:

```bash
npm run build
```

## Design and accessibility

The interface follows the Sidewalk Figma design with a coral accent, warm background, high-contrast text, reusable navigation/footer/card patterns, semantic headings, form labels, image alt text, keyboard-focus states, and responsive layouts.

## Assignment reflection

The main challenge was connecting the React interface to the backend and Supabase while keeping public browsing separate from signed-in actions. I had to coordinate authentication state, access tokens, profile creation and editing, saved profiles, and client-side routing so that each part of the app stayed consistent after navigation or refreshes.

For Assignment 7, authentication is managed through an `AuthContext` and `AuthProvider` in `src/main.jsx`. The provider listens for Supabase session changes and makes the current user, session, login, signup, and logout behavior available to the navigation, account page, profile form, and protected actions without passing those values through every component manually.

Another challenge was deploying the frontend and backend separately. The Firebase build needs the production API URL and Supabase publishable key at build time, while the backend keeps its service-role key private on Render. Testing the deployed app helped identify configuration and redirect issues that did not appear during local development.
