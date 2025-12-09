import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, TripDetailsCard as TripDetails } from '../types';
import { TripDetailsCard } from './TripDetailsCard';
import './ChatPanel.css';

interface ChatPanelProps {
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    onSaveItinerary?: (itinerary: any) => void;
    onExportPDF?: (itinerary: any) => void;
    isLoading: boolean;
    onCardSubmit?: (details: TripDetails) => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ messages, onSendMessage, onSaveItinerary, onExportPDF, isLoading, onCardSubmit }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    const formatTextWithMarkdown = (text: string) => {
        // Simple markdown formatting
        const lines = text.split('\n');
        return lines.map((line, i) => {
            // Bold text (**text**)
            line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            // Bullets (- item or • item)
            if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
                return <li key={i} dangerouslySetInnerHTML={{ __html: line.replace(/^[•\-]\s*/, '') }} />;
            }
            // Numbered lists
            if (/^\d+\.\s/.test(line.trim())) {
                return <li key={i} dangerouslySetInnerHTML={{ __html: line.replace(/^\d+\.\s*/, '') }} />;
            }
            return line.trim() ? <p key={i} dangerouslySetInnerHTML={{ __html: line }} /> : null;
        });
    };

    const formatItinerary = (message: ChatMessage) => {
        if (!message.itinerary) return null;

        const { itinerary } = message;
        return (
            <div className="itinerary-response">
                <div className="trip-header">
                    <h3>{itinerary.tripRequest.destination}</h3>
                    <div className="trip-meta">
                        <span>📅 {itinerary.tripRequest.startDate} to {itinerary.tripRequest.endDate}</span>
                        <span>👥 {itinerary.tripRequest.travelers} traveler(s)</span>
                        <span>🍽️ {itinerary.tripRequest.dietary}</span>
                        <span>💰 ₹{itinerary.tripRequest.budget.toLocaleString('en-IN')}</span>
                    </div>
                </div>

                {itinerary.days.map((day) => (
                    <div key={day.day} className="day-section">
                        <h4>{day.title}</h4>
                        <div className="day-details">
                            <div className="activities-section">
                                <strong>Activities:</strong>
                                <ul>
                                    {day.activities.map((activity, idx) => (
                                        <li key={idx}>{activity}</li>
                                    ))}
                                </ul>
                            </div>
                            {day.meals && (
                                <div className="meals-section">
                                    <strong>Meals:</strong>
                                    <ul>
                                        {day.meals.breakfast && <li>🌅 {day.meals.breakfast}</li>}
                                        {day.meals.lunch && <li>☀️ {day.meals.lunch}</li>}
                                        {day.meals.dinner && <li>🌙 {day.meals.dinner}</li>}
                                    </ul>
                                </div>
                            )}
                            <div className="day-cost">
                                <strong>Estimated cost:</strong> ₹{day.estimatedCost.toLocaleString('en-IN')}
                                {day.costBreakdown && (
                                    <div className="cost-breakdown">
                                        {day.costBreakdown.accommodation && day.costBreakdown.accommodation > 0 && (
                                            <span className="cost-item">🏨 ₹{day.costBreakdown.accommodation.toLocaleString('en-IN')}</span>
                                        )}
                                        {day.costBreakdown.meals && day.costBreakdown.meals > 0 && (
                                            <span className="cost-item">🍽️ ₹{day.costBreakdown.meals.toLocaleString('en-IN')}</span>
                                        )}
                                        {day.costBreakdown.activities && day.costBreakdown.activities > 0 && (
                                            <span className="cost-item">🎭 ₹{day.costBreakdown.activities.toLocaleString('en-IN')}</span>
                                        )}
                                        {day.costBreakdown.transport && day.costBreakdown.transport > 0 && (
                                            <span className="cost-item">🚗 ₹{day.costBreakdown.transport.toLocaleString('en-IN')}</span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                <div className="total-section">
                    <strong>Total Estimated Cost:</strong> ₹{itinerary.totalEstimatedCost.toLocaleString('en-IN')}
                </div>

                {(onSaveItinerary || onExportPDF) && (
                    <div className="itinerary-actions">
                        {onSaveItinerary && (
                            <button onClick={() => onSaveItinerary(itinerary)} className="action-btn save-btn">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
                                    <polyline points="17 21 17 13 7 13 7 21" />
                                    <polyline points="7 3 7 8 15 8" />
                                </svg>
                                Save Trip
                            </button>
                        )}
                        {onExportPDF && (
                            <button onClick={() => onExportPDF(itinerary)} className="action-btn export-btn">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                                    <polyline points="7 10 12 15 17 10" />
                                    <line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                Export PDF
                            </button>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="chat-panel">
            <div className="chat-header">
                <h1>ItinerateAI</h1>
                <p>Your AI travel planning assistant</p>
            </div>

            <div className="messages-container">
                {messages.length === 0 && (
                    <div className="welcome-message">
                        <h2>👋 Welcome to ItinerateAI!</h2>
                        <p>I'm your AI travel assistant. Tell me about your dream trip and I'll create a personalized itinerary for you.</p>
                        <div className="suggestion-chips">
                            <button onClick={() => onSendMessage("Plan a 5-day trip to Goa for ₹50,000")}>
                                🏖️ Beach vacation in Goa
                            </button>
                            <button onClick={() => onSendMessage("Weekend trip to Jaipur for 2 people")}>
                                🏰 Heritage tour in Rajasthan
                            </button>
                            <button onClick={() => onSendMessage("Plan a vegetarian food tour in Kerala")}>
                                🍛 Food tour in Kerala
                            </button>
                        </div>
                    </div>
                )}

                {messages.map((message) => (
                    <div key={message.id} className={`message ${message.role}`}>
                        <div className="message-avatar">
                            {message.role === 'user' ? '👤' : '🤖'}
                        </div>
                        <div className="message-content">
                            {message.role === 'assistant' && message.itinerary ? (
                                formatItinerary(message)
                            ) : (
                                <div className="text-content">
                                    {formatTextWithMarkdown(message.content)}
                                </div>
                            )}
                            {message.tripDetailsCard && onCardSubmit && (
                                <TripDetailsCard
                                    details={message.tripDetailsCard}
                                    onSubmit={onCardSubmit}
                                />
                            )}
                            <span className="message-time">
                                {message.timestamp.toLocaleTimeString('en-IN', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="message assistant">
                        <div className="message-avatar">🤖</div>
                        <div className="message-content">
                            <div className="typing-indicator">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <form className="chat-input-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask anything about your trip..."
                    disabled={isLoading}
                />
                <button type="submit" disabled={isLoading || !input.trim()}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="22" y1="2" x2="11" y2="13"></line>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                </button>
            </form>
        </div>
    );
};
