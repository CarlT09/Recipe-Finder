import { GoogleGenAI } from '@google/genai';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

// VALIDAÇÃO 1: Normaliza e valida lista de ingredientes
export async function validateIngredients(ingredients, recipeName) {
  try {
    const prompt = `
You are a nutrition expert. Analyze this recipe's ingredients list.

Recipe: ${recipeName}
Ingredients: ${ingredients.join(', ')}

Tasks:
1. Remove duplicate ingredients (e.g., "butter" and "unsalted butter" → keep only one)
2. Normalize ingredient names (e.g., "puff pastry" → "pastry")
3. Remove extremely vague ingredients (e.g., "to serve", "to taste")
4. Keep only real food ingredients

Return ONLY a JSON array of cleaned ingredients, nothing else.
Do not wrap the JSON in Markdown code blocks.
Example: ["chicken breast", "rice", "tomato", "onion"]
`;

    const response = await ai.models.generateContent({
       model: 'gemini-2.5-flash-lite',
      contents: prompt,
    });

    let text = (response.text || '').trim();

    // limpar `````` usando split/join (sem regex)
    text = text
      .split('```json').join('')
      .split('```JSON').join('')
      .split('```').join('')
      .trim();

    // DEBUG opcional:
    // console.log('DEBUG GEMINI INGREDIENTS:', text);

    const cleanedIngredients = JSON.parse(text);

    console.log(`   🤖 Gemini: ${ingredients.length} → ${cleanedIngredients.length} ingredientes`);
    return cleanedIngredients;
  } catch (error) {
    console.error(`   ⚠️ Erro Gemini validação ingredientes:`, error.message);
    return ingredients;
  }
}

// VALIDAÇÃO 2: Valida valores nutricionais calculados
export async function validateNutrition(nutrition, ingredients, recipeName) {
  try {
    const prompt = `
You are a nutrition expert. Validate these nutritional values for a recipe.

Recipe: ${recipeName}
Ingredients: ${ingredients.join(', ')}

Calculated nutrition (per ENTIRE recipe):
- Calories: ${nutrition.calories} kcal
- Protein: ${nutrition.protein}g
- Carbs: ${nutrition.carbs}g
- Fat: ${nutrition.fat}g

Tasks:
1. Check if values are INFLATED or UNREALISTIC
2. Estimate REALISTIC values for the ENTIRE recipe (not per serving)
3. Consider that CalorieNinjas sometimes returns values for 100g instead of the actual amount

Return ONLY a JSON object with corrected values.
Do not wrap the JSON in Markdown code blocks.
Format exactly like this:
{
  "calories": <number>,
  "protein": <number>,
  "carbs": <number>,
  "fat": <number>,
  "fat_saturated": <number>,
  "fiber": <number>,
  "sugar": <number>,
  "sodium": <number>,
  "potassium": <number>,
  "cholesterol": <number>,
  "adjusted": <boolean>
}

If values are reasonable, return the same values with "adjusted": false.
If you adjusted them, set "adjusted": true.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
    });

    let text = (response.text || '').trim();

    text = text
      .split('```json').join('')
      .split('```JSON').join('')
      .split('```').join('')
      .trim();

    // DEBUG opcional:
    // console.log('DEBUG GEMINI NUTRITION:', text);

    const validatedNutrition = JSON.parse(text);

    if (validatedNutrition.adjusted) {
      console.log(`   🤖 Gemini ajustou: ${nutrition.calories} → ${validatedNutrition.calories} kcal`);
    } else {
      console.log(`   ✅ Gemini: valores corretos`);
    }

    return validatedNutrition;
  } catch (error) {
    console.error(`   ⚠️ Erro Gemini validação nutrição:`, error.message);
    return { ...nutrition, adjusted: false };
  }
}

export async function inferAllergens(ingredients, recipeName) {
  try {
    const prompt = `
You are a food allergen classifier.

Given this recipe name and its cleaned ingredients list, identify which common allergens it contains.

Recipe: ${recipeName}
Ingredients: ${ingredients.join(', ')}

Use ONLY this fixed list of allergen IDs:
["gluten","peanuts","lactose","shellfish","soy","eggs","sesame","tree_nuts"]

Rules:
- Return ONLY a JSON array with zero or more of these IDs.
- If no allergen applies, return [].
- Do NOT include any explanation or extra text.
- Do NOT wrap the JSON in Markdown code blocks.

Example outputs:
["gluten","eggs"]
[]
["lactose","tree_nuts"]
`.trim();

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
    });

    let text = (response.text || '').trim();

    // remover `````` se vierem
    text = text
      .split('```').join('')
      .split('```JSON').join('')
      .split('```json').join('')
      .trim();

    const allergens = JSON.parse(text);

    if (Array.isArray(allergens)) {
      console.log(`   🤖 Gemini allergens para "${recipeName}":`, allergens);
      return allergens;
    }

    return [];
  } catch (error) {
    console.error('   ⚠️ Erro Gemini inferAllergens:', error.message);
    return [];
  }
}

// CLASSIFICAÇÃO: Tags de categorias de ingredientes (meat, grain, dairy, etc.)
export async function inferIngredientTags(ingredients, recipeName) {
  try {
    const prompt = `
You are a nutrition and cooking expert.

Given the recipe name and its cleaned ingredient list, classify the recipe into high-level ingredient categories.

Recipe: ${recipeName}
Ingredients: ${ingredients.join(', ')}

Use ONLY this fixed list of tags (lowercase):
["meat","fish","seafood","egg","dairy","cheese","grain","pasta","bread","rice","legume","nut","seed","vegetable","fruit","herb","spice","oil","sauce","sweetener","condiment","other"]

Tasks:
1. Decide which of these tags apply to the recipe based on its main ingredients.
2. Return ONLY a JSON array of tags, no explanations, no extra text.
3. If none apply, return [].

Examples of valid outputs:
["meat","vegetable","sauce"]
["grain","dairy"]
[]
`.trim();

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
    });

    let text = (response.text || '').trim();

    // limpar possíveis ```
    text = text
      .split('```json').join('')
      .split('```JSON').join('')
      .split('```').join('')
      .trim();

    const tags = JSON.parse(text);

    if (Array.isArray(tags)) {
      console.log(`   🤖 Ingredient tags para "${recipeName}":`, tags);
      return tags;
    }

    return [];
  } catch (error) {
    console.error('   ⚠️ Erro Gemini inferIngredientTags:', error.message);
    return [];
  }
}

export async function estimateRecipePrice(ingredients, measures, recipeName) {
  try {
    const items = ingredients.map((ing, idx) => {
      const measure = measures && measures[idx] ? measures[idx] : '';
      return `${measure} ${ing}`.trim();
    });

    const prompt = `
You are estimating a rough supermarket cost for a recipe in Portugal (2025).
You do NOT have access to real supermarket prices, so you must give only a rough estimate.

Recipe: ${recipeName}
Ingredients with measures:
${items.map(i => `- ${i}`).join('\n')}

Tasks:
1. Estimate the approximate TOTAL cost in euros for buying the ingredients needed for this recipe.
2. Estimate the approximate cost PER SERVING in euros.
3. Assume a reasonable number of servings if it is not specified.

Return ONLY a JSON object, no extra text, no markdown.
Format exactly like this:
{
  "total_cost_eur": <number>,
  "cost_per_serving_eur": <number>
}
`.trim();

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
    });

    let text = (response.text || '').trim();

    // limpar ``` se vierem
    text = text
      .split('```json').join('')
      .split('```JSON').join('')
      .split('```').join('')
      .trim();

    const obj = JSON.parse(text);

    if (typeof obj.total_cost_eur === 'number') {
      console.log(`   🤖 Gemini price "${recipeName}": ~€${obj.total_cost_eur.toFixed(2)}`);
      return obj;
    }

    // fallback simples se vier algo estranho
    return {
      total_cost_eur: null,
      cost_per_serving_eur: null,
    };
  } catch (error) {
    console.error('   ⚠️ Erro Gemini estimateRecipePrice:', error.message);
    return {
      total_cost_eur: null,
      cost_per_serving_eur: null,
    };
  }
}

export async function estimateServings(ingredients, measures, recipeName) {
  try {
    const items = ingredients.map((ing, idx) => {
      const measure = measures && measures[idx] ? measures[idx] : '';
      return `${measure} ${ing}`.trim();
    });

    const prompt = `
You are a recipe analyst. Based on the following ingredients and their quantities, estimate how many servings (people) this recipe serves.

Recipe: "${recipeName}"
Ingredients:
${items.map((item, i) => `${i + 1}. ${item}`).join('\n')}

Return ONLY a valid JSON object (no markdown, no extra text):
{
  "servings": <number between 1 and 12>
}

Consider typical portion sizes for a meal. If unsure, use standard cookbook assumptions (e.g., 200g protein per person, 300g vegetables, etc.).
    `.trim();

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-lite',
      contents: prompt,
    });

    let text = (response.text || '').trim();

    // limpar ```
    text = text
      .split('```json').join('')
      .split('```JSON').join('')
      .split('```').join('')
      .trim();

    const obj = JSON.parse(text);

    if (typeof obj.servings === 'number' && obj.servings >= 1 && obj.servings <= 12) {
      console.log(`   🤖 Gemini servings: ${obj.servings}`);
      return obj.servings;
    }

    console.warn(`   ⚠️ Servings fora do range, a usar default 2`);
    return 2;
  } catch (error) {
    console.error(`   ⚠️ Erro Gemini estimateServings:`, error?.message || error);
    return 2;
  }
}

// SEARCH: normaliza query de ingredientes multi-língua para inglês
export async function normalizeIngredientSearch(query) {
  try {
    const prompt = `
You are a culinary translator and search normalizer.

Task:
- Take a user ingredient search query that may contain multiple languages (Portuguese, Spanish, French, etc.).
- Convert it into a concise list of ingredient keywords in ENGLISH.
- Keep only actual ingredient nouns, no verbs, no extra text.
- Remove words like "recipe", "easy", "healthy", "for dinner", etc.
- Output MUST be a single comma-separated list, no numbering, no bullets.

User query:
"${query}"

Output examples:
"chicken breast, rice, tomato, garlic"
"salmon, lemon, dill"
"rice, beans"

Return ONLY the comma-separated list. No explanations, no JSON, no markdown.
`.trim();

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
    });

    let text =
      typeof response.text === 'function'
        ? response.text().trim()
        : (response.text || '').trim();

    // limpar ``` e variantes, caso o modelo desobedeça
    text = text
      .split('```').join('')
      .split('```JSON').join('')
      .split('```').join('')
      .trim();

    // segurança: se vier vazio, usa a query original
    if (!text) {
      console.warn('   ⚠️ Gemini normalizeIngredientSearch devolveu vazio, fallback para query original');
      return query;
    }

    console.log('   🤖 Gemini normalized search:', `"${query}" -> "${text}"`);
    return text;
  } catch (error) {
    console.error('   ⚠️ Erro Gemini normalizeIngredientSearch:', error?.message || error);
    // fallback: não partir a pesquisa, usar query original
    return query;
  }
}