import { useState, useEffect } from 'react';
import Button from '../ui/Button';

export default function IngredientsOverlay({ 
  isOpen, 
  onClose, 
  allIngredients, 
  selectedIngredients, 
  onApply                  // NOVO: função chamada no Done
}) {
  if (!isOpen) return null;

  // estado temporário interno
  const [tempSelected, setTempSelected] = useState(selectedIngredients || []);

  // sempre que abrir ou mudar selectedIngredients, sincroniza o temporário
  useEffect(() => {
    setTempSelected(selectedIngredients || []);
  }, [selectedIngredients, isOpen]);

  const toggleTempIngredient = (ing) => {
    setTempSelected(prev =>
      prev.includes(ing)
        ? prev.filter(i => i !== ing)
        : [...prev, ing]
    );
  };

  return (
    <div className="ingredients-overlay" onClick={onClose}>
      <div className="ingredients-overlay-content" onClick={(e) => e.stopPropagation()}>
        <div className="ingredients-overlay-header">
          <h3>Select Ingredients</h3>
          <button className="overlay-close" onClick={onClose}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
        
        <div className="ingredients-overlay-body">
          <div className="ingredient-chips-large">
            {allIngredients.map(ing => (
              <button
                key={ing}
                className={`ingredient-chip-large ${tempSelected.includes(ing) ? 'selected' : ''}`}
                onClick={() => toggleTempIngredient(ing)}
              >
                {ing}
              </button>
            ))}
          </div>
        </div>
        
        <div className="ingredients-overlay-footer">
          <Button
            onClick={() => {
              if (onApply) onApply(tempSelected);
              onClose();
            }}
          >
            Done ({tempSelected.length} selected)
          </Button>
        </div>
      </div>
    </div>
  );
}
