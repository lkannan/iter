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

export interface ActivityDetail {
    text: string;
    placeName?: string;
    priceLevel?: number;
    estimatedCost?: number;
}

export interface DayItinerary {
    day: number;
    title: string;
    activities: string[];
    activityDetails?: ActivityDetail[]; // Enhanced activities with cost info
    meals: {
        breakfast?: string;
        lunch?: string;
        dinner?: string;
    };
    accommodation?: string;
    estimatedCost: number;
    costBreakdown?: {
        accommodation?: number;
        meals?: number;
        activities?: number;
        transport?: number;
    };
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

export interface QuickReply {
    id: string;
    label: string;
    value: string;
}

export interface TripDetailsCard {
    destination?: string;
    when?: string;
    budget?: string;
    dietary?: string;
    interests?: string;
    travelers?: number;
}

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
    quickReplies?: QuickReply[];
    tripDetailsCard?: TripDetailsCard;
}

export interface PlaceData {
    placeId?: string;
    rating?: number;
    userRatingsTotal?: number;
    priceLevel?: number;
    photoUrl?: string;
    address?: string;
    website?: string;
}

export interface MapLocation {
    id: string;
    name: string;
    lat: number;
    lng: number;
    day?: number;
    type: 'destination' | 'activity' | 'accommodation' | 'restaurant';
    placeData?: PlaceData;
}
