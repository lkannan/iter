import { GoogleGenAI } from "@google/genai";
import type { TripRequest, Itinerary, DayItinerary, MapLocation, ChatMessage, QuickReply, TripDetailsCard } from '../types';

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
    'rajasthan': { lat: 26.9124, lng: 75.7873 },
    'japur': { lat: 26.9124, lng: 75.7873 },
    'jaisalmer': { lat: 26.9157, lng: 70.9083 },
    'jodhpur': { lat: 26.2389, lng: 73.0243 },
    'ladakh': { lat: 34.1526, lng: 77.5771 },
    'leh': { lat: 34.1526, lng: 77.5771 },
    'andaman': { lat: 11.6234, lng: 92.7265 },
    'kashmir': { lat: 34.0837, lng: 74.7973 },
    'sikkim': { lat: 27.5330, lng: 88.5122 },
};

/**
 * AI Service using conversational Gemini API
 */
export const aiService = {
    /**
     * Send a conversational message to Gemini and get response
     * This allows natural conversation without rigid structure
     */
    async chatWithAI(conversationHistory: ChatMessage[]): Promise<{
        text: string;
        itinerary?: Itinerary;
        quickReplies?: QuickReply[];
        tripDetailsCard?: TripDetailsCard;
    }> {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

        if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY') {
            return {
                text: "I'm currently in demo mode. To use AI-powered trip planning, please add your Gemini API key to the .env file.",
            };
        }

        try {
            const response = await this.callConversationalGemini(conversationHistory, apiKey);

            // Extract trip details from conversation
            const tripDetails = this.extractTripDetails(conversationHistory);

            // Determine if we should show the trip details card
            const shouldShowCard = !response.itinerary && tripDetails.destination;

            return {
                ...response,
                tripDetailsCard: shouldShowCard ? tripDetails : undefined,
            };
        } catch (error) {
            console.error('Gemini API error:', error);
            return {
                text: "I'm having trouble connecting to my AI brain right now. Let me try to help you anyway! Could you tell me more about your trip - where you'd like to go, your budget, and how many days you're thinking?",
            };
        }
    },

    /**
     * Extract trip details from conversation history
     */
    extractTripDetails(conversationHistory: ChatMessage[]): TripDetailsCard {
        const allText = conversationHistory
            .filter(msg => msg.role === 'user')
            .map(msg => msg.content)
            .join(' ');

        const details: TripDetailsCard = {
            when: 'Flexible dates',
            budget: 'Flexible budget',
            dietary: 'No preference',
            interests: 'Must-see places',
            travelers: 1,
        };

        // Extract destination
        const destMatch = allText.match(/(?:to|in|visit|trip to|go to)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i);
        if (destMatch) {
            details.destination = destMatch[1];
        }

        // Extract days/duration
        const daysMatch = allText.match(/(\d+)\s*(?:day|days)/i);
        if (daysMatch) {
            details.when = `${daysMatch[1]} days`;
        } else if (allText.match(/weekend/i)) {
            details.when = '2-3 days (weekend)';
        } else if (allText.match(/week/i)) {
            details.when = '7 days';
        }

        // Extract budget
        const budgetMatch = allText.match(/₹\s*([0-9,]+)|([0-9,]+)\s*(?:rupees|inr|thousand|k)/i);
        if (budgetMatch) {
            const amount = parseInt((budgetMatch[1] || budgetMatch[2]).replace(/,/g, ''));
            details.budget = `₹${amount.toLocaleString('en-IN')}`;
        }

        // Extract travelers
        const travelersMatch = allText.match(/(\d+)\s*(?:people|person|travelers|travellers|pax)/i);
        if (travelersMatch) {
            details.travelers = parseInt(travelersMatch[1]);
        }

        // Extract dietary preferences
        if (allText.match(/vegetarian/i)) details.dietary = 'Vegetarian';
        else if (allText.match(/vegan/i)) details.dietary = 'Vegan';
        else if (allText.match(/jain/i)) details.dietary = 'Jain';
        else if (allText.match(/halal/i)) details.dietary = 'Halal';
        else if (allText.match(/non[- ]?veg/i)) details.dietary = 'Non-vegetarian';

        // Extract interests
        if (allText.match(/beach|beaches/i)) details.interests = 'Beaches & relaxation';
        else if (allText.match(/heritage|historical|history|fort|palace/i)) details.interests = 'Heritage & history';
        else if (allText.match(/food|cuisine|culinary/i)) details.interests = 'Food & cuisine';
        else if (allText.match(/adventure|trek|hiking|rafting/i)) details.interests = 'Adventure activities';
        else if (allText.match(/shopping|market/i)) details.interests = 'Shopping & markets';
        else if (allText.match(/spiritual|temple|religious/i)) details.interests = 'Spiritual experiences';

        return details;
    },

    async callConversationalGemini(conversationHistory: ChatMessage[], apiKey: string): Promise<{ text: string; itinerary?: Itinerary }> {
        const ai = new GoogleGenAI({ apiKey });

        // Build conversation context for Gemini
        const systemPrompt = `You are a friendly Indian travel planning assistant. Keep responses SHORT and conversational (2-3 sentences max unless generating itinerary).

Key traits:
- Enthusiastic about travel
- DON'T ask follow-up questions if you detect a destination in the user's message - just say "Great choice! Let me gather some details..." and the UI will show a form
- Make intelligent assumptions (e.g., "weekend" = 2-3 days, no budget mentioned = flexible)
- Use SPECIFIC, REAL places with exact names (e.g., "City Palace Jaipur", "Hawa Mahal", "Amber Fort")
- Provide REALISTIC cost estimates for India

IMPORTANT: When you have enough info to create an itinerary, respond with a JSON object in <ITINERARY>...</ITINERARY> tags.

Cost Guidelines (per person):
- Budget hotels: ₹1,000-2,500/night
- Mid-range hotels: ₹3,000-6,000/night
- Meals: ₹200-500 (budget), ₹500-1,000 (mid-range)
- Activities: ₹100-500 (temples/forts), ₹500-2,000 (experiences)
- Transport: ₹500-1,500/day

Example with DETAILED COSTS:
"Perfect! I've created a wonderful 3-day Jaipur itinerary for you! 🏰

<ITINERARY>
{
  "destination": "Jaipur",
  "startDate": "2025-12-15",
  "endDate": "2025-12-17",
  "travelers": 2,
  "dietary": "vegetarian",
  "budget": 30000,
  "days": [
    {
      "day": 1,
      "title": "Day 1: Arrival and Pink City Exploration",
      "activities": [
        "Morning: Visit City Palace Jaipur (entry ₹400/person) and Jantar Mantar (entry ₹200/person)",
        "Afternoon: Explore Hawa Mahal (entry ₹200/person), photo stop",
        "Evening: Shop at Johari Bazaar, dinner at Spice Court restaurant"
      ],
      "breakfast": "Hotel breakfast included",
      "lunch": "Dal Baati Churma at Laxmi Mishtan Bhandar - ₹400/person",
      "dinner": "Rajasthani thali at Spice Court - ₹600/person",
      "accommodation": "Hotel Pearl Palace (heritage hotel) - ₹3,500/night for 2",
      "estimatedCost": 7000,
      "costBreakdown": {
        "accommodation": 3500,
        "meals": 2000,
        "activities": 1200,
        "transport": 300
      }
    }
  ],
  "totalEstimatedCost": 21000
}
</ITINERARY>"`;

        // Convert chat history to Gemini format
        const contents = [
            { role: 'user' as const, parts: [{ text: systemPrompt }] },
            { role: 'model' as const, parts: [{ text: 'I understand. I will be a helpful, conversational travel assistant and provide structured itineraries when I have enough information.' }] },
        ];

        // Add conversation history
        for (const msg of conversationHistory) {
            if (msg.role === 'user') {
                contents.push({
                    role: 'user' as const,
                    parts: [{ text: msg.content }]
                });
            } else if (msg.role === 'assistant') {
                contents.push({
                    role: 'model' as const,
                    parts: [{ text: msg.content }]
                });
            }
        }

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents,
            config: {
                temperature: 0.8,
            }
        });

        const text = response.text;

        if (!text) {
            throw new Error("No response from Gemini");
        }

        // Check if response contains an itinerary
        const itineraryMatch = text.match(/<ITINERARY>([\s\S]*?)<\/ITINERARY>/);

        if (itineraryMatch) {
            try {
                const itineraryJson = JSON.parse(itineraryMatch[1].trim());
                const itinerary = this.parseItineraryFromJSON(itineraryJson);

                // Remove the JSON from the text response
                const cleanText = text.replace(/<ITINERARY>[\s\S]*?<\/ITINERARY>/, '').trim();

                return {
                    text: cleanText || "I've created your itinerary!",
                    itinerary
                };
            } catch (parseError) {
                console.error("Failed to parse itinerary JSON:", parseError);
                // Return just the text if parsing fails
                return { text: text.replace(/<ITINERARY>[\s\S]*?<\/ITINERARY>/, '').trim() };
            }
        }

        return { text };
    },

    parseItineraryFromJSON(json: any): Itinerary {
        const tripRequest: TripRequest = {
            freeText: json.freeText || '',
            destination: json.destination,
            startDate: json.startDate,
            endDate: json.endDate,
            travelers: json.travelers || 1,
            dietary: json.dietary || 'vegetarian',
            budget: json.budget,
        };

        const days: DayItinerary[] = json.days.map((day: any) => ({
            day: day.day,
            title: day.title,
            activities: day.activities || [],
            meals: {
                breakfast: day.breakfast || day.meals?.breakfast,
                lunch: day.lunch || day.meals?.lunch,
                dinner: day.dinner || day.meals?.dinner,
            },
            accommodation: day.accommodation,
            estimatedCost: day.estimatedCost || day.estimated_cost || 0,
            costBreakdown: day.costBreakdown,
            mapLink: `https://www.google.com/maps/search/${encodeURIComponent(json.destination)}`,
            location: this.getLocationForDay(json.destination, day.day),
        }));

        return {
            tripRequest,
            days,
            totalEstimatedCost: json.totalEstimatedCost || json.total_estimated_cost || days.reduce((sum, day) => sum + day.estimatedCost, 0),
        };
    },

    // Legacy method kept for backwards compatibility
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
        // Initialize the new unified GenAI client
        const ai = new GoogleGenAI({ apiKey });

        const prompt = this.buildPrompt(request);

        try {
            // Call the model using the new API structure
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",  // Using latest 2.5 Flash model
                contents: prompt,
                config: {
                    temperature: 0.7,
                    responseMimeType: "application/json",
                }
            });

            // The new SDK returns text as a getter property
            const text = response.text;

            if (!text) {
                console.error("No text in Gemini response");
                return this.generateMockItinerary(request);
            }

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
            throw new Error(`Failed to generate itinerary: ${error.message || error}`);
        }
    },

    buildPrompt(request: TripRequest): string {
        const startDate = new Date(request.startDate);
        const endDate = new Date(request.endDate);
        const dayCount = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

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
7. Use REAL tourist attractions, beaches, temples, markets - not generic placeholders

Return ONLY a valid JSON object with no additional text or markdown.

Expected JSON format:
{
  "days": [
    {
      "day": 1,
      "title": "Day 1: Arrival and Beach Exploration",
      "activities": [
        "Morning: Arrival at Goa Airport, check-in at hotel",
        "Afternoon: Visit Calangute Beach, try water sports",
        "Evening: Sunset at Baga Beach, dinner at Brittos"
      ],
      "breakfast": "South Indian breakfast at hotel",
      "lunch": "Seafood at Martin's Corner, Betalbatim",
      "dinner": "Goan thali at Ritz Classic, Panjim",
      "accommodation": "Taj Holiday Village, Candolim - ₹5000/night",
      "estimatedCost": 8000
    }
  ],
  "totalEstimatedCost": 48000
}`;
    },

    getLocationForDay(destination: string, _dayNumber: number): { lat: number; lng: number } {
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
        const destKey = itinerary.tripRequest.destination.toLowerCase();
        const baseCoords = CITY_COORDINATES[destKey] || { lat: 20.5937, lng: 78.9629 };

        // Extract place names from activities
        itinerary.days.forEach((day) => {
            day.activities.forEach((activity, idx) => {
                // Try to extract place names from activity text
                // Look for patterns like "Visit City Palace", "Explore Hawa Mahal", "at Laxmi Mishtan Bhandar"
                const placePatterns = [
                    // Match "Visit/Explore [Place Name]"
                    /(?:visit|explore|see|tour|experience|check out|discover)\s+(?:the\s+)?([A-Z][A-Za-z\s&'-]{3,40}?)(?:\s+\(|,|\sand\s|\.|$)/gi,
                    // Match "at [Restaurant/Place Name]"
                    /(?:at|dine at|lunch at|dinner at|breakfast at)\s+(?:the\s+)?([A-Z][A-Za-z\s&'-]{3,40}?)(?:\s+[-–]|,|\.|$)/gi,
                    // Match "[Place Name] Temple/Fort/Palace/etc"
                    /([A-Z][A-Za-z\s&'-]{3,40}?)\s+(?:temple|fort|palace|mahal|museum|beach|church|cathedral|mosque|market|bazaar|restaurant|cafe|hotel)/gi,
                ];

                // List of words that should NOT be place names
                const excludeWords = [
                    'morning', 'afternoon', 'evening', 'night', 'early', 'late',
                    'breakfast', 'lunch', 'dinner', 'meal', 'snack',
                    'day', 'today', 'tonight', 'hour', 'time',
                    'arrival', 'departure', 'transfer', 'check', 'rest',
                    'enjoy', 'relax', 'explore', 'visit', 'return'
                ];

                let placeName: string | null = null;
                for (const pattern of placePatterns) {
                    const matches = activity.matchAll(pattern);
                    for (const match of matches) {
                        if (match[1]) {
                            const candidate = match[1].trim();
                            // Clean up common prefixes/suffixes
                            let cleaned = candidate.replace(/^(the|a|an)\s+/i, '').trim();

                            // Check if it's not an excluded word
                            const isExcluded = excludeWords.some(word =>
                                cleaned.toLowerCase() === word ||
                                cleaned.toLowerCase().startsWith(word + ' ')
                            );

                            // Check minimum length and that it has at least one capital letter (proper noun)
                            if (!isExcluded && cleaned.length >= 4 && /[A-Z]/.test(cleaned)) {
                                placeName = cleaned;
                                break;
                            }
                        }
                    }
                    if (placeName) break;
                }

                // Only add if we found a valid place name
                if (placeName) {
                    // Add small random offset to spread markers slightly
                    const offsetLat = (Math.random() - 0.5) * 0.02;
                    const offsetLng = (Math.random() - 0.5) * 0.02;

                    locations.push({
                        id: `day-${day.day}-activity-${idx}`,
                        name: placeName,
                        lat: baseCoords.lat + offsetLat,
                        lng: baseCoords.lng + offsetLng,
                        day: day.day,
                        type: 'activity',
                    });
                }
            });

            // Add accommodation if specified
            if (day.accommodation) {
                const accomMatch = day.accommodation.match(/([A-Z][A-Za-z\s&'-]+?)(?:\s+[-–]|,|\(|$)/);
                if (accomMatch) {
                    const offsetLat = (Math.random() - 0.5) * 0.02;
                    const offsetLng = (Math.random() - 0.5) * 0.02;

                    locations.push({
                        id: `day-${day.day}-accommodation`,
                        name: accomMatch[1].trim(),
                        lat: baseCoords.lat + offsetLat,
                        lng: baseCoords.lng + offsetLng,
                        day: day.day,
                        type: 'accommodation',
                    });
                }
            }

            // Add restaurant locations from meals
            const meals = [day.meals.breakfast, day.meals.lunch, day.meals.dinner];
            meals.forEach((meal, mealIdx) => {
                if (meal) {
                    const restaurantMatch = meal.match(/at\s+([A-Z][A-Za-z\s&'-]+?)(?:\s+[-–]|,|\.|$)/i);
                    if (restaurantMatch) {
                        const offsetLat = (Math.random() - 0.5) * 0.02;
                        const offsetLng = (Math.random() - 0.5) * 0.02;

                        locations.push({
                            id: `day-${day.day}-meal-${mealIdx}`,
                            name: restaurantMatch[1].trim(),
                            lat: baseCoords.lat + offsetLat,
                            lng: baseCoords.lng + offsetLng,
                            day: day.day,
                            type: 'restaurant',
                        });
                    }
                }
            });
        });

        return locations;
    },
};
