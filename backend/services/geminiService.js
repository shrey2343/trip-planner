import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const getTripSuggestions = async (userDescription) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
You are a professional travel advisor AI. Based on the user's trip description, provide detailed suggestions in the following JSON format:

{
  "suggestedDestinations": [
    {
      "name": "Destination Name",
      "country": "Country",
      "reason": "Why this destination fits the user's needs",
      "estimatedBudget": {
        "min": 50000,
        "max": 100000,
        "currency": "INR"
      },
      "bestTimeToVisit": "Month or season",
      "duration": "Recommended trip duration"
    }
  ],
  "budgetBreakdown": {
    "accommodation": "Percentage and amount",
    "transportation": "Percentage and amount", 
    "food": "Percentage and amount",
    "activities": "Percentage and amount",
    "miscellaneous": "Percentage and amount"
  },
  "travelTips": [
    "Practical tip 1",
    "Practical tip 2",
    "Practical tip 3"
  ],
  "estimatedTotalBudget": {
    "min": 50000,
    "max": 100000,
    "currency": "INR"
  }
}

User's trip description: "${userDescription}"

Please provide 3-5 destination suggestions that match their interests and budget. Focus on destinations that are popular, safe, and offer good value for money. Consider factors like:
- User's interests (beaches, mountains, cities, culture, adventure, etc.)
- Budget constraints
- Travel duration preferences
- Season and weather
- Accessibility and safety

Respond ONLY with valid JSON, no additional text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean the response to extract JSON
    let jsonText = text.trim();
    
    // Remove markdown code blocks if present
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    // Parse the JSON response
    const suggestions = JSON.parse(jsonText);

    // Validate the response structure
    if (!suggestions.suggestedDestinations || !Array.isArray(suggestions.suggestedDestinations)) {
      throw new Error('Invalid response format from AI');
    }

    return {
      success: true,
      data: suggestions
    };

  } catch (error) {
    console.error('Gemini AI Error:', error);
    
    // Fallback response if AI fails
    return {
      success: false,
      error: error.message,
      fallback: {
        suggestedDestinations: [
          {
            name: "Goa, India",
            country: "India",
            reason: "Great for beach lovers with affordable options",
            estimatedBudget: {
              min: 30000,
              max: 60000,
              currency: "INR"
            },
            bestTimeToVisit: "November to March",
            duration: "5-7 days"
          },
          {
            name: "Kerala, India", 
            country: "India",
            reason: "Perfect for nature and culture enthusiasts",
            estimatedBudget: {
              min: 40000,
              max: 80000,
              currency: "INR"
            },
            bestTimeToVisit: "October to March",
            duration: "7-10 days"
          }
        ],
        budgetBreakdown: {
          accommodation: "40% - ₹20,000-40,000",
          transportation: "30% - ₹15,000-30,000",
          food: "20% - ₹10,000-20,000",
          activities: "8% - ₹4,000-8,000",
          miscellaneous: "2% - ₹1,000-2,000"
        },
        travelTips: [
          "Book accommodations in advance for better rates",
          "Consider local transportation for cost savings",
          "Try local street food for authentic experiences"
        ],
        estimatedTotalBudget: {
          min: 50000,
          max: 100000,
          currency: "INR"
        }
      }
    };
  }
};

export const getBudgetEstimate = async (destination, duration, preferences) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
You are a travel budget expert. Provide a detailed budget estimate for a trip to ${destination} for ${duration} days.

User preferences: ${preferences}

Please provide the budget estimate in this JSON format:

{
  "destination": "${destination}",
  "duration": "${duration} days",
  "budgetEstimate": {
    "budget": {
      "min": 50000,
      "max": 100000,
      "currency": "INR"
    },
    "breakdown": {
      "accommodation": {
        "amount": 25000,
        "percentage": 40,
        "description": "Mid-range hotels or homestays"
      },
      "transportation": {
        "amount": 20000,
        "percentage": 32,
        "description": "Flights and local transport"
      },
      "food": {
        "amount": 12000,
        "percentage": 19,
        "description": "Mix of restaurants and local food"
      },
      "activities": {
        "amount": 5000,
        "percentage": 8,
        "description": "Sightseeing and experiences"
      },
      "miscellaneous": {
        "amount": 1000,
        "percentage": 1,
        "description": "Shopping and emergencies"
      }
    }
  },
  "moneySavingTips": [
    "Tip 1 for saving money",
    "Tip 2 for saving money",
    "Tip 3 for saving money"
  ],
  "bestTimeToVisit": "Recommended months",
  "currencyInfo": "Local currency and exchange rate info"
}

Respond ONLY with valid JSON, no additional text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Clean and parse the response
    let jsonText = text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const budgetEstimate = JSON.parse(jsonText);

    return {
      success: true,
      data: budgetEstimate
    };

  } catch (error) {
    console.error('Gemini Budget Estimate Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Generate day-by-day itinerary
export const generateItinerary = async (destination, duration, interests) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
You are an expert travel planner. Create a detailed day-by-day itinerary for ${destination} for ${duration} days.

User interests: ${interests}

Provide the itinerary in this JSON format:

{
  "destination": "${destination}",
  "duration": ${duration},
  "itinerary": [
    {
      "day": 1,
      "title": "Arrival and City Exploration",
      "activities": [
        {
          "time": "Morning",
          "activity": "Check-in at hotel",
          "description": "Settle in and freshen up",
          "duration": "2 hours"
        }
      ],
      "meals": {
        "breakfast": "Hotel breakfast",
        "lunch": "Local restaurant suggestion",
        "dinner": "Dinner recommendation"
      },
      "tips": ["Practical tip for the day"]
    }
  ],
  "packingList": ["Essential items to pack"],
  "localTips": ["Cultural tips", "Safety tips", "Transportation tips"]
}

Respond ONLY with valid JSON, no additional text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    let jsonText = text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const itinerary = JSON.parse(jsonText);

    return {
      success: true,
      data: itinerary
    };

  } catch (error) {
    console.error('Gemini Itinerary Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// AI Chat Assistant
export const chatWithAI = async (message, context = {}) => {
  console.log('chatWithAI called with message:', message);
  console.log('Environment variables loaded:', process.env.GEMINI_API_KEY ? 'Yes' : 'No');
  
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY is not set in environment variables');
      throw new Error('Gemini API key not configured');
    }
    
    // Verify the API key format
    if (!process.env.GEMINI_API_KEY.startsWith('AIza')) {
      console.error('Invalid GEMINI_API_KEY format');
      throw new Error('Invalid Gemini API key format');
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const contextStr = Object.keys(context).length > 0 
      ? `\n\nContext: ${JSON.stringify(context)}` 
      : '';

    const prompt = `
You are a friendly and knowledgeable travel assistant. Help the user with their travel-related questions.
Be conversational, helpful, and provide practical advice.${contextStr}

User question: ${message}

Provide a helpful, conversational response. Keep it concise but informative.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return {
      success: true,
      data: {
        message: text.trim(),
        timestamp: new Date().toISOString()
      }
    };

  } catch (error) {
    console.error('Gemini Chat Error:', error);
    
    // Smart fallback responses based on message content
    const lowerMessage = message.toLowerCase();
    let fallbackMessage = '';

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      fallbackMessage = "👋 Hello! I'm your AI travel assistant. I can help you with destination recommendations, budget planning, itinerary suggestions, and travel tips. What would you like to know?";
    } else if (lowerMessage.includes('destination') || lowerMessage.includes('where')) {
      fallbackMessage = "🌍 For destination recommendations, I suggest:\n\n" +
                       "• **Budget Travel**: Thailand, Vietnam, India, Portugal\n" +
                       "• **Beach Vacations**: Bali, Maldives, Goa, Phuket\n" +
                       "• **Adventure**: Nepal, New Zealand, Iceland, Peru\n" +
                       "• **Culture**: Japan, Italy, Egypt, Morocco\n\n" +
                       "Tell me your budget and interests for personalized suggestions!";
    } else if (lowerMessage.includes('budget') || lowerMessage.includes('money') || lowerMessage.includes('cost')) {
      fallbackMessage = "💰 Budget Travel Tips:\n\n" +
                       "1. **Book in advance** - Flights and hotels are cheaper\n" +
                       "2. **Travel off-season** - Avoid peak tourist times\n" +
                       "3. **Use local transport** - Cheaper than taxis\n" +
                       "4. **Eat local food** - Street food is delicious and affordable\n" +
                       "5. **Free activities** - Parks, beaches, walking tours\n\n" +
                       "Average daily budget: ₹2,000-5,000 for budget travel";
    } else if (lowerMessage.includes('pack') || lowerMessage.includes('bring')) {
      fallbackMessage = "🎒 Essential Packing List:\n\n" +
                       "**Documents**: Passport, visa, tickets, insurance\n" +
                       "**Clothing**: Weather-appropriate, comfortable shoes\n" +
                       "**Electronics**: Phone, charger, power bank, adapter\n" +
                       "**Health**: Medications, first-aid kit, sunscreen\n" +
                       "**Money**: Cash, cards, emergency funds\n\n" +
                       "Pro tip: Pack light and leave room for souvenirs!";
    } else if (lowerMessage.includes('itinerary') || lowerMessage.includes('plan')) {
      fallbackMessage = "📅 Trip Planning Tips:\n\n" +
                       "1. **Research** your destination thoroughly\n" +
                       "2. **Book** flights and accommodation first\n" +
                       "3. **List** must-see attractions\n" +
                       "4. **Balance** activities with rest time\n" +
                       "5. **Stay flexible** - leave room for spontaneity\n\n" +
                       "Use our AI Itinerary Generator on the Plan Trip page!";
    } else if (lowerMessage.includes('tip') || lowerMessage.includes('advice')) {
      fallbackMessage = "💡 Top Travel Tips:\n\n" +
                       "• Always have travel insurance\n" +
                       "• Keep copies of important documents\n" +
                       "• Learn basic local phrases\n" +
                       "• Stay hydrated and eat well\n" +
                       "• Be respectful of local customs\n" +
                       "• Keep emergency contacts handy\n" +
                       "• Trust your instincts about safety";
    } else {
      fallbackMessage = "I'm your AI travel assistant! 🌍\n\n" +
                       "I can help you with:\n" +
                       "✈️ Destination recommendations\n" +
                       "💰 Budget planning and tips\n" +
                       "📅 Itinerary suggestions\n" +
                       "🎒 Packing advice\n" +
                       "🌟 Travel tips and insights\n\n" +
                       "Try asking me about destinations, budgets, or travel tips!";
    }
    
    return {
      success: true,
      data: {
        message: fallbackMessage,
        timestamp: new Date().toISOString(),
        fallback: true
      }
    };
  }
};

// Smart expense categorization
export const categorizeExpense = async (description, amount) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
Analyze this expense and categorize it:
Description: ${description}
Amount: ₹${amount}

Respond with ONLY a JSON object in this format:
{
  "category": "food|transport|accommodation|activities|shopping|other",
  "confidence": 0.95,
  "suggestedTags": ["tag1", "tag2"]
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    let jsonText = text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const categorization = JSON.parse(jsonText);

    return {
      success: true,
      data: categorization
    };

  } catch (error) {
    console.error('Gemini Categorization Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Optimize trip budget
export const optimizeBudget = async (currentExpenses, totalBudget, remainingDays) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
Analyze this trip budget and provide optimization suggestions:

Current Expenses: ${JSON.stringify(currentExpenses)}
Total Budget: ₹${totalBudget}
Remaining Days: ${remainingDays}

Provide budget optimization advice in this JSON format:
{
  "status": "on_track|over_budget|under_budget",
  "dailyBudget": 5000,
  "recommendations": [
    "Specific actionable recommendation"
  ],
  "warnings": ["Warning if overspending in category"],
  "savingOpportunities": ["Ways to save money"]
}

Respond ONLY with valid JSON, no additional text.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    let jsonText = text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const optimization = JSON.parse(jsonText);

    return {
      success: true,
      data: optimization
    };

  } catch (error) {
    console.error('Gemini Budget Optimization Error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
