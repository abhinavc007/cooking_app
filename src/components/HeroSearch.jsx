import React, { useState } from 'react';
import './HeroSearch.css';

function extractIngredients(value) {
  const withoutIntro = value
    .trim()
    .replace(/^(?:i\s+(?:have|got)|i've\s+(?:got|have)|we\s+(?:have|got)|we've\s+(?:got|have)|in\s+my\s+(?:pantry|fridge|kitchen)|my\s+ingredients?\s+(?:are|include)?|ingredients?\s*(?:are|include)?)\s*[:,-]?\s*/i, '');

  return withoutIntro
    .split(/,|;|\band\b|&|\bplus\b/i)
    .map((ingredient) => ingredient
      .trim()
      .replace(/^[\s.,:!?-]+|[\s.,:!?-]+$/g, '')
      .replace(/^(?:some|a|an|the)\s+/i, '')
      .trim())
    .filter(Boolean);
}

export default function HeroSearch({ onSearch, isLoading = false }) {
  const [mode, setMode] = useState('dish'); // 'dish' or 'ingredients'
  const [query, setQuery] = useState('');
  const [tags, setTags] = useState([]);

  const addIngredients = (ingredients) => {
    setTags((currentTags) => {
      const knownTags = new Set(currentTags.map((tag) => tag.toLocaleLowerCase()));
      const additions = ingredients.filter((ingredient) => {
        const normalized = ingredient.toLocaleLowerCase();
        if (knownTags.has(normalized)) return false;
        knownTags.add(normalized);
        return true;
      });
      return [...currentTags, ...additions];
    });
  };

  const handleKeyDown = (e) => {
    if (mode === 'ingredients') {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const ingredients = extractIngredients(query.replace(/,$/, ''));
        if (ingredients.length > 0) {
          addIngredients(ingredients);
          setQuery('');
        }
      } else if (e.key === 'Backspace' && !query && tags.length > 0) {
        setTags(tags.slice(0, -1));
      }
    }
  };

  const removeTag = (indexToRemove) => {
    setTags(tags.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;
    if (mode === 'dish' && query.trim()) {
      onSearch(query, mode);
    } else if (mode === 'ingredients' && (tags.length > 0 || query.trim())) {
      const knownTags = new Set();
      const finalTags = [...tags, ...extractIngredients(query)].filter((tag) => {
        const normalized = tag.toLocaleLowerCase();
        if (knownTags.has(normalized)) return false;
        knownTags.add(normalized);
        return true;
      });
      setTags(finalTags);
      setQuery('');
      onSearch(finalTags, mode);
    }
  };

  return (
    <section className="hero">
      <div className="hero-content">
        <h1 className="hero-title">What are we cooking today?</h1>
        <p className="hero-subtitle">Discover AI-crafted recipes tailored exactly to your cravings.</p>
        
        <div className="search-container">
          <div className="mode-toggle">
            <button 
              type="button"
              className={`toggle-btn ${mode === 'dish' ? 'active' : ''}`}
              onClick={() => { setMode('dish'); setQuery(''); document.getElementById('recipe-search-input')?.focus({ preventScroll: true }); }}
              aria-pressed={mode === 'dish'}
              disabled={isLoading}
            >
              Find a Recipe
            </button>
            <button 
              type="button"
              className={`toggle-btn ${mode === 'ingredients' ? 'active' : ''}`}
              onClick={() => { setMode('ingredients'); setQuery(''); document.getElementById('recipe-search-input')?.focus({ preventScroll: true }); }}
              aria-pressed={mode === 'ingredients'}
              disabled={isLoading}
            >
              Use My Ingredients
            </button>
          </div>

          <form onSubmit={handleSubmit} className="search-form">
            <label className="sr-only" htmlFor="recipe-search-input">
              {mode === 'dish' ? 'Dish or recipe to find' : 'Ingredients you have available'}
            </label>
            <div className={`input-wrapper ${mode === 'ingredients' ? 'tags-mode' : ''}`}>
              {mode === 'ingredients' && tags.map((tag, index) => (
                <span key={index} className="tag">
                  {tag}
                  <button type="button" className="tag-remove" onClick={() => removeTag(index)} aria-label={`Remove ${tag}`} disabled={isLoading}>&times;</button>
                </span>
              ))}
              <input 
                type="text" 
                id="recipe-search-input"
                className="search-input"
                placeholder={mode === 'dish' ? "E.g., South Indian Sambar..." : (tags.length === 0 ? "E.g., Rice, Egg, Tomato, Onion..." : "")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
            </div>
            <button type="submit" className="search-submit" disabled={isLoading || !query.trim() && (mode === 'dish' || tags.length === 0)}>
              {isLoading ? 'Creating...' : (mode === 'dish' ? "Find My Recipe" : "Find Recipes")}
            </button>
          </form>
          {mode === 'ingredients' && (
             <><p className="input-hint">Press <strong>Enter</strong> or <strong>comma</strong> to add an ingredient.</p>{tags.length === 0 && !query.trim() && <p className="pantry-empty-state">Add what you have and we’ll find recipes that fit.</p>}</>
          )}
        </div>
      </div>
    </section>
  );
}
