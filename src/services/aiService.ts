import { GoogleGenerativeAI } from "@google/generative-ai";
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
 * AI Service using Google Generative AI SDK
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
        const genAI = new GoogleGenerativeAI(apiKey);

        // Use gemini-1.5-flash which supports JSON mode
        // If this fails, we'll try gemini-pro as fallback
        let model;
        let useJsonMode = true;

        try {
            model = genAI.getGenerativeModel({
                model: "gemini-2.0-flash", // Using 2.0 which is available
                generationConfig: {
                    temperature: 0.7,
                    responseMimeType: "application/json",
                }
            });
        } catch {
            // Fallback to gemini-2.0-flash-lite without JSON mode
            console.log("Falling back to gemini-2.0-flash-lite without JSON mode");
            model = genAI.getGenerativeModel({
                model: "gemini-2.0-flash-lite",
                generationConfig: {
                    temperature: 0.7,
                }
            });
            useJsonMode = false;
        }

        const prompt = this.buildPrompt(request, useJsonMode);

        try {
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            console.log("Gemini API Response:", text);

            // Parse the JSON response
            let aiData;
            try {
                // Try to extract JSON from the response
                const jsonMatch = text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    aiData = JSON.parse(jsonMatch[0]);
                } else {
                    throw new Error("No JSON found in response");
                }
            } catch (parseError) {
                console.error("Failed to parse Gemini response as JSON:", parseError);
                console.log("Raw response:", text);
                // Fall back to mock if parsing fails
                return this.generateMockItinerary(request);
            }

            // Transform AI response to our Itinerary format
            const itinerary: Itinerary = {
                tripRequest: request,
                days: aiData.days.map((day: any) => ({
                    day: day.day,
                    title: day.title || `Day ${day.day}: Exploring ${request.destination}`,
                    activities: day.activities || [],
                    meals: {
                        breakfast: day.breakfast || day.meals?.breakfast,
                        lunch: day.lunch || day.meals?.lunch,
                        dinner: day.dinner || day.meals?.dinner,
                    },
                    accommodation: day.accommodation,
                    estimatedCost: day.estimatedCost || day.estimated_cost || 0,
                    mapLink: `https://www.google.com/maps/search/${encodeURIComponent(request.destination)}`,
                    location: this.getLocationForDay(request.destination, day.day),
                })),
                totalEstimatedCost: aiData.totalEstimatedCost || aiData.total_estimated_cost || 0,
            };

            return itinerary;
        } catch (error: any) {
            console.error("Gemini API Error:", error);

            // If we get a 404 with gemini-1.5-flash, try gemini-pro
            if (error.message?.includes('404') && model.model?.includes('1.5')) {
                console.log("Retrying with gemini-pro...");
                const proModel = genAI.getGenerativeModel({
                    model: "gemini-pro",
                    generationConfig: {
                        temperature: 0.7,
                    }
                });

                const proPrompt = this.buildPrompt(request, false);
                const result = await proModel.generateContent(proPrompt);
                const response = await result.response;
                const text = response.text();

                console.log("Gemini Pro Response:", text);

                // Try to extract JSON
                const jsonMatch = text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    const aiData = JSON.parse(jsonMatch[0]);
                    return {
                        tripRequest: request,
                        days: aiData.days.map((day: any) => ({
                            day: day.day,
                            title: day.title || `Day ${day.day}: Exploring ${request.destination}`,
                            activities: day.activities || [],
                            meals: {
                                breakfast: day.breakfast || day.meals?.breakfast,
                                lunch: day.lunch || day.meals?.lunch,
                                dinner: day.dinner || day.meals?.dinner,
                            },
                            accommodation: day.accommodation,
                            estimatedCost: day.estimatedCost || day.estimated_cost || 0,
                            mapLink: `https://www.google.com/maps/search/${encodeURIComponent(request.destination)}`,
                            location: this.getLocationForDay(request.destination, day.day),
                        })),
                        totalEstimatedCost: aiData.totalEstimatedCost || aiData.total_estimated_cost || 0,
                    };
                }
            }

            throw new Error(`Failed to generate itinerary: ${error}`);
        }
    },

    buildPrompt(request: TripRequest, jsonMode: boolean = true): string {
        const startDate = new Date(request.startDate);
        const endDate = new Date(request.endDate);
        const dayCount = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        const jsonInstruction = jsonMode
            ? `Return ONLY a valid JSON object with no additional text or markdown.`
            : `Return your response as a JSON object wrapped in \`\`\`json code blocks.`;

        return `You are an expert travel planner for Indian travelers. Generate a detailed ${dayCount}-day itinerary for ${request.destination}.

**Trip Details:**
- Destination: ${request.destination}
- Duration: ${request.startDate} to ${request.endDate} (${dayCount} days)
- Number of travelers: ${request.travelers}
- Dietary preference: ${request.dietary}
- Total budget: ₹${request.budget}
- Additional request: ${request.freeText || "None"}

**Requirements:**
1. Create exactly ${dayCount} days of activities with SPECIFIC places to visit in ${request.destination}
2. Suggest REAL restaurants and hotels by name in ${request.destination}
3. All meal recommendations MUST respect ${request.dietary} dietary preference
4. Distribute the budget across ${dayCount} days (approximately ₹${Math.floor(request.budget / dayCount)} per day)
5. Ensure total cost is within ₹${request.budget}
6. Include morning, afternoon, and evening activities for each day
7. Use REAL tourist attractions, not generic placeholders

${jsonInstruction}

Expected JSON format:
{
  "days": [
    {
      "day": 1,
      "title": "Day 1: Arrival and Beach Exploration",
      "activities": [
        "Morning: Arrival and check-in at hotel",
        "Afternoon: Visit Baga Beach and enjoy water sports",
        "Evening: Sunset at Anjuna Beach followed by dinner at Curlies"
      ],
      "breakfast": "South Indian breakfast at hotel",
      "lunch": "Seafood at Martin's Corner, Betalbatim",
      "dinner": "Goan thali at Ritz Classic",
      "accommodation": "Taj Holiday Village, Candolim",
      "estimatedCost": 8000
    }
  ],
  "totalEstimatedCost": 48000
}`;
    },

    getLocationForDay(destination: string, dayNumber: number): { lat: number; lng: number } {
        const destKey = destination.toLowerCase();
        const baseLocation = CITY_COORDINATES[destKey] || { lat: 20.5937, lng: 78.9629 };

        // Add small random offset for each day to spread markers
        return {
            lat: baseLocation.lat + (Math.random() - 0.5) * 0.1,
            lng: baseLocation.lng + (Math.random() - 0.5) * 0.1,
        };
    },

    generateMockItinerary(request: TripRequest): Itinerary {
        const startDate = new Date(request.startDate);
        const endDate = new Date(request.endDate);
        const dayCount = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        const budgetPerDay = Math.floor(request.budget / dayCount);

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
            location: this.getLocationForDay(request.destination, i + 1),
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
