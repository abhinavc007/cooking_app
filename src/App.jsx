import { useEffect, useState } from 'react';
import IntroAnimation from './components/IntroAnimation';
import Header from './components/Header';
import HeroSearch from './components/HeroSearch';
import RecipeResult from './components/RecipeResult';
import GroceryList from './components/GroceryList';
import RecipeSuggestions from './components/RecipeSuggestions';
import RecipeHistory from './components/RecipeHistory';
import { combineGroceryItems } from './utils/groceryUtils';
import './App.css';

const GROCERY_STORAGE_KEY = 'culinare-grocery-list';
const HISTORY_STORAGE_KEY = 'culinare-recipe-history';
const FAVORITES_STORAGE_KEY = 'culinare-favorites';

function getStoredGroceries() {
  try {
    const storedItems = JSON.parse(localStorage.getItem(GROCERY_STORAGE_KEY));
    if (!Array.isArray(storedItems)) return [];
    return combineGroceryItems(storedItems, []);
  } catch {
    return [];
  }
}

function getStoredHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function getStoredFavorites() {
  try {
    const data = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function getFriendlyErrorMessage(error) {
  const message = error instanceof Error ? error.message.toLocaleLowerCase() : '';

  if (message.includes('quota') || message.includes('429')) {
    return 'Recipe generation is temporarily unavailable. Please try again a little later.';
  }
  if (message.includes('network') || message.includes('failed to fetch')) {
    return 'We could not reach the kitchen right now. Check your connection and try again.';
  }
  return 'We could not create a recipe right now. Please try again.';
}

function App() {
  const [view, setView] = useState('search');
  const [searchTags, setSearchTags] = useState([]);
  const [recipeData, setRecipeData] = useState(null);
  const [suggestionsData, setSuggestionsData] = useState([]);
  const [error, setError] = useState(null);
  const [groceryList, setGroceryList] = useState(getStoredGroceries);
  const [history, setHistory] = useState(getStoredHistory);
  const [favorites, setFavorites] = useState(getStoredFavorites);
  const [groceryNotice, setGroceryNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState('Crafting the perfect recipe...');

  useEffect(() => {
    localStorage.setItem(GROCERY_STORAGE_KEY, JSON.stringify(groceryList));
  }, [groceryList]);

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const recipeParam = urlParams.get('recipe');
    if (recipeParam) {
      try {
        const decodedStr = decodeURIComponent(recipeParam);
        let parsed = null;
        try {
          const jsonStr = decodeURIComponent(escape(atob(decodedStr)));
          parsed = JSON.parse(jsonStr);
        } catch {
          parsed = JSON.parse(decodedStr);
        }

        if (parsed && parsed.name && Array.isArray(parsed.ingredients) && Array.isArray(parsed.instructions)) {
          setRecipeData(parsed);
          setView('recipe');
        }
      } catch (err) {
        console.error('Failed to parse shared recipe from URL:', err);
      }
    }
  }, []);

  const saveToHistory = (newRecipe) => {
    if (!newRecipe || !newRecipe.name) return;
    const recipeWithMeta = {
      ...newRecipe,
      id: newRecipe.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: newRecipe.createdAt || new Date().toISOString(),
    };

    setHistory((prev) => {
      const filtered = prev.filter((item) => (item.id && item.id === recipeWithMeta.id) || item.name.toLowerCase() !== recipeWithMeta.name.toLowerCase());
      return [recipeWithMeta, ...filtered];
    });
  };

  const toggleFavorite = (recipe) => {
    if (!recipe || !recipe.name) return;
    const targetId = recipe.id || recipe.name;

    setFavorites((prev) => {
      const exists = prev.some((item) => (item.id || item.name) === targetId);
      if (exists) {
        return prev.filter((item) => (item.id || item.name) !== targetId);
      } else {
        const favRecipe = {
          ...recipe,
          id: recipe.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          createdAt: recipe.createdAt || new Date().toISOString(),
        };
        return [favRecipe, ...prev];
      }
    });
  };

  const deleteHistoryItem = (id) => {
    setHistory((prev) => prev.filter((item) => (item.id || item.name) !== id));
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const favoriteIds = new Set(favorites.map((f) => f.id || f.name));

  const addRecipeToGroceries = () => {
    const rawIngredients = (recipeData?.ingredients || [])
      .filter((ingredient) => typeof ingredient === 'string' && ingredient.trim());

    if (!rawIngredients.length) return;

    setGroceryList((prevItems) => {
      const updatedList = combineGroceryItems(prevItems, rawIngredients);
      const addedCount = updatedList.length - prevItems.length;
      if (addedCount > 0) {
        setGroceryNotice(`${addedCount} new item${addedCount === 1 ? '' : 's'} added to your grocery list.`);
      } else {
        setGroceryNotice(`Grocery quantities updated for your list.`);
      }
      return updatedList;
    });
  };

  const toggleGroceryItem = (id) => setGroceryList((items) => items.map((item) => item.id === id ? { ...item, checked: !item.checked } : item));
  const removeGroceryItem = (id) => setGroceryList((items) => items.filter((item) => item.id !== id));
  const clearCompletedGroceries = () => setGroceryList((items) => items.filter((item) => !item.checked));
  const clearAllGroceries = () => setGroceryList([]);

  const scrollToMain = () => {
    setTimeout(() => {
      const element = document.getElementById('main-content');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 0);
  };

  const handleNavClick = (viewName) => {
    setView(viewName);
    scrollToMain();
  };

  const handleSearch = async (queryOrTags, mode) => {
    if (isLoading) return;

    const isPantrySearch = mode === 'ingredients';
    setIsLoading(true);
    setLoadingLabel(isPantrySearch ? 'Searching your pantry for delicious ideas...' : 'Crafting the perfect recipe...');
    setView('loading');
    setError(null);
    setGroceryNotice('');
    scrollToMain();

    try {
      if (isPantrySearch) {
        setSearchTags(queryOrTags);
        const res = await fetch('/api/recipe/suggestions', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tags: queryOrTags })
        });
        let data;
        try {
          data = await res.json();
        } catch {
          throw new Error('Server returned an invalid response.');
        }
        if (!res.ok) throw new Error(data?.error || 'Failed to fetch suggestions');
        if (!Array.isArray(data)) throw new Error('The recipe suggestions response was not in the expected format.');
        
        setSuggestionsData(data.map((item) => ({
          ...item,
          image: item.image || 'https://foodish-api.com/images/rice/rice1.jpg'
        })));
        setView('suggestions');
      } else {
        setSearchTags([]);
        const res = await fetch('/api/recipe', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: queryOrTags })
        });
        let data;
        try {
          data = await res.json();
        } catch {
          throw new Error('Server returned an invalid response.');
        }
        if (!res.ok) throw new Error(data?.error || 'Failed to fetch recipe');
        
        const finalRecipe = {
          ...data,
          image: data.image || 'https://foodish-api.com/images/rice/rice1.jpg',
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          createdAt: new Date().toISOString()
        };
        setRecipeData(finalRecipe);
        saveToHistory(finalRecipe);
        setView('recipe');
      }
    } catch (err) {
      setError(getFriendlyErrorMessage(err));
      setView('search');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <IntroAnimation />
      <Header
        onHomeClick={() => handleNavClick('search')}
        onGroceryClick={() => handleNavClick('grocery')}
        onHistoryClick={() => handleNavClick('history')}
        onFavoritesClick={() => handleNavClick('favorites')}
        groceryCount={groceryList.length}
        favoriteCount={favorites.length}
      />
      <main id="main-content" className="main-content">
        {view === 'search' && <div className="view-container fade-in"><HeroSearch onSearch={handleSearch} isLoading={isLoading} />{!error && <p className="search-empty-state" role="status">Your next favorite recipe is waiting to be discovered.</p>}{error && <div className="error-message" role="alert"><strong>Something went wrong.</strong> {error}<button onClick={() => setError(null)} aria-label="Dismiss error message">×</button></div>}</div>}
        {view === 'loading' && <div className="view-container loading-container" role="status" aria-live="polite"><div className="recipe-loader" aria-hidden="true"><span></span><span></span><span></span></div><p className="loading-text">{loadingLabel}</p><p className="loading-subtext">Gathering the best flavors for you.</p></div>}
        {view === 'suggestions' && <div className="view-container fade-in"><button className="back-btn" onClick={() => setView('search')}>← Back to Search</button><RecipeSuggestions tags={searchTags} suggestions={suggestionsData} onViewRecipe={(recipe) => { setRecipeData(recipe); saveToHistory(recipe); setGroceryNotice(''); setView('recipe'); scrollToMain(); }} /></div>}
        {view === 'recipe' && recipeData && <div className="view-container fade-in"><button className="back-btn" onClick={() => setView(searchTags.length > 0 ? 'suggestions' : 'search')}>← Back to {searchTags.length > 0 ? 'Suggestions' : 'Search'}</button><RecipeResult recipe={recipeData} onAddGroceries={addRecipeToGroceries} groceryNotice={groceryNotice} onViewGroceries={() => setView('grocery')} isFavorite={favoriteIds.has(recipeData.id || recipeData.name)} onToggleFavorite={toggleFavorite} /></div>}
        {view === 'grocery' && <div className="view-container fade-in"><button className="back-btn" onClick={() => setView(recipeData ? 'recipe' : 'search')}>← Back to {recipeData ? 'Recipe' : 'Search'}</button><GroceryList items={groceryList} onToggle={toggleGroceryItem} onRemove={removeGroceryItem} onClearCompleted={clearCompletedGroceries} onClearAll={clearAllGroceries} /></div>}
        {view === 'history' && <div className="view-container fade-in"><button className="back-btn" onClick={() => setView(recipeData ? 'recipe' : 'search')}>← Back to {recipeData ? 'Recipe' : 'Search'}</button><RecipeHistory items={history} mode="history" favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} onDeleteHistoryItem={deleteHistoryItem} onClearHistory={clearHistory} onViewRecipe={(recipe) => { setRecipeData(recipe); setGroceryNotice(''); setView('recipe'); scrollToMain(); }} /></div>}
        {view === 'favorites' && <div className="view-container fade-in"><button className="back-btn" onClick={() => setView(recipeData ? 'recipe' : 'search')}>← Back to {recipeData ? 'Recipe' : 'Search'}</button><RecipeHistory items={favorites} mode="favorites" favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} onViewRecipe={(recipe) => { setRecipeData(recipe); setGroceryNotice(''); setView('recipe'); scrollToMain(); }} /></div>}
      </main>
    </>
  );
}

export default App;