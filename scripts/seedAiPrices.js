// scripts/seedAiPrices.js
import { supabase } from '../supabase/supabaseClient.js';
import { estimateRecipePrice } from '../utils/geminiAPI.js';

async function processRecipePrice(recipe, index, total) {
  console.log(`\n[${index}/${total}] 💰 Estimando preço para: ${recipe.name}`);

  const estimate = await estimateRecipePrice(
    recipe.ingredients || [],
    recipe.measures || [],
    recipe.name
  );

  if (estimate.total_cost_eur == null) {
    console.warn(`   ⚠️ Estimativa falhada, a saltar...`);
    return;
  }

  const { error } = await supabase
    .from('recipes_with_nutrition')
    .update({
      ai_price: estimate.total_cost_eur,
      ai_price_per_serving: estimate.cost_per_serving_eur
    })
    .eq('id', recipe.id);

  if (error) {
    console.error(`   ❌ Erro ao atualizar ai_price:`, error.message);
  } else {
    console.log(
      `   ✅ Guardado: ~€${estimate.total_cost_eur.toFixed(2)} (≈ €${estimate.cost_per_serving_eur.toFixed(2)}/dose)`
    );
  }
}

async function seedAiPrices() {
  console.log('🚀 Iniciando seed de preços IA...\n');

  const { data: recipes, error } = await supabase
    .from('recipes_with_nutrition')
    .select('id, name, ingredients, measures')
    .is('ai_price', null); // só receitas sem preço IA

  if (error) {
    console.error('❌ Erro ao buscar receitas:', error.message);
    return;
  }

  console.log(`📦 ${recipes.length} receitas para estimar preço\n`);
  console.log('⚠️ AVISO: Este processo faz 1 chamada Gemini por receita\n');

  const startTime = Date.now();

  for (let i = 0; i < recipes.length; i++) {
    await processRecipePrice(recipes[i], i + 1, recipes.length);
    // pequeno intervalo para não sobrecarregar o modelo
    await new Promise(resolve => setTimeout(resolve, 500)); // 1s
  }

  const endTime = Date.now();
  const duration = Math.round((endTime - startTime) / 1000 / 60);

  console.log(`\n🎉 SEED DE PREÇOS COMPLETO!`);
  console.log(`✅ ${recipes.length} receitas com ai_price preenchido`);
  console.log(`⏱️ Tempo total: ${duration} minutos\n`);
}

seedAiPrices().catch(console.error);
