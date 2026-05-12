import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  orderBy,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from '../../firebase/firebase';
import { useAuth } from '../../src/AuthContext';
import Button from '../ui/Button';
import { supabase } from '../../supabase/supabaseClient';
import { fetchNutritionForIngredient } from '../../utils/nutritionAPI';
import { normalizeIngredientSearch } from '../../utils/geminiAPI';

const typeLabelMap = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack_morning: 'Morning Snack',
  snack_afternoon: 'Afternoon Snack',
  snack_evening: 'Evening Snack',
};

function formatMealType(type) {
  return typeLabelMap[type] || '—';
}

function makeMealId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `meal_${Date.now()}`;
}

function makeItemId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `item_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function emptyItem() {
  return {
    id: makeItemId(),
    source: 'manual',      // 'recipe' | 'manual' | 'api'
    recipe_id: null,
    servings: 1,           // só faz sentido quando for recipe
    quantity: '',          // ex: 100
    unit: 'g',             // 'g' | 'ml' | 'oz' | 'lb'
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    recipeSearch: '',
    recipeDropdownOpen: false,
  };
}

export default function MealLogger({ onMealsChanged }) {
  const { user } = useAuth();
  const userId = user?.uid;

  const [mealLoggerOpen, setMealLoggerOpen] = useState(true);

  const [days, setDays] = useState({});

  const [isAddingMeal, setIsAddingMeal] = useState(false);
  const [mealDate, setMealDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [mealType, setMealType] = useState('breakfast');
  const [mealTime, setMealTime] = useState('');
  const [mealLabel, setMealLabel] = useState('');
  const [items, setItems] = useState([emptyItem()]);
  const [isSavingMeal, setIsSavingMeal] = useState(false);
  const [isCalculatingItem, setIsCalculatingItem] = useState(null);

  const [recipes, setRecipes] = useState([]);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(false);

  // Firestore: carregar dias
  useEffect(() => {
    if (!userId) {
      setDays({});
      return;
    }

    const loadDays = async () => {
      try {
        const daysRef = collection(db, 'users', userId, 'mealDays');
        const q = query(daysRef, orderBy('date', 'desc'));
        const snap = await getDocs(q);

        const byDate = {};
        snap.docs.forEach((docSnap) => {
          const data = docSnap.data();
          if (!data.date) return;
          byDate[data.date] = data.meals || [];
        });

        setDays(byDate);
      } catch (err) {
        console.error('Erro ao carregar mealDays do Firestore:', err);
      }
    };

    loadDays();
  }, [userId]);

  // Supabase: carregar receitas
  useEffect(() => {
    const loadRecipes = async () => {
      try {
        setIsLoadingRecipes(true);

        const { data, error } = await supabase
          .from('recipes_with_nutrition')
          .select('id, name, calories, protein, carbs, fat, servings');

        if (error) {
          console.error('Erro ao carregar receitas:', error);
          return;
        }

        setRecipes(data || []);
      } catch (err) {
        console.error('Erro inesperado ao carregar receitas:', err);
      } finally {
        setIsLoadingRecipes(false);
      }
    };

    loadRecipes();
  }, []);

  function computeMealTotals(mealItems) {
    return mealItems.reduce(
      (acc, item) => ({
        calories: acc.calories + (Number(item.calories) || 0),
        protein: acc.protein + (Number(item.protein) || 0),
        fat: acc.fat + (Number(item.fat) || 0),
        carbs: acc.carbs + (Number(item.carbs) || 0),
      }),
      { calories: 0, protein: 0, fat: 0, carbs: 0 }
    );
  }

  const handleAddMeal = async () => {
  if (!userId) {
    alert('Precisas de estar logado para adicionar meals.');
    return;
  }

  if (!mealDate) {
    alert('Escolhe uma data.');
    return;
  }

  const validItems = items.filter(
    (it) => (it.recipeSearch || '').trim() !== ''
  );
  if (validItems.length === 0) {
    alert('Adiciona pelo menos um item na refeição.');
    return;
  }

  const dateKey = mealDate;

  try {
    setIsSavingMeal(true);

    const existingMealsForDay = days[dateKey] || [];
    const sameTypeCount = existingMealsForDay.filter(
      (m) => m.type === mealType
    ).length;
    const index = sameTypeCount + 1;

    const totals = computeMealTotals(validItems);

    const newMeal = {
      id: makeMealId(),
      type: mealType,
      index,
      time: mealTime || null,
      label: mealLabel.trim() || null,
      items: validItems.map(
        ({ recipeSearch, recipeDropdownOpen, ...rest }) => ({
          ...rest,
          description: recipeSearch,
        })
      ),
      totals,
    };

    const dayRef = doc(db, 'users', userId, 'mealDays', dateKey);
    const daySnap = await getDoc(dayRef);

    if (!daySnap.exists()) {
      await setDoc(dayRef, {
        date: dateKey,
        meals: [newMeal],
      });
    } else {
      const existing = daySnap.data().meals || [];
      await updateDoc(dayRef, {
        meals: [...existing, newMeal],
      });
    }

    setDays((prev) => ({
      ...prev,
      [dateKey]: [...(prev[dateKey] || []), newMeal],
    }));

    // 👇 dispara refresh no Nutrition Summary
    if (typeof onMealsChanged === 'function') {
      onMealsChanged();
    }

    setItems([emptyItem()]);
    setMealTime('');
    setMealType('breakfast');
    setMealLabel('');
    setIsAddingMeal(false);
  } catch (err) {
    console.error('Erro ao guardar meal no Firestore:', err);
    alert('Erro ao guardar meal.');
  } finally {
    setIsSavingMeal(false);
  }
};


  const handleCancelAdd = () => {
    setIsAddingMeal(false);
    setItems([emptyItem()]);
    setMealTime('');
    setMealType('breakfast');
    setMealLabel('');
  };

  const handleDeleteMeal = async (dateKey, mealId) => {
    
    if (!userId) return;

    const dayMeals = days[dateKey] || [];
    const updatedMeals = dayMeals.filter((m) => m.id !== mealId);

    try {
      const dayRef = doc(db, 'users', userId, 'mealDays', dateKey);

      if (updatedMeals.length === 0) {
        await deleteDoc(dayRef);
        setDays((prev) => {
          const clone = { ...prev };
          delete clone[dateKey];
          return clone;
        });
        if (typeof onMealsChanged === 'function') {
        onMealsChanged();
        }
      } else {
        await updateDoc(dayRef, { meals: updatedMeals });
        setDays((prev) => ({
          ...prev,
          [dateKey]: updatedMeals,
        }));
      }
    } catch (err) {
      console.error('Erro ao remover meal do Firestore:', err);
      alert('Erro ao remover meal.');
    }
  };

  const handleItemFieldChange = (itemId, field, value) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === itemId
          ? {
              ...it,
              [field]:
                field === 'servings' ||
                field === 'calories' ||
                field === 'protein' ||
                field === 'fat' ||
                field === 'carbs' ||
                field === 'quantity'
                  ? value === '' ? '' : Number(value)
                  : value,
            }
          : it
      )
    );
  };

  const handleItemToggleDropdown = (itemId, open) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === itemId ? { ...it, recipeDropdownOpen: open } : it
      )
    );
  };

  const handleAddItemRow = () => {
    setItems((prev) => [...prev, emptyItem()]);
  };

  const handleRemoveItemRow = (itemId) => {
    setItems((prev) => prev.filter((it) => it.id !== itemId));
  };

  // Calcular macros de 1 item via CalorieNinjas
  const handleCalculateItem = async (itemId) => {
  const item = items.find((it) => it.id === itemId);
  if (!item) return;

  const baseText = (item.recipeSearch || '').trim();
  if (!baseText) {
    alert(
      'Escreve primeiro o que comeste no campo de descrição (ex: "ovo", "2 ovos", "ovo mexido").'
    );
    return;
  }

  // 1) monta query PT: quantidade + unidade + texto
  let queryPt = baseText;
  if (item.quantity && item.unit) {
    queryPt = `${item.quantity} ${item.unit} ${baseText}`; // ex: "2 unidade ovo", "100 g ovo"
  }

  // 2) normaliza/traduz com Gemini
  let queryEn = queryPt;
  try {
    const normalized = await normalizeIngredientSearch(queryPt);
    if (normalized) queryEn = normalized;
  } catch (e) {
    console.warn('⚠️ Gemini falhou, a usar texto original:', e);
    queryEn = queryPt;
  }

  try {
    setIsCalculatingItem(itemId);

    // 3) chama CalorieNinjas com texto já em EN
    const baseNutrition = await fetchNutritionForIngredient(queryEn);
    if (!baseNutrition) {
      alert('Não encontrei info nutricional para isso.');
      return;
    }

    const calories = baseNutrition.calories;
    const protein = baseNutrition.protein;
    const carbs = baseNutrition.carbs;
    const fat = baseNutrition.fat;

    setItems((prev) =>
      prev.map((it) =>
        it.id === itemId
          ? {
              ...it,
              source: 'api',
              calories,
              protein,
              carbs,
              fat,
            }
          : it
      )
    );
  } catch (err) {
    console.error('Erro ao calcular macros:', err);
    alert('Erro ao calcular macros.');
  } finally {
    setIsCalculatingItem(null);
  }
};


  // Aplicar receita do Supabase num item (aqui faz sentido usar servings)
  const applyRecipeToItem = (itemId, recipe) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it;

        const defaultServings = Number(recipe.servings) || 1;
        const servings = Number(it.servings) || 1;
        const factor = servings / defaultServings;

        const calories = Math.round((Number(recipe.calories) || 0) * factor);
        const protein = Math.round((Number(recipe.protein) || 0) * factor);
        const carbs = Math.round((Number(recipe.carbs) || 0) * factor);
        const fat = Math.round((Number(recipe.fat) || 0) * factor);

        return {
          ...it,
          source: 'recipe',
          recipe_id: recipe.id,
          calories,
          protein,
          carbs,
          fat,
          recipeSearch: recipe.name,
          recipeDropdownOpen: false,
        };
      })
    );
  };

  const renderRecipeDropdown = (item) => {
    if (!item.recipeDropdownOpen) return null;

    const query = item.recipeSearch.toLowerCase().trim();

    const filtered =
      query.length === 0
        ? recipes.slice(0, 10)
        : recipes
            .filter((r) => r.name.toLowerCase().includes(query))
            .slice(0, 10);

    if (filtered.length === 0) {
      return (
        <div
          style={{
            position: 'absolute',
            zIndex: 20,
            background: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: '4px',
            marginTop: '0.25rem',
            padding: '0.25rem 0.5rem',
            fontSize: '0.85rem',
            color: '#999',
          }}
        >
          No recipes found. You can use "Calcular" or colocar macros manualmente.
        </div>
      );
    }

    return (
      <div
        style={{
          position: 'absolute',
          zIndex: 20,
          background: 'var(--bg)',
          border: '1px solid var(--border)',
          borderRadius: '4px',
          marginTop: '0.25rem',
          maxHeight: '200px',
          overflowY: 'auto',
          width: '100%',
        }}
      >
        {filtered.map((recipe) => (
          <button
            key={recipe.id}
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              applyRecipeToItem(item.id, recipe);
            }}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'left',
              padding: '0.25rem 0.5rem',
              fontSize: '0.85rem',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
            }}
          >
            <div style={{ fontWeight: 500 }}>{recipe.name}</div>
            <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>
              {recipe.calories} kcal · {recipe.protein}g P · {recipe.carbs}g C ·{' '}
              {recipe.fat}g F
            </div>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="panel">
      <button
        type="button"
        className="panel-header clickable"
        onClick={() => setMealLoggerOpen((prev) => !prev)}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          marginBottom: '0.5rem',
        }}
      >
        <h3 className="panel-title">Meal Logger</h3>
        <span style={{ fontSize: '0.9rem', opacity: 0.7 }}>
          {mealLoggerOpen ? 'Hide' : 'Show'}
        </span>
      </button>

      <div className={`panel-body ${mealLoggerOpen ? 'open' : ''}`}>
        {Object.keys(days).length === 0 && (
          <div
            style={{
              color: '#999',
              fontSize: '.9rem',
              marginBottom: '.5rem',
            }}
          >
            No meals logged yet.
          </div>
        )}

        {Object.entries(days).map(([dateKey, meals]) => (
          <div key={dateKey} style={{ marginTop: '0.75rem' }}>
            <h4 style={{ marginBottom: '0.25rem', fontWeight: 600 }}>
              {dateKey}
            </h4>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Time</th>
                    <th>Meal</th>
                    <th>Calories</th>
                    <th>Protein</th>
                    <th>Fat</th>
                    <th>Carbs</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {meals.map((meal) => (
                    <tr key={meal.id}>
                      <td>{formatMealType(meal.type)}</td>
                      <td>{meal.time || '—'}</td>
                      <td>
                        {meal.label ||
                          meal.items?.map((it) => it.description).join(', ') ||
                          '—'}
                      </td>
                      <td>{meal.totals?.calories ?? 0}</td>
                      <td>{meal.totals?.protein ?? 0}g</td>
                      <td>{meal.totals?.fat ?? 0}g</td>
                      <td>{meal.totals?.carbs ?? 0}g</td>
                      <td>
                        <Button
                          variant="ghost"
                          onClick={() => handleDeleteMeal(dateKey, meal.id)}
                        >
                          ✕
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        {!isAddingMeal && (
          <Button
            variant="outline"
            className="mt-2"
            style={{ width: '100%' }}
            onClick={() => setIsAddingMeal(true)}
          >
            Add New Meal
          </Button>
        )}

        {isAddingMeal && (
          <div
            style={{
              marginTop: '0.75rem',
              padding: '0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              display: 'grid',
              gap: '0.5rem',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: '0.5rem',
              }}
            >
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={mealDate}
                  onChange={(e) => setMealDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Meal type</label>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack_morning">Morning Snack</option>
                  <option value="snack_afternoon">Afternoon Snack</option>
                  <option value="snack_evening">Evening Snack</option>
                </select>
              </div>

              <div className="form-group">
                <label>Time (optional)</label>
                <input
                  type="time"
                  value={mealTime}
                  onChange={(e) => setMealTime(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Meal label (optional)</label>
                <input
                  type="text"
                  value={mealLabel}
                  onChange={(e) => setMealLabel(e.target.value)}
                  placeholder="ex: Leite + ovos + pão"
                />
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '0.5rem',
              }}
            >
              <span style={{ fontWeight: 600 }}>Items in this meal</span>
              <Button variant="outline" size="sm" onClick={handleAddItemRow}>
                + Add item
              </Button>
            </div>

            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                    padding: '0.5rem',
                    display: 'grid',
                    gap: '0.5rem',
                  }}
                >
                  {/* linha descrição + quantidade/unidade + botões */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '2fr 1fr 1fr',
                      gap: '0.5rem',
                    }}
                  >
                    <div
                      className="form-group"
                      style={{ position: 'relative' }}
                    >
                      <label>Description / recipe</label>
                      <input
                        type="text"
                        value={item.recipeSearch}
                        onChange={(e) =>
                          handleItemFieldChange(
                            item.id,
                            'recipeSearch',
                            e.target.value
                          )
                        }
                        onFocus={() => handleItemToggleDropdown(item.id, true)}
                        onBlur={() =>
                          setTimeout(
                            () => handleItemToggleDropdown(item.id, false),
                            150
                          )
                        }
                        placeholder="escreve o nome da receita ou do alimento"
                      />
                      {item.recipeDropdownOpen && (
                        <div style={{ width: '100%' }}>
                          {renderRecipeDropdown(item)}
                        </div>
                      )}
                    </div>

                    <div className="form-group">
                      <label>Quantity</label>
                      <div
                        style={{
                          display: 'flex',
                          gap: '0.25rem',
                          alignItems: 'center',
                        }}
                      >
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={item.quantity}
                          onChange={(e) =>
                            handleItemFieldChange(
                              item.id,
                              'quantity',
                              e.target.value
                            )
                          }
                          style={{ width: '70%' }}
                        />
                        <select
                          value={item.unit}
                          onChange={(e) =>
                            handleItemFieldChange(
                              item.id,
                              'unit',
                              e.target.value
                            )
                          }
                          style={{ width: '30%' }}
                        >
                          <option value="g">g</option>
                          <option value="ml">ml</option>
                          <option value="oz">oz</option>
                          <option value="lb">lb</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>&nbsp;</label>
                      <div
                        style={{
                          display: 'flex',
                          gap: '0.25rem',
                          alignItems: 'center',
                        }}
                      >
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isCalculatingItem === item.id}
                          onClick={() => handleCalculateItem(item.id)}
                        >
                          {isCalculatingItem === item.id
                            ? 'Calculating...'
                            : 'Calcular'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveItemRow(item.id)}
                        >
                          ✕
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* linha servings só relevante para receitas */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 3fr',
                      gap: '0.5rem',
                    }}
                  >
                    <div className="form-group">
                      <label>Servings (for recipe)</label>
                      <input
                        type="number"
                        min={0}
                        step={0.25}
                        value={item.servings}
                        onChange={(e) =>
                          handleItemFieldChange(
                            item.id,
                            'servings',
                            e.target.value
                          )
                        }
                      />
                    </div>

                    {/* macros */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns:
                          'repeat(4, minmax(0, 1fr))',
                        gap: '0.5rem',
                      }}
                    >
                      <div className="form-group">
                        <label>Calories</label>
                        <input
                          type="number"
                          value={item.calories}
                          onChange={(e) =>
                            handleItemFieldChange(
                              item.id,
                              'calories',
                              e.target.value
                            )
                          }
                        />
                      </div>
                      <div className="form-group">
                        <label>Protein (g)</label>
                        <input
                          type="number"
                          value={item.protein}
                          onChange={(e) =>
                            handleItemFieldChange(
                              item.id,
                              'protein',
                              e.target.value
                            )
                          }
                        />
                      </div>
                      <div className="form-group">
                        <label>Fat (g)</label>
                        <input
                          type="number"
                          value={item.fat}
                          onChange={(e) =>
                            handleItemFieldChange(
                              item.id,
                              'fat',
                              e.target.value
                            )
                          }
                        />
                      </div>
                      <div className="form-group">
                        <label>Carbs (g)</label>
                        <input
                          type="number"
                          value={item.carbs}
                          onChange={(e) =>
                            handleItemFieldChange(
                              item.id,
                              'carbs',
                              e.target.value
                            )
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                gap: '0.5rem',
                marginTop: '0.5rem',
              }}
            >
              <Button
                variant="primary"
                style={{ flex: 1 }}
                disabled={isSavingMeal}
                onClick={(e) => {
                  e.preventDefault();
                  handleAddMeal();
                }}
              >
                {isSavingMeal ? 'Saving...' : 'Save meal'}
              </Button>
              <Button
                variant="ghost"
                style={{ flex: 1 }}
                onClick={handleCancelAdd}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
