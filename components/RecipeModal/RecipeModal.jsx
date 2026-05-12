import { useState, useEffect } from 'react';
import { searchRecipeVideo } from '../../utils/youtubeAPI';
import Button from '../ui/Button';

export default function RecipeModal({ recipe, savedRecipes, toggleSaveRecipe, onClose }) {
  const [video, setVideo] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [targetServings, setTargetServings] = useState(recipe.servings || 4);

  // Vai buscar vídeo do YouTube para esta receita
  useEffect(() => {
    if (!recipe) return;

    setVideo(null);
    setVideoLoading(true);
    setTargetServings(recipe.servings || 4); // Reset servings quando muda receita

    searchRecipeVideo(recipe.name || recipe.strMeal)
      .then((res) => setVideo(res))
      .finally(() => setVideoLoading(false));
  }, [recipe.id]);

  // Cálculos de escala
  const baseServings = recipe.servings || 1;
  const scaleFactor = targetServings / baseServings;

  // Macros escalados
  const scaledCalories = (recipe.calories || 0) * scaleFactor;
  const scaledProtein = (recipe.protein || 0) * scaleFactor;
  const scaledFat = (recipe.fat || 0) * scaleFactor;
  const scaledCarbs = (recipe.carbs || 0) * scaleFactor;

  // Preço escalado
  const scaledPrice = (recipe.price || 0) * scaleFactor;

  // Helper para escalar measures
  function scaleMeasure(measure, factor) {
    if (!measure || factor === 1) return measure;

    // Tenta parsear número no início (ex: "200 g", "1.5 cups", "2 tablespoons")
    const match = measure.match(/^([\d.\/]+)\s*(.*)$/);

    if (match) {
      let num = match[1];
      const unit = match[2];

      // Se for fração tipo "1/2", converte
      if (num.includes('/')) {
        const [n, d] = num.split('/').map(Number);
        num = n / d;
      } else {
        num = parseFloat(num);
      }

      if (!isNaN(num)) {
        const scaled = (num * factor).toFixed(1);
        return `${scaled} ${unit}`.trim();
      }
    }

    // Se não conseguir parsear, devolve original + "(approx.)"
    return `${measure} (approx.)`;
  }

  // Ingredientes escalados
  const ingredientList =
    Array.isArray(recipe.ingredients) && Array.isArray(recipe.measures)
      ? recipe.ingredients.map((ing, idx) => {
          const measure = recipe.measures[idx] || '';
          const scaledMeasure = scaleMeasure(measure, scaleFactor);

          return {
            ingredient: ing,
            measure: scaledMeasure
          };
        })
      : [];

  // Macros: total escalado + por porção (fixo)
  const nutritionStats = [
    {
      label: 'Calories',
      total: scaledCalories,
      perServing: recipe.caloriesPerServing,
      unit: '',
      color: 'var(--primary)'
    },
    {
      label: 'Protein',
      total: scaledProtein,
      perServing: recipe.proteinPerServing,
      unit: 'g',
      color: 'var(--primary)'
    },
    {
      label: 'Fat',
      total: scaledFat,
      perServing: recipe.fatPerServing,
      unit: 'g',
      color: 'var(--accent)'
    },
    {
      label: 'Carbs',
      total: scaledCarbs,
      perServing: recipe.carbsPerServing,
      unit: 'g',
      color: 'var(--accent)'
    }
  ];

  return (
    <div className="modal open" onClick={onClose} style={{ zIndex: 222 }}>
      <div className="modal-content-fixedwide" onClick={(e) => e.stopPropagation()}>
        {/* Header - Título e X */}
        <div className="modal-header-flex">
          <div>
            <h2 className="modal-title">{recipe.name}</h2>
            <p className="modal-region">{recipe.region}</p>
          </div>
          <button className="modal-close-float" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {/* Divide modal em 2 colunas horizontais fixas */}
        <div className="modal-split-horiz">
          {/* Texto scrollável à esquerda */}
          <div className="modal-split-left">
            {/* Cards de macros */}
            <div className="modal-nutrition-row">
              {nutritionStats.map((stat) => (
                <div
                  key={stat.label}
                  className="modal-nutrition"
                  style={{
                    background: 'var(--secondary-bg)',
                    borderRadius: '12px',
                    marginBottom: '10px'
                  }}
                >
                  {/* total da receita escalado */}
                  <p
                    style={{
                      fontSize: '1.09rem',
                      fontWeight: '700',
                      color: stat.color,
                      margin: 0
                    }}
                  >
                    {stat.total != null ? `${stat.total.toFixed(0)}${stat.unit}` : '–'}
                  </p>

                  {/* por porção, se houver servings */}
                  {recipe.servings && stat.perServing != null && (
                    <p
                      style={{
                        fontSize: '0.85rem',
                        color: '#777',
                        margin: 0,
                        marginTop: '2px'
                      }}
                    >
                      ({stat.perServing.toFixed(0)}
                      {stat.unit} / serving)
                    </p>
                  )}

                  <p
                    style={{
                      fontSize: '0.94rem',
                      color: '#999',
                      margin: 0,
                      marginTop: '4px'
                    }}
                  >
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Editor de servings */}
            <div
              style={{
                marginBottom: '1.5rem',
                marginTop: '1rem',
                padding: '0.75rem',
                background: 'var(--secondary-bg)',
                borderRadius: '10px'
              }}
            >
              <p style={{ fontSize: '0.9rem', color: '#999', marginBottom: '0.5rem' }}>
                Adjust servings:
              </p>

              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'center',
                  flexWrap: 'wrap'
                }}
              >
                {/* Botões 1 2 3 4 */}
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    onClick={() => setTargetServings(n)}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      border:
                        targetServings === n
                          ? '2px solid var(--primary)'
                          : '1px solid var(--border)',
                      background:
                        targetServings === n ? 'var(--primary-bg)' : 'transparent',
                      color: targetServings === n ? 'var(--primary)' : 'var(--text)',
                      fontWeight: targetServings === n ? '600' : '400',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {n}
                  </button>
                ))}

                {/* Input custom */}
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={targetServings}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    if (val >= 1 && val <= 20) setTargetServings(val);
                  }}
                  style={{
                    width: '70px',
                    padding: '0.5rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--background)',
                    color: 'var(--text)',
                    textAlign: 'center',
                    fontSize: '0.9rem'
                  }}
                />
              </div>

              {/* Feedback text */}
              <p
                style={{
                  fontSize: '0.85rem',
                  color: '#777',
                  marginTop: '0.5rem',
                  marginBottom: 0
                }}
              >
                Recipe for {targetServings} {targetServings === 1 ? 'person' : 'people'}
                {targetServings !== baseServings && (
                  <span style={{ color: '#999' }}> (base: {baseServings})</span>
                )}
              </p>
            </div>

            {/* Ingredientes */}
            <h3 className="modal-subtitle">Ingredients</h3>
            <ul style={{ listStyle: 'none', padding: 0, marginBottom: '2.2rem' }}>
              {ingredientList.map((item, idx) => (
                <li
                  key={idx}
                  style={{
                    padding: '0.4rem 0',
                    borderBottom: '1px solid var(--border)'
                  }}
                >
                  <strong>{item.measure ? item.measure + ' ' : ''}</strong>
                  {item.ingredient}
                </li>
              ))}
            </ul>

            <h3 className="modal-subtitle">Instructions</h3>
            <p
              style={{
                whiteSpace: 'pre-line',
                fontSize: '0.98rem',
                color: '#555',
                marginBottom: '1.6rem'
              }}
            >
              {recipe.instructions}
            </p>
          </div>

          {/* Imagem/vídeo fixa à direita + preço */}
          <div className="modal-split-right">
            <div className="modal-price-card">
              <span>€{scaledPrice.toFixed(2)}</span>

              {recipe.price_per_serving != null && (
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.9rem',
                    marginTop: '0.25rem',
                    color: '#777'
                  }}
                >
                  ≈ €{recipe.price_per_serving.toFixed(2)} / serving
                </span>
              )}

              <span
              title="AI estimated cost"
              style={{
                display: 'inline-block',
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                border: '1px solid #999',
                color: '#999',
                fontSize: '0.7rem',
                textAlign: 'center',
                lineHeight: '16px',
                cursor: 'help',
                marginTop: '0.25rem'
              }}
            >
              i
            </span>
            </div>

            {videoLoading && (
              <div
                className="modal-img-fixed"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.9rem',
                  color: '#777'
                }}
              >
                Loading video…
              </div>
            )}

            {!videoLoading && !video && (
              <img src={recipe.image} alt={recipe.name} className="modal-img-fixed" />
            )}

            {!videoLoading && video && (
              <div className="modal-img-fixed" style={{ padding: 0, overflow: 'hidden' }}>
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${video.videoId}`}
                  title={recipe.name}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ borderRadius: '20px' }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Botão SAVE flutuante */}
        <div className="modal-savebar">
          <Button
            variant="primary"
            style={{
              width: '100%',
              fontSize: '1.1rem',
              fontWeight: 700,
              padding: '1.05rem 0',
              borderRadius: '13px',
              background: 'linear-gradient(90deg,#9EE36B 0%,#F7A046 100%)',
              color: '#fff',
              boxShadow: '0 2px 18px rgba(0,0,0,0.14)',
              border: 'none'
            }}
            onClick={() => {
              toggleSaveRecipe(recipe.id);
              onClose();
            }}
          >
            {savedRecipes.has(recipe.id) ? 'Unsave Recipe' : 'Save Recipe'}
          </Button>
        </div>
      </div>
    </div>
  );
}
