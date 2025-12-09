import { useState } from 'react';
import { InputPanel } from './components/InputPanel';
import { OutputPanel } from './components/OutputPanel';
import type { TripRequest, Itinerary } from './types';
import { aiService } from './services/aiService';
import { itineraryService } from './services/itineraryService';
import { pdfService } from './services/pdfService';
import './App.css';

function App() {
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async (request: TripRequest) => {
    setIsLoading(true);
    try {
      const generatedItinerary = await aiService.generateItinerary(request);
      setItinerary(generatedItinerary);
    } catch (error) {
      console.error('Error generating itinerary:', error);
      alert('Failed to generate itinerary. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!itinerary) return;

    try {
      const id = await itineraryService.saveItinerary(itinerary);
      alert(`Trip saved successfully! ID: ${id}\n\nYou can use this ID to reload your trip later.`);
    } catch (error) {
      console.error('Error saving itinerary:', error);
      alert('Failed to save trip. Please check your Firebase configuration.');
    }
  };

  const handleDownloadPDF = async () => {
    if (!itinerary) return;

    try {
      await pdfService.downloadItineraryPDF(itinerary, 'itinerary-content');
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF. Please try again.');
    }
  };

  return (
    <div className="app">
      <div className="app-container">
        <div className="panel-wrapper">
          <InputPanel onGenerate={handleGenerate} isLoading={isLoading} />
        </div>
        <div className="panel-wrapper">
          <OutputPanel
            itinerary={itinerary}
            isLoading={isLoading}
            onSave={handleSave}
            onDownloadPDF={handleDownloadPDF}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
