import React, { useState } from 'react';
import RecipeImage from './RecipeImage';
import './RecipeHistory.css';

function formatDate(isoString) {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '';
  }
}

export default function RecipeHistory({
  items = [],
  mode = 'history',
  favoriteIds = new Set(),
  onToggleFavorite,
  onDeleteHistoryItem,
  onClearHistory,
  onViewRecipe,
}) {
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const isHistory = mode === 'history';
  const title = isHistory ? 'Recipe History' : 'Favorite Recipes';
  const subtitle = isHistory
    ? 'All the AI-crafted recipes you have generated.'
    : 'Your collection of loved and saved recipes.';

  const handleConfirmClear = () => {
    if (onClearHistory) onClearHistory();
    setShowClearConfirm(false);
  };

  return (
    <section className="history-section">
      <div className="history-container">
        <div className="history-header">
          <div>
            <h2 className="history-title">{title}</h2>
            <p className="history-subtitle">{subtitle}</p>
          </div>

          {isHistory && items.length > 0 && (
            <button
              className="clear-history-btn"
              onClick={() => setShowClearConfirm(true)}
            >
              Clear History
            </button>
          )}
        </div>

        {/* Clear History Confirmation Step */}
        {showClearConfirm && (
          <div className="clear-confirm-box" role="alert">
            <p className="confirm-text">
              Are you sure you want to clear your recipe history?
            </p>
            <div className="confirm-actions">
              <button className="confirm-yes-btn" onClick={handleConfirmClear}>
                Yes, Clear History
              </button>
              <button
                className="confirm-cancel-btn"
                onClick={() => setShowClearConfirm(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {items.length > 0 ? (
          <div className="history-grid">
            {items.map((recipe) => {
              const isFav = favoriteIds.has(recipe.id || recipe.name);

              return (
                <div key={`${recipe.id || recipe.name}-${recipe.name}-${recipe.createdAt || ''}`} className="history-card">
                  <div className="card-top">
                    <RecipeImage
                      src={recipe.image || recipe.imageUrl}
                      alt={recipe.imageAlt || recipe.name}
                      className="card-thumb"
                      source={recipe.imageSource}
                    />
                    <button
                      className={`favorite-btn ${isFav ? 'active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(recipe);
                      }}
                      aria-label={isFav ? `Remove ${recipe.name} from favorites` : `Add ${recipe.name} to favorites`}
                    >
                      {isFav ? '♥' : '♡'}
                    </button>
                  </div>

                  <div className="card-body">
                    <h3 className="card-recipe-title">{recipe.name}</h3>
                    {recipe.description && (
                      <p className="card-recipe-desc">{recipe.description}</p>
                    )}

                    <div className="card-recipe-meta">
                      {recipe.time && <span>Time: {recipe.time}</span>}
                      {recipe.createdAt && (
                        <span className="card-date">
                          {formatDate(recipe.createdAt)}
                        </span>
                      )}
                    </div>

                    <div className="card-actions">
                      <button
                        className="view-btn"
                        onClick={() => onViewRecipe(recipe)}
                      >
                        View Recipe
                      </button>

                      {isHistory && (
                        <button
                          className="delete-item-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteHistoryItem(recipe.id || recipe.name);
                          }}
                          aria-label={`Delete ${recipe.name} from history`}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-history-state">
            <span aria-hidden="true">{isHistory ? '🕒' : '♥'}</span>
            <p>No {isHistory ? 'history' : 'favorite recipes'} yet.</p>
            <small>
              {isHistory
                ? 'Recipes you generate will automatically be saved here.'
                : 'Heart your favorite recipes to find them quickly anytime.'}
            </small>
          </div>
        )}
      </div>
    </section>
  );
}
