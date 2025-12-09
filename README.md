# ItinerateAI

A modern, conversational AI travel itinerary generator built for Indian travelers, inspired by Mindtrip.

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Modern CSS with custom components
- **Backend**: Firebase Firestore
- **AI**: Google Gemini API
- **Maps**: Google Maps (via @vis.gl/react-google-maps)
- **PDF Export**: html2pdf.js

## ✨ Features

- � **Conversational Interface** - Chat with AI to plan your trip naturally
- 🗺️ **Interactive Map** - See your itinerary locations in real-time
- 🎯 **Smart Parsing** - Extracts trip details from natural language
- 🍽️ **Dietary Preferences** - Vegetarian, Jain, Vegan, Halal options
- 💰 **Budget-Aware** - Plans within your specified budget
- 📍 **Location Markers** - Color-coded markers for different location types
- 📱 **Responsive Design** - Works on desktop and mobile

## 📦 Project Structure

```
src/
├── components/
│   ├── ChatPanel.tsx       # Conversational chat interface
│   └── MapPanel.tsx        # Interactive Google Maps view
├── services/
│   ├── aiService.ts        # Gemini API + location extraction
│   ├── firebase.ts         # Firebase configuration
│   ├── itineraryService.ts # Firestore operations
│   └── pdfService.ts       # PDF generation
├── types/
│   └── index.ts            # TypeScript definitions
└── App.tsx                 # Main app with chat + map layout
```

## 🛠️ Setup

### Prerequisites

- Node.js 18+ and npm
- Firebase project
- Google Gemini API key
- Google Maps API key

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
   - **Firebase**: Get from [Firebase Console](https://console.firebase.google.com)
   - **Gemini API**: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)
   - **Google Maps**: Get from [Google Cloud Console](https://console.cloud.google.com)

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
3. Copy config to `.env`

### Gemini API Setup

1. Get API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add to `.env` as `VITE_GEMINI_API_KEY`

### Google Maps Setup

1. Enable Maps JavaScript API in [Google Cloud Console](https://console.cloud.google.com)
2. Create API key
3. Add to `.env` as `VITE_GOOGLE_MAPS_API_KEY`

## 💬 How to Use

1. **Start a conversation**: Type your trip request naturally
   - Example: "Plan a 5-day trip to Goa for ₹50,000"
   
2. **View itinerary**: The AI generates a detailed day-by-day plan

3. **Explore on map**: See all locations marked on the interactive map

4. **Ask follow-ups**: Continue the conversation to refine your trip

## 🎨 Design Inspiration

This interface is inspired by [Mindtrip](https://mindtrip.ai) - a conversational travel planner with:
- Chat interface on the left
- Interactive map on the right
- Natural language understanding
- Real-time location visualization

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

## 📝 Development Notes

- The app works with mock data by default
- Add API keys to enable real AI generation and maps
- Natural language parsing is basic - can be enhanced with NLP libraries
- Location geocoding uses a predefined list of Indian cities

## 📄 License

MIT

## 🤝 Contributing

This is a hackathon project. Feel free to fork and improve!
