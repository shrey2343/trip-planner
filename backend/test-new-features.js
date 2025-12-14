// Test script for new features
import fetch from 'node-fetch';

const API_URL = 'http://localhost:3000/api';

async function testCurrencyConverter() {
  console.log('\n🔄 Testing Currency Converter...');
  try {
    const response = await fetch(`${API_URL}/currency/convert?from=USD&to=INR&amount=100`);
    const data = await response.json();
    console.log('✅ Currency Converter:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ Currency Converter Error:', error.message);
  }
}

async function testWeather() {
  console.log('\n🌤️  Testing Weather Forecast...');
  try {
    const response = await fetch(`${API_URL}/weather?city=Mumbai&country=India`);
    const data = await response.json();
    console.log('✅ Weather Forecast:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ Weather Forecast Error:', error.message);
  }
}

async function testInsurance() {
  console.log('\n🛡️  Testing Insurance Calculator...');
  try {
    const response = await fetch(`${API_URL}/insurance/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination: 'USA',
        duration: 7,
        travelers: 2,
        age: 30,
        coverage: 'standard'
      })
    });
    const data = await response.json();
    console.log('✅ Insurance Calculator:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ Insurance Calculator Error:', error.message);
  }
}

async function testExchangeRates() {
  console.log('\n💱 Testing Exchange Rates...');
  try {
    const response = await fetch(`${API_URL}/currency/rates?base=USD`);
    const data = await response.json();
    console.log('✅ Exchange Rates:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ Exchange Rates Error:', error.message);
  }
}

async function runTests() {
  console.log('🚀 Starting API Tests...\n');
  console.log('Backend URL:', API_URL);
  
  await testCurrencyConverter();
  await testWeather();
  await testInsurance();
  await testExchangeRates();
  
  console.log('\n✨ Tests completed!\n');
  process.exit(0);
}

runTests();
