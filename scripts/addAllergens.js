// scripts/addAllergens.js
/*
import { supabase } from '../supabase/supabaseClient.js';
import { inferAllergens } from '../utils/geminiAPI.js';

async function addAllergensToRecipes() {
  console.log('🚀 A adicionar allergens às receitas...');

  // 1. Buscar receitas sem allergens (null)
  const { data, error } = await supabase
    .from('recipes_with_nutrition')
    .select('id, meal_id, name, ingredients, allergens')
    .is('allergens', null);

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

    // 2. Pedir ao Gemini os alergénios
    const allergens = await inferAllergens(recipe.ingredients, recipe.name);
    console.log('   🤖 Allergens inferidos:', allergens);

    // 3. Atualizar a linha no Supabase
    const { error: updateError } = await supabase
      .from('recipes_with_nutrition')
      .update({ allergens })
      .eq('id', recipe.id);

    if (updateError) {
      console.error('   ❌ Erro ao atualizar allergens:', updateError.message);
    } else {
      console.log('   💾 Allergens guardados!');
    }

    // Pequeno delay para não rebentar rate limit do Gemini
    await new Promise(resolve => setTimeout(resolve, 6000));
  }

  console.log('\n✅ Processo de allergens concluído!');
}

addAllergensToRecipes().catch(console.error);
*/
// scripts/addAllergens.js
import { supabase } from '../supabase/supabaseClient.js';
import { inferAllergens } from '../utils/geminiAPI.js';

async function addAllergensToRecipes() {
  console.log('🚀 A adicionar allergens às receitas...');

  // 1. Buscar só receitas SEM allergens válidos
  // - allergens IS NULL
  // - OU array_length(allergens,1) = 0  (array vazio [])
  const { data, error } = await supabase
    .from('recipes_with_nutrition')
    .select('id, meal_id, name, ingredients, allergens')
    .or('allergens.is.null, array_length(allergens,1).eq.0');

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

    // 2. Pedir ao Gemini os alergénios (só para estas receitas filtradas)
    const allergens = await inferAllergens(recipe.ingredients, recipe.name);
    console.log('   🤖 Allergens inferidos:', allergens);

    // 3. Atualizar a linha no Supabase
    const { error: updateError } = await supabase
      .from('recipes_with_nutrition')
      .update({ allergens })
      .eq('id', recipe.id);

    if (updateError) {
      console.error('   ❌ Erro ao atualizar allergens:', updateError.message);
    } else {
      console.log('   💾 Allergens guardados!');
    }

    // Delay maior para respeitar rate limits
    await new Promise(resolve => setTimeout(resolve, 8000));
  }

  console.log('\n✅ Processo de allergens concluído!');
}

addAllergensToRecipes().catch(console.error);
