import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY; // Cola a tua key
async function testApiKey() {
  console.log('🔑 Testando API Key do Gemini...\n');
  console.log(`Key (primeiros 10 chars): ${GEMINI_API_KEY.substring(0, 10)}...`);
  console.log(`Key length: ${GEMINI_API_KEY.length} caracteres\n`);
  
  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    console.log('📡 Enviando request para Gemini API...\n');
    
    const result = await model.generateContent('Hello');
    const response = await result.response;
    const text = response.text();
    
    console.log('✅ API KEY FUNCIONA!');
    console.log(`Resposta: ${text}\n`);
    
  } catch (error) {
    console.error('❌ ERRO COMPLETO:\n');
    console.error(error);
  }
}

testApiKey();