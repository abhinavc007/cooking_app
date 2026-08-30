import React, { useState } from 'react';
import RecipeImage from './RecipeImage';
import './RecipeResult.css';

export default function RecipeResult({ recipe, onAddGroceries, groceryNotice, onViewGroceries, isFavorite, onToggleFavorite }) {
  const [shareNotice, setShareNotice] = useState('');

  if (!recipe) return null;

  const handleShare = async () => {
    const shareableData = {
      name: recipe.name,
      description: recipe.description,
      time: recipe.time,
      servings: recipe.servings,
      ingredients: recipe.ingredients,
      instructions: recipe.instructions,
      cuisine: recipe.cuisine,
      category: recipe.category,
      mainIngredients: recipe.mainIngredients,
      image: recipe.image,
      imageUrl: recipe.imageUrl,
      imageProviderUrl: recipe.imageProviderUrl,
      imageSource: recipe.imageSource,
      imageSourceUrl: recipe.imageSourceUrl,
      imageAttribution: recipe.imageAttribution,
      imagePhotographer: recipe.imagePhotographer,
      imagePhotographerUrl: recipe.imagePhotographerUrl,
      imageLicense: recipe.imageLicense,
      imageLicenseUrl: recipe.imageLicenseUrl,
      imageAlt: recipe.imageAlt,
      imageQuery: recipe.imageQuery,
      imageConfidence: recipe.imageConfidence,
      imageCandidateMetadata: recipe.imageCandidateMetadata,
      imageScoreBreakdown: recipe.imageScoreBreakdown,
    };

    let encoded = '';
    try {
      const jsonStr = JSON.stringify(shareableData);
      encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(jsonStr))));
    } catch {
      encoded = encodeURIComponent(JSON.stringify(shareableData));
    }

    const shareUrl = `${window.location.origin}${window.location.pathname}?recipe=${encoded}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: recipe.name,
          text: `Check out this recipe for ${recipe.name}!`,
          url: shareUrl
        });
        setShareNotice('Recipe shared successfully!');
        setTimeout(() => setShareNotice(''), 3000);
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    // Fallback: Copy link to clipboard
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareNotice('Recipe link copied to clipboard!');
    } catch {
      const textArea = document.createElement('textarea');
      textArea.value = shareUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setShareNotice('Recipe link copied to clipboard!');
    }

    setTimeout(() => setShareNotice(''), 3000);
  };

  return (
    <section className="recipe-result">
      <div className="recipe-container">
        <div className="recipe-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <h2 className="recipe-title" style={{ margin: 0 }}>{recipe.name}</h2>
            {onToggleFavorite && (
              <button
                onClick={() => onToggleFavorite(recipe)}
                style={{ background: 'none', border: 'none', fontSize: '1.8rem', color: isFavorite ? '#e11d48' : '#999', cursor: 'pointer', lineHeight: 1 }}
                aria-label={isFavorite ? `Remove ${recipe.name} from favorites` : `Add ${recipe.name} to favorites`}
              >
                {isFavorite ? '♥' : '♡'}
              </button>
            )}
          </div>
          <p className="recipe-desc" style={{ marginTop: '12px' }}>{recipe.description}</p>
          <div className="recipe-meta">
            <span>Time: {recipe.time}</span>
            <span>Serves: {recipe.servings}</span>
          </div>
        </div>
        
        <div className="recipe-image-container">
          <RecipeImage
            src={recipe.image || recipe.imageUrl}
            alt={recipe.imageAlt || recipe.name}
            className="recipe-image"
            source={recipe.imageSource}
            loading="eager"
          />
        </div>

        <div className="recipe-content">
          <div className="recipe-ingredients-preview">
            <h3>Ingredients</h3>
            <ul className="ingredients-simple-list">
              {recipe.ingredients && recipe.ingredients.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="recipe-instructions">
            <h3>Instructions</h3>
            <ol className="instruction-list">
              {recipe.instructions && recipe.instructions.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>
          
          <div className="recipe-actions">
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="add-groceries-btn" onClick={onAddGroceries}>
                + Add to Grocery List
              </button>
              <button className="share-recipe-btn" onClick={handleShare}>
                🔗 Share Recipe
              </button>
            </div>
            {shareNotice && (
              <div className="share-confirmation" role="status" style={{ marginTop: '12px', color: 'var(--accent-secondary)', fontWeight: '500' }}>
                <span>{shareNotice}</span>
              </div>
            )}
            {groceryNotice && (
              <div className="grocery-confirmation" role="status">
                <span>{groceryNotice}</span>
                <button onClick={onViewGroceries}>View list</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
