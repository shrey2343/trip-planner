// Currency Controller - Handles currency conversion
export const convertCurrency = async (req, res) => {
  try {
    const { from, to, amount } = req.query;
    
    if (!from || !to || !amount) {
      return res.status(400).json({ 
        success: false, 
        message: "From, to, and amount are required" 
      });
    }

    // Mock exchange rates (in production, integrate with real API like exchangerate-api.com)
    const rates = {
      USD: 1,
      EUR: 0.85,
      GBP: 0.73,
      INR: 83.12,
      JPY: 110.53,
      AUD: 1.35,
      CAD: 1.25,
      CHF: 0.92,
      CNY: 6.45,
      AED: 3.67
    };

    const fromRate = rates[from.toUpperCase()] || 1;
    const toRate = rates[to.toUpperCase()] || 1;
    const convertedAmount = (parseFloat(amount) / fromRate) * toRate;

    res.status(200).json({ 
      success: true, 
      data: {
        from: from.toUpperCase(),
        to: to.toUpperCase(),
        amount: parseFloat(amount),
        converted: parseFloat(convertedAmount.toFixed(2)),
        rate: parseFloat((toRate / fromRate).toFixed(4))
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

export const getExchangeRates = async (req, res) => {
  try {
    const { base } = req.query;
    
    // Mock exchange rates
    const rates = {
      USD: 1,
      EUR: 0.85,
      GBP: 0.73,
      INR: 83.12,
      JPY: 110.53,
      AUD: 1.35,
      CAD: 1.25,
      CHF: 0.92,
      CNY: 6.45,
      AED: 3.67
    };

    const baseRate = rates[base?.toUpperCase()] || rates.USD;
    const convertedRates = {};
    
    Object.keys(rates).forEach(currency => {
      convertedRates[currency] = parseFloat((rates[currency] / baseRate).toFixed(4));
    });

    res.status(200).json({ 
      success: true, 
      data: {
        base: base?.toUpperCase() || 'USD',
        rates: convertedRates,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};
