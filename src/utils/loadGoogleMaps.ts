/**
 * Dynamically load Google Maps JavaScript SDK
 * This avoids CORS issues and works on localhost
 */

let loadPromise: Promise<void> | null = null;

export function loadGoogleMapsSDK(): Promise<void> {
    // Return existing promise if already loading/loaded
    if (loadPromise) {
        return loadPromise;
    }

    // Check if already loaded
    if (typeof window.google !== 'undefined' && window.google.maps) {
        return Promise.resolve();
    }

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

    if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY') {
        console.warn('Google Maps API key not configured');
        return Promise.reject(new Error('Google Maps API key not configured'));
    }

    loadPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
        script.async = true;
        script.defer = true;

        script.onload = () => {
            console.log('Google Maps SDK loaded successfully');
            resolve();
        };

        script.onerror = () => {
            console.error('Failed to load Google Maps SDK');
            loadPromise = null; // Reset so we can try again
            reject(new Error('Failed to load Google Maps SDK'));
        };

        document.head.appendChild(script);
    });

    return loadPromise;
}
