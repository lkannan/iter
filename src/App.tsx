import { useState, useEffect } from 'react';
import { ChatPanel } from './components/ChatPanel';
import { MapPanel } from './components/MapPanel';
import type { ChatMessage, MapLocation, TripDetailsCard } from './types';
import { aiService } from './services/aiService';
import { itineraryService } from './services/itineraryService';
import { pdfService } from './services/pdfService';
import { loadGoogleMapsSDK } from './utils/loadGoogleMaps';
import './App.css';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [locations, setLocations] = useState<MapLocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load Google Maps SDK on component mount
  useEffect(() => {
    loadGoogleMapsSDK().catch(err => {
      console.error('Failed to load Google Maps SDK:', err);
    });
  }, []);

  const handleSendMessage = async (messageText: string) => {
    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Pass the entire conversation history to Gemini for natural conversation
      const conversationHistory = [...messages, userMessage];
      const response = await aiService.chatWithAI(conversationHistory);

      // Create assistant message
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text,
        timestamp: new Date(),
        itinerary: response.itinerary,
        locations: response.itinerary ? aiService.extractLocations(response.itinerary) : undefined,
        tripDetailsCard: response.tripDetailsCard,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Update map locations if itinerary was generated
      if (response.itinerary) {
        const extractedLocations = aiService.extractLocations(response.itinerary);
        setLocations(extractedLocations);
      }
    } catch (error) {
      console.error('Error in conversation:', error);

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCardSubmit = async (details: TripDetailsCard) => {
    // Format the details into a natural message
    const message = `Create an itinerary for ${details.destination}. Duration: ${details.when}. Budget: ${details.budget}. Travelers: ${details.travelers}. Dietary preference: ${details.dietary}. Interests: ${details.interests}.`;
    await handleSendMessage(message);
  };

  const handleSaveItinerary = async (itinerary: any) => {
    try {
      const id = await itineraryService.saveItinerary(itinerary);
      alert(`✅ Trip saved successfully!\n\nTrip ID: ${id}\n\nYou can use this ID to reload your trip later.`);
    } catch (error) {
      console.error('Error saving itinerary:', error);
      alert('❌ Failed to save trip. Please check your Firebase configuration.');
    }
  };

  const handleExportPDF = async (itinerary: any) => {
    try {
      // Create a temporary element for PDF generation
      const tempDiv = document.createElement('div');
      tempDiv.id = 'pdf-export-content';
      tempDiv.style.padding = '20px';
      tempDiv.innerHTML = `
        <h1>${itinerary.tripRequest.destination} Itinerary</h1>
        <p><strong>Dates:</strong> ${itinerary.tripRequest.startDate} to ${itinerary.tripRequest.endDate}</p>
        <p><strong>Travelers:</strong> ${itinerary.tripRequest.travelers}</p>
        <p><strong>Dietary:</strong> ${itinerary.tripRequest.dietary}</p>
        <p><strong>Budget:</strong> ₹${itinerary.tripRequest.budget.toLocaleString('en-IN')}</p>
        <hr/>
        ${itinerary.days.map((day: any) => `
          <h2>${day.title}</h2>
          <h3>Activities:</h3>
          <ul>${day.activities.map((a: string) => `<li>${a}</li>`).join('')}</ul>
          <h3>Meals:</h3>
          <ul>
            ${day.meals.breakfast ? `<li>Breakfast: ${day.meals.breakfast}</li>` : ''}
            ${day.meals.lunch ? `<li>Lunch: ${day.meals.lunch}</li>` : ''}
            ${day.meals.dinner ? `<li>Dinner: ${day.meals.dinner}</li>` : ''}
          </ul>
          <p><strong>Estimated Cost:</strong> ₹${day.estimatedCost.toLocaleString('en-IN')}</p>
          <hr/>
        `).join('')}
        <h2>Total Estimated Cost: ₹${itinerary.totalEstimatedCost.toLocaleString('en-IN')}</h2>
      `;
      document.body.appendChild(tempDiv);

      await pdfService.downloadItineraryPDF(itinerary, 'pdf-export-content');

      document.body.removeChild(tempDiv);
      alert('✅ PDF downloaded successfully!');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('❌ Failed to export PDF. Please try again.');
    }
  };

  return (
    <div className="app">
      <div className="app-layout">
        <div className="chat-section">
          <ChatPanel
            messages={messages}
            onSendMessage={handleSendMessage}
            onSaveItinerary={handleSaveItinerary}
            onExportPDF={handleExportPDF}
            onCardSubmit={handleCardSubmit}
            isLoading={isLoading}
          />
        </div>
        <div className="map-section">
          <MapPanel locations={locations} />
        </div>
      </div>
    </div>
  );
}

export default App;
