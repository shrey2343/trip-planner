import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

async function testDetailed() {
  const API_KEY = process.env.GEMINI_API_KEY;
  console.log('🔍 Detailed API Test\n');
  console.log('API Key:', API_KEY.substring(0, 20) + '...\n');

  // Test direct API call
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`;
  
  console.log('Testing direct API call...\n');
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: 'Say hello'
          }]
        }]
      })
    });

    const data = await response.json();
    
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (response.ok) {
      console.log('\n✅ API is working!');
    } else {
      console.log('\n❌ API Error');
      console.log('Error details:', data.error);
    }
  } catch (error) {
    console.log('❌ Request failed:', error.message);
  }
}

testDetailed();
