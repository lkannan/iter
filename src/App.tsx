import { useState } from 'react';
import { ChatPanel } from './components/ChatPanel';
import { MapPanel } from './components/MapPanel';
import type { ChatMessage, TripRequest, MapLocation } from './types';
import { aiService } from './services/aiService';
import { itineraryService } from './services/itineraryService';
import { pdfService } from './services/pdfService';
import './App.css';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [locations, setLocations] = useState<MapLocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const parseUserMessage = (message: string): Partial<TripRequest> => {
    // Simple parsing logic - can be enhanced with NLP
    const request: Partial<TripRequest> = {
      freeText: message,
      dietary: 'vegetarian', // default
      travelers: 1,
    };

    // Extract destination (simple pattern matching)
    const destMatch = message.match(/(?:to|in|visit)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i);
    if (destMatch) {
      request.destination = destMatch[1];
    }

    // Extract budget
    const budgetMatch = message.match(/₹\s*([0-9,]+)|([0-9,]+)\s*(?:rupees|inr)/i);
    if (budgetMatch) {
      request.budget = parseInt((budgetMatch[1] || budgetMatch[2]).replace(/,/g, ''));
    }

    // Extract number of days
    const daysMatch = message.match(/(\d+)\s*(?:day|days)/i);
    if (daysMatch) {
      const days = parseInt(daysMatch[1]);
      const today = new Date();
      request.startDate = today.toISOString().split('T')[0];
      const endDate = new Date(today);
      endDate.setDate(endDate.getDate() + days - 1);
      request.endDate = endDate.toISOString().split('T')[0];
    }

    return request;
  };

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
      // Parse the message to extract trip details
      const parsedRequest = parseUserMessage(messageText);

      // If we have enough info, generate itinerary
      if (parsedRequest.destination && parsedRequest.budget) {
        const fullRequest: TripRequest = {
          freeText: messageText,
          destination: parsedRequest.destination,
          startDate: parsedRequest.startDate || new Date().toISOString().split('T')[0],
          endDate: parsedRequest.endDate || new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          travelers: parsedRequest.travelers || 1,
          dietary: parsedRequest.dietary || 'vegetarian',
          budget: parsedRequest.budget,
        };

        const itinerary = await aiService.generateItinerary(fullRequest);
        const extractedLocations = aiService.extractLocations(itinerary);

        // Add assistant message with itinerary
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `I've created a ${itinerary.days.length}-day itinerary for ${itinerary.tripRequest.destination}! Here's what I recommend:`,
          timestamp: new Date(),
          itinerary,
          locations: extractedLocations,
        };

        setMessages((prev) => [...prev, assistantMessage]);
        setLocations(extractedLocations);
      } else {
        // Ask for more information
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `I'd love to help you plan your trip! Could you provide a bit more detail? For example:\n\n• Where would you like to go?\n• What's your budget?\n• How many days?\n• Any dietary preferences?\n\nExample: "Plan a 5-day trip to Goa for ₹50,000. We are vegetarian."`,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error('Error generating itinerary:', error);

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error while creating your itinerary. Please try again.',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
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
