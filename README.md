# ItinerateAI

## Overview
ItinerateAI is a lightweight web‑only MVP that generates AI‑powered travel itineraries for Indian travelers. It focuses on a single‑page UI, vegetarian‑friendly suggestions, budget awareness, and easy export/save functionality.

## Features (MVP)
- Simple input form with free‑text request and structured fields.
- Mock AI itinerary generator (replace with Gemini API later).
- Day‑by‑day itinerary cards with Google Maps links.
- Save trips to a lightweight Firebase Firestore backend (no auth required for hackathon).
- Export itinerary as PDF using `html2pdf`.
- Premium UI with glassmorphism, gradient background, and subtle animations.

## Project Structure
```
/ (project root)
├─ index.html      # Main HTML page
├─ style.css       # Premium CSS styling
├─ script.js       # Front‑end logic (form, mock AI, Firebase, PDF)
└─ README.md       # This file
```

## Setup & Running Locally
1. **Prerequisites** – You only need a modern browser (Chrome, Edge, Firefox). No build tools are required.
2. **Open the app** – Double‑click `index.html` or run a simple static server:
   ```bash
   # Using Node.js (if you have it installed)
   npx -y http-server ./ -p 8080
   # Then open http://localhost:8080 in your browser
   ```
   Or with Python:
   ```bash
   python -m http.server 8080
   ```
3. **Configure Firebase** (optional for saving trips):
   - Create a Firebase project at https://console.firebase.google.com.
   - Enable Firestore (no security rules needed for hackathon).
   - Copy the project’s config object and replace the placeholder in `script.js` (the `firebaseConfig` constant).
4. **Replace mock AI** – When you have access to Gemini or another LLM API, replace the `mockGenerateItinerary` function in `script.js` with a real call.

## Development Tips
- The UI is responsive; you can adjust the layout in `style.css`.
- To add more fields or validation, edit the form in `index.html` and update the JavaScript accordingly.
- For production, consider adding proper Firebase security rules and a real backend.

## License
MIT – Feel free to modify and share for the hackathon.
