import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

async function checkModels() {
  console.log('🔍 Checking available Gemini models...\n');

  if (!process.env.GEMINI_API_KEY) {
    console.log('❌ GEMINI_API_KEY not found');
    return;
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

  // Try the latest model names
  const modelsToTry = [
    'gemini-pro',
    'gemini-1.5-pro-latest',
    'gemini-1.5-flash-latest',
    'gemini-1.0-pro'
  ];

  for (const modelName of modelsToTry) {
    try {
      console.log(`Testing: ${modelName}...`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("Say 'Hello World' in one word");
      const response = await result.response;
      const text = response.text();
      console.log(`✅ ${modelName} WORKS!`);
      console.log(`   Response: ${text}\n`);
      return modelName; // Return the working model
    } catch (error) {
      console.log(`❌ ${modelName} failed\n`);
    }
  }
  
  console.log('❌ No working models found');
}

checkModels();
