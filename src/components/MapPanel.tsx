import React, { useState, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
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

    useEffect(() => {
        if (locations.length > 0) {
            // Calculate center from all locations
            const avgLat = locations.reduce((sum, loc) => sum + loc.lat, 0) / locations.length;
            const avgLng = locations.reduce((sum, loc) => sum + loc.lng, 0) / locations.length;
            setMapCenter({ lat: avgLat, lng: avgLng });
            setZoom(locations.length === 1 ? 12 : 10);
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

    return (
        <div className="map-panel">
            <APIProvider apiKey={apiKey}>
                <Map
                    mapId="itinerateai-map"
                    center={mapCenter}
                    zoom={zoom}
                    gestureHandling="greedy"
                    disableDefaultUI={false}
                    style={{ width: '100%', height: '100%' }}
                >
                    {locations.map((location) => (
                        <AdvancedMarker
                            key={location.id}
                            position={{ lat: location.lat, lng: location.lng }}
                        >
                            <Pin
                                background={getMarkerColor(location.type)}
                                borderColor="#fff"
                                glyphColor="#fff"
                            />
                        </AdvancedMarker>
                    ))}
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
