import { useState } from 'react';
import { aiAPI } from '../services/api';
import { Sparkles, MapPin, Calendar, DollarSign, Lightbulb, X, RefreshCw } from 'lucide-react';

const AISuggestions = ({ isOpen, onClose, onSelectSuggestion }) => {
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [error, setError] = useState('');

  const handleGetSuggestions = async () => {
    if (!description.trim() || description.trim().length < 10) {
      setError('Please provide a detailed description (at least 10 characters)');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuggestions(null);

    try {
      const response = await aiAPI.getTripSuggestions(description);
      
      if (response.data.success) {
        setSuggestions(response.data.data);
      } else {
        setError(response.data.message || 'Failed to get AI suggestions');
      }
    } catch (err) {
      console.error('AI Suggestions Error:', err);
      setError(err.response?.data?.message || 'Failed to get AI suggestions. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectDestination = (destination) => {
    onSelectSuggestion(destination);
    onClose();
  };

  const handleReset = () => {
    setDescription('');
    setSuggestions(null);
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center">
            <Sparkles className="w-6 h-6 text-purple-600 mr-2" />
            <h2 className="text-2xl font-bold text-gray-900">AI Travel Assistant</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {!suggestions ? (
            /* Input Form */
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Describe your dream trip
                </h3>
                <p className="text-gray-600 mb-4">
                  Tell me about your travel preferences, interests, and what you're looking for. 
                  I'll suggest amazing destinations and budget estimates!
                </p>
                
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., I want to go on a relaxing beach vacation for 7 days. I love trying local food, visiting historical sites, and I have a budget of around ₹50,000. I prefer warm weather and want to avoid crowded tourist spots..."
                  rows="6"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                />
                <p className="text-sm text-gray-500 mt-2">
                  Minimum 10 characters required
                </p>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={handleGetSuggestions}
                  disabled={isLoading || !description.trim()}
                  className="flex-1 bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                      Getting AI Suggestions...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Get AI Suggestions
                    </>
                  )}
                </button>
                
                <button
                  onClick={onClose}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            /* Suggestions Display */
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  AI Travel Suggestions
                </h3>
                <button
                  onClick={handleReset}
                  className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                >
                  Try Again
                </button>
              </div>

              {/* Destinations */}
              <div className="grid gap-4">
                {suggestions.suggestedDestinations?.map((destination, index) => (
                  <div key={index} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                          <MapPin className="w-5 h-5 text-blue-600 mr-2" />
                          {destination.name}
                        </h4>
                        <p className="text-gray-600">{destination.country}</p>
                      </div>
                      <button
                        onClick={() => handleSelectDestination(destination)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                      >
                        Select
                      </button>
                    </div>
                    
                    <p className="text-gray-700 mb-3">{destination.reason}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center">
                        <DollarSign className="w-4 h-4 text-green-600 mr-2" />
                        <div>
                          <p className="font-medium">₹{destination.estimatedBudget?.min?.toLocaleString()} - ₹{destination.estimatedBudget?.max?.toLocaleString()}</p>
                          <p className="text-gray-500">Budget</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 text-blue-600 mr-2" />
                        <div>
                          <p className="font-medium">{destination.duration}</p>
                          <p className="text-gray-500">Duration</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <span className="w-4 h-4 text-orange-600 mr-2">☀️</span>
                        <div>
                          <p className="font-medium">{destination.bestTimeToVisit}</p>
                          <p className="text-gray-500">Best Time</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Budget Breakdown */}
              {suggestions.budgetBreakdown && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <DollarSign className="w-5 h-5 text-green-600 mr-2" />
                    Budget Breakdown
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    {Object.entries(suggestions.budgetBreakdown).map(([category, info]) => (
                      <div key={category} className="flex justify-between">
                        <span className="capitalize text-gray-600">{category}:</span>
                        <span className="font-medium">{info}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Travel Tips */}
              {suggestions.travelTips && (
                <div className="bg-blue-50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
                    <Lightbulb className="w-5 h-5 text-yellow-600 mr-2" />
                    Travel Tips
                  </h4>
                  <ul className="space-y-1 text-sm">
                    {suggestions.travelTips.map((tip, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-blue-600 mr-2">•</span>
                        <span className="text-gray-700">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AISuggestions;
