import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

async function testGemini() {
  console.log('🧪 Testing Gemini API...\n');

  // Check if API key exists
  if (!process.env.GEMINI_API_KEY) {
    console.log('❌ GEMINI_API_KEY not found in .env file');
    return;
  }

  console.log('✅ API Key found:', process.env.GEMINI_API_KEY.substring(0, 20) + '...');
  console.log('');

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    console.log('📤 Sending test message to Gemini...');
    const prompt = "Say 'Hello! I am working correctly.' in one sentence.";
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    console.log('✅ Gemini Response:', text);
    console.log('');
    console.log('🎉 Gemini API is working correctly!');

  } catch (error) {
    console.error('❌ Gemini API Error:', error.message);
    console.error('');
    console.error('Possible issues:');
    console.error('1. Invalid API key');
    console.error('2. API key expired');
    console.error('3. Network connectivity issue');
    console.error('4. Gemini service temporarily down');
    console.error('');
    console.error('Full error:', error);
  }
}

testGemini();
