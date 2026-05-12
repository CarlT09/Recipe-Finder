import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { AuthProvider, useAuth } from "./AuthContext";

import Sidebar from "../components/Sidebar/Sidebar";
import Home from "../pages/Home/Home";
import Recipes from "../pages/Recipes/Recipes";
import MyGoal from "../pages/MyGoal/MyGoal";
import Workouts from "../pages/Workouts/Workouts";
import Profile from "../pages/Profile/Profile";
import Settings from "../pages/Settings/Settings";
import RecipeModal from "../components/RecipeModal/RecipeModal";
import LoginPage from "../pages/Entrar/LoginPage";
import { supabase } from '../supabase/supabaseClient';
import Footer from "../components/ui/footer";
import {
  loadSavedRecipes,
  saveRecipeToFirestore,
  removeRecipeFromFirestore
} from '../firebase/savedRecipesService';
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

function AppContainer(props) {
  const location = useLocation();
  const isLogin = location.pathname === "/login";
  const { recipes } = props;

  if (isLogin) {
    return (
      <div
        style={{
          minHeight: "100vh",
          width: "100vw",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <LoginPage setMobileMenuOpen={props.setMobileMenuOpen} />
      </div>
    );
  }

  return (
    <div className="app">
      <button
        className="mobile-menu-btn"
        onClick={() => props.setMobileMenuOpen(!props.mobileMenuOpen)}
      >
        {/* ícone do menu */}
      </button>

      <Sidebar mobileMenuOpen={props.mobileMenuOpen} />

      <main className="main-content">
        <div className="main-content-inner">
          <Routes>
            <Route path="/login" element={<LoginPage setMobileMenuOpen={props.setMobileMenuOpen} />} />
            <Route
              path="/"
              element={
                <Home
                  userSettings={props.userSettings}
                />
              }
            />

            <Route
              path="/recipes"
              element={
                <Recipes
                  recipes={recipes}
                  savedRecipes={props.savedRecipes}
                  toggleSaveRecipe={props.toggleSaveRecipe}
                  setSelectedRecipe={props.setSelectedRecipe}
                  loading={props.loading}
                />
              }
            />

            <Route
              path="/goal"
              element={
                <MyGoal
                  startWeight={props.startWeight}
                  setStartWeight={props.setStartWeight}
                  currentWeight={props.currentWeight}
                  setCurrentWeight={props.setCurrentWeight}
                  goalWeight={props.goalWeight}
                  setGoalWeight={props.setGoalWeight}
                />
              }
            />

            <Route
              path="/workouts"
              element={
                <Workouts
                  accordionOpen={props.accordionOpen}
                  toggleAccordion={props.toggleAccordion}
                  goalType={props.goalType}
                />
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile
                    recipes={recipes}
                    savedRecipes={props.savedRecipes}
                    toggleSaveRecipe={props.toggleSaveRecipe}
                    userSettings={props.userSettings}
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/settings"
              element={
                <Settings
                  darkMode={props.darkMode}
                  toggleDarkMode={props.toggleDarkMode}
                  accordionOpen={props.accordionOpen}
                  toggleAccordion={props.toggleAccordion}
                  userSettings={props.userSettings}
                  updateUserSetting={props.updateUserSetting}
                />
              }
            />
          </Routes>
        </div>
        <Footer />
      </main>

      {props.selectedRecipe && (
        <RecipeModal
          recipe={props.selectedRecipe}
          savedRecipes={props.savedRecipes}
          toggleSaveRecipe={props.toggleSaveRecipe}
          onClose={() => props.setSelectedRecipe(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  console.log('🔄 App RENDERIZOU');

  // =========================
  // DARK MODE + SETTINGS
  // =========================
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const stored = localStorage.getItem('darkMode');
      return stored ? JSON.parse(stored) : false;
    } catch {
      return false;
    }
  });

  // aplica/remover classe no body conforme darkMode
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  }, [darkMode]);

  const [userSettings, setUserSettings] = useState(() => {
    try {
      const stored = localStorage.getItem('userSettings');
      return stored
        ? JSON.parse(stored)
        : {
            notifications: {
              email: false,
              goal: true,
              recipe: true,
            },
          };
    } catch {
      return {
        notifications: {
          email: false,
          goal: true,
          recipe: true,
        },
      };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('userSettings', JSON.stringify(userSettings));
    } catch {
      // ignora erros de storage
    }
  }, [userSettings]);

  const updateUserSetting = (section, key, value) => {
    setUserSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));
  };

  // =========================
  // OUTROS STATES
  // =========================
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [accordionOpen, setAccordionOpen] = useState({});
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  // ============================================================
  // FETCH GLOBAL DE RECEITAS
  // ============================================================
  useEffect(() => {
    async function loadRecipesFromSupabase() {
      setLoading(true);
      try {
        console.log('📡 Carregando receitas do Supabase...');

        const { data, error } = await supabase
          .from('recipes_with_nutrition')
          .select('*');

        if (error) {
          console.error('❌ Erro ao carregar receitas:', error);
          setLoading(false);
          return;
        }

        console.log(`✅ ${data.length} receitas carregadas do Supabase`);

        const formatted = data.map((recipe) => {
          const servings = recipe.servings || 1;

          return {
            id: recipe.meal_id,
            idMeal: recipe.meal_id,
            strMeal: recipe.name,
            name: recipe.name,
            strCategory: recipe.category,
            category: recipe.category,
            strArea: recipe.area,
            region: recipe.area,
            strMealThumb: recipe.image_url,
            image: recipe.image_url,
            strInstructions: recipe.instructions,
            instructions: recipe.instructions,
            ingredients: recipe.ingredients,
            measures: recipe.measures,
            allergens: recipe.allergens || [],
            ingredient_tags: recipe.ingredient_tags || [],
            calories: recipe.calories,
            protein: recipe.protein,
            fat: recipe.fat,
            carbs: recipe.carbs,
            servings,
            caloriesPerServing:
              recipe.calories != null ? recipe.calories / servings : null,
            proteinPerServing:
              recipe.protein != null ? recipe.protein / servings : null,
            fatPerServing:
              recipe.fat != null ? recipe.fat / servings : null,
            carbsPerServing:
              recipe.carbs != null ? recipe.carbs / servings : null,
            fat_saturated: recipe.fat_saturated,
            fiber: recipe.fiber,
            sugar: recipe.sugar,
            sodium: recipe.sodium,
            potassium: recipe.potassium,
            cholesterol: recipe.cholesterol,
            price: recipe.ai_price ?? 3.90,
            price_per_serving: recipe.ai_price_per_serving ?? null,
          };
        });

        setRecipes(formatted);
        console.log('🔍 Total de receitas formatadas:', formatted.length);
        console.log('🔍 Primeira receita:', formatted[0]);
        console.log('🔍 Última receita:', formatted[formatted.length - 1]);
      } catch (err) {
        console.error('❌ Erro ao carregar receitas:', err);
      } finally {
        setLoading(false);
      }
    }

    loadRecipesFromSupabase();
  }, []);

  // ============================================================
  // OUTROS STATES
  // ============================================================
  const [startWeight, setStartWeight] = useState("");
  const [currentWeight, setCurrentWeight] = useState("");
  const [goalWeight, setGoalWeight] = useState("");

  // ============================================================
  // AUTH E FAVORITOS
  // ============================================================
  function AppWithAuth() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const hasLoadedRef = useRef(false);

    // ✅ STATE de favoritos aqui
    const [savedRecipes, setSavedRecipes] = useState(new Set());

    useEffect(() => {
      console.log('⚡ useEffect loadFavorites disparou');

      let isCancelled = false;
      let timeoutId = null;

      async function loadFavorites() {
        if (!user) {
          console.log('❌ Sem user, limpando favoritos');
          setSavedRecipes(new Set());
          localStorage.removeItem('savedRecipes');
          hasLoadedRef.current = false;
          return;
        }

        if (hasLoadedRef.current) {
          console.log('✅ Já carregou favoritos, skipping');
          return;
        }

        // ✅ DEBOUNCE: Espera 100ms antes de carregar
        timeoutId = setTimeout(async () => {
          if (isCancelled) return;

          console.log('📦 Carregando favoritos...');

          try {
            const firestoreIds = await loadSavedRecipes(user.uid);

            if (isCancelled) {
              console.log('⚠️ Load cancelado, não marca como carregado');
              return;
            }

            hasLoadedRef.current = true;

            let finalSet = new Set();

            if (firestoreIds && firestoreIds.length > 0) {
              finalSet = new Set(firestoreIds);
              console.log(`✅ ${firestoreIds.length} favoritos carregados do Firestore`);
            } else {
              const localIds = JSON.parse(localStorage.getItem('savedRecipes') || '[]');
              if (localIds.length > 0) {
                finalSet = new Set(localIds);
                console.log(`📦 ${localIds.length} favoritos carregados do localStorage`);
              }
            }

            setSavedRecipes(finalSet);
            localStorage.setItem('savedRecipes', JSON.stringify(Array.from(finalSet)));
          } catch (error) {
            console.error('❌ Erro ao carregar favoritos:', error);
            hasLoadedRef.current = false;
          }
        }, 100); // ⬅️ Espera 100ms
      }

      loadFavorites();

      return () => {
        console.log('🧹 Cleanup do useEffect loadFavorites');
        isCancelled = true;
        if (timeoutId) clearTimeout(timeoutId); // ⬅️ Limpa o timeout
      };
    }, [user?.uid]);

    // ============================================================
    // FUNÇÕES DE UTILIDADE
    // ============================================================
    const toggleDarkMode = () => {
      setDarkMode(prev => {
        const next = !prev;
        try {
          localStorage.setItem('darkMode', JSON.stringify(next));
        } catch {
          // ignora erro
        }
        return next;
      });
    };

    const toggleSaveRecipe = async (id) => {
      console.log('❤️ toggleSaveRecipe chamado para ID:', id);

      if (!user) {
        const shouldRedirect = window.confirm(
          'Por favor, faça login para guardar receitas. Deseja ir para a página de login?'
        );
        if (shouldRedirect) {
          navigate('/login');
        }
        return;
      }

      const newSaved = new Set(savedRecipes);
      const isAdding = !newSaved.has(id);

      if (isAdding) {
        newSaved.add(id);
      } else {
        newSaved.delete(id);
      }

      console.log('💾 Atualizando savedRecipes localmente');
      setSavedRecipes(newSaved);
      localStorage.setItem('savedRecipes', JSON.stringify(Array.from(newSaved)));

      try {
        if (isAdding) {
          await saveRecipeToFirestore(user.uid, id);
        } else {
          await removeRecipeFromFirestore(user.uid, id);
        }
        console.log(`✅ Favorito ${isAdding ? 'adicionado' : 'removido'} no Firebase`);
      } catch (error) {
        console.error('❌ Erro ao sincronizar com Firebase:', error);
      }
    };

    const toggleAccordion = (id) => {
      setAccordionOpen(prev => ({ ...prev, [id]: !prev[id] }));
    };

    return (
      <AppContainer
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        savedRecipes={savedRecipes}
        toggleSaveRecipe={toggleSaveRecipe}
        accordionOpen={accordionOpen}
        toggleAccordion={toggleAccordion}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        selectedRecipe={selectedRecipe}
        setSelectedRecipe={setSelectedRecipe}
        recipes={recipes}
        loading={loading}
        startWeight={startWeight}
        setStartWeight={setStartWeight}
        currentWeight={currentWeight}
        setCurrentWeight={setCurrentWeight}
        goalWeight={goalWeight}
        setGoalWeight={setGoalWeight}
        userSettings={userSettings}
        updateUserSetting={updateUserSetting}
      />
    );
  }

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <Router>
      <AuthProvider>
        <AppWithAuth />
      </AuthProvider>
    </Router>
  );
}
