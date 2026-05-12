// src/utils/recipeFilters.js

const CONDIMENT_WHITELIST = [
  'salt',
  'pepper',
  'olive oil',
  'oil',
  'sugar',
  'vinegar',
  'soy sauce',
  'garlic',
  'onion',
  'herbs',
  'spices',
  'basil',
  'oregano',
  'paprika'
].map(i => i.toLowerCase().trim());

// Normaliza ingredientes da receita para comparação (lowercase, trim)
export function getNormalizedIngredients(recipe) {
  if (!recipe.ingredients || !Array.isArray(recipe.ingredients)) return [];
  return recipe.ingredients
    .filter(Boolean)
    .map(i => i.toLowerCase().trim());
}

// Verifica se a receita respeita os ingredientes selecionados
export function matchesIngredientFilter(recipe, selectedIngredients, ingredientMode) {
  if (!selectedIngredients || selectedIngredients.length === 0) return true;

  const normalizedIngredients = getNormalizedIngredients(recipe);
  const normalizedSelected = selectedIngredients.map(i => i.toLowerCase().trim());

  // helpers com includes
  const containsAllSelected = normalizedSelected.every(sel =>
    normalizedIngredients.some(ing => ing.includes(sel))
  );

  const containsAnySelected = normalizedSelected.some(sel =>
    normalizedIngredients.some(ing => ing.includes(sel))
  );

  if (ingredientMode === 'strict') {
    // tem TODOS os selecionados e NÃO tem ingredientes fora deles
    if (!containsAllSelected) return false;
    return normalizedIngredients.every(ing =>
      normalizedSelected.some(sel => ing.includes(sel))
    );
  }

  if (ingredientMode === 'base') {
    // tem TODOS os selecionados, mas pode ter extras quaisquer
    return containsAllSelected;
  }

  // flexible: basta conter pelo menos UM
  return containsAnySelected;
}

// Placeholder para alergénios (para já sempre true)
export function matchesAllergenFilter(recipe, selectedAllergens) {
  if (!selectedAllergens || selectedAllergens.length === 0) return true;

  const recipeAllergens = (recipe.allergens || []).map(a => a.toLowerCase().trim());
  const selected = selectedAllergens.map(a => a.toLowerCase().trim());

  const hasForbidden = selected.some(a => recipeAllergens.includes(a));
  return !hasForbidden;
}
