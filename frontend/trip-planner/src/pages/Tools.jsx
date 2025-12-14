import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export default function Tools() {
  const [activeTab, setActiveTab] = useState('currency');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Travel Tools
          </h1>
          <p className="text-xl text-slate-300">
            Essential tools to help you plan your perfect trip
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <button
            onClick={() => setActiveTab('currency')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'currency'
                ? 'bg-blue-500 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Currency Converter
          </button>
          <button
            onClick={() => setActiveTab('weather')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'weather'
                ? 'bg-blue-500 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Weather Forecast
          </button>
          <button
            onClick={() => setActiveTab('insurance')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'insurance'
                ? 'bg-blue-500 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Insurance Calculator
          </button>
        </div>

        {/* Tab Content */}
        <div className="bg-slate-800 rounded-2xl p-8 shadow-xl">
          {activeTab === 'currency' && <CurrencyConverter />}
          {activeTab === 'weather' && <WeatherForecast />}
          {activeTab === 'insurance' && <InsuranceCalculator />}
        </div>
      </div>
    </div>
  );
}

// Currency Converter Component
function CurrencyConverter() {
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('INR');
  const [amount, setAmount] = useState('100');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const currencies = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'AED'];

  const handleConvert = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/currency/convert`, {
        params: { from, to, amount }
      });
      setResult(response.data.data);
    } catch (error) {
      console.error('Conversion error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Currency Converter</h2>
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-slate-300 mb-2">From</label>
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg"
          >
            {currencies.map(curr => (
              <option key={curr} value={curr}>{curr}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-slate-300 mb-2">To</label>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg"
          >
            {currencies.map(curr => (
              <option key={curr} value={curr}>{curr}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-slate-300 mb-2">Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg"
          />
        </div>
      </div>
      <button
        onClick={handleConvert}
        disabled={loading}
        className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition-all disabled:opacity-50"
      >
        {loading ? 'Converting...' : 'Convert'}
      </button>
      {result && (
        <div className="mt-6 p-6 bg-slate-700 rounded-lg">
          <div className="text-center">
            <p className="text-slate-300 mb-2">Converted Amount</p>
            <p className="text-4xl font-bold text-white">
              {result.converted} {result.to}
            </p>
            <p className="text-slate-400 mt-2">
              Exchange Rate: 1 {result.from} = {result.rate} {result.to}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// Weather Forecast Component
function WeatherForecast() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!city) return;
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/weather`, {
        params: { city }
      });
      setWeather(response.data.data);
    } catch (error) {
      console.error('Weather error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Weather Forecast</h2>
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city name"
          className="flex-1 px-4 py-3 bg-slate-700 text-white rounded-lg"
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-8 bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition-all disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>
      {weather && (
        <div>
          <div className="mb-6 p-6 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg text-white">
            <h3 className="text-2xl font-bold mb-2">{weather.city}</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-5xl font-bold">{weather.current.temp}°C</p>
                <p className="text-xl mt-2">{weather.current.description}</p>
              </div>
              <div className="text-right">
                <p>Feels like: {weather.current.feels_like}°C</p>
                <p>Humidity: {weather.current.humidity}%</p>
                <p>Wind: {weather.current.wind_speed} km/h</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-4">
            {weather.forecast.map((day, index) => (
              <div key={index} className="bg-slate-700 p-4 rounded-lg text-center">
                <p className="text-slate-300 text-sm mb-2">{day.date}</p>
                <p className="text-2xl font-bold text-white">{day.temp_max}°</p>
                <p className="text-slate-400">{day.temp_min}°</p>
                <p className="text-slate-300 text-sm mt-2">{day.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Insurance Calculator Component
function InsuranceCalculator() {
  const [formData, setFormData] = useState({
    destination: '',
    duration: '',
    travelers: '',
    age: '',
    coverage: 'basic'
  });
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/insurance/calculate`, formData);
      setEstimate(response.data.data);
    } catch (error) {
      console.error('Insurance calculation error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Travel Insurance Calculator</h2>
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-slate-300 mb-2">Destination</label>
          <input
            type="text"
            value={formData.destination}
            onChange={(e) => setFormData({...formData, destination: e.target.value})}
            placeholder="e.g., USA, Japan"
            className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg"
          />
        </div>
        <div>
          <label className="block text-slate-300 mb-2">Duration (days)</label>
          <input
            type="number"
            value={formData.duration}
            onChange={(e) => setFormData({...formData, duration: e.target.value})}
            placeholder="e.g., 7"
            className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg"
          />
        </div>
        <div>
          <label className="block text-slate-300 mb-2">Number of Travelers</label>
          <input
            type="number"
            value={formData.travelers}
            onChange={(e) => setFormData({...formData, travelers: e.target.value})}
            placeholder="e.g., 2"
            className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg"
          />
        </div>
        <div>
          <label className="block text-slate-300 mb-2">Average Age</label>
          <input
            type="number"
            value={formData.age}
            onChange={(e) => setFormData({...formData, age: e.target.value})}
            placeholder="e.g., 30"
            className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-slate-300 mb-2">Coverage Level</label>
          <select
            value={formData.coverage}
            onChange={(e) => setFormData({...formData, coverage: e.target.value})}
            className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg"
          >
            <option value="basic">Basic</option>
            <option value="standard">Standard</option>
            <option value="premium">Premium</option>
          </select>
        </div>
      </div>
      <button
        onClick={handleCalculate}
        disabled={loading}
        className="w-full bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition-all disabled:opacity-50"
      >
        {loading ? 'Calculating...' : 'Calculate Insurance'}
      </button>
      {estimate && (
        <div className="mt-6 p-6 bg-slate-700 rounded-lg">
          <h3 className="text-xl font-bold text-white mb-4">Insurance Estimate</h3>
          <div className="mb-4">
            <p className="text-3xl font-bold text-blue-400">${estimate.totalCost}</p>
            <p className="text-slate-300">Total Cost ({estimate.currency})</p>
          </div>
          <div className="mb-4 text-slate-300">
            <p>Base Rate: {estimate.breakdown.baseRate}</p>
            <p>Subtotal: {estimate.breakdown.subtotal}</p>
            <p>Coverage Multiplier: {estimate.breakdown.coverageMultiplier}</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-2">Coverage Includes:</p>
            <ul className="list-disc list-inside text-slate-300 space-y-1">
              {estimate.features.map((feature, index) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
