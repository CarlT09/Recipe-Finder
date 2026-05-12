// scripts/seedServings.js
import { supabase } from '../supabase/supabaseClient.js';
import { estimateServings } from '../utils/geminiAPI.js';

async function processRecipeServings(recipe, index, total) {
  console.log(`\n[${index}/${total}] 🍽️  Estimando servings para: ${recipe.name}`);

  const servings = await estimateServings(
    recipe.ingredients || [],
    recipe.measures || [],
    recipe.name
  );

  await new Promise(resolve => setTimeout(resolve, 1000)); // Rate limit Gemini

  if (servings == null) {
    console.warn(`   ⚠️ Estimativa falhada, a saltar...`);
    return;
  }

  const { error } = await supabase
    .from('recipes_with_nutrition')
    .update({ servings })
    .eq('id', recipe.id);

  if (error) {
    console.error(`   ❌ Erro ao atualizar servings:`, error.message);
  } else {
    console.log(`   💾 Guardado: ${servings} servings`);
  }
}

async function seedServings() {
  console.log('🚀 Iniciando seed de servings...\n');

  const { data: recipes, error } = await supabase
    .from('recipes_with_nutrition')
    .select('id, name, ingredients, measures')
    .is('servings', null); // só receitas sem servings

  if (error) {
    console.error('❌ Erro ao buscar receitas:', error.message);
    return;
  }

  console.log(`✅ Total de receitas encontradas: ${recipes.length}`);
  console.log(`\n🔄 Processando receitas com Gemini...\n`);
  console.log(`⚠️ AVISO: Este processo faz 1 chamada Gemini por receita\n`);

  const startTime = Date.now();

  for (let i = 0; i < recipes.length; i++) {
    await processRecipeServings(recipes[i], i + 1, recipes.length);
  }

  const endTime = Date.now();
  const duration = Math.round((endTime - startTime) / 1000 / 60);

  console.log(`\n\n🎉 SEED DE SERVINGS COMPLETO!`);
  console.log(`✅ ${recipes.length} receitas com servings preenchido`);
  console.log(`⏱️ Tempo total: ${duration} minutos`);
  console.log(`\n💾 Verifica a coluna "servings" no Supabase!\n`);
}

seedServings().catch(console.error);
