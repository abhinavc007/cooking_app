import React from 'react';
import RecipeImage from './RecipeImage';
import './RecipeSuggestions.css';

export default function RecipeSuggestions({ tags, suggestions = [], onViewRecipe }) {
  if (!suggestions || suggestions.length === 0) {
    return <section className="suggestions-empty-state"><h2>No suggestions yet</h2><p>Try a few more pantry ingredients or search for a dish instead.</p></section>;
  }

  return (
    <section className="suggestions-section">
      <div className="suggestions-header">
        <h2 className="suggestions-title">Recipes based on your pantry</h2>
        <p className="suggestions-subtitle">
          You have: <strong>{tags.join(', ')}</strong>
        </p>
      </div>

      <div className="suggestions-grid">
        {suggestions.map((recipe) => (
          <div key={recipe.id} className="recipe-card">
            <div className="card-image-wrapper">
              <RecipeImage
                src={recipe.image || recipe.imageUrl}
                alt={recipe.imageAlt || recipe.name}
                className="card-image"
                source={recipe.imageSource}
              />
              <div className="match-badge">{recipe.match}% Match</div>
            </div>
            <div className="card-content">
              <div className="card-header">
                <h3 className="card-title">{recipe.name}</h3>
                <span className="card-time">{recipe.time}</span>
              </div>
              {recipe.description && <p className="card-description">{recipe.description}</p>}
              
              <div className="ingredients-status">
                <div className="status-col">
                  <h4>You Have</h4>
                  <ul className="status-list have">
                    {recipe.have && recipe.have.map(item => <li key={item}><span className="icon">✓</span> {item}</li>)}
                  </ul>
                </div>
                <div className="status-col">
                  <h4>Missing</h4>
                  <ul className="status-list missing">
                    {recipe.missing && recipe.missing.map(item => <li key={item}><span className="icon">✗</span> {item}</li>)}
                  </ul>
                </div>
              </div>

              <button className="view-recipe-btn" onClick={() => onViewRecipe(recipe)} aria-label={`View recipe for ${recipe.name}`}>
                View Recipe
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
