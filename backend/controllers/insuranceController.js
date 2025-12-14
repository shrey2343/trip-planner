// Insurance Calculator Controller
export const calculateInsurance = async (req, res) => {
  try {
    const { 
      destination, 
      duration, 
      travelers, 
      age, 
      coverage 
    } = req.body;

    if (!destination || !duration || !travelers) {
      return res.status(400).json({ 
        success: false, 
        message: "Destination, duration, and number of travelers are required" 
      });
    }

    // Base rate per day per person
    let baseRate = 5; // $5 per day

    // Adjust for destination risk
    const highRiskCountries = ['USA', 'Canada', 'Japan', 'Switzerland'];
    if (highRiskCountries.includes(destination)) {
      baseRate *= 1.5;
    }

    // Adjust for age
    const avgAge = age || 30;
    if (avgAge > 60) {
      baseRate *= 1.8;
    } else if (avgAge > 45) {
      baseRate *= 1.3;
    }

    // Coverage multiplier
    const coverageMultiplier = {
      basic: 1,
      standard: 1.5,
      premium: 2.5
    };
    const multiplier = coverageMultiplier[coverage] || 1;

    const totalCost = baseRate * duration * travelers * multiplier;

    const estimate = {
      destination,
      duration: `${duration} days`,
      travelers,
      coverage: coverage || 'basic',
      breakdown: {
        baseRate: `$${baseRate.toFixed(2)}/day/person`,
        subtotal: `$${(baseRate * duration * travelers).toFixed(2)}`,
        coverageMultiplier: `${multiplier}x`
      },
      totalCost: parseFloat(totalCost.toFixed(2)),
      currency: 'USD',
      features: getCoverageFeatures(coverage || 'basic')
    };

    res.status(200).json({ 
      success: true, 
      data: estimate 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

function getCoverageFeatures(coverage) {
  const features = {
    basic: [
      'Medical emergencies up to $50,000',
      'Trip cancellation up to $1,000',
      'Lost baggage up to $500',
      '24/7 emergency assistance'
    ],
    standard: [
      'Medical emergencies up to $100,000',
      'Trip cancellation up to $5,000',
      'Lost baggage up to $1,500',
      'Flight delays & missed connections',
      '24/7 emergency assistance',
      'Adventure sports coverage'
    ],
    premium: [
      'Medical emergencies up to $250,000',
      'Trip cancellation up to $10,000',
      'Lost baggage up to $3,000',
      'Flight delays & missed connections',
      '24/7 emergency assistance',
      'Adventure sports coverage',
      'Rental car coverage',
      'Pre-existing conditions covered'
    ]
  };

  return features[coverage] || features.basic;
}
