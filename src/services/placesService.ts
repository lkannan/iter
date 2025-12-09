/**
 * Google Places API Service using Google Maps JavaScript SDK
 * Fetches real tourist attractions with ratings, photos, coordinates
 */

/// <reference types="@types/google.maps" />

export interface PlaceDetails {
    placeId: string;
    name: string;
    address: string;
    coordinates: { lat: number; lng: number };
    rating?: number;
    userRatingsTotal?: number;
    priceLevel?: number; // 0-4: 0=Free, 1=Inexpensive, 2=Moderate, 3=Expensive, 4=Very Expensive
    photoUrl?: string;
    types?: string[];
    website?: string;
    phoneNumber?: string;
}

// Declare google global type
declare global {
    interface Window {
        google: typeof google;
    }
}

export const placesService = {
    /**
     * Search for tourist attractions in a city
     * Uses Google Places API via JavaScript SDK (no CORS issues!)
     */
    async searchTouristAttractions(city: string, limit: number = 10): Promise<PlaceDetails[]> {
        // Check if Google Maps SDK is loaded
        if (typeof window.google === 'undefined' || !window.google.maps) {
            console.error('Google Maps JavaScript SDK not loaded');
            return [];
        }

        return new Promise((resolve) => {
            try {
                // Create a temporary div for PlacesService (required by Google)
                const tempDiv = document.createElement('div');
                const service = new window.google.maps.places.PlacesService(tempDiv);

                // Search for tourist attractions
                const request: google.maps.places.TextSearchRequest = {
                    query: `tourist attractions in ${city}`,
                    type: 'tourist_attraction',
                };

                service.textSearch(request, (results, status) => {
                    if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
                        const places: PlaceDetails[] = results.slice(0, limit).map(place => {
                            // Get photo URL if available
                            let photoUrl: string | undefined;
                            if (place.photos && place.photos.length > 0) {
                                photoUrl = place.photos[0].getUrl({ maxWidth: 400 });
                            }

                            return {
                                placeId: place.place_id || '',
                                name: place.name || '',
                                address: place.formatted_address || '',
                                coordinates: {
                                    lat: place.geometry?.location?.lat() || 0,
                                    lng: place.geometry?.location?.lng() || 0,
                                },
                                rating: place.rating,
                                userRatingsTotal: place.user_ratings_total,
                                priceLevel: place.price_level,
                                photoUrl,
                                types: place.types,
                            };
                        });

                        resolve(places);
                    } else {
                        console.error('Places search failed:', status);
                        resolve([]);
                    }
                });
            } catch (error) {
                console.error('Error searching for places:', error);
                resolve([]);
            }
        });
    },

    /**
     * Get detailed info about a specific place by ID
     */
    async getPlaceDetails(placeId: string): Promise<PlaceDetails | null> {
        if (typeof window.google === 'undefined' || !window.google.maps) {
            console.error('Google Maps JavaScript SDK not loaded');
            return null;
        }

        return new Promise((resolve) => {
            try {
                const tempDiv = document.createElement('div');
                const service = new window.google.maps.places.PlacesService(tempDiv);

                const request: google.maps.places.PlaceDetailsRequest = {
                    placeId: placeId,
                    fields: ['name', 'formatted_address', 'geometry', 'rating', 'user_ratings_total',
                             'price_level', 'photos', 'types', 'website', 'formatted_phone_number']
                };

                service.getDetails(request, (place, status) => {
                    if (status === window.google.maps.places.PlacesServiceStatus.OK && place) {
                        let photoUrl: string | undefined;
                        if (place.photos && place.photos.length > 0) {
                            photoUrl = place.photos[0].getUrl({ maxWidth: 400 });
                        }

                        resolve({
                            placeId: place.place_id || placeId,
                            name: place.name || '',
                            address: place.formatted_address || '',
                            coordinates: {
                                lat: place.geometry?.location?.lat() || 0,
                                lng: place.geometry?.location?.lng() || 0,
                            },
                            rating: place.rating,
                            userRatingsTotal: place.user_ratings_total,
                            priceLevel: place.price_level,
                            photoUrl,
                            types: place.types,
                            website: place.website,
                            phoneNumber: place.formatted_phone_number,
                        });
                    } else {
                        console.error('Place details failed:', status);
                        resolve(null);
                    }
                });
            } catch (error) {
                console.error('Error getting place details:', error);
                resolve(null);
            }
        });
    },

    /**
     * Get cost indicator based on price level
     */
    getCostIndicator(priceLevel?: number): string {
        if (priceLevel === undefined || priceLevel === null) return '💰';

        switch (priceLevel) {
            case 0: return '🆓'; // Free
            case 1: return '💰'; // Inexpensive
            case 2: return '💰💰'; // Moderate
            case 3: return '💰💰💰'; // Expensive
            case 4: return '💰💰💰💰'; // Very Expensive
            default: return '💰';
        }
    },

    /**
     * Get estimated cost in INR based on price level
     */
    getEstimatedCost(priceLevel?: number, category: string = 'activity', travelers: number = 1): number {
        const baseCosts: Record<number, Record<string, number>> = {
            0: { activity: 0, meal: 200, accommodation: 800 },
            1: { activity: 200, meal: 400, accommodation: 1500 },
            2: { activity: 500, meal: 800, accommodation: 3000 },
            3: { activity: 1000, meal: 1500, accommodation: 5000 },
            4: { activity: 2000, meal: 3000, accommodation: 8000 },
        };

        const level = priceLevel ?? 1;
        const costPerPerson = baseCosts[level]?.[category] ?? 500;
        return Math.round(costPerPerson * travelers);
    },

    /**
     * Check if Google Maps SDK is loaded
     */
    isSDKLoaded(): boolean {
        return typeof window.google !== 'undefined' && !!window.google.maps;
    },
};
