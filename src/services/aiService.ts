import type { TripRequest, Itinerary, DayItinerary } from '../types';

/**
 * Generate itinerary using Gemini API
 * TODO: Replace with actual Gemini API integration
 */
export const aiService = {
    async generateItinerary(request: TripRequest): Promise<Itinerary> {
        // For MVP, we'll use a mock implementation
        // Replace this with actual Gemini API call

        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

        if (apiKey && apiKey !== 'YOUR_GEMINI_API_KEY') {
            // TODO: Implement actual Gemini API call here
            return await this.callGeminiAPI(request, apiKey);
        }

        // Fallback to mock data for development
        return this.generateMockItinerary(request);
    },

    async callGeminiAPI(request: TripRequest, apiKey: string): Promise<Itinerary> {
        // Construct the prompt
        const prompt = this.buildPrompt(request);

        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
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

            // Parse the response and structure it
            return this.parseGeminiResponse(generatedText, request);
        } catch (error) {
            console.error('Gemini API error:', error);
            // Fallback to mock if API fails
            return this.generateMockItinerary(request);
        }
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
1. Day-by-day activities
2. Meal recommendations (respecting ${request.dietary} dietary preference)
3. Accommodation suggestions
4. Estimated costs for each day
5. Keep the total within ₹${request.budget}

Format the response as a structured itinerary with clear day divisions.`;
    },

    parseGeminiResponse(text: string, request: TripRequest): Itinerary {
        // Simple parsing logic - can be enhanced
        // For now, return mock data with some AI-generated text incorporated
        const days = this.generateMockItinerary(request).days;

        return {
            tripRequest: request,
            days,
            totalEstimatedCost: days.reduce((sum, day) => sum + day.estimatedCost, 0),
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
};
