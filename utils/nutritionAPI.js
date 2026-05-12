// utils/nutritionAPI.js
const CALORIE_NINJA_API_KEY = import.meta.env.VITE_CALORIE_NINJA_API_KEY;

// Cache para evitar requests repetidos
const nutritionCache = new Map();

export async function fetchNutritionForIngredient(ingredient) {
  const key = ingredient.toLowerCase().trim();
  
  // Verifica cache primeiro
  if (nutritionCache.has(key)) {
    console.log(`✓ Cache hit para: ${ingredient}`);
    return nutritionCache.get(key);
  }

  try {
    console.log(`→ Buscando nutrição para: ${ingredient}`);
    const response = await fetch(
      `https://api.calorieninjas.com/v1/nutrition?query=${encodeURIComponent(ingredient)}`,
      {
        headers: {
          'X-Api-Key': CALORIE_NINJA_API_KEY
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`CalorieNinjas API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.items && data.items.length > 0) {
      const item = data.items[0];
      const nutrition = {
        calories: Math.round(item.calories || 0),
        protein: Math.round(item.protein_g || 0),
        carbs: Math.round(item.carbohydrates_total_g || 0),
        fat: Math.round(item.fat_total_g || 0),
        fat_saturated: Math.round(item.fat_saturated_g || 0),
        fiber: Math.round(item.fiber_g || 0),
        sugar: Math.round(item.sugar_g || 0),
        sodium: Math.round(item.sodium_mg || 0),
        potassium: Math.round(item.potassium_mg || 0),
        cholesterol: Math.round(item.cholesterol_mg || 0)
      };
      
      // Guarda no cache
      nutritionCache.set(key, nutrition);
      return nutrition;
    }
    return null;
  } catch (error) {
    console.error(`❌ Erro ao buscar nutrição para ${ingredient}:`, error);
    return null;
  }
}

export async function calculateRecipeNutrition(ingredients) {
  const totals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fat_saturated: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0,
    potassium: 0,
    cholesterol: 0
  };
  
  // Faz requests com delay entre eles para respeitar rate limits
  for (const ingredient of ingredients) {
    const nutrition = await fetchNutritionForIngredient(ingredient);
    
    if (nutrition) {
      totals.calories += nutrition.calories;
      totals.protein += nutrition.protein;
      totals.carbs += nutrition.carbs;
      totals.fat += nutrition.fat;
      totals.fat_saturated += nutrition.fat_saturated;
      totals.fiber += nutrition.fiber;
      totals.sugar += nutrition.sugar;
      totals.sodium += nutrition.sodium;
      totals.potassium += nutrition.potassium;
      totals.cholesterol += nutrition.cholesterol;
    }
    
    // Delay de 500ms entre requests para não bater no rate limit
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  return totals;
}

// Limpar cache (útil para testes)
export function clearNutritionCache() {
  nutritionCache.clear();
  console.log('🗑️ Cache de nutrição limpo');
}