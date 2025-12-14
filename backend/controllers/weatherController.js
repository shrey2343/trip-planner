// Weather Controller - Provides weather information for destinations
export const getWeather = async (req, res) => {
  try {
    const { city, country } = req.query;
    
    if (!city) {
      return res.status(400).json({ 
        success: false, 
        message: "City is required" 
      });
    }

    // Mock weather data (in production, integrate with OpenWeatherMap API)
    const weatherData = {
      city: city,
      country: country || 'Unknown',
      current: {
        temp: Math.floor(Math.random() * 15) + 20, // 20-35°C
        feels_like: Math.floor(Math.random() * 15) + 20,
        humidity: Math.floor(Math.random() * 40) + 40, // 40-80%
        wind_speed: Math.floor(Math.random() * 20) + 5, // 5-25 km/h
        description: ['Clear sky', 'Partly cloudy', 'Sunny', 'Light rain'][Math.floor(Math.random() * 4)],
        icon: '01d'
      },
      forecast: Array.from({ length: 5 }, (_, i) => ({
        date: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        temp_max: Math.floor(Math.random() * 10) + 25,
        temp_min: Math.floor(Math.random() * 10) + 15,
        description: ['Clear', 'Cloudy', 'Rainy', 'Sunny'][Math.floor(Math.random() * 4)],
        icon: '01d'
      }))
    };

    res.status(200).json({ 
      success: true, 
      data: weatherData 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};
