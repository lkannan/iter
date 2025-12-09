import React from 'react';
import type { Itinerary } from '../types';
import './OutputPanel.css';

interface OutputPanelProps {
    itinerary: Itinerary | null;
    isLoading: boolean;
    onSave: () => void;
    onDownloadPDF: () => void;
}

export const OutputPanel: React.FC<OutputPanelProps> = ({
    itinerary,
    isLoading,
    onSave,
    onDownloadPDF,
}) => {
    if (isLoading) {
        return (
            <div className="output-panel">
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Crafting your perfect itinerary...</p>
                </div>
            </div>
        );
    }

    if (!itinerary) {
        return (
            <div className="output-panel">
                <div className="empty-state">
                    <svg
                        width="120"
                        height="120"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    >
                        <path d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    <h3>Your itinerary will appear here</h3>
                    <p>Fill in the details and click "Generate Itinerary" to get started</p>
                </div>
            </div>
        );
    }

    return (
        <div className="output-panel">
            <div className="output-header">
                <h2>Your Itinerary</h2>
                <div className="action-buttons">
                    <button onClick={onSave} className="action-btn save-btn">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
                            <polyline points="17 21 17 13 7 13 7 21" />
                            <polyline points="7 3 7 8 15 8" />
                        </svg>
                        Save Trip
                    </button>
                    <button onClick={onDownloadPDF} className="action-btn pdf-btn">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Download PDF
                    </button>
                </div>
            </div>

            <div id="itinerary-content" className="itinerary-content">
                <div className="trip-summary">
                    <h3>{itinerary.tripRequest.destination}</h3>
                    <div className="summary-details">
                        <span>📅 {itinerary.tripRequest.startDate} to {itinerary.tripRequest.endDate}</span>
                        <span>👥 {itinerary.tripRequest.travelers} traveler(s)</span>
                        <span>🍽️ {itinerary.tripRequest.dietary}</span>
                        <span>💰 Budget: ₹{itinerary.tripRequest.budget.toLocaleString('en-IN')}</span>
                    </div>
                </div>

                <div className="days-container">
                    {itinerary.days.map((day) => (
                        <div key={day.day} className="day-card">
                            <div className="day-header">
                                <h4>{day.title}</h4>
                                <span className="day-cost">₹{day.estimatedCost.toLocaleString('en-IN')}</span>
                            </div>

                            <div className="day-content">
                                <div className="activities">
                                    <h5>Activities</h5>
                                    <ul>
                                        {day.activities.map((activity, idx) => (
                                            <li key={idx}>{activity}</li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="meals">
                                    <h5>Meals</h5>
                                    <ul>
                                        {day.meals.breakfast && <li>🌅 Breakfast: {day.meals.breakfast}</li>}
                                        {day.meals.lunch && <li>☀️ Lunch: {day.meals.lunch}</li>}
                                        {day.meals.dinner && <li>🌙 Dinner: {day.meals.dinner}</li>}
                                    </ul>
                                </div>

                                {day.accommodation && (
                                    <div className="accommodation">
                                        <h5>Accommodation</h5>
                                        <p>🏨 {day.accommodation}</p>
                                    </div>
                                )}

                                <a
                                    href={day.mapLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="map-link"
                                >
                                    📍 View on Google Maps
                                </a>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="total-cost">
                    <h4>Total Estimated Cost</h4>
                    <p className="cost-amount">₹{itinerary.totalEstimatedCost.toLocaleString('en-IN')}</p>
                </div>
            </div>
        </div>
    );
};
