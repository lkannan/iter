export type DietaryPreference = 'none' | 'vegetarian' | 'jain' | 'vegan' | 'halal';

export interface TripRequest {
    freeText: string;
    destination: string;
    startDate: string;
    endDate: string;
    travelers: number;
    dietary: DietaryPreference;
    budget: number;
}

export interface DayItinerary {
    day: number;
    title: string;
    activities: string[];
    meals: {
        breakfast?: string;
        lunch?: string;
        dinner?: string;
    };
    accommodation?: string;
    estimatedCost: number;
    mapLink: string;
    location?: {
        lat: number;
        lng: number;
    };
}

export interface Itinerary {
    id?: string;
    tripRequest: TripRequest;
    days: DayItinerary[];
    totalEstimatedCost: number;
    createdAt?: Date;
    updatedAt?: Date;
}

// New types for chat interface
export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
    id: string;
    role: MessageRole;
    content: string;
    timestamp: Date;
    itinerary?: Itinerary;
    locations?: Array<{
        name: string;
        lat: number;
        lng: number;
        day?: number;
    }>;
}

export interface MapLocation {
    id: string;
    name: string;
    lat: number;
    lng: number;
    day?: number;
    type: 'destination' | 'activity' | 'accommodation' | 'restaurant';
}
