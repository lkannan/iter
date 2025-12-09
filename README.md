# ItinerateAI

A modern, production-ready AI travel itinerary generator built for Indian travelers.

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Modern CSS with custom components
- **Backend**: Firebase Firestore
- **AI**: Google Gemini API
- **PDF Export**: html2pdf.js

## 📦 Project Structure

```
src/
├── components/          # React components
│   ├── InputPanel.tsx   # Trip input form
│   └── OutputPanel.tsx  # Itinerary display
├── services/            # Business logic layer
│   ├── aiService.ts     # Gemini API integration
│   ├── firebase.ts      # Firebase configuration
│   ├── itineraryService.ts  # Firestore operations
│   └── pdfService.ts    # PDF generation
├── types/               # TypeScript type definitions
├── hooks/               # Custom React hooks (future)
└── utils/               # Utility functions (future)
```

## 🛠️ Setup

### Prerequisites

- Node.js 18+ and npm
- Firebase project
- Google Gemini API key

### Installation

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your credentials:
   - Firebase configuration from Firebase Console
   - Gemini API key from Google AI Studio

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## 🔧 Configuration

### Firebase Setup

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable Firestore Database
3. Copy your config and add to `.env`

### Gemini API Setup

1. Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add to `.env` as `VITE_GEMINI_API_KEY`

## 🎯 Features

- ✅ Natural language trip planning
- ✅ Dietary preference enforcement (Vegetarian, Jain, Vegan, Halal)
- ✅ Budget-aware itinerary generation
- ✅ Day-by-day activity planning
- ✅ Google Maps integration
- ✅ Save trips to Firebase
- ✅ PDF export for offline use
- ✅ Responsive design

## 📝 Development

The app uses mock data by default. To enable real AI generation:

1. Add your Gemini API key to `.env`
2. The app will automatically use the real API

## 🚢 Deployment

### Firebase Hosting (Recommended)

```bash
npm run build
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### Other Options

- **Vercel**: Connect your Git repo
- **Netlify**: Drag and drop the `dist` folder
- **GitHub Pages**: Use `gh-pages` package

## 📄 License

MIT

## 🤝 Contributing

This is a hackathon project. Feel free to fork and improve!
