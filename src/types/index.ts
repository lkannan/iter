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
}

export interface Itinerary {
    id?: string;
    tripRequest: TripRequest;
    days: DayItinerary[];
    totalEstimatedCost: number;
    createdAt?: Date;
    updatedAt?: Date;
}
