import React, { useState } from 'react';
import type { TripDetailsCard as TripDetails } from '../types';
import './TripDetailsCard.css';

interface TripDetailsCardProps {
    details: TripDetails;
    onSubmit: (details: TripDetails) => void;
}

export const TripDetailsCard: React.FC<TripDetailsCardProps> = ({ details, onSubmit }) => {
    const [localDetails, setLocalDetails] = useState<TripDetails>(details);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(localDetails);
    };

    return (
        <div className="trip-details-card">
            <div className="card-header">
                <h3>✈️ Trip Details</h3>
                <p>Review and adjust your preferences</p>
            </div>

            <form onSubmit={handleSubmit} className="trip-form">
                <div className="form-grid">
                    <div className="form-field">
                        <label>📍 Destination</label>
                        <input
                            type="text"
                            value={localDetails.destination || ''}
                            onChange={(e) => setLocalDetails({ ...localDetails, destination: e.target.value })}
                            placeholder="Where to?"
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label>📅 When</label>
                        <input
                            type="text"
                            value={localDetails.when || 'Flexible dates'}
                            onChange={(e) => setLocalDetails({ ...localDetails, when: e.target.value })}
                            placeholder="Flexible dates"
                        />
                    </div>

                    <div className="form-field">
                        <label>💰 Budget</label>
                        <input
                            type="text"
                            value={localDetails.budget || 'Flexible budget'}
                            onChange={(e) => setLocalDetails({ ...localDetails, budget: e.target.value })}
                            placeholder="Flexible budget"
                        />
                    </div>

                    <div className="form-field">
                        <label>👥 Travelers</label>
                        <input
                            type="number"
                            min="1"
                            value={localDetails.travelers || 1}
                            onChange={(e) => setLocalDetails({ ...localDetails, travelers: parseInt(e.target.value) })}
                        />
                    </div>

                    <div className="form-field">
                        <label>🍽️ Food Preference</label>
                        <select
                            value={localDetails.dietary || 'No preference'}
                            onChange={(e) => setLocalDetails({ ...localDetails, dietary: e.target.value })}
                        >
                            <option value="No preference">No preference</option>
                            <option value="Vegetarian">Vegetarian</option>
                            <option value="Vegan">Vegan</option>
                            <option value="Jain">Jain</option>
                            <option value="Halal">Halal</option>
                            <option value="Non-vegetarian">Non-vegetarian</option>
                        </select>
                    </div>

                    <div className="form-field">
                        <label>⭐ Interests</label>
                        <select
                            value={localDetails.interests || 'Must-see places'}
                            onChange={(e) => setLocalDetails({ ...localDetails, interests: e.target.value })}
                        >
                            <option value="Must-see places">Must-see places</option>
                            <option value="Beaches & relaxation">Beaches & relaxation</option>
                            <option value="Heritage & history">Heritage & history</option>
                            <option value="Food & cuisine">Food & cuisine</option>
                            <option value="Adventure activities">Adventure activities</option>
                            <option value="Shopping & markets">Shopping & markets</option>
                            <option value="Spiritual experiences">Spiritual experiences</option>
                            <option value="Nature & wildlife">Nature & wildlife</option>
                        </select>
                    </div>
                </div>

                <button type="submit" className="submit-btn">
                    ✨ Create My Itinerary
                </button>
            </form>
        </div>
    );
};
