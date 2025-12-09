import React, { useState, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import type { MapLocation } from '../types';
import './MapPanel.css';

interface MapPanelProps {
    locations: MapLocation[];
    center?: { lat: number; lng: number };
}

const DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 }; // Center of India

export const MapPanel: React.FC<MapPanelProps> = ({ locations, center }) => {
    const [mapCenter, setMapCenter] = useState(center || DEFAULT_CENTER);
    const [zoom, setZoom] = useState(5);
    const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(null);
    const [selectedDay, setSelectedDay] = useState<number | null>(null);

    useEffect(() => {
        if (locations.length > 0) {
            // Calculate center from all locations
            const avgLat = locations.reduce((sum, loc) => sum + loc.lat, 0) / locations.length;
            const avgLng = locations.reduce((sum, loc) => sum + loc.lng, 0) / locations.length;
            setMapCenter({ lat: avgLat, lng: avgLng });

            // Calculate proper zoom level based on distance between points
            if (locations.length === 1) {
                setZoom(14); // Close zoom for single location
            } else {
                // Calculate bounding box
                const lats = locations.map(loc => loc.lat);
                const lngs = locations.map(loc => loc.lng);
                const latRange = Math.max(...lats) - Math.min(...lats);
                const lngRange = Math.max(...lngs) - Math.min(...lngs);
                const maxRange = Math.max(latRange, lngRange);

                // Calculate zoom level based on range
                // Smaller range = higher zoom (more zoomed in)
                if (maxRange < 0.01) setZoom(15);      // Very close points
                else if (maxRange < 0.05) setZoom(13); // Close points
                else if (maxRange < 0.1) setZoom(12);  // Medium distance
                else if (maxRange < 0.3) setZoom(11);  // Wider area
                else setZoom(10);                       // Large area
            }
        }
    }, [locations]);

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

    if (!apiKey) {
        return (
            <div className="map-panel">
                <div className="map-placeholder">
                    <div className="placeholder-content">
                        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        <h3>Map View</h3>
                        <p>Add your Google Maps API key to <code>.env</code> to see the interactive map</p>
                        <div className="locations-list">
                            {locations.length > 0 && (
                                <>
                                    <h4>Locations in your itinerary:</h4>
                                    <ul>
                                        {locations.map((loc) => (
                                            <li key={loc.id}>
                                                📍 {loc.name} {loc.day && `(Day ${loc.day})`}
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const getMarkerColor = (type: MapLocation['type']) => {
        switch (type) {
            case 'destination':
                return '#667eea';
            case 'activity':
                return '#f59e0b';
            case 'accommodation':
                return '#10b981';
            case 'restaurant':
                return '#ef4444';
            default:
                return '#667eea';
        }
    };

    // Filter locations by selected day
    const filteredLocations = selectedDay
        ? locations.filter(loc => loc.day === selectedDay)
        : locations;

    // Get unique days for filtering
    const uniqueDays = Array.from(new Set(locations.map(loc => loc.day).filter(Boolean))).sort();

    return (
        <div className="map-panel">
            {locations.length > 0 && uniqueDays.length > 0 && (
                <div className="map-controls">
                    <button
                        className={`day-filter-btn ${selectedDay === null ? 'active' : ''}`}
                        onClick={() => setSelectedDay(null)}
                    >
                        All Days
                    </button>
                    {uniqueDays.map(day => (
                        <button
                            key={day}
                            className={`day-filter-btn ${selectedDay === day ? 'active' : ''}`}
                            onClick={() => setSelectedDay(day || null)}
                        >
                            Day {day}
                        </button>
                    ))}
                </div>
            )}

            <APIProvider apiKey={apiKey}>
                <Map
                    mapId="itinerateai-map"
                    center={mapCenter}
                    zoom={zoom}
                    gestureHandling="greedy"
                    disableDefaultUI={false}
                    style={{ width: '100%', height: '100%' }}
                >
                    {filteredLocations.map((location) => (
                        <AdvancedMarker
                            key={location.id}
                            position={{ lat: location.lat, lng: location.lng }}
                            onClick={() => setSelectedLocation(location)}
                        >
                            <Pin
                                background={getMarkerColor(location.type)}
                                borderColor="#fff"
                                glyphColor="#fff"
                            />
                        </AdvancedMarker>
                    ))}

                    {selectedLocation && (
                        <InfoWindow
                            position={{ lat: selectedLocation.lat, lng: selectedLocation.lng }}
                            onCloseClick={() => setSelectedLocation(null)}
                        >
                            <div className="place-info-card">
                                <h4>{selectedLocation.name}</h4>
                                {selectedLocation.day && <p className="day-badge">Day {selectedLocation.day}</p>}
                                {selectedLocation.placeData && (
                                    <div className="place-details">
                                        {selectedLocation.placeData.rating && (
                                            <p className="rating">
                                                ⭐ {selectedLocation.placeData.rating}
                                                {selectedLocation.placeData.userRatingsTotal &&
                                                    ` (${selectedLocation.placeData.userRatingsTotal.toLocaleString()} reviews)`
                                                }
                                            </p>
                                        )}
                                        {selectedLocation.placeData.priceLevel !== undefined && (
                                            <p className="price-level">
                                                {'💰'.repeat(selectedLocation.placeData.priceLevel + 1)}
                                            </p>
                                        )}
                                        {selectedLocation.placeData.address && (
                                            <p className="address">📍 {selectedLocation.placeData.address}</p>
                                        )}
                                    </div>
                                )}
                                <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedLocation.name)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="view-on-maps"
                                >
                                    View on Google Maps →
                                </a>
                            </div>
                        </InfoWindow>
                    )}
                </Map>
            </APIProvider>

            {locations.length > 0 && (
                <div className="map-legend">
                    <h4>Legend</h4>
                    <div className="legend-items">
                        <div className="legend-item">
                            <span className="legend-dot" style={{ background: '#667eea' }}></span>
                            Destination
                        </div>
                        <div className="legend-item">
                            <span className="legend-dot" style={{ background: '#f59e0b' }}></span>
                            Activity
                        </div>
                        <div className="legend-item">
                            <span className="legend-dot" style={{ background: '#10b981' }}></span>
                            Accommodation
                        </div>
                        <div className="legend-item">
                            <span className="legend-dot" style={{ background: '#ef4444' }}></span>
                            Restaurant
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
