import { useState, useEffect, useRef } from 'react';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import IngredientsOverlay from '../../components/IngredientsOverlay/IngredientsOverlay';
import { matchesIngredientFilter, matchesAllergenFilter } from '../../utils/recipeFilters';
import { normalizeIngredientSearch } from '../../utils/geminiAPI';


// Firebase + Auth
import { useAuth } from '../../src/AuthContext';
import { db } from '../../firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';

// ---- helpers para pesquisa por ingredientes/tags ----
function parseIngredientSearch(query) {
  if (!query) return [];
  return query
    .toLowerCase()
    .split(/[,&]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function recipeMatchesIngredientSearch(recipe, searchTokens) {
  if (!searchTokens.length) return true;

  const ing = (recipe.ingredients || []).map((i) => i.toLowerCase().trim());
  const tags = (recipe.ingredient_tags || []).map((t) => t.toLowerCase().trim());

  return searchTokens.every(
    (token) => ing.some((i) => i.includes(token)) || tags.some((t) => t.includes(token)),
  );
}

function formatLabel(id) {
  return id
    .replace(/_/g, ' ')
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function Recipes({ recipes, savedRecipes, toggleSaveRecipe, setSelectedRecipe, loading }) {
  // ============================================================
  // STATES LOCAIS (UI / filtros)
  // ============================================================
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showPerServing, setShowPerServing] = useState(false);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [ingredientsOverlayOpen, setIngredientsOverlayOpen] = useState(false);
  const [ingredientMode, setIngredientMode] = useState('flexible');
  const [calorieMin, setCalorieMin] = useState(0);
  const [calorieMax, setCalorieMax] = useState(5000);
  const [priceMax, setPriceMax] = useState(100);
  const [selectedAllergens, setSelectedAllergens] = useState([]);
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [showIngredientModes, setShowIngredientModes] = useState(false);
  const [isModesVisible, setIsModesVisible] = useState(false);


  const dropdownRef = useRef(null);
  const carouselRef = useRef(null);

  // Auth + goal do utilizador
  const { user } = useAuth();
  const userId = user?.uid;

  const [userGoal, setUserGoal] = useState('Cut');
  const [targetCalories, setTargetCalories] = useState(null);

  // Paginação
  const [currentPage, setCurrentPage] = useState(1);
  const RECIPES_PER_PAGE = 9;

  // ============================================================
  // USEEFFECTS
  // ============================================================

  // Drag scroll no carousel - só corre 1x ao montar
  useEffect(() => {
    const slider = carouselRef.current;
    if (!slider) return;

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let lastX = 0;
    let velocity = 0;
    let frame;

    const step = () => {
      if (Math.abs(velocity) < 0.1) return;
      slider.scrollLeft += velocity;
      velocity *= 0.95;
      frame = requestAnimationFrame(step);
    };

    const mouseDown = (e) => {
      isDown = true;
      slider.classList.add('dragging');
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
      lastX = e.pageX;
      velocity = 0;
      cancelAnimationFrame(frame);
    };

    const mouseUp = () => {
      if (!isDown) return;
      isDown = false;
      slider.classList.remove('dragging');
      requestAnimationFrame(step);
    };

    const mouseLeave = () => {
      if (!isDown) return;
      isDown = false;
      slider.classList.remove('dragging');
      requestAnimationFrame(step);
    };

    const mouseMove = (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX;
      const delta = x - lastX;
      lastX = x;

      slider.scrollLeft -= delta;
      velocity = delta * 2;
    };

    slider.addEventListener('mousedown', mouseDown);
    slider.addEventListener('mouseup', mouseUp);
    slider.addEventListener('mouseleave', mouseLeave);
    slider.addEventListener('mousemove', mouseMove);

    return () => {
      slider.removeEventListener('mousedown', mouseDown);
      slider.removeEventListener('mouseup', mouseUp);
      slider.removeEventListener('mouseleave', mouseLeave);
      slider.removeEventListener('mousemove', mouseMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Buscar goal do Firestore
  useEffect(() => {
    if (!userId) return;

    const fetchGoal = async () => {
      try {
        const goalRef = doc(db, 'users', userId, 'goal', 'current');
        const snap = await getDoc(goalRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data.goalType) setUserGoal(data.goalType);
          if (data.calculatedCalories) {
            setTargetCalories(Number(data.calculatedCalories));
          }
        }
      } catch (err) {
        console.error('Erro a carregar goal do Firestore em Recipes:', err);
      }
    };

    fetchGoal();
  }, [userId]);

  // Close dropdown ao clicar fora
  useEffect(() => {
    function handleClickOutside(e) {
      if (!dropdownRef.current) return;
      if (!showIngredientModes) return;
      if (!dropdownRef.current.contains(e.target)) {
        setShowIngredientModes(false);
        setTimeout(() => setIsModesVisible(false), 300);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showIngredientModes]);

  // ============================================================
  // CONSTANTES
  // ============================================================
  const CANONICAL_TAGS = new Set([
    'meat',
    'fish',
    'seafood',
    'egg',
    'dairy',
    'cheese',
    'grain',
    'pasta',
    'bread',
    'rice',
    'legume',
    'nut',
    'seed',
    'vegetable',
    'fruit',
    'herb',
    'spice',
    'oil',
    'sauce',
    'sweetener',
    'condiment',
    'other',
  ]);

  const allergenSet = new Set();
  recipes.forEach((recipe) => {
    if (Array.isArray(recipe.allergens)) {
      recipe.allergens.forEach((a) => {
        if (a) allergenSet.add(a.toLowerCase());
      });
    }
  });
  const allergens = Array.from(allergenSet).map((a) => ({
    id: a,
    label: formatLabel(a),
  }));

  const tagSet = new Set();
  recipes.forEach((recipe) => {
    if (Array.isArray(recipe.ingredient_tags)) {
      recipe.ingredient_tags.forEach((t) => {
        const key = t.toLowerCase();
        if (CANONICAL_TAGS.has(key)) {
          tagSet.add(key);
        }
      });
    }
  });
  const ingredientTags = Array.from(tagSet).sort();

  // ============================================================
  // FUNÇÕES AUXILIARES
  // ============================================================
  const toggleAllergen = (allergen) => {
    setSelectedAllergens((prev) =>
      prev.includes(allergen) ? prev.filter((a) => a !== allergen) : [...prev, allergen],
    );
  };

  const matchesSelectedIngredients = (recipe) => {
    if (!selectedIngredients.length) return true;

    const recipeTags = (recipe.ingredient_tags || []).map((t) => t.toLowerCase().trim());

    return selectedIngredients.every((tag) =>
      recipeTags.includes(tag.toLowerCase().trim()),
    );
  };

  // ============================================================
  // FILTROS
  // ============================================================
  const ingredientSearchTokens = parseIngredientSearch(appliedSearch);

  const filteredRecipes = recipes.filter((recipe) => {
    const nameMatch = recipe.name.toLowerCase().includes(appliedSearch.toLowerCase());
    const matchesIngredientSearch = recipeMatchesIngredientSearch(
      recipe,
      ingredientSearchTokens,
    );

    const matchesCalories =
      recipe.calories >= calorieMin && recipe.calories <= calorieMax;
    const matchesPrice = recipe.price <= priceMax;

    const matchesIngredientsFilter = matchesIngredientFilter(
      recipe,
      ingredientSearchTokens,
      ingredientMode,
    );
    const matchesAllergens = matchesAllergenFilter(recipe, selectedAllergens);

    const matchesSearch = !appliedSearch ? true : nameMatch || matchesIngredientSearch;

    const matchesOverlayIngredients = matchesSelectedIngredients(recipe);

    return (
      matchesSearch &&
      matchesCalories &&
      matchesPrice &&
      matchesIngredientsFilter &&
      matchesAllergens &&
      matchesOverlayIngredients
    );
  });

  // Recomendações
  const recommendedRecipes = recipes.filter((recipe) => {
    if (!recipe.calories) return false;

    if (targetCalories && Number.isFinite(targetCalories)) {
      const low = targetCalories * 0.7;
      const high = targetCalories * 1.1;

      if (userGoal === 'Cut') {
        return recipe.calories <= targetCalories;
      }
      if (userGoal === 'Bulk') {
        return recipe.calories >= targetCalories;
      }
      return recipe.calories >= low && recipe.calories <= high;
    }

    if (userGoal === 'Bulk') return recipe.calories >= 600;
    if (userGoal === 'Cut') return recipe.calories <= 500;
    return recipe.calories >= 400 && recipe.calories <= 600;
  });

  const calorieProgressMin = (calorieMin / 5000) * 100;
  const calorieProgressMax = (calorieMax / 5000) * 100;
  const priceProgress = (priceMax / 100) * 100;

  // ============================================================
  // PAGINAÇÃO
  // ============================================================
  const totalPages = Math.ceil(filteredRecipes.length / RECIPES_PER_PAGE);
  const paginatedRecipes = filteredRecipes.slice(
    (currentPage - 1) * RECIPES_PER_PAGE,
    currentPage * RECIPES_PER_PAGE,
  );

  const handlePageClick = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPaginationPages = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) pages.push(1, 2, 3, 4, '...', totalPages);
      else if (currentPage >= totalPages - 2)
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      else
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
    }
    return pages;
  };

  console.log('📋 Receitas recebidas em Recipes.jsx:', recipes.length);

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <section className="section recipes-section">
      <div className="container">
        {/* ===================== HEADER ===================== */}
        <div className="recipes-header">

          <div className="recipes-header-center">
            <h2 className="section-title">Smart Recipes</h2>
            <p className="section-subtitle">
              Discover recipes tailored to your fitness goals and budget
            </p>
          </div>
        </div>

        {/* ===================== SEARCH BAR + INGREDIENT MODES ===================== */}
        <div className="search-bar-container">
          <div className="search-bar search-bar-with-mode" ref={dropdownRef}>
            <svg
              className={`search-icon ${searchLoading ? 'search-icon-loading' : ''}`}
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>

            <input
              type="text"
              placeholder="Search by name or ingredients (e.g. lasagna or beef, rice, carrot)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={async (e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const userQuery = searchQuery.trim();

                  if (!userQuery) {
                    setAppliedSearch('');
                    setCurrentPage(1);
                    return;
                  }

                  try {
                    setSearchLoading(true);
                    const normalized = await normalizeIngredientSearch(userQuery);
                    setAppliedSearch(normalized || userQuery);
                    setCurrentPage(1);
                  } catch (err) {
                    console.error('Erro a normalizar pesquisa:', err);
                    setAppliedSearch(userQuery);
                    setCurrentPage(1);
                  } finally {
                    setSearchLoading(false);
                  }
                }
              }}
            />

            <button
              className="search-mode-toggle"
              type="button"
              onClick={() => {
                if (!showIngredientModes) {
                  setShowIngredientModes(true);
                  setIsModesVisible(true);
                } else {
                  setShowIngredientModes(false);
                  setTimeout(() => setIsModesVisible(false), 300);
                }
              }}
              aria-label="Change ingredient strictness"
            >
              {ingredientMode === 'strict' && '❌'}
              {ingredientMode === 'base' && '⚖️'}
              {ingredientMode === 'flexible' && '✨'}
            </button>
          </div>

          {/* Dropdown das opções */}
          <div
            className={`ingredient-mode-dropdown ${
              showIngredientModes ? 'ingredient-mode-dropdown-open' : ''
            }`}
          >
            {isModesVisible && (
              <>
                <button
                  className={`mode-item ${ingredientMode === 'strict' ? 'active' : ''}`}
                  onClick={() => setIngredientMode('strict')}
                >
                  <span className="mode-emoji">❌</span>
                  <div className="mode-text">
                    <span className="mode-title">Strict Only</span>
                    <span className="mode-sub">Exactly selected ingredients</span>
                  </div>
                </button>

                <button
                  className={`mode-item ${ingredientMode === 'base' ? 'active' : ''}`}
                  onClick={() => setIngredientMode('base')}
                >
                  <span className="mode-emoji">⚖️</span>
                  <div className="mode-text">
                    <span className="mode-title">Base Ingredients</span>
                    <span className="mode-sub">+ condiments / sauces</span>
                  </div>
                </button>

                <button
                  className={`mode-item ${
                    ingredientMode === 'flexible' ? 'active' : ''
                  }`}
                  onClick={() => setIngredientMode('flexible')}
                >
                  <span className="mode-emoji">✨</span>
                  <div className="mode-text">
                    <span className="mode-title">Flexible</span>
                    <span className="mode-sub">May include extra items</span>
                  </div>
                </button>
              </>
            )}
          </div>
        </div>

                {/* ===================== FILTERS ===================== */}
        <div className="filters advanced-filters">
          <div className="filters-header" onClick={() => setFiltersOpen(!filtersOpen)}>
            <div className="filters-title">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
              <span>Advanced Filters</span>
            </div>
            <span>{filtersOpen ? 'Hide' : 'Show'}</span>
          </div>
          
          <div className={`filters-content ${filtersOpen ? 'open' : ''}`}>
            <div className="filters-body">
              {/* Allergens */}
              <div className="filter-section">
                <label className="filter-label">Allergens</label>
                <div className="allergen-pills">
                  {allergens.map(allergen => (
                    <button
                      key={allergen.id}
                      className={`allergen-pill ${selectedAllergens.includes(allergen.id) ? 'active' : ''}`}
                      onClick={() => toggleAllergen(allergen.id)}
                    >
                      <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {allergen.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ingredients */}
              <div className="filter-section">
                <label className="filter-label">Ingredients</label>
                <Button
                  variant="outline"
                  className="ingredients-btn"
                  onClick={() => setIngredientsOverlayOpen(true)}
                >
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                  Select Ingredients ({selectedIngredients.length})
                </Button>
              </div>

              {/* Macros mode */}
              <div className="filter-section">
                <label className="filter-label">Macros display</label>
                <div className="macros-toggle">
                  <button
                    type="button"
                    className={`toggle-option ${!showPerServing ? 'active' : ''}`}
                    onClick={() => setShowPerServing(false)}
                  >
                    Per recipe
                  </button>
                  <button
                    type="button"
                    className={`toggle-option ${showPerServing ? 'active' : ''}`}
                    onClick={() => setShowPerServing(true)}
                  >
                    Per serving
                  </button>
                  <div className={`toggle-pill ${showPerServing ? 'right' : 'left'}`} />
                </div>
              </div>

              {/* Calories */}
              <div className="filter-section">
                <label className="filter-label">
                  Calories: <span className="calorie-range">{calorieMin} - {calorieMax} kcal</span>
                </label>
                <div className="dual-range-slider">
                  <div
                    className="dual-range-track"
                    style={{
                      background: `linear-gradient(to right, 
                        var(--border) 0%, 
                        var(--border) ${calorieProgressMin}%, 
                        var(--primary) ${calorieProgressMin}%, 
                        var(--primary) ${calorieProgressMax}%, 
                        var(--border) ${calorieProgressMax}%, 
                        var(--border) 100%)`
                    }}
                  ></div>
                  <input
                    type="range"
                    className="dual-range-input dual-range-min"
                    min="0"
                    max="5000"
                    step="10"
                    value={calorieMin}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      if (value < calorieMax - 50) setCalorieMin(value);
                    }}
                  />
                  <input
                    type="range"
                    className="dual-range-input dual-range-max"
                    min="0"
                    max="5000"
                    step="10"
                    value={calorieMax}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      if (value > calorieMin + 50) setCalorieMax(value);
                    }}
                  />
                </div>
              </div>

              {/* Price */}
              <div className="filter-section">
                <label className="filter-label">
                  Price: <span className="calorie-range">€0 - €{priceMax.toFixed(1)}</span>
                </label>
                <div className="price-slider-container">
                  <div
                    className="price-slider-track"
                    style={{
                      background: `linear-gradient(to right, var(--primary) ${priceProgress}%, var(--border) ${priceProgress}%)`
                    }}
                  >
                    <input
                      type="range"
                      className="price-slider"
                      min="0"
                      max="100"
                      step="0.5"
                      value={priceMax}
                      onChange={(e) => setPriceMax(Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>


        {/* ===================== RECOMMENDATIONS TOGGLE ===================== */}
        <div className="recommendations-toggle">
          <Button
            variant="outline"
            className="recommendations-btn"
            onClick={() => setShowRecommendations(prev => !prev)}
          >
            {showRecommendations ? 'Fechar Recomendações' : 'Mostrar Recomendações'}
          </Button>
        </div>

        {/* ===================== RECOMMENDATIONS PANEL ===================== */}
        <div className={`recommendations-panel ${showRecommendations ? 'open' : ''}`}>
          <h3 className="recommendations-title">
            Recomendações para o seu objetivo:{' '}
            <span className="goal-highlight">{userGoal}</span>
          </h3>
          <div className="recommendations-scroll">
            <button 
              className="recommendation-nav-arrow left" 
              onClick={() => {
                if (carouselRef.current) {
                  carouselRef.current.scrollBy({ left: -300, behavior: 'smooth' });
                }
              }}
            >
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <div className="recommendations-carousel slot-machine" ref={carouselRef}>
              {recommendedRecipes.map(recipe => (
                <Card key={recipe.id} className="recipe-card recommendation-card">
                  <div className="recipe-image">
                    <img src={recipe.image} alt={recipe.name} />
                    <button
                      className={`heart-btn ${savedRecipes.has(recipe.id) ? 'saved' : ''}`}
                      onClick={() => toggleSaveRecipe(recipe.id)}
                    >
                      <svg fill={savedRecipes.has(recipe.id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                  </div>
                  <div className="recipe-content">
                    <h3 className="recipe-title">{recipe.name}</h3>
                    <div className="recipe-badges">
                      <Badge variant="primary">{recipe.calories} kcal</Badge>
                      <Badge variant="accent">{recipe.protein}g protein</Badge>
                    </div>
                    <div className="recipe-footer">
                      <span className="recipe-price">€{recipe.price.toFixed(2)}</span>
                    </div>
                    <Button
                      variant="primary"
                      className="mt-1"
                      style={{ width: '100%' }}
                      onClick={() => setSelectedRecipe(recipe)}
                    >
                      View Details
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            <button 
              className="recommendation-nav-arrow right" 
              onClick={() => {
                if (carouselRef.current) {
                  carouselRef.current.scrollBy({ left: 300, behavior: 'smooth' });
                }
              }}
            >
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* ===================== PAGINATION TOP ===================== */}
                {/* ===================== PAGINATION TOP ===================== */}
        {totalPages > 1 && (
          <div className="pagination-top flex justify-center items-center gap-2 mb-4">
            <Button
              className="button-pagination"
              onClick={() => handlePageClick(Math.max(currentPage - 1, 1))}
              disabled={currentPage === 1}
            >
              Prev
            </Button>
            {getPaginationPages().map((page, idx) =>
              page === '...' ? (
                <span key={idx} className="px-3 py-1">…</span>
              ) : (
                <Button
                  key={idx}
                  className={`button-pagination${currentPage === page ? ' active' : ''}`}
                  onClick={() => handlePageClick(page)}
                >
                  {page}
                </Button>
              )
            )}
            <Button
              className="button-pagination"
              onClick={() => handlePageClick(Math.min(currentPage + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        )}

        {/* ===================== GRID DE RECEITAS OU LOADING ===================== */}
        <div className={`recipe-grid-fixed ${showRecommendations ? 'with-recommendations swift-motion' : ''}`}>
          {loading ? (
            [...Array(9)].map((_, idx) => (
              <div key={idx} className="skeleton-card">
                <div className="skeleton-img"></div>
                <div className="skeleton-content">
                  <div className="skeleton-text"></div>
                  <div className="skeleton-text short"></div>
                  <div className="skeleton-badges">
                    <div className="skeleton-badge"></div>
                    <div className="skeleton-badge"></div>
                  </div>
                </div>
              </div>
            ))
          ) : filteredRecipes.length === 0 ? (
            <p className="no-recipes-message w-full flex items-center justify-center text-center py-8">
              Não foi encontrada nenhuma receita
              {appliedSearch ? ` para "${appliedSearch}"` : ' com os filtros atuais'}.
            </p>
          ) : (
            paginatedRecipes.map(recipe => (
              <Card key={recipe.id} className="recipe-card recipe-card-fixed">
                <div className="recipe-image">
                  <img src={recipe.image} alt={recipe.name} />
                  <button
                    className={`heart-btn ${savedRecipes.has(recipe.id) ? 'saved' : ''}`}
                    onClick={() => toggleSaveRecipe(recipe.id)}
                  >
                    <svg fill={savedRecipes.has(recipe.id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>
                <div className="recipe-content">
                  <h3 className="recipe-title">{recipe.name}</h3>
                  <div className="recipe-badges">
                  {showPerServing ? (
                    <>
                      <Badge variant="primary">
                        {recipe.caloriesPerServing
                          ? `${Math.round(recipe.caloriesPerServing)} kcal / serving`
                          : `${recipe.calories} kcal`}
                      </Badge>
                      <Badge variant="accent">
                        {recipe.proteinPerServing
                          ? `${Math.round(recipe.proteinPerServing)}g protein / serving`
                          : `${recipe.protein}g protein`}
                      </Badge>
                    </>
                  ) : (
                    <>
                      <Badge variant="primary">{recipe.calories} kcal</Badge>
                      <Badge variant="accent">{recipe.protein}g protein</Badge>
                    </>
                  )}
                </div>
                  <div className="recipe-footer">
                    <span className="recipe-price">
                    {showPerServing && recipe.price_per_serving != null
                      ? `€${recipe.price_per_serving.toFixed(2)} / serving`
                      : `€${recipe.price.toFixed(2)}`}
                  </span>
                  </div>
                  <Button
                    variant="primary"
                    className="mt-1"
                    style={{ width: '100%' }}
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    View Details
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* ===================== INGREDIENTS OVERLAY ===================== */}
        <IngredientsOverlay
          isOpen={ingredientsOverlayOpen}
          onClose={() => setIngredientsOverlayOpen(false)}
          allIngredients={ingredientTags}
          selectedIngredients={selectedIngredients}
          onApply={(newSelected) => {
            setSelectedIngredients(newSelected);
          }}
        />
      </div>
    </section>
  );
}
