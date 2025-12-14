import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

async function testFinal() {
  console.log('🎉 Final Gemini API Test\n');

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  try {
    console.log('Sending test message to Gemini...\n');
    const result = await model.generateContent("Say 'Hello! I am Gemini AI and I am working perfectly!' in a friendly way.");
    const response = await result.response;
    const text = response.text();

    console.log('✅ SUCCESS! Gemini AI is working!\n');
    console.log('AI Response:');
    console.log('─'.repeat(50));
    console.log(text);
    console.log('─'.repeat(50));
    console.log('\n🎉 Your AI Chat will now work with real Gemini AI!');
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

testFinal();
