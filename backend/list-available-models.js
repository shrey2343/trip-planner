import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

async function listModels() {
  const API_KEY = process.env.GEMINI_API_KEY;
  console.log('📋 Listing Available Gemini Models\n');

  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (response.ok && data.models) {
      console.log('✅ Available Models:\n');
      data.models.forEach(model => {
        console.log(`📦 ${model.name}`);
        console.log(`   Display Name: ${model.displayName}`);
        console.log(`   Supported Methods: ${model.supportedGenerationMethods?.join(', ')}`);
        console.log('');
      });
      
      // Find a model that supports generateContent
      const workingModel = data.models.find(m => 
        m.supportedGenerationMethods?.includes('generateContent')
      );
      
      if (workingModel) {
        console.log(`\n✨ Recommended model to use: ${workingModel.name}`);
        console.log(`   (supports generateContent)\n`);
      }
    } else {
      console.log('❌ Error:', data.error);
    }
  } catch (error) {
    console.log('❌ Request failed:', error.message);
  }
}

listModels();
