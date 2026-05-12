// scripts/addIngredientTags.js
import { supabase } from '../supabase/supabaseClient.js';
import { inferIngredientTags } from '../utils/geminiAPI.js';

async function addIngredientTagsToRecipes() {
  console.log('🚀 A adicionar ingredient_tags às receitas...');

  // 1. Buscar receitas com ingredient_tags NULL
  const { data, error } = await supabase
    .from('recipes_with_nutrition')
    .select('id, meal_id, name, ingredients, ingredient_tags')
    .is('ingredient_tags', null);

  if (error) {
    console.error('❌ Erro ao buscar receitas:', error);
    return;
  }

  console.log(`📦 ${data.length} receitas para processar`);

  for (let i = 0; i < data.length; i++) {
  const recipe = data[i];
  console.log(`\n[${i + 1}/${data.length}] 🍽️ ${recipe.name}`);

  if (!recipe.ingredients || recipe.ingredients.length === 0) {
    console.log('   ⚠️ Sem ingredientes, a saltar');
    continue;
  }

  if (Array.isArray(recipe.ingredient_tags) && recipe.ingredient_tags.length > 0) {
    console.log('   ✅ Já tem ingredient_tags, a saltar');
    continue;
  }

  // 2. Pedir ao Gemini as tags de ingredientes
  const ingredient_tags = await inferIngredientTags(recipe.ingredients, recipe.name);
  console.log('   🤖 Ingredient tags inferidas:', ingredient_tags);

  // Se deu erro/quota e voltou [], não atualizar para não estragar
  if (!ingredient_tags || ingredient_tags.length === 0) {
    console.log('   ⚠️ Sem tags (possível erro/quota). A saltar update desta receita.');
    continue;
  }

  // 3. Atualizar a linha no Supabase
  const { error: updateError } = await supabase
    .from('recipes_with_nutrition')
    .update({ ingredient_tags })
    .eq('id', recipe.id);

  if (updateError) {
    console.error('   ❌ Erro ao atualizar ingredient_tags:', updateError.message);
  } else {
    console.log('   💾 ingredient_tags guardadas!');
  }

  await new Promise(resolve => setTimeout(resolve, 50)); // Eu ativei o premium, então posso fazer requests mais rápidas
}

  console.log('\n✅ Processo de ingredient_tags concluído!');
}

addIngredientTagsToRecipes().catch(console.error);
