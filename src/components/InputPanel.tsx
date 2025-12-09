import React, { useState } from 'react';
import type { TripRequest } from '../types';
import './InputPanel.css';

interface InputPanelProps {
    onGenerate: (request: TripRequest) => void;
    isLoading: boolean;
}

export const InputPanel: React.FC<InputPanelProps> = ({ onGenerate, isLoading }) => {
    const [formData, setFormData] = useState<TripRequest>({
        freeText: '',
        destination: '',
        startDate: '',
        endDate: '',
        travelers: 1,
        dietary: 'vegetarian',
        budget: 0,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerate(formData);
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'travelers' || name === 'budget' ? Number(value) : value,
        }));
    };

    return (
        <div className="input-panel">
            <div className="panel-header">
                <h1>ItinerateAI</h1>
                <p className="subtitle">AI-powered travel planning for Indian explorers</p>
            </div>

            <form onSubmit={handleSubmit} className="trip-form">
                <div className="form-group">
                    <label htmlFor="freeText">Describe your trip</label>
                    <textarea
                        id="freeText"
                        name="freeText"
                        value={formData.freeText}
                        onChange={handleChange}
                        placeholder="Plan a 5-day family trip to Goa for ₹50,000. We are vegetarian and prefer a relaxed pace."
                        rows={4}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="destination">Destination *</label>
                    <input
                        type="text"
                        id="destination"
                        name="destination"
                        value={formData.destination}
                        onChange={handleChange}
                        required
                        placeholder="e.g., Goa, Kerala, Rajasthan"
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="startDate">Start Date *</label>
                        <input
                            type="date"
                            id="startDate"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="endDate">End Date *</label>
                        <input
                            type="date"
                            id="endDate"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="travelers">Travelers *</label>
                        <input
                            type="number"
                            id="travelers"
                            name="travelers"
                            value={formData.travelers}
                            onChange={handleChange}
                            min="1"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="dietary">Dietary Preference *</label>
                        <select
                            id="dietary"
                            name="dietary"
                            value={formData.dietary}
                            onChange={handleChange}
                            required
                        >
                            <option value="none">None</option>
                            <option value="vegetarian">Vegetarian</option>
                            <option value="jain">Jain</option>
                            <option value="vegan">Vegan</option>
                            <option value="halal">Halal</option>
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="budget">Total Budget (INR) *</label>
                    <input
                        type="number"
                        id="budget"
                        name="budget"
                        value={formData.budget}
                        onChange={handleChange}
                        min="0"
                        required
                        placeholder="50000"
                    />
                </div>

                <button type="submit" className="generate-btn" disabled={isLoading}>
                    {isLoading ? 'Generating...' : 'Generate Itinerary'}
                </button>
            </form>
        </div>
    );
};
