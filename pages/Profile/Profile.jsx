import { useState, useEffect } from 'react';
import { auth } from '../../firebase/firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/firebase';

export default function Profile({ recipes, savedRecipes, toggleSaveRecipe, userSettings }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [avgDailyCalories, setAvgDailyCalories] = useState(null);

  const showNewRecipesSection = userSettings?.notifications?.recipe;

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      setUser(currentUser);
    } else {
      navigate('/login');
    }
  }, [navigate]);

  // Calcula média diária de calorias a partir de mealDays
  useEffect(() => {
    if (!user) return;

    const loadAvgCalories = async () => {
      try {
        const daysRef = collection(db, 'users', user.uid, 'mealDays');
        const snap = await getDocs(daysRef);

        if (snap.empty) {
          setAvgDailyCalories(0);
          return;
        }

        let totalCaloriesAllDays = 0;
        let dayCount = 0;

        snap.forEach((docSnap) => {
          const data = docSnap.data();
          const meals = data.meals || [];
          if (!meals.length) return;

          const dayCalories = meals.reduce(
            (acc, meal) => acc + (meal.totals?.calories || 0),
            0
          );

          totalCaloriesAllDays += dayCalories;
          dayCount += 1;
        });

        const avg =
          dayCount > 0 ? Math.round(totalCaloriesAllDays / dayCount) : 0;
        setAvgDailyCalories(avg);
      } catch (err) {
        console.error('Erro ao calcular Avg Daily Calories:', err);
        setAvgDailyCalories(0);
      }
    };

    loadAvgCalories();
  }, [user]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const savedRecipesList = recipes
    ? Array.from(savedRecipes)
        .map((id) => recipes.find((r) => r.id === id))
        .filter(Boolean)
    : [];

  // Dados reais do user
  const displayName =
    user?.displayName || user?.email?.split('@')[0] || 'User';
  const userEmail = user?.email || 'email@example.com';

  // Iniciais para avatar
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Data de criação da conta
  const joinedDate = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('pt-PT', {
        year: 'numeric',
        month: 'long',
      })
    : 'November 2025';

  const profileStats = [
    {
      icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
      value: savedRecipes.size,
      label: 'Saved Recipes',
    },
    {
      icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
      value:
        avgDailyCalories == null
          ? '—'
          : `${avgDailyCalories.toLocaleString('en-US')}`,
      label: 'Avg. Daily Calories',
    },
  ];

  if (!user) return null;

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '900px' }}>
        <h2 className="section-title">Profile</h2>
        <p className="section-subtitle">
          Manage your account and view your activity
        </p>

        <div className="panel">
          <div className="profile-header">
            <div className="avatar">{initials}</div>
            <div className="profile-info" style={{ flex: 1 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <h2 style={{ margin: 0 }}>{displayName}</h2>
                <Button
                  variant="outline"
                  onClick={handleSignOut}
                  style={{
                    padding: '0.5rem 1.25rem',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                  }}
                >
                  Sign Out
                </Button>
              </div>
              <div
                className="profile-meta"
                style={{ marginTop: '0.75rem' }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <svg
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    style={{ width: '18px', height: '18px' }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <span>{userEmail}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <svg
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    style={{ width: '18px', height: '18px' }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 01-2 2z"
                    />
                  </svg>
                  <span>Joined {joinedDate}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-2 mt-3">
            {profileStats.map((stat) => (
              <div
                key={stat.label}
                style={{
                  textAlign: 'center',
                  padding: '1.5rem',
                  background: 'var(--secondary-bg)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <svg
                  style={{
                    width: '32px',
                    height: '32px',
                    margin: '0 auto 0.75rem',
                    color: 'var(--primary)',
                  }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d={stat.icon}
                  />
                </svg>
                <p
                  style={{
                    fontSize: '2rem',
                    fontWeight: '700',
                    marginBottom: '0.25rem',
                  }}
                >
                  {stat.value}
                </p>
                <p style={{ fontSize: '0.875rem', color: '#999' }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {savedRecipesList.length > 0 ? (
          <>
            <h3
              style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                margin: '2rem 0 1rem',
              }}
            >
              Saved Recipes
            </h3>
            <div className="grid grid-3">
              {savedRecipesList.map((recipe) => (
                <Card key={recipe.id} className="recipe-card">
                  <div className="recipe-image">
                    <img src={recipe.image} alt={recipe.name} />
                    <button
                      className="heart-btn saved"
                      onClick={() => toggleSaveRecipe(recipe.id)}
                    >
                      <svg
                        fill="currentColor"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                    </button>
                  </div>
                  <div className="recipe-content">
                    <h3 className="recipe-title">{recipe.name}</h3>
                    <div className="recipe-badges">
                      <Badge variant="primary">
                        {recipe.calories} kcal
                      </Badge>
                      <Badge variant="accent">
                        {recipe.protein}g protein
                      </Badge>
                    </div>
                    <div className="recipe-footer">
                      <span className="recipe-price">
                        €{recipe.price.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        ) : (
          <div
            style={{
              textAlign: 'center',
              padding: '3rem',
              background: 'var(--secondary-bg)',
              borderRadius: 'var(--radius-lg)',
              marginTop: '2rem',
            }}
          >
            <svg
              style={{
                width: '64px',
                height: '64px',
                margin: '0 auto 1rem',
                color: '#999',
              }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <h3 style={{ marginBottom: '0.5rem' }}>
              No saved recipes yet
            </h3>
            <p style={{ color: '#999', marginBottom: '1.5rem' }}>
              Start saving your favorite recipes to build your collection
            </p>
            <Button variant="primary" onClick={() => navigate('/recipes')}>
              Browse Recipes
            </Button>
          </div>
        )}

        {showNewRecipesSection && recipes && recipes.length > 0 && (
          <>
            <h3
              style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                margin: '2rem 0 1rem',
              }}
            >
              New recipes for you
            </h3>

            <div className="grid grid-3">
              {recipes
                .slice(-3)
                .map((recipe) => (
                  <Card key={recipe.id} className="recipe-card">
                    <div className="recipe-image">
                      <img src={recipe.image} alt={recipe.name} />
                    </div>
                    <div className="recipe-content">
                      <h3 className="recipe-title">{recipe.name}</h3>
                      <div className="recipe-badges">
                        <Badge variant="primary">
                          {Math.round(
                            recipe.caloriesPerServing ?? recipe.calories
                          )}{' '}
                          kcal
                        </Badge>
                        <Badge variant="accent">
                          {Math.round(
                            recipe.proteinPerServing ?? recipe.protein
                          )}
                          g protein
                        </Badge>
                      </div>
                      <div className="recipe-footer">
                        <span className="recipe-price">
                          €{(recipe.price_per_serving ?? recipe.price).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
