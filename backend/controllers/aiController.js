import { 
  getTripSuggestions, 
  getBudgetEstimate,
  generateItinerary,
  chatWithAI as chatService,
  categorizeExpense as categorizeService,
  optimizeBudget as optimizeService
} from '../services/geminiService.js';

// Get AI trip suggestions based on user description
export const getAITripSuggestions = async (req, res) => {
  try {
    const { description } = req.body;

    if (!description || description.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a detailed trip description (at least 10 characters)'
      });
    }

    console.log('Getting AI suggestions for:', description);

    const suggestions = await getTripSuggestions(description);

    if (suggestions.success) {
      res.status(200).json({
        success: true,
        message: 'AI suggestions generated successfully',
        data: suggestions.data
      });
    } else {
      // Return fallback suggestions if AI fails
      res.status(200).json({
        success: true,
        message: 'AI suggestions generated (using fallback data)',
        data: suggestions.fallback,
        warning: 'AI service temporarily unavailable, showing general suggestions'
      });
    }

  } catch (error) {
    console.error('AI Suggestions Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI suggestions',
      error: error.message
    });
  }
};

// Get detailed budget estimate for specific destination
export const getAIBudgetEstimate = async (req, res) => {
  try {
    const { destination, duration, preferences } = req.body;

    if (!destination || !duration) {
      return res.status(400).json({
        success: false,
        message: 'Destination and duration are required'
      });
    }

    console.log('Getting budget estimate for:', { destination, duration, preferences });

    const budgetEstimate = await getBudgetEstimate(destination, duration, preferences);

    if (budgetEstimate.success) {
      res.status(200).json({
        success: true,
        message: 'Budget estimate generated successfully',
        data: budgetEstimate.data
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to generate budget estimate',
        error: budgetEstimate.error
      });
    }

  } catch (error) {
    console.error('AI Budget Estimate Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate budget estimate',
      error: error.message
    });
  }
};

// Get AI-generated itinerary
export const getAIItinerary = async (req, res) => {
  try {
    const { destination, duration, interests } = req.body;

    if (!destination || !duration) {
      return res.status(400).json({
        success: false,
        message: 'Destination and duration are required'
      });
    }

    const itinerary = await generateItinerary(destination, duration, interests || '');

    if (itinerary.success) {
      res.status(200).json({
        success: true,
        message: 'Itinerary generated successfully',
        data: itinerary.data
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to generate itinerary',
        error: itinerary.error
      });
    }

  } catch (error) {
    console.error('AI Itinerary Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate itinerary',
      error: error.message
    });
  }
};

// AI Chat endpoint
export const chatWithAI = async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    const response = await chatService(message, context || {});
    
    console.log('AI Chat Response:', JSON.stringify(response, null, 2));

    if (response.success) {
      res.status(200).json({
        success: true,
        data: response.data
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to get AI response',
        error: response.error
      });
    }

  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process chat',
      error: error.message
    });
  }
};

// Categorize expense with AI
export const categorizeExpense = async (req, res) => {
  try {
    const { description, amount } = req.body;

    if (!description) {
      return res.status(400).json({
        success: false,
        message: 'Description is required'
      });
    }

    const result = await categorizeService(description, amount || 0);

    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to categorize expense',
        error: result.error
      });
    }

  } catch (error) {
    console.error('AI Categorization Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to categorize expense',
      error: error.message
    });
  }
};

// Optimize budget with AI
export const optimizeBudget = async (req, res) => {
  try {
    const { currentExpenses, totalBudget, remainingDays } = req.body;

    if (!currentExpenses || !totalBudget) {
      return res.status(400).json({
        success: false,
        message: 'Current expenses and total budget are required'
      });
    }

    const result = await optimizeService(currentExpenses, totalBudget, remainingDays || 0);

    if (result.success) {
      res.status(200).json({
        success: true,
        data: result.data
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to optimize budget',
        error: result.error
      });
    }

  } catch (error) {
    console.error('AI Budget Optimization Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to optimize budget',
      error: error.message
    });
  }
};

// Health check for AI service
export const checkAIService = async (req, res) => {
  try {
    const hasApiKey = !!process.env.GEMINI_API_KEY;
    
    res.status(200).json({
      success: true,
      message: 'AI service status',
      data: {
        service: 'Gemini AI',
        status: hasApiKey ? 'configured' : 'not_configured',
        hasApiKey: hasApiKey,
        features: [
          'Trip Suggestions',
          'Budget Estimates',
          'Itinerary Generation',
          'AI Chat Assistant',
          'Expense Categorization',
          'Budget Optimization'
        ]
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'AI service check failed',
      error: error.message
    });
  }
};
