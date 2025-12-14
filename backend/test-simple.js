import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

async function testSimple() {
  console.log('🧪 Testing Gemini API with different configurations...\n');

  const API_KEY = process.env.GEMINI_API_KEY;
  console.log('API Key:', API_KEY.substring(0, 20) + '...\n');

  // Test 1: Try with gemini-pro (most common)
  try {
    console.log('Test 1: Trying gemini-pro...');
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-pro"
    });
    
    const result = await model.generateContent("Say hello");
    const response = await result.response;
    const text = response.text();
    
    console.log('✅ SUCCESS! gemini-pro works!');
    console.log('Response:', text);
    return;
  } catch (error) {
    console.log('❌ gemini-pro failed:', error.message.substring(0, 100));
  }

  // Test 2: Try with models/ prefix
  try {
    console.log('\nTest 2: Trying models/gemini-pro...');
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ 
      model: "models/gemini-pro"
    });
    
    const result = await model.generateContent("Say hello");
    const response = await result.response;
    const text = response.text();
    
    console.log('✅ SUCCESS! models/gemini-pro works!');
    console.log('Response:', text);
    return;
  } catch (error) {
    console.log('❌ models/gemini-pro failed:', error.message.substring(0, 100));
  }

  console.log('\n❌ All tests failed. The API key might not have access to Gemini models.');
  console.log('\n📝 Please check:');
  console.log('1. Go to: https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com');
  console.log('2. Make sure "Generative Language API" is ENABLED');
  console.log('3. The API key has permission to use this API');
}

testSimple();
