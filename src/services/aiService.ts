import type { TripRequest, Itinerary, DayItinerary, MapLocation } from '../types';

// Mock geocoding data for Indian cities
const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
    'goa': { lat: 15.2993, lng: 74.1240 },
    'bangalore': { lat: 12.9716, lng: 77.5946 },
    'bengaluru': { lat: 12.9716, lng: 77.5946 },
    'mumbai': { lat: 19.0760, lng: 72.8777 },
    'delhi': { lat: 28.7041, lng: 77.1025 },
    'jaipur': { lat: 26.9124, lng: 75.7873 },
    'kerala': { lat: 10.8505, lng: 76.2711 },
    'chennai': { lat: 13.0827, lng: 80.2707 },
    'kolkata': { lat: 22.5726, lng: 88.3639 },
    'hyderabad': { lat: 17.3850, lng: 78.4867 },
    'pune': { lat: 18.5204, lng: 73.8567 },
    'udaipur': { lat: 24.5854, lng: 73.7125 },
    'agra': { lat: 27.1767, lng: 78.0081 },
    'varanasi': { lat: 25.3176, lng: 82.9739 },
    'rishikesh': { lat: 30.0869, lng: 78.2676 },
    'manali': { lat: 32.2396, lng: 77.1887 },
    'shimla': { lat: 31.1048, lng: 77.1734 },
    'darjeeling': { lat: 27.0410, lng: 88.2663 },
    'ooty': { lat: 11.4102, lng: 76.6950 },
    'coorg': { lat: 12.3375, lng: 75.8069 },
};

/**
 * Generate itinerary using Gemini API
 */
export const aiService = {
    async generateItinerary(request: TripRequest): Promise<Itinerary> {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

        if (apiKey && apiKey !== 'YOUR_GEMINI_API_KEY') {
            try {
                return await this.callGeminiAPI(request, apiKey);
            } catch (error) {
                console.error('Gemini API error, falling back to mock:', error);
            }
        }

        return this.generateMockItinerary(request);
    },

    async callGeminiAPI(request: TripRequest, apiKey: string): Promise<Itinerary> {
        const prompt = this.buildPrompt(request);

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 2048,
                    }
                }),
            }
        );

        if (!response.ok) {
            throw new Error('Gemini API request failed');
        }

        const data = await response.json();
        const generatedText = data.candidates[0]?.content?.parts[0]?.text;

        if (!generatedText) {
            throw new Error('No response from Gemini');
        }

        return this.parseGeminiResponse(generatedText, request);
    },

    buildPrompt(request: TripRequest): string {
        return `You are a travel planner for Indian travelers. Generate a detailed day-by-day itinerary based on the following:

Destination: ${request.destination}
Duration: ${request.startDate} to ${request.endDate}
Number of travelers: ${request.travelers}
Dietary preference: ${request.dietary}
Total budget: ₹${request.budget}
Additional request: ${request.freeText}

Please provide:
1. Day-by-day activities with specific locations
2. Meal recommendations (respecting ${request.dietary} dietary preference)
3. Accommodation suggestions
4. Estimated costs for each day
5. Keep the total within ₹${request.budget}

Format the response as a structured itinerary with clear day divisions.`;
    },

    parseGeminiResponse(text: string, request: TripRequest): Itinerary {
        // For now, use mock data
        // In production, parse the AI response properly
        return this.generateMockItinerary(request);
    },

    generateMockItinerary(request: TripRequest): Itinerary {
        const startDate = new Date(request.startDate);
        const endDate = new Date(request.endDate);
        const dayCount = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        const budgetPerDay = Math.floor(request.budget / dayCount);

        // Get coordinates for the destination
        const destKey = request.destination.toLowerCase();
        const baseLocation = CITY_COORDINATES[destKey] || { lat: 20.5937, lng: 78.9629 };

        const days: DayItinerary[] = Array.from({ length: dayCount }, (_, i) => ({
            day: i + 1,
            title: `Day ${i + 1}: Exploring ${request.destination}`,
            activities: [
                'Morning: Visit popular local attractions',
                'Afternoon: Explore cultural sites and markets',
                'Evening: Leisure time and local experiences',
            ],
            meals: {
                breakfast: this.getMealSuggestion('breakfast', request.dietary),
                lunch: this.getMealSuggestion('lunch', request.dietary),
                dinner: this.getMealSuggestion('dinner', request.dietary),
            },
            accommodation: i === 0 ? `Budget hotel in ${request.destination}` : undefined,
            estimatedCost: budgetPerDay,
            mapLink: `https://www.google.com/maps/search/${encodeURIComponent(request.destination)}`,
            location: {
                lat: baseLocation.lat + (Math.random() - 0.5) * 0.1,
                lng: baseLocation.lng + (Math.random() - 0.5) * 0.1,
            },
        }));

        return {
            tripRequest: request,
            days,
            totalEstimatedCost: days.reduce((sum, day) => sum + day.estimatedCost, 0),
        };
    },

    getMealSuggestion(mealType: string, dietary: string): string {
        const suggestions: Record<string, Record<string, string>> = {
            breakfast: {
                vegetarian: 'Idli, Dosa, or Poha at a local restaurant',
                vegan: 'Fruit bowl and vegan breakfast options',
                jain: 'Jain-friendly breakfast without root vegetables',
                halal: 'Halal-certified breakfast',
                none: 'Local breakfast specialties',
            },
            lunch: {
                vegetarian: 'Vegetarian thali at a local restaurant',
                vegan: 'Vegan curry and rice',
                jain: 'Jain thali',
                halal: 'Halal-certified meal',
                none: 'Local cuisine',
            },
            dinner: {
                vegetarian: 'Vegetarian dinner with local specialties',
                vegan: 'Vegan dinner options',
                jain: 'Jain dinner',
                halal: 'Halal dinner',
                none: 'Local dinner specialties',
            },
        };

        return suggestions[mealType]?.[dietary] || 'Local meal options';
    },

    /**
     * Extract map locations from itinerary
     */
    extractLocations(itinerary: Itinerary): MapLocation[] {
        const locations: MapLocation[] = [];

        // Add main destination
        const destKey = itinerary.tripRequest.destination.toLowerCase();
        const destCoords = CITY_COORDINATES[destKey] || { lat: 20.5937, lng: 78.9629 };

        locations.push({
            id: 'destination',
            name: itinerary.tripRequest.destination,
            lat: destCoords.lat,
            lng: destCoords.lng,
            type: 'destination',
        });

        // Add locations from each day
        itinerary.days.forEach((day) => {
            if (day.location) {
                locations.push({
                    id: `day-${day.day}`,
                    name: day.title,
                    lat: day.location.lat,
                    lng: day.location.lng,
                    day: day.day,
                    type: 'activity',
                });
            }
        });

        return locations;
    },
};
