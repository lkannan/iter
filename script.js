// script.js – Core logic for ItinerateAI MVP

// ==== Firebase initialization (replace with your own config) ====
// NOTE: For the hackathon MVP you can use a public Firestore database with no auth rules.
// Add your Firebase project configuration below.
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

// Initialize Firebase app and Firestore
let db;
try {
  const app = firebase.initializeApp(firebaseConfig);
  db = firebase.firestore();
} catch (e) {
  console.warn("Firebase not initialized – ensure config is correct.", e);
}

// ==== Helper: Simple mock AI generator (replace with real Gemini call) ====
async function mockGenerateItinerary(data) {
  // Simulate a short delay
  await new Promise((res) => setTimeout(res, 800));
  // Produce a dummy day‑by‑day plan based on number of days
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  const dayCount = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);
  const days = [];
  for (let i = 1; i <= dayCount; i++) {
    days.push({
      day: i,
      title: `Day ${i}: Explore ${data.destination}`,
      description: `• Breakfast (vegetarian)\n• Visit popular attractions in ${data.destination}.\n• Lunch at a vegetarian-friendly restaurant.\n• Evening leisure time.`,
      mapLink: `https://www.google.com/maps/search/${encodeURIComponent(data.destination)}`,
    });
  }
  return days;
}

// ==== Form handling ====
const form = document.getElementById("itinerary-form");
const outputDiv = document.getElementById("itinerary-output");
const actionButtons = document.querySelector(".action-buttons");
const saveBtn = document.getElementById("save-btn");
const pdfBtn = document.getElementById("download-pdf-btn");
let currentItinerary = null; // store generated data for later actions

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  // Gather inputs
  const request = document.getElementById("request").value.trim();
  const destination = document.getElementById("destination").value.trim();
  const startDate = document.getElementById("start-date").value;
  const endDate = document.getElementById("end-date").value;
  const travelers = parseInt(document.getElementById("travelers").value, 10);
  const dietary = document.getElementById("dietary").value;
  const budget = parseInt(document.getElementById("budget").value, 10);

  // Basic validation (HTML already enforces required)
  const payload = { request, destination, startDate, endDate, travelers, dietary, budget };

  // Show loading state
  outputDiv.innerHTML = "<p>Generating itinerary…</p>";
  actionButtons.style.display = "none";

  // TODO: replace mockGenerateItinerary with real Gemini call
  const days = await mockGenerateItinerary(payload);

  // Render itinerary cards
  renderItinerary(days);
  currentItinerary = { ...payload, days };
});

function renderItinerary(days) {
  if (!days || days.length === 0) {
    outputDiv.innerHTML = "<p>No itinerary generated.</p>";
    return;
  }
  const html = days.map((d) => `
    <div class="itinerary-card">
      <h3>${d.title}</h3>
      <p>${d.description.replace(/\n/g, "<br>")}</p>
      <a href="${d.mapLink}" target="_blank" style="color:#4facfe;">View on Map</a>
    </div>
  `).join("");
  outputDiv.innerHTML = html;
  actionButtons.style.display = "flex";
}

// ==== Save to Firestore ====
saveBtn.addEventListener("click", async () => {
  if (!db) {
    alert("Firebase not configured. Unable to save.");
    return;
  }
  if (!currentItinerary) return;
  try {
    const docRef = await db.collection("trips").add({
      ...currentItinerary,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    alert(`Trip saved! ID: ${docRef.id}`);
  } catch (err) {
    console.error(err);
    alert("Failed to save trip.");
  }
});

// ==== PDF export using html2pdf ====
pdfBtn.addEventListener("click", () => {
  const element = document.getElementById("itinerary-output");
  const opt = {
    margin:       0.5,
    filename:     `Itinerary_${new Date().toISOString().slice(0,10)}.pdf`,
    image:        { type: "jpeg", quality: 0.98 },
    html2canvas:  { scale: 2 },
    jsPDF:        { unit: "in", format: "letter", orientation: "portrait" }
  };
  html2pdf().set(opt).from(element).save();
});

// ==== Optional: Load saved trip by ID (quick demo) ====
// You can later extend the UI to accept a trip ID and fetch it from Firestore.
